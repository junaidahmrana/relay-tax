# 2026-11-29 · 01 · Copy pass (UX writing)

Every string in the prototype was edited against UX writing standards in four passes: purposeful, concise, conversational, clear.

- **Before:** `before/` (screenshots), `before-source/`
- **After:** `after/`, `after-source/`
- **Decision:** T-009 in `../../../DECISIONS.md`

## Rules applied
1. **Case:**
   - Page and modal titles use title case ("Quick Questions", "Your Tax Target", "Move Money to Tax").
   - Form field labels use title case ("Total Tax for 2025", "Your Target").
   - Buttons, card headings and body copy use sentence case.
2. **One term per concept:**
   - "Q4 payment" or "Q4 estimated tax" replaces the mix of estimate / federal estimate / January payment.
   - "Saving X%" replaces "set-aside".
   - "Maya" replaces the mix of Maya / your CPA / CPA badge.
3. **Front-load and cut:** I trimmed sentences over about 20 words and removed explanations that repeated what the screen already showed.
4. **Numerals:** "2 numbers", not "two numbers".
5. **Buttons are 2–4 words, verb first:** "See how to pay", "Request intro", "Save target", "Ask Sam", "Export CSV".
6. **Headings end without a period.**
7. **Pronouns:** removed a gendered pronoun for a contractor ("when he signs" → "once signed").
8. **No system detail where the user doesn't need it:** dropped "IRS USATAXPYMT" from the owner's pay steps (Maya still sees it), and dropped "(Jan 31 is a Sunday)".

## Before → after (main strings)

| Screen | Before | After |
|---|---|---|
| Home, hero | You’re $1,650 short for your January payment. | You’re $1,650 short for Jan 15. |
| Home, hero | Q4 federal estimate · due … | Q4 estimated tax · due … |
| Home, hero | Target this quarter / Tax ••2291 | Q4 target / In Tax ••2291 |
| Home, hero (35 words) | Safe harbor target. Pay 100% of last year’s tax across four payments and the IRS won’t charge an underpayment penalty: $31,200 (2025 Form 1040, line 24) ÷ 4. Maya Chen can change this. Edit setup | Safe harbor target: your 2025 tax ($31,200) ÷ 4. Pay this each quarter and you generally won’t owe an underpayment penalty. Maya can change it. Edit target |
| Home, hero | How to pay the IRS · Pay Q4 now | See how to pay · Pay Q4 |
| Home, outlook | Your business is earning 31% more than last year. | Profit is up 31% from last year |
| Home, outlook | That’s good news, with one catch: your estimates are based on 2025, so expect a balance due when Maya files. | Your payments are based on 2025, so expect to owe more in April. |
| Home, outlook | You’re still protected from penalties. But at 15% you’ll have about $4,300 set aside by April; at 22%, about $10,100. | You’re still safe from penalties. Saving 15% gets you about $4,300 by April. Saving 22% gets you about $10,100. |
| Home, outlook | Raise set-aside to 22% | Save 22% instead |
| Home, package card | Getting ready for Maya · Your package builds itself. 43% done · ready Feb 1. | Package for Maya · Builds itself. 43% done, ready Feb 1. |
| Home, package card | 4 quick questions / 1 W-9 missing + “1 missing” / Package for Maya | Answer 4 questions / Request 1 missing W-9 + “To do” / See what Maya sees |
| Home, CPA card | Sees your Tax page and package · Read-only. Can set your target. Last viewed Nov 26. | Last viewed Nov 26 · Can view your Tax page and set your target. Can’t move money. |
| Home, timeline | Relay keeps track. You approve the money moves; Maya signs the return. | You approve money moves. Maya signs the return. |
| Questions | 1,286 transactions are already tax-ready. 4 need you, about 30 seconds. | 4 transactions need a quick answer. The other 1,286 are ready. |
| Questions | Is this money you paid yourself? · Owner draws aren’t expenses. Your CPA keeps them separate. | Did you pay yourself? · Owner pay isn’t a business expense, so Maya tracks it separately. |
| Questions | Relay never decides for you. Your answers go to Maya as written, and she decides how they’re treated on your return. | Relay doesn’t decide how anything is taxed. Maya does, using your answers. |
| 1099s | You only send a 1099-NEC to contractors you paid $2,000 or more by bank transfer or check (it was $600). Relay tracks this as you pay. | Send a 1099-NEC only to contractors you paid $2,000 or more by bank transfer or check. It was $600. |
| 1099s | 1099-NEC needed / Usually not needed / Paid by card: the card processor reports it on a 1099-K | Needed / Likely not needed / Card payments go on the processor’s 1099-K |
| Package | Your records leave with you · Everything here downloads in standard formats at any time… | Your records are yours · Download everything, any time, in standard formats… |
| Package | No CPA yet? · Firms in Relay’s partner network see your package before the first call. | Need a CPA? · Relay partner firms can review your package before your first call. |
| Setup | Did you file a 2025 return that covered all 12 months? | Did your 2025 return cover the full year? |
| Setup | Use this target | Save target |
| Pay modal | When the payment posts (it shows as IRS USATAXPYMT), Q4 turns green and Maya sees it. Nothing to upload. | When the payment posts, we mark Q4 paid and Maya sees it. Nothing to upload. |
| Pay modal | Already paid another way | I already paid |
| How panel | How the April range is calculated · (2 long sentences) | How We Estimate April · We scale last year’s tax by the change in business profit, then widen the range… |
| Portal | Ask Sam a question · QuickBooks Online / CSV / PDF | Ask Sam · Sync to QuickBooks / Export CSV / Export PDF |
| Portal | Business income is up 31% on 2025. Estimates are on the 2025 safe harbor, so Sam has been told to expect… | Profit is up 31% from 2025. Payments follow the 2025 safe harbor, so Sam expects… |
| Toast | Kofi Mensah gets a secure link by email. It’s saved here when he signs. | … It’s saved here once signed. |

## Verified
- Every screen renders, and the console shows no errors.
- Screenshots were taken at 1440 px width.
