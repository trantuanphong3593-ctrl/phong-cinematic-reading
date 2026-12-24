/* Present Simple: ảnh mặc định, vai diễn, tranh dự phòng và cảnh vẽ của Cốt truyện "The Clockwork Town" */
import LEO from './leo.png';
import HERO from '../../img/hero.png';
import GUEST from './guests.png';   // 4 ô: bác Cris đứng, nói; Tom đứng, vẫy tay (giáo viên vẽ bằng Gemini 23/12)
import { BG_TOWN, BG_STREET } from './bg.js';
import { R } from '../../draw.js';
import { Sound } from '../../sound.js';

export const DEFAULT_ASSETS = {
  clockTownBg: BG_TOWN,           // quảng trường có tháp đồng hồ (16:9), mặt đồng hồ để trống
  bakeryStationBg: BG_STREET,     // tiệm bánh bác Cris (trái) và ga tàu buổi sáng (phải) (16:9)
  leoConductorSprite: LEO,        // Mèo Trưởng Ga Leo: dải 3 ô (cầm đồng hồ, vui mừng, suy nghĩ)
  heroSprite: HERO                // dải 4 ô: Mina đứng, Mina mừng, Ben đứng, Ben mừng
};
export const ASSET_INFO = {
  clockTownBg: { name: 'Quảng trường Đồng Hồ', hint: 'Ảnh ngang 16:9 (vd 640x360); 1/3 dưới là nền trống. Dùng ảnh riêng thì đồng hồ pixel sẽ vẽ ở góc phải' },
  bakeryStationBg: { name: 'Tiệm bánh & Ga tàu', hint: 'Ảnh ngang 16:9; 1/3 dưới là sân ga trống' },
  leoConductorSprite: { name: 'Mèo Trưởng Ga Leo', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 3 ô (đứng, vui mừng, suy nghĩ)' },
  heroSprite: { name: 'Bạn đồng hành Mina / Ben', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 4 ô (Mina, Mina mừng, Ben, Ben mừng)' }
};
export const LEO_KEY = 'leoConductorSprite';
export const WHO = { leo: ['🐱 Trưởng ga Leo', '#ffb65c'], cris: ['👨‍🍳 Bác Cris', '#ffe08a'], tom: ['👦 Tom', '#9fd8ff'] };
const disc = (g, c, x, y, r) => { g.fillStyle = c; for (let i = -r; i <= r; i++) { const w = Math.round(Math.sqrt(r * r - i * i)); g.fillRect(Math.round(x - w), Math.round(y + i), w * 2 + 1, 1); } };
const guests = typeof Image === 'undefined' || !GUEST ? null : Object.assign(new Image(), { src: GUEST });

export function drawLeo(g, x, y, pose = 0) {
  const o = '#f0913a', d = '#c4641c', k = '#2a1a10', c = '#fff3dc', n = '#24386e', nd = '#182650', b = '#ffd23f', up = pose === 1;
  R(g, d, x + 11, y - 18, 8, 4); R(g, o, x + 16, y - 26, 4, 10); R(g, c, x + 16, y - 29, 4, 4);
  R(g, o, x - 8, y - 6, 6, 5); R(g, o, x + 2, y - 6, 6, 5); R(g, c, x - 8, y - 2, 6, 2); R(g, c, x + 2, y - 2, 6, 2);
  R(g, nd, x - 12, y - 28, 24, 23); R(g, n, x - 11, y - 28, 22, 21); R(g, '#d92b3a', x - 6, y - 29, 12, 4); [-22, -17, -12].forEach(i => R(g, b, x - 1, y + i, 3, 2));
  [-1, 1].forEach(s => { R(g, n, x + s * 13 - 2, up ? y - 36 : y - 25, 5, up ? 12 : 13); R(g, b, x + s * 13 - 2, up ? y - 37 : y - 14, 5, 1); R(g, c, x + s * 13 - 2, up ? y - 40 : y - 13, 5, 4); });
  R(g, k, x - 14, y - 49, 28, 21); R(g, o, x - 13, y - 48, 26, 19); R(g, c, x - 8, y - 37, 16, 8);
  R(g, o, x - 14, y - 53, 6, 6); R(g, o, x + 8, y - 53, 6, 6); R(g, n, x - 12, y - 58, 24, 9); R(g, nd, x - 14, y - 50, 28, 3); R(g, b, x - 3, y - 56, 6, 4);
  if (up) { R(g, k, x - 9, y - 40, 5, 1); R(g, k, x + 4, y - 40, 5, 1); R(g, '#d9435a', x - 3, y - 33, 6, 4); } else { R(g, k, x - 8, y - 42, 4, 5); R(g, k, x + 4, y - 42, 4, 5); R(g, '#fff', x - 7, y - 41, 1, 2); R(g, '#fff', x + 5, y - 41, 1, 2); R(g, k, x - 3, y - 32, 6, 1); }
  if (pose === 0) { disc(g, '#c98a12', x + 17, y - 18, 6); disc(g, '#fff', x + 17, y - 18, 4); R(g, k, x + 17, y - 21, 1, 4); R(g, k, x + 17, y - 18, 3, 1); }
}
function drawCris(g, x, y) {
  const s = '#f0c096'; R(g, '#5a4636', x - 9, y - 30, 8, 30); R(g, '#5a4636', x + 1, y - 30, 8, 30); R(g, '#fff', x - 13, y - 58, 26, 32); R(g, '#e3e8ee', x - 9, y - 46, 18, 30); R(g, '#d92b3a', x - 6, y - 58, 12, 3);
  R(g, '#fff', x - 17, y - 56, 5, 14); R(g, '#fff', x + 12, y - 56, 5, 14); R(g, s, x - 17, y - 42, 5, 5); R(g, s, x + 12, y - 42, 5, 5); R(g, '#d9954a', x - 16, y - 40, 32, 6); R(g, '#f0b86c', x - 14, y - 41, 28, 3);
  R(g, s, x - 10, y - 78, 20, 20); R(g, '#8a5a34', x - 7, y - 65, 14, 4); R(g, '#1c1626', x - 6, y - 72, 3, 3); R(g, '#1c1626', x + 3, y - 72, 3, 3); R(g, '#fff', x - 11, y - 84, 22, 7); disc(g, '#fff', x - 6, y - 87, 6); disc(g, '#fff', x + 6, y - 87, 6); disc(g, '#fff', x, y - 90, 6);
}
function drawTom(g, x, y) {
  const s = '#f6c9a0'; R(g, '#7a4a28', x - 7, y - 4, 6, 4); R(g, '#7a4a28', x + 1, y - 4, 6, 4); R(g, '#3f66a8', x - 7, y - 24, 6, 20); R(g, '#3f66a8', x + 1, y - 24, 6, 20); R(g, '#39b07a', x - 9, y - 44, 18, 21); R(g, '#fff', x - 9, y - 37, 18, 3);
  R(g, '#39b07a', x - 13, y - 43, 4, 10); R(g, s, x - 13, y - 33, 4, 6); R(g, '#39b07a', x + 9, y - 43, 4, 8); R(g, s, x + 10, y - 39, 5, 4); R(g, '#ffab2e', x + 13, y - 46, 6, 9); R(g, '#fff', x + 13, y - 48, 6, 2);
  R(g, s, x - 10, y - 63, 20, 18); R(g, '#e0a83a', x - 11, y - 69, 22, 9); R(g, '#e0a83a', x - 11, y - 62, 3, 6); R(g, '#1c1626', x - 6, y - 57, 3, 4); R(g, '#1c1626', x + 3, y - 57, 3, 4); R(g, '#c2524a', x - 2, y - 49, 5, 2);
}
const house = (g, x, w, h, c, roof) => { R(g, c, x, 140 - h, w, h); for (let i = 0; i < 7; i++) R(g, roof, x - 5 + i * 2, 140 - h - 2 - i * 3, w + 10 - i * 4, 3); [8, w - 18].forEach(a => { R(g, '#5f3b20', x + a, 150 - h, 11, 13); R(g, '#9fe0ff', x + a + 1, 151 - h, 9, 11); }); };
function drawTown(g) {
  R(g, '#7cc8f5', 0, 0, 320, 140); [[40, 24], [120, 14], [262, 30]].forEach(([x, y]) => { disc(g, '#fff', x, y, 6); disc(g, '#fff', x + 9, y + 2, 5); R(g, '#fff', x - 8, y + 4, 26, 3); });
  house(g, 8, 62, 52, '#f0d9ac', '#d9683c'); house(g, 84, 56, 44, '#e8c89a', '#c2553a'); house(g, 246, 66, 50, '#f0d9ac', '#d9683c');
  R(g, '#a65240', 175, 44, 42, 96); R(g, '#8a4032', 175, 82, 42, 4); for (let i = 0; i < 10; i++) R(g, '#5a6478', 171 + i * 2.4, 42 - i * 3, 50 - i * 4.8, 3); R(g, '#5f3b20', 188, 116, 16, 24); disc(g, '#c98a12', 196, 61, 16);
  for (let y = 140, k = 0; y < 180; y += 8, k++) { R(g, k % 2 ? '#a7a29a' : '#b3aea5', 0, y, 320, 8); for (let x = (k % 2) * 8; x < 320; x += 16) R(g, '#8f8a82', x, y, 1, 8); R(g, '#8f8a82', 0, y + 7, 320, 1); }
}
function drawStreet(g) {
  ['#ffd9a0', '#ffc98c', '#ffe3b8'].forEach((c, i) => R(g, c, 0, i * 47, 320, 47)); house(g, 10, 104, 78, '#f3dfae', '#c2553a'); R(g, '#fff', 14, 84, 96, 9); for (let i = 0; i < 6; i++) R(g, '#e8505a', 14 + i * 16, 84, 8, 9); R(g, '#5f3b20', 22, 98, 54, 26); R(g, '#fff0cc', 24, 100, 50, 22); [28, 40, 52, 62].forEach(x => { R(g, '#d9954a', x, 112, 9, 6); R(g, '#f0b86c', x + 1, 111, 7, 3); });
  R(g, '#7a5a3a', 176, 50, 144, 6); R(g, '#9a7248', 180, 56, 4, 84); R(g, '#9a7248', 306, 56, 4, 84); R(g, '#c23b3b', 206, 86, 96, 42); R(g, '#8f2626', 206, 120, 96, 8); [214, 240, 266].forEach(x => R(g, '#9fe0ff', x, 92, 18, 14)); [216, 240, 266, 290].forEach(x => { disc(g, '#2b2b38', x, 131, 7); disc(g, '#8a8fa0', x, 131, 3); });
  for (let y = 138, k = 0; y < 180; y += 10, k++) { R(g, k % 2 ? '#b89a72' : '#c4a67c', 0, y, 320, 10); R(g, '#a0845e', 0, y + 9, 320, 1); }
}
export const BG = { town: ['clockTownBg', drawTown], street: ['bakeryStationBg', drawStreet] };

/* ---------- đồng hồ lớn: kẹt kim (rung, dấu !) → chạy lại (kim quay vù rồi tích tắc) ---------- */
let ran = 0, beat = 0;
function hand(g, cx, cy, a, len, w, c) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * len, cy - Math.cos(a) * len); g.stroke(); }
function bigClock(g, cx, cy, r, now, runs, frame) {
  if (frame) { R(g, '#5f3b20', cx - 2, cy + r, 5, 140 - cy - r); disc(g, '#c98a12', cx, cy, r + 3); disc(g, '#fff', cx, cy, r); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; R(g, i % 3 ? '#9aa3b5' : '#24386e', cx + Math.sin(a) * (r - 2) - (i % 3 ? 0 : 0.5), cy - Math.cos(a) * (r - 2) - (i % 3 ? 0 : 0.5), i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
  const sec = Math.floor(now / 1000);
  if (!runs) { ran = 0; const j = now % 1600 < 260 ? Math.sin(now / 18) * 0.1 : 0; hand(g, cx, cy, 4.1 + j, r - 6, 2, '#24386e'); hand(g, cx, cy, 2.2 + j * 1.6, r - 3, 1, '#d92b3a'); if (now % 1600 < 40 && now - beat > 400) { beat = now; Sound.play('stuck'); } }
  else { if (!ran) ran = now; const p = Math.min(1, (now - ran) / 2200), q = 1 - Math.pow(1 - p, 3), s = p < 1 ? q * 25.13 : (sec % 60) / 60 * 6.283; hand(g, cx, cy, 4.1 + q * 6.81, r - 6, 2, '#24386e'); hand(g, cx, cy, p < 1 ? q * 12.57 : 0, r - 3, 1.5, '#24386e'); hand(g, cx, cy, s, r - 3, 1, '#d92b3a'); if (sec !== beat && beat < 1e9) { beat = sec; Sound.play('tock', sec % 2); } }
  disc(g, '#c98a12', cx, cy, 1);
  if (!runs) { const b = Math.floor(now / 350) % 2, x = cx + r + (frame ? 5 : 14), y = cy - r - 4 - b; R(g, '#fff', x - 2, y - 2, 9, 19); R(g, '#d92b3a', x, y, 5, 10); R(g, '#d92b3a', x, y + 12, 5, 3); }
}
/* bảng 3 bánh răng: sửa xong 1 lịch trình thì 1 bánh răng quay */
function gears(g, lv, t) {
  R(g, '#0a0f1e', 6, 5, 88, 24); R(g, '#c98a2c', 6, 5, 88, 2); R(g, '#c98a2c', 6, 27, 88, 2); R(g, '#c98a2c', 6, 5, 2, 24); R(g, '#c98a2c', 92, 5, 2, 24);
  for (let i = 0; i < 3; i++) { const on = lv > i, x = 23 + i * 27, y = 17, a = on ? t / 500 * (i % 2 ? -1 : 1) : 0.2, c = on ? '#ffd23f' : '#5a6478'; for (let k = 0; k < 8; k++) { const b = a + k / 8 * 6.283; R(g, c, x + Math.cos(b) * 8 - 1, y + Math.sin(b) * 8 - 1, 3, 3); } disc(g, c, x, y, 6); disc(g, on ? '#c98a12' : '#39424f', x, y, 3); if (i < 2) R(g, lv > i + 1 ? '#39d98a' : '#4a5570', x + 11, y, 5, 2); }
}
export function drawBack({ g, s, t, now, imgs }) {
  gears(g, s.lv || 0, t);
  if (s.bg === 'town') { const b = imgs.clockTownBg, own = b && b.src !== DEFAULT_ASSETS.clockTownBg; bigClock(g, own ? 286 : 191.8, own ? 44 : 64.7, own ? 20 : 12.5, now, (s.lv || 0) >= 3, own); return; }
  if (s.guest === 'cris') for (let i = 0; i < 5; i++) { const p = (t / 2400 + i / 5) % 1; g.globalAlpha = (1 - p) * 0.5; disc(g, '#fff', 38 + i * 8 + Math.sin(t / 500 + i * 2) * 4, 108 - p * 46, 2 + Math.round(p * 4)); }   // hơi bánh mì nóng
  if (s.train) for (let i = 0; i < 7; i++) { const p = (t / 2600 + i / 7) % 1; g.globalAlpha = (1 - p) * 0.65; disc(g, i % 2 ? '#fff1dc' : '#f3d9c4', STEAM[0] + p * 40 + Math.sin(i * 3 + t / 600) * 4, STEAM[1] - p * 34, 3 + Math.round(p * 8)); }   // khói tàu
  g.globalAlpha = 1;
}
const STEAM = [287, 70];
export function drawFront({ g, s, t, e, talk }) {
  if (!s.guest) return; const x = Math.round(360 - 96 * e), k = s.guest === 'tom' ? 1 : 0, fr = k * 2 + (talk === s.guest ? 1 : 0), y = 172 + (talk === s.guest ? -Math.round(Math.abs(Math.sin(t / 95)) * 3) : Math.round(Math.sin(t / 420 + 1))), im = guests;
  if (im && im.complete && im.naturalWidth) { const w = im.naturalWidth / 4, h = im.naturalHeight, z = 92 / h, dw = Math.round(w * z); g.drawImage(im, fr * w, 0, w, h, Math.round(x - dw / 2), y - 92, dw, 92); } else if (k) drawTom(g, x, y); else drawCris(g, x, y);
}
export const moveHero = null;
