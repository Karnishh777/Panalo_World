// Panalo World · Phase 2 · Today, working prototype.
// The third Flat-lay concept in direction A, with direction C as its night mode ("Squared away").
// PROTOTYPE with EXAMPLE DATA for one invented student. Nothing is saved or sent anywhere.
// Values come from the same tokens and helpers as the design boards.
import { A, C } from '../directions/src/tokens.mjs';
import { label, btn, rot, paper, icon } from '../directions/src/parts.mjs';
import * as E from './engine.js';
import { SEED, EXTRA_MATCH } from './seed.js';

const { hhmm, mins, when } = E;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode: fine */ } },
};
const prefersDark = () => {
  const th = document.documentElement.dataset.theme;
  return th ? th === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
};

let st = E.createState(SEED);
const ui = {
  mode: store.get('pw-today-mode') || (prefersDark() ? 'squared' : 'desk'),
  width: store.get('pw-today-width') || 'fit',
  layout: 'desk',
  toast: null,
  newLevel: null,
  flash: new Set(),
  openWhy: new Set(),
  draft: { what: '', p: 'foot', min: '' },
  focusAfter: null,
};

const frame = document.getElementById('frame');
const panel = document.getElementById('panel');
const toastHost = document.getElementById('toast');
const live = document.getElementById('live');

// ------------------------------------------------------------------ small parts

const T = () => (ui.mode === 'desk' ? A : C);
const sq = (t) => t.id === 'C';
const rad = (t, a = '0', c = '6px') => (sq(t) ? c : a);
const small = (t, kind, extra = '') => btn(t, kind, `min-height:36px;padding:0 12px;font-size:13.5px;${extra}`);
const tiny = (t, kind, extra = '') => btn(t, kind, `min-height:32px;padding:0 10px;font-size:12.5px;${extra}`);
const nameOf = (x) => E.pursuit(st, x.pursuit).name;
const what = (x) => x.title.split(' · ')[1] || '';
const step = (pid) => E.materialStep(st, pid);
const swatch = (t, pid, size = 10) => `<span aria-hidden="true" style="display:inline-block;flex:none;width:${size}px;height:${size}px;background:${t.ladder[step(pid).lvl]};border:1px solid ${t.line};vertical-align:-1px"></span>`;
const onDesk = (t, s) => (t.dark ? s : `${s};background:rgba(255,255,255,.88);padding:2px 6px;display:inline-block;align-self:flex-start`);
const short = (m) => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`;
const fl = (id) => (ui.flash.has(id) ? ' class="flash"' : '');
const hatch = (t) => `repeating-linear-gradient(45deg,${t.dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.06)'} 0 6px,transparent 6px 12px)`;

function sState(x) {
  if (x.status === 'done') return x.logged ? 'logged' : 'done';
  if (x.status === 'missed' || x.status === 'skipped') return x.status;
  if (x.day === st.now.day && E.endOf(x) <= st.now.min) return 'ask';
  const next = E.nextSession(st);
  if (next && next.id === x.id) return x.start <= st.now.min ? 'now' : 'next';
  return 'planned';
}
const WORD = { done: 'done', logged: 'logged afterwards', missed: 'didn’t happen', skipped: 'left out this week', ask: 'did it happen?', now: 'now', next: 'next', planned: '' };

function history(x) {
  for (const r of st.revisions) {
    if (r.undone || r.isUndo) continue;
    for (const op of r.ops) {
      if (op.id !== x.id) continue;
      if (op.type === 'move') return `moved · was ${op.from.day === x.day ? hhmm(op.from.start) : when(op.from.day, op.from.start)}`;
      if (op.type === 'resize') return `shortened · was ${op.from} min`;
      if (op.type === 'actual') return `took ${op.to} min`;
    }
  }
  return x.carried ? 'make-up' : '';
}

// ------------------------------------------------------------------ header and tabs

const NAV = ['Today', 'World', 'Plan', 'Practice', 'Settings'];

function header(t, phone) {
  const mode = (m, text) => {
    const on = ui.mode === m;
    return `<button type="button" data-action="mode" data-mode="${m}" data-key="mode-${m}" aria-pressed="${on}" style="border:0;min-height:36px;padding:0 ${phone ? 10 : 12}px;font:600 13px ${t.body};background:${on ? t.ink : 'transparent'};color:${on ? (t.dark ? '#0B0B0D' : '#FFFFFF') : t.muted};cursor:pointer">${text}</button>`;
  };
  const clock = `<span style="font-family:${t.mono};font-size:13px;color:${t.ink};${t.dark ? '' : 'background:rgba(255,255,255,.88);'}padding:4px 8px"><span class="sr">Example clock: </span>${st.dates[st.now.day]} · ${hhmm(st.now.min)}</span>`;
  return `<header style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
${phone ? clock : `<span style="${t.wordmark};color:${t.ink};${t.dark ? '' : 'background:rgba(255,255,255,.88);border:1px solid #111;'}padding:4px 10px">Panalo World</span>`}
<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">${phone ? '' : clock}
<div role="group" aria-label="Desk mode" style="display:inline-flex;border:1px solid ${t.line};border-radius:${t.rBtn};overflow:hidden;background:${t.dark ? '#141417' : 'rgba(255,255,255,.88)'}">${mode('desk', 'Desk')}${mode('squared', 'Squared away')}</div>
${phone ? '' : `<span role="img" aria-label="Mira’s account" style="width:36px;height:36px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:${t.dark ? '#141417' : '#FFFFFF'};border:1px solid ${t.line};font-weight:600;color:${t.ink}">M</span>`}
</div></header>`;
}

function tabs(t, phone) {
  const items = NAV.map((n, i) => {
    const on = n === 'Today';
    const style = `${t.tab(on, i)};border-radius:${sq(t) ? (phone ? '6px' : '6px 6px 0 0') : '0'};${phone ? '' : 'border-bottom:0;'}display:${phone ? 'flex' : 'inline-flex'};align-items:center;justify-content:center;min-height:${phone ? 44 : 40}px;padding:0 ${phone ? 4 : 18}px;font-family:${t.body};font-size:${phone ? 12.5 : 14}px;font-weight:600;text-decoration:none;${on && !phone ? 'padding-bottom:6px;margin-top:-6px;' : ''}`;
    return `<li${phone ? ' style="flex:1"' : ''}><a href="#${on ? 'today' : n.toLowerCase()}" ${on ? 'aria-current="page" ' : `data-action="elsewhere" data-key="tab-${n}" `}style="${style}">${n}</a></li>`;
  }).join('');
  return `<nav aria-label="Main"${phone ? ' style="padding:10px 10px 0"' : ''}><ul style="display:flex;gap:4px;list-style:none;margin:0;padding:0">${items}</ul></nav>`;
}

// ------------------------------------------------------------------ the planner: greeting, priorities, agenda

function handLine() {
  const ask = E.unconfirmed(st);
  if (ask.length) return `First: did ${nameOf(ask[0])} at ${hhmm(ask[0].start)} happen?`;
  const ps = E.priorities(st);
  if (!ps.length) return 'Nothing else is planned for today.';
  const next = E.nextSession(st);
  return `${['', 'One thing matters', 'Two things matter', 'Three things matter'][ps.length]} today.${next && ps[0].id === next.id ? ' The big one is next.' : ''}`;
}

function greeting(t, phone) {
  const h = st.now.min < 720 ? 'morning' : st.now.min < 1020 ? 'afternoon' : 'evening';
  const ps = E.priorities(st);
  const list = ps.length
    ? `<ol style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:${phone ? 8 : 6}px">${ps.map((x, i) => {
      const kd = E.keyPrep(st, x);
      return `<li style="display:flex;gap:10px;align-items:baseline"><span style="${t.num};font-size:15px;color:${i === 0 ? t.accentText : t.muted}">${i + 1}</span><span><span style="font-size:15px;font-weight:600;color:${t.ink}">${esc(nameOf(x))} · ${esc(what(x))}</span><span style="display:block;font-size:12.5px;color:${t.muted}">${x.dur} min at ${hhmm(x.start)}${kd ? ` · ${esc(kd.title)}, ${esc(kd.label)}` : ''}</span></span></li>`;
    }).join('')}</ol>`
    : `<p style="margin:0;font-size:14px;color:${t.muted}">No priorities left today.</p>`;
  return `<p style="margin:0;${label(t)}">${esc(st.longDate)}</p>
<h1 id="greet" style="margin:6px 0 4px;${t.display};font-size:${phone ? 30 : 38}px;line-height:1.04;color:${t.ink}">Good ${h}, ${esc(st.student.name)}</h1>
<p style="margin:0 0 16px;${t.hand};font-size:${sq(t) ? '13px' : '19px'};color:${sq(t) ? t.muted : t.accentText}">${esc(handLine())}</p>
<h2 style="margin:0 0 6px;${label(t)}">Priorities</h2>
${list}`;
}

function agendaRow(t, x, phone) {
  const s = sState(x);
  const open = E.isOpen(x);
  const nm = esc(nameOf(x));
  const at = hhmm(x.start);
  const hot = s === 'next' || s === 'now';
  const size = phone ? 28 : 24;
  const box = open && s !== 'ask'
    ? `<button type="button" data-action="done" data-id="${x.id}" data-key="done-${x.id}" aria-label="Mark ${nm} ${at} done" style="flex:none;width:${size}px;height:${size}px;padding:0;border:1px solid ${t.line};background:${hot ? t.accent : t.dark ? 'transparent' : '#FFFFFF'};border-radius:${rad(t, '0', '4px')};cursor:pointer"></button>`
    : `<span aria-hidden="true" style="flex:none;width:${size}px;height:${size}px;display:inline-flex;align-items:center;justify-content:center;border:1px ${s === 'missed' || s === 'skipped' || s === 'ask' ? 'dashed' : 'solid'} ${t.dark ? t.line : t.line};border-radius:${rad(t, '0', '4px')}">${s === 'done' || s === 'logged' ? icon('check', 16, t.ink, 2.2) : ''}</span>`;
  const meta = [`${x.dur} min`, E.movable(x) ? '' : 'fixed', WORD[s] && s !== 'ask' ? WORD[s] : '', history(x)].filter(Boolean).join(' · ');
  let actions = '';
  if (s === 'ask') {
    actions = `<span style="display:flex;gap:6px;flex:none"><button type="button" data-action="done" data-id="${x.id}" data-key="yes-${x.id}" aria-label="Yes, ${nm} at ${at} happened" style="${tiny(t, 'btn')}">Yes</button><button type="button" data-action="missed" data-id="${x.id}" data-key="no-${x.id}" aria-label="No, ${nm} at ${at} didn’t happen" style="${tiny(t, 'btnGhost')}">No</button></span>`;
  } else if (open && E.movable(x)) {
    actions = `<button type="button" data-action="missed" data-id="${x.id}" data-key="cant-${x.id}" aria-label="Can’t make ${nm} at ${at}" style="${tiny(t, 'btnGhost', 'flex:none')}">Can’t</button>`;
  }
  const text = s === 'ask'
    ? `<span style="font-weight:650">Did ${nm} happen?</span> <span style="color:${t.muted}">· ${esc(what(x))}</span>`
    : `<span style="${hot ? 'font-weight:650' : ''}">${nm}</span> <span style="color:${t.muted}">· ${esc(what(x))}</span>`;
  return `<li${fl(x.id)} style="display:flex;align-items:center;gap:10px;padding:8px 4px 8px 0;border-bottom:1px solid ${t.paperLine};${hot ? `background:linear-gradient(transparent 14%,${t.highlighter} 14%,${t.highlighter} 88%,transparent 88%);` : ''}">
${box}<span style="font-family:${t.mono};font-size:13px;color:${t.muted};width:44px;flex:none">${at}</span>
<span style="flex:1;min-width:0;font-size:${phone ? 15 : 14.5}px;line-height:1.3;color:${open ? t.ink : t.muted}">${text}<span style="display:block;font-family:${t.mono};font-size:11.5px;color:${t.muted};margin-top:2px">${esc(meta)}</span></span>
${actions}</li>`;
}

function agenda(t, phone) {
  const rows = E.todaySessions(st).filter((x) => x.status !== 'skipped');
  const out = [];
  let nowShown = false;
  for (const x of rows) {
    if (phone && !nowShown && x.start > st.now.min) { out.push(nowRow(t)); nowShown = true; }
    out.push(agendaRow(t, x, phone));
  }
  if (phone && !nowShown) out.push(nowRow(t));
  return `<ul style="margin:0;padding:0;list-style:none">${out.join('')}</ul>`;
}
const nowRow = (t) => `<li aria-hidden="true" style="display:flex;gap:10px;align-items:center;padding:4px 0"><span style="width:52px;flex:none;font-family:${t.mono};font-size:11px;font-weight:600;background:${t.accent};color:${t.onAccent};text-align:center">${hhmm(st.now.min)}</span><span style="flex:1;height:6px;background:${t.highlighter};border-top:1px solid ${t.accent}"></span></li>`;

// ------------------------------------------------------------------ the timeline page

function timeline(t) {
  const top0 = 15 * 60;
  const end = 22 * 60 + 30;
  const PX = 52 / 60;
  const y = (m) => Math.round((Math.max(m, top0) - top0) * PX);
  const H = y(end);
  const hours = [15, 16, 17, 18, 19, 20, 21, 22].map((h) => `<div aria-hidden="true" style="position:absolute;left:0;right:0;top:${y(h * 60)}px;border-top:1px solid ${t.paperLine}"><span style="position:absolute;top:2px;left:0;font-family:${t.mono};font-size:11px;color:${t.muted}">${h}:00</span></div>`).join('');
  const block = ({ id, start, dur, title, sub, kind }) => {
    if (start + dur <= top0) return '';
    const top = y(start);
    const h = Math.max(28, y(start + dur) - top - 3);
    const dashed = kind === 'missed' || kind === 'suggested';
    const hot = kind === 'next' || kind === 'now';
    const bg = kind === 'fixed' || kind === 'commit' ? `${hatch(t)},${t.dark ? '#18181C' : t.paper}` : kind === 'suggested' || kind === 'missed' ? 'transparent' : t.dark ? '#17171B' : t.paper;
    const border = kind === 'suggested' ? `1.5px dashed ${t.accent}` : kind === 'missed' ? `1px dashed ${t.muted}` : `1px solid ${hot ? t.accent : kind === 'commit' ? t.hair : t.line}`;
    return `<li${fl(id)} style="position:absolute;left:52px;right:4px;top:${top}px;height:${h}px;list-style:none;box-sizing:border-box;padding:5px 10px;background:${bg};border:${border};${hot ? `box-shadow:inset 4px 0 0 ${t.accent};` : ''}border-radius:${rad(t, '0', '4px')};opacity:${kind === 'done' || kind === 'missed' ? '.7' : '1'};overflow:hidden;display:flex;gap:8px;align-items:baseline">
<span style="flex:none;font-size:13px;font-weight:600;color:${kind === 'suggested' ? t.accentText : t.ink}">${esc(title)}</span>
<span style="min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-family:${t.mono};font-size:11px;color:${t.muted}">${esc(sub)}</span></li>`;
  };
  const items = [];
  for (const x of E.todaySessions(st)) {
    if (x.status === 'skipped') continue;
    const s = sState(x);
    const kind = !E.movable(x) ? (x.status === 'done' ? 'done' : 'fixed') : s === 'logged' ? 'done' : s === 'ask' ? 'planned' : s;
    items.push({ id: x.id, start: x.start, dur: x.actual ?? x.dur, title: `${nameOf(x)}${E.movable(x) ? '' : ' · fixed'}`, sub: `${hhmm(x.start)} · ${x.actual ?? x.dur} min${WORD[s] ? ` · ${WORD[s]}` : ''}`, kind });
  }
  for (const c of st.commitments.filter((k) => k.day === st.now.day && k.end > top0)) {
    items.push({ id: c.id, start: c.start, dur: c.end - c.start, title: c.title, sub: `${hhmm(c.start)}${c.protected ? ' · protected' : ''}`, kind: 'commit' });
  }
  for (const g of E.weekView(st)[st.now.day].items.filter((i) => i.kind === 'suggested')) {
    items.push({ id: g.id, start: g.start, dur: g.dur, title: `${E.pursuit(st, g.pursuit).name} · suggested`, sub: `${hhmm(g.start)} · ${g.dur} min · see note`, kind: 'suggested' });
  }
  const nowIn = st.now.min >= top0 && st.now.min <= end;
  const nowY = y(st.now.min);
  return `<div style="position:relative;height:${H + 26}px;margin-top:14px">
${hours}
<ol aria-label="Sessions from 15:00" style="margin:0;padding:0">${items.map(block).join('')}</ol>
${nowIn ? `<div aria-hidden="true" style="position:absolute;left:40px;right:0;top:${nowY}px;height:8px;margin-top:-4px;background:${t.highlighter}"></div><p style="position:absolute;left:0;top:${nowY - 9}px;margin:0;padding:1px 4px;background:${t.accent};color:${t.onAccent};font-family:${t.mono};font-size:11px;font-weight:600"><span class="sr">Now: </span>${hhmm(st.now.min)}</p>` : ''}
<p style="position:absolute;left:52px;right:0;top:${H - 2}px;margin:0;padding-top:4px;border-top:2px solid ${t.line};font-family:${t.mono};font-size:11px;color:${t.muted}">22:30 · lights out · 8 h of sleep is protected</p>
</div>`;
}

function planner(t, layout) {
  const lined = t.dark ? '' : `background-image:repeating-linear-gradient(transparent 0 33px,${t.paperLine} 33px 34px);background-position:0 18px;`;
  return `<div style="position:relative;padding-top:40px">
<div style="position:absolute;top:0;left:${layout === 'desk' ? 28 : 16}px">${tabs(t, false)}</div>
<div style="display:flex;${paper(t)};${rot(t, -0.4)}min-height:${layout === 'desk' ? 600 : 560}px">
<section aria-labelledby="greet" style="flex:1;min-width:0;padding:24px ${layout === 'desk' ? 28 : 20}px;${lined}">
${greeting(t, false)}
<h2 style="margin:18px 0 2px;${label(t)}">Today</h2>
${agenda(t, false)}
</section>
<div aria-hidden="true" style="width:20px;flex:none;background:linear-gradient(90deg,${t.dark ? 'rgba(0,0,0,.4),rgba(255,255,255,.02) 50%,rgba(0,0,0,.4)' : 'rgba(0,0,0,.08),rgba(0,0,0,0) 45%,rgba(0,0,0,.08)'})${t.dark ? ';border-left:1px solid #26262B;border-right:1px solid #26262B' : ''}"></div>
<section aria-labelledby="tl-h" style="flex:1;min-width:0;padding:24px ${layout === 'desk' ? 24 : 16}px 20px">
<h2 id="tl-h" style="margin:0;${label(t)}">Timeline · 15:00 to 22:30</h2>
${timeline(t)}
</section>
</div>
</div>`;
}

// ------------------------------------------------------------------ notes: proposals waiting for the person

const CLS = { A: 'Done for you', B: 'Suggestion · waits for you', C: 'Your call', info: 'For your information' };
const RANKS = { C: 3, B: 2, A: 1, info: 0 };

function opLine(op) {
  if (op.type === 'add') { const s = op.session; return `+ ${when(s.day, s.start)}–${hhmm(s.start + s.dur)} · ${E.pursuit(st, s.pursuit).name}${s.carried ? ' · make-up' : ''}`; }
  const x = E.sessionById(st, op.id);
  if (!x) return '';
  if (op.type === 'move') return `→ ${nameOf(x)} ${when(op.from.day, op.from.start)} to ${op.to.day === op.from.day ? hhmm(op.to.start) : when(op.to.day, op.to.start)}`;
  if (op.type === 'resize') return `~ ${nameOf(x)} ${op.from} → ${op.to} min`;
  if (op.type === 'status' && op.to === 'skipped') return `– ${nameOf(x)} ${when(x.day, x.start)} · left out this week`;
  return '';
}

function note(t, p, i) {
  const id = `n-${p.id}`;
  const diff = p.ops.map(opLine).filter(Boolean);
  const reason = p.cls === 'B' ? `It waits for you because ${p.classWhy}.` : p.cls === 'C' ? `It is your call because ${p.classWhy}.` : '';
  const box = `background:${sq(t) ? '#141417' : t.paper};border:1px solid ${p.cls === 'C' ? t.accent : sq(t) ? '#34343B' : t.line};box-shadow:${t.paperShadow};border-radius:${rad(t)};padding:14px 16px;display:flex;flex-direction:column;gap:9px;${rot(t, i % 2 ? 1 : -1)}`;
  return `<section${fl(p.id)} aria-labelledby="${id}" style="${box}">
<p style="margin:0;${label(t, `color:${p.cls === 'info' ? t.muted : t.accentText}`)}">${CLS[p.cls]}</p>
<h3 id="${id}" tabindex="-1" style="margin:0;${t.head};font-size:17px;line-height:1.2;color:${t.ink}">${esc(p.title)}</h3>
<p style="margin:0;${t.hand};font-size:${sq(t) ? '13.5px' : '17.5px'};line-height:1.35;color:${t.ink}">${esc(p.text)}</p>
${diff.length ? `<div style="font-family:${t.mono};font-size:12px;line-height:1.6;padding:8px 10px;background:${t.sunk};color:${t.ink};border-radius:${rad(t, '0', '4px')}">${diff.map((l) => `<div>${esc(l)}</div>`).join('')}</div>` : ''}
${reason ? `<p style="margin:0;font-size:12.5px;line-height:1.4;color:${t.muted}">${esc(reason)}</p>` : ''}
${p.updated ? `<p style="margin:0;font-size:12.5px;color:${t.muted}">Updated: the plan changed after this was first suggested, so it was worked out again.</p>` : ''}
<div style="display:flex;gap:6px;flex-wrap:wrap">
${p.ops.length ? `<button type="button" data-action="accept" data-pid="${p.id}" data-alt="-1" data-key="acc-${esc(p.dedupe)}" style="${small(t, 'btn')}">${esc(p.accept || 'Accept')}</button>` : ''}
${p.alternatives.map((a, k) => `<button type="button" data-action="accept" data-pid="${p.id}" data-alt="${k}" data-key="alt-${esc(p.dedupe)}-${k}" style="${small(t, 'btnGhost')}">${esc(a.label)}</button>`).join('')}
<button type="button" data-action="dismiss" data-pid="${p.id}" data-key="dis-${esc(p.dedupe)}" style="${small(t, 'btnGhost')}">${p.ops.length ? 'Not now' : 'Understood'}</button>
</div>
<details data-why="${esc(p.dedupe)}"${ui.openWhy.has(p.dedupe) ? ' open' : ''} style="border-top:1px solid ${t.hair};padding-top:4px">
<summary style="cursor:pointer;font-size:13.5px;font-weight:600;color:${t.ink};min-height:36px;display:flex;align-items:center;gap:6px">${icon('why', 16)} Why?</summary>
<dl style="margin:4px 0 0">${p.why.map(([k, v]) => `<div style="display:grid;grid-template-columns:84px minmax(0,1fr);gap:8px;padding:5px 0;border-top:1px solid ${t.hair}"><dt style="font-family:${t.mono};font-size:11px;color:${t.muted};padding-top:2px">${esc(k.toUpperCase())}</dt><dd style="margin:0;font-size:12.5px;line-height:1.4;color:${t.ink}">${esc(v)}</dd></div>`).join('')}</dl>
</details>
</section>`;
}

function notes(t, cols = 'repeat(auto-fit,minmax(250px,1fr))') {
  const ps = [...st.proposals].sort((a, b) => RANKS[b.cls] - RANKS[a.cls]);
  const head = `<h2 id="w-h" tabindex="-1" style="margin:0;${onDesk(t, label(t))}">Waiting for you${ps.length ? ` · ${ps.length}` : ''}</h2>`;
  if (!ps.length) {
    return `<section aria-labelledby="w-h" style="display:flex;flex-direction:column;gap:8px">${head}<p style="margin:0;${paper(t, 'padding:12px 14px')};font-size:13.5px;color:${t.muted}">Nothing right now. When the plan needs you, a note appears here with its reasons.</p></section>`;
  }
  return `<section aria-labelledby="w-h" style="display:flex;flex-direction:column;gap:10px">${head}<div style="display:grid;grid-template-columns:${cols};gap:16px">${ps.map((p, i) => note(t, p, i)).join('')}</div></section>`;
}

// ------------------------------------------------------------------ timer, receipt, changes, world, week, quick log

function timerCard(t, size, phone) {
  const x = E.nextSession(st);
  const ask = E.unconfirmed(st);
  if (!x) {
    return `<section aria-labelledby="tm-h" style="${paper(t, 'padding:16px')}${rot(t, -0.8)}"><h2 id="tm-h" style="margin:0;${label(t)}">Next</h2><p style="margin:6px 0 0;font-size:14px;color:${t.ink}">${ask.length ? 'Nothing else is planned. One session above is waiting for a yes or no.' : 'Nothing else is planned for today.'}</p></section>`;
  }
  const liveNow = x.start <= st.now.min;
  const delta = liveNow ? E.endOf(x) - st.now.min : x.start - st.now.min;
  const frac = liveNow ? 1 - delta / (x.actual ?? x.dur) : Math.max(0, 1 - delta / 60);
  const deg = Math.round(Math.min(1, Math.max(0, frac)) * 360);
  const inner = Math.round(size * 0.7);
  const big = delta >= 100 ? short(delta) : String(delta);
  const dial = `<div aria-hidden="true" style="position:relative;flex:none;width:${size}px;height:${size}px;border-radius:50%;background:${t.dial};border:1px solid ${sq(t) ? '#3A3A42' : '#111'};box-shadow:${t.paperShadow};display:flex;align-items:center;justify-content:center">
<div style="position:absolute;inset:7px;border-radius:50%;background:conic-gradient(${t.accent} 0 ${deg}deg,transparent ${deg}deg 360deg)"></div>
<div style="position:absolute;inset:7px;border-radius:50%;background:repeating-conic-gradient(from 0deg,${t.dialInk} 0 1.2deg,transparent 1.2deg 7.5deg);opacity:.5"></div>
<div style="position:relative;width:${inner}px;height:${inner}px;border-radius:50%;background:${sq(t) ? '#0E0F11' : t.paper};border:1px solid ${sq(t) ? '#3A3A42' : '#111'};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px">
<span style="${t.num};font-size:${Math.round(size * (big.length > 3 ? 0.14 : 0.19))}px;line-height:1;color:${t.ink}">${big}</span>
<span style="font-family:${t.mono};font-size:9px;line-height:1.15;letter-spacing:.06em;text-align:center;color:${t.muted}">MIN<br>${liveNow ? 'LEFT' : 'TO GO'}</span></div></div>`;
  return `<section${fl(x.id)} aria-labelledby="tm-h" style="${paper(t, `padding:14px;display:flex;gap:14px;align-items:center;flex-wrap:${phone ? 'nowrap' : 'wrap'}`)}${rot(t, -0.8)}">
${dial}
<div style="display:flex;flex-direction:column;gap:5px;min-width:0;flex:1 1 130px">
<h2 id="tm-h" style="margin:0;${label(t, `color:${t.accentText}`)}">${liveNow ? 'Now' : 'Next'} · ${hhmm(x.start)}</h2>
<p style="margin:0;${t.head};font-size:20px;line-height:1.15;color:${t.ink}">${esc(nameOf(x))}</p>
<p style="margin:0;font-size:13px;color:${t.muted}">${esc(what(x))} · ${x.dur} min<span class="sr">. ${liveNow ? `${delta} minutes left` : `Starts in ${delta} minutes`}.</span></p>
<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px"><button type="button" data-action="done" data-id="${x.id}" data-key="tdone-${x.id}" style="${small(t, 'btnAccent', 'min-height:40px')}">${icon('check', 15)} Mark done</button><button type="button" data-action="missed" data-id="${x.id}" data-key="tcant-${x.id}" style="${small(t, 'btnGhost', 'min-height:40px')}">Can’t do it</button></div>
</div></section>`;
}

function receiptCard(t) {
  const r = E.receipt(st);
  const row = (a, b) => `<div style="display:flex;justify-content:space-between;gap:8px"><span>${a}</span><span style="flex:none;white-space:nowrap">${b}</span></div>`;
  const rule = `<div style="border-top:1px dashed ${t.dark ? '#4A4A52' : '#9A978E'};margin:8px 0"></div>`;
  const zig = sq(t) ? '' : `<div aria-hidden="true" style="height:10px;background:linear-gradient(135deg,${t.paper} 5px,transparent 0) 0 0/10px 10px repeat-x,linear-gradient(-135deg,${t.paper} 5px,transparent 0) 0 0/10px 10px repeat-x"></div>`;
  const up = (s) => esc(String(s).toUpperCase());
  const rcpt = (m) => (m < 60 ? `${m} MIN` : `${Math.floor(m / 60)}H${String(m % 60).padStart(2, '0')}`);
  return `<section aria-labelledby="rc-h" style="${rot(t, -1)}">
<div style="background:${t.paper};${sq(t) ? `border:${t.paperEdge};border-radius:4px;` : 'border:1px solid #CFCBC1;border-bottom:0;'}padding:16px 16px 10px;font-family:${t.mono};font-size:12px;line-height:1.55;color:${t.ink}">
<h2 id="rc-h" style="margin:0;text-align:center;font-family:${t.mono};font-size:13px;font-weight:600;letter-spacing:.14em">TODAY SO FAR</h2>
<p style="margin:2px 0 0;text-align:center;color:${t.muted}">${up(st.dates[st.now.day])} 2026 · ${hhmm(st.now.min)}</p>
${rule}${r.lines.length ? r.lines.map((l) => row(up(`${l.name} · ${l.what}`), `${l.minutes} MIN${l.logged ? ' · LOG' : ''}`)).join('') : row('NOTHING YET', '')}${rule}
${row('SESSIONS', `${r.done} OF ${r.planned}`)}${row('TIME', `${rcpt(r.minutes)} OF ${rcpt(r.plannedMinutes)}`)}${row('THIS WEEK', rcpt(r.week))}${rule}
<p style="margin:0;text-align:center">NOTHING IN YOUR WORLD<br>IS EVER TAKEN AWAY.</p>
</div>${zig}</section>`;
}

function changesCard(t, max = 6) {
  const revs = st.revisions.slice(0, max);
  const kind = (r) => (r.isUndo ? 'UNDO' : r.by === 'automatic' ? 'DONE FOR YOU' : r.by === 'you accepted' ? 'YOU ACCEPTED' : 'YOU');
  const why = (r) => {
    if (r.isUndo) return 'You pressed undo.';
    if (r.by === 'automatic') return `${r.cause}. Done for you, because ${r.why}.`;
    if (r.by === 'you accepted') return `${r.cause}. You chose this${r.cls === 'C' ? `; it was your call because ${r.why}` : ''}.`;
    return r.cause;
  };
  const items = revs.map((r) => `<li${fl(r.id)} style="padding:10px 0;border-top:1px solid ${t.hair};display:flex;flex-direction:column;gap:3px">
<div style="display:flex;justify-content:space-between;gap:8px;font-family:${t.mono};font-size:11px;color:${t.muted}"><span>Today ${hhmm(r.at)}</span><span>${kind(r)}</span></div>
<p style="margin:0;font-size:14px;font-weight:600;color:${r.undone ? t.muted : t.ink}">${esc(r.title)}${r.undone ? ' <span style="font-weight:400">· undone</span>' : ''}</p>
<p style="margin:0;font-size:12.5px;line-height:1.4;color:${t.muted}">${esc(why(r))}</p>
${!r.undone && !r.isUndo ? `<div style="margin-top:3px"><button type="button" data-action="undo" data-rev="${r.id}" data-key="undo-${r.id}" style="${tiny(t, 'btnGhost')}">${icon('undo', 14)} Undo</button></div>` : ''}
</li>`).join('');
  return `<section aria-labelledby="ch-h" style="${paper(t, 'padding:14px 16px')}">
<h2 id="ch-h" style="margin:0 0 4px;${label(t)}">What changed, and why</h2>
${items ? `<ul style="margin:0;padding:0;list-style:none">${items}</ul>${st.revisions.length > max ? `<p style="margin:8px 0 0;font-size:12px;color:${t.muted}">${st.revisions.length - max} earlier changes are in Plan → Changes.</p>` : ''}` : `<p style="margin:6px 0 0;font-size:13px;line-height:1.45;color:${t.muted}">Nothing has changed today. When something moves, it is listed here with its reason and an undo.</p>`}
</section>`;
}

function worldCard(t, imgH) {
  const rows = st.pursuits.map((p) => {
    const m = step(p.id);
    const isNew = ui.newLevel === p.id;
    return `<li${isNew ? ' class="flash"' : ''} style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 10px;padding:4px 0;border-bottom:1px solid ${t.hair};${isNew ? `background:${t.high};` : ''}"><span>${swatch(t, p.id)} ${esc(p.name)} · ${m.name}${isNew ? ` <strong style="color:${t.accentText}">new</strong>` : ''}</span><span style="margin-left:auto;color:${t.muted};white-space:nowrap">${m.next ? `${mins(m.toNext)} to ${m.next.toLowerCase()}` : 'top step'}</span></li>`;
  }).join('');
  return `<section aria-labelledby="wd-h" style="${paper(t, 'padding:10px;display:flex;flex-direction:column;gap:10px')}${rot(t, 1)}">
<div style="height:${imgH}px;overflow:hidden;background:${t.worldBg};border:1px solid ${t.line}"><img src="assets/${t.dark ? 'world-lamplight-box' : 'world-maquette-box'}.jpg" alt="Mira’s world in miniature: six quarters around her room, each built in the material it has earned." style="width:100%;height:100%;object-fit:cover;display:block"></div>
<div style="padding:0 4px 4px">
<h2 id="wd-h" style="margin:0 0 6px;${label(t)}">Your world · materials</h2>
<ul style="list-style:none;margin:0;padding:0;font-size:12.5px;line-height:1.4;color:${t.ink}">${rows}</ul>
<p style="margin:8px 0 0;font-size:11.5px;line-height:1.4;color:${t.muted}">The picture is the World spike’s render of this example; the list is live. Logged sessions count at a quarter. Levels never go down.</p>
</div></section>`;
}

function chip(t, it) {
  const p = E.pursuit(st, it.pursuit);
  const nm = it.title && it.title !== 'Extra match' ? it.title : p.name;
  const k = it.kind;
  const dashed = k === 'missed' || k === 'skipped' || k === 'suggested';
  const border = k === 'suggested' ? `1.5px dashed ${t.accent}` : dashed ? `1px dashed ${t.muted}` : `1px solid ${t.line}`;
  const tag = k === 'suggested' ? 'suggested' : k === 'missed' ? 'didn’t happen' : k === 'skipped' ? 'left out' : it.carried ? 'make-up' : it.logged ? 'logged' : it.title === 'Extra match' ? 'extra match' : '';
  return `<li${fl(it.id)} style="list-style:none;display:flex;flex-direction:column;padding:3px 6px;font-size:11.5px;line-height:1.25;border:${border};border-radius:${rad(t, '0', '4px')};background:${it.fixed && k !== 'suggested' ? `${hatch(t)},${t.surface}` : k === 'suggested' || dashed ? 'transparent' : t.surface};box-shadow:inset 3px 0 0 ${t.ladder[step(it.pursuit).lvl]};color:${k === 'suggested' ? t.accentText : t.ink};opacity:${k === 'done' || dashed && k !== 'suggested' ? '.62' : '1'}">
<span><span style="font-family:${t.mono}">${hhmm(it.start)}</span> ${esc(nm)}${k === 'done' ? ' ✓' : ''}</span>${tag ? `<span style="font-size:10.5px;color:${k === 'suggested' ? t.accentText : t.muted}">${tag}</span>` : ''}</li>`;
}

function weekStrip(t, phone) {
  const days = E.weekView(st);
  const bar = (d) => {
    const pct = Math.min(100, Math.round((d.load / d.cap) * 100));
    const over = d.load > d.cap;
    return `<div role="img" aria-label="${mins(d.load)} planned of a ${mins(d.cap)} limit${over ? ', over the limit' : ''}" style="margin-top:6px;height:5px;background:${t.sunk}"><div style="width:${pct}%;height:100%;background:${over || pct > 90 ? t.accent : t.dark ? '#8B8A86' : t.ink}"></div></div>
<p style="margin:3px 0 0;font-family:${t.mono};font-size:10.5px;color:${over ? t.accentText : t.muted}">${short(d.load)} / ${short(d.cap)}${over ? ' · over' : ''}</p>`;
  };
  if (phone) {
    return `<section aria-labelledby="wk-h" style="${paper(t, 'padding:14px')}">
<h2 id="wk-h" style="margin:0 0 4px;${label(t)}">This week</h2>
<ul style="margin:0 -14px;padding:0;list-style:none">${days.map((d) => `<li style="padding:10px 14px;border-top:1px solid ${t.hair};${d.today ? `background:${t.high};` : ''}${d.past ? 'opacity:.75;' : ''}">
<strong style="font-size:14px">${d.date}${d.today ? ' · today' : ''}</strong>${bar(d)}
<ul style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0;padding:0">${d.items.map((it) => chip(t, it)).join('')}</ul></li>`).join('')}</ul></section>`;
  }
  return `<section aria-labelledby="wk-h" style="${paper(t, 'padding:14px 14px 16px')}">
<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline"><h2 id="wk-h" style="margin:0;${label(t)}">This week · 30 Nov – 6 Dec</h2><p style="margin:0;font-size:12px;color:${t.muted}">Limits keep 8 h of sleep, a 20% buffer and one lighter day.</p></div>
<div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin-top:10px">${days.map((d) => `<div style="padding:6px 5px 8px;${d.today ? `background:${t.high};` : ''}${d.past ? 'opacity:.75;' : ''}border-top:1px solid ${t.line}">
<p style="margin:0;font-size:12.5px;font-weight:600;color:${t.ink}">${d.date.replace(/ (Nov|Dec)$/, '')}${d.today ? ' · today' : ''}</p>${bar(d)}
<ul style="display:flex;flex-direction:column;gap:4px;margin:8px 0 0;padding:0">${d.items.map((it) => chip(t, it)).join('')}</ul></div>`).join('')}</div>
</section>`;
}

function quickLogForm(t) {
  const f = `${t.input};border-radius:${rad(t, '0', '6px')};height:40px;padding:0 10px;font:16px ${t.body}`;
  const opts = st.pursuits.map((p) => `<option value="${p.id}"${ui.draft.p === p.id ? ' selected' : ''}>${esc(p.name)}</option>`).join('');
  return `<form data-form="log" aria-labelledby="ql-h" style="${paper(t, 'padding:14px 16px;display:flex;flex-direction:column;gap:10px')}${rot(t, 0.8)}">
<h2 id="ql-h" style="margin:0;${label(t)}">Quick log</h2>
<div style="display:flex;flex-direction:column;gap:8px;font-size:14px;color:${t.ink}">
<div style="display:flex;gap:8px;align-items:center"><label for="ql-what" style="flex:none;width:36px">I did</label><input id="ql-what" name="what" maxlength="40" autocomplete="off" value="${esc(ui.draft.what)}" placeholder="keepy-ups" style="${f};flex:1;min-width:0"></div>
<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><label for="ql-p" class="sr">Which interest</label><select id="ql-p" name="p" style="${f};flex:1 1 120px;min-width:0">${opts}</select>
<span style="display:inline-flex;gap:8px;align-items:center;flex:none"><label for="ql-min">for</label><input id="ql-min" name="min" inputmode="numeric" pattern="[0-9]*" maxlength="3" value="${esc(ui.draft.min)}" placeholder="20" style="${f};width:60px"><span>min</span></span></div>
</div>
<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button type="submit" data-key="log-submit" style="${btn(t, 'btnGhost', 'min-height:40px')}">Log it</button><span style="font-size:12px;color:${t.muted}">Counts at a quarter towards your world.</span></div>
</form>`;
}

function soFarStrip(t) {
  const r = E.receipt(st);
  const x = E.nextSession(st) || E.todaySessions(st).find((y) => y.pursuit === 'chem');
  const m = step(x.pursuit);
  return `<section aria-labelledby="sf-h" style="${paper(t, 'padding:12px 14px;display:flex;align-items:center;gap:12px')}">
<span aria-hidden="true" style="flex:none;width:28px;height:40px;background:${t.ladder[m.lvl]};border:1px solid ${t.line}"></span>
<div><h2 id="sf-h" style="margin:0;${label(t)}">Today so far</h2>
<p style="margin:2px 0 0;font-size:13.5px;line-height:1.35;color:${t.ink}">${r.done} of ${r.planned} sessions · ${mins(r.minutes)} of ${mins(r.plannedMinutes)}<br><span style="color:${t.muted}">${esc(nameOf(x))}: ${m.next ? `${mins(m.toNext)} to ${m.next.toLowerCase()}` : 'top step'}</span></p></div></section>`;
}

// ------------------------------------------------------------------ compositions

function deskView(t, wide) {
  const side = wide
    ? `${notes(t, 'repeat(auto-fit,minmax(300px,1fr))')}${timerCard(t, 104, false)}
<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;align-items:start">
<div style="display:flex;flex-direction:column;gap:20px">${receiptCard(t)}${changesCard(t)}</div>
<div style="display:flex;flex-direction:column;gap:20px">${worldCard(t, 170)}${quickLogForm(t)}</div>
</div>`
    : `${notes(t, 'minmax(0,1fr)')}${timerCard(t, 96, false)}${worldCard(t, 180)}${receiptCard(t)}${changesCard(t)}${quickLogForm(t)}`;
  return `<main data-mode="${ui.mode}" style="${t.desk};min-height:100%;padding:24px 36px 48px;font-family:${t.body};color:${t.ink};overflow:clip">
<div style="max-width:1368px;margin:0 auto;display:flex;flex-direction:column;gap:20px">
${header(t, false)}
<div style="display:grid;grid-template-columns:${wide ? 'minmax(0,7fr) minmax(0,5fr)' : 'minmax(0,1fr) 340px'};gap:26px;align-items:start">
<div style="display:flex;flex-direction:column;gap:24px">${planner(t, 'desk')}${weekStrip(t, false)}</div>
<div style="display:flex;flex-direction:column;gap:22px;padding-top:8px">
${side}
</div></div></div></main>`;
}

function tabletView(t) {
  return `<main data-mode="${ui.mode}" style="${t.desk};padding:20px 20px 40px;font-family:${t.body};color:${t.ink};overflow:clip">
<div style="display:flex;flex-direction:column;gap:20px">
${header(t, false)}
${planner(t, 'tablet')}
${notes(t)}
<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start">
<div style="display:flex;flex-direction:column;gap:18px">${timerCard(t, 104, false)}${receiptCard(t)}</div>
<div style="display:flex;flex-direction:column;gap:18px">${worldCard(t, 200)}${quickLogForm(t)}</div>
</div>
${changesCard(t)}
${weekStrip(t, false)}
</div></main>`;
}

function phoneView(t) {
  return `<main data-mode="${ui.mode}" style="${t.desk};padding-bottom:28px;font-family:${t.body};color:${t.ink};overflow:clip">
${tabs(t, true)}
<div style="padding:12px 12px 0;display:flex;flex-direction:column;gap:16px">
${header(t, true)}
<section aria-labelledby="greet" style="${paper(t, 'padding:20px 16px')}">${greeting(t, true)}</section>
${soFarStrip(t)}
${timerCard(t, 96, true)}
${notes(t, 'minmax(0,1fr)')}
<section aria-labelledby="tlp-h" style="${paper(t, 'padding:16px 12px')}">
<h2 id="tlp-h" style="margin:0 0 6px;${label(t)}">Today</h2>
${agenda(t, true)}
<p style="margin:12px 0 0;padding-top:6px;border-top:2px solid ${t.line};font-family:${t.mono};font-size:11px;color:${t.muted}">22:30 · lights out · 8 h of sleep is protected</p>
</section>
${changesCard(t, 4)}
${weekStrip(t, true)}
${worldCard(t, 200)}
${quickLogForm(t)}
</div></main>`;
}

// ------------------------------------------------------------------ prototype controls (outside the product)

const SCENARIOS = [
  { id: 'finish', name: 'Finish Chemistry', text: 'Clock to 18:15; marks the 17:30 set done. Watch the Chemistry swatch.', ok: () => E.isOpen(E.sessionById(st, 'c4')) },
  { id: 'miss', name: 'Chemistry didn’t happen', text: 'Clock to 18:20. It is exam preparation, so the make-up is your call (C).', ok: () => E.isOpen(E.sessionById(st, 'c4')) },
  { id: 'overrun', name: 'Maths runs 30 min over', text: 'Clock to the end of Maths. A small shift on the same evening is done for you (A), with undo.', ok: () => { const x = E.sessionById(st, 'm4'); return E.isOpen(x) && x.actual == null; } },
  { id: 'match', name: 'Extra match, Sat 15:00–17:00', text: 'It clashes with Drawing and Maths on a Saturday that is already full (C).', ok: () => !st.commitments.some((c) => c.title === EXTRA_MATCH.title) },
  { id: 'wiped', name: '“I’m wiped out”', text: 'A lighter evening, suggested (B). Exam preparation stays where it is.', ok: () => { const s = structuredClone(st); return !!E.onLowEnergy(s).proposal; } },
  { id: 'clock', name: 'Clock +30 min', text: 'Sessions that should have ended ask whether they happened. The plan never assumes.', ok: () => st.now.min + 30 <= st.days[st.now.day].bed },
];

function renderPanel() {
  const waiting = st.proposals.length;
  const changes = st.revisions.length;
  const open = panel.querySelector('details')?.open ?? matchMedia('(min-width:700px)').matches; // folded on phones, so the product comes first
  panel.innerHTML = `<details${open ? ' open' : ''}><summary>Make something happen</summary>
<div class="pbody"><div><p>Each button plays one event through the plan engine, which repairs the plan instead of rebuilding it. No AI is involved: every sentence comes from a template.</p>
<ul class="scn">${SCENARIOS.map((s) => { const ok = s.ok(); return `<li><button type="button" data-scn="${s.id}"${ok ? '' : ' disabled'} aria-describedby="scn-${s.id}">${s.name}</button><span id="scn-${s.id}">${ok ? s.text : 'Not available in this run any more. Start again to replay it.'}</span></li>`; }).join('')}</ul></div>
<div><p class="status">Plan version ${st.version} · ${changes} change${changes === 1 ? '' : 's'} · ${waiting} waiting</p>
<dl class="legend"><dt>A</dt><dd>Small and reversible: done for you, listed with an undo.</dd><dt>B</dt><dd>Moves time to another day or adds time: suggested.</dd><dt>C</dt><dd>Touches exam preparation, a fixed item or a limit, or leaves something out: your call.</dd></dl>
<button type="button" class="ghost" data-scn="reset">Start again</button>
<p>Also try: the checkboxes and “Can’t”, “Why?” on any note, Undo, the quick log, and Desk / Squared away.</p></div></div>
</details>`;
}

// ------------------------------------------------------------------ render

// wide: the full Flat-lay (two side columns); desk: one side column; then tablet and phone.
function layoutFor(w) { return w >= 1380 ? 'wide' : w >= 1180 ? 'desk' : w >= 700 ? 'tablet' : 'phone'; }

function render() {
  const t = T();
  const key = document.activeElement?.closest?.('[data-key]')?.dataset.key;
  frame.innerHTML = ui.layout === 'wide' || ui.layout === 'desk' ? deskView(t, ui.layout === 'wide') : ui.layout === 'tablet' ? tabletView(t) : phoneView(t);
  frame.style.setProperty('--flash', t.accent);
  renderToast(t);
  renderPanel();
  for (const b of document.querySelectorAll('#widths button')) b.setAttribute('aria-pressed', String(b.dataset.w === ui.width));
  const target = (key && frame.querySelector(`[data-key="${CSS.escape(key)}"]`)) || (ui.focusAfter && document.querySelector(ui.focusAfter));
  if (target && (key || ui.focusAfter)) target.focus({ preventScroll: !ui.focusAfter });
  ui.focusAfter = null;
  ui.flash = new Set();
}

function renderToast(t) {
  if (!ui.toast) { toastHost.innerHTML = ''; return; }
  const ink = t.dark ? '#0B0B0D' : '#FFFFFF';
  toastHost.innerHTML = `<div class="toast${sq(t) ? ' squared' : ''}" role="region" aria-label="Last change"><div style="display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 10px 10px 16px;background:${t.ink};color:${ink};border-radius:${rad(t, '0', '8px')};box-shadow:0 10px 30px -10px rgba(0,0,0,.45);font:14px/1.4 ${t.body}">
<span id="toast-text" tabindex="-1">${esc(ui.toast.text)}</span><span style="display:flex;gap:6px;flex:none">
${ui.toast.revId ? `<button type="button" data-action="undo" data-rev="${ui.toast.revId}" style="min-height:36px;padding:0 12px;border:1px solid ${ink};background:transparent;color:${ink};font-weight:600">Undo</button>` : ''}
<button type="button" data-action="closetoast" aria-label="Close" style="min-height:36px;min-width:36px;border:0;background:transparent;color:${ink};font-size:18px">×</button></span></div></div>`;
}

function say(text, revId = null) {
  ui.toast = { text, revId };
  live.textContent = '';
  setTimeout(() => { live.textContent = text; }, 30);
}

// ------------------------------------------------------------------ actions

const levels = () => Object.fromEntries(st.pursuits.map((p) => [p.id, step(p.id).lvl]));

function afterCommit(before) {
  const now = levels();
  const up = Object.keys(now).find((k) => now[k] > before[k]);
  ui.newLevel = up || ui.newLevel;
  const rev = st.revisions[0];
  if (rev) { ui.flash.add(rev.id); for (const op of rev.ops) ui.flash.add(op.id ?? op.session?.id ?? op.commitment?.id); }
  for (const p of st.proposals) ui.flash.add(p.id);
  return up ? ` The ${E.pursuit(st, up).name} quarter is ${step(up).name.toLowerCase()} now.` : '';
}

function markDone(id) {
  const before = levels();
  const rev = E.onCompleted(st, id);
  if (!rev) return;
  say(`${rev.title}.${afterCommit(before)}`, rev.id);
}

function markMissed(id) {
  const before = levels();
  const { applied, proposal } = E.onMissed(st, id);
  if (!applied) return;
  afterCommit(before);
  say(proposal ? `Noted. A note about a make-up is waiting for you.` : 'Noted.', applied.id);
  if (proposal) ui.focusAfter = '#w-h';
}

const actions = {
  mode: (el) => { ui.mode = el.dataset.mode; store.set('pw-today-mode', ui.mode); },
  done: (el) => markDone(el.dataset.id),
  missed: (el) => markMissed(el.dataset.id),
  accept: (el) => {
    const before = levels();
    const r = E.accept(st, el.dataset.pid, Number(el.dataset.alt));
    if (!r.ok) { say(r.reason === 'stale' ? 'The plan changed under that note, so it was checked again.' : 'That note has gone.'); ui.focusAfter = '#w-h'; return; }
    say(`${r.rev.title}.${afterCommit(before)}`, r.rev.id);
    ui.focusAfter = '#toast-text';
  },
  dismiss: (el) => { E.dismiss(st, el.dataset.pid); say('Left as it is. Nothing was changed.'); ui.focusAfter = '#w-h'; },
  undo: (el) => {
    const r = E.undo(st, el.dataset.rev);
    if (!r.ok) { say(r.reason); return; }
    afterCommit(levels());
    say(`Undone.${r.warnings.length ? ` ${r.warnings.join(' ')}` : ''}`);
    ui.focusAfter = '#toast-text';
  },
  closetoast: () => { ui.toast = null; },
  elsewhere: () => say('World, Plan, Practice and Settings are on the design boards. This prototype is Today.'),
};

const scenarios = {
  finish: () => { E.setClock(st, E.endOf(E.sessionById(st, 'c4'))); markDone('c4'); },
  miss: () => { E.setClock(st, E.endOf(E.sessionById(st, 'c4')) + 5); markMissed('c4'); },
  overrun: () => {
    const before = levels();
    E.setClock(st, E.endOf(E.sessionById(st, 'm4')));
    const { applied, proposal } = E.onOverran(st, 'm4', 30);
    afterCommit(before);
    say(proposal ? `Maths ran over. A note is waiting for you.` : `Done for you: ${applied.title}.`, applied?.id);
  },
  match: () => {
    const before = levels();
    const { applied, proposal } = E.onCommitment(st, EXTRA_MATCH);
    afterCommit(before);
    say(`Extra match added.${proposal ? ' It clashes with your plan, so a note is waiting for you.' : ''}`, applied.id);
    if (proposal) ui.focusAfter = '#w-h';
  },
  wiped: () => { const { proposal } = E.onLowEnergy(st); if (proposal) { ui.flash.add(proposal.id); say('A lighter evening is waiting for you to look at.'); ui.focusAfter = '#w-h'; } },
  clock: () => { E.setClock(st, st.now.min + 30); const a = E.unconfirmed(st); say(`Clock moved to ${hhmm(st.now.min)}.${a.length ? ` Did ${E.pursuit(st, a[0].pursuit).name} happen? It asks, it never assumes.` : ''}`); },
  reset: () => { st = E.createState(SEED); ui.newLevel = null; ui.openWhy.clear(); ui.draft = { what: '', p: 'foot', min: '' }; say('Back to Friday 17:20, as it started.'); },
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action],[data-scn],#widths button');
  if (!el) return;
  if (el.matches('#widths button')) {
    ui.width = el.dataset.w;
    store.set('pw-today-width', ui.width);
    frame.dataset.w = ui.width;
    return; // the resize observer re-renders when the layout changes
  }
  e.preventDefault();
  if (el.dataset.scn) scenarios[el.dataset.scn]();
  else actions[el.dataset.action]?.(el);
  render();
});

document.addEventListener('toggle', (e) => {
  const d = e.target;
  if (d.dataset?.why) { if (d.open) ui.openWhy.add(d.dataset.why); else ui.openWhy.delete(d.dataset.why); }
}, true);

frame.addEventListener('input', (e) => {
  const f = e.target.form;
  if (f?.dataset.form === 'log') ui.draft = { what: f.what.value, p: f.p.value, min: f.min.value };
});
frame.addEventListener('change', (e) => {
  const f = e.target.form;
  if (f?.dataset.form === 'log') ui.draft = { what: f.what.value, p: f.p.value, min: f.min.value };
});
frame.addEventListener('submit', (e) => {
  const f = e.target;
  if (f.dataset.form !== 'log') return;
  e.preventDefault();
  const n = Number(f.min.value);
  if (!Number.isFinite(n) || n < 1) { say('How many minutes? A number from 1 to 240.'); ui.focusAfter = '#ql-min'; render(); return; }
  const before = levels();
  const rev = E.quickLog(st, f.p.value, n, f.what.value);
  ui.draft = { what: '', p: f.p.value, min: '' };
  say(`${rev.title}.${afterCommit(before)}`, rev.id);
  render();
});

frame.dataset.w = ui.width;
new ResizeObserver(() => {
  const next = layoutFor(frame.clientWidth);
  if (next !== ui.layout || !frame.firstElementChild || frame.firstElementChild.tagName === 'NOSCRIPT') { ui.layout = next; render(); }
}).observe(frame);
ui.layout = layoutFor(frame.clientWidth);
render();
