/* Past Simple: ảnh mặc định, vai diễn, tranh dự phòng và cảnh vẽ của Cốt truyện */
import LEO from './leo.png';
import HERO from '../../img/hero.png';
import RUSTY from './rusty.png';     // 3 ô: đứng, lo lắng, vui mừng (giáo viên vẽ bằng Gemini 23/12)
import TEACHER from './teacher.png'; // 3 ô: vẫy tay, ôm cúp, giơ ngón tay (giáo viên vẽ bằng Gemini 23/12)
import WALK from './teacher-walk.png';  // 6 ô đi ngang quay trái (giáo viên vẽ bằng Gemini 24/12, dáng đi theo nb3-pixel-character-craft)
import { BG_CLASS, BG_HALL } from './bg.js';
import { R } from '../../draw.js';
import { load as sload, put, ready } from '../../sprite.js';
import KEY from '../../img/obj/key.png';
import CUP from '../../img/obj/cup.png';
import PUD from '../../img/obj/puddle.png';
import SHOE from '../../img/obj/shoe.png';

export const DEFAULT_ASSETS = {
  classroomBg: BG_CLASS,          // lớp học buổi sáng (16:9)
  hallwayBg: BG_HALL,             // hành lang lúc hoàng hôn (16:9)
  leoDetectiveSprite: LEO,        // Mèo Thám Tử Leo: dải 3 ô (chỉ que, vui mừng, soi kính lúp)
  heroSprite: HERO                // dải 4 ô: Mina đứng, Mina mừng, Ben đứng, Ben mừng
};
export const ASSET_INFO = {
  classroomBg: { name: 'Lớp học buổi sáng', hint: 'Ảnh ngang 16:9 (vd 640x360); 1/3 dưới là sàn trống' },
  hallwayBg: { name: 'Hành lang lúc hoàng hôn', hint: 'Ảnh ngang 16:9; 1/3 dưới là sàn trống' },
  leoDetectiveSprite: { name: 'Mèo Thám Tử Leo', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 3 ô (chỉ que, vui mừng, soi kính lúp)' },
  heroSprite: { name: 'Bạn đồng hành Mina / Ben', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 4 ô (Mina, Mina mừng, Ben, Ben mừng)' }
};
export const LEO_KEY = 'leoDetectiveSprite';
export const WHO = { leo: ['🐱 Thám tử Leo', '#ffb65c'], rusty: ['🤖 Rusty', '#9fd8ff'], teacher: ['👨‍🏫 Thầy giáo', '#c6f0a0'] };
export function drawLeo(g, x, y, pose = 0) {
  const o = '#f0913a', d = '#c4641c', k = '#2a1a10', c = '#fff3dc', b = '#8a5a34', bd = '#5f3b20';
  R(g, d, x + 11, y - 18, 8, 4); R(g, o, x + 16, y - 26, 4, 10); R(g, c, x + 16, y - 29, 4, 4);          // đuôi
  R(g, o, x - 8, y - 6, 6, 5); R(g, o, x + 2, y - 6, 6, 5); R(g, c, x - 8, y - 2, 6, 2); R(g, c, x + 2, y - 2, 6, 2);
  R(g, bd, x - 12, y - 28, 24, 22); R(g, b, x - 11, y - 27, 22, 20); R(g, '#fff', x - 4, y - 27, 8, 9); R(g, '#2f6fd6', x - 1, y - 26, 3, 12);
  const up = pose === 1; [-1, 1].forEach(s => { R(g, b, x + s * 13 - 2, up ? y - 36 : y - 25, 5, up ? 12 : 13); R(g, c, x + s * 13 - 2, up ? y - 40 : y - 13, 5, 4); });
  R(g, k, x - 15, y - 49, 30, 23); R(g, o, x - 14, y - 48, 28, 21); R(g, c, x - 8, y - 36, 16, 8); R(g, d, x - 14, y - 42, 4, 2); R(g, d, x + 10, y - 42, 4, 2);
  R(g, o, x - 14, y - 54, 7, 7); R(g, o, x + 7, y - 54, 7, 7); R(g, '#f7a8b0', x - 12, y - 52, 3, 4); R(g, '#f7a8b0', x + 9, y - 52, 3, 4);
  if (up) { R(g, k, x - 9, y - 40, 5, 1); R(g, k, x + 4, y - 40, 5, 1); R(g, '#d9435a', x - 3, y - 33, 6, 4); } else { R(g, k, x - 8, y - 42, 4, 5); R(g, k, x + 4, y - 42, 4, 5); R(g, '#fff', x - 7, y - 41, 1, 2); R(g, '#fff', x + 5, y - 41, 1, 2); R(g, k, x - 3, y - 32, 6, 1); }
  R(g, '#d9435a', x - 1, y - 36, 3, 2); R(g, bd, x - 16, y - 52, 32, 3); R(g, b, x - 10, y - 60, 20, 8); R(g, k, x - 10, y - 54, 20, 2);
  if (pose === 0) { g.strokeStyle = bd; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 15, y - 14); g.lineTo(x + 22, y - 40); g.stroke(); }
  if (pose === 2) { g.strokeStyle = '#f4d35e'; g.lineWidth = 2; g.beginPath(); g.arc(x + 8, y - 38, 6, 0, 7); g.stroke(); }
}
export function drawRusty(g, x, y, t, talk) {
  const m = '#9fb4c8', d = '#5f7690', k = '#22303f', bob = Math.round(Math.sin(t / 260));
  R(g, k, x - 15, y - 5, 30, 5); [-11, -3, 5].forEach(i => R(g, '#0f1720', x + i, y - 4, 6, 4)); y += bob;
  R(g, k, x - 14, y - 34, 28, 29); R(g, m, x - 13, y - 33, 26, 27); R(g, d, x - 13, y - 12, 26, 6); R(g, '#e8772e', x - 9, y - 28, 18, 3); R(g, '#c25a1c', x + 6, y - 20, 5, 4); R(g, '#c25a1c', x - 11, y - 16, 3, 3);
  R(g, '#39d98a', x - 6, y - 22, 4, 4); R(g, '#ffd166', x, y - 22, 4, 4);
  R(g, d, x - 3, y - 38, 6, 4); R(g, k, x - 13, y - 58, 26, 20); R(g, m, x - 12, y - 57, 24, 18); R(g, '#0d2233', x - 9, y - 53, 18, 9); const bl = t % 2600 < 120; [-6, 3].forEach(i => R(g, '#6ff0ff', x + i, bl ? y - 49 : y - 51, 4, bl ? 1 : 5));
  R(g, k, x - 5, y - 42, 10, talk && t % 240 < 120 ? 3 : 1); R(g, d, x - 1, y - 64, 2, 6); R(g, t % 900 < 450 ? '#ff5c5c' : '#7a2230', x - 2, y - 67, 4, 4);
  R(g, d, x - 18, y - 30, 4, 15); R(g, d, x + 14, y - 30, 4, 15); R(g, '#b98a55', x + 17, y - 52, 2, 48); for (let i = 0; i < 5; i++) R(g, i % 2 ? '#e9e4d4' : '#cfc8b4', x + 13 + i * 2, y - 7, 2, 7);
}
export function drawTeacher(g, x, y, t, cup) {
  const s = '#f0c096', h = '#2b2430';
  R(g, '#2b1d14', x - 8, y - 4, 7, 4); R(g, '#2b1d14', x + 1, y - 4, 7, 4); R(g, '#3d4258', x - 8, y - 32, 7, 28); R(g, '#3d4258', x + 1, y - 32, 7, 28);
  R(g, '#7fb6e6', x - 11, y - 56, 22, 25); R(g, '#5b93c4', x - 11, y - 34, 22, 3); R(g, '#8c2f39', x - 1, y - 55, 3, 15);
  R(g, '#7fb6e6', x - 15, y - 55, 4, 15); R(g, s, x - 15, y - 40, 4, 8); R(g, '#7fb6e6', x + 11, y - 55, 4, 9); R(g, s, x + 11, y - 60, 4, 6);
  R(g, s, x - 10, y - 75, 20, 19); R(g, h, x - 11, y - 81, 22, 8); R(g, h, x - 11, y - 75, 3, 7); R(g, h, x + 8, y - 75, 3, 7);
  R(g, '#1c1626', x - 6, y - 69, 3, 3); R(g, '#1c1626', x + 3, y - 69, 3, 3); R(g, '#a8483c', x - 4, y - 61, 8, 2);
  if (cup) drawCup(g, x + 14, y - 60, t);
}
export function drawCup(g, x, y, t) {
  const a = '#ffd23f', b = '#c98a12', w = '#fff6c4';
  if (!put(g, cupIm, x - 11, y - 21, 22)) { R(g, b, x - 5, y - 2, 11, 3); R(g, a, x - 1, y - 7, 3, 5); R(g, b, x - 8, y - 17, 17, 6); R(g, a, x - 6, y - 19, 13, 12); R(g, w, x - 4, y - 17, 2, 8); R(g, b, x + 4, y - 17, 3, 9); }
  const k = Math.floor(t / 180) % 4; [[-10, -22], [10, -20], [0, -26], [9, -6]].forEach(([dx, dy], i) => { if (i === k) { R(g, '#fff', x + dx, y + dy - 2, 1, 5); R(g, '#fff', x + dx - 2, y + dy, 5, 1); } });
}
export function drawClass(g) {
  R(g, '#f3dfae', 0, 0, 320, 118); R(g, '#e8cd92', 0, 104, 320, 14); R(g, '#b98a55', 0, 116, 320, 3);
  for (let y = 119; y < 180; y += 10) { R(g, (y / 10 | 0) % 2 ? '#c99a63' : '#c2925a', 0, y, 320, 10); R(g, '#a87846', 0, y + 9, 320, 1); for (let x = (y * 7) % 60; x < 320; x += 64) R(g, '#a87846', x, y, 1, 10); }
  [14, 62].forEach(x => { R(g, '#8a5a34', x, 18, 42, 58); R(g, '#8fd3f5', x + 3, 21, 36, 52); R(g, '#d6f1fb', x + 3, 21, 36, 16); R(g, '#7cc36a', x + 3, 60, 36, 13); R(g, '#8a5a34', x + 20, 21, 2, 52); R(g, '#8a5a34', x + 3, 46, 36, 2); });
  R(g, '#7a4a28', 118, 20, 100, 58); R(g, '#1f5a46', 122, 24, 92, 50); R(g, '#2a6d56', 124, 26, 88, 8); R(g, '#e9e4d4', 150, 79, 14, 2); R(g, '#7a4a28', 118, 76, 100, 4);
  R(g, '#e9f5ee', 132, 42, 38, 1); R(g, '#e9f5ee', 132, 50, 60, 1); R(g, '#e9f5ee', 132, 58, 48, 1);
  R(g, '#7a4a28', 244, 66, 60, 5); R(g, '#5f3b20', 248, 71, 4, 8); R(g, '#5f3b20', 296, 71, 4, 8);
  g.globalAlpha = 0.16; g.fillStyle = '#fff6c4'; g.beginPath(); g.moveTo(14, 20); g.lineTo(104, 20); g.lineTo(210, 180); g.lineTo(70, 180); g.fill(); g.globalAlpha = 1;
}
export function drawHall(g) {
  const sky = ['#ff9a5c', '#ff8656', '#f06f5c', '#c95a72']; R(g, '#7d4a63', 0, 0, 320, 180);
  for (let i = 0; i < 5; i++) { const x = 10 + i * 64; R(g, '#4a2a42', x, 16, 46, 70); sky.forEach((c, k) => R(g, c, x + 3, 19 + (3 - k) * 16, 40, 16)); if (i === 3) R(g, '#ffe08a', x + 16, 52, 14, 14); R(g, '#4a2a42', x + 21, 19, 3, 64); }
  R(g, '#5e3650', 0, 96, 320, 22); R(g, '#3e2238', 0, 116, 320, 3);
  for (let y = 119, k = 0; y < 180; y += 12, k++) { R(g, k % 2 ? '#a8644f' : '#9c5a4a', 0, y, 320, 12); R(g, '#7f4540', 0, y + 11, 320, 1); }
  g.globalAlpha = 0.2; g.fillStyle = '#ffb46b'; for (let i = 0; i < 5; i++) { const x = 10 + i * 64; g.beginPath(); g.moveTo(x, 119); g.lineTo(x + 46, 119); g.lineTo(x + 26, 180); g.lineTo(x - 34, 180); g.fill(); } g.globalAlpha = 1;
}
/* nền theo tên cảnh: [khóa ảnh, hàm tự vẽ] */
export const BG = { class: ['classroomBg', drawClass], hall: ['hallwayBg', drawHall] };
const spot = im => { const b = im.classroomBg; return b && b.src === DEFAULT_ASSETS.classroomBg ? [303, 54] : [274, 66]; };   // chỗ để cúp: nóc tủ sách (ảnh mặc định) hoặc kệ tường (tranh tự vẽ)
const keyIm = sload(KEY), cupIm = sload(CUP), pudIm = sload(PUD), shoeIm = sload(SHOE);
/* đồ vật phía sau nhân vật */
export function drawBack({ g, s, t, now, t0, imgs, br }) {
      if (s.shelf) { const [x, y] = spot(imgs); g.globalAlpha = 0.28 + 0.12 * Math.sin(t / 300); g.fillStyle = '#fff3a8'; g.beginPath(); g.moveTo(x - 8, 0); g.lineTo(x + 8, 0); g.lineTo(x + 26, y); g.lineTo(x - 26, y); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#fff'; g.setLineDash([3, 3]); g.lineDashOffset = -t / 90; g.lineWidth = 1; g.strokeRect(x - 9.5, y - 22.5, 19, 20); g.setLineDash([]); g.fillStyle = '#ff4d5e'; g.fillRect(x - 1, y - 17, 3, 8); g.fillRect(x - 1, y - 7, 3, 3); }
      if (s.clue === 'mop' && ready(pudIm) && ready(keyIm)) { g.globalAlpha = 0.8 + 0.12 * Math.sin(t / 350); [[186, 148, 58], [234, 158, 46], [168, 163, 36]].forEach(([x, y, w]) => put(g, pudIm, x, y, w)); g.globalAlpha = 1; const ky = 154 + br(1); put(g, keyIm, 280, ky, 36); if (t % 900 < 160) { g.fillStyle = '#fff'; g.fillRect(310, ky - 4, 1, 5); g.fillRect(308, ky - 2, 5, 1); } }
      else if (s.clue === 'mop') { g.globalAlpha = 0.5 + 0.2 * Math.sin(t / 350); g.fillStyle = '#9fe0ff'; [[214, 158, 26], [252, 166, 18], [186, 167, 14]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x, y, r, 4, 0, 0, 7); g.fill(); }); g.globalAlpha = 1; const kx = 290, ky = 160 + br(1); g.fillStyle = '#ffd23f'; g.fillRect(kx, ky, 12, 3); g.fillRect(kx + 8, ky + 3, 2, 4); g.fillRect(kx + 11, ky + 3, 2, 3); g.strokeStyle = '#ffd23f'; g.lineWidth = 2; g.strokeRect(kx - 7, ky - 2, 6, 7); if (t % 900 < 160) { g.fillStyle = '#fff'; g.fillRect(kx - 9, ky - 5, 1, 5); g.fillRect(kx - 11, ky - 3, 5, 1); } }
      if (s.clue === 'steps') { const n = Math.min(7, Math.floor((now - t0) / 260)); for (let i = 0; i < n; i++) { const x = 150 + i * 23, y = 156 + (i % 2) * 11; if (ready(shoeIm)) { g.save(); g.translate(x + 7, y + 3); g.scale(1, 0.62); g.rotate(1.57); put(g, shoeIm, -4.5, -11, 9); g.restore(); } else { g.fillStyle = 'rgba(40,18,34,.7)'; g.fillRect(x, y, 9, 5); g.fillRect(x + 10, y, 4, 5); } } }
}
/* vai phụ phía trước: ảnh sprite 3 dáng; ảnh chưa tải xong thì vẽ bằng khối */
const load = u => (typeof Image === 'undefined' ? null : Object.assign(new Image(), { src: u })), IM = { rusty: load(RUSTY), teacher: load(TEACHER), walk: load(WALK) };
function pose(g, who, k, x, y, n = 3) { const im = IM[who]; if (!im || !im.complete || !im.naturalWidth) return false; const w = im.naturalWidth / n, h = im.naturalHeight, z = 0.5; g.drawImage(im, k * w, 0, w, h, Math.round(x - w * z / 2), Math.round(y - h * z), w * z, h * z); return true; }
export function drawFront({ g, s, t, now, t0, e, imgs, br, talk }) {
  const sx = Math.round(360 - 90 * e);
  if (s.suspect === 'rusty') {
    const k = s.happy && talk !== 'rusty' ? 2 : talk === 'rusty' || s.asking ? 1 : 0, hop = k === 2 ? -Math.round(Math.abs(Math.sin(t / 150)) * 5) : k === 1 ? 0 : br(1), jit = k === 1 && t % 160 < 80 ? 1 : 0;   // lo lắng thì run run, được minh oan thì nhảy
    if (!pose(g, 'rusty', k, sx + jit, 172 + hop)) { g.save(); g.translate(sx, 172); g.scale(1.15, 1.15); drawRusty(g, 0, 0, t, talk === 'rusty'); g.restore(); }
  }
  if (s.suspect === 'teacher') {
    const el = now - t0, WK = 1600;   // thầy bước từ mép phải vào trong 1,6 giây rồi mới vẫy tay
    if (!s.happy && el < WK && pose(g, 'walk', Math.floor(el / 115) % 6, Math.round(360 - 90 * el / WK), 173, 6)) return;
    const k = s.happy ? 1 : el < WK + 1800 ? 0 : 2, y = 172 + br(1, 'teacher');
    if (!pose(g, 'teacher', k, sx, y)) drawTeacher(g, sx, y, t, s.cup);
    else if (k === 1) { const q = (t / 1100) % 1, a = Math.floor(t / 1100) % 3, x = sx + [-9, 8, 1][a], cy = y - [54, 50, 44][a], r = Math.round(Math.sin(q * 3.14) * 4); g.fillStyle = '#fff'; g.fillRect(x - r, cy, r * 2 + 1, 1); g.fillRect(x, cy - r, 1, r * 2 + 1); }   // cúp lấp lánh
  } else if (s.cup) drawCup(g, spot(imgs)[0], spot(imgs)[1] - 2, t);
}
export const moveHero = null;   // chủ điểm này không cho bạn đồng hành bay
