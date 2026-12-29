import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "out");

// Top-level non-locale routes (e.g. /jobs) fall back to Hindi-first redirect pages.
// In production, worker/index.js performs these redirects at the edge before assets.
const ROUTES = [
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
];

function redirectHtml(suffix, labelHi) {
  const enHref = `/en${suffix}`;
  const hiHref = `/hi${suffix}`;
  return `<!DOCTYPE html>
<html lang="hi">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, follow" />
    <title>Opportunity — Redirecting / पुनर्निर्देशित हो रहा है</title>
    <link rel="canonical" href="https://oppertunity.xyz${hiHref}" />
    <link rel="alternate" hreflang="hi" href="https://oppertunity.xyz${hiHref}" />
    <link rel="alternate" hreflang="en" href="https://oppertunity.xyz${enHref}" />
    <link rel="alternate" hreflang="x-default" href="https://oppertunity.xyz${hiHref}" />
    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1350030335514411" crossorigin="anonymous"></script>
    <noscript><meta http-equiv="refresh" content="0; url=${hiHref}" /></noscript>
    <style>
      body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#f8fafc;font-family:system-ui,sans-serif;text-align:center;padding:24px}
      a{display:inline-block;margin:8px 6px 0;padding:10px 20px;border-radius:10px;background:#1d4ed8;color:#fff;text-decoration:none;font-weight:600}
    </style>
    <script>
      (function () {
        window.location.replace(${JSON.stringify(hiHref)} + window.location.search + window.location.hash);
      })();
    </script>
  </head>
  <body>
    <main>
      <h1 style="font-size:24px">Opportunity</h1>
      <p>${labelHi} — हिन्दी पेज खुल रहा है…</p>
      <a href="${hiHref}">हिन्दी</a>
      <a href="${enHref}">English</a>
    </main>
  </body>
</html>
`;
}

if (!existsSync(OUT)) {
  console.error("out/ directory not found — run next build first.");
  process.exit(1);
}

let count = 0;
for (const route of ROUTES) {
  const file = path.join(OUT, `${route}.html`);
  writeFileSync(file, redirectHtml(`/${route}`, route), "utf8");
  count++;
}

const requiredPaths = [
  "index.html",
  "404.html",
  "sitemap.xml",
  "robots.txt",
  "en.html",
  "hi.html",
];

for (const required of requiredPaths) {
  if (!existsSync(path.join(OUT, required))) {
    console.error(`Missing expected export output: out/${required}`);
    process.exit(1);
  }
}

console.log(`Post-export complete: added ${count} Hindi-first fallback redirect pages.`);
