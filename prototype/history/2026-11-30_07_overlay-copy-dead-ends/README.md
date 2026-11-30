# 2026-11-30 · 07 · Text-free overlay, shorter review copy, no dead ends

- **Before:** `before/` (the step tag sitting over page content) and `before-source/`
- **After:** `after/` (8 screenshots) and `after-source/`
- **Decisions:** T-021 and T-022

## 1. Overlay carries no text
- **Removed:** the “Step N · Chapter” tag on the highlight. It sat on top of the content it was pointing at.
- **Now:** the overlay is only an outline (dashed white inside the inverse ring), with a lighter dim (18%, down from 32%). All text lives in the card.

## 2. Guided-review copy (ux-writing pass)
- **Rules:**
  - titles of 6 words or fewer
  - a body of 1–2 sentences, about 12–18 words
  - “Why” in one short sentence
  - labels shortened to “Why:” and “Try:”
- **Example:** step 4 went from 3 sentences and 47 words to 2 sentences and 18 words (“The gap leads: $6,150 of $7,800. One primary action closes it.” / “Why: A vague worry becomes one number and one move.”).
- **Launcher:** “17 short steps through an owner’s tax year and the CPA’s side. About 5 minutes.” The button is now “Start”.

## 3. Dead-end audit

| Flow | Before | After |
|---|---|---|
| **Find a CPA → Request intro** | A badge, and nothing else | A **Request an Intro** modal: what’s shared now (name, business, entity type) and later (the package, only if chosen), plus a note. After sending, the firm card shows **Intro requested** and **Open conversation**. A **What happens next** card lists 3 steps and a Go to Messages button. Messages gets a conversation with the firm and a waiting note (“Luis usually replies within 2 business days.”). The Tax pane shows **Finding a CPA** with Open Messages and See more firms. |
| **Partner Portal → Invite a client** | No handler | An **Invite a Client** modal (email, business name, what happens if they bank with Relay or not). A **pending row** then appears in the client table with Resend. |
| **Accounts → Not now** | A toast, and the banner stayed | The banner hides. The Tax row keeps its “Set a target” link. |
| **1099s → Send to Maya** | A toast only | The list posts to the Maya conversation with a **1099 list · 2 forms** token. The button becomes “Sent to Maya” plus **Open conversation**. |

Checked and kept as they are, because each ends in a clear waiting or done state: W-9 requested, invite resent, downloads, reminders, decline invite, remind short clients.

## Verified in the browser
- Intro: request, then the modal, then sent, then next steps, then the conversation, then the Tax pane.
- Banner hide.
- 1099 send, which shows up in the conversation.
- Invite client, which creates a pending row.
- Tour steps 4 and 7 with no text on the overlay.
- No console errors.
