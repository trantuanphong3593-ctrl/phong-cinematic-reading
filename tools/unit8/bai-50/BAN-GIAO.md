# Bàn giao bài 50 · A Week in a Ger

Lớp 8 · A2 · Unit 6: Lifestyles · trang dự kiến `game/week-in-a-ger.html`

(Trong bảng 7 bài lớp 8 gửi thầy, đây là bài 46. Đổi thành 50 để nối tiếp bài 49.)

**Trạng thái:** mới có nội dung. Chưa có ảnh, giọng đọc, trang game. Chưa thêm vào `lessons/index.json`.

## Có gì trong thư mục này

- `data.py`: bài đọc 15 câu, 10 từ vựng, 18 câu hỏi (6 True/False, 6 điền từ, 6 trắc nghiệm), phụ đề Anh–Việt, cấu hình cảnh mở đầu, từ nhiễu cần tránh. Cùng khuôn bài 48.
- `quiz.json`: chép vào `lessons/bai-50/` khi dựng.
- `muc-index.json`: mục nối vào cuối `lessons/index.json`, chỉ thêm khi trang game đã chạy.

Bài đọc viết mới, không chép sách. Người kể, Tuya và gia đình là nhân vật hư cấu; lều ger, vải nỉ, việc chuyển chỗ nhiều lần trong năm là nếp sống có thật.

## Việc cần làm

1. Thầy Phong duyệt nội dung.
2. Vẽ ảnh theo lệnh bên dưới, xử lý như `tools/unit7/bai-48/`.
3. Dựng trang theo bộ `tools/unit7/bai-48/`. Đổi sang khối 8: `CLASSES = ['8']`.
4. Thu giọng Kokoro: người kể `bf_emma`; nghe lại các từ: ger (âm đầu /ɡ/, không đọc /dʒ/), Tuya, Mongolia.
5. Kiểm tra bằng `tools/kiem-tra/`, cho thầy xem, rồi mới thêm vào menu và bản đồ (các tệp cần sửa: xem commit 50e0839 của bài 48, 49).

## Cảnh mở đầu

1. Thảo nguyên: căn lều tròn màu trắng giữa đồng cỏ.
2. Câu hỏi: đâu là ger? Đúng: THE ROUND WHITE TENT. Sai: THE TALL BRICK HOUSE.
3. Nhấn giữ nút: dựng lều từ khung gỗ, phủ vải nỉ, tới khi xong.
4. Ba thẻ: Morning · Evening · Manners.

## Lệnh vẽ ảnh cho Gemini

Ảnh nền, ngang 16:9:

- **Thảo nguyên:** `16-bit pixel art game background, 16:9. Wide green Mongolian grassland in summer, rolling hills, big blue sky with white clouds, a wooden cart on the far left. Flat empty grass in the foreground. No people, no animals, no text, no logos.`
- **Trong lều:** `16-bit pixel art game background, 16:9. Inside a cozy round Mongolian tent in the evening, wooden lattice walls, colourful rugs, small iron stove in the middle with warm light, low table with bowls of tea. No people, no animals, no text, no logos.`

Nhân vật, đồ vật, nền xanh lá trơn #00FF00:

- **Khung lều:** `16-bit pixel art sprite, round wooden frame of a Mongolian ger, lattice wall and roof poles, no cover, small wooden door in front, front view. Original design. Plain #00FF00 background, no shadow, no text, no logos.`
- **Lều hoàn chỉnh:** `16-bit pixel art sprite, finished Mongolian ger, round white felt tent with a small orange wooden door, front view, same size and angle as the wooden frame. Original design. Plain #00FF00 background, no shadow, no text, no logos.`
- **Tuya:** `16-bit pixel art sprite, full body, Mongolian girl about 13, two black braids, blue traditional deel robe with an orange sash, boots, smiling, facing right. Original design. Plain #00FF00 background, no shadow, no text, no logos.`
- **Người kể:** `16-bit pixel art sprite, full body, Vietnamese girl about 13, ponytail, yellow T-shirt, jeans, small backpack, facing right. Original design. Plain #00FF00 background, no shadow, no text, no logos.`
- **Con dê:** `16-bit pixel art sprite, one white goat standing, side view facing left. Original design. Plain #00FF00 background, no shadow, no text, no logos.`
