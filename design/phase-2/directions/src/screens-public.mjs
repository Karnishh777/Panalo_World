// Homepage, Log in, Create account.
import { PROPOSAL, label, btn, icon, timer, receipt, marginNote } from './parts.mjs';

const L = (t, name, phone) => `${t.id}-${name}${phone ? '-phone' : ''}.dc.html`;

const PLACES = [
  ['Today', 'today', 'Your desk, seen from above: what now, what next, how today is going.'],
  ['Plan', 'plan', 'A week that rearranges itself when life happens, and tells you why.'],
  ['Practice', 'practice', 'Real practice for each interest. Full question practice for school subjects.'],
  ['World', 'world', 'A small world built only from what you really did. It never shrinks.'],
  ['Settings', 'settings', 'Your data, your rules. Export or delete it whenever you like.'],
];

const CALM = [
  ['No streaks, no leaderboards', 'Miss a day and nothing breaks. Nobody sees your numbers but you.'],
  ['Nothing is taken away', 'Rest, a busy month or a new hobby never knock anything down.'],
  ['You decide', 'Small fixes happen for you, with an undo. Anything bigger waits for your yes.'],
  ['Works without AI', 'Planning and marking rules do the work. AI is an optional extra, and you can switch it off.'],
];

function publicNav(t, phone = false) {
  if (phone) {
    return `<header style="display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-bottom:1px solid ${t.dark ? t.hair : t.line}"><a href="#" style="${t.wordmark};font-size:18px;color:${t.ink};text-decoration:none">Panalo World</a><a href="${L(t, 'Login', true)}" style="${btn(t, 'btnGhost', 'min-height:40px;padding:0 14px;font-size:14px')}">Log in</a></header>`;
  }
  return `<header style="display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap;padding:18px 48px;border-bottom:1px solid ${t.dark ? t.hair : t.line}">
<a href="#" style="${t.wordmark};color:${t.ink};text-decoration:none">Panalo World</a>
<nav aria-label="Site"><ul style="display:flex;gap:28px;list-style:none;margin:0;padding:0;font-size:15px">${['How it works', 'The World', 'For parents', 'Privacy'].map((n) => `<li><a href="#" style="color:${t.ink};text-decoration:none">${n}</a></li>`).join('')}</ul></nav>
<div style="display:flex;gap:10px"><a href="${L(t, 'Login')}" style="${btn(t, 'btnGhost')}">Log in</a><a href="${L(t, 'Create')}" style="${btn(t, 'btn')}">Create account</a></div>
</header>`;
}

function section(t, kicker, title, body, phone) {
  return `<p style="margin:0;${label(t)}">${kicker}</p>
<h2 style="margin:10px 0 0;${t.display};font-size:${phone ? '30px' : '48px'};line-height:1.02;color:${t.ink}">${title}</h2>
${body ? `<p style="margin:14px 0 0;font-size:${phone ? '16px' : '18px'};line-height:1.55;color:${t.muted};max-width:56ch">${body}</p>` : ''}`;
}

function ladderStrip(t, phone) {
  const names = ['Card', 'Plywood', 'Pine', 'Oak', 'Walnut', 'Teak', 'Brass', 'Marble'];
  return `<div style="display:grid;grid-template-columns:repeat(${phone ? 4 : 8},minmax(0,1fr));gap:8px">${t.ladder.map((c, i) => `<div style="display:flex;flex-direction:column;gap:6px"><div aria-hidden="true" style="height:${phone ? 40 : 56}px;background:${c};border:${t.id === 'B' ? '2px solid #2A2118' : `1px solid ${t.line}`};border-radius:${t.id === 'B' ? '6px' : '0'}"></div><span style="font-size:12px;color:${t.muted}">${names[i]}</span></div>`).join('')}</div>`;
}

function revisionLine(t) {
  return `<div style="${t.card};border-radius:${t.r};padding:14px 16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
<div><p style="margin:0;${label(t)}">Automatic · today 16:50</p><p style="margin:4px 0 0;font-size:15px;color:${t.ink}"><strong>Chemistry 17:00 → 17:30.</strong> Training ran 15 minutes over.</p></div>
<button type="button" style="${btn(t, 'btnGhost', 'min-height:38px;font-size:14px')}">${icon('undo', 14)} Undo</button>
</div>`;
}

export function homeDesktop(t) {
  const places = PLACES.map(([n, ic, d]) => `<li style="${t.card};border-radius:${t.r};padding:20px;display:flex;flex-direction:column;gap:10px;min-width:0">${icon(ic, 26, t.ink)}<h3 style="margin:0;${t.head};font-size:22px;color:${t.ink}">${n}</h3><p style="margin:0;font-size:14.5px;line-height:1.5;color:${t.muted}">${d}</p></li>`).join('');
  const calm = CALM.map(([h, d]) => `<li style="padding:20px 0;border-top:1px solid ${t.dark ? t.hair : t.line};display:flex;flex-direction:column;gap:6px"><h3 style="margin:0;${t.head};font-size:21px;color:${t.ink}">${h}</h3><p style="margin:0;font-size:15px;line-height:1.5;color:${t.muted}">${d}</p></li>`).join('');
  return `<div style="background:${t.bg};font-family:${t.body};color:${t.ink}">
${publicNav(t)}
<main>
<section aria-labelledby="hero-${t.id}" style="max-width:1440px;margin:0 auto;box-sizing:border-box;padding:56px 48px 40px;display:flex;flex-wrap:wrap;gap:40px;align-items:center">
<div style="flex:1 1 460px;min-width:0;display:flex;flex-direction:column;gap:20px">
<p style="margin:0;${label(t)}">${t.hero.kicker}</p>
<h1 id="hero-${t.id}" style="margin:0;${t.display};font-size:68px;line-height:.98;color:${t.ink}">${t.hero.title}</h1>
<p style="margin:0;font-size:19px;line-height:1.55;color:${t.muted};max-width:46ch">${t.hero.sub}</p>
<div style="display:flex;gap:12px;flex-wrap:wrap"><a href="${L(t, 'Create')}" style="${btn(t, 'btn', 'min-height:52px;padding:0 24px;font-size:16px')}">Create your world</a><a href="#how" style="${btn(t, 'btnGhost', 'min-height:52px;padding:0 22px;font-size:16px')}">See how it works</a></div>
<p style="margin:0;font-size:13.5px;color:${t.muted}">For ages 13 and up. Under 18s join with a parent or guardian's agreement.</p>
</div>
<figure style="flex:1.3 1 620px;min-width:0;margin:0;${t.id === 'B' ? 'border:2px solid #2A2118;border-radius:16px;box-shadow:6px 6px 0 #2A2118;overflow:hidden;' : t.id === 'A' ? 'border:1px solid #111;' : 'border-radius:12px;overflow:hidden;'}background:${t.worldBg}">
<img src="${t.world.hero}" alt="A diorama world on a round plinth: a cut-away bedroom at the centre and six quarters around it, each floored in a different wood." style="display:block;width:100%;height:auto">
<figcaption style="padding:10px 14px;font-size:12.5px;color:${t.muted};border-top:1px solid ${t.dark ? t.hair : t.line}">Example world after 14 weeks. Every piece maps to real sessions.</figcaption>
</figure>
</section>

<section id="how" aria-labelledby="how-${t.id}" style="max-width:1440px;margin:0 auto;box-sizing:border-box;padding:56px 48px">
<div id="how-${t.id}">${section(t, 'How it works', 'One loop, five places.', 'You say what matters. The plan turns it into sessions around school, training and family. Today shows what is next. Practice does the work. The World keeps what you did.')}</div>
<ul style="margin:32px 0 0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px">${places}</ul>
</section>

<section aria-labelledby="think-${t.id}" style="background:${t.dark ? '#111114' : t.surface};border-top:1px solid ${t.dark ? t.hair : t.line};border-bottom:1px solid ${t.dark ? t.hair : t.line}">
<div style="max-width:1440px;margin:0 auto;box-sizing:border-box;padding:64px 48px;display:flex;flex-wrap:wrap;gap:48px;align-items:center">
<div id="think-${t.id}" style="flex:1 1 440px;min-width:0">${section(t, 'A plan that thinks', 'Life moves. The plan moves with it, and says why.', 'Training runs over, a session gets missed, a new commitment arrives. The plan repairs the week instead of rebuilding it. Small fixes happen for you with an undo; anything bigger is a suggestion with its reasons.')}</div>
<div style="flex:1 1 480px;min-width:0;display:flex;flex-direction:column;gap:16px">${revisionLine(t)}${marginNote(t)}</div>
</div>
</section>

<section aria-labelledby="desk-${t.id}" style="max-width:1440px;margin:0 auto;box-sizing:border-box;padding:64px 48px;display:flex;flex-wrap:wrap;gap:48px;align-items:center">
<div style="flex:1 1 520px;min-width:0;${t.desk};padding:36px;display:flex;gap:28px;align-items:flex-start;justify-content:center;flex-wrap:wrap;${t.id === 'B' ? 'border:2px solid #2A2118;border-radius:16px;' : t.id === 'A' ? 'border:1px solid #111;' : 'border-radius:12px;'}">${timer(t, 170)}<div style="width:260px">${receipt(t)}</div></div>
<div id="desk-${t.id}" style="flex:1 1 400px;min-width:0">${section(t, 'Today', 'Your day, laid out like a desk.', 'A planner open at today, a kitchen timer for what is next, and a till receipt that adds up the day. Totals, never streaks. In dark mode the desk tidies itself onto a cutting mat.')}</div>
</section>

<section aria-labelledby="world-${t.id}" style="max-width:1440px;margin:0 auto;box-sizing:border-box;padding:24px 48px 64px;display:flex;flex-direction:column;gap:28px">
<div id="world-${t.id}">${section(t, 'The World', 'Practice turns card into marble.', 'Each interest gets a quarter. Hours of practice change its floor, one material at a time. Skills add details, steady weeks light lanterns, milestones raise landmarks. Logging alone earns little; real practice earns the most.')}</div>
<img src="${t.world.focus}" alt="Close view of one quarter: a hall on a walnut floor, lanterns around its edge and two landmarks." style="display:block;width:100%;height:600px;object-fit:cover;${t.id === 'B' ? 'border:2px solid #2A2118;border-radius:16px;' : t.id === 'A' ? 'border:1px solid #111;' : 'border-radius:12px;'}">
${ladderStrip(t)}
</section>

<section aria-labelledby="calm-${t.id}" style="background:${t.dark ? '#111114' : t.surface};border-top:1px solid ${t.dark ? t.hair : t.line}">
<div style="max-width:1440px;margin:0 auto;box-sizing:border-box;padding:64px 48px;display:flex;flex-wrap:wrap;gap:48px">
<div id="calm-${t.id}" style="flex:1 1 380px;min-width:0">${section(t, 'Calm by design', 'Built for teenagers. Fine for grown-ups.', 'Many people here are 13 to 18. So nothing is designed to pull you back, shame you or compare you with anyone.')}
<p style="margin:20px 0 0;font-size:15px;line-height:1.55;color:${t.muted};max-width:52ch"><strong style="color:${t.ink}">For parents.</strong> If you are under 18, we ask a parent or guardian to agree before anything is stored. They can see what we keep and ask us to delete it.</p></div>
<ul style="flex:1 1 520px;min-width:0;margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:32px">${calm}</ul>
</div>
</section>

<section aria-labelledby="cta-${t.id}" style="max-width:1440px;margin:0 auto;box-sizing:border-box;padding:72px 48px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:18px">
<h2 id="cta-${t.id}" style="margin:0;${t.display};font-size:52px;line-height:1;color:${t.ink}">Start with what matters to you.</h2>
<p style="margin:0;font-size:18px;color:${t.muted}">School subjects, a sport, an instrument, anything at all.</p>
<a href="${L(t, 'Create')}" style="${btn(t, 'btn', 'min-height:52px;padding:0 26px;font-size:16px')}">Create your world</a>
</section>
</main>
<footer style="border-top:1px solid ${t.dark ? t.hair : t.line};padding:24px 48px;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;font-size:13.5px;color:${t.muted}">
<span>© 2026 Panalo</span>
<nav aria-label="Footer"><ul style="display:flex;gap:20px;list-style:none;margin:0;padding:0">${['Privacy notice', 'Terms', 'For parents', 'Contact'].map((n) => `<li><a href="#" style="color:${t.muted}">${n}</a></li>`).join('')}</ul></nav>
</footer>
</div>`;
}

export function homePhone(t) {
  const places = PLACES.map(([n, ic, d]) => `<li style="display:flex;gap:14px;padding:14px 0;border-top:1px solid ${t.dark ? t.hair : t.line}">${icon(ic, 24, t.ink)}<div><h3 style="margin:0;${t.head};font-size:18px">${n}</h3><p style="margin:4px 0 0;font-size:14px;line-height:1.45;color:${t.muted}">${d}</p></div></li>`).join('');
  const calm = CALM.map(([h, d]) => `<li style="padding:14px 0;border-top:1px solid ${t.dark ? t.hair : t.line}"><h3 style="margin:0;${t.head};font-size:17px">${h}</h3><p style="margin:4px 0 0;font-size:14px;line-height:1.45;color:${t.muted}">${d}</p></li>`).join('');
  return `<div style="width:390px;min-height:4400px;background:${t.bg};font-family:${t.body};color:${t.ink}">
${publicNav(t, true)}
<main>
<section aria-labelledby="heroP-${t.id}" style="padding:28px 16px 8px;display:flex;flex-direction:column;gap:16px">
<p style="margin:0;${label(t)}">${t.hero.kicker}</p>
<h1 id="heroP-${t.id}" style="margin:0;${t.display};font-size:40px;line-height:1;color:${t.ink}">${t.hero.title}</h1>
<p style="margin:0;font-size:16.5px;line-height:1.5;color:${t.muted}">${t.hero.sub}</p>
<a href="${L(t, 'Create', true)}" style="${btn(t, 'btn', 'min-height:52px;font-size:16px')}">Create your world</a>
<p style="margin:0;font-size:13px;color:${t.muted}">Ages 13 and up. Under 18s join with a parent or guardian's agreement.</p>
</section>
<figure style="margin:16px 0 0;background:${t.worldBg};border-top:1px solid ${t.dark ? t.hair : t.line};border-bottom:1px solid ${t.dark ? t.hair : t.line}">
<img src="${t.world.phone}" alt="A diorama world on a round plinth with six quarters around a cut-away bedroom." style="display:block;width:390px;height:auto">
<figcaption style="padding:8px 16px;font-size:12px;color:${t.muted}">Example world after 14 weeks.</figcaption>
</figure>
<section aria-labelledby="howP-${t.id}" style="padding:36px 16px 8px">
<div id="howP-${t.id}">${section(t, 'How it works', 'One loop, five places.', '', true)}</div>
<ul style="margin:18px 0 0;padding:0;list-style:none">${places}</ul>
</section>
<section aria-labelledby="thinkP-${t.id}" style="margin-top:28px;padding:36px 16px;background:${t.dark ? '#111114' : t.surface};border-top:1px solid ${t.dark ? t.hair : t.line};display:flex;flex-direction:column;gap:16px">
<div id="thinkP-${t.id}">${section(t, 'A plan that thinks', 'Life moves. The plan moves with it, and says why.', 'Small fixes happen for you with an undo. Anything bigger is a suggestion with its reasons.', true)}</div>
${revisionLine(t)}${marginNote(t)}
</section>
<section aria-labelledby="deskP-${t.id}" style="padding:36px 16px;display:flex;flex-direction:column;gap:18px">
<div id="deskP-${t.id}">${section(t, 'Today', 'Your day, laid out like a desk.', 'Totals, never streaks.', true)}</div>
<div style="${t.desk};padding:24px 16px;display:flex;flex-direction:column;align-items:center;gap:20px;${t.id === 'B' ? 'border:2px solid #2A2118;border-radius:14px;' : t.id === 'A' ? 'border:1px solid #111;' : 'border-radius:10px;'}">${timer(t, 150)}<div style="width:100%;max-width:300px">${receipt(t)}</div></div>
</section>
<section aria-labelledby="worldP-${t.id}" style="padding:8px 16px 36px;display:flex;flex-direction:column;gap:18px">
<div id="worldP-${t.id}">${section(t, 'The World', 'Practice turns card into marble.', 'Hours change a floor, skills add details, steady weeks light lanterns, milestones raise landmarks.', true)}</div>
${ladderStrip(t, true)}
</section>
<section aria-labelledby="calmP-${t.id}" style="padding:36px 16px;background:${t.dark ? '#111114' : t.surface};border-top:1px solid ${t.dark ? t.hair : t.line}">
<div id="calmP-${t.id}">${section(t, 'Calm by design', 'Built for teenagers. Fine for grown-ups.', '', true)}</div>
<ul style="margin:16px 0 0;padding:0;list-style:none">${calm}</ul>
</section>
<section style="padding:40px 16px;display:flex;flex-direction:column;gap:14px;text-align:center">
<h2 style="margin:0;${t.display};font-size:32px;line-height:1.05">Start with what matters to you.</h2>
<a href="${L(t, 'Create', true)}" style="${btn(t, 'btn', 'min-height:52px;font-size:16px')}">Create your world</a>
</section>
</main>
<footer style="border-top:1px solid ${t.dark ? t.hair : t.line};padding:20px 16px;display:flex;flex-wrap:wrap;gap:14px;font-size:13px;color:${t.muted}"><span>© 2026 Panalo</span>${['Privacy notice', 'Terms', 'For parents'].map((n) => `<a href="#" style="color:${t.muted}">${n}</a>`).join('')}</footer>
</div>`;
}

// ------------------------------------------------------------------ Log in

function field(t, id, lab, type, value, hint, extra = '') {
  return `<div style="display:flex;flex-direction:column;gap:6px">
<label for="${id}" style="font-size:14px;font-weight:600;color:${t.ink}">${lab}</label>
<input id="${id}" type="${type}" ${value ? `value="${value}" ` : ''}${hint ? `aria-describedby="${id}-h" ` : ''}style="${t.input};border-radius:${t.id === 'B' ? '10px' : t.id === 'C' ? '6px' : '0'};height:50px;padding:0 14px;font-family:${t.body};font-size:16px;box-sizing:border-box;width:100%;${extra}">
${hint ? `<p id="${id}-h" style="margin:0;font-size:13px;line-height:1.4;color:${t.muted}">${hint}</p>` : ''}
</div>`;
}

function loginForm(t, phone) {
  return `<form aria-labelledby="li-${t.id}${phone ? 'p' : ''}" style="display:flex;flex-direction:column;gap:18px;width:100%;max-width:400px">
<h1 id="li-${t.id}${phone ? 'p' : ''}" style="margin:0;${t.display};font-size:${phone ? '34px' : '44px'};line-height:1;color:${t.ink}">Log in</h1>
<p style="margin:0;font-size:16px;line-height:1.5;color:${t.muted}">We'll email you a link that signs you in. No password to remember.</p>
${field(t, `em-${t.id}${phone ? 'p' : ''}`, 'Email', 'email', '', '')}
<button type="button" style="${btn(t, 'btn', 'min-height:52px;font-size:16px;width:100%')}">${icon('mail', 18)} Email me a sign-in link</button>
<p style="margin:0;font-size:13.5px;line-height:1.45;color:${t.muted}">The link works once, for 15 minutes, on this device.</p>
<div style="border-top:1px solid ${t.dark ? t.hair : t.line};padding-top:16px;font-size:15px;color:${t.ink}">New here? <a href="${L(t, 'Create', phone)}" style="color:${t.ink};font-weight:600">Create an account</a></div>
<p style="margin:0;font-size:12.5px;line-height:1.45;color:${t.muted}">${icon('lock', 13, t.muted)} We keep only what the app needs. <a href="#" style="color:${t.muted}">Privacy notice</a></p>
</form>`;
}

export function loginDesktop(t) {
  return `<main style="min-height:900px;display:flex;flex-wrap:wrap;background:${t.bg};font-family:${t.body};color:${t.ink}">
<section aria-label="Panalo World" style="flex:1.2 1 560px;min-width:0;position:relative;background:${t.worldBg};${t.dark ? '' : `border-right:1px solid ${t.line};`}display:flex;flex-direction:column;justify-content:space-between;padding:36px 44px;box-sizing:border-box;overflow:hidden">
<a href="${L(t, 'Home')}" style="${t.wordmark};color:${t.ink};text-decoration:none;position:relative;z-index:1">Panalo World</a>
<img src="${t.world.hero}" alt="" style="position:absolute;left:-6%;top:12%;width:112%;height:auto">
<p style="position:relative;z-index:1;margin:0;${t.display};font-size:34px;line-height:1.05;max-width:16ch;color:${t.ink}">Welcome back. Your world is where you left it.</p>
</section>
<section style="flex:1 1 480px;min-width:0;display:flex;align-items:center;justify-content:center;padding:48px 40px;box-sizing:border-box">${loginForm(t)}</section>
</main>`;
}

export function loginPhone(t) {
  return `<main style="width:390px;min-height:900px;box-sizing:border-box;background:${t.bg};font-family:${t.body};color:${t.ink};display:flex;flex-direction:column">
<div style="position:relative;height:250px;overflow:hidden;background:${t.worldBg};border-bottom:1px solid ${t.dark ? t.hair : t.line}">
<a href="${L(t, 'Home', true)}" style="position:absolute;left:16px;top:16px;z-index:1;${t.wordmark};font-size:18px;color:${t.ink};text-decoration:none">Panalo World</a>
<img src="${t.world.box}" alt="" style="position:absolute;left:0;top:20px;width:390px;height:auto">
</div>
<div style="padding:28px 20px">${loginForm(t, true)}</div>
</main>`;
}

// ------------------------------------------------------------------ Create account

const STEPS = ['You', 'What matters', 'Your week', 'Your world'];

function steps(t, current, phone) {
  return `<ol aria-label="Steps" style="display:flex;gap:${phone ? '6px' : '10px'};list-style:none;margin:0;padding:0">${STEPS.map((s, i) => `<li ${i === current ? 'aria-current="step" ' : ''}style="flex:1;display:flex;flex-direction:column;gap:6px"><span aria-hidden="true" style="height:4px;background:${i <= current ? (i === current ? t.accent : t.dark ? '#ECEAE4' : t.ink) : t.sunk};border-radius:${t.id === 'B' ? '99px' : '0'}"></span>${phone ? '' : `<span style="font-size:13px;color:${i === current ? t.ink : t.muted};${i === current ? 'font-weight:600' : ''}">${i + 1}. ${s}${i < current ? ' ✓' : ''}</span>`}</li>`).join('')}</ol>`;
}

const CHIPS = [
  ['School · Cambridge AS', [['Chemistry', 1], ['Maths', 1], ['Physics', 1], ['Biology', 0], ['Economics', 0], ['English', 0]]],
  ['Sport and body', [['Football', 1], ['Running', 0], ['Swimming', 0], ['Yoga', 0]]],
  ['Making and music', [['Guitar', 1], ['Drawing', 1], ['Piano', 0], ['Coding', 0], ['Photography', 0]]],
];

const PICKED = [
  ['Chemistry', 'Full practice: original exam-style questions, question types, marking.'],
  ['Maths', 'Full practice, same as Chemistry.'],
  ['Physics', 'Full practice, same as Chemistry.'],
  ['Football', 'Your log: sessions, drills and personal bests.'],
  ['Guitar', 'Your log: minutes, songs and tempo. You choose what to track.'],
  ['Drawing', 'Your log: minutes, and a photo if you want one.'],
];

export function createDesktop(t) {
  const chipGroups = CHIPS.map(([g, list]) => `<fieldset style="border:0;margin:0;padding:0"><legend style="${label(t)};padding:0;margin-bottom:8px">${g}</legend><div style="display:flex;flex-wrap:wrap;gap:8px">${list.map(([n, on]) => `<button type="button" aria-pressed="${!!on}" style="${btn(t, on ? 'chipOn' : 'chip', 'min-height:40px;padding:0 14px;font-size:14px;font-weight:500')}">${on ? icon('check', 14) : icon('plus', 14)} ${n}</button>`).join('')}</div></fieldset>`).join('');
  const picked = PICKED.map(([n, d]) => `<li style="display:grid;grid-template-columns:110px 1fr;gap:10px;padding:9px 0;border-top:1px solid ${t.hair};font-size:13.5px"><strong style="color:${t.ink}">${n}</strong><span style="color:${t.muted};line-height:1.4">${d}</span></li>`).join('');
  return `<div style="min-height:1040px;background:${t.bg};font-family:${t.body};color:${t.ink}">
<header style="display:flex;justify-content:space-between;align-items:center;gap:24px;padding:18px 48px;border-bottom:1px solid ${t.dark ? t.hair : t.line}">
<a href="${L(t, 'Home')}" style="${t.wordmark};color:${t.ink};text-decoration:none">Panalo World</a>
<div style="flex:0 1 520px">${steps(t, 1)}</div>
<a href="#" style="color:${t.muted};font-size:14px">Save and finish later</a>
</header>
<main style="max-width:1280px;margin:0 auto;box-sizing:border-box;padding:40px 48px;display:flex;flex-wrap:wrap;gap:48px;align-items:flex-start">
<form aria-labelledby="cr-${t.id}" style="flex:1.4 1 560px;min-width:0;display:flex;flex-direction:column;gap:22px">
<div><p style="margin:0;${label(t)}">Step 2 of 4</p><h1 id="cr-${t.id}" style="margin:8px 0 0;${t.display};font-size:50px;line-height:1;color:${t.ink}">What matters to you?</h1>
<p style="margin:12px 0 0;font-size:17px;line-height:1.5;color:${t.muted};max-width:58ch">Pick as many as you like, or type anything at all. School subjects get full practice. Everything else gets a practice log you shape yourself.</p></div>
<div style="display:flex;flex-direction:column;gap:6px">
<label for="any-${t.id}" style="font-size:14px;font-weight:600">Something else?</label>
<div style="display:flex;gap:8px"><input id="any-${t.id}" value="bouldering" style="${t.input};border-radius:${t.id === 'B' ? '10px' : t.id === 'C' ? '6px' : '0'};height:50px;padding:0 14px;font-family:${t.body};font-size:16px;flex:1;box-sizing:border-box"><button type="button" style="${btn(t, 'btnGhost', 'min-height:50px')}">${icon('plus', 16)} Add “bouldering”</button></div>
<p style="margin:0;font-size:13px;color:${t.muted}">It gets its own quarter in your world, and you decide what a session means.</p>
</div>
${chipGroups}
<div style="display:flex;justify-content:space-between;gap:12px;padding-top:18px;border-top:1px solid ${t.dark ? t.hair : t.line}"><a href="#" style="${btn(t, 'btnGhost')}">Back</a><button type="button" style="${btn(t, 'btn', 'padding:0 28px')}">Continue · 6 chosen</button></div>
</form>
<aside aria-labelledby="pv-${t.id}" style="flex:1 1 380px;min-width:0;display:flex;flex-direction:column;gap:16px">
<section style="${t.card};border-radius:${t.r};overflow:hidden">
<img src="${t.world.box}" alt="Preview: six quarters laid out around your room, two plots left open." style="display:block;width:100%;height:auto">
<div style="padding:14px 16px;border-top:1px solid ${t.dark ? t.hair : t.line}"><h2 id="pv-${t.id}" style="margin:0;${t.head};font-size:18px">Your world will start as card.</h2><p style="margin:6px 0 0;font-size:13.5px;line-height:1.45;color:${t.muted}">Six quarters, all plain card for now. Two plots stay open for whatever you take up next. (Example preview.)</p></div>
</section>
<section style="${t.card};border-radius:${t.r};padding:14px 16px">
<h2 style="margin:0 0 4px;${label(t)}">How each will work</h2>
<ul style="margin:0;padding:0;list-style:none">${picked}</ul>
</section>
</aside>
</main>
</div>`;
}

export function createPhone(t) {
  const sel = `${t.input};border-radius:${t.id === 'B' ? '10px' : t.id === 'C' ? '6px' : '0'};height:50px;padding:0 12px;font-family:${t.body};font-size:16px;box-sizing:border-box;width:100%`;
  return `<main style="width:390px;min-height:1220px;box-sizing:border-box;background:${t.bg};font-family:${t.body};color:${t.ink}">
<header style="padding:16px 20px;display:flex;flex-direction:column;gap:14px;border-bottom:1px solid ${t.dark ? t.hair : t.line}">
<div style="display:flex;justify-content:space-between;align-items:center"><a href="${L(t, 'Home', true)}" style="${t.wordmark};font-size:18px;color:${t.ink};text-decoration:none">Panalo World</a><span style="font-size:13px;color:${t.muted}">Step 1 of 4</span></div>
${steps(t, 0, true)}
</header>
<form aria-labelledby="crp-${t.id}" style="padding:24px 20px 32px;display:flex;flex-direction:column;gap:18px">
<h1 id="crp-${t.id}" style="margin:0;${t.display};font-size:34px;line-height:1.02">Create your account</h1>
<p style="margin:0;font-size:15.5px;line-height:1.5;color:${t.muted}">Just enough to keep your world safe. You can change all of it later.</p>
${field(t, `fn-${t.id}`, 'First name', 'text', 'Mira', 'Only shown to you.')}
${field(t, `cem-${t.id}`, 'Email', 'email', 'mira@example.com', 'For sign-in links. Nothing else unless you ask.')}
<fieldset style="border:0;margin:0;padding:0;display:flex;flex-direction:column;gap:6px"><legend style="font-size:14px;font-weight:600;padding:0;margin-bottom:6px">Month and year of birth</legend>
<div style="display:flex;gap:8px"><label style="flex:1.3"><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Month</span><select style="${sel}"><option>December</option></select></label><label style="flex:1"><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Year</span><select style="${sel}"><option>2010</option></select></label></div>
<p style="margin:0;font-size:13px;color:${t.muted}">We ask so we can follow the rules for people under 18. We don't need the day.</p></fieldset>
<section aria-labelledby="gd-${t.id}" style="${t.card};border-radius:${t.r};padding:14px 16px;display:flex;flex-direction:column;gap:12px">
<h2 id="gd-${t.id}" style="margin:0;${t.head};font-size:17px">A parent or guardian needs to agree</h2>
<p style="margin:0;font-size:14px;line-height:1.5;color:${t.muted}">You're 16, so we'll email them a short explanation and a button to agree. Until they do, nothing you enter is stored.</p>
${field(t, `ge-${t.id}`, 'Their email', 'email', '', '')}
</section>
<label style="display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.45"><input type="checkbox" style="width:22px;height:22px;margin:0;flex:none;accent-color:${t.dark ? '#ECEAE4' : t.ink}"><span>I've read the <a href="#" style="color:${t.ink}">privacy notice</a> and the <a href="#" style="color:${t.ink}">terms</a>.</span></label>
<button type="button" style="${btn(t, 'btn', 'min-height:52px;font-size:16px;width:100%')}">Continue</button>
<p style="margin:0;text-align:center;font-size:14.5px">Already have an account? <a href="${L(t, 'Login', true)}" style="color:${t.ink};font-weight:600">Log in</a></p>
</form>
</main>`;
}

export { PROPOSAL };
