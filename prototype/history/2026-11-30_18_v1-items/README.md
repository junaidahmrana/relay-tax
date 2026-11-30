# 2026-11-30 · 18 · v1 items: CPA access, state tax, S-corps, partnerships, seasonal income

- **Before:** `before/` (federal-only hero, S-corp and partnership boundaries, setup handing the target to the CPA) and `before-source/`
- **After:** `after/` (19 screenshots: 13 desktop, 6 mobile) and `after-source/` (including STATES.md and the README)
- **Decisions:** T-035 to T-039. T-035 supersedes the scope boundary in T-031.

## Feedback (Junaid)
Do all five v1 items, and run every check we’ve done before on them: dead ends, design system, visual hierarchy and layout.

## What was built

| # | Item | Owner | CPA |
|---|---|---|---|
| 1 | **CPA access** | `#tax/cpa`: what Maya can see, can do (DS Checkbox for “change your target”), can never do, and recent activity. **Switch CPA**: the current CPA keeps access until the new one accepts (banner, Cancel, Resend). **Remove access**: a confirm modal spells out what happens; the conversation becomes read-only, the target returns to safe harbor. The pane gets **Manage access**. | Target tile shows “Sam manages his own target” when the permission is off. On removal: a banner “Sam Ortiz removed your access”, the client leaves the list, and the old URL redirects. |
| 2 | **State estimated tax** | The target covers IRS + Massachusetts: “$7,600 of $9,250 for Jan 15”, with the split under the bar. Pay offers IRS (Direct Pay) or Massachusetts (MassTaxConnect, Form 1-ES), defaulting to the unpaid one. The stepper needs both (“Both paid”, “IRS paid · MA due”). With no state target, a “Not set” card with an inline field. | Set-aside tile reads “of $9,250 with MA”; the payments card adds “Massachusetts: 3 of 4 paid”. |
| 3 | **S-corps** | Setup: a withholding field plus **Connect payroll** (Gusto) → target = (safe harbor − withholding) ÷ 4. Hero source line names the payroll amount; “Why this number” explains withholding counts as paid evenly; moving money notes it’s a shareholder distribution. | Fernwood banner: “S-corp: payroll counts toward the target.” |
| 4 | **Partnerships** | Setup: share of profits plus a personal target from your own return. Partners card: you (target, status), others (status only), **Invite a partner** (email, share, what they can and can’t see). The meter reads “Your share · Tax ••2291”. | Kestrel: partners table (set aside, target, Jan 15 status) with **Change** per partner; the client totals update. |
| 5 | **Seasonal income** | “See your options” → **My income comes in seasons** opens Conversation with an “Uneven income” token. | Juno: AI card with the 2026 profit share per IRS period (bars scaled to the largest). **Plan 2027 by season** panel: four payments following cumulative income, same $15,600 yearly total, confirmed on Form 2210 Schedule AI at filing. **Use this schedule** posts the amounts to Jordan. |

## Balances
- The Tax account now holds both payments, so demo balances rise by the Massachusetts quarter. The headline numbers stay the same: short is still $1,650, covered is still covered.
- Changes: short $6,150 → $7,600; covered $8,020 → $9,470; year 2 $11,900 → $13,400.

## Checks run on everything new

| Check | Result |
|---|---|
| **Dead ends** | A script matched every `data-*` action to a handler: none missing (`data-selected` is the DS card state). Found and fixed the invite copy pointing at “Team”, a page that doesn’t exist; it now points to Tax › Your CPA. Every new modal has Cancel and a result. Remove, switch and invite all have a way back (Cancel switch, Cancel invite, invite again). |
| **Design system** | Only DS components: Card, Table + cells, Banner, Badge, Button (including `critical`), Checkbox (no invented switch), Modal, Side Panel, Input with leading or trailing slots. No raw colours. Season bars use `evergreen-600`, the first DS data colour; magic only on the AI eyebrow. |
| **Validation** | Inline errors for the state amount, switch email, partner email and the CPA federal target. The last two toast-only validations (invite client, federal target) were converted. |
| **Hierarchy** | The hero keeps one large element. The state split is body-sm subtle, below the bar. The CPA access page has one destructive action, last, with a confirm. |
| **Layout** | Fixed while verifying: the stepper meta wrapping, agency radio labels wrapping, the state-card button aligned to the helper text, a green check showing on a turned-off permission, flat season bars, and the crushed plan table. Content pages are full width (T-026). |
| **Mobile (375px)** | Hero with split, CPA access, state card, Kestrel table, Juno season card, partners card: no horizontal scroll. |
| **Regression** | Year 2, ready-to-file, April, all paid, Accounts, Clients list, first year and CPA invite all still read correctly with Massachusetts included. |
| **Guided review** | 29 steps, all verified (targets and actions). Added: S-corps (7), Partners (8), State tax (10), Your CPA (19), Seasonal (26, replacing the S-corp boundary step). The launcher says about 9 minutes. |

## Still out of scope
- states other than Massachusetts
- real payroll providers (Gusto is simulated)
- the other partner’s own view
- filing the forms
