# Bàn giao bài 53 · A Brick in the Queue

Lớp 9 · B1 · Unit 6: Vietnamese lifestyle: then and now · trang dự kiến `game/brick-in-the-queue.html`

**Trạng thái:** mới có nội dung. Chưa có ảnh, giọng đọc, trang game. Chưa thêm vào `lessons/index.json`.

## Có gì trong thư mục này

- `data.py`: bài đọc 15 câu, 10 từ vựng, 18 câu hỏi (6 True/False, 6 điền từ, 6 trắc nghiệm), phụ đề Anh–Việt, cấu hình cảnh mở đầu, từ nhiễu cần tránh. Cùng khuôn `tools/unit6/data.py`.
- `quiz.json`: chép vào `lessons/bai-53/` khi dựng.
- `muc-index.json`: mục nối vào cuối `lessons/index.json`, chỉ thêm khi trang game đã chạy.

Bài đọc viết mới, không chép sách. Người kể và bà là nhân vật hư cấu; sổ gạo, tem phiếu và gạch xếp hàng là chuyện có thật thời bao cấp.

## Việc cần làm

1. Thầy Phong duyệt nội dung.
2. Vẽ ảnh, xử lý bằng `tools/prep-gemini.py`.
3. Viết `art.py` cho bài 53 và dựng trang theo `tools/unit6/gen.py`. Khối 9: `CLASSES = ['9/5', '9/12', '9']` (gen.py đang ghi khối 7).
4. Thu giọng Kokoro: người kể `af_heart`; đọc 1980s là "nineteen eighties", 1986 là "nineteen eighty-six".
5. Kiểm tra bằng `tools/kiem-tra/`, rồi mới thêm vào menu.

## Cảnh mở đầu

1. Phòng khách: thấy viên gạch trên kệ.
2. Câu hỏi: vật gì giữ chỗ cho bà? Đúng: A BRICK WITH HER NAME. Sai: A MOBILE PHONE.
3. Nhấn giữ nút: nhích dần trong hàng, từ Before sunrise tới The shop.
4. Ba thẻ: The ration book · The change · Today.

## Lệnh vẽ ảnh cho Gemini

Ảnh nền, ngang 16:9:

- **Phòng khách:** `16-bit pixel art game background, 16:9. Cozy modern living room of a grandmother in Hanoi, wooden shelf on the wall with one old red brick on display, dinner table with noodle bowls, warm evening light. Empty floor in the foreground. No people, no text.`
- **Phố xếp hàng:** `16-bit pixel art game background, 16:9. Quiet Hanoi street in the early 1980s just before sunrise, small state food shop with a wooden counter window, old yellow walls, bicycles, a few bricks and baskets placed in a line on the pavement. Empty foreground. No people, no text, no signs.`

Nhân vật, đồ vật, nền xanh lá trơn #00FF00:

- **Bà ngày nay:** `16-bit pixel art sprite, full body, kind Vietnamese grandmother about 70, grey hair in a bun, purple blouse, black trousers, smiling, facing right. Plain #00FF00 background, no shadow, no text.`
- **Bà hồi trẻ:** `16-bit pixel art sprite, full body, young Vietnamese woman in the early 1980s, long black hair tied back, white blouse, black trousers, holding an empty cloth bag, facing right. Plain #00FF00 background, no shadow, no text.`
- **Viên gạch:** `16-bit pixel art item, one old red brick, slightly worn. Plain #00FF00 background, no shadow, no text.`
