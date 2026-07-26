# The 60-second demo

[`reel.html`](reel.html) is a self-running demo reel. It runs for **59 seconds**, just inside
the one-minute cap, and every frame is a real screenshot of the app rather than a mockup.

It is designed to work **silently**, so all the text is on screen. A judge watching with the
sound off gets the whole argument. Narration is optional.

## Recording it

1. Open `reel.html` in Chrome.
2. Press **F11** for fullscreen. The stage scales to fit whatever window it is in.
3. Press **Win + Alt + R** to start recording (Windows Game Bar, built in).
4. Click once, or press **SPACE**, to start the reel.
5. When the final frame settles, press **Win + Alt + R** again to stop.

The MP4 lands in `Videos\Captures`. Trim the first second if the click is visible.

If you would rather narrate over it, the on-screen text is the script. Read it slightly ahead
of each frame rather than reading it out word for word.

## What it argues, in order

| Time | Beat |
|---|---|
| 0:00 | £24.1bn goes unclaimed every year |
| 0:05 | The usual explanation: "the forms are too hard" |
| 0:09 | The evidence: 2% say the process. **65% say "I assumed I wouldn't qualify"** |
| 0:15 | So a calculator cannot reach them. They never open it |
| 0:20 | Reckon starts at the belief, not the form |
| 0:25 | One plain question at a time, by voice or tap |
| 0:29 | The answer is one number you can press |
| 0:35 | It separates what it can defend from what it can't |
| 0:39 | **The climax:** it tells you when *not* to claim |
| 0:47 | Straight from GOV.UK, and one claim we published as refuted |
| 0:53 | Tells you the truth, even when the truth is "not yet" |

## Frames

`frames/` holds the screenshots, captured at 2x from the live app with headless Chrome.
To regenerate after a UI change, re-run the capture and the reel picks them up automatically.
