/* Shared Claude client for Reckon's endpoints.
 *
 * One helper, `structured()`, because both endpoints want the same thing: a
 * JSON object matching a fixed schema, produced by a model that is allowed to
 * write prose but not to invent facts. Structured outputs guarantee the shape;
 * api/_grounding.js guarantees the content.
 */

import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-opus-5";

// Thinking is on by default on Opus 5 and is left on deliberately: disabling it
// is what causes the model to leak <thinking> tags into visible output. Cost and
// latency are controlled with `effort` instead, which is the cheaper lever.
// max_tokens caps thinking + output together, hence the headroom.
const MAX_TOKENS = 16000;

let client = null;
function getClient() {
  if (!client) client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment
  return client;
}

export function hasApiKey() {
  return !!process.env.ANTHROPIC_API_KEY;
}

export class ModelRefusal extends Error {}

/**
 * One structured call. Returns the parsed object.
 * @param {{system: string, user: string, schema: object, effort?: "low"|"medium"|"high"}} opts
 */
export async function structured({ system, user, schema, effort = "low" }) {
  const response = await getClient().messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    // The system prompt, the whole verified fact pack, is byte-identical on
    // every call, and it dwarfs the user's one sentence. Caching it drops the
    // input cost of a repeat call to roughly a tenth. Worth doing on its own
    // merits; worth more when the account is running on a small top-up.
    system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content: user }],
    output_config: {
      effort,
      format: { type: "json_schema", schema },
    },
  });

  // Surfaced in the server log so a silent cache miss (a stray timestamp in the
  // prompt, a reordered fact pack) is visible rather than just expensive.
  const u = response.usage || {};
  console.log(
    `[reckon] ${effort} · in ${u.input_tokens || 0}` +
    ` · cache w${u.cache_creation_input_tokens || 0}/r${u.cache_read_input_tokens || 0}` +
    ` · out ${u.output_tokens || 0}`
  );

  // Opus 5's safety classifiers can decline with a normal 200. Check before
  // reading content, because an unconditional content[0] would throw here.
  if (response.stop_reason === "refusal") {
    throw new ModelRefusal("The model declined this request.");
  }
  if (response.stop_reason === "max_tokens") {
    throw new Error("Response was truncated before it was complete.");
  }

  const block = response.content.find((b) => b.type === "text");
  if (!block) throw new Error("No text block in the response.");
  return JSON.parse(block.text);
}

/** Uniform JSON responder with the CORS/method guards every endpoint needs. */
export function guard(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.status(405).json({ error: "method_not_allowed" });
    return false;
  }
  if (!hasApiKey()) {
    // Honest, actionable, and lets the browser fall back to the rules engine.
    res.status(503).json({ error: "no_api_key", message: "ANTHROPIC_API_KEY is not set on the server." });
    return false;
  }
  return true;
}

/* Classify upstream failures into something the app can say out loud.
 * The raw SDK message is a JSON blob with a request id in it: fine in a log,
 * wrong on screen in front of someone's 82-year-old mother. Each branch maps to
 * a sentence in the app's aiProblem(). */
export function fail(res, err) {
  if (err instanceof ModelRefusal) {
    res.status(422).json({ error: "model_refused", message: err.message });
    return;
  }
  const status = err && err.status;
  const raw = (err && err.message) || String(err);

  let error = "model_error";
  if (status === 401 || status === 403) error = "bad_key";
  else if (status === 429) error = "rate_limited";
  else if (status === 529 || status >= 500) error = "overloaded";
  else if (/credit balance is too low|billing/i.test(raw)) error = "no_credit";

  // Log the full upstream detail server-side; return only the classification.
  console.error("[reckon] upstream failure", status || "", raw);
  res.status(error === "model_error" ? 500 : 502).json({ error: error });
}
