#!/usr/bin/env node
/* Regenerates demo/frames/ from the running app.
 *
 *   npm run dev            (in one terminal)
 *   npm run capture        (in another)
 *
 * Every frame in the reel is a real screenshot of the real app, which is the
 * point: a mockup would let the demo drift away from what actually ships. This
 * drives the app the way a person would, so the frames cannot show a state the
 * app cannot reach.
 *
 * Uses puppeteer-core against the Chrome already on the machine, so there is no
 * 200MB Chromium download in the repo's install.
 */

import { launch } from "puppeteer-core";
import { mkdir, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";

const BASE = process.env.BASE || "http://localhost:3000";
const OUT = new URL("../demo/frames/", import.meta.url).pathname.replace(/^\//, "");
const SCALE = 2;
const VIEW = { width: 560, height: 940, deviceScaleFactor: SCALE };

const CHROME = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].find((p) => existsSync(p));

if (!CHROME) { console.error("No Chrome or Edge found."); process.exit(1); }

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await launch({
    executablePath: CHROME,
    headless: "shell",
    args: ["--force-color-profile=srgb", "--hide-scrollbars", "--font-render-hinting=none"],
  });
  const page = await browser.newPage();
  await page.setViewport(VIEW);
  // Light theme: the reel is watched on a projector, and the app's light palette
  // is the one the copy and the charts were tuned against.
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);

  const shot = async (name, opts = {}) => {
    await wait(opts.settle || 450);
    await page.screenshot({ path: `${OUT}${name}.png`, fullPage: !!opts.full });
    console.log(`  ${name}.png`);
  };
  const go = async () => {
    await page.goto(`${BASE}/app`, { waitUntil: "networkidle0" });
    await page.evaluate(() => { const b = document.getElementById("vtoggle"); if (b) b.click(); }); // silence TTS
  };

  console.log("capturing:");

  // 1. the welcome screen, with both doors and the four promises
  await go();
  await shot("01-welcome", { full: true });

  // 2. the Overturn: what someone actually said
  await page.click("#door-overturn");
  await page.click("#ot-starters .starter:nth-child(2)");
  await shot("02-overturn-ask", { full: true });

  // 3. the Overturn card: personalised prose around verbatim GOV.UK wording
  await page.click("#ot-go");
  await page.waitForSelector("#ot-card", { timeout: 90000 });
  await shot("03-overturn-card", { full: true });

  // 4-6. the questionnaire, then the result
  await go();
  await page.click("#start");
  await page.waitForSelector("#opts .opt");
  await page.evaluate(() => document.querySelector('[data-rel="mum"]').click());
  await wait(300);
  await shot("04-question");

  // england, then yes to everything that builds a strong case
  await page.evaluate(() => document.querySelector('[data-a="england"]').click());
  for (const a of ["yes", "yes", "yes", "yes", "yes", "yes", "yes", "yes", "yes"]) {
    await wait(220);
    const ok = await page.evaluate((v) => {
      const b = document.querySelector(`#opts .opt[data-a="${v}"]`);
      if (b) { b.click(); return true; } return false;
    }, a);
    if (!ok) break;
  }
  await wait(700);
  await shot("05-reveal", { full: true });

  // 7. the drafted claim, reached from the results page itself
  await page.evaluate(() => { const b = document.getElementById("draft-now"); if (b) b.click(); });
  await page.waitForSelector("#doc", { timeout: 15000 });
  await shot("06-draft", { full: true });

  // 8. the evidence interview
  await page.evaluate(() => { const b = document.getElementById("lfill"); if (b) b.click(); });
  await page.waitForSelector("#iv-said", { timeout: 15000 });
  await page.type("#iv-said", "She gets confused in the afternoons and I have to talk her through washing, it takes about forty minutes. Some nights she's up wandering and I stay over.");
  await shot("07-interview-answer", { full: true });

  // 9. the follow-up question an adviser would ask
  await page.click("#iv-go");
  await page.waitForFunction(() => /\?/.test(document.querySelector("#iv-ask")?.textContent || ""), { timeout: 90000 });
  await shot("08-interview-question", { full: true });

  // 10. the carer's own words, in the draft, under the paragraph they belong to
  await page.click("#iv-done");
  await page.waitForSelector(".doc .mine", { timeout: 15000 });
  await shot("09-draft-filled", { full: true });

  // 11. the card the product turns on: when NOT to claim
  await go();
  await page.click("#start");
  await page.waitForSelector("#opts .opt");
  await page.evaluate(() => document.querySelector('[data-rel="mum"]').click());
  await page.evaluate(() => document.querySelector('[data-a="england"]').click());
  for (let i = 0; i < 9; i++) {
    await wait(220);
    const ok = await page.evaluate(() => {
      const b = document.querySelector('#opts .opt[data-a="yes"]');
      if (b) { b.click(); return true; } return false;
    });
    if (!ok) break;
  }
  await wait(700);
  await page.evaluate(() => document.getElementById("bigamount").click());
  await wait(500);
  await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll(".ent"));
    const ca = cards.find((c) => /Carer’s Allowance \(for the carer\)/.test(c.textContent));
    if (ca) ca.scrollIntoView({ block: "center" });
  });
  await shot("10-carers-warning");

  await browser.close();
  console.log("\nframes in demo/frames/:");
  (await readdir(OUT)).sort().forEach((f) => console.log("  " + f));
}

main().catch((e) => { console.error(e); process.exit(1); });
