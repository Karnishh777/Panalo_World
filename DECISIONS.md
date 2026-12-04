# Decisions

## Part A — Decisions for the owner

On 4 December 2026 the owner answered D-6 and D-9 and asked for Phase 2 to go
ahead. The other recommendations are recorded as **accepted** on that basis.
Any of them can be reopened.

| # | Decision | Status | Outcome |
| --- | --- | --- | --- |
| D-1 | **Home and identity.** `Karnishh777/Panalo_World` is the new product's repository; The Marvelous Panalo World is a separate product from Panalo Students (own name, design, accounts) | Accepted, 4 Dec | Yes to both |
| D-2 | **Accounts.** Separate Supabase project and user base, or share Panalo's | Accepted, 4 Dec | Separate. A later opt-in import is possible |
| D-3 | **Hosted environments and cost** | Accepted for now, 4 Dec | Stay local (no cost) through Phase 11. The paid choice (Supabase Pro + Workers Paid for production) is made at the first preview, with the owner |
| D-4 | **World concept** | Accepted, 4 Dec | Diorama world: Home + Quarters (`WORLD_SPEC.md` §2) |
| D-5 | **Flat-lay modes** | Accepted, 4 Dec | Desk = light, Squared away = dark; the Flat-lay lives in Panalo World only |
| D-6 | **Disciplines beyond Academics** | **Answered, 4 Dec: changed** | **The person can choose any interest of their own.** No single "second discipline" is built first. The General module becomes strong and configurable: the person names the interest, its kinds of session, its own list of skills or pieces, its own measures and records. Dedicated modules (Sport, Music, Programming) come later, where people's use shows the need |
| D-7 | **Academic content** | Accepted, 4 Dec | Reuse Panalo Students' original Cambridge bank as the first content pack, with its licence recorded; ICSE/CBSE later, in Students' order |
| D-8 | **Age and sign-in** | Accepted, 4 Dec | 13+ with guardian consent for 13–17; email + magic link first, Google later |
| D-9 | **AI provider and data** | **Deferred, 4 Dec, for budget** | Decided later. Until then the product is built to work fully with AI off (ADR 008); the plan's intelligence is deterministic rules (shown working in the Phase 2 Today prototype). The provider adapter stays in the design so the choice stays open |
| D-10 | **Error monitoring** | Accepted, 4 Dec | First-party logs at launch; a service only after the privacy review |
| D-11 | **Change control defaults** | Accepted, 4 Dec | A applied with undo / B suggested / C the person's call (`PRODUCT_SPEC.md` §5.4) |
| D-12 | **Roadmap adjustments** | Accepted, 4 Dec | Phase 2 spikes, golden path from Phase 6, engine core in Phase 3 |
| D-13 | **Creative direction** (Phase 2): A · Maquette, B · Painted, C · Lamplight, or a mix | **Open** | Recommended: **A as the base, C as its dark mode** (Squared away), B kept as the warmer fallback. Trade-offs in `design/phase-2/README.md` |

## Part B — Architecture decision records

Status: **accepted** on 4 December 2026, with Phase 1.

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
