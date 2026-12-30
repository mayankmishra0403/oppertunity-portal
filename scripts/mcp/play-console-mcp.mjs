#!/usr/bin/env node
/**
 * Google Play Console MCP Server (zero-dependency Node.js ESM, stdio JSON-RPC 2.0)
 *
 * Connects to:
 *  1) Google Play Developer API v3 (`androidpublisher.googleapis.com`) — release
 *     lifecycle states (IN_REVIEW, APPROVED_NOT_PUBLISHED, NOT_APPROVED, PUBLISHED...),
 *     user store reviews. Requires credentials linked to Play Console
 *     (Setup -> API access). Supports service accounts or linked OAuth clients.
 *  2) Google Play Developer Reporting API v1beta1 (`playdeveloperreporting.googleapis.com`)
 *     — accessible apps (`apps:search`) and app anomalies.
 *  3) Gmail read-only API — official Google Play / Play Console review notification
 *     emails (works with just OAuth user login, no GCP-Play linking needed).
 *  4) Public TWA Digital Asset Links (`assetlinks.json`) and Web App Manifest checks.
 *
 * All tools are strictly READ-ONLY (HTTP GET only) — never creates edits, uploads
 * artifacts, or changes publishing state.
 *
 * CLI:
 *   node scripts/mcp/play-console-mcp.mjs login [--force]
 *   node scripts/mcp/play-console-mcp.mjs service-account --file /path/to/key.json
 *   node scripts/mcp/play-console-mcp.mjs tools
 *   node scripts/mcp/play-console-mcp.mjs cli <tool> '<json>'
 */

import fs from "node:fs";
import path from "node:path";
import {
  PLAY_SERVICE_ACCOUNT_FILE,
  SCOPES,
  SHARED_LOGIN_SCOPES,
  GoogleMcpError,
  atomicWriteJson,
  getAccessToken,
  getPlayServiceAccountCredentials,
  getQuotaProject,
  googleApiGet,
  isDirectScriptRun,
  loadSharedCredentials,
  parseCliFlags,
  redact,
  runCliMain,
  searchGmailMessages,
  getGmailMessage,
  startStdioServer,
} from "./google-mcp-auth.mjs";

const SERVER_NAME = "google-play-console";
const SERVER_VERSION = "1.0.0";
const ANDROID_PUBLISHER_BASE = "https://androidpublisher.googleapis.com/androidpublisher/v3";
const PLAY_REPORTING_BASE = "https://playdeveloperreporting.googleapis.com/v1beta1";
const DEFAULT_PACKAGE = process.env.PLAY_PACKAGE_NAME || "xyz.oppertunity.app";
const DEFAULT_TRACKS = ["production", "beta", "alpha", "internal"];

export const RELEASE_STATE_MEANING = {
  RELEASE_LIFECYCLE_STATE_UNSPECIFIED: "Lifecycle state not specified.",
  RELEASE_LIFECYCLE_STATE_DRAFT: "Release is not yet ready and can still be edited (draft).",
  RELEASE_LIFECYCLE_STATE_NOT_SENT_FOR_REVIEW: "Release is ready to be sent for review and an action is required from developer (not yet in review).",
  RELEASE_LIFECYCLE_STATE_IN_REVIEW: "Submitted and in review (Google reviewers have not decided yet).",
  RELEASE_LIFECYCLE_STATE_APPROVED_NOT_PUBLISHED: "Passed review and is ready to be published manually by developer (held — e.g. Managed publishing).",
  RELEASE_LIFECYCLE_STATE_NOT_APPROVED: "App was rejected in review.",
  RELEASE_LIFECYCLE_STATE_PUBLISHED: "Available to users on the track (published, fully or partially rolled out).",
  RELEASE_LIFECYCLE_STATE_QUEUED: "Queued to be sent for review once the release currently in review gets a decision.",
};

const REVIEW_KEYWORDS = [
  "in review",
  "under review",
  "submitted for review",
  "review complete",
  "reviewed",
  "approved",
  "ready to publish",
  "published",
  "rejected",
  "not approved",
  "policy violation",
  "policy issue",
  "action required",
  "requires action",
  "declaration",
  "data safety",
  "target audience",
  "content rating",
  "impersonation",
  "suspended",
  "removed",
];

// ---------------- Pure helpers (exported for unit tests) ----------------

export function normalizeTracks(input) {
  if (!input) return [...DEFAULT_TRACKS];
  if (Array.isArray(input)) return input.map((t) => String(t).trim()).filter(Boolean);
  if (typeof input === "string") return input.split(",").map((t) => t.trim()).filter(Boolean);
  return [...DEFAULT_TRACKS];
}

export function tagPlayReviewMessage(msg, { packageName = DEFAULT_PACKAGE, appTitle } = {}) {
  const hay = `${msg.subject || ""}\n${msg.snippet || ""}\n${msg.bodyText || ""}`.toLowerCase();
  const hayOriginal = `${msg.subject || ""}\n${msg.snippet || ""}\n${msg.bodyText || ""}`;
  const signals = REVIEW_KEYWORDS.filter((kw) => hay.includes(kw));
  return {
    ...msg,
    mentionsPackage: Boolean(packageName && hayOriginal.includes(packageName)),
    mentionsAppTitle: Boolean(appTitle && hay.includes(String(appTitle).toLowerCase())),
    reviewSignals: signals,
    looksLikeReviewUpdate: signals.some((s) =>
      ["in review", "under review", "submitted for review", "reviewed", "approved", "ready to publish", "published", "rejected", "not approved", "action required", "requires action", "review complete"].includes(s)
    ),
  };
}

export function summarizeReleaseStates(releasesByTrack) {
  const buckets = {
    inReview: [],
    approvedNotPublished: [],
    rejected: [],
    published: [],
    queued: [],
    notSentOrDraft: [],
  };
  for (const group of releasesByTrack) {
    for (const r of group.releases || []) {
      const item = { track: group.track, releaseName: r.releaseName, versionCodes: r.versionCodes, state: r.releaseLifecycleState, meaning: r.stateMeaning };
      switch (r.releaseLifecycleState) {
        case "RELEASE_LIFECYCLE_STATE_IN_REVIEW":
          buckets.inReview.push(item);
          break;
        case "RELEASE_LIFECYCLE_STATE_APPROVED_NOT_PUBLISHED":
          buckets.approvedNotPublished.push(item);
          break;
        case "RELEASE_LIFECYCLE_STATE_NOT_APPROVED":
          buckets.rejected.push(item);
          break;
        case "RELEASE_LIFECYCLE_STATE_PUBLISHED":
          buckets.published.push(item);
          break;
        case "RELEASE_LIFECYCLE_STATE_QUEUED":
          buckets.queued.push(item);
          break;
        default:
          buckets.notSentOrDraft.push(item);
      }
    }
  }

  const stateList = (arr) => arr.map((x) => x.track).filter((v, i, a) => a.indexOf(v) === i).join(", ");
  let headline = "No releases returned by Google Play Developer API on queried tracks.";
  if (buckets.inReview.length) {
    headline = `IN REVIEW — Google Play API reports release(s) in review on track(s): ${stateList(buckets.inReview)}.`;
  } else if (buckets.queued.length && !buckets.published.length) {
    headline = `QUEUED for review — track(s): ${stateList(buckets.queued)} (not actively in review yet).`;
  } else if (buckets.approvedNotPublished.length) {
    headline = `APPROVED BUT NOT PUBLISHED — review passed, waiting for manual publish (Managed publishing or unpublished changes) on: ${stateList(buckets.approvedNotPublished)}.`;
  } else if (buckets.rejected.length) {
    headline = `REJECTED / NOT APPROVED in review on track(s): ${stateList(buckets.rejected)} — check Play Console Inbox & Policy status.`;
  } else if (buckets.published.length) {
    headline = `PUBLISHED / LIVE on track(s): ${stateList(buckets.published)} (no non-obsolete track release is in IN_REVIEW state on queried tracks).`;
  } else if (buckets.notSentOrDraft.length) {
    headline = `Draft / not sent for review on track(s): ${stateList(buckets.notSentOrDraft)}.`;
  }

  return { headline, ...buckets };
}

export function buildPlayGmailQuery({ days = 14, extraQuery } = {}) {
  const safeDays = Math.min(Math.max(Number(days) || 14, 1), 365);
  const base = `newer_than:${safeDays}d (from:googleplay OR from:play-developer-support OR subject:"Google Play")`;
  return extraQuery ? `${base} ${extraQuery}` : base;
}

// ---------------- Internal helpers ----------------

async function fetchReleasesForTracks(packageName, tracks) {
  const results = await Promise.allSettled(
    tracks.map(async (track) => {
      const j = await googleApiGet(`${ANDROID_PUBLISHER_BASE}/applications/${encodeURIComponent(packageName)}/tracks/${encodeURIComponent(track)}/releases`, {
        requiredScopes: [SCOPES.androidpublisher],
        allowServiceAccount: true,
      });
      const releases = (j.releases || []).map((r) => ({
        track: r.track || track,
        releaseName: r.releaseName || null,
        releaseLifecycleState: r.releaseLifecycleState || "RELEASE_LIFECYCLE_STATE_UNSPECIFIED",
        stateMeaning: RELEASE_STATE_MEANING[r.releaseLifecycleState] || r.releaseLifecycleState || "Unknown state",
        versionCodes: (r.activeArtifacts || []).map((a) => a.versionCode).filter((v) => v !== undefined && v !== null),
      }));
      return { track, apiOk: true, count: releases.length, releases };
    })
  );

  const okGroups = [];
  const errors = [];
  results.forEach((r, idx) => {
    const track = tracks[idx];
    if (r.status === "fulfilled") okGroups.push(r.value);
    else {
      errors.push({
        track,
        error: redact(r.reason?.message || String(r.reason)),
        code: r.reason?.code || null,
        status: r.reason?.status || null,
        hint: r.reason?.hint || null,
      });
    }
  });

  return {
    okGroups: okGroups.sort((a, b) => tracks.indexOf(a.track) - tracks.indexOf(b.track)),
    errors,
  };
}

async function reportingGet(path, params) {
  try {
    return await googleApiGet(`${PLAY_REPORTING_BASE}${path}`, {
      requiredScopes: [SCOPES.playDeveloperReporting],
      allowServiceAccount: true,
      params,
    });
  } catch (e) {
    if (e.code === "MISSING_SCOPE" || e.code === "ACCESS_TOKEN_SCOPE_INSUFFICIENT" || e.status === 403) {
      throw new GoogleMcpError(redact(e.message), {
        code: e.code || "MISSING_REPORTING_SCOPE",
        status: 403,
        hint:
          "Play Developer Reporting API needs scope `https://www.googleapis.com/auth/playdeveloperreporting`. Re-run `node scripts/mcp/play-console-mcp.mjs login --force --scopes \"openid,https://www.googleapis.com/auth/userinfo.email,https://www.googleapis.com/auth/adsense.readonly,https://www.googleapis.com/auth/androidpublisher,https://www.googleapis.com/auth/playdeveloperreporting\"`. (Release review status tools use `androidpublisher` scope and do NOT need this scope.)",
      });
    }
    throw e;
  }
}

async function fetchReviewEmailsSafe({ packageName, appTitle, days, maxResults }) {
  try {
    const res = await searchGmailMessages({
      query: buildPlayGmailQuery({ days }),
      maxResults: Math.min(Math.max(Number(maxResults) || 15, 1), 50),
      bodyChars: 1800,
    });
    const tagged = res.messages.map((m) => tagPlayReviewMessage(m, { packageName, appTitle }));
    // Rank: review-like updates first, then newest.
    tagged.sort((a, b) => {
      const ar = a.looksLikeReviewUpdate ? 1 : 0;
      const br = b.looksLikeReviewUpdate ? 1 : 0;
      if (ar !== br) return br - ar;
      return String(b.internalDate || "").localeCompare(String(a.internalDate || ""));
    });
    return { available: true, query: res.query, count: tagged.length, messages: tagged };
  } catch (e) {
    return {
      available: false,
      error: redact(e.message || String(e)),
      code: e.code || null,
      hint: e.hint || "Run `node scripts/mcp/play-console-mcp.mjs login` and grant Gmail read-only scope to read Play review emails.",
    };
  }
}

// ---------------- Tools ----------------

export const TOOLS = [
  {
    name: "play_auth_status",
    description:
      "Check Google Play Console MCP connectivity: OAuth scopes granted (androidpublisher, gmail.readonly), Play service account status, and a live probe of Google Play Developer/Reporting API access (apps:search + production releases).",
    inputSchema: {
      type: "object",
      properties: { packageName: { type: "string", default: DEFAULT_PACKAGE } },
    },
    handler: async (args) => {
      const pkg = args.packageName || DEFAULT_PACKAGE;
      const sa = getPlayServiceAccountCredentials();
      const out = {
        server: SERVER_NAME,
        version: SERVER_VERSION,
        defaultPackageName: pkg,
        quotaProject: getQuotaProject(),
        serviceAccount: sa ? { configured: true, clientEmail: sa.client_email, file: PLAY_SERVICE_ACCOUNT_FILE } : { configured: false },
        oauth: { tokenAvailable: false, grantedScopes: [], hasPlayScope: false, hasGmailScope: false, hasReportingScope: false },
        playApiAccessible: false,
        playReportingApiAccessible: false,
        gmailReviewEmailsAccessible: false,
        loginCommand: "node scripts/mcp/play-console-mcp.mjs login",
      };

      try {
        const t = await getAccessToken({ requiredScopes: [] });
        out.oauth.tokenAvailable = true;
        out.oauth.grantedScopes = String(t.scope || "").split(/\s+/).filter(Boolean);
        out.oauth.hasPlayScope = out.oauth.grantedScopes.includes(SCOPES.androidpublisher);
        out.oauth.hasGmailScope = out.oauth.grantedScopes.includes(SCOPES.gmailReadonly);
        out.oauth.hasReportingScope = out.oauth.grantedScopes.includes(SCOPES.playDeveloperReporting);
      } catch (e) {
        out.oauth.error = redact(e.message);
      }

      if (out.serviceAccount.configured || out.oauth.hasPlayScope) {
        try {
          const rel = await googleApiGet(`${ANDROID_PUBLISHER_BASE}/applications/${encodeURIComponent(pkg)}/tracks/production/releases`, {
            requiredScopes: [SCOPES.androidpublisher],
            allowServiceAccount: true,
          });
          out.playApiAccessible = true;
          out.productionReleasesProbeCount = (rel.releases || []).length;
        } catch (e) {
          out.playApiAccessible = false;
          out.playApiError = { message: redact(e.message), code: e.code || null, status: e.status || null, hint: e.hint || null };
        }
      }

      if (out.serviceAccount.configured || out.oauth.hasReportingScope) {
        try {
          const appsRes = await reportingGet("/apps:search", { pageSize: 50 });
          out.playReportingApiAccessible = true;
          out.accessibleAppsViaReporting = (appsRes.apps || []).map((a) => ({ packageName: a.packageName, displayName: a.displayName, name: a.name }));
          out.targetAppVisibleInReporting = (appsRes.apps || []).some((a) => a.packageName === pkg);
        } catch (e) {
          out.playReportingApiError = redact(e.message);
        }
      }

      if (out.oauth.hasGmailScope) {
        try {
          const probe = await googleApiGet("https://gmail.googleapis.com/gmail/v1/users/me/profile", { requiredScopes: [SCOPES.gmailReadonly] });
          out.gmailReviewEmailsAccessible = true;
          out.gmailAccountEmail = probe.emailAddress || null;
        } catch (e) {
          out.gmailError = redact(e.message);
        }
      }

      return out;
    },
  },
  {
    name: "play_get_review_status",
    description:
      "Comprehensive check for 'app review me hai kya?' — queries Google Play Developer API release lifecycle states across tracks (IN_REVIEW, APPROVED_NOT_PUBLISHED, NOT_APPROVED, PUBLISHED, QUEUED) AND official Play review emails in Gmail (works even when Play API linking is not set up yet). Never guesses status.",
    inputSchema: {
      type: "object",
      properties: {
        packageName: { type: "string", default: DEFAULT_PACKAGE, description: "Android package name, e.g. xyz.oppertunity.app" },
        appTitle: { type: "string", description: "App title for matching emails e.g. 'Opportunity' (optional)" },
        tracks: {
          type: "array",
          items: { type: "string" },
          description: 'Tracks to query (default ["production","beta","alpha","internal"])',
        },
        days: { type: "integer", minimum: 1, maximum: 90, default: 14, description: "Lookback window for Play review emails" },
        maxEmails: { type: "integer", minimum: 1, maximum: 40, default: 15 },
        includeEmails: { type: "boolean", default: true },
      },
    },
    handler: async (args) => {
      const packageName = args.packageName || DEFAULT_PACKAGE;
      const tracks = normalizeTracks(args.tracks);
      const { okGroups, errors } = await fetchReleasesForTracks(packageName, tracks);
      const apiAccessible = okGroups.length > 0;
      const releaseSummary = apiAccessible ? summarizeReleaseStates(okGroups) : null;

      let emails = { available: false, skipped: true, reason: "includeEmails was false" };
      if (args.includeEmails !== false) {
        emails = await fetchReviewEmailsSafe({
          packageName,
          appTitle: args.appTitle || null,
          days: args.days || 14,
          maxResults: args.maxEmails || 15,
        });
      }

      const apiErrorsSummary = errors.length ? { count: errors.length, sample: errors.slice(0, 2) } : null;
      const apiUnavailableHint =
        !apiAccessible
          ? "Live release status via Play Developer API failed (see apiErrors). Try re-running `node scripts/mcp/play-console-mcp.mjs login` with `androidpublisher` scope, or use a Play-linked service account via `play-console-mcp.mjs service-account --file <key.json>`."
          : null;

      return {
        packageName,
        queriedTracks: tracks,
        playDeveloperApiAccessible: apiAccessible,
        statusHeadline: apiAccessible
          ? releaseSummary.headline
          : `Direct release API unavailable (${errors[0]?.code || errors[0]?.status || "auth/linking required"}) — check Play review emails below and Play Console UI.`,
        releasesByTrack: okGroups,
        releaseBuckets: apiAccessible
          ? {
              inReview: releaseSummary.inReview,
              approvedNotPublished: releaseSummary.approvedNotPublished,
              rejected: releaseSummary.rejected,
              published: releaseSummary.published,
              queued: releaseSummary.queued,
            }
          : null,
        apiErrors: apiErrorsSummary,
        apiUnavailableHint,
        reviewEmails: emails,
        trackVsOtherReviewNote:
          "IMPORTANT: `tracks/{track}/releases` returns track release objects (excluding obsolete ones). App/store-listing reviews (app title/description/graphics), App Content declarations (Data safety, Target audience, Content rating, Government apps declaration) and policy reviews appear in Play Console -> Publishing overview ('Changes in review'), Dashboard and Policy status — they can still show 'In review' in Play Console even when a track release is already PUBLISHED or no production release object exists yet.",
        authoritativeNote:
          "Google's release lifecycle API is authoritative for track release states (IN_REVIEW, APPROVED_NOT_PUBLISHED, NOT_APPROVED, PUBLISHED). Policy-specific messages/reasons appear in Play Console Inbox, Policy status page, and Google Play developer emails. Never cancel/resubmit just to speed up review — cancelling resets the review queue.",
      };
    },
  },
  {
    name: "play_list_review_notifications",
    description:
      "Search Gmail for official Google Play / Play Console review notification emails (in-review confirmations, policy declarations needed, action required, approval/rejection, publishing updates) — ranked with review signals. Needs only OAuth Gmail read-only login.",
    inputSchema: {
      type: "object",
      properties: {
        packageName: { type: "string", default: DEFAULT_PACKAGE },
        appTitle: { type: "string", description: "App title fragment to match inside emails (e.g. 'Opportunity')" },
        days: { type: "integer", minimum: 1, maximum: 365, default: 14 },
        maxResults: { type: "integer", minimum: 1, maximum: 50, default: 20 },
        extraQuery: { type: "string", description: "Additional Gmail search terms appended to the Play sender/subject filter (e.g. 'rejected' or 'in review')" },
      },
    },
    handler: async (args) => {
      const packageName = args.packageName || DEFAULT_PACKAGE;
      const res = await searchGmailMessages({
        query: buildPlayGmailQuery({ days: args.days || 14, extraQuery: args.extraQuery }),
        maxResults: Math.min(Math.max(Number(args.maxResults) || 20, 1), 50),
        bodyChars: 1800,
      });
      const tagged = res.messages.map((m) => tagPlayReviewMessage(m, { packageName, appTitle: args.appTitle || null }));
      return {
        query: res.query,
        estimatedTotal: res.estimatedTotal,
        count: tagged.length,
        reviewLikeCount: tagged.filter((m) => m.looksLikeReviewUpdate).length,
        messages: tagged,
        errors: res.errors,
      };
    },
  },
  {
    name: "play_get_notification",
    description: "Read the full decoded plain-text body of a specific Play Console / Google Play Gmail notification by messageId.",
    inputSchema: {
      type: "object",
      required: ["messageId"],
      properties: {
        messageId: { type: "string" },
        maxChars: { type: "integer", minimum: 500, maximum: 20000, default: 10000 },
      },
    },
    handler: async (args) => {
      if (!args.messageId) throw new GoogleMcpError("messageId is required", { code: "MISSING_MESSAGE_ID" });
      return getGmailMessage(args.messageId, { maxChars: args.maxChars || 10000 });
    },
  },
  {
    name: "play_list_releases",
    description:
      "List current release summaries from Google Play Developer API for given tracks (production, beta, alpha, internal, or custom track names) with official releaseLifecycleState and human-readable meaning. Requires Play-authorized credentials.",
    inputSchema: {
      type: "object",
      properties: {
        packageName: { type: "string", default: DEFAULT_PACKAGE },
        tracks: { type: "array", items: { type: "string" } },
      },
    },
    handler: async (args) => {
      const packageName = args.packageName || DEFAULT_PACKAGE;
      const tracks = normalizeTracks(args.tracks);
      const { okGroups, errors } = await fetchReleasesForTracks(packageName, tracks);
      if (!okGroups.length && errors.length) {
        const first = errors[0];
        throw new GoogleMcpError(first.error, { code: first.code || "PLAY_API_ERROR", status: first.status || 403, hint: first.hint });
      }
      const summary = summarizeReleaseStates(okGroups);
      return {
        packageName,
        queriedTracks: tracks,
        headline: summary.headline,
        releasesByTrack: okGroups,
        trackErrors: errors.length ? errors : undefined,
      };
    },
  },
  {
    name: "play_list_apps",
    description: "List Android apps accessible to the current Play Developer credentials via Play Developer Reporting API (`apps:search`) — verifies which package names Play can see.",
    inputSchema: {
      type: "object",
      properties: {
        pageSize: { type: "integer", minimum: 1, maximum: 1000, default: 100 },
        pageToken: { type: "string" },
      },
    },
    handler: async (args) => {
      const params = { pageSize: args.pageSize || 100 };
      if (args.pageToken) params.pageToken = args.pageToken;
      const j = await reportingGet("/apps:search", params);
      const apps = (j.apps || []).map((a) => ({ packageName: a.packageName, displayName: a.displayName, name: a.name }));
      return { count: apps.length, nextPageToken: j.nextPageToken || null, apps };
    },
  },
  {
    name: "play_list_app_anomalies",
    description: "List crash/ANR anomalies reported by Google Play for an app via Play Developer Reporting API (`apps.anomalies.list`).",
    inputSchema: {
      type: "object",
      properties: {
        packageName: { type: "string", default: DEFAULT_PACKAGE },
        pageSize: { type: "integer", minimum: 1, maximum: 1000, default: 50 },
        pageToken: { type: "string" },
        filter: { type: "string", description: 'Optional anomaly filter (e.g. metricSet = "crashRateMetricSet")' },
      },
    },
    handler: async (args) => {
      const packageName = args.packageName || DEFAULT_PACKAGE;
      const params = { pageSize: args.pageSize || 50 };
      if (args.pageToken) params.pageToken = args.pageToken;
      if (args.filter) params.filter = args.filter;
      const j = await reportingGet(`/apps/${encodeURIComponent(packageName)}/anomalies`, params);
      return { packageName, count: (j.anomalies || []).length, nextPageToken: j.nextPageToken || null, anomalies: j.anomalies || [] };
    },
  },
  {
    name: "play_list_store_reviews",
    description:
      "List user-submitted star ratings and review text on the Google Play Store for an app. NOTE: these are USER reviews from Play Store users, NOT Google's policy/review-team status of your app submission.",
    inputSchema: {
      type: "object",
      properties: {
        packageName: { type: "string", default: DEFAULT_PACKAGE },
        maxResults: { type: "integer", minimum: 1, maximum: 100, default: 20 },
        token: { type: "string", description: "Pagination token" },
        translationLanguage: { type: "string", description: "e.g. 'en' or 'hi' to translate review text" },
      },
    },
    handler: async (args) => {
      const packageName = args.packageName || DEFAULT_PACKAGE;
      const params = { maxResults: args.maxResults || 20 };
      if (args.token) params.token = args.token;
      if (args.translationLanguage) params.translationLanguage = args.translationLanguage;
      const j = await googleApiGet(`${ANDROID_PUBLISHER_BASE}/applications/${encodeURIComponent(packageName)}/reviews`, {
        requiredScopes: [SCOPES.androidpublisher],
        allowServiceAccount: true,
        params,
      });
      const reviews = (j.reviews || []).map((r) => {
        const userComment = (r.comments || []).map((c) => c.userComment).find(Boolean) || {};
        return {
          reviewId: r.reviewId,
          authorName: r.authorName,
          lastModified: userComment.lastModified || r.lastModified || null,
          starRating: userComment.starRating ?? null,
          text: userComment.text || "",
          device: userComment.device || null,
          androidOsVersion: userComment.androidOsVersion || null,
        };
      });
      return {
        packageName,
        note: "These are user reviews on the Play Store listing, not Google Play app submission review status.",
        count: reviews.length,
        token: j.tokenPagination?.nextPageToken || j.nextPageToken || null,
        reviews,
      };
    },
  },
  {
    name: "play_check_twa_links",
    description:
      "Public (no-auth) TWA verification check: fetches live /.well-known/assetlinks.json and /manifest.webmanifest to verify package name and SHA-256 fingerprints (missing Play App Signing fingerprint causes browser URL bar inside app).",
    inputSchema: {
      type: "object",
      properties: {
        packageName: { type: "string", default: DEFAULT_PACKAGE },
        origin: { type: "string", default: "https://oppertunity.xyz" },
      },
    },
    handler: async (args) => {
      const pkg = args.packageName || DEFAULT_PACKAGE;
      const origin = (args.origin || "https://oppertunity.xyz").replace(/\/+$/, "");
      if (!/^https?:\/\//.test(origin)) throw new GoogleMcpError("origin must start with http:// or https://", { code: "INVALID_URL" });

      const getJson = async (url) => {
        try {
          const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
          const text = await res.text();
          let json = null;
          try { json = JSON.parse(text); } catch {}
          return { status: res.status, ok: res.ok, json, parseError: json === null };
        } catch (e) {
          return { status: 0, ok: false, error: redact(e.message) };
        }
      };

      const [al, mf] = await Promise.all([
        getJson(`${origin}/.well-known/assetlinks.json`),
        getJson(`${origin}/manifest.webmanifest`),
      ]);

      const matchingEntries = Array.isArray(al.json)
        ? al.json.filter((e) => e?.target?.namespace === "android_app" && e?.target?.package_name === pkg)
        : [];
      const fingerprints = [
        ...new Set(matchingEntries.flatMap((e) => e?.target?.sha256_cert_fingerprints || [])),
      ];
      const allAndroidPackages = Array.isArray(al.json)
        ? [...new Set(al.json.filter((e) => e?.target?.namespace === "android_app").map((e) => e.target.package_name))]
        : [];

      const findings = [];
      if (!al.ok) findings.push(`assetlinks.json not reachable (HTTP ${al.status}).`);
      else if (!matchingEntries.length) {
        findings.push(`No assetlinks.json entry matches package '${pkg}'. Found android_app packages: ${allAndroidPackages.join(", ") || "none"}. TWA will open with browser toolbar / fallback.`);
      } else {
        findings.push(`assetlinks.json has ${matchingEntries.length} matching entry(ies) for package ${pkg} with ${fingerprints.length} SHA-256 fingerprint(s).`);
        if (fingerprints.length < 2) {
          findings.push(
            "Only 1 fingerprint present — if this is only your upload key, ALSO add the Google Play App Signing SHA-256 (Play Console -> Setup -> App signing -> SHA-256 certificate fingerprint). Play re-signs AABs with App Signing key, so without it TWA verification fails in production and shows a browser address bar."
          );
        }
      }

      return {
        packageName: pkg,
        origin,
        assetlinks: { status: al.status, ok: al.ok, matchingEntriesCount: matchingEntries.length, fingerprints, allAndroidPackages },
        manifest: { status: mf.status, ok: mf.ok, name: mf.json?.name || null, shortName: mf.json?.short_name || null, startUrl: mf.json?.start_url || null },
        findings,
        setupConsolePath: "Play Console -> Setup -> App signing -> App signing key certificate -> SHA-256 certificate fingerprint",
      };
    },
  },
  {
    name: "play_setup_guide",
    description:
      "Return clear setup & troubleshooting steps for Google Play Console review checks: org account review timelines, Play Developer API linking options (service account / OAuth), Play Console pages to check, and Gmail notifications setup.",
    inputSchema: { type: "object", properties: {} },
    handler: async () => ({
      defaultPackageName: DEFAULT_PACKAGE,
      worksRightNowAfterOAuthLogin: [
        "Run `node scripts/mcp/play-console-mcp.mjs login` (same login authorizes AdSense MCP too).",
        "`play_list_review_notifications` & `play_get_notification` read official Google Play developer emails — no Play Console API linking needed.",
        "`play_check_twa_links` checks live assetlinks.json and manifest.webmanifest without any login.",
      ],
      howToEnableDirectApiReviewStates: {
        recommendedServiceAccountPath: [
          "1. In Play Console open **Setup -> API access**.",
          "2. Link an existing Google Cloud project you own (or click 'Create new project' to have Google link one). Click **Link project** / Accept permissions.",
          "3. On that page under Service accounts, click **Create new service account** (opens Google Cloud Console -> create service account -> **Keys -> Add key -> JSON** and download the JSON file).",
          "4. Back in Play Console **Setup -> API access** click **Refresh service accounts** so the new service account appears.",
          "5. Go to Play Console **Users and permissions -> Invite new users**, paste the service account `client_email`, grant **App access** to your app (`xyz.oppertunity.app`) and permission **View app information and download bulk reports (read-only)** (plus 'View financial data' NOT needed). Click **Invite user** -> **Send invitation**.",
          `6. On this Mac run: node scripts/mcp/play-console-mcp.mjs service-account --file /path/to/downloaded-key.json`,
          "7. Then `play_get_review_status` and `play_list_releases` return Google's live lifecycle state (IN_REVIEW, APPROVED_NOT_PUBLISHED, NOT_APPROVED, PUBLISHED) directly.",
        ],
        oauthClientAlternative:
          "OAuth user tokens only work with Play Developer API when the OAuth client's own Google Cloud project is the one linked in Play Console -> Setup -> API access. Tokens from an unrelated OAuth client (e.g. Google Cloud SDK default client) get rejected with 'project not linked' — which is why a Service Account is the cleanest path.",
      },
      orgAccountAndReviewFacts: [
        "Organization accounts are exempt from the **12 testers / 14 days closed testing** requirement that applies to personal accounts created after Nov 13, 2023.",
        "Organization accounts are **NOT** exempt from Google Play app review. Google's official guideline for new app reviews is **typically up to 7 days, sometimes longer (7–14 days)** — especially first releases and apps touching government/sarkari/yojana topics.",
        "If status is 'In review', reviewers simply have not finished yet. Policy rejections change status to Rejected / Not approved with details in Inbox and Policy status.",
        "**Do NOT click 'Cancel review' or withdraw and resubmit** to try to speed things up — cancelling sends your app to the back of the review queue (another 1–7 days).",
        "Check **Publishing overview**: if **Managed publishing** is ON, approved changes stay in 'Ready to publish' until you manually click Publish — they do NOT go live automatically.",
        "Also check Play Console **Inbox (bell icon)** and **Policy status / App content** — some declarations (Data safety, Target audience, Ads, Government apps) or policy messages require developer action and can hold review.",
      ],
      whereToCheckInPlayConsoleUI: [
        "Play Console -> Your app -> **Dashboard** (Release overview / Publishing overview summary cards)",
        "Play Console -> **Publishing overview** (shows changes 'In review' vs 'Ready to publish' and Managed publishing state)",
        "Play Console -> **Release -> Production** (or Internal/Closed track -> Releases)",
        "Play Console -> **Policy status** (any policy declarations or violations blocking review)",
        "Play Console -> **Inbox** (top-right bell icon) — official messages from Google Play review team",
      ],
      adMobVsAdSenseNote:
        "If you monetize the Android TWA app, use AdMob for in-app ads. AdSense is for websites; serving AdSense inside app WebViews/TWA can trigger ad placement policy restrictions.",
    }),
  },
];

function savePlayServiceAccountConfig(flags) {
  const file = flags.file || flags["service-account-file"];
  if (!file) throw new GoogleMcpError("Usage: node scripts/mcp/play-console-mcp.mjs service-account --file /path/to/service-account.json", { code: "MISSING_FILE" });
  const abs = path.resolve(String(file).replace(/^~/, process.env.HOME || ""));
  if (!fs.existsSync(abs)) throw new GoogleMcpError(`Service account file not found: ${abs}`, { code: "FILE_NOT_FOUND" });
  const sa = JSON.parse(fs.readFileSync(abs, "utf8"));
  if (sa.type !== "service_account" || !sa.client_email || !sa.private_key) {
    throw new GoogleMcpError(`Invalid service account key JSON (expected type=service_account, client_email, private_key): ${abs}`, { code: "INVALID_SERVICE_ACCOUNT" });
  }
  atomicWriteJson(PLAY_SERVICE_ACCOUNT_FILE, sa, 0o600);
  console.log(`Saved Play service account key to ${PLAY_SERVICE_ACCOUNT_FILE} (mode 0600).`);
  console.log(`Service account client_email: ${sa.client_email}`);
  console.log("\nMake sure BEFORE calling Play API tools:");
  console.log("  1) This service account's Google Cloud project is linked in Play Console -> Setup -> API access.");
  console.log(`  2) ${sa.client_email} is invited in Play Console -> Users and permissions with read-only app access to ${DEFAULT_PACKAGE}.`);
}

export async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args[0] === "stdio" || args[0] === "--stdio") {
    startStdioServer({
      serverName: SERVER_NAME,
      serverVersion: SERVER_VERSION,
      instructions:
        "Google Play Console read-only tools. For live release IN_REVIEW status via API, link a Google Cloud service account in Play Console (Setup -> API access) and run `node scripts/mcp/play-console-mcp.mjs service-account --file <key.json>`. For instant review emails without Play API linking, run `node scripts/mcp/play-console-mcp.mjs login` (one Allow authorizes both Play and AdSense MCPs) and call `play_get_review_status` or `play_list_review_notifications`. All tools are strictly read-only.",
      tools: TOOLS,
    });
    return;
  }
  await runCliMain({
    tools: TOOLS,
    defaultLoginScopes: SHARED_LOGIN_SCOPES,
    extraCommands: async (argv) => {
      if (argv[0] === "service-account") {
        savePlayServiceAccountConfig(parseCliFlags(argv.slice(1)));
        return true;
      }
      return false;
    },
    usage: "Usage: node scripts/mcp/play-console-mcp.mjs [stdio|login [--force]|service-account --file <json>|tools|cli <tool> '<json>']",
  });
}

if (isDirectScriptRun(import.meta.url)) {
  main().catch((e) => {
    console.error(redact(e.message || String(e)));
    if (e.hint) console.error(`Hint: ${e.hint}`);
    process.exit(1);
  });
}
