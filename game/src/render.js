// Canvas renderer: warm flat bakery shapes, big readable HUD.
import { PANEL_W, PANEL_H } from './scenes.js';
import { foundCount, remaining, starsFor } from './state.js';

export const W = 1280, H = 720;
export const PANELS = [{ x: 28, y: 118 }, { x: 652, y: 118 }];
export const BUTTONS = [
  { id: 'hint', x: 872, y: 648, w: 118, h: 46, label: 'Hint' },
  { id: 'pause', x: 1002, y: 648, w: 118, h: 46, label: 'Pause' },
  { id: 'restart', x: 1132, y: 648, w: 120, h: 46, label: 'Restart' },
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function ell(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function circ(ctx, x, y, r, fill) { ell(ctx, x, y, r, r, fill); }
function poly(ctx, pts, fill) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, color, w = 3) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}

// One bakery item, drawn sitting on its shelf (y = base).
export function drawElement(ctx, e, ox, oy) {
  if (e.k === 'none') return;
  const x = ox + e.x, y = oy + e.y, s = e.s;
  ell(ctx, x, y + 3, s * 0.95, s * 0.16, 'rgba(90,50,20,0.18)'); // soft shadow
  const top = y - s * 1.5;
  switch (e.k) {
    case 'loaf':
      rr(ctx, x - s, y - s * 1.15, s * 2, s * 1.15, s * 0.5); ctx.fillStyle = e.c; ctx.fill();
      for (let i = -1; i <= 1; i++) line(ctx, x + i * s * 0.5 - 6, y - s * 1.02, x + i * s * 0.5 + 6, y - s * 0.82, e.c2, 4);
      break;
    case 'croissant':
      ell(ctx, x, y - s * 0.55, s * 1.05, s * 0.55, e.c);
      ell(ctx, x - s * 0.85, y - s * 0.35, s * 0.34, s * 0.3, e.c);
      ell(ctx, x + s * 0.85, y - s * 0.35, s * 0.34, s * 0.3, e.c);
      line(ctx, x - s * 0.4, y - s * 1.0, x - s * 0.3, y - s * 0.25, e.c2, 4);
      line(ctx, x + s * 0.4, y - s * 1.0, x + s * 0.3, y - s * 0.25, e.c2, 4);
      break;
    case 'cake':
      rr(ctx, x - s, y - s * 0.95, s * 2, s * 0.95, 6); ctx.fillStyle = e.c; ctx.fill();
      rr(ctx, x - s, y - s * 1.2, s * 2, s * 0.42, 8); ctx.fillStyle = e.c2; ctx.fill();
      for (let i = -2; i <= 2; i++) circ(ctx, x + i * s * 0.42, y - s * 1.32, s * 0.16, '#d94f70');
      if (e.lit) { line(ctx, x, y - s * 1.2, x, y - s * 1.65, '#fff', 4); ell(ctx, x, y - s * 1.8, 5, 9, '#ffb703'); }
      break;
    case 'cupcake':
      poly(ctx, [[x - s * 0.8, y], [x + s * 0.8, y], [x + s * 0.55, y - s * 0.85], [x - s * 0.55, y - s * 0.85]], e.c);
      circ(ctx, x - s * 0.4, y - s * 0.95, s * 0.42, e.c2);
      circ(ctx, x + s * 0.4, y - s * 0.95, s * 0.42, e.c2);
      circ(ctx, x, y - s * 1.25, s * 0.45, e.c2);
      circ(ctx, x, y - s * 1.62, s * 0.2, '#d94f70');
      break;
    case 'jar':
      rr(ctx, x - s * 0.72, y - s * 1.5, s * 1.44, s * 1.5, 10); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
      rr(ctx, x - s * 0.6, y - s * 1.05, s * 1.2, s * 1.0, 8); ctx.fillStyle = e.c; ctx.fill();
      rr(ctx, x - s * 0.78, y - s * 1.72, s * 1.56, s * 0.3, 6); ctx.fillStyle = e.c2; ctx.fill();
      circ(ctx, x - s * 0.25, y - s * 0.7, s * 0.2, 'rgba(255,255,255,0.65)');
      circ(ctx, x + s * 0.3, y - s * 0.4, s * 0.16, 'rgba(255,255,255,0.65)');
      break;
    case 'mug':
      rr(ctx, x - s * 0.75, y - s * 1.25, s * 1.5, s * 1.25, 8); ctx.fillStyle = e.c; ctx.fill();
      ctx.beginPath(); ctx.arc(x + s * 0.95, y - s * 0.65, s * 0.42, -1.2, 1.2);
      ctx.strokeStyle = e.c; ctx.lineWidth = 7; ctx.stroke();
      ell(ctx, x, y - s * 1.25, s * 0.75, s * 0.16, e.c2);
      if (e.v === 1) circ(ctx, x, y - s * 0.62, s * 0.3, e.c2);
      if (e.v === 2) { line(ctx, x - s * 0.75, y - s * 0.85, x + s * 0.75, y - s * 0.85, e.c2, 6); line(ctx, x - s * 0.75, y - s * 0.45, x + s * 0.75, y - s * 0.45, e.c2, 6); }
      break;
    case 'teapot':
      ell(ctx, x, y - s * 0.62, s * 0.95, s * 0.62, e.c);
      poly(ctx, [[x + s * 0.8, y - s * 0.9], [x + s * 1.45, y - s * 1.25], [x + s * 0.95, y - s * 0.45]], e.c);
      ctx.beginPath(); ctx.arc(x - s * 1.0, y - s * 0.7, s * 0.45, 1.4, 4.6);
      ctx.strokeStyle = e.c; ctx.lineWidth = 7; ctx.stroke();
      circ(ctx, x, y - s * 1.32, s * 0.2, e.c2);
      break;
    case 'pie':
      poly(ctx, [[x - s * 1.05, y - s * 0.55], [x + s * 1.05, y - s * 0.55], [x + s * 0.8, y], [x - s * 0.8, y]], '#c0c7ce');
      ell(ctx, x, y - s * 0.6, s * 1.05, s * 0.34, e.c);
      line(ctx, x - s * 0.7, y - s * 0.78, x + s * 0.7, y - s * 0.45, e.c2, 5);
      line(ctx, x - s * 0.7, y - s * 0.45, x + s * 0.7, y - s * 0.78, e.c2, 5);
      break;
    case 'donut':
      circ(ctx, x, y - s * 0.75, s * 0.85, '#e8b06a');
      circ(ctx, x, y - s * 0.82, s * 0.72, e.c);
      circ(ctx, x, y - s * 0.75, s * 0.3, '#f7e3c3');
      for (let i = 0; i < 7; i++) {
        const a = i * 0.9 + e.v;
        circ(ctx, x + Math.cos(a) * s * 0.5, y - s * 0.82 + Math.sin(a) * s * 0.42, 3.2, e.c2);
      }
      break;
    case 'baguette':
      ctx.save(); ctx.translate(x, y - s * 0.5); ctx.rotate(-0.5);
      rr(ctx, -s * 1.35, -s * 0.32, s * 2.7, s * 0.64, s * 0.32); ctx.fillStyle = e.c; ctx.fill();
      for (let i = -2; i <= 2; i++) line(ctx, i * s * 0.5 - 5, -s * 0.2, i * s * 0.5 + 5, s * 0.2, e.c2, 4);
      ctx.restore();
      break;
    case 'clock': {
      circ(ctx, x, y, s + 6, e.c);
      circ(ctx, x, y, s, e.c2);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        circ(ctx, x + Math.cos(a) * s * 0.82, y + Math.sin(a) * s * 0.82, 2.6, e.c);
      }
      const ha = -Math.PI / 2 + (e.v + 7) * 0.52, ma = -Math.PI / 2 + e.v * 1.1;
      line(ctx, x, y, x + Math.cos(ha) * s * 0.5, y + Math.sin(ha) * s * 0.5, '#3a2a1c', 5);
      line(ctx, x, y, x + Math.cos(ma) * s * 0.75, y + Math.sin(ma) * s * 0.75, '#3a2a1c', 4);
      circ(ctx, x, y, 4, '#d94f70');
      break;
    }
    case 'lamp':
      line(ctx, x, oy + 8, x, y - s * 0.4, '#5b4a42', 4);
      poly(ctx, [[x - s, y + s * 0.5], [x + s, y + s * 0.5], [x + s * 0.45, y - s * 0.55], [x - s * 0.45, y - s * 0.55]], e.c2);
      circ(ctx, x, y + s * 0.62, s * 0.34, e.lit ? '#ffd166' : '#9aa0a6');
      if (e.lit) circ(ctx, x, y + s * 0.62, s * 0.85, 'rgba(255,209,102,0.22)');
      break;
    case 'sign':
      rr(ctx, x - 118, y - 17, 236, 34, 9); ctx.fillStyle = e.c; ctx.fill();
      ctx.fillStyle = e.c2; ctx.font = '700 19px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(['FRESH TODAY', 'CAKES & TEA', 'BAKED AT DAWN', 'OPEN LATE'][e.v % 4], x, y + 1);
      break;
    case 'plant':
      poly(ctx, [[x - s * 0.6, y], [x + s * 0.6, y], [x + s * 0.45, y - s * 0.8], [x - s * 0.45, y - s * 0.8]], e.c2);
      for (let i = -2; i <= 2; i++) {
        ctx.save(); ctx.translate(x, y - s * 0.8); ctx.rotate(i * 0.42);
        ell(ctx, 0, -s * 0.55, s * 0.2, s * 0.58, e.c);
        ctx.restore();
      }
      break;
    case 'cat':
      ell(ctx, x, y - s * 0.42, s * 0.95, s * 0.48, e.c); // body loaf
      circ(ctx, x - s * 0.72, y - s * 0.78, s * 0.42, e.c); // head
      poly(ctx, [[x - s * 1.05, y - s * 1.05], [x - s * 0.95, y - s * 1.45], [x - s * 0.68, y - s * 1.12]], e.c);
      poly(ctx, [[x - s * 0.62, y - s * 1.12], [x - s * 0.45, y - s * 1.45], [x - s * 0.35, y - s * 1.02]], e.c);
      line(ctx, x - s * 0.88, y - s * 0.78, x - s * 0.74, y - s * 0.78, '#fff', 3); // closed eye
      ctx.beginPath(); ctx.arc(x + s * 0.95, y - s * 0.5, s * 0.4, -0.6, 1.6);
      ctx.strokeStyle = e.c; ctx.lineWidth = 8; ctx.stroke(); // tail
      line(ctx, x - s * 0.1, y - s * 0.85, x - s * 0.1, y - s * 0.35, e.c2, 5);
      line(ctx, x + s * 0.3, y - s * 0.88, x + s * 0.3, y - s * 0.32, e.c2, 5);
      break;
    default:
      circ(ctx, x, top, s * 0.6, e.c);
  }
}

function drawPanel(ctx, g, side, t) {
  const p = PANELS[side];
  const L = g.scene.level;
  ctx.save();
  rr(ctx, p.x, p.y, PANEL_W, PANEL_H, 16);
  ctx.clip();
  const grad = ctx.createLinearGradient(0, p.y, 0, p.y + PANEL_H);
  grad.addColorStop(0, L.wall); grad.addColorStop(1, L.wall2);
  ctx.fillStyle = grad; ctx.fillRect(p.x, p.y, PANEL_W, PANEL_H);
  // Bunting across the top.
  const flagColors = ['#e4572e', '#f2a03d', '#7fb069', '#4d96ff', '#d94f70'];
  for (let i = 0; i < 12; i++) {
    const fx = p.x + 14 + i * 50, fy = p.y + 10 + Math.sin(i * 0.9) * 5;
    poly(ctx, [[fx, fy], [fx + 34, fy + 3], [fx + 17, fy + 30]], flagColors[i % 5]);
  }
  // Shelves.
  for (const sy of [172, 284, 396]) {
    ctx.fillStyle = L.trim;
    ctx.fillRect(p.x + 18, p.y + sy, PANEL_W - 36, 10);
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(p.x + 18, p.y + sy + 10, PANEL_W - 36, 5);
  }
  // Counter.
  ctx.fillStyle = L.floor;
  ctx.fillRect(p.x, p.y + 468, PANEL_W, 32);
  ctx.fillStyle = L.trim;
  ctx.fillRect(p.x, p.y + 462, PANEL_W, 8);
  const els = side === 0 ? g.scene.left : g.scene.right;
  for (const e of els) drawElement(ctx, e, p.x, p.y);
  // Found rings + badges on both panels.
  for (const d of g.diffs) {
    if (!d.found) continue;
    ctx.beginPath(); ctx.arc(p.x + d.x, p.y + d.y, d.r, 0, Math.PI * 2);
    ctx.strokeStyle = '#2fbf71'; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.arc(p.x + d.x, p.y + d.y, d.r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2; ctx.stroke();
    circ(ctx, p.x + d.x + d.r * 0.72, p.y + d.y - d.r * 0.72, 14, '#2fbf71');
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x + d.x + d.r * 0.72 - 7, p.y + d.y - d.r * 0.72);
    ctx.lineTo(p.x + d.x + d.r * 0.72 - 2, p.y + d.y - d.r * 0.72 + 6);
    ctx.lineTo(p.x + d.x + d.r * 0.72 + 8, p.y + d.y - d.r * 0.72 - 6);
    ctx.stroke();
  }
  // Hint pulse.
  if (g.hintIdx >= 0 && Date.now() < g.hintUntil) {
    const d = g.diffs[g.hintIdx];
    const pulse = d.r + 8 + Math.sin(t / 160) * 6;
    ctx.beginPath(); ctx.arc(p.x + d.x, p.y + d.y, pulse, 0, Math.PI * 2);
    ctx.setLineDash([10, 8]); ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 5; ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
  rr(ctx, p.x, p.y, PANEL_W, PANEL_H, 16);
  ctx.strokeStyle = '#6d4c2f'; ctx.lineWidth = 5; ctx.stroke();
}

export function drawGame(ctx, g, t = 0, fx = {}) {
  ctx.fillStyle = '#2e1f16';
  ctx.fillRect(0, 0, W, H);
  const shake = Date.now() < g.shakeUntil ? Math.sin(t / 18) * 5 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  // Title.
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9c9';
  ctx.font = '900 46px Georgia, serif';
  ctx.fillText('Crumb & Clock', 28, 44);
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.fillStyle = '#e8c9a0';
  ctx.fillText(`Spot the difference · ${g.scene.level.name} · Level ${g.level + 1}/4`, 30, 84);
  // Counter pill.
  rr(ctx, 520, 16, 240, 64, 32); ctx.fillStyle = '#fff3e0'; ctx.fill();
  ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 4; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#6d4c2f'; ctx.font = '900 38px system-ui, sans-serif';
  ctx.fillText(`${foundCount(g)} / ${g.diffs.length}`, 640, 42);
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText(`${remaining(g)} differences remain`, 640, 68);
  // Score + timer.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffe9c9'; ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText(`Score ${g.score}`, 1252, 40);
  const mm = Math.floor(g.timeLeft / 60), ss = String(Math.floor(g.timeLeft % 60)).padStart(2, '0');
  ctx.fillStyle = g.timeLeft < 30 ? '#ff8fa3' : '#e8c9a0';
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillText(`${mm}:${ss}${g.combo > 1 ? `   Combo x${g.combo}` : ''}`, 1252, 78);
  drawPanel(ctx, g, 0, t);
  drawPanel(ctx, g, 1, t);
  // Footer: level dots + buttons.
  for (let i = 0; i < 4; i++) circ(ctx, 52 + i * 34, 670, 11, i === g.level ? '#ffb703' : '#6d4c2f');
  ctx.textAlign = 'left'; ctx.fillStyle = '#e8c9a0'; ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText('Click a difference · H hint · P pause · R restart', 200, 672);
  for (const b of BUTTONS) {
    rr(ctx, b.x, b.y, b.w, b.h, 12);
    ctx.fillStyle = b.id === 'hint' && g.hintsLeft <= 0 ? '#5a4636' : '#8a5a34';
    ctx.fill();
    ctx.fillStyle = '#fff3e0'; ctx.font = '800 20px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(b.id === 'hint' ? `Hint (${g.hintsLeft})` : b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
  // Cursor ring.
  if (fx.mouse) {
    ctx.beginPath(); ctx.arc(fx.mouse.x, fx.mouse.y, 16, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,183,3,0.9)'; ctx.lineWidth = 3; ctx.stroke();
    circ(ctx, fx.mouse.x, fx.mouse.y, 3, '#ffb703');
  }
  // End overlays.
  if (g.phase === 'won' || g.phase === 'lost' || g.phase === 'paused') {
    ctx.fillStyle = 'rgba(30,18,10,0.62)';
    ctx.fillRect(0, 0, W, H);
    rr(ctx, 390, 230, 500, 250, 24); ctx.fillStyle = '#fff3e0'; ctx.fill();
    ctx.textAlign = 'center'; ctx.fillStyle = '#6d4c2f';
    ctx.font = '900 44px Georgia, serif';
    ctx.fillText(g.phase === 'won' ? 'Bakery saved!' : g.phase === 'lost' ? 'Out of time' : 'Paused', 640, 300);
    ctx.font = '700 24px system-ui, sans-serif';
    if (g.phase === 'won') {
      ctx.fillStyle = '#ffb703'; ctx.font = '900 52px system-ui, sans-serif';
      ctx.fillText('★'.repeat(starsFor(g)) + '☆'.repeat(3 - starsFor(g)), 640, 356);
      ctx.fillStyle = '#6d4c2f'; ctx.font = '700 24px system-ui, sans-serif';
      ctx.fillText(`Score ${g.score} · press N for the next shelf`, 640, 416);
    } else {
      ctx.fillText(g.phase === 'lost' ? `${remaining(g)} differences were hiding` : 'Press P to keep looking', 640, 366);
      ctx.fillText(`Score ${g.score}`, 640, 416);
    }
  }
  ctx.restore();
}
