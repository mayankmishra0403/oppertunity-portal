import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildBetaRelease,
  trackHasVersionCode,
  isChangesInReviewError,
  isExpired,
  runOnce,
} from "./play-open-testing-autopublish.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "play-autopublish-test-"));
}

test("script source hard-codes ERROR_IF_IN_REVIEW and never uses CANCEL_IN_REVIEW_AND_SUBMIT", () => {
  const src = fs.readFileSync(path.join(__dirname, "play-open-testing-autopublish.mjs"), "utf8");
  // Ignore explanatory comment that names the default behavior; check code literals only
  const codeLines = src
    .split("\n")
    .filter((line) => !line.trim().startsWith("*") && !line.trim().startsWith("//"))
    .join("\n");
  assert.ok(!codeLines.includes("CANCEL_IN_REVIEW_AND_SUBMIT"));
  assert.ok(codeLines.includes('changesInReviewBehavior: "ERROR_IF_IN_REVIEW"'));
});

test("buildBetaRelease builds completed release for versionCode 1 with localized notes and preserves countryTargeting", () => {
  const r = buildBetaRelease({
    languages: ["en-GB", "hi-IN"],
    countryTargeting: { countries: ["IN"], includeRestOfWorld: false },
  });
  assert.equal(r.status, "completed");
  assert.deepEqual(r.versionCodes, ["1"]);
  assert.equal(r.name, "1 (1.0.0)");
  assert.equal(r.releaseNotes.length, 2);
  assert.equal(r.releaseNotes[0].language, "en-GB");
  assert.match(r.releaseNotes[0].text, /Open Testing release of Opportunity/);
  assert.equal(r.releaseNotes[1].language, "hi-IN");
  assert.match(r.releaseNotes[1].text, /Open Testing ka pehla release/);
  assert.deepEqual(r.countryTargeting, { countries: ["IN"], includeRestOfWorld: false });
});

test("trackHasVersionCode handles 204-like null, empty releases, and matching versionCodes", () => {
  assert.equal(trackHasVersionCode(null, "1"), false);
  assert.equal(trackHasVersionCode({}, "1"), false);
  assert.equal(trackHasVersionCode({ releases: [] }, "1"), false);
  assert.equal(
    trackHasVersionCode({ releases: [{ versionCodes: ["2", "1"] }] }, "1"),
    true,
  );
});

test("isChangesInReviewError recognizes Google's CHANGES_ALREADY_IN_REVIEW payloads and rejects others", () => {
  assert.equal(
    isChangesInReviewError(400, {
      error: {
        status: "FAILED_PRECONDITION",
        message: "You already have changes in review. Cancel this review or wait for it to complete before you try again.",
        details: [{ "@type": "type.googleapis.com/google.rpc.ErrorInfo", reason: "CHANGES_ALREADY_IN_REVIEW" }],
      },
    }),
    true,
  );
  assert.equal(
    isChangesInReviewError(400, {
      error: { status: "FAILED_PRECONDITION", message: "Version code 1 has already been used" },
    }),
    false,
  );
});

test("isExpired triggers only after maxWaitHours", () => {
  const now = Date.parse("2026-12-30T12:00:00Z");
  assert.equal(isExpired("2026-12-30T10:00:00Z", 72, now), false);
  assert.equal(isExpired("2026-12-26T10:00:00Z", 72, now), true);
});

function mockClient(behavior, counters = { deleted: 0, committed: 0, editsCreated: 0 }) {
  return async () => ({
    insertEdit: async () => {
      counters.editsCreated += 1;
      return { ok: true, status: 200, json: { id: `edit-${counters.editsCreated}` } };
    },
    getTrackInEdit: async () => ({
      ok: true,
      status: 200,
      json: behavior.existingBetaTrack || { track: "beta" },
    }),
    listListingsInEdit: async () => ({ ok: true, status: 200, json: { listings: [{ language: "en-GB" }] } }),
    updateTrack: async (_id, body) => ({ ok: true, status: 200, json: body }),
    validateEdit: async () => ({ ok: true, status: 200, json: { id: "ok" } }),
    commitEditSafely: async () => {
      counters.committed += 1;
      return behavior.commitResult;
    },
    deleteEdit: async () => {
      counters.deleted += 1;
      return { ok: true, status: 204, json: null };
    },
  });
}

test("runOnce waits cleanly on CHANGES_ALREADY_IN_REVIEW without committing success and always deletes draft edit", async () => {
  const dir = makeTempDir();
  const stateFile = path.join(dir, "state.json");
  const counters = { deleted: 0, committed: 0, editsCreated: 0 };
  const disabledCalls = [];

  const res = await runOnce({
    stateFile,
    clientFactory: mockClient(
      {
        commitResult: {
          ok: false,
          status: 400,
          json: {
            error: {
              status: "FAILED_PRECONDITION",
              message: "You already have changes in review.",
              details: [{ reason: "CHANGES_ALREADY_IN_REVIEW" }],
            },
          },
        },
      },
      counters,
    ),
    disableAgent: () => disabledCalls.push(1),
    log: () => {},
  });

  assert.equal(res.action, "waiting_for_current_review");
  assert.equal(counters.committed, 1);
  assert.equal(counters.deleted, 1, "draft edit must be deleted");
  assert.equal(disabledCalls.length, 0, "agent must stay enabled while waiting");
  const saved = JSON.parse(fs.readFileSync(stateFile, "utf8"));
  assert.equal(saved.status, "waiting_for_current_review");
  assert.equal(saved.attempts, 1, "first run should record attempts = 1");
  assert.equal(fs.statSync(stateFile).mode & 0o777, 0o600, "state file must be 0600");

  // Second run must not finish while still in review
  const res2 = await runOnce({
    stateFile,
    clientFactory: mockClient(
      {
        commitResult: {
          ok: false,
          status: 400,
          json: { error: { status: "FAILED_PRECONDITION", message: "You already have changes in review." } },
        },
      },
      counters,
    ),
    disableAgent: () => disabledCalls.push(1),
    log: () => {},
  });
  assert.equal(res2.action, "waiting_for_current_review");
  const saved2 = JSON.parse(fs.readFileSync(stateFile, "utf8"));
  assert.equal(saved2.attempts, 2, "second run must increment attempts");
  assert.ok(Date.parse(saved2.lastRunAt) >= Date.parse(saved.lastRunAt), "lastRunAt must refresh");
});

test("runOnce commits Open testing and disables itself once current review has cleared", async () => {
  const dir = makeTempDir();
  const stateFile = path.join(dir, "state.json");
  const counters = { deleted: 0, committed: 0, editsCreated: 0 };
  const disabledCalls = [];

  const res = await runOnce({
    stateFile,
    clientFactory: mockClient(
      {
        commitResult: { ok: true, status: 200, json: { id: "committed-edit", expiryTimeSeconds: "123" } },
      },
      counters,
    ),
    disableAgent: () => disabledCalls.push(1),
    log: () => {},
  });

  assert.equal(res.action, "committed");
  assert.equal(res.state.status, "committed");
  assert.equal(counters.committed, 1);
  assert.equal(counters.deleted, 0, "must not delete a committed edit");
  assert.equal(disabledCalls.length, 1, "must disable LaunchAgent after success");

  // Subsequent run must not create another edit
  const beforeEdits = counters.editsCreated;
  const res2 = await runOnce({
    stateFile,
    clientFactory: mockClient({}, counters),
    disableAgent: () => {},
    log: () => {},
  });
  assert.equal(res2.action, "noop_already_finished");
  assert.equal(counters.editsCreated, beforeEdits);
});

test("runOnce skips commit and disables agent if versionCode is already configured on beta track (ignores empty draft)", async () => {
  const dir = makeTempDir();
  const stateFile = path.join(dir, "state.json");
  const counters = { deleted: 0, committed: 0, editsCreated: 0 };
  const disabledCalls = [];

  // An empty draft with versionCodes: [] must NOT be mistaken for published release
  const emptyDraftRes = await runOnce({
    stateFile: path.join(dir, "empty-draft.json"),
    clientFactory: mockClient(
      {
        existingBetaTrack: { track: "beta", releases: [{ status: "draft", versionCodes: [] }] },
        commitResult: {
          ok: false,
          status: 400,
          json: { error: { status: "FAILED_PRECONDITION", message: "You already have changes in review." } },
        },
      },
      { deleted: 0, committed: 0, editsCreated: 0 },
    ),
    disableAgent: () => {},
    log: () => {},
  });
  assert.equal(emptyDraftRes.action, "waiting_for_current_review");

  const res = await runOnce({
    stateFile,
    clientFactory: mockClient(
      {
        existingBetaTrack: { track: "beta", releases: [{ name: "1 (1.0.0)", status: "completed", versionCodes: ["1"] }] },
        commitResult: { ok: true, status: 200, json: { id: "should-not-run" } },
      },
      counters,
    ),
    disableAgent: () => disabledCalls.push(1),
    log: () => {},
  });

  assert.equal(res.action, "already_on_beta");
  assert.equal(counters.committed, 0, "must not commit again when versionCode already on beta");
  assert.equal(counters.deleted, 1, "temporary read-only edit must be cleaned up");
  assert.equal(disabledCalls.length, 1);
});
