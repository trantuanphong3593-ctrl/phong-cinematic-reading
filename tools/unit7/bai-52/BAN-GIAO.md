# Bàn giao bài 52 · The School on the Island

Lớp 7 · A2 · Unit 6: A visit to a school · trang dự kiến `game/island-school.html`

**Trạng thái:** mới có nội dung. Chưa có ảnh, giọng đọc, trang game. Chưa thêm vào `lessons/index.json`.

## Có gì trong thư mục này

- `data.py`: bài đọc 15 câu, 10 từ vựng, 18 câu hỏi (6 True/False, 6 điền từ, 6 trắc nghiệm), phụ đề Anh–Việt, cấu hình cảnh mở đầu, từ nhiễu cần tránh. Cùng khuôn bài 48.
- `quiz.json`: chép vào `lessons/bai-52/` khi dựng.
- `muc-index.json`: mục nối vào cuối `lessons/index.json`, chỉ thêm khi trang game đã chạy.

Bài đọc viết mới, không chép sách. Ngôi trường, hòn đảo và các nhân vật là hư cấu.

## Việc cần làm

1. Thầy Phong duyệt nội dung.
2. Vẽ ảnh theo lệnh bên dưới, xử lý như `tools/unit7/bai-48/`.
3. Dựng trang theo bộ `tools/unit7/bai-48/` (khối 7 sẵn: `CLASSES = ['7/1', '7/3', '7/7', '7']`). Giữ các phần ổn định thiết bị và tự đọc câu mở đầu đã thêm ngày 28/12 (commit dbff1ed, afd75c6).
4. Thu giọng Kokoro: người kể `af_heart`; nghe lại tên riêng: Mr Hai, Na.
5. Kiểm tra bằng `tools/kiem-tra/`, cho thầy xem, rồi mới thêm vào menu và bản đồ (các tệp cần sửa: xem commit 97b8d43 của bài 50, 51).

## Cảnh mở đầu

1. Trường trên đảo nhìn từ bãi biển.
2. Câu hỏi: thư viện ở đâu? Đúng: IN AN OLD FISHING BOAT. Sai: IN A TALL BUILDING.
3. Nhấn giữ nút: rung chuông tàu cho tới giờ học.
4. Ba thẻ: The garden · The match · The gifts.

## Lệnh vẽ ảnh cho Gemini

Ảnh nền, ngang 16:9:

- **Trường trên đảo:** `16-bit pixel art game background, 16:9. Tiny one-storey school with yellow walls and a red tiled roof beside a sandy beach on a small Vietnamese island, blue sea, coconut trees, sunny morning. Flat empty sand in the foreground. No people, no animals, no text, no logos.`
- **Thư viện thuyền:** `16-bit pixel art game background, 16:9. Old wooden fishing boat resting on the sand under a big shady tree, turned into a small open library with shelves full of colourful books, cushions inside, sea in the distance. Flat empty sand in the foreground. No people, no animals, no text, no logos.`

Nhân vật, đồ vật, nền xanh lá trơn #00FF00:

- **Chuông tàu:** `16-bit pixel art sprite, one old brass ship bell with a short rope, hanging from a simple wooden post, front view. Original design. Plain #00FF00 background, no shadow, no text, no logos.`
- **Thầy Hải:** `16-bit pixel art sprite, full body, friendly Vietnamese man about 45, light blue shirt, dark trousers, sandals, tanned skin, smiling, facing left. Original design. Plain #00FF00 background, no shadow, no text, no logos.`
- **Na:** `16-bit pixel art sprite, full body, Vietnamese girl about 12, short black hair, white school shirt, navy skirt, sandals, holding a seashell in her open hand, smiling, facing left. Original design. Plain #00FF00 background, no shadow, no text, no logos.`
- **Người kể:** `16-bit pixel art sprite, full body, Vietnamese girl about 12, long ponytail, white school shirt, blue trousers, orange backpack, carrying a cardboard box of books, facing right. Original design. Plain #00FF00 background, no shadow, no text, no logos.`
