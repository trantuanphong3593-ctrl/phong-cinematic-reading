/* Prepositions: ảnh mặc định, vai diễn, tranh dự phòng và cảnh vẽ của Cốt truyện "The School Tour" */
import LEO from './leo.png';
import HERO from '../../img/hero.png';
import { BG_YARD, BG_LIB } from './bg.js';
import { R } from '../../draw.js';
import { load, put } from '../../sprite.js';
import CARD from '../../img/obj/card.png';
import MAP from '../../img/obj/map.png';
const cardIm = load(CARD), mapIm = load(MAP);

export const DEFAULT_ASSETS = {
  schoolYardBg: BG_YARD,          // cổng trường và sân trường (16:9)
  schoolLibraryBg: BG_LIB,        // thư viện trường (16:9)
  leoGuideSprite: LEO,            // Mèo Hướng Dẫn Viên Leo: dải 3 ô (cầm bản đồ, vui mừng, suy nghĩ)
  heroSprite: HERO                // dải 4 ô: Mina đứng, Mina mừng, Ben đứng, Ben mừng
};
export const ASSET_INFO = {
  schoolYardBg: { name: 'Cổng trường & Sân trường', hint: 'Ảnh ngang 16:9 (vd 640x360); 1/3 dưới là sân trống' },
  schoolLibraryBg: { name: 'Thư viện trường', hint: 'Ảnh ngang 16:9; 1/3 dưới là sàn trống' },
  leoGuideSprite: { name: 'Mèo Hướng Dẫn Viên Leo', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 3 ô (đứng, vui mừng, suy nghĩ)' },
  heroSprite: { name: 'Bạn đồng hành Mina / Ben', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 4 ô (Mina, Mina mừng, Ben, Ben mừng)' }
};
export const LEO_KEY = 'leoGuideSprite', SPOT = [58, 266];   // chừa giữa tranh cho tấm thiệp
export const WHO = { leo: ['🐱 Leo', '#8fe0a0'] };

/* Mèo dự phòng: mũ xanh lá, áo xanh trời, khăn đỏ */
export function drawLeo(g, x, y, pose = 0) {
  const o = '#f0913a', d = '#c4641c', k = '#2a1a10', c = '#fff3dc', s1 = '#5ab4e0', up = pose === 1;
  R(g, d, x + 11, y - 18, 8, 4); R(g, o, x + 16, y - 26, 4, 10); R(g, c, x + 16, y - 29, 4, 4);
  R(g, '#c9a878', x - 8, y - 9, 7, 7); R(g, '#c9a878', x + 1, y - 9, 7, 7); R(g, '#6b3f22', x - 9, y - 2, 8, 2); R(g, '#6b3f22', x + 1, y - 2, 8, 2);
  R(g, s1, x - 11, y - 28, 22, 20); R(g, '#d92b3a', x - 6, y - 29, 12, 4); R(g, '#fff', x - 3, y - 20, 6, 5);
  [-1, 1].forEach(s => { R(g, s1, x + s * 13 - 2, up ? y - 34 : y - 25, 5, 8); R(g, o, x + s * 13 - 2, up ? y - 41 : y - 17, 5, 7); });
  R(g, k, x - 14, y - 49, 28, 21); R(g, o, x - 13, y - 48, 26, 19); R(g, c, x - 8, y - 37, 16, 8); R(g, o, x - 14, y - 54, 7, 7); R(g, o, x + 7, y - 54, 7, 7); R(g, '#3f8a46', x - 11, y - 57, 22, 9); R(g, '#2c6632', x - 14, y - 50, 24, 3);
  if (up) { R(g, k, x - 9, y - 40, 5, 1); R(g, k, x + 4, y - 40, 5, 1); R(g, '#d9435a', x - 3, y - 33, 6, 4); } else { R(g, k, x - 8, y - 42, 4, 5); R(g, k, x + 4, y - 42, 4, 5); R(g, '#fff', x - 7, y - 41, 1, 2); R(g, '#fff', x + 5, y - 41, 1, 2); R(g, k, x - 3, y - 32, 6, 1); }
  if (pose === 0) { R(g, '#f4ead0', x + 13, y - 27, 5, 13); R(g, '#c9a878', x + 13, y - 27, 5, 2); }
}
function drawYard(g) {
  R(g, '#7cc8f5', 0, 0, 320, 130); [[40, 22], [120, 34], [180, 24]].forEach(([x, y]) => { R(g, '#fff', x, y, 34, 5); R(g, '#fff', x + 8, y - 5, 16, 5); });
  R(g, '#f3dfae', 30, 58, 236, 62); R(g, '#c2553a', 22, 46, 252, 13); R(g, '#a5432c', 22, 57, 252, 2); for (let x = 42; x < 256; x += 37) [66, 96].forEach(y => { R(g, '#2f7a4a', x, y, 20, 14); R(g, '#24507a', x + 5, y + 2, 10, 11); });
  R(g, '#3f8a46', 0, 118, 320, 12); for (let x = 4; x < 320; x += 9) R(g, '#ffd23f', x, 119 + x % 5, 3, 3); [20, 64].forEach(x => { R(g, '#b9b3a8', x, 84, 10, 46); R(g, '#d8d2c6', x - 1, 80, 12, 5); }); R(g, '#2c6632', 34, 94, 12, 34); R(g, '#7a4a28', 288, 70, 14, 60); [[262, 40], [286, 30], [300, 52]].forEach(([x, y]) => { R(g, '#5aa84a', x, y, 40, 20); R(g, '#e23b2e', x + 5, y + 4, 9, 6); R(g, '#e23b2e', x + 22, y + 10, 8, 5); });
  R(g, '#c9c4ba', 0, 130, 320, 50); R(g, '#b5b0a5', 0, 148, 320, 1); R(g, '#b5b0a5', 0, 166, 320, 1);
}
function drawLib(g) {
  R(g, '#f0dcb4', 0, 0, 320, 130); R(g, '#8a5a34', 0, 0, 320, 6); [[6, 92], [226, 88]].forEach(([x, w]) => { R(g, '#7a4a28', x, 18, w, 112); for (let r = 0; r < 4; r++) { R(g, '#4a2c18', x + 4, 24 + r * 26, w - 8, 20); for (let i = 0; i < (w - 12) / 6; i++) R(g, ['#d9435a', '#3f86c8', '#4aa86a', '#e0a83a', '#8a5ac0'][(i * 3 + r) % 5], x + 6 + i * 6, 28 + r * 26 + (i % 3), 5, 16 - (i % 3)); } });
  R(g, '#b98a58', 0, 130, 320, 50); for (let y = 138; y < 180; y += 12) R(g, '#a0744a', 0, y, 320, 1);
}
export const BG = { yard: ['schoolYardBg', drawYard], library: ['schoolLibraryBg', drawLib] };

/* ---------- tấm thiệp mời: 3 dòng, sửa đúng tới đâu thì chữ at / on / in hiện tới đó ---------- */
const GAP = '#d9435a', COL = { at: '#d0342c', on: '#1f6fd0', in: '#1f8a4a' };
const LINES = [[['on', 1], 'Friday', ['at', 1], '8:00'], ['Tour', ['in', 2], 'the library'], ['Meet', ['at', 3], 'the gate']];
function invitation(g, lv, now, t0, drop) {
  const x = 97, w = 130, h = 74, y = 12 - Math.round((1 - drop) * 110) + Math.round(Math.sin(now / 900) * 1.5);
  if (!put(g, cardIm, x - 17, y - 8, 164, 101)) { R(g, 'rgba(20,16,40,.35)', x + 3, y + 4, w, h); R(g, '#7a4a28', x - 2, y - 2, w + 4, h + 4); R(g, '#fff8e4', x, y, w, h); R(g, '#e8505a', x, y, w, 15); } g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = '14px VT323, monospace'; g.fillStyle = '#fff'; g.fillText('INVITATION', x + w / 2, y + 7.5);
  g.textAlign = 'left'; g.font = '15px VT323, monospace';
  LINES.forEach((L, r) => {
    const Y = y + 27 + r * 16, sp = 4, bw = 20, tw = L.reduce((a, p) => a + (typeof p === 'string' ? g.measureText(p).width : bw) + sp, -sp); let X = x + (w - tw) / 2;
    L.forEach(p => {
      if (typeof p === 'string') { g.fillStyle = '#3a2a4a'; g.fillText(p, X, Y); X += g.measureText(p).width + sp; return; }
      const on = lv >= p[1], next = lv + 1 === p[1], blink = next && Math.floor(now / 400) % 2; R(g, on ? COL[p[0]] : blink ? '#ffd23f' : '#d9cfe0', X, Y - 8, bw, 15); if (!on) { R(g, '#fff8e4', X + 1, Y - 7, bw - 2, 13); g.fillStyle = GAP; g.textAlign = 'center'; g.fillText('?', X + bw / 2, Y); } else { g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(p[0], X + bw / 2, Y); } g.textAlign = 'left'; X += bw + sp;
    });
  });
  if (lv < 3) for (let i = 0; i < 5; i++) { const q = (now / 1300 + i * 0.21) % 1; g.globalAlpha = 1 - q; R(g, '#6ab8f0', x + 14 + i * 23, y + h + 18 + q * 14, 2, 3); } else for (let i = 0; i < 8; i++) { const a = now / 700 + i * 0.785, b = Math.sin(now / 200 + i) > 0; if (b) R(g, '#ffe066', x + w / 2 + Math.cos(a) * 70, y + h / 2 + Math.sin(a) * 44, 3, 3); }
  g.globalAlpha = 1; g.textBaseline = 'alphabetic'; g.textAlign = 'start';
}
/* bản đồ trường dán trên tường thư viện (cảnh 3) */
function wallMap(g, x, y, lit) { if (!put(g, mapIm, x - 4, y - 4, 44, 35)) { R(g, '#7a4a28', x - 2, y - 2, 40, 28); R(g, '#f7efd8', x, y, 36, 24); R(g, '#9fd8a0', x + 3, y + 3, 12, 8); R(g, '#9fc8f0', x + 19, y + 4, 13, 7); R(g, '#f0b0a0', x + 4, y + 14, 16, 7); R(g, '#d9435a', x + 25, y + 15, 4, 4); } if (lit) { g.strokeStyle = '#ffd23f'; g.lineWidth = 2; g.strokeRect(x - 5, y - 5, 46, 37); } }
export function drawBack({ g, s, now, t0 }) {
  const drop = Math.min(1, (now - t0) / 500), e = 1 - Math.pow(1 - drop, 3); if (s.bg === 'library') wallMap(g, 234, 40, (s.lv || 0) >= 2 && Math.floor(now / 350) % 2); invitation(g, s.lv || 0, now, t0, s.key === 'c0' ? e : 1);
}
export function drawFront() {}
export const moveHero = null;
