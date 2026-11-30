# 2026-11-30 · 08 · Shared space: documents first, conversation second

- **Before:** `before/` (Messages only, plus a separate Package page) and `before-source/`
- **After:** `after/` (6 screenshots) and `after-source/`
- **Decision:** T-023, which supersedes T-018

## Feedback (Junaid)
Messaging should be a central repository where Maya sees the documents, so there’s little need to talk. Sharing should move documents into that place, not download them.

## What changed

| | Before | After |
|---|---|---|
| Owner nav | Messages | **Shared** (count = unread messages + open requests) |
| Owner page | Conversation only. The package lived on a separate page. | `#shared/:space/:tab` uses **DS Tabs: Documents · Conversation**. Documents has three groups: **Requested by Maya** (Upload), **2026 package built by Relay** (live, “Seen Nov 26”, Finish links), and **Added by you** (Add files). |
| CPA client page | One page of summary cards | **DS Tabs: Overview · Documents · Conversation**. The primary action is **Request a document**. |
| Requests | — | Maya requests a document. Sam sees it with an Upload button, plus a notification and a pane to-do. Uploading completes the request on both sides. Maya can **Remind**. |
| Share | “Send to Maya” posted a message | **Share with Maya** files the 1099 list into Shared (“In Shared · Open in Shared”) |
| Downloads | The main action | **Download a copy** only, as a portability export |
| Package page | `#tax/package` | Redirects to Shared → Documents when a CPA is linked. Owners without a CPA keep the package page. |
| Intro firms | A Messages conversation | A Shared space with the **Documents tab locked** (“Nothing shared until you choose them”) and Conversation open |
| Old links | `#messages…` | Redirect to `#shared/…/conversation` |

## Design system
- New pieces use Telegraph **Tabs**, **Table** (Title, Text and Badge cells), Card, Badge, Button and Avatar.
- The only composed piece is the **dropzone** in the upload modal. The DS has no file input, so it is built from tokens: dashed border-default, surface-alt, radius 300, and the TextInput focus treatment.

## Verified in the browser
- **Owner:** documents grouped; upload a requested file (completes the request, count 2 → 1); add files.
- **CPA:** request a document, which appears on Sam’s side; the Conversation tab; Remind.
- **1099s:** Share with Maya, which then shows in Documents.
- **Tour:** steps 10 and 15 updated.
- No console errors.
