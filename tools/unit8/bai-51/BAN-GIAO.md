# Bàn giao bài 51 · The Forest That Came Back

Lớp 8 · A2 · Unit 7: Environmental protection · trang dự kiến `game/can-gio-forest.html`

(Trong bảng 7 bài lớp 8 gửi thầy, đây là bài 47. Đổi thành 51 để nối tiếp bài 50.)

**Trạng thái:** mới có nội dung. Chưa có ảnh, giọng đọc, trang game. Chưa thêm vào `lessons/index.json`.

## Có gì trong thư mục này

- `data.py`: bài đọc 15 câu, 10 từ vựng, 18 câu hỏi (6 True/False, 6 điền từ, 6 trắc nghiệm), phụ đề Anh–Việt, cấu hình cảnh mở đầu, từ nhiễu cần tránh. Cùng khuôn bài 48.
- `quiz.json`: chép vào `lessons/bai-51/` khi dựng.
- `muc-index.json`: mục nối vào cuối `lessons/index.json`, chỉ thêm khi trang game đã chạy.

Bài đọc viết mới, không chép sách. Chuyến đi của lớp là hư cấu; lịch sử rừng Cần Giờ (bị phá huỷ trong chiến tranh, trồng lại từ 1978, khu dự trữ sinh quyển năm 2000) là thật.

## Việc cần làm

1. Thầy Phong duyệt nội dung.
2. Vẽ ảnh theo lệnh bên dưới, xử lý như `tools/unit7/bai-48/`.
3. Dựng trang theo bộ `tools/unit7/bai-48/`. Đổi sang khối 8: `CLASSES = ['8']`.
4. Thu giọng Kokoro: người kể `af_heart`; 1978 đọc "nineteen seventy-eight", 2000 đọc "two thousand"; nghe lại tên Can Gio.
5. Kiểm tra bằng `tools/kiem-tra/`, cho thầy xem, rồi mới thêm vào menu và bản đồ (các tệp cần sửa: xem commit 50e0839 của bài 48, 49).

## Cảnh mở đầu

1. Rừng ngập mặn Cần Giờ nhìn từ mặt nước.
2. Câu hỏi: cây ngập mặn mọc ở đâu? Đúng: IN SALTY WATER AND MUD. Sai: ON HIGH, DRY MOUNTAINS.
3. Nhấn giữ nút: trồng cây non xuống bùn cho tới khi nước lên.
4. Ba thẻ: Animals · The coast · Clean air.

## Lệnh vẽ ảnh cho Gemini

Ảnh nền, ngang 16:9:

- **Rừng ngập mặn:** `16-bit pixel art game background, 16:9. Lush green mangrove forest in southern Vietnam, tall arching roots standing in calm brown water, small river in the middle, soft morning light. No people, no animals, no text, no logos.`
- **Bãi bùn:** `16-bit pixel art game background, 16:9. Wide empty mud bank by a river at low tide, a green mangrove forest far in the background, blue sky. Flat empty mud in the foreground for planting young trees. No people, no animals, no text, no logos.`

Nhân vật, đồ vật, nền xanh lá trơn #00FF00 (riêng cây non và bạn trồng cây dùng nền hồng #FF00FF vì có lá xanh):

- **Cây non:** `16-bit pixel art sprite, one young mangrove tree with a few green leaves and small arching roots. Original design. Plain #FF00FF background, no shadow, no text, no logos.`
- **Bạn trồng cây:** `16-bit pixel art sprite, full body, Vietnamese student about 13, white T-shirt, rolled-up trousers, rubber boots, wide hat, holding a young tree, facing right. Original design. Plain #FF00FF background, no shadow, no text, no logos.`
- **Bác kiểm lâm:** `16-bit pixel art sprite, full body, friendly Vietnamese man about 50, plain khaki shirt, trousers, rubber boots, wide hat, facing left. Original design. Plain #00FF00 background, no shadow, no text, no logos.`
- **Con khỉ:** `16-bit pixel art sprite, one small brown long-tailed monkey sitting, facing left. Original design. Plain #00FF00 background, no shadow, no text, no logos.`
- **Con cò:** `16-bit pixel art sprite, one white egret standing, side view facing right. Original design. Plain #00FF00 background, no shadow, no text, no logos.`
