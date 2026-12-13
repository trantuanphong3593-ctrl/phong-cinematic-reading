/* =====================================================================
   LONDON - COSMOPOLITAN CAPITAL — Bài 39, Lớp 9 · Unit 3 · Test Yourself (Reading)
   Phần 1: Intro canvas 320x180 (4 cảnh): sông Thames & Tower Bridge (tiêu đề, sóng nước + mây trôi)
     → Những cây cầu & giao thông: chọn cây cầu cổ nhất, giữ nút đi tàu the Tube từ ngoại ô vào trung tâm (the City, Docklands, West End)
     → Thành phố đa văn hoá: mở khoá 3 điểm nhấn (Royal & Big Ben, Bright Lights, Youth Vibes) → bưu thiếp 4 điểm vàng.
     Giọng AI Kokoro: bài đọc bm_george, câu hướng dẫn af_heart (tools/gen-london.py).
   Phần 2: Game bài học "Chuyên gia khám phá London 16-bit" (Tailwind, 2 cột): bài đọc 3 đoạn, 10 từ, 6 câu hỏi.
   Phần 3: Luyện tập (Practice.jsx).
   Ảnh: DEFAULT_ASSETS (4 khoá) — xem bên dưới. Canvas vẽ gấp đôi (K = 2). Ô ảnh nào trống / tải lỗi thì canvas tự vẽ tranh pixel.
     Không vẽ logo (kể cả biểu tượng tàu điện ngầm London); xe buýt, taxi, tàu là hình chung.
   Âm thanh retro tự tạo bằng Web Audio (chuông Big Ben 8-bit trầm, còi tàu điện ngầm nhẹ, bánh tàu lạch cạch, mở khoá, bấm nút, đúng/sai, nhạc chiến thắng).
   ===================================================================== */
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { VOICE, READ, DUR } from './voices.js';
import Practice from './Practice.jsx';
import { WORDS } from './words.js';
/*IMPORTS*/

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/thames.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  thamesBridgeBg: /*THAMES*/'',          // sông Thames & cầu Tower Bridge (16:9)
  londonLandmarksBg: /*LANDMARKS*/'',    // Big Ben, cung điện & phố ánh đèn (16:9)
  londonTransportSprite: /*TRANSPORT*/'',// dải ngang 3 ô bằng nhau: xe buýt đỏ, taxi đen, tàu the Tube — PNG tách nền, nhìn ngang, đầu xe hướng phải
  londonIconsSprite: /*ICONS*/''         // dải ngang 3 ô bằng nhau: hoàng gia (vương miện), nhà hát, chợ / văn hoá giới trẻ — PNG tách nền
};
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  thamesBridgeBg: { name: 'Sông Thames & Tower Bridge', hint: 'Ảnh ngang 16:9 (vd 640x360); mặt sông ở 1/3 dưới' },
  londonLandmarksBg: { name: 'Big Ben, cung điện & phố ánh đèn', hint: 'Ảnh ngang 16:9' },
  londonTransportSprite: { name: 'Xe buýt đỏ, taxi đen & the Tube', hint: 'PNG dải ngang 3 ô bằng nhau: bus, taxi, tàu (đầu xe hướng phải)' },
  londonIconsSprite: { name: 'Biểu tượng hoàng gia, nhà hát & văn hoá', hint: 'PNG dải ngang 3 ô bằng nhau: hoàng gia, nhà hát, chợ / giới trẻ' }
};
