# Relay Tax: states and flows

This document lists every state the prototype covers, for **new** and **returning** users, on both sides: the owner (Sam) and the CPA (Maya). Each scenario opens from a URL (see the last section), so reviewers can jump straight to a state. The product UI never mentions scenarios.

## 1. Owner: lifecycle

```
Discover ──► Set up ──► During the year ──► Year end ──► File ──► Next year (automatic)
(Accounts,   (5 steps,   (meter, reminders,   (1099s,      (CPA files,   (new target from
 notification) ~1 min)    questions, payments)  package)     balance due)  the return just filed)
```

### 1.1 First use

| Moment | Where it appears | What the owner sees | Next step |
|---|---|---|---|
| **Discover** | Accounts → Tax ••2291 row; bell notification; Tax page | "Your Tax account doesn’t know its target." Relay has already found 3 IRS payments this year ($23,400), so the value is shown before any setup. | Set target |
| **Setup 1 · What you get** | Tax › Set Up | Three promises: a target, reminders, and payments found automatically. "Not now" is allowed. | Start |
| **Setup 2 · Last year’s tax** | | Enter line 24, or upload the return (AI reads it; the file is deleted) | Continue |
| **Setup 3 · Two checks** | | AGI over $150K? Full-year return? A live result shows the quarterly target. **First-year branch:** "Your CPA sets this one." | Continue |
| **Setup 4 · Your CPA** | | Invite your CPA (email) · Find a CPA · Skip for now | Continue |
| **Setup 5 · Reminders** | | 14 days before · 3 days before · when you’re short · when a payment is found. All on by default. | Finish → Tax home with toast |
| **Awaiting CPA** (first-year branch) | Tax home | "Waiting for Maya to set your target." Reminders still run. | Message CPA |

### 1.2 During the year (returning)

| State | Trigger | Hero line | Primary action | Secondary |
|---|---|---|---|---|
| **Short** | Tax balance below the quarter target | “You’re $1,650 short for Jan 15.” | Move $1,650 to Tax | See how to pay |
| **Short, and Operating can’t cover it** | Operating balance below the shortfall | “You’re $1,650 short for Jan 15. Operating has $900.” | Move $900 now | See your options (pay what you can, late-payment cost, ask your CPA) |
| **On a plan** | Owner chose to pay part now and the rest later | “Plan: pay $750 by Feb 15.” Estimated cost shown. | Pay Q4 | Change plan |
| **Covered** | Tax balance at or above target | “You’re covered for Jan 15.” | Pay Q4 | Remind me Jan 12 |
| **Paid** | USATAXPYMT found, or the owner marks it paid | “All 2026 payments are done.” Next: the CPA files by Apr 15. | — | April outlook |

These always show on the page:
- **Stepper:** Q1–Q4, then File. Each step has a text status as well as a colour.
- **April outlook:** an AI-written range.
- **With Maya pane:** the package and the owner's to-dos.

### 1.3 Year end and filing (returning)

| State | Hero | Notes |
|---|---|---|
| **1099 season** (Jan) | The 1099s row in "With Maya" reads "Due Feb 1" | 1099 page: "Needs a 1099-NEC" first; "No form needed" collapsed |
| **Package ready** (Feb 1) | Package 100%, shared | Owner can see exactly what the CPA sees |
| **Filed, balance due** (Apr) | “Maya filed your 2026 return. $22,911 is due Apr 15.” That is the balance due plus the Q1 2027 payment, **both due the same day**. | Shows the tax account against the total. Move money, then pay the balance and Q1 separately. |
| **Next year set** | “Your 2027 target is set: $11,671 a quarter.” | 110%, because 2026 AGI passed $150K. Explained, and the CPA can change it. |

### 1.4 Year 2 (returning, steady state)
- The hero shows the next 2027 quarter, covered.
- The stepper starts fresh for 2027.
- No setup again.
- Target history shows how each target came about.

### 1.5 Owner without a CPA

| Where | State |
|---|---|
| With Maya pane → **Your CPA** | "Add your CPA" (invite by email) or "Find a CPA" |
| Invite sent | "Invite sent to maya@… · Pending" |
| Package | “Not shared yet.” The owner can still download everything. |

### 1.6 Recurring touchpoints (notifications)

Each one can be switched on or off in the notifications panel.

| Notification | When |
|---|---|
| Payment due | 14 and 3 days before each due date |
| Short | When the Tax account falls below target, at most once a week |
| Payment found | When USATAXPYMT posts |
| CPA activity | When the CPA changes the target or asks a question |
| April outlook | When the estimate moves by more than $2,000 |

### 1.6b Tax · Documents and Conversation (the shared space)

The Tax page has three DS tabs: **Overview · Documents · Conversation**, the same set the CPA sees on the client page. The CPA is named in the page subtitle. There is no list column, because an owner has one CPA.

| State | Owner (`#tax/documents`, `#tax/conversation`) | CPA (`#portal/ortiz/documents`) |
|---|---|---|
| No CPA | Documents: a “Not shared with a CPA yet” banner plus the package. Conversation: empty state with Invite or Find a CPA. | — |
| Invite pending | “Waiting for your CPA to accept”, with Resend | — |
| Intro requested | Documents banner “Intro requested with …”. Conversation has a firm switcher when there are 2 or more firms. | — |
| Live | **Documents:** Requested by Maya (Upload), the 2026 package built by Relay (live), Added by you (Add files). **Conversation.** | **Overview · Documents · Conversation.** Request a document; Remind. |
| Request open | Nav count, plus a pane to-do and a notification | “Waiting on Sam” |
| Request fulfilled | “Added” with the file name; the count drops | “Added” |
| Share | “Share with Maya” files an item into Documents; “Open in Shared” | Appears in Documents |

### 1.6c Document requests (CPA → owner)

| State | Owner sees | CPA sees |
|---|---|---|
| **open** | “Needs you”, a due date, **Upload** and **Can’t provide**; a to-do; a notification | “Waiting on Sam”; Manage: Remind (once a day), Edit, Cancel |
| **review** | “Sent to Maya” | “Ready to review” (Clients count, row badge); **Accept** or **Ask for changes** |
| **changes** | “Changes requested” with Maya’s note; **Upload again** | “Changes asked” |
| **cant** | “Can’t provide” with the reason | “Sam can’t provide”; **Close request** or **Ask again** |
| **done / closed / cancelled** | Accepted / Closed (cancelled ones disappear) | Accepted / Closed / Cancelled |

**Two ways to respond:**
- **Upload a file**, for statements, forms and receipts.
- **Fill in a few fields**, for numbers or short answers, with no file. Maya picks the response type and defines up to 4 fields: Number (with a unit), Amount ($), Text or Date. Presets include home office square footage (which shows the office's share of the home live), health insurance premiums and retirement contributions.

The owner's button reads **Answer** instead of **Upload**. The CPA reviews the answers in the same panel (Accept or Ask for changes).

### 1.6d Contractors and W-9s (owner → contractor)

| State | What happens |
|---|---|
| **Found from payments** | A payee paid from Relay appears with its total and every payment. Passing $2,000 triggers a notification. |
| **Possible duplicate** | Two payees paid into the same bank account show a banner: Merge or Keep separate |
| **Added by you** | Someone paid outside Relay (bank, check, cash count; PayPal/Venmo and card go on a 1099-K) |
| **Not a contractor** | The owner picks a reason; the payee moves to No form needed; the CPA sees why; Put back on the list undoes it |
| **W-9 missing → requested → received** | The request goes to the contractor’s email (from Contacts, or added). They fill it in online with no Relay account. Business type comes from the W-9. |

### 1.6e Closing the year (CPA → Relay → owner)

| State | CPA (`?s=readytofile#portal/ortiz`) | Owner |
|---|---|---|
| **Ready to file** | Banner “Package complete. Ready to file.” → **Record filed return** (filed date, line 24, line 11b; a live preview of balance due or refund, and the 2027 target at 100% or 110%) | Package 100% |
| **Filed** | Banner “2026 return filed”; the target tile shows the 2027 target | Hero “Maya filed your 2026 return. $X is due Apr 15”; target history gains the 2027 entry; notification |

### 1.6f Business type

| Type | Setup | Tax page | CPA |
|---|---|---|---|
| Sole owner / single-member LLC | Full flow | Relay safe-harbor target | Relay target, or her own |
| S-corp (`?s=scorp`) | Withholding field + **Connect payroll** (Gusto) → target = safe harbor − payroll withholding, ÷ 4 | Source line: “Safe harbor minus $14,400 your payroll withholds (Gusto)”; moving money notes it’s a shareholder distribution | Fernwood: “S-corp: payroll counts toward the target” |
| Partnership / multi-member LLC (`?s=partner`) | Share of profits (K-1) + personal target from your own return | Partners card: you (target, status), other partners (status only), Invite a partner; meter reads “Your share · Tax ••2291” | Kestrel: partners table (set aside, target, Jan 15 status, Change per partner) |

### 1.6g State estimated tax (Massachusetts)
- **Why Massachusetts:** Ortiz Studio is in Boston, MA; the real product reads the state from the business address. States with no personal income tax (for example, Texas or Florida) show no state line.
- The target covers **IRS + Massachusetts** for the next due date. The hero meter reads “$7,600 of $9,250 for Jan 15”, with the split “IRS $7,800 · Massachusetts $1,450” under the bar.
- **Pay:** pick IRS (Direct Pay, 1040-ES) or Massachusetts (MassTaxConnect, Form 1-ES). It defaults to whichever is unpaid.
- **Stepper:** a quarter is done only when both payments are found (“Both paid Apr 14”, or “IRS paid · MA due”).
- **No state target yet** (`?s=nocpa`, new users): a “Massachusetts estimated tax · Not set” card with a quarterly amount field. The amount comes from the 2025 MA return or the CPA.

### 1.6h Your CPA (`#tax/cpa`)

| State | What the owner sees |
|---|---|
| Linked | Can see, Can do (with the **Change your target** checkbox), Can never, Recent activity, **Switch CPA**, **Remove access** |
| Target changes off | CPA tile: “Sam manages his own target” (no Change target button) |
| Switching | Banner “Switching to …”: the current CPA keeps access until the new one accepts; Cancel switch, Resend |
| Removed | Banner “You removed Maya Chen’s access”; the conversation becomes read-only; the CPA sees “Sam Ortiz removed your access”, and the client leaves her list |
| None / invited | Invite or Find a CPA / Resend or Cancel invite |

### 1.6i Seasonal income (annualized method)
- **CPA, Juno Photo** (`#portal/juno`): an AI card showing the 2026 profit share by IRS period, then **Plan 2027 by season**. The panel lists four payments that follow cumulative income, with the same yearly total as the safe harbor, confirmed on Form 2210 Schedule AI at filing. **Use this schedule** posts the amounts to the client.
- **Owner:** “See your options” → **My income comes in seasons** opens Conversation with an “Uneven income” token.

### 1.7 Quick questions

| State | View |
|---|---|
| Questions open | One at a time, "1 of 4". Answer it, or "Ask me later". |
| All answered | "You’re all caught up. We’ll ask when something new comes in." |
| Returning with 0 open | The same caught-up state, with a link back to Tax |
| New batch arrives | After the owner clears a batch and comes back to Tax, the next week’s questions arrive (3 in the demo): a notification, a neutral toast, and the to-do “Answer 3 questions” |
| Enough for today | At most 5 per visit. Past that: “That’s enough for today · N questions can wait.” The to-do and header say “N can wait”. |
| Copy | Counts are computed (“1 question”, “4 questions”). No time estimates; the to-do names what’s asked about: “Apple Store, Delta Air Lines and 2 more”. |

## 2. CPA (Maya): lifecycle

| State | Where | What she sees |
|---|---|---|
| **Invited** (new) | Partner Portal → Clients | Banner: "Sam Ortiz invited you to Ortiz Studio" with what she'll be able to see and do · Accept / Decline |
| **Client list** (returning) | Clients | KPIs, then a table with checkboxes. Bulk actions: **Remind** selected clients and **Download** their packages. |
| **Client detail** | Ortiz Studio | Summary row (Q4 status, target, April outlook), then payments, then the package grouped by status |
| **Change target** | Side panel | Federal target, state (MA) target, note to the owner, **target history** |

## 3. Cross-cutting rules
- **Calm tone:** the warning colour for short, never critical. Every state has exactly one primary action.
- **AI content:** the magic colour marks AI only on the small eyebrow (“Relay estimate”) and sparkle icons, plus the DS magic Badge. Values, ranges and body text stay in the default text colours.
- **Disclaimer:** one line, "Estimates, not tax advice. Your CPA has the final say.", in the hero footer and the how-it-works panel.
- **Accessibility:** status never relies on colour alone (icon plus text). Progress bars carry text equivalents.

## 4. Scenario URLs

Base: `https://junaidahmrana.github.io/relay-tax/prototype/`

| Scenario | URL |
|---|---|
| New user: discover and set up | `?s=new#accounts` |
| Returning, short (default) | `?s=short#tax` |
| Short, and Operating can’t cover it | `?s=cantcover#tax` |
| Covered | `?s=covered#tax` |
| All 2026 payments done | `?s=paid#tax` |
| First year, waiting for the CPA | `?s=firstyear#tax` |
| No CPA yet | `?s=nocpa#tax` |
| April: filed, balance due plus Q1 2027 | `?s=april#tax` |
| Year 2, steady state | `?s=year2#tax` |
| CPA, new invite | `?s=cpanew#portal` |
| CPA, returning | `?s=short#portal` |
| Owner documents | `?s=short#tax/documents` |
| Owner conversation | `?s=short#tax/conversation` |
| CPA client documents | `?s=short#portal/ortiz/documents` |
| CPA inbox | `?s=short#portal/messages` |
| CPA records the filed return | `?s=readytofile#portal/ortiz` |
| S-corp owner (payroll-aware target) | `?s=scorp#tax` |
| Partner (personal target, partners card) | `?s=partner#tax` |
| Your CPA (access, switch, remove) | `?s=short#tax/cpa` |
| No Massachusetts target yet | `?s=nocpa#tax` |
| Seasonal plan (CPA) | `?s=short#portal/juno` |
| Partnership client (CPA) | `?s=short#portal/kestrel` |
| Other clients (summary, change target) | `?s=short#portal/bright`, `#portal/fernwood` |
| Contacts | `?s=short#contacts` |
| Owner 1099s (duplicate, W-9 requests) | `?s=short#tax/1099` |
| CPA reviews an upload | `?s=short#portal/ortiz/documents`, then Review on the mileage log |
