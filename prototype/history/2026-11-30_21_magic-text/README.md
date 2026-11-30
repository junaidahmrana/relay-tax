# 2026-11-30 · 21 · Magic (AI) colour only as a marker, not for values

- **Before:** `before/` and `before-source/`
- **After:** `after/` and `after-source/`
- **Decision:** T-042 (narrows the AI-colour rule in STATES.md §3)

## Question (Junaid)
Does the design system say anything about using blue for text? If not, remove it and use it sparingly.

## What the DS says
- **The “blue” was the magic colour:** `text-magic` is purple-600 `#443db3`, which reads as blue. The DS defines it as the role for “insights or AI related items”, applied through components: Badge `magic`, `surface-magic`, `icon-magic`. Our own §6 gap spec uses it for a small `label-xs` eyebrow with a sparkle.
- **Nothing sanctions large values in it:** the DS has no guidance for display numbers or headings in a role colour.
- **The other blue, `text-info` (blue-700):** it appears only inside DS Badge and Banner, where the component sets it.

## Where we had gone beyond that

| Place | Before | After |
|---|---|---|
| Owner · April outlook range “$9,000–$14,000” | `text-magic` | `text-default` |
| CPA · April outlook KPI value “$9K–$14K” | `text-magic` | `text-default` |
| CPA · KPI label “April outlook” | `text-magic` | `text-subtle` (sparkle icon stays magic) |

**Kept:** the “Relay estimate · …” eyebrow (label-xs, with sparkle), sparkle icons, and the DS `magic` Badge (“Relay asks”). Info-blue stays only inside DS Badges and Banners.

## Verified
A script read the computed colour of every leaf text node on the owner’s Tax page and the CPA’s client overview. The only `#443db3` or `#2f568e` text left is the DS “Relay asks” badge (the eyebrow carries an icon, so it isn’t a leaf node).
