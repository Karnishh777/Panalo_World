# Phase 2 — Creative direction

**Status:** done, waiting for the owner to choose a direction (`DECISIONS.md` D-13).
**Date:** Friday 4 December 2026.

Nothing here is the production application. Everything uses **example data for
one invented student, Mira (16)**. No accounts, no database, no AI, nothing
saved or sent anywhere.

## What to open

| What | Where | Kind |
| --- | --- | --- |
| Three directions, seven screens each, desktop and phone (42 boards and an overview) | [Design canvas](https://claude.ai/artifact/8rePPrNGP2MD2EfHAysUaZ) | Static concepts; Home, Log in and Create account can be clicked through |
| Today, working: the Flat-lay desk on a plan engine that re-plans | [Today prototype](https://claude.ai/artifact/UdVk5qcArJR1hLRhDGAWVt) | Working prototype |
| The World, turning: the flagship as a real 3D diorama | [World spike](https://claude.ai/artifact/3kXorYps6QvCaCQ8GWA3iW) | Working prototype |

All three pages are private to the owner until shared.

## Folders

| Folder | Holds | Build |
| --- | --- | --- |
| `directions/` | Tokens and screen generators for the 42 boards (`src/`), the generated boards (`project/`) | `node build.mjs` (no dependencies) |
| `world-spike/` | three.js r187 diorama, three presets, quality tiers, text version; `results/` holds the measurements | `npm install && npm run build`, then `node measure.cjs` |
| `today-prototype/` | Plan-repair engine, its tests, the Today page | `npm install && npm test && npm run build`, then serve `dist/` |

## The three directions

| | A · Maquette | B · Painted | C · Lamplight |
| --- | --- | --- | --- |
| Idea | An architect's model of your life | A hand-painted toy world | The world at dusk |
| Surface | White card, hairlines, black ink | Cream paper, ink outlines, offset shadows | Black glass, cutting mat |
| Colour | Only earned material (card → pine → oak → walnut → brass), plus one orange for what is live | Full palette | Light is the reward; one amber accent |
| Type | Archivo expanded titles, Geist text, Geist Mono labels | Fraunces and Geist | Geist with Doto dot-matrix numbers |
| World | Basswood model on a turntable | Painted toy town | Lit windows and lanterns at night |
| Today | The Desk, restrained | The Desk as first sketched | Squared away |

### Trade-offs

- **A · Maquette.** It is the calmest of the three and the easiest to read.
  It also scales best: progress is carried by material, not colour, so six
  interests on one plinth stay distinct. The cost is that it can feel austere
  to a 13-year-old, and its warmth depends on the World being good.
  Its large expanded titles need care on small phones.
- **B · Painted.** The warmest and most playful. The cost:
  - It is the busiest. A full palette competes with the material ladder that
    shows progress.
  - A painted look is the hardest to keep consistent as people add their own
    interests (D-6).
  - It has no natural dark mode.
- **C · Lamplight.** The most atmospheric, and "light as the reward" is a
  strong idea for the World. The cost:
  - Dark-only is a poor default for daytime study and long reading.
  - Dot-matrix numbers are slower to read.
  - It works best at night, which is what D-5 already asks of the dark mode.

**Recommendation:** take **A as the base and C as its dark mode**. This is
Squared away from D-5: the light/dark switch tidies the desk. Keep B as the
warmer fallback if A tests as too cold with students. Mixing is possible:
B's offset shadows on A's objects, for instance. That would be a new board,
not a guess.

## The World spike

A procedural diorama on three.js r187: a Home and six Quarters around it, the
material ladder, lanterns, details and landmarks. It has the three presets
(maquette, painted, lamplight), four quality tiers (high, medium, low, still),
a Journey slider that replays fourteen example weeks, and a text version built
from the same data. Nothing is downloaded: geometry and textures are made in
the browser.

### Measurements (`world-spike/results/`)

**Caveat:** the build machine has no GPU. Chromium drew with SwiftShader, a CPU
rasteriser. Frame times are a pessimistic floor, not a phone. The tier switch
reacted to that by stepping down.

| Profile | Preset | Tier reached | First frame | Avg fps | p95 frame | Draw calls | Triangles | Est. GPU memory |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Desktop 1440×900, auto | maquette | still | 227 ms | — | — | 32 | 15,506 | 40.2 MB |
| Desktop 1440×900, auto | painted | still | 225 ms | — | — | 36 | 15,506 | 40.2 MB |
| Desktop 1440×900, auto | lamplight | still | 265 ms | — | — | 33 | 15,506 | 40.2 MB |
| Phone 390×844, DPR 2, CPU ÷4, auto | maquette | low | 404 ms | 58.4 | 16.8 ms | 32 | 15,506 | 10.7 MB |
| Phone, auto | painted | low | 453 ms | 54.4 | 33.3 ms | 36 | 15,506 | 10.7 MB |
| Phone, auto | lamplight | low | 461 ms | 55.0 | 33.3 ms | 33 | 15,506 | 10.7 MB |
| Phone, low forced | maquette / painted / lamplight | low | 371–497 ms | 58.3–58.8 | 16.8 ms | 32–36 | 15,506 | 10.7 MB |

### Against the budgets in `WORLD_SPEC.md` §6

| Budget | Result |
| --- | --- |
| World JS ≤ 250 KB gzipped, three.js included | **Met:** 144.6 KB (world alone 143.4 KB) |
| First meaningful frame ≤ 1.5 s on a mid phone | **Met** on the software profile: under 0.5 s |
| ≥ 30 fps on the low tier | **Met** on the software profile: 54–59 fps |
| ≥ 50 fps on the high tier | **Not measured.** Software rendering cannot run high or medium; the desktop fell back to a still |
| GPU memory ≤ 150 MB on phones | **Met** by estimate: about 11 MB |

### Against `WORLD_SPEC.md` §8, what Phase 2 must prove

1. The diorama reads at three sizes (hero, World page, shoebox). The boards
   use the spike's own renders at all three; the owner judges.
2. Six pursuits on one plinth still read: the example has six.
3. The material ladder in both themes: maquette and lamplight; the owner judges.
4. **A mid-range Android phone holds the medium tier: not yet proven.** It
   needs a real phone. Open the World spike on one, set Tier to Medium, turn on
   "Turn slowly", and read the frame figures in the panel.
5. The text view tells the same story as the picture: it is built from the
   same data.

## The Today prototype

Direction A's Flat-lay, with C as its night mode ("Squared away"), at 1440, 834
and 390 wide. The planner, the timeline, the timer, the receipt, the notes that
wait for you, "What changed, and why", the World card, the week strip and the
quick log all run on one engine.

### What makes it intelligent

The plan is **repaired, not rebuilt**: an event changes as little as possible.
The engine is `today-prototype/engine.js`; the rules come from
`INTELLIGENCE.md` §3.3–3.5 and `PRODUCT_SPEC.md` §5.4.

- **Events:**
  - a session done;
  - a session that did not happen;
  - a session that ran over;
  - a new commitment;
  - "I'm wiped out";
  - a quick log;
  - the clock moving.
- **Slot search:**
  - **Hard limits.** The day's limit: 80% of free waking time, capped per day.
    Nothing after bedtime. Nothing on or after the exam. Never two carried
    blocks of one interest on one day. Never the slot that was just missed.
  - **Costs:** later days, late evenings, near the limit, the same interest
    twice in a day, distance from the original time, and a shorter session.
- **Impact classes decide who acts:**

  | Class | Covers | What happens |
  | --- | --- | --- |
  | A | Small same-day shifts | Applied, with an undo |
  | B | Another day, added time, a shorter session | Suggested |
  | C | Exam preparation, fixed items, limits, leaving something out | The person's call |

- **Every change is a revision** with a cause, a reason, who made it and an
  undo.
  - Undo is refused when a later change depends on it, and says which change.
  - A note made on an older plan is checked again before it is applied. A
    note whose reason has gone is withdrawn.
- **The plan never assumes.** A session that should have ended asks "Did it
  happen?" until answered.
- **World levels never go down.** A quick log counts at a quarter and does not
  count against the day's limit.
- **No AI.** Every sentence comes from a template and the engine's numbers. The
  product must work this way with AI off (ADR 008); AI later only proposes.

### Tests

`npm test`: 15 tests, all passing. They cover:

- the example week is valid;
- each scenario's exact proposal and class;
- undo restores the plan exactly for six kinds of change;
- stale notes are refused;
- undo dependencies;
- levels never drop;
- quick logs;
- determinism;
- a property test over 400 random 10-step event sequences: fixed items never
  move; no stacking; accepting never makes the plan worse; levels never drop;
  every waiting note still applies cleanly.

During development, a longer run of 6,000 sequences also passed.

### Mock, prototype, production

| | |
| --- | --- |
| Example data | Mira, her week (30 Nov – 6 Dec 2026), her interests and exam date; the clock starts at Friday 17:20 |
| Prototype | The engine, every scenario, the notes, undo, the quick log, both modes, three layouts. It all runs in memory in the browser; "Start again" resets it |
| Production | Nothing. No accounts, storage, sync, notifications or server |

### Simplifications against the specification

- Undo refuses when a later change depends on it. The specification asks
  instead to show what the undo would also undo, and offer that.
- One week only. There are no series, recurrence or goals beyond one exam
  date.
- Priorities are fixed numbers per interest; the real engine derives them from
  goals.
- Plan versions are a local counter, with no concurrency between devices.
- The World card's picture is a still render from the spike. Its levels can
  differ slightly from the live materials list beside it.
- Other tabs (World, Plan, Practice, Settings) point to the design boards.

## Checks run

- Layout: Playwright at 1440, 1280, 1800, 834 and 390 wide, in both modes and
  across the scenarios.
  - No element overflows its box.
  - There are no console errors.
- Engine tests: as above.
- Accessibility basics: every control has a name; focus is visible and is
  restored after each change; changes are announced through a live region;
  reduced motion turns off the flash. No formal audit has been done.
- The design canvas boards were not rendered or screenshotted here, as the
  canvas rules ask; open the canvas to judge them.
