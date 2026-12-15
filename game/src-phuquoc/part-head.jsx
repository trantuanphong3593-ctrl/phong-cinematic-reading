/* =====================================================================
   PHU QUOC ISLAND — TRIPXL GUIDE — Bài 40, Lớp 7 · Revision (Unit 1–5)
   Phần 1: Intro canvas 320x180 (4 cảnh): bãi biển Phú Quốc (tiêu đề, sóng gợn + mây trôi)
     → giữ nút lặn & khám phá (bơi → lặn → nằm nghỉ trên bãi biển) rồi mở khoá chợ đêm (hải sản tươi & quà lưu niệm độc đáo)
     → chọn đúng 3 lời khuyên cho du khách (ăn mặc kín đáo, cẩn thận sứa, uống nhiều nước) → bưu thiếp 4 điểm vàng.
     Giọng AI Kokoro: bài đọc bf_emma, câu hướng dẫn af_heart (tools/gen-phuquoc.py).
   Phần 2: Game bài học "Hướng dẫn viên đảo ngọc 16-bit" (Tailwind, 2 cột): bài đọc + khung Tips For Travellers, 10 từ, 6 câu hỏi.
   Phần 3: Luyện tập (Practice.jsx).
   Ảnh: DEFAULT_ASSETS (4 khoá) — xem bên dưới. Canvas vẽ gấp đôi (K = 2). Ô ảnh nào trống / tải lỗi thì canvas tự vẽ tranh pixel.
   Âm thanh retro tự tạo bằng Web Audio (sóng biển 8-bit, bọt nước khi lặn, bấm nút, đúng/sai, nhạc chiến thắng).
   ===================================================================== */
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { VOICE, READ, DUR } from './voices.js';
import Practice from './Practice.jsx';
import { WORDS } from './words.js';
/*IMPORTS*/

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/beach.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  phuQuocBeachBg: /*BEACH*/'',            // bãi biển & rừng xanh Phú Quốc (16:9); mặt biển ở 1/3 dưới
  nightMarketBg: /*MARKET*/'',            // chợ đêm Phú Quốc rực rỡ (16:9)
  beachGearSprite: /*GEAR*/'',            // dải ngang 3 ô bằng nhau: đồ lặn (kính + chân vịt), bình nước, biển cảnh báo sứa — PNG tách nền
  seafoodSouvenirSprite: /*FOOD*/''       // dải ngang 2 ô bằng nhau: mâm hải sản tươi, quà lưu niệm — PNG tách nền
};
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  phuQuocBeachBg: { name: 'Bãi biển & rừng xanh Phú Quốc', hint: 'Ảnh ngang 16:9 (vd 640x360); mặt biển ở 1/3 dưới' },
  nightMarketBg: { name: 'Chợ đêm Phú Quốc', hint: 'Ảnh ngang 16:9; phần dưới để trống' },
  beachGearSprite: { name: 'Đồ lặn, bình nước & biển báo sứa', hint: 'PNG dải ngang 3 ô bằng nhau: đồ lặn, bình nước, biển báo sứa' },
  seafoodSouvenirSprite: { name: 'Mâm hải sản & quà lưu niệm', hint: 'PNG dải ngang 2 ô bằng nhau: hải sản, quà lưu niệm' }
};
