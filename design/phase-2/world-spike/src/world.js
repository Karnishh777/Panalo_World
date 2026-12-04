// Panalo World — Phase 2 World spike.
// A procedural diorama on three.js with an imperative API:
//   const world = createWorld(canvas, { preset, tier });
//   world.setState(state); world.setPreset('lamplight'); world.focus('chem');
//   world.stats(); world.dispose();
// PROTOTYPE: not production code. Built to answer WORLD_SPEC.md §"What Phase 2
// must prove" (bundle size, first frame, frame time, draw calls, memory).

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// ---------------------------------------------------------------- the ladder

export const LADDER = [
  { id: 'card', name: 'Card', color: 0xc9a877 },
  { id: 'plywood', name: 'Plywood', color: 0xd9c092 },
  { id: 'pine', name: 'Pine', color: 0xe6c98f },
  { id: 'oak', name: 'Oak', color: 0xb98a52 },
  { id: 'walnut', name: 'Walnut', color: 0x6e4b32 },
  { id: 'teak', name: 'Teak', color: 0x9a6638 },
  { id: 'brass', name: 'Brass', color: 0xc9a646, metal: true },
  { id: 'marble', name: 'Marble', color: 0xeceae6, gloss: true },
];

// ---------------------------------------------------------------- presets

const PAINT = {
  chem: 0xd8643a, maths: 0x33507a, physics: 0x7e9b6f, football: 0xe3b04b,
  guitar: 0xb5524b, drawing: 0x6f8fb8, general: 0x8c7a66,
};

export const PRESETS = {
  maquette: {
    label: 'A · Maquette',
    background: 0xf2f1ec,
    shading: 'standard',
    toneMapping: THREE.NeutralToneMapping,
    exposure: 1.0,
    hemi: [0xffffff, 0xd6d2c8, 1.7],
    sun: { color: 0xffffff, intensity: 2.1, pos: [9, 15, 7] },
    edges: { color: 0x1a1a1a, opacity: 0.5 },
    shadowOpacity: 0.13,
    glow: false,
    stars: false,
    fog: null,
    colors: {
      plinth: 0xffffff, rim: 0x1a1a1a, wall: 0xf7f6f2, roof: 0xebe9e3, path: 0xdedbd3,
      window: 0x3b3b3b, windowLit: 0x3b3b3b, tree: 0xeadcc1, trunk: 0xcbb48f,
      lampOff: 0xffffff, lampOn: 0xd9a441, landmark: 0xffffff, landmarkTop: 0xc9a646,
      accent: 0xff5a1f, turf: 0xeeece6, line: 0xffffff, bed: 0xffffff, rug: 0xe2ded5,
      desk: 0xd9c092, book: 0xffffff, bookDark: 0x2a2a2a, frontier: 0xffffff, frontierLine: 0x1a1a1a,
    },
    roofByQuarter: false,
  },
  painted: {
    label: 'B · Painted',
    background: 0xf6eedf,
    shading: 'toon',
    toneMapping: THREE.NoToneMapping,
    exposure: 1.0,
    hemi: [0xfff6e5, 0x8a7a66, 1.35],
    sun: { color: 0xfff0d6, intensity: 2.3, pos: [10, 16, 4] },
    edges: { color: 0x2a2118, opacity: 0.85 },
    shadowOpacity: 0.2,
    glow: false,
    stars: false,
    fog: null,
    colors: {
      plinth: 0xa9c78a, rim: 0x7a5a3a, wall: 0xf3e6cc, roof: 0xd8643a, path: 0xead9b5,
      window: 0x33507a, windowLit: 0x33507a, tree: 0x6f9a5b, trunk: 0x7a5a3a,
      lampOff: 0xede3cf, lampOn: 0xf2c14e, landmark: 0xf3e6cc, landmarkTop: 0xe3b04b,
      accent: 0xf26a21, turf: 0x86b26c, line: 0xfdf8ec, bed: 0x6f8fb8, rug: 0xd8643a,
      desk: 0xb98a52, book: 0xd8643a, bookDark: 0x33507a, frontier: 0xfdf8ec, frontierLine: 0x2a2118,
    },
    roofByQuarter: true,
  },
  lamplight: {
    label: 'C · Lamplight',
    background: 0x0b0b0d,
    shading: 'standard',
    toneMapping: THREE.NeutralToneMapping,
    exposure: 1.05,
    hemi: [0x7c8cc0, 0x1a1a20, 1.45],
    sun: { color: 0xb4c4ff, intensity: 1.1, pos: [-7, 13, -5] },
    edges: null,
    shadowOpacity: 0.35,
    glow: true,
    stars: true,
    fog: [0x0b0b0d, 26, 58],
    homeLight: { color: 0xffb547, intensity: 7, distance: 9 },
    colors: {
      plinth: 0x202026, rim: 0x0a0a0b, wall: 0x46464f, roof: 0x2b2b33, path: 0x3a3a42,
      window: 0x18181c, windowLit: 0xffb547, tree: 0x2e4038, trunk: 0x3a3027,
      lampOff: 0x4a4a52, lampOn: 0xffc46b, landmark: 0x55555f, landmarkTop: 0xffb547,
      accent: 0xffb547, turf: 0x2a3a2f, line: 0x8a978d, bed: 0x3b4870, rug: 0x5a3f2f,
      desk: 0x544232, book: 0x6a6a74, bookDark: 0x30303a, frontier: 0x2c2c33, frontierLine: 0x6a6a74,
    },
    emissive: { windowLit: 1.6, lampOn: 2.2, accent: 2.0, landmarkTop: 1.2 },
    roofByQuarter: false,
  },
};

export const TIERS = {
  high: { dpr: 2, shadows: true, shadowSize: 2048, glow: true, loop: true },
  medium: { dpr: 1.5, shadows: true, shadowSize: 1024, glow: true, loop: true },
  low: { dpr: 1, shadows: false, shadowSize: 0, glow: true, loop: true },
  still: { dpr: 1, shadows: false, shadowSize: 0, glow: true, loop: false },
};
const TIER_ORDER = ['high', 'medium', 'low', 'still'];

// ---------------------------------------------------------------- primitives

const UNIT = (() => {
  const box = new THREE.BoxGeometry(1, 1, 1);
  const cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 18);
  const cyl8 = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
  const hex = new THREE.CylinderGeometry(1, 1, 1, 6);
  const round = new THREE.CylinderGeometry(1, 1, 1, 40);
  const cone = new THREE.ConeGeometry(0.5, 1, 18);
  const cone8 = new THREE.ConeGeometry(0.5, 1, 8);
  const pyramid = new THREE.ConeGeometry(0.5, 1, 4);
  const sphere = new THREE.SphereGeometry(0.5, 16, 12);
  const ring = new THREE.TorusGeometry(0.5, 0.04, 6, 32);
  // Gable prism: ridge along x, apex at +y; spans -0.5..0.5 on every axis.
  const prism = new THREE.CylinderGeometry(0.5, 0.5, 1, 3);
  prism.applyMatrix4(new THREE.Matrix4().makeRotationZ(-Math.PI / 2));
  prism.applyMatrix4(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
  prism.applyMatrix4(new THREE.Matrix4().makeTranslation(0, -0.125, 0));
  prism.applyMatrix4(new THREE.Matrix4().makeScale(1, 1 / 0.75, 1 / 0.866));
  pyramid.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI / 4));
  return { box, cyl, cyl8, hex, round, cone, cone8, pyramid, sphere, ring, prism };
})();

const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
function mat(x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0, rz = 0) {
  _e.set(rx, ry, rz);
  _q.setFromEuler(_e);
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q, new THREE.Vector3(sx, sy, sz));
}

// Deterministic randomness so the same state always draws the same world.
function rng(seedText) {
  let h = 1779033703 ^ seedText.length;
  for (let i = 0; i < seedText.length; i++) {
    h = Math.imul(h ^ seedText.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

// A batch collects transformed primitives per material key and merges them,
// so the whole world draws in a few dozen calls whatever its size.
class Batch {
  constructor() {
    this.parts = new Map();
    this.edgeParts = [];
    this.glow = [];
  }
  add(geo, key, m, opts = {}) {
    const g = geo.clone().applyMatrix4(m);
    if (!this.parts.has(key)) this.parts.set(key, []);
    this.parts.get(key).push(g);
    if (opts.edges !== false) this.edgeParts.push(new THREE.EdgesGeometry(g, 30));
    return g;
  }
  // Child frame: transform local placements into a parent frame.
  frame(parent) {
    const self = this;
    return {
      add(geo, key, m, opts) { return self.add(geo, key, new THREE.Matrix4().multiplyMatrices(parent, m), opts); },
      glowAt(x, y, z, size = 1) {
        const v = new THREE.Vector3(x, y, z).applyMatrix4(parent);
        self.glow.push([v.x, v.y, v.z, size]);
      },
    };
  }
}

// ---------------------------------------------------------------- materials

function toonRamp() {
  const data = new Uint8Array([90, 170, 255]);
  const t = new THREE.DataTexture(data, 3, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
}

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeMaterials(preset) {
  const cache = new Map();
  const ramp = preset.shading === 'toon' ? toonRamp() : null;
  const em = preset.emissive || {};
  function colorFor(key) {
    if (key.startsWith('ladder')) return LADDER[+key.slice(6)].color;
    if (key.startsWith('paint:')) return PAINT[key.slice(6)] ?? PAINT.general;
    return preset.colors[key] ?? 0xff00ff;
  }
  function get(key) {
    if (cache.has(key)) return cache.get(key);
    const color = colorFor(key);
    let m;
    if (preset.shading === 'toon') {
      m = new THREE.MeshToonMaterial({ color, gradientMap: ramp });
    } else {
      const opts = { color, roughness: 0.88, metalness: 0 };
      if (key.startsWith('ladder')) {
        const step = LADDER[+key.slice(6)];
        if (step.metal) Object.assign(opts, { metalness: 0.75, roughness: 0.35 });
        if (step.gloss) Object.assign(opts, { roughness: 0.3 });
        if (preset.emissive) Object.assign(opts, { emissive: color, emissiveIntensity: 0.16 });
      }
      if (em[key]) Object.assign(opts, { emissive: color, emissiveIntensity: em[key] });
      if (key === 'accent' && !em[key]) Object.assign(opts, { emissive: color, emissiveIntensity: 0.25 });
      m = new THREE.MeshStandardMaterial(opts);
    }
    if (key === 'frontier') {
      m.transparent = true;
      m.opacity = 0.45;
      m.depthWrite = false;
    }
    cache.set(key, m);
    return m;
  }
  return { get, dispose() { cache.forEach((m) => m.dispose()); ramp?.dispose(); } };
}

// ---------------------------------------------------------------- layout

const RING_R = 6.0;
const TILE_R = 2.2;
const HOME_R = 2.4;
const PLINTH_R = 9.4;

function slots(state) {
  const n = state.quarters.length + (state.frontier || 0);
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.PI * 0.08;
    out.push({ a, x: Math.cos(a) * RING_R, z: Math.sin(a) * RING_R });
  }
  return out;
}

export function layoutOf(state) {
  const s = slots(state);
  const map = {};
  state.quarters.forEach((q, i) => { map[q.id] = s[i]; });
  return map;
}

// ---------------------------------------------------------------- builders

function tileTop(level) { return 0.2 + level * 0.035; }

function buildHome(b, state) {
  const lvl = Math.max(0, Math.min(7, state.home?.level ?? 0));
  const top = tileTop(lvl) + 0.04;
  b.add(UNIT.round, `ladder${lvl}`, mat(0, top / 2, 0, HOME_R, top, HOME_R));
  const f = b.frame(mat(0, top, 0, 1, 1, 1, 0));
  // Cut-away room: two walls, open to the default camera.
  f.add(UNIT.box, `ladder${lvl}`, mat(0, 0.04, 0, 2.0, 0.08, 1.6));
  f.add(UNIT.box, 'wall', mat(0, 0.68, -0.8, 2.0, 1.25, 0.07));
  f.add(UNIT.box, 'wall', mat(-1.0, 0.68, 0, 0.07, 1.25, 1.6));
  f.add(UNIT.box, 'windowLit', mat(0.4, 0.82, -0.76, 0.62, 0.42, 0.02));
  f.add(UNIT.cyl, 'rug', mat(0.15, 0.085, 0.25, 0.95, 0.01, 0.95), { edges: false });
  f.add(UNIT.box, 'bed', mat(-0.52, 0.2, 0.38, 0.85, 0.24, 0.55));
  f.add(UNIT.box, 'wall', mat(-0.84, 0.36, 0.38, 0.14, 0.1, 0.4));
  f.add(UNIT.box, 'desk', mat(0.45, 0.5, -0.56, 0.82, 0.05, 0.38));
  for (const [dx, dz] of [[-0.36, -0.15], [0.36, -0.15], [-0.36, 0.15], [0.36, 0.15]]) {
    f.add(UNIT.box, 'desk', mat(0.45 + dx, 0.29, -0.56 + dz, 0.04, 0.4, 0.04), { edges: false });
  }
  f.add(UNIT.box, 'desk', mat(0.45, 0.28, -0.2, 0.3, 0.04, 0.28));
  f.add(UNIT.cyl, 'lampOn', mat(0.72, 0.65, -0.62, 0.03, 0.26, 0.03), { edges: false });
  f.add(UNIT.cone, 'lampOn', mat(0.72, 0.79, -0.62, 0.16, 0.12, 0.16));
  f.glowAt(0.72, 0.75, -0.62, 1.4);
  f.glowAt(0.4, 0.82, -0.7, 2.2);
  f.add(UNIT.box, 'desk', mat(-0.9, 0.5, -0.45, 0.14, 0.85, 0.55));
  const r = rng('home-books');
  for (let i = 0; i < 9; i++) {
    const row = Math.floor(i / 3);
    f.add(UNIT.box, i % 2 ? 'book' : 'bookDark', mat(-0.86, 0.22 + row * 0.27, -0.62 + (i % 3) * 0.16 + r() * 0.03, 0.12, 0.2, 0.06), { edges: false });
  }
  f.add(UNIT.cyl, 'desk', mat(0.82, 0.16, 0.55, 0.16, 0.16, 0.16));
  f.add(UNIT.sphere, 'tree', mat(0.82, 0.33, 0.55, 0.3, 0.26, 0.3));
}

function building(f, kind, q, preset, level) {
  const roof = preset.roofByQuarter ? `paint:${q.paint || q.id}` : 'roof';
  const win = q.recent ? 'windowLit' : 'window';
  const glowWin = q.recent;
  if (kind === 'pitch') {
    f.add(UNIT.box, 'turf', mat(0, 0.02, 0, 2.3, 0.04, 1.45), { edges: true });
    const L = 'line';
    f.add(UNIT.box, L, mat(0, 0.045, -0.7, 2.2, 0.01, 0.03), { edges: false });
    f.add(UNIT.box, L, mat(0, 0.045, 0.7, 2.2, 0.01, 0.03), { edges: false });
    f.add(UNIT.box, L, mat(-1.1, 0.045, 0, 0.03, 0.01, 1.4), { edges: false });
    f.add(UNIT.box, L, mat(1.1, 0.045, 0, 0.03, 0.01, 1.4), { edges: false });
    f.add(UNIT.box, L, mat(0, 0.045, 0, 0.03, 0.01, 1.4), { edges: false });
    f.add(UNIT.ring, L, mat(0, 0.045, 0, 0.6, 0.6, 0.6, 0, Math.PI / 2), { edges: false });
    for (const sx of [-1, 1]) {
      f.add(UNIT.box, L, mat(sx * 1.12, 0.17, -0.22, 0.03, 0.3, 0.03), { edges: false });
      f.add(UNIT.box, L, mat(sx * 1.12, 0.17, 0.22, 0.03, 0.3, 0.03), { edges: false });
      f.add(UNIT.box, L, mat(sx * 1.12, 0.32, 0, 0.03, 0.03, 0.47), { edges: false });
    }
    if (level >= 3) {
      for (const [x, z] of [[-1.25, -0.82], [1.25, -0.82], [-1.25, 0.82], [1.25, 0.82]]) {
        f.add(UNIT.cyl8, 'wall', mat(x, 0.8, z, 0.05, 1.6, 0.05), { edges: false });
        f.add(UNIT.box, glowWin ? 'windowLit' : 'wall', mat(x, 1.62, z, 0.22, 0.12, 0.08));
        if (glowWin) f.glowAt(x, 1.62, z, 1.6);
      }
    }
    if (level >= 5) {
      for (let s = 0; s < 3; s++) f.add(UNIT.box, 'wall', mat(0, 0.08 + s * 0.09, -0.95 - s * 0.12, 1.6, 0.16 + s * 0.18, 0.14));
    }
    return;
  }
  if (kind === 'stage') {
    f.add(UNIT.cyl8, 'wall', mat(0, 0.12, 0, 1.8, 0.24, 1.8));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      f.add(UNIT.cyl, 'wall', mat(Math.cos(a) * 0.75, 0.68, Math.sin(a) * 0.75, 0.08, 0.9, 0.08), { edges: false });
    }
    f.add(UNIT.cone8, roof, mat(0, 1.37, 0, 2.15, 0.55, 2.15));
    f.add(UNIT.sphere, 'landmarkTop', mat(0, 1.7, 0, 0.12, 0.12, 0.12));
    if (glowWin) f.glowAt(0, 0.9, 0, 3.2);
    return;
  }
  if (kind === 'studio') {
    f.add(UNIT.box, 'wall', mat(0, 0.38, 0, 1.4, 0.76, 1.0));
    f.add(UNIT.box, roof, mat(0, 0.86, -0.05, 1.5, 0.08, 1.15, 0, 0.26));
    f.add(UNIT.box, win, mat(0, 0.42, 0.51, 1.1, 0.36, 0.02));
    if (glowWin) f.glowAt(0, 0.42, 0.6, 2.4);
    return;
  }
  // study: a hall, with a silhouette per subject
  if (q.variant === 'observatory') {
    f.add(UNIT.cyl, 'wall', mat(0, 0.4, 0, 1.3, 0.8, 1.3));
    f.add(UNIT.sphere, roof, mat(0, 0.8, 0, 1.3, 1.1, 1.3));
    f.add(UNIT.box, 'window', mat(0, 1.0, 0.45, 0.16, 0.5, 0.3, 0, -0.5), { edges: false });
    f.add(UNIT.box, win, mat(0.35, 0.4, 0.62, 0.18, 0.24, 0.03));
    f.add(UNIT.box, win, mat(-0.35, 0.4, 0.62, 0.18, 0.24, 0.03));
    if (glowWin) { f.glowAt(0.35, 0.4, 0.7, 1.3); f.glowAt(-0.35, 0.4, 0.7, 1.3); }
    return;
  }
  f.add(UNIT.box, 'wall', mat(0, 0.4, 0, 1.5, 0.8, 1.0));
  f.add(UNIT.prism, roof, mat(0, 1.02, 0, 1.62, 0.45, 1.12));
  for (const x of [-0.48, 0.48]) {
    f.add(UNIT.box, win, mat(x, 0.46, 0.51, 0.2, 0.28, 0.03));
    if (glowWin) f.glowAt(x, 0.46, 0.6, 1.2);
  }
  f.add(UNIT.box, 'window', mat(0, 0.25, 0.51, 0.24, 0.42, 0.03));
  if (level >= 3) {
    for (const x of [-0.6, -0.2, 0.2, 0.6]) f.add(UNIT.cyl, 'wall', mat(x, 0.4, 0.72, 0.09, 0.8, 0.09), { edges: false });
    f.add(UNIT.box, 'wall', mat(0, 0.83, 0.72, 1.5, 0.07, 0.34));
  }
  if (level >= 5) f.add(UNIT.sphere, 'landmarkTop', mat(0, 1.32, 0, 0.32, 0.32, 0.32));
  if (q.variant === 'tower') {
    f.add(UNIT.box, 'wall', mat(0.95, 0.8, -0.15, 0.46, 1.6, 0.46));
    f.add(UNIT.pyramid, roof, mat(0.95, 1.83, -0.15, 0.66, 0.46, 0.66));
    f.add(UNIT.box, win, mat(0.95, 1.25, 0.09, 0.14, 0.2, 0.02));
    if (glowWin) f.glowAt(0.95, 1.25, 0.15, 1.1);
  }
  if (q.variant === 'lab') {
    f.add(UNIT.cyl, 'wall', mat(-0.5, 1.25, -0.2, 0.16, 0.5, 0.16), { edges: false });
    f.add(UNIT.sphere, 'landmarkTop', mat(-0.5, 1.55, -0.2, 0.24, 0.24, 0.24));
  }
}

function detail(f, kind, i, x, z, r) {
  const t = (i + Math.floor(r() * 2)) % 2;
  if (t === 0) {
    const h = 0.35 + r() * 0.25;
    f.add(UNIT.cyl8, 'trunk', mat(x, h * 0.35, z, 0.06, h * 0.7, 0.06), { edges: false });
    f.add(UNIT.sphere, 'tree', mat(x, h * 0.8, z, 0.36, 0.42, 0.36));
    return;
  }
  if (kind === 'study') {
    for (let k = 0; k < 3; k++) f.add(UNIT.box, k % 2 ? 'bookDark' : 'book', mat(x, 0.03 + k * 0.05, z, 0.24, 0.045, 0.17, r() * 0.6), { edges: k === 2 });
  } else if (kind === 'pitch') {
    f.add(UNIT.box, 'wall', mat(x, 0.08, z, 0.42, 0.06, 0.12, r() * 3));
    f.add(UNIT.cyl8, 'line', mat(x + 0.12, 0.26, z, 0.02, 0.5, 0.02), { edges: false });
    f.add(UNIT.box, 'accent', mat(x + 0.18, 0.44, z, 0.12, 0.08, 0.01), { edges: false });
  } else if (kind === 'stage') {
    f.add(UNIT.box, 'bookDark', mat(x, 0.15, z, 0.2, 0.3, 0.18, r() * 3));
  } else {
    f.add(UNIT.box, 'desk', mat(x, 0.25, z, 0.04, 0.5, 0.04, 0, 0.25), { edges: false });
    f.add(UNIT.box, 'book', mat(x, 0.36, z + 0.05, 0.3, 0.24, 0.02, 0, 0.25));
  }
}

function buildQuarter(b, q, slot, preset) {
  const lvl = Math.max(0, Math.min(7, q.level ?? 0));
  const top = tileTop(lvl);
  // Front of the building faces the home at the centre.
  const facing = Math.atan2(-slot.x, -slot.z);
  b.add(UNIT.hex, `ladder${lvl}`, mat(slot.x, top / 2, slot.z, TILE_R, top, TILE_R, facing + Math.PI / 6));
  // Path to the home.
  const len = RING_R - TILE_R - HOME_R + 0.3;
  const mid = HOME_R + len / 2 - 0.15;
  b.add(UNIT.box, 'path', mat(Math.cos(slot.a) * mid, 0.04, Math.sin(slot.a) * mid, 0.42, 0.08, len, facing), { edges: false });

  const f = b.frame(mat(slot.x, top, slot.z, 1, 1, 1, facing));
  building(f, q.kind, q, preset, lvl);

  // Lanterns: twelve weeks of consistency, lit by real sessions.
  const lit = Math.max(0, Math.min(12, q.lanterns ?? 0));
  for (let i = 0; i < 12; i++) {
    const a = Math.PI / 2 + (i + 0.5) * (Math.PI * 2 / 12);
    const x = Math.cos(a) * 1.78;
    const z = Math.sin(a) * 1.78;
    f.add(UNIT.cyl8, 'wall', mat(x, 0.22, z, 0.035, 0.44, 0.035), { edges: false });
    f.add(UNIT.box, i < lit ? 'lampOn' : 'lampOff', mat(x, 0.48, z, 0.1, 0.1, 0.1));
    if (i < lit) f.glowAt(x, 0.48, z, 0.9);
  }

  // Details: evidence of skill, placed deterministically.
  const r = rng(q.id);
  const n = Math.max(0, Math.min(12, q.details ?? 0));
  const ringR = q.kind === 'pitch' ? 1.42 : 1.32;
  for (let i = 0; i < n; i++) {
    let a = -Math.PI / 2 + (i + 1) * (Math.PI * 2 / (n + 1)) + (r() - 0.5) * 0.18;
    if (Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < 0.45) a += 0.6;
    const rr = ringR + (r() - 0.5) * 0.14;
    detail(f, q.kind, i, Math.cos(a) * rr, Math.sin(a) * rr, r);
  }

  // Landmarks: permanent milestones on the outer edge.
  const lm = Math.max(0, Math.min(3, q.landmarks ?? 0));
  for (let i = 0; i < lm; i++) {
    const a = -Math.PI / 2 + (i - (lm - 1) / 2) * 0.55;
    const x = Math.cos(a) * 1.5;
    const z = Math.sin(a) * 1.5;
    const h = 1.0 + i * 0.25;
    f.add(UNIT.box, 'landmark', mat(x, h / 2, z, 0.2, h, 0.2));
    f.add(UNIT.pyramid, 'landmarkTop', mat(x, h + 0.12, z, 0.28, 0.24, 0.28));
    f.glowAt(x, h + 0.12, z, 0.8);
  }

  // The one accent: what is live or next today.
  if (q.live) {
    f.add(UNIT.cyl8, 'accent', mat(0, 1.85, 0, 0.03, 0.7, 0.03), { edges: false });
    f.add(UNIT.sphere, 'accent', mat(0, 2.25, 0, 0.22, 0.22, 0.22), { edges: false });
    f.glowAt(0, 2.25, 0, 1.6);
  }
}

function buildFrontier(b, slot, preset) {
  b.add(UNIT.hex, 'frontier', mat(slot.x, 0.02, slot.z, TILE_R, 0.04, TILE_R, Math.atan2(-slot.x, -slot.z) + Math.PI / 6), { edges: false });
  const pts = [];
  const rot = Math.atan2(-slot.x, -slot.z) + Math.PI / 6;
  for (let i = 0; i <= 6; i++) {
    const a = rot + (i / 6) * Math.PI * 2;
    pts.push(new THREE.Vector3(slot.x + Math.sin(a) * TILE_R, 0.05, slot.z + Math.cos(a) * TILE_R));
  }
  const g = new THREE.BufferGeometry().setFromPoints(pts);
  const line = new THREE.Line(g, new THREE.LineDashedMaterial({ color: preset.colors.frontierLine, dashSize: 0.18, gapSize: 0.14, transparent: true, opacity: 0.7 }));
  line.computeLineDistances();
  return line;
}

// ---------------------------------------------------------------- describe

/** The Text tier: the same world, in words. */
export function describe(state) {
  const lines = [];
  const home = LADDER[state.home?.level ?? 0];
  lines.push(`Home: a ${home.name.toLowerCase()} floor.`);
  for (const q of state.quarters) {
    const step = LADDER[q.level ?? 0];
    const next = LADDER[(q.level ?? 0) + 1];
    let s = `${q.name}: ${step.name.toLowerCase()} floor`;
    if (next && q.toNext) s += ` (${q.toNext} to ${next.name.toLowerCase()})`;
    s += `; ${q.lanterns ?? 0} of 12 lanterns lit; ${q.details ?? 0} details`;
    if (q.landmarks) s += `; ${q.landmarks} landmark${q.landmarks > 1 ? 's' : ''}`;
    if (q.live) s += '; next session today';
    lines.push(s + '.');
  }
  if (state.frontier) lines.push(`${state.frontier} unbuilt plot${state.frontier > 1 ? 's' : ''} at the frontier, for new interests.`);
  return lines;
}

// ---------------------------------------------------------------- engine

export function createWorld(canvas, options = {}) {
  const reduceMotion = options.reduceMotion ?? (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let presetName = options.preset || 'maquette';
  let preset = PRESETS[presetName];
  // Auto: start at High on a large screen, Medium on a phone-sized one, then
  // step down while measured frame times exceed the budget.
  const smallScreen = typeof innerWidth !== 'undefined' && Math.min(innerWidth, innerHeight) < 700;
  let tierName = options.tier && options.tier !== 'auto' ? options.tier : smallScreen ? 'medium' : 'high';
  const autoTier = !options.tier || options.tier === 'auto';
  let tier = TIERS[tierName];
  let autoRotate = options.autoRotate ?? !reduceMotion;
  let state = null;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: options.antialias ?? true, powerPreference: 'high-performance', preserveDrawingBuffer: !!options.preserveDrawingBuffer });
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.5, 200);
  const turntable = new THREE.Group();
  scene.add(turntable);

  let materials = null;
  let lights = [];
  let content = null;
  let glowTex = null;
  const view = { azimuth: options.azimuth ?? Math.PI / 4, elevation: options.elevation ?? 0.6, target: new THREE.Vector3(0, 0.6, 0), dist: 30 };
  let anim = null;
  let focusId = null;

  // stats
  const t0 = performance.now();
  let firstFrameMs = null;
  const frames = [];
  let last = 0;
  let raf = 0;
  let disposed = false;
  let downgrades = [];

  let sun = null;
  let tierSince = performance.now();
  function applyTier(prev) {
    const dpr = Math.min(window.devicePixelRatio || 1, tier.dpr);
    renderer.setPixelRatio(dpr);
    renderer.shadowMap.enabled = tier.shadows;
    tierSince = performance.now();
    resize();
    if (!prev || !content) { rebuild(); return; }
    // A tier change keeps the geometry; only shadow settings may need new shaders.
    if (prev.shadows !== tier.shadows || prev.shadowSize !== tier.shadowSize) {
      sun.castShadow = tier.shadows;
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
      if (tier.shadows) sun.shadow.mapSize.set(tier.shadowSize, tier.shadowSize);
      content.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
    }
    requestRender();
  }

  function setupScene() {
    lights.forEach((l) => turntable.parent.remove(l));
    lights = [];
    scene.background = new THREE.Color(preset.background);
    scene.fog = preset.fog ? new THREE.Fog(...preset.fog) : null;
    fitFog();
    renderer.toneMapping = preset.toneMapping;
    renderer.toneMappingExposure = preset.exposure;
    const hemi = new THREE.HemisphereLight(...preset.hemi);
    sun = new THREE.DirectionalLight(preset.sun.color, preset.sun.intensity);
    sun.position.set(...preset.sun.pos);
    sun.castShadow = tier.shadows;
    if (tier.shadows) {
      sun.shadow.mapSize.set(tier.shadowSize, tier.shadowSize);
      const c = sun.shadow.camera;
      c.left = -11; c.right = 11; c.top = 11; c.bottom = -11; c.near = 1; c.far = 50;
      sun.shadow.bias = -0.0006;
      sun.shadow.normalBias = 0.02;
      sun.shadow.radius = 3;
    }
    scene.add(hemi, sun);
    lights.push(hemi, sun);
    if (preset.homeLight) {
      const p = new THREE.PointLight(preset.homeLight.color, preset.homeLight.intensity, preset.homeLight.distance, 1.6);
      p.position.set(0.3, 1.6, 0.2);
      scene.add(p);
      lights.push(p);
    }
  }

  function clearContent() {
    if (!content) return;
    turntable.remove(content);
    content.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.isLineDashedMaterial) o.material.dispose(); if (o.material && o.userData.own) o.material.dispose(); });
    content = null;
  }

  function rebuild() {
    if (!state) return;
    clearContent();
    if (materials) materials.dispose();
    materials = makeMaterials(preset);
    setupScene();
    content = new THREE.Group();
    const b = new Batch();

    // Plinth, its rim, and a shadow catcher beneath.
    b.add(UNIT.round, 'plinth', mat(0, -0.3, 0, PLINTH_R, 0.6, PLINTH_R));
    b.add(UNIT.round, 'rim', mat(0, -0.62, 0, PLINTH_R + 0.08, 0.06, PLINTH_R + 0.08), { edges: false });
    buildHome(b, state);
    const s = slots(state);
    state.quarters.forEach((q, i) => buildQuarter(b, q, s[i], preset));
    for (let i = state.quarters.length; i < s.length; i++) content.add(buildFrontier(b, s[i], preset));

    for (const [key, list] of b.parts) {
      const geo = mergeGeometries(list, false);
      list.forEach((g) => g.dispose());
      const mesh = new THREE.Mesh(geo, materials.get(key));
      mesh.castShadow = key !== 'frontier' && key !== 'plinth' && key !== 'rim';
      mesh.receiveShadow = true;
      content.add(mesh);
    }
    if (preset.edges && b.edgeParts.length) {
      const eg = mergeGeometries(b.edgeParts, false);
      b.edgeParts.forEach((g) => g.dispose());
      const lm = new THREE.LineBasicMaterial({ color: preset.edges.color, transparent: true, opacity: preset.edges.opacity });
      const lines = new THREE.LineSegments(eg, lm);
      lines.userData.own = true;
      content.add(lines);
    } else {
      b.edgeParts.forEach((g) => g.dispose());
    }
    if (preset.glow && tier.glow && b.glow.length) {
      glowTex = glowTex || glowTexture();
      const pos = new Float32Array(b.glow.length * 3);
      b.glow.forEach((g, i) => pos.set([g[0], g[1], g[2]], i * 3));
      const gg = new THREE.BufferGeometry();
      gg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pm = new THREE.PointsMaterial({ size: 1.1, map: glowTex, color: preset.colors.accent, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
      const pts = new THREE.Points(gg, pm);
      pts.userData.own = true;
      content.add(pts);
    }
    if (preset.stars) {
      const r = rng('stars');
      const pos = new Float32Array(500 * 3);
      for (let i = 0; i < 500; i++) {
        const th = r() * Math.PI * 2;
        const ph = Math.acos(1 - r() * 0.9);
        pos.set([Math.sin(ph) * Math.cos(th) * 70, Math.cos(ph) * 70 - 8, Math.sin(ph) * Math.sin(th) * 70], i * 3);
      }
      const sg = new THREE.BufferGeometry();
      sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const sm = new THREE.PointsMaterial({ size: 1.6, color: 0xcfd6ff, sizeAttenuation: false, transparent: true, opacity: 0.55, fog: false });
      const stars = new THREE.Points(sg, sm);
      stars.userData.own = true;
      content.add(stars);
    }
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: preset.shadowOpacity }));
    sc.rotation.x = -Math.PI / 2;
    sc.position.y = -0.66;
    sc.receiveShadow = true;
    sc.userData.own = true;
    content.add(sc);
    turntable.add(content);
    requestRender();
  }

  function resize() {
    const w = canvas.clientWidth || canvas.width;
    const h = canvas.clientHeight || canvas.height;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    updateCamera();
    requestRender();
  }

  // Frame the diorama by projecting its outline, so a flat world fills the
  // view whatever the aspect ratio (a bounding sphere wastes half the screen).
  const _cam = new THREE.PerspectiveCamera();
  function outline(id) {
    const pts = [];
    const lay = id && state ? layoutOf(state)[id] : null;
    const cx = lay ? lay.x : 0;
    const cz = lay ? lay.z : 0;
    const r = lay ? TILE_R + 0.15 : PLINTH_R + 0.1;
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const x = cx + Math.cos(a) * r;
      const z = cz + Math.sin(a) * r;
      pts.push(new THREE.Vector3(x, lay ? 0 : -0.7, z), new THREE.Vector3(x, lay ? 2.4 : 0.1, z));
      if (!lay && i % 3 === 0) pts.push(new THREE.Vector3(Math.cos(a) * RING_R, 2.4, Math.sin(a) * RING_R));
    }
    const m = new THREE.Matrix4().makeRotationY(turntable.rotation.y);
    return pts.map((p) => p.applyMatrix4(m));
  }
  function place(cam, target, dist) {
    const ce = Math.cos(view.elevation);
    cam.position.set(
      target.x + Math.cos(view.azimuth) * ce * dist,
      target.y + Math.sin(view.elevation) * dist,
      target.z + Math.sin(view.azimuth) * ce * dist,
    );
    cam.lookAt(target);
    cam.updateMatrixWorld();
  }
  function computeFit(id) {
    const margin = options.fitMargin ?? 0.9;
    _cam.fov = camera.fov; _cam.aspect = camera.aspect; _cam.near = camera.near; _cam.far = camera.far;
    _cam.updateProjectionMatrix();
    const pts = outline(id);
    const target = new THREE.Vector3();
    pts.forEach((p) => target.add(p));
    target.divideScalar(pts.length);
    let dist = 30;
    const right = new THREE.Vector3();
    const up = new THREE.Vector3();
    const v = new THREE.Vector3();
    for (let it = 0; it < 6; it++) {
      place(_cam, target, dist);
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const p of pts) {
        v.copy(p).project(_cam);
        minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x);
        minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y);
      }
      const halfH = Math.tan(THREE.MathUtils.degToRad(_cam.fov) / 2) * dist;
      const halfW = halfH * _cam.aspect;
      right.setFromMatrixColumn(_cam.matrixWorld, 0);
      up.setFromMatrixColumn(_cam.matrixWorld, 1);
      target.addScaledVector(right, ((minX + maxX) / 2) * halfW).addScaledVector(up, ((minY + maxY) / 2) * halfH);
      dist *= Math.max((maxX - minX) / 2, (maxY - minY) / 2) / margin;
    }
    return { target, dist };
  }

  function updateCamera() {
    if (!anim) {
      const f = computeFit(focusId);
      view.target.copy(f.target);
      view.dist = f.dist;
    }
    place(camera, view.target, view.dist);
    fitFog();
  }

  // Fog scales with the camera distance, so a far phone framing is not swallowed.
  function fitFog() {
    if (!scene.fog) return;
    scene.fog.near = view.dist * 0.72;
    scene.fog.far = view.dist * 1.55;
  }

  let needsRender = true;
  function requestRender() { needsRender = true; }

  function frame(now) {
    if (disposed) return;
    raf = requestAnimationFrame(frame);
    if (last) {
      frames.push(now - last);
      if (frames.length > 600) frames.shift();
    }
    last = now;
    const dt = frames.length ? Math.min(frames[frames.length - 1], 100) / 1000 : 0;
    if (anim) {
      const k = Math.min(1, (now - anim.start) / anim.ms);
      const e = 1 - Math.pow(1 - k, 3);
      view.target.lerpVectors(anim.fromT, anim.toT, e);
      view.dist = anim.fromD + (anim.toD - anim.fromD) * e;
      place(camera, view.target, view.dist);
      fitFog();
      needsRender = true;
      if (k >= 1) anim = null;
    }
    if (autoRotate && !focusId) {
      turntable.rotation.y += dt * 0.05;
      needsRender = true;
    }
    if (needsRender || options.continuous) {
      renderer.render(scene, camera);
      needsRender = false;
      if (firstFrameMs === null) firstFrameMs = performance.now() - (options.startedAt ?? t0);
    }
    if (autoTier && frames.length >= 20 && now - tierSince > 1500) maybeDowngrade();
    if (!tier.loop) { cancelAnimationFrame(raf); raf = 0; }
  }

  function maybeDowngrade() {
    const recent = frames.slice(-60);
    const avg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const i = TIER_ORDER.indexOf(tierName);
    const limit = tierName === 'high' ? 24 : tierName === 'medium' ? 30 : 45;
    if (avg > limit && i < TIER_ORDER.length - 1) {
      downgrades.push({ from: tierName, avgMs: +avg.toFixed(1) });
      const prev = tier;
      tierName = TIER_ORDER[i + 1];
      tier = TIERS[tierName];
      frames.length = 0;
      applyTier(prev);
    } else {
      tierSince = performance.now() + 1e9; // settled: stop checking
    }
  }

  function start() {
    if (!raf && !disposed) raf = requestAnimationFrame(frame);
  }

  const api = {
    setState(next) { state = next; rebuild(); start(); },
    setPreset(name) { presetName = name; preset = PRESETS[name]; glowTex = glowTex; rebuild(); start(); },
    setTier(name) { const prev = tier; tierName = name; tier = TIERS[name]; applyTier(prev); start(); },
    setAutoRotate(v) { autoRotate = v; start(); },
    focus(id, ms = reduceMotion ? 0 : 700) {
      focusId = id || null;
      const f = computeFit(focusId);
      if (ms <= 0) { anim = null; updateCamera(); requestRender(); start(); return; }
      anim = { start: performance.now(), ms, fromT: view.target.clone(), toT: f.target, fromD: view.dist, toD: f.dist };
      start();
    },
    resize,
    renderOnce() { renderer.render(scene, camera); if (firstFrameMs === null) firstFrameMs = performance.now() - (options.startedAt ?? t0); },
    stats() {
      const f = frames.slice(-300);
      const sorted = [...f].sort((a, b) => a - b);
      const avg = f.length ? f.reduce((a, b) => a + b, 0) / f.length : null;
      const info = renderer.info;
      let geoBytes = 0;
      content?.traverse((o) => {
        if (!o.geometry) return;
        for (const k in o.geometry.attributes) geoBytes += o.geometry.attributes[k].array.byteLength;
        if (o.geometry.index) geoBytes += o.geometry.index.array.byteLength;
      });
      const size = renderer.getDrawingBufferSize(new THREE.Vector2());
      const fbBytes = size.x * size.y * 4 * 2 * (renderer.getContext().getContextAttributes().antialias ? 4 : 1);
      const shadowBytes = tier.shadows ? tier.shadowSize * tier.shadowSize * 4 : 0;
      return {
        preset: presetName,
        tier: tierName,
        downgrades,
        firstFrameMs: firstFrameMs && +firstFrameMs.toFixed(0),
        frames: f.length,
        frameMsAvg: avg && +avg.toFixed(1),
        frameMsP95: sorted.length ? +sorted[Math.floor(sorted.length * 0.95)].toFixed(1) : null,
        fps: avg ? +(1000 / avg).toFixed(1) : null,
        drawCalls: info.render.calls,
        triangles: info.render.triangles,
        geometries: info.memory.geometries,
        textures: info.memory.textures,
        estGpuMB: +((geoBytes + fbBytes + shadowBytes) / 1048576).toFixed(1),
        drawingBuffer: `${size.x}x${size.y}`,
      };
    },
    describe: () => (state ? describe(state) : []),
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      clearContent();
      materials?.dispose();
      glowTex?.dispose();
      renderer.dispose();
    },
  };

  setupScene();
  applyTier();
  return api;
}
