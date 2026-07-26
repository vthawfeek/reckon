#!/usr/bin/env node
/* A local Reckon, with the AI endpoints live.
 *
 *   npm run dev     →  http://localhost:3000/app
 *
 * `vercel dev` does the same job but wants a Vercel login first, which is a lot
 * of ceremony just to look at the thing. This serves the static files and routes
 * /api/* to the same handler modules Vercel will run, with the same
 * res.status().json() shape, so what you see locally is what deploys.
 *
 * Reads ANTHROPIC_API_KEY from .env.local via --env-file-if-exists (see the npm
 * script). Without it the endpoints return 503 and the app degrades exactly as
 * it will in production — which is itself worth seeing once.
 */

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("../", import.meta.url)));
const PORT = Number(process.env.PORT || 3000);

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".mp4": "video/mp4", ".md": "text/markdown; charset=utf-8",
  ".pdf": "application/pdf",
};

/** Give Node's bare response the two methods the Vercel handlers expect. */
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
  if (pathname.startsWith("/api/")) {
    const name = pathname.slice(5).replace(/\.js$/, "");
    if (!/^[a-z-]+$/.test(name)) { shim(res).status(404).json({ error: "not_found" }); return; }
    try {
      const mod = await import(new URL(`../api/${name}.js`, import.meta.url));
      req.body = req.method === "POST" ? await readJsonBody(req) : {};
      const t0 = Date.now();
      await mod.default(req, shim(res));
      console.log(`  ${req.method} ${pathname} → ${res.statusCode} (${Date.now() - t0}ms)`);
    } catch (err) {
      console.error(`  ${req.method} ${pathname} → handler threw:`, err);
      if (!res.headersSent) shim(res).status(500).json({ error: "model_error" });
    }
    return;
  }

  // ---- static ----
  if (pathname === "/") pathname = "/index.html";
  if (pathname === "/app" || pathname === "/app/") pathname = "/app/reckon.html"; // mirrors vercel.json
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
  console.log(`\n  Reckon — http://localhost:${PORT}/app`);
  console.log(`  landing page   http://localhost:${PORT}/`);
  console.log(`  AI endpoints   ${keyed ? "live (ANTHROPIC_API_KEY found)" : "OFF — no ANTHROPIC_API_KEY; the app will degrade to the questionnaire"}`);
  console.log(`\n  Ctrl-C to stop.\n`);
});
