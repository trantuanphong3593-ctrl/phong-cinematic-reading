# Bàn giao bài 48 · The Walking Bus

Lớp 7 · A2 · Unit 7: Traffic · trang dự kiến `game/walking-bus.html`

**Trạng thái:** mới có nội dung. Chưa có ảnh, giọng đọc, trang game. Chưa thêm vào `lessons/index.json`.

## Có gì trong thư mục này

- `data.py`: bài đọc 15 câu, 10 từ vựng, 18 câu hỏi (6 True/False, 6 điền từ, 6 trắc nghiệm), phụ đề Anh–Việt, cấu hình cảnh mở đầu, từ nhiễu cần tránh. Cùng khuôn bài 47.
- `quiz.json`: chép vào `lessons/bai-48/` khi dựng.
- `muc-index.json`: mục nối vào cuối `lessons/index.json`, chỉ thêm khi trang game đã chạy.

Bài đọc viết mới, không chép sách. Các nhân vật và khu phố là hư cấu.

## Việc cần làm

1. Thầy Phong duyệt nội dung.
2. Vẽ ảnh theo lệnh bên dưới, xử lý như `tools/unit9/bai-47/`.
3. Dựng trang theo bộ `tools/unit9/bai-47/`. Đổi sang khối 7: `CLASSES = ['7/1', '7/3', '7/7', '7']`.
4. Thu giọng Kokoro: người kể `af_heart`; nghe lại tên riêng: Mrs Thu, Mr Binh.
5. Kiểm tra bằng `tools/kiem-tra/`, cho thầy xem, rồi mới thêm vào menu và bản đồ (các tệp cần sửa: xem commit e7a4d5b của bài 47).

## Cảnh mở đầu

1. Khu phố buổi sáng: nhóm học sinh đội mũ vàng đứng trước tiệm bánh.
2. Câu hỏi: đâu là xe buýt đi bộ? Đúng: STUDENTS IN YELLOW CAPS. Sai: A BIG BUS WITH WHEELS.
3. Nhấn giữ nút: cả nhóm đi từ tiệm bánh, qua ngã tư, tới trường.
4. Ba thẻ: The stops · The rules · The street.

## Lệnh vẽ ảnh cho Gemini

Ảnh nền, ngang 16:9:

- **Khu phố:** `16-bit pixel art game background, 16:9. Quiet Vietnamese city street in the early morning, a small bakery with warm lights on the left, trees, wide clean pavement in the foreground. No people, no animals, no text, no logos.`
- **Ngã tư:** `16-bit pixel art game background, 16:9. Vietnamese city crossroads seen from the side, traffic light showing green for pedestrians, white zebra crossing across the road, school gate in the distance on the right, flat empty foreground. No people, no animals, no text, no logos.`

Nhân vật, đồ vật, nền xanh lá trơn #00FF00:

- **Nhóm học sinh:** `16-bit pixel art sprite, three Vietnamese students aged 8 to 13 in white shirts, blue trousers and yellow caps, walking in a line and holding hands, side view facing right. Original character design. Plain #00FF00 background, no shadow, no text, no logos.`
- **Cô Thu:** `16-bit pixel art sprite, full body, friendly Vietnamese woman about 40, yellow safety vest, yellow cap, walking, side view facing right. Original character design. Plain #00FF00 background, no shadow, no text, no logos.`
- **Chú Bình:** `16-bit pixel art sprite, full body, friendly Vietnamese man about 50, yellow safety vest, yellow cap, walking, side view facing right. Original character design. Plain #00FF00 background, no shadow, no text, no logos.`
