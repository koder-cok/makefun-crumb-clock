// Tiny WebAudio blips, no assets.
let ctx = null;
function tone(freq, dur = 0.12, type = 'sine', gain = 0.06, when = 0) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + dur);
  } catch { /* audio is optional */ }
}
export const sfx = {
  found: () => { tone(880, 0.12); tone(1318, 0.16, 'sine', 0.05, 0.07); },
  miss: () => tone(180, 0.18, 'triangle', 0.07),
  hint: () => tone(1046, 0.14, 'sine', 0.05),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'sine', 0.06, i * 0.11)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.25, 'triangle', 0.06, i * 0.14)),
};
