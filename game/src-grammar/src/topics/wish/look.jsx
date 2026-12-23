/* Wish Clauses: ảnh mặc định, vai diễn, tranh dự phòng và cảnh vẽ của Cốt truyện "The Wishing Fountain" */
import LEO from './leo.png';   // giáo viên vẽ bằng Gemini (23/12)
import HERO from '../../img/hero.png';
import { BG_FOUNTAIN, BG_GARDEN, AT } from './bg.js';
import { R } from '../../draw.js';
import { Sound } from '../../sound.js';

export const DEFAULT_ASSETS = {
  wishingFountainBg: BG_FOUNTAIN, // vườn cổ tích có đài phun nước ở bên phải (16:9)
  starryGardenBg: BG_GARDEN,      // vườn đêm sao có hồ nước nhỏ ở bên phải (16:9)
  leoGenieSprite: LEO,            // Mèo Thần Đèn Leo: dải 3 ô (khoanh tay, vui mừng, suy nghĩ)
  heroSprite: HERO                // dải 4 ô: Mina đứng, Mina mừng, Ben đứng, Ben mừng
};
export const ASSET_INFO = {
  wishingFountainBg: { name: 'Vườn Đài Phun Nước', hint: 'Ảnh ngang 16:9; đài phun nước ở khoảng 3/4 chiều ngang, 1/3 dưới là nền trống' },
  starryGardenBg: { name: 'Vườn Đêm Sao', hint: 'Ảnh ngang 16:9; hồ nước nhỏ ở bên phải, 1/3 dưới là nền trống' },
  leoGenieSprite: { name: 'Mèo Thần Đèn Leo', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 3 ô (đứng, vui mừng, suy nghĩ)' },
  heroSprite: { name: 'Bạn đồng hành Mina / Ben', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 4 ô (Mina, Mina mừng, Ben, Ben mừng)' }
};
export const LEO_KEY = 'leoGenieSprite', LEO_H = 96;   // cao hơn các Leo khác vì có cả cây đèn
export const WHO = { leo: ['🐱 Thần Đèn Leo', '#ffb65c'] };
const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const disc = (g, c, x, y, r) => { g.fillStyle = c; for (let i = -r; i <= r; i++) { const w = Math.round(Math.sqrt(r * r - i * i)); g.fillRect(Math.round(x - w), Math.round(y + i), w * 2 + 1, 1); } };
const oval = (g, c, x, y, a, b) => { g.fillStyle = c; for (let i = -b; i <= b; i++) { const w = Math.round(a * Math.sqrt(1 - i * i / (b * b))); g.fillRect(Math.round(x - w), Math.round(y + i), w * 2, 1); } };

export function drawLeo(g, x, y, pose = 0) {
  const o = '#f0913a', k = '#2a1a10', c = '#fff3dc', v = '#7a3fc0', s = '#b48af0', h = '#ffd23f', up = pose === 1;
  R(g, '#c98a12', x - 14, y - 6, 24, 6); R(g, h, x - 12, y - 8, 20, 6); R(g, h, x + 8, y - 9, 9, 3); R(g, '#c98a12', x - 18, y - 8, 4, 5); R(g, s, x + 12, y - 14, 5, 5); R(g, s, x + 4, y - 17, 11, 5); R(g, '#9a68e0', x - 6, y - 22, 16, 7); R(g, s, x - 10, y - 26, 20, 6);
  R(g, o, x - 10, y - 34, 20, 10); R(g, v, x - 11, y - 35, 6, 12); R(g, v, x + 5, y - 35, 6, 12); R(g, h, x - 11, y - 25, 22, 3);
  [-1, 1].forEach(q => { R(g, o, x + q * 13 - 2, up ? y - 42 : y - 34, 5, up ? 10 : 9); R(g, h, x + q * 13 - 2, up ? y - 44 : y - 27, 5, 3); R(g, c, x + q * 13 - 2, up ? y - 48 : y - 24, 5, 4); });
  R(g, k, x - 14, y - 55, 28, 21); R(g, o, x - 13, y - 54, 26, 19); R(g, c, x - 8, y - 43, 16, 8); R(g, o, x - 15, y - 59, 5, 7); R(g, o, x + 10, y - 59, 5, 7); R(g, v, x - 12, y - 63, 24, 10); R(g, s, x - 12, y - 58, 24, 2); R(g, h, x - 2, y - 61, 5, 5); R(g, '#ff5c8a', x - 1, y - 60, 3, 3);
  if (up) { R(g, k, x - 9, y - 47, 5, 1); R(g, k, x + 4, y - 47, 5, 1); R(g, '#d9435a', x - 3, y - 40, 6, 4); } else { R(g, k, x - 8, y - 49, 4, 5); R(g, k, x + 4, y - 49, 4, 5); R(g, '#fff', x - 7, y - 48, 1, 2); R(g, '#fff', x + 5, y - 48, 1, 2); R(g, k, x - 3, y - 39, 6, 1); } if (pose === 2) R(g, c, x + 3, y - 36, 5, 4);
}
function lawn(g, a, b) { R(g, a, 0, 150, 320, 30); R(g, b, 0, 150, 320, 3); for (let i = 0; i < 24; i++) R(g, ['#ff9ad5', '#ffe066', '#9fe8ff'][i % 3], (i * 37) % 316, 157 + (i * 13) % 20, 2, 2); }
function drawFountainBg(g) {
  ['#3b2a78', '#5a3a94', '#8650a8', '#c07ab4', '#e6a8b8'].forEach((c, i) => R(g, c, 0, i * 30, 320, 31)); for (let i = 0; i < 22; i++) R(g, '#fff', (i * 83) % 318, (i * 29) % 66, 1, 1);
  [[14, 96, 30], [70, 108, 24], [130, 100, 28], [306, 98, 30]].forEach(([x, y, r]) => { disc(g, '#2f6a5c', x, y, r); disc(g, '#3f8a70', x - 5, y - 6, r - 9); }); R(g, '#2f6a5c', 0, 118, 320, 32); [40, 112, 172].forEach(x => { R(g, '#4a3428', x, 112, 2, 38); R(g, '#ffd86a', x - 3, 104, 8, 9); });
  lawn(g, '#3f8f5a', '#6fd08c'); const { x, w, by } = AT.fountain; oval(g, '#5a6080', x, by + 14, w + 6, 9); R(g, '#7d86a8', x - w - 2, by, w * 2 + 4, 13); oval(g, '#a9b2d0', x, by, w + 4, 7); oval(g, '#2f7fc0', x, by, w - 1, 5); const y = AT.fountain.y + 3; R(g, '#8a93b4', x - 6, y, 12, by - y + 1); R(g, '#a9b2d0', x - 5, y, 4, by - y + 1); oval(g, '#a9b2d0', x, y, 18, 4); oval(g, '#3f98d8', x, y - 1, 14, 2);
}
function drawGardenBg(g) {
  ['#0f1440', '#18205a', '#263074', '#3a4590', '#5a62a8'].forEach((c, i) => R(g, c, 0, i * 30, 320, 31)); for (let i = 0; i < 60; i++) R(g, i % 4 ? '#fff' : '#ffe9a0', (i * 83) % 318, (i * 47) % 104, i % 6 ? 1 : 2, i % 6 ? 1 : 2); disc(g, '#fff3b0', 126, 34, 14); disc(g, '#f2dc85', 130, 30, 3); disc(g, '#f2dc85', 120, 39, 2);
  [[10, 118, 26], [60, 128, 20], [176, 124, 24], [300, 112, 30]].forEach(([x, y, r]) => { disc(g, '#1d4a50', x, y, r); disc(g, '#28625f', x - 4, y - 5, r - 8); }); R(g, '#1d4a50', 0, 130, 320, 20);
  lawn(g, '#2f7058', '#4f9f78'); const { x, w, by } = AT.garden; oval(g, '#8a93b4', x, by, w + 5, 10); oval(g, '#2a62a8', x, by, w, 7); oval(g, '#3f82c8', x - 6, by - 1, w - 16, 3);
}
export const BG = { fountain: ['wishingFountainBg', drawFountainBg], garden: ['starryGardenBg', drawGardenBg] };
export const moveHero = null;

/* bảng 3 đồng xu ước ở góc trái */
function panel(g, lv, t) {
  R(g, '#0a0f1e', 6, 5, 74, 24); R(g, '#c98a2c', 6, 5, 74, 2); R(g, '#c98a2c', 6, 27, 74, 2); R(g, '#c98a2c', 6, 5, 2, 24); R(g, '#c98a2c', 78, 5, 2, 24);
  for (let i = 0; i < 3; i++) { const on = lv > i, x = 20 + i * 23; disc(g, on ? '#c98a12' : '#39424f', x, 17, 8); disc(g, on ? '#ffd23f' : t % 800 < 400 && i === lv ? '#8b95a8' : '#4d576a', x, 17, 6); R(g, on ? '#fff2b0' : '#6b7587', x - 1, 13, 3, 8); R(g, on ? '#fff' : '#6b7587', x - 4, 13, 2, 2); }
}
/* tia nước: mỗi giọt bay theo đường cong từ miệng vòi xuống mặt nước, không cần lưu hạt */
function jets(g, A, lv, t, pow) {
  const n = lv >= 3 ? 110 : lv === 2 ? 34 : lv === 1 ? 18 : 0, hi = (lv >= 3 ? 62 : lv === 2 ? 26 : 12) * pow, wd = (lv >= 3 ? A.w - 4 : A.w * 0.5) * (0.4 + 0.6 * pow), dn = A.by - A.y;
  for (let i = 0; i < n; i++) { const p = (t / (lv >= 3 ? 1250 : 900) + i / n * 7) % 1, d = ((i * 37) % 21 - 10) / 10, x = A.x + d * wd * p, y = A.y - hi * 4 * p * (1 - p) * (1 - Math.abs(d) * 0.35) + dn * p * p; R(g, i % 4 === 0 ? '#fff' : i % 2 ? '#8fdcff' : '#4fb4f4', x, y, 2, p < 0.5 ? 4 : 3); }
  if (n) { const h = Math.round(hi * 0.92), z = lv >= 3 ? 3 : 1; for (let y = 0; y < h; y += 3) { const w = z * (1 - y / h * 0.5), k = Math.sin(t / 60 - y / 5); R(g, y % 9 ? '#8fdcff' : '#e6fbff', A.x - w + k * 0.6, A.y - y - 3, Math.max(2, Math.round(w * 2)), 3); } }   // cột nước giữa
  if (n) { g.globalAlpha = 0.8; for (let i = 0; i < 4; i++) { const p = (t / 1100 + i / 4) % 1, w = A.w * 0.9 * p; R(g, '#dff6ff', A.x - w, A.by + Math.round(p * 3), 5, 1); R(g, '#dff6ff', A.x + w - 5, A.by + Math.round(p * 3), 5, 1); } g.globalAlpha = 1; }
}
/* đồng xu: vừa trả lời đúng thì bay từ tay bạn đồng hành xuống nước, chạm nước thì tõm + gợn sóng */
let last = 0, at = -1e9, wet = 1; const FLY = 760;
const landed = now => now - at >= FLY;
export function drawBack({ g, s, t, now, imgs }) {
  const lv = s.lv || 0, A = AT[s.bg]; if (lv > last) { at = now; wet = 0; } if (lv < last) at = -1e9; last = lv; panel(g, landed(now) ? lv : lv - 1, t);
  if (landed(now) && !wet) { wet = 1; Sound.play('splash'); }
  if (s.bg === 'garden') { for (let i = 0; i < 9; i++) { const q = Math.sin(t / 420 + i * 1.7); if (q > 0.3) { const [x, y] = [[156, 8], [172, 44], [184, 17], [199, 58], [161, 63], [190, 34], [177, 74], [167, 26], [201, 9]][i]; R(g, '#fff', x, y - 2, 1, 5); R(g, '#fff', x - 2, y, 5, 1); } } }
  else {
    const use = landed(now) ? lv : lv - 1, pow = lv >= 3 ? (calm ? 1 : Math.max(0, Math.min(1, (now - at - FLY) / 900))) : 1;
    if (use >= 3) { const c = g.createRadialGradient(A.x, A.y - 4, 4, A.x, A.y - 4, 74), k = (0.5 + 0.12 * Math.sin(t / 240)) * pow; c.addColorStop(0, `rgba(255,246,190,${k})`); c.addColorStop(0.5, `rgba(150,235,255,${k * 0.45})`); c.addColorStop(1, 'rgba(150,235,255,0)'); g.fillStyle = c; g.fillRect(A.x - 76, 14, 152, 150); }
    if (use >= 2 && imgs.wishingFountainBg && imgs.wishingFountainBg.__def) (A.tiers || []).slice(0, use - 1).forEach(([d, a, b]) => [-d, -Math.round(d * 0.45), Math.round(d * 0.45), d].forEach((dx, i) => { for (let y = a; y < b; y += 2) R(g, (y + i * 5 - Math.floor(t / 45)) % 7 ? '#6cc6f4' : '#eafaff', A.x + dx, y, 1, 2); }));   // nước tràn qua từng tầng
    jets(g, A, use, t, pow); if (!use) { const p = (t / 1500) % 1.6; if (p < 1) R(g, '#8fdcff', A.x + 8, A.y + 2 + p * p * (A.by - A.y - 2), 2, 3); }   // kẹt: chỉ nhỏ giọt
  }
  for (let i = 0; i < 8; i++) { const p = (t / 6000 + i / 8) % 1; g.globalAlpha = Math.sin(p * 3.14) * 0.9; R(g, i % 2 ? '#ffe89a' : '#c8ffb0', 20 + (i * 41) % 290 + Math.sin(t / 800 + i) * 6, 150 - p * 60, 2, 2); } g.globalAlpha = 1;   // đom đóm
}
let fall = 0, seen = 0;   // lượng mưa 0..1, tạnh dần chứ không tắt phụt
export function drawFront({ g, s, t, now }) {
  const A = AT[s.bg], q = (now - at) / FLY; if (now - seen > 400) fall = s.rain ? 1 : 0; seen = now; fall += ((s.rain ? 1 : 0) - fall) * 0.05;
  if (q < 1) { const x = 176 + (A.x - 176) * q, y = 104 - 150 * q * (1 - q) + (A.by - 104) * q, w = Math.round(Math.abs(Math.cos(now / 60)) * 5) + 1; R(g, '#c98a12', x - w - 1, y - 6, w * 2 + 2, 12); R(g, '#ffd23f', x - w, y - 5, w * 2, 10); R(g, '#fff6cc', x - w, y - 5, 2, 10); }
  else if (q < 2.1) { const p = (q - 1) / 1.1; g.globalAlpha = 1 - p; for (let i = 0; i < 9; i++) { const d = i - 4; R(g, '#dff6ff', A.x + d * 7 * p, A.by - 26 * Math.sin(p * 3.14) * (1 - Math.abs(d) / 7), 3, 4); } R(g, '#fff', A.x - A.w * 0.8 * p, A.by + 1, 9, 1); R(g, '#fff', A.x + A.w * 0.8 * p - 9, A.by + 1, 9, 1); g.globalAlpha = 1; }
  if (fall > 0.03) { g.globalAlpha = 0.22 * fall; R(g, '#101a3c', 0, 0, 320, 180); g.globalAlpha = 0.85; const n = Math.round(58 * fall); for (let i = 0; i < n; i++) { const y = (t / 3.6 + i * 71) % 190 - 8, x = (i * 53 + Math.floor(t / 700) * 17) % 330 - y / 9; R(g, i % 3 ? '#8fc4ee' : '#d6efff', x, y, 1, 7); } for (let i = 0; i < 10 * fall; i++) { const p = (t / 420 + i / 10) % 1; R(g, '#d6efff', (i * 71 + Math.floor(t / 420 + i / 10) * 43) % 316, 166 + (i * 7) % 12, p < 0.5 ? 3 : 5, 1); } g.globalAlpha = 1; }
}
