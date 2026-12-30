#!/usr/bin/env node
/**
 * Google Search Console MCP Server (stdio, zero external dependencies)
 *
 * Tools exposed over Model Context Protocol:
 *   - gsc_auth_status            Check auth state, credential type, accessible GSC properties
 *   - gsc_list_sites             List all GSC properties accessible to the account
 *   - gsc_list_sitemaps          List submitted sitemaps + discovered/indexed counts & errors
 *   - gsc_submit_sitemap         Submit a single sitemap URL to GSC
 *   - gsc_submit_sitemap_index   Submit sitemap index AND every child sitemap inside it
 *   - gsc_delete_sitemap         Remove a sitemap entry from GSC
 *   - gsc_inspect_url            Inspect a single URL (URL Inspection API)
 *   - gsc_inspect_urls           Batch URL inspection (from explicit list or sitemap; rate-limited)
 *   - gsc_publish_indexing       Google Indexing API URL_UPDATED / URL_DELETED notifications
 *   - gsc_search_analytics       Query clicks / impressions / CTR / position
 *
 * Authentication (first match wins):
 *   1. Env: GSC_ACCESS_TOKEN / GOOGLE_ACCESS_TOKEN
 *   2. Env: GSC_CLIENT_ID + GSC_CLIENT_SECRET + GSC_REFRESH_TOKEN (or GOOGLE_* equivalents)
 *   3. Env: GSC_SERVICE_ACCOUNT_FILE / GOOGLE_APPLICATION_CREDENTIALS (or GSC_SERVICE_ACCOUNT_JSON)
 *   4. Saved credentials file: ~/.config/gsc-mcp/credentials.json (mode 0600)
 *
 * CLI usage:
 *   node scripts/mcp/gsc-mcp.mjs login --client-id ID --client-secret SECRET
 *   node scripts/mcp/gsc-mcp.mjs service-account --file /path/to/key.json
 *   node scripts/mcp/gsc-mcp.mjs cli <toolName> '{"key":"value"}'
 *   node scripts/mcp/gsc-mcp.mjs tools
 *
 * Note: never writes anything except JSON-RPC frames to stdout while serving MCP.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const SERVER_NAME = "google-search-console";
const SERVER_VERSION = "1.0.0";
const DEFAULT_DOMAIN = process.env.GSC_DEFAULT_DOMAIN || "oppertunity.xyz";

const WEBMASTERS_BASE = "https://www.googleapis.com/webmasters/v3";
const INSPECTION_BASE = "https://searchconsole.googleapis.com/v1/urlInspection";
const INDEXING_BASE = "https://indexing.googleapis.com/v3";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const OAUTH_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const OAUTH_SCOPES = [
  "https://www.googleapis.com/auth/webmasters",
  "https://www.googleapis.com/auth/indexing",
].join(" ");

const CONFIG_DIR = path.join(os.homedir(), ".config", "gsc-mcp");
const CREDENTIALS_FILE = process.env.GSC_CONFIG_FILE || path.join(CONFIG_DIR, "credentials.json");

const INDEXING_API_DISCLAIMER =
  "Google's official documentation states the Indexing API is supported only for JobPosting and livestream BroadcastEvent pages. For other page types Google recommends sitemaps and internal linking (other URLs may return 200 but Google does not guarantee crawling/indexing from them). HTTP 200 means Google accepted the notification, not that the URL is already indexed.";

let cachedToken = null; // { accessToken, expiresAt, authType, source }
const siteListCache = new Map(); // token -> { at, sites }
const secretStrings = new Set();

function rememberSecret(val) {
  if (typeof val === "string" && val.length >= 8) secretStrings.add(val);
}

function redact(text) {
  let out = String(text ?? "");
  for (const s of secretStrings) {
    if (out.includes(s)) out = out.split(s).join("***REDACTED***");
  }
  return out;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readJsonSafe(filePath) {
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

export function buildServiceAccountJwt(serviceAccount, nowSeconds = Math.floor(Date.now() / 1000)) {
  const header = { alg: "RS256", typ: "JWT" };
  const payload = {
    iss: serviceAccount.client_email,
    scope: OAUTH_SCOPES,
    aud: serviceAccount.token_uri || TOKEN_URL,
    iat: nowSeconds,
    exp: nowSeconds + 3600,
  };
  const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
  const signingInput = `${b64(header)}.${b64(payload)}`;
  const signature = crypto.sign("RSA-SHA256", Buffer.from(signingInput), serviceAccount.private_key);
  return `${signingInput}.${signature.toString("base64url")}`;
}

async function postForm(url, params) {
  const body = new URLSearchParams(params).toString();
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    signal: AbortSignal.timeout(30000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const desc = data.error_description || data.error || `HTTP ${res.status}`;
    const err = new Error(`Google token exchange failed: ${desc}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

function resolveCredentials() {
  const env = process.env;
  const accessToken = env.GSC_ACCESS_TOKEN || env.GOOGLE_ACCESS_TOKEN;
  if (accessToken) {
    rememberSecret(accessToken);
    return { type: "access_token", accessToken, source: "env:GSC_ACCESS_TOKEN" };
  }

  const clientId = env.GSC_CLIENT_ID || env.GOOGLE_CLIENT_ID;
  const clientSecret = env.GSC_CLIENT_SECRET || env.GOOGLE_CLIENT_SECRET;
  const refreshToken = env.GSC_REFRESH_TOKEN || env.GOOGLE_REFRESH_TOKEN;
  if (clientId && clientSecret && refreshToken) {
    rememberSecret(clientSecret);
    rememberSecret(refreshToken);
    return { type: "oauth", clientId, clientSecret, refreshToken, source: "env" };
  }

  const saInline = env.GSC_SERVICE_ACCOUNT_JSON;
  if (saInline) {
    const parsed = typeof saInline === "string" ? JSON.parse(saInline) : saInline;
    rememberSecret(parsed.private_key);
    return { type: "service_account", serviceAccount: parsed, source: "env:GSC_SERVICE_ACCOUNT_JSON" };
  }

  const saFile = env.GSC_SERVICE_ACCOUNT_FILE || env.GOOGLE_APPLICATION_CREDENTIALS;
  if (saFile) {
    const abs = path.resolve(saFile);
    const parsed = readJsonSafe(abs);
    if (!parsed) throw new Error(`Service account file not found: ${abs}`);
    if (parsed.type === "authorized_user" && parsed.client_id && parsed.client_secret && parsed.refresh_token) {
      rememberSecret(parsed.client_secret);
      rememberSecret(parsed.refresh_token);
      return { type: "oauth", clientId: parsed.client_id, clientSecret: parsed.client_secret, refreshToken: parsed.refresh_token, source: `adc:${abs}` };
    }
    rememberSecret(parsed.private_key);
    return { type: "service_account", serviceAccount: parsed, source: `file:${abs}` };
  }

  const saved = readJsonSafe(CREDENTIALS_FILE);
  if (saved) {
    if (saved.type === "oauth" && saved.clientId && saved.clientSecret && saved.refreshToken) {
      rememberSecret(saved.clientSecret);
      rememberSecret(saved.refreshToken);
      return { ...saved, source: CREDENTIALS_FILE };
    }
    if (saved.type === "service_account") {
      const sa = saved.serviceAccount || (saved.serviceAccountFile ? readJsonSafe(saved.serviceAccountFile) : null);
      if (sa?.client_email && sa?.private_key) {
        rememberSecret(sa.private_key);
        return { type: "service_account", serviceAccount: sa, source: CREDENTIALS_FILE };
      }
    }
  }

  return null;
}

async function getAccessToken(forceRefresh = false) {
  if (!forceRefresh && cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken;
  }
  const cred = resolveCredentials();
  if (!cred) {
    const err = new Error(
      "Not authenticated with Google Search Console. Run `node scripts/mcp/gsc-mcp.mjs login --client-id ... --client-secret ...` (OAuth) or `... service-account --file ...`, or set GSC_* environment variables."
    );
    err.code = "AUTH_REQUIRED";
    throw err;
  }

  if (cred.type === "access_token") {
    cachedToken = { accessToken: cred.accessToken, expiresAt: Date.now() + 50 * 60_000, authType: cred.type, source: cred.source };
    return cachedToken;
  }

  if (cred.type === "oauth") {
    const data = await postForm(TOKEN_URL, {
      client_id: cred.clientId,
      client_secret: cred.clientSecret,
      refresh_token: cred.refreshToken,
      grant_type: "refresh_token",
    });
    rememberSecret(data.access_token);
    cachedToken = {
      accessToken: data.access_token,
      expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
      authType: cred.type,
      source: cred.source,
    };
    return cachedToken;
  }

  if (cred.type === "service_account") {
    const assertion = buildServiceAccountJwt(cred.serviceAccount);
    const data = await postForm(cred.serviceAccount.token_uri || TOKEN_URL, {
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    });
    rememberSecret(data.access_token);
    cachedToken = {
      accessToken: data.access_token,
      expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
      authType: cred.type,
      source: cred.source,
    };
    return cachedToken;
  }

  throw new Error("Unsupported credential type");
}

function getQuotaProject() {
  if (process.env.GSC_QUOTA_PROJECT || process.env.GOOGLE_CLOUD_QUOTA_PROJECT) {
    return process.env.GSC_QUOTA_PROJECT || process.env.GOOGLE_CLOUD_QUOTA_PROJECT;
  }
  const saved = readJsonSafe(CREDENTIALS_FILE);
  return saved?.quotaProject || saved?.quota_project_id || null;
}

async function googleFetch(url, { method = "GET", body, timeoutMs = 60000 } = {}) {
  const tokenInfo = await getAccessToken();
  const headers = { Authorization: `Bearer ${tokenInfo.accessToken}` };
  const quotaProject = getQuotaProject();
  if (quotaProject) headers["x-goog-user-project"] = quotaProject;
  let payload;
  if (body !== undefined && body !== null) {
    headers["Content-Type"] = "application/json; charset=UTF-8";
    payload = JSON.stringify(body);
  }

  const res = await fetch(url, { method, headers, body: payload, signal: AbortSignal.timeout(timeoutMs) });
  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text.slice(0, 500) };
  }

  if (!res.ok) {
    const gerr = data?.error || {};
    const reason = gerr.details?.find((d) => d.reason)?.reason || gerr.errors?.[0]?.reason || gerr.status || "";
    const msgText = `${gerr.message || ""} ${reason}`;
    const missingQuotaProject = /requires a quota project|quota_project|x-goog-user-project/i.test(msgText);
    const rateOrQuotaExceeded =
      res.status === 429 ||
      /^(rateLimitExceeded|userRateLimitExceeded|quotaExceeded|RATE_LIMIT_EXCEEDED|RESOURCE_EXHAUSTED)$/i.test(String(reason)) ||
      /rate limit exceeded|quota exceeded|exceeded your.*quota|queries per day/i.test(msgText);

    let hint = "";
    if (missingQuotaProject) {
      hint =
        "This GCP project needs a quota project for ADC/OAuth calls. Set `quotaProject` in ~/.config/gsc-mcp/credentials.json (or GSC_QUOTA_PROJECT env) to a GCP project where Search Console API is enabled.";
    } else if (res.status === 401 || /insufficient/i.test(msgText)) {
      hint = "Token invalid or missing webmasters scope. Re-run OAuth login so consent includes webmasters scope.";
    } else if (res.status === 403 && /forbidden|permission|insufficient/i.test(msgText)) {
      hint =
        "Permission denied on this GSC property. The authenticated Google account must be Owner/Full user of the property in Search Console. For a service account, add its client_email under GSC -> Settings -> Users and permissions.";
    } else if (rateOrQuotaExceeded) {
      hint = "Google API quota/rate limit reached. Reduce batch size or retry after quota resets (daily quotas reset at midnight Pacific Time).";
    } else if (res.status === 404) {
      hint = "Resource not found — check exact property format (`sc-domain:example.com` or `https://example.com/`) and sitemap URL.";
    }

    const err = new Error(redact(`GSC API HTTP ${res.status}: ${gerr.message || text.slice(0, 300) || res.statusText}${hint ? ` | ${hint}` : ""}`));
    err.status = res.status;
    err.reason = reason;
    err.hint = hint;
    err.isQuotaError = rateOrQuotaExceeded;
    throw err;
  }

  return data;
}

export function normalizeSiteUrl(siteUrl) {
  if (!siteUrl || typeof siteUrl !== "string") return siteUrl;
  const s = siteUrl.trim();
  if (s.startsWith("sc-domain:")) return s;
  const u = new URL(s);
  if (!u.pathname) u.pathname = "/";
  return u.toString();
}

async function fetchSites(tokenKey) {
  const cached = siteListCache.get(tokenKey);
  if (cached && Date.now() - cached.at < 5 * 60_000) return cached.sites;
  const data = await googleFetch(`${WEBMASTERS_BASE}/sites`);
  const sites = data.siteEntry || [];
  siteListCache.set(tokenKey, { at: Date.now(), sites });
  return sites;
}

async function resolveSite(explicitSiteUrl, targetDomain = DEFAULT_DOMAIN) {
  if (explicitSiteUrl && String(explicitSiteUrl).trim()) {
    return { siteUrl: normalizeSiteUrl(String(explicitSiteUrl)), autoResolved: false };
  }
  const tokenInfo = await getAccessToken();
  const sites = await fetchSites(tokenInfo.accessToken);
  if (sites.length === 0) {
    throw new Error(
      `No Google Search Console properties are accessible to this Google identity. If using a service account, add its client_email in GSC -> Settings -> Users and permissions (or Settings -> Ownership verification for domain properties).`
    );
  }
  const domainProp = sites.find((s) => s.siteUrl === `sc-domain:${targetDomain}`);
  const urlProp = sites.find((s) => normalizeSiteUrl(s.siteUrl) === `https://${targetDomain}/`);
  const anyDomain = sites.find((s) => s.siteUrl.includes(targetDomain));
  const chosen = domainProp || urlProp || anyDomain || sites[0];
  return {
    siteUrl: chosen.siteUrl,
    permissionLevel: chosen.permissionLevel,
    autoResolved: true,
    chosenFrom: sites.map((s) => ({ siteUrl: s.siteUrl, permissionLevel: s.permissionLevel })),
  };
}

function decodeXmlEntities(str) {
  return String(str)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .trim();
}

export function parseSitemapXml(xml) {
  const isIndex = /<sitemapindex\b/i.test(xml);
  const locs = [];
  const re = /<loc>\s*([\s\S]*?)\s*<\/loc>/gi;
  let m;
  while ((m = re.exec(xml)) !== null) {
    const loc = decodeXmlEntities(m[1]);
    if (loc && /^https?:\/\//i.test(loc)) locs.push(loc);
  }
  return { kind: isIndex ? "sitemapindex" : "urlset", locs };
}

async function fetchSitemapUrls(url, { maxDepth = 3, maxUrls = 100_000 } = {}, visited = new Set(), depth = 0) {
  if (visited.has(url) || depth > maxDepth || visited.size > 100) return [];
  visited.add(url);
  const res = await fetch(url, {
    headers: { "User-Agent": "GSC-MCP-Sitemap-Reader/1.0", Accept: "application/xml,text/xml,*/*" },
    signal: AbortSignal.timeout(30_000),
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`Failed to fetch sitemap ${url}: HTTP ${res.status}`);
  const xml = await res.text();
  const parsed = parseSitemapXml(xml);
  if (parsed.kind === "urlset") return parsed.locs.slice(0, maxUrls);

  const all = [];
  for (const child of parsed.locs) {
    if (all.length >= maxUrls) break;
    const childUrls = await fetchSitemapUrls(child, { maxDepth, maxUrls: maxUrls - all.length }, visited, depth + 1);
    all.push(...childUrls);
  }
  return all;
}

function summarizeInspection(url, resp) {
  const idx = resp?.inspectionResult?.indexStatusResult || {};
  const mobile = resp?.inspectionResult?.mobileUsabilityResult || {};
  const rich = resp?.inspectionResult?.richResultsResult || {};
  return {
    url,
    verdict: idx.verdict || "UNKNOWN",
    coverageState: idx.coverageState || null,
    indexingState: idx.indexingState || null,
    pageFetchState: idx.pageFetchState || null,
    robotsTxtState: idx.robotsTxtState || null,
    lastCrawlTime: idx.lastCrawlTime || null,
    crawledAs: idx.crawledAs || null,
    googleCanonical: idx.googleCanonical || null,
    userCanonical: idx.userCanonical || null,
    referringUrls: (idx.referringUrls || []).slice(0, 3),
    sitemap: idx.sitemap || [],
    mobileVerdict: mobile.verdict || null,
    richResultsVerdict: rich.verdict || null,
    inspectionResultLink: resp?.inspectionResult?.inspectionResultLink || null,
  };
}

async function collectTargetUrls(args, defaultMax) {
  if (Array.isArray(args.urls) && args.urls.length > 0) {
    return args.urls.map((u) => String(u).trim()).filter(Boolean);
  }
  const sitemapUrl = args.sitemapUrl || args.sitemapIndexUrl || `https://${DEFAULT_DOMAIN}/sitemap.xml`;
  const urls = await fetchSitemapUrls(sitemapUrl, { maxUrls: Math.max(defaultMax, args.limit || 0, args.maxUrls || defaultMax) });
  const filtered = args.filterSubstring ? urls.filter((u) => u.includes(String(args.filterSubstring))) : urls;
  const offset = Math.max(0, Number(args.offset || 0));
  const limit = Math.min(Math.max(1, Number(args.limit || defaultMax)), 100_000);
  return { urls: filtered.slice(offset, offset + limit), totalMatching: filtered.length, offset, sourceSitemap: sitemapUrl };
}

function saveReport(prefix, payload, customPath) {
  let target = customPath;
  if (target) {
    target = path.resolve(target);
    fs.mkdirSync(path.dirname(target), { recursive: true });
  } else {
    fs.mkdirSync(path.join(CONFIG_DIR, "reports"), { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    target = path.join(CONFIG_DIR, "reports", `${prefix}-${stamp}.json`);
  }
  fs.writeFileSync(target, JSON.stringify(payload, null, 2), { mode: 0o600 });
  return target;
}

// ---------------- Tool Definitions ----------------

export const TOOLS = [
  {
    name: "gsc_auth_status",
    description:
      "Check Google Search Console authentication status, credential source/type, and which GSC properties this identity can access (without exposing any secrets).",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    handler: async () => {
      const cred = resolveCredentials();
      if (!cred) {
        return {
          authenticated: false,
          hint: "No credentials found. Run OAuth browser login or configure a service account.",
          oauthLoginCommand:
            "node scripts/mcp/gsc-mcp.mjs login --client-id YOUR_CLIENT_ID --client-secret YOUR_CLIENT_SECRET",
          serviceAccountCommand:
            "node scripts/mcp/gsc-mcp.mjs service-account --file /path/to/service-account-key.json",
          notes: [
            "Service accounts must be added as users in Search Console -> Settings -> Users and permissions (use the client_email).",
            "OAuth login uses your own Google account that already owns/verified the site.",
          ],
        };
      }
      const t = await getAccessToken(true);
      const sites = await fetchSites(t.accessToken).catch((e) => ({ error: e.message }));
      return {
        authenticated: true,
        authType: t.authType,
        credentialSource: t.source,
        tokenExpiresAt: new Date(t.expiresAt).toISOString(),
        sites: Array.isArray(sites) ? sites : sites,
      };
    },
  },
  {
    name: "gsc_list_sites",
    description: "List all Google Search Console properties accessible to the authenticated Google account or service account.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    handler: async () => {
      const t = await getAccessToken();
      const sites = await fetchSites(t.accessToken);
      return { count: sites.length, sites };
    },
  },
  {
    name: "gsc_list_sitemaps",
    description: "List sitemaps submitted to a GSC property with download status, errors, warnings and submitted/indexed content counts.",
    inputSchema: {
      type: "object",
      properties: {
        siteUrl: { type: "string", description: "GSC property (e.g. sc-domain:oppertunity.xyz or https://oppertunity.xyz/). Auto-detected if omitted." },
      },
      additionalProperties: false,
    },
    handler: async (args) => {
      const { siteUrl, ...meta } = await resolveSite(args.siteUrl);
      const data = await googleFetch(`${WEBMASTERS_BASE}/sites/${encodeURIComponent(siteUrl)}/sitemaps`);
      return {
        siteUrl,
        ...meta,
        sitemaps: (data.sitemap || []).map((s) => ({
          path: s.path,
          type: s.type,
          isSitemapsIndex: s.isSitemapsIndex,
          isPending: s.isPending,
          lastSubmitted: s.lastSubmitted,
          lastDownloaded: s.lastDownloaded,
          errors: s.errors ? Number(s.errors) : 0,
          warnings: s.warnings ? Number(s.warnings) : 0,
          contents: (s.contents || []).map((c) => ({ type: c.type, submitted: c.submitted, indexed: c.indexed })),
        })),
      };
    },
  },
  {
    name: "gsc_submit_sitemap",
    description: "Submit (or re-submit to trigger a fresh fetch of) one sitemap URL in a GSC property.",
    inputSchema: {
      type: "object",
      properties: {
        sitemapUrl: { type: "string", description: "Full sitemap URL, e.g. https://oppertunity.xyz/sitemap.xml" },
        siteUrl: { type: "string", description: "GSC property. Auto-detected if omitted." },
      },
      required: ["sitemapUrl"],
      additionalProperties: false,
    },
    handler: async (args) => {
      const { siteUrl } = await resolveSite(args.siteUrl);
      await googleFetch(
        `${WEBMASTERS_BASE}/sites/${encodeURIComponent(siteUrl)}/sitemaps/${encodeURIComponent(args.sitemapUrl)}`,
        { method: "PUT", body: undefined }
      );
      return {
        ok: true,
        siteUrl,
        submittedSitemap: args.sitemapUrl,
        note: "Sitemap submission accepted by Google Search Console. Google fetches sitemaps asynchronously; check gsc_list_sitemaps in a few minutes for downloaded counts.",
      };
    },
  },
  {
    name: "gsc_submit_sitemap_index",
    description:
      "Fetch a sitemap index (default https://oppertunity.xyz/sitemap.xml), submit every child sitemap AND the index itself to Google Search Console, then return the current sitemap list.",
    inputSchema: {
      type: "object",
      properties: {
        sitemapIndexUrl: { type: "string", description: "Sitemap index URL. Defaults to https://oppertunity.xyz/sitemap.xml" },
        siteUrl: { type: "string", description: "GSC property. Auto-detected if omitted." },
        includeIndex: { type: "boolean", description: "Also submit the index URL itself (default true)." },
      },
      additionalProperties: false,
    },
    handler: async (args) => {
      const indexUrl = args.sitemapIndexUrl || `https://${DEFAULT_DOMAIN}/sitemap.xml`;
      const { siteUrl } = await resolveSite(args.siteUrl);
      const res = await fetch(indexUrl, { signal: AbortSignal.timeout(30_000) });
      if (!res.ok) {
        throw new Error(
          `Cannot fetch ${indexUrl} (HTTP ${res.status}). The new sitemap index must be live on the website before Google can fetch it.`
        );
      }
      const xml = await res.text();
      const parsed = parseSitemapXml(xml);
      const targets = parsed.kind === "sitemapindex" ? parsed.locs : [indexUrl];
      if (parsed.kind === "sitemapindex" && args.includeIndex !== false) targets.push(indexUrl);

      const results = [];
      for (const s of targets) {
        try {
          await googleFetch(
            `${WEBMASTERS_BASE}/sites/${encodeURIComponent(siteUrl)}/sitemaps/${encodeURIComponent(s)}`,
            { method: "PUT", body: undefined }
          );
          results.push({ sitemapUrl: s, ok: true });
        } catch (e) {
          results.push({ sitemapUrl: s, ok: false, error: redact(e.message) });
        }
        await sleep(300);
      }

      await sleep(2000);
      const listed = await googleFetch(`${WEBMASTERS_BASE}/sites/${encodeURIComponent(siteUrl)}/sitemaps`);
      return {
        siteUrl,
        fetchedIndex: indexUrl,
        indexKind: parsed.kind,
        childSitemapsFound: parsed.kind === "sitemapindex" ? parsed.locs.length : 0,
        submitted: results,
        allSubmittedOk: results.every((r) => r.ok),
        currentGscSitemaps: (listed.sitemap || []).map((s) => ({
          path: s.path,
          isSitemapsIndex: s.isSitemapsIndex,
          isPending: s.isPending,
          lastDownloaded: s.lastDownloaded || null,
          errors: s.errors ? Number(s.errors) : 0,
          warnings: s.warnings ? Number(s.warnings) : 0,
          contents: s.contents || [],
        })),
        note: "Sitemap submission tells Google where your pages are; Googlebot decides crawl and index timing. Use gsc_list_sitemaps after a few minutes to see discovered URL counts.",
      };
    },
  },
  {
    name: "gsc_delete_sitemap",
    description: "Remove a sitemap submission from a GSC property (does not affect indexing of pages already discovered).",
    inputSchema: {
      type: "object",
      properties: {
        sitemapUrl: { type: "string" },
        siteUrl: { type: "string" },
      },
      required: ["sitemapUrl"],
      additionalProperties: false,
    },
    handler: async (args) => {
      const { siteUrl } = await resolveSite(args.siteUrl);
      await googleFetch(
        `${WEBMASTERS_BASE}/sites/${encodeURIComponent(siteUrl)}/sitemaps/${encodeURIComponent(args.sitemapUrl)}`,
        { method: "DELETE" }
      );
      return { ok: true, siteUrl, deletedSitemap: args.sitemapUrl };
    },
  },
  {
    name: "gsc_inspect_url",
    description:
      "Inspect one URL using Google's official URL Inspection API: index verdict, coverage state (indexed / crawled not indexed / discovered not indexed), last crawl, canonicals, mobile and rich results.",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "Exact URL inside the GSC property, e.g. https://oppertunity.xyz/hi/hub/ssc" },
        siteUrl: { type: "string", description: "GSC property that contains this URL. Auto-detected if omitted." },
        languageCode: { type: "string", description: "e.g. en-US or hi-IN (default en-US)" },
      },
      required: ["url"],
      additionalProperties: false,
    },
    handler: async (args) => {
      const { siteUrl } = await resolveSite(args.siteUrl);
      const data = await googleFetch(`${INSPECTION_BASE}/index:inspect`, {
        method: "POST",
        body: { inspectionUrl: args.url, siteUrl, languageCode: args.languageCode || "en-US" },
      });
      return { siteUrl, ...summarizeInspection(args.url, data) };
    },
  },
  {
    name: "gsc_inspect_urls",
    description:
      "Batch URL Inspection API checks from explicit `urls` OR a sitemap/sitemap-index (`sitemapUrl`, default site sitemap.xml). Returns summary by verdict and coverageState, saves full report to a JSON file, and respects Google's quotas (~2000 inspections/day/site, 600/min).",
    inputSchema: {
      type: "object",
      properties: {
        urls: { type: "array", items: { type: "string" }, description: "Explicit URLs to inspect (max 2000 per call)." },
        sitemapUrl: { type: "string", description: "Sitemap or sitemap-index URL to read URLs from when `urls` not given." },
        limit: { type: "number", description: "Max URLs to inspect in this batch (default 100, max 2000)." },
        offset: { type: "number", description: "Skip first N matching URLs from sitemap (default 0) — for paging through large batches." },
        filterSubstring: { type: "string", description: "Only include URLs containing this substring (e.g. '/hi/' or '/jobs/')." },
        requestsPerSecond: { type: "number", description: "Max requests per second (default 8, capped at 10 = 600/min Google limit)." },
        concurrency: { type: "number", description: "Parallel in-flight requests (default 8, max 20) — paced by requestsPerSecond." },
        maxDurationMs: { type: "number", description: "Soft time budget in ms (default 180000 = 3 min, 0 disables). Partial results and pendingUrls are always checkpointed to reportFile." },
        siteUrl: { type: "string", description: "GSC property. Auto-detected if omitted." },
        reportPath: { type: "string", description: "Optional custom file path to save full JSON results." },
      },
      additionalProperties: false,
    },
    handler: async (args) => {
      const { siteUrl } = await resolveSite(args.siteUrl);
      const limit = Math.min(Math.max(1, Number(args.limit || 100)), 2000);
      let targets;
      let pagination = {};
      if (Array.isArray(args.urls) && args.urls.length > 0) {
        targets = args.urls.map((u) => String(u).trim()).filter(Boolean).slice(0, 2000);
      } else {
        const sitemapUrl = args.sitemapUrl || `https://${DEFAULT_DOMAIN}/sitemap.xml`;
        const offset = Math.max(0, Number(args.offset || 0));
        const all = await fetchSitemapUrls(sitemapUrl, { maxUrls: 100_000 });
        const filtered = args.filterSubstring ? all.filter((u) => u.includes(args.filterSubstring)) : all;
        targets = filtered.slice(offset, offset + limit);
        pagination = { sourceSitemap: sitemapUrl, totalMatching: filtered.length, offset };
      }

      const rps = Math.min(Math.max(1, Number(args.requestsPerSecond || 8)), 10);
      const concurrency = Math.min(Math.max(1, Number(args.concurrency || 8)), 20);
      const maxDurationMs = Math.max(0, Number(args.maxDurationMs ?? 180_000));
      const intervalMs = Math.ceil(1000 / rps);
      const rows = new Array(targets.length);
      let nextIndex = 0;
      let doneCount = 0;
      let consecutiveErrors = 0;
      let stoppedReason = null;
      const startedAt = Date.now();
      const targetReportPath =
        args.reportPath || path.join(CONFIG_DIR, "reports", `url-inspection-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);

      const writeCheckpoint = () => {
        try {
          saveReport(
            "url-inspection",
            {
              siteUrl,
              startedAt: new Date(startedAt).toISOString(),
              updatedAt: new Date().toISOString(),
              pagination,
              requested: targets.length,
              completedCount: doneCount,
              pendingUrls: targets.filter((_, idx) => !rows[idx]),
              stoppedReason,
              results: rows.filter(Boolean),
            },
            targetReportPath
          );
        } catch {
          // best-effort checkpoint — never fail the batch on checkpoint I/O
        }
      };

      let slotChain = Promise.resolve();
      let lastSlotTime = 0;
      const takeSlot = () => {
        const p = slotChain.then(async () => {
          const now = Date.now();
          const target = Math.max(now, lastSlotTime + intervalMs);
          lastSlotTime = target;
          if (target > now) await sleep(target - now);
        });
        slotChain = p.catch(() => {});
        return p;
      };

      const inspectWithRetry = async (u) => {
        for (let attempt = 0; ; attempt++) {
          try {
            return await googleFetch(`${INSPECTION_BASE}/index:inspect`, {
              method: "POST",
              body: { inspectionUrl: u, siteUrl, languageCode: "en-US" },
              timeoutMs: 45_000,
            });
          } catch (e) {
            const transient = (e.status === 429 && !/per day|daily/i.test(e.message)) || (e.status >= 500 && e.status < 600);
            if (transient && attempt < 2) {
              await sleep(2000 * (attempt + 1) * (attempt + 1));
              continue;
            }
            throw e;
          }
        }
      };

      const worker = async () => {
        while (!stoppedReason) {
          if (maxDurationMs > 0 && Date.now() - startedAt >= maxDurationMs) {
            stoppedReason = `Time budget (${maxDurationMs}ms) reached after inspecting part of the batch. Remaining URLs are saved in pendingUrls in reportFile — pass them as \`urls\` to continue.`;
            break;
          }
          const i = nextIndex++;
          if (i >= targets.length) return;
          const u = targets[i];
          await takeSlot();
          try {
            const data = await inspectWithRetry(u);
            rows[i] = summarizeInspection(u, data);
            consecutiveErrors = 0;
          } catch (e) {
            consecutiveErrors++;
            rows[i] = { url: u, error: redact(e.message), status: e.status || null };
            if (e.isQuotaError || e.status === 429) {
              stoppedReason = `Stopped near item ${i + 1}/${targets.length} due to Google URL Inspection quota/rate limit. Remaining URLs are saved in pendingUrls in reportFile.`;
            } else if (consecutiveErrors >= 15) {
              stoppedReason = `Stopped after ${consecutiveErrors} consecutive errors (last HTTP ${e.status || "unknown"}). Remaining URLs are in pendingUrls.`;
            }
          }
          doneCount++;
          if (doneCount % 20 === 0) writeCheckpoint();
        }
      };
      await Promise.all(Array.from({ length: Math.min(concurrency, Math.max(1, targets.length)) }, () => worker()));
      const finalRows = rows.filter(Boolean);

      const byVerdict = {};
      const byCoverage = {};
      let errors = 0;
      for (const r of finalRows) {
        if (r.error) {
          errors++;
          continue;
        }
        byVerdict[r.verdict] = (byVerdict[r.verdict] || 0) + 1;
        const c = r.coverageState || "Unknown";
        byCoverage[c] = (byCoverage[c] || 0) + 1;
      }

      const pendingUrls = targets.filter((_, idx) => !rows[idx]);
      const reportFile = saveReport(
        "url-inspection",
        {
          siteUrl,
          startedAt: new Date(startedAt).toISOString(),
          finishedAt: new Date().toISOString(),
          pagination,
          requested: targets.length,
          completedCount: doneCount,
          pendingUrls,
          stoppedReason,
          results: finalRows,
        },
        targetReportPath
      );

      return {
        siteUrl,
        ...pagination,
        requested: targets.length,
        completedCount: doneCount,
        inspected: finalRows.length - errors,
        errors,
        byVerdict,
        byCoverage,
        stoppedReason,
        reportFile,
        pendingUrlsSample: pendingUrls.slice(0, 10),
        sampleResults: finalRows.slice(0, 30),
        note: "URL Inspection reports the last known index status from Google. It does NOT push URLs into the index. New pages may show 'URL is unknown to Google' until Googlebot crawls the sitemap or discovers internal links.",
      };
    },
  },
  {
    name: "gsc_publish_indexing",
    description:
      "Send URL_UPDATED or URL_DELETED notifications via Google's official Indexing API (indexing.googleapis.com). Officially intended for JobPosting / BroadcastEvent URLs. Reports real per-URL responses and stops on daily quota (default 200/day/project).",
    inputSchema: {
      type: "object",
      properties: {
        urls: { type: "array", items: { type: "string" }, description: "URLs to notify (required unless useSitemapJobUrls is true)." },
        useSitemapJobUrls: {
          type: "boolean",
          description: "If true, fetch URLs from sitemap and filter to job detail pages (those with JobPosting structured data cannot be auto-guaranteed by URL alone — pass explicit job URLs whenever possible).",
        },
        sitemapUrl: { type: "string" },
        filterSubstring: { type: "string", description: "Filter sitemap URLs by substring when useSitemapJobUrls=true (e.g. '/hi/jobs/')." },
        type: { type: "string", enum: ["URL_UPDATED", "URL_DELETED"], description: "Notification type (default URL_UPDATED)" },
        limit: { type: "number", description: "Max URLs to publish in this batch (default 100, max 200 to stay inside default daily quota)." },
        offset: { type: "number" },
        requestsPerSecond: { type: "number", description: "Max requests per second (default 4, max 10)" },
      },
      additionalProperties: false,
    },
    handler: async (args) => {
      const type = args.type === "URL_DELETED" ? "URL_DELETED" : "URL_UPDATED";
      const defaultLimit = Array.isArray(args.urls) && args.urls.length > 0 ? Math.min(args.urls.length, 200) : 100;
      const limit = Math.min(Math.max(1, Number(args.limit || defaultLimit)), 200);
      let targets = [];
      let pagination = {};
      if (Array.isArray(args.urls) && args.urls.length > 0) {
        targets = args.urls.map((u) => String(u).trim()).filter(Boolean).slice(0, limit);
      } else if (args.useSitemapJobUrls || args.sitemapUrl) {
        const sitemapUrl = args.sitemapUrl || `https://${DEFAULT_DOMAIN}/sitemap.xml`;
        const all = await fetchSitemapUrls(sitemapUrl, { maxUrls: 100_000 });
        const sub = args.filterSubstring || "/jobs/";
        const filtered = all.filter((u) => u.includes(sub));
        const offset = Math.max(0, Number(args.offset || 0));
        targets = filtered.slice(offset, offset + limit);
        pagination = { sourceSitemap: sitemapUrl, filterSubstring: sub, totalMatching: filtered.length, offset };
      } else {
        throw new Error("Provide `urls` array, or set `useSitemapJobUrls: true` with a `filterSubstring` (e.g. '/jobs/').");
      }

      const rps = Math.min(Math.max(1, Number(args.requestsPerSecond || 4)), 10);
      const intervalMs = Math.ceil(1000 / rps);
      const results = [];
      let stoppedReason = null;
      let consecutiveErrors = 0;

      for (let i = 0; i < targets.length; i++) {
        const u = targets[i];
        const start = Date.now();
        try {
          const data = await googleFetch(`${INDEXING_BASE}/urlNotifications:publish`, {
            method: "POST",
            body: { url: u, type },
          });
          results.push({ url: u, ok: true, publishTime: data?.urlNotificationMetadata?.latestUpdate?.publishTime || null });
          consecutiveErrors = 0;
        } catch (e) {
          consecutiveErrors++;
          results.push({ url: u, ok: false, status: e.status || null, error: redact(e.message) });
          if (e.isQuotaError || e.status === 429 || /quota|daily|limit/i.test(e.message)) {
            stoppedReason = `Stopped at item ${i + 1}/${targets.length} due to Indexing API quota/rate limit. Resume later (next offset if from sitemap: ${(pagination.offset || 0) + i + 1}).`;
            break;
          }
          if (consecutiveErrors >= 10) {
            stoppedReason = `Stopped after 10 consecutive API errors (last HTTP ${e.status || "unknown"}). Fix the underlying error before retrying.`;
            break;
          }
        }
        const elapsed = Date.now() - start;
        if (elapsed < intervalMs) await sleep(intervalMs - elapsed);
      }

      const okCount = results.filter((r) => r.ok).length;
      const failed = results.filter((r) => !r.ok);
      return {
        notificationType: type,
        ...pagination,
        attempted: results.length,
        accepted: okCount,
        failedCount: failed.length,
        stoppedReason,
        note: INDEXING_API_DISCLAIMER,
        results: results.slice(0, 50),
        failures: failed.slice(0, 50),
      };
    },
  },
  {
    name: "gsc_search_analytics",
    description: "Query Google Search Console Search Analytics: clicks, impressions, CTR and average position by query, page, date, country or device.",
    inputSchema: {
      type: "object",
      properties: {
        startDate: { type: "string", description: "YYYY-MM-DD (default: 28 days ago)" },
        endDate: { type: "string", description: "YYYY-MM-DD (default: 3 days ago)" },
        dimensions: {
          type: "array",
          items: { type: "string", enum: ["query", "page", "date", "country", "device", "searchAppearance"] },
          description: "Default [\"query\"]",
        },
        rowLimit: { type: "number", description: "Default 100 (max 25000)" },
        startRow: { type: "number", description: "Default 0" },
        searchType: { type: "string", description: "web, image, video, news, discover, googleNews (default web)" },
        pageFilterContains: { type: "string", description: "Only include rows where page URL contains this substring." },
        queryFilterContains: { type: "string", description: "Only include rows where query contains this text." },
        siteUrl: { type: "string" },
      },
      additionalProperties: false,
    },
    handler: async (args) => {
      const { siteUrl } = await resolveSite(args.siteUrl);
      const fmt = (d) => d.toISOString().slice(0, 10);
      const now = new Date();
      const startDate = args.startDate || fmt(new Date(now.getTime() - 28 * 86400_000));
      const endDate = args.endDate || fmt(new Date(now.getTime() - 3 * 86400_000));
      const filters = [];
      if (args.pageFilterContains) {
        filters.push({ filters: [{ dimension: "page", operator: "contains", expression: args.pageFilterContains }] });
      }
      if (args.queryFilterContains) {
        filters.push({ filters: [{ dimension: "query", operator: "contains", expression: args.queryFilterContains }] });
      }
      const body = {
        startDate,
        endDate,
        dimensions: args.dimensions?.length ? args.dimensions : ["query"],
        rowLimit: Math.min(Math.max(1, Number(args.rowLimit || 100)), 25000),
        startRow: Math.max(0, Number(args.startRow || 0)),
        type: args.searchType || "web",
        dataState: "final",
      };
      if (filters.length) body.dimensionFilterGroups = filters;

      const data = await googleFetch(`${WEBMASTERS_BASE}/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`, {
        method: "POST",
        body,
      });
      const rows = (data.rows || []).map((r) => ({
        keys: r.keys,
        clicks: r.clicks,
        impressions: r.impressions,
        ctr: Number(((r.ctr || 0) * 100).toFixed(2)) / 100,
        position: Number((r.position || 0).toFixed(2)),
      }));
      return { siteUrl, startDate, endDate, rowCount: rows.length, rows, responseAggregationType: data.responseAggregationType || null };
    },
  },
];

const TOOL_MAP = new Map(TOOLS.map((t) => [t.name, t]));

// ---------------- OAuth Loopback Login ----------------

function openInBrowser(url) {
  try {
    if (process.platform === "darwin") {
      spawn("open", [url], { stdio: "ignore", detached: true }).unref();
    } else if (process.platform === "win32") {
      spawn("cmd", ["/c", "start", "", url], { stdio: "ignore", detached: true }).unref();
    } else {
      spawn("xdg-open", [url], { stdio: "ignore", detached: true }).unref();
    }
  } catch {
    // ignore — URL is printed to terminal as well
  }
}

function parseCliFlags(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith("--")) {
        out[key] = next;
        i++;
      } else {
        out[key] = true;
      }
    } else {
      out._.push(a);
    }
  }
  return out;
}

async function runOAuthLogin(flags) {
  const clientId = flags["client-id"] || process.env.GSC_CLIENT_ID || process.env.GOOGLE_CLIENT_ID;
  const clientSecret = flags["client-secret"] || process.env.GSC_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error(
      "Missing --client-id and --client-secret.\n" +
        "Create an OAuth 2.0 'Desktop app' client in Google Cloud Console (APIs & Services -> Credentials) with Google Search Console API enabled, then run:\n" +
        "  node scripts/mcp/gsc-mcp.mjs login --client-id <ID> --client-secret <SECRET>"
    );
  }

  const state = crypto.randomBytes(16).toString("hex");
  const server = http.createServer();

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  const redirectUri = `http://127.0.0.1:${port}/oauth2callback`;

  const code = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error("OAuth login timed out after 5 minutes."));
    }, 5 * 60_000);

    server.on("request", (req, res) => {
      const u = new URL(req.url || "/", `http://127.0.0.1:${port}`);
      if (u.pathname !== "/oauth2callback") {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const errParam = u.searchParams.get("error");
      if (errParam) {
        clearTimeout(timeout);
        res.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
        res.end(`<h2>Google authorization failed: ${errParam}</h2><p>You can close this tab.</p>`);
        reject(new Error(`Google OAuth error: ${errParam}`));
        return;
      }
      if (u.searchParams.get("state") !== state) {
        clearTimeout(timeout);
        res.writeHead(400, { "Content-Type": "text/plain" });
        res.end("Invalid OAuth state.");
        reject(new Error("OAuth state mismatch (possible CSRF or stale tab). Please run login again."));
        return;
      }
      const authCode = u.searchParams.get("code");
      clearTimeout(timeout);
      if (!authCode) {
        res.writeHead(400, { "Content-Type": "text/plain" });
        res.end("No authorization code received.");
        reject(new Error("No authorization code in callback."));
        return;
      }
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(
        "<!doctype html><html><body style='font-family:system-ui;padding:40px;text-align:center'><h1 style='color:#16a34a'>Connected to Google Search Console</h1><p>You can close this tab and return to your terminal / OpenCode.</p></body></html>"
      );
      resolve(authCode);
    });

    const authUrl = new URL(OAUTH_AUTH_URL);
    authUrl.searchParams.set("client_id", clientId);
    authUrl.searchParams.set("redirect_uri", redirectUri);
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("scope", OAUTH_SCOPES);
    authUrl.searchParams.set("access_type", "offline");
    authUrl.searchParams.set("prompt", "consent");
    authUrl.searchParams.set("state", state);

    console.log("\nOpening Google sign-in in your default browser...");
    console.log("If the browser does not open automatically, open this URL:\n");
    console.log(authUrl.toString());
    console.log("\nWaiting for Google redirect on", redirectUri, "...");
    openInBrowser(authUrl.toString());
  });

  server.close();
  const data = await postForm(TOKEN_URL, {
    client_id: clientId,
    client_secret: clientSecret,
    code,
    grant_type: "authorization_code",
    redirect_uri: redirectUri,
  });

  if (!data.refresh_token) {
    throw new Error("Google did not return a refresh_token. Revoke app access at https://myaccount.google.com/permissions and run login again.");
  }

  fs.mkdirSync(path.dirname(CREDENTIALS_FILE), { recursive: true, mode: 0o700 });
  fs.writeFileSync(
    CREDENTIALS_FILE,
    JSON.stringify(
      { type: "oauth", clientId, clientSecret, refreshToken: data.refresh_token, savedAt: new Date().toISOString() },
      null,
      2
    ),
    { mode: 0o600 }
  );
  fs.chmodSync(CREDENTIALS_FILE, 0o600);
  rememberSecret(clientSecret);
  rememberSecret(data.refresh_token);

  // Verify access immediately and print accessible properties.
  cachedToken = null;
  try {
    const sites = await fetchSites("post-login");
    console.log(`\nSuccess! Credentials saved to ${CREDENTIALS_FILE} (permissions 600).`);
    console.log(`Accessible Search Console properties (${sites.length}):`);
    for (const s of sites) console.log(`  - ${s.siteUrl} (${s.permissionLevel})`);
  } catch (e) {
    console.log(`\nSaved credentials to ${CREDENTIALS_FILE}, but listing sites returned: ${redact(e.message)}`);
  }
}

function saveServiceAccountConfig(flags) {
  const file = flags.file || flags["service-account-file"];
  if (!file) {
    throw new Error("Usage: node scripts/mcp/gsc-mcp.mjs service-account --file /path/to/service-account-key.json");
  }
  const abs = path.resolve(file);
  const sa = readJsonSafe(abs);
  if (!sa?.client_email || !sa?.private_key) {
    throw new Error(`Invalid service account key file (missing client_email or private_key): ${abs}`);
  }
  fs.mkdirSync(path.dirname(CREDENTIALS_FILE), { recursive: true, mode: 0o700 });
  fs.writeFileSync(
    CREDENTIALS_FILE,
    JSON.stringify({ type: "service_account", serviceAccountFile: abs, clientEmail: sa.client_email, savedAt: new Date().toISOString() }, null, 2),
    { mode: 0o600 }
  );
  fs.chmodSync(CREDENTIALS_FILE, 0o600);
  console.log(`Saved service account config (${sa.client_email}) to ${CREDENTIALS_FILE}`);
  console.log("IMPORTANT: Add this exact client_email in Search Console -> Settings -> Users and permissions (Full permission):");
  console.log(`  ${sa.client_email}`);
}

// ---------------- MCP stdio Transport ----------------

function respond(id, result) {
  process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id, result })}\n`);
}

function respondError(id, code, message, data) {
  const err = { jsonrpc: "2.0", id, error: { code, message } };
  if (data !== undefined) err.error.data = data;
  process.stdout.write(`${JSON.stringify(err)}\n`);
}

async function handleRpcMessage(msg) {
  if (!msg || typeof msg !== "object") return;
  const { id, method, params } = msg;
  const isNotification = id === undefined || id === null;

  try {
    switch (method) {
      case "initialize": {
        const protocolVersion = typeof params?.protocolVersion === "string" ? params.protocolVersion : "2024-11-05";
        respond(id, {
          protocolVersion,
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: SERVER_NAME, version: SERVER_VERSION },
          instructions:
            "Google Search Console tools. If not authenticated, run `node scripts/mcp/gsc-mcp.mjs login --client-id ... --client-secret ...` (OAuth) or configure a service account. Note: Google has no public 'request indexing' API for arbitrary URLs — sitemap submission, internal links and URL Inspection are the official mechanisms.",
        });
        break;
      }
      case "ping":
        respond(id, {});
        break;
      case "tools/list":
        respond(id, {
          tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })),
        });
        break;
      case "tools/call": {
        const toolName = params?.name;
        const tool = TOOL_MAP.get(toolName);
        if (!tool) {
          respond(id, {
            content: [{ type: "text", text: JSON.stringify({ error: `Unknown tool: ${toolName}` }) }],
            isError: true,
          });
          break;
        }
        try {
          const result = await tool.handler(params?.arguments || {});
          respond(id, {
            content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
            isError: false,
          });
        } catch (e) {
          respond(id, {
            content: [
              {
                type: "text",
                text: JSON.stringify(
                  { error: redact(e.message || String(e)), status: e.status || null, code: e.code || null, hint: e.hint || null },
                  null,
                  2
                ),
              },
            ],
            isError: true,
          });
        }
        break;
      }
      default:
        if (isNotification || method?.startsWith("notifications/")) return;
        if (method === "resources/list") return respond(id, { resources: [] });
        if (method === "prompts/list") return respond(id, { prompts: [] });
        respondError(id, -32601, `Method not found: ${method}`);
    }
  } catch (e) {
    if (!isNotification) respondError(id, -32603, redact(e.message || String(e)));
  }
}

function startStdioServer() {
  process.stdin.setEncoding("utf8");
  let buffer = "";
  process.stdin.on("data", (chunk) => {
    buffer += chunk;
    let idx;
    while ((idx = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, idx).trim();
      buffer = buffer.slice(idx + 1);
      if (!line) continue;
      try {
        const parsed = JSON.parse(line);
        if (Array.isArray(parsed)) {
          for (const item of parsed) void handleRpcMessage(item);
        } else {
          void handleRpcMessage(parsed);
        }
      } catch (e) {
        process.stderr.write(`[${SERVER_NAME}] Invalid JSON line ignored: ${e.message}\n`);
      }
    }
  });
  process.stdin.on("end", () => process.exit(0));
  process.on("SIGINT", () => process.exit(0));
  process.on("SIGTERM", () => process.exit(0));
  process.stderr.write(`[${SERVER_NAME}] MCP stdio server v${SERVER_VERSION} started.\n`);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args[0] === "stdio" || args[0] === "--stdio") {
    startStdioServer();
    return;
  }
  if (args[0] === "login") {
    await runOAuthLogin(parseCliFlags(args.slice(1)));
    return;
  }
  if (args[0] === "service-account") {
    saveServiceAccountConfig(parseCliFlags(args.slice(1)));
    return;
  }
  if (args[0] === "tools") {
    for (const t of TOOLS) console.log(`${t.name} — ${t.description}`);
    return;
  }
  if (args[0] === "cli") {
    const toolName = args[1];
    const tool = TOOL_MAP.get(toolName);
    if (!tool) {
      console.error(`Unknown tool '${toolName}'. Available: ${TOOLS.map((t) => t.name).join(", ")}`);
      process.exit(1);
    }
    let toolArgs = {};
    if (args[2]) {
      if (args[2].startsWith("{") || args[2].startsWith("[")) {
        toolArgs = JSON.parse(args[2]);
      } else {
        // allow passing a file path containing JSON args
        toolArgs = JSON.parse(fs.readFileSync(args[2], "utf8"));
      }
    }
    const result = await tool.handler(toolArgs);
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  console.error("Usage: node scripts/mcp/gsc-mcp.mjs [stdio|login|service-account|tools|cli <tool> '<json>']");
  process.exit(1);
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isDirectRun) {
  main().catch((e) => {
    console.error(redact(e.message || String(e)));
    process.exit(1);
  });
}
