// World, Plan and Practice.
import { DAY, PROPOSAL, label, btn, paper, icon, appBar, phoneTabs, pursuitColor } from './parts.mjs';

// ------------------------------------------------------------------ World

const DIMENSIONS = [
  ['Material', 'Practice time turns a floor from card to marble.'],
  ['Details', 'Each skill with evidence adds a piece.'],
  ['Lanterns', 'One for each of the last 12 weeks you showed up.'],
  ['Landmarks', 'Milestones. Permanent.'],
  ['Frontier', 'Open plots for whatever you take up next.'],
];

function plaque(t, compact = false) {
  const row = (k, v) => `<div style="display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-top:1px solid ${t.hair}"><dt style="color:${t.muted}">${k}</dt><dd style="margin:0;text-align:right;color:${t.ink}">${v}</dd></div>`;
  return `<section aria-labelledby="plq-${t.id}${compact ? 'p' : ''}" style="${t.card};border-radius:${t.r};padding:18px 18px 16px;display:flex;flex-direction:column;gap:10px;font-size:13.5px">
<div style="display:flex;justify-content:space-between;align-items:center"><p style="margin:0;${label(t)}">Quarter</p><button type="button" aria-label="Close" style="${btn(t, 'btnGhost', 'min-height:32px;min-width:32px;padding:0;font-size:16px')}">×</button></div>
<h2 id="plq-${t.id}${compact ? 'p' : ''}" style="margin:0;${t.head};font-size:24px;color:${t.ink}">Chemistry</h2>
<div style="display:flex;gap:10px;align-items:center"><span aria-hidden="true" style="width:36px;height:36px;background:${t.ladder[4]};border:1px solid ${t.line};border-radius:${t.id === 'B' ? '6px' : '0'}"></span><div><p style="margin:0;font-weight:600;color:${t.ink}">Walnut floor</p><p style="margin:0;color:${t.muted};font-size:12.5px">31 h 20 m practised · 10 h 40 m to teak</p></div></div>
<div aria-hidden="true" style="height:8px;background:${t.sunk};border:1px solid ${t.line};border-radius:${t.id === 'B' ? '99px' : '0'};overflow:hidden"><div style="width:62%;height:100%;background:${t.ladder[4]}"></div></div>
<dl style="margin:0">${row('Lanterns', '10 of 12 weeks')}${row('Details', '8 skills with evidence')}${compact ? '' : row('Landmarks', 'First 100 questions · 12 Oct<br>Moles, mastered · 19 Nov')}${row('Next', 'Today 17:30 · 45 min')}</dl>
<details ${compact ? '' : 'open '}style="border-top:1px solid ${t.hair};padding-top:8px"><summary style="cursor:pointer;font-weight:600;color:${t.ink}">Why does it look like this?</summary>
<p style="margin:6px 0 0;color:${t.muted};line-height:1.45">From 47 sessions and 412 marked questions since 7 Sep. Logged sessions count at a quarter. Rules v1.2. Nothing here can go back down.</p></details>
</section>`;
}

function journey(t, compact = false) {
  const weeks = Array.from({ length: 14 }, (_, i) => `<span aria-hidden="true" style="flex:1;height:${8 + Math.round(i * 1.6)}px;align-self:flex-end;background:${i === 13 ? t.accent : t.dark ? '#4A4A52' : t.id === 'B' ? '#8DA67E' : '#111111'};opacity:${i === 13 ? 1 : 0.35 + i * 0.04};border-radius:${t.id === 'B' ? '2px' : '0'}"></span>`).join('');
  return `<section aria-labelledby="jr-${t.id}${compact ? 'p' : ''}" style="${t.card};border-radius:${t.r};padding:12px 16px;display:flex;flex-direction:column;gap:8px">
<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
<h2 id="jr-${t.id}${compact ? 'p' : ''}" style="margin:0;${label(t)}">Journey · week 14 of 14</h2>
<div role="group" aria-label="View" style="display:flex;gap:4px">${['World', 'Journey', 'Text'].map((v, i) => `<button type="button" aria-pressed="${i === 0}" style="${btn(t, i === 0 ? 'chipOn' : 'chip', 'min-height:32px;padding:0 10px;font-size:12.5px;font-weight:500')}">${v}</button>`).join('')}</div>
</div>
<div style="display:flex;gap:3px;height:30px">${weeks}</div>
<label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:${t.muted}"><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Scrub through your weeks</span><input type="range" min="1" max="14" value="14" style="width:100%;accent-color:${t.accent}"></label>
<div style="display:flex;justify-content:space-between;font-family:${t.mono};font-size:11px;color:${t.muted}"><span>7 Sep</span><span>Guitar joins · wk 6</span><span>Drawing · wk 12</span><span>Now</span></div>
</section>`;
}

export function worldDesktop(t) {
  const legend = DIMENSIONS.map(([k, v], i) => `<li style="display:flex;gap:10px;padding:8px 0;border-top:${i ? `1px solid ${t.hair}` : '0'}"><span style="${t.num};font-size:13px;color:${t.muted};width:16px">${i + 1}</span><span><strong style="display:block;font-size:13.5px;color:${t.ink}">${k}</strong><span style="font-size:12.5px;color:${t.muted};line-height:1.35">${v}</span></span></li>`).join('');
  return `<div style="min-height:900px;display:flex;flex-direction:column;background:${t.worldBg};font-family:${t.body};color:${t.ink}">
${appBar(t, 'World')}
<main style="position:relative;flex:1;min-height:830px;overflow:hidden">
<img src="${t.world.focus}" alt="Your world, close on the Chemistry quarter: a hall on a walnut floor, ten of twelve lanterns lit, two landmarks, and an orange marker for today's session. Your room sits at the centre." style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
<h1 style="position:absolute;left:32px;top:24px;margin:0;${t.display};font-size:44px;line-height:1;color:${t.ink}">Your world</h1>
<p style="position:absolute;left:32px;top:78px;margin:0;font-size:14px;color:${t.muted}">Built from 14 weeks of real sessions. Drag to turn, tap a quarter.</p>
<section aria-labelledby="lg-${t.id}" style="position:absolute;left:32px;top:126px;width:270px;${t.card};border-radius:${t.r};padding:14px 16px">
<h2 id="lg-${t.id}" style="margin:0 0 4px;${label(t)}">How it grows</h2>
<ol style="margin:0;padding:0;list-style:none">${legend}</ol>
</section>
<div style="position:absolute;right:32px;top:24px;width:340px">${plaque(t)}</div>
<div style="position:absolute;left:32px;right:404px;bottom:24px">${journey(t)}</div>
</main>
</div>`;
}

export function worldPhone(t) {
  return `<main style="width:390px;height:844px;box-sizing:border-box;position:relative;overflow:hidden;background:${t.worldBg};font-family:${t.body};color:${t.ink}">
<div style="background:${t.bg}">${phoneTabs(t, 'World')}</div>
<h1 style="position:absolute;left:16px;top:66px;margin:0;${t.display};font-size:28px;color:${t.ink};z-index:1">Your world</h1>
<img src="${t.world.phone}" alt="Your whole world from above: your room at the centre, six quarters around it, two open plots at the frontier." style="display:block;width:390px;height:560px;object-fit:cover">
<div style="position:absolute;left:0;right:0;bottom:0;padding:12px;display:flex;flex-direction:column;gap:10px;background:${t.worldBg}">
<section aria-labelledby="sheet-${t.id}" style="${t.card};border-radius:${t.id === 'A' ? '0' : '14px'};padding:14px 16px;display:flex;align-items:center;gap:12px">
<span aria-hidden="true" style="flex:none;width:40px;height:40px;background:${t.ladder[4]};border:1px solid ${t.line};border-radius:${t.id === 'B' ? '6px' : '0'}"></span>
<div style="flex:1;min-width:0"><h2 id="sheet-${t.id}" style="margin:0;${t.head};font-size:17px;color:${t.ink}">Chemistry · walnut</h2><p style="margin:2px 0 0;font-size:12.5px;color:${t.muted}">10 h 40 m to teak · 10 of 12 lanterns</p></div>
<a href="#" style="${btn(t, 'btnGhost', 'min-height:40px;padding:0 12px;font-size:13px')}">Open</a>
</section>
${journey(t, true)}
</div>
</main>`;
}

// ------------------------------------------------------------------ Plan

const WEEK = [
  ['Mon', 30, [[17.5, 18.25, 'Chemistry', 'done'], [19, 19.67, 'Maths', 'done'], [20, 20.33, 'Guitar', 'done']], 105, 180],
  ['Tue', 1, [[15.5, 16.75, 'Football', 'fixed-done'], [17.5, 18, 'Physics', 'moved'], [19, 19.75, 'Chemistry', 'done']], 150, 165],
  ['Wed', 2, [[17, 17.67, 'Maths', 'done'], [19.5, 19.83, 'Guitar', 'done'], [20, 20.5, 'Physics', 'done']], 105, 180],
  ['Thu', 3, [[15.5, 16.75, 'Football', 'fixed-done'], [17.5, 18.25, 'Chemistry', 'done'], [19.25, 19.92, 'Maths', 'done']], 160, 165],
  ['Fri', 4, [[7.25, 7.6, 'Physics', 'done'], [15.5, 16.75, 'Football', 'fixed-done'], [17.5, 18.25, 'Chemistry', 'next'], [19.25, 19.92, 'Maths', 'planned'], [20.25, 20.58, 'Guitar', 'planned']], 195, 210],
  ['Sat', 5, [[10, 12, 'Football', 'fixed'], [15, 15.75, 'Drawing', 'planned'], [17, 17.67, 'Maths', 'planned']], 205, 300],
  ['Sun', 6, [[10, 10.5, 'Physics', 'planned'], [11, 11.5, 'Chemistry', 'suggested']], 60, 120],
];

function block(t, [s, e, p, st], top0, px) {
  const top = Math.round((s - top0) * px);
  const h = Math.max(18, Math.round((e - s) * px) - 2);
  const done = st === 'done' || st === 'fixed-done';
  const fixed = st.startsWith('fixed');
  const next = st === 'next';
  const sug = st === 'suggested';
  const moved = st === 'moved';
  const bg = fixed ? `repeating-linear-gradient(45deg,${t.dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.06)'} 0 5px,transparent 5px 10px),${t.surface}` : sug || moved ? 'transparent' : t.surface;
  const border = sug ? `1.5px dashed ${t.accent}` : moved ? `1px dashed ${t.muted}` : `${t.id === 'B' ? '2px' : '1px'} solid ${next ? t.accent : t.line}`;
  const note = sug ? 'suggested' : moved ? 'missed · moved' : next ? 'next' : done ? 'done' : '';
  return `<li style="position:absolute;left:4px;right:4px;top:${top}px;height:${h}px;box-sizing:border-box;list-style:none;padding:3px 6px;background:${bg};border:${border};${next ? `box-shadow:inset 3px 0 0 ${t.accent};` : `box-shadow:inset 3px 0 0 ${pursuitColor(t, p)};`}border-radius:${t.id === 'B' ? '5px' : t.id === 'C' ? '4px' : '0'};overflow:hidden;opacity:${done || moved ? '.7' : '1'};font-size:11.5px;line-height:1.25;color:${t.ink}"><strong style="font-weight:600">${p}</strong>${h > 26 ? `<span style="display:block;color:${sug ? t.accentText : t.muted};font-size:10.5px">${note}</span>` : ''}</li>`;
}

function weekGrid(t) {
  const top0 = 7;
  const px = 34;
  const H = Math.round((22.5 - top0) * px);
  const hours = [];
  for (let h = 8; h <= 22; h += 2) hours.push(`<div aria-hidden="true" style="position:absolute;left:0;right:0;top:${(h - top0) * px}px;border-top:1px solid ${t.hair}"><span style="position:absolute;left:-44px;top:-7px;font-family:${t.mono};font-size:10.5px;color:${t.muted}">${h}:00</span></div>`);
  const cols = WEEK.map(([d, n, items, used, cap], i) => {
    const today = i === 4;
    const school = i < 5 ? `<li aria-label="School, 08:00 to 15:00, fixed" style="position:absolute;left:4px;right:4px;top:${(8 - top0) * px}px;height:${7 * px - 2}px;list-style:none;box-sizing:border-box;background:repeating-linear-gradient(45deg,${t.dark ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.045)'} 0 5px,transparent 5px 10px);border:1px solid ${t.hair};border-radius:${t.id === 'B' ? '5px' : '0'};padding:4px 6px;font-size:11px;color:${t.muted}">School · fixed</li>` : '';
    const pct = Math.min(100, Math.round((used / cap) * 100));
    return `<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px">
<div style="padding:6px 6px 8px;border-bottom:1px solid ${t.line};${today ? `background:${t.high};` : ''}"><p style="margin:0;font-size:13px;font-weight:600;color:${t.ink}">${d} ${n}${today ? ' · today' : ''}</p>
<div aria-label="${used} of ${cap} minutes planned" style="margin-top:6px;height:5px;background:${t.sunk};border-radius:${t.id === 'B' ? '99px' : '0'}"><div style="width:${pct}%;height:100%;background:${pct > 90 ? t.accent : t.dark ? '#8B8A86' : t.ink};border-radius:inherit"></div></div>
<p style="margin:3px 0 0;font-family:${t.mono};font-size:10.5px;color:${t.muted}">${Math.floor(used / 60)} h ${used % 60} / ${Math.floor(cap / 60)} h ${cap % 60 ? cap % 60 : ''}</p></div>
<ol aria-label="${d}" style="position:relative;margin:0;padding:0;height:${H}px;${today ? `background:${t.dark ? 'rgba(255,181,71,.04)' : 'rgba(0,0,0,.02)'};` : ''}">${school}${items.map((it) => block(t, it, top0, px)).join('')}</ol>
</div>`;
  }).join('');
  return `<div style="display:flex;gap:0;padding-left:48px;position:relative">
<div aria-hidden="true" style="position:absolute;left:48px;right:0;top:74px;height:${H}px">${hours.join('')}<div style="position:absolute;left:${(4 / 7) * 100}%;width:${100 / 7}%;top:${Math.round((17 + 20 / 60 - top0) * px)}px;border-top:2px solid ${t.accent}"></div></div>
${cols}
</div>`;
}

function changeItem(t, when, what, why, kind, action) {
  return `<li style="padding:12px 0;border-top:1px solid ${t.hair};display:flex;flex-direction:column;gap:4px">
<div style="display:flex;justify-content:space-between;gap:8px"><span style="font-family:${t.mono};font-size:11px;color:${t.muted}">${when}</span><span style="font-family:${t.mono};font-size:11px;color:${t.muted}">${kind}</span></div>
<p style="margin:0;font-size:14px;font-weight:600;color:${t.ink}">${what}</p>
<p style="margin:0;font-size:13px;line-height:1.4;color:${t.muted}">${why}</p>
${action ? `<div style="margin-top:4px">${action}</div>` : ''}
</li>`;
}

function proposalCard(t, idp = '') {
  const why = PROPOSAL.why.map(([k, v]) => `<div style="display:grid;grid-template-columns:86px 1fr;gap:8px;padding:5px 0;border-top:1px solid ${t.hair}"><dt style="font-family:${t.mono};font-size:11px;color:${t.muted};padding-top:2px">${k.toUpperCase()}</dt><dd style="margin:0;font-size:13px;color:${t.ink}">${v}</dd></div>`).join('');
  return `<section aria-labelledby="prop-${t.id}${idp}" style="${t.card};border-radius:${t.r};border-color:${t.accent};padding:16px;display:flex;flex-direction:column;gap:10px">
<p style="margin:0;${label(t, `color:${t.accentText}`)}">Suggestion · waits for you</p>
<h2 id="prop-${t.id}${idp}" style="margin:0;${t.head};font-size:18px;color:${t.ink}">Add 30 min of Chemistry, Sun 11:00</h2>
<div style="font-family:${t.mono};font-size:12px;line-height:1.6;padding:8px 10px;background:${t.sunk};border-radius:${t.id === 'B' ? '6px' : '0'};color:${t.ink}"><div>+ Sun 11:00–11:30 · Chemistry · ratio questions</div><div style="color:${t.muted}">  Sunday 1 h 20 → 1 h 50 (limit 2 h)</div></div>
<dl style="margin:0">${why}</dl>
<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" style="${btn(t, 'btn')}">Add it</button><button type="button" style="${btn(t, 'btnGhost')}">Not now</button><button type="button" style="${btn(t, 'btnGhost')}">Change time</button></div>
</section>`;
}

export function planDesktop(t) {
  const views = ['Week', 'Day', 'Goals', 'Projects', 'Changes'].map((v, i) => `<a href="#" ${i === 0 ? 'aria-current="page" ' : ''}style="${btn(t, i === 0 ? 'chipOn' : 'chip', 'min-height:36px;padding:0 14px;font-size:13.5px;font-weight:500')}">${v}</a>`).join('');
  const undo = `<button type="button" style="${btn(t, 'btnGhost', 'min-height:34px;padding:0 10px;font-size:13px')}">${icon('undo', 14)} Undo</button>`;
  return `<div style="min-height:1140px;background:${t.bg};font-family:${t.body};color:${t.ink}">
${appBar(t, 'Plan')}
<main style="max-width:1440px;margin:0 auto;box-sizing:border-box;padding:22px 32px 32px;display:flex;flex-direction:column;gap:18px">
<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap">
<div><p style="margin:0;${label(t)}">Week of 30 Nov – 6 Dec</p><h1 style="margin:4px 0 0;${t.display};font-size:40px;line-height:1;color:${t.ink}">Plan</h1></div>
<nav aria-label="Plan views" style="display:flex;gap:6px;flex-wrap:wrap">${views}</nav>
<p style="margin:0;font-size:13.5px;color:${t.muted};max-width:360px">This week: <strong style="color:${t.ink}">9 h 10 of 16 h 15 planned</strong>. Capacity keeps 8 h of sleep, a 20% buffer and one lighter day.</p>
</div>
<div style="display:flex;gap:24px;flex-wrap:wrap;align-items:flex-start">
<section aria-label="Week" style="flex:1 1 760px;min-width:0;${t.card};border-radius:${t.r};padding:12px 12px 14px">
${weekGrid(t)}
<div style="display:flex;gap:16px;flex-wrap:wrap;margin-top:12px;padding:10px 6px 0 48px;border-top:1px solid ${t.hair};font-size:12px;color:${t.muted}">
<span><span aria-hidden="true" style="display:inline-block;width:14px;height:10px;border:1px solid ${t.line};background:repeating-linear-gradient(45deg,${t.dark ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.2)'} 0 2px,transparent 2px 4px);vertical-align:-1px"></span> fixed</span>
<span><span aria-hidden="true" style="display:inline-block;width:14px;height:10px;border:1px solid ${t.line};vertical-align:-1px"></span> flexible</span>
<span><span aria-hidden="true" style="display:inline-block;width:14px;height:10px;border:1.5px dashed ${t.accent};vertical-align:-1px"></span> suggested</span>
<span><span aria-hidden="true" style="display:inline-block;width:14px;height:10px;border:1px dashed ${t.muted};vertical-align:-1px"></span> missed, moved</span>
<span>Colour stripe = material of that quarter</span>
</div>
</section>
<aside aria-labelledby="chg-${t.id}" style="flex:0 1 380px;min-width:300px;display:flex;flex-direction:column;gap:16px">
${proposalCard(t)}
<section style="${t.card};border-radius:${t.r};padding:16px">
<h2 id="chg-${t.id}" style="margin:0 0 4px;${label(t)}">What changed, and why</h2>
<ul style="margin:0;padding:0;list-style:none">
${changeItem(t, 'Today 16:50', 'Chemistry 17:00 → 17:30', 'Training ran 15 min over (you logged 75 min). Moved within the same evening, so it was done for you.', 'AUTOMATIC', undo)}
${changeItem(t, 'Wed 07:40', 'Physics, Tue → Sun 10:00', 'Missed on Tuesday. Sunday morning was the first free slot that kept Wednesday light.', 'YOU ACCEPTED', '')}
${changeItem(t, 'Mon 21:05', 'Drawing added, Sat 15:00', 'You added a new interest. Saturday afternoon had the most room.', 'YOU ASKED', '')}
</ul>
</section>
<section aria-labelledby="goal-${t.id}" style="${t.card};border-radius:${t.r};padding:16px;display:flex;flex-direction:column;gap:8px">
<h2 id="goal-${t.id}" style="margin:0;${label(t)}">Goal</h2>
<p style="margin:0;font-size:15px;font-weight:600">Chemistry mock · Mon 14 Dec</p>
<div aria-label="6 of 8 planned sets done" style="height:8px;background:${t.sunk};border:1px solid ${t.line};border-radius:${t.id === 'B' ? '99px' : '0'}"><div style="width:75%;height:100%;background:${t.ladder[4]};border-radius:inherit"></div></div>
<p style="margin:0;font-size:13px;color:${t.muted}">6 of 8 planned sets done · on track. Ratios are the weakest type; the plan leans there.</p>
</section>
</aside>
</div>
</main>
</div>`;
}

export function planPhone(t) {
  const days = WEEK.map(([d, n, items, used, cap], i) => {
    const pct = Math.min(100, Math.round((used / cap) * 100));
    const chips = items.map(([s, , p, st]) => `<li style="list-style:none;display:inline-flex;align-items:center;gap:5px;padding:3px 8px;font-size:12px;border:${st === 'suggested' ? `1.5px dashed ${t.accent}` : st === 'moved' ? `1px dashed ${t.muted}` : `1px solid ${st === 'next' ? t.accent : t.line}`};border-radius:${t.id === 'B' ? '99px' : t.id === 'C' ? '4px' : '0'};color:${t.ink};opacity:${st.includes('done') || st === 'moved' ? '.65' : '1'}"><span aria-hidden="true" style="width:7px;height:7px;background:${pursuitColor(t, p)};border:1px solid ${t.line}"></span>${String(Math.floor(s)).padStart(2, '0')}:${s % 1 ? String(Math.round((s % 1) * 60)).padStart(2, '0') : '00'} ${p}</li>`).join('');
    return `<li style="list-style:none;padding:12px 0;border-top:1px solid ${t.hair};${i === 4 ? `background:${t.high};margin:0 -14px;padding:12px 14px;` : ''}">
<div style="display:flex;justify-content:space-between;align-items:center"><strong style="font-size:14px">${d} ${n}${i === 4 ? ' · today' : ''}</strong><span style="font-family:${t.mono};font-size:11px;color:${t.muted}">${Math.floor(used / 60)} h ${used % 60} of ${Math.floor(cap / 60)} h${cap % 60 ? ' ' + (cap % 60) : ''}</span></div>
<div aria-hidden="true" style="margin:6px 0 8px;height:4px;background:${t.sunk}"><div style="width:${pct}%;height:100%;background:${pct > 90 ? t.accent : t.dark ? '#8B8A86' : t.ink}"></div></div>
<ul style="display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0">${i < 5 ? `<li style="list-style:none;padding:3px 8px;font-size:12px;color:${t.muted};border:1px solid ${t.hair}">School 08–15</li>` : ''}${chips}</ul>
</li>`;
  }).join('');
  return `<main style="width:390px;min-height:1680px;box-sizing:border-box;background:${t.bg};font-family:${t.body};color:${t.ink}">
${phoneTabs(t, 'Plan')}
<div style="padding:16px 14px 28px;display:flex;flex-direction:column;gap:16px">
<div><p style="margin:0;${label(t)}">30 Nov – 6 Dec</p><h1 style="margin:4px 0 0;${t.display};font-size:32px;line-height:1">Plan</h1></div>
<nav aria-label="Plan views" style="display:flex;gap:6px;overflow-x:auto">${['Week', 'Day', 'Goals', 'Changes'].map((v, i) => `<a href="#" ${i === 0 ? 'aria-current="page" ' : ''}style="${btn(t, i === 0 ? 'chipOn' : 'chip', 'min-height:36px;padding:0 14px;font-size:13px;font-weight:500')}">${v}</a>`).join('')}</nav>
${proposalCard(t, 'p')}
<section aria-label="This week" style="${t.card};border-radius:${t.r};padding:4px 14px 6px"><ol style="margin:0;padding:0">${days}</ol></section>
<section style="${t.card};border-radius:${t.r};padding:14px">
<h2 style="margin:0 0 2px;${label(t)}">What changed, and why</h2>
<ul style="margin:0;padding:0;list-style:none">${changeItem(t, 'Today 16:50', 'Chemistry 17:00 → 17:30', 'Training ran 15 min over. Moved within the evening, done for you.', 'AUTOMATIC', `<button type="button" style="${btn(t, 'btnGhost', 'min-height:36px;padding:0 10px;font-size:13px')}">${icon('undo', 14)} Undo</button>`)}${changeItem(t, 'Wed 07:40', 'Physics, Tue → Sun 10:00', 'Missed on Tuesday; first free slot that kept Wednesday light.', 'YOU ACCEPTED', '')}</ul>
</section>
</div>
</main>`;
}

// ------------------------------------------------------------------ Practice

const CANON = [
  ['Moles from mass', 3], ['Ratio from an equation', 1], ['Limiting reagent', 2], ['Percentage yield', 2], ['Gas volume at r.t.p.', 4], ['Concentration and titre', 3],
];

function canonList(t) {
  return CANON.map(([n, s]) => `<li style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:7px 0;border-top:1px solid ${t.hair}"><span style="font-size:13.5px;color:${t.ink};${s === 1 ? 'font-weight:600' : ''}">${n}</span><span aria-label="strength ${s} of 4" style="display:flex;gap:3px">${[1, 2, 3, 4].map((k) => `<span aria-hidden="true" style="width:14px;height:8px;background:${k <= s ? (s === 1 ? t.accent : t.dark ? '#ECEAE4' : t.ink) : t.sunk};border:1px solid ${t.line};border-radius:${t.id === 'B' ? '2px' : '0'}"></span>`).join('')}</span></li>`).join('');
}

function questionCard(t, phone = false) {
  const f = `${t.input};border-radius:${t.id === 'B' ? '8px' : t.id === 'C' ? '6px' : '0'};font-family:${t.body};font-size:16px;box-sizing:border-box`;
  const conf = ['Guess', 'Unsure', 'Sure'].map((c, i) => `<label style="${btn(t, i === 1 ? 'chipOn' : 'chip', 'min-height:40px;padding:0 14px;font-size:14px;font-weight:500')}"><input type="radio" name="conf-${t.id}${phone ? 'p' : ''}" ${i === 1 ? 'checked ' : ''}style="position:absolute;opacity:0;width:1px;height:1px">${c}</label>`).join('');
  return `<section aria-labelledby="q-${t.id}${phone ? 'p' : ''}" style="${t.card};border-radius:${t.r};padding:${phone ? '18px 16px' : '28px 32px'};display:flex;flex-direction:column;gap:${phone ? '14px' : '18px'}">
<p style="margin:0;${label(t)}">Question 4 of 8 · ratio from an equation · 3 marks</p>
<h2 id="q-${t.id}${phone ? 'p' : ''}" style="margin:0;font-family:${t.body};font-size:${phone ? '17px' : '20px'};font-weight:500;line-height:1.5;color:${t.ink}">A 2.50 g sample of calcium carbonate is heated until it has fully decomposed.</h2>
<p style="margin:0;font-family:${t.mono};font-size:${phone ? '15px' : '17px'};color:${t.ink}">CaCO<sub>3</sub>(s) → CaO(s) + CO<sub>2</sub>(g)</p>
<p style="margin:0;font-size:${phone ? '15.5px' : '17px'};line-height:1.5;color:${t.ink}">Calculate the mass of calcium oxide formed. Show your working.<br><span style="color:${t.muted};font-size:14px">A<sub>r</sub>: Ca = 40.1, C = 12.0, O = 16.0</span></p>
<label style="display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;color:${t.ink}">Working<textarea rows="${phone ? 3 : 3}" style="${f};padding:10px 12px;resize:vertical;font-family:${t.mono};font-size:15px;line-height:1.5">n(CaCO3) = 2.50 / 100.1 = 0.0250 mol
1 : 1, so n(CaO) = 0.0250 mol</textarea></label>
<div style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap">
<label style="display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;color:${t.ink}">Answer<input inputmode="decimal" placeholder="e.g. 1.23" style="${f};height:48px;padding:0 12px;width:150px"></label>
<span style="height:48px;display:inline-flex;align-items:center;font-size:16px;color:${t.muted}">g</span>
</div>
<fieldset style="border:0;margin:0;padding:0;display:flex;flex-direction:column;gap:8px"><legend style="font-size:13px;font-weight:600;color:${t.ink};padding:0;margin-bottom:8px">How sure are you?</legend><div style="display:flex;gap:6px;flex-wrap:wrap">${conf}</div></fieldset>
<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center;padding-top:${phone ? '4px' : '10px'};border-top:1px solid ${t.hair}">
<div style="display:flex;gap:8px"><button type="button" style="${btn(t, 'btn')}">Check</button><button type="button" style="${btn(t, 'btnGhost')}">A hint</button></div>
<button type="button" style="${btn(t, 'btnGhost', 'font-weight:500')}">Save for later</button>
</div>
</section>`;
}

const whyText = 'Three of your last five misses were ratio questions, and your mock is on Mon 14 Dec. So five of today’s eight lean there, and three are spaced reviews of moles you got right a week ago.';

export function practiceDesktop(t) {
  const dots = Array.from({ length: 8 }, (_, i) => `<span aria-hidden="true" style="width:26px;height:6px;background:${i < 3 ? (t.dark ? '#ECEAE4' : t.ink) : i === 3 ? t.accent : t.sunk};border-radius:${t.id === 'B' ? '99px' : '0'}"></span>`).join('');
  return `<div style="min-height:1000px;background:${t.bg};font-family:${t.body};color:${t.ink}">
${appBar(t, 'Practice')}
<main style="max-width:1280px;margin:0 auto;box-sizing:border-box;padding:24px 32px 36px;display:flex;flex-direction:column;gap:20px">
<div style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;padding-bottom:16px;border-bottom:1px solid ${t.dark ? t.hair : t.line}">
<div><p style="margin:0;${label(t)}">Chemistry · AS · session</p><h1 style="margin:4px 0 0;${t.display};font-size:34px;line-height:1.05">Stoichiometry set</h1></div>
<div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap">
<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:12.5px;color:${t.muted}">Question 4 of 8</span><div style="display:flex;gap:4px">${dots}</div></div>
<div style="text-align:right"><span style="display:block;font-size:12.5px;color:${t.muted}">Elapsed · of 45 min</span><span style="${t.num};font-size:26px;color:${t.ink}">18:02</span></div>
<button type="button" style="${btn(t, 'btnGhost')}">Pause</button>
</div>
</div>
<div style="display:flex;gap:24px;flex-wrap:wrap;align-items:flex-start">
<div style="flex:1 1 620px;min-width:0">${questionCard(t)}</div>
<aside style="flex:0 1 360px;min-width:280px;display:flex;flex-direction:column;gap:16px">
<section aria-labelledby="why-${t.id}" style="${t.card};border-radius:${t.r};padding:16px;display:flex;flex-direction:column;gap:8px">
<h2 id="why-${t.id}" style="margin:0;${label(t, `color:${t.accentText}`)}">Why this set</h2>
<p style="margin:0;font-size:14px;line-height:1.5;color:${t.ink}">${whyText}</p>
</section>
<section aria-labelledby="canon-${t.id}" style="${t.card};border-radius:${t.r};padding:16px">
<h2 id="canon-${t.id}" style="margin:0 0 4px;${label(t)}">Stoichiometry · question types</h2>
<ul style="margin:0;padding:0;list-style:none">${canonList(t)}</ul>
<p style="margin:10px 0 0;font-size:12.5px;line-height:1.45;color:${t.muted}">Every question belongs to one of these types. Strength comes from your marked answers, weighted to recent ones.</p>
</section>
<section aria-labelledby="saved-${t.id}" style="${t.cardSoft};border-radius:${t.r};padding:14px 16px">
<h2 id="saved-${t.id}" style="margin:0 0 6px;${label(t)}">Saved for review</h2>
<p style="margin:0;font-size:13.5px;line-height:1.45;color:${t.ink}">Q2 · ratio from an equation · back on Sunday, in the 11:00 set if you add it.</p>
</section>
</aside>
</div>
<p style="margin:0;font-size:12px;color:${t.muted}">Questions are written for Panalo World in the style of Cambridge AS Chemistry. They are not past-paper questions.</p>
</main>
</div>`;
}

export function practicePhone(t) {
  const dots = Array.from({ length: 8 }, (_, i) => `<span aria-hidden="true" style="flex:1;height:5px;background:${i < 3 ? (t.dark ? '#ECEAE4' : t.ink) : i === 3 ? t.accent : t.sunk}"></span>`).join('');
  return `<main style="width:390px;min-height:1200px;box-sizing:border-box;background:${t.bg};font-family:${t.body};color:${t.ink}">
${phoneTabs(t, 'Practice')}
<div style="padding:14px 14px 28px;display:flex;flex-direction:column;gap:14px">
<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px">
<div><p style="margin:0;${label(t)}">Chemistry · Q4 of 8</p><h1 style="margin:4px 0 0;${t.display};font-size:24px;line-height:1.1">Stoichiometry set</h1></div>
<span style="${t.num};font-size:22px">18:02</span>
</div>
<div style="display:flex;gap:3px">${dots}</div>
${questionCard(t, true)}
<details style="${t.card};border-radius:${t.r};padding:14px 16px"><summary style="cursor:pointer;font-weight:600;font-size:14.5px">Why this set</summary><p style="margin:8px 0 0;font-size:14px;line-height:1.5;color:${t.muted}">${whyText}</p></details>
<details style="${t.card};border-radius:${t.r};padding:14px 16px"><summary style="cursor:pointer;font-weight:600;font-size:14.5px">Question types · ratio is the weakest</summary><ul style="margin:8px 0 0;padding:0;list-style:none">${canonList(t)}</ul></details>
</div>
</main>`;
}

export { DAY };
