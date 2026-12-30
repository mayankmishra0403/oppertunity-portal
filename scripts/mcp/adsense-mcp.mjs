#!/usr/bin/env node
/**
 * Google AdSense MCP Server (zero-dependency Node.js ESM, stdio JSON-RPC 2.0)
 *
 * Connects to Google AdSense Management API v2 using OAuth 2.0 (read-only scope)
 * with an optional x-goog-user-project quota project header. Also reads official
 * AdSense emails via Gmail read-only scope and performs public ads.txt / ad-code /
 * robots.txt checks (no auth required for public checks).
 *
 * All tools are strictly READ-ONLY. Never modifies AdSense settings.
 *
 * CLI:
 *   node scripts/mcp/adsense-mcp.mjs login [--force] [--client-id ... --client-secret ...]
 *   node scripts/mcp/adsense-mcp.mjs tools
 *   node scripts/mcp/adsense-mcp.mjs cli <tool> '<json>'
 */

import {
  SCOPES,
  SHARED_LOGIN_SCOPES,
  GoogleMcpError,
  getAccessToken,
  getQuotaProject,
  googleApiGet,
  isDirectScriptRun,
  loadSharedCredentials,
  redact,
  runCliMain,
  searchGmailMessages,
  getGmailMessage,
  startStdioServer,
} from "./google-mcp-auth.mjs";

const SERVER_NAME = "google-adsense";
const SERVER_VERSION = "1.0.0";
const ADSENSE_BASE = "https://adsense.googleapis.com/v2";

// Verbatim meanings from Google's official AdSense Management API v2 discovery `Site.state.enumDescriptions`.
export const SITE_STATE_MEANING = {
  STATE_UNSPECIFIED: "State unspecified.",
  REQUIRES_REVIEW:
    "Either: the site hasn't been checked yet, OR the site is inactive and needs another review before it can show ads again (AdSense UI 'Requires review').",
  GETTING_READY:
    "Google is running some checks on the site. This usually takes a few days, but in some cases it can take two to four weeks. (Google is still checking/reviewing the site — NOT approved to serve ads yet.)",
  READY: "The site is ready to show ads.",
  NEEDS_ATTENTION: "Publisher needs to fix some issues before the site is ready to show ads.",
};

// ---------------- Pure helpers (exported for unit tests) ----------------

export function formatAccountPath(input) {
  if (!input || typeof input !== "string") return null;
  const trimmed = input.trim();
  if (trimmed.startsWith("accounts/")) return trimmed.split("/").slice(0, 2).join("/");
  if (trimmed.startsWith("pub-")) return `accounts/${trimmed}`;
  if (/^\d{10,20}$/.test(trimmed)) return `accounts/pub-${trimmed}`;
  throw new GoogleMcpError(`Invalid AdSense account format: "${input}". Use "accounts/pub-..." or "pub-...".`, {
    code: "INVALID_ACCOUNT",
  });
}

export function computeDefaultDateRange({ days = 28, startDate, endDate, now = new Date() } = {}) {
  const parseYmd = (s) => {
    const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) throw new GoogleMcpError(`Date must be YYYY-MM-DD, got "${s}"`, { code: "INVALID_DATE" });
    return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
  };
  const fmtYmd = (d) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
  const toParts = (dt) => ({ year: dt.getUTCFullYear(), month: dt.getUTCMonth() + 1, day: dt.getUTCDate() });

  if (startDate && endDate) {
    return { start: parseYmd(startDate), end: parseYmd(endDate), startStr: startDate, endStr: endDate };
  }
  const safeDays = Math.min(Math.max(Number(days) || 28, 1), 365);
  const endDt = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  endDt.setUTCDate(endDt.getUTCDate() - 3); // AdSense finalized earnings lag ~24-72h
  const startDt = new Date(endDt);
  startDt.setUTCDate(startDt.getUTCDate() - (safeDays - 1));
  return {
    start: toParts(startDt),
    end: toParts(endDt),
    startStr: fmtYmd(startDt),
    endStr: fmtYmd(endDt),
  };
}

export function parseAdsTxtPublisherIds(adsTxt) {
  const lines = String(adsTxt || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
  const googleLines = lines.filter((l) => /^google\.com\s*,/i.test(l));
  const publisherIds = [
    ...new Set(
      googleLines
        .map((l) => l.match(/\bpub-\d{10,20}\b/i)?.[0])
        .filter(Boolean)
        .map((p) => p.toLowerCase())
    ),
  ];
  return { totalNonCommentLines: lines.length, googleLines, publisherIds };
}

function extractMetaTagContent(html, metaName) {
  const tags = String(html || "").match(/<meta\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const nameMatch = tag.match(/\bname\s*=\s*["']([^"']+)["']/i);
    if (nameMatch && nameMatch[1].toLowerCase() === metaName.toLowerCase()) {
      const contentMatch = tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i);
      return contentMatch ? contentMatch[1] : "";
    }
  }
  return null;
}

export function summarizeHtmlAdSense(html) {
  const s = String(html || "");
  const caPubIds = [...new Set(s.match(/ca-pub-\d{10,20}/g) || [])];
  const scripts = s.match(/<script\b[^>]*adsbygoogle\.js[^>]*>/gi) || [];
  const scriptSrcs = scripts
    .map((t) => t.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1])
    .filter(Boolean);
  const insTags = (s.match(/<ins\b[^>]*>/gi) || []).filter((t) => /adsbygoogle/i.test(t));
  const adSlots = [
    ...new Set(
      insTags
        .map((t) => t.match(/\bdata-ad-slot\s*=\s*["']([^"']+)["']/i)?.[1])
        .filter(Boolean)
    ),
  ];
  return {
    caPubIds,
    adScriptPresent: scripts.length > 0,
    adScriptSrcs: scriptSrcs,
    metaAdsenseAccount: extractMetaTagContent(s, "google-adsense-account"),
    adSlotInsCount: insTags.length,
    dataAdSlots: adSlots,
    adSenseReadyPlaceholderCount: (s.match(/Google AdSense Ready/g) || []).length,
    complianceLinksPresent: {
      privacy: /href=["'][^"']*privacy[^"']*["']/i.test(s),
      about: /href=["'][^"']*about[^"']*["']/i.test(s),
      contact: /href=["'][^"']*contact[^"']*["']/i.test(s),
    },
  };
}

export function parseMediapartnersRobots(robotsTxt) {
  const groups = [];
  let current = null;
  for (const rawLine of String(robotsTxt || "").split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const val = m[2].trim();
    if (key === "user-agent") {
      if (current && current.rules.length > 0) {
        groups.push(current);
        current = { agents: [], rules: [] };
      }
      if (!current) current = { agents: [], rules: [] };
      current.agents.push(val.toLowerCase());
    } else if (current && (key === "allow" || key === "disallow")) {
      current.rules.push({ type: key, path: val });
    }
  }
  if (current && current.rules.length > 0) groups.push(current);

  const specific = groups.filter((g) => g.agents.includes("mediapartners-google"));
  const wildcard = groups.filter((g) => g.agents.includes("*"));
  const applicable = specific.length ? specific : wildcard;
  const rules = applicable.flatMap((g) => g.rules);

  // Longest matching path rule wins; ties prefer Allow.
  let decision = "allow";
  let bestLen = -1;
  for (const r of rules) {
    if (!r.path) continue;
    const prefix = r.path.endsWith("*") ? r.path.slice(0, -1) : r.path;
    if ("/".startsWith(prefix) || prefix === "") {
      if (prefix.length > bestLen || (prefix.length === bestLen && r.type === "allow")) {
        bestLen = prefix.length;
        decision = r.type === "disallow" ? "disallow" : "allow";
      }
    }
  }

  return {
    mediapartnersSpecificGroupFound: specific.length > 0,
    usedGroup: specific.length ? "Mediapartners-Google" : wildcard.length ? "*" : null,
    applicableRules: rules,
    allowedOnHomepage: decision === "allow",
  };
}

// ---------------- Internal helpers ----------------

async function listAllAccounts() {
  const j = await googleApiGet(`${ADSENSE_BASE}/accounts`, {
    requiredScopes: [SCOPES.adsenseReadonly],
    params: { pageSize: 50 },
  });
  return j.accounts || [];
}

async function resolveAccountName(accountInput) {
  const explicit = formatAccountPath(accountInput || process.env.ADSENSE_ACCOUNT || loadSharedCredentials()?.account);
  if (explicit) return explicit;
  const accounts = await listAllAccounts();
  if (!accounts.length) {
    throw new GoogleMcpError("This Google account has no AdSense accounts (or no permission to view any).", {
      code: "NO_ADSENSE_ACCOUNT",
      hint: "Log in with the Google account that owns your AdSense account (ca-pub-...).",
    });
  }
  return accounts[0].name;
}

function safeAccountSuffix(account) {
  return account.split("/").slice(1).join("/");
}

async function fetchTextSafe(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; OpportunityAdSenseCheck/1.0)" },
      redirect: "follow",
      signal: controller.signal,
    });
    const text = await res.text();
    return { ok: res.ok, status: res.status, contentType: res.headers.get("content-type") || "", text };
  } catch (e) {
    return { ok: false, status: 0, error: redact(e.message || String(e)), contentType: "", text: "" };
  } finally {
    clearTimeout(timer);
  }
}

// ---------------- Tools ----------------

export const TOOLS = [
  {
    name: "adsense_auth_status",
    description:
      "Check whether Google AdSense OAuth is connected, which scopes are granted (AdSense read-only, Gmail read-only), the quota project, and live accessible AdSense accounts. Never throws on missing auth — returns exact login instructions.",
    inputSchema: { type: "object", properties: {} },
    handler: async () => {
      const shared = loadSharedCredentials();
      const out = {
        server: SERVER_NAME,
        version: SERVER_VERSION,
        sharedCredentialsFilePresent: Boolean(shared),
        quotaProject: getQuotaProject(),
        authenticated: false,
        grantedScopes: [],
        missingScopes: { adsenseReadonly: true, gmailReadonly: true },
        accounts: null,
        loginCommand: "node scripts/mcp/adsense-mcp.mjs login",
        note: "One login (`login`) authorizes BOTH AdSense MCP and Google Play Console MCP via a shared token in ~/.config/google-mcp/credentials.json.",
      };
      try {
        const t = await getAccessToken({ requiredScopes: [] });
        out.authenticated = true;
        out.grantedScopes = String(t.scope || "").split(/\s+/).filter(Boolean);
        out.missingScopes = {
          adsenseReadonly: !out.grantedScopes.includes(SCOPES.adsenseReadonly),
          gmailReadonly: !out.grantedScopes.includes(SCOPES.gmailReadonly),
        };
        if (!out.missingScopes.adsenseReadonly) {
          const accounts = await listAllAccounts();
          out.accounts = accounts.map((a) => ({
            name: a.name,
            displayName: a.displayName,
            state: a.state,
            pendingTasks: a.pendingTasks || [],
            currencyCode: a.currencyCode,
          }));
        }
      } catch (e) {
        out.error = redact(e.message || String(e));
        out.errorCode = e.code || null;
        if (e.details?.missingScopes) out.missingScopeList = e.details.missingScopes;
      }
      return out;
    },
  },
  {
    name: "adsense_list_accounts",
    description: "List AdSense accounts accessible to the authenticated Google account, including state, currency, and pending account tasks (e.g. identity/PIN verification).",
    inputSchema: {
      type: "object",
      properties: { pageSize: { type: "integer", minimum: 1, maximum: 100, default: 50 } },
    },
    handler: async (args) => {
      const j = await googleApiGet(`${ADSENSE_BASE}/accounts`, {
        requiredScopes: [SCOPES.adsenseReadonly],
        params: { pageSize: args.pageSize || 50 },
      });
      return {
        count: (j.accounts || []).length,
        nextPageToken: j.nextPageToken || null,
        accounts: (j.accounts || []).map((a) => ({
          name: a.name,
          accountResourceName: a.name,
          pubId: a.name?.replace("accounts/", ""),
          displayName: a.displayName,
          state: a.state,
          pendingTasks: a.pendingTasks || [],
          timeZone: a.timeZone,
          createTime: a.createTime,
          premium: a.premium,
          raw: a,
        })),
      };
    },
  },
  {
    name: "adsense_list_sites",
    description:
      "List all sites added to an AdSense account with their exact Google review state (READY, GETTING_READY, REQUIRES_REVIEW, NEEDS_ATTENTION) and whether Auto Ads is enabled.",
    inputSchema: {
      type: "object",
      properties: {
        account: { type: "string", description: "AdSense account ID/name (accounts/pub-... or pub-...). Optional — auto-resolves first account." },
        pageSize: { type: "integer", minimum: 1, maximum: 200, default: 200 },
      },
    },
    handler: async (args) => {
      const account = await resolveAccountName(args.account);
      const j = await googleApiGet(`${ADSENSE_BASE}/${account}/sites`, {
        requiredScopes: [SCOPES.adsenseReadonly],
        params: { pageSize: args.pageSize || 200 },
      });
      const sites = (j.sites || []).map((s) => ({
        name: s.name,
        domain: s.domain,
        state: s.state,
        stateMeaning: SITE_STATE_MEANING[s.state] || s.state,
        autoAdsEnabled: s.autoAdsEnabled ?? null,
      }));
      return {
        account,
        accountId: safeAccountSuffix(account),
        count: sites.length,
        nextPageToken: j.nextPageToken || null,
        sites,
      };
    },
  },
  {
    name: "adsense_get_site",
    description:
      "Get the exact AdSense review/approval state for a specific site domain (default oppertunity.xyz), plus Auto Ads setting. If the domain is not added to AdSense yet, returns that fact and lists which sites ARE in the account.",
    inputSchema: {
      type: "object",
      properties: {
        domain: { type: "string", default: "oppertunity.xyz", description: "Site domain, e.g. oppertunity.xyz" },
        account: { type: "string", description: "Optional AdSense account (accounts/pub-... or pub-...)" },
      },
    },
    handler: async (args) => {
      const domain = (args.domain || "oppertunity.xyz").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "");
      const account = await resolveAccountName(args.account);
      const j = await googleApiGet(`${ADSENSE_BASE}/${account}/sites`, {
        requiredScopes: [SCOPES.adsenseReadonly],
        params: { pageSize: 200 },
      });
      const allSites = j.sites || [];
      const match = allSites.find((s) => String(s.domain || "").toLowerCase().replace(/^www\./, "") === domain);
      if (!match) {
        return {
          found: false,
          domain,
          account,
          message: `"${domain}" is NOT added to this AdSense account. Add it at https://adsense.google.com/sites — AdSense cannot review or serve ads on a domain that is not listed under Sites.`,
          existingSitesOnAccount: allSites.map((s) => ({ domain: s.domain, state: s.state, autoAdsEnabled: s.autoAdsEnabled ?? null })),
        };
      }
      return {
        found: true,
        domain: match.domain,
        state: match.state,
        stateMeaning: SITE_STATE_MEANING[match.state] || match.state,
        adsAllowedToServe: match.state === "READY",
        autoAdsEnabled: match.autoAdsEnabled ?? null,
        stateNote:
          match.state === "GETTING_READY"
            ? "Site review/checks are still running on Google's side. You do not need to change site code for Auto Ads — ads start serving once Google moves the site to READY."
            : match.state === "REQUIRES_REVIEW"
            ? "Site has not been checked yet (or is inactive). In AdSense -> Sites, click the site and submit/request review if you have not already."
            : null,
        autoAdsNote:
          match.autoAdsEnabled === true
            ? "Auto Ads is ON — once site state reaches READY, Google can inject ads automatically using only the adsbygoogle.js script already in <head> (no manual slot ID needed for Auto Ads). Check earnings/impressions report to confirm ads are actually serving."
            : match.autoAdsEnabled === false
            ? "Auto Ads is OFF — ads ONLY show inside manual ad units (<ins data-ad-slot=...>). If site code renders 0 <ins class=adsbygoogle> slots, NO ads will appear even if state is READY."
            : null,
        name: match.name,
        raw: match,
      };
    },
  },
  {
    name: "adsense_list_policy_issues",
    description:
      "List AdSense policy violations / enforcement actions on the account (AdSense API v2 policyIssues) — action (WARNED, AD_SERVING_RESTRICTED, AD_SERVING_DISABLED...), affected site/URL, policy topics, and first/last detected dates.",
    inputSchema: {
      type: "object",
      properties: {
        account: { type: "string" },
        pageSize: { type: "integer", minimum: 1, maximum: 200, default: 100 },
      },
    },
    handler: async (args) => {
      const account = await resolveAccountName(args.account);
      const j = await googleApiGet(`${ADSENSE_BASE}/${account}/policyIssues`, {
        requiredScopes: [SCOPES.adsenseReadonly],
        params: { pageSize: args.pageSize || 100 },
      });
      const issues = j.policyIssues || [];
      return {
        account,
        count: issues.length,
        hasPolicyIssues: issues.length > 0,
        nextPageToken: j.nextPageToken || null,
        issues,
      };
    },
  },
  {
    name: "adsense_list_alerts",
    description: "List AdSense account alerts (INFO, WARNING, SEVERE) such as ads.txt issues, crawler errors, ad serving limits, or payment/identity notices.",
    inputSchema: {
      type: "object",
      properties: {
        account: { type: "string" },
        languageCode: { type: "string", default: "en" },
        maxResults: { type: "integer", minimum: 1, maximum: 200, default: 50 },
      },
    },
    handler: async (args) => {
      const account = await resolveAccountName(args.account);
      const j = await googleApiGet(`${ADSENSE_BASE}/${account}/alerts`, {
        requiredScopes: [SCOPES.adsenseReadonly],
        params: { languageCode: args.languageCode || "en" },
      });
      const all = j.alerts || [];
      const limit = args.maxResults || 50;
      return {
        account,
        totalReturned: all.length,
        severeCount: all.filter((a) => a.severity === "SEVERE").length,
        warningCount: all.filter((a) => a.severity === "WARNING").length,
        alerts: all.slice(0, limit),
      };
    },
  },
  {
    name: "adsense_list_ad_units",
    description:
      "List AdSense ad units with their exact numeric slot IDs (`slotId` / `adUnitId` — value for `data-ad-slot` or NEXT_PUBLIC_ADSENSE_SLOT), state, ad format, and live ad code snippet when available.",
    inputSchema: {
      type: "object",
      properties: {
        account: { type: "string" },
        adClient: { type: "string", description: "Optional ad client ID e.g. ca-pub-1350030335514411 (auto-discovered if omitted)" },
        includeAdCode: { type: "boolean", default: false, description: "Fetch full adCode snippet per unit (slower)" },
        maxUnits: { type: "integer", minimum: 1, maximum: 500, default: 100 },
      },
    },
    handler: async (args) => {
      const account = await resolveAccountName(args.account);
      let adClients = [];
      if (args.adClient) {
        let clean = args.adClient.trim();
        if (clean.startsWith("adclients/")) clean = clean.slice("adclients/".length);
        if (clean.startsWith("accounts/")) {
          // allow full resource name
          adClients = [{ name: clean }];
        } else {
          if (clean.startsWith("pub-")) clean = `ca-${clean}`;
          adClients = [{ name: `${account}/adclients/${clean}` }];
        }
      } else {
        const acRes = await googleApiGet(`${ADSENSE_BASE}/${account}/adclients`, {
          requiredScopes: [SCOPES.adsenseReadonly],
          params: { pageSize: 50 },
        });
        adClients = acRes.adClients || [];
      }

      const unitsOut = [];
      const clientErrors = [];
      for (const client of adClients) {
        try {
          const auRes = await googleApiGet(`${ADSENSE_BASE}/${client.name}/adunits`, {
            requiredScopes: [SCOPES.adsenseReadonly],
            params: { pageSize: 100 },
          });
          for (const u of auRes.adUnits || []) {
            const adUnitId = String(u.name || "").split("/").pop();
            const entry = {
              name: u.name,
              displayName: u.displayName,
              state: u.state,
              adFormat: u.contentAdsSettings?.adFormat || null,
              responsive: u.contentAdsSettings?.responsive || null,
              adClient: client.name,
              adUnitId,
              slotId: adUnitId,
              envVarExample: `NEXT_PUBLIC_ADSENSE_SLOT=${adUnitId}`,
            };
            if (args.includeAdCode) {
              try {
                const codeRes = await googleApiGet(`${ADSENSE_BASE}/${u.name}/adcode`, { requiredScopes: [SCOPES.adsenseReadonly] });
                entry.adCode = codeRes.adCode || null;
              } catch (e) {
                entry.adCodeError = redact(e.message);
              }
            }
            unitsOut.push(entry);
            if (unitsOut.length >= (args.maxUnits || 100)) break;
          }
        } catch (e) {
          clientErrors.push({ adClient: client.name, error: redact(e.message) });
        }
        if (unitsOut.length >= (args.maxUnits || 100)) break;
      }

      return {
        account,
        adClientsChecked: adClients.map((c) => ({ name: c.name, state: c.state || null, productCode: c.productCode || null })),
        count: unitsOut.length,
        adUnits: unitsOut,
        hint:
          unitsOut.length > 0
            ? "Pick a DISPLAY ad unit's `slotId` and set it as GitHub repo variable NEXT_PUBLIC_ADSENSE_SLOT (or pass per-slot `slot` prop) so <AdSlot> renders <ins class='adsbygoogle'>."
            : "No ad units found — create one at AdSense -> Ads -> Overview -> By ad unit -> Display ads, then copy its numeric ad unit ID into NEXT_PUBLIC_ADSENSE_SLOT.",
        clientErrors: clientErrors.length ? clientErrors : undefined,
      };
    },
  },
  {
    name: "adsense_report_earnings",
    description:
      "Generate an AdSense earnings/performance report (estimated earnings, page views, impressions, clicks, RPM) for a date range (default last 28 finalized days) — overall or broken down by SITE_DOMAIN_NAME / DATE.",
    inputSchema: {
      type: "object",
      properties: {
        account: { type: "string" },
        days: { type: "integer", minimum: 1, maximum: 365, default: 28 },
        startDate: { type: "string", description: "YYYY-MM-DD (overrides days when used with endDate)" },
        endDate: { type: "string", description: "YYYY-MM-DD" },
        dimensions: {
          type: "array",
          items: { type: "string" },
          description: 'Optional dimensions e.g. ["SITE_DOMAIN_NAME"] or ["DATE"]',
        },
        metrics: {
          type: "array",
          items: { type: "string" },
          description: "AdSense metrics (default ESTIMATED_EARNINGS, PAGE_VIEWS, IMPRESSIONS, CLICKS, PAGE_VIEWS_RPM)",
        },
        currencyCode: { type: "string", description: "ISO currency e.g. USD or INR (defaults to account currency)" },
        limit: { type: "integer", minimum: 1, maximum: 1000 },
      },
    },
    handler: async (args) => {
      const account = await resolveAccountName(args.account);
      const range = computeDefaultDateRange({ days: args.days || 28, startDate: args.startDate, endDate: args.endDate });
      const metrics = args.metrics?.length
        ? args.metrics
        : ["ESTIMATED_EARNINGS", "PAGE_VIEWS", "IMPRESSIONS", "CLICKS", "PAGE_VIEWS_RPM"];
      const params = {
        "startDate.year": range.start.year,
        "startDate.month": range.start.month,
        "startDate.day": range.start.day,
        "endDate.year": range.end.year,
        "endDate.month": range.end.month,
        "endDate.day": range.end.day,
        metrics,
      };
      if (args.dimensions?.length) params.dimensions = args.dimensions;
      if (args.currencyCode) params.currencyCode = args.currencyCode;
      if (args.limit) params.limit = args.limit;

      const j = await googleApiGet(`${ADSENSE_BASE}/${account}/reports:generate`, {
        requiredScopes: [SCOPES.adsenseReadonly],
        params,
      });
      return {
        account,
        startDate: range.startStr,
        endDate: range.endStr,
        metrics,
        dimensions: args.dimensions || [],
        headers: j.headers || [],
        totals: j.totals || null,
        averages: j.averages || null,
        rowCount: (j.rows || []).length,
        rows: j.rows || [],
        warnings: j.warnings || [],
      };
    },
  },
  {
    name: "adsense_check_site_setup",
    description:
      "Public (no-auth) AdSense readiness check on a live URL: ads.txt presence & publisher IDs, <head> adsbygoogle.js script & meta google-adsense-account, rendered <ins class='adsbygoogle'> slot count, robots.txt Mediapartners-Google rules, and privacy/about/contact links.",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", default: "https://oppertunity.xyz/hi", description: "Full page URL to inspect (origin is used for ads.txt and robots.txt)" },
      },
    },
    handler: async (args) => {
      let target;
      try {
        target = new URL(args.url || "https://oppertunity.xyz/hi");
      } catch {
        throw new GoogleMcpError(`Invalid URL: ${args.url}`, { code: "INVALID_URL" });
      }
      if (target.protocol !== "http:" && target.protocol !== "https:") {
        throw new GoogleMcpError("URL must start with http:// or https://", { code: "INVALID_URL" });
      }
      const origin = target.origin;
      const adsTxtUrl = `${origin}/ads.txt`;
      const robotsUrl = `${origin}/robots.txt`;

      const [pageRes, adsTxtRes, robotsRes] = await Promise.all([
        fetchTextSafe(target.toString()),
        fetchTextSafe(adsTxtUrl),
        fetchTextSafe(robotsUrl),
      ]);

      const htmlSummary = summarizeHtmlAdSense(pageRes.text);
      const adsTxtParsed = adsTxtRes.ok ? parseAdsTxtPublisherIds(adsTxtRes.text) : { totalNonCommentLines: 0, googleLines: [], publisherIds: [] };
      const robotsParsed = robotsRes.ok
        ? parseMediapartnersRobots(robotsRes.text)
        : { error: robotsRes.error || `HTTP ${robotsRes.status}` };

      const metaPub = htmlSummary.metaAdsenseAccount || htmlSummary.caPubIds[0] || null;
      const metaPubNormalized = metaPub ? metaPub.replace(/^ca-pub-/, "pub-").toLowerCase() : null;
      const publisherIdMatch = Boolean(metaPubNormalized && adsTxtParsed.publisherIds.includes(metaPubNormalized));

      const findings = [];
      if (!adsTxtRes.ok) findings.push(`ads.txt is not reachable (HTTP ${adsTxtRes.status}) — AdSense shows "ads.txt not found" warning.`);
      else if (!adsTxtParsed.googleLines.length) findings.push("ads.txt has no `google.com` seller line — add `google.com, pub-<ID>, DIRECT, f08c47fec0942fa0`.");
      else findings.push(`ads.txt OK (${adsTxtRes.status}) with publisher line: ${adsTxtParsed.googleLines.join(" | ")}`);

      if (publisherIdMatch) findings.push(`Publisher ID matches between page (${metaPub}) and ads.txt.`);
      else findings.push(`Publisher ID mismatch or missing (page meta/ids: ${htmlSummary.metaAdsenseAccount || htmlSummary.caPubIds.join(",") || "none"}, ads.txt pub IDs: ${adsTxtParsed.publisherIds.join(",") || "none"}).`);

      findings.push(htmlSummary.adScriptPresent ? `adsbygoogle.js script is present in HTML (${htmlSummary.adScriptSrcs.length} tag(s)).` : "adsbygoogle.js script NOT found in HTML!");
      findings.push(
        htmlSummary.metaAdsenseAccount
          ? `<meta name="google-adsense-account"> tag present (${htmlSummary.metaAdsenseAccount}).`
          : `Optional <meta name="google-adsense-account" content="${metaPub || "ca-pub-..."}"> tag is missing (recommended for ownership verification).`
      );
      findings.push(
        htmlSummary.adSlotInsCount > 0
          ? `${htmlSummary.adSlotInsCount} <ins class="adsbygoogle"> slot(s) rendered in raw HTML with slot IDs: ${htmlSummary.dataAdSlots.join(", ") || "(none)"}.`
          : `0 manual <ins class="adsbygoogle"> slots in HTML. Manual AdSlot component likely skipped rendering because NEXT_PUBLIC_ADSENSE_SLOT is not set. If Auto Ads is OFF in AdSense, NO ads can show until ad units are placed.`
      );
      if (robotsParsed && robotsParsed.allowedOnHomepage !== undefined) {
        findings.push(robotsParsed.allowedOnHomepage ? `robots.txt allows Mediapartners-Google on homepage (group: ${robotsParsed.usedGroup}).` : "robots.txt BLOCKS Mediapartners-Google on homepage — AdSense crawler cannot read site!");
      }

      const notes = [
        "Note on <ins> count: ad units injected by client-side JS or Auto Ads may not appear in initial server HTML — check with AdSense API `adsense_get_site` (autoAdsEnabled + state) and `adsense_report_earnings` (impressions) for ground truth.",
        "Policy note: AdSense is approved for websites. Serving AdSense ads inside a WebView / TWA Android app is against AdSense placement policies — use AdMob for in-app ads (or hide ad slots for TWA User-Agent / android-app referrer).",
      ];

      return {
        url: target.toString(),
        origin,
        pageStatus: pageRes.status,
        adsTxt: { status: adsTxtRes.status, contentType: adsTxtRes.contentType, ...adsTxtParsed },
        robots: robotsParsed,
        html: htmlSummary,
        checks: {
          adsTxtReachable: Boolean(adsTxtRes.ok),
          adsTxtHasGoogleLine: adsTxtParsed.googleLines.length > 0,
          publisherIdMatch,
          adScriptPresent: htmlSummary.adScriptPresent,
          metaAdsenseAccountPresent: Boolean(htmlSummary.metaAdsenseAccount),
          manualAdSlotsInHtml: htmlSummary.adSlotInsCount,
          mediapartnersAllowed: robotsParsed.allowedOnHomepage ?? null,
        },
        findings,
        notes,
      };
    },
  },
  {
    name: "adsense_list_notifications",
    description:
      "Read recent official Google AdSense notification emails from Gmail (site approval/rejection, ad serving limits, policy notices, payment/PIN alerts) via read-only Gmail scope.",
    inputSchema: {
      type: "object",
      properties: {
        days: { type: "integer", minimum: 1, maximum: 365, default: 60 },
        maxResults: { type: "integer", minimum: 1, maximum: 50, default: 15 },
        query: { type: "string", description: "Custom Gmail search query (overrides default AdSense sender/subject filter)" },
      },
    },
    handler: async (args) => {
      const days = Math.min(Math.max(Number(args.days) || 60, 1), 365);
      const q =
        args.query ||
        `newer_than:${days}d (from:adsense OR from:google.com subject:"AdSense" OR subject:"ad serving" OR subject:"ads.txt")`;
      const res = await searchGmailMessages({
        query: q,
        maxResults: Math.min(Math.max(Number(args.maxResults) || 15, 1), 50),
        bodyChars: 1200,
      });
      return res;
    },
  },
  {
    name: "adsense_get_notification",
    description: "Read the full decoded plain-text body of one Gmail message by its messageId (for an email found via adsense_list_notifications).",
    inputSchema: {
      type: "object",
      required: ["messageId"],
      properties: {
        messageId: { type: "string" },
        maxChars: { type: "integer", minimum: 500, maximum: 20000, default: 8000 },
      },
    },
    handler: async (args) => {
      if (!args.messageId) throw new GoogleMcpError("messageId is required", { code: "MISSING_MESSAGE_ID" });
      return getGmailMessage(args.messageId, { maxChars: args.maxChars || 8000 });
    },
  },
];

export async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args[0] === "stdio" || args[0] === "--stdio") {
    startStdioServer({
      serverName: SERVER_NAME,
      serverVersion: SERVER_VERSION,
      instructions:
        "Google AdSense read-only tools. If not authenticated or scopes missing, run `node scripts/mcp/adsense-mcp.mjs login` — one browser Allow authorizes BOTH AdSense and Google Play Console MCP servers (shared OAuth credentials in ~/.config/google-mcp/credentials.json). `adsense_check_site_setup` works with zero authentication.",
      tools: TOOLS,
    });
    return;
  }
  await runCliMain({
    tools: TOOLS,
    defaultLoginScopes: SHARED_LOGIN_SCOPES,
    usage: "Usage: node scripts/mcp/adsense-mcp.mjs [stdio|login [--force]]|tools|cli <tool> '<json>']",
  });
}

if (isDirectScriptRun(import.meta.url)) {
  main().catch((e) => {
    console.error(redact(e.message || String(e)));
    if (e.hint) console.error(`Hint: ${e.hint}`);
    process.exit(1);
  });
}
