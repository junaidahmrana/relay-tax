# 2026-11-30 · 06 · The guided review waits to be invited

- **Before:** `before-source/`. The review only appeared with `?tour=1`, and it started straight at step 1.
- **After:** `after/` (4 screenshots) and `after-source/`
- **Decision:** T-020

## Change (Junaid’s request)
The review no longer starts on its own. Opening the prototype shows an invitation card at the bottom right:
- It is a DS **ContextMessage** (sm), with the DS **pulse dot** on its corner to draw the eye.
- **For reviewers** badge, the title “Take the guided review”, and the line “17 steps, about 5 minutes…”.
- **Start the review** opens step 1. Every step from there guides the reviewer as before.
- **Not now** (or ×) folds it to a small “Guided review · 5 min · Start” bar for the rest of the session, so it never blocks the product.
- **Exiting the review** returns to the same folded bar, so it can be resumed any time.
- `?tour=N` still deep-links straight into a step.

## Verified
- Fresh load: the invitation card appears with the pulse dot.
- Not now: it folds to the bar, and the bar persists across pages.
- Start: opens step 1 (new user, Accounts).
- Exit: returns to the folded bar.
- No console errors.
- Note: during testing the browser once served a cached page with the old script. A reload fixed it, and the asset version numbers are bumped.
