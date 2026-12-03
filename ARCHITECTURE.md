# Architecture

Status: **proposed** (Phase 1). Decisions marked ★ need the owner's approval
(`DECISIONS.md`).

## 1. Shape: a modular monolith

One repository, one deployable web app with its API, one Postgres database,
clear internal modules. No microservices.

```
                         ┌──────────────────────── Cloudflare ────────────────────────┐
 Browser                 │  Worker "panalo-world" (static assets + /api)               │
 ┌──────────────────┐    │  ┌───────────────┐  ┌──────────────┐  ┌──────────────────┐  │
 │ React app (Vite) │───▶│  │ static assets │  │ /api commands│  │ cron: automation │  │
 │  routes, UI      │    │  └───────────────┘  │ plan engine  │  │ runner, sweeps,  │  │
 │  TanStack Query  │    │                     │ AI gateway   │  │ materialiser     │  │
 │  world engine    │    │                     └──────┬───────┘  └────────┬─────────┘  │
 └───┬──────────┬───┘    └────────────────────────────┼───────────────────┼────────────┘
     │ reads +  │ realtime pings                       │ user JWT (RLS)    │ scoped service role
     │ simple   │                                      ▼                   ▼
     │ writes   │                  ┌──────────────────── Supabase ───────────────────────┐
     └──────────┴─────────────────▶│ Auth · Postgres (RLS, SQL functions, outbox) ·      │
                                   │ Realtime (per-user pings) · Storage (private)       │
                                   └─────────────────────────────────────────────────────┘
                                                      │ (AI gateway only, minimal data)
                                                      ▼
                                              LLM provider (behind an adapter)
```

## 2. Where logic lives

| Layer | Owns | Never does |
| --- | --- | --- |
| **Postgres** | Integrity: ownership (RLS), invariants (checks, composite foreign keys, transition rules), atomic state changes with their events (SQL functions), the plan version | Scheduling decisions, AI calls |
| **Domain package** (pure TypeScript) | The plan engine, recurrence, conflicts, capacity, discipline models, the World rules | I/O |
| **Worker** | Authoritative commands that need the engine; the automation runner; the AI gateway; secrets | Hold state between requests |
| **Browser** | Rendering, interaction, optimistic UI, previews computed with the same domain package | Be the authority for anything persistent |

**Write paths:**

1. **Simple, single-row, user-owned writes** (a reflection, a sticky note,
   preferences, a goal's title) → supabase-js directly, protected by RLS.
2. **State transitions that must emit events** (complete, skip, start a
   session; reach a milestone; log an activity) → a SQL function (`api.*`),
   which writes the state **and** its event row in one transaction.
   Status columns cannot be updated directly (column privileges + a
   transition trigger).
3. **Plan changes that need the engine** (reschedule, apply a proposal, add a
   series) → Worker `/api/plan/*`: loads state, runs the engine, then calls
   `api.apply_plan_ops(base_version, ops, cause)`, which validates and
   applies atomically or fails with a version conflict.

**Read paths:** supabase-js queries and views through RLS, cached by TanStack
Query. Heavy aggregates (receipt, progress) are SQL views or functions.

## 3. Repository layout

```
panalo-world/
  apps/web/                  Vite + React app (routes, UI, design system usage)
  workers/api/               Cloudflare Worker: /api, cron, AI gateway (Hono)
  packages/
    domain/                  pure TS: plan engine, time, recurrence, capacity, world rules
    contracts/               Zod schemas: commands, events, DTOs, AI tool schemas
    disciplines/
      core/                  the DisciplineModule contract + registry
      general/               the module every discipline falls back to
      academics/             learner model, plan contributor, runner, canon
    world-engine/            native Three.js scene: createWorld(), quality tiers
    ui/                      design tokens, primitives, Flat-lay object kit
  supabase/
    migrations/              SQL, forward-only, reviewed
    tests/                   RLS and invariant tests (PGlite + pgTAP)
    seed/                    local seed (fictional users, clearly marked)
  tests/e2e/                 Playwright
  docs: the *.md files at the root
```

## 4. Stack (evaluated)

| Area | Choice | Why / alternative considered |
| --- | --- | --- |
| Build | **Vite** | Fast, standard, first-class TS; Cloudflare's Vite plugin runs the Worker in dev |
| UI | **React 19 + TypeScript (strict)** | Ecosystem, hiring, testing; the World is outside React's render loop |
| Routing | **React Router (data router)** | Route-level code splitting and loaders; TanStack Router is a fine alternative with no decisive advantage here |
| Server state | **TanStack Query** | Caching, invalidation, retries, optimistic updates |
| Client state | **Zustand**, UI-only (palette, panels, timer view, world camera) | Small; anything persistent belongs to the server |
| Validation | **Zod** (shared in `contracts`) | One schema for forms, API, events and AI outputs |
| Forms | React Hook Form where forms are long (onboarding, goal editor) | Not for one-field inputs |
| Time | **Temporal** (polyfill where the browser lacks it) | Time zones and recurrence done correctly; `Date` arithmetic is how planners break |
| Recurrence | A tested RRULE subset (DAILY/WEEKLY, BYDAY, INTERVAL, UNTIL/COUNT) in `domain` | Full RRULE is not needed; a subset we own is easier to make DST-safe |
| 3D | **Native Three.js** in `world-engine` (★ with D-4) | See §7 |
| Styling | CSS with custom properties (tokens) + CSS Modules | Precise control for Flat-lay and Nothing-style chrome; no utility framework fighting bespoke objects |
| API | **Hono** on Workers | Small, typed, standard routing/middleware |
| Database | **Supabase Postgres** with RLS, SQL functions, Realtime, Storage, Auth | As briefed; the Panalo team knows it |
| Hosting | **Cloudflare Workers with static assets** (★ D-3) | One deploy unit for app + API + cron; Pages adds nothing here |
| Packages | **pnpm workspaces** | Strict, fast, available here |
| Tests | Vitest · fast-check (property tests for the engine) · PGlite + pgTAP for SQL/RLS · Playwright | |
| Quality | ESLint (flat config, typescript-eslint) · Prettier · `tsc -b` · GitHub Actions | |
| Errors | Structured logs (Workers Logs) from day one; Sentry later, with PII scrubbing (★ D-10) | Third-party data sharing for minors needs a decision |

Not adopted: GraphQL, an ORM (SQL is the contract; types are generated from
the schema), Redux, a component library (the visual system is bespoke),
GSAP in the app shell (CSS + the Web Animations API suffice; the World engine
animates itself).

## 5. Events and asynchronous work

- **Outbox in Postgres.** `events` is append-only. A SQL function that
  changes state inserts the event in the same transaction. A trigger fans
  each event out to `private.event_deliveries` rows, one per subscribed
  consumer.
- **Runner.** The Worker drains deliveries with `FOR UPDATE SKIP LOCKED`:
  (a) immediately after a command, for that user's new events
  (`ctx.waitUntil`), and (b) every minute from a Cron Trigger for retries and
  stragglers. Backoff 1 min → 5 → 30 → 2 h → dead-letter after 6 attempts.
- **Idempotency.** A consumer's work is keyed by `(event_id, consumer)`;
  effects carry deterministic keys (`proposal for event X by rule Y@v`), with
  unique constraints that turn a duplicate into a no-op.
- **Ordering.** Per user, consumers process events in `recorded_at` order;
  across users, in parallel.
- No extra queue product is needed at this scale. If volume demands it,
  Supabase Queues (pgmq) or Cloudflare Queues can replace the drain without
  changing producers.

## 6. Realtime and freshness

Clients subscribe to one narrow channel per user: a `user_signals` row whose
`topics` and `version` change when background work touches Today, Plan or
World. The client invalidates the matching queries. Rows are never streamed
wholesale. Commands made by the client invalidate directly.

## 7. World rendering

- **Native Three.js, not React Three Fiber.** The World is one self-contained
  scene driven by one state object; it must also run in the home-page hero,
  inside Today's shoebox, and in a headless renderer for screenshots and
  video. A framework-agnostic engine with an imperative API
  (`createWorld(canvas, options)`, `setState`, `focus(zoneId)`, events,
  `dispose()`) does all four; React wraps it in one component. R3F would add
  a reconciler to a scene that has no React-shaped state.
- Lazy-loaded route chunk; renderer starts only when visible; frames on
  demand (idle animation capped at 30 fps; paused when hidden).
- Four quality tiers and a text view (`WORLD_SPEC.md` §6).
- WebGL 2 renderer first; the WebGPU renderer is evaluated in the Phase 2
  spike, not assumed.

## 8. Intelligence

See `INTELLIGENCE.md`. In short: deterministic rules first; AI behind a
provider adapter in the Worker; AI may read through scoped tools and may
only **propose**; every run is logged; the product works with AI off.

## 9. Security

- RLS on every table in exposed schemas; internal tables in a `private`
  schema that PostgREST does not expose.
- `SECURITY DEFINER` functions only in `api`, with `search_path = ''`,
  taking no `user_id` argument (they use `auth.uid()`), each covered by a
  test proving another user's rows cannot be touched.
- Composite foreign keys `(id, user_id)` so a row can never point at another
  user's row.
- The service-role key exists only in the Worker's cron/automation path,
  never in a request path that echoes user input, never in the browser.
- Secrets: Wrangler secrets and `.dev.vars` (git-ignored). Nothing secret in
  the repo, ever.
- CSP with no inline scripts; self-hosted fonts and assets; Turnstile on
  sign-up; rate limits on auth and AI.
- Storage: one private bucket, paths `u/<user_id>/…`, types sniffed, never
  trusted from the uploader (Panalo Students' `safe-type` lesson).

## 10. Privacy engineering

- Data minimisation: month/year of birth only; any display name; no phone,
  school, address or location beyond time zone.
- Guardian consent gate for 13–17: a database function that every write
  policy checks; until consent, nothing beyond the account and the consent
  request can be stored.
- Export: everything as JSON. Deletion: one action, cascades through every
  table and the storage bucket; security logs kept only as the law requires.
- AI: pseudonymous context only (`INTELLIGENCE.md` §7).
- No analytics or third-party scripts in the first release.

None of this is a claim of legal compliance. A lawyer reviews it before a
public launch (`RISKS.md` R-8).

## 11. Environments and infrastructure

| Environment | Web + API | Database | AI | Cost |
| --- | --- | --- | --- | --- |
| **Local** | `vite` + Worker via the Cloudflare Vite plugin | Supabase local stack (Docker) | Fake provider by default; real key optional in `.dev.vars` | none |
| **Preview** | Worker preview URLs per branch (on approval) | A staging project | Real, low caps | ★ D-3 |
| **Production** | Worker on a custom domain (later) | Production project in Mumbai (`ap-south-1`) | Real, budgets | ★ D-3 |

Facts that drive D-3 (verify current pricing before deciding):
- Supabase Free allows two active projects (both in use), pauses projects
  after a week without activity, and has no automated backups. Pro adds daily
  backups and branching.
- Workers Free limits CPU per request to 10 ms; the plan engine and the
  automation runner will need more. Workers Paid is a small monthly fee.

Development to the end of Phase 11 needs **no paid resource**: everything
runs locally.

Backups: daily (Pro) plus an encrypted weekly logical dump to a private
location, as Panalo does today; a restore drill before launch.

## 12. Testing strategy

| Level | What | Tool |
| --- | --- | --- |
| Domain | Plan engine, recurrence (DST, month ends, time zones), capacity, conflicts, World rules — example tests **and** property tests ("no fixed item ever moves", "repair never stacks more than one carried block per pursuit per day", "World levels never decrease") | Vitest, fast-check |
| Contracts | Every event/command schema round-trips; AI outputs validated | Vitest |
| Database | Every migration replayed; RLS probed as two users; transition rules; idempotency of SQL functions | PGlite + pgTAP (and the local stack in CI) |
| Worker | Commands against a local database; automation runner with fault injection (crash mid-consumer, duplicate delivery, AI timeout) | Vitest + Miniflare |
| UI | Components with Testing Library; accessibility (axe) | Vitest |
| End to end | Golden journeys J1–J10 on desktop and phone, both themes, reduced motion | Playwright |
| Visual | Screenshot diffs of Today and World at fixed seeds | Playwright |
| Performance | World frame time and memory on a throttled profile; bundle budgets in CI | Playwright + scripts |

## 13. Discipline modules

A discipline is a code module registered at build time. Adding one adds a
folder under `packages/disciplines/` and a catalog row; the core does not
change.

```ts
interface DisciplineModule {
  id: DisciplineId;                       // "academics", "sport", "music", …
  version: number;
  pursuitConfig: ZodType;                 // what a pursuit of this kind stores
  setup: LazyComponent;                   // the onboarding step for a new pursuit
  activityKinds: ActivityKind[];          // e.g. check, learn, practice, review, timed_paper
  recordSchemas: Record<ActivityKind, ZodType>; // practice_record payloads, versioned
  metrics: MetricDef[];                   // measurable things, with direction and unit
  canon?: CanonSource;                    // content packs or a user-built list
  planContributor(ctx: PlanContext): Demand[];       // what to schedule for the goals
  evaluate(records, state): Evaluation;   // mastery, records, coverage (deterministic)
  runner: LazyComponent;                  // the Practice UI for a session
  world: WorldMapping;                    // quarter archetype + how evidence maps (WORLD_SPEC §4)
  aiContext(state): MinimalContext;       // the only data AI may see for this pursuit
}
```

`general` implements every method simply (timer, notes, rating, numeric
metrics, milestones), so any discipline in the catalog works on day one.
Specialised modules override what they do better. A module's payload schema
changes ship with a migration function `(payload, fromVersion) → payload`.

## 14. Error handling

- Errors are values at boundaries: commands return typed results
  (`ok | conflict | invalid | forbidden | unavailable`).
- The UI shows plain words and one action ("Try again", "Reload the plan").
- A failed AI call never blocks a core action; a failed automation never
  loses the event (it retries, then dead-letters with an operator alert).
- Every log line is structured JSON with a correlation id that also lives on
  the event.
