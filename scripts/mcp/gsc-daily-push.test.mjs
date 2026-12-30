import test from "node:test";
import assert from "node:assert/strict";
import {
  pacificDateKey,
  isActiveNonGuideJob,
  selectIndexingCandidates,
  selectInspectionCandidates,
  markPublishedJobs,
  jobHash,
} from "./gsc-daily-push.mjs";

const NOW = Date.parse("2026-12-30T12:00:00.000Z");
const DAY = 86_400_000;

test("pacificDateKey uses America/Los_Angeles date rollover", () => {
  assert.equal(pacificDateKey(new Date("2026-12-31T06:00:00Z")), "2026-12-30");
  assert.equal(pacificDateKey(new Date("2026-12-31T09:00:00Z")), "2026-12-31");
});

test("isActiveNonGuideJob filters expired and guide items", () => {
  assert.equal(isActiveNonGuideJob({ deadlineIso: "2027-01-15", isGuide: false }, NOW), true);
  assert.equal(isActiveNonGuideJob({ deadlineIso: "2026-12-20", isGuide: false }, NOW), false);
  assert.equal(isActiveNonGuideJob({ deadlineIso: "2027-01-15", isGuide: true }, NOW), false);
});

test("selectIndexingCandidates prioritizes new & changed Hindi jobs within limit and sitemap", () => {
  const jobs = [
    { slug: "new1", urlHi: "https://oppertunity.xyz/hi/jobs/new1", urlEn: "https://oppertunity.xyz/en/jobs/new1", deadlineIso: "2027-02-01", titleHi: "New 1", publishedAt: "2026-12-30" },
    { slug: "old", urlHi: "https://oppertunity.xyz/hi/jobs/old", urlEn: "https://oppertunity.xyz/en/jobs/old", deadlineIso: "2027-02-01", titleHi: "Old", publishedAt: "2026-12-10" },
    { slug: "expired", urlHi: "https://oppertunity.xyz/hi/jobs/expired", urlEn: "https://oppertunity.xyz/en/jobs/expired", deadlineIso: "2026-12-01", titleHi: "Exp", publishedAt: "2026-12-01" },
    { slug: "notinsitemap", urlHi: "https://oppertunity.xyz/hi/jobs/missing", urlEn: "https://oppertunity.xyz/en/jobs/missing", deadlineIso: "2027-02-01", titleHi: "Missing", publishedAt: "2026-12-30" },
  ];
  const sitemapSet = new Set([
    "https://oppertunity.xyz/hi/jobs/new1",
    "https://oppertunity.xyz/en/jobs/new1",
    "https://oppertunity.xyz/hi/jobs/old",
  ]);
  const publishedJobs = {
    "https://oppertunity.xyz/hi/jobs/old": { lastPublishedAt: new Date(NOW - 2 * DAY).toISOString(), hash: jobHash(jobs[1]) },
  };
  const { urls, breakdown } = selectIndexingCandidates({ jobs, sitemapSet, publishedJobs, limit: 5, nowMs: NOW });
  assert.equal(urls[0], "https://oppertunity.xyz/hi/jobs/new1");
  assert.ok(urls.includes("https://oppertunity.xyz/hi/jobs/new1"));
  assert.ok(urls.includes("https://oppertunity.xyz/en/jobs/new1"));
  assert.ok(!urls.includes("https://oppertunity.xyz/hi/jobs/expired"));
  assert.ok(!urls.includes("https://oppertunity.xyz/hi/jobs/missing"));
  assert.ok(urls.length <= 5);
  assert.equal(breakdown.hiFresh, 1);
});

test("selectIndexingCandidates returns nothing when daily budget is 0", () => {
  const { urls } = selectIndexingCandidates({
    jobs: [{ urlHi: "https://oppertunity.xyz/hi/jobs/a", deadlineIso: "2027-01-01" }],
    sitemapSet: new Set(["https://oppertunity.xyz/hi/jobs/a"]),
    limit: 0,
  });
  assert.deepEqual(urls, []);
});

test("selectInspectionCandidates puts never-inspected first and skips indexed URLs on recheck", () => {
  const urls = [
    "https://oppertunity.xyz/hi",
    "https://oppertunity.xyz/hi/hub/ssc",
    "https://oppertunity.xyz/hi/jobs/a",
  ];
  const inspected = {
    "https://oppertunity.xyz/hi": { lastInspectedAt: new Date(NOW - 10 * DAY).toISOString(), coverageState: "Submitted and indexed" },
    "https://oppertunity.xyz/hi/hub/ssc": { lastInspectedAt: new Date(NOW - 5 * DAY).toISOString(), coverageState: "Discovered - currently not indexed" },
  };
  const res = selectInspectionCandidates({ sitemapUrls: urls, inspected, limit: 10, nowMs: NOW });
  assert.deepEqual(res.urls, ["https://oppertunity.xyz/hi/jobs/a", "https://oppertunity.xyz/hi/hub/ssc"]);
  assert.equal(res.breakdown.neverInspected, 1);
  assert.equal(res.breakdown.recheckNonIndexed, 1);
});

test("markPublishedJobs marks all live URLs on clean full batch and skips explicit failures otherwise", () => {
  const jobs = [{ urlHi: "https://oppertunity.xyz/hi/jobs/a", titleHi: "A", urlEn: "https://oppertunity.xyz/en/jobs/a" }];
  const state = { publishedJobs: {} };
  markPublishedJobs({
    live: ["https://oppertunity.xyz/hi/jobs/a", "https://oppertunity.xyz/en/jobs/a"],
    res: { attempted: 2, accepted: 2, failedCount: 0, results: [{ url: "https://oppertunity.xyz/hi/jobs/a", ok: true }, { url: "https://oppertunity.xyz/en/jobs/a", ok: true }] },
    jobs,
    state,
    ts: "2026-12-30T12:00:00.000Z",
  });
  assert.equal(Object.keys(state.publishedJobs).length, 2);

  const s2 = { publishedJobs: {} };
  markPublishedJobs({
    live: ["https://oppertunity.xyz/hi/jobs/a", "https://oppertunity.xyz/en/jobs/a"],
    res: { attempted: 1, accepted: 0, failedCount: 1, results: [{ url: "https://oppertunity.xyz/hi/jobs/a", ok: false }] },
    jobs,
    state: s2,
    ts: "2026-12-30T12:00:00.000Z",
  });
  assert.equal(Object.keys(s2.publishedJobs).length, 0);
});
