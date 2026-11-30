# 2026-11-30 · 20 · CPA overview: equal two-card grid

- **Before:** `before/` (the 1.3 : 1 split; then halves with an empty gap) and `before-source/`
- **After:** `after/` (1440, 1300, mobile) and `after-source/`
- **Decision:** T-041

## Feedback (Junaid)
The grid between “2026 package” and “2026 estimated payments” isn’t half and half. It looks bad.

## Diagnosis (measured at 1440)
- **Unequal split:** the grid was `1.3fr 1fr`, so the cards were **608px and 468px**.
- **Seam off the KPI grid:** the KPI row above is three equal 353px columns, so the split fell mid-tile on the second one.
- **Footer not pinned:** the payments footer floated under its table. `p.sub`’s top margin outranked `margin-top: auto`.
- **Empty card:** once the halves were equal, the payments card (4 rows) left a tall empty block next to the package (7 rows).
- **Mobile:** both tables scrolled sideways and hid Status and Amount.

## Fix
- **Grid:** `repeat(2, minmax(0, 1fr))`, so both cards are **538 / 538** (536 with the scrollbar). Still stacks below 1240px.
- **Footers:** `.table-card > .table-card__foot { margin-top: auto }`, so both cards end on the same line.
- **Payment totals:** a DS review list in the payments card shows Paid to the IRS, Paid to Massachusetts, and Due Jan 15 (bold). When everything is paid it shows “Still due for 2026: Nothing”. It fills the gap with information the CPA needs instead of whitespace.
- **Footer copy:** names both sources: “Matched to IRS USATAXPYMT and MA DOR payments.”
- **Mobile:** both tables use the fit-to-width table (`table-card--fit`), so Quarter, Status and Amount all show at 375px.

## Verified
- Short, S-corp and ready-to-file scenarios: equal widths and correct totals.
- 1300px (still two columns, no table overflow) and 1240px (stacked).
- Mobile: no sideways scroll; the tour target (`.kpis`) is unchanged.
