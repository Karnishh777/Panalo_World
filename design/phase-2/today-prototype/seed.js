// EXAMPLE DATA for one invented student, Mira. Not a real person's record.
// Week of Mon 30 Nov – Sun 6 Dec 2026; "now" is Friday 17:20.
// Minutes are counted from midnight; days are 0 = Monday … 6 = Sunday.

const t = (h, m = 0) => h * 60 + m;

const weekday = { wake: t(6, 30), bed: t(22, 30), maxCap: 225 };

export const SEED = {
  student: { name: 'Mira' },
  dates: ['Mon 30 Nov', 'Tue 1 Dec', 'Wed 2 Dec', 'Thu 3 Dec', 'Fri 4 Dec', 'Sat 5 Dec', 'Sun 6 Dec'],
  longDate: 'Friday 4 December',
  now: { day: 4, min: t(17, 20) },
  days: [weekday, weekday, weekday, weekday, weekday, { wake: t(8), bed: t(22, 30), maxCap: 210 }, { wake: t(8), bed: t(22, 30), maxCap: 120 }],
  pursuits: [
    { id: 'chem', name: 'Chemistry', priority: 1, practised: 1460, weakest: 'ratio from an equation', evidence: '3 of your last 5 misses were ratio from an equation', keyDate: { day: 14, title: 'Chemistry mock', label: 'Mon 14 Dec', target: 5 } },
    { id: 'maths', name: 'Maths', priority: 2, practised: 980 },
    { id: 'phys', name: 'Physics', priority: 2, practised: 400 },
    { id: 'foot', name: 'Football', priority: 3, practised: 2600, fixedOnly: true },
    { id: 'guitar', name: 'Guitar', priority: 3, practised: 150 },
    { id: 'draw', name: 'Drawing', priority: 4, practised: 40 },
  ],
  commitments: [
    ...[0, 1, 2, 3, 4].map((d) => ({ id: `school${d}`, title: 'School', day: d, start: t(8), end: t(15) })),
    ...[0, 1, 2, 3, 4, 5, 6].map((d) => ({ id: `dinner${d}`, title: 'Dinner', day: d, start: t(18, 30), end: t(19), protected: true })),
  ],
  sessions: [
    // Monday
    { id: 'ph1', pursuit: 'phys', title: 'Physics · Quick recall', day: 0, start: t(7, 15), dur: 25, flex: 'floating', status: 'done' },
    { id: 'm1', pursuit: 'maths', title: 'Maths · Differentiation', day: 0, start: t(16, 30), dur: 40, flex: 'floating', status: 'done' },
    { id: 'c1', pursuit: 'chem', title: 'Chemistry · Moles', day: 0, start: t(17, 30), dur: 45, flex: 'floating', status: 'done' },
    { id: 'g1', pursuit: 'guitar', title: 'Guitar · Chord changes', day: 0, start: t(20), dur: 25, flex: 'floating', status: 'done' },
    // Tuesday
    { id: 'f1', pursuit: 'foot', title: 'Football · School training', day: 1, start: t(15, 30), dur: 75, flex: 'fixed', status: 'done' },
    { id: 'c2', pursuit: 'chem', title: 'Chemistry · Empirical formulae', day: 1, start: t(17, 30), dur: 45, flex: 'floating', status: 'done' },
    { id: 'd1', pursuit: 'draw', title: 'Drawing · Hands', day: 1, start: t(19, 30), dur: 30, flex: 'floating', status: 'done' },
    // Wednesday
    { id: 'ph2', pursuit: 'phys', title: 'Physics · Quick recall', day: 2, start: t(7, 15), dur: 25, flex: 'floating', status: 'done' },
    { id: 'm2', pursuit: 'maths', title: 'Maths · Chain rule', day: 2, start: t(16), dur: 45, flex: 'floating', status: 'done' },
    { id: 'g2', pursuit: 'guitar', title: 'Guitar · Strumming', day: 2, start: t(19, 30), dur: 25, flex: 'floating', status: 'done' },
    // Thursday
    { id: 'f2', pursuit: 'foot', title: 'Football · School training', day: 3, start: t(15, 30), dur: 75, flex: 'fixed', status: 'done' },
    { id: 'c3', pursuit: 'chem', title: 'Chemistry · Titration', day: 3, start: t(17, 30), dur: 45, flex: 'floating', status: 'done' },
    { id: 'm3', pursuit: 'maths', title: 'Maths · Integration', day: 3, start: t(19, 15), dur: 40, flex: 'floating', status: 'done' },
    // Friday (today)
    { id: 'ph3', pursuit: 'phys', title: 'Physics · Quick recall', day: 4, start: t(7, 15), dur: 25, flex: 'floating', status: 'done' },
    { id: 'f3', pursuit: 'foot', title: 'Football · School training', day: 4, start: t(15, 30), dur: 75, flex: 'fixed', status: 'done' },
    { id: 'c4', pursuit: 'chem', title: 'Chemistry · Stoichiometry set', day: 4, start: t(17, 30), dur: 45, flex: 'floating', status: 'planned' },
    { id: 'm4', pursuit: 'maths', title: 'Maths · Integration by parts', day: 4, start: t(19, 15), dur: 40, flex: 'floating', status: 'planned' },
    { id: 'g3', pursuit: 'guitar', title: 'Guitar · G–C–D changes', day: 4, start: t(20, 15), dur: 25, flex: 'floating', status: 'planned' },
    // Saturday
    { id: 'f4', pursuit: 'foot', title: 'Football · League match', day: 5, start: t(10), dur: 120, flex: 'fixed', status: 'planned' },
    { id: 'd2', pursuit: 'draw', title: 'Drawing · Still life', day: 5, start: t(15), dur: 45, flex: 'floating', status: 'planned' },
    { id: 'm5', pursuit: 'maths', title: 'Maths · Past-style set', day: 5, start: t(17), dur: 40, flex: 'floating', status: 'planned' },
    // Sunday (the lighter day)
    { id: 'ph4', pursuit: 'phys', title: 'Physics · Forces', day: 6, start: t(10), dur: 30, flex: 'floating', status: 'planned' },
    { id: 'g4', pursuit: 'guitar', title: 'Guitar · Song run-through', day: 6, start: t(16, 30), dur: 25, flex: 'floating', status: 'planned' },
    { id: 'm6', pursuit: 'maths', title: 'Maths · Review', day: 6, start: t(17, 30), dur: 25, flex: 'floating', status: 'planned' },
  ],
};

/** Scenario inputs the prototype can play. */
export const EXTRA_MATCH = { title: 'Extra match', day: 5, start: t(15), end: t(17), pursuit: 'foot' };
