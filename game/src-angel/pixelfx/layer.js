/* Lớp vẽ hiệu ứng pixelfx trên canvas logic W×H (320×180): add() thêm hiệu ứng, draw(g, dtMs) vẽ chồng lên cảnh.
   follow() (tuỳ chọn) trả {x, y, angle} mỗi khung để bám theo vật; life = giây rồi cho tắt dần. Giữ tối đa `max` hiệu ứng cùng lúc. */
import { createFrame, clearFrame, createFx, composite } from './core/index.js';
export function makeFxLayer(W = 320, H = 180, max = 10) {
  const F = createFrame(W, H); let I = null, C = null, list = [];
  return {
    add(mod, o = {}, follow = null, life = 0) { list.push({ fx: createFx(mod, { seed: Math.floor(Math.random() * 999), ...o }), follow, life, age: 0 }); if (list.length > max) list.shift(); },
    clear() { list = []; },
    get count() { return list.length; },
    draw(g, dtMs) {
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
