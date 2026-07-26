# Reckon

### Find the care and benefits an older person is owed, and be told honestly when *not* to claim.

**▶ Try it: https://reckonclaim.netlify.app/app** · 🎬 [Watch the demo](https://reckonclaim.netlify.app/demo/reel.html) · 📊 [The evidence](docs/why-unclaimed.md) · 🗺️ [The plan](docs/plan.md)

---

Every benefits tool tells you to claim more. **Reckon is the only one that tells you when to stop.**

- It **refuses to encourage a claim that would fail.** Attendance Allowance needs the care need to have lasted **6 months**. Ask too early and you get a refusal, and a refusal is one of the documented reasons people never try again. Reckon says *"not yet, and here's the date to come back."*
- It **warns you when claiming makes you poorer.** Carer's Allowance pays the carer **£86.45/week**, and usually stops the person being cared for receiving the **£86.05/week** severe disability amount in their Pension Credit. A net gain of **40p a week**, and negative once Council Tax Reduction goes. Straight from [GOV.UK](https://www.gov.uk/carers-allowance/effect-on-other-benefits). No other tool we found says this.
- It **records the claims it got wrong.** One counter-fact we drafted ("Attendance Allowance doesn't affect care charges") turned out to be false. It's [in the repo](data/rules.json), marked `refuted`, with the corrected wording, rather than quietly deleted.

Every rule carries a source, a date and a verification status in [`data/rules.json`](data/rules.json). Nothing not marked `verified` is shown to a user.

---

**£24.1 billion** of income-related benefits and social tariffs goes unclaimed across Great Britain every year, and because that figure excludes disability benefits, the true total is **likely to exceed £30 billion** ([Policy in Practice, 2025](https://policyinpractice.co.uk/wp-content/uploads/2025/09/MO25-24bnUnclaimed-PolicyinPractice-Sept25.pdf)). Older people carry a large share of it: **£5.2bn of Attendance Allowance** missed by **1.1 million pension-age households**, plus **£2.5bn of Pension Credit** and **£1.1bn of Housing Benefit** ([DWP official statistics, FYE 2024](https://www.gov.uk/government/statistics/income-related-benefits-estimates-of-take-up-financial-year-ending-2024)).

The reason is not mainly that forms are hard. When DWP asked non-claimants directly, **about two-thirds gave "I assumed I wouldn't qualify" as their main reason. Only 2% named the complicated process.** People are not failing at paperwork they've started; they are ruling themselves out before they ever reach it. Reckon asks a few plain questions (by voice or tap), works out what someone is actually entitled to, **explains the official rule behind every answer**, says **how sure it is**, including when the answer is "not yet", and **builds the hard form in their own words**, leaving blank anything it wasn't told rather than inventing it.

Full evidence and root-cause analysis: [`docs/why-unclaimed.md`](docs/why-unclaimed.md).

> ⚠️ **Prototype / hackathon project.** Not affiliated with GOV.UK, the DWP, the NHS or any council. Figures are guidance, not a benefits decision. Always confirm against the official source or a qualified adviser (Citizens Advice, Age UK) before acting.

---

## Live demo

| | |
|---|---|
| **The app** | **https://reckonclaim.netlify.app/app** |
| **Landing page** | https://reckonclaim.netlify.app/ |
| **The demo reel** | https://reckonclaim.netlify.app/demo/reel.html |
| **Run it locally** | Open [`app/reckon.html`](app/reckon.html) in any modern browser: one file, no build, no backend. Chrome or Edge for voice input. |

Nothing is stored, sent or shared: the app has no backend, so every answer stays in the tab.
Refresh and it's gone.

**What to try in 60 seconds:** pick *My mum* → England → answer **Yes** to age, day help, night help, six months,
memory condition, lives alone, 35 hours of care → press the big number. Then read the
**Carer's Allowance** card, which is the bit that tells you *not* to do something.

### Real users

How we found people, what they said, and what it changed: [`docs/users.md`](docs/users.md).

---

## Why this needs AI: the "delete the AI" test

This project was chosen against one rule: **remove the AI and there must be no product left.** Applying that rule honestly killed the obvious feature and kept two others.

**What we cut, and why.** The obvious move is "make it conversational": free-text intake instead of a form. We didn't build it. The 11-question form already collects the facts the rules engine needs, deterministically and auditably; swapping it for a probabilistic extractor gets you the same facts *plus* a new failure mode, in a product whose entire thesis is [accuracy over encouragement](docs/plan.md). A mis-extracted fact is a manufactured refusal, and refusals are what stop people claiming for good. Conversational intake demos well and makes the product measurably worse.

Two features survived the test:

**1. The Overturn** ([`lib/overturn.mjs`](lib/overturn.mjs)). ~65% of people who miss out name one reason: they assumed they wouldn't qualify ([§3.1](docs/why-unclaimed.md)). They don't phrase it seven ways. They say *"we've got the bungalow"*, *"there's people far worse off"*, *"I've never taken a penny in my life"*. You type what they actually said; Reckon matches it to the verified rule that refutes it and writes a note **addressed to them**, in the register their own family says they'll hear, to print or read aloud.

The generative half is the half with randomised evidence behind it: the sector is running a **~10,000-person trial on four letter variants** ([§3.4](docs/why-unclaimed.md)) because wording moves claiming behaviour. This writes the variant for one person. A template writes a leaflet, and [§6](docs/why-unclaimed.md) is eighty years of leaflets not working.

**2. Evidence elicitation** ([`lib/elicit.mjs`](lib/elicit.mjs)). Open the drafted claim and it is full of gold blanks, because *"does she need help in the day?" → "yes"* is a claim, not evidence. Attendance Allowance turns on **frequency and consequence**, and the follow-up to *"she gets confused in the afternoons"* is a different question from the follow-up to *"she can't manage the stairs"*. No decision tree can hold those, because the space of next-questions is defined by the last answer. That is the scarce adviser's actual skill, and [§4.D](docs/why-unclaimed.md) says adviser capacity, not demand, is the binding constraint.

Delete the AI and the blanks stay blank: there is no application. That's a real pass, and it's measurable: *count the blanks remaining*.

### Can AI reach the people who don't know they're eligible?

Not directly, and the evidence is blunt about why. When the 2024 Winter Fuel change produced a mass awareness shock, claims rose 81%, approvals 64% and **denials 133%** ([§4.A](docs/why-unclaimed.md)). Half of a well-meant campaign was manufactured rejection. Meanwhile 2.3m over-65s don't use the internet at all and 62% of never-users are 75+ ([§7](docs/why-unclaimed.md)), so the people who most need contact are the least reachable. And an AI that contacts older people unprompted about money they're owed is shaped exactly like the fraud this demographic is trained to fear.

So Reckon doesn't try. **It arms the person already standing there.** ~157 of 1,268 non-claimants said they had nobody to help, meaning most had someone. The Overturn reaches the claimant *through* a trust relationship that already exists, on paper, in their daughter's handwriting-adjacent voice rather than a stranger's. That is the only channel that clears both the scam problem and the digital-exclusion problem.

### The part that makes it safe: the model never states a rule

[`lib/grounding.mjs`](lib/grounding.mjs) enforces one invariant. The model **classifies** and it **writes framing**; every sentence asserting what GOV.UK actually says is looked up by id from [`data/rules.json`](data/rules.json) and spliced in by the server verbatim. A belief id outside the allowlist is rejected rather than rendered, so a hallucinated entitlement cannot reach a user through this path. `rules.json` says *"nothing may be shown to a user unless status is 'verified'"*; [`scripts/check-grounding.mjs`](scripts/check-grounding.mjs) makes that mechanical, so a rule downgraded to `partial` or `refuted` fails the build instead of quietly continuing to be told to families.

The elicitation endpoint has the matching guarantee: every captured span is checked server-side to be a **literal substring of what the user typed**. Anything paraphrased is discarded and the blank stays blank. A claim form is a legal declaration; the model decides which paragraph a sentence belongs to, and never gets to write the sentence.

---

## What it does

- 🎙️ **Voice-first, one question at a time**, designed for older or stressed users. Answer by speaking or tapping; every question is read aloud.
- 🧮 **Entitlement reasoning**: Attendance Allowance (at the correct rate), the commonly-missed **Council Tax Severe Mental Impairment disregard**, Pension Credit, Carer's Allowance (with its State Pension catch), plus signposts to a Care Act needs assessment and NHS Continuing Healthcare.
- 📖 **Shows its working**: every answer cites the official rule, so you or an adviser can check it.
- 🎚️ **Says how sure it is**, and will tell you when the answer is *"probably not yet, and here's what would change it."* Being refused is one of the things that stops people claiming for good, so Reckon would rather hold you back than send you into a rejection.
- ✍️ **Builds the application**: a first-person Attendance Allowance draft, structured the way assessors read it, containing **only what you actually told it**. Everything else is left as a visible blank for you to fill. A claim form is a legal declaration; inventing plausible detail is how people end up owing money back.

---

## Running it

The rules engine, the questionnaire, the results, the voice and the PDF report all run **with no key, no backend and no network**. Open [`app/reckon.html`](app/reckon.html) from disk and it works. The two AI surfaces need a server:

```bash
npm install
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env.local
npm run dev             # http://localhost:3000/app
```

| Endpoint | Model | Effort | What it does |
|---|---|---|---|
| `POST /api/overturn` | `claude-opus-5` | `medium` | Objection → verified rule + personalised note |
| `POST /api/elicit` | `claude-opus-5` | `low` | Next adviser question + verbatim-checked capture |

Both use structured outputs, so the response shape is guaranteed and the grounding layer can validate it. Adaptive thinking is left **on** deliberately. Disabling it on Opus 5 is what causes reasoning to leak into visible output; cost and latency are controlled with `effort` instead.

**Graceful degradation is a feature, not a fallback.** Opened from `file://`, or deployed without a key, the AI surfaces say so plainly and route you to the questionnaire, which still answers the question. Nothing in the app hard-fails because a model was unavailable.

Verify at any time:

```bash
npm run check-grounding   # fails if anything assertable is not `verified`
npm test                  # 22 checks; the live ones skip cleanly without a key
npm run capture           # regenerate the demo screenshots from the running app
```

### Deploying

Hosted on **Netlify**. The static site needs no build; the two endpoints are Netlify Functions.

1. Connect the repo at [app.netlify.com](https://app.netlify.com). [`netlify.toml`](netlify.toml) supplies everything else.
2. Set `ANTHROPIC_API_KEY` under **Site configuration → Environment variables**. Without it the app still deploys and still works, minus the two AI surfaces.

The build command is `npm run check-grounding`, so **a deploy fails rather than shipping** if `data/rules.json` ever lets the Overturn assert something that is not `verified`. The product's hardest promise is enforced by the thing that puts it live.

**The layering matters if you ever move host again.** All the reasoning lives in [`lib/`](lib/) as pure functions returning `{status, body}` and knowing nothing about HTTP. [`netlify/functions/`](netlify/functions/) holds four lines of adapter each, and [`scripts/dev-server.mjs`](scripts/dev-server.mjs) calls the very same functions, so local and deployed behaviour cannot drift apart through a duplicated code path.

---

## Staying current with real regulations

Benefit rates change every April. **Reckon never hardcodes a figure in its logic**. It reads from a dated, sourced data layer:

- [`data/rates.json`](data/rates.json) holds each figure with its **value, effective date and official source URL**. Current values are **2026/27** (verified 7 April 2026): Attendance Allowance £76.70 / £114.60, Carer's Allowance £86.45, Pension Credit single guarantee £238.00.
- A scheduled GitHub Action ([`.github/workflows/update-rates.yml`](.github/workflows/update-rates.yml)) runs monthly and **opens a pull request** when a value changes.
- **A human merges it.** For regulation-critical money a wrong rate is worse than a stale one, so updates are *proposed* automatically and *verified* by a person. The app shows the "verified" date, so it can never quietly quote an out-of-date amount.
- **Prototype caveats, stated plainly:** the GOV.UK fetch in [`scripts/check-rates.mjs`](scripts/check-rates.mjs) is still a scaffold, so today the figures are updated by hand; and because the app is one file you can open from disk, it embeds a *mirror* of `rates.json` rather than reading it.

Full detail: [`docs/data-pipeline.md`](docs/data-pipeline.md).

---

## Trust & guardrails

- **Sells nothing**, takes no referral fees. The sector is full of "free" advice that is really lead generation.
- **Flags uncertainty** as "worth checking"; never states a figure as a decision.
- **Stops at the regulated line:** Power of Attorney → a solicitor; deprivation of assets before a means-test → an independent financial adviser. It flags these and refuses to guess.
- Uses **synthetic data only**; nothing is stored or shared.

---

## Tech

- **Prototype:** one self-contained HTML/CSS/JS file, zero backend. Voice uses the browser **Web Speech API** (speech synthesis + recognition).
- **Production intent:** **ElevenLabs** for natural voice and robust speech understanding; an LLM (e.g. **Claude**) for free-text comprehension and drafting, with **retrieval over live GOV.UK rules** so entitlements are cited, never hallucinated; per-council rule handling.

---

## Repository structure

```
reckon/
├── index.html                  # GitHub Pages landing page
├── README.md
├── app/
│   └── reckon.html             # the app (single-file prototype)
├── data/
│   └── rates.json              # dated, sourced benefit rates (source of truth)
├── scripts/
│   └── check-rates.mjs         # fetches GOV.UK rates, proposes updates
├── .github/workflows/
│   └── update-rates.yml        # scheduled job → opens a PR when rates change
├── docs/
│   ├── data-pipeline.md        # how the figures stay current
│   └── why-unclaimed.md        # root-cause analysis: why £30bn+ goes unclaimed
└── explorations/               # the red-teamed journey to Reckon
    ├── 00-idea-board.html      # 14 UK-health ideas, scored
    ├── 01-same-voice.html      # voice-as-biomarker for older women (spec)
    ├── 02-three-weeks.html     # hoarseness triage (spec)
    ├── 03-alongside.html       # addiction + chronic illness (spec)
    ├── 04-lark.html            # voice-check prototype
    ├── 05-homeward.html        # post-discharge safety-net prototype
    └── 06-kindred.html         # earlier name/version of this app
```

---

## The journey (how we got here)

Reckon is the survivor of a deliberately harsh red-teaming process. Each earlier idea and why it was killed lives in [`explorations/`](explorations/):

- **Same Voice / Three Weeks / Lark**: voice-as-biomarker triage. *Killed:* the audio was decorative; you could delete the microphone with no change to the output.
- **Alongside**: a companion for chronic illness + addiction. *Killed:* an unkeepable privacy promise and a safety spine that was probabilistic where it had to be certain.
- **Homeward**: a post-discharge safety-net that phones patients. *Strong,* and where the winning pattern first appeared.

The recurring lesson: the ideas that survived all do the same thing: **parse a bewildering system into personalised action.** That is where AI is genuinely irreducible, and it's what Reckon does.

---

## Roadmap

**The full plan lives in [`docs/plan.md`](docs/plan.md)**, revised from the ground up once the
root-cause analysis was done, because the evidence pointed somewhere the original roadmap did not.
The short version of what changed:

- **The user is the helper, not the claimant.** 4.7m over-65s can't use the web reliably, and DWP
  finds people rely on family to apply. Design for the person standing next to them.
- **Lead with the objection, not the questionnaire.** ~65% of non-claimants rule *themselves* out.
  A tool they never open cannot correct them, so the front door is the belief, not the form.
- **Accuracy before encouragement.** Telling people to apply without establishing eligibility
  produced 114,500 refusals in 2024. Reckon optimises approvals, not applications, and will say
  "not yet".
- **A telephone, not just a microphone.** 2.3m over-65s never use the internet at all.
- **Distribution is the product.** Reach people through the services that already touch them.

Near-term engineering, unchanged in spirit: free-text speech understanding via ElevenLabs + an LLM;
retrieval-grounded rules with citations; per-council and per-nation variation; and an accessibility
pass with real user testing.

---

## Disclaimer

Reckon is an independent prototype. It is **not affiliated with, endorsed by, or connected to** GOV.UK, the DWP, the NHS or any local authority. Rates and rules are provided for guidance only, may be out of date or incorrect, and are no substitute for advice from the official source or a qualified adviser (e.g. Citizens Advice, Age UK). All data shown in the demo is synthetic.
