/* The Overturn (docs/plan.md §4.1).
 *
 * In: what the older person actually said about why they won't qualify.
 * Out: a card addressed TO THEM, carrying the verified rule that refutes it.
 *
 * Why this is the AI feature and not a dropdown: the ~65% of non-claimants who
 * rule themselves out (docs/why-unclaimed.md §3.1) do not phrase it seven ways.
 * They say "we've got the bungalow", "there's people worse off than me", "I've
 * never taken a penny in my life". Matching an arbitrary sentence to the rule
 * that defeats it is the model's job.
 *
 * The second half is the part with randomised evidence behind it. §3.4: the
 * sector is running a ~10,000-person trial on four LETTER VARIANTS, because
 * wording moves claiming behaviour. This writes the variant for one person, in
 * the register their own family says they'll hear, which a template cannot do.
 *
 * What the model may NOT do: state a rule. It picks a belief id; the server
 * splices the verbatim GOV.UK wording from data/rules.json. An id outside the
 * allowlist is rejected, not rendered.
 *
 * Pure: takes an input object, returns {status, body}. Knows nothing about
 * Netlify, HTTP or the dev server, which is what lets the tests call it
 * directly and the transport stay a four-line adapter.
 */

import { structured, hasApiKey, failure, noKeyResponse } from "./claude.mjs";
import { BELIEF_IDS, NO_MATCH, factPack, citationsFor, assertGroundingIsSafe } from "./grounding.mjs";

const SYSTEM = `You are the reasoning behind Reckon, a UK tool that helps families find care support an older person is owed.

Someone caring for an older person has told you what that person said about why they would not qualify for anything. Around 65% of people who miss out on what they are owed give exactly this reason: a belief about themselves that is factually wrong. Your job is to identify which belief it is, and to write a short note the family member can hand or read to them.

THE VERIFIED BELIEFS AND THE QUOTES AVAILABLE:

${factPack()}

RULES YOU MUST FOLLOW:

1. NEVER state a rule, rate, threshold or entitlement in your own words. You choose a belief id; the server inserts the official wording. If you write a fact, it will be stripped.
2. If what they said does not clearly match one of the beliefs above, return "${NO_MATCH}". Guessing produces a wrong answer delivered with confidence to someone who already distrusts this. Returning no match is a correct answer.
3. Write TO the older person, not about them. "You", not "your mum". The family member is going to read this out or leave it on the table.
4. Do not tell them they qualify. Nobody has assessed them. You are correcting one specific false belief, which is a different and smaller claim.
5. Match the register to the person described. Someone proud about never taking a handout needs a different sentence from someone anxious about a scam. If the carer tells you something about them, use it.
6. Plain words, short sentences, no jargon, no benefits vocabulary they would not use themselves. Many readers are over 80 and this may be read aloud.
7. No emoji, no exclamation marks, no cheeriness. Warm and level, the way a good neighbour would put it.
8. NEVER use an em dash or an en dash. Use a comma, a colon or a full stop instead. Two short sentences almost always beat one long one here, and this text is often read aloud, where a dash has no sound.
9. Avoid the stock phrasings that make writing sound machine-made: no "it's not just X, it's Y", no "here's the thing", no rule of three for its own sake, no rhetorical questions you then answer. Say the thing plainly and stop.

Return:
- belief: the id, or "${NO_MATCH}"
- heard: one sentence, to the carer, naming the belief you heard. Starts "That's..." or "You've heard...".
- opening: one or two sentences to the older person, acknowledging what they believe before contradicting it. Never opens by telling them they are wrong.
- closing: one or two sentences to the older person on what happens next. Low commitment: checking is not claiming.
- to_carer: one sentence to the family member on how to use this. Practical.`;

const SCHEMA = {
  type: "object",
  properties: {
    belief: { type: "string", enum: [...BELIEF_IDS, NO_MATCH] },
    heard: { type: "string" },
    opening: { type: "string" },
    closing: { type: "string" },
    to_carer: { type: "string" },
  },
  required: ["belief", "heard", "opening", "closing", "to_carer"],
  additionalProperties: false,
};

export async function overturn(input = {}) {
  if (!hasApiKey()) return noKeyResponse();

  try {
    assertGroundingIsSafe();

    const objection = String(input.said || "").trim();
    if (objection.length < 3) {
      return { status: 400, body: { error: "empty", message: "Tell us what they said." } };
    }
    if (objection.length > 2000) {
      return { status: 400, body: { error: "too_long", message: "That is longer than this needs." } };
    }
    const about = String(input.about || "").slice(0, 500);

    const out = await structured({
      system: SYSTEM,
      effort: "medium", // this one is worth the extra thinking; it is the whole thesis
      schema: SCHEMA,
      user:
        `What they said about why they would not qualify:\n"""${objection}"""\n\n` +
        (about ? `What the carer says about them:\n"""${about}"""\n\n` : "") +
        `Identify the belief and write the note.`,
    });

    if (out.belief === NO_MATCH) {
      return {
        status: 200,
        body: {
          matched: false,
          heard: out.heard,
          message:
            "Reckon has verified rules for the most common reasons people rule themselves out, and this is not one of them. " +
            "Rather than guess at a rule it has not checked, it will say so. The questionnaire below is the better route here.",
        },
      };
    }

    // The only place a rule enters the response, and it comes from the data file.
    const cited = citationsFor(out.belief);
    if (!cited) {
      return { status: 502, body: { error: "ungrounded", message: "The model returned a belief with no verified rule behind it." } };
    }

    return {
      status: 200,
      body: {
        matched: true,
        belief: out.belief,
        label: cited.label,
        warning: cited.warning,
        heard: out.heard,
        opening: out.opening,
        quotes: cited.quotes,   // verbatim from data/rules.json, shown in quote marks
        figures: cited.figures, // Reckon's own wording of a rate, shown without them
        closing: out.closing,
        toCarer: out.to_carer,
        verified: cited.verified,
        taxYear: cited.taxYear,
      },
    };
  } catch (err) {
    return failure(err);
  }
}
