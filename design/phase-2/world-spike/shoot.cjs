// Renders stills of the spike for the design boards. Usage: node shoot.cjs [outDir]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const serve = require('./serve.cjs');
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const out = path.resolve(process.argv[2] || 'shots');
const only = process.argv[3];
fs.mkdirSync(out, { recursive: true });
const SHOTS = [
  // name, w, h, query
  ['hero', 1440, 900, 'fit=0.92'],
  ['focus', 1440, 900, 'focus=chem&az=0.9&el=0.5&fit=0.8'],
  ['phone', 390, 560, 'fit=0.96'],
  ['box', 520, 390, 'fit=0.96&el=0.7'],
];
(async () => {
  const server = await serve(__dirname);
  const port = server.address().port;
  const browser = await chromium.launch({ args: ARGS });
  const errors = [];
  for (const preset of ['maquette', 'painted', 'lamplight']) {
    for (const [name, w, h, q] of SHOTS) {
      if (only && only !== `${preset}-${name}`) continue;
      const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
      page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${preset}-${name}: ${m.text()}`); });
      page.on('pageerror', (e) => errors.push(`${preset}-${name}: ${e.message}`));
      await page.goto(`http://localhost:${port}/index.html?ui=0&shot=1&tier=high&preset=${preset}&${q}`);
      await page.waitForFunction(() => window.__spike && window.__spike.world.stats().firstFrameMs !== null, null, { timeout: 60000 });
      await page.waitForTimeout(400);
      const file = path.join(out, `world-${preset}-${name}.jpg`);
      await page.screenshot({ path: file, type: 'jpeg', quality: 86 });
      console.log(file, JSON.stringify(await page.evaluate(() => window.__spike.world.stats())));
      await page.close();
    }
  }
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no console errors');
  await browser.close();
  server.close();
})();
