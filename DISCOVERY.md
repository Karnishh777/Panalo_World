# Phase 0 — Discovery

Inspected on Thursday 3 December 2026. Read-only: nothing in Panalo Students,
Supabase or Cloudflare was changed.

## 1. Environment audit

### 1.1 Repositories

| Repository | State |
| --- | --- |
| `Karnishh777/Panalo_World` (this one) | **Empty.** No commits, no remote branches. Working branch `claude/epic-euler-5ceoxb`. |
| `Karnishh777/panalo` | Panalo Chat (root) + Panalo Students (`students/`). `main` at `1402850` (2 Dec, PR #91, "cinematic rework"). 234 commits, 23 remote branches. Live on Cloudflare Pages. |

Branches of `panalo` that matter to this product:

| Branch | What it holds |
| --- | --- |
| `claude/pensive-ptolemy-92ks6n` (3 Dec) | `design/world/`: the **three-direction showcase** (Cutaway, Today in Panels, **Flat-lay**), each in "Panalo World" and "Panalo / Black" modes, with a scored comparison; the restored **"Panalo World Remix" prototype** (`baseline/`: a three.js bedroom that grows); a backup of the earlier "cream editorial" whole-app canvas (Setup, Today, Plan, Hub, Practice, Arena, Sanctuary, Me, Journey, Arrival, and Today for Academic/Athlete/Maker/Balanced); and `flatlay/KICKOFF-PROMPT.md`, a plan to build Flat-lay as two new looks **inside Panalo Students**. Not merged. |
| `claude/students-room-mark` (3 Dec) | Replaces the Students logo with a "room-corner" mark. Not merged. |
| `claude/upbeat-keller-dkspb2` (3 Dec) | Registers an "Inspo" MCP server in `.mcp.json`. Not merged; not active here. |

**The third Flat-lay concept** is the third direction of that showcase:
planner open across two pages (index tabs are the navigation), kitchen timer
for the live block, till receipt for the day's totals, polaroids for life
beyond study, a fan of wood swatches for progress, a shoebox diorama of the
room, a sticky note; warm wood "Desk" mode and black cutting-mat "Squared
away" mode, where switching animates the desk tidying itself. The showcase
itself names Flat-lay's weak points: scanning, focus order, responsiveness,
and the amount of bespoke art. `PRODUCT_SPEC.md` §4 answers each.

### 1.2 Tools in this environment

| Tool | Version | Note |
| --- | --- | --- |
| Node.js | 22.23.5 | |
| npm / pnpm / bun | 10.9.9 / 10.28.0 / 1.4.4 | pnpm available for workspaces |
| Docker | 29.9.3 | enough for a local Supabase stack |
| PostgreSQL client | 16.15 | |
| Playwright + Chromium | 1.63.0 | pre-installed; WebGL works via SwiftShader (the three.js prototype rendered) |
| gh, git, python3 | 2.89 / 2.43 / 3.13 | |
| Supabase CLI, wrangler, deno | **not installed** | install as dev dependencies in Phase 3 |

Current package versions (npm, 3 Dec 2026): three 0.187.0, @react-three/fiber
9.8.2, vite 8.4.1, react 19.3.1, @supabase/supabase-js 2.120.0, wrangler
4.170.0, @electric-sql/pglite 0.6.1.

### 1.3 Claude Code capabilities

**ECC and Taste are not installed in this environment.** I searched the
synced plugin manifest (32 plugins) and every synced skill directory for both
names and found neither. If they are installed on your own machine, they did
not come with this cloud session; I have not assumed anything about them.

What is installed and genuinely useful here:

| Capability | Use in this project |
| --- | --- |
| `backend-design` plugin (schema-reviewer, migration safety, idempotency, security-reviewer, incident-thinker) | Phase 4 schema and migration reviews; Phase 9 automation reliability |
| `ui-consistency`, `frontend-design`, `ux-ui-audit`, Front-End Checklist MCP, `design` plugin | Phase 2 directions; Phases 5–10 build and audits (contrast, tap targets, focus) |
| `claude-artifacts` MCP | Publishing Phase 2 mockups for review |
| `remotion` skills | Later: a World growth film for the homepage, rendered from real scene code |
| Supabase MCP (connected) | Read-only inspection so far; **no writes without approval** |
| Cloudflare Developer Platform MCP (connected, marked deprecated by its server) | Read-only inspection |
| `fellowship` plugin (dormant) | Not activated: it would add a parallel doc tree; our docs already cover it |
| `16-minds`, `product-management`, `canva` | Optional for critique and marketing material |

Hooks active in sessions: a SessionStart setup check, a Stop hook that checks
git state, the Gandalf voice hook (chat tone only), and the ui-consistency
hook.

### 1.4 Hosted services (read-only checks)

| Service | Finding |
| --- | --- |
| Supabase | One organisation on the **Free** plan with **two active projects**: the Panalo production project (Singapore, Postgres 17) and `anon-pilot` (Mumbai, created 14 Nov). The Free plan allows two active free projects, so **a new project for Panalo World needs a decision** (`DECISIONS.md` D-3). |
| Cloudflare | No Workers in the account. Panalo runs as a Pages project (per its `HOSTING.md`). |

## 2. Reuse assessment (Panalo Students)

Panalo Students is ~70 vanilla ES modules with no build step, CSS per look,
Supabase with 42 SQL phases, and Pages Functions for AI. Its code cannot be
imported into a typed React app as-is, but much of its **thinking** is the
best available starting point.

### 2.1 Port (re-implement in TypeScript, keep the tests' intent)

| Source | Value | Destination |
| --- | --- | --- |
| `model/learner.js` | Per-topic mastery (Elo, Pelánek 2016, guessing-corrected), memory (FSRS-6 with published weights), per-subject pace with shrinkage | `packages/disciplines/academics` learner model |
| `model/capacity.js` | A humane capacity model: sleep as a hard floor, wind-down, rest after school, caps by age, one lighter day, **20% of the week left unplanned** | `packages/domain/plan/capacity` — generalised beyond school |
| `model/plan.js` | Block kinds (check, learn, practice, review, timed paper), subject mixing, nothing new two days before an exam, nothing on exam day | The academics **plan contributor** |
| `model/rules.js` + `functions/api/pan.js` | AI turns a sentence into a short list of typed plan operations; the app shows them before applying | The command-interpreter pattern (`INTELLIGENCE.md` §5) |
| `functions/api/mark.js` + `model/examiner.js` | Photo of a written answer marked against the mark scheme, structured output, never stored | Academics marking (later) |
| `model/quick-add.js` | One-line natural-language capture with day-first dates | Quick capture in Today and Plan |
| `model/world-model.js` | **The principle**: every visible feature computed from something done; cumulative things never shrink; time away is weather, and weather passes | `WORLD_SPEC.md` progress model |
| `model/focus-timer.js` | Timers from timestamps, not ticks — survives reloads and sleep | Practice session timer |
| `model/ics.js` | Calendar export | Plan export |

### 2.2 Reuse as design input

| Source | Use |
| --- | --- |
| `design/world/baseline/room3d.js` (three.js r160, 1,606 lines) | The World's "Home": procedural models, canvas-painted textures, camera fly-to per object, the **eight-material ladder** (cardboard → plywood → pine → oak → walnut → teak → brass → marble), per-interest corners (kit corner, whiteboard, shelf, easel). Rebuilt modular; techniques reused. |
| `design/world/showcase/` Flat-lay section | The Today concept, both modes, desktop and phone compositions |
| `design/world/backup-cream-editorial/` | Earlier answers to the same five-destination question (Hub of "life tracks", "Arena: you against your past self", "Journey" scrapbook, "Me and my record") |
| `LEGAL.md`, phase 22 (age + guardian consent), phase 18 (full deletion), data export, CERT-In log retention | The legal analysis and consent design; rebuilt for the new schema |
| `tests/migrations.test.mjs` (RLS replayed on PGlite as signed-in users) | The testing technique for RLS |
| `_headers` CSP, self-hosted fonts, reduced-motion discipline, `device-tier.js`, `perf-guard.js` | Engineering practices |

### 2.3 Content (owner's decision)

`students/assets/syllabus/` (3.3 MB): Cambridge IGCSE and AS & A Level topic
trees with original, checked questions and explanations. It is the obvious
first content pack for Academics. It belongs to Panalo Students, so reusing it
is the owner's call (`DECISIONS.md` D-7).

### 2.4 Rebuild

Everything else: the shell, routing, state, all UI, the globe renderer, the
SQL schema, auth flows, Pages Functions.

### 2.5 Keep separate

- The Panalo Supabase project, its users and their data. No migration of
  Students data without a separate decision and the users' consent.
- Panalo Chat's end-to-end encryption and key handling (not needed here).
- The Earth globe and its NASA-derived assets (World is not the globe;
  `WORLD_SPEC.md` §2).
- The Flat-lay looks planned for Students (`KICKOFF-PROMPT.md`): see
  `DECISIONS.md` D-5 — building Flat-lay twice would split one idea across
  two code bases.

## 3. Reference research

### 3.1 Bedrock Prep (bedrockprep.com) and "125"

Read on 3 Dec: the home page, `/course`, `/practice-tests`, `/problems`,
`/pro`, `/question-bank`.

- **What it is:** an SAT Math practice site by a tutor ("Bedrock" by
  LearnSATMath). Free tier and paid Pro; video solutions; full-length
  practice tests; eight score-band levels with rank names.
- **What "125" means — verified, not assumed:** *"Every problem on the SAT
  Math falls into one of 125 problem types."* "The Bedrock 125" is one
  canonical problem for each type, shown as an index ("0/125 Solved", split
  Easy/Medium/Hard), grouped into 13 topic sections, sortable by topic,
  difficulty, bookmarked and missed, with lettered **variants** of each type
  (e.g. 125b, 125c) for more practice. Practice-test results recommend the
  variants of the types you missed.
- **Practice patterns:** lettered multiple choice; worked solutions with
  selectable approaches and numbered steps; "open in a graphing tool";
  per-topic progress counts with estimated minutes; missed and bookmarked
  lists; a score-band "choose your level".
- **Not found:** spaced repetition, study plans or calendars, diagnostics as
  a named feature, score prediction. Gamification is limited to rank badges
  and counters; no streaks.

**What we take (as concepts, in our own form):**

1. **A finite canon.** Any pursuit can be described by a finite, countable
   set of archetypes — problem types in an exam, skills in a sport,
   techniques and pieces in music, concepts in programming. Showing the
   whole canon and your coverage of it answers "how much is there, and where
   am I?" better than an open-ended feed. Panalo Students' topic maps are
   halfway there. We call this the **Canon** of a pursuit
   (`PRODUCT_SPEC.md` §6.3).
2. **Mistakes route to archetypes.** A missed question points at its type,
   and practice continues on variants of that type.
3. **Missed and saved lists** as first-class ways into practice.

**What we leave:** the brand, the rank names and badges, the score-band
ladder, testimonial-led tone, percentile comparison with other people, and
all content. Nothing is copied.

### 3.2 The earlier explorations, in one paragraph

The owner's past explorations converge on three ideas this product keeps:
the **room that grows from what you did** (Remix prototype), the **desk as
the dashboard** (Flat-lay), and **a calm, private, non-competitive tone** (Panalo
Students' rules for minors). The cream-editorial canvas adds two more worth
keeping: "life tracks" as first-class next to subjects, and "you against your
past self" as the only comparison.
