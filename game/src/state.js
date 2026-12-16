// Game state: clicking, hints, timer, combo, scoring.
import { buildLevel, LEVELS } from './scenes.js';

export const DIFFICULTY = {
  cozy: { label: 'Cozy', seconds: 240, hints: 5 },
  classic: { label: 'Classic', seconds: 180, hints: 3 },
  rush: { label: 'Rush', seconds: 110, hints: 2 },
};

export function createGame({ level = 0, difficulty = 'classic', seed = 'crumb-1', score = 0 } = {}) {
  const built = buildLevel(level, seed);
  const d = DIFFICULTY[difficulty];
  return {
    level, difficulty, seed, score,
    scene: built, diffs: built.diffs,
    timeLeft: d.seconds, hintsLeft: d.hints,
    combo: 0, mistakes: 0, phase: 'playing', // playing | won | lost | paused
    hintIdx: -1, hintUntil: 0, lastFoundAt: 0, shakeUntil: 0, startedAt: Date.now(),
  };
}

export const foundCount = (g) => g.diffs.filter((d) => d.found).length;
export const remaining = (g) => g.diffs.length - foundCount(g);
export const starsFor = (g) => (g.mistakes === 0 ? 3 : g.mistakes <= 3 ? 2 : 1);

// x,y are panel-local coordinates. Returns 'found' | 'already' | 'miss' | 'ignored'.
export function clickPanel(g, x, y, now = Date.now()) {
  if (g.phase !== 'playing') return 'ignored';
  for (const d of g.diffs) {
    if (Math.hypot(x - d.x, y - d.y) <= d.r) {
      if (d.found) return 'already';
      d.found = true;
      g.combo = now - g.lastFoundAt < 6000 ? g.combo + 1 : 1;
      g.lastFoundAt = now;
      g.score += 100 + (g.combo - 1) * 25;
      if (remaining(g) === 0) {
        g.phase = 'won';
        g.score += Math.round(g.timeLeft) * 2;
      }
      return 'found';
    }
  }
  g.mistakes++;
  g.combo = 0;
  g.timeLeft = Math.max(0, g.timeLeft - 5);
  g.shakeUntil = now + 350;
  if (g.timeLeft <= 0) g.phase = 'lost';
  return 'miss';
}

export function useHint(g, now = Date.now()) {
  if (g.phase !== 'playing' || g.hintsLeft <= 0) return -1;
  const idx = g.diffs.findIndex((d) => !d.found);
  if (idx < 0) return -1;
  g.hintsLeft--;
  g.hintIdx = idx;
  g.hintUntil = now + 2600;
  g.score = Math.max(0, g.score - 30);
  return idx;
}

export function tick(g, dtSeconds) {
  if (g.phase !== 'playing') return;
  g.timeLeft = Math.max(0, g.timeLeft - dtSeconds);
  if (g.timeLeft <= 0) g.phase = 'lost';
}

export function nextLevel(g) {
  const level = (g.level + 1) % LEVELS.length;
  return createGame({ level, difficulty: g.difficulty, seed: g.seed, score: g.score });
}
