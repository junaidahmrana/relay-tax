# 2026-11-30 · 17 · Tax hero: one focal point

- **Before:** `before/` (short state) and `before-source/`
- **After:** `after/` (short, covered, April filed, all paid, first year, mobile) and `after-source/`
- **Decision:** T-034

## Feedback (Junaid)
The headline and the amount on the Q4 estimated tax card compete for attention.

## Diagnosis
- **Size inverted:** the balance ($6,150) rendered at **32px** (`number-bold-3xl`), larger than the **25px** headline (`heading-md`). The context number outshouted the answer.
- **Wrong number led:** the big number was the balance, while the number you act on (the $1,650 shortfall) sat in the smaller headline.
- **Repetition:** the shortfall appeared four times on one card: the badge “Short $1,650”, the headline, the legend “$1,650 to go”, and the button.

## Fix (DS tokens only)

| Level | Element | Style |
|---|---|---|
| 1 | Headline: “You’re $1,650 short for Jan 15” | `heading-md` (25px Radion). Now the only large type. |
| 2 | Due line + status badge | `label-light-md`, subtle. The badge is status only (“Short”), not the amount. Grouped 8px above the headline. |
| 3 | Meter row: **$6,150** of $7,800 target · In Tax ••2291 | `number-bold-xl` (20px) balance; `label-light-md` and `body-sm` subtle labels; the bar underneath |
| 4 | Source line, then actions | unchanged |

- **Fewer repeats:** the shortfall now appears twice, in the headline (the answer) and the primary button (the action). The “$1,650 to go” legend is gone.
- **Same pattern in every hero state:** short, covered, on a plan, building up, April filed (“of $22,911 due Apr 15”), all paid (“set aside for April”), and first year / S-corp (“set aside so far”). The 32px numbers in the awaiting and paid states were the same problem and are fixed too.
- **Guided review step 5** now says the answer leads and the balance is context.
