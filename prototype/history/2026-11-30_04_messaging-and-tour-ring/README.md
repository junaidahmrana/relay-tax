# 2026-11-30 · 04 · Messaging that works, and a distinct guided-review highlight

- **Before:** `before/` (the lime guided-review ring) and `before-source/`
- **After:** `after/` (8 screenshots) and `after-source/`
- **Decisions:** T-016 and T-017

## 1. Messaging
**Before:** “Message Maya”, “Ask Sam” and “Ask Maya first” only showed a “Message sent” toast. Nothing was stored, and the other side never saw anything.

**After:** one shared thread between the owner and the CPA, held in the prototype’s state and visible from both accounts.

| Where | What it does |
|---|---|
| Owner → Your CPA card | Previews the last message, with a **New** badge and an info-coloured edge when unread. The button reads “Message Maya · 1 new”. |
| Owner → thread (Side Panel md) | The CPA’s name, firm and usual reply time. Bubbles: the owner’s own on the right, the CPA’s on the left, each with a timestamp. A composer: Enter sends, Shift+Enter adds a new line, and sending an empty message shows a warning. An empty state appears when there are no messages. |
| Owner → can’t cover → “Ask Maya first” | Opens the thread with the situation already written (“I’m $1,650 short… Operating has $900…”) |
| CPA → client list | “Sam Ortiz · 1 new message” under Ortiz Studio |
| CPA → client page | A “Message Sam” button with an unread count, plus a “Messages with Sam” preview under payments |

The threads start pre-filled to suit each scenario:
- **short:** one unread message from Maya
- **firstyear:** the request for a target
- **new / nocpa / cpanew:** empty

There are **no fake auto-replies**. The other side answers when you switch accounts (avatar menu).

## 2. Guided-review highlight
**Before:** a lime outline drawn on the target itself. Lime is Relay’s own primary colour (buttons, progress bars), so the highlight looked like a selected card.

**After:** a separate overlay, tracked over the target every frame:
- a **dashed white line inside a solid dark ring**, the same dark as the tour panel, so it reads as an annotation rather than UI
- a **“Step N · Chapter” tag** sitting on the ring’s top edge, like a legend
- the rest of the page dims softly
- it hides while a modal or side panel is open, and animates between targets

The tour panel’s own accents changed from lime to white (progress segment, primary button, focus ring), so no lime appears anywhere in the review layer.

The tour gained a step (now 17): **Messages live next to the numbers**.

## Verified in the browser
- Round trip: Sam sends → Maya’s list shows “1 new message” → Maya replies → Sam’s card shows **New** and “Message Maya · 1 new”.
- “Ask Maya first” opens the thread with the message pre-filled.
- The tour ring and tag show correctly on steps 4, 7 and 15.
- No console errors.
