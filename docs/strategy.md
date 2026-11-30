# UX strategy: Relay Tax, "Relay does the year. Your CPA signs."

*Nov 29, 2026. Built from `research/synthesis.md` (insights I1–I8). This replaces `../tax-readiness/concept.md` as the lead concept and reuses its verified safe-harbor rules.*

---

## 1. Strategy in one paragraph
Owners don't need another way to *file*. 90% already pay a professional. What breaks is everything **between** filings: they don't know the number, the cash isn't there, payments go untracked, and the CPA gets a shoebox in March. Relay already holds the money, the transactions, the Tax account, the W-9s and a network of 7,000+ partner accounting firms. **Relay Tax runs the owner's tax year inside the bank and hands a complete package to a CPA, who signs.** The bank does the preparation and the CPA makes the decisions. That makes Relay the CPA's best tool instead of a competitor, at a moment when fewer forms from other people (the 2026 thresholds) make the bank's own record the main source of truth.

## 2. Outcomes

| Level | Outcome |
|---|---|
| **Business (Relay)** | Owners keep more money at Relay and stay longer; the partner channel grows (about 40% of Relay's business comes through accountants and bookkeepers) |
| **Product (the team's goal)** | **Owners reach every tax deadline covered**, so no penalty and no surprise, and their CPA gets a complete file by Jan 31 |
| **Learning goal for v1** | Do owners act on a tax target shown by their bank, and do CPAs accept a package built by a bank? |

**North Star:** *the share of Relay Tax owners who are **covered** on each federal estimated-tax due date* (their Tax account holds the safe-harbor amount or the CPA-set target, **and** the payment is detected).

**Supporting metrics:**
1. Share of packages that reach "ready" by Jan 31.
2. Rounds of CPA follow-up questions per client (target: 0–1).
3. Size of the April surprise: actual balance due compared with the April warning given in October.

## 3. Jobs to be done (two-sided)

| | Owner (Sam) | CPA (Maya) |
|---|---|---|
| **Main job** | Pay the right tax on time with money I actually set aside, so filing is a non-event | Prepare accurate returns for small business clients without chasing them or rebuilding their books |
| **Emotional** | Stop feeling anxious and behind; stop dreading the CPA's questions | Feel in control of busy season; stop being the bad guy who chases |
| **Social** | Seen as a "together" business owner | Seen as proactive, not just the person who files once a year |
| **Underserved outcomes** | Know the target before each due date · have the cash · never miss a date · hand over books without a scramble | Get complete files on time · see whether estimates were paid · set the target once · fewer follow-ups |

## 4. Opportunity solution tree

```
Outcome: Owners hit every deadline covered; CPA gets a complete file by Jan 31
│
├── O1 "I don't know what I owe until it's too late"                         (I2)
│     ├── S1 Safe-harbor target from one number (last year's line 24)       ★ v1
│     ├── S2 On-track meter before each due date + one-tap top-up           ★ v1
│     └── S3 April warning: business income is running above last year      ★ v1
│
├── O2 "The money isn't there when the bill comes"                          (I2)
│     ├── S4 Set-aside % that adjusts to the target (Profit First rule)     ★ v1
│     └── S5 Soft lock on the Tax account until the due date                   later
│
├── O3 "I forget, or don't know if I paid"                                  (I2, I3)
│     ├── S6 Due-date reminders + guided IRS Direct Pay                     ★ v1
│     └── S7 Payment detection (USATAXPYMT) marks the quarter paid          ★ v1
│
├── O4 "Handing my books to my CPA is a scramble"                           (I3, I6)
│     ├── S8 In-the-moment questions keep books tax-ready                   ★ v1 (lite)
│     ├── S9 1099 tracker: $2,000 threshold, W-9 status, exemptions         ★ v1
│     └── S10 Package auto-built and shared by Jan 31                       ★ v1
│
├── O5 "My CPA can't see what's going on"                                   (I1, I3, I5)
│     └── S11 CPA view in the Partner Portal: package, payments, override target  ★ v1
│
└── O6 "I don't have a CPA I trust"                                         (I4)
      └── S12 Matching with Relay partner firms (niche, response time, fees)  ★ v1 (lite)
```

**Not in v1:** filing returns · sales tax · payroll tax · state targets (v1 shows state due dates only) · S-corp owner salary (I8) · tax advice or answering "can I deduct…?"

## 5. Value proposition

| | For owners | For CPAs |
|---|---|---|
| **Gain** | "Am I covered?" answered all year, inside the account that holds the money | Complete, structured files by Jan 31; visibility into payments all year |
| **Pain relieved** | No surprise bill or penalty; no March scramble | No chasing; no rebuilding books from PDFs |
| **Differentiator** | The bank *knows* when you paid and *holds* the money | One package per client instead of a shoebox; the CPA sets the target |

**Positioning:** *For small business owners who work with a CPA (or need one), Relay Tax is the tax year run inside your bank. Unlike tax software that wants to file for you, Relay prepares everything and hands it to your CPA, who stays in charge.*

## 6. Competitive positioning

| | Files the return? | Holds the money? | Works with any CPA? | Built for |
|---|---|---|---|---|
| Found / Lili | No (generates forms) | Yes | Partly | Solo freelancers |
| Keeper / Collective / Pilot | Yes (their own pros) | No | No (they *are* the CPA) | Freelancers to startups |
| QuickBooks | Separate products | No | Yes (via accountant access) | Bookkeeping first |
| **Relay Tax** | **No. Your CPA files.** | **Yes** | **Yes, plus 7,000+ partner firms** | **Growing small businesses with a CPA** |

**Value innovation pattern:** a two-sided connection. It joins the owner's bank and the owner's CPA, two parties that today only meet through PDFs.

## 7. Product principles (design rules for every screen)
1. **The bank prepares; the CPA decides.** Every target shows its source ("100% of your 2025 tax ÷ 4") and the CPA can override it. We never give advice.
2. **One number, one action.** Each screen answers "am I covered?" and offers a single next step.
3. **Calm, not alarm** (I6). Use warning, not critical, for being short. Use specific amounts and plain verbs. Never shame.
4. **AI explains, rules compute.** The model writes explanations and questions, and reads documents. A fixed rule produces every number. AI content uses Relay's magic colour role.
5. **The owner taps to approve every money move.** No silent transfers.
6. **Your data leaves with you** (I5, the Bench lesson). QuickBooks/Xero sync, CSV and PDF at any time. The owner can see what the CPA sees.

## 8. Hypotheses and tests

| # | Hypothesis | Type | Test | Pass if |
|---|---|---|---|---|
| H1 | Owners act on a bank-shown tax target | Desirability | Prototype test (owner guide + on-track meter) | 5 of 6 say they'd move the money |
| H2 | CPAs prefer a Relay package to their current intake | Desirability (CPA) | 2–3 CPA interviews with the CPA view | Most would ask clients to use it |
| H3 | CPAs accept "safe harbor by default, override by CPA" | Viability / ethical | Same interviews | No CPA sees it as overstepping |
| H4 | Owners can enter line 24 in under 2 min | Usability | Watch owners find it on their own return | 5 of 6 succeed |
| H5 | Partner firms would take Relay referrals | Viability | Ask partner firms (via Relay's partner team) | Firms would take clients who arrive pre-cleaned |
| H6 | The April warning range is within ±25% of the actual April balance | Feasibility | Back-test on past owner data (internal) | 70% fall within range |

## 9. Business model (for Relay)
- **Where Relay gains:**
  - Larger balances in Tax accounts.
  - Stickiness, since leaving means losing your tax year.
  - Upgrades to Grow and Scale.
  - A stronger partner channel: firms recommend Relay because it saves them time.
- **No filing fees and no new regulated business.** Partner firms set their own prices. Relay's referral rewards already exist.
- **Ethics check:**
  - Who could be harmed? Owners who over-trust the target. The fix: CPA override, a visible source on every number, and "estimate, not advice" wording (needs legal review).
  - Who is left out? Owners without last year's return. The fix: a "first year" path to a CPA.

## 10. Roadmap

| Phase | What ships |
|---|---|
| **v1 (the submission)** | Tax home (on-track meter, year timeline), top-up and Direct Pay guidance, payment detection, April warning, quick questions (lite), 1099 tracker, package + CPA sharing, CPA view with target override, partner firm matching (lite) |
| v2 | State targets, a soft lock on the Tax account, CPA-to-owner tasks, exports into tax software |
| v3 | S-corp owner pay, a quarterly check-in with the CPA, multiple owners and partners |
