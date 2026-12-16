/* =====================================================================
   COZY ROOM COLOUR DESIGNER — Bài 41, Lớp 6 · Revision (Unit 1–5)
   Phần 1: Intro canvas 320x180 (4 cảnh): tiêu đề (cô họa sĩ + 4 thùng sơn)
     → phòng ăn & phòng ngủ: chọn màu sơn đúng (cam / xanh dương) — tường xám được quét màu dần
     → phòng học & phòng khách: giữ nút sơn vàng làm sáng phòng tối, chọn hồng cho phòng khách
     → bảng tổng kết 4 phòng – 4 màu. Giọng AI Kokoro: bài đọc bf_isabella, câu hướng dẫn af_heart (tools/gen-colours.py).
   Phần 2: Game bài học "Chuyên gia phối màu 16-bit" (Tailwind, 2 cột): bài đọc 5 phần, 10 từ, 6 câu hỏi.
   Phần 3: Luyện tập (Practice.jsx).
   Ảnh: DEFAULT_ASSETS (4 khoá). Canvas vẽ gấp đôi (K = 2). Ô ảnh nào trống / tải lỗi thì canvas tự vẽ tranh pixel.
   Âm thanh retro tự tạo bằng Web Audio (quét cọ sơn 8-bit, lấp lánh, bấm nút, đúng/sai, nhạc chiến thắng).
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
  diningBedroomBg: /*ROOMS1*/'',        // phòng ăn cam (nửa trái) & phòng ngủ xanh (nửa phải), 16:9
  studyLivingBg: /*ROOMS2*/'',          // phòng học vàng (nửa trái) & phòng khách hồng (nửa phải), 16:9
  paintCansSprite: /*CANS*/'',          // dải ngang 4 ô bằng nhau: thùng sơn cam, xanh dương, vàng, hồng — PNG tách nền
  roomDesignerSprite: /*PAINTER*/''     // họa sĩ sơn nhà — PNG tách nền
};
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  diningBedroomBg: { name: 'Phòng ăn cam & phòng ngủ xanh', hint: 'Ảnh ngang 16:9: phòng ăn nửa trái, phòng ngủ nửa phải' },
  studyLivingBg: { name: 'Phòng học vàng & phòng khách hồng', hint: 'Ảnh ngang 16:9: phòng học nửa trái, phòng khách nửa phải' },
  paintCansSprite: { name: '4 thùng sơn', hint: 'PNG dải ngang 4 ô bằng nhau: cam, xanh dương, vàng, hồng' },
  roomDesignerSprite: { name: 'Họa sĩ sơn nhà', hint: 'PNG nền trong suốt, dáng đứng' }
};
