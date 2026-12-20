/* Dựng sẵn hiệu ứng pixelfx thành ảnh động (sprite sheet) cho mini-game — 20/12/2026
   Chạy: node tools/pixelfx/bake.mjs <thư mục pixelfx đầy đủ, vd /home/claude/pixelfx>
   Mỗi hiệu ứng: dựng ở FPS khung/giây (không nền), cắt sát vùng có hình, thu nhỏ theo tỉ lệ `s` (lấy trung bình điểm ảnh,
   alpha nhân trước), gộp thành 1 ảnh PNG + baked/index.js (kích thước khung, số khung, tâm hiệu ứng = gốc meta.origin).
   Máy học sinh chỉ dán ảnh → nhẹ cho điện thoại yếu và Smart TV (không phải tính từng điểm ảnh khi chơi). */
import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const PFX = process.argv[2] || '/home/claude/pixelfx';
const { renderFrames } = await import(join(PFX, 'tools/lib/fxlib.mjs'));
const { encodePNG } = await import(join(PFX, 'tools/lib/png.mjs'));
const OUT = join(dirname(fileURLToPath(import.meta.url)), 'baked');
const FPS = 20;
// tên: [id pixelfx, tỉ lệ thu nhỏ, số giây tối đa, khung/giây (mặc định 20), tuỳ chọn]
const LIST = {
  hitSpark:   ['impacts/hit-spark', 0.35, 0.5],
  iceLance:   ['ice/ice-lance', 0.22, 0.8],
  snowBurst:  ['ice/snowflake-burst', 0.3, 0.9, 15],
  freeze:     ['ice/freeze', 0.42, 2.0, 12],
  fireball:   ['fire/fireball', 0.3, 1.2],
  burn:       ['fire/fire-tornado', 0.16, 2.0, 12],
  boom:       ['explosions/big-explosion', 0.2, 1.2, 15],
  chain:      ['lightning/chain-lightning', 0.45, 0.6, 15],
  zap:        ['lightning/zap-hit', 0.3, 0.9],
  plasmaShot: ['projectiles/plasma-shot', 0.3, 0.8],
  laser:      ['projectiles/laser-bolt', 0.3, 0.5],
  rocket:     ['projectiles/rocket', 0.3, 1.2, 12],
  muzzle:     ['projectiles/muzzle-pistol', 0.45, 0.6],
  slash:      ['melee/double-slash', 0.45, 0.8],
  strike:     ['lightning/lightning-strike', 0.36, 1.0, 12],
  bulletHit:  ['impacts/bullet-impact', 0.45, 0.8]
};
function shrink(src, w, h, k) {   // thu nhỏ theo diện tích, alpha nhân trước
  const W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k)), out = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const x0 = x / k, x1 = (x + 1) / k, y0 = y / k, y1 = (y + 1) / k; let r = 0, g = 0, b = 0, a = 0, n = 0;
    for (let sy = Math.floor(y0); sy < Math.min(h, Math.ceil(y1)); sy++) for (let sx = Math.floor(x0); sx < Math.min(w, Math.ceil(x1)); sx++) {
      const i = (sy * w + sx) * 4, al = src[i + 3] / 255; r += src[i] * al; g += src[i + 1] * al; b += src[i + 2] * al; a += al; n++;
    }
    const o = (y * W + x) * 4; if (a > 0) { out[o] = r / a; out[o + 1] = g / a; out[o + 2] = b / a; out[o + 3] = Math.min(255, 255 * a / n * 1.15); }
  }
  return { px: out, W, H };
}
const index = []; let total = 0;
for (const [name, [id, k, maxS, fps = FPS, opts]] of Object.entries(LIST)) {
  const mod = await import(join(PFX, 'src/fx', id + '.js'));
  const r = renderFrames({ id, mod, meta: mod.meta }, { fps, bg: 'none', options: opts || {}, seed: 7 });
  const frames = r.frames.slice(0, Math.max(1, Math.round(maxS * fps)));
  let x0 = r.w, y0 = r.h, x1 = -1, y1 = -1;   // vùng có hình chung cho mọi khung
  frames.forEach(f => { for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) if (f.clear[(y * r.w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } });
  if (x1 < 0) { console.log('bỏ (trống):', name); continue; }
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
  const small = frames.map(f => { const c = new Uint8ClampedArray(cw * ch * 4); for (let y = 0; y < ch; y++) c.set(f.clear.subarray(((y + y0) * r.w + x0) * 4, ((y + y0) * r.w + x0 + cw) * 4), y * cw * 4); return shrink(c, cw, ch, k); });
  const fw = small[0].W, fh = small[0].H, n = small.length, cols = Math.min(n, Math.max(1, Math.ceil(Math.sqrt(n * fh / fw)))), rows = Math.ceil(n / cols);
  const sheet = new Uint8ClampedArray(cols * fw * rows * fh * 4);
  small.forEach((s, i) => { const ox = (i % cols) * fw, oy = Math.floor(i / cols) * fh; for (let y = 0; y < fh; y++) sheet.set(s.px.subarray(y * fw * 4, (y + 1) * fw * 4), ((oy + y) * cols * fw + ox) * 4); });
  const png = encodePNG(cols * fw, rows * fh, sheet); writeFileSync(join(OUT, name + '.png'), png); total += png.length;
  const [OX, OY] = mod.meta.origin;
  index.push({ name, id, w: fw, h: fh, n, cols, fps, loop: !!mod.meta.loop, px: +((OX - x0) * k).toFixed(1), py: +((OY - y0) * k).toFixed(1) });
  console.log(name.padEnd(11), id.padEnd(28), `${fw}x${fh} × ${n} khung, ${(png.length / 1024).toFixed(1)} KB`);
}
writeFileSync(join(OUT, 'index.js'), `/* Hiệu ứng dựng sẵn từ pixelfx (MIT, xem ../README.md) — tạo bằng tools/pixelfx/bake.mjs, đừng sửa tay */\n` +
  index.map(o => `import ${o.name} from './${o.name}.png';`).join('\n') + `\nexport const SHEETS = {\n` +
  index.map(o => `  ${o.name}: { src: ${o.name}, id: '${o.id}', w: ${o.w}, h: ${o.h}, n: ${o.n}, cols: ${o.cols}, fps: ${o.fps}, loop: ${o.loop}, px: ${o.px}, py: ${o.py} },`).join('\n') + `\n};\n`);
console.log('Tổng', (total / 1024).toFixed(1), 'KB');
