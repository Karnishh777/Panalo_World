# Decisions

## Part A — Decisions awaiting the owner

Each has a recommendation. Status: **open** until the owner answers.

| # | Decision | Recommendation | Why |
| --- | --- | --- | --- |
| D-1 | **Home and identity.** Is `Karnishh777/Panalo_World` the new product's repository, and is "The Marvelous Panalo World" a separate product from Panalo Students (own name, design, accounts)? | Yes to both | The brief asks for isolation; the repository is empty and ready |
| D-2 | **Accounts.** Separate Supabase project and user base, or share Panalo's accounts? | Separate | No coupling to Chat's encryption and 42 SQL phases; clean RLS; clean legal notices. A later opt-in import is possible |
| D-3 | **Hosted environments and cost.** Supabase: the Free plan's two project slots are used (Panalo, `anon-pilot`). Options: (a) Supabase Pro for Panalo World; (b) free up a slot; (c) a separate free organisation if the account's limit allows. Cloudflare: Workers Paid once hosted (Free's 10 ms CPU limit). | Stay local (no cost) through Phase 11; decide at the first preview. For production: Pro (backups, no pausing) + Workers Paid | Free tiers pause and keep no backups — not acceptable for real users' records |
| D-4 | **World concept**: diorama world (Home + Quarters), room only, or globe | Diorama world | Only one that shows many disciplines as themselves; keeps the room as Home; the shoebox on Today is the same object (`WORLD_SPEC.md` §2) |
| D-5 | **Flat-lay.** (a) Modes follow light/dark (Desk = light, Squared away = dark)? (b) Flat-lay lives in Panalo World only, and the Students Flat-lay kickoff stays paused? | (a) Yes. (b) Yes | One implementation of the idea; the light/dark switch becomes the desk tidying itself |
| D-6 | **Second discipline** after Academics (General covers all others at a basic level) | Sport (training, drills, records, recovery) | The brief's own examples lean on football; it exercises records and recovery, which academics doesn't |
| D-7 | **Academic content.** Reuse Panalo Students' original Cambridge question bank as the first content pack? | Yes, Cambridge first (IGCSE, AS & A Level), as packs with recorded licence; ICSE/CBSE later in the same order as Students | Original, checked content exists; rewriting it wastes months |
| D-8 | **Age and sign-in.** 13+ with guardian consent for 13–17 (Panalo Students' design), or launch 18+ first? Google sign-in or email only? | 13+ with guardian consent; email + magic link at first, Google later | The audience is 13–18; the consent design exists; fewer providers, less data |
| D-9 | **AI provider and data.** Anthropic as the first provider behind an adapter; pseudonymous minimal context; AI on by default with a switch; per-user daily caps and a monthly budget you set | As stated | Typed outputs and tool use suit propose-only flows; the adapter avoids lock-in |
| D-10 | **Error monitoring.** A third-party service (e.g. Sentry) with PII scrubbing, or first-party logs only at launch? | First-party logs at launch; add a service after the privacy review | Fewer processors of minors' data |
| D-11 | **Change control defaults** (A auto / B suggest / C confirm, `PRODUCT_SPEC.md` §5.4) | As stated | Small automatic help, nothing consequential without a yes |
| D-12 | **Roadmap adjustments** (Phase 2 spikes, golden path from Phase 6, engine core in Phase 3) | Accept | Earlier proof, less late integration risk |

## Part B — Architecture decision records

Status **proposed** until Phase 1 is approved; then **accepted**.

| ADR | Decision | Reason | Revisit if |
| --- | --- | --- | --- |
| 001 | Modular monolith: one web app + one Worker + one database | Solo team; clear modules beat services | Independent scaling needs appear |
| 002 | Vite, React 19, TypeScript strict, React Router, TanStack Query, Zustand (UI state only), Zod, React Hook Form for long forms | Mature, typed, small | — |
| 003 | `sessions` is the single activity record | No duplicates across Today, Plan, Practice, World | — |
| 004 | Postgres is the authority; SQL functions write state and events atomically; direct writes only for simple owned rows | Integrity in one place | — |
| 005 | Outbox table + Worker runner (immediate + cron), idempotent consumers | No extra infrastructure; reliable; replayable | Volume outgrows polling |
| 006 | Plans are stable and repaired, not rebuilt; every change is a revision with cause; optimistic concurrency by plan version | People edit plans; changes must be explainable and undoable | — |
| 007 | Impact classes A/B/C decide apply/suggest/confirm | User control (brief §6.3) | Owner changes D-11 |
| 008 | Deterministic rules first; AI propose-only through a provider adapter; product works with AI off | Cost, reliability, trust | — |
| 009 | Disciplines are registered modules with a `general` fallback | Extensibility | — |
| 010 | World state is a projection of idempotent, explained contributions under versioned rules; levels never decrease; landmarks permanent | Trust and explainability | — |
| 011 | Native Three.js world engine with an imperative API; React wraps it | Reuse in hero, shoebox, World, headless renders | The scene becomes React-shaped |
| 012 | Cloudflare Workers with static assets for app + API + cron | One deploy unit | — |
| 013 | Temporal (with polyfill) and an owned RRULE subset | Correct time zones and DST | — |
| 014 | CSS custom-property tokens + CSS Modules; no utility framework | Bespoke objects and precise chrome | — |
| 015 | Tests: Vitest + fast-check, PGlite/pgTAP for SQL and RLS, Playwright | Panalo's RLS replay technique, extended | — |
