# Research synthesis: Relay Tax (option C, "Relay does the year, a CPA signs")

*Nov 29, 2026. This is secondary research, drawn from survey data, IRS and government sources, vendor pages and owner and CPA forums. Primary interviews (`interview-guides.md`) haven't been run yet, so the insights below are **hypotheses with evidence**, to be confirmed in interviews.*

**Evidence tags:**
- **[data]:** government or independent source.
- **[vendor]:** survey by a company that sells a related product.
- **[anecdotal]:** forums and practitioner opinion.
- **[unverified]:** seen only in a search summary.

*Reddit couldn't be reached by the tools. Owner voices come from Hacker News, QuickBooks Community and practitioner blogs.*

*Earlier work this builds on:*
- `../../research/findings.md` (banking pain points)
- `../../research/competitive-analysis.md`
- `../../tax-readiness/concept.md` (safe-harbor rules, IRS-verified)

---

## 1. Insights

### I1 · The CPA signs the return, but nobody owns the other 11 months
- 90% of NFIB members use a professional preparer, and 88% of those say the tax code is too complex to do it themselves. [data, NFIB 2024 Tax Survey]
- Only about 39% of owners talk to their accountant monthly or more. 86% call them a trusted advisor. [vendor, OnPay; date unclear]
- 82% hadn't discussed the 2025 tax changes with a tax pro, and 52% didn't know the 20% deduction for pass-through business income (QBI). [data, NFIB 2024]
- Clients rate **proactive advice** as the CPA service they're least satisfied with. [vendor, Karbon via CPA Practice Advisor, Aug 2026; unverified]

**So what:** the job between filings is unowned. Relay can own it **without competing with the CPA**.

### I2 · The pain is two things: knowing the number, and having the cash
- 35% were blindsided by a bigger-than-expected tax bill in the past 3 years, and **65% of those couldn't pay it in cash**. 9% owed more than they had set aside, short by $2,738 on average. [vendor, Clarify Capital, Mar 2026, n=537]
- Top challenges: estimating what's owed before the bill (25%), knowing which deductions apply (24%), having cash when it's due (21%). [vendor, Clarify 2026]
- The IRS assessed about $7B in penalties in FY2023, mostly for underpaid estimated tax. The **average estimated-tax penalty rose from about $150 to about $500** as the IRS underpayment interest rate rose to 8%. [data via news: Fox Business citing IRS and WSJ, Jun 2024]
- The Taxpayer Advocate says people who don't earn wages "often have difficulty estimating" what they'll owe. [data, Purple Book, Dec 2024]
- Advice to owners clusters around "set aside 25–35%," which shows owners don't have a **personal** number. [anecdotal]

**So what:** two jobs, matching the two parts of the safe harbor. (1) A **target** that protects the owner from penalties. (2) **Cash ready** for April.

### I3 · The handoff is the CPA's biggest cost
- Getting documents from clients is firms' **#1 workflow challenge**. Their most-wanted tools are a central dashboard (73.9%), client reminders (69.3%) and a client portal (60.6%). [vendor, Financial Cents 2025, n=816]
- 69% of U.S. accountants say document collection takes too much time. [vendor, Canopy 2022, n=150]
- Firms report saving about 3 hours per employee per week on "chasing clients" once tools are in place. [vendor, Karbon 2024]
- Small-business books typically arrive mixed with personal spending and have to be rebuilt from bank statements. That clean-up can't be billed, so these clients are often unprofitable. [anecdotal, CPA Practice Advisor, Jun 2026]
- Organizing receipts is the owner's #1 tax challenge (35%). [vendor, FreshBooks 2025]
- Late, messy files get pushed into extensions. [anecdotal]

**So what:** a complete, structured year-end package **is the value to the CPA**. It also means the CPA has a reason to pull the owner into Relay.

### I4 · CPA time is scarce, and owners choose CPAs by referral
- New CPA exam candidates fell from 42,626 (2023) to 28,082 (2024), and accounting degrees fell 6.6%. [data, AICPA via Journal of Accountancy, Oct 2025]
- 40% of tax firms say talent problems limit what they can take on. [vendor, Thomson Reuters 2026; unverified]
- 57% of businesses found their accountant through a referral; 3% through advertising. [vendor, TaxDome 2025, businesses at $1M+ revenue]
- 34.8% are actively looking to replace their accountant; responsiveness is the top reason to leave. [vendor, Sam's List, Apr 2026; unverified]
- Relay already works with **7,000+ accounting firms**, through a partner portal with role-based access and referral rewards. It has no public directory where owners can find a firm. [vendor, relayfi.com/accountants, Nov 2026]

**So what:** a partner network inside Relay fits how owners actually choose a CPA. Firms want clients who arrive "pre-cleaned."

### I5 · Owners trust a CPA to sign, so the bank must work *for* the CPA and keep data portable
- I found no U.S. survey comparing trust in a bank vs. a CPA for taxes. **This is a gap to test.**
- Consumers' interest in AI instead of a tax pro **fell** from 43% to 37%. [vendor, Invoice Home via Journal of Accountancy, Feb 2026]
- **Bench shut down on Dec 27, 2024**, just before tax season. Its customers had to agree to hand their data to the acquirer to get their books back, and were told to file extensions. [data, TechCrunch, Dec 2024 and Jan 2025]

**So what:**
- The bank prepares and the CPA decides.
- Every number shows its source and can be overridden by the CPA.
- Data leaves in standard formats (QuickBooks/Xero sync, CSV, PDF statements), and the trust promise says so.

### I6 · The emotional load is large and hidden
- 80% of owners feel stressed at tax time. [vendor, FreshBooks 2023]
- Only 26% feel completely confident; 46% worry about penalties and 37% about audits. [vendor, FreshBooks 2025]
- 43% have hidden business stress from their family. [vendor, Xero US 2026]
- Business filers spend about **24 hours and $620** a year on federal tax compliance, compared with 8 hours and $160 for other filers. [data, IRS burden estimate via NTU, 2025]

**So what:** tone matters. Use calm, specific, non-judgmental language ("You're $1,650 short for Jan 15. Move it?"), never alarming red or shaming wording.

### I7 · Less paperwork from others means bank records matter more (why now)
- For tax year 2026, the 1099-NEC/MISC threshold rose from $600 to **$2,000**, and the 1099-K threshold returned to **$20,000 and 200 transactions**. [data, IRS instructions 12/2026; CPA Practice Advisor]

**So what:** fewer forms from other people document a small business's income and costs. **The bank's own record becomes the main source of truth** for the CPA. That's the "why Relay, why now."

### I8 · An S-corp owner's own salary is a separate, high-stakes gap (later)
- TIGTA found 266,095 profitable single-shareholder S-corps paying **$0** in officer wages (2016–18). [data, TIGTA 2021]

**So what:** out of scope for v1. It needs its own guided flow later.

---

## 2. Personas (fictional, built from the evidence)

### Sam Ortiz · owner · *"I just want to know the number, and not think about it again."*
- Ortiz Studio LLC, a single-member brand-design studio in Boston, MA. 1 employee plus 3 contractors.
- 2025: $286K revenue, $142K profit. 2025 total tax $31,200 (Form 1040, line 24); adjusted gross income $138K.
- Has a CPA (Maya) who files every March. They speak about twice a year.
- Uses Relay Profit First: 15% of income goes to the Tax account.
- **Pains:**
  - A $9,400 April bill in 2025.
  - Paid the Sept quarterly payment late once.
  - Spent tax money on a camera in July.
- **Workarounds:** a calendar reminder, a sticky note with "7,800," and forwarding receipts to Maya in a March batch.
- **Wants:** a single "am I okay?" answer, and Maya to stop emailing spreadsheets of questions.

### Maya Chen, CPA · partner firm · *"Half my season is chasing. The other half is fixing."*
- Northside Tax Co., a 3-person firm with about 140 small-business clients, 60% of them sole proprietors or single-member LLCs. Already a Relay partner firm.
- **Pains:**
  - Clients send PDF statements and shoeboxes, with personal and business spending mixed.
  - Clients never confirm whether they paid estimates.
  - She can't take on more clients in busy season.
- **Wants:**
  - Complete files by Jan 31.
  - Visibility into estimated payments.
  - The ability to set the target herself.
  - Fewer emails.

### Jordan Lee · owner without a CPA · *"I did it myself and I'm not sure I did it right."*
- A solo photographer with $90K profit who files with consumer software.
- Missed two quarterly payments in 2025 and paid a penalty.
- Doesn't know how to find a CPA who understands creative work.

---

## 3. The tax-year journey (Sam, today)

| Moment | Jan | Feb–Apr | Apr–Dec |
|---|---|---|---|
| **What happens** | Q4 estimate due Jan 15. 1099s due to contractors by Jan 31. Gathers documents. | Maya chases for documents. Return filed. April bill and Q1 estimate both due Apr 15. | Q2 (Jun 15) and Q3 (Sep 15) estimates. Big months come and go. Tax money gets spent. Equipment bought. |
| **Owner's actions** | Guesses the Q4 amount from a sticky note. Searches email for W-9s. | Downloads 12 PDFs. Answers 40 "what is this?" questions from memory. | Moves 15% to the Tax account and hopes. |
| **Feelings** | 😬 Rushed | 😰 Lowest point: surprise bill, two payments at once | 😐 Uneasy, mostly ignoring it |
| **CPA's experience** | Waiting | Chasing, rebuilding, often extending | Invisible |
| **Breaks down at** | 1099 W-9s missing; Q4 amount unknown | Package incomplete; cash short | Target unknown; payments untracked; tax money spent |
| **Opportunity** | 1099 tracker, Q4 check | **Package auto-built by Jan 31**; April warning months ahead | **On-track meter**; payment detection; in-the-moment questions |

---

## 4. What we don't know yet (take into interviews)
1. Will owners act on a tax target shown by their bank (desirability and trust)?
2. Will CPAs accept and use a bank-built package, and in what format?
3. Will partner firms take referrals from Relay, and on what terms?
4. Can owners find last year's total tax (line 24) quickly?
5. How often do owners already have a CPA-set target, and does Relay's conflict with it?

## Sources
NFIB 2024 Tax Survey https://www.nfib.com/wp-content/uploads/2024/10/2024-NFIB-Tax-Survey.pdf · NFIB Problems & Priorities 2024 https://nfib.com/wp-content/uploads/2024/10/2024-Small-Business-Problems-Priorities.pdf · Clarify Capital 2026 https://clarifycapital.com/tax-season-cash-crunch-report · Fox Business (IRS penalties) https://www.foxbusiness.com/money/irs-penalties-american-taxpayers-surged-nearly-300-last-year · Taxpayer Advocate Purple Book https://taxpayeradvocate.irs.gov/wp-content/uploads/2024/12/ARC24_PurpleBook_04_ReformPenInts.pdf · FreshBooks 2025 https://www.freshbooks.com/press/releases/hidden-tax-challenges-for-small-businesses-freshbooks-2025-tax-trend-report · Xero US 2026 https://www.xero.com/us/media-releases/us-emotional-tax-return/ · NTU (IRS burden) https://www.ntu.org/library/doclib/2025/04/2025-tax-complexity.pdf · Financial Cents via Yahoo Finance https://finance.yahoo.com/news/report-says-workflow-remains-top-120429546.html · Canopy https://www.getcanopy.com/blog/document-management-accounting-firm-study/ · Karbon https://karbonhq.com/the-karbon-effect/ · CPA Practice Advisor (Schedule C) https://www.cpapracticeadvisor.com/2026/06/30/the-30-million-client-problem-hiding-in-your-schedule-c-stack/185908/ · Journal of Accountancy (pipeline) https://www.journalofaccountancy.com/news/2025/oct/the-accounting-graduate-pipeline-where-do-things-stand/ · Thomson Reuters 2026 https://www.thomsonreuters.com/en-us/posts/tax-and-accounting/state-of-tax-professionals-report-2026/ · TaxDome via CPA Practice Advisor https://www.cpapracticeadvisor.com/2025/08/19/survey-of-smbs-shows-how-they-choose-and-evaluate-their-accounting-firm/167532/ · Sam's List via CPA Practice Advisor https://www.cpapracticeadvisor.com/2026/04/30/3-things-accounting-firms-must-fix-to-stop-losing-clients/182541/ · Relay accountants https://relayfi.com/accountants/ · TechCrunch (Bench) https://techcrunch.com/2025/01/10/bench-customers-are-now-being-forced-to-hand-over-their-data-or-risk-losing-it-they-say · Journal of Accountancy (AI vs pros) https://www.journalofaccountancy.com/news/2026/feb/ai-loses-ground-to-pros-as-taxpayers-rethink-who-should-do-their-taxes/ · TIGTA https://www.tigta.gov/sites/default/files/reports/2025-08/202130042fr.pdf · IRS 1099 instructions https://www.irs.gov/instructions/i1099mec · Keeper https://www.keepertax.com/pricing · Found https://found.com/taxes · Lili https://support.lili.co/hc/en-us/articles/5512930203034 · Collective https://www.collective.com/plans-and-pricing · Pilot https://pilot.com/tax-pricing · Mercury accountant access https://support.mercury.com/hc/en-us/articles/28775977522068
