# Reckon — the revised plan

**What we build, given what the evidence actually says.**

This supersedes the roadmap in [`README.md`](../README.md). It is a revision, not a
refresh: the previous plan was aimed at a barrier that 2% of non-claimants name as their
main reason, and the product as built cannot reach the people who account for ~65% of the
problem.

Every claim here traces to [`docs/why-unclaimed.md`](why-unclaimed.md), cited as (§n).
Where this plan asserts a rule that has **not** been verified against a primary source, it
says so and lists it in §14. Nothing in §14 may reach a user until it is verified.

*Written 25 July 2026.*

---

## 0. The revision in one page

**The diagnosis (§8):** the money is unclaimed not because people can't fill in forms, but
because *they never learn they're eligible, and there is no longer anyone to tell them.*

**The consequence the previous plan missed:** a website cannot tell someone something if
they never visit it. A person who is certain they don't qualify does not search for a
benefits calculator. That is not a marketing problem to be solved later; it is the problem,
and it invalidates the shape of the product, not just its copy.

Six changes follow.

| # | Change | Because |
|---|---|---|
| 1 | **The user is the helper, not the claimant.** Design for the adult child, neighbour or support worker standing next to the person — they are digitally able, already searching, and do not hold the self-exclusion belief. | 4.7m over-65s lack basic internet skills; DWP finds people rely on family to complete applications (§7). 157/1,268 said they had *nobody* to help — meaning most had someone (§3.3). |
| 2 | **Lead with the objection, not the questionnaire.** The front door is "she says she won't qualify" → the counter-fact with the rule cited. Not "answer 8 questions". | ~65% name "assumed I wouldn't be entitled" as their main reason; 2% name complexity (§3.1). |
| 3 | **Accuracy before encouragement.** Never show a confident £ figure on thin evidence. Add a "not yet, and here's what would change it" outcome. Optimise approvals, not applications. | Winter Fuel 2024: denials rose +133% against approvals +64% — only ~51% of that surge succeeded (§4.A). Rejection is itself a deterrent. |
| 4 | **Ship a telephone, not just a microphone.** Voice is only accessibility if it works for someone who cannot open a browser. | 2.3m over-65s don't use the internet at all; 62% of never-users are 75+ (§7). |
| 5 | **Sequence the whole journey, and keep the case alive for weeks.** An ordered plan across DWP, council, GP and ICB — with dependencies, deadlines and follow-up — not a one-shot results page. | 58% cite a long/complicated process when probed (§3.2); 14% partial claiming; churn creates new eligibility continuously (§3.8). |
| 6 | **Distribution is the product.** Build for intermediaries who already touch the person — Age UK branches, discharge teams, memory clinics, social prescribers, councils — and for paper. | Assisted claiming works and is constrained by adviser capacity, not demand (§4.D). 80 years of leaflets have not worked (§6). |

**One sentence:** Reckon stops being a calculator that waits to be found, and becomes the
missing helper — reached through the person who is already looking, and armed with the one
thing that changes minds: the specific rule that proves the person wrong about themselves.

---

## 1. What was wrong with the previous plan

### 1.1 The repo currently contradicts its own evidence base

[`docs/why-unclaimed.md`](why-unclaimed.md) was added in the most recent commit and the
README was corrected. The app and the landing page were not. They still say, verbatim:

> **£5.5 billion** goes unclaimed by older people each year — **because the forms defeat
> them**, not because they don't qualify.

— [`index.html:98-99`](../index.html#L98-L99) and
[`app/reckon.html:164-165`](../app/reckon.html#L164-L165).

Both halves are wrong, and the project's own research says so:

- **The figure.** §2 records this as a correction already made: £5.5bn traces to Age UK
  reporting from around 2017. Current sourced estimates for pension-age households —
  £5.2bn Attendance Allowance + £2.5bn Pension Credit + £1.1bn Housing Benefit, before any
  share of Council Tax Support or Carer's Allowance — put it materially higher. The live
  product understates its own problem by roughly half.
- **The causal claim.** "Because the forms defeat them" is precisely the explanation §3.1
  dismantles. Two per cent of non-claimants name the process as their main reason.

A product whose headline is refuted by its own research page is not a copy problem. It is
evidence that the product was designed before the problem was diagnosed.

Also live: the rename is incomplete. The visible brand in both the app
([`app/reckon.html:153`](../app/reckon.html#L153)) and the landing page
([`index.html:83`](../index.html#L83)) still reads **Claimwise**, while the page titles,
README and prose read Reckon.

### 1.2 The structural error: built for 2% of the problem

Hold the current build against the funnel in §3:

```
Stage 1  Wrong belief about eligibility   ~65% stated  →  never starts
Stage 2  Complexity + no help              58% probed  →  starts, gives up
Stage 3  Stigma + intrusion                62% probed  →  abandons at the last step
Stage 4  Decision & aftermath             (Winter Fuel, Carer's Allowance) → rejected, or
                                                          repaid — and never returns
```

Stage 4 is not in the source document as a stage, but the evidence demands it: 114,500
fresh rejections in one year (§4.A) and £251m clawed back from 143,922 carers (§3.5) are
failures *after* a successful claim journey, and they poison stage 1 for that person and
everyone they tell.

The current app acts almost entirely on stage 2. It is a well-made instrument for the
narrowest part of the problem. Worse, its reach is conditioned on the user having already
passed stage 1 — you must believe you might qualify to go looking for a tool that tells you
whether you qualify.

The README already contains the refutation: *"passive calculators underperform: the people
who most need them never open them."* And then ships a passive calculator. Resolving that
contradiction is the whole point of this revision.

### 1.3 Four defects that were live, and are now fixed

These were not roadmap items. They were in the shipped file, and each one could cost a real
person real money. **All four were corrected in the Phase 0 pass (§12), along with the
contradictions in §1.1 and §1.4.** They are documented here because the plan should record
why the product changed, and because each one is a design lesson that has to survive into
the rebuild.

**(a) "I don't know" is recorded as "No."**
[`app/reckon.html:325-332`](../app/reckon.html#L325-L332). The `no` pattern includes
`don.?t`, so *"I don't know"* sets `no=true`; the `notsure` branch is guarded by `!no` and
is skipped. Verified against the actual patterns:

| Spoken | Recorded |
|---|---|
| "I don't know" | **no** |
| "don't know" | **no** |
| "not sure" | notsure |
| "dunno" | notsure |
| "I suppose so" | *unparsed — re-prompts* |

The consequence is not cosmetic. Pension Credit is gated on
`notNo('onlyPension') && notNo('savingsUnder10k')`
([`app/reckon.html:355`](../app/reckon.html#L355)), so a person who says *"I don't know"* to
the savings question has the **gateway benefit silently removed from their results** — and
with it Council Tax help, the free TV licence at 75+, and cost-of-living support. "I don't
know" is the single most likely thing an uncertain 80-year-old says about their own savings.

**(b) The drafted application fabricates first-person testimony.**
[`app/reckon.html:405-408`](../app/reckon.html#L405-L408). A single "yes" to *"does she need
help at night?"* generates, in the claimant's voice, for submission to DWP:

> "At night I often wake confused and try to get up. I need someone there to reassure me and
> keep me safe getting to and from the bathroom, as there is a real risk of a fall or harm
> if I am left alone."

None of that was said by anyone. A benefit claim is a legal declaration. Putting invented
specifics into it in the claimant's first person is the most serious defect in the
repository — it exposes the user to an overpayment finding, which is the exact harm §3.5
documents. It also inverts the product's stated purpose: a tool built to repair trust cannot
ship a feature that manufactures evidence.

**(c) Confident eligibility and a cash figure from three yes/no answers.**
[`app/reckon.html:342-347`](../app/reckon.html#L342-L347). Age 66+, plus help by day or
night, yields a green **"Likely eligible"** pill and a specific annual amount. Attendance
Allowance turns on whether someone *reasonably needs* frequent attention or continual
supervision — a graded judgement made from concrete daily detail, not three booleans. This
is the Winter Fuel failure mode reproduced in software (§4.A): prompting an application
without determining eligibility.

Related: "not sure" is treated as "no" throughout the AA logic, so uncertainty about
**night-time needs** — the thing families are least sure about and most likely to
under-report — silently drops the estimate from the higher to the lower rate, £1,970/yr on
current figures.

**(d) Carer's Allowance is recommended without the cliff edge.**
[`app/reckon.html:361-366`](../app/reckon.html#L361-L366). The card warns about the State
Pension overlap. It says nothing about the earnings cliff edge: earn 1p over the weekly
limit and the entire week's award is forfeit, which sustained over a year produces a bill of
~£4,488 (§3.5). This is the mechanism behind £251m of debt held by 143,922 carers, found by
the Sayce review to be caused by systemic DWP failure rather than by carers. Recommending
this benefit without that warning is, on the project's own evidence, capable of doing net
harm.

### 1.4 Four smaller gaps worth naming

- **The rules doc overstates the build.** [`docs/data-pipeline.md`](data-pipeline.md) stated
  the app "reads from it and never hardcodes a rate". The app hardcodes a duplicate `RATES`
  object with a comment conceding it. Two sources of truth for money is exactly the failure
  the pipeline exists to prevent.
- **The rates pipeline cannot currently propose anything.**
  [`scripts/check-rates.mjs:22-25`](../scripts/check-rates.mjs#L22-L25) —
  `fetchOfficialRates()` returns `null`, so the monthly job runs, finds nothing to compare,
  and always reports `changed=false`. The script labels itself a scaffold; the README and
  landing page described it as operational. The machinery around it (comparison, PR,
  human verification) is real and correct — the GOV.UK parsing is the missing piece.
- **The SMI question is narrower than the SMI rule.** The question asks about *"a diagnosed
  memory condition… such as dementia or Alzheimer's"*
  ([`app/reckon.html:249`](../app/reckon.html#L249)), while §5 lists the qualifying group as
  dementia, Parkinson's, stroke **and learning disability**. The card is also gated on
  `is('age65')` ([`app/reckon.html:349`](../app/reckon.html#L349)); the disregard is not a
  pension-age rule (verify — §14). Both narrowings exclude people from the single most
  valuable, least-known entitlement in the product.
- **There is no negative outcome.** `computeEntitlements`
  ([`app/reckon.html:340-378`](../app/reckon.html#L340-L378)) always appends the care needs
  assessment card, so the results screen is never empty and no path ever says *"probably
  not, and here is what would change that."* A tool that cannot say no is a tool that cannot
  be trusted when it says yes.

---

## 2. The one change that matters: who the user is

Almost everything else in this plan follows from getting this right.

**Reckon's user is the helper.** The unit of work is a *dyad*: the older person, and someone
who helps them. The evidence converges on this from four directions:

1. 4.7m over-65s lack the basic skills to use the internet successfully; ~2.3m don't use it
   at all; 62% of Britain's never-users are 75+ (§7).
2. DWP's own research finds people rely on family, friends or support workers to complete
   applications (§7).
3. Attendance Allowance's entire population is, by construction, people who need help with
   daily living. Someone who needs prompting to take their tablets needs help to claim.
4. **The helper does not hold the disqualifying belief.** Stage 1 is a factual error someone
   makes *about themselves* — "that sort of thing isn't for people like me" (§3.1). A
   daughter has no such belief about her mother's entitlement, and no stigma about it
   either. She is on the far side of the barrier that stops everyone else.

This reframing does not dodge the problem; it is the only realistic way through it. We
cannot reach the person who has ruled themselves out. We can reach the person standing next
to them — and then the product's hardest job becomes tractable and concrete: **give the
helper the specific, sourced argument that overturns the belief.**

It also matches where the money is. §2 finds that in absolute numbers, over half of all
pensioner households missing Pension Credit are single women — mum, living alone, with a
daughter who visits. And that couples miss out far more (48%, versus 32–35% for single
people) — a household with no third party in it to notice.

**Three consequences for the build:**

- The older person must never be required to touch the software. The helper can complete
  everything on their behalf, because that is what already happens.
- The product's most important output is not a results page. It is **an artefact the helper
  can hand to the person** — printed, or read aloud — that contradicts what they believe,
  in official language, with the rule on it. The helper cannot win that argument alone.
- **The no-helper segment (157/1,268, §3.3) cannot be served this way at all.** It needs the
  telephone and the letter (§4.3), and institutional outreach (§8). We should be explicit
  that this is the hardest and poorest-served segment, and that surfaces 1 and 2 do not
  reach it.

---

## 3. The funnel, and where Reckon acts

| Stage | Barrier | Evidence | What Reckon does | Success measure |
|---|---|---|---|---|
| **1. Never starts** | "I wouldn't qualify" | ~65% main reason (§3.1); 281/1,268 didn't know these existed, 140 didn't think they would (§3.3) | **The Overturn** — objection-led entry, counter-fact with rule cited, handable artefact | belief-overturn rate: % arriving with an objection who submit a claim |
| **2. Starts, gives up** | Complexity, no helper | 58% probed (§3.2); 157/1,268 nobody to help (§3.3); 201 didn't know how | **The Case** — reasoning interview, ordered cross-institution plan, needs diary, truthful drafts, adviser handoff | completion rate; median days from start to submitted |
| **3. Abandons at the last step** | Stigma, intrusion | 62% probed (§3.2); 1947 quotation (§6) | Framing that normalises (social proof, per the PiP/NIHR/IFS letter trial, §3.4); non-means-tested entitlements first; never asks for more than the rule requires | drop-off at the submit step |
| **4. Rejected or repaid** | Bad decisions, clawback | 114,500 denials (§4.A); £251m from 143,922 carers (§3.5) | Accuracy doctrine (§5); cliff-edge guards; mandatory reconsideration support; evidence quality | **approval rate** of encouraged claims; clawback incidence |

Fixing one stage moves few people (§3.2). The plan must act on all four, and it must be
judged at stage 4, not stage 1.

---

## 4. Four surfaces

One engine. Four ways in, chosen because each reaches a population the others cannot.

### 4.1 The Overturn — attacks stage 1 (~65% of the problem)

**The front door is the objection, not the questionnaire.**

> *"Someone you care about says they won't qualify. Let's check what they think they know."*

The user picks the thing that has been said to them. Each returns a counter-fact, the
official rule, a link, the size of what's being missed, and how common the belief is.

| The belief | The counter-fact | Verify (§14) |
|---|---|---|
| "I own my home" | Attendance Allowance is not means-tested at all. For Pension Credit, *"the value of the home (property, garage and outbuildings) is ignored"*. | ✅ verified |
| "I've got savings" | AA ignores savings entirely. Pension Credit has **no upper capital limit** — above £10,000, *"every £500 over £10,000 counts as £1 income a week"*. Savings produce a deemed income; they do not bar a claim. | ✅ verified |
| "I have a private pension / I'm not poor" | AA is income-blind. Pension Credit tops a single person up to £238/wk on current rates, so a small pension can still leave a gap. | ✅ verified |
| "I'm not disabled — I manage" | The test is the help you *reasonably need* — GOV.UK frames it as *"severe enough for you to need help"*. Managing because a daughter fills the gap does not remove the need. | ⚠ partial — see §14 |
| "That's for people worse off than me" | 1.1 million pension-age households are missing Attendance Allowance. The maximum award is about 29% of average single-pensioner income. | ✅ §2 |
| "I was turned down before" | Only 11 people in 1,268 gave this as a reason — but entitlement moves. Most new eligibility comes from a change in health, housing or family since. | ✅ §3.3, §3.8 |
| "I don't want charity / to be a burden" | Attendance Allowance is not means-tested and is not a hand-out from a fixed pot — claiming it takes nothing from anyone else, and it can *increase* Pension Credit, Housing Benefit and Council Tax Reduction. One honest caveat: if the council already arranges and charges for care at home, it can count Attendance Allowance as income in that assessment, though it must also allow for disability-related costs. | ⚠ **corrected** — see §14 |

**The output is a handable artefact.** One page, printable, large type, plain language, with
the GOV.UK rule and link on it, addressed to the person and not to the helper. Textable,
printable, and readable aloud by the app. This is the intervention §3.1 demands — *"reach
them and contradict a belief they already hold"* — in a form that survives the journey from
the helper's phone to the kitchen table.

Only after the Overturn does the product offer: *"Shall we check properly? About ten
minutes, and you can do it for them."*

**Why this works when the 2011 experiment failed.** DWP paid ~2,000 people their estimated
Pension Credit for 12 weeks and take-up barely moved (§4.B) — money in the bank did not
dislodge the belief, because nothing addressed the belief. The Overturn addresses the belief
directly, by name, with the rule that refutes it, delivered by a trusted person rather than
by the state. That is a different mechanism, and it is the one thing eighty years of
leaflets never tried at the individual level.

### 4.2 The Case — attacks stages 2 and 4

Not a results page. A **case**, alive for weeks.

**a. A reasoning interview, not a yes/no quiz.** Free text and speech: *"she gets confused
in the afternoons and I have to talk her through washing"*. The model extracts the facts the
rules need — frequency, times of day, supervision risk, who does what, what happens without
it — and asks follow-ups only where a fact is genuinely load-bearing. This is the part where
deleting the AI deletes the product: the mapping from a messy human description to dozens of
conditional criteria cannot be a flowchart.

**b. Confidence tiers, and a "not yet".** Every finding lands in one of four states, and the
UI must make them visually distinct:

| Tier | Shown as | Rule |
|---|---|---|
| **Strong** | "Very likely — apply" | All decisive criteria evidenced by concrete examples |
| **Probable** | "Likely, but strengthen it first" | Criteria met on report but thin on detail → route to the diary |
| **Uncertain** | "Can't tell yet — this is what decides it" | Names the missing fact and how to establish it |
| **Not yet** | "Probably not today — here's what would change it" | Names the trigger to come back on |

The fourth tier does not exist in the current build and is non-negotiable. It is what
separates this from an awareness campaign.

**c. The two-week needs diary.** For anything care-related, one 30-second prompt a day, by
voice or text: *"Did anything need doing for her today that she couldn't do alone?"* This is
simultaneously:

- the **accuracy** instrument — it converts "yes, she needs help" into graded evidence;
- the **claim-strengthening** instrument — AA decisions turn on concrete, repeated,
  dated examples, which is exactly what an adviser would collect;
- the **honesty** instrument — it is what makes a truthful first-person draft possible.

**d. Drafts built only from what was actually said.** Replacing defect 1.3(b): every sentence
in a draft traces to something the user or the diary supplied. Gaps appear as visible
placeholders — `[add a real example of a time this happened]` — never as invented prose. The
AI's job is to *translate* the user's own material into the register assessors respond to,
and to flag omissions. It never supplies facts.

**e. An ordered plan across institutions.** This is the "unstructured process" problem, and
it is not the form — it is that nobody tells you the sequence or the dependencies. For a
typical dementia case that is: request the AA form from DWP (the request date can protect
backdating — verify §14) → run the diary while it arrives → GP for the SMI certificate →
council for the SMI disregard *and* backdating → once AA is in payment, re-check Pension
Credit, because AA can create entitlement that did not exist before (verify §14) → Care Act
assessment → CHC checklist if needs are becoming health needs. Each step: who to contact,
what to have ready, what to say first, how long it takes, what "gone wrong" looks like, and
the deadline that costs money if missed.

**f. It persists, and it follows up.** Currently `facts={}` dies on refresh. A case spanning
a diary, a GP appointment, a form and a decision needs state, reminders and a re-check on
change events — which is also the answer to churn and to the 14% partial-claiming loss
(§3.8), and to the 109/1,268 who simply *"hadn't got round to it"* (§3.3).

**g. A handoff pack.** One-click: a structured case summary an adviser can pick up in five
minutes instead of forty-five — facts, diary extracts, findings with the rules cited, open
questions, and what has already been done. This is how Reckon multiplies adviser capacity
rather than pretending to replace it, and it is the honest reading of §4.D: *"constrained by
adviser capacity, not by demand."*

### 4.3 The Line — attacks digital exclusion and the no-helper segment

**A telephone number.** This is the correction to the README's claim that voice is
accessibility: a microphone button inside a web page is *convenience for the helper*. For
someone who cannot open a browser, only the telephone is accessible.

- **Inbound:** a voice agent that runs the Overturn and the interview by speech, and posts a
  paper summary and next steps. Human escalation on request, always.
- **Outbound, partner-initiated only:** with a council or Age UK branch, a letter first —
  *"we think you may be owed this; we will call on Tuesday; here is a number to check we're
  real"* — then a call. This is the LIFT/letter-trial pattern (§3.4, §4.D) with a
  conversation in place of a leaflet.
- **Paper is a first-class output, not a fallback.** The randomised trial that the sector is
  running on this population tests *letters* (§3.4). Any plan that treats print as a
  degraded mode has not read the evidence.

**Hard constraints, because this population is trained to fear exactly this call:**
partner-branded and letter-first, never cold; never asks for bank details, National
Insurance numbers or passwords; always gives a verifiable callback number; ends every call
with a posted summary; explicit consent and a safeguarding-referral route; recorded lawful
basis for any list we are given. If we cannot meet all of these, we do not make the call.

### 4.4 The Desk — attacks adviser capacity and professional unawareness

The same engine, in a professional interface, for Age UK branch staff, hospital discharge
teams, social prescribers, carers' centres, housing associations and council front doors:
caseload view, prepared packs, per-council rule variation, and CHC checklist preparation.

§5 gives the specific reason this surface is needed rather than merely commercial: in
Continuing Healthcare, barriers include *"low awareness among both the public **and
professionals**"*. Where the professionals do not know the rule either, there is no "ask
your social worker" fallback — so the tool has to reach the professional too.

This is also where the money comes from (institutional licences), which keeps the family-
facing product free and referral-fee-free — a commitment the README already makes and which
§4.D's evidence base is built on (LIFT, Better Off, Nationwide are all
institutionally delivered).

---

## 5. The accuracy doctrine

**The most defensible constraint in the entire evidence base**, from §4.A: when the Winter
Fuel change produced a mass awareness shock, claims rose 81%, approvals rose 64%, and
denials rose **133%**. Of the ~232,300 decisions in that surge, roughly **51% succeeded**.
Nearly half of a well-intentioned awareness campaign consisted of manufacturing rejection —
and rejection is a documented deterrent to future claiming.

Operationally:

1. **Applications are not the metric. Approvals are.** Any internal dashboard that
   celebrates claims started is measuring the Winter Fuel failure as a success.
2. **A stated guardrail.** If the approval rate of claims Reckon encouraged at the *Strong*
   tier falls below **70%**, we stop encouraging at that tier and tighten the criteria. The
   floor to beat is 51% — the observed rate when people are told to apply without their
   eligibility being determined. A product that cannot beat 51% is doing harm.
3. **No cash figure before confidence.** Amounts appear as *"if awarded at the lower rate…
   at the higher rate…"* with the criterion that separates them, never as a single confident
   number attached to a green pill.
4. **Uncertainty is never rounded down to "no."** Fixing 1.3(a): "I don't know" is a first-
   class answer that triggers a follow-up question, not a silent negative. Every question
   must accept "I don't know" without penalty, and the engine must reason with three-valued
   logic throughout.
5. **We say no when the answer is no**, and we say what would change it.
6. **Evidence quality is part of the recommendation.** "You qualify but the form as drafted
   would probably fail" is a legitimate and useful output — it is what the diary exists to
   fix.

---

## 6. What the rules engine must model

Getting this list right is what distinguishes Reckon from the calculators that already
exist. The wedge is §3.7: there are **no official take-up statistics** for Attendance
Allowance (~£5.2bn), Carer's Allowance (£2.35bn) or Council Tax Reduction (£3.3bn) — about
**£11bn of the problem is officially unmeasured**, and unmeasured things are unoptimised.
Every general-purpose calculator does Universal Credit and Pension Credit well. Almost
nobody does these properly.

**Priority entitlements**

1. **Attendance Allowance** — the largest single pension-age gap, 1.1m households, £5.2bn,
   and *not means-tested*, which voids the two most common self-exclusion beliefs at a
   stroke. This is the anchor product.
2. **Council Tax Severe Mental Impairment disregard** — near-zero awareness, backdatable
   (a documented case recovered £15,000 to a 2012 diagnosis), needs a GP certificate, and
   backdating is standard in Wales but discretionary in England and Scotland (§5). Widen the
   qualifying-condition question beyond dementia (defect 1.4) and handle per-council
   discretion explicitly.
3. **Pension Credit** — as a gateway, and specifically for its interactions.
4. **Carer's Allowance and Carer's Credit** — with cliff-edge protection built into the
   recommendation, not appended to it.
5. **NHS Continuing Healthcare** — checklist preparation and challenge support. §5:
   eligibility varies nearly five-fold between ICBs; spending rose 17% while the number
   found eligible fell 9%; median spend was £47,300 in the most deprived areas against
   £95,085 in the least. Support is lowest where need is highest, and nobody is helping
   people navigate it.
6. **Care Act needs assessment and carer's assessment** — a legal right, and the route to
   services rather than cash.

**Interactions, not benefits in isolation.** This is where real money and real harm live,
and where a list-of-cards UI structurally cannot help. At minimum, and all subject to §14
verification:

- Attendance Allowance in payment can **create** Pension Credit entitlement that did not
  exist before, via the severe disability addition — the classic missed sequence, and the
  reason order-of-operations matters.
- But someone claiming **Carer's Allowance for that person can remove it** — so claiming
  Carer's Allowance can leave the household *worse off overall*. A tool that recommends
  benefits one card at a time will recommend this, confidently, and be wrong.
- Pension Credit passports to Council Tax help, the free TV licence at 75+ and cost-of-living
  support — so even a £1/week award matters.
- Attendance Allowance and Pension Credit interact with **council care charging**, which is
  a common and legitimate worry and must be answered honestly, not glossed.

**Rate discipline.** Delete the duplicated `RATES` object and read
[`data/rates.json`](../data/rates.json) at runtime, so
[`docs/data-pipeline.md`](data-pipeline.md) becomes true. Extend the same
value + effective-date + source-URL discipline from *rates* to **rules** — thresholds,
qualifying conditions, deadlines — because rules change too and are currently held only in
prose.

**Nation and council variation as a first-class input, not an assumption.** England,
Scotland, Wales and Northern Ireland differ on care funding and Council Tax; SMI backdating
differs by nation and by council; CHC differs five-fold by ICB. Postcode in, correct rule
out. Until that exists, the product must say which nation's rules it is applying and refuse
to guess for the others.

---

## 7. Designing for people who are not adept with technology

Concrete commitments, not aspirations. Each is testable.

- **The older person never has to touch it.** Everything can be completed by the helper on
  their behalf. This is the actual pattern of use; design for it explicitly rather than
  treating it as a workaround.
- **No account to start.** No password, no email verification. Resume with a short code or a
  link the helper keeps. Authentication only where genuinely required for stored personal
  data, and never as a gate on the first useful output.
- **Everything printable, by design.** A print stylesheet for the Overturn card, the case
  plan and the handoff pack. Paper is the interface that already works for this population.
- **One question per screen** (the current build gets this right — keep it), large type,
  high contrast, no timeouts, no jargon, read-aloud on every screen, and a visible "how far
  through" indicator.
- **"I don't know" on every question**, always safe, never penalised (§5.4).
- **A phone number on every screen**, and a genuinely working one (§4.3).
- **Plain-language decision points.** Never "are their savings below £10,000?" — instead
  "roughly how much do they have in savings? Rough is fine, and this doesn't stop them
  qualifying for the main one."
- **Test with the actual population.** Not colleagues. Recruited through partner
  organisations, including people who do not use the internet, with the phone route in scope.
  Until that has happened, every claim about accessibility in this repo is an assumption.

---

## 8. Distribution: a URL is not a plan

§6 is the challenge the plan has to answer: every barrier identified in 2025 is present in a
1947 sentence, and eight decades of leaflets, helplines and awareness campaigns have not
dislodged them. The document offers two reasons this attempt might differ — the data rails
are finally being built, and the cost of an hour of expert personalised reasoning has
collapsed. Both are supply-side. Neither explains how the person is *found*.

Channels, ranked by the strength of the evidence behind them:

1. **The helper, at the moment of change.** §3.8: most growth in unclaimed support comes
   from people newly eligible after a change in health, employment, housing or family.
   Hospital discharge, a fall, a diagnosis, a care-home enquiry, moving in with family — the
   helper is searching *at that moment*, in plain language, about the crisis and not about
   benefits. That is the query to be found on, and the moment to be present at. Highest
   intent, lowest cost, available immediately.
2. **Institutions that already touch the person.** Age UK branches, hospital discharge
   teams, memory clinics, community pharmacy, GP social prescribers, housing associations,
   hospices (Fast Track CHC), carers' centres, council front doors, faith and community
   groups. §3.3 says the binding constraint is a shortage of *trusted human help* — so
   attach to the trusted humans who exist rather than trying to become one from scratch.
   This is also the only route to the no-helper segment.
3. **Councils and data-led outreach.** The LIFT pattern (62,000 households, £77m/yr) and the
   Better Off Calculator (230,000 people, £1.4bn/yr, ~£6,000 each) — §4.D. DWP agreed to
   share Universal Credit recipient data with councils from 2026 and now recognises councils
   as data controllers in their own right (§3.6). That is a live rail, opening now.
4. **Letter and phone, deliberately** (§4.3) — the only channel that reaches someone with
   neither a helper nor the internet.

**What we do not do:** buy search ads against "benefits calculator". That reaches people who
have already passed stage 1, which is the small end of the problem and the crowded end of
the market.

---

## 9. Trust doctrine

Trust is not a brand attribute here. It is measurably damaged, by the system's own errors,
and repairing it is a functional requirement (§3.4, §3.5).

- **Cite every rule, always.** Already the project's instinct; make it structural. Source
  URL, effective date, and the specific criterion — not a general link.
- **Never fabricate a fact into a claim.** §1.3(b) — the single most important guardrail in
  the product.
- **Warn about cliff edges before recommending the thing that has one.** Carer's Allowance
  earnings limit; the Carer's Allowance / Pension Credit severe-disability interaction; care
  charging.
- **Say what we don't know.** Confidence tiers, visible; "verify this with X" on anything in
  §14.
- **Stop at the regulated line.** Power of Attorney → a solicitor. Deprivation of assets
  before a means test → an independent financial adviser. Debt → a regulated debt adviser.
  Flag and refuse to guess. (Already committed to in the README; keep it and extend it to
  debt.)
- **Sell nothing, take no referral fee, ever.** The sector is full of "free" advice that is
  lead generation for care homes and equity release. Institutional licensing is the model;
  the family-facing product stays free.
- **Data minimisation as a rule, not a promise.** Ask only what the rule needs. §3.3 is the
  proof this is affordable: only 7 people out of 1,268 refused because of personal
  information — privacy is not the barrier, so we can afford to be strict. Anything stored
  needs a stated retention period and a DPIA before Phase 2 ships a backend.
- **Never impersonate the state.** No GOV.UK styling, no implication of official status. The
  disclaimer stays prominent.

---

## 10. What Reckon will not do

- **Submit anything on anyone's behalf.** The user submits. Always.
- **Give a decision.** It gives a reasoned, sourced expectation, and says so.
- **Replace an adviser.** It prepares work *for* advisers and gives their hour back (§4.D).
- **Handle Universal Credit as a primary case.** £11.1bn and the biggest single gap — and
  the most crowded, best-served part of the market. We start where nobody is counting (§3.7).
- **Cover working-age disability benefits (PIP) in v1.** Different, contested, higher-stakes
  assessment regime. Signpost, don't guess.
- **Claim to be the answer.** §8.7: automatic enrolment beats assisted claiming — 92% versus
  62%. The right long-run outcome is that this product becomes unnecessary. Until the rails
  exist (the Housing Benefit / Pension Credit merger is not expected before 2028), assisted
  claiming is what's available, and we should say that in public.

---

## 11. Measurement — and a public good

**What we measure**

| Metric | Why it is the right one |
|---|---|
| **Belief-overturn rate** — of users who arrive citing an objection, the share who submit a claim | The ~65% barrier (§3.1), and the thing nobody currently measures |
| **Approval rate of encouraged claims** | The Winter Fuel guardrail (§5.2). Floor to beat: 51% |
| **£ actually awarded per person reached** (not "identified") | §4.D benchmarks: ~£6,000/yr each, ~£550/month each |
| **Clawback / overpayment incidence** among people we helped | The Carer's Allowance harm (§3.5) — a counter-metric that must go *down* |
| **Time from first contact to money in payment** | The lived experience of the "unstructured process" |
| **Share reached who had no helper** | The hardest segment (§3.3); if this is ~0, we are serving the easy half |
| **Completion by digital-confidence band** | §7 — if only confident users finish, accessibility is a claim not a fact |

**And a public good.** §3.7 records that there are no DWP take-up figures for Attendance
Allowance, Carer's Allowance, PIP or Council Tax Reduction — ~£11bn officially unmeasured,
which is why the credible estimates come from a private company and charities rather than
government. *What isn't counted doesn't get managed.*

A tool that runs enough structured eligibility assessments becomes, as a by-product, the
thing that counts them. Reckon should publish **anonymised, aggregated take-up gap data** —
by benefit, by region, by council — under an open licence. It costs little, it is a genuine
contribution to the problem beyond our own users, it is a credibility asset with exactly the
institutions we need as distribution partners, and it attacks the measurement gap that
sustains everything else in §3.

---

## 12. Phased delivery

### Phase 0 — Correct what is live ✅ *done*

No new capability. This removed active harm and self-contradiction before anything else got
built on top.

- [x] Replaced the "£5.5bn / because the forms defeat them" hero in `index.html` and
      `app/reckon.html` with the sourced figures (£5.2bn, 1.1m households) and the correct
      cause (~two-thirds assumed they wouldn't qualify; 2% blamed the form).
- [x] Fixed the "I don't know" → "No" parser defect: uncertainty is now tested **first** and
      wins outright, and the pattern was widened ("no idea", "hard to say", "couldn't say").
      Verified by running the patterns: *"I don't know"*, *"don't know"* and *"I've no idea"*
      now all record as **not sure**, while "no", "nope" and "not really" still record as no.
- [x] Stopped fabricating first-person testimony. The draft is now a structured scaffold in
      which **every specific is a visible gold blank** for the user to fill, each section
      carries guidance on the kind of detail assessors weigh, and a warning explains why the
      blanks are not filled in for them. Nothing enters a claimant's voice that they did not
      say.
- [x] Added the Carer's Allowance earnings cliff edge — the 1p rule, the ~£4,488 exposure,
      the £251m / 143,922 carers / Sayce review context, and an instruction to have the
      household checked as a whole before claiming.
- [x] Downgraded the Attendance Allowance claim from "Likely eligible" + one figure to a
      graded outcome: a range, the criterion that separates the two rates, and an explicit
      statement that this is an expectation and not a decision. **No money is counted at all
      unless a need was actually confirmed** — "not sure" alone now yields a "can't tell yet,
      here's the one thing that decides it" card worth £0 in the total.
- [x] Added the "probably nothing to claim today — and what would change that" outcome, with
      the change events to watch for and why an honest "not yet" beats a refusal.
- [x] Finished the rename: `Claimwise` → `Reckon` in both visible headers.
- [x] Told the truth about the data pipeline instead of overstating it — in
      [`docs/data-pipeline.md`](data-pipeline.md), the README and the app's own results
      stamp: the GOV.UK fetch is a scaffold, and the app embeds a *mirror* of `rates.json`
      because a single file opened from disk cannot `fetch()` local JSON. Added the rule that
      `rates.json` changes first and the mirror must match.
- [x] Widened the SMI question beyond dementia to Parkinson's, stroke and learning
      disability, removed the pension-age gate, and added the backdating point — standard in
      Wales, discretionary in England and Scotland, one documented £15,000 recovery.
- [x] Replaced the README roadmap with a summary of this document's thesis and a pointer to
      it.

### Phase 0.5 — The verified rules, applied ✅ *done*

The §14 verification (25 July 2026) produced three findings that had to reach the app
immediately, plus a nation problem that only became visible once they did.

- [x] **Attendance Allowance 6-month qualifying period** added as a conditional question,
      asked only when help is actually needed. Answering "no" now produces a *"not yet, but
      diarise it"* card with the end-of-life exception and advice to start recording needs
      today — and counts **£0**, rather than encouraging a claim that would be refused.
      "Not sure" downgrades the card and also counts £0.
- [x] **The Carer's Allowance trap** stated with its actual arithmetic: £86.45/wk gained
      against an £86.05/wk severe disability amount lost, plus possible Council Tax
      Reduction. Where the cared-for person lives alone, the card escalates to **"Do not
      claim before checking"**.
- [x] **Carer's Credit** added as its own finding, with a conditional 20-hour question asked
      when the 35-hour test fails — a group the old question set could not detect at all.
- [x] **Attendance Allowance claim-date protection** (ring first; 6 weeks to return) and the
      **one-month mandatory reconsideration deadline** surfaced on the AA card.
- [x] Pension Credit card now carries the two verified counter-facts — the home is ignored,
      and there is no upper savings limit — putting Overturn material where users already are.
- [x] **A nation question**, because the verification showed the rules genuinely diverge.
      Wales gets the April 2026 *Significant Cognitive Impairment* renaming and its own
      medical test; England gets the discretionary-backdating warning; Scotland is told
      plainly that Reckon has not verified its backdating position; Northern Ireland gets a
      leading caveat with Pension Credit and the Council Tax disregard **suppressed**,
      since NI has domestic rates and separate administration.
- [x] The Care Act 2014 is no longer cited outside England, and the Continuing Healthcare
      card uses each nation's own name for the scheme.

Verified by simulating the question flow and card gating across seven scenarios — forward
navigation, backward navigation into skipped questions, progress-bar monotonicity, and the
"not yet" path surviving the new Northern Ireland card.

**Known gap, recorded in `rules.json`:** Scotland has replaced Carer's Allowance with Carer
Support Payment and is replacing Attendance Allowance with Pension Age Disability Payment.
Reckon still shows the England/Wales names and rates to Scottish users. This is now the
largest correctness gap in the product and must close before any Scottish distribution.

Still open from Phase 0, deliberately deferred:

- [ ] Serve the app over HTTP and read [`data/rates.json`](../data/rates.json) directly,
      retiring the mirror. Blocked on giving up the open-from-disk property, which is worth
      keeping until there is a hosted build.
- [ ] Implement `fetchOfficialRates()` in [`scripts/check-rates.mjs`](../scripts/check-rates.mjs)
      so the monthly job can actually propose a change.

### Phase 1 — Rebuild the spine around belief and accuracy

The demo that can be defended in front of someone from the sector.

- [ ] **The Overturn** screen and the printable/textable handable card (§4.1).
- [ ] Confidence tiers with a real "not yet" (§5).
- [ ] Three-valued logic throughout — uncertainty never collapses to "no".
- [ ] Case persistence (local first), resume-by-code, print stylesheet.
- [ ] The ordered cross-institution action plan with dependencies and deadlines (§4.2e).
- [ ] The adviser handoff pack (§4.2g).
- [ ] Rules-as-data: extend `rates.json` discipline to thresholds, conditions and deadlines.
- [ ] Nation selector, with honest refusal where rules aren't yet modelled.

### Phase 2 — Make it genuinely capable

Needs a backend; therefore needs a data-protection posture before a line is written.

- [ ] LLM comprehension of free speech and text, replacing the fixed question set.
- [ ] Retrieval-grounded rules over live GOV.UK and council pages, with citation of the
      retrieved text — not the model's memory.
- [ ] The two-week needs diary, and drafts generated **only** from captured material.
- [ ] Interaction modelling (AA→PC severe disability addition; CA↔PC conflict; care charging).
- [ ] Per-council rule handling, starting with SMI backdating policy.
- [ ] Follow-up, reminders and re-check on change events (churn, §3.8).
- [ ] DPIA, retention policy, deletion on request, and a security review before launch.

### Phase 3 — Reach the people the web cannot

- [ ] **The Line** — inbound voice agent, posted summaries, human escalation (§4.3).
- [ ] **The Desk** — professional/caseload mode; first institutional partner (§4.4).
- [ ] Partner-initiated outbound: letter first, then call, with consent and safeguarding.
- [ ] Publish the open take-up gap dataset (§11).
- [ ] Formal evaluation with a partner — ideally randomised, against the same outcome the
      sector's own letter trial uses.

---

## 13. Risks and kill criteria

This project's own history is a record of killing ideas that didn't survive scrutiny. The
same discipline applies here.

| Risk | Why it's real | Kill or pivot criterion |
|---|---|---|
| **We manufacture rejections** | Winter Fuel: 114,500 denials, ~51% approval (§4.A) | Approval rate of *Strong*-tier encouraged claims below 70% → stop encouraging at that tier |
| **We cause an overpayment** | Carer's Allowance: £251m, 143,922 carers (§3.5) | Any confirmed clawback traceable to a Reckon recommendation → halt that benefit's recommendation until the guard is fixed |
| **The Overturn doesn't overturn** | The 2011 experiment shows the belief survives even cash in the bank (§4.B) | If belief-overturn conversion is indistinguishable from a plain calculator in a controlled test, the thesis is wrong — say so publicly |
| **We only reach the easy half** | The helper model structurally excludes the no-helper segment (§2) | If Phase 3 partnerships don't materialise, we are a middle-class tool for organised families — a real but much smaller product, and we should describe it that way |
| **Rules drift and we quote something wrong** | Rates change annually, rules change unpredictably, councils vary | Any user-facing rule without a dated source and an owner does not ship |
| **A model hallucinates an entitlement** | The known failure mode of the enabling technology | Retrieval-grounded citation is a launch requirement, not a Phase 2 nicety; no citation, no claim |
| **Automatic enrolment arrives first** | Warm Home Discount is already 92% automatic (§4.C); DWP→council UC data from 2026 | This is the *good* outcome (§8.7). Pivot to being the rail's front end, or stop |
| **We're one of forty benefits tools** | The market's crowded end is UC/PC calculators | The wedge is the unmeasured £11bn (§3.7) and the intermediary channel. If we drift back to a general calculator, we've lost the thesis |

---

## 14. Rules verification — results

**Completed 25 July 2026.** All ten items checked against primary sources and recorded, with
quoted wording, source URLs and a per-rule `status`, in **[`data/rules.json`](../data/rules.json)**
— which is now to rules what `rates.json` is to figures. Nothing with a status other than
`verified` may be asserted to a user.

| # | Rule | Result |
|---|---|---|
| 1 | PC severe disability addition | ✅ **Verified.** £86.05/wk single, £172.10 couple higher. Conditions: live alone (with exceptions), qualifying disability benefit, **and no one paid Carer's Allowance for them** |
| 2 | CA ↔ severe disability addition conflict | ✅ **Verified — and worse than assumed.** See below |
| 3 | AA backdating | ✅ **Verified.** Ring for the form and the claim runs from the date of the call, *"if you return the form within 6 weeks"* |
| 4 | Mandatory reconsideration deadline | ✅ **Verified.** *"within one month of the date of the decision"*; late accepted with good reason |
| 5 | Council Tax SMI disregard | ⚠️ **Partial.** No age requirement (confirmed — the Phase 0 change was right). Certification, effect and England/Wales backdating confirmed. Qualifying-benefit list incomplete; Scotland backdating unknown |
| 6 | PC capital treatment | ✅ **Verified.** No upper capital limit at all; *"every £500 over £10,000 counts as £1 income a week"* |
| 7 | PC home disregard | ✅ **Verified.** *"The value of the home (property, garage and outbuildings) is ignored"* |
| 8 | AA vs council care charging | ❌ **Refuted as drafted.** See below |
| 9 | Savings Credit | ✅ **Verified.** *"You reached State Pension age before 6 April 2016"*; up to £17.96/wk single |
| 10 | Carer's Credit | ✅ **Verified.** 16+ and under State Pension age, **20 hours** a week — not 35 — plus a Care Certificate route |

### Three findings that change the product

**(a) The Carer's Allowance trap is real, and the arithmetic is brutal.** GOV.UK states that
when you get Carer's Allowance, the person you care for *"will usually stop getting… an extra
amount for severe disability paid with Pension Credit"*, and *"might also stop getting reduced
Council Tax"*. Carer's Allowance pays the carer **£86.45/week**. The addition it displaces is
**£86.05/week**. Between the two of them that is a gain of **40p a week** — and *net negative*
once a lost Council Tax Reduction is counted. A benefits tool that recommends Carer's Allowance
from its own card, in isolation, will confidently make families poorer. This single interaction
justifies the whole "model interactions, not benefits in isolation" position in §6.

**(b) GOV.UK's claimant-facing pages are not safe to build from.** The public Pension Credit
page lists the £86.05 addition and its qualifying benefits but states **neither** the live-alone
condition **nor** the Carer's Allowance disqualification. Both appear only in the adviser
technical guidance. A tool built from the claimant page alone would tell people they qualify
when they don't, and would never see the trap in (a). This is now a standing rule in
`rules.json`: check the technical guidance before asserting anything.

**(c) Attendance Allowance has a six-month qualifying period, and Reckon never asks about it.**
*"you have needed that help for at least 6 months"* (with an end-of-life exception). The current
question set asks *whether* help is needed, never *for how long* — so someone helped for two
months is told "worth applying" and would be refused. That is precisely the Winter Fuel failure
mode (§4.A) sitting unnoticed in the question set. **This is now the highest-priority build
item**, ahead of the Overturn.

### The claim that did not survive

§4.1 previously offered, as a counter-fact, that Attendance Allowance *"does not affect what the
council charges for care."* **That is false.** A council can take Attendance Allowance into
account as income when assessing what someone pays towards care at home — though it must also
disregard disability-related expenditure. The Overturn table has been corrected, and
`rules.json` carries the refutation plus approved replacement wording so the error cannot be
reintroduced.

Worth stating plainly: this was a plausible, well-meant, useful-sounding claim that would have
been repeated to frightened people as fact. It is exactly the kind of thing §14 existed to
catch, and the reason no rule ships unverified.

### Still open (recorded in `rules.json`)

- Complete the SMI qualifying-benefit list from the Council Tax (Discount Disregards) Order 1992.
- Establish the Scotland position on SMI backdating.
- Find a citable primary source for the "help you need, not help you get" principle — GOV.UK
  *frames* it that way but does not state it outright.
- Confirm whether Carer's Credit is awarded automatically alongside Carer's Allowance.
- Confirm care-charging treatment from the Care Act statutory guidance rather than from
  council policies, and whether the 25% disability-benefit disregard is statutory or local.
- **Wales, from April 2026:** the disregard is renamed *Significant cognitive impairment*, with
  a different medical test. Welsh postcodes need the new terminology.

---

## 15. Traceability — every decision to its evidence

| Plan decision | Evidence | Where |
|---|---|---|
| The user is the helper, not the claimant | 4.7m over-65s lack basic internet skills; 2.3m don't use it; DWP finds reliance on family | §7 |
| Objection-led entry (The Overturn) | ~65% assume they wouldn't be entitled; 2% name the process | §3.1 |
| A handable, printable artefact for the person | The intervention must "reach them and contradict a belief they already hold"; letters are what the sector's own RCT tests | §3.1, §3.4 |
| Social-proof framing | PiP / NIHR / IFS / Manchester letter trial, ~10,000 pensioners, stigma-reducing arm | §3.4 |
| Accuracy before encouragement; approval-rate guardrail | Winter Fuel: denials +133% vs approvals +64%; ~51% approved | §4.A |
| Confidence tiers and a "not yet" outcome | Same; plus rejection as a documented deterrent | §4.A, §3.4 |
| "I don't know" as a first-class answer | Live defect; and the 65% barrier is itself a false certainty about oneself | §3.1 + code |
| No fabricated testimony | £251m clawed back from 143,922 carers; trust is the constraint | §3.5 |
| Carer's Allowance cliff-edge warning | 1p over the limit forfeits the week; ~£4,488/yr exposure; Sayce review found systemic DWP failure | §3.5 |
| Two-week needs diary | Assisted, evidenced claiming is what works; ~£6,000/yr each | §4.D |
| Ordered cross-institution plan with deadlines | 58% probed cite a long/complicated process; PC award does not auto-trigger council support | §3.2, §3.6 |
| Persistence, follow-up, re-check on change | 14% partial claiming; churn drives new eligibility; 109/1,268 "hadn't got round to it" | §3.8, §3.3 |
| Adviser handoff pack | Assisted claiming is constrained by adviser capacity, not demand | §4.D |
| A telephone line, not just a mic button | 2.3m over-65s never online; 62% of never-users are 75+; councils push online | §7 |
| Letter-first, partner-branded outbound | The sector's own trial is a letter trial; trust framing changed behaviour | §3.4 |
| Professional mode (The Desk) | CHC barriers include "low awareness among… professionals" | §5 |
| Priority on AA, SMI, CA, CTR, CHC | ~£11bn officially unmeasured; no DWP take-up statistics exist | §3.7 |
| Attendance Allowance as the anchor | 1.1m households, £5.2bn, not means-tested — voids the top self-exclusion beliefs | §2, §3.1 |
| SMI disregard given first-class treatment | Near-zero awareness, backdatable, a documented £15,000 recovery, council discretion | §5 |
| Model interactions, not benefits in isolation | PC gateway effects; the CA/SDP trap; care charging | §3.6, §3.1 |
| Institutional distribution | LIFT £77m/62k; Better Off £1.4bn/230k; Nationwide £1.2m in 4 weeks; Healthy Start +5.4% vs −0.7% | §4.D |
| Crisis-moment targeting | Growth in unclaimed support comes from people newly eligible after a change | §3.8 |
| Data minimisation is affordable | Only 7 of 1,268 refused over personal information | §3.3 |
| Publish open take-up gap data | "There are no DWP take-up figures for…"; what isn't counted doesn't get managed | §3.7 |
| Design for our own obsolescence | Warm Home Discount is 92% automatic; HB/PC merger not before 2028 | §4.C, §3.6, §8.7 |
| Not Universal Credit first | £11.1bn but the crowded, well-served end | §1, §3.7 |

---

## Confidence notes

- **High confidence — the diagnosis.** The ~65%/2% split, the Winter Fuel approval/denial
  ratio's *direction*, the digital exclusion figures, and the adviser-capacity constraint are
  all directly sourced in [`why-unclaimed.md`](why-unclaimed.md) and re-read here.
- **High confidence — the live defects in §1.3 and §1.4.** Each was verified against the file
  at the cited lines; the parser behaviour in §1.3(a) was verified by executing the actual
  patterns.
- **Medium confidence — the helper-as-user model.** It is strongly implied by four
  independent findings (§2) but is *not* stated as such in any source. It is the load-bearing
  inference of this plan and should be the first thing tested with real users.
- **Medium confidence — the 70% approval-rate guardrail.** The 51% floor is derived from the
  Winter Fuel figures, which the source itself marks as medium confidence and read via
  secondary reporting. Treat 70% as a starting commitment to be calibrated once we have our
  own denominator, not as a validated threshold.
- **Unverified — every rule in §14.** Listed rather than asserted, deliberately.
- **Not evidenced — the business model.** Institutional licensing follows the shape of the
  interventions in §4.D, but no source here establishes willingness to pay. It is an
  assumption, and it is the second thing to test.
