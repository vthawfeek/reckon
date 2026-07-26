---
description: Return the working tree to `basic-v1` — the frozen basic app, before any AI features
allowed-tools: Bash(git status:*), Bash(git stash:*), Bash(git diff:*), Bash(git log:*), Bash(git checkout:*), Bash(git tag:*), Bash(git rev-parse:*), Bash(git clean:*), Read
---

Return this repo to the **`basic-v1`** freeze point: the working app as it stood on
26 July 2026, before any AI features were added.

`basic-v1` is an annotated tag on `main` (resolve it with `git rev-parse basic-v1^{commit}`
rather than assuming a SHA). It contains the rules engine, the voice questionnaire, the
evidence-led results page, the ordered plan and the PDF report — everything that works
with no API key, no backend and no network.

## Do this

1. **Show what would be lost.** Run `git status --short` and
   `git diff --stat basic-v1 -- .` (exclude untracked media). Report to the user, in plain
   terms, which files differ from the freeze point and roughly how much has changed.
   If nothing differs, say so and stop — there is nothing to reset.

2. **Confirm before touching anything.** This is destructive to uncommitted work, so ask
   the user to confirm unless they clearly already asked for the reset to just happen
   (e.g. "/basic_reset, no need to check"). Name the specific files at risk.

3. **Preserve, don't destroy.** Anything uncommitted goes into a stash first, never
   `git checkout -f` over the top of it:

   ```
   git stash push -u -m "pre-basic_reset $(date +%Y-%m-%dT%H-%M)"
   ```

   Tell the user the stash name and that `git stash pop` brings it back. If the stash
   command reports nothing to save, carry on.

4. **Restore the tracked files:**

   ```
   git checkout basic-v1 -- .
   ```

   This restores content without moving `HEAD`, so the branch and its history are
   untouched and any AI-feature commits remain on their branch. Do **not** run
   `git reset --hard`, and do **not** delete branches or tags.

5. **Remove files the freeze point never had.** Anything added since (for example an
   `api/` directory or a new doc) survives step 4 because it is untracked *at that tag*
   but tracked now. List them with
   `git diff --name-only --diff-filter=A basic-v1 -- .` and remove only those, after
   naming them to the user. Never touch `demo/` — the video is large, untracked and not
   reproducible.

6. **Verify and report.** `git status --short` should show only intentional differences.
   Confirm `app/reckon.html` matches the tag with
   `git diff --quiet basic-v1 -- app/reckon.html && echo "app matches basic-v1"`.
   Tell the user plainly what was restored, what was stashed, and what was removed.

## Guardrails

- Never use `--force`, `git reset --hard`, or `git clean` without naming the exact files
  first and getting agreement.
- Never delete or move the `basic-v1` tag. It is the only anchor back to this state.
- If the user is mid-conversation about AI work, point out that resetting discards it and
  check they mean to — the AI work usually lives on a branch, so switching branches may be
  what they actually want instead.
