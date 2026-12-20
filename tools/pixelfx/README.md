# pixelfx (bản chép một phần)

Chép từ https://github.com/patch-gg/pixelfx (MIT, v0.3.1) ngày 19/12/2026: src/core và các hiệu ứng trong fx.js (Đấu Trường Thể Thao, Đấu Trường Hành Động, 5 mini-game)
(xem danh sách trong fx.js). layer.js: lớp vẽ chồng lên canvas 320×180 của game.
Giữ nguyên LICENSE và NOTICE.md. Không chép font Patch Pixel (không thuộc MIT).

## Hiệu ứng dựng sẵn (20/12/2026)
- `bake.mjs` dựng 16 hiệu ứng của bản pixelfx đầy đủ thành ảnh động. Cách làm: 12–20 khung/giây, cắt sát, thu nhỏ đúng kích thước dùng trong game. Kết quả nằm ở `baked/*.png` + `baked/index.js`, khoảng 355 KB.
- Chạy lại: `node tools/pixelfx/bake.mjs /đường/dẫn/pixelfx` (bản clone github.com/patch-gg/pixelfx).
- Danh sách:
  - Tia lửa: hitSpark.
  - Băng: iceLance, snowBurst, freeze.
  - Lửa: fireball, burn (lốc lửa).
  - Nổ: boom.
  - Sét: chain (sét lan), zap, strike (sét đánh).
  - Đạn: plasmaShot, laser, rocket, muzzle, bulletHit.
  - Cận chiến: slash.
- `layer.js`:
  - `FXL.sprite(tên, {x, y, scale, angle, flip, loop, life, follow, len, skip})` thả 1 hiệu ứng.
  - `blit(g, tên, x, y, {t, angle, scale, flip})` vẽ 1 khung (đạn đang bay).
  - Máy học sinh chỉ dán ảnh, không tính từng điểm ảnh. Đo ở CPU chậm x4: vẫn 60 khung/giây.
