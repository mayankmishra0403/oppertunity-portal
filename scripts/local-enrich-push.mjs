// Pushes freshly ingested local data (src/data/updates.json) from this machine to GitHub main
// and triggers the GitHub Actions build+deploy workflow.
//
// Why: Indian government portals like PIB (pib.gov.in) and SBI results archive return empty
// pages to datacenter IPs (GitHub runners), while UPSC/NTA/IBPS/SBI jobs work from cloud.
// When a machine with a normal residential IP runs this feeder, its fresh PIB / SBI-results
// items get merged into GitHub's snapshot so cloud builds always include them.

import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";

const OWNER = "mayankmishra0403";
const REPO = "oppertunity-portal";
const BRANCH = "main";
const FILE_PATH = "src/data/updates.json";
const WORKFLOW_FILE = "auto-ingest.yml";

function run(cmd, args) {
  return execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

async function ghApi(endpoint, options = {}) {
  const token = run("gh", ["auth", "token"]);
  const res = await fetch(`https://api.github.com${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  return { status: res.status, ok: res.ok, json };
}

async function triggerWorkflow() {
  const r = await ghApi(`/repos/${OWNER}/${REPO}/actions/workflows/${WORKFLOW_FILE}/dispatches`, {
    method: "POST",
    body: JSON.stringify({ ref: BRANCH }),
  });
  if (r.status === 204) {
    console.log("✔ Triggered GitHub Actions build+deploy (workflow_dispatch).");
  } else {
    console.warn("⚠ Could not trigger workflow_dispatch (scheduled cron will still deploy):", r.status, JSON.stringify(r.json));
  }
}

async function main() {
  const cwd = process.cwd();
  const updatesPath = path.join(cwd, FILE_PATH);
  const metaPath = path.join(cwd, "src/data/meta.json");
  if (!existsSync(updatesPath)) throw new Error(`${FILE_PATH} not found in ${cwd}`);

  // Safety check: never push data if local ingest completely failed to reach official sources.
  if (existsSync(metaPath)) {
    const meta = JSON.parse(readFileSync(metaPath, "utf8"));
    const okOfficial = (meta.sources || []).filter((s) => s.official && s.status === "ok").length;
    if (okOfficial === 0) {
      console.log("⚠ Local ingest got 0 OK official sources — skipping push to protect cloud data.");
      return;
    }
  }

  const content = readFileSync(updatesPath);
  const contentStr = content.toString("utf8");
  const items = JSON.parse(contentStr);
  if (!Array.isArray(items) || items.length < 50) {
    console.log(`⚠ Only ${items?.length ?? 0} items locally — skipping push as sanity guard.`);
    return;
  }

  const localBlobSha = run("git", ["hash-object", updatesPath]);
  const endpoint = `/repos/${OWNER}/${REPO}/contents/${FILE_PATH}`;
  let pushedOrUnchanged = false;
  let didPushNew = false;

  for (let attempt = 1; attempt <= 5; attempt++) {
    const getRes = await ghApi(`${endpoint}?ref=${BRANCH}`);
    if (!getRes.ok) throw new Error(`Failed to read remote file sha: HTTP ${getRes.status} ${JSON.stringify(getRes.json)}`);
    const remoteSha = getRes.json.sha;

    if (remoteSha === localBlobSha) {
      console.log("✔ Remote updates.json already matches local data — no push needed.");
      pushedOrUnchanged = true;
      break;
    }

    const putRes = await ghApi(endpoint, {
      method: "PUT",
      body: JSON.stringify({
        message: "chore(data): enrich feeds via residential IP fetch (local feeder)",
        content: content.toString("base64"),
        sha: remoteSha,
        branch: BRANCH,
        committer: { name: "oppertunity-feeder", email: "mayankmishra7296@gmail.com" },
      }),
    });

    if (putRes.ok) {
      console.log(`✔ Pushed enriched updates.json (${items.length} items) to GitHub ${BRANCH} (${putRes.json.commit.sha.slice(0, 7)}).`);
      pushedOrUnchanged = true;
      didPushNew = true;
      break;
    }

    if (putRes.status === 409 || putRes.status === 422) {
      console.log(`Remote file changed concurrently (HTTP ${putRes.status}) — retrying (${attempt}/5)...`);
      await new Promise((r) => setTimeout(r, 3000 * attempt));
      continue;
    }

    throw new Error(`Failed to update updates.json on GitHub: HTTP ${putRes.status} ${JSON.stringify(putRes.json)}`);
  }

  if (!pushedOrUnchanged) {
    console.warn("⚠ Could not push after retries; cloud scheduled cron will continue running normally.");
  }

  if (didPushNew) {
    await triggerWorkflow();
  }
}

main().catch((err) => {
  console.error("Feeder push failed (non-fatal; cloud cron still runs independently):", err.message || err);
  // Exit 0 so launchd never marks local helper failed for a transient network error.
  process.exit(0);
});
