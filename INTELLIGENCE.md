# Intelligence: events, the plan engine, automations and AI

Status: **proposed** (Phase 1).

## 1. Principles

1. **Deterministic first.** Anything a query, a calculation or a rule can do
   is done that way — faster, cheaper, testable, explainable.
2. **AI interprets and phrases; it does not decide alone.** It turns language
   into typed operations, summarises computed facts, and explains. Every
   change it suggests becomes a proposal the person accepts or rejects.
3. **Core flows never wait on AI.** Completing a session, seeing the plan,
   practising and World all work with AI switched off or down.
4. **Everything leaves a trace.** Events, revisions, proposals and AI runs
   together are the audit history of every consequential automated action.

## 2. Events

### 2.1 Envelope

```ts
type DomainEvent<T extends string, P> = {
  id: string;              // uuid v7
  type: T;                 // "<aggregate>.<past-tense verb>"
  schemaVersion: number;   // per type
  userId: string;
  occurredAt: string;      // when it happened in the world (ISO, UTC)
  recordedAt: string;      // when we stored it
  actor: { kind: "user" | "system" | "ai"; id?: string }; // rule id or ai run id
  subject: { type: string; id: string };
  causationId?: string;    // the event that caused this one
  correlationId: string;   // the user action that started the chain
  idempotencyKey?: string;
  payload: P;              // Zod-validated per type and version
};
```

### 2.2 Catalogue (first release)

The brief's `activity.*` names map to `session.*`: a session is our single
activity record.

| Type | Emitted by | Payload (essentials) |
| --- | --- | --- |
| `session.planned` | materialiser, revisions | session id, time, flexibility |
| `session.started` | `api.start_session` | actual start |
| `session.completed` | `api.complete_session` | planned vs actual times, minutes, evidence level |
| `session.partially_completed` | `api.complete_session` | as above + reason |
| `session.skipped` | `api.skip_session` | reason chip (optional) |
| `session.missed` | missed sweep | grace used |
| `session.moved` / `session.cancelled` | revisions | before/after |
| `session.logged` | `api.log_session` | after-the-fact activity, evidence level 0–1 |
| `practice.recorded` | `api.complete_session` | record id, discipline, metrics |
| `skill.updated` | completion transaction | node, mastery/memory deltas |
| `record.set` | completion transaction | metric, old/new best |
| `goal.created` / `goal.updated` / `goal.achieved` / `goal.dropped` | goal functions | |
| `milestone.reached` | `api.reach_milestone` | evidence id |
| `project.completed` | project functions | |
| `series.created` / `series.changed` / `series.ended` | revisions | |
| `commitment.added` | series of kind commitment | |
| `keydate.added` / `keydate.approaching` | functions / daily cron (21, 14, 7, 2 days) | days left |
| `schedule.conflict_detected` | conflict check | the overlapping items |
| `plan.revised` / `plan.reverted` | `api.apply_plan_ops` / undo | revision id, cause |
| `proposal.created` / `.accepted` / `.rejected` / `.expired` | proposal lifecycle | impact class |
| `pursuit.added` / `pursuit.archived` / `pursuit.sustained` | functions / consistency rule | |
| `discipline.primary_changed` | settings function | old, new |
| `review.generated` | weekly cron | review id |
| `world.contribution_recorded` / `world.level_reached` / `world.landmark_placed` | World consumer | element, dimension |

## 3. The plan engine

Pure TypeScript in `packages/domain/plan`, shared by the browser (previews)
and the Worker (authority). Deterministic for the same inputs, so every
result is reproducible in a test and explainable in words.

### 3.1 Inputs

- The person's time zone, availability template and capacity settings.
- Fixed commitments and key dates.
- Active series and the sessions already materialised (with their status,
  locks, detachment).
- **Demand** from each pursuit's discipline module (`planContributor`): what
  the goals need this horizon — e.g. academics turns topic mastery, memory
  and exam dates into check/learn/practice/review/timed-paper blocks; sport
  turns a goal and recovery rules into training and rest; projects turn
  milestones and due dates into work blocks.
- Weights: primary discipline, goal priority, the person's overrides.

### 3.2 Capacity (ported from Panalo Students' humane model, generalised)

Sleep is a hard floor (8 h for under-18s); no planned work in the last 30
minutes before bed; rest after a school/work day; caps by age band; one
lighter day a week; **20% of the week left unplanned**; time around fixed
activities for getting there and back.

### 3.3 Two operations

**Generate** (onboarding, a new week, an accepted re-plan): place fixed items;
then deadline-driven demand by latest-start; then the rest by a score
(priority × goal risk × discipline weight, decayed as a pursuit gets more
blocks that day, so pursuits mix); respect caps, buffers, recovery rules and
"nothing new two days before an exam". Each placement records its reasons.

**Repair** (after an event): the plan is *stable*; it is not rebuilt. Repair
looks only at the affected window, enumerates candidate changes (shift,
shorten, split, swap, move to another day, drop a low-value block), and
picks the set with the lowest cost:

```
cost = Σ moved_items × (distance + kind_penalty)   // fixed/locked = ∞
     + deadline_risk                                 // work left vs time left
     + overload                                      // any day over its cap
     + stacking                                      // > 1 carried block per pursuit per day = ∞
     + fragmentation                                 // tiny leftover gaps
```

The result is a list of typed ops plus a rationale; the impact classifier
(§3.5) decides whether it applies, suggests or asks.

### 3.4 Policies for the brief's cases

| Case | Policy |
| --- | --- |
| **Completed early** | Record actual; update progress; if remaining demand for the goal shrank, *propose* trimming later blocks; never fill the freed time. |
| **Missed / skipped** | Record; reason optional; repair within the horizon without stacking (≤ 1 carried block per pursuit per day); review blocks may be dropped (the memory model will schedule a new one); key-date preparation is protected; if it cannot fit, say so plainly rather than overfill. |
| **Overran** | Record actual; detect overlap; shift floating items automatically; suggest for windowed items; never move fixed items (note the overlap). |
| **New commitment** | Conflict check over the horizon; list affected sessions; propose the minimal repair; preserve locks and priorities. |
| **Priorities changed** | Re-weight demand; propose a regenerated future (confirmation class); history untouched. |
| **Exam approaching** | Recompute remaining preparation vs capacity; weight weak archetypes; propose a balanced distribution; protect sleep and rest. |

### 3.5 Impact classifier

Given ops and the current plan, the class is the highest that applies:

- **C (confirm):** touches a fixed or locked item, a key date's preparation,
  cancels or deletes, edits a series, moves > 3 items, moves across days into
  another pursuit's time, or changes the primary discipline's weighting.
- **B (suggest):** any other move to a different time or day.
- **A (auto):** reorder of floating items within the same day; bookkeeping.

The person can make the defaults stricter (everything is a suggestion) in
Settings; they cannot be made looser than C for C-class changes.

### 3.6 Explanations

Every proposal and revision carries `rationale`: a template id and the facts
it fills ("You missed **Chemistry** (Tue 19:30). Your **Chemistry test** is
in **6 days**. Thursday has **40 free minutes** after training."). The words
come from templates; AI is not needed to explain a rule.

### 3.7 Concurrency

Commands carry `base_plan_version`. `api.apply_plan_ops` applies only if the
version matches, or if every op still validates against the current rows
(re-validation); otherwise it returns a conflict and the client recomputes.
Proposals store the version they were made against and are superseded when
the plan moves on in a way that invalidates them.

## 4. Automation catalogue

All consumers are versioned code (`<id>@<version>`), registered in
`private.consumers`, idempotent per `(event_id, consumer)`.

| # | Consumer | On | Does | Class | AI? |
| --- | --- | --- | --- | --- | --- |
| A1 | `progress` | `session.completed`, `practice.recorded`, `milestone.reached` | Update goal progress, Canon coverage, records | A | no |
| A2 | `plan.after_completion` | `session.completed` | Early finish → maybe propose trimming; never fill | A/B | no |
| A3 | `plan.after_overrun` | `session.completed` with overrun | Shift floating, suggest windowed, note fixed | A/B | no |
| A4 | `plan.after_missed` | `session.missed`, `session.skipped` | Repair without stacking; protect key dates | B/C | no |
| A5 | `plan.on_commitment` | `commitment.added`, `series.created` | Conflict check; minimal repair proposal | B/C | no |
| A6 | `keydate.approach` | `keydate.approaching` | Remaining prep vs capacity; rebalance proposal; surface weak archetypes once in Today | C | no |
| A7 | `review.weekly` | cron, the person's chosen day | Compute stats; optional narrative; suggestions as proposals | B | optional |
| A8 | `goal.achieved` | `goal.achieved`, `project.completed` | Landmark; one dismissible "what next?" suggestion | — | optional |
| A9 | `discipline.changed` | `discipline.primary_changed` | Re-weight; regenerated future as a proposal; Practice default | C | no |
| A10 | `world` | completions, records, milestones, goals, sustained pursuits, reflections | Contributions → world state → level/landmark events | A | no |
| A11 | `materialise` | daily cron; `series.*` | Expand series to the horizon (idempotent keys) | A | no |
| A12 | `missed_sweep` | every 15 min | Planned sessions past grace → `missed` | A | no |
| A13 | `proposal.expiry` | hourly | Expire stale proposals | A | no |
| A14 | `notify` | C-class proposals, reviews, key dates, guardian decisions | In-app notification, quiet hours, never during a session | — | no |
| A15 | `consistency.week` | weekly close per person | Engagement per pursuit for the week (feeds World lanterns) | A | no |
| A16 | `signals` | any consumer that changed Today/Plan/World | Bump `user_signals` for realtime invalidation | — | no |

Missed reasons are chips, not free text: no AI is needed to understand them.

## 5. AI services

### 5.1 Catalogue

| Service | Input | Output | Tier | Notes |
| --- | --- | --- | --- | --- |
| **Interpreter** | A sentence ("football training twice a week", "I couldn't do maths today") + plan summary | Typed ops (structured output) + one-line summary | small, fast | Becomes a proposal; the Panalo Students "Pan" pattern |
| **Assistant (Ask)** | A question + read-only tools | An answer citing tool results; optional propose-only tool calls | mid | Bounded turns and tokens |
| **Weekly narrative** | Deterministic stats | A short narrative + up to three suggestions (typed) | small or mid | Run as a batch (lower cost; not urgent) |
| **Goal breakdown** | A goal + pursuit context | Milestones and a series proposal | mid | Proposal only |
| **Marking** (academics) | A photo or text answer + mark scheme | Points earned, comment | mid | Image used once, never stored |
| Explanations | — | — | none | Templates (§3.6); AI only for follow-up questions in Ask |

### 5.2 Architecture

```
UI ── /api/ai/<service> ──▶ AI gateway (Worker)
                              ├─ auth (user JWT) · consent check · daily quota · global budget
                              ├─ context builder: scoped, pseudonymous, minimal (§7)
                              ├─ prompt registry: <id>@<version>, frozen system text first (cacheable)
                              ├─ provider adapter (interface) ── provider SDK
                              ├─ structured output / strict tool schemas ── Zod validation
                              ├─ timeouts · SDK retries on 429/5xx · one fallback tier · then "unavailable"
                              └─ ai_runs row (purpose, prompt version, model, tokens, cost, latency, status)
```

- **Provider abstraction.** `LLMProvider` with `generateStructured(schema,
  …)` and `runTools(tools, …)`; one adapter per provider; the model per
  service lives in config, not code. The first adapter uses Anthropic's
  official TypeScript SDK; a second can be added without touching callers.
- **Structured outputs everywhere** (JSON schema on the response, or strict
  tool schemas), then Zod validation in the gateway. A refusal or invalid
  output is treated as "no suggestion", never as data.
- **The assistant's tools** run as the user (RLS):
  read — `get_today`, `get_plan(range)`, `get_goals`, `get_progress(period,
  pursuit?)`, `get_records`, `get_canon_coverage`, `explain_revision(id)`,
  `explain_world_element(id)`;
  propose — `propose_reschedule`, `propose_series`, `propose_goal_breakdown`.
  There is no tool that commits a change.
- **Prompt caching:** stable system prompt and tool list first, volatile
  context last, so repeated calls reuse the cached prefix.
- **Versioning:** every prompt has an id and version; `ai_runs` records it; a
  small eval set per service (Phase 9) gates prompt changes.

### 5.3 Cost management

Per-user daily caps per service; a global monthly budget with a kill switch
(services degrade to "AI unavailable", the product keeps working); the small
tier wherever quality holds; batches for weekly narratives; token ceilings
per call; cost recorded per run. Concrete prices are taken from the
provider's current price list when D-9 is decided.

## 6. Reliability

- Consumers are idempotent; effects use deterministic keys and unique
  constraints.
- A crash mid-consumer leaves the delivery `pending` with a lock that
  expires; the next sweep retries.
- Poison events dead-letter after six attempts with an operator alert; a
  replay tool re-runs a consumer for a user from a point in time.
- Consumers are versioned: a new version can replay history where the effect
  is a projection (World), and only moves forward where effects are
  proposals.
- An AI timeout produces no proposal and a quiet note in the UI where the
  person asked for something; scheduled AI work retries later.

## 7. Data boundaries and safety

- **Never sent to an AI provider:** email, display name, birth month,
  guardian details, reflections and sticky notes (unless the person pastes
  them into Ask), files, other people's anything.
- **Sent when needed:** pseudonymous ids, pursuit names, goal titles,
  session times and outcomes, Canon coverage numbers, age band (to keep tone
  and capacity rules right).
- The assistant stays within planning, practice and progress. It does not do
  homework for the person in planning flows, does not give medical, legal or
  crisis advice, and on signs of distress shows help lines (the Panalo
  Students safety list) instead of continuing.
- The provider's data-retention terms are checked when D-9 is decided;
  features that keep conversation state on the provider's side are not used.
- AI can be switched off by the person (and, for minors, the guardian notice
  explains what it does).
