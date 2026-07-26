/* Netlify Function (v2): the transport adapter for lib/elicit.mjs.
 * See netlify/functions/overturn.mjs for why this file is four lines of logic. */

import { elicit } from "../../lib/elicit.mjs";

export default async (req) => {
  if (req.method !== "POST") {
    return json({ error: "method_not_allowed" }, 405);
  }
  let input = {};
  try { input = await req.json(); } catch { input = {}; }

  const { status, body } = await elicit(input);
  return json(body, status);
};

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export const config = { path: "/api/elicit" };
