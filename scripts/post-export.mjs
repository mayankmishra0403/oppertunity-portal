import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "out");

// Top-level non-locale routes shared by users (e.g. /jobs or /results) redirect to the visitor's language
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

function redirectHtml(suffix, labelEn, labelHi) {
  const enHref = `/en${suffix}`;
  const hiHref = `/hi${suffix}`;
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, follow" />
    <title>Opportunity — Redirecting</title>
    <link rel="canonical" href="https://oppertunity.xyz${enHref}" />
    <link rel="alternate" hreflang="hi" href="https://oppertunity.xyz${hiHref}" />
    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1350030335514411" crossorigin="anonymous"></script>
    <noscript><meta http-equiv="refresh" content="0; url=${enHref}" /></noscript>
    <style>
      body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#f8fafc;font-family:system-ui,sans-serif;text-align:center;padding:24px}
      a{display:inline-block;margin:8px 6px 0;padding:10px 20px;border-radius:10px;background:#1d4ed8;color:#fff;text-decoration:none;font-weight:600}
    </style>
    <script>
      (function () {
        var m = document.cookie.match(/(?:^|;\\s*)opp_lang=(en|hi)/);
        var lang = m ? m[1] : ((navigator.language || "").toLowerCase().indexOf("hi") === 0 ? "hi" : "en");
        window.location.replace("/" + lang + "${suffix.replace(/"/g, "")}" + window.location.search + window.location.hash);
      })();
    </script>
  </head>
  <body>
    <main>
      <h1 style="font-size:24px">Opportunity</h1>
      <p>Redirecting to ${labelEn}… / ${labelHi} में जा रहे हैं…</p>
      <a href="${enHref}">English</a>
      <a href="${hiHref}">हिन्दी</a>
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
  // Write out/<route>.html so auto-trailing-slash serves /jobs directly without a 307 to /jobs/
  const file = path.join(OUT, `${route}.html`);
  writeFileSync(file, redirectHtml(`/${route}`, route, route), "utf8");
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

console.log(`Post-export complete: added ${count} locale redirect pages.`);
