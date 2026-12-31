/* Wh-Questions: ảnh mặc định, vai diễn, tranh dự phòng và cảnh vẽ của Cốt truyện "Detective Leo's Case Files" */
import LEO from './leo.png';
import HERO from '../../img/hero.png';
import PIP from './pip.png';      // 3 ô: chuột Pip đứng rụt rè, vẫy tay, ngồi trong Cúp Vàng
import ITEM from './item.png';    // 5 ô: đồng hồ trống mặt, hồ sơ, kính lúp, cửa mở hé, phô mai
import { BG_OFFICE, BG_HALL } from './bg.js';
import { R } from '../../draw.js';
import { load, put, ready } from '../../sprite.js';
import CUP from '../../img/obj/cup.png';

export const DEFAULT_ASSETS = {
  detectiveOfficeBg: BG_OFFICE,   // văn phòng thám tử (16:9)
  schoolHallwayBg: BG_HALL,       // hành lang trường (16:9)
  leoDetectiveSprite: LEO,        // Mèo Thám Tử Leo: dải 3 ô (chỉ que, vui mừng, soi kính lúp)
  heroSprite: HERO                // dải 4 ô: Mina đứng, Mina mừng, Ben đứng, Ben mừng
};
export const ASSET_INFO = {
  detectiveOfficeBg: { name: 'Văn phòng thám tử', hint: 'Ảnh ngang 16:9 (vd 640x360); 1/3 dưới là sàn trống' },
  schoolHallwayBg: { name: 'Hành lang trường', hint: 'Ảnh ngang 16:9; 1/3 dưới là sàn trống' },
  leoDetectiveSprite: { name: 'Mèo Thám Tử Leo', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 3 ô (chỉ que, vui mừng, soi kính lúp)' },
  heroSprite: { name: 'Bạn đồng hành Mina / Ben', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 4 ô (Mina, Mina mừng, Ben, Ben mừng)' }
};
export const LEO_KEY = 'leoDetectiveSprite', SPOT = [56, 118];   // chừa nửa phải cho manh mối: dấu chân, đồng hồ, cửa, chiếc cúp
export const WHO = { leo: ['🐱 Thám tử Leo', '#ffb65c'], pip: ['🐭 Chuột Pip', '#c6f0a0'] };
const pipIm = load(PIP), itemIm = load(ITEM), cupIm = load(CUP);
/* Mèo dự phòng: mũ và áo khoác thám tử */
export function drawLeo(g, x, y, pose = 0) {
  const o = '#f0913a', d = '#c4641c', k = '#2a1a10', c = '#fff3dc', b = '#8a5a34', bd = '#5f3b20', up = pose === 1;
  R(g, d, x + 11, y - 18, 8, 4); R(g, o, x + 16, y - 26, 4, 10); R(g, c, x + 16, y - 29, 4, 4); R(g, o, x - 8, y - 6, 6, 5); R(g, o, x + 2, y - 6, 6, 5); R(g, c, x - 8, y - 2, 6, 2); R(g, c, x + 2, y - 2, 6, 2);
  R(g, bd, x - 12, y - 28, 24, 22); R(g, b, x - 11, y - 27, 22, 20); R(g, '#fff', x - 4, y - 27, 8, 9); R(g, '#2f6fd6', x - 1, y - 26, 3, 12); [-1, 1].forEach(s => { R(g, b, x + s * 13 - 2, up ? y - 36 : y - 25, 5, up ? 12 : 13); R(g, c, x + s * 13 - 2, up ? y - 40 : y - 13, 5, 4); });
  R(g, k, x - 15, y - 49, 30, 23); R(g, o, x - 14, y - 48, 28, 21); R(g, c, x - 8, y - 36, 16, 8); R(g, o, x - 14, y - 54, 7, 7); R(g, o, x + 7, y - 54, 7, 7);
  if (up) { R(g, k, x - 9, y - 40, 5, 1); R(g, k, x + 4, y - 40, 5, 1); R(g, '#d9435a', x - 3, y - 33, 6, 4); } else { R(g, k, x - 8, y - 42, 4, 5); R(g, k, x + 4, y - 42, 4, 5); R(g, '#fff', x - 7, y - 41, 1, 2); R(g, '#fff', x + 5, y - 41, 1, 2); R(g, k, x - 3, y - 32, 6, 1); }
  R(g, '#d9435a', x - 1, y - 36, 3, 2); R(g, bd, x - 16, y - 52, 32, 3); R(g, b, x - 10, y - 60, 20, 8); R(g, k, x - 10, y - 54, 20, 2); if (pose === 2) { g.strokeStyle = '#f4d35e'; g.lineWidth = 2; g.beginPath(); g.arc(x + 8, y - 38, 6, 0, 7); g.stroke(); }
}
function office(g) {
  R(g, '#2c4a48', 0, 0, 320, 118); R(g, '#6a4326', 0, 82, 320, 36); for (let x = 0; x < 320; x += 20) R(g, '#5a3820', x, 82, 1, 36); R(g, '#8a5a34', 0, 80, 320, 3); R(g, '#7a4a28', 0, 118, 320, 62); for (let y = 126; y < 180; y += 10) R(g, '#653c1e', 0, y, 320, 1);
  R(g, '#4a2c18', 136, 10, 92, 72); R(g, '#182a58', 140, 14, 84, 64); R(g, '#fff6c8', 184, 24, 14, 14); [150, 166, 198, 212].forEach((x, i) => R(g, '#0c1734', x, 50 + (i % 2) * 8, 12, 28)); R(g, '#4a2c18', 181, 14, 2, 64);
  R(g, '#4a2c18', 0, 4, 66, 58); ['#c2553a', '#3f8a5a', '#d8a850', '#4a6ab0', '#8a4a80'].forEach((c, i) => { R(g, c, 5 + i * 11, 9, 8, 20); R(g, c, 9 + i * 11, 37, 7, 20); }); R(g, '#5a3420', 0, 92, 78, 34); R(g, '#7a4a28', 0, 88, 82, 6); R(g, '#2ea05a', 10, 66, 22, 8); R(g, '#d8a850', 20, 74, 3, 14);
  R(g, '#5a3420', 274, 50, 42, 74); R(g, '#a8d8e8', 279, 55, 32, 52); R(g, '#c0283a', 283, 84, 24, 7);
}
function hall(g) {
  R(g, '#7d4a63', 0, 0, 320, 180); for (let i = 0; i < 5; i++) { const x = 10 + i * 64; R(g, '#4a2a42', x, 16, 46, 70); ['#ff9a5c', '#ff8656', '#f06f5c', '#c95a72'].forEach((c, k) => R(g, c, x + 3, 19 + (3 - k) * 16, 40, 16)); R(g, '#4a2a42', x + 21, 19, 3, 64); }
  R(g, '#5e3650', 0, 96, 320, 22); R(g, '#3e2238', 0, 116, 320, 3); for (let y = 119, k = 0; y < 180; y += 12, k++) { R(g, k % 2 ? '#a8644f' : '#9c5a4a', 0, y, 320, 12); R(g, '#7f4540', 0, y + 11, 320, 1); }
}
export const BG = { office: ['detectiveOfficeBg', office], hall: ['schoolHallwayBg', hall] };
/* 1 ô trong dải đồ vật, đặt góc trên trái (x, y), rộng w */
const item = (g, k, x, y, w) => { if (!ready(itemIm)) return false; const cw = itemIm.naturalWidth / 5, h = itemIm.naturalHeight; return put(g, itemIm, x, y, w, w * h / cw, [k * cw, 0, cw, h]); };

/* ---------- HỒ SƠ VỤ ÁN: 4 tờ giấy WHO / WHERE / WHEN / WHY, hỏi đúng tới đâu thì hiện manh mối tới đó ---------- */
const FILE = [['WHO', 1, 'a mouse'], ['WHERE', 3, 'the cup'], ['WHEN', 2, 'at 6:00'], ['WHY', 2, 'too big']];
function board(g, lv, now, alt) {
  const w = 48, x0 = 60, y = 14; R(g, 'rgba(10,8,24,.45)', x0 - 3, y + 3, 4 * (w + 3) + 5, 37); R(g, '#8a5a30', x0 - 5, y - 2, 4 * (w + 3) + 7, 39); R(g, '#b98048', x0 - 3, y, 4 * (w + 3) + 3, 35); g.textAlign = 'center'; g.textBaseline = 'middle';
  FILE.forEach(([t, need, ans], i) => { const x = x0 + i * (w + 3), on = lv >= need, wait = !on && lv === need - 1; R(g, on ? '#fff8e0' : '#e4d2ac', x, y + 3, w, 29); R(g, on ? '#c0283a' : '#8a6a48', x, y + 3, w, 12); g.font = '13px VT323, monospace'; g.fillStyle = '#fff'; g.fillText(t, x + w / 2, y + 9.5); g.font = (on ? '14px' : '17px') + ' VT323, monospace'; g.fillStyle = on ? '#1f5a34' : '#8a6a48'; g.fillText(on ? ans : i === 1 && lv > 0 ? '? ?' : wait && !alt && Math.floor(now / 420) % 2 ? '' : '?', x + w / 2, y + 24); });
  g.textAlign = 'start'; g.textBaseline = 'alphabetic';
}
const FOOT = [[150, 139], [164, 145], [179, 140], [194, 147], [209, 141], [150, 168], [166, 161], [182, 168], [198, 162]];
function prints(g, t, now, t0) { const n = Math.min(FOOT.length, Math.floor((now - t0) / 230)); for (let i = 0; i < n; i++) { const x = FOOT[i][0] + 26, y = FOOT[i][1]; g.fillStyle = 'rgba(46,22,34,.82)'; g.beginPath(); g.ellipse(x, y, 3.6, 2.3, 0, 0, 7); g.fill(); [[4.2, -2.6], [5.6, -0.4], [4.6, 2], [2, -3.4]].forEach(([a, b]) => g.fillRect(x + a, y + b, 1.6, 1.4)); } if (n >= FOOT.length && !item(g, 2, 206 + Math.sin(t / 700) * 20, 104 + Math.sin(t / 430) * 5, 34)) { g.strokeStyle = '#f4d35e'; g.lineWidth = 2; g.beginPath(); g.arc(222 + Math.sin(t / 700) * 20, 140, 9, 0, 7); g.stroke(); } }
/* đồng hồ dừng ở 6 giờ: kim vẽ bằng mã, kim giây giật giật tại chỗ */
function clock(g, x, y, t) {
  const d = 40; if (!item(g, 0, x - d / 2, y + d * 0.47 - d * 234 / 158, d)) { g.fillStyle = '#7a4a28'; g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); }
  for (let i = 0; i < 12; i++) { const a = i * 0.5236; R(g, '#3a2a3a', x + Math.sin(a) * 11.4 - 0.5, y - Math.cos(a) * 11.4 - 0.5, 1.4, 1.4); } const hand = (a, l, w, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.fillRect(-w / 2, -l, w, l + 1.5); g.restore(); };
  hand(0, 10, 1.6, '#22182c'); hand(3.1416, 7, 2.2, '#22182c'); hand(3.1416 + (t % 1000 < 90 ? 0.13 : 0), 10.5, 0.8, '#d9342c'); R(g, '#d9342c', x - 1, y - 1, 2, 2);
}
function door(g, x, by) { const w = 50; if (item(g, 3, x - w / 2, by - 78, w)) return; R(g, '#3a2218', x - 20, by - 76, 40, 76); R(g, '#120a16', x - 17, by - 73, 34, 73); R(g, '#a8642c', x - 17, by - 73, 15, 76); R(g, '#ffd23f', x - 6, by - 38, 3, 3); }
export function drawBack({ g, s, t, now, t0, imgs }) {
  const lv = s.lv || 0;
  if (s.gone) { const def = imgs.detectiveOfficeBg && imgs.detectiveOfficeBg.__def, x = def ? 297 : 295, y = def ? 81 : 82; g.globalAlpha = 0.3 + 0.12 * Math.sin(t / 300); g.fillStyle = '#fff3a8'; g.beginPath(); g.moveTo(x - 7, 0); g.lineTo(x + 7, 0); g.lineTo(x + 20, y + 4); g.lineTo(x - 20, y + 4); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#fff'; g.setLineDash([3, 3]); g.lineDashOffset = -t / 90; g.lineWidth = 1; g.strokeRect(x - 10.5, y - 23.5, 21, 22); g.setLineDash([]); g.fillStyle = '#ff4d5e'; g.fillRect(x - 1, y - 18, 3, 9); g.fillRect(x - 1, y - 7, 3, 3); return; }
  if (s.clue === 'clock') { door(g, 236, 136); clock(g, 178, 74, t); }
  if (s.clue === 'steps') prints(g, t, now, t0);
  board(g, lv, now);
}
/* Chuột Pip: đứng rụt rè → đang bị hỏi thì run → hỏi đúng thì ngồi trong Cúp Vàng */
export function drawFront({ g, s, t, e, br, talk }) {
  if (s.suspect !== 'pip') return; const k = s.happy ? 2 : talk === 'pip' ? 1 : 0, x = Math.round(372 - 162 * e) + (s.asking && t % 160 < 80 ? 1 : 0), y = 172 + (k === 2 ? (talk === 'pip' ? -Math.round(Math.abs(Math.sin(t / 95)) * 3) : 0) : br(1)), h = k === 2 ? 74 : 50;
  if (ready(pipIm)) { const w = pipIm.naturalWidth / 3, ih = pipIm.naturalHeight; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x, 172, h * 0.3, 3.5, 0, 0, 7); g.fill(); put(g, pipIm, x - w * h / ih / 2, y - h, w * h / ih, h, [k * w, 0, w, ih]); }
  else { if (k === 2) put(g, cupIm, x - 24, y - 46, 48); const z = k === 2 ? y - 40 : y; R(g, '#8a92a4', x - 9, z - 18, 18, 16); R(g, '#aab2c4', x - 11, z - 34, 22, 18); [-1, 1].forEach(i => { R(g, '#8a92a4', x + i * 12 - 5, z - 42, 10, 11); R(g, '#f7a8b8', x + i * 12 - 3, z - 40, 6, 7); }); R(g, '#1c1626', x - 6, z - 28, 3, 4); R(g, '#1c1626', x + 3, z - 28, 3, 4); R(g, '#f06a8a', x - 1, z - 23, 3, 2); R(g, '#2f9a58', x - 9, z - 18, 18, 4); }
  if (k === 2) { const q = (t / 1000) % 1, a = Math.floor(t / 1000) % 3, sx = x + [-20, 18, 4][a], sy = y - [34, 28, 52][a], r = Math.round(Math.sin(q * 3.14) * 4); g.fillStyle = '#fff'; g.fillRect(sx - r, sy, r * 2 + 1, 1); g.fillRect(sx, sy - r, 1, r * 2 + 1); }
}
export const moveHero = null;
