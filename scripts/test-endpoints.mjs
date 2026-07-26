#!/usr/bin/env node
/* Checks the two AI endpoints.
 *
 *   node --env-file=.env.local scripts/test-endpoints.mjs
 *
 * The grounding and guard checks need no key and no network. The live checks
 * run only if ANTHROPIC_API_KEY is set, and are skipped cleanly otherwise — so
 * this is safe in CI without a secret.
 *
 * The two assertions that matter are the product's two safety claims:
 *   - every quote the Overturn shows is byte-identical to a string in rules.json
 *   - every span elicitation keeps is a literal substring of what the user typed
 */

import { createRequire } from "node:module";
import overturn from "../api/overturn.js";
import elicit from "../api/elicit.js";
import { BELIEFS, BELIEF_IDS, citationsFor, assertGroundingIsSafe, factPack } from "../api/_grounding.js";

const require = createRequire(import.meta.url);
const RULES = require("../data/rules.json");

let failed = 0;
const ok = (m) => console.log("  PASS  " + m);
const bad = (m) => { console.log("  FAIL  " + m); failed++; };
const check = (c, m) => (c ? ok(m) : bad(m));

const mockRes = () => {
  const r = { statusCode: 0, body: null };
  r.setHeader = () => {}; r.status = (c) => { r.statusCode = c; return r; }; r.json = (b) => { r.body = b; return r; };
  return r;
};
const post = (body) => ({ method: "POST", body });
const norm = (s) => String(s).toLowerCase()
  .replace(/[‘’‛]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/\s+/g, " ").trim();

console.log("\n=== Grounding ===");
try { assertGroundingIsSafe(); ok(`${BELIEF_IDS.length} beliefs, all quotes verified and sourced`); }
catch (e) { bad(e.message); }

check(citationsFor("nonsense_belief") === null, "an unknown belief id resolves to null, so the handler 502s");
check(BELIEFS.carer_trap.warning === true, "the Carer's Allowance harm case is flagged as a warning");

const ruleStrings = new Set();
(function walk(n) {
  if (typeof n === "string") ruleStrings.add(n);
  else if (Array.isArray(n)) n.forEach(walk);
  else if (n && typeof n === "object") Object.values(n).forEach(walk);
})(RULES);
let strict = true, nq = 0, nf = 0;
for (const id of BELIEF_IDS) {
  for (const q of BELIEFS[id].quotes) {
    nq++;
    if (!ruleStrings.has(q.text)) { bad(`${id}/${q.id}: quote is not byte-identical to any string in rules.json`); strict = false; }
  }
  nf += (BELIEFS[id].figures || []).length;
}
if (strict) ok(`all ${nq} quotes are byte-identical to data/rules.json (${nf} composed figures kept separate)`);
check(factPack().includes(RULES.attendanceAllowance.meansTestedStatement), "the fact pack carries the verbatim GOV.UK wording");

console.log("\n=== Request guards ===");
let res = mockRes();
await overturn({ method: "GET" }, res);
check(res.statusCode === 405, "GET is rejected");

const key = process.env.ANTHROPIC_API_KEY;
delete process.env.ANTHROPIC_API_KEY;
res = mockRes();
await overturn(post({ said: "we own the house" }), res);
check(res.statusCode === 503 && res.body.error === "no_api_key", "no key returns 503 so the app degrades to the questionnaire");
if (key) process.env.ANTHROPIC_API_KEY = key;

res = mockRes(); await overturn(post({ said: "x" }), res);
check(res.statusCode === 400, "an empty objection is rejected");
res = mockRes(); await elicit(post({ turns: [] }), res);
check(res.statusCode === 400, "elicit with no turns is rejected");
res = mockRes(); await elicit(post({ turns: [{ role: "you", text: "q" }] }), res);
check(res.statusCode === 400, "elicit with no carer turn is rejected");

if (!key) {
  console.log("\n(no ANTHROPIC_API_KEY — live checks skipped)");
  console.log(failed ? `\n${failed} FAILURE(S)` : "\nAll offline checks passed.");
  process.exit(failed ? 1 : 0);
}

console.log("\n=== Live: the Overturn ===");
for (const c of [
  { said: "Mum says she's got too much in savings to get anything.", expect: "savings" },
  { said: "He owns his bungalow outright so he reckons he won't qualify.", expect: "own_home" },
  { said: "Dad's never taken a penny off anyone and he's not starting now.", expect: "not_charity" },
]) {
  res = mockRes();
  await overturn(post({ said: c.said }), res);
  if (res.statusCode !== 200 || !res.body.matched) { bad(`"${c.said.slice(0, 38)}…" → ${JSON.stringify(res.body)}`); continue; }
  check(res.body.belief === c.expect, `"${c.said.slice(0, 38)}…" → ${res.body.belief}`);
  const want = JSON.stringify(citationsFor(res.body.belief).quotes.map((q) => q.text));
  check(JSON.stringify(res.body.quotes.map((q) => q.text)) === want, "   quotes are the server's verified text, byte for byte");
}

console.log("\n=== Live: evidence elicitation ===");
const said = "Mum's 82. She gets confused in the afternoons and I have to talk her through washing, it takes about forty minutes. Some nights she's up wandering and I stay over.";
res = mockRes();
await elicit(post({ turns: [{ role: "you", text: "What does she need help with?" }, { role: "carer", text: said }], subject: "your mum" }), res);
if (res.statusCode !== 200) bad(`elicit → ${JSON.stringify(res.body)}`);
else {
  const hay = norm(said);
  const strays = res.body.captured.filter((c) => !hay.includes(norm(c.quote)));
  check(strays.length === 0, `all ${res.body.captured.length} captured spans are literal substrings of the carer's own words`);
  strays.forEach((s) => console.log("        STRAY: " + JSON.stringify(s)));
  check(typeof res.body.nextQuestion === "string" && res.body.nextQuestion.length > 0, "returns a next question");
}

console.log("");
if (failed) { console.log(`${failed} FAILURE(S)`); process.exit(1); }
console.log("All checks passed.");
