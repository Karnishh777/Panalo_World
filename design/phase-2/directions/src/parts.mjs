// Shared content (example data for one invented student) and building blocks.
import { FONTS } from './tokens.mjs';

// ------------------------------------------------------------------ example data

export const DAY = { date: 'Friday 4 December', short: 'Fri 4 Dec', now: '17:20', greeting: 'Good evening, Mira' };

export const PRIORITIES = [
  { t: 'Chemistry · stoichiometry set', d: '45 min · mock on Mon 14 Dec' },
  { t: 'Maths · integration by parts', d: '40 min' },
  { t: 'Guitar · G–C–D changes', d: '20 min' },
];

export const AGENDA = [
  { time: '07:15', p: 'Physics', what: 'Quick recall', mins: 15, status: 'done', s: 7.25, e: 7.5 },
  { time: '15:30', p: 'Football', what: 'School training · fixed', mins: 75, status: 'done', fixed: true, s: 15.5, e: 16.75 },
  { time: '17:30', p: 'Chemistry', what: 'Stoichiometry set', mins: 45, status: 'next', s: 17.5, e: 18.25 },
  { time: '19:15', p: 'Maths', what: 'Integration by parts', mins: 40, status: 'planned', s: 19.25, e: 19.92 },
  { time: '20:15', p: 'Guitar', what: 'G–C–D changes', mins: 20, status: 'planned', s: 20.25, e: 20.58 },
];

export const SWATCHES = [
  { p: 'Football', lvl: 5, step: 'Teak', next: '14 h to brass' },
  { p: 'Chemistry', lvl: 4, step: 'Walnut', next: '10 h 40 m to teak' },
  { p: 'Maths', lvl: 3, step: 'Oak', next: '6 h 15 m to walnut' },
  { p: 'Physics', lvl: 2, step: 'Pine', next: '3 h 50 m to oak' },
  { p: 'Guitar', lvl: 1, step: 'Plywood', next: '2 h 30 m to pine' },
];

export const POLAROIDS = [
  { p: 'Football', last: 'Today, 75 min', next: 'Tue 17:00', icon: 'ball' },
  { p: 'Guitar', last: 'Wed, 20 min', next: 'Today 20:15', icon: 'strings' },
  { p: 'Drawing', last: 'New interest', next: 'Sat 15:00', icon: 'pencil' },
];

export const PROPOSAL = {
  text: 'Your Chemistry mock is in 10 days and ratios are your weakest set. Add 30 minutes on Sunday at 11:00? Sunday stays under 2 hours.',
  short: 'Mock in 10 days. Add 30 min of Chemistry, Sun 11:00?',
  why: [
    ['Goal', 'Chemistry mock, Mon 14 Dec (10 days)'],
    ['Evidence', '3 of your last 5 misses: ratio from an equation'],
    ['Slot', 'Sun 11:00–11:30 is free; Sunday becomes 1 h 50 m of your 2 h limit'],
    ['Left alone', 'Evenings, sleep after 22:30, football'],
  ],
};

// ------------------------------------------------------------------ helpers

export function doc(t, title, body, w, h, pageBg) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
${FONTS}
<style>
body{margin:0;background:${pageBg || t.bg}}
a{color:${t.ink}}a:hover{color:${t.accentText}}
</style>
</helmet>
${body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${w},"height":${h}}}'>
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
</script>
</body>
</html>
`;
}

export const label = (t, extra = '') => `font-family:${t.mono};font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:${t.muted};${extra}`;
export const btn = (t, kind = 'btn', extra = '') => `${t[kind]};border-radius:${t.rBtn};min-height:44px;padding:0 18px;display:inline-flex;align-items:center;justify-content:center;gap:8px;font-family:${t.body};font-size:15px;font-weight:600;text-decoration:none;cursor:pointer;${extra}`;
export const rot = (t, deg, text = true) => {
  const d = text ? Math.max(-2, Math.min(2, deg * t.rot)) : deg * t.rotFree;
  return d ? `transform:rotate(${+d.toFixed(2)}deg);` : '';
};
export const paper = (t, extra = '') => `background:${t.paper};border:${t.paperEdge};box-shadow:${t.paperShadow};border-radius:${t.id === 'B' ? '6px' : t.id === 'C' ? '4px' : '0'};${extra}`;

const ICONS = {
  today: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  world: '<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12 4 7.5"/>',
  plan: '<rect x="4" y="5" width="16" height="15"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  practice: '<path d="M4 20l4-1L19 8l-3-3L5 16z"/><path d="M14 7l3 3"/>',
  settings: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  ball: '<circle cx="12" cy="12" r="8"/><path d="M12 8l3 2-1 4h-4l-1-4z"/><path d="M12 4v4M18.5 9.5 15 10M16 18l-2-4M8 18l2-4M5.5 9.5 9 10"/>',
  strings: '<path d="M7 3v18M10 3v18M13 3v18M16 3v18"/><path d="M5 8h13M5 14h13"/>',
  pencil: '<path d="M5 19l3-1 10-10-2-2L6 16z"/><path d="M14 6l2 2"/><path d="M4 21h16"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="M5 12.5 10 17 19 7"/>',
  why: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5V14M12 17.5v.01"/>',
  undo: '<path d="M9 7 4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12h-2"/>',
  mail: '<rect x="3" y="5" width="18" height="14"/><path d="M3 6l9 7 9-7"/>',
  lock: '<rect x="5" y="11" width="14" height="10"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  play: '<path d="M8 5v14l11-7z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
};
export const icon = (name, size = 20, color = 'currentColor', sw = 1.6) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;

export const NAV = [
  ['Today', 'today'], ['World', 'world'], ['Plan', 'plan'], ['Practice', 'practice'], ['Settings', 'settings'],
];

/** Desktop app bar for World, Plan, Practice. Same tab language as Today's planner. */
export function appBar(t, current) {
  const items = NAV.map(([n], i) => `<li><a href="#" ${n === current ? 'aria-current="page" ' : ''}style="${t.tab(n === current, i)};border-radius:${t.id === 'B' ? '8px 8px 0 0' : t.id === 'C' ? '6px' : '0'};display:inline-flex;align-items:center;min-height:40px;padding:0 16px;font-family:${t.body};font-size:14px;font-weight:600;text-decoration:none">${n}</a></li>`).join('');
  return `<header style="display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;padding:14px 32px;border-bottom:1px solid ${t.dark ? t.hair : t.line};background:${t.bg}">
<a href="#" style="${t.wordmark};color:${t.ink};text-decoration:none">Panalo World</a>
<nav aria-label="Main"><ul style="display:flex;gap:6px;list-style:none;margin:0;padding:0">${items}</ul></nav>
<div style="display:flex;align-items:center;gap:14px;font-family:${t.mono};font-size:13px;color:${t.muted}"><span>${DAY.short} · ${DAY.now}</span><span aria-label="Mira's account" style="width:34px;height:34px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;border:1px solid ${t.dark ? t.line : t.line};color:${t.ink};font-family:${t.body};font-weight:600">M</span></div>
</header>`;
}

/** Phone: index tabs across the top, same language as the planner tabs. */
export function phoneTabs(t, current) {
  const items = NAV.map(([n], i) => `<li style="flex:1"><a href="#" ${n === current ? 'aria-current="page" ' : ''}style="${t.tab(n === current, i)};border-radius:${t.id === 'B' ? '8px 8px 0 0' : t.id === 'C' ? '6px' : '0'};display:flex;align-items:center;justify-content:center;min-height:44px;font-family:${t.body};font-size:12.5px;font-weight:600;text-decoration:none">${n}</a></li>`).join('');
  return `<nav aria-label="Main" style="padding:10px 10px 0"><ul style="display:flex;gap:4px;list-style:none;margin:0;padding:0">${items}</ul></nav>`;
}

/** The kitchen timer: next or live session. */
export function timer(t, size = 168) {
  const ring = `repeating-conic-gradient(from 0deg,${t.dialInk} 0 1.2deg,transparent 1.2deg 7.5deg)`;
  const arc = `conic-gradient(${t.accent} 0 60deg,transparent 60deg 360deg)`;
  const inner = Math.round(size * 0.62);
  return `<div style="position:relative;width:${size}px;height:${size}px;border-radius:50%;background:${t.dial};border:${t.id === 'B' ? '2px solid #2A2118' : t.id === 'C' ? '1px solid #3A3A42' : '1px solid #111'};box-shadow:${t.paperShadow};display:flex;align-items:center;justify-content:center" aria-hidden="true">
<div style="position:absolute;inset:8px;border-radius:50%;background:${arc}"></div>
<div style="position:absolute;inset:8px;border-radius:50%;background:${ring};opacity:.55"></div>
<div style="position:relative;width:${inner}px;height:${inner}px;border-radius:50%;background:${t.id === 'C' ? '#0E0F11' : t.paper};border:${t.id === 'B' ? '2px solid #2A2118' : `1px solid ${t.id === 'C' ? '#3A3A42' : '#111'}`};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px">
<span style="${t.num};font-size:${Math.round(size * 0.17)}px;color:${t.ink}">10:00</span>
<span style="font-family:${t.mono};font-size:10px;letter-spacing:.1em;color:${t.muted}">TO START</span>
</div>
</div>`;
}

export function receipt(t, width = '100%') {
  const row = (a, b) => `<div style="display:flex;justify-content:space-between;gap:8px"><span>${a}</span><span>${b}</span></div>`;
  const rule = `<div style="border-top:1px dashed ${t.dark ? '#4A4A52' : '#9A978E'};margin:8px 0"></div>`;
  const zig = t.id === 'C' ? '' : `<div aria-hidden="true" style="height:10px;background:linear-gradient(135deg,${t.paper} 5px,transparent 0) 0 0/10px 10px repeat-x,linear-gradient(-135deg,${t.paper} 5px,transparent 0) 0 0/10px 10px repeat-x"></div>`;
  return `<section aria-labelledby="rcpt-${t.id}" style="width:${width};${rot(t, -1)}">
<div style="background:${t.paper};${t.id === 'C' ? `border:${t.paperEdge};border-radius:4px;` : `border:${t.id === 'B' ? '2px solid #2A2118' : '1px solid #CFCBC1'};border-bottom:0;`}padding:16px 16px 10px;font-family:${t.mono};font-size:12px;line-height:1.55;color:${t.ink}">
<h2 id="rcpt-${t.id}" style="margin:0;text-align:center;font-family:${t.mono};font-size:13px;font-weight:600;letter-spacing:.14em">TODAY SO FAR</h2>
<p style="margin:2px 0 0;text-align:center;color:${t.muted}">FRI 04 DEC 2026 · 17:20</p>
${rule}${row('PHYSICS · RECALL', '15 MIN')}${row('FOOTBALL · TRAINING', '75 MIN')}${rule}
${row('SESSIONS', '2 OF 5')}${row('TIME', '1 H 30 OF 3 H 25')}${row('RECALL SCORE', '8 / 10')}${row('THIS WEEK', '9 H 10 MIN')}${rule}
<p style="margin:0;text-align:center">NOTHING IN YOUR WORLD<br>IS EVER TAKEN AWAY.</p>
</div>${zig}
</section>`;
}

export function marginNote(t, compact = false) {
  const action = (txt, kind) => `<button type="button" style="${btn(t, kind, 'min-height:36px;padding:0 12px;font-size:13px')}">${txt}</button>`;
  const yellow = t.id === 'B' ? '#F7D66B' : t.id === 'C' ? '#141417' : '#FFFFFF';
  return `<aside aria-labelledby="note-${t.id}${compact ? 'p' : ''}" style="background:${yellow};border:${t.id === 'C' ? '1px solid #FFB547' : t.paperEdge};box-shadow:${t.paperShadow};${t.id === 'B' ? 'border-radius:4px;' : t.id === 'C' ? 'border-radius:6px;' : ''}padding:14px 16px;display:flex;flex-direction:column;gap:10px;${rot(t, 1.5)}">
<h2 id="note-${t.id}${compact ? 'p' : ''}" style="margin:0;${label(t, t.id === 'C' ? `color:${t.accent}` : '')}">Suggestion · waits for you</h2>
<p style="margin:0;${t.hand};font-size:${t.id === 'C' ? '14px' : '18px'};line-height:1.35;color:${t.ink}">${compact ? PROPOSAL.short : PROPOSAL.text}</p>
<div style="display:flex;gap:6px;flex-wrap:wrap">${action('Add it', 'btn')}${action('Not now', 'btnGhost')}${action(`${icon('why', 16)} Why?`, 'btnGhost')}</div>
</aside>`;
}

export function swatchFan(t, n = 5) {
  const chips = SWATCHES.slice(0, n).map((s, i) => `<div style="position:absolute;left:${i * 16}px;bottom:0;width:46px;height:128px;background:${t.ladder[s.lvl]};border:${t.id === 'B' ? '2px solid #2A2118' : t.id === 'C' ? '1px solid #4A4A52' : '1px solid #111'};border-radius:${t.id === 'B' ? '6px' : '2px'};transform-origin:50% 100%;${t.rotFree ? `transform:rotate(${(i - 2) * t.rotFree * 1.4}deg)` : ''}"></div>`).join('');
  const legend = SWATCHES.slice(0, n).map((s) => `<li style="display:flex;justify-content:space-between;gap:10px;padding:3px 0;border-bottom:1px solid ${t.hair}"><span><span aria-hidden="true" style="display:inline-block;width:10px;height:10px;background:${t.ladder[s.lvl]};border:1px solid ${t.line};margin-right:6px;vertical-align:-1px"></span>${s.p} · ${s.step}</span><span style="color:${t.muted}">${s.next}</span></li>`).join('');
  return `<section aria-labelledby="sw-${t.id}" style="display:flex;gap:18px;align-items:flex-end">
<div aria-hidden="true" style="position:relative;width:${46 + (n - 1) * 16 + 30}px;height:140px;flex:none">${chips}</div>
<div style="flex:1;min-width:0;${paper(t, 'padding:12px 14px')}">
<h2 id="sw-${t.id}" style="margin:0 0 6px;${label(t)}">Materials · next step</h2>
<ul style="list-style:none;margin:0;padding:0;font-size:12.5px;line-height:1.4;color:${t.ink}">${legend}</ul>
</div>
</section>`;
}

export function polaroid(t, p, i, w = 150) {
  return `<li style="list-style:none;flex:none;width:${w}px;background:${t.id === 'C' ? '#141417' : '#FFFFFF'};border:${t.id === 'B' ? '2px solid #2A2118' : t.id === 'C' ? '1px solid #34343B' : '1px solid #1A1A1A'};box-shadow:${t.paperShadow};padding:8px 8px 10px;${rot(t, [-1.5, 1, -0.5][i])}">
<a href="#" style="display:block;text-decoration:none;color:${t.ink}">
<div style="height:${Math.round(w * 0.72)}px;background:${t.polaroid[i]};display:flex;align-items:center;justify-content:center">${icon(p.icon, 44, t.id === 'A' && i > 0 ? '#111111' : '#FFFFFF', 1.4)}</div>
<p style="margin:8px 0 2px;${t.hand};font-size:${t.id === 'C' ? '13px' : '17px'};color:${t.ink}">${p.p}</p>
<p style="margin:0;font-size:11.5px;line-height:1.35;color:${t.muted}">Last: ${p.last}<br>Next: ${p.next}</p>
</a>
</li>`;
}

export function stub(t) {
  return `<section aria-labelledby="pb-${t.id}" style="display:flex;align-items:stretch;${rot(t, -2)}">
<div style="background:${t.id === 'C' ? '#141417' : t.id === 'B' ? '#E3B04B' : '#FFFFFF'};border:${t.id === 'B' ? '2px solid #2A2118' : t.id === 'C' ? '1px solid #34343B' : '1px solid #111'};border-right:${t.id === 'C' ? '1px dashed #4A4A52' : '2px dashed ' + t.line};padding:12px 14px;box-shadow:${t.paperShadow}">
<h2 id="pb-${t.id}" style="margin:0;${label(t, t.id === 'B' ? 'color:#2A2118' : '')}">Personal best</h2>
<p style="margin:4px 0 0;${t.num};font-size:22px;color:${t.ink}">23:40</p>
<p style="margin:2px 0 0;font-size:12px;color:${t.id === 'B' ? '#2A2118' : t.muted}">5 km run · Tue 1 Dec</p>
</div>
<div aria-hidden="true" style="width:34px;background:${t.id === 'C' ? '#141417' : t.id === 'B' ? '#E3B04B' : '#FFFFFF'};border:${t.id === 'B' ? '2px solid #2A2118' : t.id === 'C' ? '1px solid #34343B' : '1px solid #111'};border-left:0;box-shadow:${t.paperShadow}"></div>
</section>`;
}

export function quickLog(t) {
  const f = `${t.input};border-radius:${t.id === 'B' ? '8px' : t.id === 'C' ? '6px' : '0'};height:40px;padding:0 10px;font-family:${t.body};font-size:14px;box-sizing:border-box`;
  return `<form aria-labelledby="ql-${t.id}" style="${paper(t, 'padding:14px 16px;display:flex;flex-direction:column;gap:10px')}${rot(t, 0.8)}">
<h2 id="ql-${t.id}" style="margin:0;${label(t)}">Quick log</h2>
<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:14px;color:${t.ink}">
<label for="ql-what-${t.id}">I did</label><input id="ql-what-${t.id}" value="" placeholder="keepy-ups" style="${f};flex:1 1 110px;min-width:0">
<label for="ql-min-${t.id}">for</label><input id="ql-min-${t.id}" inputmode="numeric" placeholder="20" style="${f};width:60px"><span>min</span>
</div>
<button type="button" style="${btn(t, 'btnGhost', 'align-self:flex-start;min-height:40px')}">Log it</button>
</form>`;
}

export function sticky(t) {
  return `<section aria-labelledby="st-${t.id}" style="background:${t.sticky};border:${t.stickyEdge};box-shadow:${t.paperShadow};padding:12px 14px;width:190px;${t.id === 'B' ? 'border-radius:3px;' : ''}${rot(t, 2)}">
<h2 id="st-${t.id}" style="margin:0 0 4px;${label(t, t.id === 'B' ? 'color:#2A2118' : '')}">Your note</h2>
<p style="margin:0;${t.hand};font-size:${t.id === 'C' ? '13px' : '17px'};line-height:1.3;color:${t.ink}">Ask Ms Rao about Q7 before Monday.</p>
</section>`;
}

export function shoebox(t, h = 210) {
  return `<section aria-labelledby="sb-${t.id}" style="${paper(t, 'padding:10px;display:flex;flex-direction:column;gap:8px')}${rot(t, 1)}">
<a href="#" style="display:block;text-decoration:none;color:${t.ink}">
<div style="position:relative;height:${h}px;overflow:hidden;background:${t.worldBg};border:${t.id === 'B' ? '2px solid #2A2118' : `1px solid ${t.line}`}">
<img src="${t.world.box}" alt="Your world in miniature: six quarters around your room; Chemistry is walnut, Football is teak." style="width:100%;height:100%;object-fit:cover;display:block">
</div>
<div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
<h2 id="sb-${t.id}" style="margin:0;${label(t)}">Your world · week 14</h2>
<span style="font-size:13px;font-weight:600;display:inline-flex;gap:4px;align-items:center">Open ${icon('arrow', 16)}</span>
</div>
</a>
</section>`;
}

export const pursuitColor = (t, p) => {
  const m = { Chemistry: 4, Football: 5, Maths: 3, Physics: 2, Guitar: 1, Drawing: 0 };
  return t.ladder[m[p] ?? 0];
};
