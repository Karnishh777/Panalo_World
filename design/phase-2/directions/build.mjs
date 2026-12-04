// Generates the Phase 2 direction boards and the canvas index.
// Usage: node build.mjs   (writes project/*.dc.html and project/canvas.json)
import { writeFileSync, readFileSync } from 'node:fs';
import { DIRECTIONS } from './src/tokens.mjs';
import { doc } from './src/parts.mjs';
import { todayDesktop, todayPhone } from './src/screens-today.mjs';
import { worldDesktop, worldPhone, planDesktop, planPhone, practiceDesktop, practicePhone } from './src/screens-app.mjs';
import { homeDesktop, homePhone, loginDesktop, loginPhone, createDesktop, createPhone } from './src/screens-public.mjs';

const SCREENS = [
  { key: 'Home', name: 'Homepage', d: homeDesktop, p: homePhone, dh: 4250, ph: 4400, play: true },
  { key: 'Today', name: 'Today · the Flat-lay', d: todayDesktop, p: todayPhone, dh: 1100, ph: 2330 },
  { key: 'World', name: 'World', d: worldDesktop, p: worldPhone, dh: 900, ph: 844 },
  { key: 'Plan', name: 'Plan', d: planDesktop, p: planPhone, dh: 1140, ph: 1680 },
  { key: 'Practice', name: 'Practice', d: practiceDesktop, p: practicePhone, dh: 1000, ph: 1200 },
  { key: 'Login', name: 'Log in', d: loginDesktop, p: loginPhone, dh: 900, ph: 900, play: true },
  { key: 'Create', name: 'Create account', d: createDesktop, p: createPhone, dh: 1060, ph: 1220, play: true, dNote: 'step 2', pNote: 'step 1' },
];

const NOTES = {
  A: 'A · Maquette. An architect’s model of your life: white card, hairlines and black ink. The only colour is earned material, plus one orange for what is live. Today is the Desk, restrained. Recommended as the base.',
  B: 'B · Painted. A hand-painted toy world: cream paper, ink outlines, offset shadows and a full palette. Today is the Desk exactly as first sketched. The warmest of the three, and the busiest.',
  C: 'C · Lamplight. The world at dusk: black glass, dot-matrix numbers, and light as the reward. Today is Squared away on a cutting mat. Could be A’s dark mode rather than a direction of its own.',
};

const only = process.argv[2];
const canvas = JSON.parse(readFileSync('project/canvas.json', 'utf8'));
const files = [];
for (const t of DIRECTIONS) {
  if (only && only !== t.id) continue;
  // Drop this direction's previous entries before re-adding them.
  for (const k of Object.keys(canvas.boards)) if (canvas.boards[k].page === t.page) delete canvas.boards[k];
  canvas.order = canvas.order.filter((k) => canvas.boards[k]);
  for (const k of Object.keys(canvas.notes)) if (canvas.notes[k].page === t.page) delete canvas.notes[k];
  canvas.notes[`${t.id}-about`] = { x: -560, y: 0, w: 460, text: NOTES[t.id], fill: t.id === 'C' ? 'gray' : t.id === 'B' ? 'orange' : 'gray', page: t.page };
  SCREENS.forEach((s, i) => {
    const x = i * 2160;
    const dName = `${t.id}-${s.key}.dc.html`;
    const pName = `${t.id}-${s.key}-phone.dc.html`;
    const title = `${s.name}`;
    writeFileSync(`project/${dName}`, doc(t, `${title} · ${t.name} · desktop`, s.d(t), 1440, s.dh));
    writeFileSync(`project/${pName}`, doc(t, `${title} · ${t.name} · phone`, s.p(t), 390, s.ph));
    files.push(dName, pName);
    canvas.boards[dName] = { x, y: 0, w: 1440, h: s.dh, title: `${s.name}${s.dNote ? ` · ${s.dNote}` : ''} · desktop`, page: t.page, expand: 'fill', ...(s.play ? { is_interactive: true } : {}) };
    canvas.boards[pName] = { x: x + 1520, y: 0, w: 390, h: s.ph, title: `${s.name}${s.pNote ? ` · ${s.pNote}` : ''} · phone`, page: t.page, ...(s.play ? { is_interactive: true } : {}) };
    canvas.order.push(dName, pName);
    canvas.notes[`${t.id}-t-${s.key}`] = { x, y: -330, text: s.name, kind: 'title1', maxW: 1910, page: t.page };
  });
}
writeFileSync('project/canvas.json', JSON.stringify(canvas));
console.log(files.length, 'boards written');
for (const f of files) {
  const s = readFileSync(`project/${f}`, 'utf8');
  if (s.includes('{{')) console.log('WARNING: hole syntax in', f);
  if (/undefined|NaN/.test(s)) console.log('WARNING: undefined/NaN in', f, (s.match(/.{40}(undefined|NaN).{20}/) || [])[0]);
}
