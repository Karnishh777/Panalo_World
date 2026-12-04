# Design system

Status: **foundations accepted** (Phase 1, 4 Dec 2026). Phase 2 presented
three creative directions on these foundations; their candidate values are in
`design/phase-2/directions/src/tokens.mjs`. The values marked "Phase 2" are
filled in from the direction chosen in `DECISIONS.md` D-13.

## 1. Character

A precise instrument with one warm place. The product chrome is
Nothing-inspired minimalism — monochrome, grid, strong type, technical
labels, dot-matrix details, one accent. Today is the desk (Flat-lay), the
one tactile, material surface. World is the diorama, the one immersive
place. Plan is a precise workspace. Practice is quiet and focused. Settings
is plain.

They feel like one product because they share: the type system, the grid,
the labels, the accent, the focus treatment and the motion rules. Nothing
from Nothing's identity (logo, glyph interface, exact typefaces) is copied.

Never: generic SaaS cards, gradients, glows, rounded containers for their
own sake, decorative icons, mascots or characters.

## 2. Tokens

### 2.1 Colour (roles, never raw values in components)

| Role | Light | Dark | Use |
| --- | --- | --- | --- |
| `--ground` | paper white | true black | page |
| `--surface` | off-white | near-black | panels (hairline-bordered, not filled cards) |
| `--ink` / `--ink-2` / `--ink-3` | near-black → greys | white → greys | text by emphasis |
| `--rule` | 1 px grey | 1 px grey | hairlines, grid |
| `--accent` | one orange (Phase 2 confirms the value) | same | **only** what is live or next: the running session, the current tab, the primary action |
| `--on-accent` | ink | ink | text on accent |
| `--danger` | a red reserved for destructive confirmation | | |
| Materials | wood, paper, tape, the eight World materials | | Flat-lay objects and World only, never chrome |

Disciplines are identified by **glyph and label**, not colour alone. Every
text/background pair meets WCAG AA in both themes; accent text appears only at
large sizes or as fills behind ink.

### 2.2 Type

| Role | Proposal | Notes |
| --- | --- | --- |
| Display | A wide grotesque (Archivo at an expanded width is the stand-in from the showcase) | Headlines, the greeting, big numbers |
| Text | Geist | Everything you read |
| Mono | Geist Mono | Times, numbers, technical labels, the receipt |
| Dot-matrix | Doto (sparingly) | Live readouts (timer digits, counters), labels in the Squared-away mode |
| Hand | Newsreader Italic | **One** aside voice: margin notes and captions on the desk |

All OFL-licensed, self-hosted woff2, subset; display and hand faces loaded
only where used. Tabular numbers everywhere numbers align. Scale: 12 / 14 /
16 / 20 / 24 / 32 / 48 / 72 (Phase 2 tunes).

### 2.3 Space, grid, shape

- 4 px base unit; rhythm in 8s.
- Grid: 12 columns ≥ 1024 px (24 px gutters, max content 1440); 8 columns
  640–1023; 4 columns below.
- Radii: 0 for chrome, 2 for inputs, 999 for pills only where a pill means
  something (a status). Objects on the desk have their own shapes.
- Borders: 1 px hairlines. No drop shadows in chrome; Flat-lay objects use
  hard offset shadows (Desk) or none (Squared away).

### 2.4 Motion

| Token | Duration | Use |
| --- | --- | --- |
| `--dur-1` | 120 ms | press, hover |
| `--dur-2` | 200 ms | small transitions |
| `--dur-3` | 320 ms | panels, route changes |
| `--dur-4` | 600 ms | the desk tidying itself; World camera (≤ 900 ms) |

Motion explains a change; it never loops for attention. Reduced motion (OS or
Settings) removes movement and keeps state changes as instant crossfades.

### 2.5 Focus, states

- Focus: 2 px accent ring with 2 px offset, always visible, never removed.
- Hit areas ≥ 44 px on touch.
- **Empty states** say what will appear and how ("Your first session will
  show here once you plan one — Plan a week").
- **Loading**: a still dot-matrix placeholder (no shimmer under reduced
  motion); data appears in place, no layout jump.
- **Errors**: one plain sentence and one action.

### 2.6 Iconography

A small set of line glyphs on a 20 px grid, plus one dot-matrix glyph per
discipline (used in labels, the palette, the dock and on World plaques).

## 3. The Flat-lay object kit (Today)

Built from CSS and inline SVG, from shared primitives: paper sheet, edge,
shadow, tape, zigzag, ring binding, dial.

| Object | Anatomy | States | Desk mode | Squared-away mode | Phone form |
| --- | --- | --- | --- | --- | --- |
| Planner | Two pages, ring binding, index tabs | normal, empty day, rest day | paper on wood, ±1° | hairline panel on grid, 0° | one page, full width |
| Timer | Dial, digits, two actions | idle (next), live, paused, overrun | enamel dial, accent ring | dot-matrix digits, accent arc | card at the top |
| Receipt | Header, lines, total, footer | empty, partial, full | white thermal paper, zigzag | same (a receipt is already minimal) | one-line progress strip + expandable |
| Polaroid | Photo area (a discipline illustration, never a person's photo), caption | with next session, resting | ±4°, tape | square, 0° | horizontal row |
| Ticket stub | Metric, value, date | hidden when none | perforated edge | hairline | inline card |
| Swatch fan | One swatch per pursuit, current and next material | | fanned | a straight row | single swatch in the strip |
| Shoebox | Box with the world inside | live, still, loading | cardboard | hairline box | expandable panel |
| Notepad slip | "I did … for … min" | idle, writing, saved | torn paper | hairline form | full-width form |
| Margin note | Handwritten aside + two actions | one at a time | pencil/hand voice | mono label | inline under the timer |
| Sticky note | Short text | empty (hidden), filled | yellow square | outline square | below the timeline |

Rules (from the Flat-lay brief, kept):
- DOM order is reading order; rotation and overlap are visual only.
- Text rotates at most ±2°; text never sits on wood without a paper backing.
- Every object is a focusable region with a heading.
- Weak devices and "reduce motion" get a flat, unrotated, untextured layout.
- Decoration (pencil, tape, coffee ring) is `aria-hidden` and never
  interactive.

## 4. Destination compositions (to be drawn in Phase 2)

| Destination | Desktop | Phone |
| --- | --- | --- |
| Today | Desk: 7 + 5 columns | Planner page first (PRODUCT_SPEC §4.3) |
| World | Full-bleed scene, Quarter chips, plaque panel at the side | Scene on top, chips, plaque as a sheet |
| Plan | Week grid with a side rail (goals, key dates, pending proposals) | Day list with a week strip |
| Practice | Single column centred on the task; timer and progress in a quiet header | Same, full width |
| Settings | Two columns: sections list, form | One column, sections as pages |
| Home page | Hero World, scroll story | Same story, stacked |
| Sign-in / create account | A small World vignette beside a plain form | Form first |

## 5. Accessibility baseline

WCAG 2.2 AA in both themes; keyboard access to everything including World
(chips, plaques, text view); screen-reader names for every object; no
information by colour alone; text resizes to 200% without loss; reduced
motion respected everywhere; the World text view is always one link away.
