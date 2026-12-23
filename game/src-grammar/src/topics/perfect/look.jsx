/* Present Perfect: ảnh mặc định, vai diễn, tranh dự phòng và cảnh vẽ của Cốt truyện "The Bridge of Time" */
import LEO from './leo.png';
import HERO from '../../img/hero.png';
import { BG_BRIDGE, BG_TOWER } from './bg.js';
import { R } from '../../draw.js';
import { Sound } from '../../sound.js';

export const DEFAULT_ASSETS = {
  timeBridgeBg: BG_BRIDGE,        // bờ vực: trái = quá khứ (hoàng hôn, tàn tích), phải = hiện tại (thành phố), vực ở giữa x 187–259 (16:9)
  towerIslandBg: BG_TOWER,        // đảo có tháp canh cổ (16:9)
  leoEngineerSprite: LEO,         // Mèo Kỹ Sư Leo: dải 3 ô (cầm búa, vui mừng, suy nghĩ)
  heroSprite: HERO                // dải 4 ô: Mina đứng, Mina mừng, Ben đứng, Ben mừng
};
export const ASSET_INFO = {
  timeBridgeBg: { name: 'Bờ vực Thời Gian', hint: 'Ảnh ngang 16:9; vực nằm từ 58% đến 81% chiều ngang, mặt đất ở 1/10 dưới cùng' },
  towerIslandBg: { name: 'Đảo Tháp Canh', hint: 'Ảnh ngang 16:9; 1/3 dưới là nền trống' },
  leoEngineerSprite: { name: 'Mèo Kỹ Sư Leo', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 3 ô (đứng, vui mừng, suy nghĩ)' },
  heroSprite: { name: 'Bạn đồng hành Mina / Ben', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 4 ô (Mina, Mina mừng, Ben, Ben mừng)' }
};
export const LEO_KEY = 'leoEngineerSprite';
export const WHO = { leo: ['🐱 Kỹ sư Leo', '#ffb65c'] };
const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const disc = (g, c, x, y, r) => { g.fillStyle = c; for (let i = -r; i <= r; i++) { const w = Math.round(Math.sqrt(r * r - i * i)); g.fillRect(Math.round(x - w), Math.round(y + i), w * 2 + 1, 1); } };

export function drawLeo(g, x, y, pose = 0) {
  const o = '#f0913a', d = '#c4641c', k = '#2a1a10', c = '#fff3dc', n = '#3f66a8', v = '#ff7a2e', h = '#ffd23f', up = pose === 1;
  R(g, d, x + 11, y - 18, 8, 4); R(g, o, x + 16, y - 26, 4, 10); R(g, c, x + 16, y - 29, 4, 4);
  R(g, n, x - 8, y - 9, 7, 7); R(g, n, x + 1, y - 9, 7, 7); R(g, c, x - 8, y - 2, 6, 2); R(g, c, x + 2, y - 2, 6, 2); R(g, v, x - 11, y - 28, 22, 20); R(g, n, x - 5, y - 26, 10, 18); R(g, '#e8f6a0', x - 11, y - 18, 6, 2); R(g, '#e8f6a0', x + 5, y - 18, 6, 2);
  [-1, 1].forEach(s => { R(g, o, x + s * 13 - 2, up ? y - 36 : y - 25, 5, up ? 12 : 13); R(g, c, x + s * 13 - 2, up ? y - 40 : y - 13, 5, 4); });
  R(g, k, x - 14, y - 49, 28, 21); R(g, o, x - 13, y - 48, 26, 19); R(g, c, x - 8, y - 37, 16, 8); R(g, o, x - 15, y - 52, 5, 7); R(g, o, x + 10, y - 52, 5, 7); R(g, '#c98a12', x - 15, y - 50, 30, 3); R(g, h, x - 12, y - 58, 24, 8); R(g, '#fff2b0', x - 3, y - 60, 6, 9);
  if (up) { R(g, k, x - 9, y - 40, 5, 1); R(g, k, x + 4, y - 40, 5, 1); R(g, '#d9435a', x - 3, y - 33, 6, 4); } else { R(g, k, x - 8, y - 42, 4, 5); R(g, k, x + 4, y - 42, 4, 5); R(g, '#fff', x - 7, y - 41, 1, 2); R(g, '#fff', x + 5, y - 41, 1, 2); R(g, k, x - 3, y - 32, 6, 1); }
  if (pose === 0) { R(g, '#8a5a34', x + 16, y - 32, 3, 20); R(g, '#8b95a8', x + 11, y - 38, 13, 7); } if (pose === 2) { R(g, '#fff', x + 10, y - 22, 14, 5); R(g, '#9fd8ff', x + 10, y - 20, 14, 1); }
}
function ground(g, a, b) { R(g, '#6b4a30', a, 160, b - a, 20); R(g, '#3f8f3a', a, 160, b - a, 8); R(g, '#8be04a', a, 160, b - a, 3); for (let x = a + 2; x < b - 4; x += 9) { R(g, '#3f8f3a', x, 167, 4, 4); R(g, '#54381f', x + 3, 174, 4, 3); } }
function drawBridgeBg(g) {
  ['#c9506e', '#e0685c', '#f0884c', '#ffb050', '#ffd070'].forEach((c, i) => R(g, c, 0, i * 32, 190, 33)); ['#1f86ee', '#3a9af4', '#5cb0f8', '#86c8fb', '#b4e0ff'].forEach((c, i) => R(g, c, 190, i * 32, 130, 33)); for (let i = 0; i < 12; i++) { g.globalAlpha = 1 - i / 12; R(g, '#d08ac0', 184 - i * 3, 0, 3, 160); R(g, '#a0a8e0', 187 + i * 3, 0, 3, 160); } g.globalAlpha = 1;
  disc(g, '#fff2b0', 28, 114, 7); R(g, '#8a4a5c', 44, 120, 52, 24); [[46, 108, 6], [60, 98, 7], [80, 110, 10]].forEach(([x, y, w]) => R(g, '#8a4a5c', x, y, w, 26)); R(g, '#a8586a', 0, 142, 187, 18);
  [[196, 40], [214, 54], [236, 66], [254, 82], [274, 104], [294, 74], [308, 58]].forEach(([x, h], i) => { R(g, i % 2 ? '#3f7fc0' : '#2f69a8', x, 160 - h, 13, h); for (let y = 164 - h; y < 154; y += 7) R(g, '#bfe6ff', x + 3, y, 7, 2); }); R(g, '#8fb8dc', 187, 146, 72, 34);
  ground(g, 0, 187); ground(g, 259, 320);
}
function drawTowerBg(g) {
  ['#5cb0f8', '#86c8fb', '#b4e0ff', '#dff3ff'].forEach((c, i) => R(g, c, 0, i * 38, 320, 39)); [[50, 30], [150, 20], [280, 44]].forEach(([x, y]) => { disc(g, '#fff', x, y, 7); disc(g, '#fff', x + 10, y + 2, 6); R(g, '#fff', x - 9, y + 5, 30, 3); });
  R(g, '#9aa0ae', 226, 48, 52, 96); for (let y = 52, k = 0; y < 140; y += 8, k++) for (let x = 226 + (k % 2) * 6; x < 274; x += 13) R(g, '#7f8696', x, y, 1, 7); [222, 238, 254, 270].forEach(x => R(g, '#9aa0ae', x, 40, 11, 12)); R(g, '#3a3f4c', 245, 66, 14, 18); R(g, '#5f3b20', 242, 116, 20, 28); ['#d92b3a', '#b0202d'].forEach((c, i) => R(g, c, 252 + i * 9, 20 + i * 2, 10, 8)); R(g, '#5f3b20', 250, 18, 2, 24);
  R(g, '#57a84a', 0, 140, 320, 40); R(g, '#8be04a', 0, 140, 320, 4); for (let i = 0; i < 24; i++) R(g, ['#fff', '#ffe066', '#ff9ad5'][i % 3], (i * 41) % 316, 148 + (i * 13) % 28, 2, 2);
}
export const BG = { bridge: ['timeBridgeBg', drawBridgeBg], tower: ['towerIslandBg', drawTowerBg] };

/* ---------- cây cầu 3 nhịp: chưa lắp thì vẽ nét đứt; mỗi câu đúng 1 nhịp rơi xuống khớp vào; đủ 3 nhịp thì phát sáng ---------- */
const X0 = 186, SW = 25, DK = 160; let laid = [0, 0, 0], last = 0, rang = 0;
function span(g, x, y, i, shine, t) {
  const a = shine ? '#ffe89a' : '#c9b48c', b = shine ? '#e8b83a' : '#a08a62', d = shine ? '#c98a12' : '#7d6a48';
  R(g, d, x, y + 14, SW, 6); g.fillStyle = b; for (let k = 0; k < SW; k++) { const q = (k - SW / 2) / (SW / 2), h = Math.round(5 + 9 * q * q * q * q); g.fillRect(x + k, y + 14, 1, h); }
  R(g, a, x, y, SW, 14); R(g, shine ? '#fff6cc' : '#e0cfa8', x, y, SW, 2); for (let r = 0; r < 3; r++) { R(g, b, x, y + 4 + r * 4, SW, 1); for (let k = (r % 2) * 5; k < SW; k += 10) R(g, b, x + k, y + 1 + r * 4, 1, 4); }
  R(g, d, x, y - 9, 2, 10); R(g, d, x + SW - 2, y - 9, 2, 10); R(g, b, x, y - 9, SW, 2); if (shine) { const p = Math.floor(t / 140 + i * 2) % 6; R(g, '#fff', x + 3 + p * 4, y - 9, 3, 2); }
}
function bridge(g, lv, t, now) {
  if (lv < last) laid = laid.map((v, i) => (i < lv ? v : 0)); last = lv; const done = lv >= 3 && laid[2] && now - laid[2] > 700;
  if (done) { for (let i = 0; i < 14; i++) { g.globalAlpha = (0.34 + 0.12 * Math.sin(t / 260)) * (1 - i / 14); g.fillStyle = '#fff2a8'; g.fillRect(X0 - 4 + i * 2, DK - 5 - i * 5, SW * 3 + 8 - i * 4, 5); } g.globalAlpha = 1; }
  for (let i = 0; i < 3; i++) {
    const x = X0 + i * SW; if (lv <= i) { g.globalAlpha = i === lv ? 0.55 + 0.35 * Math.sin(t / 220) : 0.35; g.strokeStyle = '#fff'; g.lineWidth = 1; g.setLineDash([3, 3]); g.strokeRect(x + 0.5, DK + 0.5, SW - 2, 12); g.setLineDash([]); g.globalAlpha = 1; continue; }
    if (!laid[i]) laid[i] = now; const p = calm ? 1 : Math.min(1, (now - laid[i]) / 420), y = DK - Math.round((1 - p * p) * 90);
    span(g, x, y, i, done, t); if (p >= 1 && now - laid[i] < 800) for (let k = 0; k < 6; k++) { const q = (now - laid[i] - 420) / 380; if (q > 0 && q < 1) { g.globalAlpha = 1 - q; R(g, '#e8dcc0', x + SW / 2 + (k - 2.5) * 9 * q * 2, DK + 6 - q * 16, 3, 3); } } g.globalAlpha = 1;
    if (p >= 1 && rang < i + 1 + lv * 10 && now - laid[i] < 700) { rang = i + 1 + lv * 10; Sound.play('brick'); }
  }
  if (lv === 0) rang = 0;
}
/* bảng 3 viên gạch ở góc trái: tiến độ nối cầu */
function panel(g, lv, t) {
  R(g, '#0a0f1e', 6, 5, 84, 22); R(g, '#c98a2c', 6, 5, 84, 2); R(g, '#c98a2c', 6, 25, 84, 2); R(g, '#c98a2c', 6, 5, 2, 22); R(g, '#c98a2c', 88, 5, 2, 22);
  for (let i = 0; i < 3; i++) { const on = lv > i, x = 13 + i * 24; R(g, on ? '#c98a12' : '#39424f', x, 11, 22, 11); R(g, on ? '#ffd23f' : t % 800 < 400 && i === lv ? '#8b95a8' : '#5a6478', x + 1, 12, 20, 8); R(g, on ? '#fff2b0' : '#7a8496', x + 2, 12, 18, 2); }
}
export function drawBack({ g, s, t, now }) {
  panel(g, s.lv || 0, t); if (s.bg === 'bridge') { bridge(g, s.lv || 0, t, now); for (let i = 0; i < 9; i++) { const p = (t / 5200 + i / 9) % 1; g.globalAlpha = 0.8 * Math.sin(p * 3.14); R(g, i % 2 ? '#fff' : '#ffe89a', 188 + (i * 29) % 70 + Math.sin(t / 700 + i) * 4, 158 - p * 120, 2, 2); } g.globalAlpha = 1; return; }
  if (s.plaque) {   // tấm bia đá khắc năm xây cầu
    const x = 266, y = 124, W = 50, H = 38;   // phiến đá khánh thành: hình chữ nhật trên bệ, khắc năm và hình cây cầu (tránh đầu vòm kẻo giống bia mộ)
    g.globalAlpha = 0.3; R(g, '#0b1020', x - 5, y + 47, W + 9, 4); g.globalAlpha = 1;
    R(g, '#4a4336', x - 4, y + H, W + 8, 11); R(g, '#a99b7a', x - 3, y + H + 1, W + 6, 9); R(g, '#d0c4a4', x - 3, y + H + 1, W + 6, 2); [9, 24, 39].forEach(k => R(g, '#857657', x + k, y + H + 3, 1, 7));
    R(g, '#4a4336', x - 1, y - 1, W + 2, H + 2); R(g, '#8f8160', x, y, W, H); R(g, '#c9bd9c', x, y, W, 2); R(g, '#c9bd9c', x, y, 2, H); R(g, '#c8bc9b', x + 4, y + 4, W - 8, H - 8); R(g, '#7a6c4e', x + 4, y + 4, W - 8, 1); R(g, '#7a6c4e', x + 4, y + 4, 1, H - 8); R(g, '#e2d8bc', x + 4, y + H - 5, W - 8, 1);
    [[1, 1], [W - 3, 1], [1, H - 3], [W - 3, H - 3]].forEach(([a, b]) => R(g, '#e0a52c', x + a, y + b, 2, 2)); [[8, 7, 4], [36, 24, 5], [30, 8, 4]].forEach(([a, b, w]) => R(g, '#b7aa87', x + a, y + b, w, 1));
    g.font = "24px VT323, monospace"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ece3c9'; g.fillText('2010', x + 26, y + 16); g.fillStyle = '#3a2f20'; g.fillText('2010', x + 25, y + 15);
    const c = '#6b5c3e', b = y + 26; R(g, c, x + 11, b, 28, 2); [11, 20, 28, 37].forEach(k => R(g, c, x + k, b + 2, 2, 4)); [15, 24, 32].forEach(k => R(g, c, x + k, b + 2, 3, 1));   // cây cầu 3 nhịp khắc nhỏ
    [[0, 6], [W - 3, 12], [1, 9]].forEach(([a, d], n) => R(g, n % 2 ? '#6f9a3a' : '#55812e', x + a, y + d, 3, 2)); for (let k = 0; k < 13; k++) R(g, k % 3 ? '#7fae3c' : '#5f8f2f', x - 5 + k * 5, y + 49 - (k * 7) % 3, 2, 2 + (k * 7) % 3);
    if (t % 1800 < 300) R(g, '#fff', x + 6 + (t % 1800) / 8, y + 4, 2, 8);
  }
}
/* Cảnh cuối: cầu xong thì bạn đồng hành chạy qua phía hiện tại */
let at = 0;
export function moveHero({ g, s, now, x, draw }) {
  if (!s.end || (s.lv || 0) < 3) { at = 0; draw(); return; } if (!at) at = now + 900; const p = calm ? 1 : Math.max(0, Math.min(1, (now - at) / 2600)), run = p > 0 && p < 1;
  g.save(); g.translate(Math.round((288 - x) * p), run ? -Math.round(Math.abs(Math.sin(now / 85)) * 5) : 0); draw(); g.restore();
}
export function drawFront() { /* chủ điểm này không có vai phụ đứng trước */ }
