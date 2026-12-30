#!/usr/bin/env node
/**
 * Safe Play Console Open Testing (`beta` track) auto-publisher.
 *
 * Why this exists:
 * - Google Play's `edits.commit` DEFAULTS to `CANCEL_IN_REVIEW_AND_SUBMIT`, which silently
 *   cancels an app's currently-running review and restarts the queue.
 * - This script HARD-CODES `changesInReviewBehavior=ERROR_IF_IN_REVIEW` so it can NEVER
 *   cancel an in-progress review. While changes are in review, Google returns
 *   `CHANGES_ALREADY_IN_REVIEW`, the script deletes its temporary draft edit and retries
 *   on the next scheduled run.
 * - Once the existing review completes (and `beta` does not yet carry the target versionCode),
 *   it promotes the already-uploaded AAB (`versionCode 1`) to `beta` without re-uploading the AAB,
 *   validates the edit, commits it for review, records state, and disables its own LaunchAgent.
 *
 * CLI:
 *   node scripts/mcp/play-open-testing-autopublish.mjs --once        # one real pass (used by LaunchAgent)
 *   node scripts/mcp/play-open-testing-autopublish.mjs --dry-run     # validate-only, never commits
 *   node scripts/mcp/play-open-testing-autopublish.mjs --status      # print saved state + agent status (no API writes)
 */

import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import {
  SHARED_CONFIG_DIR,
  atomicWriteJson,
  readJsonSafe,
  getAccessToken,
  getQuotaProject,
  isDirectScriptRun,
} from "./google-mcp-auth.mjs";

export const PACKAGE_NAME_DEFAULT = "xyz.oppertunity.app";
export const TRACK_DEFAULT = "beta";
export const VERSION_CODE_DEFAULT = "1";
export const RELEASE_NAME_DEFAULT = "1 (1.0.0)";
export const LAUNCH_AGENT_LABEL = "xyz.oppertunity.play-open-testing-autopublish";
export const MAX_WAIT_HOURS_DEFAULT = 72;

const HI_RELEASE_NOTES =
  "Opportunity ke Open Testing ka pehla release — Hindi aur English mein sarkari naukri, result, admit card aur yojana updates.";
const EN_RELEASE_NOTES =
  "First Open Testing release of Opportunity — Sarkari jobs, results, admit cards and scheme updates in Hindi and English.";

export const STATE_FILE =
  process.env.PLAY_OPEN_TESTING_STATE_FILE ||
  path.join(SHARED_CONFIG_DIR, "open-testing-autopublish-state.json");

const ANDROID_PUBLISHER_SCOPE = "https://www.googleapis.com/auth/androidpublisher";

export function buildBetaRelease({
  languages = ["en-GB"],
  versionCode = VERSION_CODE_DEFAULT,
  releaseName = RELEASE_NAME_DEFAULT,
  countryTargeting,
} = {}) {
  const langs = Array.isArray(languages) && languages.length ? languages : ["en-GB"];
  const release = {
    name: releaseName,
    versionCodes: [String(versionCode)],
    status: "completed",
    releaseNotes: langs.map((language) => ({
      language,
      text: String(language).toLowerCase().startsWith("hi") ? HI_RELEASE_NOTES : EN_RELEASE_NOTES,
    })),
  };
  if (countryTargeting && typeof countryTargeting === "object") {
    release.countryTargeting = countryTargeting;
  }
  return release;
}

export function trackHasVersionCode(trackOrListResponse, versionCode = VERSION_CODE_DEFAULT) {
  const target = String(versionCode);
  const releases = Array.isArray(trackOrListResponse?.releases) ? trackOrListResponse.releases : [];
  return releases.some(
    (r) => Array.isArray(r?.versionCodes) && r.versionCodes.map(String).includes(target),
  );
}

export function isChangesInReviewError(status, errorJson) {
  const err = errorJson?.error;
  if (!err) return false;
  const reasons = (Array.isArray(err.details) ? err.details : [])
    .map((d) => d?.reason || "")
    .filter(Boolean);
  if (reasons.includes("CHANGES_ALREADY_IN_REVIEW")) return true;
  const msg = String(err.message || "");
  return (
    (status === 400 || err.status === "FAILED_PRECONDITION") &&
    /already have changes in review|changes (?:are )?in review|in review.*before you try again/i.test(msg)
  );
}

export function formatGoogleError(res) {
  const e = res?.json?.error;
  if (!e) return `HTTP ${res?.status}: ${res?.raw || ""}`;
  const details = (e.details || [])
    .map((d) => d?.reason || d?.message || "")
    .filter(Boolean)
    .join(", ");
  return `HTTP ${res.status} (${e.status || ""}): ${e.message || ""}${details ? ` [${details}]` : ""}`;
}

export function isExpired(firstSeenAtIso, maxWaitHours = MAX_WAIT_HOURS_DEFAULT, nowMs = Date.now()) {
  const start = Date.parse(firstSeenAtIso || "");
  if (!Number.isFinite(start)) return false;
  return nowMs - start > maxWaitHours * 60 * 60 * 1000;
}

export function disableLaunchAgent(label = LAUNCH_AGENT_LABEL) {
  const uid = typeof process.getuid === "function" ? process.getuid() : null;
  if (process.platform !== "darwin" || uid === null) return { attempted: false };
  try {
    // `launchctl disable` prevents all future launches without killing this running process.
    execFileSync("launchctl", ["disable", `gui/${uid}/${label}`], {
      stdio: "ignore",
      timeout: 10_000,
    });
    return { attempted: true, ok: true };
  } catch (err) {
    return { attempted: true, ok: false, error: String(err?.message || err) };
  }
}

async function createApiClient({ packageName, track }) {
  const { token } = await getAccessToken({ requiredScopes: [ANDROID_PUBLISHER_SCOPE] });
  const quotaProject = getQuotaProject();
  const base = "https://androidpublisher.googleapis.com/androidpublisher/v3";

  async function api(method, apiPath, body, query = {}) {
    const u = new URL(`${base}${apiPath}`);
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null) u.searchParams.set(k, String(v));
    }
    const headers = { Authorization: `Bearer ${token}`, Accept: "application/json" };
    if (quotaProject) headers["x-goog-user-project"] = quotaProject;
    if (body !== undefined) headers["Content-Type"] = "application/json";

    const res = await fetch(u.toString(), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(45_000),
    });
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    return {
      ok: res.ok,
      status: res.status,
      json,
      raw: json || !text ? null : text.slice(0, 500),
    };
  }

  return {
    getLiveTrackReleases: () => api("GET", `/applications/${packageName}/tracks/${track}/releases`),
    insertEdit: () => api("POST", `/applications/${packageName}/edits`, {}),
    getTrackInEdit: (editId) =>
      api("GET", `/applications/${packageName}/edits/${editId}/tracks/${track}`),
    listListingsInEdit: (editId) =>
      api("GET", `/applications/${packageName}/edits/${editId}/listings`),
    updateTrack: (editId, body) =>
      api("PUT", `/applications/${packageName}/edits/${editId}/tracks/${track}`, body),
    validateEdit: (editId) =>
      api("POST", `/applications/${packageName}/edits/${editId}:validate`, {}),
    commitEditSafely: (editId) =>
      // SECURITY: hard-coded ERROR_IF_IN_REVIEW — never cancellable via args or env.
      api("POST", `/applications/${packageName}/edits/${editId}:commit`, {}, {
        changesInReviewBehavior: "ERROR_IF_IN_REVIEW",
        changesNotSentForReview: "false",
      }),
    deleteEdit: (editId) =>
      api("DELETE", `/applications/${packageName}/edits/${editId}`),
  };
}

export async function runOnce({
  dryRun = false,
  packageName = process.env.PLAY_PACKAGE_NAME || PACKAGE_NAME_DEFAULT,
  track = TRACK_DEFAULT,
  versionCode = VERSION_CODE_DEFAULT,
  releaseName = RELEASE_NAME_DEFAULT,
  maxWaitHours = MAX_WAIT_HOURS_DEFAULT,
  stateFile = STATE_FILE,
  clientFactory = createApiClient,
  disableAgent = disableLaunchAgent,
  log = (...args) => console.log(new Date().toISOString(), ...args),
} = {}) {
  const prev = readJsonSafe(stateFile) || {};
  const attempts = Number(prev.attempts || 0);

  if (["committed", "already_on_beta", "expired", "dry_run_passed"].includes(prev.status)) {
    if (!dryRun && prev.status !== "dry_run_passed") {
      disableAgent();
    }
    log(`Skipped: job already finished with status=${prev.status}.`);
    return { action: "noop_already_finished", state: prev };
  }

  const firstSeenAt = prev.firstSeenAt || new Date().toISOString();
  const saveState = (patch) => {
    const next = {
      packageName,
      track,
      versionCode: String(versionCode),
      releaseName,
      firstSeenAt,
      lastRunAt: new Date().toISOString(),
      attempts: attempts + 1,
      ...prev,
      ...patch,
    };
    atomicWriteJson(stateFile, next, 0o600);
    return next;
  };

  if (!dryRun && isExpired(firstSeenAt, maxWaitHours)) {
    const state = saveState({
      status: "expired",
      lastError: `Gave up after ${maxWaitHours}h of waiting for existing review to complete.`,
    });
    disableAgent();
    log(`EXPIRED: ${state.lastError} LaunchAgent disabled.`);
    return { action: "expired", state };
  }

  let client;
  try {
    client = await clientFactory({ packageName, track });
  } catch (err) {
    const message = String(err?.message || err);
    saveState({ status: "auth_error", lastError: message });
    log(
      `AUTH ERROR (will retry on next schedule; re-run OAuth login if needed): ${message}`,
    );
    return { action: "auth_error", error: message };
  }

  // 1. Read-only live check: is this versionCode already on the target track?
  try {
    const live = await client.getLiveTrackReleases();
    if (live.ok && trackHasVersionCode(live.json, versionCode)) {
      const releases = live.json?.releases || [];
      const state = saveState({
        status: dryRun ? "dry_run_would_skip" : "already_on_beta",
        completedAt: new Date().toISOString(),
        betaReleases: releases,
        lastError: null,
      });
      if (!dryRun) disableAgent();
      log(
        `ALREADY ON ${track.toUpperCase()}: versionCode ${versionCode} found in live track releases. Auto-publisher done; disabling LaunchAgent.`,
      );
      return { action: "already_on_beta", state };
    }
    log(`Live ${track} track check: target versionCode ${versionCode} not present yet (HTTP ${live.status}).`);
  } catch (err) {
    log(`Live track pre-check warning (continuing with transactional edit): ${String(err?.message || err)}`);
  }

  // 2. Transactional edit: insert -> update beta -> validate -> commit (ERROR_IF_IN_REVIEW) -> cleanup on non-commit
  const ins = await client.insertEdit();
  if (!ins.ok) {
    const msg = `edits.insert failed: ${formatGoogleError(ins)}`;
    saveState({ status: "edit_insert_failed", lastError: msg });
    log(msg);
    return { action: "edit_insert_failed", error: msg };
  }

  const editId = ins.json?.id;
  let committed = false;
  log(`Temporary edit created: ${editId} (will be deleted unless commit succeeds).`);

  try {
    const existing = await client.getTrackInEdit(editId);
    const existingCountryTargeting = existing.ok
      ? existing.json?.releases?.[0]?.countryTargeting
      : undefined;

    const listingsRes = await client.listListingsInEdit(editId);
    const languages = listingsRes.ok
      ? (listingsRes.json?.listings || []).map((l) => l.language).filter(Boolean)
      : [];

    let release = buildBetaRelease({
      languages,
      versionCode,
      releaseName,
      countryTargeting: existingCountryTargeting,
    });

    let put = await client.updateTrack(editId, { track, releases: [release] });
    if (!put.ok) {
      const msg = `tracks.update failed: ${formatGoogleError(put)}`;
      saveState({ status: "track_update_failed", lastError: msg });
      log(msg);
      return { action: "track_update_failed", error: msg };
    }

    let val = await client.validateEdit(editId);
    if (!val.ok && !release.countryTargeting && /country|countries|target/i.test(formatGoogleError(val))) {
      log("Validation asked for country targeting — retrying with includeRestOfWorld: true.");
      release = buildBetaRelease({
        languages,
        versionCode,
        releaseName,
        countryTargeting: { includeRestOfWorld: true },
      });
      const put2 = await client.updateTrack(editId, { track, releases: [release] });
      if (put2.ok) val = await client.validateEdit(editId);
    }

    if (!val.ok) {
      const msg = `edits.validate failed (NOT committing): ${formatGoogleError(val)}`;
      saveState({ status: "validate_failed", lastError: msg });
      log(msg);
      return { action: "validate_failed", error: msg };
    }

    if (dryRun) {
      log(`DRY RUN: edit ${editId} validated OK. Skipping commit and deleting temporary edit.`);
      return { action: "dry_run_validated", editId };
    }

    log(
      `edits.validate PASSED. Committing with changesInReviewBehavior=ERROR_IF_IN_REVIEW (existing review will NEVER be cancelled)...`,
    );
    const commit = await client.commitEditSafely(editId);

    if (commit.ok) {
      committed = true;
      let postCommitLive = null;
      try {
        const after = await client.getLiveTrackReleases();
        postCommitLive = after.json || { httpStatus: after.status };
      } catch {
        // best-effort verification
      }
      const state = saveState({
        status: "committed",
        completedAt: new Date().toISOString(),
        commitResult: commit.json || { httpStatus: commit.status },
        liveTrackAfterCommit: postCommitLive,
        lastError: null,
      });
      disableAgent();
      log(
        `SUCCESS: Open testing release ${releaseName} (versionCode ${versionCode}) committed on ${track}! LaunchAgent disabled permanently.`,
      );
      return { action: "committed", state };
    }

    if (isChangesInReviewError(commit.status, commit.json)) {
      const msg = formatGoogleError(commit);
      saveState({ status: "waiting_for_current_review", lastError: msg });
      log(
        `STILL IN REVIEW (expected): ${msg} — existing review left untouched, draft edit cleaned up. Will retry in 30 minutes.`,
      );
      return { action: "waiting_for_current_review", message: msg };
    }

    const msg = `edits.commit failed: ${formatGoogleError(commit)}`;
    saveState({
      status: "commit_error",
      lastError: msg,
      lastErrorDetails: commit.json?.error?.details || null,
    });
    log(`COMMIT ERROR (existing review NOT cancelled): ${msg}`);
    return { action: "commit_error", error: msg, details: commit.json?.error?.details || null };
  } finally {
    if (editId && !committed) {
      try {
        const del = await client.deleteEdit(editId);
        log(`Draft edit cleanup: DELETE edits/${editId} → HTTP ${del.status}`);
      } catch (err) {
        log(`Draft edit cleanup warning for ${editId}: ${String(err?.message || err)}`);
      }
    }
  }
}

function readAgentLaunchctlState(label = LAUNCH_AGENT_LABEL) {
  const uid = typeof process.getuid === "function" ? process.getuid() : null;
  if (process.platform !== "darwin" || uid === null) return { supported: false };
  try {
    const out = execFileSync("launchctl", ["print-disabled", `gui/${uid}`], {
      encoding: "utf8",
      timeout: 10_000,
    });
    const disabled = new RegExp(`"${label}"\\s*=>\\s*(true|disabled|1)`).test(out);
    return { supported: true, disabled };
  } catch (err) {
    return { supported: true, error: String(err?.message || err) };
  }
}

async function main(argv = process.argv.slice(2)) {
  if (argv.includes("--status")) {
    const state = readJsonSafe(STATE_FILE) || null;
    const agent = readAgentLaunchctlState();
    console.log(JSON.stringify({ stateFile: STATE_FILE, state, launchAgent: agent }, null, 2));
    return 0;
  }

  const dryRun = argv.includes("--dry-run");
  const result = await runOnce({ dryRun });
  // Exit non-zero only for actionable failures (not for expected "still in review" waits).
  const nonZeroActions = new Set([
    "auth_error",
    "edit_insert_failed",
    "track_update_failed",
    "validate_failed",
    "commit_error",
    "expired",
  ]);
  return nonZeroActions.has(result.action) ? 1 : 0;
}

if (isDirectScriptRun(import.meta.url)) {
  main()
    .then((code) => {
      process.exitCode = code;
    })
    .catch((err) => {
      console.error(new Date().toISOString(), "UNEXPECTED ERROR:", String(err?.stack || err));
      process.exitCode = 1;
    });
}
