# Reckon

**Find the care and benefits an older person is owed — by talking, not filling in forms.**

**£24.1 billion** of income-related benefits and social tariffs goes unclaimed across Great Britain every year — and because that figure excludes disability benefits, the true total is **likely to exceed £30 billion** ([Policy in Practice, 2025](https://policyinpractice.co.uk/wp-content/uploads/2025/09/MO25-24bnUnclaimed-PolicyinPractice-Sept25.pdf)). Older people carry a large share of it: **£5.2bn of Attendance Allowance** missed by **1.1 million pension-age households**, plus **£2.5bn of Pension Credit** and **£1.1bn of Housing Benefit** ([DWP official statistics, FYE 2024](https://www.gov.uk/government/statistics/income-related-benefits-estimates-of-take-up-financial-year-ending-2024)).

The reason is not mainly that forms are hard. When DWP asked non-claimants directly, **about two-thirds gave "I assumed I wouldn't qualify" as their main reason — only 2% named the complicated process.** People are not failing at paperwork they've started; they are ruling themselves out before they ever reach it. Reckon asks a few plain questions (by voice or tap), works out what someone is actually entitled to, **explains the official rule behind every answer**, and **drafts the hard forms** for them.

Full evidence and root-cause analysis: [`docs/why-unclaimed.md`](docs/why-unclaimed.md).

> ⚠️ **Prototype / hackathon project.** Not affiliated with GOV.UK, the DWP, the NHS or any council. Figures are guidance, not a benefits decision — always confirm against the official source or a qualified adviser (Citizens Advice, Age UK) before acting.

---

## Live demo

- **Run the app:** [`app/reckon.html`](app/reckon.html) — a single HTML file, open it in any modern browser (Chrome/Edge for voice input).
- **Landing page:** [`index.html`](index.html) (this becomes the GitHub Pages site).
- Interactive preview (Claude Artifact, may require access): https://claude.ai/code/artifact/7ec06e1d-7efc-4673-8a3e-4ebddf5475c2

---

## Why this needs AI — the "delete the AI" test

This project was chosen against one rule: **remove the AI and there must be no product left.** Reckon passes it, because its value is two things a form or a decision tree cannot do:

1. **Comprehension** — turning a messy, spoken description of a real person's life into the specific facts that drive dozens of conditional entitlement rules. The rules are too many, too conditional and too personal for a static flowchart.
2. **Drafting** — turning *"she gets confused and I help her wash"* into a first-person Attendance Allowance narrative in the exact language assessors look for.

Delete those and you're back to a pile of council PDFs and a 40-minute helpline queue — which is precisely why tens of billions go unclaimed.

There is a third thing, and the evidence says it matters most: **contradicting someone's own wrong belief that they don't qualify.** A calculator can't do that, because a person who is certain they're ineligible never opens one. Only a conversation that starts from *their* circumstances gets there.

---

## What it does

- 🎙️ **Voice-first, one question at a time** — designed for older or stressed users. Answer by speaking or tapping; every question is read aloud.
- 🧮 **Entitlement reasoning** — Attendance Allowance (at the correct rate), the commonly-missed **Council Tax Severe Mental Impairment disregard**, Pension Credit, Carer's Allowance (with its State Pension catch), plus signposts to a Care Act needs assessment and NHS Continuing Healthcare.
- 📖 **Shows its working** — every answer cites the official rule, so you or an adviser can check it.
- ✍️ **Drafts the application** — a first-person Attendance Allowance narrative you review, edit and submit yourself.

---

## Staying current with real regulations

Benefit rates change every April. **Reckon never hardcodes a figure in its logic** — it reads from a dated, sourced data layer:

- [`data/rates.json`](data/rates.json) holds each figure with its **value, effective date and official source URL**. Current values are **2026/27** (verified 7 April 2026): Attendance Allowance £76.70 / £114.60, Carer's Allowance £86.45, Pension Credit single guarantee £238.00.
- A scheduled GitHub Action ([`.github/workflows/update-rates.yml`](.github/workflows/update-rates.yml)) runs monthly, checks the GOV.UK figures, and **opens a pull request** when a value changes.
- **A human merges it.** For regulation-critical money a wrong rate is worse than a stale one, so updates are *proposed* automatically and *verified* by a person. The app shows the "verified" date, so it can never quietly quote an out-of-date amount.

Full detail: [`docs/data-pipeline.md`](docs/data-pipeline.md).

---

## Trust & guardrails

- **Sells nothing**, takes no referral fees — the sector is full of "free" advice that is really lead generation.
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

- **Same Voice / Three Weeks / Lark** — voice-as-biomarker triage. *Killed:* the audio was decorative; you could delete the microphone with no change to the output.
- **Alongside** — a companion for chronic illness + addiction. *Killed:* an unkeepable privacy promise and a safety spine that was probabilistic where it had to be certain.
- **Homeward** — a post-discharge safety-net that phones patients. *Strong,* and where the winning pattern first appeared.

The recurring lesson: the ideas that survived all do the same thing — **parse a bewildering system into personalised action.** That is where AI is genuinely irreducible, and it's what Reckon does.

---

## Roadmap

- [ ] Free-text speech understanding via ElevenLabs + an LLM (replace the browser Web Speech API and the fixed question set).
- [ ] Retrieval-grounded rules with citations, so figures and eligibility are pulled from live GOV.UK / council pages, never guessed.
- [ ] Per-council and per-nation rules (England / Scotland / Wales / NI care funding differ).
- [ ] Auto-fill the real forms (Attendance Allowance, Pension Credit) from the captured answers.
- [ ] Accessibility & translation pass; user testing with carers and older adults.

---

## Disclaimer

Reckon is an independent prototype. It is **not affiliated with, endorsed by, or connected to** GOV.UK, the DWP, the NHS or any local authority. Rates and rules are provided for guidance only, may be out of date or incorrect, and are no substitute for advice from the official source or a qualified adviser (e.g. Citizens Advice, Age UK). All data shown in the demo is synthetic.
