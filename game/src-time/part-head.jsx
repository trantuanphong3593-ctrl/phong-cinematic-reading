/* =====================================================================
   TIME MANAGEMENT MASTER — Bài 38, Lớp 9 · Unit 3 (Healthy living for teens) · Reading (Workbook)
   Phần 1: Intro canvas 320x180 (4 cảnh): góc học tập có đồng hồ tích tắc + sổ kế hoạch (tiêu đề)
     → Ưu tiên & lập lịch: chọn cách ưu tiên nhiệm vụ, bấm tạo lịch / to-do list (đánh dấu từng việc)
     → Chặn xao nhãng & tự chăm sóc: bấm dựng khiên chặn thông báo mạng xã hội; góc thư giãn: giữ nút nạp năng lượng 0 → 100%
     → bảng 5 chiến lược vàng.
     Giọng AI Kokoro: bài đọc bf_isabella, câu hướng dẫn af_heart (tools/gen-time.py).
   Phần 2: Game bài học "Bậc thầy quản lý thời gian 16-bit" (Tailwind, 2 cột): bài đọc 1 đoạn 9 câu, 10 từ, 6 câu hỏi.
   Phần 3: Luyện tập (Practice.jsx).
   Ảnh: DEFAULT_ASSETS (4 khoá) — xem bên dưới. Canvas vẽ gấp đôi (K = 2). Ô ảnh nào trống / tải lỗi thì canvas tự vẽ tranh pixel.
   Âm thanh retro tự tạo bằng Web Audio (đồng hồ tích tắc 8-bit, thông báo "ting", khiên chặn, nạp năng lượng tăng dần,
     đánh dấu việc xong, bấm nút, đúng/sai, nhạc chiến thắng).
   ===================================================================== */
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { VOICE, READ, DUR } from './voices.js';
import Practice from './Practice.jsx';
import { WORDS } from './words.js';
import IMG_DESK from './img/desk.webp';
import IMG_BREAK from './img/break.webp';
import IMG_PLANNER from './img/planner.png';
import IMG_SHIELD from './img/shield.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/desk.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  studyDeskBg: IMG_DESK,              // góc học tập & bảng kế hoạch (16:9) — ảnh Gemini 15/12/2026
  selfCareBreakBg: IMG_BREAK,         // góc thư giãn & tự chăm sóc (16:9) — ảnh Gemini 15/12/2026
  plannerSprite: IMG_PLANNER,         // sổ to-do list & đồng hồ cát — PNG tách nền
  blockDistractionSprite: IMG_SHIELD  // khiên chặn thông báo mạng xã hội — PNG tách nền
};
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  studyDeskBg: { name: 'Góc học tập & bảng kế hoạch', hint: 'Ảnh ngang 16:9 (vd 640x360)' },
  selfCareBreakBg: { name: 'Góc thư giãn & tự chăm sóc', hint: 'Ảnh ngang 16:9' },
  plannerSprite: { name: 'Sổ to-do list & đồng hồ cát', hint: 'PNG nền trong suốt' },
  blockDistractionSprite: { name: 'Khiên chặn thông báo mạng xã hội', hint: 'PNG nền trong suốt' }
};
