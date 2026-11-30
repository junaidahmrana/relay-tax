# 2026-11-30 · 19 · Guided review: two sides, better controls

- **Before:** `before/` and `before-source/`
- **After:** `after/` (desktop, the CPA side, mobile) and `after-source/`
- **Decision:** T-040

## Feedback (Junaid)
Can the guided review card be better, with controls, or a division between the CPA and the business owner?

## What changed

| Area | Before | After |
|---|---|---|
| Order | One list of 29; CPA steps (year-end, seasonal) mixed into the owner’s story | **Two tracks:** business owner (22) then CPA (7). CPA steps follow her working order: invite → client list → client → documents → close the year → seasonal plan. |
| Division | Only a chapter name in the badge | **Side switch** at the top of the card: “Business owner · 22” and “CPA · 7”. The active side is a `secondary` Button, the other `tertiary-inverse`. Jumps to the first step of that side. On crossing: “Now you’re Maya Chen, Sam’s CPA.” Next on the last owner step reads **“Next: CPA”**. |
| Progress | “Step 7 of 29 · Chapter” | Badge “Chapter · 5 of 22” (per side), plus a segmented progress line for the side (done / current / to come) |
| Controls | Back, Minimise, Show me, Next (text buttons) | Back and Minimise become IconButtons (with labels and titles). New **All steps** opens a DS Menu (floating) grouped by side, with chapter subtitles and a check on the current step; it sizes to the space above the card, or drops below. Show me and Next stay on the right. |
| Keyboard | ← → steps, Esc minimises | Same, plus Esc closes the menu first and Enter picks a step |
| Minimised / launcher | “Guided review · 7 of 29” / “29 short steps…” | “Guided review · Business owner · 9 of 22” / “See it as the business owner (22 steps), then as their CPA (7).” |

## DS notes
- **ToggleGroup** is the natural component for the side switch, but it’s light-only: its unselected labels use `text-default` and would be unreadable on the inverse ContextMessage. So the switch is two DS Buttons (`secondary` and `tertiary-inverse`) with `aria-pressed`.
- **Menu:** DS floating Menu. Its `top: 100%` and fade-in are overridden (anchored above the card, no animation, so it can’t stall in a background tab), the same as the mobile drawer.
- **Colours:** only inverse tokens (`fill-inverse-active`, `text-inverse`, `text-inverse-subtle`). Two raw fallbacks I first reached for didn’t exist in the DS and were replaced.

## Checks
- **All 29 steps:** each lands on its scenario and route, with its target and “Show me” resolving, and the side switch correct (owner 1–22, CPA 23–29).
- **Menu:** opens, jumps (step 19 → `#tax/cpa`), closes on outside click and on Esc.
- **Mobile (375):** the card and menu fit, and the controls wrap to two rows.
- **Console:** no errors.

## Fixed while verifying
- The menu closed the instant it opened, because the outside-click check saw the replaced button. It now uses the event’s original path.
- The menu had zero height (DS Menu body is a flex child), then overflowed the viewport.
