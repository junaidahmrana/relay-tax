# 2026-11-29 · 02 · Full states and layout rework

This change implements everything in `../../../review-2026-11-29.md`: product gaps P1–P9 and layout fixes L1–L11. It also designs every state for new and returning users on both sides (owner and CPA). The full state map is in `../../STATES.md`.

- **Before:** `before/` (6 screenshots, the post-copy-pass state) and `before-source/`
- **After:** `after/` (28 screenshots) and `after-source/`
- **Decisions:** T-010 to T-014 in `../../../DECISIONS.md`

## What changed

### Product (P-items)

| # | Before | After | Screens |
|---|---|---|---|
| P1 | The prototype opened with a target already set | An entry point on **Accounts** (Tax row plus banner) and a bell notification. The **first-run** Tax page shows the 3 IRS payments Relay already found. A **5-step setup** includes a validation error, upload, live result, a first-year branch, the CPA step and reminder preferences. | 02–08 |
| P2 | No notifications | A bell with an unread count, and a notifications panel with 6 reminder toggles. Notifications are tailored to each state. | 21 |
| P3 | The only option was "Move $1,650" | **If You Can’t Cover It All:** move what you have, then pay the rest by Feb 15 (~$4) or in April (~$13), or ask Maya. Choosing one creates an **On a plan** state, and later a **Pay the rest** state. | 09–11 |
| P4 | The year never closed | **April:** the filed return plus Q1 2027 are due the same day ($22,911). Move and pay both, and **2026 closes**. The 2027 target is set automatically at 110%, because AGI passed $150K. **Year 2** is the steady state. | 12–14 |
| P5 | No history and no disclaimer | A **Why This Number** panel with target history, plus a disclaimer line in every hero and panel | 22, 27 |
| P6 | The CPA side was a single client screen | **Invite → accept → first-visit banner.** Clients list with **checkboxes and bulk actions** (Remind, Download), plus "Remind 2 short". | 23–26 |
| P7 | State tax was a dead end | The CPA sets a **Massachusetts target** in the Change Target panel, and it shows on the client summary | 25 |
| P8 | Plan tier undecided | Logged as T-014 (a recommendation, not built) | — |
| P9 | Status relied on colour alone | The stepper uses an icon **and** text for every status. Progress bars carry aria labels. | 01 |

### Layout (L-items)

| # | Fix |
|---|---|
| L1 | One focal point. The AI card is a standard Card, with magic colour only on the eyebrow and range. |
| L2 | The meter leads: "$6,150 of $7,800 target", a progress bar, then "$1,650 to go", then the action. |
| L3 | The hero side list and the 16-month timeline are gone. A **5-step stepper** (Q1–Q4, then File) is the single payment record. |
| L4 | A single **Your CPA** card in the pane. "Share with Maya" is removed from the page header. |
| L5 | Telegraph **PageLayout with an end pane** (340px): main task on the left, CPA and to-dos on the right. It stacks below 1100px. |
| L6 | Setup and Quick Questions use **PageLayout sm (600)**. Questions are **one at a time**, "1 of 4", with "Ask me later" and an answered list. |
| L7 | Package grouped into Needs you, In progress, then Ready (collapsed). 1099s split into "Needs a 1099-NEC" and "No form needed" (collapsed). |
| L8 | DS **breadcrumbs** replace the repeated "TAX" eyebrow and the back arrows. |
| L9 | Card titles use one style (label-lg). heading-md is reserved for the hero line, heading-lg for the page title. |
| L10 | CPA client page: a **summary row** (payment, target, outlook) at the top. Change Target opens a **Side Panel (md)** with history. |
| L11 | The timeline is replaced by the stepper. On mobile it becomes a vertical list. |

### New states found while building
- **Building up:** when a due date is more than 60 days away, a gap is shown calmly as "$X to set aside by …" instead of "short". Found after closing the year, where the next quarter was 74 days away.
- **First year with no CPA, or with an invite pending:** the copy and actions change to suit (Find a CPA, Resend invite).

## Verified in the browser
- Every scenario in STATES.md §4 renders, and the console shows no errors.
- The main flows were clicked through:
  - setup (including the validation error)
  - can’t cover → plan
  - April → close → 2027
  - questions queue → caught up
  - CPA invite → accept → change target → the owner sees the new target and history
  - bulk select
- Mobile (375px): no horizontal scroll, and the stepper stacks vertically.
- A bug was fixed during testing: in the first-year state, the next quarter pointed at a past date.
