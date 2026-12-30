/* Đồ vật vẽ sẵn (Gemini, 12/2026, cắt bằng img8.py) đặt vào cảnh truyện. put() trả về false khi ảnh chưa tải xong để cảnh dùng hình khối dự phòng. */
export const load = u => (typeof Image === 'undefined' ? null : Object.assign(new Image(), { src: u }));
export const ready = im => !!(im && im.complete && im.naturalWidth);
export function put(g, im, x, y, w, h, src) {   // (x, y) góc trên trái, rộng w, cao h (bỏ trống = theo tỉ lệ ảnh); src = [x, y, w, h] phần ảnh cần lấy
  if (!ready(im)) return false; const s = src || [0, 0, im.naturalWidth, im.naturalHeight]; g.imageSmoothingEnabled = true; g.drawImage(im, s[0], s[1], s[2], s[3], x, y, w, h || w * s[3] / s[2]); g.imageSmoothingEnabled = false; return true;
}
