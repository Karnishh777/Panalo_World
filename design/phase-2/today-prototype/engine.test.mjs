// node --test design/phase-2/today-prototype/
import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.js';
import { SEED, EXTRA_MATCH } from './seed.js';

const t = (h, m = 0) => h * 60 + m;
const fresh = () => E.createState(SEED);
const planOf = (st) => JSON.stringify({ s: [...st.sessions].sort((a, b) => a.id.localeCompare(b.id)), c: [...st.commitments].sort((a, b) => a.id.localeCompare(b.id)), p: st.pursuits.map((p) => p.practised) });
const fixedOf = (st) => st.sessions.filter((x) => !E.movable(x)).map((x) => `${x.id}@${x.day}:${x.start}`).sort().join(',');
const levels = (st) => st.pursuits.map((p) => E.materialStep(st, p.id).lvl);

test('the example week is valid: no overlaps, nobody up past 22:30, every day within its limit', () => {
  const st = fresh();
  assert.deepEqual(E.problems(st), []);
  assert.equal(st.version, 1);
});

test('exam approaching: proposes 30 min of Chemistry on Sunday 11:00, as a suggestion', () => {
  const st = fresh();
  const p = st.proposals.find((x) => x.kind === 'goal');
  assert.equal(p.title, 'Add 30 min of Chemistry, Sun 11:00');
  assert.equal(p.cls, 'B');
  assert.match(p.text, /Sun stays at 1 h 50 min of your 2 h/);
  const r = E.accept(st, p.id);
  assert.ok(r.ok);
  assert.ok(st.sessions.some((x) => x.pursuit === 'chem' && x.day === 6 && x.start === t(11)));
  assert.deepEqual(E.problems(st), []);
});

test('overrun: Guitar shifts 20 minutes on the same evening, applied for you with undo', () => {
  const st = fresh();
  const before = planOf(st);
  E.setClock(st, t(19, 55));
  const { applied } = E.onOverran(st, 'm4', 30);
  assert.equal(applied.cls, 'A');
  assert.equal(E.sessionById(st, 'g3').start, t(20, 35));
  assert.deepEqual(E.problems(st), []);
  assert.ok(E.undo(st, applied.id).ok);
  assert.equal(planOf(st), before);
});

test('missed exam preparation: best slot and a shorter option, and it waits for the person (C)', () => {
  const st = fresh();
  E.setClock(st, t(18, 20));
  const { proposal } = E.onMissed(st, 'c4');
  assert.equal(proposal.cls, 'C');
  assert.equal(proposal.title, 'Make up Chemistry: Fri 21:00');
  assert.deepEqual(proposal.alternatives.map((a) => a.label), ['Sun 15:30, 30 min instead']);
  const r = E.accept(st, proposal.id, 0);
  assert.ok(r.ok);
  const made = st.sessions.find((x) => x.from === 'c4');
  assert.deepEqual([made.day, made.start, made.dur, made.carried], [6, t(15, 30), 30, true]);
});

test('a make-up never lands on the time it was missed from', () => {
  const st = fresh(); // 17:20: Chemistry 17:30 is still ahead, so “didn’t happen” means it cannot
  const { proposal } = E.onMissed(st, 'c4');
  for (const op of [...proposal.ops, ...proposal.alternatives.flatMap((a) => a.ops)]) {
    const s = op.session;
    assert.ok(!(s.day === 4 && s.start < t(18, 15) && s.start + s.dur > t(17, 30)));
  }
});

test('a new commitment: clashes move, the lowest priority with no room is left out, and it is your call', () => {
  const st = fresh();
  const { proposal } = E.onCommitment(st, EXTRA_MATCH);
  assert.equal(proposal.cls, 'C');
  assert.match(proposal.text, /It clashes with Drawing 15:00 and Maths 17:00/);
  assert.match(proposal.text, /Football is fixed, so Sat stays at 4 h against your 3 h 30 min limit/);
  const r = E.accept(st, proposal.id);
  assert.ok(r.ok);
  assert.deepEqual([E.sessionById(st, 'm5').day, E.sessionById(st, 'm5').start], [6, t(15, 30)]);
  assert.equal(E.sessionById(st, 'd2').status, 'skipped');
  assert.deepEqual(E.problems(st).map((p) => p.type), ['over']); // two matches: the plan says so, it cannot fix it
});

test('lighter evening: shortens Maths, moves Guitar, leaves exam preparation alone', () => {
  const st = fresh();
  const { proposal } = E.onLowEnergy(st);
  assert.equal(proposal.cls, 'B');
  assert.equal(proposal.text, 'Maths 40 → 25 min; Guitar → Sun 20:15. Chemistry stays: it is preparation for your chemistry mock.');
  assert.ok(!proposal.ops.some((o) => o.id === 'c4'));
});

test('impact classes follow INTELLIGENCE.md §3.5', () => {
  const st = fresh();
  const mv = (id, day, start) => { const x = E.sessionById(st, id); return { type: 'move', id, from: { day: x.day, start: x.start }, to: { day, start } }; };
  assert.equal(E.classify(st, [mv('g3', 4, t(20, 35))]), 'A');
  assert.equal(E.classify(st, [mv('g3', 6, t(20, 15))]), 'B');
  assert.equal(E.classify(st, [mv('g3', 4, t(17, 30) + 300)]), 'B');
  assert.equal(E.classify(st, [mv('c4', 6, t(11))]), 'C'); // exam preparation to another day
  assert.equal(E.classify(st, [mv('f4', 5, t(11))]), 'C'); // fixed
  assert.equal(E.classify(st, [{ type: 'status', id: 'd2', from: 'planned', to: 'skipped' }]), 'C');
  assert.equal(E.classify(st, ['m4', 'g3', 'm5', 'd2'].map((id) => { const x = E.sessionById(st, id); return mv(id, x.day, x.start + 15); })), 'C'); // more than three moves
});

test('a proposal made on an older plan is checked again, and not applied if it no longer fits', () => {
  const st = fresh();
  const goal = st.proposals.find((x) => x.kind === 'goal');
  const ops = goal.ops;
  E.onLowEnergy(st);
  const energy = st.proposals.find((x) => x.kind === 'energy');
  assert.ok(E.accept(st, energy.id).ok); // Guitar takes Sunday's room
  assert.ok(!st.proposals.some((x) => x.kind === 'goal' && x.cls !== 'info'));
  st.proposals.push({ ...goal, ops }); // someone held on to the old card
  const r = E.accept(st, goal.id);
  assert.equal(r.ok, false);
  assert.equal(r.reason, 'stale');
  assert.equal(E.problems(st).length, 0);
});

test('undo refuses when a newer change depends on it, and says which', () => {
  const st = fresh();
  E.setClock(st, t(19, 55));
  const { applied } = E.onOverran(st, 'm4', 30);
  E.setClock(st, t(21));
  E.onCompleted(st, 'g3');
  const r = E.undo(st, applied.id);
  assert.equal(r.ok, false);
  assert.match(r.reason, /Guitar 20:35 done/);
});

test('World levels never go down, even when a mistaken “done” is undone', () => {
  const st = fresh();
  E.setClock(st, t(18, 15));
  assert.equal(E.materialStep(st, 'chem').name, 'Oak');
  const rev = E.onCompleted(st, 'c4');
  assert.equal(E.materialStep(st, 'chem').name, 'Walnut');
  E.undo(st, rev.id);
  assert.equal(E.materialStep(st, 'chem').name, 'Walnut');
});

test('a logged session counts at a quarter and does not count against the plan', () => {
  const st = fresh();
  const before = E.pursuit(st, 'foot').practised;
  const loadBefore = E.load(st, 4);
  E.quickLog(st, 'foot', 20, 'keepy-ups');
  assert.equal(E.pursuit(st, 'foot').practised - before, 5);
  assert.equal(E.load(st, 4), loadBefore);
  assert.equal(E.quickLog(st, 'foot', 'abc'), null);
});

test('deterministic: the same events give the same plan, word for word', () => {
  const run = () => { const st = fresh(); E.setClock(st, t(18, 20)); E.onMissed(st, 'c4'); E.onCommitment(st, EXTRA_MATCH); return JSON.stringify(st); };
  assert.equal(run(), run());
});

// ------------------------------------------------------------------ properties over random event sequences

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32);
}

test('properties hold over 400 random sequences of events', () => {
  const fixed0 = fixedOf(fresh());
  for (let run = 0; run < 400; run++) {
    const r = rng(run + 1);
    const pick = (xs) => xs[Math.floor(r() * xs.length)];
    const st = fresh();
    let peak = levels(st);
    for (let step = 0; step < 10; step++) {
      const open = E.todaySessions(st).filter(E.isOpen);
      const a = Math.floor(r() * 9);
      const before = new Set(E.problems(st).map((p) => JSON.stringify(p)));
      let accepted = null;
      if (a === 0 && open.length) E.onCompleted(st, pick(open).id);
      else if (a === 1 && open.length) E.onMissed(st, pick(open).id);
      else if (a === 2 && open.length) { const x = pick(open); E.setClock(st, Math.min(E.endOf(x), t(22))); E.onOverran(st, x.id, pick([10, 30, 60, 90])); }
      else if (a === 3) { const day = 4 + Math.floor(r() * 3); const start = t(9) + Math.floor(r() * 40) * 15; E.onCommitment(st, { title: 'Extra', day, start, end: Math.min(start + pick([30, 60, 120]), t(22, 30)), pursuit: pick([null, 'foot']) }); }
      else if (a === 4) E.onLowEnergy(st);
      else if ((a === 5 || a === 6) && st.proposals.length) {
        const p = pick(st.proposals);
        const alt = p.alternatives.length && r() < 0.5 ? Math.floor(r() * p.alternatives.length) : -1;
        const allowOver = alt >= 0 ? !!p.alternatives[alt].allowOver : !!p.allowOver;
        const res = E.accept(st, p.id, alt);
        if (res.ok) accepted = { allowOver };
      } else if (a === 7 && st.revisions.length) E.undo(st, pick(st.revisions).id);
      else if (a === 8) E.setClock(st, st.now.min + pick([15, 45, 90]));

      // 1. fixed items never move
      assert.equal(fixedOf(st), fixed0, `run ${run} step ${step}: a fixed item moved`);
      // 2. never more than one carried block per pursuit per day
      const carried = st.sessions.filter((x) => x.carried && E.isLive(x)).map((x) => `${x.pursuit}@${x.day}`);
      assert.equal(new Set(carried).size, carried.length, `run ${run} step ${step}: carried blocks stacked`);
      // 3. accepting a proposal never makes the plan worse
      if (accepted) {
        for (const p of E.problems(st)) {
          if (accepted.allowOver && p.type === 'over') continue;
          assert.ok(before.has(JSON.stringify(p)), `run ${run} step ${step}: accepting created ${E.describeProblem(st, p)}`);
        }
      }
      // 4. World levels never go down
      const now = levels(st);
      now.forEach((l, i) => assert.ok(l >= peak[i], `run ${run} step ${step}: a level went down`));
      peak = now;
      // 5. every waiting proposal would still apply cleanly
      for (const p of st.proposals) if (p.ops.length) assert.ok(E.fits(st, p.ops, { allowOver: !!p.allowOver }), `run ${run} step ${step}: stale proposal left waiting: ${p.title}`);
    }
  }
});

test('undo restores the plan exactly, for every kind of change', () => {
  const cases = [
    (st) => E.onCompleted(st, 'c4'),
    (st) => E.onMissed(st, 'c4').applied,
    (st) => { E.setClock(st, t(19, 55)); return E.onOverran(st, 'm4', 30).applied; },
    (st) => E.onCommitment(st, EXTRA_MATCH).applied,
    (st) => E.accept(st, st.proposals[0].id).rev,
    (st) => E.quickLog(st, 'guitar', 15, 'scales'),
  ];
  for (const make of cases) {
    const st = fresh();
    if (make === cases[2]) E.setClock(st, t(19, 55));
    const before = planOf(st);
    const rev = make(st);
    assert.ok(E.undo(st, rev.id).ok);
    assert.equal(planOf(st), before);
  }
});
