# Relay Design System map ("Telegraph")

Transcribed 2026-11-13 from https://storybook.relayfi.design (729 entries). Values come from the Storybook build's computed styles and `:root` custom properties, cross-checked against the Foundations/* and Tokens/* docs pages. Packages: `@relayfinancial/telegraph-foundation` (tokens) and Telegraph React components (`TelegraphButton`, `TelegraphCard`…). Components are styled with Tailwind using the `rt-` prefix: `rt-bg-color-surface-default` = `background: var(--color-background-surface-default)`, `rt-px-200` = `padding-inline: var(--space-200)`, `rt-h-500` = `height: var(--size-500)`, `rt-rounded-100` = `border-radius: var(--shape-radius-100)`.

Files in this folder:

| File | What it is |
|---|---|
| `tokens.css` | All 474 tokens with exact DS names and values, plus `.rt-text-*` type classes and derived motion tokens |
| `components/<layer>/<name>.css` | One file per component (base, atoms, molecules, organisms, layout), each headed with what it composes |
| `components.css` | Bundle of all component files in layer order. This is what the prototype loads |
| `specimen.css` | Specimen-only scaffolding (`spec-*`). Never load it in the prototype |
| `assets/relay-logo.svg`, `relay-logo-mono.svg` | Official Relay wordmark from the DS, in colour and `currentColor` versions |
| `components.html` | Specimen: our rendering next to the Storybook screenshot, per component |
| `screenshots/` | Storybook reference captures (2x), named by story id |
| `motion.js`, `motion/*.png` | Motion helpers built to the measured specs, and key-frame sheets from the DS motion videos |
| `fonts/` | Exact DS fonts: Basis Grotesque Pro and Radion B (licensed to Relay; private use only) |
| `phosphor-icons.txt` | All 1,530 Phosphor 2.1.1 icon names (the DS icon set) |

## 1. Token summary

**Naming.** `definition-property-pattern-role-scale-state`, e.g. `color-background-surface-critical-hover`. Use **semantic** tokens; drop to primitives only when no semantic token exists (Tokens/Getting Started).

### Colour
- **Primitives** (`--color-<palette>-<50…900>`): Sand (backgrounds, surfaces, borders, shadows), Gray (**text only**, plus `gray-white` / `gray-black`), Alpha (Sand-900 at 5–68% opacity, `alpha-100…700`), Lime (brand primary), Evergreen (brand secondary, adds `evergreen-1000 #002813`), Green, Red, Yellow, Blue, Purple, and data/illustration palettes Copper, Mauve, Sage, Olive.
- **App framing** (Foundations/Color/Applying color): three layers separate UI on the z-axis without shadows.
  - **Backgrounds**: page `--color-background-default` (sand-100 `#f9f8f1`), secondary `--color-background-alt` (sand-200).
  - **Surfaces**: cards, tables, modals and banners use `--color-background-surface-default` (sand-50 `#fcfbf8`), `surface-alt` (sand-200), and role surfaces `success / critical / warning / info / brand-primary / brand-secondary / magic`.
  - **Fills**: small, high-contrast elements such as buttons and badges use `--color-background-fill-default / inverse / success / critical / warning / info / brand-primary (lime-500) / brand-secondary (evergreen-800) / magic (purple-500)`. Fills never sit on fills.
- **Roles**: `success` green, `critical` red, `warning` yellow, `info` blue, `brand-primary` lime, `brand-secondary` evergreen, **`magic` purple: "insights or AI related items"**. That is the role for the AI cashflow feature.
- **Interaction states**: hover is 1 step from the base colour and pressed is 2 steps. Base ≤700 gets darker; base 800/900 gets lighter. Every surface and fill has `-hover` / `-active` tokens.
- **Border**: `default` sand-400, `subtle` sand-300, `bold` sand-600, plus `<role>-default` / `<role>-bold`.
- **Text**: `default #25201f`, `subtle #4d4747`, `disabled`, `inverse`, `inverse-subtle`, `inverse-disabled`, `link` evergreen-700, the role colours, and `magic #443db3`.
- **Icon**: `default` gray-800, `subtle` gray-700, `disabled`, inverse set, `link`, role colours, and `magic #6059d9`.

### Typography
- Families: `--text-font-basis` (Basis Grotesque: productive, about 80% of UI), `--text-font-radion` (Radion B: expressive headings and empty states), `--text-font-copernicus` (marketing; onboarding demo data), `--text-font-tobias` (display serif). Usage ratio is roughly 80 / 15 / 5.
- Sizes: Major Second scale on 16px, rounded: 11, 12, 14, 16, 20, 25, 32, 40, 51, 64, 72, 81, 96 (`--text-size-25…1000`).
- Weights: light 300, regular 400, medium 500, semibold 600, bold 700. Avoid regular at 11 and 12px.
- Line heights: tight .8 (display), regular 1.25 (headings, labels, numbers), loose 1.45 (body).
- Styles (`font` shorthands, plus `.rt-text-*` classes for the extras):

| Role | Tokens | Spec |
|---|---|---|
| Heading | `text-heading-xs/sm/md/lg/xl/2xl/3xl` | Radion 600, 16/20/25/32/40/51/64px, lh 1.25 |
| Display | `text-display-sm…3xl` | Radion 700, 40–96px, lh .8, ls −.03em, UPPERCASE |
| Display serif | `text-display-serif-xs…3xl` | Tobias 300 italic, 32–96px, lh .8, ls −.03em, UPPERCASE |
| Body | `text-body-sm/md/lg/xl` | Basis 400, 12/14/16/20px, lh 1.45 |
| Label | `text-label-xs/sm/md/lg/xl` | Basis 700, 11/12/14/16/20px, lh 1.25. `xs` is UPPERCASE with ls .04em |
| Label light | `text-label-light-sm…xl` | Basis 500, 12–20px, lh 1.25 |
| Number | `text-number-sm…5xl` | Basis 400, 12–51px, lh 1.25, tabular-nums. 2xl and up get ls −.03em |
| Number bold | `text-number-bold-sm…5xl` | as Number at 500 |

Rules: body for anything over 2 lines; labels for component text (buttons use `label-md`); headings use Radion by default, with Basis allowed as a modifier for long-form headings.

### Size, space, layout
- **Spacing** (`--space-*`): 8px base, and the suffix is a percentage of 8px: 0, 25=2, 50=4, 75=6, 100=8, 150=12, 200=16, 250=20, 300=24, 400=32, 500=40, 600=48, 700=56, 800=64, 1000=80, 1200=96. Small (0–8) for icon gaps and badge or tooltip padding; medium (12–24) for component padding and form spacing; large (32+) between page sections.
- **Size** (`--size-*`): 0–96px in finer steps (adds 28, 36, 44, 72, 88). Used for heights, for example Button `xs` 32, `sm` 36, `md` 40, `lg` 44, `xl` 56.
- **Breakpoints**: sm 544, md 768, lg 1024, xl 1280, 2xl 1440.
- **Viewports** (the responsive-prop keys): `narrow` (max-width: 768px), `regular` (min-width: 768px), `wide` (min-width: 1280px). Responsive props take `{narrow, regular, wide}`.

### Shape, shadow, motion
- Radius: 0, 50=2, 100=4 (buttons and inputs), 150=6, 200=8, 300=12, 400=16, round=9999.
- Border width: 0, 100=1, 200=2, 400=4.
- Focus ring: `--shape-focus-ring-default: #a7c9b7 3px solid` (evergreen-400), and `--shape-focus-ring-critical: #ee8c9b 3px solid`. Applied as `outline`, with the border set to `color-border-brand-secondary-bold`.
- Shadows (Sand-700 tinted): `--shadow-sm`, `--shadow-md`, `--shadow-lg`, `--shadow-expressive` (Sand-900, marketing and celebration).
- **Motion**: the DS publishes principles and example videos, not tokens. See **§4 Motion** for measured durations and easings, published as `--motion-*` in tokens.css and implemented in `motion.js`.

### Icons
Phosphor Icons 2.1.1 web font, loaded from unpkg (`regular`, `bold`, `duotone` stylesheets). Markup is `<i class="ph ph-<name>">` (or `ph-bold`, `ph-duotone`). Sizes: `xs…xl`. Colour: `--color-icon-*`, default `color-icon-default`. Any of the 1,530 names in `phosphor-icons.txt` is valid. Names used in the DS stories: x, credit-card, heart, info, check, layout, gear, stack, magnifying-glass, caret-down, caret-up, caret-right, arrow-right, arrow-left, arrow-up-right, arrow-square-out, arrow-clockwise, trash, warning, user, users, star, sort-ascending, sort-descending, seal-check, paper-plane-tilt, x-circle, check-circle, swap, sign-out, receipt, question, pulse, prohibit, plus, minus, pencil-simple, magic-wand, lightning, clock-countdown, bell-ringing, bell-slash, bookmarks, chat-circle. Suggested for the cashflow feature: `magic-wand` / `sparkle` (AI, used with the magic role), `chart-line-up`, `trend-up`, `trend-down`, `calendar-dots`, `wallet`, `bank`, `piggy-bank`, `hourglass-medium` (runway), `scales` (affordability), `chat-circle-dots`, `paper-plane-right` (send prompt), `arrow-counter-clockwise`, `push-pin`.

## 2. Fonts

**The exact DS fonts are bundled.** Basis Grotesque Pro (400, 500, 700) and Radion B (Demi 600, Bold 700) are in `fonts/`. They're the same files Relay's Storybook serves, and `tokens.css` loads them with `@font-face`. They're licensed to Relay: use them in this private prototype only, and never publish or redistribute them. If the prototype is ever shared publicly, delete `fonts/` and the substitutes below take over automatically.

They were verified against Storybook by measuring the same strings with canvas at 100px:

| String | Storybook | Ours |
|---|---|---|
| Basis 400 body string | 2383 | **2383** |
| Basis 700 "Send payment" | 682 | **682** |
| Radion 600 heading string | 1295 | **1295** |

**Load order** for every family: a locally installed copy (`local()`), then the bundled file, then the Google substitute.

| DS font | Status | Fallback, and why |
|---|---|---|
| **Basis Grotesque** (body, labels, numbers) | bundled | **Instrument Sans**. Width within 0.1% at regular and 1% at bold, so labels and table columns size the same. (Hanken Grotesk matched regular, but its bold runs 5% narrow.) |
| **Radion B** (headings, display) | bundled | **Familjen Grotesk**. Width +1% and identical x-height at semibold. |
| Copernicus (marketing) | not bundled; not used in product UI | Source Serif 4 |
| Tobias (display serif, marketing) | not bundled; not used in product UI | Fraunces |

The fallback fonts load from Google: `https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Familjen+Grotesk:wght@400;500;600;700&display=swap`.

## 3. Architecture: atomic, one definition per component

The CSS mirrors how Telegraph is built in React: atoms are defined once, and everything larger composes them. A control nested in a Modal or a Table cell is the same TextInput, Checkbox or Button atom. It inherits the atom's hover, focus ring, error and disabled states, and its spec changes in exactly one place.

| Layer | Contains | May do | May not do |
|---|---|---|---|
| **Base** (`components/base/`) | box-sizing, global DS focus-ring fallback (`:where(...):focus-visible`, specificity 0), reduced motion | set defaults every component inherits | style any component |
| **Atoms** | Icon, Spinner, Typography, Button, IconButton, Badge, Token, Avatar, Divider, Field, TextInput, TextArea, Checkbox, Radio, ProgressBar, SkeletonLoader, Overlay | own all visual states (`:hover/:active/:focus-visible/:disabled`, `[aria-invalid]`, `[data-state]`) and expose `.is-hover/.is-active/.is-focus` mirrors for static mocks | reach into other components |
| **Molecules** | ToggleGroup, Tabs, Tooltip, Popover, Card, Banner, SystemAlert, Toast, ContextMessage, Table cells | arrange atoms; style their *own* parts; set an atom's slot variables (`--tg-spinner-color`, `--tg-btn-*`) | restyle an atom's colour, border, font or focus; wrap a raw `<input>` |
| **Organisms** | PageHeader, Table, Menu, Modal, Side Panel, SideNav, NavSidebar | same as molecules | same as molecules |
| **Layout** | Box, Flex, Stack, Inline, Spread, PageLayout | spacing and arrangement only | colour or type |

**Files.** `components/<layer>/<name>.css` is one file per component, and `components.css` bundles them in layer order. `specimen.css` holds specimen-only scaffolding (`spec-*`: story placeholder tiles, demo wrappers); the prototype never loads it.

**Lint** (`lint.py`, run before every build; the build refuses on any violation):
1. **Ownership:** a class is defined standalone in exactly one component file.
2. **Composition:** a file may target another component's class only with layout properties (`margin`, `flex`, `width`, `position`…) or `--tg-*` slot variables.
3. **No re-implemented controls:** composites may not use `:focus-within` or style raw `<input>` elements; they must compose TextInput.
4. **No look-alikes:** every `<button|input|textarea|select>` in a specimen is a DS atom, with no inline-styled controls and no stand-in classes.
5. **Focus (browser test):** every focusable element is focused programmatically and must show the DS ring (`#a7c9b7` or `#ee8c9b`), never the browser's or OS's default.

**Why this matters.** An earlier pass built components in parallel groups, and composites drew their own copies of atoms. The modal's Notes field had no focus style, so the browser fell back to the OS focus ring, which follows the macOS accent colour (orange). Under this structure that can't happen: the field *is* `.tg-textarea`, and the base layer guarantees the DS ring even on an element nobody styled.

**Logo.** `assets/relay-logo.svg` is the official Relay wordmark, extracted from the DS (Components/Nav Sidebar), in `--color-evergreen-800`. `assets/relay-logo-mono.svg` uses `fill="currentColor"` for inverse surfaces; on the evergreen SideNav, set `color: var(--color-icon-brand-primary)`.

## 4. Motion: how Relay actually moves

Foundations/Motion publishes principles (Intentional, Physical, Contextual, Accessible), use cases (Continuity, Progress, Attention, Physicality) and 12 example videos. It publishes no tokens. The values below are **measured**:
- **Live components:** I triggered each one in Storybook, sampled opacity, transform and position every frame, and least-squares fitted a `cubic-bezier` and a duration. The table gives the error.
- **Example videos:** frame-by-frame analysis at 30fps, with movement detection and key-frame contact sheets saved to `motion/*.png`.

They're published as `--motion-*` tokens in `tokens.css` and implemented in `motion.js`.

### Measured from live components

| Pattern | Property | Duration | Easing (fit) | Fit error | Notes |
|---|---|---|---|---|---|
| **Modal enter** | opacity 0→1 + scale **1.05→1** | 300ms | `cubic-bezier(0.2, 0, 0, 1)` | rms 0.005 | Settles *down* onto the page. This is the DS's own `rt-duration-300 rt-ease-[cubic-bezier(0.2,0,0,1)]` |
| **Side Panel enter** | translateX(100%)→0 + opacity | 300ms | `cubic-bezier(0.2, 0, 0, 1)` | rms 0.005 | Same curve as Modal |
| Overlay (backdrop) | opacity | 300ms | ease-out | rms 0.010 | Runs alongside the dialog |
| Tooltip | opacity | 200ms | ease-out | rms 0.010 | Matches the CSS module `_fadeIn .2s ease-out`. Instant (no fade) when another tooltip just closed |
| ToggleGroup selection | thumb translateX + scaleX 0.963→1 | ~300ms | ≈ `cubic-bezier(0.3, 0.6, 0.3, 1)` | rms 0.004 | Shared-layout animation (spring-like); the thumb travels between items |
| Button `hoverText` | both labels translateY one button-height; **no fade** | ~370ms | `cubic-bezier(0.16, 1, 0.3, 1)` | rms 0.007 | `overflow: hidden` does the reveal |
| Button / IconButton colour | bg, shadow, border | 80ms | ease-out | from CSS | |
| Inputs | bg + border 50ms, outline 100ms | | ease | from CSS | |
| Card (interactive) | transform, shadow, bg, border | 100ms | `cubic-bezier(0, 0, 0.2, 1)` | from CSS | |
| Popover, Menu | none | 0 | | measured | Appear instantly |

### Read from the Foundations/Motion videos

| Video (use case) | What happens | Timing |
|---|---|---|
| Numbers: **utilitarian** | The value tweens from old to new (1,000 → 1,303 → 1,453 → 1,552 → 1,568) | 400ms, ease-out cubic (53% done at 25% of the time, 80% at 42%, 96% at 67%) |
| Numbers: **expressive** | Odometer: only the changed digits roll vertically, staggered left to right | ~500–830ms per change |
| **Entry** (modal) | Backdrop dims and blurs; the modal fades in while settling from slightly larger | ~333ms |
| **Next** (Progress) | The outgoing step fades while drifting toward the exit side; the incoming step fades in from the opposite side. Back reverses it | 200ms out + 200ms in, ~24px drift |
| **Change** (continuity) | An element that persists (the card) glides to its new position; new content (the form) then fades in below | ~500ms ease-in-out, then ~150ms |
| **Continuity** (Money out card) | When the period changes, bar heights tween and amounts count to their new values together; the comparison label swaps | ~400ms |
| **Hover** | Button hover text (see above); the fill steps one shade darker | ~250–370ms |
| **Toggle** | The knob slides and the track colour changes | 100–130ms |
| **Feedback** | Spinner in the input's trailing slot | 1s linear, continuous |
| **Selection** | ToggleGroup: the pressed item darkens, then the thumb slides to it | 150–300ms |
| **Attention** | Toast rises from behind the Relay button and settles; dismiss slides down and fades | ~330ms in, ~300ms out |
| **Physicality** | The card tilts in 3D toward the pointer with a moving sheen | ~800ms smooth settle |

### Rules for "Ask Relay"
- **Artifacts enter like a Modal:** 300ms emphasized, settling from scale 1.02–1.05. An answer appearing *is* an entry.
- **Never jump a number:** forecast totals, runway months and balances use `countTo` (utilitarian, 400ms). Use `rollTo` (expressive) only for hero moments, such as the first reveal of a runway figure.
- **Charts follow Continuity:** when the range changes (30D, 90D, 12M), bars and lines tween to their new values (~400ms, `--motion-easing-number`) together with their labels. Never redraw from zero.
- **Follow-up questions follow Progress:** a drill-down moves forward (exit left, enter from the right); going back reverses it.
- **AI "thinking" follows Feedback:** a Spinner or SkeletonLoader shimmer. Don't invent bouncing dots.
- **Respect reduced motion:** `tokens.css` zeroes every duration, and `motion.js` jumps straight to end states.

## 5. Components

### Atoms

#### Icon

*File:* `components/atoms/icon.css`

**TelegraphIcon** · (no status shown in docs) · Phosphor 2.1.1

```html
<i class="tg-icon tg-icon--md tg-icon--default ph ph-credit-card"></i>   <!-- ph | ph-bold | ph-duotone -->
```

| Prop | Values |
|---|---|
| size | xs 10px · sm 14px · md 18px (default) · lg 20px · xl 24px (all raw `rt-text-[Npx]`) |
| weight | regular (`ph`), duotone (`ph-duotone`), bold (`ph-bold`) |
| color | any `--color-icon-*`: default, subtle, brand-primary, brand-secondary, info, success, warning, critical, magic, inverse, disabled |

- Default story: `ph-duotone ph-credit-card`, 18px, `--color-icon-critical`.
- Icons inside components take the component's size (Button 20, Tabs 18, Token/Badge 14).

#### Spinner

*File:* `components/atoms/spinner.css`

**Status:** shared DS primitive (CSS module `_spinner_1fs4p`), used by Button, IconButton and TextInput loading states. One implementation; hosts set colour through the `--tg-spinner-color` slot.

```html
<svg class="tg-spinner" viewBox="0 0 48 48" aria-label="Loading">
  <circle class="tg-spinner__track" cx="24" cy="24" r="20"/>
  <circle class="tg-spinner__arc" cx="24" cy="24" r="20" stroke-dasharray="92"/>
</svg>
```

| Spec | Value |
|---|---|
| Size | 20px (`--size-250`); `--sm` 16, `--lg` 24 |
| Stroke | 4px (in a 48 viewBox), `--color-icon-default` by default; track `stroke-opacity: .1`; arc `stroke-linecap: round`, dasharray 92 |
| Motion | `rt-spin` 1s linear infinite (Foundations/Motion › Feedback) |

#### Typography (Heading, Text, Number)

*File:* `components/atoms/typography.css`

**Status:** Heading / Text Stable · Number Beta. Styling = the `.rt-text-*` class from tokens.css (it carries letter-spacing, uppercase and tabular-nums). `.tg-heading/.tg-text/.tg-number` only reset the margin. Colour via `.tg-typo--<token>`, align via `.tg-typo--start|center|end`. With no `color` prop the text inherits (black in Storybook).

| Component | Prop `displayLevel` (default) | Classes | Default tag |
|---|---|---|---|
| Heading | heading-xs…3xl, display-sm…3xl, display-serif-xs…3xl (`text-heading-lg`) | `.rt-text-heading-*` 600 Radion, 1.25 · `.rt-text-display-*` 700 Radion .8, -.03em, uppercase · `.rt-text-display-serif-*` 300 Tobias .8, -.03em, uppercase | `h1`. Override with `level` h1–h6 (visual and semantic levels are independent) |
| Text | body-sm…xl, label-xs…xl, label-light-sm…xl (`text-body-md`) | `.rt-text-body-*` 400/1.45 · `.rt-text-label-*` 700/1.25 (xs: 11px, .04em, uppercase) · `.rt-text-label-light-*` 500/1.25 | `p`. `small` for body-sm and label-xs. `tagType` overrides |
| Number | number-sm…4xl, number-bold-sm…4xl (`text-number-md`) | `.rt-text-number-*` 400 tabular-nums. 2xl and up get -.03em · bold = 500 | `p` (`as`) |

Sizes: 11 (`--text-size-25`), 12, 14, 16, 20, 25, 32, 40, 51, 64, 72, 81, 96. Colour tokens shown in the stories: `--color-text-default`, `--color-text-brand-primary`, `--color-text-brand-secondary`, `--color-text-critical`. Number's `color` defaults to `color-text-default`, `align` to start. Props accept responsive values.

#### Button

*File:* `components/atoms/button.css` · *Composes:* Spinner

**TelegraphButton** · Stable · Meets accessibility requirements

```html
<button class="tg-button tg-button--{variant} tg-button--{size}" type="button">
  <span class="tg-button__body">
    <span class="tg-button__content">
      <span class="tg-button__visual"><i class="ph ph-magnifying-glass"></i></span>  <!-- leadingVisual -->
      <span class="tg-button__label">Label</span>
      <span class="tg-button__visual"><i class="ph ph-arrow-right"></i></span>       <!-- trailingVisual -->
    </span>
    <span class="tg-button__hover">…</span>          <!-- only with hoverText (+ .tg-button--has-hover) -->
  </span>
  <span class="tg-button__spinner"><span class="tg-spinner"></span></span>  <!-- loading only -->
</button>
```
Render as `<a>` (or router link) with the same classes for navigation.

| Prop | Values | Default |
|---|---|---|
| variant | primary, secondary, tertiary, tertiary-inverse, critical, brand-secondary | primary |
| size | xs, sm, md, lg, xl | md |
| fullWidth / rounded / disabled / loading | boolean | – |
| leadingVisual / trailingVisual | icon element | – |
| hoverText | string | – |
| type | button, submit, reset | button |

**Shared:** border `--shape-border-100` solid; radius `--shape-radius-100` (rounded: `--shape-radius-round` + padding-x `--space-250`); gap `--space-100`; inner content gap below; transition bg/box-shadow/border-color `.08s ease-out` (raw); label `.rt-text-label-md`; icons 20px (raw `rt-text-[20px]`).

| Size | Height | Min-width | Padding-x | Content gap | Label | Icon |
|---|---|---|---|---|---|---|
| xs | `--size-400` (32) | `--size-800` | `--space-100` | `--space-50` | label-md | 18px* |
| sm | `--size-450` (36) | `--size-900` | `--space-150` | `--space-50` | label-md | 18px* |
| md | `--size-500` (40) | `--size-1000` | `--space-200` | `--space-75` | label-md | 20px |
| lg | `--size-550` (44) | `--size-1100` | `--space-200` | `--space-75` | label-lg | 20px* |
| xl | `--size-700` (56) | `--size-1200` | `--space-250` | `--space-100` | label-xl | 24px* |

\* inferred from Icon Button size map; Button stories only show md visuals.

| Variant | Bg | Hover | Active | Text | Icon | Border | Disabled bg / text |
|---|---|---|---|---|---|---|---|
| primary | `--color-background-fill-brand-primary` | `…-brand-primary-hover` | `…-brand-primary-active` | `--color-text-default` | `--color-icon-default` | transparent | `--color-background-alt` / `--color-text-disabled` |
| secondary | `--color-background-surface-default` | `…-surface-default-hover` | `…-surface-default-active` | text-default | icon-default | `--color-border-subtle` | background-alt / text-disabled |
| tertiary | transparent | `--color-alpha-100` | `--color-alpha-200` | text-default | icon-default | transparent | transparent / text-disabled |
| tertiary-inverse (on dark) | transparent | `--color-background-fill-inverse-hover` | `…-inverse-active` | `--color-text-inverse` | `--color-icon-inverse` | transparent | transparent / `--color-text-inverse-disabled` |
| critical | `--color-background-fill-critical` | `…-critical-hover` | `…-critical-active` | text-inverse | icon-inverse | transparent | background-alt / text-disabled |
| brand-secondary | `--color-background-fill-brand-secondary` | `…-brand-secondary-hover` | `…-brand-secondary-active` | `--color-text-brand-primary` | `--color-icon-brand-primary` | transparent | background-alt / text-disabled |

- Focus-visible: border `--color-border-brand-secondary-bold` + outline `--shape-focus-ring-default` (critical: `--color-border-critical-bold` + `--shape-focus-ring-critical`, inferred from `_error_` class).
- Disabled: `cursor:not-allowed`; icon `--color-icon-disabled`. Docs: avoid disabled buttons (a11y).
- Loading: content opacity 0 (keeps width), centered spinner `--size-250`, `rt-spin 1s linear infinite`.
- Full width: `width:100%`. Hover text: second label layer (absolute, full body) replaces label on hover; designed for full-width buttons.
- Keyboard: Tab focuses; Space / Enter activate.

**Guidelines (Button/Guidelines)**

| Do | Don't |
|---|---|
| Use sentence case ("Unsubscribe from emails") | Title Case or ALL CAPS labels |
| Mix variants to create hierarchy (secondary "View settings" + primary "Create rule") | Place multiple primary buttons together |
| Keep hoverText shorter than the label | hoverText longer than the label (gets truncated) |
| Use `as="a"`/router link for navigation | Use a `<button>` + onClick for navigation |
| Use rounded only for branded moments (empty states, onboarding) | Use rounded in product UI generally |

#### Icon Button

*File:* `components/atoms/icon-button.css` · *Composes:* Spinner

**TelegraphIconButton** · Stable · Meets accessibility requirements

```html
<button class="tg-icon-button tg-icon-button--{variant} tg-icon-button--{size}" aria-label="Like">
  <i class="ph ph-heart"></i>
</button>
```

| Prop | Values | Default |
|---|---|---|
| variant | primary, secondary, tertiary, tertiary-inverse, critical (+ brand-secondary in stories) | primary |
| size | xs, sm, md, lg, xl | md |
| icon | Phosphor name | – |
| weight | regular, bold, duotone | regular |
| tooltip / aria-label | string (one required) | '' |
| loading / disabled / rounded | boolean | false |

| Size | Box (w = h) | Icon |
|---|---|---|
| xs | `--size-400` (32) | 18px (raw) |
| sm | `--size-450` (36) | 18px |
| md | `--size-500` (40) | 20px |
| lg | `--size-550` (44) | 20px |
| xl | `--size-700` (56) | 24px |

- Colours/states identical to Button table above (no padding, no min-width). Icon colour per variant: primary/secondary/tertiary `--color-icon-default`; critical/tertiary-inverse `--color-icon-inverse`; brand-secondary `--color-icon-brand-primary`; disabled `--color-icon-disabled`.
- Radius `--shape-radius-100`; rounded `--shape-radius-round`.
- Loading: icon opacity 0, spinner `--size-250` centred.
- Always provide `tooltip` (preferred) or `aria-label`; tooltip may be skipped only for universally understood icons, and then aria-label is mandatory. Use `as` link for navigation.

#### Badge

*File:* `components/atoms/badge.css`

**TelegraphBadge** · Stable · Meets accessibility requirements

```html
<span class="tg-badge tg-badge--{variant} [tg-badge--bold] [tg-badge--lg]"><i class="ph-bold ph-check"></i>Paid</span>
```

| Prop | Values | Default |
|---|---|---|
| variant | primary, secondary, success, critical, warning, info, magic | primary |
| size | md, lg | md |
| bold | boolean | false |
| icon | Phosphor name (rendered bold 14px) | – |

| Size | Height | Padding-x | Radius | Gap | Type |
|---|---|---|---|---|---|
| md | `--size-250` (20) | `--space-50` | `--shape-radius-50` | `--space-50` | `.rt-text-label-light-sm` |
| lg | `--size-350` (28) | `--space-100` | `--shape-radius-100` | `--space-50` | `.rt-text-label-light-md` |

| Variant | Bg | Text | Icon | Bold bg | Bold text |
|---|---|---|---|---|---|
| primary | `--color-background-surface-brand-primary` | `--color-text-default` | `--color-icon-default`* | `--color-background-fill-brand-secondary` | `--color-text-inverse` |
| secondary | `--color-background-fill-default` | `--color-text-subtle` | `--color-icon-subtle` | `--color-background-fill-inverse` | text-inverse |
| success | `--color-background-surface-success` | `--color-text-success` | `--color-icon-success` | `--color-background-fill-success` | text-inverse |
| critical | `--color-background-surface-critical` | `--color-text-critical` | `--color-icon-critical`* | `--color-background-fill-critical` | text-inverse |
| warning | `--color-background-surface-warning` | `--color-text-warning` | `--color-icon-warning`* | `--color-background-fill-warning` | `--color-text-default` |
| info | `--color-background-surface-info` | `--color-text-info` | `--color-icon-info` | `--color-background-fill-info` | text-inverse |
| magic | `--color-background-surface-magic` | `--color-text-magic` | `--color-icon-magic`* | `--color-background-fill-magic` | text-inverse |

\* not shown in stories; follows the pattern. Bold icons assumed to match bold text colour.

- Choose the variant by role (status semantics). md is default; reserve lg for specific cases.
- Bold: extra contrast, use sparingly for critical information.
- Icon only as an addition to text, never alone.
- Table cell wrapper `TelegraphTable.Cell.Badge` (align start/center/end) reuses this badge; not covered here.

#### Token

*File:* `components/atoms/token.css`

**TelegraphToken** · Beta · Not reviewed for accessibility. Compact filter/selection chip.

```html
<div role="group" class="tg-token tg-token--{variant} tg-token--{size} tg-token--removable [tg-token--clickable]">
  <div class="tg-token__label"><i class="tg-token__icon ph-duotone ph-credit-card"></i>Label</div>  <!-- <button> when clickable -->
  <button class="tg-token__remove" aria-label="Remove Label"><i class="ph-bold ph-x"></i></button>
</div>
```

| Prop | Values | Default |
|---|---|---|
| variant | default, inverse | default |
| size | sm, md, lg | md |
| icon | Phosphor name (rendered duotone 14px) | – |
| removable / onRemove | boolean | true |
| as | div, button (clickable, needs onClick) | div |
| isRemoveButtonFocusable | boolean | true |

| Size | Height | Label padding-left | Remove margin-right | Gap | Type |
|---|---|---|---|---|---|
| sm | `--size-250` (20) | `--space-75` | `--space-75` | `--space-50` | `.rt-text-label-sm` |
| md | `--size-300` (24) | `--space-100` | `--space-100` | `--space-50` | label-sm |
| lg | `--size-400` (32) | `--space-100` | `--space-100` | `--space-75` | `.rt-text-label-md` |

Non-removable: label padding-x on both sides, no remove button.

| Variant | Bg | Hover (clickable only) | Active (clickable only) | Text | Icons |
|---|---|---|---|---|---|
| default | `--color-background-fill-default` | `…-fill-default-hover` | `…-fill-default-active` | `--color-text-default` | `--color-icon-default` |
| inverse | `--color-background-fill-inverse` | `…-fill-inverse-hover`* | `…-fill-inverse-active`* | `--color-text-inverse` | `--color-icon-inverse` |

Radius `--shape-radius-100`, border 1px transparent. Remove button: 16×16 (`--size-200`), `ph-bold ph-x` 14px (raw), focus `--shape-focus-ring-default` + `--color-border-brand-secondary-bold`. \* inverse hover not shown in stories; inferred.

- Hover/active only when an onClick is present. Use `isRemoveButtonFocusable={false}` to drop the × from tab order.

#### Avatar

*File:* `components/atoms/avatar.css`

**Status:** Stable · meets accessibility requirements.

```html
<div class="tg-avatar [tg-avatar--sm|--lg|--xl] tg-avatar--<color>"><span>EP</span></div>
<div class="tg-avatar tg-avatar--image"><img src alt></div>
<div class="tg-avatar tg-avatar--icon"><i class="ph ph-user"></i></div>
```

| Size | Box | Initials font |
|---|---|---|
| sm | `--size-250` 20 | 700 8px/1.5 (raw), .05em |
| **md** (default) | `--size-300` 24 | 700 11px (`--text-size-25`) |
| lg | `--size-400` 32 | 700 14px (`--text-size-75`) |
| xl | `--size-800` 64 | 700 25px (`--text-size-300`) |

| Colour | Background / text |
|---|---|
| hashed default (observed) | `--color-copper-700`/inverse, `--color-copper-500`/inverse, `--color-copper-200`/default, `--color-mauve-200`/default, `--color-sage-200`/default, `--color-background-fill-brand-secondary`/inverse |
| `color='red'` | `--color-red-500` / `--color-text-inverse` |
| `color='blue'` | `--color-blue-500` / `--color-text-inverse` |
| green / lime / purple / neutral | not captured (see gaps) |
| image / icon type | `--color-background-default-hover`. Icon 20px at lg, `--color-icon-brand-secondary` |

Round (`--shape-radius-round`), overflow hidden, no border. Text is cut to initials unless `renderFullText`. The default colour is hashed from `text`, and `color` overrides it.

#### Divider

*File:* `components/atoms/divider.css` · *Composes:* Button

**Status:** Stable (not reviewed for accessibility). `TelegraphDivider`

```html
<div class="tg-divider [tg-divider--dashed] [tg-divider--vertical] [tg-divider--bleed]" role="separator">
  <span class="tg-divider__line"></span>
  <small class="tg-divider__text">or</small>            <!-- or .tg-divider__content -->
  <span class="tg-divider__line"></span>
</div>
```

| Prop | Values | Default | CSS |
|---|---|---|---|
| color | BorderColorToken | docs: `color-border-subtle`; **rendered default story: `--color-border-default`** | `--tg-divider-color` |
| strokeWidth | `shape-border-100/200/400` (1/2/4px) | `--shape-border-100` | `--tg-divider-stroke` |
| dashed | true (4px dash / 4px gap) or number[] | – | `.tg-divider--dashed` or `--tg-divider-fill: repeating-linear-gradient(to right, c 0 8px, transparent 8px 12px)` for `[8,4]` |
| direction | horizontal, vertical | horizontal | `.tg-divider--vertical` (column, stretches) |
| bleed | boolean: extend to Card edges | false | margin `0 calc(-1 * --tg-card-pad)` |
| text / children | centred content | – | gap `--space-100`; text `--text-label-xs` uppercase, `--color-text-subtle` |

#### Field (label, helper, error)

*File:* `components/atoms/field.css` · *Composes:* TextInput

**Status:** the Form label/helper/error pattern (Components/Form) shared by TextInput, TextArea and any custom control. Composites (Modal, Side Panel, Popover, Banner) must use it rather than drawing their own labels.

```html
<div class="tg-field [tg-field--error]">
  <div class="tg-field__label-row"><label class="tg-field__label" for="x">Label</label><span class="tg-field__required">*</span></div>
  <div class="tg-input">…</div>   <!-- or <textarea class="tg-textarea"> -->
  <span class="tg-field__helper">Helper</span> | <span class="tg-field__error">Error</span>
</div>
```

| Part | Spec |
|---|---|
| Wrapper | column, gap `--space-50`, full width |
| Label | `--text-label-md`; colour inherits (DS sets none) |
| Helper | `--text-body-md`, `--color-text-subtle` |
| Error | `--text-body-md`, `--color-text-critical`; `.tg-field--error` puts the control into its critical border + critical focus ring |

#### TextInput

*File:* `components/atoms/text-input.css` · *Composes:* Spinner

**Status:** Stable · meets a11y · `TelegraphInput`.

```html
<div class="tg-field [tg-field--error]">
  <div class="tg-field__label-row"><label class="tg-field__label" for="x">Label</label></div>
  <div class="tg-input tg-input--lg [tg-input--has-leading|--has-trailing]" [aria-invalid="true"]>
    <div class="tg-input__leading"><i class="ph ph-magnifying-glass tg-input__visual-icon"></i></div>
    <input class="tg-input__control" id="x" placeholder="…">
    <div class="tg-input__trailing">…</div>
  </div>
  <div class="tg-field__helper">Helper</div> | <div class="tg-field__error">Message</div>
</div>
```

| Size | Height | Control padding-x | Font |
|---|---|---|---|
| xs | `--size-400` (32) | `--space-100` | `--text-body-md` |
| sm | `--size-450` (36) | `--space-100` | `--text-body-md` |
| md | `--size-500` (40) | `--space-150` | `--text-body-md` |
| **lg (default)** | `--size-550` (44) | `--space-150` | `--text-body-md` |
| xl | `--size-600` (48) | `--space-200` | `--text-body-xl` |

| State | Border | Background | Text |
|---|---|---|---|
| Default | `--color-border-subtle` | `--color-gray-white` | `--color-text-default`; placeholder `--color-text-disabled` |
| Hover | `--color-border-bold` | – | – |
| Focus (verified on focused Storybook input) | `--color-border-brand-secondary-bold` + outline `--shape-focus-ring-default` | – | – |
| Disabled | `--color-border-subtle` | `--color-background-surface-alt` | `--color-text-disabled`, cursor not-allowed |
| Error | `--color-border-critical-bold` (hover same) | – | message `--text-body-md` `--color-text-critical`; focus ring `--shape-focus-ring-critical` (inferred) |
| Loading | trailing 20px spinner (`--size-250`), wrapper pr `--space-150`, control pr `--space-75` | | |
| appearance=subtle | transparent → hover `--color-border-bold` + white bg | transparent | |

Shared: border `--shape-border-100`, radius `--shape-radius-100`, field gap `--space-50`, label `--text-label-md` (colour inherited), helper `--text-body-md` `--color-text-subtle`. Visuals: wrapper px `--space-150`, control px `--space-75`, icon 18px `--color-icon-default`, trailing gap `--space-150`. Actions: wrapper px `--space-75`, action = xs ghost button (h `--size-400`) / icon button 32. Props: label, placeholder, helperText, size ('lg'), required, loading, disabled, error (string|true), leadingVisual, trailingVisual, leadingAction, trailingAction, appearance ('default'), mask. Usage: give `error` a descriptive message; with `error={true}` show the message elsewhere. Subtle appearance for tables / repeated borders.

#### TextArea

*File:* `components/atoms/text-area.css`

**Status:** Stable · meets a11y · `TelegraphTextArea`. DOM: `.tg-field` > label row + `<textarea class="tg-textarea">` + helper/error.

| Property | Value |
|---|---|
| Height | 115px (raw `rt-h-[115px]`), resize vertical |
| Padding | `--space-100` `--space-150` |
| Font | `--text-body-md`; placeholder `--color-text-disabled` |
| Default / hover | border `--color-border-subtle` → `--color-border-bold`; bg `--color-gray-white` |
| Focus (verified) | border `--color-border-brand-secondary-bold`, outline `--shape-focus-ring-default` |
| Disabled | bg `--color-background-surface-alt`, text `--color-text-disabled`, border subtle |
| Error | border `--color-border-critical-bold`; message `--color-text-critical` |

Props: label, placeholder, helperText, required, disabled, error. Scrollbar hidden (`_hideScroll`).

#### Choice (label row for Checkbox and Radio)

*File:* `components/atoms/choice.css`

**Status:** shared label pattern used by Checkbox and Radio (DS renders the same row for both). Owned once here.

| Part | Spec |
|---|---|
| Row `.tg-choice` | inline-flex, align start, width fit; `cursor: pointer` (`not-allowed` when the control is disabled) |
| Label `.tg-choice__label` | `--text-label-light-md` (500 14/1.25), `--color-gray-black`, padding-left `--space-100` |
| Helper `.tg-choice__helper` | `--text-body-sm`, `--color-text-subtle`; in `.tg-choice--error` `--color-red-600` |
| Group `.tg-choice-group` | fieldset, column, gap `--space-100`; legend `--text-label-light-md`; error `--text-body-md` `--color-text-critical` |

#### Checkbox

*File:* `components/atoms/checkbox.css`

**Status:** Stable (TelegraphCheckbox). Exact values from the DS CSS module `_checkbox*_wr963`. Shares the `.tg-choice` label row with Radio.

```html
<label class="tg-choice">
  <button class="tg-checkbox" role="checkbox" aria-checked="true" data-state="checked"><i class="ph-bold ph-check"></i></button>
  <span class="tg-choice__text"><span class="tg-choice__label">Label</span><span class="tg-choice__helper">Helper text</span></span>
</label>
```

| Part / state | Spec |
|---|---|
| Box | 20×20 (`--size-250`), radius `--shape-radius-100`, border 1px `--color-border-subtle`, bg `--color-gray-white` |
| Hover | border `--color-border-bold` |
| Focus-visible | border `--color-border-brand-secondary-bold` + outline `--shape-focus-ring-default` |
| Checked / indeterminate | bg `--color-background-fill-brand-secondary` (hover `…-hover`), no border; icon `ph-bold ph-check` / `ph-minus` 14px `--color-icon-inverse` |
| Disabled | bg `--color-background-surface-alt`, border subtle; checked/indeterminate bg + border `--color-icon-disabled` |
| Error | border `--color-border-critical-bold`; checked bg `--color-background-fill-critical`; focus ring `--shape-focus-ring-critical`; helper `--color-red-600` |
| Label | `.rt-text-label-light-md` (500 14/1.25), `--color-gray-black`, padding-left `--space-100` |
| Helper | `--text-body-sm`, `--color-text-subtle`, padding-left `--space-100` |
| Group | column, gap `--space-200` (stories) |

**Guidelines (Checkbox/Guidelines):** show one error message for the whole group, not one per checkbox.
**State classes:** `.is-hover`, `.is-focus` mirror the pseudo-states for static mocks.

#### Radio

*File:* `components/atoms/radio.css`

**Status:** Stable (TelegraphRadio). Exact values from the DS CSS module `_radio*_1kwt9`; checked state verified live.

```html
<div class="tg-choice-group" role="radiogroup">
  <label class="tg-choice"><button class="tg-radio" role="radio" aria-checked="true" data-state="checked"><span class="tg-radio__dot"></span></button>
    <span class="tg-choice__text"><span class="tg-choice__label">Business address</span></span></label>
</div>
```

| Part / state | Spec |
|---|---|
| Control | 20×20, round, border 1px `--color-border-subtle`, bg `--color-gray-white` |
| Hover / focus | border `--color-border-bold` / `--color-border-brand-secondary-bold` + `--shape-focus-ring-default` |
| Checked | bg `--color-background-fill-brand-secondary` (hover `…-hover`), no border, 8px (`--size-100`) white dot |
| Disabled | bg `--color-background-surface-alt`; checked bg + border `--color-icon-disabled` |
| Error | border `--color-border-critical-bold`; checked bg `--color-background-fill-critical`; critical focus ring |
| Group | `fieldset` column gap `--space-100`; legend `.rt-text-label-light-md`; group error `--text-body-md` `--color-text-critical` |

Note: the Storybook "states" story renders its "selected" option unchecked; the checked spec above was read from a clicked radio.

#### ProgressBar

*File:* `components/atoms/progress-bar.css`

**Status:** Beta (not reviewed for accessibility). `TelegraphProgressBar` + `.Item`

```html
<div class="tg-progress [tg-progress--sm|lg]" role="progressbar" aria-valuenow="40" aria-valuemin="0" aria-valuemax="100">
  <div class="tg-progress__item" style="--progress:40%; [--tg-progress-color:var(--color-…)]"></div>
</div>
```

| Part | Spec |
|---|---|
| track | flex, gap `--space-25`, radius `--shape-radius-round`, bg `--color-background-fill-default`, overflow hidden |
| size | sm `--size-50` (4px) · md `--size-100` (8px, default) · lg `--size-150` (12px) |
| item | width = progress %, bg `--color-evergreen-600` (default `color`) + overlay `linear-gradient(to bottom left, transparent, rgba(255,255,255,.3))` (raw); last item end-radius round |

Props: `progress` (number), `color` (ColorToken, default `color-evergreen-600`), `size` (md), `ariaValueNow`, `children` (Items, each `progress` + `color`). Use either `progress` or Items, not both. Multi-segment: fewer than 3 segments, label each with a legend (12px swatch radius `--shape-radius-100`, `.rt-text-label-sm`, gap 6px, legend gap `--space-200`).

#### SkeletonLoader

*File:* `components/atoms/skeleton-loader.css`

**Status:** Beta (not reviewed for accessibility). `TelegraphSkeletonLoader` + `.Avatar`, `.Input`, `.Text`

```html
<div class="tg-skeleton [tg-skeleton--round]" style="width:400px;height:100px"></div>
<div class="tg-skeleton tg-skeleton--avatar-md [tg-skeleton--round]"></div>
<div class="tg-skeleton-input [tg-skeleton-input--xs…xl]">
  <div class="tg-skeleton tg-skeleton-input__field"></div><div class="tg-skeleton tg-skeleton-input__helper"></div>
</div>
<div class="tg-skeleton-text rt-text-body-md">   <!-- displayLevel = any .rt-text-* class -->
  <div class="tg-skeleton-text__line"><div class="tg-skeleton"></div></div> …
</div>
```

| Part | Spec |
|---|---|
| base | bg `--color-background-alt-hover`, radius `--shape-radius-100` (round → `--shape-radius-round`) |
| shimmer | `linear-gradient(-70deg, rgba(255,255,255,0) 30%, rgba(255,255,255,.4), …)` on `color-sand-300`, `background-size: 100vw 100vh; background-attachment: fixed; background-position: var(--shimmer-x) 0`; registered `@property --shimmer-x` animated on `:root` 1.2s linear infinite (-120vw → 120vw at 70%, then hold), so all skeletons shimmer in sync. Reduced motion: 2s linear pulse sand-300 ↔ sand-400 (exact DS values) |
| Avatar size | sm `--size-250` · md `--size-300` (default) · lg `--size-400` · xl `--size-800`; `round` (false) |
| Input | column gap `--space-75`; field h xs `--size-400` · sm `--size-450` · md `--size-500` · lg `--size-550` (default) · xl `--size-600`; helper bar h `--size-100`, w 75%; `hideHelperText` (false) |
| Text | each line = 1 line-height of the chosen text token; bar h = 1em, margin `(1lh − 1em)/2` (negative for display tokens); last line 75% width (a single line is 75%); `lines` (1), `displayLevel` (`text-body-md`) |
| Default | `width`, `height`, `round` (false) |

Examples: cards (surface-default card, 1px `--color-border-subtle`, radius `--shape-radius-200`, padding `--space-200`, avatar-lg + 3-line text, gap `--space-100`), form, table.

#### Overlay (backdrop)

*File:* `components/atoms/overlay.css`

**Status:** shared backdrop for Modal and Side Panel (owned here; organisms compose it). See Modal for the values: sand-tinted scrim with backdrop blur and grain, fades with the dialog. `.tg-overlay--fixed` pins it to the viewport in the prototype.

### Molecules

#### ToggleGroup

*File:* `components/molecules/toggle-group.css`

**TelegraphToggleGroup** · Beta · Not reviewed for accessibility. Segmented control: pick one of a linear set and apply immediately.

```html
<div role="radiogroup" class="tg-toggle-group tg-toggle-group--{size}">
  <button role="radio" aria-checked="true" class="tg-toggle-group__item">
    <span class="tg-toggle-group__content"><i class="ph ph-magnifying-glass"></i><span class="tg-toggle-group__label">Item 1</span></span>
  </button>
  <button role="radio" aria-checked="false" class="tg-toggle-group__item tg-toggle-group__item--icon" aria-label="Bar">
    <span class="tg-toggle-group__content"><i class="ph ph-chart-bar"></i></span>
  </button>
</div>
```
Sub-components: `.Button` (label + leading/trailing visual) and `.IconButton` (icon + tooltip).

| Prop | Values | Default |
|---|---|---|
| size | xs, sm, md, lg | lg |
| defaultValue / onValueChange / name / id / toggleRef | – | – |
| fullWidth (story) | items `flex:1`, root `width:100%` | – |

| Size | Root height | Item height | Item padding-x | Content gap | Label |
|---|---|---|---|---|---|
| xs | `--size-400` (32) | 24 | `--space-100` | `--space-50` | `.rt-text-label-sm` |
| sm | `--size-450` (36) | 28 | `--space-100` | `--space-50` | label-md |
| md | `--size-500` (40) | 32 | `--space-150` | `--space-75` | label-md |
| lg | `--size-550` (44) | 36 | `--space-200` | `--space-75` | label-md |

| Part | Value |
|---|---|
| Root | padding `--space-50`, gap `--space-50`, radius `--shape-radius-100`, bg `--color-alpha-100`, shadow `inset 0 1px 8px rgba(0,0,0,.05)` (raw) |
| Item | border 1px transparent, radius `--shape-radius-100`, text `--color-text-default`, icons 20px `--color-icon-default`; icon item is square |
| Hover / active | bg `--color-alpha-100` / `--color-alpha-200` |
| Selected (`aria-checked=true`) | thumb layer inset −1px, bg `--color-background-surface-default`, shadow `0 2px 14px rgba(0,0,0,.07)` (raw), radius `--shape-radius-100` |
| Focus-visible | `--shape-focus-ring-default` + border `--color-border-brand-secondary-bold` |
| Disabled | bg transparent, text `--color-text-disabled` |

Keyboard: Tab focuses; Space / Enter activate.

#### Tabs

*File:* `components/molecules/tabs.css` · *Composes:* Button, Badge

**TelegraphTabs** · Beta · Not reviewed for accessibility

```html
<div class="tg-tabs">
  <div class="tg-tabs__header">
    <div class="tg-tabs__bar">
      <div role="tablist" class="tg-tabs__list">
        <button role="tab" aria-selected="true" class="tg-tabs__tab"><i class="ph-duotone ph-paper-plane-tilt"></i>Make a payment</button>
        <button role="tab" aria-selected="false" tabindex="-1" class="tg-tabs__tab"><i class="ph-duotone ph-users"></i>Payees<span class="tg-badge">8</span></button>
      </div>
      <div class="tg-tabs__trailing"><!-- TrailingElements: any node, e.g. secondary Button / tertiary IconButton --></div>
    </div>
  </div>
  <div role="tabpanel" class="tg-tabs__panel">…</div>
</div>
```

| Part | Value |
|---|---|
| Header | border-bottom `--shape-border-100` `--color-border-subtle`; margin-bottom `--space-200` |
| Tab | height `--size-600` (48), padding-x `--space-200`, gap `--space-100`, `.rt-text-label-md`, text `--color-text-subtle`, border-bottom `--shape-border-400` transparent |
| Tab hover | text `--color-text-default` |
| Tab selected | border-bottom `--color-border-brand-secondary-bold` (text stays subtle) |
| Tab focus-visible | `--shape-focus-ring-default`, radius `--shape-radius-100` |
| Leading icon | duotone 18px (raw), `--color-icon-brand-secondary` |
| Trailing count | `tg-badge` primary (md) |
| Trailing elements | margin-left `--space-100`, right-aligned |

- First tab selected by default (`activeTab` overrides). Tab `name` must match TabPanel `for`. Panels lazy-mount unless `disableLazyLoading`.
- Keyboard: ←/→ move focus (wrapping), Home/End first/last, Space selects; only the active tab is in the Tab order.

#### Tooltip

*File:* `components/molecules/tooltip.css` · *Composes:* Button, TextInput

**Status:** Beta (`TelegraphTooltip`, Radix Tooltip).

```html
<span class="tg-tooltip-anchor">
  <button class="tg-button">Hover me</button>
  <span class="tg-tooltip tg-tooltip--top" role="tooltip">Short tooltip</span>
</span>
```

| Prop | Values → class |
|---|---|
| placement | **top** (default) · bottom · left · right → `--top/--bottom/--left/--right`; auto-flips on collision (captures flipped to bottom) |
| alignment | start · **center** · end → `--align-start/--align-end` |
| width | **fit** (max-content, wraps at viewport) · xs sm md lg xl → `--xs…--xl` (preset px NOT captured; inferred 160/200/240/320/400) |
| Box | pad `--space-50` `--space-100`, radius `--shape-radius-150`, bg `--color-gray-black`, text `--color-text-inverse`, `--text-body-md`, height 28 |
| Offset | ≈5.5px measured → `--space-75` |

**Motion:** fade-in `--motion-duration-100` ease. With `TelegraphTooltipProvider` (mount once at app root) tooltips open instantly; a tooltip opened within 300ms of the previous one closing skips the fade (`data-state="instant-open"`).

**Usage:** use `asChild` when the trigger is already interactive (no nested buttons); omit it for icons/non-interactive triggers. Tab opens/closes; Space/Enter/Esc close. `ariaLabel` for richer AT text.

#### Popover

*File:* `components/molecules/popover.css` · *Composes:* Button, Field (label, helper, error), TextInput, Choice (label row for Checkbox and Radio), Radio, Box

**Status:** Beta (`TelegraphPopover`, Radix Popover).

```html
<span class="tg-popover-anchor">
  <button class="tg-button tg-button--secondary" aria-expanded="true">Open Popover</button>
  <div class="tg-popover" role="dialog"><div class="tg-popover__body">…</div></div>
</span>
```

| Prop | Values |
|---|---|
| side | top · right · **bottom** · left → `--top/--right/--left` |
| align | **start** · center · end → `--align-center/--align-end` |
| matchTriggerWidth | false (min 220 / max 420px) · true → `--match-trigger` |
| Box | bg `--color-background-surface-default`, radius `--shape-radius-100`, `--shadow-md`, overflow auto, z 10, max-height = available height |
| Padding | none on Content; story uses `--space-200` (`.tg-popover__body`) |
| sideOffset | 0 (measured) |
| Trigger open | secondary button shows hover bg `--color-background-surface-default-hover` |
| Other | `modal` (trap focus), `avoidCollisions` true, `collisionPadding`, Portal optional (default inline; portal only to escape overflow/stacking) |

**Motion (derived):** fade `--motion-duration-150` `--motion-easing-emphasized`.

#### Card

*File:* `components/molecules/card.css`

**Status:** Beta (not reviewed for accessibility). `TelegraphCard`

```html
<div class="tg-card [tg-card--secondary] [tg-card--xs|sm|md|lg] [tg-card--fit]">…</div>
<button class="tg-card" data-selected="true">…</button>   <!-- interactive / selectable -->
<a class="tg-card" href="…">…</a>                           <!-- navigation -->
```

| Prop | Values | Default |
|---|---|---|
| variant | primary, secondary | primary |
| size | xs, sm, md, lg (responsive) | md |
| padding | SpaceToken, overrides size padding (`--tg-card-pad`) | from size |
| width | fit, full, custom | full |
| height | fit, full, custom | fit |
| selected | boolean | – |
| onClick + `as="button"`/`a` | makes it interactive | – |

| Size | padding | radius |
|---|---|---|
| xs | `--space-200` | `--shape-radius-100` |
| sm | `--space-200` | `--shape-radius-200` |
| md | `--space-300` | `--shape-radius-300` |
| lg | `--space-400` | `--shape-radius-400` |

| Variant / state | bg | border (1px `--shape-border-100`) | shadow |
|---|---|---|---|
| primary | `--color-background-surface-default` | `--color-border-subtle` | `--shadow-sm` |
| primary interactive :hover | same | `--color-border-bold` | `--shadow-md` |
| primary interactive :active | same | `--color-border-bold` | `--shadow-sm` |
| secondary | `--color-alpha-100` | transparent | none |
| secondary interactive :hover / :active | `--color-alpha-200` / `--color-alpha-300` | transparent | none |
| selected `[data-selected=true]` | `--color-alpha-100` (hover alpha-200, active alpha-300) | `--color-evergreen-600` | none |
| :focus-visible | – | `--color-border-brand-secondary-bold` + outline `--shape-focus-ring-default` | – |

Text: inherits (children usually `.rt-text-body-md`, colour `--color-gray-black`). `overflow:hidden`. Transition: transform, box-shadow, background-color, border-color `.1s cubic-bezier(0,0,.2,1)` (raw).

Usage
- Secondary cards (alpha bg) are for nesting card actions inside primary card containers.
- Interactive: pass onClick and `as="button"`. For navigation use `as="a"` / router link (cmd+click, URL on hover, context menu).
- Selected: green border; use with `as="button"` for selectable-card patterns.

#### Banner

*File:* `components/molecules/banner.css` · *Composes:* Button, Icon Button, TextArea

**Status:** Stable (meets accessibility requirements). `TelegraphBanner` + `.TitleBar`, `.Content`, `.Footer`, `.Actions`

```html
<div class="tg-banner [tg-banner--success|info|warning|critical] [tg-banner--dashed]">
  <div class="tg-banner__title-bar">
    <div class="tg-banner__heading">
      <div class="tg-banner__icon"><i class="ph ph-info"></i></div>
      <div class="tg-banner__text"><span class="tg-banner__title">Title</span><span class="tg-banner__subtitle">Subtitle</span></div>
    </div>
    <div class="tg-banner__end">
      <div class="tg-banner__actions">
        <button class="tg-button tg-button--tertiary tg-button--xs">Secondary</button>
        <button class="tg-button tg-button--secondary tg-button--xs">Primary</button>
      </div>
      <button class="tg-button tg-button--tertiary tg-button--icon" aria-label="Dismiss"><i class="ph ph-x"></i></button>
    </div>
  </div>
  <div class="tg-banner__content">…</div>
  <div class="tg-banner__footer"><div class="tg-banner__actions">Primary · Secondary</div></div>
</div>
```

| Part | Spec |
|---|---|
| root | block, w 100%, padding `--space-200`, radius `--shape-radius-400`, border 1px |
| title-bar | flex, space-between |
| icon box | `--size-400` square, centred; icon 20px `--color-icon-default` |
| text | column, gap `--space-50`, padding `--space-75`; title `--text-label-lg` `--color-text-default`; subtitle `--text-body-md` `--color-text-subtle` |
| end group | flex, gap `--space-100` (actions, then dismiss) |
| actions | gap `--space-100`; buttons xs (h `--size-400`, px `--space-100`). TitleBar order: Secondary (tertiary) then Primary (secondary). Actions/footer order: Primary (secondary) then Secondary (tertiary); `reverse` flips |
| dismiss | tertiary icon button `--size-400`, `ph-x` 18px `--color-icon-default`; hover `--color-alpha-100`, active `--color-alpha-200` |
| content / footer | padding `--space-75` |

| Variant | bg | border |
|---|---|---|
| default | `--color-background-surface-alt` | transparent |
| success | `--color-background-surface-success` | `--color-border-success-default` |
| info | `--color-background-surface-info` | `--color-border-info-default` |
| warning | `--color-background-surface-warning` | `--color-border-warning-default` |
| critical | `--color-background-surface-critical` | `--color-border-critical-default` |
| dashed=true | SVG background rect, stroke ≈ #2A2922 @ 25%, dash 4/4, rx 16 (raw; measured) | transparent |

Props: `variant` (default), `dashed` (false). TitleBar: `title*`, `subtitle`, `iconType`, `onDismiss`, `primaryAction`, `secondaryAction` ({label, leadingVisual, onAction, type, testId}). Actions: `primaryAction`, `secondaryAction`, `reverse` (false). Keyboard: Tab / Shift+Tab move between interactive elements.

#### SystemAlert

*File:* `components/molecules/system-alert.css` · *Composes:* Button, Icon Button

**Status:** Beta (not reviewed for accessibility). `TelegraphSystemAlert` + `.Actions`. Full-width product-wide bar (maintenance, outages, required action); consumer decides placement.

```html
<div class="tg-system-alert [tg-system-alert--success|warning|critical]" role="status">
  <div class="tg-system-alert__message"><i class="ph ph-info tg-system-alert__icon"></i><span class="tg-system-alert__text">…</span></div>
  <div class="tg-system-alert__actions">
    <button class="tg-button tg-button--secondary tg-button--xs">Learn more</button>
    <button class="tg-button tg-button--tertiary tg-button--icon" aria-label="Dismiss"><i class="ph ph-x"></i></button>
  </div>
</div>
```

| Part | Spec |
|---|---|
| root | flex, align center, gap `--space-200`, min-h `--size-600`, padding `--space-100` `--space-150`, no radius, no border |
| message | flex 1, **centred**, gap `--space-100`; icon 18px; text `--text-body-md` |
| actions | gap `--space-100`; buttons forced xs; dismiss renders after actions |

| Variant | bg | icon (class / colour) | text |
|---|---|---|---|
| info (default) | `--color-background-surface-info` | `ph-info` / `--color-icon-info` | `--color-text-info` |
| success | `--color-background-surface-success` | `ph-check-circle` / `--color-icon-success` | `--color-text-success` |
| warning | `--color-background-surface-warning` | `ph-warning` / `--color-icon-warning` | `--color-text-warning` |
| critical | `--color-background-surface-critical` | `ph-warning` / `--color-icon-critical` | `--color-text-critical` |

Props: `variant` (info), `children`, `onDismiss` (omit → no dismiss button), `testId`.

#### Toast

*File:* `components/molecules/toast.css` · *Composes:* Button, Icon Button

**Status:** Beta (not reviewed for accessibility). `TelegraphToast`. Immediate feedback; consumer positions/stacks.

```html
<div class="tg-toast [tg-toast--success|warning|critical] [tg-toast--block]" data-component="telegraph-toast">
  <div class="tg-toast__content"><div class="tg-toast__lead">
    <i class="ph ph-credit-card tg-toast__icon"></i>
    <div class="tg-toast__text"><div class="tg-toast__title">Title</div><div class="tg-toast__description">…</div></div>
  </div></div>
  <div class="tg-toast__actions">
    <button class="tg-button tg-button--secondary tg-button--xs">Create rule</button>
    <button class="tg-button tg-button--tertiary-inverse tg-button--icon"><i class="ph-bold ph-x"></i></button>
  </div>
</div>
```

| Part | Spec |
|---|---|
| root | flex row, gap `--space-200`, padding `--space-200`, border 1px, radius `--shape-radius-200`, shadow `--shadow-md`, h min-content |
| lead | gap `--space-150`, align start; icon 18px |
| text | column, gap `--space-50`; title `--text-label-md` single line ellipsis; description `--text-body-md` clamp 2 lines (4 in block) |
| actions | gap `--space-100`, align center, no shrink; action = secondary xs; dismiss = icon button `--size-400`, **`ph-bold ph-x`** 18px |
| block (`actionsPosition="block"`) | root column, justify end, gap `--space-150`; actions `row-reverse` (right-aligned: Dismiss text button, then action); dismiss becomes text button labelled `dismissLabel` |

| Variant | bg | border | icon | title | description | dismiss |
|---|---|---|---|---|---|---|
| default | `--color-background-fill-inverse` | transparent | `--color-icon-brand-primary` | `--color-text-brand-primary` | `--color-text-inverse` | tertiary-inverse, white icon |
| success | `--color-background-surface-success` | `--color-border-success-default` | `--color-icon-success` | `--color-text-default` | `--color-text-default` | tertiary, `--color-icon-default` |
| warning | `--color-background-surface-warning` | `--color-border-warning-default` | `--color-icon-warning` | same | same | same |
| critical | `--color-background-surface-critical` | `--color-border-critical-default` | `--color-icon-critical` | same | same | same |

Props: `variant` (default), `title`, `children`, `leadingVisual` (icon auto-coloured), `action` {label, callback}, `actionsPosition` inline/block (inline), `onDismiss` (omit → non-dismissable), `dismissLabel` ("Dismiss"), `truncateChildrenOverflow` (true), `testId`.
Usage: use block actions when content is long; leadingVisual is optional.

#### ContextMessage

*File:* `components/molecules/context-message.css` · *Composes:* Button, Icon Button, Badge

**Status:** Beta (not reviewed for accessibility). `TelegraphContextMessage` (+ Anchor, Content, Context, Title, Description, Actions, Portal). Programmatic, non-hover onboarding/feature callout anchored to an element.

```html
<span class="tg-context-message__anchor">
  <button class="tg-button tg-button--secondary">View update</button>
  <div class="tg-context-message tg-context-message--md" role="dialog" data-side="right" data-align="center" data-state="open">
    <span class="tg-context-message__arrow"></span><span class="tg-context-message__pulse"></span>
    <div class="tg-context-message__body">
      <div class="tg-context-message__header">
        <div class="tg-context-message__heading">
          <div class="tg-context-message__context"><span class="tg-badge tg-badge--success">New</span></div>
          <span class="tg-context-message__title">Title</span>
        </div>
        <div class="tg-context-message__close"><button class="tg-button tg-button--tertiary-inverse tg-button--icon"><i class="ph ph-x"></i></button></div>
      </div>
      <div class="tg-context-message__main">
        <p class="tg-context-message__description">…</p>
        <div class="tg-context-message__actions">…xs buttons…</div>
      </div>
    </div>
  </div>
</span>
```

| Part | Spec |
|---|---|
| panel | column, gap `--space-200`, padding `--space-200`, radius `--shape-radius-150`, bg `--color-background-fill-inverse`, shadow `--shadow-sm` |
| width | xs 240px · sm 320px · md 400px (default) · lg 480px · xl (assumed 560px) · auto. Raw `rt-w-[…]` |
| body | column, gap `--space-50`; header row space-between gap `--space-100`; heading column gap `--space-100` |
| context badge | h `--size-250`, px `--space-50`, `--text-label-light-sm`, radius `--shape-radius-50`, success: bg `--color-background-surface-success`, text `--color-text-success` |
| title | `--text-label-lg`, `--color-text-inverse` |
| close | wrapper margin −`--space-100` top/right; tertiary-inverse icon button `--size-400`, `ph-x` 18px white; hover `--color-background-fill-inverse-hover`, active `-active` |
| description | `--text-body-md`, `--color-text-inverse`; main group gap `--space-150` |
| actions | flex-end, gap `--space-100`; buttons forced xs (tertiary-inverse + secondary) |
| pulse dot | 12px circle, `--color-background-fill-brand-primary-active`, sits on anchor edge with a ping halo: `::after` copy animates `scale(3.5)` + `opacity:0` at 75–100%, `2s cubic-bezier(0,0,.2,1) infinite` (exact DS keyframes) |
| offset | ≈20px anchor→panel (measured), arrow ≈12px |

Props: root `open`, `onOpenChange`; Anchor `asChild` (false), `className`; Content `width` (md), `side` top/right/bottom/left (top), `align` start/center/end (center), all responsive; Actions `className`; Portal `forceMount`, `container` (document.body).

#### Table cells (Amount, Badge, Text, Title, Icon, Link)

*File:* `components/molecules/table-cells.css`

| Cell | DOM | Spec |
|---|---|---|
| Title | `.tg-cell-title > [visual] span.tg-cell-title__text [visual]` | flex gap `--space-100`. Text `label-light-md` (500 14/1.25) `--color-text-default`. Visuals: 14px icon `--color-icon-default` or 24px Avatar. **One Title column per table** (the primary label) |
| Text | `.tg-cell-text > [i] span.tg-cell-text__text` | flex gap `--space-75`, width 100%. Text `body-md` `--color-text-default`. Optional 14px leading icon. Single line, ellipsis |
| Amount | `.tg-cell-amount[--start|--center] > p.tg-cell-amount__value` | wraps Number. `number-md` (400 14/1.25, tabular-nums) `--color-text-default`. **Default align end**. gap `--space-75`. `displayLevel` and `color` props. There's no built-in positive/negative colour: pass `color` (for example `--color-text-success` / `--color-text-critical`) |
| Badge | `.tg-cell-badge[--center|--end] > .tg-badge.tg-badge--<variant>` | full-width flex container. Variants primary/secondary/success/critical/warning/info/magic, `bold`, size md/lg. Badge is 20px high, padding-x `--space-50`, `--shape-radius-50`, `label-light-sm` |
| Icon | `.tg-cell-icon[--sm|--lg|--xl][--success|--critical|--warning] > i.ph` | centred. sm 14 · **md 18** · lg 20 · xl 24 (no xs). Weight is the `ph` / `ph-bold` / `ph-duotone` class. Colour defaults to `--color-icon-default`. Pointer cursor when it has handlers |
| Link | `a.tg-cell-link > [i] span` | gap `--space-50`, `body-md`, `--color-text-link`, optional 18px `ph-arrow-up-right`, underlined text |
| Checkbox / Select / TextInput / TextArea | **compose the atoms**: `.tg-checkbox`; `.tg-input.tg-input--subtle` (TextInput, appearance subtle, lg 44px); Select = the same + `tg-input--has-trailing` with a `ph-caret-down` visual and `role=combobox`; `.tg-textarea` | in a cell, inputs are borderless until hover (44px `--size-550`, hover border `--color-border-bold` + white bg) |

### Organisms

#### PageHeader

*File:* `components/organisms/page-header.css` · *Composes:* Button, Icon Button, Badge

**Status:** Stable · meets accessibility requirements. Column flex, gap `--space-100`, full width.

```html
<header class="tg-page-header">
  <nav class="tg-breadcrumbs"><ol class="tg-breadcrumbs__list"><li class="tg-breadcrumbs__item"><a class="tg-breadcrumbs__link">Home</a></li>…<li class="tg-breadcrumbs__item"><span class="tg-breadcrumbs__current">Card Details</span></li></ol></nav>
  <!-- or: <small class="tg-page-header__context-text">Galactic Accountants Inc.</small> -->
  <div class="tg-page-header__title-area">
    <div class="tg-page-header__title-content">[icon-button] [i] <h1 class="tg-page-header__title">…</h1> [badge] [icon-button]</div>
    <div class="tg-page-header__actions"><button class="tg-button tg-button--secondary">…</button><button class="tg-button">…</button></div>
  </div>
  <p class="tg-page-header__subtitle">Statement period: …</p>
</header>
```

| Area | Spec |
|---|---|
| ContextArea | string → `label-xs` uppercase `--color-text-subtle`. Breadcrumb links `label-xs` `--color-text-link` (hover underline), current page `--color-text-subtle`, "/" separator about 15px wide, subtle |
| TitleArea | flex row, `space-between`, align center, 40px tall |
| TitleArea.Content | flex gap `--space-150`. String → Heading `heading-lg` (600 32/40, Radion) as `h1`. Leading icon 20px (`ph-*`) or 18px, `--color-icon-default` |
| Icon button (back/edit) | 32×32 `--size-400`, transparent, `--shape-radius-100`, hover `--color-alpha-100`, active `--color-alpha-200`, 18px icon |
| TitleArea.Actions | flex gap `--space-100`. Buttons: default story 36px (`--size-450`, px `--space-150`), composable story 40px (`--size-500`, px `--space-200`) |
| SubtitleArea | string → `label-light-md` (500 14/1.25) `--color-text-subtle` |

**Rules:** at most a secondary + primary pair in Actions, primary last. Use ContextArea for breadcrumbs or the org name. The title is the page's only `h1`.

#### Table

*File:* `components/organisms/table.css` · *Composes:* Button, Badge, Avatar, TextInput, Checkbox, Table cells (Amount, Badge, Text, Title, Icon, Link)

**Status:** Beta · not reviewed for accessibility (TelegraphTable). Real `<table>` with `border-collapse: separate; border-spacing: 0`. Every wrapper is `background: inherit` (prop `inheritsColor`), so row hover and sticky cells paint the parent colour.

**DOM**
```html
<div class="tg-table [tg-table--bleed|--sticky|--inherit|--short|--tall]">   <!-- scroll container, overflow:auto -->
  <div class="tg-table__track">                                         <!-- flex row -->
    <div class="tg-table__gutter"></div>                                <!-- 24px (8px + sticky when sticky columns) -->
    <table class="tg-table__table">
      <thead><tr>
        <th class="tg-table__th [--sticky-left|--sticky-right]" aria-sort="descending" style="width:142px">
          <div class="tg-table__th-inner [--center|--end]">
            <div class="tg-table__th-label"><small class="tg-table__th-text">Amount</small><span class="tg-table__required">*</span></div>
            <i class="ph ph-sort-descending tg-table__sort-icon"></i>
          </div></th></tr></thead>
      <tbody><tr class="tg-table__row [--interactive]">
        <td class="tg-table__td"><div class="tg-table__cell">…cell…</div></td></tr></tbody>
    </table>
    <div class="tg-table__gutter"></div>
  </div>
</div>
```

| Part | Value |
|---|---|
| Header cell `th` | padding 1px (raw), border-bottom `--shape-border-100` `--color-border-subtle`, sticky top, z 40, `aria-sort` → cursor pointer |
| Header inner | flex, gap `--space-100`, padding `--space-100` `--space-200`, min-height `--size-450` (row = 39px; 40px when a `*` sits in it) |
| Header label | `.rt-text-label-xs` (700 11px/1.25, .04em, uppercase), `--color-text-subtle` |
| Required `*` | 700 14px/1.5, `--color-text-critical`, after label, gap `--space-100` |
| Sort icon | Phosphor 14px, `--color-icon-default`, `ph-sort-ascending` / `ph-sort-descending` by direction, after the label |
| Header align | `headerCell.align` start / center / end → `justify-content` |
| Body `td` | padding 0, border-bottom `--shape-border-100` `--color-border-subtle` (on every row, last row included) |
| Body cell box | flex, align center, padding `--space-150` `--space-200`, height = row height |
| Row height (`rowHeight`) | short `--size-450` (36) · **default `--size-700` (56)** · tall `--size-800` (64), each +1px border |
| Default cell text | `body-md` (400 14/1.45), one line, ellipsis, colour inherited |
| Row hover (`onRowClick`) | `tr:hover` bg `--color-background-surface-alt`, cursor pointer |
| Row links (`rowAs` + `getRowLinkProps`) | the row renders as a link. Interactive columns (`onColumnClick` / `isPersistOnRowClick:false`) stay outside it |
| Sticky columns (`isSticky`) | `position:sticky` with an explicit width. Left: border-right `--shape-border-400` `--color-border-subtle`. Right: border-left `--shape-border-400`. Gutters shrink to `--space-100` and stick |
| Bleed in a Card | `margin: 0 -var(--space-300)`, 24px gutters, so the row lines run to the card edge minus 24px |
| Loading | `skeletonRowsCount` rows. Bar = 75% wide, 14px tall, margin 3.15px 0, `--shape-radius-100`, `--color-background-alt-hover` + white shimmer gradient |
| Empty / Error | consumer `emptyElement` (success + no data) / `errorElement` (failure) |
| Default status | `dataFetchStatus` defaults to `loading` |

**Props:** columns (key, title, width, isSticky, isPersistentOnMobile, onColumnClick, isPersistOnRowClick, localClassNames, headerCell{isRequired, isSortable, align, renderCell}, rowCell{renderCell}), data, defaultSort{columnKey, sortDirection, onSortSelected}, rowHeight, onRowClick, rowAs/getRowLinkProps, conditionalCellClassName, emptyElement, errorElement, dataFetchStatus, skeletonRowsCount, enableVirtualization (+maxHeight/minHeight, overscan 5), isMobile, inheritsColor.

**Rules:** the table only toggles the sort UI, and the consumer reorders the data. Sticky columns need a width. Use row links (not `onRowClick`) for navigation. Interactive cells can't sit inside a row link. On mobile only `isPersistentOnMobile` columns render. Match `headerCell.align` to the column's content alignment (amounts → end).

#### Menu

*File:* `components/organisms/menu.css` · *Composes:* Button, TextInput, Checkbox

**Status:** Components/Menu (listbox-style menu: Header, Body, MenuItem Action/Divider/Header/MultiSelect/SingleSelect). Menu Canary = Radix DropdownMenu with the same surface tokens.

```html
<div class="tg-menu [tg-menu--floating]">
  <div class="tg-menu__header">
    <div class="tg-menu__header-row"><button class="tg-menu__back"><i class="ph-bold ph-arrow-left"></i></button>
      <div class="tg-menu__header-text"><h2 class="tg-menu__title">Menu Header</h2><span class="tg-menu__description">description</span></div></div>
    <div class="tg-menu__search"><div class="tg-input tg-input--xs tg-input--has-leading"><span class="tg-input__leading"><i class="ph ph-magnifying-glass tg-input__visual-icon"></i></span><input class="tg-input__control" placeholder="Search"></div></div>  <!-- composes TextInput xs -->
  </div>
  <div class="tg-menu__body" role="listbox">
    <h2 class="tg-menu__section-header">Header</h2>
    <div class="tg-menu__item" role="option" aria-selected="true">           <!-- SingleSelect -->
      <span class="tg-menu__check"><i class="ph ph-check"></i></span>
      <span class="tg-menu__item-text"><span class="tg-menu__item-line"><span class="tg-menu__item-label">Title</span><span class="tg-menu__item-subtitle">inline</span></span>
        <span class="tg-menu__item-subtitle">block</span></span>
    </div>
    <div class="tg-menu__divider" role="separator"></div>
  </div>
  <div class="tg-menu__footer">Footer</div>
</div>
```

| Part | Value |
|---|---|
| Container | bg `--color-background-surface-default`, radius `--shape-radius-100`; floating adds `--shadow-md`, min 220 / max 420px, z 10 |
| Header | pad `--space-200` `--space-200` 0, gap `--space-150`; back icon ph-bold 18 `--color-icon-default`; title `--text-label-md`; description `--text-body-sm` `--color-text-subtle`, gap `--space-50` |
| Search | **composes TextInput** `tg-input--xs tg-input--has-leading` (32px; wrapper pl `--space-100`, control pl `--space-50` / pr `--space-100`; icon 18px `--color-icon-default`). `.tg-menu__search` is a layout slot only (z-index above the list). |
| Body | pad `--space-100`, max-height 300px, scroll |
| Item | pad `--space-100`, gap `--space-100`, border 1 transparent, radius `--shape-radius-100`; hover `--color-background-surface-default-hover`, active `…-active`, focus-visible `--shape-focus-ring-default` + border `--color-border-brand-secondary-bold`; height 36 (title only) / 57 (with subtitles) |
| Label / subtitles | `--text-label-light-md` `--color-text-default` / `--text-body-sm` `--color-text-subtle` |
| SingleSelect | 18px check slot (`--color-icon-brand-secondary`) always reserved, opacity 0 → 1 on `aria-checked/aria-selected="true"` |
| MultiSelect | **composes Checkbox** (`.tg-checkbox`, 20px, `aria-hidden`; the item carries `aria-selected`) |
| Action | optional leading slot (h `--size-250`) |
| Header item | `.rt-text-label-xs` (uppercase, .04em), `--color-text-subtle`, pad `--space-150` `--space-100` `--space-100` |
| Divider | 1px `--color-border-subtle`, pad `--space-100` 0 |
| Footer | pad `--space-150`, border-top `--color-border-subtle` |
| Canary item | inner pad `--space-100`, min-h `--size-450`, ph-duotone 18 `--color-icon-brand-secondary`, title `--text-label-light-md` `--color-gray-black`, desc body-sm subtle; tag: h `--size-250`, px `--space-50`, radius `--shape-radius-50`, `--text-label-light-sm`, `--color-text-info` on `--color-background-surface-info` |

**Motion (derived):** dropdown fade `--motion-duration-150` `--motion-easing-emphasized`; item bg `--motion-duration-instant` ease-out.

#### Modal

*File:* `components/organisms/modal.css` · *Composes:* Button, Icon Button, Field (label, helper, error), TextArea, Overlay (backdrop)

**Status:** Beta · not reviewed for accessibility · built on Radix Dialog (`TelegraphModal`).

**Anatomy:** Root → Overlay + Content { StickyHeader (Title, TrailingElements, close) · Content (Title, Description, body) · Footer }.

```html
<div class="tg-overlay tg-overlay--fixed" data-state="open"></div>
<div class="tg-modal tg-modal--md tg-modal--fixed" role="dialog" aria-modal="true" aria-labelledby="t">
  <div class="tg-modal__sticky-header">            <!-- add .is-stuck when content scrollTop > 0 -->
    <div class="tg-modal__sticky-row"><h2 class="tg-modal__title">Title</h2><div class="tg-modal__trailing">…</div></div>
    <button class="tg-icon-button" aria-label="Close"><i class="ph ph-x"></i></button>
  </div>
  <div class="tg-modal__content"><div class="tg-modal__stack">
    <h2 class="tg-modal__title" id="t">Title</h2><p class="tg-modal__description">…</p>…
  </div></div>
  <div class="tg-modal__footer">…actions…</div>   <!-- + __footer--divider when content overflows -->
</div>
```

| Part | Value |
|---|---|
| Surface | bg `--color-background-surface-default`, radius `--shape-radius-200`, shadow `--shadow-lg`, overflow hidden, flex column / space-between |
| Width (`size`) | sm 320px* · **md 480px (default)** · lg 640px · xl 800px* · fullscreen 100% × 100%, radius 0 (*not captured, inferred) |
| Max height | viewport − 2 × `--space-400` (836 in a 900 viewport) |
| StickyHeader | absolute top, pad `--space-200`, gap `--space-100`; row opacity 0 until scroll; title `--text-label-xl`; close = IconButton 32 (`--size-400`), x 18px |
| Content | pad `--space-400`, scrolls (overflow auto); stack gap `--space-300`; Title `--text-heading-md`; Description `--text-body-md` |
| Footer | pad `--space-300` `--space-400`, flex-end, gap `--space-100`; border-top `--shape-border-100` `--color-border-subtle` only when content overflows; buttons size sm (36) |
| Overlay | `--color-alpha-500` (#2a2922 @ 36%) + grain SVG + backdrop blur ≈10px (raw) |
| z-order | portal: overlay then content (z 50/51 = prototype choice; not in DS) |
| Mobile (< `--size-breakpoint-sm` 544px) | `mobileVariant`: center (default) · bottom sheet · fullscreen |
| Props | `size`, `mobileVariant`, `preventExternalClose` (overlay click + Esc disabled), `overflow` hidden/visible (use visible for dropdowns inside) |

**Motion (derived):** overlay fade `--motion-duration-200` `--motion-easing-standard`; content fade + scale .96→1 `--motion-duration-200` `--motion-easing-emphasized`; bottom sheet slides up.

**Usage:** confirmations, forms, focused content. Render StickyHeader first, Footer last. Use `preventExternalClose` for unsaved changes. Focus is trapped; Tab cycles inside, Esc closes.

#### Side Panel

*File:* `components/organisms/side-panel.css` · *Composes:* Button, Icon Button, Field (label, helper, error), TextArea, Choice (label row for Checkbox and Radio), Checkbox, Overlay (backdrop)

**Status:** Beta · not reviewed for accessibility · Radix Dialog (`TelegraphSidePanel`). Same parts as Modal.

```html
<div class="tg-overlay tg-overlay--fixed"></div>   <!-- omit for disableBackdrop -->
<aside class="tg-side-panel tg-side-panel--md tg-side-panel--fixed" role="dialog" aria-modal="true">
  <div class="tg-side-panel__sticky-header">…same as modal…</div>
  <div class="tg-side-panel__content"><div class="tg-side-panel__stack">…</div></div>
  <div class="tg-side-panel__footer">…</div>
</aside>
```

| Part | Value |
|---|---|
| Position | right edge, full height (top/right/bottom 0) |
| Width (`size`) | sm 320px · **md 480px (default)** · lg 640px · xl not captured (800px inferred) |
| Surface | `--color-background-surface-default`, radius `--shape-radius-200` 0 0 `--shape-radius-200`, `--shadow-lg` |
| Header / content / footer | as Modal (header pad `--space-200`; content pad sm `--space-400`, md/lg/xl `--space-600`, below 544px `--space-250` with bottom `--space-50` (DS: `rt-p-250 sm:rt-p-400|600 rt-pb-50`); footer pad `--space-300` `--space-400` with border-top `--color-border-subtle`) |
| Story stack gap | `--space-200` |
| Backdrop | same `.tg-overlay`; `disableBackdrop` drops it |
| Mobile | `mobileVariant` fullscreen (default) · bottom |

**Motion:** slides in from the right with fade (captured mid-animation in all reference shots) — `translateX(100%)→0`, `--motion-duration-300` `--motion-easing-emphasized` (derived).

**Usage:** StickyHeader renders first and reveals title + TrailingElements on scroll; Content scrolls; Footer always visible, rendered last.

#### SideNav

*File:* `components/organisms/sidenav.css` · *Composes:* Avatar

**Status:** Beta · not reviewed for accessibility · `TelegraphSideNav` (+ `TelegraphSideNavProvider`, `useTelegraphSideNav()` → `collapsed / setCollapsed / mobileOpen / setMobileOpen`).

```html
<nav class="tg-sidenav">                         <!-- add .tg-sidenav--collapsed for rail -->
  <div class="tg-sidenav__header"><p class="tg-sidenav__header-title">Acme Co</p></div>
  <div class="tg-sidenav__content"><div class="tg-sidenav__list">
    <a class="tg-sidenav__item" href="/home" aria-current="page">
      <i class="ph ph-layout tg-sidenav__icon"></i><p class="tg-sidenav__label">Home</p>
      <span class="tg-sidenav__trailing"><span class="tg-sidenav__count">25</span></span>
    </a>
    <div class="tg-sidenav__title">Workspace</div>
  </div></div>
  <div class="tg-sidenav__footer"><button class="tg-sidenav__item">…</button></div>
</nav>
```

| Part | Value |
|---|---|
| Root | width 220px (raw), height 100%, flex column, bg `--color-evergreen-1000`, overflow hidden |
| Header | height 68px (raw), padding 0 `--space-250`, flex, align center, justify space-between; title `--text-label-light-sm` `--color-text-inverse` |
| Content | flex 1, scroll area; list: flex column, gap `--space-50`, padding `--space-50` `--space-250` `--space-200` |
| Footer | margin-top auto, padding `--space-300` `--space-250`, gap `--space-50`, border-top `--shape-border-100` `--color-evergreen-900` |
| Item row | height `--size-450` (36), padding `--space-100`, gap `--space-100`, radius `--shape-radius-100`, width 100% (180) |
| Item icon | Phosphor regular 18px (raw), `--color-icon-brand-primary` |
| Item label | `--text-label-light-md`, `--color-text-inverse` |
| Item hover / active | bg `--color-evergreen-900` |
| Item selected (`aria-current="page"`) | bg `--color-evergreen-900` (expanded only; none when collapsed) |
| Item focus-visible | outline `--shape-focus-ring-default` |
| Trailing count badge | h `--size-250`, px `--space-50`, radius `--shape-radius-50`, `--text-label-light-sm`, bg `--color-background-surface-brand-primary`, `--color-text-default`; pushed to row end |
| Title | `--text-label-xs` (11/700, uppercase, .04em), `--color-evergreen-400`, padding `--space-300` `--space-100` `--space-100`; collapsed → divider |
| Collapsed rail | not captured (story renders expanded at 1280); 76px inferred; labels/trailing hidden |

| Prop | Default | Notes |
|---|---|---|
| Provider `defaultCollapsed` | false | regular viewports only |
| Provider `defaultMobileOpen` | false | narrow viewports: drawer slides off-screen |
| Root `disableAutoCollapse` | false | syncs collapse to wide breakpoint (1280) |
| Item `icon` / `label` / `selected` / `trailingVisual` / `as` | – / – / false / – / button | `as` = `a` / router Link for navigation; keep buttons for actions (log out) |
| Item child `Menu` (MenuTitle, MenuDivider, MenuItem) | – | hover flyout beside sidebar; one open at a time; hidden on small viewports |

Usage: exactly three slots (Header, Content, Footer). Use links for navigation items (cmd-click, URL on hover). `selected` for the current route. Use Title to group items. Keyboard: Tab between items, Enter/Space activates, Esc closes flyout, arrows inside flyout.

#### NavSidebar (legacy)

*File:* `components/organisms/nav-sidebar.css`

**Status:** Beta · not reviewed for accessibility · `TelegraphNavSidebar` (light, older; prefer SideNav for new work).

```html
<nav class="tg-nav-sidebar">
  <div class="tg-nav-sidebar__header">[Relay logo svg 87×44]</div>
  <div class="tg-nav-sidebar__menu"><button class="tg-nav-sidebar__item" role="option">…</button></div>
  <div class="tg-nav-sidebar__menu tg-nav-sidebar__menu--bottom">…</div>
  <div class="tg-nav-sidebar__footer">…</div>
</nav>
```

| Part | Value |
|---|---|
| Root | 260px (raw), bg `--color-sage-50`, flex column |
| Header | padding `--space-300` `--space-250` |
| MenuWrapperTop / Bottom | padding `--space-250`; bottom pinned with margin-top auto |
| MenuItem | padding `--space-100`, gap `--space-100`, 1px transparent border, radius `--shape-radius-100`, `--text-label-light-md` `--color-text-default`; hover `--color-background-surface-default-hover`; active `--color-background-surface-default-active`; focus ring `--shape-focus-ring-default` + border `--color-border-brand-secondary-bold` |
| Footer | padding `--space-300` `--space-250`, border-top `--color-border-default` |

### Layout primitives

#### Box

*File:* `components/layout/box.css`

**Status:** Beta · meets a11y · `TelegraphBox`. DOM: `<div class="tg-box tg-box--p-300 tg-box--bg-surface tg-box--border-subtle tg-box--radius-200">`.

| Prop | Default | CSS mapping |
|---|---|---|
| `as` | div | element |
| `backgroundColor` | – | `.tg-box--bg-{default,alt,surface,info,success}` → `background: var(--color-background-*)` |
| `padding` / `paddingInline` / `paddingBlock` / `paddingLeft…Bottom` | – | `.tg-box--p-N`, `--px-N`, `--py-N` → `var(--space-N)` (any SpaceToken; responsive `{narrow,regular,wide}`) |
| `borderColor` | – | `.tg-box--border-{subtle,default,critical,brand-secondary}` → 1px solid `var(--color-border-*)` |
| `borderWidth` | – | `.tg-box--border-200` → `--shape-border-200` |
| `borderRadius` | – | `.tg-box--radius-{100,200,400,round}` |
| `shadow` | – | `.tg-box--shadow-{sm,md,lg,expressive}` → `var(--shadow-*)` |
| `width` | 'full' | 100%; `.tg-box--w-fit` |
| `height` | 'fit' | auto; `.tg-box--h-full` |

Story default: padding `--space-300`, bg surface-default, border-subtle, radius-200.

#### Flex

*File:* `components/layout/flex.css`

**Status:** Stable · `TelegraphFlex`. DOM: `<div class="tg-flex tg-flex--justify-center tg-flex--items-center tg-gap-50">`.

| Prop | Default (computed) | Modifiers |
|---|---|---|
| `direction` | row | `--row-reverse`, `--col`, `--col-reverse` |
| `gap` / `rowGap` / `columnGap` | space-0 | `.tg-gap-{0…800}` → `var(--space-N)` |
| `justify` | start | `--justify-{center,end,between,around,evenly}` |
| `alignItems` | start | `--items-{center,end,stretch,baseline}` |
| `alignContent` | docs 'start'; DOM renders `stretch` | – |
| `wrap` | 'wrap' | `--nowrap`, `--wrap-reverse` |
| `grow` / `shrink` | false / true | `--grow`, `--no-shrink` |

#### Stack

*File:* `components/layout/stack.css`

**Status:** Stable · `TelegraphStack` = Flex column, no-wrap, align stretch, justify start. `<div class="tg-stack tg-gap-200">`. Props: `gap` (default space-0), `grow` false, `shrink` true. Story gap: `--space-200`.

#### Inline

*File:* `components/layout/inline.css`

**Status:** Stable · `TelegraphInline` = Flex row, align top. `<div class="tg-inline tg-gap-100">`.

| Prop | Default | Modifier |
|---|---|---|
| `gap` | space-0 (story: space-100) | `.tg-gap-N` |
| `wrap` | true | `.tg-inline--nowrap` (scrolls) |
| `horizontalAlign` | left | `.tg-inline--center`, `--right` |
| `verticalAlign` | top | `.tg-valign-{center,bottom,baseline}` |

#### Spread

*File:* `components/layout/spread.css`

**Status:** Stable · `TelegraphSpread` = Flex row, no-wrap, justify space-between, align top, gap 0. `<div class="tg-spread">`. Prop `verticalAlign` (top) → `.tg-valign-*`. Use for two children at opposite ends; nest Stack/Inline for complex layouts.

#### PageLayout

*File:* `components/layout/page-layout.css`

**Status:** Beta · not reviewed for accessibility · `TelegraphPageLayout`.

```html
<div class="tg-page-layout tg-page-layout--md">
  <div class="tg-page-layout__inner">
    <header class="tg-page-layout__header">…</header>
    <div class="tg-page-layout__body">
      <div class="tg-page-layout__content">…</div>
      <div class="tg-page-layout__pane tg-page-layout__pane--sm tg-page-layout__pane--end">…</div>
    </div>
    <footer class="tg-page-layout__footer">…</footer>
  </div>
</div>
```

| Region | <768 | ≥768 (md) | ≥1280 (xl) |
|---|---|---|---|
| Outer padding | `--space-250` | `--space-500` | `--space-600` / `--space-800` (48/64) |
| Gap header↔body↔footer, content↔pane | `--space-300` | `--space-400` | 36px (raw; `rt-gap-450`, no token) |
| Body direction | column | row | row |

| Prop | Default | Value |
|---|---|---|
| Root `size` | full | sm 600px · md 880px · lg 1024px · xl/2xl (not observed; assume `--size-breakpoint-xl/2xl`) · full = 100%; centered (`margin-inline:auto`), max-width applies ≥768 |
| Content `size` | full | sm 600px observed (document-preview); md/lg not observed; content centered with `margin-inline:auto` |
| Content `fillHeight` / `justify` / `alignItems` | false / start / stretch | column flex |
| Pane `size` | full | 220px observed (default & menu-pane stories) → `.tg-page-layout__pane--sm`; others not observed |
| Pane `customSize` | – | any CSS max-width |
| Pane `position` | – (DOM order) | `--start` order -1, `--end` order last |
| `hidden` (all regions) | false | responsive `{narrow,regular,wide}` → `display:none` |

Examples: Workflow / Workflow in card → size sm (600); Workflow wide → md (880); Menu pane → lg (1024) with 220 pane on start + content 768; Fullscreen / Complex / Document preview → full (1152 at 1280).

## 6. Gaps: what "Ask Relay" needs that Telegraph doesn't have

Telegraph is a banking-app system: tables, forms, overlays, status. It has no conversational or charting components. Each gap below is built only from existing tokens and primitives so it would read as native. The **magic** role (`surface-magic`, `fill-magic`, `text-magic`, `icon-magic`, `border-magic-*`) is the DS's own designated colour for "insights or AI related items", so every AI-authored element uses it, and nothing else does.

| Gap | Build it from | Spec suggestion |
|---|---|---|
| **Chat thread** | PageLayout content region + Stack | A vertical Stack with `gap: space-300` between turns and `space-100` between consecutive messages from the same sender. Max width 720px (≈ `size-1000`×9), centred in PageLayout content on `color-background-default`. Day separators use Divider with content (`text-label-xs`, `text-subtle`). The scroll container keeps the composer pinned (PageLayout footer). |
| **Message bubble (user)** | Card `secondary` styling | Right-aligned, `max-width: 80%`, `background: color-background-surface-alt`, `radius: shape-radius-300`, padding `space-150 space-200`, `text-body-md`, `text-default`. No avatar. |
| **Message (assistant)** | Text + Avatar + IconButton | Not a bubble: full-width text on the page background so long answers read like a document. Leading 24px Avatar-sized circle in `fill-magic` holding `ph-sparkle` in `icon-inverse`. Body `text-body-md` (lists and paragraphs with `space-150` rhythm). Numbers inline use `text-number-bold-md`. Trailing action row: tertiary IconButtons (`sm`) for copy, regenerate and feedback, shown on hover. |
| **Streaming / thinking state** | SkeletonLoader Text + `rt-spin` | While a tool or calculation runs, show a 1-line status in `text-body-sm`, `text-subtle` ("Projecting 90 days of cashflow…") with a 12px spinner, then SkeletonLoader Text lines in the artifact's shape. Respect `prefers-reduced-motion`. |
| **Artifact frame** (runway forecast, affordability check…) | Card `primary` + PageHeader pattern + Badge + Toolbar/Button | A Card (`surface-default`, `border-subtle`, `shape-radius-300`; use whatever padding the Card `lg` size defines). **Header:** a `text-label-xs` eyebrow in `text-magic` with `ph-sparkle` ("Runway forecast"), title `text-heading-sm`, subtitle `text-body-sm` / `text-subtle` ("Based on 90 days of transactions · updated 2 min ago"). Actions on the right: `secondary` sm Buttons (Pin, Share) and a tertiary IconButton menu. **Body:** KPI row + chart or table. **Footer:** Divider, then "Assumptions" disclosure + follow-up suggestion Tokens. When opened full-size, use Side Panel `lg` or PageLayout with pane. |
| **KPI / stat tile** | Text + Number + Badge | Label `text-label-light-sm` / `text-subtle`, value `text-number-bold-3xl` (tabular, ls −.03em), delta as a Badge (success/critical) or `text-body-sm` in `text-success` / `text-critical` with `ph-trend-up` / `ph-trend-down`. Tiles sit in an Inline with `gap: space-300`, or in `surface-alt` sub-cards (`card--secondary`). |
| **Chart** (cashflow line, runway area, category bars) | Tokens only (SVG) | Axes and grid: `border-subtle` 1px, labels `text-label-light-sm` / `text-subtle`, values `text-number-sm`. Series: actual = `color-evergreen-700` 2px; forecast = same hue, dashed (4 4) with a `surface-magic` confidence band at 60% opacity; threshold or "low cash" line = `border-critical-bold` dashed. Categorical palette in order: evergreen-600, lime-600, blue-500, copper-500, mauve-500, sage-600, olive-500 (the brand and data palettes the DS reserves for "data visualizations"). Tooltip uses the DS Tooltip component (inverse fill). Legend uses Inline + 8px swatches + `text-label-light-sm`. Range switch uses ToggleGroup sm (30D / 90D / 12M). Animate value changes per Foundations/Motion ("numbers change"). |
| **Prompt composer** | TextArea + IconButton + Token | Container is a TextArea-style field: `surface-default`, `border-default`, `shape-radius-300`, with the TextInput focus treatment (`border-brand-secondary-bold` + `--shape-focus-ring-default`). Auto-grows from 1 to 6 lines, `text-body-md`, placeholder `text-disabled`. Bottom row: an attach/context Token on the left, and on the right a send IconButton (`ph-paper-plane-right`) using the primary variant (fill-brand-primary), disabled while empty. Enter sends and Shift+Enter adds a newline. Sits in PageLayout footer with `space-200` padding. |
| **Suggested prompts / follow-ups** | Token (clickable) or Button secondary sm | A wrap Inline of clickable Tokens (`gap: space-100`) with `ph-sparkle` leading. Use `rounded` Buttons only for empty-state hero suggestions, matching the DS "rounded = branded moments" rule. |
| **Source / explainability chips** | Link + Token + Popover | Inline citation Tokens ("12 transactions", "Payroll · Nov 30") open a Popover listing the underlying rows as a compact Table with Amount cells. Answers about money always show their sources. |
| **Assumptions / confidence** | ContextMessage or Banner `info` + Badge | A collapsed "How we calculated this" row inside the artifact footer. The expanded list uses `text-body-sm`. Confidence shown as a Badge (`success` high, `warning` medium) rather than a percentage. |
| **Empty state / entry point** | Heading (Radion) + rounded Button + Tokens | Radion `text-heading-md` greeting, `text-body-md` subtitle, 3–4 suggestion Tokens, composer. Foundations say Radion is for "more illustrative uses like empty states", so this is on-brand. |
| **Saved artifacts list** | SideNav section or Table | A "Pinned" SideNav title section listing artifacts (icon + label + trailing timestamp), or a Table with Title cell + Badge cell ("Updated", "Stale"). |
| **Animated number** | Number + motion tokens | The DS asks for it but ships no component. Use a roll/slide on digits, 300ms `--motion-easing-emphasized`, and disable it under reduced motion. |
