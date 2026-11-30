# 2026-11-30 · 14 · Airtight demo: year-end, scope boundary, every client opens, mobile nav, Contacts

- **Before:** `before/` (only Ortiz opens, no mobile navigation, setup without business type) and `before-source/`
- **After:** `after/` (12 screenshots) and `after-source/` (includes STATES.md and the README)
- **Decisions:** T-030, T-031

## Feedback (Junaid)
From the brainstorm, Junaid chose to make the demo airtight first and then build a complete v1. He asked whether that also solves S-corps and partnerships. Answer: the demo gets an honest boundary; real support is v1.

## What changed

| # | Gap | Now |
|---|---|---|
| 1 | **The year never closed.** “Maya filed your return” happened off-screen, and next year’s target came from nowhere. | New scenario `?s=readytofile` (Mar 2027, package 100%). The client overview shows “Package complete. Ready to file.” → **Record filed return**: filed date, line 24, line 11b, with a live preview of balance due (or refund) and the 2027 target at 100% or 110% (AGI over $150K). On save: a CPA “filed” banner, the 2027 target tile, Sam’s filing hero, a target-history entry and a notification. Verified: $42,440 tax, $186,900 AGI → $11,240 due, $11,671 a quarter. |
| 2 | **S-corps and partnerships silently got the Schedule C math.** | Setup step 3 asks **How is your business taxed?** S-corp or partnership → “Your CPA sets this one”, with the reason (payroll withholding; K-1 shares). Owner `?s=scorp`: “Maya is setting your target”, with reminders and package as usual. CPA client pages for Fernwood (1120-S) and Kestrel (1065): “Relay doesn’t set targets for S-corps/partnerships yet. You do.” |
| 3 | **Only Ortiz Studio opened** in the portal; Bright Lane’s “can we lower Jan 15?” went nowhere | Every client opens to a summary: set-aside, target and package tiles, and the conversation with a composer. **Change target** (a modal with the penalty caution) updates the tile, the client list, and posts Maya’s note into the thread. Messages links each thread to “Open client”. |
| 4 | **No navigation on phones** | A menu IconButton in both top bars opens the SideNav as a drawer, with a scrim. It closes on tap outside, Esc, or navigating. No animation, so it can’t stall. |
| 5 | **The W-9 copy pointed at a Contacts page that didn’t exist** | `#contacts`: payees paid from Relay with email (or “No email yet”), last paid and total; rows open the payee panel. The nav item is live. |
| 6 | **Who pays was unanswered** | README: a scope line, plus an open question with three options and a recommendation, marked as Junaid’s call. |

## Also fixed while verifying
- **S-corp stepper:** an unpaid Q4 showed a green check while the target was unset.
- **Client pages without a thread:** they said “start a conversation from Messages”, which was a dead end. They now show the composer.
- **Target tile labels:** they didn’t update after Maya changed a target, or after filing.
- **Mobile drawer:** its slide-in animation froze at frame 0 in a background tab, so the drawer now appears instantly.

## Guided review: 23 → 25 steps
- **17 · The CPA closes the year** (`readytofile`, “Show me” opens Record filed return)
- **22 · Clear about who it’s for** (Fernwood scope banner, “Show me” opens Change target)

All 25 steps verified: every target and action resolves.

## Not in this pass (v1)
- state estimated taxes
- real S-corp support (payroll withholding) and partnership support (multiple owners)
- revoking CPA access, switching CPAs, and a page showing what the CPA can see
- the annualized income method for seasonal businesses
- the business-model decision
