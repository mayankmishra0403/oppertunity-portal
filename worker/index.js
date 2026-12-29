// Edge wrapper around Cloudflare Workers Static Assets.
// - Hindi-first default: "/" and non-locale paths (e.g. /jobs) 302 to /hi... in one hop
//   (302 keeps /hi and /en both indexable per Google's locale redirect guidance).
// - Canonical host: www.oppertunity.xyz -> https://oppertunity.xyz 301 in one hop.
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
  "disclaimer",
  "privacy",
  "contact",
  "editorial-policy",
  "search",
]);

const FRESH_META_PATHS = new Set([
  "/sitemap.xml",
  "/robots.txt",
  "/feed.xml",
  "/manifest.webmanifest",
  "/.well-known/assetlinks.json",
]);

function cleanTrailingSlashes(pathname) {
  if (!pathname || pathname === "/") return "/";
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed || "/";
}

// Returns the Hindi target path if this URL should land on the Hindi default, else null.
function hindiDefaultTarget(cleanPath) {
  if (cleanPath === "/" || cleanPath === "/index" || cleanPath === "/index.html") return "/hi";
  if (NON_LOCALE_ROUTES.has(cleanPath.slice(1))) return `/hi${cleanPath}`;
  return null;
}

const worker = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const cleanPath = cleanTrailingSlashes(path);
    const isSafeMethod = request.method === "GET" || request.method === "HEAD";

    if (isSafeMethod) {
      // 1) Canonical host consolidation: www -> apex (single-hop 301, including Hindi-first mapping)
      if (url.hostname.toLowerCase() === "www.oppertunity.xyz") {
        const mapped = hindiDefaultTarget(cleanPath) || cleanPath;
        const location = `https://oppertunity.xyz${mapped}${url.search}`;
        return new Response(null, {
          status: 301,
          headers: {
            Location: location,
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

    // 3) Sitemap / robots / RSS / manifest: keep fresh across 30-minute builds
    if (FRESH_META_PATHS.has(path)) {
      const res = await env.ASSETS.fetch(request);
      const headers = new Headers(res.headers);
      headers.set("Cache-Control", "public, max-age=120, must-revalidate");
      headers.set("CDN-Cache-Control", "max-age=120");
      headers.set("Cloudflare-CDN-Cache-Control", "max-age=120");
      if (path === "/feed.xml") headers.set("Content-Type", "application/rss+xml; charset=utf-8");
      else if (path === "/sitemap.xml") headers.set("Content-Type", "application/xml; charset=utf-8");
      else if (path === "/robots.txt") headers.set("Content-Type", "text/plain; charset=utf-8");
      else if (path === "/.well-known/assetlinks.json") headers.set("Content-Type", "application/json; charset=utf-8");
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
