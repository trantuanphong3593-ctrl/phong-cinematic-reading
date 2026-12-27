# Bàn giao bài 47 · Walking on the Sky

Lớp 9 · B1 · Unit 7: Natural wonders of the world · trang dự kiến `game/mirror-of-salt.html`

(Trong bảng 7 bài lớp 9 gửi thầy, đây là bài 54. Đổi thành 47 để nối tiếp bài 46.)

**Trạng thái:** mới có nội dung. Chưa có ảnh, giọng đọc, trang game. Chưa thêm vào `lessons/index.json`.

## Có gì trong thư mục này

- `data.py`: bài đọc 15 câu, 10 từ vựng, 18 câu hỏi (6 True/False, 6 điền từ, 6 trắc nghiệm), phụ đề Anh–Việt, cấu hình cảnh mở đầu, từ nhiễu cần tránh. Cùng khuôn bài 46.
- `quiz.json`: chép vào `lessons/bai-47/` khi dựng.
- `muc-index.json`: mục nối vào cuối `lessons/index.json`, chỉ thêm khi trang game đã chạy.

Bài đọc viết mới, không chép sách. Hướng dẫn viên Rosa là nhân vật hư cấu; địa điểm và số liệu (diện tích, độ cao, mùa mưa, đồi Incahuasi, hồng hạc) là thật.

## Việc cần làm

1. Thầy Phong duyệt nội dung.
2. Vẽ ảnh theo lệnh bên dưới, xử lý như `tools/unit9/bai-46/prep.py`.
3. Dựng trang theo bộ `tools/unit9/bai-46/` (`art.py`, `gen.py`, `thu.py`). Khối 9: `CLASSES = ['9/5', '9/12', '9']`.
4. Thu giọng Kokoro: người kể `bf_emma`. Số đọc thành chữ: 10,000 là "ten thousand", 3,600 là "three thousand six hundred". Nghe lại tên riêng: Salar de Uyuni, Incahuasi, Bolivia.
5. Kiểm tra bằng `tools/kiem-tra/`, cho thầy xem, rồi mới thêm vào menu và bản đồ (các tệp cần sửa: xem commit 127b73c của bài 46).

## Cảnh mở đầu

1. Cánh đồng muối khi có nước: trời và mây phản chiếu dưới chân.
2. Câu hỏi: vì sao mặt đất trắng? Đúng: IT IS COVERED WITH SALT. Sai: IT IS COVERED WITH SNOW.
3. Nhấn giữ nút: xe chạy qua cánh đồng muối khô tới đồi Incahuasi.
4. Ba thẻ: The mirror · The hill · The birds.

## Lệnh vẽ ảnh cho Gemini

Ảnh nền, ngang 16:9:

- **Tấm gương:** `16-bit pixel art game background, 16:9. Vast flat salt plain covered with very shallow still water, perfect mirror reflection of a bright blue sky and big white clouds, distant purple mountains on the horizon. Empty foreground. No people, no animals, no text.`
- **Mùa khô:** `16-bit pixel art game background, 16:9. Vast dry white salt plain with a pattern of cracked polygons on the ground, deep blue sky, a small rocky hill with tall cactuses far away on the right side. Flat empty foreground for a car to drive across. No people, no vehicles, no text.`

Nhân vật, đồ vật, nền xanh lá trơn #00FF00:

- **Rosa:** `16-bit pixel art sprite, full body, friendly Bolivian woman tour guide about 30, long black braid, wide-brimmed hat, red jacket, blue jeans, hiking boots, smiling, facing right. Plain #00FF00 background, no shadow, no text.`
- **Xe:** `16-bit pixel art sprite, side view, generic white off-road car with luggage on the roof rack, facing right, no brand, no logo. Plain #00FF00 background, no shadow, no text.`
- **Hồng hạc:** `16-bit pixel art sprite, one pink flamingo standing on one leg, side view, facing left. Plain #00FF00 background, no shadow, no text.`
