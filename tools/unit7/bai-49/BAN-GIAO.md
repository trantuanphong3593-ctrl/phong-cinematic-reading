# Bàn giao bài 49 · Our Three-Minute Film

Lớp 7 · A2 · Unit 8: Films · trang dự kiến `game/three-minute-film.html`

**Trạng thái:** mới có nội dung. Chưa có ảnh, giọng đọc, trang game. Chưa thêm vào `lessons/index.json`.

## Có gì trong thư mục này

- `data.py`: bài đọc 15 câu, 10 từ vựng, 18 câu hỏi (6 True/False, 6 điền từ, 6 trắc nghiệm), phụ đề Anh–Việt, cấu hình cảnh mở đầu, từ nhiễu cần tránh. Cùng khuôn bài 47.
- `quiz.json`: chép vào `lessons/bai-49/` khi dựng.
- `muc-index.json`: mục nối vào cuối `lessons/index.json`, chỉ thêm khi trang game đã chạy.

Bài đọc viết mới, không chép sách. Bộ phim "The Missing Sandwich" và các nhân vật là hư cấu.

## Việc cần làm

1. Thầy Phong duyệt nội dung.
2. Vẽ ảnh theo lệnh bên dưới, xử lý như `tools/unit9/bai-47/`.
3. Dựng trang theo bộ `tools/unit9/bai-47/`. Đổi sang khối 7: `CLASSES = ['7/1', '7/3', '7/7', '7']`.
4. Thu giọng Kokoro: người kể `am_puck`; nghe lại tên riêng: Phuc, Khoa, Bong.
5. Kiểm tra bằng `tools/kiem-tra/`, cho thầy xem, rồi mới thêm vào menu và bản đồ (các tệp cần sửa: xem commit e7a4d5b của bài 47).

## Cảnh mở đầu

1. Phòng khách làm phim trường: điện thoại gắn trên chân đỡ.
2. Câu hỏi: thám tử nên làm gì? Đúng: FOLLOW THE BREADCRUMBS. Sai: GO TO SLEEP.
3. Nhấn giữ nút: quay cảnh phim từ Take 1 tới Take 12.
4. Ba thẻ: The actors · The ending · The audience.

## Lệnh vẽ ảnh cho Gemini

Ảnh nền, ngang 16:9:

- **Phòng khách:** `16-bit pixel art game background, 16:9. Cozy Vietnamese family living room used as a small film set, dog bed in the corner, breadcrumbs on the floor, desk lamp as a film light, flat empty foreground. No people, no animals, no text, no logos.`
- **Hội trường:** `16-bit pixel art game background, 16:9. School hall in the evening, big blank white screen on a stage, red curtains, rows of empty chairs seen from behind. No people, no animals, no text, no logos.`

Nhân vật, đồ vật, nền xanh lá trơn #00FF00:

- **Khoa:** `16-bit pixel art sprite, full body, Vietnamese boy about 12 playing a detective, long brown coat over a school shirt, holding a magnifying glass, no hat, laughing, facing right. Original character design. Plain #00FF00 background, no shadow, no text, no logos.`
- **Bông:** `16-bit pixel art sprite, small fluffy cream-coloured dog sitting, bread crumbs on its nose, innocent face, facing left. Original character design. Plain #00FF00 background, no shadow, no text, no logos.`
- **Đạo diễn:** `16-bit pixel art sprite, full body, Vietnamese boy about 12, blue hoodie, filming with a phone on a small tripod, side view facing right. Original character design. Plain #00FF00 background, no shadow, no text, no logos.`
- **Ổ bánh mì:** `16-bit pixel art sprite, one Vietnamese banh mi sandwich with a bite taken out. Plain #00FF00 background, no shadow, no text, no logos.`
