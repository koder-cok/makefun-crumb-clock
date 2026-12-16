// Deterministic screenshot states (?shot=cover|level2|hint|win).
import { createGame, clickPanel, useHint } from './state.js';

export function shotState(name) {
  if (name === 'level2') {
    const g = createGame({ level: 1, seed: 'crumb-1', score: 250 });
    g.diffs.slice(0, 2).forEach((d) => clickPanel(g, d.x, d.y, 1000));
    g.timeLeft = 142;
    return g;
  }
  if (name === 'hint') {
    const g = createGame({ level: 2, seed: 'crumb-1', score: 640 });
    g.diffs.slice(0, 5).forEach((d, i) => clickPanel(g, d.x, d.y, 1000 + i * 100));
    useHint(g, Date.now());
    g.timeLeft = 96;
    return g;
  }
  if (name === 'win') {
    const g = createGame({ level: 3, seed: 'crumb-1', score: 900 });
    g.diffs.forEach((d, i) => clickPanel(g, d.x, d.y, 1000 + i * 100));
    g.timeLeft = 74;
    return g;
  }
  // cover: level 1, 3 of 7 found, combo running
  const g = createGame({ level: 0, seed: 'crumb-1', score: 375 });
  g.diffs.slice(0, 3).forEach((d, i) => clickPanel(g, d.x, d.y, 1000 + i * 100));
  g.combo = 3;
  g.timeLeft = 112;
  return g;
}
export { clickPanel };
