# Phở Master — mã nguồn
Kết quả: game/pho-reading.html (1 file, không tải mạng ngoài).
Dựng lại: trong thư mục này chạy `npm i esbuild react@18.3.1 react-dom@18.3.1 tailwindcss@3.4.17`
rồi `python3 build.py` (sửa đường dẫn phông F trong build.py cho đúng thư mục fonts/).
Ảnh mặc định (4/12/2026, phong cách bài 26): img/shop.png, night.png, kitchen.png, counter.png (Gemini); pot.png, bowlbo.png, bowlga.png, beef.png, chicken.png (Canva).
Ảnh nhúng vào HTML (esbuild --loader:.png=dataurl). Xử lý ảnh gốc: tools/gen-pho-img.py. Ảnh nào không tải được thì canvas tự vẽ tranh pixel như cũ.
