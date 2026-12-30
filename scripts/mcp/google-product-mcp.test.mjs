import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  formatAccountPath,
  computeDefaultDateRange,
  parseAdsTxtPublisherIds,
  summarizeHtmlAdSense,
  parseMediapartnersRobots,
  TOOLS as ADSENSE_TOOLS,
} from "./adsense-mcp.mjs";
import {
  normalizeTracks,
  tagPlayReviewMessage,
  summarizeReleaseStates,
  buildPlayGmailQuery,
  TOOLS as PLAY_TOOLS,
} from "./play-console-mcp.mjs";
import { makePkcePair, findMissingScopes, scopeList, SCOPES } from "./google-mcp-auth.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test("AdSense pure helpers: account formatting, dates, ads.txt, HTML summary, robots", () => {
  assert.equal(formatAccountPath("pub-1350030335514411"), "accounts/pub-1350030335514411");
  assert.equal(formatAccountPath("accounts/pub-123"), "accounts/pub-123");
  assert.equal(formatAccountPath("1350030335514411"), "accounts/pub-1350030335514411");
  assert.equal(formatAccountPath(null), null);
  assert.throws(() => formatAccountPath("bad-input"), /Invalid AdSense account/);

  const range = computeDefaultDateRange({ days: 7, now: new Date("2026-12-30T12:00:00Z") });
  assert.deepEqual(range.end, { year: 2026, month: 12, day: 27 }); // 3 days before Dec 30
  assert.deepEqual(range.start, { year: 2026, month: 12, day: 21 }); // inclusive 7-day window

  const explicit = computeDefaultDateRange({ startDate: "2026-01-01", endDate: "2026-01-31" });
  assert.equal(explicit.startStr, "2026-01-01");
  assert.equal(explicit.endStr, "2026-01-31");
  assert.throws(() => computeDefaultDateRange({ startDate: "12/01/2026", endDate: "2026-01-31" }), /YYYY-MM-DD/);

  const adsTxt = parseAdsTxtPublisherIds("# comment\n\ngoogle.com, pub-1350030335514411, DIRECT, f08c47fec0942fa0\n");
  assert.deepEqual(adsTxt.publisherIds, ["pub-1350030335514411"]);
  assert.equal(adsTxt.googleLines.length, 1);

  const html = `
    <head>
      <script src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1350030335514411" crossorigin="anonymous"></script>
      <meta content="ca-pub-1350030335514411" name="google-adsense-account">
    </head>
    <body>
      <ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-1350030335514411" data-ad-slot="9876543210"></ins>
      <a href="/hi/privacy">Privacy</a><a href="/hi/about">About</a><a href="/hi/contact">Contact</a>
    </body>`;
  const h = summarizeHtmlAdSense(html);
  assert.equal(h.adScriptPresent, true);
  assert.equal(h.metaAdsenseAccount, "ca-pub-1350030335514411");
  assert.equal(h.adSlotInsCount, 1);
  assert.deepEqual(h.dataAdSlots, ["9876543210"]);
  assert.deepEqual(h.complianceLinksPresent, { privacy: true, about: true, contact: true });

  const emptyHtml = `<span>Google AdSense Ready</span>`;
  assert.equal(summarizeHtmlAdSense(emptyHtml).adSlotInsCount, 0);
  assert.equal(summarizeHtmlAdSense(emptyHtml).adSenseReadyPlaceholderCount, 1);

  const robots = `User-agent: *\nAllow: /\n\nUser-agent: Mediapartners-Google\nAllow: /\n`;
  const r = parseMediapartnersRobots(robots);
  assert.equal(r.mediapartnersSpecificGroupFound, true);
  assert.equal(r.allowedOnHomepage, true);

  const blockedRobots = `User-agent: Mediapartners-Google\nDisallow: /\n\nUser-agent: *\nAllow: /\n`;
  assert.equal(parseMediapartnersRobots(blockedRobots).allowedOnHomepage, false);

  const wildcardOnly = `User-agent: *\nDisallow: /\n`;
  assert.equal(parseMediapartnersRobots(wildcardOnly).allowedOnHomepage, false);
});

test("adsense_check_site_setup tool end-to-end against local mock site", async () => {
  const server = http.createServer((req, res) => {
    if (req.url === "/ads.txt") {
      res.writeHead(200, { "Content-Type": "text/plain" });
      res.end("google.com, pub-1350030335514411, DIRECT, f08c47fec0942fa0\n");
      return;
    }
    if (req.url === "/robots.txt") {
      res.writeHead(200, { "Content-Type": "text/plain" });
      res.end("User-agent: *\nAllow: /\n");
      return;
    }
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end('<script src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1350030335514411"></script><ins class="adsbygoogle" data-ad-slot="1234567890"></ins>');
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const port = server.address().port;
    const tool = ADSENSE_TOOLS.find((t) => t.name === "adsense_check_site_setup");
    const res = await tool.handler({ url: `http://127.0.0.1:${port}/hi` });
    assert.equal(res.pageStatus, 200);
    assert.equal(res.checks.adsTxtReachable, true);
    assert.equal(res.checks.publisherIdMatch, true);
    assert.equal(res.checks.adScriptPresent, true);
    assert.equal(res.checks.manualAdSlotsInHtml, 1);
    assert.equal(res.checks.mediapartnersAllowed, true);
  } finally {
    server.close();
  }
});

test("Shared auth helpers: PKCE challenge and scope checks", () => {
  const pkce = makePkcePair();
  assert.equal(pkce.method, "S256");
  assert.ok(pkce.verifier.length >= 40);
  const expected = crypto.createHash("sha256").update(pkce.verifier).digest("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  assert.equal(pkce.challenge, expected);
  assert.deepEqual(findMissingScopes(`${SCOPES.gmailReadonly} openid`, [SCOPES.gmailReadonly, SCOPES.adsenseReadonly]), [SCOPES.adsenseReadonly]);
  assert.deepEqual(scopeList("  a   b  "), ["a", "b"]);
});

test("Play pure helpers: tracks, review email tagging, release lifecycle summaries, Gmail query", () => {
  assert.deepEqual(normalizeTracks("production, beta"), ["production", "beta"]);
  assert.deepEqual(normalizeTracks(null), ["production", "beta", "alpha", "internal"]);

  const msg = tagPlayReviewMessage(
    { subject: "Review status update for xyz.oppertunity.app", snippet: "Your app is in review", bodyText: "We are reviewing Opportunity app submission." },
    { packageName: "xyz.oppertunity.app", appTitle: "Opportunity" }
  );
  assert.equal(msg.mentionsPackage, true);
  assert.equal(msg.mentionsAppTitle, true);
  assert.ok(msg.reviewSignals.includes("in review"));
  assert.equal(msg.looksLikeReviewUpdate, true);

  const summary = summarizeReleaseStates([
    {
      track: "production",
      releases: [{ releaseName: "1.0.0", releaseLifecycleState: "RELEASE_LIFECYCLE_STATE_IN_REVIEW", versionCodes: ["1"] }],
    },
  ]);
  assert.match(summary.headline, /IN REVIEW.*production/);
  assert.equal(summary.inReview.length, 1);

  const approvedSummary = summarizeReleaseStates([
    {
      track: "production",
      releases: [{ releaseName: "1.0.0", releaseLifecycleState: "RELEASE_LIFECYCLE_STATE_APPROVED_NOT_PUBLISHED", versionCodes: ["1"] }],
    },
  ]);
  assert.match(approvedSummary.headline, /APPROVED BUT NOT PUBLISHED/);

  const q = buildPlayGmailQuery({ days: 7, extraQuery: "rejected" });
  assert.ok(q.includes("newer_than:7d"));
  assert.ok(q.endsWith("rejected"));
});

test("Auth-status and guide tools return structured responses offline (temp config dir)", async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "g-mcp-test-"));
  const prevDir = process.env.GOOGLE_MCP_CONFIG_DIR;
  const prevCred = process.env.GOOGLE_MCP_CREDENTIALS_FILE;
  process.env.GOOGLE_MCP_CONFIG_DIR = tmp;
  process.env.GOOGLE_MCP_CREDENTIALS_FILE = path.join(tmp, "credentials.json");
  // Isolate env so ambient ADC tokens are not used in the child process either.
  try {
    for (const script of ["adsense-mcp.mjs", "play-console-mcp.mjs"]) {
      const child = spawn(process.execPath, [path.join(__dirname, script)], {
        env: {
          PATH: process.env.PATH,
          HOME: tmp, // empty home -> no ADC fallback
          GOOGLE_MCP_CONFIG_DIR: tmp,
          GOOGLE_MCP_CREDENTIALS_FILE: path.join(tmp, "credentials.json"),
        },
        stdio: ["pipe", "pipe", "pipe"],
      });

      const responses = new Map();
      let buffer = "";
      child.stdout.setEncoding("utf8");
      child.stdout.on("data", (chunk) => {
        buffer += chunk;
        let idx;
        while ((idx = buffer.indexOf("\n")) >= 0) {
          const line = buffer.slice(0, idx).trim();
          buffer = buffer.slice(idx + 1);
          if (!line) continue;
          const msg = JSON.parse(line);
          if (msg.id !== undefined) responses.set(msg.id, msg);
        }
      });

      const send = (msg) => child.stdin.write(`${JSON.stringify(msg)}\n`);
      const waitFor = async (id, timeoutMs = 15000) => {
        const deadline = Date.now() + timeoutMs;
        while (!responses.has(id)) {
          if (Date.now() > deadline) throw new Error(`Timed out waiting for RPC id ${id} from ${script}`);
          await new Promise((r) => setTimeout(r, 30));
        }
        return responses.get(id);
      };

      try {
        send({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2024-11-05" } });
        const init = await waitFor(1);
        assert.equal(init.result.serverInfo.name, script === "adsense-mcp.mjs" ? "google-adsense" : "google-play-console");

        send({ jsonrpc: "2.0", method: "notifications/initialized" });
        send({ jsonrpc: "2.0", id: 2, method: "tools/list" });
        const list = await waitFor(2);
        const expectedCount = script === "adsense-mcp.mjs" ? 11 : 10;
        assert.equal(list.result.tools.length, expectedCount);
        for (const t of list.result.tools) assert.ok(t.inputSchema && t.description && t.name);

        if (script === "adsense-mcp.mjs") {
          send({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "adsense_auth_status", arguments: {} } });
          const call = await waitFor(3);
          assert.equal(call.result.isError, false);
          const parsed = JSON.parse(call.result.content[0].text);
          assert.equal(parsed.authenticated, false);
          assert.equal(parsed.errorCode, "NOT_AUTHENTICATED");
        } else {
          send({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "play_setup_guide", arguments: {} } });
          const call = await waitFor(3);
          assert.equal(call.result.isError, false);
          const parsed = JSON.parse(call.result.content[0].text);
          assert.ok(parsed.orgAccountAndReviewFacts.length >= 3);

          send({ jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "play_auth_status", arguments: {} } });
          const authCall = await waitFor(5);
          assert.equal(authCall.result.isError, false);
          const authParsed = JSON.parse(authCall.result.content[0].text);
          assert.equal(authParsed.serviceAccount.configured, false);
          assert.equal(authParsed.oauth.tokenAvailable, false);
          assert.equal(authParsed.playApiAccessible, false);
        }

        // Unknown tool -> isError true, server keeps running
        send({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "does_not_exist", arguments: {} } });
        const unknown = await waitFor(4);
        assert.equal(unknown.result.isError, true);
      } finally {
        child.kill("SIGTERM");
      }
    }
  } finally {
    if (prevDir === undefined) delete process.env.GOOGLE_MCP_CONFIG_DIR;
    else process.env.GOOGLE_MCP_CONFIG_DIR = prevDir;
    if (prevCred === undefined) delete process.env.GOOGLE_MCP_CREDENTIALS_FILE;
    else process.env.GOOGLE_MCP_CREDENTIALS_FILE = prevCred;
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
