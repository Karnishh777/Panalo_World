// Measures the spike against WORLD_SPEC budgets. Usage: node measure.cjs
// Caveat: this container has no GPU. Chromium draws with SwiftShader (a CPU
// rasteriser), so frame times here are a pessimistic floor, not a phone.
const { chromium } = require('playwright');
const fs = require('fs');
const serve = require('./serve.cjs');
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const PROFILES = [
  { id: 'desktop-auto', label: 'Desktop 1440×900, DPR 1, no throttle, tier auto', viewport: { width: 1440, height: 900 }, dsf: 1, cpu: 1, tier: 'auto' },
  { id: 'phone-auto', label: 'Phone 390×844, DPR 2, CPU ÷4, tier auto', viewport: { width: 390, height: 844 }, dsf: 2, cpu: 4, tier: 'auto' },
  { id: 'phone-low', label: 'Phone 390×844, DPR 2, CPU ÷4, tier low', viewport: { width: 390, height: 844 }, dsf: 2, cpu: 4, tier: 'low' },
];
(async () => {
  const server = await serve(__dirname);
  const port = server.address().port;
  const browser = await chromium.launch({ args: ARGS });
  const results = [];
  for (const prof of PROFILES) {
    for (const preset of ['maquette', 'painted', 'lamplight']) {
      const ctx = await browser.newContext({ viewport: prof.viewport, deviceScaleFactor: prof.dsf });
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: prof.cpu });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(`http://localhost:${port}/index.html?ui=0&continuous=1&rotate=1&tier=${prof.tier}&preset=${preset}`);
      await page.waitForFunction(() => window.__spike && window.__spike.world.stats().firstFrameMs !== null, null, { timeout: 120000 });
      await page.waitForTimeout(9000);
      const s = await page.evaluate(() => window.__spike.world.stats());
      const nav = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { domContentLoaded: Math.round(n.domContentLoadedEventEnd) }; });
      results.push({ profile: prof.id, label: prof.label, preset, ...s, ...nav, errors });
      console.log(prof.id, preset, JSON.stringify(s));
      await ctx.close();
    }
  }
  fs.writeFileSync('dist/measure.json', JSON.stringify(results, null, 2));
  await browser.close();
  server.close();
})();
