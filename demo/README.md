# The demo reel

[`reel.html`](reel.html) is a self-running demo. It runs for **89 seconds**, and every frame
is a real screenshot of the real app rather than a mockup, captured by driving the app the
way a person would. A frame therefore cannot show a state the app cannot actually reach.

It is designed to work **silently**, so all the text is on screen. A judge watching with the
sound off gets the whole argument. Narration is optional.

## Recording it

1. Start the app so the AI features are live: `npm run dev` in one terminal.
2. Open `reel.html` in Chrome.
3. Press **F11** for fullscreen. The stage scales to fit whatever window it is in.
4. Press **Win + Alt + R** to start recording (Windows Game Bar, built in).
5. Click once, or press **SPACE**, to start the reel.
6. When the final frame settles, press **Win + Alt + R** again to stop.

The MP4 lands in `Videos\Captures`. Trim the first second if the click is visible.

If you would rather narrate over it, the on-screen text is the script. Read slightly ahead of
each frame rather than reading it out word for word.

**If a 60-second cap is enforced**, cut scenes `s3` and `s15` from the `TL` array at the
bottom of `reel.html` and shorten `s7`, `s12` and `s14` by a second each. That lands at about
61 seconds and keeps both AI features intact, which is the part worth protecting.

## What it argues, in order

| Time | Beat | Factor |
|---|---|---|
| 0:00 | £24.1bn goes unclaimed every year | why |
| 0:05 | The usual explanation: "the forms are too hard" | why |
| 0:08 | The evidence: 2% say the process. **65% say "I assumed I wouldn't qualify"** | why |
| 0:14 | So a calculator cannot reach them. They never open it | why |
| 0:19 | Reckon starts at the belief. Nothing stored, sourced, dated, free | **trust** |
| 0:24 | You type what they actually said | **AI: Overturn** |
| 0:29 | And it answers her, in words she will hear | **AI: Overturn** |
| 0:36 | **The model never states a rule.** Quotes are spliced in by the server | **trust** |
| 0:43 | Then the questions, one at a time, by voice or tap | product |
| 0:47 | The answer is one number you can press: **£3,988 a year** | **value** |
| 0:52 | It drafts the form, and leaves nine blanks | **AI: evidence** |
| 0:57 | So it asks what an adviser would ask next | **AI: evidence** |
| 1:04 | Your words, checked, never rewritten | **AI: evidence** |
| 1:10 | **The climax:** it tells you when *not* to claim | **trust** |
| 1:17 | One claim we wrote turned out to be false, and is published as refuted | **trust** |
| 1:24 | Tells you the truth, even when the truth is "not yet" | close |

## Frames

`frames/` holds the screenshots. Regenerate them after any UI change:

```bash
npm run dev        # one terminal
npm run capture    # another
```

[`scripts/capture-frames.mjs`](../scripts/capture-frames.mjs) drives the running app with
puppeteer-core against the Chrome already on the machine, so there is no Chromium download.
It clicks through both AI features for real, which means the Overturn card and the filled
draft in the reel are genuine model output rather than staged text.

`07-interview-answer.png` is captured but unused, kept because it is the natural frame to
swap in if the interview beat ever needs two shots rather than one.
