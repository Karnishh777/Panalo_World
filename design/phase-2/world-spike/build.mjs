// Bundles the spike and reports the World JS budget (WORLD_SPEC: <= 250 KB gzip).
import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

mkdirSync('dist', { recursive: true });
const common = { bundle: true, minify: true, format: 'esm', target: 'es2022', legalComments: 'none', logLevel: 'warning' };
await build({ ...common, entryPoints: ['src/main.js'], outfile: 'dist/spike.js' });
await build({ ...common, entryPoints: ['src/world.js'], outfile: 'dist/world-only.js' });
const report = {};
for (const f of ['dist/world-only.js', 'dist/spike.js']) {
  const buf = readFileSync(f);
  report[f] = { rawKB: +(buf.length / 1024).toFixed(1), gzipKB: +(gzipSync(buf, { level: 9 }).length / 1024).toFixed(1) };
}
writeFileSync('dist/size.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
