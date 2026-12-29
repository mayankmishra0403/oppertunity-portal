// Zero-dependency local preview server for the static export in ./out
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const ROOT = path.join(process.cwd(), "out");
const PORT = Number(process.env.PORT || 3000);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath).replace(/\0/g, "");
  const rel = clean.replace(/^\/+/, "");
  const candidates = [];
  if (!rel) {
    candidates.push("index.html");
  } else {
    candidates.push(rel);
    const bare = rel.replace(/\/+$/, "");
    if (bare) candidates.push(`${bare}.html`);
    if (clean.endsWith("/")) candidates.push(`${rel}index.html`);
    candidates.push(`${rel}/index.html`);
    candidates.push(`${rel}.html`);
    candidates.push(`${rel}.txt`);
  }
  for (const c of candidates) {
    const full = path.resolve(ROOT, c);
    if (!full.startsWith(ROOT + path.sep)) continue;
    if (existsSync(full) && statSync(full).isFile()) return full;
  }
  return null;
}

createServer((req, res) => {
  const url = new URL(req.url || "/", `http://localhost:${PORT}`);
  const found = resolveFile(url.pathname);
  const file = found || path.join(ROOT, "404.html");
  if (!existsSync(file)) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  const ext = path.extname(file).toLowerCase();
  res.writeHead(found ? 200 : 404, {
    "Content-Type": MIME[ext] || "application/octet-stream",
    "Cache-Control": ext === ".html" || ext === ".txt" ? "no-cache" : "public, max-age=3600",
  });
  res.end(readFileSync(file));
}).listen(PORT, () => {
  console.log(`Serving static build from ./out at http://localhost:${PORT}`);
});
