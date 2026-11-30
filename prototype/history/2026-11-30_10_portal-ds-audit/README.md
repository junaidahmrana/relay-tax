# 2026-11-30 · 10 · Partner Portal design-system audit

- **Before:** `before/` (6 screens at 1440, plus one mid-fix at 1100) and `before-source/`
- **After:** `after/` (6 screens at 1440, 2 at 1100, 3 on mobile) and `after-source/`
- **Decision:** T-025

## Feedback (Junaid)
Review the Partner Portal screens against the design system (components, spacing, colour and other tokens). There are layout issues.

## What changed

| Area | Before | After (DS reference) |
|---|---|---|
| Clients table | Custom `.tbl` table | DS **Table** in a Card (bleed). Title cell with a 24px Avatar, Text, Badge and Amount cells. Open items is end-aligned. The row is `--interactive`. Scrolls sideways under 1000px instead of crushing the Client column. |
| Bulk actions | Custom dark bar (`fill-inverse`) | The card header switches to “N selected”, with secondary/tertiary xs Buttons (Clear, Download packages, Remind). |
| KPI tiles | Cards with ad-hoc footers (badge, button and text at different offsets) | **§6 KPI tile:** label `label-light-sm` subtle, value `number-bold-3xl`, footer pinned to the bottom, so all three tiles line up. |
| Duplicate $7,800 | The “Jan 15 payment” tile repeated the target | Now shows **In Tax account for Jan 15: $6,150**, “Short $1,650 of $7,800”. The target tile owns $7,800. |
| April outlook | `ai-eyebrow` + `.range` (a different type scale from its neighbours) | Same tile anatomy. Magic colour on the label and value only. Shown as “$9K–$14K” so it never wraps. |
| Client header and tabs | Tabs sat in the body; the gap to the KPIs was uneven | Header and Tabs share one head block (`.tab-head`, same as the owner’s Tax page). Body spacing comes from PageLayout. |
| Package card | `.li` rows on surface-alt inside the card, a “Ready (3)” fold, and three mixed export buttons | DS Table (Title + Badge), open items first. Footer: **Sync to QuickBooks** (secondary) and **Open documents →** (tertiary). CSV/PDF were removed because the header already has “Download a copy”. |
| Payments card | `.tbl`; due dates wrapped; “IRS USATAXPYMT” wrapped | DS Table: Quarter (Title + “Due Apr 15, 2026”), Status badge “Paid Apr 14”, Amount cell. The USATAXPYMT source moved to the card footer. |
| Two-column grid | Cards of uneven height; it went single-column only below 1000px | Equal heights (stretch). Stacks below 1240px, so the payments table is never squeezed beside the sidebar. |
| Documents tab (CPA) | Cards with no spacing between them; “Request a document” and “Download a copy” duplicated the page header; “After Dec…” truncated | The tab panel uses the 16px card stack. The duplicates are removed (the header owns them). The Updated column is 120px. |
| Messages | `PageLayout lg` (centred 1024), so its left edge differed from every other portal page | Full-width PageLayout, like Clients and the client page. On mobile the empty “Choose a conversation” card is gone; the list comes first. |
| Top bar | Firm name shown 3 times (SideNav header, top bar tag, breadcrumb) | Top-bar tag removed. |
| Mobile | Header actions overlapped the title; tables collapsed to one-word columns | Actions wrap under the title. Tables scroll sideways at a 640px minimum. |

## Tokens
- New portal CSS uses only DS tokens: `space-*`, `size-400/1200`, `text-*`, `color-text/icon-magic` and `color-alpha-100`.
- The one raw value is the table `min-width`, a layout breakpoint (the same as the DS’s own raw 1px header padding).
- Removed: `.portal-tag` and `.bulkbar`.

## Verified in the browser
- **1440:** Clients, client Overview, Documents and Conversation, plus Messages.
- **1100:** Clients (the table scrolls) and Overview (the grid stacks).
- **375:** Overview, Clients with 2 selected, Documents and Messages. No horizontal page scroll.
- The owner’s Tax · Documents still renders correctly after the shared class renames (`doc-group` → `table-card`, `tax-head` → `tab-head`).
- Tour step 16 now targets `.clients-card`.
- No console errors.
