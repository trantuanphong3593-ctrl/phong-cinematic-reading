/* Lớp vẽ hiệu ứng pixelfx trên canvas logic W×H (320×180): add() thêm hiệu ứng, draw(g, dtMs) vẽ chồng lên cảnh.
   follow() (tuỳ chọn) trả {x, y, angle} mỗi khung để bám theo vật; life = giây rồi cho tắt dần. Giữ tối đa `max` hiệu ứng cùng lúc. */
import { createFrame, clearFrame, createFx, composite } from './core/index.js';
import { SHEETS } from './baked/index.js';
/* Hiệu ứng DỰNG SẴN (tools/pixelfx/bake.mjs → baked/): chỉ dán ảnh, nhẹ cho máy yếu / Smart TV.
   sprite(tên, { x, y, scale, angle, flip, loop, life, follow, len, alpha, skip }) thả 1 hiệu ứng (tự hết; loop thì chạy tới life giây hoặc .stop()).
   blit(g, tên, x, y, { scale, angle, flip, t, len, alpha }) vẽ ngay 1 khung (cho đạn đang bay do game tự tính vị trí).
   len: kéo dài theo trục ngang tới đúng len điểm ảnh tính từ tâm (vd tia sét nối 2 quái). */
const IMG = {};
function sheetImg(n) {
  let i = IMG[n];
  if (!i) { if (typeof Image === 'undefined' || !SHEETS[n]) return null; i = IMG[n] = new Image(); i.src = SHEETS[n].src; }
  return i.complete && i.naturalWidth ? i : null;
}
export function preloadSheets() { Object.keys(SHEETS).forEach(sheetImg); }
export function blit(g, name, x, y, o = {}) {
  const S = SHEETS[name], im = sheetImg(name); if (!S || !im) return false;
  const t = o.t || 0, raw = Math.floor(t * S.fps), f = S.loop || o.loop ? ((raw % S.n) + S.n) % S.n : Math.min(S.n - 1, Math.max(0, raw));
  const sx = (f % S.cols) * S.w, sy = Math.floor(f / S.cols) * S.h, k = o.scale || 1, kx = o.len ? o.len / Math.max(1, S.w - S.px) : k;
  g.save(); g.translate(x, y); if (o.angle) g.rotate(o.angle); g.scale(o.flip ? -kx : kx, k);
  if (o.alpha != null) g.globalAlpha *= o.alpha;
  const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
  g.drawImage(im, sx, sy, S.w, S.h, -S.px, -S.py, S.w, S.h);
  g.imageSmoothingEnabled = sm; g.restore(); return true;
}
export { SHEETS };
export function makeFxLayer(W = 320, H = 180, max = 10) {
  const F = createFrame(W, H); let I = null, C = null, list = [], spr = [];
  preloadSheets();
  return {
    sprite(name, o = {}) {
      const S = SHEETS[name]; if (!S) return { stop() {} };
      const h = { name, o: { ...o }, age: o.skip || 0, stopped: false, stop() { this.stopped = true; } };   // skip: bỏ qua bấy nhiêu giây đầu
      spr.push(h); if (spr.length > max * 3) spr.shift(); return h;
    },
    add(mod, o = {}, follow = null, life = 0) { list.push({ fx: createFx(mod, { seed: Math.floor(Math.random() * 999), ...o }), follow, life, age: 0 }); if (list.length > max) list.shift(); },
    clear() { list = []; spr = []; },
    get count() { return list.length + spr.length; },
    draw(g, dtMs) {
      if (spr.length) {   // ảnh dựng sẵn
        const dt = Math.max(0, Math.min(0.1, dtMs / 1000));
        spr = spr.filter(h => {
          const S = SHEETS[h.name], o = h.o; h.age += dt;
          if (h.stopped || (o.life && h.age > o.life) || (!(S.loop || o.loop) && h.age * S.fps >= S.n)) return false;
          if (o.follow) { const p = o.follow(); if (!p) return false; Object.assign(o, p); }
          blit(g, h.name, o.x, o.y, { ...o, t: h.age }); return true;
        });
      }
      if (!list.length) return;
      if (!I) { if (typeof ImageData === 'undefined' || typeof document === 'undefined') return; I = new ImageData(W, H); C = document.createElement('canvas'); C.width = W; C.height = H; }
      const dt = Math.max(0, Math.min(0.05, dtMs / 1000)); clearFrame(F);
      list.forEach(o => { o.age += dt; if (o.follow) { const p = o.follow(); if (p) Object.assign(o.fx.options, p); } if (o.life && o.age > o.life) o.fx.stop(); o.fx.update(dt); o.fx.draw(F); });
      list = list.filter(o => !o.fx.done());
      composite(F, I.data, null); C.getContext('2d').putImageData(I, 0, 0);
      const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(C, 0, 0); g.imageSmoothingEnabled = sm;
    }
  };
}
