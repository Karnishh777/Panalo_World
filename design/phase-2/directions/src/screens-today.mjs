// Today: the third Flat-lay concept, dressed per direction.
import { DAY, PRIORITIES, AGENDA, POLAROIDS, label, btn, rot, paper, icon, timer, receipt, marginNote, swatchFan, polaroid, stub, quickLog, sticky, shoebox, phoneTabs, NAV, pursuitColor } from './parts.mjs';

const hourY = (h, top = 15, px = 62) => Math.round((h - top) * px);

function plannerTabs(t) {
  return NAV.map(([n], i) => `<li><a href="#" ${n === 'Today' ? 'aria-current="page" ' : ''}style="${t.tab(n === 'Today', i)};border-radius:${t.id === 'B' ? '10px 10px 0 0' : t.id === 'C' ? '6px 6px 0 0' : '0'};border-bottom:0;display:inline-flex;align-items:center;min-height:40px;padding:0 18px;font-family:${t.body};font-size:14px;font-weight:600;text-decoration:none;${n === 'Today' ? 'padding-bottom:6px;margin-top:-6px;' : ''}">${n}</a></li>`).join('');
}

function agendaRows(t) {
  return AGENDA.map((a) => {
    const done = a.status === 'done';
    const next = a.status === 'next';
    const box = `<span aria-hidden="true" style="flex:none;width:18px;height:18px;border:${t.id === 'B' ? '2px' : '1px'} solid ${t.line};display:inline-flex;align-items:center;justify-content:center;background:${next ? t.accent : 'transparent'};border-radius:${t.id === 'C' ? '4px' : '0'}">${done ? icon('check', 14, t.ink, 2.2) : ''}</span>`;
    return `<li style="display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid ${t.paperLine};${next ? `background:linear-gradient(transparent 22%,${t.highlighter} 22%,${t.highlighter} 82%,transparent 82%);` : ''}">
${box}<span style="font-family:${t.mono};font-size:13px;color:${t.muted};width:44px">${a.time}</span>
<span style="flex:1;font-size:15px;color:${done ? t.muted : t.ink};${next ? 'font-weight:650' : ''}">${a.p} <span style="color:${t.muted};font-weight:400">· ${a.what}</span></span>
<span style="font-family:${t.mono};font-size:12px;color:${t.muted}">${done ? 'done' : next ? 'next' : a.mins + ' min'}</span>
</li>`;
  }).join('');
}

function timeline(t, px = 62) {
  const hours = [15, 16, 17, 18, 19, 20, 21, 22].map((h) => `<div aria-hidden="true" style="position:absolute;left:0;right:0;top:${hourY(h, 15, px)}px;border-top:1px solid ${t.paperLine}"><span style="position:absolute;top:2px;left:0;font-family:${t.mono};font-size:11px;color:${t.muted}">${h}:00</span></div>`).join('');
  const blocks = AGENDA.filter((a) => a.s >= 15).map((a) => {
    const top = hourY(a.s, 15, px);
    const h = Math.max(30, hourY(a.e, 15, px) - top - 3);
    const next = a.status === 'next';
    const done = a.status === 'done';
    const fill = a.fixed ? `repeating-linear-gradient(45deg,${t.dark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.05)'} 0 6px,transparent 6px 12px),${t.dark ? '#18181C' : t.paper}` : next ? (t.dark ? '#1C1A16' : t.paper) : t.dark ? '#17171B' : t.paper;
    return `<li style="position:absolute;left:52px;right:46%;top:${top}px;height:${h}px;list-style:none;box-sizing:border-box;padding:6px 10px;background:${fill};border:${t.id === 'B' ? '2px' : '1px'} solid ${next ? t.accent : t.line};${next ? `box-shadow:inset 4px 0 0 ${t.accent};` : ''}border-radius:${t.id === 'B' ? '6px' : t.id === 'C' ? '4px' : '0'};opacity:${done ? '.72' : '1'};overflow:hidden">
<span style="display:block;font-size:13px;font-weight:600;color:${t.ink}">${a.p}${a.fixed ? ' · fixed' : ''}</span>
<span style="display:block;font-family:${t.mono};font-size:11px;color:${t.muted}">${a.time} · ${a.mins} min${done ? ' · done' : ''}</span>
</li>`;
  }).join('');
  const nowY = hourY(17 + 20 / 60, 15, px);
  return `<div style="position:relative;height:${hourY(22.5, 15, px) + 24}px;margin-top:14px">
${hours}
<ol aria-label="Sessions on the timeline" style="margin:0;padding:0">${blocks}</ol>
<p style="position:absolute;left:52px;right:46%;top:${hourY(18.5, 15, px)}px;margin:0;font-family:${t.mono};font-size:11px;color:${t.muted}">free · dinner</p>
<div aria-hidden="true" style="position:absolute;left:40px;right:0;top:${nowY}px;height:8px;margin-top:-4px;background:${t.highlighter}"></div>
<p style="position:absolute;left:0;top:${nowY - 9}px;margin:0;padding:1px 4px;background:${t.accent};color:${t.onAccent};font-family:${t.mono};font-size:11px;font-weight:600">${DAY.now}</p>
<p style="position:absolute;left:52px;right:0;top:${hourY(22.5, 15, px) - 2}px;margin:0;padding-top:4px;border-top:2px solid ${t.line};font-family:${t.mono};font-size:11px;color:${t.muted}">22:30 · lights out · 8 h of sleep is protected</p>
</div>`;
}

function timerCard(t, size = 150) {
  return `<section aria-labelledby="tm-${t.id}" style="${paper(t, 'padding:16px;display:flex;gap:16px;align-items:center')}${rot(t, -0.8)}">
${timer(t, size)}
<div style="display:flex;flex-direction:column;gap:6px;min-width:0">
<h2 id="tm-${t.id}" style="margin:0;${label(t, `color:${t.accentText}`)}">Next · ${AGENDA[2].time}</h2>
<p style="margin:0;${t.head};font-size:20px;line-height:1.15;color:${t.ink}">Chemistry</p>
<p style="margin:0;font-size:13px;color:${t.muted}">Stoichiometry set · 45 min · 8 questions</p>
<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px"><a href="#" style="${btn(t, 'btnAccent', 'min-height:40px;padding:0 14px;font-size:14px')}">${icon('play', 14)} Start</a><button type="button" style="${btn(t, 'btnGhost', 'min-height:40px;padding:0 12px;font-size:14px')}">Move</button></div>
</div>
</section>`;
}

export function todayDesktop(t) {
  const lined = t.dark ? '' : `background-image:repeating-linear-gradient(transparent 0 33px,${t.paperLine} 33px 34px);background-position:0 18px;`;
  const modeSwitch = `<div role="group" aria-label="Desk mode" style="display:inline-flex;border:1px solid ${t.dark ? t.line : t.line};border-radius:${t.rBtn};overflow:hidden;background:${t.dark ? '#141417' : 'rgba(255,255,255,.85)'}">
<button type="button" aria-pressed="${!t.dark}" style="border:0;min-height:36px;padding:0 12px;font:600 13px ${t.body};background:${!t.dark ? t.ink : 'transparent'};color:${!t.dark ? (t.id === 'B' ? '#FFFBF2' : '#FFFFFF') : t.muted}">Desk</button>
<button type="button" aria-pressed="${t.dark}" style="border:0;min-height:36px;padding:0 12px;font:600 13px ${t.body};background:${t.dark ? t.ink : 'transparent'};color:${t.dark ? '#0B0B0D' : t.muted}">Squared away</button>
</div>`;
  const ruler = t.id === 'C' ? `<div aria-hidden="true" style="position:absolute;left:0;right:0;top:0;height:14px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.35) 0 1px,transparent 1px 20px),repeating-linear-gradient(90deg,rgba(255,255,255,.6) 0 1px,transparent 1px 100px);background-size:auto 7px,auto 14px;background-repeat:repeat-x"></div><div aria-hidden="true" style="position:absolute;top:0;bottom:0;left:0;width:14px;background:repeating-linear-gradient(180deg,rgba(255,255,255,.35) 0 1px,transparent 1px 20px);background-size:7px auto;background-repeat:repeat-y"></div>` : '';
  const pencil = t.id === 'C' ? '' : `<div aria-hidden="true" style="position:absolute;left:46%;bottom:34px;width:230px;height:12px;background:linear-gradient(90deg,#E9A1A8 0 8%,#C9C9C9 8% 12%,${t.id === 'B' ? '#F2C14E' : '#F4F1EA'} 12% 90%,#E8C9A0 90% 96%,#333 96%);border:1px solid ${t.line};transform:rotate(-14deg);box-shadow:${t.id === 'B' ? '3px 3px 0 #2A2118' : '0 6px 10px -6px rgba(0,0,0,.4)'}"></div>`;
  const ring = t.id === 'C' ? '' : `<div aria-hidden="true" style="position:absolute;left:61%;bottom:120px;width:110px;height:110px;border-radius:50%;border:7px solid rgba(110,70,30,.16)"></div>`;
  return `<main style="${t.desk};min-height:1080px;box-sizing:border-box;position:relative;padding:28px 40px 48px;font-family:${t.body};color:${t.ink};overflow:hidden">
${ruler}${ring}${pencil}
<div style="max-width:1360px;margin:0 auto;position:relative;display:flex;flex-direction:column;gap:22px">
<div style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap">
<span style="${t.wordmark};color:${t.dark ? t.ink : t.ink};background:${t.dark ? 'transparent' : 'rgba(255,255,255,.75)'};padding:4px 10px;${t.id === 'B' ? 'border:2px solid #2A2118;border-radius:6px' : t.id === 'A' ? 'border:1px solid #111' : ''}">Panalo World</span>
<div style="display:flex;gap:12px;align-items:center">${modeSwitch}<span aria-label="Mira's account" style="width:36px;height:36px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:${t.dark ? '#141417' : '#FFFFFF'};border:1px solid ${t.line};font-weight:600">M</span></div>
</div>
<div style="display:flex;flex-wrap:wrap;gap:28px;align-items:flex-start">

<div style="flex:7 1 720px;min-width:0;display:flex;flex-direction:column;gap:26px">
<div style="position:relative;padding-top:40px">
<nav aria-label="Main" style="position:absolute;top:0;left:28px"><ul style="display:flex;gap:4px;list-style:none;margin:0;padding:0">${plannerTabs(t)}</ul></nav>
<div style="display:flex;${paper(t)};${rot(t, -0.4)}min-height:640px">
<section aria-labelledby="greet-${t.id}" style="flex:1;min-width:0;padding:26px 30px;${lined}">
<p style="margin:0;${label(t)}">${DAY.date}</p>
<h1 id="greet-${t.id}" style="margin:6px 0 4px;${t.display};font-size:38px;line-height:1.02;color:${t.ink}">${DAY.greeting}</h1>
<p style="margin:0 0 18px;${t.hand};font-size:${t.id === 'C' ? '13px' : '19px'};color:${t.id === 'C' ? t.muted : t.accentText}">Three things matter today. The big one is next.</p>
<h2 style="margin:0 0 6px;${label(t)}">Priorities</h2>
<ol style="margin:0 0 18px;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px">${PRIORITIES.map((p, i) => `<li style="display:flex;gap:10px;align-items:baseline"><span style="${t.num};font-size:15px;color:${i === 0 ? t.accentText : t.muted}">${i + 1}</span><span><span style="font-size:15px;font-weight:600;color:${t.ink}">${p.t}</span><span style="display:block;font-size:12.5px;color:${t.muted}">${p.d}</span></span></li>`).join('')}</ol>
<h2 style="margin:0 0 2px;${label(t)}">Today</h2>
<ul style="margin:0;padding:0;list-style:none">${agendaRows(t)}</ul>
</section>
<div aria-hidden="true" style="width:20px;flex:none;background:linear-gradient(90deg,${t.dark ? 'rgba(0,0,0,.4),rgba(255,255,255,.02) 50%,rgba(0,0,0,.4)' : 'rgba(0,0,0,.08),rgba(0,0,0,0) 45%,rgba(0,0,0,.08)'})${t.dark ? ';border-left:1px solid #26262B;border-right:1px solid #26262B' : ''}"></div>
<section aria-labelledby="tl-${t.id}" style="flex:1;min-width:0;padding:26px 24px 20px;position:relative">
<h2 id="tl-${t.id}" style="margin:0;${label(t)}">Timeline · 15:00 to 22:30</h2>
${timeline(t)}
<div style="position:absolute;right:-18px;top:${88 + hourY(17.5)}px;width:46%">${marginNote(t, true)}</div>
</section>
</div>
</div>
<div style="display:flex;gap:22px;align-items:flex-start;flex-wrap:wrap">
<ul aria-label="Your other interests" style="display:flex;gap:16px;margin:0;padding:0">${POLAROIDS.map((p, i) => polaroid(t, p, i, 138)).join('')}</ul>
<div style="flex:1 1 220px;min-width:0;display:flex;flex-direction:column;gap:16px">${stub(t)}${quickLog(t)}</div>
</div>
</div>

<div style="flex:5 1 480px;min-width:0;display:flex;gap:22px;align-items:flex-start;margin-left:-24px">
<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:22px">
${timerCard(t, 124)}
${receipt(t)}
${sticky(t)}
</div>
<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:22px;padding-top:24px">
${shoebox(t, 190)}
${swatchFan(t, 5).replace('display:flex;gap:18px;align-items:flex-end', 'display:flex;flex-direction:column;gap:12px')}
</div>
</div>

</div>
</div>
</main>`;
}

export function todayPhone(t) {
  const strip = `<section aria-labelledby="ps-${t.id}" style="${paper(t, 'padding:12px 14px;display:flex;align-items:center;gap:12px')}">
<span aria-hidden="true" style="flex:none;width:28px;height:40px;background:${t.ladder[4]};border:1px solid ${t.line};border-radius:${t.id === 'B' ? '4px' : '0'}"></span>
<div style="min-width:0"><h2 id="ps-${t.id}" style="margin:0;${label(t)}">Today so far</h2>
<p style="margin:2px 0 0;font-size:13.5px;line-height:1.35;color:${t.ink}">2 of 5 sessions · 1 h 30 of 3 h 25<br><span style="color:${t.muted}">Chemistry: 10 h 40 m to teak</span></p></div>
</section>`;
  const tl = AGENDA.map((a) => {
    const next = a.status === 'next';
    const done = a.status === 'done';
    return `<li style="display:flex;gap:12px;align-items:stretch">
<span style="width:44px;flex:none;font-family:${t.mono};font-size:12px;color:${t.muted};padding-top:10px">${a.time}</span>
<div style="flex:1;box-sizing:border-box;padding:9px 12px;border:${t.id === 'B' ? '2px' : '1px'} solid ${next ? t.accent : t.line};${next ? `box-shadow:inset 4px 0 0 ${t.accent};` : ''}border-radius:${t.id === 'B' ? '6px' : t.id === 'C' ? '4px' : '0'};background:${a.fixed ? `repeating-linear-gradient(45deg,${t.dark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.05)'} 0 6px,transparent 6px 12px)` : 'transparent'};opacity:${done ? '.72' : '1'}">
<span style="display:block;font-size:14.5px;font-weight:600;color:${t.ink}">${a.p}${a.fixed ? ' · fixed' : ''}</span>
<span style="display:block;font-size:12.5px;color:${t.muted}">${a.what.replace(' · fixed', '')} · ${a.mins} min${done ? ' · done' : next ? ' · next' : ''}</span>
</div></li>`;
  });
  tl.splice(2, 0, `<li aria-hidden="true" style="display:flex;gap:12px;align-items:center"><span style="width:44px;flex:none;font-family:${t.mono};font-size:11px;font-weight:600;background:${t.accent};color:${t.onAccent};text-align:center">${DAY.now}</span><span style="flex:1;height:6px;background:${t.highlighter};border-top:1px solid ${t.accent}"></span></li>`);
  return `<main style="width:390px;min-height:2330px;box-sizing:border-box;${t.desk};font-family:${t.body};color:${t.ink};padding-bottom:28px">
${phoneTabs(t, 'Today')}
<div style="padding:0 14px;display:flex;flex-direction:column;gap:18px">
<section aria-labelledby="pg-${t.id}" style="${paper(t, 'padding:20px 18px')};border-top:0;${t.dark ? '' : `background-image:repeating-linear-gradient(transparent 0 31px,${t.paperLine} 31px 32px);background-position:0 14px;`}">
<p style="margin:0;${label(t)}">${DAY.date}</p>
<h1 id="pg-${t.id}" style="margin:6px 0 4px;${t.display};font-size:30px;line-height:1.05;color:${t.ink}">${DAY.greeting}</h1>
<p style="margin:0 0 14px;${t.hand};font-size:${t.id === 'C' ? '12.5px' : '17px'};color:${t.id === 'C' ? t.muted : t.accentText}">Three things matter today. The big one is next.</p>
<ol style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px">${PRIORITIES.map((p, i) => `<li style="display:flex;gap:10px;align-items:baseline"><span style="${t.num};font-size:14px;color:${i === 0 ? t.accentText : t.muted}">${i + 1}</span><span><span style="font-size:14.5px;font-weight:600">${p.t}</span><span style="display:block;font-size:12px;color:${t.muted}">${p.d}</span></span></li>`).join('')}</ol>
</section>
${strip}
<section aria-labelledby="tmp-${t.id}" style="${paper(t, 'padding:14px;display:flex;gap:14px;align-items:center')}">
${timer(t, 108)}
<div style="display:flex;flex-direction:column;gap:5px;min-width:0">
<h2 id="tmp-${t.id}" style="margin:0;${label(t, `color:${t.accentText}`)}">Next · 17:30</h2>
<p style="margin:0;${t.head};font-size:19px;color:${t.ink}">Chemistry</p>
<p style="margin:0;font-size:12.5px;color:${t.muted}">Stoichiometry set · 45 min</p>
<a href="#" style="${btn(t, 'btnAccent', 'min-height:44px;margin-top:4px;align-self:flex-start')}">${icon('play', 14)} Start</a>
</div>
</section>
${marginNote(t)}
<section aria-labelledby="tlp-${t.id}" style="${paper(t, 'padding:16px 14px')}">
<h2 id="tlp-${t.id}" style="margin:0 0 10px;${label(t)}">Timeline</h2>
<ol style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px">${tl.join('')}</ol>
<p style="margin:12px 0 0;padding-top:6px;border-top:2px solid ${t.line};font-family:${t.mono};font-size:11px;color:${t.muted}">22:30 · lights out · 8 h of sleep is protected</p>
</section>
${quickLog(t)}
${stub(t)}
${shoebox(t, 200)}
<section aria-labelledby="pol-${t.id}">
<h2 id="pol-${t.id}" style="margin:0 0 10px;${label(t, t.dark ? '' : 'background:rgba(255,255,255,.8);padding:2px 6px;display:inline-block')}">Your other interests</h2>
<ul style="display:flex;gap:14px;margin:0 -14px 0 0;padding:4px 14px 10px 2px;overflow-x:auto">${POLAROIDS.map((p, i) => polaroid(t, p, i, 150)).join('')}</ul>
</section>
</div>
</main>`;
}

export { pursuitColor };
