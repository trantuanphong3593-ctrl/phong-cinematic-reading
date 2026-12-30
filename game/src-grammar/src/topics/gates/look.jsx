/* Past Simple vs Present Perfect: ảnh mặc định, vai diễn, tranh dự phòng và cảnh vẽ của Cốt truyện "Two Gates of Time" */
import LEO from './leo.png';
import HERO from '../../img/hero.png';
import { BG_GATES, BG_HALL } from './bg.js';
import { R } from '../../draw.js';
import { Sound } from '../../sound.js';
import { load, put } from '../../sprite.js';
import KEY from '../../img/obj/key.png';
import OPEN from '../../img/obj/chest-open.png';
import SHUT from '../../img/obj/chest.png';
import BRI from '../../img/obj/bridge.png';
import BIKE from '../../img/obj/bike.png';
import DALAT from './p4.webp';
const keyIm = load(KEY), openIm = load(OPEN), shutIm = load(SHUT), briIm = load(BRI), bikeIm = load(BIKE), daLat = load(DALAT);

export const DEFAULT_ASSETS = {
  twoGatesBg: BG_GATES,           // sảnh bảo tàng: cửa kho khóa kín (quá khứ) và cổng cầu sáng xanh (hiện tại) ở nửa phải (16:9)
  sortingHallBg: BG_HALL,         // kho phân loại hiện vật, 1/4 dưới là sàn trống (16:9)
  leoCuratorSprite: LEO,          // Mèo Giám Tuyển Leo: dải 3 ô (đứng, vui mừng, suy nghĩ)
  heroSprite: HERO                // dải 4 ô: Mina đứng, Mina mừng, Ben đứng, Ben mừng
};
export const ASSET_INFO = {
  twoGatesBg: { name: 'Hai Cánh Cổng', hint: 'Ảnh ngang 16:9; cửa kho ở giữa (41–67% chiều ngang), cổng cầu bên phải (74–98%), chân cổng ở 90% chiều cao' },
  sortingHallBg: { name: 'Sảnh Phân Loại', hint: 'Ảnh ngang 16:9; 1/4 dưới là sàn trống' },
  leoCuratorSprite: { name: 'Mèo Giám Tuyển Leo', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 3 ô (đứng, vui mừng, suy nghĩ)' },
  heroSprite: { name: 'Bạn đồng hành Mina / Ben', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 4 ô (Mina, Mina mừng, Ben, Ben mừng)' }
};
export const LEO_KEY = 'leoCuratorSprite', SPOT = [48, 114];
export const WHO = { leo: ['🐱 Giám tuyển Leo', '#ffb65c'] };
const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const disc = (g, c, x, y, r) => { g.fillStyle = c; for (let i = -r; i <= r; i++) { const w = Math.round(Math.sqrt(r * r - i * i)); g.fillRect(Math.round(x - w), Math.round(y + i), w * 2 + 1, 1); } };
/* vẽ 1 lần vào tấm vải phụ rồi dùng lại, cho máy yếu đỡ nặng */
const once = f => { let c; return g => { if (!c) { c = document.createElement('canvas'); c.width = 320; c.height = 180; f(c.getContext('2d')); } g.drawImage(c, 0, 0); }; };

/* Mèo Giám Tuyển (dự phòng): áo gi-lê đỏ rượu, nơ vàng, kính một mắt, găng trắng, kính lúp */
export function drawLeo(g, x, y, pose = 0) {
  const o = '#f0913a', d = '#c4641c', k = '#2a1a10', c = '#fff3dc', v = '#7a2036', v2 = '#a03350', h = '#ffd23f', w = '#f4f4fa', up = pose === 1;
  R(g, d, x + 11, y - 18, 8, 4); R(g, o, x + 16, y - 26, 4, 10); R(g, c, x + 16, y - 29, 4, 4);
  R(g, '#2b2f4a', x - 8, y - 9, 7, 7); R(g, '#2b2f4a', x + 1, y - 9, 7, 7); R(g, k, x - 9, y - 2, 8, 2); R(g, k, x + 1, y - 2, 8, 2);
  R(g, w, x - 11, y - 28, 22, 20); R(g, v, x - 11, y - 28, 8, 20); R(g, v, x + 3, y - 28, 8, 20); R(g, v2, x - 11, y - 28, 8, 2); R(g, v2, x + 3, y - 28, 8, 2); R(g, h, x - 5, y - 28, 4, 4); R(g, h, x + 1, y - 28, 4, 4); R(g, '#c98a12', x - 1, y - 27, 2, 2); R(g, h, x - 5, y - 18, 1, 1); R(g, h, x - 5, y - 13, 1, 1);
  [-1, 1].forEach(s => { R(g, w, x + s * 13 - 2, up ? y - 36 : y - 25, 5, up ? 12 : 11); R(g, '#fff', x + s * 13 - 3, up ? y - 41 : y - 14, 6, 5); });
  R(g, k, x - 14, y - 49, 28, 21); R(g, o, x - 13, y - 48, 26, 19); R(g, d, x - 3, y - 48, 2, 5); R(g, d, x + 2, y - 48, 2, 5); R(g, c, x - 8, y - 37, 16, 8); R(g, o, x - 14, y - 55, 7, 9); R(g, o, x + 7, y - 55, 7, 9); R(g, '#ffb8a8', x - 12, y - 52, 3, 5); R(g, '#ffb8a8', x + 9, y - 52, 3, 5);
  if (up) { R(g, k, x - 9, y - 40, 5, 1); R(g, k, x + 4, y - 40, 5, 1); R(g, '#d9435a', x - 3, y - 33, 6, 4); } else { R(g, k, x - 8, y - 42, 4, 5); R(g, k, x + 4, y - 42, 4, 5); R(g, '#fff', x - 7, y - 41, 1, 2); R(g, '#fff', x + 5, y - 41, 1, 2); R(g, k, x - 3, y - 32, 6, 1); }
  g.strokeStyle = h; g.lineWidth = 1; g.strokeRect(x + 2.5, y - 43.5, 7, 7); R(g, h, x + 10, y - 36, 1, 9);
  if (pose === 0) { R(g, '#8a5a34', x + 15, y - 24, 3, 9); disc(g, h, x + 16, y - 30, 6); disc(g, '#bfe8ff', x + 16, y - 30, 4); R(g, '#fff', x + 14, y - 32, 2, 2); } if (pose === 2) { R(g, '#fff', x + 9, y - 24, 13, 9); R(g, '#8a5a34', x + 9, y - 25, 13, 2); R(g, '#94a3b8', x + 11, y - 21, 9, 1); R(g, '#94a3b8', x + 11, y - 18, 7, 1); }
}
/* ---------- tranh dự phòng: sảnh hai cổng ---------- */
const drawGatesBg = once(g => {
  R(g, '#141338', 0, 0, 320, 162); for (let x = 0; x < 320; x += 32) R(g, '#1c1b4a', x, 0, 1, 162); R(g, '#0d0c28', 0, 0, 320, 6);
  [14, 100].forEach(x => { R(g, '#4a5490', x, 0, 15, 162); R(g, '#6f7bc0', x + 2, 0, 4, 162); R(g, '#363e70', x + 11, 0, 4, 162); R(g, '#7b87cc', x - 3, 0, 21, 5); R(g, '#7b87cc', x - 3, 155, 21, 7); });
  R(g, '#7b87cc', 48, 8, 36, 92); R(g, '#2a1c5c', 51, 12, 30, 85); R(g, '#4a2f8c', 51, 70, 30, 27); [[56, 20], [70, 32], [60, 46], [74, 54], [66, 24]].forEach(([x, y]) => R(g, '#fff', x, y, 1, 1)); disc(g, '#e8e4ff', 73, 24, 3); R(g, '#7b87cc', 65, 12, 2, 85); R(g, '#7b87cc', 51, 44, 30, 2);
  R(g, '#23224f', 0, 162, 320, 18); for (let x = 0; x < 320; x += 40) R(g, '#2d2c62', x, 162, 20, 9); R(g, '#5b639c', 0, 171, 320, 4); R(g, '#16153a', 0, 175, 320, 5);
  g.save(); g.translate(-20, 36);
  R(g, '#7a4a12', 148, 30, 92, 96); R(g, '#d99a2c', 150, 32, 88, 94); R(g, '#1c2244', 160, 42, 68, 84); disc(g, '#d99a2c', 194, 84, 32); disc(g, '#2a3260', 194, 84, 29); disc(g, '#d99a2c', 194, 84, 20); disc(g, '#1c2244', 194, 84, 17); for (let i = 0; i < 12; i++) disc(g, '#ffd86b', 194 + Math.cos(i * 0.5236) * 25, 84 + Math.sin(i * 0.5236) * 25, 2); disc(g, '#ffd86b', 194, 84, 7); disc(g, '#7a4a12', 194, 84, 4); [0, 1, 2, 3].forEach(i => { const a = i * 1.5708 + 0.78; for (let q = 8; q < 16; q++) R(g, '#ffd86b', 193 + Math.cos(a) * q, 83 + Math.sin(a) * q, 3, 3); });
  g.restore(); g.save(); g.translate(-16, 36); R(g, '#8d97cc', 254, 58, 74, 68); disc(g, '#8d97cc', 291, 58, 34); R(g, '#7fe4ff', 264, 58, 54, 68); disc(g, '#7fe4ff', 291, 58, 27); R(g, '#3a9af4', 266, 58, 50, 66); disc(g, '#3a9af4', 291, 60, 24); R(g, '#a8dcff', 266, 84, 50, 18); [[268, 24], [277, 34], [286, 46], [296, 38], [306, 28]].forEach(([x, h]) => { R(g, '#3f69a8', x, 104 - h, 8, h); for (let y = 107 - h; y < 102; y += 5) R(g, '#dff3ff', x + 2, y, 4, 1); }); R(g, '#57a84a', 266, 102, 50, 22); for (let i = 0; i < 21; i++) R(g, i % 5 ? '#d8d2c2' : '#b5ad98', 291 - 2 - i, 103 + i, 5 + i * 2, 1);
  g.restore();
});
/* ---------- tranh dự phòng: sảnh phân loại hiện vật ---------- */
const RELIC = [
  (g, x, y, c) => { R(g, c, x + 2, y - 11, 7, 11); R(g, c, x, y - 8, 11, 6); R(g, c, x + 3, y - 14, 5, 3); R(g, '#ffffff55', x + 2, y - 8, 2, 5); },   // bình gốm
  (g, x, y, c) => { [c, '#c9b48c', '#5b7fb0'].forEach((q, i) => { R(g, q, x + i * 4, y - 13 + i * 2, 3, 13 - i * 2); R(g, '#ffe9a8', x + i * 4, y - 10 + i, 3, 1); }); },   // sách
  (g, x, y) => { R(g, '#7a4a28', x + 3, y - 2, 6, 2); disc(g, '#3f86c8', x + 6, y - 8, 5); R(g, '#6fbf5a', x + 3, y - 11, 4, 3); R(g, '#6fbf5a', x + 7, y - 7, 3, 3); },   // quả địa cầu
  (g, x, y) => { R(g, '#8a5a34', x + 1, y - 14, 11, 14); disc(g, '#fff3dc', x + 6, y - 8, 4); R(g, '#2a1a10', x + 6, y - 11, 1, 4); R(g, '#2a1a10', x + 6, y - 8, 3, 1); },   // đồng hồ
  (g, x, y, c) => { R(g, '#5c3a20', x, y - 8, 13, 8); R(g, c, x + 1, y - 7, 11, 2); R(g, '#ffd86b', x + 5, y - 5, 3, 3); },   // hộp nhỏ
  (g, x, y) => { R(g, '#7a4a28', x + 1, y - 4, 12, 4); R(g, '#7a4a28', x + 6, y - 14, 1, 10); R(g, '#f4ead0', x + 2, y - 13, 4, 8); R(g, '#f4ead0', x + 7, y - 12, 5, 7); }   // thuyền buồm
];
const drawHallBg = once(g => {
  R(g, '#3a2434', 0, 0, 320, 140); for (let x = 0; x < 320; x += 20) R(g, '#442b3c', x, 0, 10, 140);
  [[6, 150], [164, 150]].forEach(([x0, w], b) => {
    R(g, '#4e2f1c', x0 - 3, 14, w + 6, 126); R(g, '#6e4527', x0 - 3, 14, w + 6, 3); R(g, '#28171a', x0, 18, w, 122);
    [54, 92, 130].forEach((y, r) => { for (let i = 0; i < 9; i++) { const n = (i * 7 + r * 5 + b * 3) % 6, x = x0 + 4 + i * 16; g.globalAlpha = b ? 0.5 : 0.9; RELIC[n](g, x, y, ['#c2524a', '#4f8f8a', '#b98a2e', '#8a5fb0'][(i + r) % 4]); g.globalAlpha = 1; } R(g, '#7d5130', x0, y, w, 4); R(g, '#9a6840', x0, y, w, 1); R(g, '#1d1114', x0, y + 4, w, 2); });
  });
  R(g, '#7d5130', 0, 138, 320, 4); R(g, '#8a5a34', 0, 142, 320, 38); for (let y = 142, r = 0; y < 180; y += 8, r++) { R(g, '#74492a', 0, y, 320, 1); for (let x = (r * 37) % 60; x < 320; x += 60) R(g, '#74492a', x, y, 1, 8); } R(g, '#a06c40', 0, 142, 320, 1);
  [44, 116].forEach(x => { R(g, '#1d1114', x, 0, 1, 12); R(g, '#d99a2c', x - 6, 12, 13, 4); R(g, '#fff2b0', x - 3, 16, 7, 3); for (let i = 0; i < 9; i++) { g.globalAlpha = 0.05; g.fillStyle = '#ffd86b'; g.fillRect(x - 6 - i * 5, 18 + i * 13, 13 + i * 10, 13); g.globalAlpha = 1; } });
});
export const BG = { gates: ['twoGatesBg', drawGatesBg], hall: ['sortingHallBg', drawHallBg] };

/* ---------- hiện vật (tâm ở 0,0) ---------- */
const ART = {
  key: g => { if (put(g, keyIm, -22, -8, 44)) return; disc(g, '#7a4a12', -11, 0, 9); disc(g, '#ffd23f', -11, 0, 8); disc(g, '#7a4a12', -11, 0, 4); R(g, '#7a4a12', -4, -3, 26, 7); R(g, '#ffd23f', -4, -2, 25, 5); R(g, '#fff2b0', -4, -2, 25, 1); R(g, '#7a4a12', 9, 3, 6, 8); R(g, '#ffd23f', 10, 3, 4, 7); R(g, '#7a4a12', 16, 3, 6, 6); R(g, '#ffd23f', 17, 3, 4, 5); },
  photo: g => { R(g, '#1b1430', -18, -18, 36, 37); R(g, '#fffdf4', -17, -17, 34, 35); if (put(g, daLat, -15, -15, 30, 26, [190, 60, 250, 217])) return; R(g, '#7cc8ff', -14, -14, 28, 23); R(g, '#fff', -11, -11, 7, 2); R(g, '#fff', 4, -9, 8, 2); for (let i = 0; i < 9; i++) { R(g, '#5a8f6a', -14 + i, 1 - i, 1, 8 + i); R(g, '#5a8f6a', 4 - i, 1 - i, 1, 8 + i); R(g, '#3f7552', 13 - i, 2 - Math.min(i, 7), 1, 7 + Math.min(i, 7)); } R(g, '#e8566f', -2, -1, 9, 7); R(g, '#fff3dc', -1, 1, 7, 8); R(g, '#7a4a28', 2, 4, 2, 5); [-12, 10].forEach(x => { R(g, '#1f5a38', x, -3, 3, 11); R(g, '#1f5a38', x - 1, 1, 5, 6); }); R(g, '#ff9ad5', -14, 7, 28, 2); },   // ngôi nhà giữa đồi thông Đà Lạt
  bike: g => { if (put(g, bikeIm, -22, -14, 44)) return; [-13, 13].forEach(x => { disc(g, '#1b1430', x, 6, 9); disc(g, '#cfd8ea', x, 6, 7); disc(g, '#5a6488', x, 6, 6); R(g, '#cfd8ea', x, 0, 1, 13); R(g, '#cfd8ea', x - 6, 6, 13, 1); }); g.strokeStyle = '#e8364f'; g.lineWidth = 3; g.beginPath(); g.moveTo(-13, 6); g.lineTo(-6, -6); g.lineTo(8, -6); g.lineTo(0, 6); g.lineTo(-13, 6); g.moveTo(0, 6); g.lineTo(-7, -9); g.moveTo(13, 6); g.lineTo(7, -12); g.stroke(); R(g, '#1b1430', -12, -12, 10, 3); R(g, '#1b1430', 4, -14, 9, 3); }
};
const plate = (g, x, y, t, c) => { g.font = '16px VT323, monospace'; const w = Math.ceil(g.measureText(t).width) + 8; R(g, '#0a0f1e', x - w / 2 - 1, y - 7, w + 2, 15); R(g, c, x - w / 2, y - 6, w, 13); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, Math.round(x), y + 1); };
/* bảng 5 hiện vật ở góc trái */
function panel(g, lv, t) { R(g, '#0a0f1e', 5, 4, 84, 17); R(g, '#c98a2c', 5, 4, 84, 1); R(g, '#c98a2c', 5, 20, 84, 1); for (let i = 0; i < 5; i++) { const on = lv > i, x = 9 + i * 16; R(g, on ? '#c98a12' : '#39424f', x, 7, 13, 11); R(g, on ? '#ffd23f' : i === lv && t % 800 < 400 ? '#8b95a8' : '#5a6478', x + 1, 8, 11, 9); if (on) { R(g, '#0a7a3a', x + 3, 12, 2, 2); R(g, '#0a7a3a', x + 5, 13, 2, 2); R(g, '#0a7a3a', x + 7, 10, 2, 3); } } }
/* đường bay của hiện vật: đứng chờ → bay vòng vào cổng đúng */
const FROM = { gates: [82, 56], hall: [222, 62] }, TO = { gates: { box: [174, 122], br: [275, 132] }, hall: { box: [193, 146], br: [246, 136] } };
let fk = '', ft = 0, rang = false;
const flying = (s, now) => { if (!s.art || !s.happy) { fk = ''; return -1; } const k = s.key + '-' + s.qi; if (fk !== k) { fk = k; ft = now; rang = false; } const p = calm ? 1 : Math.min(1, (now - ft) / 700); if (p >= 1 && !rang) { rang = true; Sound.play(s.gate === 'box' ? 'brick' : 'clue'); } return calm ? 9 : (now - ft) / 700; };
const glowRect = (g, c, x, y, w, h, a) => { g.fillStyle = c; for (let i = 0; i < 5; i++) { g.globalAlpha = a * (1 - i / 5); g.fillRect(x - i * 3, y - i * 3, w + i * 6, 3); g.fillRect(x - i * 3, y + h + i * 3 - 3, w + i * 6, 3); g.fillRect(x - i * 3, y - i * 3, 3, h + i * 6); g.fillRect(x + w + i * 3 - 3, y - i * 3, 3, h + i * 6); } g.globalAlpha = 1; };
function chest(g, closed, t, hot) {   // rương Hộp Kín
  const x = 168, y = 172; g.globalAlpha = 0.35; R(g, '#000', x - 3, y - 2, 56, 4); g.globalAlpha = 1; if (hot) glowRect(g, '#ffb93c', x - 2, y - 34, 54, 34, 0.5 + 0.2 * Math.sin(t / 200));
  if (put(g, closed ? shutIm : openIm, x - 2, closed ? y - 43 : y - 56, 51)) return;
  R(g, '#3a1f0c', x, y - 24, 50, 24); R(g, '#b0692a', x + 2, y - 22, 46, 20); R(g, '#8a4d1c', x + 2, y - 10, 46, 2); [4, 40].forEach(q => { R(g, '#7a4a12', x + q, y - 24, 7, 24); R(g, '#e0a52c', x + q + 1, y - 23, 5, 22); });
  if (closed) { R(g, '#3a1f0c', x - 2, y - 36, 54, 13); R(g, '#c47a34', x, y - 34, 50, 10); R(g, '#e09a50', x, y - 34, 50, 2); [4, 40].forEach(q => R(g, '#e0a52c', x + q + 1, y - 35, 5, 12)); R(g, '#7a4a12', x + 19, y - 28, 12, 13); R(g, '#ffd23f', x + 20, y - 27, 10, 11); R(g, '#3a1f0c', x + 24, y - 23, 2, 5); }
  else { R(g, '#1b0f08', x + 2, y - 27, 46, 5); R(g, '#3a1f0c', x - 1, y - 45, 52, 14); R(g, '#8a4d1c', x + 1, y - 43, 48, 10); R(g, '#c47a34', x + 1, y - 43, 48, 2); [4, 40].forEach(q => R(g, '#e0a52c', x + q + 1, y - 44, 5, 12)); R(g, '#3a1f0c', x + 2, y - 31, 46, 4); }
}
function bridge(g, lit, t) {   // cây cầu nối tới BÂY GIỜ
  const x0 = 230, n = 80, top = i => 148 - Math.round(Math.sin(i / n * Math.PI) * 9), c = lit ? '#8fe6ff' : '#8b93ad', d = lit ? '#2f8fd0' : '#5c6480';
  if (lit) { g.globalAlpha = 0.25 + 0.1 * Math.sin(t / 220); g.fillStyle = '#6fe0ff'; g.fillRect(x0 - 2, 126, n + 8, 46); g.globalAlpha = 1; }
  if (put(g, briIm, x0 - 3, 127, 86)) { if (lit) { g.globalAlpha = 0.3; put(g, briIm, x0 - 3, 127, 86); g.globalAlpha = 1; } } else for (let i = 0; i < n; i++) { const y = top(i), a = Math.abs((i % 27) - 13), h = Math.max(0, Math.round(Math.sqrt(Math.max(0, 121 - a * a)) * 1.2)); R(g, d, x0 + i, y + 6, 1, 172 - y - 6 - h); R(g, c, x0 + i, y, 1, 6); R(g, '#fff', x0 + i, y, 1, 1); if (i % 10 === 0) { R(g, d, x0 + i, y - 8, 2, 8); } R(g, c, x0 + i, y - 9, 1, 2); }
  if (lit) for (let i = 0; i < 4; i++) { const q = ((t / 1400 + i / 4) % 1) * n; R(g, '#fff', x0 + q, top(Math.floor(q)) + 2, 5, 2); }
}
export function drawBack({ g, s, t, now }) {
  const p = flying(s, now), inBox = p >= 1 && s.gate === 'box', onBr = p >= 1 && s.gate === 'br'; panel(g, s.lv || 0, t);
  if (s.bg === 'gates') {
    const b = s.glow === 'box' || s.glow === 'both' || inBox, r = s.glow === 'br' || s.glow === 'both' || onBr, a = 0.6 + 0.3 * Math.sin(t / 180);
    if (b) { glowRect(g, '#ffb93c', 133, 73, 81, 89, a); for (let i = 0; i < 8; i++) { const q = (t / 1500 + i / 8) % 1; g.globalAlpha = 1 - q; R(g, '#ffe28a', 138 + (i * 31) % 72, 158 - q * 84, 2, 2); } g.globalAlpha = 1; }
    if (r) { g.strokeStyle = '#7fe9ff'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { const q = 25 + i * 3; g.globalAlpha = a * (1 - i / 6); g.beginPath(); g.moveTo(275 - q, 163); g.lineTo(275 - q, 104); g.arc(275, 104, q, Math.PI, 0); g.lineTo(275 + q, 163); g.stroke(); } g.globalAlpha = 1; for (let i = 0; i < 6; i++) { const q = (t / 1600 + i / 6) % 1; g.globalAlpha = 0.8 * (1 - q); R(g, '#fff', 274 + ((i % 2) * 2 - 1) * q * 44, 136 + q * 36, 4, 2); } g.globalAlpha = 1; }
    plate(g, 174, 63, 'PAST BOX', b ? '#c26a0a' : '#5c3a14'); plate(g, 275, 54, 'BRIDGE', r ? '#0c78c0' : '#1d3f78'); return;
  }
  const closed = inBox || (s.qi || 0) > 0; chest(g, closed, t, inBox); bridge(g, onBr, t); plate(g, 193, 109, 'PAST BOX', inBox ? '#c26a0a' : '#5c3a14'); plate(g, 271, 115, 'BRIDGE', onBr ? '#0c78c0' : '#1d3f78');
}
export const moveHero = null;
export function drawFront({ g, s, t, now }) {
  if (!s.art) return; const p = flying(s, now), [x0, y0] = FROM[s.bg]; let x = x0, y = y0 + Math.round(Math.sin(t / 420) * 3), k = 1;
  if (p < 0) { const a = 0.16 + 0.06 * Math.sin(t / 300); [24, 19, 14].forEach(r => { g.globalAlpha = a; disc(g, '#fff2b0', x, y, r); }); g.globalAlpha = 1; }
  else {
    const [x1, y1] = TO[s.bg][s.gate], q = Math.min(1, p), e = q * q * (3 - 2 * q); x = x0 + (x1 - x0) * e; y = y0 + (y1 - y0) * e - Math.sin(q * Math.PI) * 34; k = 1 - (s.gate === 'box' ? 0.7 : 0.45) * e;
    if (q < 1) for (let i = 1; i < 5; i++) { g.globalAlpha = 0.5 - i * 0.1; R(g, s.gate === 'box' ? '#ffd86b' : '#8fe6ff', x - i * 5 * Math.sign(x1 - x0 || 1), y + i * 2, 4, 4); } g.globalAlpha = 1;
    if (p >= 1) { const w = Math.min(1, (p - 1) * 0.7); if (w < 1) { g.strokeStyle = s.gate === 'box' ? '#ffd86b' : '#8fe6ff'; g.lineWidth = 2; g.globalAlpha = 1 - w; g.strokeRect(Math.round(x1 - 10 - w * 34), Math.round(y1 - 10 - w * 24), Math.round(20 + w * 68), Math.round(20 + w * 48)); g.globalAlpha = 1; } if (s.gate === 'box') return; const m = Math.min(1, (p - 1) / 2.2); x = x1 + m * 50; y = 148 - Math.sin((x - 230) / 80 * Math.PI) * 9 - 11; }
  }
  g.save(); g.translate(Math.round(x), Math.round(y)); if (k !== 1) g.scale(k, k); ART[s.art](g); g.restore();
}
