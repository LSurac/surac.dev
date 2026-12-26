# Design

The visual system of the site. The direction "Editorial" was chosen on 2026-11-07 from five mock-ups
and sharpened on 2026-12-26 (`docs/decisions.md`, "Redesign"). The admin area uses the same tokens but
is utilitarian.

Origin of a rule: **[M]** decided by the maintainer, **[P]** proposed and accepted with the mock-up of
2026-12-26, open to change without asking twice.

## Character

A well-set page: paper, type, rules, whitespace. It reads like the printed CV, only alive. Recruiters
open it from an application on either device and stay well under a minute; hiring managers read on.

1. **Restraint is the differentiation [M].** The typical developer portfolio is dark, animated and
   gradient-heavy. This one is not.
2. **HR-first above the fold [M].** Name, title line, headline, location, two buttons (CV PDF, e-mail),
   GitHub and LinkedIn, photo. On a phone the four facts are on the first screen as well. Nothing moves.
3. **Type does the work [M].** One serif, the system grotesk, one accent colour.
4. **Short on a phone [P].** Long lists use the width or fold; the start page was 13 screens long and
   is below 10 now. Check the number when a section grows.
5. **Content from the database, structure from the components [M].** No hardcoded text in templates.

## Colours (`src/styles/_colors.scss`)

A colour is named by its job, never by its hue or place. The file is the only one that holds a colour
value; dark (`prefers-color-scheme`, no toggle [M]) changes values, never components.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--color-bg` | `#f6f3ec` | `#161513` | the page |
| `--color-surface` | `#fffdf8` | `#1c1b19` | code blocks, form controls |
| `--color-text` | `#1b1a17` | `#ece8df` | text |
| `--color-text-soft` | `#2d2b26` | `#c9c4b8` | lede |
| `--color-text-muted` | `#6b665c` | `#9a958a` | metadata, labels |
| `--color-border` | `#d9d3c4` | `#35332e` | hairlines inside a section, decorative |
| `--color-border-strong` | `#1b1a17` | `#ece8df` | the rule that opens a section |
| `--color-border-control` | `#89826f` | `#757064` | outline of a form control |
| `--color-primary`, `--color-on-primary` | `#1b1a17`, `#f6f3ec` | `#ece8df`, `#161513` | main action and the text on it |
| `--color-accent`, `--color-on-accent` | `#8a2f1f`, `#fffdf8` | `#d49a7a`, `#161513` | links, kickers, hover, and the text on it |
| `--color-focus` | `#1f3bd1` | `#8fa3ff` | focus ring |
| `--color-danger`, `-soft` | `#a61b1b`, `#f9e4df` | `#f29488`, `#3a1f1b` | errors, deleting |
| `--color-success`, `-soft` | `#2b6134`, `#e3ecdd` | `#93c99a`, `#1d2f20` | saved, created |
| `--color-warning` | `#7a4e00` | `#e0b35c` | untranslated marker |

Contrast is WCAG 2.2 AA: 4.5:1 for text, 3:1 for the outline of a control and the focus ring. The pairs
stand in `scripts/check-styles.mjs` and are calculated on every `npm run lint`.

## Type and spacing (`src/styles/_tokens.scss`)

| Role | Token | Size | Where |
|---|---|---|---|
| Name | `--text-display` | 48 to 96 px, line height 0.95 | hero only |
| Page title | `--text-title` | 29 to 56 px, line height 1.05 | `h1` of every other page |
| Large figure | `--text-2xl` | 40 px | fact bar, e-mail address, admin titles |
| Section and project title | `--text-xl` | 26 px | `ui-section-heading`, `ui-project-card` |
| Entry title, lede | `--text-lg` | 21 px | timeline, lede, titles inside prose |
| Body | `--text-base` | 17 px, line height 1.6, at most `--measure` (64ch) | prose |
| UI | `--text-sm` | 15 px | buttons, link rows, forms |
| Metadata, kicker | `--text-xs` | 13 px | stack lines, captions, labels |

- Titles, prose and figures are set in the serif, UI and metadata in the grotesk. Weight 400 throughout;
  the grotesk goes to 600 for buttons and names, the serif to 700 only inside prose.
- Tracked capitals (`styles/_label.scss`) belong to the kicker and to group titles in the admin. Buttons
  and section titles are in sentence case: they are read faster and long German words fit [P].
- Spacing is `--space-1` to `--space-8` (4, 8, 12, 16, 24, 32, 48, 64 px). Radii are 0 except controls
  (2 px). No shadows.

## Fonts

Source Serif 4 (Adobe, SIL OFL 1.1), Latin subset, self-hosted under `public/fonts/` as versioned
files, served immutable for a year. The variable font is instanced to fixed weights with the
optical-size axis kept (`fonttools varLib.instancer <file> wght=400`): `source-serif-4-latin-400-v2`
(47 kB, preloaded), `-700-v2` and `-400-italic-v2` (loaded only by pages with bold or italic serif
text). The full 200-900 file (120 kB) delayed the LCP photo by ~0.8 s in Lighthouse's mobile profile
(2026-11-09). Preloaded in `index.html`; `font-display: swap` with a size-adjusted fallback
(`'Source Serif 4 Fallback'` via `@font-face` with `size-adjust`) to avoid layout shift. Replacing
a font file means a new version suffix.

## Monogram and icons

The mark is the monogram "LS": an upright L in ink and an italic S in the accent, set from Source
Serif 4 so it belongs to the type of the page. Chosen on 2026-11-12 from five directions (monogram,
`ls_` prompt, seal, geometric tile, `surac.dev` wordmark); the others broke the principles above
(a second typeface, an accent area, ornament, or the domain in place of the name).

- **The header stays text.** The set name is already the wordmark; "LS" beside "Leonard Surac" would
  say the name twice. The monogram goes where the name does not fit: browser tab, home screen,
  mail signature.
- **Two cuts, like the font's optical sizes.** The display cut (L `wght` 600, italic S 400, `opsz`
  60, cap height 30/64; the spur of the L runs into the S, which carries a thin paper-coloured
  outline) is used from 180 px up: `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`. The small
  cut (L 700, S 760, `opsz` 8, cap height 41/64, the S set apart) is used up to 48 px:
  `favicon.svg`, `favicon.ico` (16, 32, 48).
- The letters are outlines (paths), not text: a favicon cannot load the web font. `favicon.svg`
  switches to the dark colours under `prefers-color-scheme: dark`; the PNGs are light.
- `site.webmanifest` names the 192 and 512 icons; the SSR server sends it as
  `application/manifest+json`. Built outside the repository from the variable font with fonttools
  and rendered with Chromium; to change the mark, rebuild every file from the parameters above.

## Layout

- Content width 1040 px plus gutters (16 px on phones, 24 px from 640 px).
- Base styles are the phone. Widths stand in `src/styles/_breakpoints.scss`: `$tablet` (640 px) puts
  things side by side, `$desktop` (960 px) gives section titles their own 220 px column, `$wide`
  (1200 px) is for the skill rows of the admin.
- A section opens with a strong rule; hairlines separate entries inside it.
- Every link or button that stands alone is at least 44 px high. A row of such links is `.link-row`.

## Components

| Need | Use | Not |
|---|---|---|
| main or second action | `ui-button`, one primary per place | an own button class |
| title of a section | `ui-section-heading`; the address (`id`) goes on the `section` | an own `h2` style |
| opening of a page | `.page-header` with `h1` and `.lede` | an own hero |
| a row of text links | `.link-row` | loose inline links |
| rendered Markdown | `ui-prose` | `innerHTML` in a page |

- **Section titles stay in view** beside their section from 960 px (`position: sticky`). A sticky element
  is a moving scroll target, which is why the address belongs to the section.
- **Fact bar:** two by two on phones, one row from 640 px, left-aligned.
- **Career (`ui-timeline`):** the first, current entry shows its bullets; older entries keep title,
  summary and stack line and fold the bullets [M]. Native `details`, so it works without JavaScript.
- **Projects (`ui-project-card`):** two columns from 640 px, no boxes; the title leads to the case study.
  A picture slot shows a real screenshot or does not exist.
- **Skills (`ui-skill-list`):** one row per area, the skills as running text, "since" and qualifiers small.
  Never a level.
- **Case study:** problem, own role, solution and implementation (text with its code excerpt), decisions
  with trade-offs, outcome. "See it live" is the main action. Images carry the size the API reads from the
  file, so the text below does not jump while they load.
- **About page:** the numbered sections of the start page with a photo in a 4:5 frame that reserves its
  space. The side alternates from section to section; on phones it stands above the text. Photos show the
  maintainer, his cats or his things, never other identifiable people [M].

## Links

Links to other sites open in a new tab with `rel="noopener noreferrer"`, in templates and in the
Markdown the API renders; site paths and `mailto:` open in place. An E2E test checks every link to
another origin on the main pages.

## Interaction and motion

- Hover changes a colour within 120 ms. Focus is a 2 px outline in `--color-focus` with 2 px offset,
  never removed. `prefers-reduced-motion: reduce` sets the one transition token to 0.
- No scroll-triggered animation, parallax, sticky hero, animated counter or carousel [M].

## Accessibility

- Every interactive element is reachable by keyboard in page order; skip link; landmarks with names; the
  language attribute follows the locale; images have alt text from the content model.
- The site renders and works without JavaScript (SSR); hydration only enhances.

## Where a style goes

| I need | It goes into |
|---|---|
| a colour | `_colors.scss`, nowhere else |
| a size, distance or duration used by several components | `_tokens.scss` |
| a value one component uses | that component's file |
| a width at which the layout changes | `_breakpoints.scss`, used through `from()` |
| the look of a button, card, field | the component in `ui/` |
| the same look where the markup differs | a mixin in `styles/` (`_label.scss`, `_list-button.scss`) |
| the arrangement of one page | the style file of that page |

`npm run lint` runs `scripts/check-styles.mjs`, which fails on a raw colour, a raw width in a media
query, an undefined or unused token and a pair below its contrast.

Exceptions: `ui-prose` and `ui-field` use `::ng-deep`, because rendered Markdown and projected form
controls are not part of their templates.

## Explicitly never

Gradient blobs, glassmorphism, neon on black, Tailwind default palette, Framer-Motion-style fade-ins,
typewriter headlines, "Hi, I'm … 👋", skill bars or percentage rings, hero video, cookie banner,
contact form, chat widget, dark-mode toggle, emoji as icons, stock illustrations, animated
background particles.
