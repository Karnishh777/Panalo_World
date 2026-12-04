# Implementation plan

Status: **accepted** 4 December 2026. Phase 2 done; waiting for D-13. Each phase ends at a gate: the owner approves
before the next begins. Each phase report covers: completed, deliberately not
completed, files and systems changed, tests and results, limitations,
decisions needed, next phase.

## Adjustments to the briefed roadmap

The brief's thirteen phases stand. Three adjustments are proposed:

1. **Phase 2 includes two spikes**, not only mockups: a World visual
   prototype on the real engine approach, measured on a weak phone profile;
   and a working HTML prototype of the Today desk at three widths. The brief
   asks for "a strong visual prototype before committing to a large 3D
   implementation"; this is where it happens.
2. **A thin golden path early.** From Phase 6 onward, every phase extends one
   end-to-end path — plan a series → session in Today → run it in Practice →
   event → automation → World — instead of waiting for Phase 11 to join the
   pieces. Phase 11 then verifies breadth, not first contact.
3. **The plan engine's pure core starts in Phase 3** (as a library with
   property tests, no UI), because Phases 4–6 depend on its types.

## Phases

| # | Phase | Delivers | Exit criteria |
| --- | --- | --- | --- |
| 0 | Discovery | `DISCOVERY.md` | ✅ Done (this session) |
| 1 | Product architecture | The documents in this repository | ✅ Approved 4 Dec, with D-6 changed and D-9 deferred |
| 2 | Creative direction | Three directions for Home page, Today (Flat-lay, both modes), World, Plan, Practice, Login, Create account — desktop and phone; the two spikes | ✅ Delivered 4 Dec (`design/phase-2/README.md`). Waiting: owner picks a direction (D-13); medium tier still to be checked on a real phone |
| 3 | Technical foundation | pnpm monorepo; Vite + React + TS strict; router; tokens and primitives; TanStack Query; Zustand; Zod contracts; error model; Worker skeleton (Hono) with local dev; Vitest, Playwright, ESLint, Prettier; CI; `domain` package with time, recurrence and capacity + property tests | CI green; app runs locally; recurrence tests cover DST and month ends |
| 4 | Database and backend | Migrations for identity, consent, disciplines, pursuits, goals, plan, sessions, events, outbox, revisions, proposals; RLS; transition functions; the runner skeleton; local Supabase | Every RLS probe and invariant test passes; idempotency proven under replay; schema review done |
| 5 | Public experience | Home page with the example World; sign-up, sign-in, reset (real Supabase Auth, local stack); guardian consent flow; onboarding to a first proposed week | A new account goes from sign-up to an accepted first week locally; age and consent rules enforced by the database |
| 6 | Today and World | Flat-lay Today on real data (both modes, three compositions); World engine with Home + Quarters + material/details/lanterns/landmarks from contributions; shoebox; text view; golden path v1 | No fabricated data anywhere; World rebuildable from contributions; budgets met; accessibility checks pass |
| 7 | Plan engine | Goals, series, recurrence, materialisation, conflicts, repair, impact classes, proposals, revisions, undo, versioning; Plan views; Changes view | Scenario suite J3–J8 passes; property tests ("fixed never moves", "no stacking", "versions monotonic") pass |
| 8 | Practice | Shell; academics module (canon, items, learner model, check/learn/practice/review/timed paper); general module made strong for any interest the person chooses (own session kinds, skill lists, measures, records — D-6) | A real session updates skills, records, plan and World through events |
| 9 | Intelligence and automation | Consumers A1–A16; AI gateway, interpreter, assistant (read + propose tools), weekly review (batched), goal breakdown; budgets; fault-injection tests; small eval sets | Product fully usable with AI off; duplicate deliveries harmless; AI never commits |
| 10 | Settings and personalisation | Account, profile, disciplines, preferences, notifications, intelligence, privacy, accessibility, export, deletion | Export is complete; deletion removes everything including storage; guardian withdrawal works |
| 11 | Integration | Breadth: all journeys J1–J10, discipline switching, history preserved, multi-device freshness | Journeys pass on desktop and phone, both themes, reduced motion |
| 12 | Production readiness | Security review; RLS and AI-failure suites; accessibility audit; performance; monitoring; backups and a restore drill; deployment configuration; legal review hand-off | Nothing claimed that was not tested; owner approves any deployment |

## What is deliberately not in the first release

See `PRODUCT_SPEC.md` §10. Also: Web Push (after Phase 12), calendar import,
more content packs beyond the first, disciplines beyond the second.

## Effort guidance

Phases 3–12 are implementation and run at high effort against these
documents. Return to extra-high effort only for: a fundamental architecture
change, a major schema redesign, an AI orchestration redesign, a serious
security concern, or a major change to World.
