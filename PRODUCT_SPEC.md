# Product specification

Status: **proposed** (Phase 1). Example names and numbers are illustrations;
the product never shows invented data to a real user.

## 1. Vocabulary

One set of words, used in the UI, the code and these documents.

| Term | Meaning | Example |
| --- | --- | --- |
| **Discipline** | A kind of activity the product has a module for | Academics, Sport, Music, Programming |
| **Pursuit** | One thing a person pursues within a discipline | Physics (IGCSE 0625), Football, Piano, "Weather app" is a project inside Programming |
| **Primary discipline** | The one that sets Practice's default and the plan's weighting | Academics |
| **Interest** | Any other discipline the person follows | Sport, Music |
| **Goal** | An outcome with a way to tell it is met | "Grade A in Physics", "5 km under 22:00", "Grade 5 piano in March" |
| **Project** | Finite work with milestones | "Weather app", "Short film" |
| **Milestone** | A verifiable checkpoint in a project or goal | "Forecast screen works offline" |
| **Key date** | An anchor in time | Exam, deadline, match, recital |
| **Series** | A planned pattern that produces sessions | "Football training, Tue & Thu 17:00–18:30" |
| **Session** | One occurrence of an activity — planned, done, missed or logged afterwards. **The single source of truth for activity.** | "Projectiles, 19:30–20:20" |
| **Practice record** | What a session produced, in the discipline's own terms | 4 of 5 right; 5 km in 22:41; scales at 96 bpm |
| **Canon** | The finite set of archetypes of a pursuit | 125 SAT problem types; a syllabus's topics; a sport's core skills |
| **Proposal** | A change the system suggests, waiting for a decision | "Move Chemistry to Thursday 17:00" |
| **Revision** | A recorded, reversible change to the plan, with its cause | |

## 2. Navigation and information architecture

```
Public:  /  ·  /login  ·  /signup  ·  /guardian/:token  ·  /privacy  ·  /terms
Setup:   /welcome  (onboarding steps, resumable)
App:     /today
         /world            /world/journey (time scrub)   /world/text (accessible view)
         /plan             /plan/week  /plan/goals  /plan/goals/:id  /plan/projects/:id
                           /plan/changes (revision history + pending proposals)
         /practice         /practice/:pursuitId   /practice/session/:sessionId
         /settings         /settings/{account,profile,disciplines,preferences,
                                      notifications,intelligence,privacy,accessibility,data}
Global:  command palette (Ctrl/⌘ K) · "Ask" (Panalo Intelligence) · quick log
```

- **Desktop (≥ 1024 px):** a top bar with the five destinations as index
  tabs. On Today the same tabs are drawn as the planner's tabs; it is the
  same component, so position, order and keyboard behaviour never change.
- **Tablet (640–1023 px):** top bar, condensed.
- **Phone (< 640 px):** a five-item dock at the bottom. "Ask" and quick log
  live in the dock's centre action and in the palette.
- **Command palette:** go anywhere; do common things ("Start the next
  session", "Log 30 minutes of football", "Add an exam"); also reaches Ask.

## 3. User journeys

Each journey names the destinations it crosses and the events it produces.

**J1 — First week.** Sign up → age → (guardian consent if under 18) →
profile → primary discipline → interests → a short setup per pursuit →
availability → an optional first goal → the system proposes a first week →
the person adjusts and accepts → Today shows it → World appears as a bare
plinth with a cardboard home and the line "Everything here will come from
what you do."

**J2 — A programming project (the brief's example).** Plan: create project
"Weather app" with milestones under the Programming pursuit, and a series
"two 60-minute build sessions a week" → sessions appear in Today → Practice
runs the session (task list from the next milestone, timer, notes) → the
person marks "Forecast screen works offline" reached with a link to the
commit → `milestone.reached` → World places a signpost in the Workshop and
adds the session's practice to its material → Today's receipt and swatches
update.

**J3 — Finished early.** A 50-minute Maths session ends after 35 minutes,
check done → `session.completed` (actual 35) → goal progress and topic
mastery update → the engine checks remaining planned work for the goal; if
it shrank, it *may* propose trimming a later session → the next session
stays where it is → **the 15 free minutes stay free**. Today shows "15
minutes back" quietly; it does not fill them.

**J4 — Missed.** 19:30 Chemistry is not started by its grace limit →
`session.missed` → Today asks, once and optionally, why (chips: ill, busy,
too tired, didn't feel like it, other) → the re-planner looks for room
without stacking: at most one carried block per pursuit per day, review-type
blocks may be dropped, deadlines protected → a **suggestion** ("Thursday
17:00, 30 minutes?") or, if an exam is affected, a **confirmation** with the
full diff.

**J5 — Overran.** A 30-minute session runs 50 → `session.completed` with
the overrun → overlap with the next item detected → floating items shift
automatically (and say so); a windowed item gets a suggestion; a fixed item
(training at 17:30) is never moved — the overlap is simply noted.

**J6 — New commitment.** "Football training twice a week" (typed to Ask, or
added in Plan) → a series proposal → conflict check across the horizon →
affected sessions listed → proposal with the moves needed → accept → a
revision with cause "you added football".

**J7 — Exam approaching.** 21, 14, 7 and 2 days before a key date of kind
exam → remaining preparation vs capacity → weak archetypes from the Canon →
a rebalanced distribution is **proposed** (confirmation class, because a
deadline is involved) → Today surfaces it once.

**J8 — Changing the primary discipline.** Settings → Disciplines → make
Music primary → a confirmation explains the effect (Practice's default,
plan weighting) → future planning is re-weighted by proposal → nothing in
history is touched; Academics remains an interest unless archived; its
quarter in World stays, resting if archived.

**J9 — "What have I improved this month?"** Ask → the assistant calls
read-only tools (progress by pursuit, records, milestones, Canon coverage
deltas) → answers with numbers it was given, each linked to its source.

**J10 — A week off.** No activity for nine days → World "rests" (no lamp,
quiet sky) → nothing shrinks → on return: a calm "welcome back, here is
what is still here" and a lighter first week **proposed**, never imposed.

## 4. Today — the third Flat-lay concept

### 4.1 Purpose

Answer, at a glance: *what now, what next, how is today going, what is
moving in my world* — always from current data.

### 4.2 Objects and the data behind them

Every object is a functional region with a heading. No object shows a number
that the database cannot back; an object with no data shows a real empty
state or is hidden.

| Object | Holds | Source | Actions |
| --- | --- | --- | --- |
| **Planner, left page** | Greeting, date, the day's **priorities** (≤ 3), then the agenda checklist | `sessions` for the local day; priorities ranked by the plan engine (deadline proximity, primary discipline, goal risk) | Tick done, skip, open in Practice, move |
| **Planner, right page** | **Notebook timeline**: hour rules, sessions as blocks, a highlighter "now" line, free time drawn as blank paper | `sessions`, `availability`, now | Tap a block: details; drag (desktop) or "Move" (all) creates a move command |
| **Planner tabs** | Navigation: Today, World, Plan, Practice, Settings | — | Navigate |
| **Kitchen timer** | The live session, else the next one | `sessions` (active / next) | Start (→ Practice), pause, done early |
| **Margin note** | One pending proposal, in the handwritten voice | `proposals` (suggest class, top one) | Accept, not now, see why |
| **Receipt** | The day's totals: minutes per pursuit, sessions done of planned, practice results, any personal best; footer "Nothing in your world is ever taken away." | Aggregates of today's `sessions` and `practice_records` | Tap: day detail |
| **Polaroids** | One per active interest (beyond the primary): last session, next session | `pursuits`, `sessions` | Tap: quick log for that pursuit |
| **Ticket stub** | Latest personal best (only if one exists) | `personal_records` | Tap: records in Practice |
| **Swatch fan** | Material level per pursuit and the next step ("10 h 40 m to walnut") | `world_state` | Tap: World, that quarter |
| **Shoebox** | The World, small: a live low-cost render or a cached snapshot | `world_state` | Tap: World (the box "opens" into it) |
| **Notepad slip** | Quick log: "I did… for … minutes" | Writes a logged `session` | Log |
| **Sticky note** | The person's own note for today (optional; editable) | `daily_notes` | Edit, clear |
| Pencil, washi tape, coffee ring | Decoration only, `aria-hidden` | — | — |

### 4.3 Compositions

**Desktop (≥ 1280):** 12 columns. Columns 1–7: the open planner (greeting,
priorities, agenda | timeline), with the timer resting on its upper-right
corner and the margin note beside the next block. Columns 8–12: receipt,
shoebox, swatch fan, polaroid row, ticket stub, notepad slip. Objects may
overlap by at most 24 px and rotate by at most ±2° (text), ±6° (no text).

**Tablet (640–1279):** the planner closes to one page with the timeline as
its second section; supporting objects form a 2-column tray below.

**Phone (< 640):** a second composition, not a squeezed desk.
1. Greeting and date (the planner page fills the width)
2. Progress strip (receipt totals as one line + swatch for the primary)
3. Timer card: next/live session with Start
4. Timeline (vertical, now-line)
5. Quick log slip
6. Personal best stub (if any)
7. Shoebox (tap to expand into World)
8. Polaroids (horizontal scroll with visible overflow cue)

### 4.4 Modes

| Mode | Look | When |
| --- | --- | --- |
| **Desk** | Warm wood, paper objects, ink outlines, hard offset shadows, slight rotation | Light theme |
| **Squared away** | Black cutting mat with grid and rulers; objects straightened onto the grid; hairline panels; one accent | Dark theme |

Switching theme animates the desk tidying itself (every object rotates to 0°
and snaps to the grid, ≤ 600 ms); with reduced motion it is instant.
Recommendation: the modes follow the light/dark setting (`DECISIONS.md` D-5).

### 4.5 Answers to the showcase's four weak points

| Weak point | Answer |
| --- | --- |
| Scanning | Fixed hierarchy: planner (largest) → timer (the only accent) → receipt; supporting objects never exceed the planner's visual weight; at most one margin note. |
| Focus order | DOM order is reading order: greeting → priorities → agenda → timer → timeline → proposal → receipt → swatches → shoebox → polaroids → stub → quick log → sticky note. Rotation and overlap are CSS only. Every object is a landmark region with a heading. |
| Responsiveness | Three compositions (above), designed separately; no horizontal scroll at 360 px. |
| Bespoke art | Objects are CSS and inline SVG built from a small kit of tokens (paper, edge, shadow, tape, zigzag); weak devices get a flat, unrotated, untextured layout. |

### 4.6 Freshness

Today never shows stale information: every command invalidates the queries it
touches; a realtime ping from the server (per-user channel) invalidates after
background automations; the clock re-derives "now/next" every minute; a
refetch runs on window focus. A visible "updated just now" is not shown —
freshness is the default, not a feature.

## 5. Plan

### 5.1 Views

- **Week** (default): a precise grid, 15-minute resolution, fixed items
  distinguished from flexible ones by outline, not colour alone; free time
  visible; capacity per day shown as a thin bar.
- **Day**: the same as Today's timeline, larger, editable.
- **Goals**: goals by pursuit with progress, linked series, key dates, risk.
- **Projects**: milestones, linked sessions, evidence.
- **Changes**: pending proposals (with diffs) and the revision history (what,
  why, caused by, undo).

### 5.2 What a person can create

Goals · projects and milestones · key dates (exam, deadline, match, recital)
· series (recurring practice, training, rehearsals, project work) ·
commitments (school, classes, tuition, work: fixed time, not done in
Practice) · one-off sessions · availability (wake, sleep, unavailable
windows) · locks on anything that must not move.

### 5.3 Flexibility of an item

| Kind | Meaning | Engine may |
| --- | --- | --- |
| **Fixed** | At this time, or not at all | Never move; may flag conflicts |
| **Window** | Within a window (e.g. weekday evenings) | Suggest moves inside the window |
| **Floating** | Any time that day (or week) | Reorder within the day automatically |
| **Locked** | Any kind, pinned by the person | Never touch |

### 5.4 Change control (the person decides)

| Class | What | How it is applied |
| --- | --- | --- |
| **A · Automatic** | Bookkeeping and reversible micro-moves: mark missed after grace; materialise recurrences; reorder floating items within the same day; update progress | Applied, listed in Changes with an undo |
| **B · Suggested** | Moves within the same week that touch no fixed item, no locked item, no key date | A proposal card; one tap; expires |
| **C · Confirm** | Anything touching a key date's preparation, deleting or cancelling, changing a series, moving more than 3 items, crossing into another pursuit's time, changing the primary discipline | A full diff; explicit confirm |

Every change records: what changed, why (facts + rule), what caused it, what
is proposed next. Undo is offered when no newer revision depends on the
change; otherwise the person is shown what an undo would also undo.

## 6. Practice

### 6.1 The shell (all disciplines)

1. **Before** — what and why: the session, its goal, what the plan expects
   ("practice Projectiles: 3 types below your aim").
2. **During** — the discipline's runner, a timer (timestamp-based, survives
   reloads), a distraction shield (counts and celebrations hidden).
3. **Capture** — results in the discipline's terms; a one-line reflection
   (optional); evidence (optional link/file).
4. **Close** — actual time, done or partial; one command; the result card.

Practice works offline for the length of a session: the timer and answers
are kept locally and the completion command is queued with its idempotency
key.

### 6.2 Discipline switcher

The primary discipline is Practice's default. A switcher lists active
interests; each keeps its own context (last pursuit, filters, history).
Switching the primary discipline changes the default, nothing else.

### 6.3 The Canon

Each pursuit can carry a canon: a finite tree of archetypes (topics →
problem types; skills → drills; techniques/pieces; concepts). Practice shows
**coverage** (met / getting there / sure) and routes mistakes back to their
archetype and its variants. Missed and saved lists are first-class entries.

### 6.4 First-release disciplines

| Module | Depth in the first release |
| --- | --- |
| **Academics** (deep) | Subjects from content packs; topic canon; question practice with instant explanations; diagnostic check, learn, practice, review (memory model), timed paper; mastery and memory per archetype; weak-archetype tracking; exam-date awareness; history and analysis |
| **General** (any interest the person chooses — `DECISIONS.md` D-6) | The person names the interest and shapes it: their own kinds of session (e.g. training, match, rehearsal), their own list of skills, pieces or drills to track, their own measures with personal bests, milestones, records and evidence. Timer, notes and self-rated quality throughout. Every interest works on day one at this level, and the plan, Today, Practice and World treat it as fully as Academics. |
| Later, where use shows the need | Dedicated modules built on what people make with General: **Sport** (drills, recovery days), **Music/Singing** (repertoire readiness, recordings), **Programming** (concepts, problems, projects). |

## 7. Settings

Account (email, password, sign-out everywhere, delete) · Profile (display
name, time zone) · Disciplines (primary, interests, archive/restore pursuits)
· Preferences (theme, Today mode, week start, change-control defaults) ·
Notifications (in-app only by default; quiet hours) · Intelligence (AI on/off,
what is shared, history of AI runs) · Privacy (notices, consents, guardian
status) · Accessibility (reduced motion, text size, World 3D off) · Data
(export everything as JSON; delete the account and everything in it).

## 8. Public site, sign-in and onboarding

### 8.1 Home page

1. Hero: an **example World** (labelled as an example) with the line "A
   personal world that evolves as you do."
2. Scroll-driven growth: the same world from week 1 to month 6, each change
   captioned with what caused it.
3. Today, Plan and Practice, each shown as real UI with example data.
4. Adaptive planning: a missed session becomes a calm suggestion.
5. Many disciplines: the same world with a pitch, a studio, a workshop.
6. The principles: nothing taken away, private by construction, you decide.
7. Privacy and control, in plain words.
8. Sign up.

### 8.2 Authentication

Supabase Auth: email + password with email confirmation; magic link;
optional Google sign-in (decision with D-8). Password reset. Leaked-password
check and bot protection (Turnstile) on sign-up. Real sign-in only — no
simulated accounts.

### 8.3 Onboarding (resumable, one question per screen)

1. Month and year of birth → under 13: refused; 13–17: guardian step.
2. Guardian step (13–17): guardian's email → consent link → until consent,
   only the account and the consent request exist.
3. Display name (any name; not required to be real) · time zone (detected,
   editable).
4. Primary discipline.
5. Interests (any number, all optional).
6. Per pursuit, the module's short setup (Academics: board, year, subjects,
   how each is going, exam dates; Sport: which, training days; Music:
   instrument, level).
7. Availability: wake, sleep, fixed commitments.
8. A first goal (optional).
9. The first week, proposed → adjust → accept.

Nothing else is asked. Every answer can be changed later.

## 9. Notifications

In-app first: a quiet inbox and Today. Web Push later, opt-in, quiet hours on
by default for minors, nothing during an active session. No nudges to "come
back", no streak reminders. Notifications exist for: a confirmation-class
proposal waiting, a weekly review ready, a key date approaching (once per
threshold), a guardian decision.

## 10. Non-goals (first release)

Social features of any kind · leaderboards, rankings, public profiles ·
streaks · shops, currencies, loot · mascots or characters · native mobile
apps (the web app is responsive and installable) · calendar two-way sync
(export only, import later) · teacher or coach accounts.
