# Bàn giao bài 53 · Officer for a Day

Lớp 7 · A2 · Unit 7: Traffic · trang dự kiến `game/road-safety-day.html`

**Trạng thái:** mới có nội dung. Chưa có ảnh, giọng đọc, trang game. Chưa thêm vào `lessons/index.json`.

## Có gì trong thư mục này

- `data.py`: bài đọc 15 câu, 10 từ vựng, 18 câu hỏi (6 True/False, 6 điền từ, 6 trắc nghiệm), phụ đề Anh–Việt, cấu hình cảnh mở đầu, từ nhiễu cần tránh. Cùng khuôn bài 48.
- `quiz.json`: chép vào `lessons/bai-53/` khi dựng.
- `muc-index.json`: mục nối vào cuối `lessons/index.json`, chỉ thêm khi trang game đã chạy.

Câu chuyện viết mới, nhân vật hư cấu, dạy cùng chủ đề an toàn giao thông với bài Reading Unit 7. Không đưa nguyên văn bài trong sách lên web.

## Ý tưởng cảnh mở đầu: học sinh làm cảnh sát giao thông

1. Sân trường biến thành thị trấn nhỏ; chú Dũng trao chiếc còi.
2. Câu hỏi: Vy nên qua đường ở đâu? Đúng: AT THE ZEBRA CROSSING. Sai: BETWEEN TWO CARS (thổi còi, Vy lùi lại vỉa hè).
3. Nhấn giữ nút: Tâm đạp xe qua ba mốc: đội mũ, hai tay cầm lái, giơ tay rồi rẽ trái.
4. Ba thẻ: On foot · On a bike · In a car.

## Việc cần làm

1. Thầy Phong duyệt nội dung.
2. Vẽ ảnh theo lệnh bên dưới, xử lý như `tools/unit7/bai-48/`.
3. Dựng trang theo bộ `tools/unit7/bai-48/` (khối 7 sẵn). Giữ các phần ổn định thiết bị và tự đọc câu mở đầu đã thêm ngày 28/12 (commit dbff1ed, afd75c6).
4. Thu giọng Kokoro: người kể `am_puck`; nghe lại tên riêng: Mr Dung, Vy, Tam.
5. Kiểm tra bằng `tools/kiem-tra/`, cho thầy xem, rồi mới thêm vào menu và bản đồ (xem commit 97b8d43 của bài 50, 51).

## Lệnh vẽ ảnh cho Gemini

Ảnh nền, ngang 16:9:

- **Thị trấn trong sân trường:** `16-bit pixel art game background, 16:9. Vietnamese school playground turned into a pretend mini town for a road safety day, streets painted on the ground, small cardboard houses, toy-size traffic lights, white zebra crossing in the middle, school building behind, sunny morning. Flat empty street in the foreground. No people, no animals, no text, no logos.`
- **Đường đạp xe:** `16-bit pixel art game background, 16:9. Long pretend street painted on a school playground seen from the side, bike lane, orange cones, cardboard shops, a left-turn arrow painted on the ground at the far right. Flat empty lane in the foreground. No people, no animals, no text, no logos.`

Nhân vật, đồ vật, nền xanh lá trơn #00FF00:

- **Chú Dũng:** `16-bit pixel art sprite, full body, friendly Vietnamese traffic officer about 40, plain light brown uniform and cap without badges, white gloves, smiling, facing right. Original design. Plain #00FF00 background, no shadow, no text, no logos.`
- **Vy:** `16-bit pixel art sprite, full body, Vietnamese girl about 12, two short pigtails, white school shirt, blue trousers, walking, side view facing right. Original design. Plain #00FF00 background, no shadow, no text, no logos.`
- **Tâm lúc sai:** `16-bit pixel art sprite, side view facing right, Vietnamese boy about 12 riding a blue bicycle with one hand, no helmet, two friends sitting behind him, funny wobbling pose. Original design. Plain #00FF00 background, no shadow, no text, no logos.`
- **Tâm lúc đúng:** `16-bit pixel art sprite, side view facing right, the same Vietnamese boy riding the same blue bicycle with one friend sitting behind him, red helmet, both hands on the bike. Original design. Plain #00FF00 background, no shadow, no text, no logos.`
- **Xe buýt giấy:** `16-bit pixel art sprite, side view facing right, big yellow bus made of cardboard and paper, carried by four laughing Vietnamese schoolboys whose legs show under it. Original design. Plain #00FF00 background, no shadow, no text, no logos.`
