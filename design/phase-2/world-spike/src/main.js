// Demo shell for the World spike. Not part of the measured World bundle.
import { createWorld, PRESETS, TIERS } from './world.js';
import { worldAtWeek, WEEKS } from './example.js';

const startedAt = performance.now();
const params = new URLSearchParams(location.search);
const canvas = document.getElementById('world');
const ui = params.get('ui') !== '0';
document.body.classList.toggle('no-ui', !ui);

let week = +(params.get('week') || WEEKS);
const world = createWorld(canvas, {
  preset: params.get('preset') || 'maquette',
  tier: params.get('tier') || 'auto',
  autoRotate: params.get('rotate') === '1',
  azimuth: params.has('az') ? +params.get('az') : undefined,
  elevation: params.has('el') ? +params.get('el') : undefined,
  fitMargin: params.has('fit') ? +params.get('fit') : undefined,
  continuous: params.get('continuous') === '1',
  preserveDrawingBuffer: params.get('shot') === '1',
  startedAt,
});
world.setState(worldAtWeek(week));
if (params.get('focus')) world.focus(params.get('focus'), 0);
addEventListener('resize', () => world.resize());
window.__spike = { world, worldAtWeek };

if (ui) {
  const $ = (s) => document.querySelector(s);
  const presetBox = $('#presets');
  for (const [id, p] of Object.entries(PRESETS)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = p.label;
    b.setAttribute('aria-pressed', String(id === (params.get('preset') || 'maquette')));
    b.addEventListener('click', () => {
      world.setPreset(id);
      document.documentElement.dataset.preset = id;
      presetBox.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
    presetBox.append(b);
  }
  document.documentElement.dataset.preset = params.get('preset') || 'maquette';
  const tierSel = $('#tier');
  for (const t of ['auto', ...Object.keys(TIERS)]) tierSel.add(new Option(t, t));
  tierSel.value = params.get('tier') || 'auto';
  tierSel.addEventListener('change', () => { if (tierSel.value !== 'auto') world.setTier(tierSel.value); });
  const weekIn = $('#week');
  const weekOut = $('#weekOut');
  weekIn.max = WEEKS;
  weekIn.value = week;
  const text = $('#text');
  const showText = () => { text.replaceChildren(...world.describe().map((l) => Object.assign(document.createElement('li'), { textContent: l }))); };
  const setWeek = (w) => { week = w; weekOut.textContent = `Week ${w} of ${WEEKS}`; world.setState(worldAtWeek(w)); showText(); };
  weekIn.addEventListener('input', () => setWeek(+weekIn.value));
  setWeek(week);
  const focusSel = $('#focus');
  focusSel.add(new Option('Whole world', ''));
  for (const q of worldAtWeek(WEEKS).quarters) focusSel.add(new Option(q.name, q.id));
  focusSel.addEventListener('change', () => world.focus(focusSel.value || null));
  $('#rotate').addEventListener('change', (e) => world.setAutoRotate(e.target.checked));
  const out = $('#stats');
  setInterval(() => {
    const s = world.stats();
    out.textContent = `tier ${s.tier} · ${s.fps ?? '–'} fps (p95 ${s.frameMsP95 ?? '–'} ms) · first frame ${s.firstFrameMs ?? '–'} ms · ${s.drawCalls} draws · ${s.triangles.toLocaleString()} tris · ~${s.estGpuMB} MB`;
  }, 500);
}
