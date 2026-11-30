# 2026-11-30 · 05 · Messages as its own area; components held to the design system

- **Before:** `before/` (the thread in a side panel, the custom peek card, the custom tour panel) and `before-source/`
- **After:** `after/` (10 screenshots) and `after-source/`
- **Decisions:** T-018 and T-019

## Feedback (Junaid)
1. Messaging should be its own thing, not a card inside the product.
2. New components must not deviate from the design system’s own instructions.

## 1. Messages area

| | Before | After |
|---|---|---|
| Owner nav | none | **Messages** item in the SideNav, with a DS trailing count (`tg-sidenav__count`) |
| Owner page | a side panel over Tax | `#messages/maya`: **PageLayout lg** with a start pane (300px custom size, which the DS allows): a conversation list, plus the thread in a Card |
| CPA | a toast | The Partner Portal gets a **DS SideNav** (Clients, Messages with a count). `#portal/messages/:client` shows every client conversation: Ortiz Studio, Bright Lane Bakery (unread), Juno Photo |
| Entry points | the peek card opened the side panel | The Your CPA card shows a link to Messages plus an info Badge (“1 new”). The client page’s “Message Sam” links to the conversation. The client list shows an info Badge for “1 new message”. |
| Context | none | “Ask Maya first” opens the conversation with a draft and a removable **Token** (“Q4 payment · short $1,650”). The token travels with the sent message. |
| Unread | — | Opening a conversation clears its count and its notification |

## 2. Held to the design system (relay-ds-map.md §5 and §6)

| Piece | DS source | Notes |
|---|---|---|
| Conversation list rows | **Card** xs secondary, selectable (`data-selected` = DS green selected border) | no custom component |
| Thread | §6 “Chat thread” | Stack: gap space-300 between turns, space-100 within a turn, max width 720 centred, **Divider** with day text |
| Your message | §6 “Message bubble (user)” | right-aligned, max 80%, surface-alt, radius 300, padding 150/200, body-md, no avatar |
| Their message | §6 “Message (assistant)” anatomy | no bubble; full-width body-md with a 24px **Avatar**. A human CPA gets a regular avatar, not the magic AI colour. |
| Composer | §6 “Prompt composer” | TextArea-style container (surface-default, border-default, radius 300, TextInput focus treatment); auto-grows 1–6 lines; context **Token** on the left; **IconButton primary** send, disabled while empty; Enter sends, Shift+Enter adds a new line |
| Guided-review panel | **ContextMessage** md (inverse onboarding callout) | context Badge, label-lg title, body-md description, xs actions (tertiary-inverse plus secondary). Only its anchoring is replaced by fixed placement. |
| Step tag | **Badge** secondary bold lg | fill-inverse |
| Highlight ring | composed | the one remaining custom piece: dashed white inside the ContextMessage’s inverse colour |

**Removed custom pieces:** `.msg-peek`, `.bubble`, the old `.composer`, the custom tour panel and its buttons.

## Bugs found and fixed while verifying
- The in-app browser throttles `requestAnimationFrame` (1 frame in 1.5 s), so the tour highlight lagged or stuck on the previous step. It now runs on a timer plus scroll and resize events, and re-targets whenever the target node changes.
- On mobile, a `span:not(.spacer)` selector also matched the Avatar (a span) and stretched it into an oval. It now targets `.chat-head__text`.

## Verified in the browser
- **Owner:** opening a conversation clears the nav count. Sending works (Enter and the button). The send button stays disabled while the composer is empty. The draft and context token arrive from can’t-cover, and the token is kept on the sent message.
- **CPA:** the SideNav count, the client list badge, all 3 client conversations, and Bright Lane’s unread badge.
- **Tour:** the ContextMessage panel on steps 4, 5, 6 and 15. Placement flips. The minimised state shows “Resume”.
- **Mobile 375px:** no horizontal scroll, and the chat header wraps cleanly.
- No console errors.
