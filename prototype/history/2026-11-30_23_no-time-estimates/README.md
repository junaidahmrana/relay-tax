# 2026-11-30 · 23 · No time estimates

- **Before:** `before/` and `before-source/`
- **After:** `after/` and `after-source/`
- **Decision:** T-044 (narrows T-043)

## Feedback (Junaid)
What’s the need for time estimates? Remove them entirely, and from the guided review too.

## Removed

| Where | Before | After |
|---|---|---|
| Tax to-do | “Answer 4 questions · About 40 seconds” | “Answer 4 questions · Apple Store, Transfer to Sam Ortiz and 2 more”. It names what’s asked about; over the cap, “5 now · N can wait”. |
| Quick Questions header | “4 questions now · about 40 seconds” | “4 questions” (“N now · M can wait” over the cap) |
| New-batch notification | “… About 30 seconds.” | “New transactions Relay couldn’t sort: Figma, Venmo to K. Lee and 1 more.” |
| Seed notification | “About 40 seconds. Keeps your books ready…” | “Keeps your books ready for Maya.” |
| Setup step 1 | “Takes about a minute. Have your 2025 return handy.” | “Have your 2025 return handy.” |
| Guided review | Launcher “About 9 minutes”, minimised “Guided review · 9 min”, step 3 “Setup takes a minute”, step 2 “A minute of setup…” | No durations. Step 3 is now “One number to set up”; step 2 reads “Setting up now feels worth it.” |
| README | “29 steps, about 9 minutes”; “Demo script (manual, about 4 minutes)” | “29 steps”; “Demo script (manual)” |

**Kept:** Maya’s conversational “when you get a minute”, a dated message in her own voice, not a product estimate.

## Bug fixed while verifying
- **Problem:** a guided-review deep link that already carried the right scenario but no `#route` (for example `?s=new&tour=3`) rewrote the URL without telling the app, so the previous page stayed on screen with no highlight.
- **Fix:** the tour now dispatches `hashchange` after the rewrite. Starting from the launcher was never affected.

## Verified
- A text scan finds no “seconds” or “minute” on the Tax page, the Quick Questions page or the launcher.
- Batch arrival still works (“Answer 3 questions · Figma, Venmo to K. Lee and 1 more”).
- Tour step 3 lands on setup with its highlight; steps 1, 2, 4 and 15 resolve.
