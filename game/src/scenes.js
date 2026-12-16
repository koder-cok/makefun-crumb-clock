// Crumb & Clock scene model: a cozy bakery shelf wall.
// Elements sit on a readable grid (3 shelves + counter) so differences are
// big and clear. The twin panel is the same model with 7 mutations.
import { makeRng, pick, shuffled } from './rng.js';

export const PANEL_W = 600;
export const PANEL_H = 500;

export const LEVELS = [
  { name: 'Morning Counter', wall: '#f7e3c3', wall2: '#f2d5a7', floor: '#b97a4e', trim: '#8a5a34', sky: '#bfe3f2' },
  { name: 'Cake Window', wall: '#f9e0dc', wall2: '#f3cbc4', floor: '#a86a52', trim: '#7c4a3a', sky: '#ffe9b8' },
  { name: 'Tea Corner', wall: '#e2eed8', wall2: '#cfe3bd', floor: '#96754f', trim: '#6d543a', sky: '#cfe8d8' },
  { name: 'Night Bakery', wall: '#3d4666', wall2: '#323b57', floor: '#5d4632', trim: '#2a3049', sky: '#1d2748' },
];

const KINDS = ['loaf', 'croissant', 'cake', 'cupcake', 'jar', 'mug', 'teapot', 'pie', 'donut', 'baguette'];
const COLORS = ['#e4572e', '#f2a03d', '#d94f70', '#7fb069', '#4d96ff', '#9b5de5', '#ef476f', '#06a77d', '#f4d35e', '#8ac926'];
const CREAMS = ['#fff3e0', '#ffe5ec', '#e8f6df', '#e0f2fe', '#fff8d6'];

// Fixed readable slots: x columns, shelf rows (y = shelf surface).
const COLS = [70, 150, 230, 310, 390, 470, 545];
const ROWS = [172, 284, 396]; // shelf surfaces
const COUNTER_Y = 468;

function baseElements(rng, level) {
  const els = [];
  // Hero pieces, always present and large.
  els.push({ k: 'clock', x: 300, y: 74, s: 34, c: '#8a5a34', c2: '#fff8ec', v: 0, lit: true, hero: true });
  els.push({ k: 'lamp', x: 88, y: 66, s: 26, c: '#f4d35e', c2: '#8a5a34', v: 0, lit: true, hero: true });
  els.push({ k: 'lamp', x: 512, y: 66, s: 26, c: '#f4d35e', c2: '#8a5a34', v: 0, lit: true, hero: true });
  els.push({ k: 'sign', x: 300, y: 128, s: 20, c: '#7c4a3a', c2: '#fff3e0', v: level, lit: false, hero: true });
  els.push({ k: 'cat', x: 520, y: COUNTER_Y - 6, s: 30, c: '#5b4a42', c2: '#f2a03d', v: 0, lit: false, hero: true });
  els.push({ k: 'plant', x: 62, y: COUNTER_Y - 4, s: 28, c: '#7fb069', c2: '#c96f4a', v: 0, lit: false, hero: true });
  // Shelf goods on a grid, one per slot, generous spacing.
  const kinds = shuffled(rng, KINDS.concat(KINDS, KINDS));
  let ki = 0;
  for (const y of ROWS) {
    for (const x of COLS) {
      if (rng() < 0.14) continue; // a little breathing room
      els.push({
        k: kinds[ki++ % kinds.length], x: x + (rng() * 10 - 5), y: y - 4,
        s: 24 + rng() * 7, c: pick(rng, COLORS), c2: pick(rng, CREAMS),
        v: Math.floor(rng() * 3), lit: rng() < 0.5, hero: false,
      });
    }
  }
  // Counter row.
  for (const x of [150, 240, 330, 420]) {
    els.push({
      k: kinds[ki++ % kinds.length], x, y: COUNTER_Y - 4,
      s: 27 + rng() * 6, c: pick(rng, COLORS), c2: pick(rng, CREAMS),
      v: Math.floor(rng() * 3), lit: rng() < 0.5, hero: false,
    });
  }
  return els;
}

const MUTATIONS = ['recolor', 'remove', 'resize', 'move', 'pattern', 'lit', 'swap'];

export function buildLevel(index, seed = 'crumb-1') {
  const rng = makeRng(seed + ':' + index);
  const left = baseElements(rng, index);
  const right = left.map((e) => ({ ...e }));
  // Pick 7 spread-out targets: mix of heroes and shelf goods.
  const pool = shuffled(rng, left.map((_, i) => i));
  const targets = [];
  for (const i of pool) {
    if (targets.length >= 7) break;
    const e = left[i];
    if (targets.some((t) => Math.abs(left[t].x - e.x) < 90 && Math.abs(left[t].y - e.y) < 80)) continue;
    targets.push(i);
  }
  const diffs = targets.map((idx, n) => {
    const type = MUTATIONS[n % MUTATIONS.length];
    const e = right[idx];
    if (type === 'recolor') e.c = pick(rng, COLORS.filter((c) => c !== e.c));
    if (type === 'remove') e.k = 'none';
    if (type === 'resize') e.s = Math.round(e.s * 1.45);
    if (type === 'move') e.x += e.x > 300 ? -46 : 46;
    if (type === 'pattern') e.v = (e.v + 1) % 3;
    if (type === 'lit') e.lit = !e.lit;
    if (type === 'swap') e.k = pick(rng, KINDS.filter((k) => k !== e.k));
    const src = left[idx];
    return { x: src.x, y: src.y - src.s * 0.55, r: Math.max(34, src.s + 14), type, found: false };
  });
  return { index, level: LEVELS[index], left, right, diffs };
}
