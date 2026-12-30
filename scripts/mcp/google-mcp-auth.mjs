/**
 * Shared zero-dependency Google OAuth 2.0 / Service Account / Gmail helpers
 * for the AdSense and Google Play Console MCP servers.
 *
 * Credentials are stored outside the repository under ~/.config/google-mcp/
 * with mode 0600. Secrets are never logged.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";

export const SHARED_CONFIG_DIR = process.env.GOOGLE_MCP_CONFIG_DIR || path.join(os.homedir(), ".config", "google-mcp");
export const SHARED_CREDENTIALS_FILE = process.env.GOOGLE_MCP_CREDENTIALS_FILE || path.join(SHARED_CONFIG_DIR, "credentials.json");
export const PLAY_SERVICE_ACCOUNT_FILE = process.env.PLAY_SERVICE_ACCOUNT_FILE || path.join(SHARED_CONFIG_DIR, "play-service-account.json");

const GSC_CREDENTIALS_FILE = path.join(os.homedir(), ".config", "gsc-mcp", "credentials.json");
const GCLOUD_ADC_FILE = path.join(os.homedir(), ".config", "gcloud", "application_default_credentials.json");

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const AUTH_URL = "https://accounts.google.com/o/oauth2/auth";
const GMAIL_BASE = "https://gmail.googleapis.com/gmail/v1/users/me";

export const SCOPES = {
  openid: "openid",
  email: "https://www.googleapis.com/auth/userinfo.email",
  adsenseReadonly: "https://www.googleapis.com/auth/adsense.readonly",
  gmailReadonly: "https://www.googleapis.com/auth/gmail.readonly",
  androidpublisher: "https://www.googleapis.com/auth/androidpublisher",
  playDeveloperReporting: "https://www.googleapis.com/auth/playdeveloperreporting",
};

// Default consent scopes (all non-restricted).
// NOTE: `gmail.readonly` is a Google RESTRICTED scope — Google rejects it on Cloud SDK's default
// OAuth client with Error 403 `restricted_client` ("This app is blocked"). Keep it OUT of defaults;
// opt in via `login --scopes ...` together with `--client-id`/`--client-secret` of your own OAuth client.
export const SHARED_LOGIN_SCOPES = [
  SCOPES.openid,
  SCOPES.email,
  SCOPES.adsenseReadonly,
  SCOPES.androidpublisher,
];

export class GoogleMcpError extends Error {
  constructor(message, { code = null, status = null, hint = null, details = null } = {}) {
    super(message);
    this.name = "GoogleMcpError";
    this.code = code;
    this.status = status;
    this.hint = hint;
    this.details = details;
  }
}

// ---------------- File & secret helpers ----------------

export function readJsonSafe(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

export function atomicWriteJson(file, obj, mode = 0o600) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  fs.chmodSync(path.dirname(file), 0o700);
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), { mode });
  fs.chmodSync(tmp, mode);
  fs.renameSync(tmp, file);
}

export function redact(str) {
  let out = String(str ?? "");
  const cred = loadSharedCredentials();
  const secrets = [cred?.refreshToken, cred?.clientSecret, cachedToken?.token];
  for (const s of secrets) {
    if (s && String(s).length >= 6) out = out.split(String(s)).join("[REDACTED]");
  }
  // Also mask generic bearer tokens just in case.
  return out.replace(/(ya29\.[A-Za-z0-9_.-]{20,})/g, "[REDACTED_TOKEN]");
}

function base64url(input) {
  return Buffer.from(input).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function makePkcePair() {
  const verifier = base64url(crypto.randomBytes(48));
  const challenge = base64url(crypto.createHash("sha256").update(verifier).digest());
  return { verifier, challenge, method: "S256" };
}

export function scopeList(scopeString) {
  return String(scopeString || "")
    .split(/\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function findMissingScopes(grantedScopeString, requiredScopes = []) {
  const granted = new Set(scopeList(grantedScopeString));
  return requiredScopes.filter((s) => !granted.has(s));
}

// ---------------- Credentials resolution ----------------

export function loadSharedCredentials() {
  const raw = readJsonSafe(SHARED_CREDENTIALS_FILE);
  if (!raw) return null;
  if (raw.type === "oauth" || (raw.clientId && raw.refreshToken)) {
    return {
      type: "oauth",
      clientId: raw.clientId,
      clientSecret: raw.clientSecret,
      refreshToken: raw.refreshToken,
      quotaProject: raw.quotaProject || null,
      scopes: raw.scopes || "",
    };
  }
  return null;
}

export function loadDefaultOAuthClient() {
  const shared = loadSharedCredentials();
  if (shared?.clientId && shared?.clientSecret) {
    return { clientId: shared.clientId, clientSecret: shared.clientSecret };
  }
  const gsc = readJsonSafe(GSC_CREDENTIALS_FILE);
  if (gsc?.clientId && gsc?.clientSecret) {
    return { clientId: gsc.clientId, clientSecret: gsc.clientSecret };
  }
  const adc = readJsonSafe(GCLOUD_ADC_FILE);
  if (adc?.client_id && adc?.client_secret) {
    return { clientId: adc.client_id, clientSecret: adc.client_secret };
  }
  return null;
}

export function getQuotaProject() {
  const shared = loadSharedCredentials();
  const gsc = readJsonSafe(GSC_CREDENTIALS_FILE);
  return process.env.GOOGLE_MCP_QUOTA_PROJECT || shared?.quotaProject || gsc?.quotaProject || null;
}

function loadFallbackOauthCredentials() {
  // Fallback 1: explicit environment refresh token (CI / power users).
  if (process.env.GOOGLE_MCP_REFRESH_TOKEN) {
    const def = loadDefaultOAuthClient();
    return {
      clientId: process.env.GOOGLE_MCP_CLIENT_ID || def?.clientId,
      clientSecret: process.env.GOOGLE_MCP_CLIENT_SECRET || def?.clientSecret,
      refreshToken: process.env.GOOGLE_MCP_REFRESH_TOKEN,
      scopes: process.env.GOOGLE_MCP_SCOPES || "",
    };
  }
  // Fallback 2: gcloud Application Default Credentials (only works for scopes it already holds).
  const adc = readJsonSafe(GCLOUD_ADC_FILE);
  if (adc?.type === "authorized_user" && adc.refresh_token && adc.client_id && adc.client_secret) {
    return { clientId: adc.client_id, clientSecret: adc.client_secret, refreshToken: adc.refresh_token, scopes: "" };
  }
  return null;
}

export function getPlayServiceAccountCredentials() {
  if (!fs.existsSync(PLAY_SERVICE_ACCOUNT_FILE)) return null;
  const sa = readJsonSafe(PLAY_SERVICE_ACCOUNT_FILE);
  if (!sa?.client_email || !sa?.private_key) return null;
  return sa;
}

// ---------------- Token minting ----------------

let cachedToken = null; // { token, scope, expiresAt, cacheKey }
const saTokenCache = new Map(); // email -> { token, expiresAt }

async function fetchWithTimeout(url, opts = {}, timeoutMs = 30000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...opts, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function postForm(url, params) {
  const res = await fetchWithTimeout(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(params),
  });
  const text = await res.text();
  let json = {};
  try {
    json = JSON.parse(text);
  } catch {
    json = { error_description: text.slice(0, 300) };
  }
  if (!res.ok) {
    throw new GoogleMcpError(`Google token endpoint error: ${json.error_description || json.error || res.status}`, {
      code: json.error || "TOKEN_ERROR",
      status: res.status,
      hint:
        json.error === "invalid_grant"
          ? `Refresh token expired or revoked. Run the login command again to re-authorize.`
          : null,
    });
  }
  return json;
}

async function fetchTokenInfoScope(accessToken) {
  try {
    const res = await fetchWithTimeout(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`, {}, 15000);
    if (!res.ok) return "";
    const j = await res.json();
    return j.scope || "";
  } catch {
    return "";
  }
}

function signServiceAccountJwt(sa, scopes) {
  const header = { alg: "RS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const claims = {
    iss: sa.client_email,
    scope: scopes.join(" "),
    aud: sa.token_uri || TOKEN_URL,
    iat: now,
    exp: now + 3600,
  };
  const unsigned = `${base64url(JSON.stringify(header))}.${base64url(JSON.stringify(claims))}`;
  const sig = crypto.sign("RSA-SHA256", Buffer.from(unsigned), sa.private_key);
  return `${unsigned}.${base64url(sig)}`;
}

export async function getServiceAccountAccessToken(scopes, { forceRefresh = false } = {}) {
  const sa = getPlayServiceAccountCredentials();
  if (!sa) {
    throw new GoogleMcpError(`No Play service account configured at ${PLAY_SERVICE_ACCOUNT_FILE}.`, {
      code: "NO_SERVICE_ACCOUNT",
      hint: `Run: node scripts/mcp/play-console-mcp.mjs service-account --file /path/to/service-account.json`,
    });
  }
  const key = `${sa.client_email}|${scopes.slice().sort().join(" ")}`;
  const cached = saTokenCache.get(key);
  if (!forceRefresh && cached && Date.now() < cached.expiresAt) return { token: cached.token, scope: scopes.join(" ") };

  const jwt = signServiceAccountJwt(sa, scopes);
  const data = await postForm(TOKEN_URL, {
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion: jwt,
  });
  const expiresAt = Date.now() + (data.expires_in || 3600) * 1000 - 60000;
  saTokenCache.set(key, { token: data.access_token, expiresAt });
  return { token: data.access_token, scope: scopes.join(" ") };
}

/**
 * Obtain a valid OAuth access token.
 * @param {object} opts
 * @param {string[]} opts.requiredScopes - scopes that must have been granted
 * @param {boolean} opts.allowServiceAccount - prefer configured Play service account if present
 * @param {boolean} opts.forceRefresh - bypass in-memory token cache
 * @param {string} [opts.accessTokenEnv] - env var name holding a direct access token (tests / CI)
 */
export async function getAccessToken({ requiredScopes = [], allowServiceAccount = false, forceRefresh = false, accessTokenEnv = "GOOGLE_MCP_ACCESS_TOKEN" } = {}) {
  if (process.env[accessTokenEnv]) {
    const token = process.env[accessTokenEnv];
    return { token, scope: process.env.GOOGLE_MCP_SCOPES || "", fromEnv: true };
  }

  if (allowServiceAccount && getPlayServiceAccountCredentials()) {
    const res = await getServiceAccountAccessToken(requiredScopes.length ? requiredScopes : [SCOPES.androidpublisher], { forceRefresh });
    return { token: res.token, scope: res.scope, fromServiceAccount: true };
  }

  const shared = loadSharedCredentials();
  const creds = shared || loadFallbackOauthCredentials();
  if (!creds?.refreshToken || !creds?.clientId || !creds?.clientSecret) {
    throw new GoogleMcpError("Not authenticated with Google OAuth for AdSense / Play MCP.", {
      code: "NOT_AUTHENTICATED",
      hint: "Run `node scripts/mcp/adsense-mcp.mjs login` (or play-console-mcp.mjs login) — one browser Allow authorizes both MCP servers.",
    });
  }

  const cacheKey = creds.refreshToken;
  if (!forceRefresh && cachedToken && cachedToken.cacheKey === cacheKey && Date.now() < cachedToken.expiresAt) {
    const missing = findMissingScopes(cachedToken.scope, requiredScopes);
    if (missing.length) throw missingScopeError(missing, cachedToken.scope);
    return { token: cachedToken.token, scope: cachedToken.scope };
  }

  const data = await postForm(TOKEN_URL, {
    client_id: creds.clientId,
    client_secret: creds.clientSecret,
    refresh_token: creds.refreshToken,
    grant_type: "refresh_token",
  });
  const scope = data.scope || creds.scopes || (await fetchTokenInfoScope(data.access_token));
  cachedToken = {
    token: data.access_token,
    scope,
    expiresAt: Date.now() + (data.expires_in || 3600) * 1000 - 60000,
    cacheKey,
  };
  const missing = findMissingScopes(scope, requiredScopes);
  if (missing.length) throw missingScopeError(missing, scope);
  return { token: cachedToken.token, scope };
}

function missingScopeError(missing, grantedScope) {
  const label = missing.map((s) => s.split("/").pop()).join(", ");
  let hint = "Run `node scripts/mcp/adsense-mcp.mjs login` (or play-console-mcp.mjs login) and click 'Select all' -> Allow to grant AdSense/Play permissions.";
  if (missing.includes(SCOPES.gmailReadonly)) {
    hint =
      "Gmail scope `gmail.readonly` is RESTRICTED and Google blocks it (`restricted_client`) on Cloud SDK's default OAuth client. Use AdSense API tools (sites/alerts/policyIssues) or Play service-account tools (`play_list_releases`) which do NOT need Gmail. To enable Gmail email tools, run `login --client-id <your-desktop-client-id> --client-secret <secret> --scopes \"openid," +
      SCOPES.gmailReadonly +
      "\"` using an OAuth client in your own GCP project (Gmail API enabled, consent screen Testing + your Gmail as Test user).";
  }
  return new GoogleMcpError(`Current Google OAuth token is missing required scope(s): ${label}`, {
    code: "MISSING_SCOPE",
    status: 403,
    hint,
    details: { missingScopes: missing, grantedScopes: scopeList(grantedScope) },
  });
}

// ---------------- Google API fetch wrapper ----------------

export async function googleApiGet(pathOrUrl, { requiredScopes = [], allowServiceAccount = false, params = null, accessTokenEnv } = {}) {
  let url = pathOrUrl.startsWith("http") ? pathOrUrl : pathOrUrl;
  if (params) {
    const u = new URL(url);
    for (const [k, v] of Object.entries(params)) {
      if (v === undefined || v === null || v === "") continue;
      if (Array.isArray(v)) for (const item of v) u.searchParams.append(k, String(item));
      else u.searchParams.set(k, String(v));
    }
    url = u.toString();
  }

  const doFetch = async (forceRefresh) => {
    const { token, fromServiceAccount } = await getAccessToken({ requiredScopes, allowServiceAccount, forceRefresh, accessTokenEnv });
    const headers = { Authorization: `Bearer ${token}`, Accept: "application/json" };
    // OAuth tokens using Google Cloud SDK / cloud-platform family scopes need a quota project header.
    // Do not send x-goog-user-project for service-account tokens (Google disallows mixing SA creds with arbitrary user quota projects).
    const qp = getQuotaProject();
    if (qp && !fromServiceAccount) headers["x-goog-user-project"] = qp;
    const res = await fetchWithTimeout(url, { method: "GET", headers }, 45000);
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      // non-JSON response (e.g., HTML 404)
    }
    return { res, json, text };
  };

  let out = await doFetch(false);
  if (out.res.status === 401 && !process.env[accessTokenEnv]) {
    out = await doFetch(true);
  }

  if (!out.res.ok) {
    const errObj = out.json?.error;
    const msg = errObj?.message || (typeof errObj === "string" ? errObj : null) || out.text.slice(0, 300) || `HTTP ${out.res.status}`;
    const reason = errObj?.details?.find?.((d) => d.reason)?.reason || errObj?.status || null;
    const lower = msg.toLowerCase();
    let hint = null;
    let code = reason || (typeof errObj?.code === "string" ? errObj.code : null) || "GOOGLE_API_ERROR";

    if (out.res.status === 401) {
      code = code === "GOOGLE_API_ERROR" ? "UNAUTHORIZED" : code;
    }
    if (out.res.status === 403 && /quota project|x-goog-user-project|serviceusage|billing/i.test(msg)) {
      code = "QUOTA_PROJECT_ISSUE";
      hint = "The OAuth token needs a Google Cloud quota project with this API enabled (x-goog-user-project). Check `quotaProject` in ~/.config/google-mcp/credentials.json.";
    } else if (out.res.status === 403 && /insufficient|scope|permission/i.test(msg) && /adsense|gmail/i.test(url)) {
      hint = "Token lacks the required scope or API is not enabled. Re-run the MCP `login` command and grant all scopes.";
    } else if (allowServiceAccount && /link|cloud project|google cloud project|not registered/i.test(lower) && [400, 401, 403].includes(out.res.status)) {
      code = "PLAY_PROJECT_NOT_LINKED";
      hint =
        "Google Play Developer API requires credentials linked to Play Console: Play Console -> Setup -> API access -> link a Google Cloud project, then invite a service account (with permission on this app) or use an OAuth client from that linked project. Alternatively, run `node scripts/mcp/play-console-mcp.mjs service-account --file <key.json>`.";
    } else if (out.res.status === 429 || reason === "RATE_LIMIT_EXCEEDED") {
      code = "RATE_LIMITED";
      hint = "Google API rate/quota limit hit. Retry after a short delay or tomorrow for daily quotas.";
    }

    throw new GoogleMcpError(redact(msg), {
      code,
      status: out.res.status,
      hint,
      details: errObj?.errors ? errObj.errors.map((e) => ({ reason: e.reason, message: e.message })) : undefined,
    });
  }

  return out.json ?? { raw: out.text };
}

// ---------------- OAuth PKCE loopback login ----------------

export function openInBrowser(url) {
  try {
    const cmd = process.platform === "darwin" ? "open" : process.platform === "win32" ? "cmd" : "xdg-open";
    const args = process.platform === "win32" ? ["/c", "start", "", url] : [url];
    const child = spawn(cmd, args, { stdio: "ignore", detached: true });
    child.on("error", () => {});
    child.unref();
  } catch {
    // User can open the printed URL manually.
  }
}

/**
 * Run an interactive OAuth loopback flow (with PKCE) and save shared credentials.
 * Safe to run from either MCP's `login` CLI subcommand.
 */
export async function runSharedOAuthLogin({ scopes = SHARED_LOGIN_SCOPES, clientId, clientSecret, force = false, timeoutMs = 5 * 60 * 1000, onUrl } = {}) {
  // If already authorized for all requested scopes, skip opening the browser.
  if (!force) {
    try {
      const existing = await getAccessToken({ requiredScopes: scopes, forceRefresh: false });
      if (existing?.token) {
        return { alreadyAuthenticated: true, scopes: scopeList(existing.scope), savedTo: SHARED_CREDENTIALS_FILE };
      }
    } catch {
      // Need fresh consent (or missing scopes).
    }
  }

  const def = loadDefaultOAuthClient();
  const cid = clientId || def?.clientId;
  const csec = clientSecret || def?.clientSecret;
  if (!cid || !csec) {
    throw new GoogleMcpError("No OAuth client_id/client_secret available. Pass --client-id and --client-secret from a Desktop OAuth client.", {
      code: "MISSING_CLIENT",
    });
  }

  const state = crypto.randomBytes(16).toString("hex");
  const pkce = makePkcePair();
  const server = http.createServer();

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const port = server.address().port;
  const redirectUri = `http://127.0.0.1:${port}/oauth2callback`;

  let callbackTimer;
  const code = await new Promise((resolve, reject) => {
    callbackTimer = setTimeout(() => {
      try { server.close(); } catch {}
      reject(new GoogleMcpError("OAuth login timed out after 5 minutes — run login again.", { code: "LOGIN_TIMEOUT" }));
    }, timeoutMs);

    server.on("request", (req, res) => {
      const u = new URL(req.url || "/", `http://127.0.0.1:${port}`);
      if (u.pathname !== "/oauth2callback") {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const errParam = u.searchParams.get("error");
      if (errParam) {
        clearTimeout(callbackTimer);
        res.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
        res.end(`<h2>Google authorization failed: ${errParam}</h2><p>You can close this tab and try again.</p>`);
        reject(new GoogleMcpError(`Google OAuth error: ${errParam}`, { code: "OAUTH_DENIED" }));
        return;
      }
      if (u.searchParams.get("state") !== state) {
        // Ignore stray requests (favicon checks / prefetch) instead of killing the flow.
        res.writeHead(400, { "Content-Type": "text/plain" });
        res.end("Invalid state parameter.");
        return;
      }
      const authCode = u.searchParams.get("code");
      if (!authCode) {
        res.writeHead(400, { "Content-Type": "text/plain" });
        res.end("Missing authorization code.");
        return;
      }
      clearTimeout(callbackTimer);
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(
        "<!doctype html><html><body style='font-family:system-ui,sans-serif;padding:40px;text-align:center;background:#f8fafc'>" +
          "<div style='max-width:480px;margin:0 auto;background:#fff;border-radius:12px;padding:32px;box-shadow:0 2px 12px rgba(0,0,0,0.08)'>" +
          "<h1 style='color:#16a34a;margin-top:0'>Connected!</h1>" +
          "<p>AdSense and Google Play Console MCP servers are now authorized.</p>" +
          "<p style='color:#64748b;font-size:14px'>You can close this tab and return to OpenCode.</p>" +
          "</div></body></html>"
      );
      resolve(authCode);
    });

    const authUrl = new URL(AUTH_URL);
    authUrl.searchParams.set("client_id", cid);
    authUrl.searchParams.set("redirect_uri", redirectUri);
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("scope", scopes.join(" "));
    authUrl.searchParams.set("access_type", "offline");
    authUrl.searchParams.set("prompt", "consent");
    authUrl.searchParams.set("state", state);
    authUrl.searchParams.set("code_challenge", pkce.challenge);
    authUrl.searchParams.set("code_challenge_method", pkce.method);

    const urlStr = authUrl.toString();
    if (onUrl) onUrl(urlStr, redirectUri);
    openInBrowser(urlStr);
  });

  try { server.close(); } catch {}

  const data = await postForm(TOKEN_URL, {
    client_id: cid,
    client_secret: csec,
    code,
    grant_type: "authorization_code",
    redirect_uri: redirectUri,
    code_verifier: pkce.verifier,
  });

  if (!data.refresh_token) {
    throw new GoogleMcpError("Google did not return a refresh_token. Visit https://myaccount.google.com/permissions, remove 'Google Cloud SDK', and run login again.", {
      code: "NO_REFRESH_TOKEN",
    });
  }

  const grantedScope = data.scope || scopes.join(" ");
  atomicWriteJson(SHARED_CREDENTIALS_FILE, {
    type: "oauth",
    clientId: cid,
    clientSecret: csec,
    refreshToken: data.refresh_token,
    quotaProject: getQuotaProject(),
    scopes: grantedScope,
    savedAt: new Date().toISOString(),
  });
  cachedToken = null; // force fresh token pick-up

  return {
    alreadyAuthenticated: false,
    savedTo: SHARED_CREDENTIALS_FILE,
    scopes: scopeList(grantedScope),
    missingFromRequested: findMissingScopes(grantedScope, scopes),
  };
}

// ---------------- Gmail helpers ----------------

export function decodeBase64Url(data) {
  if (!data) return "";
  const normalized = String(data).replace(/-/g, "+").replace(/_/g, "/");
  return Buffer.from(normalized, "base64").toString("utf8");
}

function htmlToText(html) {
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|tr|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n\s*\n+/g, "\n\n")
    .trim();
}

export function extractPlainTextFromPayload(payload) {
  if (!payload) return "";
  const mime = String(payload.mimeType || "");
  if (mime === "text/plain" && payload.body?.data) {
    return decodeBase64Url(payload.body.data);
  }
  if (Array.isArray(payload.parts)) {
    // Prefer walking all text/plain parts first; recurse into multipart containers.
    let plain = "";
    let html = "";
    const visit = (part) => {
      const m = String(part.mimeType || "");
      const disposition = String(part.headers?.find?.((h) => h.name?.toLowerCase() === "content-disposition")?.value || "");
      if (/attachment/i.test(disposition) && !m.startsWith("text/")) return;
      if (m === "text/plain" && part.body?.data) {
        plain += decodeBase64Url(part.body.data) + "\n";
      } else if (m === "text/html" && part.body?.data && !html) {
        html = decodeBase64Url(part.body.data);
      } else if (Array.isArray(part.parts)) {
        for (const child of part.parts) visit(child);
      }
    };
    for (const p of payload.parts) visit(p);
    if (plain.trim()) return plain.trim();
    if (html) return htmlToText(html);
  }
  if (mime === "text/html" && payload.body?.data) {
    return htmlToText(decodeBase64Url(payload.body.data));
  }
  if (payload.body?.data) {
    const decoded = decodeBase64Url(payload.body.data);
    return decoded.includes("<html") || decoded.includes("<div") ? htmlToText(decoded) : decoded;
  }
  return "";
}

export function stripQuotedReply(text) {
  let out = String(text || "");
  const patterns = [/\n\s*On .{0,200} wrote:\s*\n/, /\n\s*-{3,}\s*Original Message\s*-{3,}/i, /\n\s*>/];
  for (const p of patterns) {
    const m = out.match(p);
    if (m && m.index > 40) {
      out = out.slice(0, m.index);
      break;
    }
  }
  return out.trim();
}

export function getHeaderValue(headers, name) {
  const h = (headers || []).find((x) => String(x.name || "").toLowerCase() === String(name).toLowerCase());
  return h?.value || "";
}

export async function getGmailMessage(messageId, { maxChars = 1500, format = "full" } = {}) {
  const j = await googleApiGet(`${GMAIL_BASE}/messages/${encodeURIComponent(messageId)}`, {
    requiredScopes: [SCOPES.gmailReadonly],
    params: { format },
  });
  const payload = j.payload || {};
  const headers = payload.headers || [];
  const subject = getHeaderValue(headers, "Subject");
  const from = getHeaderValue(headers, "From");
  const to = getHeaderValue(headers, "To");
  const dateHeader = getHeaderValue(headers, "Date");
  const internalMs = Number(j.internalDate || 0);
  const internalDateIso = internalMs ? new Date(internalMs).toISOString() : null;
  const rawBody = extractPlainTextFromPayload(payload);
  const cleanedBody = stripQuotedReply(rawBody).replace(/\r\n/g, "\n");
  return {
    id: j.id || messageId,
    threadId: j.threadId || null,
    internalDate: internalDateIso,
    dateHeader,
    from,
    to,
    subject,
    labels: j.labelIds || [],
    snippet: j.snippet || "",
    bodyText: cleanedBody.slice(0, maxChars),
    bodyTruncated: cleanedBody.length > maxChars,
    gmailUrl: `https://mail.google.com/mail/u/0/#all/${j.id || messageId}`,
  };
}

export async function searchGmailMessages({ query, maxResults = 20, bodyChars = 1500, concurrency = 5 } = {}) {
  const listRes = await googleApiGet(`${GMAIL_BASE}/messages`, {
    requiredScopes: [SCOPES.gmailReadonly],
    params: { q: query, maxResults: Math.min(Math.max(Number(maxResults) || 20, 1), 100) },
  });
  const ids = (listRes.messages || []).map((m) => m.id).filter(Boolean);
  const results = [];
  const errors = [];
  for (let i = 0; i < ids.length; i += concurrency) {
    const slice = ids.slice(i, i + concurrency);
    const settled = await Promise.allSettled(slice.map((id) => getGmailMessage(id, { maxChars: bodyChars })));
    for (const r of settled) {
      if (r.status === "fulfilled") results.push(r.value);
      else errors.push(redact(r.reason?.message || String(r.reason)));
    }
  }
  // Sort newest first by internalDate ISO string (lexicographic ISO sorts chronologically).
  results.sort((a, b) => String(b.internalDate || "").localeCompare(String(a.internalDate || "")));
  return { query, estimatedTotal: listRes.resultSizeEstimate ?? results.length, count: results.length, messages: results, errors };
}

export function parseCliFlags(args) {
  const out = { _: [] };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith("--")) {
      const eq = a.indexOf("=");
      if (eq > 0) out[a.slice(2, eq)] = a.slice(eq + 1);
      else if (args[i + 1] && !args[i + 1].startsWith("--")) out[a.slice(2)] = args[++i];
      else out[a.slice(2)] = true;
    } else out._.push(a);
  }
  return out;
}

// Shared MCP stdio server runner (newline-delimited JSON-RPC 2.0).
export function startStdioServer({ serverName, serverVersion, instructions, tools }) {
  const toolMap = new Map(tools.map((t) => [t.name, t]));

  const writeMsg = (obj) => process.stdout.write(`${JSON.stringify(obj)}\n`);
  const respond = (id, result) => writeMsg({ jsonrpc: "2.0", id, result });
  const respondError = (id, code, message) => writeMsg({ jsonrpc: "2.0", id, error: { code, message } });

  const handle = async (msg) => {
    if (!msg || typeof msg !== "object") return;
    const { id, method, params } = msg;
    const isNotification = id === undefined || id === null;
    try {
      switch (method) {
        case "initialize":
          respond(id, {
            protocolVersion: typeof params?.protocolVersion === "string" ? params.protocolVersion : "2024-11-05",
            capabilities: { tools: { listChanged: false } },
            serverInfo: { name: serverName, version: serverVersion },
            instructions,
          });
          return;
        case "ping":
          respond(id, {});
          return;
        case "tools/list":
          respond(id, { tools: tools.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) });
          return;
        case "tools/call": {
          const tool = toolMap.get(params?.name);
          if (!tool) {
            respond(id, { content: [{ type: "text", text: JSON.stringify({ error: `Unknown tool: ${params?.name}` }) }], isError: true });
            return;
          }
          try {
            const result = await tool.handler(params?.arguments || {});
            respond(id, { content: [{ type: "text", text: JSON.stringify(result, null, 2) }], isError: false });
          } catch (e) {
            respond(id, {
              content: [
                {
                  type: "text",
                  text: JSON.stringify(
                    {
                      error: redact(e.message || String(e)),
                      code: e.code || null,
                      status: e.status || null,
                      hint: e.hint || null,
                      details: e.details || null,
                    },
                    null,
                    2
                  ),
                },
              ],
              isError: true,
            });
          }
          return;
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
  };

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
        if (Array.isArray(parsed)) for (const item of parsed) void handle(item);
        else void handle(parsed);
      } catch (e) {
        process.stderr.write(`[${serverName}] Invalid JSON line ignored: ${e.message}\n`);
      }
    }
  });
  process.stdin.on("end", () => process.exit(0));
  process.on("SIGINT", () => process.exit(0));
  process.on("SIGTERM", () => process.exit(0));
  process.stderr.write(`[${serverName}] MCP stdio server v${serverVersion} started.\n`);
}

export function isDirectScriptRun(metaUrl) {
  return Boolean(process.argv[1] && metaUrl === pathToFileURL(path.resolve(process.argv[1])).href);
}

export async function runCliMain({ tools, defaultLoginScopes = SHARED_LOGIN_SCOPES, extraCommands = null, usage }) {
  const args = process.argv.slice(2);
  if (args[0] === "login") {
    const flags = parseCliFlags(args.slice(1));
    const scopes = flags.scopes
      ? String(flags.scopes).split(/[\s,]+/).map((s) => s.trim()).filter(Boolean)
      : defaultLoginScopes;
    const res = await runSharedOAuthLogin({
      scopes,
      clientId: flags["client-id"],
      clientSecret: flags["client-secret"],
      force: Boolean(flags.force),
      onUrl: (url, redirectUri) => {
        console.log("\nOpening Google sign-in in your browser (AdSense + Google Play API permissions)...");
        console.log("If the browser does not open automatically, open this URL:\n");
        console.log(url);
        console.log(`\nWaiting for Google callback on ${redirectUri} ...`);
      },
    });
    if (res.alreadyAuthenticated) {
      console.log("Already authenticated with all required scopes — no browser login needed.");
      console.log(`Credentials: ${res.savedTo}`);
      return res;
    }
    console.log(`\nSuccess! Credentials saved to ${res.savedTo} (mode 0600). Both MCP servers can now use this login.`);
    console.log(`Granted scopes (${res.scopes.length}): ${res.scopes.join(", ")}`);
    if (res.missingFromRequested?.length) {
      console.log(`WARNING — these requested scopes were NOT granted: ${res.missingFromRequested.join(", ")}`);
      console.log("Tools needing those scopes will report MISSING_SCOPE. Re-run login and click 'Select all'.");
    }
    return res;
  }
  if (args[0] === "tools") {
    for (const t of tools) console.log(`${t.name} — ${t.description}`);
    return;
  }
  if (args[0] === "cli") {
    const toolName = args[1];
    const tool = tools.find((t) => t.name === toolName);
    if (!tool) {
      console.error(`Unknown tool '${toolName}'. Available: ${tools.map((t) => t.name).join(", ")}`);
      process.exitCode = 1;
      return;
    }
    let toolArgs = {};
    if (args[2]) {
      toolArgs = args[2].startsWith("{") || args[2].startsWith("[") ? JSON.parse(args[2]) : readJsonSafe(args[2]);
    }
    const result = await tool.handler(toolArgs || {});
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  if (extraCommands && (await extraCommands(args))) return;
  console.error(usage);
  process.exitCode = 1;
}
