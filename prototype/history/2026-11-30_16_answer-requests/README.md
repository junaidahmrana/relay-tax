# 2026-11-30 · 16 · Requests answered with fields, not only files

- **Before:** `before/` and `before-source/`
- **After:** `after/` (10 screenshots, including mobile) and `after-source/`
- **Decision:** T-033

## Feedback (Junaid)
Required documents should also allow input fields instead of a file, for things like office size.

## What changed

| Area | Before | After |
|---|---|---|
| CPA request modal (now “New Request”) | Document type, note, due date. Always an upload. | Adds **How should Sam respond?**: *Upload a file* or *Fill in a few fields*. Field builder with up to 4 fields, each with a name, a type (Number with unit, Amount ($), Text, Date) and remove/add. Presets choose the right response: home office (Office / Whole home, sq ft), health insurance (amount, insurer), retirement (SEP-IRA, Solo 401(k)). Files stay the default for mileage logs, 1098s, K-1s and receipts. Validation: at least one named field. |
| Owner row | Upload / Can’t provide | **Answer** (or Answer again) / Can’t provide for field requests |
| Owner answer form | — | One DS input per field: $ leading for amounts, unit trailing for numbers, date picker for dates. Inline errors that clear as you type. Home office shows **“Your office is 12.9% of your home”** live, and blocks an office larger than the home. |
| After answering | — | Row sub shows the answers (“Office: 180 sq ft · Whole home: 1,400 sq ft · 12.9% of the home”). Status “Sent to Maya”. |
| CPA review panel | Files only | A **Response** row (the field list), **Answers** with values and the office share, history “Sam answered”. Accept or Ask for changes (which reopens the form prefilled). |
| Notifications and to-dos | “requested a document” | Field requests read “Maya has a quick question” and “Answer 1 request” |
| Data | Home office was an upload | Home office is a field request. The ready-to-file scenario shows it answered and accepted (180 / 1,400 sq ft). |
| Guided review | Step 14 “Show me” uploaded a file | Opens the Answer form. The solution copy covers both response types. |

## Also fixed while verifying
- An error under a field stayed visible after the value was corrected.
- The field builder’s name input was cramped when a unit was shown.

## Verified
- **Desktop:** owner answer with the error and live share; CPA builds a custom 3-field request (“Childcare costs”); the owner sees the matching form; CPA review shows answers and the share; Accept.
- **Mobile:** the answer form and request modal fit 375px.
- **Tour:** steps 14, 17 and 24 resolve.
- No console errors.
