/* Reported Speech Yes/No: ảnh mặc định, dàn nhân vật Nhi – Băng – Phúc, tranh dự phòng và cảnh vẽ của Cốt truyện "Wonders Field Report" */
import NHI from './nhi.png';      // mỗi bạn 1 dải 5 ô: đứng cười, vui mừng, suy nghĩ, vẫy tay (đang nói), đi bộ (hình thầy gửi 2/1/2027)
import BANG from './bang.png';
import PHUC from './phuc.png';
import CAM from './cam.png';
import SO from './so.png';
import { BG_BAY, BG_MOUNTAIN, BG_CAVE } from './bg.js';
import { R } from '../../draw.js';
import { load, put, ready } from '../../sprite.js';

export const DEFAULT_ASSETS = { naturalWonderBg: BG_BAY, mountainWaterfallBg: BG_MOUNTAIN, nhiSprite: NHI, bangSprite: BANG, phucSprite: PHUC };
const HINT = 'PNG tách nền: 1 hình đứng, hoặc dải ngang 5 ô (đứng, vui mừng, suy nghĩ, vẫy tay, đi bộ)';
export const ASSET_INFO = {
  naturalWonderBg: { name: 'Vịnh Kỳ Quan', hint: 'Ảnh ngang 16:9 (vd 640x360); 1/3 dưới là nền trống' },
  mountainWaterfallBg: { name: 'Núi và thác nước', hint: 'Ảnh ngang 16:9; 1/3 dưới là nền trống' },
  nhiSprite: { name: 'Nhi (phóng viên)', hint: HINT }, bangSprite: { name: 'Băng', hint: HINT }, phucSprite: { name: 'Phúc', hint: HINT }
};
export const LEO_KEY = 'nhiSprite', LEO_N = 5;   // người dẫn bài ở Học Viện là Nhi
export const WHO = { leo: ['🎤 Nhi', '#8fe3ff'], bang: ['👧 Băng', '#ffc2d8'], phuc: ['👦 Phúc', '#ffd98a'] };
const camIm = load(CAM), soIm = load(SO), caveIm = load(BG_CAVE);

/* Hình dự phòng bằng khối: đồng phục áo trắng, khăn quàng đỏ */
const LOOKS = { nhi: { s: '#f8cfae', h: '#241c1a', kinh: 1 }, bang: { s: '#c98556', h: '#1e1612' }, phuc: { s: '#f0c08c', h: '#2a2018', nam: 1 } };
function student(g, x, y, k, pose = 0) {
  const { s, h, kinh, nam } = LOOKS[k], up = pose === 1, w = pose === 3, d = '#a02a34', n = '#1c2748';
  R(g, n, x - 9, y - 4, 8, 4); R(g, n, x + 1, y - 4, 8, 4);
  if (nam) { R(g, n, x - 8, y - 36, 7, 32); R(g, n, x + 1, y - 36, 7, 32); } else { R(g, s, x - 7, y - 18, 5, 14); R(g, s, x + 2, y - 18, 5, 14); R(g, '#fff', x - 7, y - 10, 5, 6); R(g, '#fff', x + 2, y - 10, 5, 6); R(g, d, x - 12, y - 36, 24, 18); R(g, '#5a1420', x - 5, y - 36, 1, 18); R(g, '#5a1420', x + 5, y - 36, 1, 18); R(g, '#5a1420', x - 12, y - 27, 24, 1); }
  if (!nam) R(g, h, x + 10, y - 78, 6, 30); R(g, '#fff', x - 10, y - 56, 20, 21); R(g, d, x - 10, y - 57, 20, 3); R(g, '#e02a30', x - 4, y - 55, 8, 4); R(g, '#e02a30', x - 1, y - 51, 3, 9);
  R(g, '#fff', x - 15, y - 55, 5, 9); R(g, s, x - 15, y - 46, 5, 11); if (up || w) { R(g, '#fff', x + 10, y - 62, 5, 9); R(g, s, x + 10, y - (up ? 78 : 70), 5, up ? 16 : 9); } else { R(g, '#fff', x + 10, y - 55, 5, 9); R(g, s, x + 10, y - 46, 5, 11); }
  R(g, s, x - 12, y - 80, 24, 23); R(g, h, x - 13, y - 88, 26, 11); R(g, h, x - 13, y - 80, 4, nam ? 8 : 18); R(g, h, x + 9, y - 80, 4, nam ? 8 : 18); if (!nam) R(g, h, x - 5, y - 92, 10, 5);
  R(g, '#1c1626', x - 7, y - 72, 4, up ? 2 : 5); R(g, '#1c1626', x + 4, y - 72, 4, up ? 2 : 5); if (kinh) { g.strokeStyle = '#1c1626'; g.lineWidth = 1; g.strokeRect(x - 9.5, y - 74.5, 8, 8); g.strokeRect(x + 1.5, y - 74.5, 8, 8); } R(g, '#b4433e', x - 3, y - 62, 6, up || w ? 3 : 1);
}
export const drawLeo = (g, x, y, pose) => student(g, x, y * 1, 'nhi', pose);

/* ---------- Nền dự phòng ---------- */
function bay(g) {
  ['#5fb8f0', '#86cdf4', '#b4e2f6', '#dff2f4'].forEach((c, i) => R(g, c, 0, i * 22, 320, 22)); R(g, '#fff', 90, 22, 46, 6); R(g, '#fff', 200, 14, 60, 7);
  [[0, 66, 30], [118, 30, 54], [176, 26, 60], [252, 68, 26]].forEach(([x, w, y]) => { R(g, '#8d8a80', x, y, w, 92 - y); R(g, '#3f8f3c', x, y, w, 12); R(g, '#57ad48', x + 4, y - 5, w - 8, 8); R(g, '#6f6c64', x + w * 0.6, y + 14, 4, 76 - y); });
  R(g, '#1fa3a8', 0, 88, 320, 50); for (let i = 0; i < 26; i++) R(g, '#7fe0d8', (i * 53) % 310, 94 + (i * 17) % 40, 12, 1); R(g, '#8a5226', 150, 86, 16, 4); R(g, '#c9783a', 154, 74, 8, 12);
  R(g, '#c98544', 0, 138, 320, 42); for (let x = 0; x < 320; x += 26) R(g, '#96592a', x, 138, 1, 42); R(g, '#7c4620', 0, 138, 320, 2); for (let x = 10; x < 320; x += 60) { R(g, '#7c4620', x, 124, 5, 16); R(g, '#d8b070', x, 129, 60, 2); }
}
function mountain(g) {
  ['#ffe2b0', '#d8e6ee', '#a8d0ee'].forEach((c, i) => R(g, c, 0, (2 - i) * 26, 320, 26)); R(g, '#a8d0ee', 0, 0, 320, 26); g.fillStyle = '#5b8f9c'; g.beginPath(); g.moveTo(0, 90); g.lineTo(60, 50); g.lineTo(120, 92); g.lineTo(240, 44); g.lineTo(320, 80); g.lineTo(320, 130); g.lineTo(0, 130); g.fill();
  R(g, '#fff', 0, 76, 320, 14); g.fillStyle = '#2f7d4a'; g.beginPath(); g.moveTo(40, 134); g.lineTo(150, 34); g.lineTo(262, 134); g.fill(); g.fillStyle = '#1f6140'; g.beginPath(); g.moveTo(150, 34); g.lineTo(262, 134); g.lineTo(165, 134); g.fill();
  for (let i = 0; i < 4; i++) { R(g, '#d8b84a', 18 + i * 5, 92 + i * 9, 74 - i * 6, 5); R(g, '#5c8a3a', 18 + i * 5, 97 + i * 9, 74 - i * 6, 4); } R(g, '#6a6a5e', 268, 66, 40, 66); R(g, '#eaf8ff', 282, 70, 9, 62); R(g, '#a8dcf4', 286, 70, 2, 62);
  R(g, '#6fae3c', 0, 130, 320, 10); R(g, '#a8693c', 0, 140, 320, 40); for (let i = 0; i < 20; i++) R(g, '#8a5230', (i * 47) % 316, 146 + (i * 13) % 30, 6, 2);
}
function cave(g) {
  if (ready(caveIm)) { g.drawImage(caveIm, 0, 0, 320, 180); return; }
  R(g, '#2a2350', 0, 0, 320, 180); R(g, '#3a3478', 90, 40, 180, 96); g.globalAlpha = 0.35; g.fillStyle = '#ffe6a0'; g.beginPath(); g.moveTo(30, 0); g.lineTo(70, 0); g.lineTo(150, 138); g.lineTo(60, 138); g.fill(); g.globalAlpha = 1;
  for (let i = 0; i < 12; i++) { const x = i * 28 + 6, h = 22 + (i * 31) % 36; g.fillStyle = i % 2 ? '#8a5ac0' : '#c07a4a'; g.beginPath(); g.moveTo(x - 9, 0); g.lineTo(x + 9, 0); g.lineTo(x, h); g.fill(); } R(g, '#2fb8c8', 190, 120, 70, 16); R(g, '#a8703c', 0, 136, 320, 44); for (let i = 0; i < 20; i++) R(g, '#8a5630', (i * 47) % 316, 142 + (i * 13) % 34, 8, 2);
}
export const BG = { bay: ['naturalWonderBg', bay], mountain: ['mountainWaterfallBg', mountain], cave: ['', cave] };   // hang động là nền thêm, không nằm trong 5 khóa

/* ---------- BẢN TIN: 4 khung ảnh, làm đúng cảnh nào thì ảnh cảnh đó hiện ra ---------- */
const SLOT = [['HA LONG', 1, 'naturalWonderBg', '#2f9fb0'], ['FANSIPAN', 2, 'mountainWaterfallBg', '#3f8f4a'], ['THE CAVE', 3, '', '#7a5ac0'], ['ON AIR', 5, 'naturalWonderBg', '#c0283a']];
function board(g, lv, now, imgs) {
  const w = 56, x0 = 42, y = 7; R(g, 'rgba(8,16,40,.45)', x0 - 4, y + 3, 4 * (w + 4) + 6, 40); R(g, '#0e2a56', x0 - 6, y - 3, 4 * (w + 4) + 8, 41); R(g, '#3f7fd0', x0 - 5, y - 2, 4 * (w + 4) + 6, 39); R(g, '#14335f', x0 - 4, y - 1, 4 * (w + 4) + 4, 37); g.textAlign = 'center'; g.textBaseline = 'middle';
  SLOT.forEach(([t, need, key, c], i) => {
    const x = x0 + i * (w + 4), on = lv >= need, im = key ? imgs[key] : caveIm, next = !on && (i === 0 || lv >= SLOT[i - 1][1]); R(g, '#fff', x, y, w, 35);
    if (on && ready(im)) { const iw = im.naturalWidth, ih = im.naturalHeight; g.imageSmoothingEnabled = true; g.drawImage(im, iw * (i === 3 ? 0.5 : 0.08), ih * 0.04, iw * 0.5, ih * 0.5 * (23 / 52) * (16 / 9) * 1.0, x + 2, y + 2, w - 4, 21); g.imageSmoothingEnabled = false; } else R(g, on ? c : '#27406e', x + 2, y + 2, w - 4, 21);
    if (!on) { g.font = '20px VT323, monospace'; g.fillStyle = next && Math.floor(now / 420) % 2 ? '#ffe066' : '#8fb0e0'; g.fillText('?', x + w / 2, y + 13); }
    if (on && i === 3) { R(g, Math.floor(now / 500) % 2 ? '#ff3b3b' : '#a01820', x + 5, y + 5, 7, 7); }
    g.font = '12px VT323, monospace'; g.fillStyle = on ? '#14335f' : '#6a7a98'; g.fillText((on ? '✓ ' : '') + t, x + w / 2, y + 29.5);
  }); g.textAlign = 'start'; g.textBaseline = 'alphabetic';
}
export function drawBack({ g, s, now, imgs }) { board(g, s.lv || 0, now, imgs); }

/* ---------- Dàn nhân vật: [vai, khóa ảnh, tên hình dự phòng, x ở màn mở đầu, x trong cảnh, phía bước vào] ---------- */
const TEAM = [['bang', 'bangSprite', 'bang', 84, 146, -1], ['phuc', 'phucSprite', 'phuc', 240, 230, 1], ['leo', 'nhiSprite', 'nhi', 162, 60, -1]];
export function drawCast({ g, s, t, a, imgs, hop, br, talk, floor, sprite }) {
  const e = 1 - Math.pow(1 - a, 3), cam = () => { const h = 62; if (!ready(camIm)) { R(g, '#1c1a24', 282, 112, 26, 17); R(g, '#1c1a24', 274, 116, 10, 9); R(g, '#1c1a24', 294, 129, 3, 41); return; } const w = h * camIm.naturalWidth / camIm.naturalHeight; put(g, camIm, 292 - w / 2, floor - h, w, h); if (!s.pickStage && Math.floor(t / 600) % 2) R(g, '#ff3b3b', 291, floor - h + 9, 2, 2); };
  if (!s.pickStage) cam();
  TEAM.forEach(([who, key, fb, xp, xs, side], i) => {
    const im = imgs[key], walk = a < 1 && !s.pickStage, x = Math.round(s.pickStage ? xp : xs + side * 60 * (1 - e)), now = talk === who || (s.talk === who && !s.asking);
    const pose = walk ? 4 : s.pickStage ? (Math.floor(t / 1400) % 3 === i ? 1 : 3) : s.happy ? 1 : s.asking ? (who === 'leo' ? 2 : 0) : now ? 3 : 0;
    const y = floor - 1 + (i === 2 ? 3 : 0) + (walk ? -Math.round(Math.abs(Math.sin(t / 90 + i)) * 3) : s.happy ? hop(i * 1.3) : br(i * 1.7, who)), h = im ? (im.__def ? im.naturalHeight / 2 : 92) : 92, flip = who === 'phuc' && (pose === 2 || pose === 4);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, floor + (i === 2 ? 2 : -1), 19, 3.5, 0, 0, 7); g.fill();
    if (flip) { g.save(); g.translate(2 * x, 0); g.scale(-1, 1); } sprite(g, im, LEO_N, pose, x, y, h, () => student(g, x, y, fb, pose)); if (flip) g.restore();
    if (talk === who) { const my = y - h - 7 + Math.round(Math.sin(t / 160) * 1.5); g.fillStyle = '#10204a'; g.fillRect(x - 6, my - 1, 12, 4); g.fillRect(x - 4, my + 3, 8, 2); g.fillRect(x - 2, my + 5, 4, 2); g.fillStyle = '#ffe066'; g.fillRect(x - 5, my, 10, 2); g.fillRect(x - 3, my + 2, 6, 2); g.fillRect(x - 1, my + 4, 2, 2); }
  });
  if (s.asking && ready(soIm)) put(g, soIm, 84, floor - 30 + Math.sin(t / 300), 30);   // sổ tay của Nhi khi đang viết bản tin
}
export function drawFront() {}
