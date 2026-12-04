// Example data for one invented student (Mira, 16). Not a real record.
// Fourteen weeks of history so the Journey scrub can show the world growing.

export const MIRA_NOW = {
  home: { level: 3 },
  frontier: 2,
  quarters: [
    { id: 'chem', name: 'Chemistry', kind: 'study', variant: 'lab', level: 4, lanterns: 10, details: 8, landmarks: 2, live: true, recent: true, toNext: '10 h 40 m', start: 1 },
    { id: 'maths', name: 'Maths', kind: 'study', variant: 'tower', level: 3, lanterns: 9, details: 6, landmarks: 1, recent: true, toNext: '6 h 15 m', start: 1 },
    { id: 'physics', name: 'Physics', kind: 'study', variant: 'observatory', level: 2, lanterns: 7, details: 4, landmarks: 0, recent: false, toNext: '3 h 50 m', start: 1 },
    { id: 'football', name: 'Football', kind: 'pitch', level: 5, lanterns: 11, details: 7, landmarks: 2, recent: true, toNext: '14 h', start: 1 },
    { id: 'guitar', name: 'Guitar', kind: 'stage', level: 1, lanterns: 4, details: 3, landmarks: 0, recent: true, toNext: '2 h 30 m', start: 6 },
    { id: 'drawing', name: 'Drawing', kind: 'studio', level: 0, lanterns: 2, details: 1, landmarks: 0, recent: true, toNext: '4 h', start: 12 },
  ],
};

export const WEEKS = 14;
const SLOTS = MIRA_NOW.quarters.length + MIRA_NOW.frontier;

/** The world as it stood at the end of week `w` (1..14). Never decreases. */
export function worldAtWeek(w) {
  const quarters = [];
  for (const q of MIRA_NOW.quarters) {
    if (w < q.start) continue;
    const p = (w - q.start + 1) / (WEEKS - q.start + 1);
    quarters.push({
      ...q,
      level: Math.floor(q.level * p + 1e-9),
      lanterns: Math.round(Math.min(12, q.lanterns * Math.min(1, p * 1.2))),
      details: Math.round(q.details * p),
      landmarks: Math.floor(q.landmarks * p + 1e-9),
      live: w === WEEKS && q.live,
    });
  }
  return {
    home: { level: Math.floor(MIRA_NOW.home.level * (w / WEEKS) + 1e-9) },
    frontier: SLOTS - quarters.length,
    quarters,
  };
}
