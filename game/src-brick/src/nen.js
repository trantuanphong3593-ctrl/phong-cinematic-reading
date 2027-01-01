/* Nền trò chơi vẽ sẵn (1/1/2027), dùng chung cho mọi bài: game/nen/*.webp. Chỉ tải khi mở trò chơi; không tải được thì trò chơi tự vẽ nền như cũ. */
const KHO = {};
export function nen(ten) {
  if (typeof Image === 'undefined') return null;
  let im = KHO[ten];
  if (!im) { im = KHO[ten] = new Image(); im.onload = () => { im.xong = 1; }; im.src = (/\/game\/[^/]*$/.test(location.pathname) ? '' : 'game/') + 'nen/' + ten + '.webp'; }
  return im.xong ? im : null;
}
/* vẽ ảnh nền vào khung; trả về false nếu chưa có ảnh */
export function veNen(g, ten, x, y, w, h) {
  const im = nen(ten); if (!im) return false;
  const s = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; g.drawImage(im, x, y, w, h); g.imageSmoothingEnabled = s; return true;
}
/* vẽ lại một mảnh của nền (che chân nhân vật dưới hang) */
export function vaNen(g, ten, x, y, w, h, W = 320, H = 180) {
  const im = nen(ten); if (!im) return false; const a = im.width / W, b = im.height / H;
  g.drawImage(im, x * a, y * b, w * a, h * b, x, y, w, h); return true;
}
