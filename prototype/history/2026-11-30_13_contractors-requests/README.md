# 2026-11-30 · 13 · Contractor sourcing and W-9 requests; document-request lifecycle

- **Before:** `before/` and `before-source/`
- **After:** `after/` (18 screenshots, desktop and mobile) and `after-source/`
- **Decisions:** T-028, T-029

## Feedback (Junaid)
1. Contractors just appear in the list. How are they added?
2. How does a CPA request custom documents? Review it.
3. Build both. Think the contractor side through: there is also a request form, so who am I requesting from? And if contractors only come from transactions, how does that work?

## Who requests what from whom

| Request | From → to | Where it's made | How it arrives |
|---|---|---|---|
| **Document request** | CPA (Maya) → owner (Sam) | Portal › client › Documents, or bulk from the Clients list | Notification, Tax nav count, a to-do, and Tax › Documents with Upload / Can’t provide |
| **W-9 request** | Owner (Sam) → contractor (e.g. Kofi) | Tax › 1099s | **Email** with a secure link to fill in Form W-9 online. No Relay account needed. |
| Quick questions | Relay → owner | Tax › Quick Questions | Unchanged |

Every request form now names its recipient in a **To / Goes to** row, so the two flows can’t be confused.

## Contractors: how the list is built

| Source | How | Data it brings |
|---|---|---|
| **Found from payments** | Outgoing ACH, wire and check payments from Relay accounts to payees saved in Contacts, plus card payments (shown, but on a 1099-K) | Name, total, every payment (date, account, amount), and email if the Contact has one |
| **Added by you** | “Add someone paid outside Relay”: name, role, amount, how paid (Zelle/other bank/check, cash, PayPal/Venmo, card), optional email | Counts toward $2,000 only for bank, check or cash |

- **Business type comes only from the W-9.** Until it’s back, the panel says “Known once the W-9 is back”. A W-9 marking a C corporation moves the payee to No form needed.
- **Owner decisions:**
  - **Merge**, when Relay spots two payees paid into the same bank account (Kofi Mensah + K. Mensah Design). This combines totals and fills the missing email.
  - **Keep separate.**
  - **Not a contractor**, with a reason: goods/materials, on payroll, refund, or something else. The CPA sees the reason.
  - **Put back on the list.**
  - **Remove** (for manual additions).
- **Contractor panel:** opens on row click. It shows where the total comes from (the list of payments), email, W-9 status and business type.
- **W-9 request modal:**
  - an email field, prefilled from Contacts (if it’s missing, the owner adds it and it’s saved back)
  - an inline error when the email is empty or invalid
  - what the contractor receives, a privacy note, and the 7-day reminder
- **Status:** Not requested → Requested (date) → Received. Resend is available.
- **Notification:** “Kofi Mensah passed $2,000 this year”, so the owner can request a W-9 in March, not January.
- **Counts:** the pane to-do (“Request 2 W-9s”), the package item note and the CPA’s open items all compute from the same model.

## Document requests: the lifecycle

```
CPA asks ──► open ──► owner uploads ──► review ──► CPA accepts ──► done
               │                          └──► CPA asks for changes ──► changes ──► owner uploads again ──► review
               └──► owner: can’t provide ──► cant ──► CPA closes (closed) or asks again (changes)
CPA can edit or cancel while open; remind once a day (“Reminded today”).
```

| Area | Before | After |
|---|---|---|
| Request modal | Free-text name and note; a toast if empty | **To** row; common document types (with default notes) plus Something else; **due date** (default 2 weeks); inline error; duplicate guard (“Sam already has an open request for this”) |
| Owner options | Upload one file | Upload **several files**; **Can’t provide** with a reason (don’t have it, doesn’t apply), or **I have a question**, which opens Conversation with the request attached as a token |
| CPA after upload | Marked “Added” automatically | **Ready to review**: side panel with files, **Accept** or **Ask for changes** (required note) |
| CPA management | Remind toast only | Side panel: To, asked, due, status, note, files, **history**; Remind (once a day), Edit, Cancel; Close or Ask again after Can’t provide |
| Bulk | — | Clients list bulk bar: **Request a document** to the selected clients (skips one that already has it open) |
| Counts | Owner count only | Owner: Tax nav count, tab count, to-do (“Fix 1 document”, “Add 2 documents”, listing names). CPA: Clients nav count, Documents tab count, “1 to review” badge on the client row |
| Mobile | — | Due and Status columns hide (the action carries the state); Upload / Can’t provide stack |

## Also fixed while verifying
- **DS Banner on mobile:** actions squeezed the text into a one-word column. Heading and actions now each take a full row. This affects every banner (Accounts, 1099s, invites).
- **Contractor panel:** the “From” column was truncated.
- **Owner request actions:** overflowed the card at 1440.

## Guided review
- **Step 13:** the problem is now about who counts and how to reach them. The solution covers payments-based list, duplicates, adding others, and the emailed W-9 link.
- **Step 14:** the solution mentions due dates and Can’t provide.
- **Step 22:** shows the review loop. “Show me” opens the CPA review panel.
- All 23 steps re-verified: every target and action resolves.

## Not built (named, not hidden)
- The contractor’s side of the W-9 link: the external form they fill in.
- Detecting a C corporation from a W-9 automatically (shown as already received for Pixel Print Co.).
- Real file storage. Files in the prototype are names only.
