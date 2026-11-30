# 2026-11-30 · 09 · Shared moves under Tax; no “Shared with” column

- **Before:** `before/` (its own nav item, with a list column of spaces) and `before-source/`
- **After:** `after/` (5 screenshots) and `after-source/`
- **Decision:** T-024, which refines T-023

## Feedback (Junaid)
1. Move Shared under the Tax tab.
2. An owner has one CPA, so a “Shared with” column has no purpose.

## What changed

| | Before | After |
|---|---|---|
| Nav | Separate **Shared** item | Removed. The **Tax** item carries the count (unread messages plus open requests). |
| Tax area | One page | DS **Tabs: Overview · Documents · Conversation** under the Tax page header. This mirrors the CPA’s client page, so both sides share one model. |
| Who it’s shared with | A start-pane column listing spaces | Named once in the subtitle: “Ortiz Studio LLC · 2026 tax year · shared with Maya Chen, CPA” |
| Before choosing a CPA | One space per firm in the column | Documents shows a banner (“Not shared with a CPA yet”, or “Intro requested with …”) and still shows the package. Conversation shows a small **firm switcher**, only when there’s more than one firm. |
| Old links | — | `#shared…`, `#messages…` and `#tax/package` redirect to `#tax/documents` or `#tax/conversation` |

## Bug fixed while verifying
- **Cause:** the redirects called `history.replaceState`, but the app has its own `history()` function (the target-history panel), which shadowed `window.history`. Old links threw an error.
- **Fix:** they now call `window.history.replaceState`.

## Verified in the browser
- Linked: all three tabs. The Tax count drops after reading the conversation.
- No CPA: the Documents banner and package.
- Two intro requests: the firm switcher.
- Redirects from the old routes.
- Tour step 10 now targets `#tax/documents`.
- No console errors.
