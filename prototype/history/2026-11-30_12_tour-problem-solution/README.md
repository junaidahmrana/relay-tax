# 2026-11-30 · 12 · Guided review: problem and solution on every card, no percentages

- **Before:** `before/` (step 1 card, step 10) and `before-source/`
- **After:** `after/` (steps 1, 3, 10, 23) and `after-source/`
- **Decision:** T-027

## Feedback (Junaid)
Remove the percentages from the guide, and make each description show a problem and a solution.

## What changed
- **Card anatomy:** the body line and the “Why:” line were replaced by two labelled lines, **Problem** and **Solution**. Labels use DS `label-xs` uppercase in `text-inverse-subtle`. “Try:” stays where a step has one.
- **No statistics:** removed “90% of owners”, “35% were caught off guard”, “#1 cost” and the “Save 22% instead” button label (now “Save more”). Dollar amounts from the demo data stay, because they describe the screen, not research.
- **Field rename:** each step now has `problem` and `solution` instead of `body` and `why`.
- **Last step:** its solution no longer repeats the title.

## All 23 cards

| # | Title | Problem | Solution |
|---|---|---|---|
| 1 | Nobody owns the 11 months | Owners hire a CPA to file once a year. For the other 11 months, nobody tells them what to set aside or when to pay. | Relay watches the Tax account all year and tells the owner whether they’re on track. |
| 2 | Value before setup | Setup screens ask for work before they show anything useful, so owners leave. | Relay leads with what it already found: 3 IRS payments this year. A minute of setup now feels worth it. |
| 3 | Setup takes a minute | Working out a safe quarterly payment usually means a spreadsheet or a call to the CPA. | One number from last year’s return and two checks. Relay sets the IRS safe-harbor target. |
| 4 | When the rule doesn’t apply | In a first year there’s no prior return, so the safe-harbor rule can’t set a target. | Relay says so plainly, hands the target to the CPA and keeps the reminders running. |
| 5 | Am I covered? | Owners don’t know if they’ve saved enough until the bill arrives. | The gap leads the page, $6,150 of $7,800, with one action to close it. |
| 6 | Every number shows its source | A number from a bank is easy to doubt, and owners won’t act on what they don’t trust. | “Why this number” shows how the target was set and every change since, including the CPA’s. |
| 7 | Paying, step by step | Paying the IRS means a separate site, the right form and the right tax year. Mistakes are easy. | Relay moves the money into Tax, then lists exactly what to enter on IRS Direct Pay. |
| 8 | Payments are found, not uploaded | Owners lose track of which quarters they paid and dig for confirmations at tax time. | When USATAXPYMT posts, Relay marks the quarter paid. Nothing to upload. |
| 9 | Relay does the remembering | Four due dates a year, at uneven intervals, are easy to miss. | Relay reminds 14 and 3 days ahead, when Tax runs short, and when a payment posts. |
| 10 | AI explains, rules compute | Paying the safe-harbor target avoids penalties but can still leave a big bill in April. | Relay estimates April as a range, marked as AI, and offers a way to save more now. Penalty protection never depends on it. |
| 11 | When the money isn’t there | Sometimes the money isn’t there, and owners avoid the problem until it gets worse. | Pay what you can now, see what paying the rest later costs, or ask the CPA. No credit upsell. |
| 12 | One question at a time | CPAs chase owners in March with spreadsheets of unexplained transactions. | Relay asks only what it can’t tell, one question at a time, as the year goes. |
| 13 | 1099s, already sorted | The 1099 rules changed for 2026, and owners don’t know which contractors need a form. | Relay applies the $2,000 threshold, leaves out card-paid contractors and requests missing W-9s. |
| 14 | One place for the work | Collecting documents is the slowest part of a CPA’s job, done over email and attachments. | Tax · Documents holds the package as Relay builds it. The CPA’s requests arrive with an Upload button. |
| 15 | Questions sit next to the numbers | Tax questions get lost in email threads, away from the numbers they’re about. | One conversation with the CPA, next to the documents she already sees. |
| 16 | No CPA? Find one | Owners without a CPA don’t know where to find one or what it costs. | Partner firms with fees shown. Request intros; nothing is shared until the owner chooses. |
| 17 | Two payments, one day | In April, last year’s balance and this year’s first payment fall on the same day. One gets missed. | Relay shows both against the Tax account, so both get paid. |
| 18 | Nothing to set up again | Most tools make owners set everything up again each year. | Next year’s target comes from the return just filed. Nothing to redo. |
| 19 | The CPA joins by invite | CPAs worry that a bank’s tax tools will compete with them or overstep. | Maya joins by invite, sees exactly what she can do, and can never move money. |
| 20 | Every client at once | Firms can’t see which clients are behind until those clients arrive unprepared. | One list shows who’s short and whose package lags, with reminders in bulk. |
| 21 | Status first, then the work | CPAs piece together a client’s status from statements and emails. | Set aside, target and outlook sit at the top. Changing the target updates the owner’s page. |
| 22 | The CPA asks, the owner adds | When a CPA needs a document, it means another email and another wait. | Maya requests it here. The owner gets a to-do with an Upload button. |
| 23 | Relay does the year. Your CPA signs. | Small business taxes go wrong in the 11 months between filings. | Relay carries the work between filings, so the CPA reviews and signs. Next: 6–8 interviews to test whether owners act on a bank-shown target. |

## Verified in the browser
Steps 1, 3 (with Try), 10 and 23 render both labels. No `%` appears anywhere on a tour page. The step 10 buttons fit on one row.
