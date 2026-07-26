#!/usr/bin/env node
/* Checks the two AI endpoints.
 *
 *   npm test
 *
 * The grounding and guard checks need no key and no network. The live checks
 * run only if ANTHROPIC_API_KEY is set, and are skipped cleanly otherwise, so
 * this is safe in CI without a secret.
 *
 * It calls the pure functions in lib/ rather than going over HTTP, because
 * those are what both the Netlify adapters and the dev server call. Testing
 * them directly tests the thing that actually ships.
 *
 * The two assertions that matter are the product's two safety claims:
 *   - every quote the Overturn shows is byte-identical to a string in rules.json
 *   - every span elicitation keeps is a literal substring of what the user typed
 */

import { createRequire } from "node:module";
import { overturn } from "../lib/overturn.mjs";
import { elicit } from "../lib/elicit.mjs";
import { BELIEFS, BELIEF_IDS, citationsFor, assertGroundingIsSafe, factPack } from "../lib/grounding.mjs";

const require = createRequire(import.meta.url);
const RULES = require("../data/rules.json");

let failed = 0;
const ok = (m) => console.log("  PASS  " + m);
const bad = (m) => { console.log("  FAIL  " + m); failed++; };
const check = (c, m) => (c ? ok(m) : bad(m));

const norm = (s) => String(s).toLowerCase()
  .replace(/[‘’‛]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/\s+/g, " ").trim();

console.log("\n=== Grounding ===");
try { assertGroundingIsSafe(); ok(`${BELIEF_IDS.length} beliefs, all quotes verified and sourced`); }
catch (e) { bad(e.message); }

check(citationsFor("nonsense_belief") === null, "an unknown belief id resolves to null, so the endpoint 502s");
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

console.log("\n=== Input guards ===");
const key = process.env.ANTHROPIC_API_KEY;
delete process.env.ANTHROPIC_API_KEY;
let r = await overturn({ said: "we own the house" });
check(r.status === 503 && r.body.error === "no_api_key", "no key returns 503 so the app degrades to the questionnaire");
if (key) process.env.ANTHROPIC_API_KEY = key;

r = await overturn({ said: "x" });
check(r.status === 400, "an empty objection is rejected");
r = await elicit({ turns: [] });
check(r.status === 400, "elicit with no turns is rejected");
r = await elicit({ turns: [{ role: "you", text: "q" }] });
check(r.status === 400, "elicit with no carer turn is rejected");

if (!key) {
  console.log("\n(no ANTHROPIC_API_KEY, live checks skipped)");
  console.log(failed ? `\n${failed} FAILURE(S)` : "\nAll offline checks passed.");
  process.exit(failed ? 1 : 0);
}

console.log("\n=== Live: the Overturn ===");
for (const c of [
  { said: "Mum says she's got too much in savings to get anything.", expect: "savings" },
  { said: "He owns his bungalow outright so he reckons he won't qualify.", expect: "own_home" },
  { said: "Dad's never taken a penny off anyone and he's not starting now.", expect: "not_charity" },
]) {
  r = await overturn({ said: c.said });
  if (r.status !== 200 || !r.body.matched) { bad(`"${c.said.slice(0, 38)}…" → ${JSON.stringify(r.body)}`); continue; }
  check(r.body.belief === c.expect, `"${c.said.slice(0, 38)}…" → ${r.body.belief}`);
  const want = JSON.stringify(citationsFor(r.body.belief).quotes.map((q) => q.text));
  check(JSON.stringify(r.body.quotes.map((q) => q.text)) === want, "   quotes are the server's verified text, byte for byte");
  const prose = [r.body.heard, r.body.opening, r.body.closing, r.body.toCarer].join(" ");
  check(!/[—–]/.test(prose), "   no em or en dashes in the generated prose");
}

console.log("\n=== Live: evidence elicitation ===");
const said = "Mum's 82. She gets confused in the afternoons and I have to talk her through washing, it takes about forty minutes. Some nights she's up wandering and I stay over.";
r = await elicit({ turns: [{ role: "you", text: "What does she need help with?" }, { role: "carer", text: said }], subject: "your mum" });
if (r.status !== 200) bad(`elicit → ${JSON.stringify(r.body)}`);
else {
  const hay = norm(said);
  const strays = r.body.captured.filter((c) => !hay.includes(norm(c.quote)));
  check(strays.length === 0, `all ${r.body.captured.length} captured spans are literal substrings of the carer's own words`);
  strays.forEach((s) => console.log("        STRAY: " + JSON.stringify(s)));
  check(typeof r.body.nextQuestion === "string" && r.body.nextQuestion.length > 0, "returns a next question");
  check(!/[—–]/.test(r.body.nextQuestion + r.body.whyItMatters), "no em or en dashes in the question");
}

console.log("");
if (failed) { console.log(`${failed} FAILURE(S)`); process.exit(1); }
console.log("All checks passed.");
