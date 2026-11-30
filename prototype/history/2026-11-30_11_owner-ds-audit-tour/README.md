# 2026-11-30 · 11 · Owner-side DS audit and a complete guided review

- **Before:** `before/` (10 owner screens at 1440) and `before-source/`
- **After:** `after/` (13 screenshots: desktop, mobile, three new tour steps, a portal regression check) and `after-source/`
- **Decision:** T-026

## Feedback (Junaid)
1. Run the same design-system audit on the main Tax product.
2. Make sure the guided review is complete and isn’t missing anything.

## Owner screens: what changed

| Area | Before | After (DS reference) |
|---|---|---|
| Accounts table | Custom `.tbl` | DS Table: Title, Text, Amount (end-aligned) and Badge cells. The Tax row is interactive, so the whole row opens Tax (or Setup). The status is a plain Badge, not a link wrapped around a badge. |
| 1099s tables | Two custom `.tbl` tables; the page was centred at 880 | DS Tables in Cards, with an Amount cell for “Paid in 2026”. The “Why” column holds text plus a progress bar. Full-width PageLayout like Tax. |
| Find a CPA | PageLayout lg (centred 1024), so its left edge didn’t match | Full width, like the other Tax pages. Setup and Quick Questions stay `sm` (600), which is the DS width for workflows. |
| To-do rows (With Maya pane, Answered list) | Custom `.li` on `surface-alt` with its own radius and padding | DS **Card secondary xs**. `.li` now only lays out icon, text and badge. |
| April breakdown rows | Custom `.split__row` surface | DS Card secondary xs |
| Selectable options (setup radios, 15% / 22% compare) | `surface-alt` background; native radio in raw `evergreen-700` | Card secondary background (`alpha-100`, hover `alpha-200`). Selected = DS Card selected (1px `evergreen-600`). Radio colour = `fill-brand-secondary`, the DS Radio checked colour. |
| Colours | `.num--good` used raw `evergreen-700` | `--color-text-success` |
| Raw values | `1px` / `1.5px` borders; 28 / 32 / 13 / 8 / 2px stepper geometry; 36px icon tiles; inline `width:120px` / `160px` meters; inline link font | `--shape-border-100/200`, `--size-25/100/350/400/450`, `--shape-radius-round`, `.mini-meter`, `.link--sm` |
| Hero spacing | An extra paragraph margin under the due line (most visible for new users) | Removed. Spacing comes only from the hero’s 16px grid gap. |
| Pane link | “Open package” went to a redirect | “Open documents” goes straight to `#tax/documents`. The paid-state button also says “Open documents”. |
| Conversation tab | “Open documents” button duplicated the Documents tab directly above | Removed |
| Mobile tables | Sideways scroll hid Balance and Status | DS rule “only persistent columns on mobile”: Role hides, gutters and cell padding tighten. Accounts and 1099s fit 375px with no horizontal scroll. |
| Dead CSS | `.tbl*` | Removed. No custom table remains. |

## Guided review: 17 → 23 steps

| # | Step | Status |
|---|---|---|
| 4 | **When the rule doesn’t apply** (first-year: the CPA sets the target) | New |
| 7 | **Paying, step by step** (move money, then IRS Direct Pay; “Show me” opens the pay panel) | New |
| 9 | **Relay does the remembering** (reminders and notifications; opens the bell panel) | New |
| 13 | **1099s, already sorted** ($2,000 threshold, W-9 request, card payments go on 1099-K) | New |
| 15 | **Questions sit next to the numbers** (owner Conversation tab) | New |
| 16 | **No CPA? Find one** (partner firms, request an intro) | New |
| 20–22 | CPA steps reordered: client list → client overview → client documents | Reordered |
| 21 | Copy updated to the new KPI tiles (“Set aside, target and outlook”) | Copy |

- The launcher reads the step count from `STEPS.length`, so it can’t go stale. It now says about 7 minutes. README updated.

**Verified:** each of the 23 steps loads in its own frame at its scenario and route. Its spotlight target and “Show me” action both resolve. I clicked through the new steps’ actions (pay panel, notifications, W-9, request intro) and checked the ring aligns once the page settles.

## Not covered by the tour (on purpose)
The Covered and All-paid states (calmer versions of the same hero) and the Change-target panel’s history. They’re reachable from STATES.md and from inside steps 5–6.
