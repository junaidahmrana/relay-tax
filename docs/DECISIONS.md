# Decision log: Relay Tax (open call)

Append-only. If a decision changes, add a new entry that supersedes the old one.

## T-001 · Lead with tax, version C ("Relay does the year, a CPA signs")
- Date: 2026-11-29
- Decided by: Junaid
- Decision: The submission answers the form question with tax. It does not file returns itself (version A) and doesn't stop at tax readiness (version B). It runs the whole tax year and hands off to a CPA, who files.
- Options: A. Relay files returns (Wealthsimple-style) · B. tax readiness only · C. the whole year plus CPA handoff
- Rationale:
  - The evidence is strongest here: taxes were NFIB's #1 problem in 2025, and 90% of owners use a paid preparer.
  - Version C avoids competing with the 7,000+ partner accounting firms and avoids the personal-return problem (version A).
  - It's a bigger swing than version B.
- Evidence: research/synthesis.md I1–I5
- Would change our mind if: CPAs reject a package built by a bank (H2/H3), or owners won't act on a bank-shown target (H1)
- Status: Active

## T-002 · Safe harbor is the default target; the CPA can override it
- Date: 2026-11-29
- Decision:
  - The default target is 100% (or 110%) of last year's line 24, ÷ 4.
  - The CPA can replace it at any time from the Partner Portal, and the owner sees who set it.
- Rationale:
  - This needs no personal tax data and protects against penalties (IRS Topic 306, Pub 505, verified).
  - The CPA keeps the advice role.
  - Line 24 is slightly higher than the IRS figure (which subtracts some refundable credits), so it errs safe.
- Status: Active

## T-003 · Show the April outlook as a range, not a number
- Date: 2026-11-29
- Decision: The April 2027 outlook is shown as a labelled range ($9K–$14K), styled as AI content with a "How this is calculated" panel. It's explicitly kept separate from penalty protection.
- Rationale:
  - Relay sees business income only.
  - Owners complain that profit-based estimates are "way off" (QuickBooks Community).
  - A range is more honest than a single figure.
- Status: Active

## T-004 · Calm states: warning, never critical, for being short
- Date: 2026-11-29
- Decision: A shortfall uses the warning colour and specific, plain wording ("You're $1,650 short… Move it?").
- Rationale: The emotional load is high (80% stressed, 26% confident), and alarm or shame would make owners avoid the page (I6).
- Status: Active

## T-005 · Data portability is shown in the product
- Date: 2026-11-29
- Decision: The package page includes "Your records leave with you" (QuickBooks sync, CSV, PDF) and lists exactly what the CPA can and can't do.
- Rationale: Bench shut down in Dec 2024, and customers lost access to their books mid-season (I5).
- Status: Active

## T-006 · Payment through IRS Direct Pay, then detection
- Date: 2026-11-29
- Decision:
  - Relay guides the owner to IRS Direct Pay from the Tax account, then marks the quarter paid when "USATAXPYMT" posts.
  - The pay modal warns and offers a top-up when the Tax account is short.
- Rationale:
  - EFTPS has been closed to individuals since Nov 12, 2026.
  - It's unconfirmed whether Relay can start an IRS payment itself, so the prototype doesn't claim it can.
- Status: Active

## T-007 · Prototype: a separate app, built in Relay's design system
- Date: 2026-11-29
- Decision:
  - The prototype is built at `open-call/tax/prototype/` with the 2026 Relay shell and Telegraph tokens and components.
  - The Partner Portal is reached through "Switch account" in the avatar menu.
  - The routing-number digits are left out of the pay modal.
- Rationale:
  - It reuses the design system work from the Ask Relay case study without coupling the two prototypes.
  - It doesn't show a real-looking routing number.
- Status: Active

## T-008 · Remove "Ask Relay" from the prototype nav
- Date: 2026-11-29
- Decided by: Junaid
- Decision: The side nav no longer lists Ask Relay. It now shows Home, Spend, Pay, Get Paid and Contacts under Command centre.
- Rationale: Ask Relay is Junaid's own concept from a separate case study, not a shipped Relay feature. The open-call prototype should show only Relay's real navigation plus the new Tax feature.
- Status: Active

## T-009 · Copy pass to UX writing standards
- Date: 2026-11-29
- Decided by: Junaid (requested), applied with the ux-writing skill
- Decision: Rewrote every string in the prototype:
  - Title case for page titles, modal titles and field labels; sentence case for buttons and body copy.
  - One term per concept: "Q4 payment", "Saving X%", "Maya".
  - Sentences trimmed to roughly 20 words or fewer.
  - Buttons are 2–4 words and start with a verb.
  - Numerals instead of number words.
  - No gendered pronouns.
  - System detail (IRS USATAXPYMT) dropped from owner screens.
- Rationale: Shorter, more consistent copy lowers effort on a high-stress topic (I6) and matches industry UX writing practice.
- Evidence: prototype/history/2026-11-29_01_copy-pass/ (before and after screenshots and source, plus a string table)
- Status: Active

## T-010 · Design every state for new and returning users
- Date: 2026-11-29
- Decided by: Junaid (requested)
- Decision: The prototype covers the full lifecycle for both sides:
  - **Owner:** discover → set up → during the year (building up, short, can’t cover, on a plan, covered, paid) → April close → year 2. There are also first-year and no-CPA branches.
  - **CPA:** invite → accept → recurring client list with bulk actions → change target.
  - Scenarios open from `?s=`. The product UI never mentions them.
- Rationale: The review found the prototype only showed the middle of the year. Getting started (adoption), the bad cases (trust) and closing the year (retention) decide whether the product works.
- Evidence: prototype/STATES.md; history/2026-11-29_02_states-and-layout/
- Status: Active

## T-011 · Layout follows Telegraph PageLayout
- Date: 2026-11-29
- Decision:
  - The overview (Tax home, Package) uses PageLayout with an end pane (340px) for the CPA and to-dos.
  - Workflows (Setup, Quick Questions) use PageLayout sm (600).
  - 1099s uses md (880).
  - Breadcrumbs go in PageHeader.
  - One focal card per page.
  - The magic colour applies only to the AI eyebrow, the range and the questions.
- Rationale: Review items L1–L11. A clear hierarchy, matching the design system's own layout rules.
- Status: Active

## T-012 · “Building up” versus “short”
- Date: 2026-11-29
- Decision: If a quarter is more than 60 days away, a gap reads as “$X to set aside by …” (info badge, green bar). It reads “short” (warning) only within 60 days.
- Rationale:
  - Right after closing a year, the next quarter is 74 days away with $0 saved, and calling that “short” is alarming and inaccurate.
  - It matches the calm-tone principle (I6).
- Would change our mind if: owners in testing miss deadlines because the calm state feels too relaxed.
- Status: Active

## T-013 · An honest path when the owner can’t cover the payment
- Date: 2026-11-29
- Decision: The owner can pay what they have and choose when to pay the rest (Feb 15 or April), with an estimated late-payment cost. Alternatively, they can ask the CPA.
- Rationale:
  - 65% of owners blindsided by a tax bill couldn’t pay it in cash (I2).
  - The IRS charges interest only on the late portion.
  - No credit upsell, which follows the ethics check.
- Note: the cost is estimated at a 7% yearly rate, and the copy says the IRS sets the rate each quarter. **[verify the current IRS underpayment rate before submission]**
- Status: Active

## T-014 · Plan tier (recommendation, not built)
- Date: 2026-11-29
- Decision: Recommend the target, meter, reminders and payment detection on **all plans**, to drive adoption and deposits. The CPA package and Partner Portal tools would come with **Grow and up**.
- Rationale: The north star depends on adoption. The CPA side is where the time savings justify paying for an upgrade.
- Status: Proposed (needs Relay’s input)

## T-015 · A guided review for reviewers, kept apart from the product
- Date: 2026-11-29
- Decided by: Junaid (requested)
- Decision:
  - A 16-step guided journey, enabled by `?tour=N`.
  - It has an inverse (dark) surface, a spotlight on the element being discussed, a “Why it matters” line tied to the research, and an optional “Show me” action.
  - Without `?tour`, the prototype shows no review UI.
- Rationale:
  - Reviewers get the story (problem → new user → returning → hard moments → year end → CPA) in about 5 minutes, without needing the README.
  - Keeping it opt-in and visually distinct follows the rule that process notes never appear in product UI.
- Status: Active

## T-016 · Messaging: one shared thread, no fake replies
- Date: 2026-11-30
- Decided by: Junaid (asked whether messaging worked; it was a toast-only stub)
- Decision:
  - Build a real owner–CPA thread in a Side Panel, with unread counts on both sides and context pre-written from the can’t-cover flow.
  - Replies come from switching accounts, never from simulated auto-replies.
- Rationale:
  - Messaging is core to the bank-prepares, CPA-decides model (I1, I3).
  - Fake replies would misrepresent what the product does.
- Status: Active

## T-017 · The guided-review highlight must not look like product UI
- Date: 2026-11-30
- Decided by: Junaid (requested)
- Decision: Replace the lime outline with a tracked overlay: a dashed white line in a dark ring, plus a “Step N” tag on its edge. Remove lime from the tour panel.
- Rationale:
  - Lime is Relay’s primary colour, so a lime ring read as a selected or focused card.
  - The dark, dashed style matches the tour panel, so reviewers see it as an annotation.
- Status: Active

## T-018 · Messages is its own area, not a card
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - Messages gets its own page and nav item on both sides: the owner SideNav, and a new Partner Portal SideNav (Clients, Messages).
  - Cards and buttons elsewhere only link into it and show unread counts.
  - The CPA sees one conversation per client.
- Rationale:
  - Conversations outlive any single screen.
  - CPAs talk to many clients.
  - A dedicated place with unread counts matches how people expect messaging to work.
- Supersedes: the side-panel thread in T-016. The rule against fake replies still stands.
- Status: Active

## T-019 · New components follow the design system’s own instructions
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - When the DS defines a pattern, build it exactly as defined.
  - §6 chat thread, user message, other-party message and composer are built from Card, Divider, Avatar, Token and IconButton.
  - ContextMessage is used for the guided-review panel, and a Badge for its step tag.
  - Only one composed piece remains (the review highlight ring), drawn in the DS inverse colour.
- Rationale: The work should look like it could ship in Relay’s system without a redesign (D-004 in the main case study).
- Status: Active

## T-020 · Invite reviewers into the guided review instead of auto-starting it
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - Opening the prototype shows a pulsing DS ContextMessage at the bottom right (“Take the guided review · 5 min”), with Start and Not now.
  - Not now and Exit both fold it to a small resume bar for the session.
  - `?tour=N` still deep-links to a step.
- Rationale:
  - Reviewers see the product first and choose when to be guided.
  - The DS pulse dot is the system’s own pattern for drawing attention to a new guide.
- Status: Active

## T-021 · Guided-review text only in the card
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - The highlight overlay shows only an outline and a light dim (18%).
  - The step label moves into the card.
  - The card copy is cut to short titles, 1–2 sentence bodies and a one-line “Why”.
- Rationale:
  - Text on the overlay covered the very content it was pointing at.
  - Shorter copy keeps reviewers looking at the product, not the panel.
- Status: Active (refines T-017)

## T-022 · No flow ends in a dead end
- Date: 2026-11-30
- Decided by: Junaid
- Decision: Every action now ends in one of three states:
  - **(a) a next step:** for example, an intro request goes to What happens next and on to Messages.
  - **(b) a visible waiting state with a way back:** for example, pending rows with Resend, or “Waiting for a reply”.
  - **(c) a clear done state.**
- Specifics:
  - Fixed: Request intro, Invite a client, Accounts Not now, Send 1099s.
  - No fake replies (T-016), so waiting states say who replies and how fast they usually do.
- Status: Active

## T-023 · A shared space replaces Messages: documents first, conversation second
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - Each owner–CPA relationship gets one **Shared** space, with Tabs for Documents and Conversation.
  - **Documents** holds what Relay builds (live), the CPA’s requests (with Upload) and the owner’s files.
  - “Share” files into the space instead of downloading. Download is kept only as an export.
  - The CPA’s client page gets the same tabs, plus Request a document.
- Rationale:
  - Collecting documents is CPAs’ #1 workflow problem (I3).
  - Most messages exist to ask for or send files. Requests and live documents remove that back-and-forth.
  - Portability stays visible, which is the lesson from Bench’s shutdown (I5).
- Supersedes: T-018 (Messages as its own area). The CPA’s cross-client inbox stays in the Partner Portal.
- Status: Active

## T-024 · Shared lives under Tax, with no “Shared with” column
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - Tax gets Tabs: Overview, Documents and Conversation. The separate Shared nav item is removed, and the Tax nav item carries the count.
  - The CPA is named in the Tax subtitle.
  - The only multi-person case (firms you asked for an intro, before choosing) gets a small switcher inside Conversation.
- Rationale:
  - The shared space is part of the tax job, not a separate product.
  - An owner has one CPA, so a list column is wasted space.
  - The tab set now mirrors the CPA’s client page.
- Refines: T-023
- Status: Active

## T-025 · Partner Portal follows DS Table and the §6 KPI tile, with no custom data components
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - Every tabular view in the portal (clients, package, payments, documents) uses the DS Table inside a Card, with Title, Text, Badge and Amount cells.
  - Stat tiles use the §6 KPI anatomy. No number appears twice in one KPI row.
  - Bulk selection lives in the card header as standard Buttons, not a custom inverse bar.
  - Every portal page uses the same full-width PageLayout.
- Rationale:
  - The custom `.tbl` table, `.li` lists and bulk bar drifted from Telegraph (spacing, alignment, wrapping).
  - The same data looked different on the CPA's Overview and Documents tabs.
  - A KPI row that repeats $7,800 hides the number the CPA actually needs: what's set aside against it.
- Status: Active

## T-026 · One table, one card surface, one width rule across owner and CPA; the guided review covers every main flow
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - Owner screens follow T-025. All tables are the DS Table, and rows and options use Card secondary with the DS selected state.
  - Page width rule: content pages (Tax, Accounts, 1099s, Find a CPA, the portal) are full width. Workflows (Setup, Quick Questions) are PageLayout `sm`.
  - On mobile, tables show only persistent columns, following the DS Table rule.
  - The guided review grows to 23 steps. It adds first-year, paying, reminders, 1099s, Conversation and Find a CPA, and orders the CPA steps list → client → documents.
- Rationale:
  - The audit found custom tables and surfaces, raw palette colours, and three different page widths on the owner side.
  - A reviewer never saw paying, 1099s, reminders or the no-CPA path, which are core to “Relay does the year”.
- Refines: T-025
- Status: Active

## T-027 · Guided review cards state a problem and a solution, without statistics
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - Every guided-review card has two labelled lines: **Problem** (what goes wrong for the owner or CPA today) and **Solution** (what Relay does on this screen).
  - Cards carry no percentages or research statistics.
- Rationale:
  - Reviewers should judge the design against a clear problem, not a number they can’t verify on the card.
  - Problem → solution is also how the open-call question is framed.
- Refines: T-026
- Status: Active

## T-028 · Contractors come from payments; W-9s are requested from the contractor by email
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - The 1099 list is built from outgoing payments in Relay (payees in Contacts), plus people the owner adds who were paid outside Relay.
  - Each row shows its source and opens a panel listing the payments behind the total.
  - Relay suggests merges (same bank account). The owner can mark a payee “Not a contractor” with a reason the CPA can see.
  - Business type comes only from the W-9.
  - A W-9 request goes to the **contractor**, by email: a secure link, no Relay account. The email comes from Contacts, or the owner adds it and it’s saved back.
  - Every request form names its recipient, because the product now has three request directions: CPA → owner (documents), owner → contractor (W-9), Relay → owner (questions).
- Rationale:
  - A list that “just appears” isn’t trustworthy, and a bank can’t see payments made elsewhere.
  - Junaid asked “who am I requesting from?”. The answer has to be visible on the form.
- Status: Active

## T-029 · Document requests are a two-sided loop, not a one-way upload
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - Requests carry a due date.
  - The owner can upload several files or answer Can’t provide (or ask a question in Conversation).
  - Uploads go to the CPA as Ready to review, and she accepts or asks for changes with a note.
  - The CPA can edit, cancel, and remind once a day. She can request from several clients at once.
  - Duplicate open requests are blocked.
- Rationale:
  - The old flow dead-ended when the owner didn’t have the file.
  - It treated any upload as done, which pushed corrections back into email.
- Refines: T-023
- Status: Active

## T-030 · The CPA closes the year inside Relay
- Date: 2026-11-30
- Decided by: Junaid
- Decision: When the package is complete, the CPA records the filed return in Relay (filed date, Form 1040 line 24, line 11b). Relay derives:
  - the balance due or refund, from the estimated payments it found
  - next year’s safe-harbor target, at 100%, or 110% when AGI is over $150K
  Both sides update at once, and the target history records who set it.
- Rationale:
  - “Relay does the year. Your CPA signs.” needs the signing moment on screen.
  - The return is the only source of next year’s target. Two numbers entered by the CPA are more reliable than parsing a PDF.
- Status: Active

## T-031 · v1 scope is Schedule C; other businesses get an honest boundary
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - Setup asks how the business is taxed.
  - S-corps and partnerships don’t get a Relay-computed target. The CPA sets it, and reminders, payment tracking and the package still work. Both sides say so plainly.
  - Full support is v1: S-corps need payroll withholding data; partnerships need multiple owners and per-partner targets.
- Rationale:
  - A wrong target is worse than none.
  - Partnerships depend on team access, not tax rules.
- Open: who pays (README lists the options; Junaid to decide).
- Status: Active

## T-032 · Relay Tax is included with Relay; the partner directory is free for firms
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - No add-on fee for owners.
  - No referral fees from partner firms.
  - Relay earns through retention and the deposits held in the Tax account.
- Rationale:
  - A free feature removes any suspicion that the target is tuned to sell something.
  - Firms join because clients arrive organized.
  - It fits a bank’s model: deposits and switching cost, not software fees.
- Risk to test: does the Tax account measurably raise deposits and retention?
- Resolves: the open question in T-031
- Status: Active

## T-033 · Requests can ask for answers, not just files
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - Every CPA request has a response type: upload a file, or fill in a few fields (up to 4; Number with unit, Amount, Text, Date).
  - Presets pick the natural type: square footage, premiums and contributions are fields; logs, forms and receipts are files.
  - Answers go through the same review loop as files.
  - Home office shows the office’s share of the home as the owner types.
- Rationale:
  - Many CPA asks are a number, not a document. Making an owner photograph a floor plan to report “180 sq ft” is friction.
  - Typed answers arrive structured, so the CPA doesn’t re-key them.
- Refines: T-029
- Status: Active

## T-034 · The hero has one focal point: the answer
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - The headline (`heading-md`) is the only large type on the Tax hero.
  - The Tax balance is context: a `number-bold-xl` meter row under the headline.
  - The status badge shows status, not amounts.
  - An amount appears at most twice: once in the answer, once in the action.
- Rationale:
  - The 32px balance was bigger than the headline and pulled attention from the number the owner acts on.
  - Repeating the shortfall four times added noise, not clarity.
- Status: Active

## T-035 · S-corps and partnerships are in scope
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - S-corp targets subtract payroll withholding from the safe harbor. Withholding counts as paid evenly through the year.
  - Partnerships get a personal target per partner, from that partner’s own return. The Tax account holds separate shares, and partners see only their own numbers.
- Rationale: A wrong target is worse than none. With payroll data and per-partner targets, Relay can now set the right one.
- Supersedes: the scope boundary in T-031
- Status: Active

## T-036 · The target covers state estimated tax too
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - The Tax account sets aside for the IRS and the state (Massachusetts in the prototype) for each due date.
  - A quarter is done only when both payments are found.
  - Pay walks through each agency.
  - Without a CPA, the owner enters the state amount.
- Rationale: The state payment falls on the same days and is half the job. A federal-only target understates what owners need.
- Status: Active

## T-037 · Owners control CPA access
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - A Your CPA page states what the CPA can see, can do and can never do.
  - The owner can turn off target changes.
  - Switching keeps the current CPA until the new one accepts.
  - Removing access is immediate, keeps the owner’s documents and conversation, and tells the CPA.
- Rationale: Trust is the main barrier to inviting a CPA, and “your records are yours” needs a visible off switch.
- Status: Active

## T-038 · Seasonal plans are the CPA’s call, suggested by Relay
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - Relay spots uneven income and proposes payments that follow cumulative income, with the yearly total unchanged.
  - Only the CPA applies the plan, and she confirms it on Form 2210, Schedule AI.
  - Owners can ask for it from their options.
- Rationale: The annualized method is easy to get wrong. Keeping the decision with the CPA keeps penalty protection intact.
- Status: Active

## T-039 · Every change runs the same checks
- Date: 2026-11-30
- Decided by: Junaid
- Decision: New work passes these checks before it’s logged:
  - a dead-end sweep (every action has a handler and a way back)
  - DS components and tokens only, with inline validation
  - one focal point per card
  - desktop and 375px layout
  - a regression of existing scenarios
  - every guided-review step resolves
- Status: Active

## T-040 · The guided review has two sides
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - The review runs as the business owner first, then as the CPA.
  - A switch at the top of the card changes sides at any time; progress counts within a side; “All steps” jumps anywhere.
  - CPA steps follow her working order.
- Rationale:
  - Reviewers judge two products: the owner’s Tax page and the CPA’s portal. Mixing them made it hard to tell whose problem a step solved.
  - With 29 steps, reviewers need to skip to what interests them.
- Refines: T-027
- Status: Active

## T-041 · Side-by-side cards split evenly and end on the same line
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - Two-card rows use equal columns.
  - Card footers pin to the bottom.
  - When one card is shorter, add content the user needs (here, payment totals by agency and what’s due next) rather than leaving whitespace.
- Rationale: The 1.3 : 1 split didn’t line up with the three-column KPI row above, and read as a mistake rather than emphasis.
- Status: Active

## T-042 · AI colour is a marker, not a text colour
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - The magic colour marks AI content only through the small eyebrow, sparkle icons and the DS magic Badge.
  - Numbers, ranges, labels and body text use `text-default` or `text-subtle`, even when AI produced them.
  - Info-blue text appears only inside DS Badges and Banners.
- Rationale:
  - The DS defines role colours for components, not for display text.
  - Large blue-purple numbers competed with the page’s real focal point and read as links.
- Status: Active

## T-043 · Quick questions are a small, recurring habit
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - Questions arrive in batches as transactions post.
  - Relay asks at most 5 per visit; the rest wait for the next one.
  - Every count and time estimate is computed from what’s actually open.
- Rationale:
  - A fixed “4 questions” hid how the feature works across the year.
  - A cap keeps each visit to about 30 seconds, so owners keep answering instead of facing a backlog in March.
- Status: Active

## T-044 · No time estimates
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - The product and the guided review don’t estimate how long things take.
  - Counts stay (“4 questions”), and the to-do says what the questions are about instead.
- Rationale:
  - Estimates were guesses (about 8 seconds a question was never measured).
  - They broke the moment a question needed thought, and they repeated what the count already said.
- Refines: T-043
- Status: Active

## T-045 · Reviewers get the demo’s context first, and the product says why a state applies
- Date: 2026-11-30
- Decided by: Junaid
- Decision:
  - The guided review opens with “Meet Sam and Maya”: who they are, where Sam is (Boston, MA), the date, the rules and that the data is made up. An info button brings it back on any step.
  - In the product, state tax copy names its source (“Ortiz Studio is in Boston, MA”).
- Rationale:
  - “Massachusetts” appeared without explanation, and reviewers lacked the frame for every number that followed.
  - A first card adds context without a gate screen.
- Status: Active

