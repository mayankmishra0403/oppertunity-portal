// Edge wrapper around Cloudflare Workers Static Assets.
// - Hindi-first default: "/" and non-locale paths (e.g. /jobs, /hub/ssc, /tag/sarkari-result)
//   302 to /hi... in one hop (302 keeps /hi and /en both indexable per Google's guidance).
// - Legacy /disclaimer URLs 301 -> About page (disclaimer page removed).
// - Canonical host: www.oppertunity.xyz -> https://oppertunity.xyz 301 in one hop.
// - Public JSON API: static /api/sarkari/*.json plus edge-filtered /api/sarkari/search (CORS enabled).
// - HTML never serves stale from CDN cache (fresh every 30-minute cloud build).

const STATIC_EXT = /\.(?:css|js|mjs|map|json|xml|txt|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|otf|pdf)$/i;

const NON_LOCALE_ROUTES = new Set([
  "jobs",
  "results",
  "admit-cards",
  "schemes",
  "exams",
  "notifications",
  "about",
  "sources",
  "privacy",
  "contact",
  "editorial-policy",
  "search",
  "keywords",
]);

const FRESH_META_PATHS = new Set([
  "/sitemap.xml",
  "/robots.txt",
  "/feed.xml",
  "/manifest.webmanifest",
  "/.well-known/assetlinks.json",
]);

const API_CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

let searchIndexCache = { at: 0, items: null };

function cleanTrailingSlashes(pathname) {
  if (!pathname || pathname === "/") return "/";
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed || "/";
}

function jsonResponse(payload, status = 200, maxAge = 60) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": `public, max-age=${maxAge}`,
      ...API_CORS_HEADERS,
      "X-Content-Type-Options": "nosniff",
    },
  });
}

// Returns the Hindi target path if this URL should land on the Hindi default, else null.
function hindiDefaultTarget(cleanPath) {
  if (cleanPath === "/" || cleanPath === "/index" || cleanPath === "/index.html") return "/hi";
  if (NON_LOCALE_ROUTES.has(cleanPath.slice(1))) return `/hi${cleanPath}`;
  if (cleanPath.startsWith("/hub/") || cleanPath.startsWith("/tag/")) return `/hi${cleanPath}`;
  return null;
}

function disclaimerRedirectTarget(cleanPath) {
  if (cleanPath === "/disclaimer" || cleanPath === "/hi/disclaimer") return "/hi/about";
  if (cleanPath === "/en/disclaimer") return "/en/about";
  return null;
}

async function loadApiItems(env, origin) {
  const now = Date.now();
  if (searchIndexCache.items && now - searchIndexCache.at < 60000) {
    return searchIndexCache.items;
  }
  const res = await env.ASSETS.fetch(new Request(`${origin}/api/sarkari/all.json`, { method: "GET" }));
  if (!res.ok) throw new Error(`Upstream API asset returned HTTP ${res.status}`);
  const json = await res.json();
  const items = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
  searchIndexCache = { at: now, items };
  return items;
}

async function handleSarkariApi(url, request, env) {
  const clean = cleanTrailingSlashes(url.pathname);

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: API_CORS_HEADERS });
  }

  if (clean === "/api/sarkari") {
    return jsonResponse(
      {
        success: true,
        name: "Opportunity Public Sarkari API",
        documentation: "https://oppertunity.xyz/hi/keywords",
        endpoints: {
          latest: "/api/sarkari/latest.json",
          all: "/api/sarkari/all.json",
          jobs: "/api/sarkari/jobs.json",
          results: "/api/sarkari/results.json",
          admitCards: "/api/sarkari/admit-cards.json",
          schemes: "/api/sarkari/schemes.json",
          exams: "/api/sarkari/exams.json",
          notifications: "/api/sarkari/notifications.json",
          search: "/api/sarkari/search?q=ssc&category=jobs&limit=20",
        },
      },
      200,
      300
    );
  }

  if (clean === "/api/sarkari/search") {
    const q = (url.searchParams.get("q") || url.searchParams.get("query") || "").trim().slice(0, 200);
    const categoryParam = (url.searchParams.get("category") || url.searchParams.get("type") || "").trim().toLowerCase();
    const category = categoryParam === "admit_cards" || categoryParam === "admitcards" ? "admit-cards" : categoryParam;
    const rawLimit = Number(url.searchParams.get("limit") || "25");
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.floor(rawLimit), 1), 100) : 25;

    try {
      let items = await loadApiItems(env, url.origin);
      if (category) {
        items = items.filter((it) => it.category === category || (Array.isArray(it.extraCategories) && it.extraCategories.includes(category)));
      }

      const tokens = q
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s-]/gu, " ")
        .split(/\s+/)
        .filter(Boolean);

      let matched = items;
      if (tokens.length) {
        const scored = [];
        for (const it of items) {
          const titleHay = `${it.titleEn || ""} ${it.titleHi || ""}`.toLowerCase();
          const orgHay = `${it.organization || ""} ${(it.tags || []).join(" ")}`.toLowerCase();
          const bodyHay = `${it.summaryEn || ""} ${it.summaryHi || ""} ${it.category || ""}`.toLowerCase();
          let score = 0;
          for (const tok of tokens) {
            if (titleHay.includes(tok)) score += 5;
            if (orgHay.includes(tok)) score += 2;
            if (bodyHay.includes(tok)) score += 1;
          }
          if (q && titleHay.includes(q.toLowerCase())) score += 8;
          if (score > 0) scored.push({ it, score });
        }
        scored.sort((a, b) => {
          if (b.score !== a.score) return b.score - a.score;
          return String(b.it.publishedAt || "").localeCompare(String(a.it.publishedAt || ""));
        });
        matched = scored.map((s) => s.it);
      }

      return jsonResponse(
        {
          success: true,
          query: q,
          category: category || null,
          count: matched.length,
          returned: Math.min(matched.length, limit),
          data: matched.slice(0, limit),
        },
        200,
        60
      );
    } catch (err) {
      return jsonResponse({ success: false, error: err instanceof Error ? err.message : String(err) }, 502, 10);
    }
  }

  return null;
}

const worker = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const cleanPath = cleanTrailingSlashes(path);
    const isSafeMethod = request.method === "GET" || request.method === "HEAD";

    // Public Sarkari JSON API (edge search endpoint + OPTIONS preflight)
    if (cleanPath === "/api/sarkari" || cleanPath === "/api/sarkari/search" || request.method === "OPTIONS" && cleanPath.startsWith("/api/sarkari")) {
      const apiRes = await handleSarkariApi(url, request, env);
      if (apiRes) return apiRes;
    }

    if (isSafeMethod) {
      // 1) Canonical host consolidation: www -> apex (single-hop 301, including Hindi-first mapping)
      if (url.hostname.toLowerCase() === "www.oppertunity.xyz") {
        const discTarget = disclaimerRedirectTarget(cleanPath);
        const mapped = discTarget || hindiDefaultTarget(cleanPath) || cleanPath;
        const location = `https://oppertunity.xyz${mapped}${url.search}`;
        return new Response(null, {
          status: 301,
          headers: {
            Location: location,
            "Cache-Control": "public, max-age=3600",
          },
        });
      }

      // 1b) Removed Disclaimer page -> permanent redirect to About
      const discTarget = disclaimerRedirectTarget(cleanPath);
      if (discTarget) {
        return new Response(null, {
          status: 301,
          headers: {
            Location: discTarget,
            "Cache-Control": "public, max-age=3600",
          },
        });
      }

      // 2) Hindi-first default for root and non-locale top-level routes (302 -> temporary locale default)
      const hindiTarget = hindiDefaultTarget(cleanPath);
      if (hindiTarget) {
        return new Response(null, {
          status: 302,
          headers: {
            Location: `${hindiTarget}${url.search}`,
            "Cache-Control": "no-store",
            "CDN-Cache-Control": "no-store",
            "Cloudflare-CDN-Cache-Control": "no-store",
          },
        });
      }
    }

    // 3) Sitemap index, sub-sitemaps, robots, RSS, manifest: keep fresh across 30-minute builds
    if (FRESH_META_PATHS.has(path) || path.startsWith("/sitemaps/")) {
      const res = await env.ASSETS.fetch(request);
      const headers = new Headers(res.headers);
      headers.set("Cache-Control", "public, max-age=120, must-revalidate");
      headers.set("CDN-Cache-Control", "max-age=120");
      headers.set("Cloudflare-CDN-Cache-Control", "max-age=120");
      if (path === "/feed.xml") headers.set("Content-Type", "application/rss+xml; charset=utf-8");
      else if (path === "/sitemap.xml" || path.startsWith("/sitemaps/")) headers.set("Content-Type", "application/xml; charset=utf-8");
      else if (path === "/robots.txt") headers.set("Content-Type", "text/plain; charset=utf-8");
      else if (path === "/.well-known/assetlinks.json") headers.set("Content-Type", "application/json; charset=utf-8");
      return new Response(res.body, {
        status: res.status,
        statusText: res.statusText,
        headers,
      });
    }

    // 3b) Static public JSON API endpoints (/api/sarkari/*.json) with CORS
    if (path.startsWith("/api/sarkari/") && path.endsWith(".json")) {
      const res = await env.ASSETS.fetch(request);
      const headers = new Headers(res.headers);
      headers.set("Content-Type", "application/json; charset=utf-8");
      headers.set("Cache-Control", "public, max-age=120");
      headers.set("Access-Control-Allow-Origin", "*");
      headers.set("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
      headers.set("X-Content-Type-Options", "nosniff");
      return new Response(res.body, {
        status: res.status,
        statusText: res.statusText,
        headers,
      });
    }

    // 4) Static non-HTML assets: straight from edge asset storage with normal caching
    if (path.startsWith("/_next/") || STATIC_EXT.test(path)) {
      return env.ASSETS.fetch(request);
    }

    // 5) HTML pages: bypass stale CDN HTML so updates & AdSense crawlers always see latest
    const res = await env.ASSETS.fetch(request);
    const headers = new Headers(res.headers);
    headers.set("Cache-Control", "public, max-age=0, must-revalidate");
    headers.set("CDN-Cache-Control", "no-store");
    headers.set("Cloudflare-CDN-Cache-Control", "no-store");
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

    return new Response(res.body, {
      status: res.status,
      statusText: res.statusText,
      headers,
    });
  },
};

export default worker;
