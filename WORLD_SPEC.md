# World — the flagship

Status: **proposed concept** (Phase 1). The look is settled in Phase 2 with a
working visual prototype and a performance spike on a weak phone before any
large 3D build.

## 1. What World must do

Show what a person is developing, has explored, has worked towards and has
achieved — across every discipline they care about — in a form beautiful
enough to be the product's face, and honest enough that every part of it can
say exactly what built it.

## 2. Three candidates, one recommendation

| Candidate | Strength | Why not alone |
| --- | --- | --- |
| **The globe** (Panalo Students today: the real Earth, land rising with focus) | Grand; already built | Abstract: hours become continents. It cannot show "football" and "piano" as different things without a legend. Not personal. |
| **The room** (the "Panalo World Remix" prototype: a three.js bedroom that grows) | Intimate; every object grew from something; already prototyped | One room crowds as interests multiply; little to explore; "World" becomes a misnomer. |
| **The diorama world** ★ recommended | Combines both: the room survives as the **Home** at the centre; each pursuit becomes its own **Quarter** around it; the land grows as the person explores | The most art to make; needs strict performance discipline |

### The recommended concept: *a world you can hold*

A small, hand-built world on a floating plinth, like a terrain model on a
desk, seen in soft tilt-shift. It is the same object as the **shoebox** on
Today's desk: tap the shoebox and it lifts and opens into World.

- **The Home** sits at the centre: the room from the prototype. Its lamp is
  lit while a session runs; its window shows the real time of day; its desk
  holds the journal (reflections).
- **Quarters** surround it, one per pursuit, in the style of its discipline:
  a library-observatory for academics (one wing per subject), a pitch or
  track for sport, a bandstand-studio for music and singing, a pavilion stage
  for dance, a workshop with antennas for programming, a screening room for
  video, a studio-gallery for art, a print house for writing, a market stall
  for enterprise, a plain pavilion with the person's chosen glyph for
  anything else.
- **Paths** join each Quarter to the Home, worn in by weeks of engagement.
- **Landmarks** — monuments, signposts and plaques — mark goals achieved,
  milestones reached and projects completed, with their dates.
- **The frontier**: the plinth's edge is mist. A new pursuit, sustained,
  pushes it back and reveals a new plot.
- **Sky and season** follow the real calendar and time; rest shows as clear,
  calm weather.

Dark theme is night in the world: the lights that come on are the ones the
person earned.

## 3. The development model

No single score. Seven dimensions, each from verified data, each visible as a
specific element, each explainable.

| Dimension | Measures | Computed from | Shown as | Can it go down? |
| --- | --- | --- | --- | --- |
| **Practice** | Real time put in, per pursuit | Completed sessions, weighted by evidence level, with diminishing returns per day | The Quarter's **material**: cardboard → plywood → pine → oak → walnut → teak → brass → marble | Never |
| **Skill** | What the person can now do | Discipline evidence: Canon coverage and mastery, personal records, pieces ready, techniques passed | The Quarter's **details**: shelves fill, trophies of specific records, instruments added, tools on the wall | Never (memory fading shows as dust motes on a shelf until reviewed, cleared by one review) |
| **Consistency** | Rhythm over months, not streaks | Weeks with meaningful engagement per pursuit, over the last 12 | **Lanterns** along each path, one per week; unlit weeks are simply dark | A lantern for an old week is history; the path itself never erodes |
| **Milestones** | Things finished | `goal.achieved`, `milestone.reached`, `project.completed` | **Landmarks** with plaques | Never; landmarks are permanent |
| **Exploration** | Breadth of what has been tried | A pursuit sustained (≥ 3 meaningful sessions in 30 days) | The **frontier** recedes; a new plot | Never |
| **Reflection** | Looking back | Reflections written (count, not content) | Pages in the Home's journal; the study light | Never |
| **Rest** | Recovery respected | Optional sleep/rest logs; planned rest days kept | Clear sky, calm weather | Weather changes; nothing is lost |

**Goals in progress** appear as scaffolding on their Quarter with a progress
mark; when achieved, the scaffolding comes down and a landmark goes up.

**Changing interests.** Archiving a pursuit puts its Quarter to rest
(shutters closed, path quiet); it keeps everything it earned and can be
reopened. Changing the primary discipline does not move or shrink anything.

**A break.** After time away, the world simply rests: no lamp, quiet sky.
Returning shows "what is still here". There is no decay, ever.

## 4. Trust: how activity becomes World

### 4.1 Evidence levels

| Level | What it is | Weight |
| --- | --- | --- |
| E0 | Logged afterwards, no detail | Low; capped per day |
| E1 | Timed in Practice (the timer ran, times are plausible) | Normal |
| E2 | Timed with recorded outcomes (answers checked, metrics entered) | Normal + skill evidence |
| E3 | Outcome with an artefact or an external result (a mark, a link, a file, a race time) | Normal + skill evidence + eligible for landmarks |

### 4.2 Guards against empty activity

- Duration can't exceed elapsed time; overlapping sessions can't both count.
- Diminishing returns: the second hour of one pursuit in a day is worth less
  than the first; beyond a daily ceiling it counts for nothing in World (it
  still counts in the person's records).
- Logged sessions can be at most 7 days old and are marked as logged.
- Landmarks need a clear criterion met (a goal's target, a milestone's
  stated criteria), not a button press alone.
- Skill details come only from discipline evidence, never from time.

### 4.3 The pipeline

```
domain event ──▶ World consumer (rules@version) ──▶ world_contributions (idempotent, explained)
                                                  └▶ world_state (projection) ──▶ renderer
                                                  └▶ landmarks (permanent)
```

- Contributions are idempotent per `(source event, element, dimension, rules
  version)`.
- `world_state` can be rebuilt from contributions at any time.
- A new rules version replays history into a new projection; anything that
  was ever shown as earned keeps at least its previous level (levels never
  decrease across rule changes), and landmarks are never removed.

### 4.4 Explainability

Every element has a plaque, in the scene and in the text view:

> **Workshop · walnut** (Programming)
> 42 h of building over 9 weeks, 31 h of it timed in Practice.
> Next: teak at 50 h.
> Landmark: *Weather app v1* — 3 November, with a link to the release.

The numbers come from the contributions, which link to the sessions and
events behind them.

## 5. Interaction

- Drag to orbit (bounded), pinch or scroll to zoom (bounded), tap a Quarter
  to fly to it and open its panel; arrow keys and a row of Quarter chips do
  the same without a pointer.
- **Journey**: a time scrub through monthly snapshots ("your world in
  March"), with the events that changed each month listed beside it.
- **Customisation** (earned nothing, decides only placement and look): move
  Quarters around the Home, name the world, choose a time-of-day lighting
  mode. No purchases, no currencies.
- Calm motion: camera flights ≤ 900 ms with easing; a level reached plays one
  short, quiet moment (never during a session); reduced motion replaces
  flights with cuts and removes ambient motion.

## 6. Rendering

| Tier | Who gets it | What it renders |
| --- | --- | --- |
| **High** | Desktop GPUs, recent phones | Soft shadows, light bloom, depth of field, ambient life |
| **Medium** | Most phones | Baked lighting, no post-processing, fewer details |
| **Low** | Weak devices | Simplified geometry, flat lighting, 30 fps cap |
| **Still** | No WebGL, data saver, or "World 3D off" | A rendered image of the person's world (made in the browser when possible, cached) |
| **Text** | Everyone, always available | `/world/text`: Quarters, levels, what built them, landmarks with dates — the accessible equivalent |

- The canvas is `aria-hidden`; a DOM twin carries the semantics (Quarter list,
  plaques, focusable).
- Procedural geometry and canvas-painted textures first (as the prototype
  does: nothing to download); compressed glTF/KTX2 only for a few hero pieces
  if Phase 2 shows the need.
- Budgets (to be confirmed by the Phase 2 spike): World route JS ≤ 250 KB
  gzipped including three.js; first meaningful frame ≤ 1.5 s on a mid phone;
  ≥ 50 fps high tier, ≥ 30 fps low tier; GPU memory ≤ 150 MB on phones; all
  resources disposed on leave.
- Rendering starts only when visible; frames on demand; paused when hidden.

## 7. World as the product's face

- The home page uses an **example world**, labelled as an example, driven by
  the same engine and a scripted history ("week 1 … month 6") so the growth
  is real rendering of fictional data, never a claim about a real person.
- The same engine renders stills and a short film (Remotion) for launch
  material.
- A new person's world on day one is honest: a bare plinth and a cardboard
  Home. "Everything here will come from what you do."

## 8. What Phase 2 must prove

1. The diorama reads at three sizes: hero, World page, shoebox.
2. Six pursuits on one plinth still read clearly.
3. The material ladder is legible in both themes.
4. A mid-range Android phone holds the medium tier within budget.
5. The text view tells the same story as the picture.
