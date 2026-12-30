import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseSitemapXml, normalizeSiteUrl, buildServiceAccountJwt, TOOLS } from "./gsc-mcp.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SERVER_PATH = path.join(__dirname, "gsc-mcp.mjs");

function runMcpSession(messages, envOverrides = {}) {
  return new Promise((resolve, reject) => {
    const cleanEnv = Object.fromEntries(
      Object.entries(process.env).filter(([k]) => !/^(GSC_|GOOGLE_)/.test(k))
    );
    const child = spawn(process.execPath, [SERVER_PATH], {
      stdio: ["pipe", "pipe", "pipe"],
      env: { ...cleanEnv, ...envOverrides },
    });

    const responses = [];
    let stdoutBuf = "";
    let stderrBuf = "";
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      stdoutBuf += chunk;
      let idx;
      while ((idx = stdoutBuf.indexOf("\n")) >= 0) {
        const line = stdoutBuf.slice(0, idx).trim();
        stdoutBuf = stdoutBuf.slice(idx + 1);
        if (line) responses.push(JSON.parse(line));
      }
    });
    child.stderr.on("data", (c) => {
      stderrBuf += String(c);
    });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code !== 0 && code !== null) reject(new Error(`Server exited ${code}: ${stderrBuf}`));
    });

    for (const m of messages) {
      child.stdin.write(`${JSON.stringify(m)}\n`);
    }

    const expected = messages.filter((m) => m.id !== undefined).length;
    const poll = setInterval(() => {
      if (responses.length >= expected) {
        clearInterval(poll);
        child.stdin.end();
        setTimeout(() => resolve({ responses }), 80);
      }
    }, 25);
  });
}

test("MCP stdio handshake, tools/list and JSON-RPC errors", async () => {
  const { responses } = await runMcpSession([
    { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } } },
    { jsonrpc: "2.0", method: "notifications/initialized" },
    { jsonrpc: "2.0", id: 2, method: "tools/list", params: {} },
    { jsonrpc: "2.0", id: 3, method: "ping" },
    { jsonrpc: "2.0", id: 4, method: "does/notExist" },
  ]);

  assert.equal(responses.length, 4);
  const init = responses.find((r) => r.id === 1);
  assert.equal(init.result.serverInfo.name, "google-search-console");
  assert.equal(init.result.protocolVersion, "2025-06-18");
  assert.ok(init.result.capabilities.tools);

  const list = responses.find((r) => r.id === 2);
  assert.equal(list.result.tools.length, TOOLS.length);
  assert.equal(list.result.tools.length, 10);
  for (const t of list.result.tools) {
    assert.ok(t.name.startsWith("gsc_"));
    assert.equal(typeof t.description, "string");
    assert.equal(t.inputSchema.type, "object");
  }

  assert.deepEqual(responses.find((r) => r.id === 3).result, {});
  assert.equal(responses.find((r) => r.id === 4).error.code, -32601);
});

test("tools/call returns structured auth instructions when unauthenticated and isError on protected calls", async () => {
  const tmpCfg = path.join(os_tmp(), `nonexistent-gsc-cred-${Date.now()}.json`);
  const { responses } = await runMcpSession(
    [
      {
        jsonrpc: "2.0",
        id: 10,
        method: "tools/call",
        params: { name: "gsc_auth_status", arguments: {} },
      },
      {
        jsonrpc: "2.0",
        id: 11,
        method: "tools/call",
        params: { name: "gsc_inspect_url", arguments: { url: "https://oppertunity.xyz/hi" } },
      },
      {
        jsonrpc: "2.0",
        id: 12,
        method: "tools/call",
        params: { name: "gsc_unknown", arguments: {} },
      },
    ],
    { GSC_CONFIG_FILE: tmpCfg }
  );

  const auth = responses.find((r) => r.id === 10).result;
  assert.equal(auth.isError, false);
  const authBody = JSON.parse(auth.content[0].text);
  assert.equal(authBody.authenticated, false);
  assert.ok(authBody.oauthLoginCommand);

  const protectedCall = responses.find((r) => r.id === 11).result;
  assert.equal(protectedCall.isError, true);
  const protectedBody = JSON.parse(protectedCall.content[0].text);
  assert.match(protectedBody.error, /Not authenticated/i);

  const unknown = responses.find((r) => r.id === 12).result;
  assert.equal(unknown.isError, true);
});

function os_tmp() {
  return process.env.TMPDIR || "/tmp";
}

test("parseSitemapXml handles sitemapindex, urlset and XML entities", () => {
  const indexXml = `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>https://oppertunity.xyz/sitemaps/pages.xml</loc></sitemap><sitemap><loc>https://oppertunity.xyz/sitemaps/items-0.xml</loc></sitemap></sitemapindex>`;
  const p = parseSitemapXml(indexXml);
  assert.equal(p.kind, "sitemapindex");
  assert.deepEqual(p.locs, ["https://oppertunity.xyz/sitemaps/pages.xml", "https://oppertunity.xyz/sitemaps/items-0.xml"]);

  const urlsetXml = `<urlset><url><loc>https://oppertunity.xyz/hi/jobs?a=1&amp;b=2</loc></url></urlset>`;
  const u = parseSitemapXml(urlsetXml);
  assert.equal(u.kind, "urlset");
  assert.deepEqual(u.locs, ["https://oppertunity.xyz/hi/jobs?a=1&b=2"]);
});

test("normalizeSiteUrl normalizes URL-prefix properties and preserves sc-domain properties", () => {
  assert.equal(normalizeSiteUrl("https://oppertunity.xyz"), "https://oppertunity.xyz/");
  assert.equal(normalizeSiteUrl("  sc-domain:oppertunity.xyz "), "sc-domain:oppertunity.xyz");
});

test("buildServiceAccountJwt produces a verifiable RS256 JWT", () => {
  const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
  const privateKeyPem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
  const jwt = buildServiceAccountJwt(
    { client_email: "test@project.iam.gserviceaccount.com", private_key: privateKeyPem, token_uri: "https://oauth2.googleapis.com/token" },
    1_700_000_000
  );
  const [h, p, sig] = jwt.split(".");
  const header = JSON.parse(Buffer.from(h, "base64url").toString());
  const payload = JSON.parse(Buffer.from(p, "base64url").toString());
  assert.equal(header.alg, "RS256");
  assert.equal(payload.iss, "test@project.iam.gserviceaccount.com");
  assert.equal(payload.aud, "https://oauth2.googleapis.com/token");
  assert.equal(payload.exp - payload.iat, 3600);
  assert.match(payload.scope, /webmasters/);
  assert.ok(crypto.verify("RSA-SHA256", Buffer.from(`${h}.${p}`), publicKey, Buffer.from(sig, "base64url")));
});
