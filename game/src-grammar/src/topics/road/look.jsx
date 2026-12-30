/* It + should: ảnh mặc định, vai diễn, tranh dự phòng và cảnh vẽ của Cốt truyện "The Way to the Museum" */
import LEO from './leo.png';
import HERO from '../../img/hero.png';
import LIGHT from './light.png';   // 2 ô: đèn đỏ (người đứng), đèn xanh (người bước), của bài 52
import { BG_LANE, BG_CROSS } from './bg.js';
import { R } from '../../draw.js';
import { load, put } from '../../sprite.js';
import SIGN from '../../img/obj/sign.png';
import BIKE from '../../img/obj/bike.png';
import MUS from '../../img/obj/museum.png';
const signIm = load(SIGN), bikeIm = load(BIKE), musIm = load(MUS);

export const DEFAULT_ASSETS = {
  cycleLaneBg: BG_LANE,           // phố có làn xe đạp (16:9)
  crosswalkBg: BG_CROSS,          // phố có vạch qua đường (16:9)
  leoTrafficSprite: LEO,          // Mèo Cảnh Sát Leo: dải 3 ô (đứng, vui mừng, giơ tay dừng)
  heroSprite: HERO                // dải 4 ô: Mina đứng, Mina mừng, Ben đứng, Ben mừng
};
export const ASSET_INFO = {
  cycleLaneBg: { name: 'Phố có làn xe đạp', hint: 'Ảnh ngang 16:9 (vd 640x360); 1/3 dưới là đường trống' },
  crosswalkBg: { name: 'Phố có vạch qua đường', hint: 'Ảnh ngang 16:9; 1/3 dưới là đường trống' },
  leoTrafficSprite: { name: 'Mèo Cảnh Sát Leo', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 3 ô (đứng, vui mừng, giơ tay dừng)' },
  heroSprite: { name: 'Bạn đồng hành Mina / Ben', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 4 ô (Mina, Mina mừng, Ben, Ben mừng)' }
};
export const LEO_KEY = 'leoTrafficSprite', SPOT = [70, 262];
export const WHO = { leo: ['🐱 Leo', '#8fd0ff'] };
const lightIm = typeof Image === 'undefined' || !LIGHT ? null : Object.assign(new Image(), { src: LIGHT });

/* Mèo dự phòng: mũ trắng, áo xanh cảnh sát */
export function drawLeo(g, x, y, pose = 0) {
  const o = '#f0913a', d = '#c4641c', k = '#2a1a10', c = '#fff3dc', s1 = '#5a96c8', n = '#22305a', up = pose === 1;
  R(g, d, x + 11, y - 18, 8, 4); R(g, o, x + 16, y - 26, 4, 10); R(g, c, x + 16, y - 29, 4, 4);
  R(g, n, x - 8, y - 9, 7, 7); R(g, n, x + 1, y - 9, 7, 7); R(g, k, x - 9, y - 2, 8, 2); R(g, k, x + 1, y - 2, 8, 2); R(g, s1, x - 11, y - 28, 22, 20); R(g, n, x - 1, y - 28, 2, 12); R(g, k, x - 11, y - 11, 22, 2); R(g, '#ffd23f', x - 2, y - 11, 4, 2);
  [-1, 1].forEach(s => { const h = up || (pose === 2 && s > 0); R(g, s1, x + s * 13 - 2, h ? y - 34 : y - 25, 5, 8); R(g, '#fff', x + s * 13 - 3, h ? y - 41 : y - 17, 6, 7); });
  R(g, k, x - 14, y - 49, 28, 21); R(g, o, x - 13, y - 48, 26, 19); R(g, c, x - 8, y - 37, 16, 8); R(g, o, x - 14, y - 54, 7, 7); R(g, o, x + 7, y - 54, 7, 7); R(g, '#fff', x - 13, y - 59, 26, 9); R(g, n, x - 13, y - 51, 26, 3); R(g, '#ffd23f', x - 2, y - 57, 4, 4);
  if (up) { R(g, k, x - 9, y - 40, 5, 1); R(g, k, x + 4, y - 40, 5, 1); R(g, '#d9435a', x - 3, y - 33, 6, 4); } else { R(g, k, x - 8, y - 42, 4, 5); R(g, k, x + 4, y - 42, 4, 5); R(g, '#fff', x - 7, y - 41, 1, 2); R(g, '#fff', x + 5, y - 41, 1, 2); R(g, k, x - 3, y - 32, 6, 1); }
}
function street(g, lane) {
  R(g, '#7cc8f5', 0, 0, 320, 130); ['#f0d9ac', '#9ad0c0', '#f0b0a8', '#a8b4e8', '#f0d080'].forEach((c, i) => { R(g, c, i * 64, 44 + (i % 2) * 14, 62, 90); R(g, '#c2553a', i * 64 - 1, 38 + (i % 2) * 14, 64, 7); [10, 36].forEach(a => R(g, '#2f6a8a', i * 64 + a, 66 + (i % 2) * 14, 14, 18)); R(g, '#7a4a28', i * 64 + 22, 108, 18, 26); });
  R(g, '#c9c4ba', 0, 130, 320, 14); R(g, lane ? '#2f8a5a' : '#5a6070', 0, 144, 320, 36); if (lane) R(g, '#fff', 0, 146, 320, 2); else for (let i = 0; i < 7; i++) R(g, '#eef2f6', 130 + i * 10, 146, 6, 34);
}
export const BG = { lane: ['cycleLaneBg', g => street(g, 1)], cross: ['crosswalkBg', g => street(g, 0)] };

/* ---------- biển chỉ đường: khoảng cách tới bảo tàng ngắn dần sau mỗi câu đúng ---------- */
const KM = ['? km', '2 km', '1 km', '200 m'], AT = [0, 0.08, 0.52, 0.9]; let pos = 0;
function sign(g, lv, now) {
  const x = 104, y = 8, w = 122, h = 48; if (!put(g, signIm, x - 6, y - 5, w + 12, h + 14)) { R(g, 'rgba(20,16,40,.35)', x + 3, y + 4, w, h); R(g, '#fff', x, y, w, h); R(g, '#1f7a4a', x + 2, y + 2, w - 4, h - 4); } g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '16px VT323, monospace'; g.fillText('MUSEUM', x + 20, y + 13); R(g, '#fff', x + 7, y + 11, 7, 3); for (let i = 0; i < 5; i++) R(g, '#fff', x + 13 + i * 0.9, y + 8 + i, 1, 9 - i * 2);
  const nw = lv > 0; g.textAlign = 'right'; g.font = '18px VT323, monospace'; g.fillStyle = nw ? '#ffe066' : Math.floor(now / 400) % 2 ? '#ffe066' : '#ffffff'; g.fillText(KM[lv], x + w - 8, y + 13);
  const a = x + 14, b = w - 40, to = AT[lv]; pos += (to - pos) * 0.05; if (Math.abs(to - pos) > 0.5 && lv === 0) pos = 0; R(g, '#0f4a2c', a, y + 43, b, 4); R(g, '#ffe066', a, y + 43, Math.round(b * pos), 4); for (let i = 0; i <= 4; i++) R(g, '#cfeedd', a + i * b / 4, y + 41, 1, 8);
  g.textAlign = 'center'; g.font = '13px sans-serif'; if (!put(g, bikeIm, a + b * pos - 11, y + 26, 24)) g.fillText('🚲', a + b * pos, y + 38); if (!put(g, musIm, x + w - 26, y + 26, 27)) g.fillText('🏛️', x + w - 14, y + 42); g.textBaseline = 'alphabetic'; g.textAlign = 'start';
}
function light(g, x, by, green, t) {
  const im = lightIm; if (!im || !im.complete || !im.naturalWidth) { R(g, '#3a4252', x - 2, by - 44, 4, 44); R(g, '#161b26', x - 10, by - 72, 20, 34); R(g, green ? '#3a1418' : '#ff4d4d', x - 6, by - 69, 12, 12); R(g, green ? '#4dff88' : '#103a20', x - 6, by - 54, 12, 12); return; }
  const h = 88, w = im.naturalWidth / 2, k = h / im.naturalHeight; g.drawImage(im, green ? w : 0, 0, w, im.naturalHeight, Math.round(x - w * k / 2), by - h, w * k, h);
  const cy = by - h + (green ? 160 : 63) * k, r = 20 + Math.sin(t / 260) * 2, q = g.createRadialGradient(x, cy, 1, x, cy, r); q.addColorStop(0, green ? 'rgba(70,255,120,.4)' : 'rgba(255,70,60,.4)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, cy - r, r * 2, r * 2);
}
export function drawBack({ g, s, t, now }) { const lv = Math.min(3, s.lv || 0); sign(g, lv, now); if (s.bg === 'cross') light(g, 166, 150, lv >= 3, t); }
export function drawFront() {}
export const moveHero = null;
