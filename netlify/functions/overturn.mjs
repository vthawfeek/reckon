/* Netlify Function (v2): the transport adapter for lib/overturn.mjs.
 *
 * Everything this file knows is how to turn a Request into an object and a
 * {status, body} back into a Response. All the reasoning, grounding and guards
 * live in lib/, which is why the tests can exercise them without a server and
 * why moving hosts again would be a change to this file alone.
 */

import { overturn } from "../../lib/overturn.mjs";

export default async (req) => {
  if (req.method !== "POST") {
    return json({ error: "method_not_allowed" }, 405);
  }
  let input = {};
  try { input = await req.json(); } catch { input = {}; }

  const { status, body } = await overturn(input);
  return json(body, status);
};

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

// Netlify Functions v2 routes on this, so /api/overturn hits it directly.
// netlify.toml also carries a /api/* redirect as a fallback.
export const config = { path: "/api/overturn" };
