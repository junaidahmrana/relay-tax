# 2026-11-30 · 22 · Quick questions arrive in batches; computed counts

- **Before:** `before/` and `before-source/`
- **After:** `after/` (new batch arrived, mobile, the cap tested at 2) and `after-source/`
- **Decision:** T-043

## Question (Junaid)
Is “Answer 4 questions” always going to be just 4?

## Diagnosis
- **Fixed pool:** the count was computed live, but the prototype had exactly 4 questions and never added more. It could only show 4 or fewer, which hid the idea that Relay asks as transactions post.
- **Fixed time:** “About 30 seconds” was hard-coded whatever the count, while the Quick Questions page said 8 seconds each.
- **Grammar:** one left read “Answer 1 questions”.

## What changed
- **Batches:** batch 1 is the original 4. Batch 2 (Figma $540, Venmo to K. Lee $300, B&H Photo $1,290) arrives from the next week’s transactions.
- **Arrival:** when the owner clears a batch and comes back to Tax, the next one arrives with a notification (“3 questions from this week”) and a neutral toast. DS Toast has no info variant, so the neutral base style is used with a question icon.
- **Cap:** at most 5 per visit. Past that, “That’s enough for today · N questions can wait.” The header reads “N saved for later this week”, and the to-do adds “· N can wait”. It resets on the next visit.
- **Computed copy everywhere:**
  - to-do: “Answer 1 question · About 10 seconds”, “Answer 4 questions · About 40 seconds”
  - page header: “4 questions now · about 40 seconds”
  - package note: “3 questions left”
  - progress: “Relay asks · 1 of 4”, counting only questions that have arrived
- **Caught-up copy:** “New questions arrive as transactions post, a few at a time.”
- **Seed notification:** now says about 40 seconds, matching the computed time.
- **Robustness:** the question card’s slide-in no longer fades from 0 opacity, so a stalled animation frame still shows the card.

## Verified
- **Full loop:** 4 → 3 → 1 (singular) → caught up → back to Tax → 3 new questions arrive (notification, toast, to-do).
- **Cap:** tested by temporarily setting it to 2 (the screenshot is in `after/`), then restored to 5. The fixed subtitle reads “N saved for later this week”.
- **CPA side:** Ortiz’s open items go from 7 to 6; the package card reads “3 questions left”.
- **Other:** ready-to-file still shows “All transactions are ready”; tour step 15 resolves; no sideways scroll at 375px.
