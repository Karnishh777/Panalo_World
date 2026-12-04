// Panalo World · Phase 2 Today prototype · plan-repair engine.
//
// PROTOTYPE. A small, readable stand-in for packages/domain/plan
// (INTELLIGENCE.md §3.3–3.5, PRODUCT_SPEC.md §5.4):
// - repair, not rebuild: only the sessions an event touches are moved;
// - typed ops (move, resize, status, add, commit, actual, practised);
// - every slot has a cost, and the cheapest legal slot wins;
// - an impact class decides who acts: A applied with undo, B suggested, C your call;
// - every change is a revision with its cause and an undo;
// - a proposal made on an older plan is checked again before it is applied.
// No AI anywhere in here. Every sentence comes from a template. Deterministic.

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const BUFFER = 10; // minutes kept between items
export const W = { later: 6, late: 12, nearCap: 8, samePursuit: 4, offTime: 1, shorter: 6 };
const GRID = 15;
const LATE = 21 * 60; // finishing after this costs something
const RANK = { info: -1, A: 0, B: 1, C: 2 };
const LADDER = ['Card', 'Plywood', 'Pine', 'Oak', 'Walnut', 'Teak', 'Brass', 'Marble'];
const STEPS = [0, 120, 360, 900, 1500, 2520, 4200, 7200]; // practised minutes per material step

export const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const mins = (m) => {
  const h = Math.floor(m / 60);
  const r = m % 60;
  return h ? `${h} h${r ? ` ${r} min` : ''}` : `${r} min`;
};
export const when = (day, start) => `${DAYS[day]} ${hhmm(start)}`;
const ceilTo = (m, g) => Math.ceil(m / g) * g;
const clone = (x) => structuredClone(x);
const nid = (st, p) => `${p}-${++st.seq}`; // seed ids never contain a hyphen
const byTime = (a, b) => a.day - b.day || a.start - b.start;

// ------------------------------------------------------------------ state

export function createState(seed) {
  const st = clone(seed);
  st.version = 1;
  st.seq = 0;
  st.revisions = [];
  st.proposals = [];
  st.dismissed = [];
  st.peak = Object.fromEntries(st.pursuits.map((p) => [p.id, stepFor(p.practised)]));
  refreshProposals(st);
  return st;
}

export const sessionById = (st, id) => st.sessions.find((x) => x.id === id);
export const pursuit = (st, id) => st.pursuits.find((p) => p.id === id);
export const isLive = (x) => x.status !== 'missed' && x.status !== 'skipped';
export const isOpen = (x) => x.status === 'planned' || x.status === 'active';
export const movable = (x) => x.flex === 'floating' || x.flex === 'window';
export const endOf = (x) => x.start + (x.actual ?? x.dur);
/** Repair may move it: flexible, still ahead, and not already under way. */
export const canRepair = (st, x) => isOpen(x) && movable(x) && x.actual == null && (x.day > st.now.day || (x.day === st.now.day && x.start >= st.now.min));
const nameOf = (st, x) => pursuit(st, x.pursuit).name;

/** The key date this session prepares for, when it is 14 days away or less. */
export function keyPrep(st, x) {
  const kd = pursuit(st, x.pursuit)?.keyDate;
  if (!kd) return null;
  const left = kd.day - st.now.day;
  return left >= 0 && left <= 14 && x.day < kd.day ? kd : null;
}

/** Daily limit: the person's own ceiling, never more than 80% of their free waking time. */
export function capacity(st, day) {
  const d = st.days[day];
  const busy = st.commitments.filter((c) => c.day === day && !c.pursuit).reduce((a, c) => a + (c.end - c.start), 0);
  return Math.min(d.maxCap, Math.floor(((d.bed - d.wake - busy) * 0.8) / 5) * 5);
}

/** Planned minutes on a day: live planned sessions plus commitments that belong to a pursuit. Logged extras are not plan. */
export function load(st, day, exclude = []) {
  const s = st.sessions.filter((x) => x.day === day && isLive(x) && !x.logged && !exclude.includes(x.id)).reduce((a, x) => a + x.dur, 0);
  return s + st.commitments.filter((c) => c.day === day && c.pursuit).reduce((a, c) => a + (c.end - c.start), 0);
}

/** Free intervals for flexible work, honouring wake, bed, now, commitments, sessions and buffers. */
export function freeIntervals(st, day, exclude = []) {
  if (day < st.now.day || day > 6) return [];
  const d = st.days[day];
  let cur = d.wake;
  if (day === st.now.day) cur = Math.max(cur, ceilTo(st.now.min + BUFFER, 5));
  const blocks = [
    ...st.commitments.filter((c) => c.day === day).map((c) => [c.start - BUFFER, c.end + BUFFER]),
    ...st.sessions
      .filter((x) => x.day === day && isLive(x) && !exclude.includes(x.id))
      .map((x) => (x.status === 'done' ? [x.start, endOf(x) + BUFFER] : [x.start - BUFFER, endOf(x) + BUFFER])),
  ].sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const [a, b] of blocks) {
    if (a > cur) out.push([cur, Math.min(a, d.bed)]);
    cur = Math.max(cur, b);
    if (cur >= d.bed) break;
  }
  if (cur < d.bed) out.push([cur, d.bed]);
  return out.filter(([a, b]) => b > a);
}

/**
 * The best slot on each day that can take `dur` minutes, cheapest first.
 * Impossible: over the daily limit, after 22:30, on or after the key date, a second carried
 * block of the same pursuit on one day, or the time the session was missed from.
 */
export function findSlots(st, o) {
  const { dur, pursuitId, fromDay, toDay = 6, exclude = [], carried = false, prefer = null, keyDay = null, avoid = null, ignoreCap = false } = o;
  const first = Math.max(fromDay, st.now.day);
  const out = [];
  for (let day = first; day <= toDay; day++) {
    if (keyDay !== null && day >= keyDay) break;
    const cap = capacity(st, day);
    const newLoad = load(st, day, exclude) + dur;
    if (!ignoreCap && newLoad > cap) continue;
    const same = st.sessions.filter((x) => x.day === day && isLive(x) && x.pursuit === pursuitId && !exclude.includes(x.id));
    if (carried && same.some((x) => x.carried)) continue;
    let best = null;
    for (const [a, b] of freeIntervals(st, day, exclude)) {
      for (let t = ceilTo(a, GRID); t + dur <= b; t += GRID) {
        if (avoid && day === avoid.day && t < avoid.end && t + dur > avoid.start) continue;
        const parts = {
          later: W.later * (day - first),
          late: t + dur > LATE ? W.late : 0,
          nearCap: newLoad > cap * 0.85 ? W.nearCap : 0,
          samePursuit: same.length ? W.samePursuit : 0,
          offTime: prefer === null ? 0 : W.offTime * Math.round(Math.abs(t - prefer) / 30),
        };
        const cost = Object.values(parts).reduce((x, y) => x + y, 0);
        if (!best || cost < best.cost) best = { day, start: t, dur, cost, parts, load: newLoad, cap };
      }
    }
    if (best) out.push(best);
  }
  return out.sort((a, b) => a.cost - b.cost || a.day - b.day || a.start - b.start);
}

const COST_WORDS = { later: 'later in the week', late: 'finishes after 21:00', nearCap: 'near the day’s limit', samePursuit: 'same subject that day', offTime: 'away from the usual time', shorter: 'shorter than planned' };
export const costWords = (parts) => Object.entries(parts).filter(([, v]) => v).map(([k, v]) => `${COST_WORDS[k]} +${v}`).join(', ') || 'nothing against it';

// ------------------------------------------------------------------ impact class

/** INTELLIGENCE.md §3.5. The highest class that applies wins; the reason travels with it. */
export function assess(st, ops, { overCap = false } = {}) {
  const reasons = [];
  const add = (c, r) => reasons.push([c, r]);
  let moves = 0;
  for (const op of ops) {
    if (op.type === 'actual' || op.type === 'practised' || op.type === 'commit') continue;
    const x = op.type === 'add' ? op.session : sessionById(st, op.id);
    if (!x) continue;
    const name = nameOf(st, x);
    const kd = keyPrep(st, x);
    const exam = kd ? `preparation for your ${kd.title.toLowerCase()}` : '';
    if (op.type === 'status') {
      if (op.to === 'skipped') add('C', `it leaves ${name} out this week`);
      continue;
    }
    if (x.flex === 'fixed' || x.flex === 'locked') add('C', `${name} is fixed`);
    if (op.type === 'remove') add('C', `it removes ${name}`);
    if (op.type === 'move') {
      moves++;
      const otherDay = op.to.day !== op.from.day;
      const shift = Math.abs(op.to.start - op.from.start);
      if (otherDay) add('B', `${name} moves to another day`);
      else if (shift > 120) add('B', `${name} moves more than two hours`);
      else if (x.flex === 'window') add('B', `${name} has its own time window`);
      else add('A', `${name} only shifts ${shift} min on the same day`);
      if (kd && otherDay) add('C', `${name} is ${exam}`);
    }
    if (op.type === 'resize') {
      add('B', `${name} changes length`);
      if (kd && op.to < op.from) add('C', `it shortens ${exam}`);
    }
    if (op.type === 'add') {
      add('B', 'it adds time to your week');
      if (x.carried && kd) add('C', `${name} is ${exam}`);
    }
  }
  if (moves > 3) add('C', 'it moves more than three things');
  if (overCap) add('C', 'a day stays over its limit');
  const cls = reasons.reduce((m, [c]) => (RANK[c] > RANK[m] ? c : m), 'A');
  const top = reasons.find(([c]) => c === cls);
  return { cls, why: top ? top[1] : 'it only records what happened' };
}
export const classify = (st, ops, o) => assess(st, ops, o).cls;

// ------------------------------------------------------------------ ops

function applyOp(st, op, dir) {
  const fwd = dir === 1;
  const x = op.id ? sessionById(st, op.id) : null;
  switch (op.type) {
    case 'move': { const to = fwd ? op.to : op.from; x.day = to.day; x.start = to.start; break; }
    case 'resize': x.dur = fwd ? op.to : op.from; break;
    case 'status': x.status = fwd ? op.to : op.from; break;
    case 'actual': if ((fwd ? op.to : op.from) === null) delete x.actual; else x.actual = fwd ? op.to : op.from; break;
    case 'add': if (fwd) st.sessions.push(clone(op.session)); else st.sessions = st.sessions.filter((y) => y.id !== op.session.id); break;
    case 'remove': if (fwd) st.sessions = st.sessions.filter((y) => y.id !== op.session.id); else st.sessions.push(clone(op.session)); break;
    case 'commit': if (fwd) st.commitments.push(clone(op.commitment)); else st.commitments = st.commitments.filter((c) => c.id !== op.commitment.id); break;
    case 'practised': pursuit(st, op.pursuit).practised += fwd ? op.minutes : -op.minutes; break;
    default: throw new Error(`unknown op ${op.type}`);
  }
}

/** Is the plan still as this op expects to find it? */
function startHolds(st, op) {
  const x = op.id ? sessionById(st, op.id) : null;
  switch (op.type) {
    case 'move': return !!x && isOpen(x) && x.day === op.from.day && x.start === op.from.start;
    case 'resize': return !!x && isOpen(x) && x.dur === op.from;
    case 'status': return !!x && x.status === op.from;
    case 'actual': return !!x;
    case 'add': return !sessionById(st, op.session.id);
    case 'remove': return !!sessionById(st, op.session.id);
    case 'commit': return !st.commitments.some((c) => c.id === op.commitment.id);
    default: return true;
  }
}

/** Is the result of this op still in place? (If not, something newer depends on it.) */
function endHolds(st, op) {
  const x = op.id ? sessionById(st, op.id) : null;
  switch (op.type) {
    case 'move': return !!x && isOpen(x) && x.day === op.to.day && x.start === op.to.start;
    case 'resize': return !!x && x.dur === op.to;
    case 'status': return !!x && x.status === op.to;
    case 'actual': return !!x && (x.actual ?? null) === op.to;
    case 'add': { const y = sessionById(st, op.session.id); return !!y && y.day === op.session.day && y.start === op.session.start && y.status === op.session.status && y.dur === op.session.dur; }
    case 'remove': return !sessionById(st, op.session.id);
    case 'commit': return st.commitments.some((c) => c.id === op.commitment.id);
    default: return true;
  }
}

/** Everything wrong with the plan from now on: overlaps, sleep, days over their limit. */
export function problems(st) {
  const out = [];
  for (let day = st.now.day; day <= 6; day++) {
    const items = [
      ...st.commitments.filter((c) => c.day === day).map((c) => ({ id: c.id, s: c.start, e: c.end })),
      ...st.sessions.filter((x) => x.day === day && isOpen(x)).map((x) => ({ id: x.id, s: x.start, e: endOf(x) })),
    ].sort((a, b) => a.s - b.s || a.id.localeCompare(b.id));
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        if (items[j].s < items[i].e && items[i].s < items[j].e) out.push({ type: 'overlap', day, a: items[i].id, b: items[j].id });
      }
    }
    const d = st.days[day];
    for (const it of items) if (it.e > d.bed || it.s < d.wake) out.push({ type: 'sleep', day, a: it.id });
    if (load(st, day) > capacity(st, day)) out.push({ type: 'over', day });
    const carried = st.sessions.filter((x) => x.day === day && x.carried && isLive(x)).map((x) => x.pursuit);
    for (const p of new Set(carried)) if (carried.filter((q) => q === p).length > 1) out.push({ type: 'stack', day, a: p });
  }
  return out;
}
const pkey = (p) => `${p.type}:${p.day}:${p.a ?? ''}:${p.b ?? ''}`;

/** Would these ops apply cleanly, without making anything worse? */
export function fits(st, ops, { allowOver = false } = {}) {
  if (!ops.every((op) => startHolds(st, op))) return false;
  for (const op of ops) {
    const to = op.type === 'add' ? op.session : op.type === 'move' ? op.to : null;
    if (to && (to.day < st.now.day || (to.day === st.now.day && to.start < st.now.min))) return false;
  }
  const before = new Set(problems(st).map(pkey));
  const sim = clone(st);
  ops.forEach((op) => applyOp(sim, op, 1));
  return problems(sim).every((p) => before.has(pkey(p)) || (allowOver && p.type === 'over'));
}

// ------------------------------------------------------------------ revisions, undo, proposals

export function commit(st, { ops, cause, title, cls, by, why, dedupe = null, redo = null, dependsOn = null }) {
  ops.forEach((op) => applyOp(st, op, 1));
  st.version += 1;
  const rev = { id: nid(st, 'r'), version: st.version, at: st.now.min, title, cause, cls, by, why, ops, dedupe, redo, dependsOn, undone: false };
  st.revisions.unshift(rev);
  touchPeaks(st);
  refreshProposals(st);
  return rev;
}

/** Undo when nothing newer depends on it; otherwise say which change does. */
export function undo(st, revId) {
  const rev = st.revisions.find((r) => r.id === revId);
  if (!rev || rev.undone || rev.isUndo) return { ok: false, reason: 'There is nothing to undo here.' };
  const child = st.revisions.find((r) => r.dependsOn === rev.id && !r.undone);
  if (child) return { ok: false, reason: `“${child.title}” was made because of this. Undo that first.` };
  if (!rev.ops.every((op) => endHolds(st, op))) {
    const ids = new Set(rev.ops.map((op) => op.id ?? op.session?.id).filter(Boolean));
    const newer = st.revisions.find((r) => r.version > rev.version && !r.undone && !r.isUndo && r.ops.some((op) => ids.has(op.id ?? op.session?.id)));
    return { ok: false, reason: `“${newer ? newer.title : 'A newer change'}” depends on this. Undo that first.` };
  }
  const before = new Set(problems(st).map(pkey));
  [...rev.ops].reverse().forEach((op) => applyOp(st, op, -1));
  rev.undone = true;
  st.version += 1;
  st.revisions.unshift({ id: nid(st, 'r'), version: st.version, at: st.now.min, title: `Undid “${rev.title}”`, cause: 'You pressed undo.', cls: 'A', by: 'you', why: 'you asked for it', ops: [], isUndo: true, undone: false });
  if (rev.dedupe?.startsWith('goal:')) st.dismissed.push(rev.dedupe);
  refreshProposals(st);
  if (rev.redo) redo(st, rev.redo);
  const warnings = problems(st).filter((p) => !before.has(pkey(p))).map((p) => describeProblem(st, p));
  return { ok: true, warnings };
}

export function describeProblem(st, p) {
  const label = (id) => { const x = sessionById(st, id); if (x) return `${nameOf(st, x)} ${hhmm(x.start)}`; const c = st.commitments.find((k) => k.id === id); return c ? c.title : id; };
  if (p.type === 'overlap') return `${label(p.a)} now overlaps ${label(p.b)}.`;
  if (p.type === 'sleep') return `${label(p.a)} now runs into sleep time.`;
  if (p.type === 'stack') return `${DAYS[p.day]} now has two carried ${pursuit(st, p.a).name} blocks.`;
  return `${DAYS[p.day]} is over its limit.`;
}

export function accept(st, propId, alt = -1) {
  const p = st.proposals.find((x) => x.id === propId);
  if (!p) return { ok: false, reason: 'gone' };
  const choice = alt >= 0 ? p.alternatives[alt] : p;
  if (!choice || !fits(st, choice.ops, { allowOver: !!choice.allowOver })) {
    st.proposals = st.proposals.filter((x) => x.id !== propId);
    if (p.redo) redo(st, p.redo);
    refreshProposals(st);
    return { ok: false, reason: 'stale' };
  }
  st.proposals = st.proposals.filter((x) => x.id !== propId);
  const rev = commit(st, { ops: choice.ops, cause: p.cause, title: choice.title, cls: choice.cls ?? p.cls, by: 'you accepted', why: choice.classWhy ?? p.classWhy, dedupe: p.dedupe, redo: p.redo, dependsOn: p.dependsOn ?? null });
  return { ok: true, rev };
}

export function dismiss(st, propId) {
  const p = st.proposals.find((x) => x.id === propId);
  if (!p) return;
  st.dismissed.push(p.dedupe);
  st.proposals = st.proposals.filter((x) => x.id !== propId);
}

function propose(st, p) {
  if (st.dismissed.includes(p.dedupe)) return null;
  const old = st.proposals.find((x) => x.dedupe === p.dedupe);
  st.proposals = st.proposals.filter((x) => x.dedupe !== p.dedupe);
  const full = { alternatives: [], why: [], ...p, id: old && old.title === p.title ? old.id : nid(st, 'p'), baseVersion: st.version };
  st.proposals.unshift(full);
  return full;
}

function redo(st, r) {
  if (r.kind === 'makeup') return proposeMakeUp(st, r.id, true);
  if (r.kind === 'room') return proposeRoom(st, r.id, true);
  return null;
}

/** Is the reason for this proposal still true? */
function premiseHolds(st, p) {
  if (p.kind === 'makeup') return sessionById(st, p.redo?.id ?? p.dedupe.slice(7))?.status === 'missed' && !st.sessions.some((y) => y.from === (p.redo?.id ?? p.dedupe.slice(7)) && isLive(y));
  if (p.kind === 'room') return st.commitments.some((c) => c.id === p.redo.id);
  return true;
}

/** Proposals made on an older plan are checked again; the ones that no longer fit are redone or dropped. */
export function refreshProposals(st) {
  const stale = [];
  st.proposals = st.proposals.filter((p) => {
    if (!premiseHolds(st, p)) return false;
    if (p.kind === 'goal' || !p.ops.length) return true;
    const ok = fits(st, p.ops, { allowOver: !!p.allowOver });
    if (!ok) stale.push(p);
    return ok;
  });
  for (const p of stale) if (p.redo) redo(st, p.redo);
  goalRisk(st);
}

// ------------------------------------------------------------------ standing rule

/** Exam approaching: inside 14 days, plan at least `target` sets this week. */
export function goalRisk(st) {
  for (const p of st.pursuits.filter((x) => x.keyDate)) {
    const kd = p.keyDate;
    const dedupe = `goal:${p.id}`;
    const old = st.proposals.find((x) => x.dedupe === dedupe);
    st.proposals = st.proposals.filter((x) => x.dedupe !== dedupe);
    const left = kd.day - st.now.day;
    if (left < 0 || left > 14 || st.dismissed.includes(dedupe)) continue;
    const sets = st.sessions.filter((x) => x.pursuit === p.id && isLive(x)).length;
    if (sets >= kd.target) continue;
    const s = findSlots(st, { dur: 30, pursuitId: p.id, fromDay: st.now.day + 1, prefer: 11 * 60, keyDay: kd.day })[0];
    if (old) st.proposals.push(old); // lets propose() keep its id when nothing changed
    if (!s) {
      propose(st, {
        kind: 'goal', cls: 'info', dedupe, title: `No free room for an extra ${p.name} set`, cause: `${kd.title} in ${left} days`,
        text: `Your ${kd.title.toLowerCase()} is in ${left} days. This week has no free room for another set without breaking a daily limit, so nothing was added.`,
        ops: [], why: [['Goal', `${kd.title}, ${kd.label}`], ['This week', `${sets} sets planned; ${kd.target} recommended this close to it`], ['Checked', 'Every free slot before Sunday night']],
      });
      continue;
    }
    const same = old?.ops?.[0]?.session;
    const sid = same && same.day === s.day && same.start === s.start ? same.id : nid(st, 's');
    const session = { id: sid, pursuit: p.id, title: `${p.name} · ${p.weakest}`, day: s.day, start: s.start, dur: 30, flex: 'floating', status: 'planned' };
    const ops = [{ type: 'add', session }];
    const { cls, why } = assess(st, ops);
    propose(st, {
      kind: 'goal', cls, classWhy: why, dedupe, accept: 'Add it',
      title: `Add 30 min of ${p.name}, ${when(s.day, s.start)}`,
      cause: `${kd.title} in ${left} days`,
      text: `Your ${kd.title.toLowerCase()} is in ${left} days and ${p.weakest} is your weakest type. Add 30 minutes on ${DAYS[s.day]} at ${hhmm(s.start)}? ${DAYS[s.day]} stays at ${mins(s.load)} of your ${mins(s.cap)}.`,
      ops,
      why: [
        ['Goal', `${kd.title}, ${kd.label} (${left} days)`],
        ['Evidence', p.evidence],
        ['This week', `${sets} sets planned; ${kd.target} recommended this close to it`],
        ['Slot', `${when(s.day, s.start)}, cost ${s.cost} (${costWords(s.parts)}); every other day is full or over its limit`],
        ['Left alone', 'Evenings already planned, 8 h of sleep, football'],
      ],
    });
  }
}

// ------------------------------------------------------------------ events

export function setClock(st, min) {
  st.now.min = Math.max(st.now.min, Math.min(min, st.days[st.now.day].bed));
  refreshProposals(st);
}

export function onCompleted(st, id) {
  const x = sessionById(st, id);
  if (!x || !isOpen(x)) return null;
  return commit(st, {
    ops: [{ type: 'status', id, from: x.status, to: 'done' }, { type: 'practised', pursuit: x.pursuit, minutes: x.actual ?? x.dur }],
    title: `${nameOf(st, x)} ${hhmm(x.start)} done`, cause: 'You marked it done.', cls: 'A', by: 'you', why: 'it records what happened',
  });
}

export function onMissed(st, id) {
  const x = sessionById(st, id);
  if (!x || !isOpen(x)) return {};
  const applied = commit(st, {
    ops: [{ type: 'status', id, from: x.status, to: 'missed' }],
    title: `${nameOf(st, x)} ${hhmm(x.start)} didn’t happen`, cause: 'You said it didn’t happen.', cls: 'A', by: 'you', why: 'it records what happened',
  });
  return { applied, proposal: proposeMakeUp(st, id) };
}

function proposeMakeUp(st, id, updated = false) {
  const x = sessionById(st, id);
  if (!x || x.status !== 'missed' || st.sessions.some((y) => y.from === id && isLive(y))) return null;
  const name = nameOf(st, x);
  const kd = keyPrep(st, x);
  const base = { pursuitId: x.pursuit, fromDay: st.now.day, carried: true, prefer: x.start, keyDay: kd ? kd.day : null, exclude: [id], avoid: { day: x.day, start: x.start, end: x.start + x.dur } };
  const shortDur = Math.max(20, Math.round((x.dur * 2) / 3 / 5) * 5);
  const options = [
    ...findSlots(st, { ...base, dur: x.dur }),
    ...(shortDur < x.dur ? findSlots(st, { ...base, dur: shortDur }).map((s) => ({ ...s, cost: s.cost + W.shorter, parts: { ...s.parts, shorter: W.shorter } })) : []),
  ].sort((a, b) => a.cost - b.cost || a.day - b.day || a.start - b.start);
  const picks = [];
  for (const o of options) if (!picks.some((p) => p.day === o.day) && picks.length < 3) picks.push(o);
  const cause = `${name} ${hhmm(x.start)} didn’t happen`;
  const dedupe = `makeup:${id}`;
  if (!picks.length) {
    return propose(st, {
      kind: 'makeup', cls: 'info', dedupe, title: `No room to make up ${name} this week`, cause, updated,
      text: `There is no free slot before Sunday that keeps your sleep and your daily limits, so nothing was moved.`,
      ops: [], why: [['Checked', 'Every free slot until Sunday night'], ['Blocked by', 'Daily limits and 8 h of sleep']],
    });
  }
  const dependsOn = st.revisions.find((r) => !r.undone && r.ops.some((op) => op.type === 'status' && op.id === id && op.to === 'missed'))?.id ?? null;
  const mk = (o) => ({ type: 'add', session: { id: nid(st, `${id}-make`), pursuit: x.pursuit, title: x.title, day: o.day, start: o.start, dur: o.dur, flex: 'floating', status: 'planned', carried: true, from: id } });
  const label = (o) => `${when(o.day, o.start)}${o.dur < x.dur ? `, ${o.dur} min` : ''}`;
  const [best, ...rest] = picks;
  const ops = [mk(best)];
  const { cls, why } = assess(st, ops);
  return propose(st, {
    kind: 'makeup', cls, classWhy: why, dedupe, redo: { kind: 'makeup', id }, dependsOn, updated, accept: 'Put it there',
    title: `Make up ${name}: ${label(best)}`,
    cause,
    text: `${name} at ${hhmm(x.start)} didn’t happen. The best place for it is ${label(best)}.${kd ? ` It is preparation for your ${kd.title.toLowerCase()}, so you choose.` : ''}`,
    ops,
    alternatives: rest.map((o) => { const altOps = [mk(o)]; const a = assess(st, altOps); return { title: `Make up ${name}: ${label(o)}`, label: `${label(o)} instead`, ops: altOps, cls: a.cls, classWhy: a.why }; }),
    why: [
      ['Missed', `${name}, ${when(x.day, x.start)}, ${x.dur} min`],
      ...(kd ? [['Protects', `${kd.title}, ${kd.label}`]] : []),
      ...picks.map((o, i) => [i ? `Option ${i + 1}` : 'Best', `${label(o)}: cost ${o.cost} (${costWords(o.parts)})`]),
      ['Rules', 'Never the time it was missed from; one carried block per subject per day; never after 22:30; daily limits hold'],
    ],
  });
}

export function onOverran(st, id, extra) {
  const x = sessionById(st, id);
  if (!x || !(isOpen(x) || x.status === 'done')) return {};
  const name = nameOf(st, x);
  const actualOp = { type: 'actual', id, from: x.actual ?? null, to: x.dur + extra };
  const sim = clone(st);
  applyOp(sim, actualOp, 1);
  const moves = [];
  let cursor = x.start + x.dur + extra + BUFFER;
  const later = st.sessions.filter((y) => y.day === x.day && y.id !== id && canRepair(st, y) && y.start >= x.start).sort(byTime);
  for (const y of later) {
    if (y.start >= cursor) break;
    let to = null;
    for (const [a, b] of freeIntervals(sim, x.day, [y.id])) {
      const s = ceilTo(Math.max(a, cursor), 5);
      if (s + y.dur <= b) { to = { day: x.day, start: s }; break; }
    }
    if (!to) {
      const s = findSlots(sim, { dur: y.dur, pursuitId: y.pursuit, fromDay: x.day + 1, prefer: y.start, exclude: [y.id] })[0];
      if (s) to = { day: s.day, start: s.start };
    }
    if (!to) continue;
    const op = { type: 'move', id: y.id, from: { day: y.day, start: y.start }, to };
    moves.push(op);
    applyOp(sim, op, 1);
    if (to.day === x.day) cursor = to.start + y.dur + BUFFER;
  }
  const cause = `${name} ran ${extra} min over`;
  const took = `${name} took ${x.dur + extra} min`;
  if (!moves.length) return { applied: commit(st, { ops: [actualOp], title: took, cause, cls: 'A', by: 'automatic', why: 'nothing else needed to move' }) };
  const title = moves.map((o) => `${nameOf(st, sessionById(st, o.id))} ${hhmm(o.from.start)} → ${o.to.day === o.from.day ? hhmm(o.to.start) : when(o.to.day, o.to.start)}`).join('; ');
  const { cls, why } = assess(st, moves);
  if (cls === 'A') return { applied: commit(st, { ops: [actualOp, ...moves], title, cause, cls, by: 'automatic', why }) };
  const applied = commit(st, { ops: [actualOp], title: took, cause, cls: 'A', by: 'automatic', why: 'it records what happened' });
  const proposal = propose(st, {
    kind: 'overrun', cls, classWhy: why, dedupe: `overrun:${id}`, accept: 'Move it', title, cause,
    text: `${name} ran ${extra} minutes over. ${title}?`, ops: moves,
    why: [['Because', cause], ['Kept', 'Dinner, 8 h of sleep, fixed items']],
  });
  return { applied, proposal };
}

export function onCommitment(st, c) {
  const commitment = { id: nid(st, 'c'), ...c };
  const applied = commit(st, {
    ops: [{ type: 'commit', commitment }],
    title: `${c.title} added, ${when(c.day, c.start)}–${hhmm(c.end)}`, cause: 'You added it.', cls: 'A', by: 'you', why: 'you asked for it',
  });
  return { applied, proposal: proposeRoom(st, commitment.id) };
}

/** Make room around a new commitment: clashes move first, then the lowest priority until the day fits. */
function proposeRoom(st, cid, updated = false) {
  const c = st.commitments.find((k) => k.id === cid);
  if (!c) return null;
  const day = c.day;
  const sim = clone(st);
  const pr = (x) => pursuit(sim, x.pursuit).priority;
  const clashes = sim.sessions.filter((x) => x.day === day && canRepair(sim, x) && x.start < c.end + BUFFER && endOf(x) > c.start - BUFFER).sort(byTime);
  const others = sim.sessions.filter((x) => x.day === day && canRepair(sim, x) && !clashes.includes(x)).sort((a, b) => pr(b) - pr(a) || b.start - a.start);
  const over = () => load(sim, day) > capacity(sim, day);
  const moves = [];
  const unplaced = [];
  for (const x of [...clashes, ...others]) {
    const clash = clashes.includes(x);
    if (!clash && !over()) continue;
    const s = findSlots(sim, { dur: x.dur, pursuitId: x.pursuit, fromDay: clash ? day : day + 1, prefer: x.start, exclude: [x.id] })[0];
    if (s) {
      const op = { type: 'move', id: x.id, from: { day: x.day, start: x.start }, to: { day: s.day, start: s.start } };
      moves.push(op);
      applyOp(sim, op, 1);
    } else {
      unplaced.push({ id: x.id, clash });
      x.status = 'skipped';
    }
  }
  if (!moves.length && !unplaced.length) return null;
  const stillOver = over();
  const skips = unplaced.map((u) => ({ type: 'status', id: u.id, from: sessionById(st, u.id).status, to: 'skipped' }));
  const ops = [...moves, ...skips];
  const { cls, why } = assess(st, ops, { overCap: stillOver });
  const nm = (id) => nameOf(st, sessionById(st, id));
  const orig = (x) => sessionById(st, x.id); // sim has moved them; words describe the plan as it is
  const moveLines = moves.map((o) => `${nm(o.id)} ${when(o.from.day, o.from.start)} → ${when(o.to.day, o.to.start)}`);
  const alternatives = [];
  if (unplaced.length) {
    const sim2 = clone(st);
    moves.forEach((op) => applyOp(sim2, op, 1));
    const altOps = [...moves];
    let ok = true;
    for (const u of unplaced) {
      if (!u.clash) continue;
      const x = sessionById(sim2, u.id);
      const s = findSlots(sim2, { dur: x.dur, pursuitId: x.pursuit, fromDay: day, toDay: day, prefer: x.start, exclude: [x.id], ignoreCap: true })[0];
      if (!s) { ok = false; break; }
      const op = { type: 'move', id: x.id, from: { day: x.day, start: x.start }, to: { day, start: s.start } };
      altOps.push(op);
      applyOp(sim2, op, 1);
    }
    const kept = altOps.slice(moves.length).map((o) => `${nm(o.id)} at ${hhmm(o.to.start)}`).join(' and ');
    if (ok && kept) { const a = assess(st, altOps, { overCap: true }); alternatives.push({ title: `Keep ${kept} on ${DAYS[day]}`, label: `${kept} instead, over the limit`, ops: altOps, allowOver: true, cls: a.cls, classWhy: a.why }); }
  }
  const unplacedNames = unplaced.map((u) => nm(u.id)).join(' and ');
  return propose(st, {
    kind: 'room', cls, classWhy: why, dedupe: `room:${cid}`, redo: { kind: 'room', id: cid }, updated, accept: 'Do this', allowOver: stillOver,
    dependsOn: st.revisions.find((r) => !r.undone && r.ops.some((op) => op.type === 'commit' && op.commitment.id === cid))?.id ?? null,
    title: `Make room for the ${c.title.toLowerCase()}`,
    cause: `${c.title}, ${when(c.day, c.start)}`,
    text: [
      clashes.length ? `It clashes with ${clashes.map((x) => `${nameOf(st, x)} ${hhmm(orig(x).start)}`).join(' and ')}.` : `${DAYS[day]} goes over its limit.`,
      moveLines.length ? `Move ${moveLines.join('; ')}.` : '',
      unplaced.length ? `${unplacedNames} has no room left this week: leave it out this week?` : '',
      stillOver ? `Football is fixed, so ${DAYS[day]} stays at ${mins(load(sim, day))} against your ${mins(capacity(sim, day))} limit.` : '',
    ].filter(Boolean).join(' '),
    ops,
    alternatives,
    why: [
      ['New', `${c.title}, ${when(c.day, c.start)}–${hhmm(c.end)}`],
      ['Clashes', clashes.map((x) => `${nameOf(st, x)} ${hhmm(orig(x).start)}`).join(', ') || 'none'],
      ['Order', 'Clashes move first, then the lowest priority, until the day fits'],
      ...moves.map((o) => ['Moves', `${nm(o.id)} → ${when(o.to.day, o.to.start)}`]),
      ...unplaced.map((u) => ['No room', `${nm(u.id)}: every other day this week is at its limit`]),
    ],
  });
}

export function onLowEnergy(st) {
  const today = st.sessions.filter((x) => x.day === st.now.day && x.status === 'planned' && canRepair(st, x)).sort(byTime);
  const ops = [];
  const kept = [];
  const sim = clone(st);
  for (const x of today) {
    const p = pursuit(st, x.pursuit);
    const kd = keyPrep(st, x);
    if (kd) { kept.push(`${p.name} stays: it is preparation for your ${kd.title.toLowerCase()}`); continue; }
    if (x.dur >= 30) {
      const op = { type: 'resize', id: x.id, from: x.dur, to: Math.max(15, Math.round((x.dur * 0.6) / 5) * 5) };
      ops.push(op);
      applyOp(sim, op, 1);
      continue;
    }
    const s = findSlots(sim, { dur: x.dur, pursuitId: x.pursuit, fromDay: st.now.day + 1, prefer: x.start, exclude: [x.id] })[0];
    if (s) {
      const op = { type: 'move', id: x.id, from: { day: x.day, start: x.start }, to: { day: s.day, start: s.start } };
      ops.push(op);
      applyOp(sim, op, 1);
    }
  }
  if (!ops.length) return {};
  const lines = ops.map((o) => { const n = nameOf(st, sessionById(st, o.id)); return o.type === 'resize' ? `${n} ${o.from} → ${o.to} min` : `${n} → ${when(o.to.day, o.to.start)}`; });
  const { cls, why } = assess(st, ops);
  return {
    proposal: propose(st, {
      kind: 'energy', cls, classWhy: why, dedupe: `energy:${st.now.day}`, accept: 'Make it lighter',
      title: 'A lighter evening', cause: 'You said you’re wiped out',
      text: `${lines.join('; ')}.${kept.length ? ` ${kept[0]}.` : ''}`,
      ops,
      why: [['Because', 'You said you’re wiped out'], ...lines.map((l) => ['Change', l]), ...kept.map((k) => ['Kept', k]), ['Rule', 'Long blocks shrink to 60%; short ones move to the first day with room']],
    }),
  };
}

/** “I did … for … minutes.” Logged afterwards; counts at a quarter towards the World. */
export function quickLog(st, pursuitId, minutesIn, what = '') {
  const p = pursuit(st, pursuitId);
  const minutes = Math.max(5, Math.min(240, Math.round(Number(minutesIn) || 0)));
  if (!p || !Number(minutesIn)) return null;
  const start = Math.max(st.days[st.now.day].wake, st.now.min - minutes);
  const session = { id: nid(st, 's'), pursuit: p.id, title: `${p.name} · ${String(what).trim().slice(0, 40) || 'logged'}`, day: st.now.day, start, dur: minutes, flex: 'floating', status: 'done', logged: true };
  return commit(st, {
    ops: [{ type: 'add', session }, { type: 'practised', pursuit: p.id, minutes: Math.round(minutes / 4) }],
    title: `Logged ${minutes} min of ${p.name}`, cause: 'You logged it.', cls: 'A', by: 'you', why: 'it records what you did',
  });
}

// ------------------------------------------------------------------ views

export const todaySessions = (st) => st.sessions.filter((x) => x.day === st.now.day).sort(byTime);

/** The session happening now, or the next one today. */
export function nextSession(st) {
  return todaySessions(st).find((x) => x.status === 'active') || todaySessions(st).find((x) => x.status === 'planned' && endOf(x) > st.now.min) || null;
}

/** Planned sessions that should have ended: the plan asks, it never assumes. */
export const unconfirmed = (st) => todaySessions(st).filter((x) => x.status === 'planned' && endOf(x) <= st.now.min);

export function priorities(st) {
  const score = (x) => {
    const kd = keyPrep(st, x);
    return (kd ? 30 / Math.max(1, kd.day - st.now.day) : 0) + (4 - pursuit(st, x.pursuit).priority) * 2 - x.start / 1440;
  };
  return todaySessions(st).filter((x) => isOpen(x) && movable(x) && endOf(x) > st.now.min).sort((a, b) => score(b) - score(a)).slice(0, 3);
}

export function receipt(st) {
  const today = todaySessions(st);
  const done = today.filter((x) => x.status === 'done');
  const planned = today.filter(isLive);
  const minsOf = (xs) => xs.reduce((a, x) => a + (x.actual ?? x.dur), 0);
  return {
    lines: done.map((x) => ({ name: nameOf(st, x), what: x.title.split(' · ')[1] || '', minutes: x.actual ?? x.dur, logged: !!x.logged })),
    done: done.length,
    planned: planned.length,
    minutes: minsOf(done),
    plannedMinutes: minsOf(planned),
    week: minsOf(st.sessions.filter((x) => x.status === 'done')),
  };
}

function stepFor(m) {
  let lvl = 0;
  while (lvl < STEPS.length - 1 && m >= STEPS[lvl + 1]) lvl++;
  return lvl;
}
function touchPeaks(st) {
  for (const p of st.pursuits) st.peak[p.id] = Math.max(st.peak[p.id] ?? 0, stepFor(p.practised));
}

/** Material step for a quarter. Levels never go down, whatever happens to the minutes. */
export function materialStep(st, pursuitId) {
  const m = pursuit(st, pursuitId).practised;
  const lvl = Math.max(stepFor(m), st.peak?.[pursuitId] ?? 0);
  return { lvl, name: LADDER[lvl], next: LADDER[lvl + 1] || null, toNext: lvl < 7 ? Math.max(0, STEPS[lvl + 1] - m) : 0 };
}

/** One row per day: load against the limit, sessions, and what waiting proposals would add or move. */
export function weekView(st) {
  const ghosts = [];
  for (const p of st.proposals) {
    for (const op of p.ops) {
      if (op.type === 'add') ghosts.push({ id: `${p.id}-${op.session.id}`, day: op.session.day, start: op.session.start, dur: op.session.dur, pursuit: op.session.pursuit, kind: 'suggested', proposal: p.id });
      if (op.type === 'move' && op.to.day !== op.from.day) { const x = sessionById(st, op.id); ghosts.push({ id: `${p.id}-${op.id}`, day: op.to.day, start: op.to.start, dur: x.dur, pursuit: x.pursuit, kind: 'suggested', proposal: p.id }); }
    }
  }
  return DAYS.map((name, day) => ({
    day, name, date: st.dates[day], today: day === st.now.day, past: day < st.now.day,
    load: load(st, day), cap: capacity(st, day),
    items: [
      ...st.sessions.filter((x) => x.day === day).map((x) => ({ id: x.id, start: x.start, dur: x.dur, pursuit: x.pursuit, kind: x.status, fixed: !movable(x), carried: !!x.carried, logged: !!x.logged })),
      ...st.commitments.filter((c) => c.day === day && c.pursuit).map((c) => ({ id: c.id, start: c.start, dur: c.end - c.start, pursuit: c.pursuit, kind: 'planned', fixed: true, title: c.title })),
      ...ghosts.filter((g) => g.day === day),
    ].sort((a, b) => a.start - b.start),
  }));
}
