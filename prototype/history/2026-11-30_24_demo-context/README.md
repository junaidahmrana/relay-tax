# 2026-11-30 · 24 · Demo context first; say where Massachusetts comes from

- **Before:** `before/` and `before-source/`
- **After:** `after/` (step 1, context from the info button, mobile) and `after-source/`
- **Decision:** T-045

## Feedback (Junaid)
Why is it showing Massachusetts estimated tax? Should there be an assumptions screen before the guided review starts? (Build both.)

## Why Massachusetts
Sam Ortiz runs Ortiz Studio in Boston, so Massachusetts estimated tax applies. Nothing on screen said so.

## What changed

| Area | Before | After |
|---|---|---|
| Guided review step 1 | Started straight on “Nobody owns the 11 months” | **“Before you start · Meet Sam and Maya”**: one line on what the review is, then five facts. Primary action **Start as Sam**. |
| The five facts | — | **Sam Ortiz:** owner of Ortiz Studio LLC, Boston, MA; single-member LLC, Schedule C. **Maya Chen, CPA:** Northside Tax Co., files his return. **Today:** Nov 29, 2026, with Q4 due Jan 15; some steps jump to other moments. **The rules:** IRS safe harbor; Massachusetts because Sam is based there. **The data:** made up; estimates, not tax advice; no money moves. |
| Every other step | — | An **info** IconButton (“Demo context”) swaps the card body to the same facts. “Show me” hides while it’s open; the same button (“Back to this step”) returns. Moving to another step closes it. |
| Product: Massachusetts card | “Massachusetts has its own quarterly payments…” | “**Ortiz Studio is in Boston, MA, so** Massachusetts has its own quarterly payments…” |
| Product: Why this number | “Plus Massachusetts: $1,450 a quarter, set by Maya.” | “Plus Massachusetts, **because Ortiz Studio is in Boston**: $1,450 a quarter, set by Maya.” |
| Product: hero split | “Massachusetts $1,450” | Same text, plus a title and screen-reader text: “Ortiz Studio is in Boston, MA” |
| Launcher / README / STATES | 22 owner steps | 23 owner steps (30 total). STATES notes the state comes from the business address and that states with no income tax show no state line. |

**Design choice:** context is the tour’s first card, not a separate gate screen. It costs no extra click and is reachable from every step.

## Verified
- The launcher Start lands on step 1, and Start as Sam goes to step 2.
- The info button opens and closes the context on step 2.
- All 30 steps resolve their targets and actions.
- The state copy reads correctly in the no-CPA card, Why this number, and the split.
- The context card fits at 375px.
