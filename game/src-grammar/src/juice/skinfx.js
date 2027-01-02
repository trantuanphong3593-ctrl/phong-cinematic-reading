/* Hiệu ứng theo Skin: vệt sáng đuôi + vụ nổ riêng. Chỉ dùng fillRect (không shadow, không gradient) và giới hạn số hạt nên nhẹ cho máy yếu.
   makeSkinFx() → { trail(id, x, y, dx, dy), hit(id, x, y), draw(g), clear() }. Toạ độ logic của canvas. */
import { blit, SHEETS } from '../pixelfx/layer.js';
export const PAL = {
  default: { trail: ['#ffffff', '#cbd5e1', '#64748b'], hit: ['#ffffff', '#fde68a', '#94a3b8'] },
  gold: { trail: ['#fffbe0', '#ffd83d', '#c98a00'], hit: ['#fffbe0', '#ffd83d', '#ffb300', '#a86b00'] },
  neon: { trail: ['#ffffff', '#19e3ff', '#ff3df2'], hit: ['#19e3ff', '#ff3df2', '#8b5cff', '#ffffff'] },
  bay: { trail: ['#eafffb', '#3fe0d2', '#0c7f9c'], hit: ['#eafffb', '#3fe0d2', '#17a2c4', '#0c5f8a'] },
  dragon: { trail: ['#fff3b0', '#ff9d1c', '#e02a0a'], hit: ['#fff3b0', '#ffae2b', '#ff5a1c', '#8a1505'] },
};
/* Máy yếu: đo nhịp khung hình thật; dưới ~38 khung/giây thì tự giảm hạt và bỏ viền phát sáng */
export const Lite = { on: typeof navigator !== 'undefined' && ((navigator.deviceMemory && navigator.deviceMemory <= 1) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2 && /Android|SMART-TV|Tizen|Web0S/i.test(navigator.userAgent))) || false };
let mT = 0, mN = 0, mSum = 0;
function measure(now) {   // gọi mỗi khung từ draw() của game
  const d = now - mT; mT = now; if (d < 4 || d > 200) return; mSum += d; if (++mN < 60) return;
  const avg = mSum / mN; mN = mSum = 0; if (avg > 26) Lite.on = true;
}
const R = (a, b) => a + Math.random() * (b - a);
export function makeSkinFx(game = true) {
  let P = [], H = [], last = 0;
  return {
    clear() { P = []; H = []; },
    get count() { return P.length + H.length; },
    trail(id, x, y, dx = 0, dy = 1) {
      const now = performance.now(), gap = Lite.on ? 90 : 34; if (now - last < gap) return; last = now;
      const c = PAL[id] || PAL.default, px = -dy, py = dx, n = id === 'default' || Lite.on ? 1 : 2;   // px,py: vuông góc hướng bay
      for (let i = 0; i < n; i++) { const o = id === 'neon' ? (i ? 4 : -4) : R(-3, 3);
        P.push({ k: id, x: x + px * o, y: y + py * o, vx: dx * R(16, 34) + (id === 'neon' ? 0 : R(-5, 5)), vy: dy * R(16, 34) + (id === 'neon' ? 0 : R(-5, 5)), t0: now, life: id === 'neon' ? 420 : R(280, 560), c: c.trail, s: id === 'default' ? 1.5 : 2 }); }
      if (P.length > 46) P.splice(0, P.length - 46);
    },
    hit(id, x, y) {
      const now = performance.now(), c = (PAL[id] || PAL.default).hit, n = Lite.on ? 7 : id === 'default' ? 10 : 16;
      H.push({ id, x, y, t0: now, c, b: Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + R(-0.2, 0.2), v = R(30, 74); return { vx: Math.cos(a) * v, vy: Math.sin(a) * v - (id === 'gold' ? 26 : 0), c: c[i % c.length], s: id === 'gold' ? 3 : 2 }; }) });
      if (H.length > 5) H.shift();
    },
    draw(g) {
      const now = performance.now(); if (game) measure(now); if (!P.length && !H.length) return; g.save();
      P = P.filter(p => { const a = (now - p.t0) / p.life; if (a >= 1) return false; const t = a * p.life / 1000, x = p.x + p.vx * t, y = p.y + p.vy * t, s = p.k === 'dragon' ? p.s * (1.3 - a * 0.7) : p.s;
        g.globalAlpha = 1 - a; g.fillStyle = p.c[Math.min(p.c.length - 1, Math.floor(a * p.c.length))];
        if (p.k === 'neon') g.fillRect(x - 0.75, y - 2, 1.5, 5); else g.fillRect(x - s / 2, y - s / 2, s, s);
        if (p.k === 'gold' && a < 0.4) { g.fillRect(x - 2.5, y - 0.5, 5, 1); g.fillRect(x - 0.5, y - 2.5, 1, 5); } return true; });
      H = H.filter(h => { const D = 620, a = (now - h.t0) / D; if (a >= 1) return false; const t = a * D / 1000, e = 1 - (1 - a) * (1 - a);
        if (h.id === 'dragon' && !Lite.on && SHEETS.boom) { const T = (now - h.t0) / 1000; if (T * SHEETS.boom.fps < SHEETS.boom.n) blit(g, 'boom', h.x, h.y + 8, { t: T }); }
        g.globalAlpha = 1 - a; const r = 5 + e * 20;
        if (h.id === 'neon') [[1, h.c[0]], [0.62, h.c[1]]].forEach(([k, c]) => { const q = r * k; g.fillStyle = c; g.fillRect(h.x - q, h.y - q, q * 2, 1.5); g.fillRect(h.x - q, h.y + q, q * 2, 1.5); g.fillRect(h.x - q, h.y - q, 1.5, q * 2); g.fillRect(h.x + q, h.y - q, 1.5, q * 2); });
        else if (h.id === 'gold') for (let i = 0; i < 8; i++) { const w = i * 0.785 + 0.39; for (let k = 0.45; k <= 1; k += 0.18) { g.fillStyle = k > 0.8 ? h.c[2] : h.c[0]; g.fillRect(h.x + Math.cos(w) * r * k - 0.75, h.y + Math.sin(w) * r * k - 0.75, 1.5, 1.5); } }
        else for (let i = 0; i < 16; i++) { const w = i * 0.3927; g.fillStyle = h.c[i % 2]; g.fillRect(h.x + Math.cos(w) * r - 1, h.y + Math.sin(w) * r - 1, 2, 2); }
        h.b.forEach(b => { const y = h.y + b.vy * t + (h.id === 'gold' ? 95 : h.id === 'dragon' ? -30 : 30) * t * t; g.fillStyle = b.c; const w = h.id === 'gold' ? b.s * Math.abs(Math.cos(now / 70 + b.vx)) + 0.6 : b.s; g.fillRect(h.x + b.vx * t - w / 2, y - b.s / 2, w, b.s); }); return true; });
      g.restore();
    },
  };
}
