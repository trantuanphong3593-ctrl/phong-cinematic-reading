/* Câu Điều Kiện: ảnh mặc định, vai diễn, tranh dự phòng và cảnh vẽ của Cốt truyện "The IF-Machine" */
import LEO from './leo.png';
import HERO from '../../img/hero.png';
import { BG_LAB, BG_PARK } from './bg.js';
import { R } from '../../draw.js';
import { load, put, ready } from '../../sprite.js';
import WING from '../../img/obj/wing.png';
import RAIN from './p1.webp';
const wingIm = load(WING), rainIm = load(RAIN);

export const DEFAULT_ASSETS = {
  ifLabBg: BG_LAB,                // phòng thí nghiệm có cỗ máy IF-Machine bên phải (16:9)
  dreamParkBg: BG_PARK,           // Công viên Giấc Mơ ban đêm, trăng to ở góc phải (16:9)
  leoScientistSprite: LEO,        // Mèo Khoa Học Leo: dải 3 ô (cầm cờ lê, vui mừng, suy nghĩ)
  heroSprite: HERO                // dải 4 ô: Mina đứng, Mina mừng, Ben đứng, Ben mừng
};
export const ASSET_INFO = {
  ifLabBg: { name: 'Phòng thí nghiệm IF-Machine', hint: 'Ảnh ngang 16:9 (vd 640x360); máy ở bên phải, 1/3 dưới là sàn trống' },
  dreamParkBg: { name: 'Công viên Giấc Mơ', hint: 'Ảnh ngang 16:9; mặt trăng ở góc phải trên, 1/3 dưới là nền trống' },
  leoScientistSprite: { name: 'Mèo Khoa Học Leo', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 3 ô (đứng, vui mừng, suy nghĩ)' },
  heroSprite: { name: 'Bạn đồng hành Mina / Ben', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 4 ô (Mina, Mina mừng, Ben, Ben mừng)' }
};
export const LEO_KEY = 'leoScientistSprite';
export const WHO = { leo: ['🐱 Giáo sư Leo', '#ffb65c'], machine: ['🤖 IF-Machine', '#7df0d2'] };
const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const disc = (g, c, x, y, r) => { g.fillStyle = c; for (let i = -r; i <= r; i++) { const w = Math.round(Math.sqrt(r * r - i * i)); g.fillRect(Math.round(x - w), Math.round(y + i), w * 2, 1); } };

export function drawLeo(g, x, y, pose = 0) {
  const o = '#f0913a', d = '#c4641c', k = '#2a1a10', c = '#fff3dc', w = '#f4f7fb', wd = '#c5d0de', up = pose === 1;
  R(g, d, x + 11, y - 18, 8, 4); R(g, o, x + 16, y - 26, 4, 10); R(g, c, x + 16, y - 29, 4, 4);
  R(g, o, x - 8, y - 6, 6, 5); R(g, o, x + 2, y - 6, 6, 5); R(g, c, x - 8, y - 2, 6, 2); R(g, c, x + 2, y - 2, 6, 2);
  R(g, wd, x - 12, y - 28, 24, 23); R(g, w, x - 11, y - 28, 22, 21); R(g, wd, x, y - 24, 1, 17); R(g, '#1fb8a6', x - 4, y - 28, 8, 3); R(g, '#8fe3ff', x + 4, y - 18, 4, 4);
  [-1, 1].forEach(s => { R(g, w, x + s * 13 - 2, up ? y - 36 : y - 25, 5, up ? 12 : 13); R(g, c, x + s * 13 - 2, up ? y - 40 : y - 13, 5, 4); });
  R(g, k, x - 14, y - 49, 28, 21); R(g, o, x - 13, y - 48, 26, 19); R(g, c, x - 8, y - 37, 16, 8); R(g, d, x - 2, y - 48, 4, 5);
  R(g, o, x - 14, y - 55, 7, 7); R(g, o, x + 7, y - 55, 7, 7); R(g, '#f7a8b0', x - 12, y - 53, 3, 4); R(g, '#f7a8b0', x + 9, y - 53, 3, 4);
  R(g, '#7a4a28', x - 14, y - 49, 28, 3); [-9, 3].forEach(i => { R(g, '#c98a2c', x + i, y - 52, 7, 7); R(g, '#8fe3ff', x + i + 1, y - 51, 5, 5); });
  if (up) { R(g, k, x - 9, y - 40, 5, 1); R(g, k, x + 4, y - 40, 5, 1); R(g, '#d9435a', x - 3, y - 33, 6, 4); } else { R(g, k, x - 8, y - 42, 4, 5); R(g, k, x + 4, y - 42, 4, 5); R(g, '#fff', x - 7, y - 41, 1, 2); R(g, '#fff', x + 5, y - 41, 1, 2); R(g, k, x - 3, y - 32, 6, 1); }
  if (pose === 0) { R(g, '#9fb0c4', x + 14, y - 34, 3, 20); R(g, '#9fb0c4', x + 12, y - 39, 7, 5); R(g, '#1b2a44', x + 14, y - 39, 3, 3); }
  if (pose === 2) { R(g, '#dff6ff', x + 14, y - 28, 3, 6); disc(g, '#4db8ff', x + 16, y - 17, 5); }
}
function drawLab(g) {
  R(g, '#22315c', 0, 0, 320, 132); for (let y = 6; y < 128; y += 12) for (let x = (y / 6 % 2) * 12; x < 320; x += 24) R(g, '#2a3b6b', x, y, 22, 10);
  R(g, '#7a4a28', 10, 30, 62, 4); R(g, '#7a4a28', 10, 62, 62, 4); [['#ff5c8a', 16], ['#6ff0a0', 30], ['#ffd23f', 44], ['#6fc8ff', 58]].forEach(([c, x], i) => { R(g, '#dff6ff', x + 2, 18 + (i % 2) * 32, 3, 5); R(g, c, x, 22 + (i % 2) * 32, 7, 8); });
  R(g, '#7a4a28', 110, 60, 58, 42); R(g, '#1f5a46', 113, 63, 52, 36); R(g, '#e9f5ee', 118, 72, 24, 1); R(g, '#e9f5ee', 118, 80, 36, 1); R(g, '#e9f5ee', 118, 88, 18, 1);
  R(g, '#1c6b66', 190, 58, 126, 74); R(g, '#248a82', 194, 62, 118, 66); R(g, '#0d2233', 202, 70, 46, 24); for (let i = 0; i < 6; i++) R(g, ['#ffd23f', '#ff5c5c', '#39d98a'][i % 3], 204 + i * 8, 102, 5, 5); R(g, '#c98a2c', 200, 114, 50, 4);
  disc(g, '#c98a2c', 302, 88, 17); disc(g, '#0d2233', 302, 88, 13); R(g, '#c98a2c', 214, 30, 6, 30); R(g, '#c98a2c', 214, 30, 60, 6); R(g, '#c98a2c', 270, 30, 6, 32);
  for (let y = 132, k = 0; y < 180; y += 12, k++) { R(g, k % 2 ? '#5b6680' : '#525c75', 0, y, 320, 12); R(g, '#414a60', 0, y + 11, 320, 1); }
}
function drawPark(g) {
  ['#241a5a', '#33246f', '#472f86', '#62409a', '#8a55a8'].forEach((c, i) => R(g, c, 0, i * 28, 320, 28)); disc(g, '#fff3b0', 256, 42, 27); disc(g, '#f2dc85', 264, 36, 5); disc(g, '#f2dc85', 246, 50, 4);
  for (let i = 0; i < 40; i++) R(g, i % 3 ? '#fff' : '#ffd6f5', (i * 83) % 318, (i * 47) % 108, i % 5 ? 1 : 2, i % 5 ? 1 : 2);
  [[30, 74, 54], [122, 50, 40]].forEach(([x, y, w]) => { R(g, '#6fd08c', x, y, w, 5); R(g, '#8a5fb0', x + 4, y + 5, w - 8, 6); R(g, '#6d4696', x + 12, y + 11, w - 24, 6); });
  R(g, '#3f9a78', 0, 132, 320, 48); R(g, '#57b98f', 0, 132, 320, 4); for (let i = 0; i < 26; i++) R(g, ['#ff9ad5', '#ffe066', '#9fe8ff'][i % 3], (i * 37) % 316, 142 + (i * 13) % 34, 3, 3);
}
export const BG = { lab: ['ifLabBg', drawLab], park: ['dreamParkBg', drawPark] };

/* bảng 3 mạch của cỗ máy: đỏ nhấp nháy → xanh khi nối xong */
function panel(g, lv, t, x0) {
  g.save(); g.translate(x0 - 206, 0);
  R(g, '#0a0f1e', 206, 5, 108, 23); R(g, '#c98a2c', 206, 5, 108, 2); R(g, '#c98a2c', 206, 26, 108, 2); R(g, '#c98a2c', 206, 5, 2, 23); R(g, '#c98a2c', 312, 5, 2, 23);
  g.font = "20px VT323, monospace"; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#ffe066'; g.fillText('IF', 213, 17);
  for (let i = 0; i < 3; i++) { const on = lv > i, x = 243 + i * 25; if (i) R(g, on ? '#39d98a' : '#4a5570', x - 16, 16, 9, 2); disc(g, on ? '#1f8a5a' : '#7a2230', x, 17, 7); disc(g, on ? '#5cf0a4' : t % 700 < 350 ? '#ff5c5c' : '#a32f3d', x, 17, 5); R(g, '#fff', x - 3, 14, 2, 2); }
  g.restore();
}
const PX = 242, PY = 84;   // tâm vòng tròn của cỗ máy
export function drawBack({ g, s, t }) {
  panel(g, s.lv || 0, t, s.bg === 'park' ? 6 : 206); if (s.bg !== 'lab') return; const on = (s.lv || 0) >= 3;
  if (!on) {   // khói và tia lửa khi máy còn kẹt mạch
    for (let i = 0; i < 5; i++) { const p = ((t / 1900 + i / 5) % 1), x = 226 + i * 11 + Math.sin(t / 500 + i) * 5; g.globalAlpha = (1 - p) * 0.45; disc(g, '#aeb8c8', x, 56 - p * 40, 3 + Math.round(p * 5)); } g.globalAlpha = 1;
    if (t % 900 < 200) { const k = Math.floor(t / 900) % 3; g.strokeStyle = t % 80 < 40 ? '#fff' : '#ffe066'; g.lineWidth = 1; g.beginPath(); let x = 180 + k * 24, y = 64; g.moveTo(x, y); for (let i = 0; i < 5; i++) { x += (i % 2 ? -5 : 7); y += 6; g.lineTo(x, y); } g.stroke(); }
  } else for (let i = 3; i > 0; i--) disc(g, ['#ffd23f', '#ff5c8a', '#6ff0ff', '#8af0a0'][(i + Math.floor(t / 160)) % 4], PX, PY, i * 5);
  if (s.talk === 'machine') { g.lineWidth = 2; for (let i = 0; i < 2; i++) { const p = (t / 800 + i / 2) % 1; g.globalAlpha = 1 - p; g.strokeStyle = on ? '#8af0a0' : '#ff8a5c'; g.beginPath(); g.arc(PX, PY, 12 + p * 16, 0, 7); g.stroke(); } g.globalAlpha = 1; }
  if (s.holo === 'rain') holo(g, t, s.lv > 0);
}
/* màn chiếu tương lai: trời mưa, ngôi nhà; nối mạch đúng thì đèn trong nhà sáng */
function holo(g, t, solved) {
  const x = 98, y = 8, w = 96, h = 66; g.globalAlpha = 0.22; g.fillStyle = '#6ff0ff'; g.beginPath(); g.moveTo(x + w, y); g.lineTo(PX - 8, PY); g.lineTo(x + w, y + h); g.fill(); g.globalAlpha = 1;
  R(g, '#6ff0ff', x - 2, y - 2, w + 4, h + 4); R(g, '#3a4a6b', x, y, w, h); R(g, '#2c3a57', x, y, w, 22);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  if (put(g, rainIm, x, y, w, h, [51, 0, 458, 315])) { if (!solved) { g.globalAlpha = 0.36; R(g, '#16233f', x, y, w, h); g.globalAlpha = 1; } else { const b = Math.floor(t / 300) % 2; [[46, 34], [20, 20], [74, 22]].forEach(([a, c]) => { R(g, '#ff5c8a', x + a, y + c - b, 2, 2); R(g, '#ff5c8a', x + a + 3, y + c - b, 2, 2); R(g, '#ff5c8a', x + a, y + c + 2 - b, 5, 2); R(g, '#ff5c8a', x + a + 1, y + c + 4 - b, 3, 1); }); } if (t % 1700 < 60) { g.globalAlpha = 0.3; R(g, '#fff', x, y, w, h); g.globalAlpha = 1; } g.restore(); return; }
  [[14, 9], [40, 7], [66, 10], [88, 7]].forEach(([a, b], i) => { const cx = x + a + Math.sin(t / 900 + i) * 3; disc(g, '#7f8da6', cx, y + b, 8); disc(g, '#96a3ba', cx + 8, y + b + 2, 6); });
  R(g, '#33573f', x, y + h - 9, w, 9); R(g, '#b5523c', x + 30, y + 30, 36, 5); R(g, '#b5523c', x + 35, y + 26, 26, 5); R(g, '#e3c08c', x + 33, y + 35, 30, 22); R(g, '#6b4424', x + 45, y + 44, 7, 13);
  [36, 55].forEach(i => R(g, solved ? '#ffe066' : '#22304a', x + i, y + 39, 6, 6)); if (solved) { g.globalAlpha = 0.25; disc(g, '#ffe066', x + 48, y + 42, 18); g.globalAlpha = 1; const b = Math.floor(t / 300) % 2; [[70, 34], [22, 38]].forEach(([a, c]) => { R(g, '#ff5c8a', x + a, y + c - b, 2, 2); R(g, '#ff5c8a', x + a + 3, y + c - b, 2, 2); R(g, '#ff5c8a', x + a, y + c + 2 - b, 5, 2); R(g, '#ff5c8a', x + a + 1, y + c + 4 - b, 3, 1); }); }
  for (let i = 0; i < 34; i++) { const a = (i * 29) % w, b = ((t / 9 + (i * 31) % 47 * 1.6) % (h + 8)) - 8; R(g, '#9fd8ff', x + a - b / 8, y + b, 1, 5); }
  if (t % 1700 < 60) { g.globalAlpha = 0.3; R(g, '#fff', x, y, w, h); } g.restore(); g.globalAlpha = 1;
}
/* Cảnh 3: chia đúng "would fly" thì bạn đồng hành mọc cánh bay lên trăng */
let at = 0;
export function moveHero({ g, s, now, x, y, draw }) {
  if (!s.fly || !s.happy) { at = 0; draw(); return; } if (!at) at = now;
  const p = calm ? 1 : Math.min(1, (now - at) / 2600), q = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, k = 1 - 0.45 * q, bob = Math.sin(now / 260) * 3 * p, nx = x + (208 - x) * q, ny = y + (82 - y) * q + bob;
  g.save(); g.translate(nx, ny); g.scale(k, k); const f = calm ? 0 : Math.sin(now / 90) * 8;
  if (ready(wingIm)) [-1, 1].forEach(d => { g.save(); g.translate(d * 5, -34); g.scale(-d * (1 - Math.abs(f) / 28), 1); g.rotate(-f / 60); put(g, wingIm, -44, -48, 44); g.restore(); });
  else [-1, 1].forEach(d => { for (let i = 0; i < 5; i++) { R(g, i % 2 ? '#fff' : '#d6ecff', d > 0 ? 9 + i * 6 : -15 - i * 6, -52 - i * 3 - f * i / 4, 6, 17 - i * 2); } });
  g.translate(-x, -y); draw(); g.restore();
  for (let i = 0; i < 8; i++) { const r = ((now / 700 + i / 8) % 1); g.globalAlpha = 1 - r; R(g, i % 2 ? '#ffe066' : '#fff', nx - 26 * r * (i % 3 - 1) - r * 14, ny - 20 + r * 30, 2, 2); } g.globalAlpha = 1;
}
export function drawFront() { /* chủ điểm này không có vai phụ đứng trước */ }
