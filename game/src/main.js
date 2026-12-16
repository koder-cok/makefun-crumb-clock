// Browser entry: input, loop, buttons, keys.
import { createGame, clickPanel, useHint, tick, nextLevel } from './state.js';
import { drawGame, PANELS, BUTTONS, W, H } from './render.js';
import { PANEL_W, PANEL_H } from './scenes.js';
import { shotState } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
let game = params.has('shot') ? shotState(params.get('shot')) : createGame({});
let mouse = null;
let last = performance.now();

function toGame(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * (W / r.width), y: (ev.clientY - r.top) * (H / r.height) };
}
function act(id) {
  if (id === 'hint') { if (useHint(game) >= 0) sfx.hint(); }
  if (id === 'pause') game.phase = game.phase === 'paused' ? 'playing' : 'paused';
  if (id === 'restart') game = createGame({ level: game.level, difficulty: game.difficulty, seed: game.seed });
  if (id === 'next') game = nextLevel(game);
}
canvas.addEventListener('pointermove', (ev) => { mouse = toGame(ev); });
canvas.addEventListener('pointerdown', (ev) => {
  const p = toGame(ev);
  for (const b of BUTTONS) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) return act(b.id);
  }
  for (const panel of PANELS) {
    const lx = p.x - panel.x, ly = p.y - panel.y;
    if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) {
      const res = clickPanel(game, lx, ly);
      if (res === 'found') { sfx.found(); if (game.phase === 'won') sfx.win(); }
      if (res === 'miss') { sfx.miss(); if (game.phase === 'lost') sfx.lose(); }
      return;
    }
  }
});
window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'h') act('hint');
  if (k === 'p') act('pause');
  if (k === 'r') act('restart');
  if (k === 'n' || k === 'enter') act('next');
  if (k === '1') game = createGame({ difficulty: 'cozy' });
  if (k === '2') game = createGame({ difficulty: 'classic' });
  if (k === '3') game = createGame({ difficulty: 'rush' });
});
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!params.has('shot')) tick(game, dt);
  drawGame(ctx, game, now, { mouse });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
