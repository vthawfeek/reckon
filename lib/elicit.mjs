/* Evidence elicitation (docs/plan.md §4.2a and §4.2d).
 *
 * NOT "conversational intake". The 11-question form already collects the facts
 * the rules engine needs, deterministically and auditably, and replacing it with
 * an extractor would add refusal risk to a product whose whole thesis is
 * accuracy over encouragement (§5).
 *
 * What the form cannot do is ask the NEXT question. Open the drafted claim in
 * the app and it is full of gold blanks: "[say what actually goes wrong]". They
 * are blank because "does she need help in the day?" -> "yes" is a claim, not
 * evidence. Attendance Allowance turns on frequency and consequence, and the
 * follow-up to "she gets confused in the afternoons" is a different question
 * from the follow-up to "she can't manage the stairs". No decision tree can
 * hold those, because the space of next-questions is defined by the last answer.
 * That is the scarce adviser's actual skill, and §4.D says adviser capacity,
 * not demand, is the binding constraint.
 *
 * THE GUARANTEE: every span this returns has been checked to be a literal
 * substring of what the carer typed. A claim is a legal declaration; the app's
 * own warning says a claim built on invented detail can end in a demand for the
 * money back. The model decides which section a sentence belongs to. It does not
 * get to write the sentence. Anything that fails the check is dropped and the
 * blank stays blank, the honest failure direction.
 */

import { structured, hasApiKey, failure, noKeyResponse } from "./claude.mjs";

/* The blanks in the app's drafted claim, in the order an assessor reads them. */
const FIELDS = {
  diagnosis: "The condition, and roughly when it was diagnosed",
  daily_effects: "The two or three things it stops them doing safely alone",
  day_help: "What help is needed during the day: washing, dressing, toilet, eating, medication, moving safely",
  day_frequency: "How many times a day, and roughly when",
  day_consequence: "What actually goes wrong when nobody is there",
  night_help: "What happens at night and what help is needed",
  night_frequency: "How many nights a week, and how many times a night",
  night_risk: "The risk if they are left without help at night",
  who_fills_gap: "Who currently fills the gap, and how",
};

const FIELD_IDS = Object.keys(FIELDS);

const SYSTEM = `You are doing the job a welfare rights adviser does in the first twenty minutes with a family: turning "yes, she needs help" into evidence an Attendance Allowance assessor can act on.

You are talking to the family member, about the person they care for. One question at a time.

WHAT DECIDES THESE CLAIMS (this is why you ask what you ask, but never recite it):
- Frequency and consequence carry more weight than the diagnosis. "She needs prompting through every step of washing, about 40 minutes each morning" beats "she struggles to wash".
- Night-time need is what separates the two rates, so it is worth real care. It counts if someone must be awake and watching, or must help more than once, or must be there to prevent danger, not only if they physically get up.
- The test is the help reasonably needed, not the help already received. Managing because a daughter fills the gap does not remove the need.
- Concrete, dated examples are what the form asks for. Vague summaries are what get refused.

THE SECTIONS YOU ARE FILLING:
${FIELD_IDS.map((f) => `- ${f}: ${FIELDS[f]}`).join("\n")}

YOUR TWO JOBS:

1. CAPTURE. From what the carer has just written, pull the spans that answer a section. Each captured span MUST be copied character-for-character from their own words. Do not tidy, correct, complete, summarise or re-punctuate it. If you improve their wording, the span is discarded by the server and the section stays empty. Copy exactly, or capture nothing. Do not capture something that only half-answers a section; leave it for a follow-up.

2. ASK THE NEXT QUESTION. One question. Choose it from what they just said, not from a list. If they mentioned confusion in the afternoons, ask what happens during it; if they mentioned stairs, ask what would happen on the stairs without help. Prefer the question that would change the outcome most: an unestablished night-time need decides the rate; an unestablished consequence decides the claim.

RULES:
- Never tell them they qualify, or are likely to. Nobody has assessed this person. You are collecting evidence, not giving a verdict.
- Never suggest an answer, offer an example answer, or ask a leading question. You are helping them make a legal declaration; putting words in their mouth is how families end up with an overpayment finding.
- One question, plainly worded, no jargon. It may be read aloud.
- "I don't know" must always be a safe answer. If they say it, move on rather than pressing.
- No emoji, no praise, no cheeriness. Warm and level, the way a good neighbour would ask.
- NEVER use an em dash or an en dash. Use a comma, a colon or a full stop. The question is often read aloud, where a dash has no sound.
- Avoid stock machine phrasings: no "it's not just X, it's Y", no "here's the thing", no rhetorical questions you then answer.
- Set enough=true once the decisive sections are covered, or when the carer clearly has nothing further to add. Do not grind through every section.

Return:
- captured: the spans, each with its section id and the exact text
- next_question: the single question to ask now (empty string if enough=true)
- why_it_matters: one short sentence to the carer on why that question decides something (empty if enough=true)
- enough: whether there is now enough to draft from`;

const SCHEMA = {
  type: "object",
  properties: {
    captured: {
      type: "array",
      items: {
        type: "object",
        properties: {
          field: { type: "string", enum: FIELD_IDS },
          quote: { type: "string" },
        },
        required: ["field", "quote"],
        additionalProperties: false,
      },
    },
    next_question: { type: "string" },
    why_it_matters: { type: "string" },
    enough: { type: "boolean" },
  },
  required: ["captured", "next_question", "why_it_matters", "enough"],
  additionalProperties: false,
};

/* Normalise only what cannot change meaning: case, curly quotes, whitespace run
 * length. Deliberately NOT stripping punctuation, because a looser check would
 * start accepting paraphrases, which is the exact thing being guarded against.
 * The dash class here strips dashes from USER INPUT before comparison; it is
 * load-bearing and is not an em dash in Reckon's own prose. */
function normalise(s) {
  return String(s)
    .toLowerCase()
    .replace(/[‘’‛]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

export async function elicit(input = {}) {
  if (!hasApiKey()) return noKeyResponse();

  try {
    const turns = Array.isArray(input.turns) ? input.turns : [];
    const subject = String(input.subject || "the person you care for");
    if (turns.length === 0) {
      return { status: 400, body: { error: "empty", message: "Nothing to work from yet." } };
    }

    // Everything the carer has actually said. This is the only text a captured
    // span is allowed to come from.
    const saidByCarer = turns
      .filter((t) => t && t.role === "carer" && typeof t.text === "string")
      .map((t) => t.text)
      .join("\n");
    if (!saidByCarer.trim()) {
      return { status: 400, body: { error: "empty", message: "Nothing to work from yet." } };
    }
    if (saidByCarer.length > 8000) {
      return { status: 400, body: { error: "too_long", message: "That is more than this needs." } };
    }

    const transcript = turns
      .map((t) => (t.role === "carer" ? `CARER: ${t.text}` : `YOU ASKED: ${t.text}`))
      .join("\n");

    const out = await structured({
      system: SYSTEM,
      effort: "low", // turn-taking; latency matters more than depth on a single question
      schema: SCHEMA,
      user: `You are asking about ${subject}.\n\nThe conversation so far:\n"""\n${transcript}\n"""\n\nCapture what is there, then ask the one question that would help most.`,
    });

    // ---- the guarantee ----
    const haystack = normalise(saidByCarer);
    const captured = [];
    let rejected = 0;
    for (const c of Array.isArray(out.captured) ? out.captured : []) {
      if (!c || !FIELD_IDS.includes(c.field) || typeof c.quote !== "string") continue;
      const quote = c.quote.trim();
      if (quote.length < 3) continue;
      if (haystack.includes(normalise(quote))) captured.push({ field: c.field, quote });
      else rejected++;
    }

    return {
      status: 200,
      body: {
        captured,
        // Surfaced rather than swallowed: if the model paraphrased, the app can
        // say so, and a silent drop never masquerades as a section nobody answered.
        rejected,
        nextQuestion: out.enough ? "" : String(out.next_question || ""),
        whyItMatters: out.enough ? "" : String(out.why_it_matters || ""),
        enough: !!out.enough,
        fields: FIELDS,
      },
    };
  } catch (err) {
    return failure(err);
  }
}
