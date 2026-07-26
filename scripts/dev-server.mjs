#!/usr/bin/env node
/* A local Reckon, with the AI endpoints live.
 *
 *   npm run dev     →  http://localhost:3000/app
 *
 * `netlify dev` does the same job but wants a Netlify login first, which is a
 * lot of ceremony just to look at the thing. This serves the static files and
 * routes /api/* to the same pure functions in lib/ that the Netlify adapters
 * call, so local and deployed behaviour cannot drift through a second code path.
 *
 * Reads ANTHROPIC_API_KEY from .env.local via --env-file-if-exists (see the npm
 * script). Without it the endpoints return 503 and the app degrades exactly as
 * it will in production, which is itself worth seeing once.
 */

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { overturn } from "../lib/overturn.mjs";
import { elicit } from "../lib/elicit.mjs";

const ENDPOINTS = { overturn, elicit };
const ROOT = resolve(fileURLToPath(new URL("../", import.meta.url)));
const PORT = Number(process.env.PORT || 3000);

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".mp4": "video/mp4", ".md": "text/markdown; charset=utf-8",
  ".pdf": "application/pdf",
};

/** Give Node's bare response the two convenience methods used below. */
function shim(res) {
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (b) => {
    if (!res.headersSent) res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(b));
    return res;
  };
  return res;
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { return {}; }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  let pathname = decodeURIComponent(url.pathname);

  // ---- API ----
  // Calls the same pure functions the Netlify adapters call, so local and
  // deployed behaviour cannot drift apart through a duplicated code path.
  if (pathname.startsWith("/api/")) {
    const name = pathname.slice(5);
    if (!ENDPOINTS[name]) { shim(res).status(404).json({ error: "not_found" }); return; }
    if (req.method !== "POST") { shim(res).status(405).json({ error: "method_not_allowed" }); return; }
    try {
      const input = await readJsonBody(req);
      const t0 = Date.now();
      const { status, body } = await ENDPOINTS[name](input);
      shim(res).status(status).json(body);
      console.log(`  POST ${pathname} → ${status} (${Date.now() - t0}ms)`);
    } catch (err) {
      console.error(`  POST ${pathname} → threw:`, err);
      if (!res.headersSent) shim(res).status(500).json({ error: "model_error" });
    }
    return;
  }

  // ---- static ----
  if (pathname === "/") pathname = "/index.html";
  if (pathname === "/app" || pathname === "/app/") pathname = "/app/reckon.html"; // mirrors netlify.toml
  const filePath = resolve(join(ROOT, pathname));
  if (filePath !== ROOT && !filePath.startsWith(ROOT + sep)) { // no traversal out of the repo
    res.writeHead(403).end("Forbidden");
    return;
  }
  try {
    const body = await readFile(filePath);
    res.writeHead(200, { "Content-Type": TYPES[extname(filePath).toLowerCase()] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found: " + pathname);
  }
});

server.listen(PORT, () => {
  const keyed = !!process.env.ANTHROPIC_API_KEY;
  console.log(`\n  Reckon at http://localhost:${PORT}/app`);
  console.log(`  landing page   http://localhost:${PORT}/`);
  console.log(`  AI endpoints   ${keyed ? "live (ANTHROPIC_API_KEY found)" : "OFF, no ANTHROPIC_API_KEY; the app will degrade to the questionnaire"}`);
  console.log(`\n  Ctrl-C to stop.\n`);
});
