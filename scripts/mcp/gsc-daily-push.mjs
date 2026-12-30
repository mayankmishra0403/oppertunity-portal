#!/usr/bin/env node
/**
 * Daily Google Search Console automation for oppertunity.xyz:
 *   1. Re-submits the sitemap index + all child sitemaps to GSC (triggers Google's sitemap fetch).
 *   2. Pushes fresh / content-changed active JobPosting URLs via Google's Indexing API (within daily quota).
 *   3. Inspects new & previously non-indexed URLs via URL Inspection API (within daily quota) to track indexing.
 *
 * State & credentials live OUTSIDE the repo in ~/.config/gsc-mcp/ (0600 perms).
 *
 * Usage:
 *   node scripts/mcp/gsc-daily-push.mjs
 *   node scripts/mcp/gsc-daily-push.mjs --dry-run
 *   node scripts/mcp/gsc-daily-push.mjs --mode=sitemaps,indexing --publish-limit=50
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { TOOLS } from "./gsc-mcp.mjs";

export const DOMAIN = "https://oppertunity.xyz";
export const SITE_URL = "sc-domain:oppertunity.xyz";
export const CONFIG_DIR = process.env.GSC_MCP_CONFIG_DIR || path.join(os.homedir(), ".config", "gsc-mcp");
export const STATE_FILE = path.join(CONFIG_DIR, "state", "daily-push-state.json");
export const LOCK_FILE = path.join(CONFIG_DIR, "state", "daily-push.lock");

const DEFAULT_PUBLISH_BUDGET = 190; // below Google's default 200/day Indexing API quota per project
const DEFAULT_INSPECT_BUDGET = 1500; // below Google's ~2,000/day URL Inspection quota per site
const DAY_MS = 86_400_000;

const TOOL_MAP = new Map(TOOLS.map((t) => [t.name, t]));
const callTool = (name, args) => TOOL_MAP.get(name).handler(args);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------- Pure helpers (unit-tested) ----------------

export function pacificDateKey(date = new Date()) {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function isActiveNonGuideJob(item, nowMs = Date.now()) {
  if (!item || item.isGuide) return false;
  const exp = item.deadlineIso || item.lastDate || null;
  if (!exp) return true;
  const t = Date.parse(exp);
  return Number.isNaN(t) ? true : t >= nowMs - DAY_MS;
}

export function jobHash(item) {
  const s = `${item.titleHi || ""}|${item.titleEn || ""}|${item.lastDate || item.deadlineIso || ""}|${item.totalPosts || ""}|${item.examDate || ""}`;
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

function toAbs(u) {
  if (!u) return null;
  const s = String(u);
  return s.startsWith("http") ? s : `${DOMAIN}${s}`;
}

/**
 * Pick job URLs for today's Indexing API quota.
 * Priority:
 *   0 — never published OR content changed since last publish
 *   1 — last published > 7 days ago (recheck)
 *   2 — last published > 14 days ago (background fill)
 * Hindi canonical URLs are prioritized before English counterparts.
 */
export function selectIndexingCandidates({ jobs, sitemapSet, publishedJobs = {}, limit = 190, nowMs = Date.now() }) {
  const maxLimit = Math.max(0, Math.min(200, Number(limit)));
  if (maxLimit === 0) return { urls: [], breakdown: { hiFresh: 0, hiStale: 0, enFresh: 0, enStale: 0 } };

  const buckets = { hi0: [], hi1: [], hi2: [], en0: [], en1: [] };
  for (const it of jobs || []) {
    if (!isActiveNonGuideJob(it, nowMs)) continue;
    const pubMs = Date.parse(it.publishedAt || "") || 0;
    const hash = jobHash(it);
    for (const lang of ["hi", "en"]) {
      const url = toAbs(it[`url${lang === "hi" ? "Hi" : "En"}`]);
      if (!url || !sitemapSet.has(url)) continue;
      const prev = publishedJobs[url];
      const ageMs = prev?.lastPublishedAt ? nowMs - Date.parse(prev.lastPublishedAt) : Infinity;
      const changed = !prev || prev.hash !== hash;
      let tier;
      if (changed) tier = 0;
      else if (ageMs >= 7 * DAY_MS) tier = 1;
      else if (lang === "hi" && ageMs >= 14 * DAY_MS) tier = 2;
      else continue;

      const entry = { url, pubMs, lang };
      if (lang === "hi") buckets[`hi${tier}`].push(entry);
      else if (tier === 0) buckets.en0.push(entry);
      else buckets.en1.push(entry);
    }
  }

  for (const arr of Object.values(buckets)) arr.sort((a, b) => b.pubMs - a.pubMs);
  const ordered = [
    ["hiFresh", buckets.hi0],
    ["hiStale", buckets.hi1],
    ["enFresh", buckets.en0],
    ["enStale", [...buckets.en1, ...buckets.hi2]],
  ];
  // hi2 is only a fallback for hiStale, avoid duplicating
  ordered[3][1] = [...buckets.en1];

  const seen = new Set();
  const selected = [];
  const breakdown = { hiFresh: 0, hiStale: 0, enFresh: 0, enStale: 0 };
  for (const [label, arr] of ordered) {
    for (const item of arr) {
      if (selected.length >= maxLimit) break;
      if (seen.has(item.url)) continue;
      seen.add(item.url);
      selected.push(item.url);
      breakdown[label]++;
    }
  }

  // If still room, fill remaining budget with hi tier-2 stale jobs
  if (selected.length < maxLimit) {
    for (const item of buckets.hi2) {
      if (selected.length >= maxLimit) break;
      if (seen.has(item.url)) continue;
      seen.add(item.url);
      selected.push(item.url);
      breakdown.hiStale++;
    }
  }

  return { urls: selected, breakdown };
}

function sectionPriority(u) {
  const p = u.replace(DOMAIN, "");
  if (p === "/hi" || p === "/en") return 0;
  if (!p.includes("/", 1)) return 1; // top-level static pages like /hi/jobs
  if (p.includes("/hub/")) return 2;
  if (p.startsWith("/hi/")) return 3;
  if (p.includes("/tag/")) return 4;
  return 5; // /en/ items
}

/**
 * Pick URLs to inspect: never-inspected first, then non-indexed URLs not checked in `recheckAfterDays`.
 */
export function selectInspectionCandidates({ sitemapUrls, inspected = {}, limit = 500, recheckAfterDays = 3, nowMs = Date.now() }) {
  const maxLimit = Math.max(0, Number(limit));
  if (maxLimit === 0) return { urls: [], breakdown: { neverInspected: 0, recheckNonIndexed: 0 } };

  const uniq = [...new Set(sitemapUrls)];
  const fresh = uniq
    .filter((u) => !inspected[u]?.lastInspectedAt)
    .sort((a, b) => sectionPriority(a) - sectionPriority(b));

  const recheckMs = recheckAfterDays * DAY_MS;
  const recheck = uniq
    .filter((u) => {
      const rec = inspected[u];
      if (!rec?.lastInspectedAt) return false;
      const cov = String(rec.coverageState || "");
      if (/^submitted and indexed|^indexed/i.test(cov)) return false; // already indexed — leave alone
      return nowMs - Date.parse(rec.lastInspectedAt) >= recheckMs;
    })
    .sort((a, b) => Date.parse(inspected[a].lastInspectedAt) - Date.parse(inspected[b].lastInspectedAt));

  const out = [];
  const seen = new Set();
  for (const u of fresh) {
    if (out.length >= maxLimit) break;
    seen.add(u);
    out.push(u);
  }
  const neverInspected = out.length;
  for (const u of recheck) {
    if (out.length >= maxLimit) break;
    if (seen.has(u)) continue;
    seen.add(u);
    out.push(u);
  }
  return {
    urls: out,
    breakdown: { neverInspected, recheckNonIndexed: out.length - neverInspected },
  };
}

// ---------------- State & lock helpers ----------------

function readJsonSafe(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function writeJsonAtomic(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, file);
  fs.chmodSync(file, 0o600);
}

export function loadState(now = new Date()) {
  const s = readJsonSafe(STATE_FILE) || {};
  const dateKey = pacificDateKey(now);
  if (!s.quotaDay || s.quotaDay.date !== dateKey) {
    s.quotaDay = { date: dateKey, publishedCount: 0, inspectedCount: 0 };
  }
  s.version = 1;
  s.publishedJobs ||= {};
  s.inspected ||= {};
  return s;
}

function pruneState(state, nowMs = Date.now()) {
  for (const [k, v] of Object.entries(state.publishedJobs)) {
    if (!v?.lastPublishedAt || nowMs - Date.parse(v.lastPublishedAt) > 45 * DAY_MS) delete state.publishedJobs[k];
  }
  for (const [k, v] of Object.entries(state.inspected)) {
    if (!v?.lastInspectedAt || nowMs - Date.parse(v.lastInspectedAt) > 45 * DAY_MS) delete state.inspected[k];
  }
}

function isPidAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function acquireLock() {
  fs.mkdirSync(path.dirname(LOCK_FILE), { recursive: true, mode: 0o700 });
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const fd = fs.openSync(LOCK_FILE, "wx", 0o600);
      fs.writeFileSync(fd, String(process.pid));
      fs.closeSync(fd);
      return true;
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
      const pid = Number(fs.readFileSync(LOCK_FILE, "utf8").trim());
      if (pid && isPidAlive(pid)) return false;
      try {
        fs.unlinkSync(LOCK_FILE);
      } catch {
        return false;
      }
    }
  }
  return false;
}

function releaseLock() {
  try {
    fs.unlinkSync(LOCK_FILE);
  } catch {
    // ignore
  }
}

// ---------------- Network helpers ----------------

async function fetchLocUrls(url) {
  const res = await fetch(url, { headers: { "User-Agent": "Opportunity-GSC-Daily/1.0" }, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`Failed to fetch sitemap ${url}: HTTP ${res.status}`);
  const xml = await res.text();
  return [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1]);
}

async function fetchAllSitemapUrls() {
  const rootLocs = await fetchLocUrls(`${DOMAIN}/sitemap.xml`);
  const childSitemaps = rootLocs.filter((u) => u.endsWith(".xml") && u !== `${DOMAIN}/sitemap.xml`);
  if (childSitemaps.length === 0) {
    // root was a plain <urlset>
    return { sitemapUrls: rootLocs, itemsUrls: rootLocs.filter((u) => u.includes("/hi/") || u.includes("/en/")) };
  }
  const all = [];
  let itemsUrls = [];
  for (const sm of childSitemaps) {
    const locs = await fetchLocUrls(sm);
    if (sm.includes("/items-")) itemsUrls = itemsUrls.concat(locs);
    all.push(...locs);
  }
  return { sitemapUrls: [...new Set(all)], itemsUrls: [...new Set(itemsUrls)] };
}

async function filterLive200(urls) {
  const out = [];
  let idx = 0;
  const worker = async () => {
    while (idx < urls.length) {
      const u = urls[idx++];
      try {
        const r = await fetch(u, {
          method: "GET",
          headers: { "User-Agent": "Opportunity-GSC-Daily/1.0" },
          signal: AbortSignal.timeout(20_000),
        });
        await r.arrayBuffer().catch(() => {});
        if (r.status === 200) out.push(u);
      } catch {
        // skip unreachable URL
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(16, Math.max(1, urls.length)) }, () => worker()));
  return out;
}

async function fetchJobsJson() {
  const endpoints = [`${DOMAIN}/api/sarkari/jobs.json`, `${DOMAIN}/api/sarkari/all.json`];
  for (const url of endpoints) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
      if (!res.ok) continue;
      const j = await res.json();
      const items = j.items || j.data || j.results || (Array.isArray(j) ? j : []);
      if (Array.isArray(items) && items.length > 0) return items;
    } catch {
      // try next endpoint
    }
  }
  return [];
}

// ---------------- Main pipeline ----------------

function parseArgs(argv) {
  const opts = {
    dryRun: false,
    mode: "all",
    publishLimit: null,
    inspectLimit: null,
    maxDurationMs: 720_000, // 12 min soft cap for inspection
  };
  for (const a of argv) {
    if (a === "--dry-run") opts.dryRun = true;
    else if (a.startsWith("--mode=")) opts.mode = a.slice(7);
    else if (a.startsWith("--publish-limit=")) opts.publishLimit = Number(a.slice(16));
    else if (a.startsWith("--inspect-limit=")) opts.inspectLimit = Number(a.slice(16));
    else if (a.startsWith("--max-duration-ms=")) opts.maxDurationMs = Number(a.slice(17));
  }
  const modes = new Set(opts.mode === "all" ? ["sitemaps", "indexing", "inspect"] : opts.mode.split(",").map((s) => s.trim()));
  return { opts, modes };
}

export async function runDailyPush(rawArgs = process.argv.slice(2)) {
  const { opts, modes } = parseArgs(rawArgs);
  const startedAt = new Date();
  const nowMs = startedAt.getTime();
  const summary = { startedAt: startedAt.toISOString(), dryRun: opts.dryRun, mode: [...modes].join(","), steps: {} };

  const publishBudgetCap = Math.max(0, Number(process.env.GSC_DAILY_INDEX_BUDGET || DEFAULT_PUBLISH_BUDGET));
  const inspectBudgetCap = Math.max(0, Number(process.env.GSC_DAILY_INSPECT_BUDGET || DEFAULT_INSPECT_BUDGET));

  // Bootstrap inspection history from previous standalone inspection reports so we don't re-check old URLs first
  const state = loadState(startedAt);
  if (!state.bootstrappedFromReports) {
    try {
      const rdir = path.join(CONFIG_DIR, "reports");
      const files = fs.existsSync(rdir) ? fs.readdirSync(rdir).filter((f) => f.startsWith("url-inspection-") && f.endsWith(".json")) : [];
      for (const f of files) {
        const rep = readJsonSafe(path.join(rdir, f));
        const stamp = Date.parse(rep?.finishedAt || rep?.startedAt || "") || nowMs;
        for (const row of rep?.results || []) {
          if (row.error || !row.url) continue;
          state.inspected[row.url] = {
            lastInspectedAt: new Date(stamp).toISOString(),
            coverageState: row.coverageState || null,
            verdict: row.verdict || null,
          };
        }
      }
    } catch {
      // best effort bootstrap
    }
    state.bootstrappedFromReports = true;
  }

  const stateSave = () => {
    pruneState(state);
    state.lastRunAt = new Date().toISOString();
    writeJsonAtomic(STATE_FILE, state);
  };

  try {
    // 1) Sitemaps
    if (modes.has("sitemaps")) {
      if (opts.dryRun) {
        summary.steps.sitemaps = { dryRun: true, action: `Would submit ${DOMAIN}/sitemap.xml + child sitemaps to ${SITE_URL}` };
      } else {
        const sub = await callTool("gsc_submit_sitemap_index", {
          sitemapIndexUrl: `${DOMAIN}/sitemap.xml`,
          siteUrl: SITE_URL,
        });
        await sleep(15_000); // give Google's sitemap fetcher a few seconds
        const list = await callTool("gsc_list_sitemaps", { siteUrl: SITE_URL });
        const sitemaps = (list.sitemaps || []).map((s) => ({
          path: s.path,
          isPending: Boolean(s.isPending),
          errors: s.errors ?? 0,
          warnings: s.warnings ?? 0,
          submitted: (s.contents || []).reduce((acc, c) => acc + Number(c.submitted || 0), 0),
        }));
        summary.steps.sitemaps = {
          submittedOk: sub.allSubmittedOk,
          childSitemaps: sub.childSitemapsFound,
          totalUrlsRegistered: sitemaps.reduce((acc, s) => acc + (s.path === `${DOMAIN}/sitemap.xml` ? 0 : s.submitted), 0),
          sitemaps,
        };
      }
    }

    const { sitemapUrls, itemsUrls } = await fetchAllSitemapUrls();
    const sitemapSet = new Set(sitemapUrls);
    summary.sitemapUrlCount = sitemapUrls.length;

    // 2) Indexing API — fresh / changed active JobPosting job URLs
    if (modes.has("indexing")) {
      const remainingBudget = Math.max(0, publishBudgetCap - (state.quotaDay.publishedCount || 0));
      let limit = Math.min(remainingBudget, 190);
      if (opts.publishLimit !== null) limit = Math.max(0, Math.min(limit, opts.publishLimit));

      const jobs = await fetchJobsJson();
      const { urls, breakdown } = selectIndexingCandidates({
        jobs,
        sitemapSet,
        publishedJobs: state.publishedJobs,
        limit,
        nowMs,
      });

      if (limit === 0) {
        summary.steps.indexing = {
          skipped: true,
          reason: `Daily Indexing API budget for ${state.quotaDay.date} (Pacific) already used: ${state.quotaDay.publishedCount}/${publishBudgetCap}.`,
        };
      } else if (urls.length === 0) {
        summary.steps.indexing = { skipped: true, reason: "No fresh or stale-due job URLs to publish right now.", breakdown };
      } else if (opts.dryRun) {
        summary.steps.indexing = { dryRun: true, plannedUrls: urls.length, breakdown, sample: urls.slice(0, 5) };
      } else {
        const live = (await filterLive200(urls)).slice(0, limit);
        const res = await callTool("gsc_publish_indexing", {
          urls: live,
          type: "URL_UPDATED",
          requestsPerSecond: 5,
        });
        const ts = new Date().toISOString();
        markPublishedJobs({ live, res, jobs, state, ts });
        state.quotaDay.publishedCount = (state.quotaDay.publishedCount || 0) + (res.accepted || 0);
        summary.steps.indexing = {
          attempted: res.attempted,
          accepted: acceptedCount,
          failedCount: res.failedCount,
          stoppedReason: res.stoppedReason,
          breakdown,
          dailyPublishedUsed: `${state.quotaDay.publishedCount}/${publishBudgetCap}`,
        };
        stateSave();
      }
    }

    // 3) URL Inspection — new & non-indexed URLs
    if (modes.has("inspect")) {
      const remainingBudget = Math.max(0, inspectBudgetCap - (state.quotaDay.inspectedCount || 0));
      let limit = Math.min(remainingBudget, 600);
      if (opts.inspectLimit !== null) limit = Math.max(0, Math.min(limit, opts.inspectLimit));

      const { urls, breakdown } = selectInspectionCandidates({
        sitemapUrls,
        inspected: state.inspected,
        limit,
        recheckAfterDays: 3,
        nowMs,
      });

      if (limit === 0) {
        summary.steps.inspect = {
          skipped: true,
          reason: `Daily URL Inspection budget for ${state.quotaDay.date} (Pacific) already used: ${state.quotaDay.inspectedCount}/${inspectBudgetCap}.`,
        };
      } else if (urls.length === 0) {
        summary.steps.inspect = { skipped: true, reason: "All sitemap URLs inspected recently and indexed ones need no recheck.", breakdown };
      } else if (opts.dryRun) {
        summary.steps.inspect = { dryRun: true, plannedUrls: urls.length, breakdown, sample: urls.slice(0, 5) };
      } else {
        const res = await callTool("gsc_inspect_urls", {
          urls,
          requestsPerSecond: 8,
          concurrency: 10,
          maxDurationMs: opts.maxDurationMs,
          siteUrl: SITE_URL,
        });
        // Merge full results from saved report file (report includes every completed URL)
        const rep = readJsonSafe(res.reportFile) || { results: [] };
        const ts = new Date().toISOString();
        for (const row of rep.results || []) {
          if (row.error || !row.url) continue;
          state.inspected[row.url] = {
            lastInspectedAt: ts,
            coverageState: row.coverageState || null,
            verdict: row.verdict || null,
          };
        }
        state.quotaDay.inspectedCount = (state.quotaDay.inspectedCount || 0) + (rep.results?.length || res.inspected || 0);
        summary.steps.inspect = {
          requested: res.requested,
          inspected: res.inspected,
          errors: res.errors,
          byCoverage: res.byCoverage,
          stoppedReason: res.stoppedReason,
          breakdown,
          reportFile: res.reportFile,
          dailyInspectedUsed: `${state.quotaDay.inspectedCount}/${inspectBudgetCap}`,
        };
        stateSave();
      }
    }

    summary.finishedAt = new Date().toISOString();
    stateSave();
    if (!opts.dryRun) {
      const stamp = startedAt.toISOString().replace(/[:.]/g, "-");
      writeJsonAtomic(path.join(CONFIG_DIR, "reports", `daily-summary-${stamp}.json`), summary);
      try {
        fs.appendFileSync(path.join(CONFIG_DIR, "logs", "daily-history.jsonl"), JSON.stringify(summary) + "\n", { mode: 0o600 });
      } catch {
        // ignore log append failure
      }
    }
    return summary;
  } catch (err) {
    summary.fatalError = err.message || String(err);
    stateSave();
    throw Object.assign(err, { summary });
  }
}

export function markPublishedJobs({ live, res, jobs, state, ts }) {
  const byUrl = new Map((res.results || []).map((r) => [r.url, r]));
  const accepted = res.accepted || 0;
  const failed = res.failedCount || 0;

  // Happy path: full batch completed and every attempt succeeded — all live URLs were published in order.
  if (!res.stoppedReason && failed === 0 && (res.attempted || 0) === live.length) {
    for (const u of live) state.publishedJobs[u] = { lastPublishedAt: ts, hash: hashForUrl(jobs, u) };
    return;
  }

  // Partial path: mark explicit ok results, plus fill remaining accepted quota from unreported indices (< attempted)
  // while never marking explicit failures.
  let remaining = Math.max(0, accepted - [...byUrl.values()].filter((r) => r.ok).length);
  for (const [u, r] of byUrl) {
    if (r.ok) state.publishedJobs[u] = { lastPublishedAt: ts, hash: hashForUrl(jobs, u) };
  }
  for (let i = 0; i < live.length && i < (res.attempted || 0); i++) {
    if (remaining <= 0) break;
    const u = live[i];
    if (byUrl.has(u)) continue; // already accounted above (ok or explicit failure)
    state.publishedJobs[u] = { lastPublishedAt: ts, hash: hashForUrl(jobs, u) };
    remaining--;
  }
}

function hashForUrl(jobs, url) {
  for (const it of jobs) {
    if (toAbs(it.urlHi) === url || toAbs(it.urlEn) === url) return jobHash(it);
  }
  return null;
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isDirectRun) {
  const locked = acquireLock();
  if (!locked) {
    console.log(JSON.stringify({ skipped: true, reason: "Another gsc-daily-push run is already in progress." }));
    process.exit(0);
  }
  runDailyPush(process.argv.slice(2))
    .then((summary) => {
      console.log("=== GSC DAILY PUSH SUMMARY ===");
      console.log(JSON.stringify(summary, null, 2));
      releaseLock();
      process.exit(0);
    })
    .catch((err) => {
      console.error("GSC daily push failed:", err.message);
      if (err.summary) console.error(JSON.stringify(err.summary, null, 2));
      releaseLock();
      process.exit(1);
    });
}
