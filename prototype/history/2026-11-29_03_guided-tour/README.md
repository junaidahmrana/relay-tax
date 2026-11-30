# 2026-11-29 · 03 · Guided review (demo stepper)

A 16-step guided journey for reviewers. It only appears when the URL has `?tour=N`, and it sits on an inverse (dark) surface so it can never be mistaken for Relay UI. The product itself stays clean.

- **Before:** `before-source/`. The product UI is unchanged by this work, so there are no before screenshots; see `../2026-11-29_02_states-and-layout/after/`.
- **After:** `after/` (10 screenshots), `after-source/` (adds `tour.js` and `tour.css`)
- **Decision:** T-015

## How it works
- **Each step defines:**
  - the scenario (`?s=`) and route (`#…`)
  - a spotlight target
  - a narration in 3 parts: what you see, **Why it matters** (evidence from the research), and an optional **Try** hint
  - an optional **Show me** button that performs the step’s action
- **Moving between steps:** a step that needs another scenario reloads the page into that scenario. Otherwise it changes routes in place.
- **Spotlight:** a lime ring plus a soft dim on the element being discussed. It is reapplied after every render.
- **Placement:** the panel picks the first corner that doesn’t cover the spotlight. It moves left whenever a modal or side panel is open.
- **Controls:** Back and Next, ← and → keys, Esc to minimise into a pill, × to exit (which removes `?tour`), and “Explore freely” on the last step.
- **Mobile:** the panel becomes a full-width bottom sheet.

## The journey (16 steps)

| # | Chapter | Step |
|---|---|---|
| 1 | The problem | The CPA signs, but nobody owns the other 11 months |
| 2–3 | New user | First run: show value before asking. Setup: 5 steps. |
| 4–7 | Returning user · Trust · AI | Meter; why this number; payments found; AI explains while the formula computes |
| 8 | Hard moments | Can’t cover it |
| 9–10 | Getting ready | Quick questions; the package and portability |
| 11 | Closing the year | April: two payments on the same day |
| 12 | Year 2 | Nothing to set up again |
| 13–15 | The CPA | Invite; status-first client view; bulk actions |
| 16 | Wrap up | North star and next research |

## Verified
- All 16 steps load the right scenario and route, and the spotlight lands on its target.
- “Show me” works on steps 4, 5, 7, 8, 9, 13 and 14.
- Keyboard navigation, minimise and exit all work.
- On mobile, the panel shows as a bottom sheet.

## Bugs found and fixed while building
- The panel covered the setup card’s Start button. Fixed with a 4-corner placement search.
- The keyboard handler crashed on document-level events. Fixed with an optional `closest` call.
