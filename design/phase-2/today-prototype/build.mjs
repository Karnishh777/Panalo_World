// Bundles the prototype into dist/ (index.html, app.js, assets/) so it can be opened from any static host.
// The source imports the direction tokens and helpers from ../directions/src, so the boards and the
// prototype share one set of values.
import { build } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

mkdirSync('dist/assets', { recursive: true });
await build({ entryPoints: ['app.js'], outfile: 'dist/app.js', bundle: true, format: 'esm', target: 'es2022', minify: false, legalComments: 'none', logLevel: 'warning' });
writeFileSync('dist/index.html', readFileSync('index.html', 'utf8'));
cpSync('assets', 'dist/assets', { recursive: true });
console.log('dist/ written');
