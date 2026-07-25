// check-rates.mjs
// Compares data/rates.json against the current official GOV.UK figures and,
// if anything differs, writes the proposed values back and flags a change so the
// workflow can open a pull request for a human to verify.
//
// STATUS: scaffold. The fetch/parse step is intentionally left as a TODO — the
// point of the pipeline is that a machine PROPOSES and a human VERIFIES, so this
// script must never be trusted to update figures silently.

import { readFile, writeFile } from "node:fs/promises";
import { appendFile } from "node:fs/promises";

const RATES_PATH = new URL("../data/rates.json", import.meta.url);

/**
 * Fetch the current official figures.
 * TODO: implement against the GOV.UK "Benefit and pension rates" publication
 * (and the individual benefit pages linked in data/rates.json). Prefer a stable,
 * machine-readable source where one exists; otherwise parse the published tables
 * and fail loudly rather than guess.
 */
async function fetchOfficialRates() {
  // return { attendanceAllowance: { lowerWeekly, higherWeekly }, ... }
  return null; // not yet implemented → no change proposed
}

function setOutput(name, value) {
  if (process.env.GITHUB_OUTPUT) {
    return appendFile(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
  }
  console.log(`${name}=${value}`);
}

async function main() {
  const current = JSON.parse(await readFile(RATES_PATH, "utf8"));
  const official = await fetchOfficialRates();

  if (!official) {
    console.log("No official source implemented yet — nothing to compare.");
    await setOutput("changed", "false");
    return;
  }

  // Shallow compare the numeric fields we care about.
  const diffs = [];
  const check = (path, a, b) => { if (a !== b) diffs.push(`${path}: ${a} → ${b}`); };
  check("attendanceAllowance.lowerWeekly", current.attendanceAllowance.lowerWeekly, official.attendanceAllowance.lowerWeekly);
  check("attendanceAllowance.higherWeekly", current.attendanceAllowance.higherWeekly, official.attendanceAllowance.higherWeekly);
  check("carersAllowance.weekly", current.carersAllowance.weekly, official.carersAllowance.weekly);
  check("pensionCredit.singleGuaranteeWeekly", current.pensionCredit.singleGuaranteeWeekly, official.pensionCredit.singleGuaranteeWeekly);

  if (diffs.length === 0) {
    console.log("Rates are up to date.");
    await setOutput("changed", "false");
    return;
  }

  console.log("Proposed changes (for human verification):\n" + diffs.join("\n"));
  const merged = structuredClone(current);
  Object.assign(merged.attendanceAllowance, official.attendanceAllowance);
  Object.assign(merged.carersAllowance, official.carersAllowance);
  Object.assign(merged.pensionCredit, official.pensionCredit);
  // NB: meta.verified is deliberately NOT updated here — a person sets it on merge.
  await writeFile(RATES_PATH, JSON.stringify(merged, null, 2) + "\n", "utf8");
  await setOutput("changed", "true");
}

main().catch((err) => { console.error(err); process.exit(1); });
