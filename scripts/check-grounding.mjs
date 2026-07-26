#!/usr/bin/env node
/* Fails the build if anything the Overturn can assert is not verified.
 *
 * data/rules.json says it plainly: "Nothing may be shown to a user unless status
 * is 'verified'." That is a sentence in a file until something enforces it. This
 * is the enforcement — run it in CI, and a rule downgraded to `partial`,
 * `refuted` or `unverified` stops the deploy instead of quietly continuing to be
 * told to families.
 *
 *   node scripts/check-grounding.mjs
 */

import { BELIEFS, BELIEF_IDS, assertGroundingIsSafe, citationsFor, RULES_META } from "../lib/grounding.mjs";

let failed = false;
const fail = (m) => { console.error("  FAIL  " + m); failed = true; };
const pass = (m) => console.log("  ok    " + m);

console.log(`Reckon grounding check — rules verified ${RULES_META.verified}, ${RULES_META.taxYear}\n`);

// 1. Every quote is verified and carries a source.
try {
  assertGroundingIsSafe();
  pass(`all quotes across ${BELIEF_IDS.length} beliefs are verified and sourced`);
} catch (e) {
  fail(e.message);
}

// 2. Every belief resolves to at least one citation.
for (const id of BELIEF_IDS) {
  const c = citationsFor(id);
  if (!c || !c.quotes.length) fail(`${id}: no citations`);
}
if (!failed) pass("every belief resolves to at least one citation");

// 3. Sources are GOV.UK or a named, checkable body — never a bare assertion.
for (const id of BELIEF_IDS) {
  for (const q of BELIEFS[id].quotes) {
    if (!/^https?:\/\//.test(q.source)) fail(`${id}/${q.id}: source is not a URL (${q.source})`);
  }
}

// 4. The high-harm Carer's Allowance interaction must still be reachable.
// docs/why-unclaimed.md §3.5: £251m clawed back from 143,922 carers. If this
// belief ever silently drops out of the allowlist, Reckon starts cheerfully
// recommending the one thing that can leave a family poorer.
if (!BELIEFS.carer_trap || !BELIEFS.carer_trap.warning) {
  fail("carer_trap is missing or is no longer flagged as a warning");
} else {
  pass("the Carer's Allowance harm warning is present and flagged");
}

// 5. Nothing may assert the refuted care-charging claim.
const refuted = "does not affect what the council charges";
for (const id of BELIEF_IDS) {
  for (const q of BELIEFS[id].quotes) {
    if (q.text.toLowerCase().includes(refuted)) fail(`${id}/${q.id}: asserts the REFUTED care-charging claim`);
  }
}
if (!failed) pass("the refuted care-charging claim is not asserted anywhere");

console.log("");
if (failed) {
  console.error("Grounding check FAILED — do not deploy.");
  process.exit(1);
}
console.log("Grounding check passed.");
