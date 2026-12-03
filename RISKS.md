# Risk register

Likelihood and impact: H / M / L. Reviewed at every phase gate.

| # | Risk | L | I | Mitigation | Owner of the call |
| --- | --- | --- | --- | --- | --- |
| R-1 | **Scope.** Thirteen phases for a solo owner; breadth arrives before anything is finished | H | H | Golden path from Phase 6; first release limited to Academics + General + one more; non-goals written down | Owner |
| R-2 | **World performance** on the low-end Android phones common among Indian students | H | H | Phase 2 spike on a weak profile before the build; quality tiers; still image; text view; strict budgets in CI | Engineering |
| R-3 | **World art cost**: eight materials × many Quarter archetypes | M | H | Procedural, parameterised models (as the prototype does); one kit, recoloured per material; Quarters share parts | Design |
| R-4 | **Flat-lay usability**: scanning, focus order, phones, bespoke art (the showcase's own warning) | M | M | Answers in `PRODUCT_SPEC.md` §4.5; flat fallback; accessibility checks per phase | Design |
| R-5 | **Plan engine correctness**: time zones, DST, recurrence, repair loops | M | H | Pure core, property tests, scenario fixtures; repair limited to a window; stable plans | Engineering |
| R-6 | **Concurrency** across devices and background automations | M | M | Plan version, row versions, idempotency keys, proposals superseded on conflict | Engineering |
| R-7 | **AI**: cost, invented facts, unsafe replies to minors | M | H | Propose-only; structured outputs; tools return facts; budgets and kill switch; refusals treated as "no suggestion"; help lines on distress | Engineering + Owner (D-9) |
| R-8 | **Law**: DPDP (children's data; per Panalo's `LEGAL.md`, the relevant rules take full effect 13 May 2027), IT Rules, CERT-In logging; processors abroad | M | H | Design follows Panalo Students' consent and deletion work; no compliance claims; a lawyer reviews before public launch | Owner |
| R-9 | **Supabase Free limits**: two projects already used; pausing after inactivity; no backups | H | M | Local development until needed; D-3 before any hosted environment | Owner |
| R-10 | **Workers Free CPU limit** (10 ms per request) too small for the engine and runner | H | M | Workers Paid for hosted environments; keep request paths light | Owner (D-3) |
| R-11 | **Identity confusion** with Panalo Students; Flat-lay planned for both | M | M | D-1 and D-5 decide the brand relationship and where Flat-lay lives | Owner |
| R-12 | **Content provenance**: question banks must be original | L | H | Reuse only Panalo Students' original items (owner's call, D-7); paraphrase examiner reports; record licence per pack | Owner |
| R-13 | **Gamification creep**: World turning into a game, rewards replacing purpose | M | M | Principles in `PROJECT.md`; no currencies or shops; review of every new World element against "what real progress does this show?" | Design |
| R-14 | **Gaming World** with empty logs | M | M | Evidence levels, diminishing returns, caps, landmarks need criteria (`WORLD_SPEC.md` §4) | Engineering |
| R-15 | **Event processing failures** (duplicates, poison events, partial failures) | M | M | Outbox, idempotent consumers, dead letters with alerts, replay tool, fault-injection tests | Engineering |
| R-16 | **Discipline payload drift** as modules evolve | M | L | Versioned schemas with migration functions; validation at write | Engineering |
| R-17 | **Documentation drift** between sessions | M | M | `CURRENT_STATUS.md` updated at every gate; verify code, not documents | Engineering |
| R-18 | **ECC and Taste unavailable** in cloud sessions | L | L | Not relied on; the installed review and design plugins cover the same ground | — |
