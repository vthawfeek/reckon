# Keeping the figures current

Reckon gives people numbers that affect their money, so the numbers have to be
right **and** current. UK benefit rates are uprated every April (in line with the
previous September's CPI). Here is how the project stays honest about that.

## Principle: propose automatically, verify by hand

A wrong rate is worse than a stale one. So the pipeline is deliberately **not** a
silent auto-updater:

1. **`data/rates.json` is the single source of truth.** Every figure carries its
   value, `effectiveFrom` date and official `source` URL.
2. **A scheduled job proposes changes.** [`.github/workflows/update-rates.yml`](../.github/workflows/update-rates.yml)
   runs monthly (and again just after the April uprating). It calls
   [`scripts/check-rates.mjs`](../scripts/check-rates.mjs), which compares the file
   against the current GOV.UK figures.
3. **A human verifies and merges.** If anything differs, the job opens a pull
   request labelled `needs-verification`. A person checks each figure against the
   official source, updates `meta.verified`, and merges. Nothing reaches users
   unchecked.
4. **The UI shows the "verified" date**, so the app can never quietly quote an
   out-of-date amount.

## What is actually built today

Two honest caveats, because a page about staying accurate should not itself
overstate:

- **The fetch step is a scaffold.** `fetchOfficialRates()` in
  [`scripts/check-rates.mjs`](../scripts/check-rates.mjs) returns `null`, so the
  workflow currently runs, finds nothing to compare, and proposes nothing. The
  comparison, PR and human-verification machinery around it is real and wired up;
  the GOV.UK parsing is the missing piece. Until it lands, **figures are updated by
  hand.**
- **The prototype embeds a mirror, it does not read the file.** The app is
  deliberately one HTML file you can open from disk, and a browser blocks
  `fetch()` of a local JSON file under `file://`. So [`app/reckon.html`](../app/reckon.html)
  carries a copy of the figures. Two copies of a money figure is a genuine risk, so
  the rule is: **change `data/rates.json` first, then make the mirror match it
  exactly.** Serving the app over HTTP and reading the JSON directly is tracked in
  [`plan.md`](plan.md).

## What still needs a human beyond rates

- **Rules, not just rates.** Eligibility thresholds and definitions change too
  (e.g. the Council Tax SMI disregard, Carer's Allowance earnings limit). These get
  a periodic manual review; every answer cites its source so an adviser can check.
- **Nation and council variation.** Care funding and Council Tax reduction differ
  across England, Scotland, Wales and NI, and between councils. The roadmap tracks
  making these first-class rather than assumed.

## Current figures (2026/27, verified 7 April 2026)

| Item | Value | Source |
|---|---|---|
| Attendance Allowance (lower) | £76.70 / week | gov.uk/attendance-allowance |
| Attendance Allowance (higher) | £114.60 / week | gov.uk/attendance-allowance |
| Carer's Allowance | £86.45 / week | gov.uk/carers-allowance |
| Carer's Allowance earnings limit | £204 / week | gov.uk/carers-allowance |
| Pension Credit (single guarantee) | £238.00 / week | gov.uk/pension-credit |

Always confirm against the official source before relying on a figure.
