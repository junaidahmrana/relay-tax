# Relay Tax: "Relay does the year. Your CPA signs."

Open-call submission for Relay (closes Dec 20, 2026). It answers the form question: *What problem might a small business owner face, and how would you solve it?*

**Live prototype: [https://junaidahmrana.github.io/relay-tax/prototype/](https://junaidahmrana.github.io/relay-tax/prototype/)**. Opens in any browser; nothing to install.

## Business model
**Relay Tax is included with Relay at no extra cost.** The partner-firm directory is free for firms.
- **For Relay:** retention and deposits. The Tax account holds money all year, and owners who trust Relay with taxes are less likely to switch banks.
- **For partner firms:** clients arrive organized, which cuts their cost per return. That’s why they join, not referral fees.
- **For owners:** nothing new to buy, and no conflict of interest in the target Relay shows.

This is still a hypothesis. The research plan should test whether the Tax account measurably raises deposits and retention.

| Path | What it is |
|---|---|
| `prototype/` | Clickable prototype built on Relay’s Telegraph design system. `STATES.md` maps every state; `history/` keeps a before/after record of every change |
| `docs/research/synthesis.md` | Insights I1–I8, personas (Sam, Maya, Jordan), tax-year journey, open questions |
| `docs/research/interview-guides.md` | Owner and CPA interview guides |
| `docs/strategy.md` | Outcome, north star metric, two-sided JTBD, opportunity tree, value proposition, positioning, principles, hypotheses, roadmap |
| `docs/DECISIONS.md` | Append-only decision log |
| `docs/review-2026-11-29.md` | Product and layout review (P1–P9, L1–L11), since implemented |
| `design-system/` | The Telegraph tokens and components the prototype uses, recreated for prototyping. `relay-ds-map.md` documents the rules followed |

## Run it locally (optional)
From the repo root, run `python3 -m http.server 4173`, then open `http://localhost:4173/prototype/`. Every state has its own URL; see `prototype/STATES.md`.

Telegraph’s licensed typefaces (Basis Grotesque, Radion) aren’t included in this public repo. The prototype falls back to the closest free fonts (Instrument Sans, Familjen Grotesk), so type looks slightly different from production Relay.

## Guided review (recommended for reviewers)
Open **[https://junaidahmrana.github.io/relay-tax/prototype/](https://junaidahmrana.github.io/relay-tax/prototype/)**. A pulsing card at the bottom right invites you to **Start the review**: 30 steps, built on Telegraph’s ContextMessage.
- Step 1, **Meet Sam and Maya**, sets the context: who, where (Boston, MA), the date, the rules and that the data is made up. The info button on every step brings it back.
- Two sides: **Business owner** (23 steps, including the intro) then **CPA** (7). Switch sides from the top of the card at any time; “All steps” jumps to any step, grouped by side and chapter.
- Each step points at part of the screen and states the problem it solves and how Relay solves it.
- “Show me” performs the step’s action.
- Keys: ← →, and Esc to minimise.
- “Not now” folds the card into a small bar you can resume any time.
- Deep link to a step with `?tour=N`.

## Demo script (manual)
1. **New user** (`?s=new#accounts`):
   - The Tax row says “Set a target”, and a banner says Relay found 3 IRS payments.
   - Click **Set target** and go through the 5 steps: try Continue with an empty field to see the error, then Upload return, invite your CPA, and choose reminders.
   - You land on Tax: “You’re $1,650 short for Jan 15.”
2. **Returning, short** (`?s=short#tax`):
   - The meter, the stepper and the April outlook.
   - **Move $1,650 to Tax** (and save 22%), then **Pay Q4**: the payment is found and the stepper updates.
   - **Why this number** shows the target history.
3. **Can’t cover it** (`?s=cantcover#tax`): **See your options** → pay $900 now and $750 by Feb 15 (~$4) → **On a plan**.
4. **Quick questions** (from the pane): one at a time, then “You’re all caught up.”
5. **1099s and Package**: grouped by what needs you, plus the data-portability promise.
6. **April** (`?s=april#tax`):
   - $22,911 due Apr 15: the 2026 balance due plus the first 2027 payment.
   - Move the money, then **Pay both**.
   - **2026 closes** and the 2027 target is set automatically.
7. **CPA, new** (`?s=cpanew#portal`):
   - Accept Sam’s invite, then the first-visit banner.
   - **Change target**: federal $9,200, Massachusetts and a note.
   - Bulk-select clients.
   - Switch back to Sam: the target now reads “Set by Maya Chen, CPA”, with the history.

All business data is fictional.

## Scope
v1 covers:
- **Sole owners and single-member LLCs** (Schedule C).
- **S-corp owners:** payroll withholding counts toward the safe harbor; payroll is connected, or the amount is typed in.
- **Partnerships:** a personal target per partner, private shares of the Tax account, and invites.
- **Massachusetts estimated tax**, alongside the IRS.

Owners can see and limit what their CPA does, switch CPAs, or remove access. CPAs can time payments to seasonal income with the annualized method, which the CPA confirms at filing.

**Still out of scope:** states other than Massachusetts (same pattern, different agency and due dates), payroll providers other than the simulated Gusto connection, and filing the forms themselves (the CPA files).


