/* Grounding for Reckon's two AI endpoints.
 *
 * The single rule this file exists to enforce:
 *
 *   THE MODEL NEVER STATES A RULE.
 *
 * The model classifies and it writes framing. Every sentence that asserts what
 * the law or GOV.UK actually says is looked up here, by id, from data/rules.json
 * and spliced in by the server verbatim. If the model returns an id that is not
 * in the allowlist below, the response is rejected rather than shown.
 *
 * This is docs/plan.md §13's launch requirement, "no citation, no claim", made
 * mechanical rather than aspirational, and it is why a hallucinated entitlement
 * cannot reach a user through this path.
 *
 * data/rules.json carries a `status` per rule. Only `verified` may be asserted
 * (rules.json meta: "Nothing may be shown to a user unless status is 'verified'").
 * The one exception is CHARGE, which is `refuted` as originally drafted but
 * carries an `approvedOverturnWording`, a human-written correction. That
 * approved string is used verbatim; the refuted claim never is.
 */

// A real JSON import, NOT createRequire. This was createRequire once and it
// broke the deployed site: esbuild leaves createRequire as a runtime file read,
// the bundled function lands at a different path depth, "../data/rules.json"
// stops resolving, the module throws on import and every call 500s. An import
// attribute is inlined into the bundle at build time, so the data travels with
// the code and there is no filesystem to get wrong. Needs Node >= 20.10;
// netlify.toml pins 22.
import RULES from "../data/rules.json" with { type: "json" };

const AA = RULES.attendanceAllowance;
const PC = RULES.pensionCredit;
const CA = RULES.carersAllowance;
const MR = RULES.mandatoryReconsideration;
const CHARGE = RULES.careCharging;

/** Money, in the same style the app uses: whole pounds bare, pence kept in full. */
function gbp(n) {
  const whole = Math.abs(n - Math.round(n)) < 1e-9;
  return (
    "£" +
    n.toLocaleString("en-GB",
      whole ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  );
}

/* ===== The beliefs Reckon can overturn =====
 *
 * Each entry is one self-exclusion belief from docs/plan.md §4.1, mapped to the
 * verified rule that refutes it. Values are copied out of rules.json at load
 * time, never retyped here, so a change to the data file changes what users
 * are told, and a rule that loses `verified` status is caught by
 * scripts/check-grounding.mjs.
 *
 * TWO KINDS OF SENTENCE, kept strictly apart, because the UI shows one of them
 * inside quotation marks:
 *
 *   quotes[]:   VERBATIM. Byte-identical to a string in data/rules.json, which
 *               is itself quoted from the official source. Rendered in quote
 *               marks. check-grounding.mjs fails the build if one of these is
 *               not found verbatim in the data file, so a sentence written here
 *               can never be passed off as official wording.
 *   figures[]:  Reckon's own plain-English statement of a rate or threshold,
 *               composed from data/rules.json values. Rendered WITHOUT quote
 *               marks and labelled as Reckon's, because that is what it is.
 */
export const BELIEFS = {
  own_home: {
    label: "They think owning their home rules them out",
    examples: "owns the house, owns a flat, has property, \"we're not council tenants\"",
    quotes: [
      { id: "PC.homeDisregard", text: PC.homeDisregard.statement, source: PC.homeDisregard.source, status: PC.homeDisregard.status },
      { id: "AA.meansTested", text: AA.meansTestedStatement, source: AA.source, status: AA.status },
    ],
  },
  savings: {
    label: "They think their savings rule them out",
    examples: "has money in the bank, a nest egg, an inheritance, \"too much put by\"",
    quotes: [
      { id: "PC.capital.noUpperLimit", text: PC.capital.upperLimitStatement, source: PC.capital.source, status: PC.capital.status },
      { id: "PC.capital.deemedIncome", text: PC.capital.deemedIncomeStatement, source: PC.capital.source, status: PC.capital.status },
      { id: "AA.meansTested", text: AA.meansTestedStatement, source: AA.source, status: AA.status },
    ],
  },
  income_too_high: {
    label: "They think their income or pension is too high",
    examples: "has a private/works pension, \"we're comfortable\", \"not poor enough\"",
    quotes: [
      { id: "AA.meansTested", text: AA.meansTestedStatement, source: AA.source, status: AA.status },
    ],
    figures: [
      {
        id: "PC.guarantee",
        text: `Pension Credit tops a single person's income up to ${gbp(PC.guarantee.singleWeekly)} a week, and a couple's to ${gbp(PC.guarantee.coupleWeekly)} a week.`,
        source: PC.eligibilityBasics.source,
      },
    ],
  },
  manages_fine: {
    label: "They say they manage, or they are not disabled enough",
    examples: "\"I cope\", \"there's nothing wrong with me\", \"I'm not disabled\"",
    // needNotReceipt is `partial`: rules.json explicitly forbids attributing the
    // stronger "even if nobody helps you" wording to GOV.UK. The quotes here are
    // the verified rate tests; the partial statement is passed to the model as
    // framing guidance only, never as an assertion.
    quotes: [
      { id: "AA.rates.lowerTest", text: AA.rates.lowerTest, source: AA.source, status: AA.status },
      { id: "AA.rates.higherTest", text: AA.rates.higherTest, source: AA.source, status: AA.status },
    ],
    figures: [
      {
        id: "AA.rates",
        text: `Those two tests are the lower rate, ${gbp(AA.rates.lowerWeekly)} a week, and the higher rate, ${gbp(AA.rates.higherWeekly)} a week.`,
        source: AA.source,
      },
    ],
    guidance: AA.needNotReceipt.statement + " " + AA.needNotReceipt.caveat,
  },
  others_worse_off: {
    label: "They think it is for people worse off than them",
    examples: "\"others need it more\", \"we'd be taking it from someone\"",
    quotes: [
      { id: "AA.meansTested", text: AA.meansTestedStatement, source: AA.source, status: AA.status },
      { id: "AA.effectOnOtherBenefits", text: AA.effectOnOtherBenefits.statement, source: AA.effectOnOtherBenefits.source, status: AA.effectOnOtherBenefits.status },
    ],
  },
  refused_before: {
    label: "They were turned down before",
    examples: "\"I applied years ago and they said no\"",
    quotes: [
      { id: "MR.deadline", text: MR.deadline, source: MR.source, status: MR.status },
      { id: "MR.lateRequests", text: MR.lateRequests, source: MR.source, status: MR.status },
    ],
  },
  not_charity: {
    label: "They do not want charity, or to be a burden",
    examples: "\"I've never taken a penny\", \"that's for scroungers\", pride",
    // CHARGE is `refuted` as first drafted. Only the human-approved correction
    // is ever shown, and it carries its own honest caveat about care charging.
    quotes: [
      { id: "CHARGE.approvedWording", text: CHARGE.approvedOverturnWording, source: CHARGE.sources[0], status: "approved-correction" },
    ],
  },
  carer_trap: {
    label: "Someone is about to claim Carer's Allowance",
    examples: "\"I'm going to claim carer's allowance for looking after her\"",
    // The one belief where the honest answer is a WARNING, not encouragement.
    quotes: [
      { id: "CA.harm", text: CA.HIGH_HARM_INTERACTION.statement, source: CA.HIGH_HARM_INTERACTION.source, status: CA.HIGH_HARM_INTERACTION.status },
      { id: "CA.harm.arithmetic", text: CA.HIGH_HARM_INTERACTION.arithmetic, source: CA.HIGH_HARM_INTERACTION.source, status: CA.HIGH_HARM_INTERACTION.status },
    ],
    warning: true,
  },
};

/** Beliefs Reckon has no verified rule for. The model must return this, not guess. */
export const NO_MATCH = "no_verified_rule";

export const BELIEF_IDS = Object.keys(BELIEFS);

/* Every quote must be `verified` (or the one approved correction). A rule that
 * is downgraded in data/rules.json therefore stops reaching users on the next
 * deploy rather than quietly continuing to be asserted. */
const ALLOWED_STATUS = new Set(["verified", "approved-correction"]);

/** Every string value anywhere in rules.json, for the verbatim check. */
function allStringsIn(node, out) {
  out = out || new Set();
  if (typeof node === "string") out.add(node);
  else if (Array.isArray(node)) node.forEach((n) => allStringsIn(n, out));
  else if (node && typeof node === "object") Object.values(node).forEach((n) => allStringsIn(n, out));
  return out;
}
const RULE_STRINGS = allStringsIn(RULES);

export function assertGroundingIsSafe() {
  const bad = [];
  for (const [belief, def] of Object.entries(BELIEFS)) {
    for (const q of def.quotes) {
      if (!q.text || !q.source) { bad.push(`${belief}/${q.id}: missing text or source`); continue; }
      if (!ALLOWED_STATUS.has(q.status)) { bad.push(`${belief}/${q.id}: status "${q.status}" may not be asserted`); continue; }
      // The load-bearing one: a "quote" is shown to families inside quotation
      // marks, so it must be a string that actually exists in the data file,
      // not a sentence composed here and dressed up as official wording.
      if (!RULE_STRINGS.has(q.text)) bad.push(`${belief}/${q.id}: quote is NOT verbatim in data/rules.json. Move it to figures[]`);
    }
    for (const f of def.figures || []) {
      if (!f.text || !f.source) bad.push(`${belief}/${f.id}: figure missing text or source`);
    }
  }
  if (bad.length) throw new Error("Grounding check failed:\n  " + bad.join("\n  "));
  return true;
}

/** The verified facts, rendered for the prompt. The model may quote from this and nothing else. */
export function factPack() {
  return BELIEF_IDS.map((id) => {
    const b = BELIEFS[id];
    const quotes = b.quotes.map((q) => `      - [${q.id}] "${q.text}"`).join("\n");
    const figures = (b.figures || []).map((f) => `      - [${f.id}] ${f.text}`).join("\n");
    return (
      `  ${id}: ${b.label}\n` +
      `    People say things like: ${b.examples}\n` +
      `    Official wording the server will quote:\n${quotes}` +
      (figures ? `\n    Figures the server will state:\n${figures}` : "") +
      (b.guidance ? `\n    Framing note (NOT quotable): ${b.guidance}` : "") +
      (b.warning ? `\n    NOTE: this one is a WARNING, not encouragement. Do not tell them to claim.` : "")
    );
  }).join("\n\n");
}

/** Look up the citation block for a belief. Returns null for an unknown id. */
export function citationsFor(beliefId) {
  const b = BELIEFS[beliefId];
  if (!b) return null;
  return {
    label: b.label,
    warning: !!b.warning,
    quotes: b.quotes.map((q) => ({ id: q.id, text: q.text, source: q.source })),
    figures: (b.figures || []).map((f) => ({ id: f.id, text: f.text, source: f.source })),
    verified: RULES.meta.verified,
    taxYear: RULES.meta.taxYear,
  };
}

export const RULES_META = RULES.meta;
