// Tiny edge wrapper around Cloudflare Workers Static Assets.
// Keeps static-asset performance while ensuring HTML pages never serve stale from CDN cache
// (important for 30-minute auto-updates and AdSense verification crawlers).

const STATIC_EXT = /\.(?:css|js|mjs|map|json|xml|txt|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|otf|pdf)$/i;

const worker = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    // Static non-HTML assets: straight from edge asset storage with normal caching
    if (path.startsWith("/_next/") || STATIC_EXT.test(path)) {
      return env.ASSETS.fetch(request);
    }

    const res = await env.ASSETS.fetch(request);
    const headers = new Headers(res.headers);
    headers.set("Cache-Control", "public, max-age=0, must-revalidate");
    headers.set("CDN-Cache-Control", "no-store");
    headers.set("Cloudflare-CDN-Cache-Control", "no-store");

    return new Response(res.body, {
      status: res.status,
      statusText: res.statusText,
      headers,
    });
  },
};

export default worker;
