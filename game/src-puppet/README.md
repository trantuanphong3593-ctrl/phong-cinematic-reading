# A Water Puppet Show — mã nguồn (bài 5, lớp 7)
Kết quả: game/water-puppet.html (1 file, không tải mạng ngoài).
Giọng: Kokoro af_heart, tốc độ 0.9 (câu thoại ở voice-lines.json). Tạo lại mp3: pip install kokoro-onnx soundfile,
tải kokoro-v1.0.onnx + voices-v1.0.bin (github.com/thewh1teagle/kokoro-onnx releases), rồi chuyển wav → mp3 48k bằng ffmpeg.
src/voices.js được sinh từ các mp3 (data URL). Dựng lại: npm i esbuild react@18.3.1 react-dom@18.3.1 tailwindcss@3.4.17 && python3 build.py
Ảnh mặc định (12/2026): img/stage.png, img/cross.png (Gemini, cùng phong cách bài 26), img/teu.png, farmer.png, dragon.png, artist.png, mary.png (Canva).
Ảnh được nhúng vào HTML (esbuild --loader:.png=dataurl). Xử lý ảnh gốc: tools/gen-puppet-img.py. Thiếu/xoá ảnh → game tự vẽ tranh pixel như cũ.
