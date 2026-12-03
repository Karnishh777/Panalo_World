# The Marvelous Panalo World

> A personal world that evolves as the person develops.

Status: **Phase 0 + Phase 1 blueprint, awaiting the owner's approval.** Nothing
is implemented. See `CURRENT_STATUS.md`.

## What it is

A personal development ecosystem for people with more than one thing that
matters to them — academics, sport, music, making things — built around one
loop:

```
define what matters → set goals → Plan turns them into sessions → Today shows
what matters now → Practice does the work → events record what really
happened → Intelligence weighs the consequences → Plan adapts → World shows
the accumulated journey
```

The product responds to the person's real life. It does not make the person
obey a static timetable.

## The five destinations

| Destination | Job | One-line identity |
| --- | --- | --- |
| **Today** | What matters now | The third Flat-lay concept: your desk, seen from above |
| **World** | The accumulated journey | The flagship: a living diorama built only from what you really did |
| **Plan** | Intention | A precise planning workspace on an adapting engine |
| **Practice** | Action | A focused, discipline-specific place to do the work |
| **Settings** | Control | A clear, restrained control centre |

Intelligence is not a destination. It runs underneath all five.

## Product principles

1. **Real life over the timetable.** Plans adapt to what happened. A missed
   session is information, not failure.
2. **One source of truth.** A session exists once. Today, Plan, Practice and
   World are views of the same rows.
3. **Earned, never manufactured.** World changes only from verified activity
   through published, versioned rules. Logging alone earns little.
4. **Nothing is taken away.** Rest, breaks and changed interests never
   destroy what was built. No streaks, no loss framing, no leaderboards.
5. **Explainable.** Every number, every World element and every plan change
   can answer "why?" in plain words, with its sources.
6. **The person decides.** Automatic changes are small and reversible;
   anything consequential is proposed, shown as a diff, and waits for a yes.
7. **Deterministic first.** Rules and calculations do the predictable work.
   AI is used where interpretation or language genuinely adds value, and the
   product works fully without it.
8. **Calm by default.** Many users are 13–18. No compulsion tricks, no
   mascot or characters, no countdown pressure, no public comparison.
9. **Private by construction.** Nothing a person does is shown to anyone
   else. Collect the minimum; send the minimum to any third party.
10. **Built to grow.** Disciplines are modules. New ones are added without
    rewriting the core.

## Relationship to Panalo Students

Panalo Students (repository `Karnishh777/panalo`, folder `students/`) is a
separate, live product. It is a **reference** for algorithms, legal work and
design exploration — not this product's identity or architecture. This
repository never modifies it, shares no code with it at runtime, and (unless
the owner decides otherwise) shares no accounts or database with it. See
`DISCOVERY.md` §2 for what is reused and how.

## Documentation map

| File | Holds |
| --- | --- |
| `CURRENT_STATUS.md` | Phase, done, blockers, next actions — read first |
| `DISCOVERY.md` | Phase 0: environment audit, reuse assessment, reference research |
| `PRODUCT_SPEC.md` | Destinations, journeys, Today/Plan/Practice/Settings specs, onboarding |
| `ARCHITECTURE.md` | System architecture, stack, flows, infrastructure, testing |
| `DATA_MODEL.md` | Database schema, relationships, RLS, invariants |
| `INTELLIGENCE.md` | Events, the plan engine, automations, AI architecture |
| `WORLD_SPEC.md` | The World concept, progress model, rendering |
| `DESIGN_SYSTEM.md` | Visual and interaction system, Flat-lay objects |
| `IMPLEMENTATION_PLAN.md` | Phases, exit criteria, gates |
| `RISKS.md` | Risk register |
| `DECISIONS.md` | Architectural decisions and the approvals they need |
| `CHANGELOG.md` | Meaningful completed changes |

## Working method

- Initial reasoning (architecture, data model, World, risk) at extra-high
  effort; implementation at high effort once the blueprint is approved.
  Escalate back only for fundamental architecture, major schema, AI
  orchestration, security, or World changes.
- Every phase ends with: completed, deliberately not completed, files and
  systems changed, tests run, limitations, decisions needed, next phase.
- Never claim something works without having run it. Mock, prototype and
  production are always labelled as such.
