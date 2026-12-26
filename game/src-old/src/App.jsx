/* =====================================================================
   SOMETHING OLD, SOMETHING NEW — Bài 37, Lớp 8 · Unit 5 (Our customs and traditions) · Reading
   Phần 1: Intro canvas 320x180 (4 cảnh): phòng chuẩn bị cô dâu (tiêu đề) → chọn lý do mang đồ cũ + đồ mới (mở khoá 2 ô báu vật)
     → lễ đường sân vườn: chọn đồ đi mượn + giữ nút sơn móng tay xanh nhạt (bàn tay pixel, lấp lánh) → bảng 4 món đồ + bài hát.
     Giọng AI Kokoro: bài đọc bf_emma, câu hướng dẫn af_heart (tools/gen-old.py).
   Bài hát "I Do" (911): chỉ nhúng video YouTube do giáo viên chọn (không chép lời / giai điệu) — nút xem MV ở cảnh cuối Intro
     và khung "Nghe bài hát" dưới bài đọc (bấm mới tải video).
   Phần 2: Game bài học "Giải mã 4 báu vật ngày cưới" (Tailwind, 2 cột): bài đọc 2 đoạn, 6 câu hỏi. Phần 3: Luyện tập (Practice.jsx).
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (12/2026, tools/gen-old-img.py). Canvas vẽ gấp đôi (K = 2).
     Ô ảnh nào giáo viên xoá / tải lỗi thì vẫn dùng tranh pixel tự vẽ.
   Âm thanh retro tự tạo bằng Web Audio (chuông cưới 8-bit, lấp lánh mở khoá, cọ sơn, bấm nút, đúng/sai, nhạc chiến thắng).
   ===================================================================== */
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Nghe } from './nghe.js';   // nghe hết rồi mới qua
import { BoQua } from './BoQua.jsx';   // nút Bỏ qua cho em đã xem hết 1 lần
import { createRoot } from 'react-dom/client';
import { VOICE, READ, DUR } from './voices.js';
import Practice from './Practice.jsx';
import Arena from './Arena.jsx';
import Sports from './sports/Sports.jsx';   // SPORTS-TAB: tab 4 🏆 Đấu Trường Thể Thao (tools/sports)            // tab 4 ⚔️ Đấu Trường Hành Động (tools/Arena.jsx)
import Arcade from './arcade/Hub.jsx';
import { Juice, JuiceHeader, PowerBar, useJuice } from './juice/Juice.jsx';  // JUICE     // tab 5 🕹️ Khu Vui Chơi 5 Game (tools/arcade)
import { Gate, GateLock, GateToast, useGate } from './gate/Gate.jsx';  // GATE: khóa tab 4 + 5
import { drawQuiz, makeRun, mmss } from './quizbank/quizbank.js';  // NGÂN HÀNG CÂU HỎI + số lần làm
import { loadDeck, makeTemplate, DeckButton, DeckPassage } from './deck/Deck.jsx';  // DECK: đổi đề nhanh cho giáo viên
import { setBook, bookRight, bookWrong } from './sotu/core.js';   // 📒 SỔ TỪ chung cho mọi bài
import { BookButton, giveGift } from './sotu/SoTu.jsx';
import { WORDS } from './words.js';
import IMG_ROOM from './img/room.webp';
import IMG_GARDEN from './img/garden.webp';
import IMG_BRIDE from './img/bride-art.webp';   // cô dâu cắt từ tranh của giáo viên (24/12)
import IMG_BRIDE_SMILE from './img/bride.png';
import IMG_ITEMS from './img/items.png';
import IMG_BRIDE_HAPPY from './img/bride-happy.png';
import IMG_BRIDE_WOW from './img/bride-wow.png';
import IMG_HAND from './img/hand.png';
import IMG_NAILS from './img/nails.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/bride.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  bridalRoomBg: IMG_ROOM,          // phòng chuẩn bị cô dâu (16:9) — ảnh Gemini 16-bit
  weddingGardenBg: IMG_GARDEN,     // lễ đường cưới sân vườn (16:9)
  bridePortrait: IMG_BRIDE,        // cô dâu đứng toàn thân — PNG tách nền
  luckyItemsSprite: IMG_ITEMS      // dải ngang 4 ô bằng nhau: Old (trang sức của mẹ), New (giày mới), Borrowed (khăn + nhẫn), Blue (sơn móng xanh)
};
const SPR = {};
Object.entries({ hand: IMG_HAND, nails: IMG_NAILS, happy: IMG_BRIDE_HAPPY, wow: IMG_BRIDE_WOW, smile: IMG_BRIDE_SMILE })   // bàn tay cô dâu + lớp móng xanh nhạt (ảnh Gemini)
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  bridalRoomBg: { name: 'Phòng chuẩn bị cô dâu', hint: 'Ảnh ngang 16:9 (vd 640x360); nửa dưới để trống' },
  weddingGardenBg: { name: 'Lễ đường cưới sân vườn', hint: 'Ảnh ngang 16:9; lối đi giữa để trống cho cô dâu' },
  bridePortrait: { name: 'Cô dâu (tách nền)', hint: 'PNG nền trong suốt, đứng toàn thân' },
  luckyItemsSprite: { name: 'Bộ 4 món đồ may mắn', hint: 'PNG dải ngang 4 ô bằng nhau theo thứ tự: Old, New, Borrowed, Blue' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-37';
const DECK = loadDeck(LESSON_ID);   // đề tùy chỉnh của giáo viên trên máy này (null = đề gốc)
function saveProgress(part) {
  if (part.story) Gate.mark(LESSON_ID, 'intro');   // GATE
  if (part.quiz) Gate.mark(LESSON_ID, 'game');
  let s = {};
  try { s = JSON.parse(store.get('rq-stars-' + LESSON_ID) || '{}') || {}; } catch (e) { s = {}; }
  if (part.story) s.story = 1;
  if (part.quiz) {
    if (!s.quiz || part.quiz.right >= (s.quiz.right || 0)) s.quiz = part.quiz;
    s.game = Math.max(s.game || 0, part.stars || 0);
    store.set('rq-read-' + LESSON_ID, JSON.stringify({ submitted: true, right: s.quiz.right, total: s.quiz.total || 6 }));
  }
  store.set('rq-stars-' + LESSON_ID, JSON.stringify(s));
}
const reduceMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------- Âm thanh retro + giọng đọc ------------------------- */
const Sound = (() => {
  let ac = null, master = null, muted = store.get('rq-muted') === '1', loop = null, noiseBuf = null, voice = null;
  const ctx = () => {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return ac; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ac = new AC(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.45; master.connect(ac.destination); return ac;
  };
  const tone = (type, f0, f1, dur, vol, delay = 0) => {
    if (!ctx() || muted) return;
    const t = ac.currentTime + delay, o = ac.createOscillator(), v = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(v); v.connect(master); o.start(t); o.stop(t + dur + 0.02);
  };
  const noise = (dur, freq, q, vol, delay = 0) => {
    if (!ctx() || muted) return;
    if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(f); f.connect(v); v.connect(master); s.start(t); s.stop(t + dur + 0.02);
  };
  const fx = {
    click: () => tone('square', 660, 990, 0.07, 0.16),
    flip: () => { noise(0.12, 2600, 1.2, 0.16); tone('triangle', 330, 880, 0.12, 0.14); tone('square', 520, 260, 0.05, 0.06, 0.2); },   // tung bánh kếp
    blend: () => { tone('sawtooth', 70 + Math.random() * 20, 90, 0.16, 0.06); tone('square', 140 + Math.random() * 40, 120, 0.12, 0.025); noise(0.14, 1800, 0.8, 0.05); },   // máy xay sinh tố 8-bit
    plop: () => { tone('sine', 520, 180, 0.14, 0.14); noise(0.05, 2500, 1.5, 0.05, 0.03); },   // nguyên liệu rơi vào cối
    ice: () => [0, 0.07, 0.15, 0.24, 0.3, 0.41].forEach((d, i) => { tone('triangle', 2400 + i * 230, 2000, 0.07, 0.07, d); noise(0.03, 6000, 4, 0.05, d); }),   // đá rơi lách tách
    register: () => { tone('square', 1568, 0, 0.12, 0.09); tone('square', 2093, 0, 0.35, 0.09, 0.11); noise(0.18, 900, 0.7, 0.12, 0.2); tone('triangle', 260, 180, 0.12, 0.08, 0.2); },   // máy tính tiền "ka-ching"
    weddingBells: () => [[1047, 0], [1319, 0.18], [1568, 0.36], [2093, 0.54], [1568, 0.9], [1760, 1.08], [2093, 1.26]].forEach(([f, d]) => { tone('triangle', f, 0, 0.7, 0.13, d); tone('sine', f * 2, 0, 0.45, 0.04, d); tone('sine', f / 2, 0, 0.5, 0.05, d); }),   // chuông cưới 8-bit
    strike: () => { noise(0.09, 3800, 2, 0.35); noise(0.25, 1500, 0.8, 0.15, 0.06); tone('triangle', 300, 600, 0.2, 0.05, 0.06); },   // quẹt diêm
    flicker: () => noise(0.12, 900 + Math.random() * 400, 0.7, 0.05),   // lửa nến lách tách nhẹ
    whoomp: () => { noise(0.5, 600, 0.6, 0.3); tone('sine', 120, 260, 0.4, 0.12); },   // ngọn nến lớn bùng sáng
    petals: () => { for (let i = 0; i < 9; i++) tone('triangle', 1600 + Math.random() * 1600, 0, 0.18, 0.05, i * 0.07); noise(0.6, 5200, 1.5, 0.06); },   // tung hoa lấp lánh
    xmasBells: () => [[659, 0], [659, 0.18], [659, 0.36], [659, 0.66], [659, 0.84], [659, 1.02], [659, 1.32], [784, 1.5], [523, 1.68], [587, 1.86], [659, 2.04]].forEach(([f, d]) => { tone('triangle', f * 2, 0, 0.35, 0.12, d); tone('sine', f * 4, 0, 0.2, 0.04, d); noise(0.05, 7000, 3, 0.05, d); }),   // Jingle Bells
    bigben: () => { tone('sine', 165, 160, 2.6, 0.42); tone('sine', 330, 326, 1.8, 0.16); tone('triangle', 495, 490, 1.2, 0.08); tone('sine', 82, 80, 2.2, 0.2); },   // chuông Big Ben trầm
    mo: () => { tone('triangle', 1180, 900, 0.07, 0.4); noise(0.02, 3200, 3, 0.25); },          // tiếng gõ mõ
    drum: () => { [0, 0.16, 0.32].forEach((d, i) => { tone('square', i === 2 ? 110 : 140, 50, 0.22, i === 2 ? 0.5 : 0.35, d); noise(0.05, 400, 1, 0.3, d); }); }, // trống hội 8-bit: tùng tùng TÙNG
    row: () => { tone('square', 120, 60, 0.14, 0.32); noise(0.12, 900, 0.8, 0.22, 0.05); },       // nhịp trống chèo thuyền + mái chèo khua nước
    // hợp âm guitar 8-bit nhẹ: C – Am – F – G, gảy rải từng nốt
    strum: (i = 0) => { const CH = [[262, 330, 392, 523], [220, 262, 330, 440], [175, 220, 262, 349], [196, 247, 294, 392]][Math.abs(i) % 4];
      CH.forEach((f, k) => { tone('triangle', f, f * 0.995, 0.9, 0.09, k * 0.045); tone('square', f * 2, 0, 0.05, 0.015, k * 0.045); }); },
    count: () => tone('square', 1200 + Math.random() * 400, 0, 0.03, 0.08),          // tiếng đếm số 8-bit
    unlock: () => { [392, 523, 659, 784, 1047].forEach((f, i) => tone('square', f, 0, 0.09, 0.12, i * 0.05)); noise(0.2, 3000, 1, 0.2, 0.25); tone('triangle', 2093, 0, 0.5, 0.1, 0.3); }, // mở khoá
    bell: () => { tone('triangle', 1568, 0, 0.6, 0.35); tone('sine', 3136, 0, 0.4, 0.12); tone('triangle', 1568, 0, 0.4, 0.15, 0.02); }, // chuông gọi món "ding!"
    canOpen: () => { tone('square', 900, 1800, 0.03, 0.15); noise(0.35, 5000, 0.8, 0.35, 0.03); noise(0.25, 2500, 1, 0.15, 0.08); }, // tách + xì
    kaching: () => { tone('square', 1319, 0, 0.08, 0.14); tone('square', 1976, 0, 0.35, 0.14, 0.09); noise(0.15, 6000, 1, 0.2, 0.09); }, // tính tiền
    step: () => tone('triangle', 220, 160, 0.06, 0.18),                // bước chân khi bưng khay
    shutter: () => { noise(0.04, 4000, 2, 0.5); tone('square', 1800, 900, 0.03, 0.2); noise(0.05, 2500, 2, 0.4, 0.09); tone('sine', 2400, 0, 0.25, 0.05, 0.12); }, // tiếng chụp ảnh tách-tách + đèn flash
    jingle: () => [2093, 2637, 3136].forEach((f, i) => { tone('triangle', f, 0, 0.35, 0.12, i * 0.06); tone('square', f * 2, 0, 0.08, 0.03, i * 0.06); }), // chuông leng keng 8-bit
    firework: () => { tone('square', 300, 1400, 0.35, 0.05); noise(0.6, 600, 0.5, 0.55, 0.35); noise(0.9, 3000, 0.4, 0.18, 0.45); }, // pháo hoa: bay lên rồi nổ lách tách
    quack: () => { tone('square', 620, 380, 0.11, 0.2); tone('square', 600, 360, 0.13, 0.2, 0.15); }, // tiếng vịt kêu
    cheer: () => { noise(0.9, 2200, 0.5, 0.3); noise(0.7, 1200, 0.6, 0.2, 0.1); [660, 880, 990].forEach((f, i) => tone('triangle', f, f * 1.2, 0.2, 0.05, 0.1 + i * 0.12)); }, // reo hò
    splash: () => { noise(0.35, 1300, 0.7, 0.45); tone('sine', 700, 200, 0.2, 0.12); },
    drip: () => tone('sine', 900 + Math.random() * 500, 300, 0.08, 0.14),
    correct: () => [784, 988, 1319].forEach((f, i) => tone('square', f, 0, 0.1, 0.13, i * 0.07)),
    wrong: () => { tone('square', 220, 110, 0.28, 0.16); tone('sawtooth', 150, 90, 0.3, 0.08, 0.04); },
    done: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(i > 4 ? 'triangle' : 'square', f, 0, i === 6 ? 0.45 : 0.12, 0.13, i * 0.1)),
    pop: () => tone('triangle', 900, 1400, 0.06, 0.18),
    boom: () => { noise(0.5, 300, 0.6, 0.5); tone('square', 1200, 300, 0.35, 0.06, 0.05); },
    swoosh: () => noise(0.3, 1800, 0.6, 0.18),
    wave: () => { noise(1.6, 500, 0.4, 0.07); noise(1.1, 1600, 0.5, 0.04, 0.3); },          // sóng biển nhẹ 8-bit
    shopBell: () => { [1568, 2093].forEach((f, i) => { tone('square', f, 0, 0.35, 0.09, i * 0.14); tone('triangle', f * 2, 0, 0.25, 0.04, i * 0.14); }); },   // chuông cửa tiệm
    sizzle: () => { noise(0.3, 5000, 1.5, 0.1); noise(0.2, 3200, 2, 0.08, 0.12); },                                                                 // chiên xèo xèo
    prop: () => { for (let i = 0; i < 8; i++) tone('square', 90 + (i % 2) * 8, 85, 0.07, 0.04, i * 0.07); noise(0.6, 900, 0.6, 0.04); },     // động cơ máy bay cánh quạt nhẹ
    water: () => { noise(1.8, 1800, 0.4, 0.08); noise(1.4, 600, 0.5, 0.06, 0.2); },                                                         // thác nước đổ
    tick: () => tone('square', 1500 + Math.random() * 300, 0, 0.025, 0.06),                                                                // thước đo chạy
    pick: () => { tone('square', 523, 1047, 0.08, 0.14); tone('triangle', 1319, 0, 0.12, 0.1, 0.08); noise(0.06, 2500, 1.5, 0.15, 0.08); },   // nhặt rác bỏ thùng
    loud: () => [0, 0.12, 0.24].forEach(d => { tone('sawtooth', 196, 196, 0.1, 0.06, d); noise(0.08, 300, 1, 0.12, d); }),                     // nhạc ồn ào
    down: () => { tone('square', 660, 330, 0.16, 0.12); tone('triangle', 440, 220, 0.18, 0.06, 0.04); },                                            // hạ âm lượng
    engine: () => { tone('square', 70, 76, 0.28, 0.05); tone('triangle', 140, 150, 0.28, 0.03); },                                                  // xe chạy êm 8-bit
    wind: () => { noise(0.5, 700, 0.5, 0.12); noise(0.4, 2400, 0.8, 0.05, 0.1); tone('sine', 300, 220, 0.3, 0.03); },   // gió sa mạc / lướt xe
    horn: () => { tone('square', 440, 430, 0.12, 0.07); tone('square', 554, 540, 0.12, 0.05); tone('square', 440, 430, 0.14, 0.07, 0.18); tone('square', 554, 540, 0.14, 0.05, 0.18); }, // còi xe bíp bíp nhẹ
    build: () => { tone('square', 140, 260, 0.18, 0.08); noise(0.08, 900, 1, 0.12, 0.05); }, // nhà cao tầng mọc lên
    sparkle: () => { [1319, 1760, 2093, 2637].forEach((f, i) => tone('triangle', f, 0, 0.18, 0.1, i * 0.05)); }, // tim / sao lấp lánh
    schoolBell: () => { for (let i = 0; i < 9; i++) { tone('triangle', 1318, 0, 0.2, 0.2, i * 0.12); tone('square', 2637, 0, 0.05, 0.04, i * 0.12); tone('sine', 1975, 0, 0.15, 0.05, i * 0.12 + 0.02); } }, // chuông trường 8-bit leng keng
    crackle: () => { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { const d = Math.random() * 0.12; noise(0.025, 1800 + Math.random() * 3000, 2.5, 0.16, d); tone('square', 900 + Math.random() * 900, 0, 0.012, 0.04, d); } }, // lửa trại tí tách
    fireup: () => { noise(0.7, 500, 0.5, 0.3); noise(0.5, 1400, 0.6, 0.15, 0.1); tone('triangle', 180, 420, 0.4, 0.06); },   // lửa bùng lên
    chalk: () => { noise(0.12, 4200, 3, 0.16); noise(0.07, 6500, 4, 0.08, 0.06); } ,
    fanfare: () => { [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36], [784, 0.6], [1047, 0.72]].forEach(([f, d], i) => { tone('square', f, 0, i > 4 ? 0.5 : 0.11, 0.1, d); tone('triangle', f / 2, 0, i > 4 ? 0.5 : 0.11, 0.08, d); }); tone('triangle', 2093, 0, 0.6, 0.05, 0.75); }, // kèn hoàng gia 8-bit nhẹ
    chest: () => { tone('sawtooth', 140, 90, 0.35, 0.06); noise(0.2, 700, 1, 0.12); tone('square', 900, 1800, 0.05, 0.12, 0.3); [1047, 1319, 1568, 2093].forEach((f, i) => tone('triangle', f, 0, 0.25, 0.1, 0.4 + i * 0.07)); } // mở rương kho báu
  };
  const api = {
    play(n, a) { ctx(); fx[n] && fx[n](a); },
    unlock() { ctx(); },
    get muted() { return muted; },
    setMuted(m) {
      muted = m; store.set('rq-muted', m ? '1' : '0');
      if (master) master.gain.setTargetAtTime(m ? 0 : 0.45, ac.currentTime, 0.02);
      if (m) { api.stopLoop(); api.stopVoice(); }
    },
    startLoop() { // tiếng nước khi giữ nút chèo
      if (!ctx() || muted || loop) return;
      if (!noiseBuf) noise(0.01, 500, 1, 0);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
      s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.6; v.gain.value = 0;
      v.gain.setTargetAtTime(0.16, ac.currentTime, 0.08); s.connect(f); f.connect(v); v.connect(master); s.start();
      loop = { s, v };
    },
    stopLoop() { if (!loop) return; const l = loop; loop = null; l.v.gain.setTargetAtTime(0, ac.currentTime, 0.05); l.s.stop(ac.currentTime + 0.4); },
    // Giọng AI (mp3 Kokoro af_heart); lỗi thì đọc bằng giọng của trình duyệt.
    voice(key, text) {
      api.stopVoice(); if (Nghe.cam()) return; if (muted) { Nghe.im(VOICE[key], text); return; }
      const src = VOICE[key];
      const fallback = () => {
        if (!text || !('speechSynthesis' in window)) return;
        try { const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.9; speechSynthesis.speak(u); } catch (e) { /* bỏ qua */ }
      };
      if (!src) { fallback(); return; }
      try { voice = new Audio(src); Nghe.start(voice); voice.volume = 1; const p = voice.play(); if (p && p.catch) p.catch(() => { voice = null; }); } catch (e) { fallback(); }
    },
    stopVoice() { if (voice) { try { voice.pause(); } catch (e) { /* bỏ qua */ } voice = null; } try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { /* bỏ qua */ } }
  };
  return api;
})();

/* ------------------------- Gửi điểm (giống js/api.js của web) ------------------------- */
const CLASSES = ['8'];
const Send = (() => {
  let apiUrl = null, ready = null, busy = false, timer = null;
  const CHUA_MO = 'Bài không có trong danh sách';   // bài mới, máy chủ chưa mở nhận điểm: giữ lại, gửi sau
  const get = (k, d) => { try { const v = JSON.parse(store.get(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
  const put = (k, v) => store.set(k, JSON.stringify(v));
  const outbox = () => { const o = get('rq-outbox', []); return Array.isArray(o) ? o : []; };
  const config = () => ready || (ready = fetch('../site.json', { cache: 'no-cache' }).then(r => r.json()).then(j => {
    const u = String((j && j.apiUrl) || '').trim();
    return (apiUrl = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u) ? u : '');
  }).catch(() => (apiUrl = '')));
  const newId = () => {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    const b = new Uint8Array(16); for (let i = 0; i < 16; i++) b[i] = Math.random() * 256;
    return Array.from(b, x => ('0' + x.toString(16)).slice(-2)).join('');
  };
  const status = sid => {
    if ((get('rq-sent', {}) || {})[sid]) return { st: 'done' };
    const it = outbox().find(x => x.d.submissionId === sid);
    if (!it) return { st: 'none' };
    return it.err ? { st: 'rejected', err: it.err } : { st: busy ? 'sending' : 'waiting', next: it.next, why: it.why };
  };
  const update = (sid, fn) => { const o = outbox(); o.forEach(x => { if (x.d.submissionId === sid) fn(x); }); put('rq-outbox', o); };
  const markSent = sid => {
    const s = get('rq-sent', {}) || {}; s[sid] = Date.now();
    Object.keys(s).sort((a, b) => s[b] - s[a]).slice(100).forEach(k => delete s[k]);
    put('rq-sent', s); put('rq-outbox', outbox().filter(x => x.d.submissionId !== sid));
  };
  const backoff = n => { const cap = Math.min(300000, 4000 * Math.pow(2, n - 1)); return Math.round(cap / 2 + Math.random() * cap / 2); };
  const schedule = () => {
    clearTimeout(timer); const o = outbox().filter(x => !x.err); if (!o.length) return;
    timer = setTimeout(flush, Math.max(500, Math.min(...o.map(x => x.next)) - Date.now()));
  };
  function flush() {
    if (busy || !apiUrl) return;
    const due = outbox().find(x => !x.err && x.next <= Date.now());
    if (!due) { schedule(); return; }
    busy = true; const sid = due.d.submissionId;
    const ctl = window.AbortController ? new AbortController() : null, to = setTimeout(() => ctl && ctl.abort(), 20000);
    fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(due.d), redirect: 'follow', signal: ctl ? ctl.signal : undefined })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(res => {
        if (res && res.ok === true) markSent(sid);
        else if (res && res.retry) update(sid, x => { x.tries++; x.next = Date.now() + backoff(x.tries); x.why = res.error || 'Máy chủ đang bận'; });
        else if (res && res.error === CHUA_MO) update(sid, x => { x.tries++; x.next = Date.now() + 300000; x.why = 'thầy cô chưa mở nhận điểm bài này'; });
        else update(sid, x => { x.err = (res && res.error) || 'Máy chủ không nhận bài'; });
      })
      .catch(() => update(sid, x => { x.tries++; x.next = Date.now() + backoff(x.tries); x.why = navigator.onLine === false ? 'Máy đang mất mạng' : 'Không kết nối được máy chủ'; }))
      .finally(() => { clearTimeout(to); busy = false; flush(); });
  }
  const submit = d => {
    const o = outbox();
    if (!o.some(x => x.d.submissionId === d.submissionId)) { o.push({ d, tries: 0, next: 0 }); put('rq-outbox', o); }
    if (!outbox().some(x => x.d.submissionId === d.submissionId)) return false;
    flush(); return true;
  };
  const drop = sid => put('rq-outbox', outbox().filter(x => x.d.submissionId !== sid));
  const soon = () => { const o = outbox(); o.forEach(x => { if (x.err === CHUA_MO) delete x.err; if (!x.err) x.next = Date.now() + Math.random() * 3000; }); put('rq-outbox', o); schedule(); };
  if (typeof window !== 'undefined') { config().then(u => { if (u) soon(); }); window.addEventListener('online', soon); }
  return { config, newId, status, submit, drop, who: () => get('rq-who', {}) || {}, setWho: w => put('rq-who', w) };
})();

function SendBox({ score, secs, sid, onNewSid, run }) {
  // Mã lớp 1 chữ số ("6", "7", "8", "9") = "lớp khác": gửi họ và tên thay cho số thứ tự.
  const khac = c => /^\d$/.test(c);
  const [url, setUrl] = useState(null);
  const [lop, setLop] = useState(() => { const w = Send.who(); return CLASSES.includes(w.lop) ? w.lop : ''; });
  const [stt, setStt] = useState(() => { const w = Send.who(); return CLASSES.includes(w.lop) && !w.khac ? String(w.stt || '') : ''; });
  const [ten, setTen] = useState(() => { const w = Send.who(); return CLASSES.includes(w.lop) && w.khac ? String(w.ten || '') : ''; });
  const [msg, setMsg] = useState('');
  const [edit, setEdit] = useState(false);
  const [, tick] = useState(0);
  useEffect(() => { Send.config().then(setUrl); }, []);
  useEffect(() => { const t = setInterval(() => tick(n => n + 1), 1000); return () => clearInterval(t); }, []);
  if (!url || !CLASSES.length) return null;
  const s = Send.status(sid);
  const w = Send.who();
  const me = !edit && w.ten && CLASSES.includes(w.lop) && lop === w.lop && (w.khac ? khac(w.lop) && ten === w.ten : String(w.stt) === stt) ? w : null; // học sinh đã đăng nhập ở menu
  const cleanName = v => {
    const t = String(v || '').normalize('NFC').replace(/\s+/g, ' ').trim().split(' ')
      .map(x => x.charAt(0).toLocaleUpperCase('vi') + x.slice(1).toLocaleLowerCase('vi')).join(' ');
    return /^\p{L}[\p{L}\p{M} .'-]{1,59}$/u.test(t) && t.split(' ').length >= 2 ? t : '';
  };
  const send = () => {
    if (!CLASSES.includes(lop)) { setMsg('Chọn lớp của em.'); return; }
    let who, data;
    if (khac(lop)) {
      const t = cleanName(ten);
      if (!t) { setMsg('Ghi đủ họ và tên (ít nhất 2 chữ), chỉ dùng chữ cái.'); return; }
      who = { lop, ten: t, khac: true }; data = { classCode: lop, studentName: t };
    } else {
      if (!/^\d{1,2}$/.test(stt) || +stt < 1 || +stt > 60) { setMsg('Số thứ tự là số từ 1 đến 60.'); return; }
      const old = Send.who();
      who = !old.khac && old.lop === lop && String(old.stt) === String(stt) ? { ...old, lop, stt } : { lop, stt };
      data = { classCode: lop, studentNo: +stt };
    }
    Sound.play('click'); Send.setWho(who);
    let id = sid;
    if (s.st === 'rejected') { Send.drop(sid); id = Send.newId(); onNewSid(id); }
    const ok = Send.submit({ ...data, lessonId: LESSON_ID, score, seconds: secs, submissionId: id, ...(run ? run.sendAs(who) : {}) });
    setMsg(ok ? '' : 'Máy không lưu được bài (bộ nhớ trình duyệt bị chặn). Hãy báo thầy/cô.');
  };
  let line;
  if (s.st === 'done') line = '✓ Đã nộp điểm cho thầy/cô (máy chủ đã xác nhận).';
  else if (s.st === 'sending') line = 'Đang gửi điểm...';
  else if (s.st === 'waiting') line = `⏳ Chưa gửi được (${s.why || 'lỗi mạng'}). Bài vẫn giữ trên máy, tự gửi lại sau khoảng ${Math.max(1, Math.round((s.next - Date.now()) / 1000))} giây.`;
  else if (s.st === 'rejected') line = `✗ Máy chủ không nhận: ${s.err}. Sửa lại rồi bấm Gửi điểm.`;
  else line = me ? `Điểm lần này: ${score}/10. Bấm Gửi điểm để nộp cho thầy/cô.` : `Điểm lần này: ${score}/10. Chọn lớp, nhập ${khac(lop) ? 'họ và tên' : 'số thứ tự'} rồi bấm Gửi điểm.`;
  const showForm = s.st === 'none' || s.st === 'rejected';
  const label = c => (khac(c) ? `Lớp ${c} khác` : c);
  return (
    <div className={`mt-5 text-left p-3 border-4 ${s.st === 'done' ? 'border-emerald-400 bg-emerald-950/60' : 'border-dashed border-slate-500'}`} data-send>
      <p className="font-pixel text-xl text-yellow-300">📮 Gửi điểm cho thầy/cô</p>
      <p className={`text-[16px] mt-1 ${s.st === 'done' ? 'text-emerald-200 font-semibold' : ''}`} role="status" aria-live="polite">{msg || line}</p>
      {showForm && me && (
        <div className="flex flex-wrap items-center gap-3 mt-3" data-me>
          <p className="text-[18px] flex-1 min-w-[180px]">👤 <b>{me.ten}</b> · {me.khac ? `Lớp ${me.lop} khác` : `Lớp ${me.lop} · STT ${me.stt}`}</p>
          <button type="button" onClick={send} className="font-pixel text-2xl min-h-[48px] px-5 bg-emerald-300 text-emerald-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]">GỬI ĐIỂM</button>
          <button type="button" onClick={() => { setEdit(true); setMsg(''); }} className="text-sm underline text-slate-300 min-h-[44px]">Không phải em?</button>
        </div>)}
      {showForm && !me && (
        <form noValidate className="flex flex-wrap items-end gap-3 mt-3" onSubmit={e => { e.preventDefault(); send(); }}>
          <fieldset className="flex flex-wrap gap-2">
            <legend className="text-sm text-slate-300 mb-1">Lớp</legend>
            {CLASSES.map(c => (
              <button key={c} type="button" aria-pressed={lop === c} onClick={() => { setLop(c); setMsg(''); }}
                className={`font-pixel text-2xl min-h-[48px] min-w-[64px] px-2 border-4 ${lop === c ? 'bg-yellow-300 text-amber-950 border-yellow-200' : 'bg-slate-800 text-white border-slate-500'}`}>{label(c)}</button>))}
          </fieldset>
          {khac(lop) ? (
            <label className="flex flex-col text-sm text-slate-300 flex-1 min-w-[200px]">Họ và tên
              <input type="text" maxLength={60} autoComplete="off" autoCapitalize="words" spellCheck={false} value={ten} onChange={e => { setTen(e.target.value); setMsg(''); }}
                className="mt-1 w-full min-h-[48px] px-3 text-[18px] bg-slate-950 text-white border-4 border-slate-500 focus:border-yellow-300 outline-none" placeholder="Nguyễn Văn An" data-ten />
            </label>
          ) : (
            <label className="flex flex-col text-sm text-slate-300">Số thứ tự
              <input type="number" inputMode="numeric" min="1" max="60" value={stt} onChange={e => { setStt(e.target.value.trim()); setMsg(''); }}
                className="mt-1 w-24 min-h-[48px] px-3 text-[18px] bg-slate-950 text-white border-4 border-slate-500 focus:border-yellow-300 outline-none" placeholder="12" />
            </label>)}
          <button type="submit" className="font-pixel text-2xl min-h-[48px] px-5 bg-emerald-300 text-emerald-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]">GỬI ĐIỂM</button>
        </form>)}
    </div>
  );
}

/* ------------------------- Phụ đề: [từ] tô vàng ------------------------- */
function Marked({ text }) {
  const parts = String(text || '').split(/(\[[^\]]+\])/).filter(Boolean);
  return <>{parts.map((p, i) => p[0] === '['
    ? <span key={i} className="text-yellow-300 font-bold underline decoration-2 decoration-yellow-300 underline-offset-4">{p.slice(1, -1)}</span>
    : <React.Fragment key={i}>{p}</React.Fragment>)}</>;
}

/* ------------------------- Bài hát "I Do" (911) qua YouTube -------------------------
   Link do giáo viên cung cấp (13/12/2026). Chỉ nhúng video gốc trên YouTube, không chép lời hay giai điệu vào game. */
const YT_ID = 'pBTp2RWxq-s';
const YT_EMBED = 'https://www.youtube-nocookie.com/embed/' + YT_ID;
const YT_LINK = 'https://www.youtube.com/watch?v=' + YT_ID;
const YT_TITLE = 'YouTube: I Do – 911';
function VideoBox() {
  const [on, setOn] = useState(false);
  return (
    <div className="mt-4 bg-[#1a0f2a] text-white border-4 border-slate-900 shadow-[4px_4px_0_#0f172a]" data-video>
      <div className="flex items-center gap-2 px-3 py-1 border-b-4 border-slate-900 bg-pink-300 text-pink-950">
        <h3 className="font-pixel text-2xl flex-1 leading-none">🎵 BÀI HÁT “I DO” · 911</h3>
      </div>
      <div className="px-3 py-2">
        <p className="text-[15px] text-slate-200 mb-2">Bài hát đám cưới nổi tiếng của nhóm nhạc Anh 911, nhắc tới câu nói xưa <i lang="en">“Something old, something new, something borrowed, something blue”</i>. Bấm để xem video trên YouTube.</p>
        <div className="relative w-full aspect-video bg-black border-2 border-slate-700">
          {on
            ? <iframe className="absolute inset-0 w-full h-full" src={YT_EMBED + '?autoplay=1&rel=0'} title={YT_TITLE} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
            : <button type="button" data-video-play onClick={() => { Sound.stopVoice(); setOn(true); }} className="absolute inset-0 w-full h-full flex flex-col items-center justify-center gap-2 bg-[radial-gradient(circle,#4a1a3a,#0a0510)] hover:brightness-125">
                <span className="w-16 h-12 rounded-xl bg-red-600 flex items-center justify-center text-3xl shadow-[0_0_0_3px_#000]">▶</span>
                <span className="font-pixel text-xl">Xem MV “I Do” – 911</span>
              </button>}
        </div>
        <a href={YT_LINK} target="_blank" rel="noopener noreferrer" data-yt-link className="inline-flex items-center min-h-[44px] mt-2 px-3 font-pixel text-lg bg-rose-600 text-white border-4 border-slate-900">Mở trên YouTube ↗</a>
        <span className="text-xs text-slate-400 ml-2">Video không hiện? Bấm nút này để xem trên YouTube.</span>
      </div>
    </div>
  );
}

/* ========================= VẼ PIXEL ========================= */
const W = 320, H = 180, FLOOR = 132, K = 2;   // khung logic 320x180, canvas thật gấp K lần
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = hx(a), y = hx(b); return '#' + x.map((v, i) => ('0' + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2)).join(''); };
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };

function pen(g) {
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const P = (x, y, c) => R(x, y, 1, 1, c);
  const disc = (cx, cy, rx, ry, c) => { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.01)))); R(cx - w, cy + y, w * 2 + 1, 1, c); } };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (;;) { P(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  };
  const pats = {};
  const dither = (a, b) => {
    if (pats[a + b]) return pats[a + b];
    const t = document.createElement('canvas'); t.width = t.height = 2; const q = t.getContext('2d');
    q.fillStyle = a; q.fillRect(0, 0, 2, 2); q.fillStyle = b; q.fillRect(0, 0, 1, 1); q.fillRect(1, 1, 1, 1);
    return (pats[a + b] = g.createPattern(t, 'repeat'));
  };
  const sky = (y0, y1, a, b) => {
    const n = 8, h = (y1 - y0) / n;
    for (let i = 0; i < n; i++) {
      const c = mix(a, b, i / (n - 1)), y = y0 + i * h; R(0, y, W, h + 1, c);
      if (i) { g.fillStyle = dither(mix(a, b, (i - 1) / (n - 1)), c); g.fillRect(0, Math.round(y), W, 2); }
    }
  };
  return { g, R, P, disc, line, sky, dither };
}

/* Vẽ ảnh người dùng: phủ kín khung (cover) hoặc đặt theo tâm dưới (contain), giữ nét pixel */
function cover(g, img, x, y, w, h) {
  const r = Math.max(w / img.width, h / img.height), sw = w / r, sh = h / r;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
  g.imageSmoothingEnabled = false;
}
function contain(g, img, cx, by, maxW, maxH) {
  const r = Math.min(maxW / img.width, maxH / img.height), w = img.width * r, h = img.height * r;
  g.imageSmoothingEnabled = true; g.drawImage(img, cx - w / 2, by - h, w, h); g.imageSmoothingEnabled = false;
}
/* Sprite: đáy giữa tại (x, by), cao h; flip < 0: lật ngang; breathe: thở nhẹ */
function sprite(g, im, x, by, h, flip = 1, rot = 0, breathe = 0) {
  if (!im || !im.complete || !im.naturalWidth) return;
  const w = im.naturalWidth * h / im.naturalHeight, sy = 1 + breathe;
  g.save(); g.translate(x, by); g.rotate(rot); g.scale(flip, 1);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, -w / 2, -h * sy, w, h * sy);
  g.restore(); g.imageSmoothingEnabled = false;
}
/* Người vẽ sẵn dáng sải bước nhìn ngang: thân trên nhún, phần dưới hông lắc nghiêng theo nhịp bước (như walker bài 3) */
function walkerSprite(g, im, x, by, h, t, walking, hip = 0.58, ph0 = 0) {
  if (!im || !im.complete || !im.naturalWidth) return;
  const w = im.naturalWidth * h / im.naturalHeight, W0 = im.naturalWidth, H0 = im.naturalHeight, hs = H0 * hip, hd = h * hip;
  const ph = walking && !reduceMotion ? t / 150 + ph0 : 0, bob = walking ? Math.abs(Math.sin(ph)) * 1.2 : 0, sk = walking ? Math.sin(ph) * 0.14 : 0;
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.save(); g.translate(x, by - h + hd); g.transform(1, 0, sk, 1, 0, 0); g.drawImage(im, 0, hs, W0, H0 - hs, -w / 2, 0, w, h - hd); g.restore();
  g.drawImage(im, 0, 0, W0, hs + 1, x - w / 2, by - h - bob, w, hd + 1);
  g.restore(); g.imageSmoothingEnabled = false;
}
function glow(g, x, y, r, c, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
function softClouds(g, t, ys, a = 0.3) {
  ys.forEach((y, i) => { const x = ((i * 157 + (reduceMotion ? 0 : t / 200)) % 440) - 60; g.save(); g.translate(x, y); g.scale(1, 0.32); glow(g, 0, 0, 34, '255,255,255', a); glow(g, 22, -10, 24, '255,255,255', a * 0.8); g.restore(); });
}

/* ========================= TRANH PIXEL BÀI 37 ========================= */
/* Vẽ một lần vào canvas phụ 320x180 rồi dùng lại */
const CACHE = {};
function cached(key, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const q = c.getContext('2d'); q.imageSmoothingEnabled = false; fn(pen(q)); return (CACHE[key] = c);
}
const BRIDE = { x: 96, by: 176, h: 122 };           // cô dâu đứng bên trái, trước cửa sổ (phòng chuẩn bị)
const BRIDE2 = { x: 104, by: 176, h: 116 };         // cô dâu ở lễ đường, đứng lệch trái để các ô báu vật không che váy
const SLOTS = [176, 212, 248, 284].map(x => ({ x, y: 156 }));   // 4 ô báu vật hàng dưới bên phải
const HAND = { x: 226, y: 10, w: 86, h: 92 };       // khung bàn tay sơn móng (cảnh lễ đường)
const NAILS = [[-0.008, 0.203, 0.072, 0.275], [0.22, 0.05, 0.312, 0.141], [0.428, -0.005, 0.524, 0.082], [0.68, 0.05, 0.772, 0.134], [0.904, 0.374, 1.008, 0.46]];   // hộp 5 móng tay trên ảnh hand.png (tỉ lệ 0..1), trái → phải

/* --- Phòng chuẩn bị cô dâu (dự phòng khi không có ảnh) --- */
function drawRoom(p) {
  const { R, disc } = p;
  R(0, 0, W, 120, '#f8e4e0'); for (let x = 0; x < W; x += 16) R(x, 0, 2, 120, '#f0d4d0');
  R(30, 14, 90, 80, '#cfe8f8'); R(30, 14, 90, 4, '#fff'); R(74, 14, 3, 80, '#fff'); R(30, 52, 90, 3, '#fff');
  R(20, 10, 14, 92, '#fffaf4'); R(116, 10, 14, 92, '#fffaf4');
  R(176, 70, 90, 8, '#e8d0b0'); R(180, 78, 6, 40, '#c8a888'); R(256, 78, 6, 40, '#c8a888');
  disc(221, 46, 20, 22, '#d8b070'); disc(221, 46, 17, 19, '#e8f4fc');
  disc(196, 62, 8, 6, '#f8a0b8'); disc(190, 60, 4, 4, '#fff'); R(196, 62, 2, 8, '#4a8a4a');
  R(0, 120, W, 60, '#c89868'); for (let y = 124; y < 180; y += 8) R(0, y, W, 1, '#b88858');
}
function roomBg(p, I) { if (I.bridalRoomBg) cover(p.g, I.bridalRoomBg, 0, 0, W, H); else p.g.drawImage(cached('room', drawRoom), 0, 0); }
/* --- Lễ đường cưới sân vườn (dự phòng) --- */
function drawGarden(p) {
  const { R, disc } = p;
  p.sky(0, 100, '#7ac0f0', '#e8f6ff');
  R(0, 92, W, 88, '#7ac04a'); for (let y = 96; y < 180; y += 6) for (let x = (y % 12 ? 0 : 5); x < W; x += 10) R(x, y, 2, 2, '#6aac3a');
  R(140, 96, 40, 84, '#f4ecec');
  for (let k = 0; k < 4; k++) { [60, 92, 228, 260].forEach(x => { R(x, 104 + k * 16, 22, 4, '#fff'); R(x + 2, 108 + k * 16, 2, 8, '#ddd'); R(x + 18, 108 + k * 16, 2, 8, '#ddd'); }); }
  R(128, 30, 6, 70, '#fff'); R(186, 30, 6, 70, '#fff'); for (let a = 0; a <= 20; a++) { const t = a / 20 * Math.PI, x = 160 - Math.cos(t) * 29, y = 34 - Math.sin(t) * 22; disc(x, y, 5, 4, a % 3 ? '#f8b8c8' : '#fff'); }
  [20, 300].forEach(x => disc(x, 70, 22, 26, '#3a8a3a'));
}
function gardenBg(p, I) { if (I.weddingGardenBg) cover(p.g, I.weddingGardenBg, 0, 0, W, H); else p.g.drawImage(cached('garden', drawGarden), 0, 0); }
/* --- Cô dâu (dự phòng): váy trắng, khăn voan, bó hoa --- */
function drawBride(g, x, by, h) {
  const s = h / 60, R = (a, b, w, hh, c) => { g.fillStyle = c; g.fillRect(Math.round(x + a * s), Math.round(by + b * s), Math.ceil(w * s), Math.ceil(hh * s)); };
  R(-12, -30, 24, 30, '#fafaff'); R(-10, -34, 20, 6, '#fafaff'); R(-8, -40, 16, 8, '#fafaff');
  R(-4, -30, 8, 4, '#f8b8c8'); R(-5, -32, 3, 3, '#e8507a'); R(2, -32, 3, 3, '#e8507a'); R(-1, -26, 2, 4, '#4a8a4a');
  R(-6, -44, 3, 10, '#f2c8a0'); R(3, -44, 3, 10, '#f2c8a0');
  R(-5, -54, 10, 10, '#f2c8a0'); R(-6, -56, 12, 4, '#6a3a1a'); R(-7, -54, 3, 10, '#6a3a1a'); R(4, -54, 3, 10, '#6a3a1a');
  g.globalAlpha = 0.5; R(-9, -57, 18, 24, '#ffffff'); g.globalAlpha = 1; R(-4, -58, 8, 2, '#f0e0a0');
  R(-3, -50, 2, 2, '#222'); R(1, -50, 2, 2, '#222'); R(-2, -46, 4, 1, '#d85a6a');
}
/* Cô dâu mặc định là tranh vẽ khổ lớn: cảnh mở đầu thấy trọn váy, các cảnh sau đứng gần (phần váy dưới nằm ngoài khung).
   mood: 'happy' / 'wow' → bong bóng cô dâu tí hon cười vẫy tay / ngạc nhiên. Giáo viên thay ảnh riêng thì đứng như cũ (x, by, h). */
function brideS(g, I, x, by, h, t, mood, near) {
  const breathe = reduceMotion ? 0 : Math.sin(t / 700) * (near ? 0.004 : 0.006), im = I.bridePortrait, hop = mood === 'happy' && !reduceMotion ? Math.abs(Math.sin(t / 170)) * 3 : 0;
  if (!im) { drawBride(g, x, by, h); return; }
  if (!isDef(im, 'bridePortrait')) { sprite(g, im, x, by - hop, h, 1, 0, breathe); return; }
  if (near) sprite(g, im, x - 36, 250 - hop, 222, 1, 0, breathe); else sprite(g, im, x - 20, 177, 160, 1, 0, breathe);
  const m = mood && SPR[mood]; if (!near || !m || !m.naturalWidth) return;
  const cx = x + 54, cy = 58, r = 19, k = m.naturalWidth / 136;
  g.save(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, r + 2, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx - r + 1, cy + 6); g.lineTo(cx - r - 9, cy + 13); g.lineTo(cx - r + 9, cy + 15); g.fill();
  g.fillStyle = mood === 'happy' ? '#ffd9e6' : '#d9ecff'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.clip(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(m, 14 * k, 0, 108 * k, 108 * k, cx - r, cy - r + 1 - hop * 0.6, r * 2, r * 2); g.restore(); g.imageSmoothingEnabled = false;
}
/* --- 4 báu vật: ảnh là dải ngang 4 ô bằng nhau (Old, New, Borrowed, Blue); thiếu ảnh thì tự vẽ --- */
function drawItem(g, k, cx, cy, s) {
  const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(cx + a * s), Math.round(cy + b * s), Math.ceil(w * s), Math.ceil(h * s)); };
  if (k === 0) { for (let i = 0; i < 11; i++) { const a = Math.PI * (0.15 + 0.7 * i / 10); R(Math.cos(a) * -8 - 1, Math.sin(a) * 8 - 4, 3, 3, '#fff8ec'); } R(-2, 4, 4, 4, '#e8c050'); }
  else if (k === 1) { R(-9, 0, 9, 4, '#fafaff'); R(-9, -3, 4, 3, '#fafaff'); R(-1, 1, 1, 5, '#ddd'); R(1, 2, 9, 4, '#fafaff'); R(1, -1, 4, 3, '#fafaff'); R(9, 3, 1, 5, '#ddd'); }
  else if (k === 2) { R(-9, -6, 12, 4, '#c870c8'); R(-7, -2, 4, 9, '#c870c8'); R(-3, -2, 3, 7, '#a850a8'); g.strokeStyle = '#e8c050'; g.lineWidth = s; g.beginPath(); g.arc(cx + 6 * s, cy + 2 * s, 3.5 * s, 0, 7); g.stroke(); R(5, -3, 2, 2, '#bfe8ff'); }
  else { R(-3, -8, 6, 4, '#333'); R(-5, -4, 10, 11, '#8ad0f8'); R(-4, -3, 2, 8, '#c8ecff'); }
}
function itemS(g, I, k, cx, cy, size) {
  const im = I.luckyItemsSprite;
  if (im) {
    const cw = im.naturalWidth / 4, ch = im.naturalHeight, r = Math.min(size / cw, size / ch);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(im, k * cw, 0, cw, ch, cx - cw * r / 2, cy - ch * r / 2, cw * r, ch * r); g.imageSmoothingEnabled = false;
  } else drawItem(g, k, cx, cy, size / 22);
}
function sparkles(g, t, x, y, r, n = 6) {
  if (reduceMotion) return;
  for (let k = 0; k < n; k++) {
    const a = t / 500 + k * (6.283 / n), d = r * (0.6 + 0.4 * Math.sin(t / 300 + k)), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, z = 1 + (Math.sin(t / 150 + k * 2) + 1);
    g.fillStyle = k % 2 ? '#fff6c0' : '#ffffff'; g.fillRect(Math.round(px - z / 2), Math.round(py), Math.round(z), 1); g.fillRect(Math.round(px), Math.round(py - z / 2), 1, Math.round(z));
  }
}
/* --- Bàn tay cô dâu sơn móng xanh nhạt (luôn tự vẽ) --- */
function drawHand(g, t, prog) {
  const { x, y, w, h } = HAND;
  g.fillStyle = 'rgba(255,248,250,.92)'; g.fillRect(x, y, w, h); g.fillStyle = '#e8a0b8'; g.fillRect(x, y, w, 2); g.fillRect(x, y + h - 2, w, 2); g.fillRect(x, y, 2, h); g.fillRect(x + w - 2, y, 2, h);
  if (ready('hand') && ready('nails')) {   // ảnh Gemini: bàn tay + lớp móng xanh, sơn lần lượt từng móng (trái → phải)
    const hh = h - 8, hw = SPR.hand.naturalWidth * hh / SPR.hand.naturalHeight, hx0 = x + (w - hw) / 2, hy0 = y + 6;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(SPR.hand, hx0, hy0, hw, hh);
    NAILS.forEach(([a, b, c, d], k) => {
      const q = Math.max(0, Math.min(1, prog * 5 - k)); if (q <= 0) return;
      g.save(); g.beginPath(); g.rect(hx0 + a * hw - 1, hy0 + b * hh - 1, (c - a) * hw + 2, (d - b) * hh + 2); g.clip();
      g.globalAlpha = q; g.drawImage(SPR.nails, hx0, hy0, hw, hh); g.restore();
      if (q < 1) { const nx = hx0 + (a + c) / 2 * hw, ny = hy0 + b * hh; g.fillStyle = '#5ab8e8'; g.fillRect(Math.round(nx) - 1, Math.round(ny) - 7, 2, 7); g.fillStyle = '#3a3a4a'; g.fillRect(Math.round(nx) - 1, Math.round(ny) - 12, 2, 5); }   // cọ sơn
    });
    g.imageSmoothingEnabled = false;
    if (prog >= 1) sparkles(g, t, x + w / 2, y + 20, 26, 8);
    return;
  }
  const sk = '#f2c8a0', sd = '#d8a878', bx = x + 22, byy = y + 40;
  g.fillStyle = sk; g.fillRect(bx, byy, 40, 30); g.fillStyle = sd; g.fillRect(bx, byy + 28, 40, 2);
  const F = [[bx + 1, 26], [bx + 11, 32], [bx + 21, 30], [bx + 31, 24]];   // ngón tay: x, chiều cao
  F.forEach(([fx, fh], k) => {
    g.fillStyle = sk; g.fillRect(fx, byy - fh, 8, fh + 2); g.fillStyle = sd; g.fillRect(fx + 7, byy - fh + 2, 1, fh);
    const q = Math.max(0, Math.min(1, prog * 5 - k)), c = mix('#f4b8c8', '#8ad8f8', q);
    g.fillStyle = c; g.fillRect(fx + 1, byy - fh + 1, 6, 7); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(fx + 2, byy - fh + 2, 1, 3);
    if (q > 0 && q < 1) { g.fillStyle = '#5ab8e8'; g.fillRect(fx + 3, byy - fh - 6, 2, 6); }   // cọ sơn
  });
  g.fillStyle = sk; g.fillRect(bx - 10, byy + 6, 12, 8); const tq = Math.max(0, Math.min(1, prog * 5 - 4));
  g.fillStyle = mix('#f4b8c8', '#8ad8f8', tq); g.fillRect(bx - 10, byy + 7, 5, 6);
  if (prog >= 1) sparkles(g, t, bx + 20, byy - 14, 22, 8);
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  t1: { who: 'Wedding day', v: 'v1', en: 'In America, most [brides] follow an [old saying] from England about what to wear or [carry] on the wedding day: “Something old, something new, something [borrowed], something blue.”', vi: 'Ở Mỹ, hầu hết [cô dâu] làm theo một [câu nói xưa] của nước Anh về những thứ nên mặc hoặc [mang theo] trong ngày cưới: “Một món cũ, một món mới, một món [đi mượn], một món màu xanh.”' },
  go: { who: 'Wedding day', v: 'n0', en: "It's the wedding morning! Let's prepare the bride!", vi: 'Sáng ngày cưới rồi! Cùng chuẩn bị cho cô dâu nào!' },
  q1: { who: 'Something old', v: 'n1', en: 'Why does a bride wear [something old]?', vi: 'Vì sao cô dâu mang [một món đồ cũ]?' },
  w1: { who: 'Gợi ý', v: 'w1', en: 'Not to show off! Something old helps her [remember her family and the past].', vi: 'Không phải để khoe của! Đồ cũ giúp cô dâu [nhớ gia đình và quá khứ].' },
  a1: { who: 'Something old', v: 'v2', en: 'A bride wears something old to remember her family and the past. Some brides wear their mother’s wedding dress or her [jewellery].', vi: 'Cô dâu mang đồ cũ để nhớ gia đình và quá khứ. Một số cô dâu mặc váy cưới của mẹ hoặc đeo [trang sức] của mẹ.' },
  q2: { who: 'Something new', v: 'n2', en: 'What is often the [something new]?', vi: '[Món đồ mới] thường là gì?' },
  w2: { who: 'Gợi ý', v: 'w2', en: 'An old hat is not new! It is often [a pair of new shoes].', vi: 'Chiếc mũ cũ đâu phải đồ mới! Thường là [một đôi giày mới].' },
  a2: { who: 'Something new', v: 'v3', en: 'Something new brings [good luck] and hope for a [happy future] with her husband. It may be the dress, but often it is a pair of new shoes.', vi: 'Đồ mới mang lại [may mắn] và hy vọng về [tương lai hạnh phúc] bên chồng. Có thể là chiếc váy, nhưng thường là một đôi giày mới.' },
  q3: { who: 'Something borrowed', v: 'n3', en: 'Which one is [something borrowed]?', vi: 'Món nào là [đồ đi mượn]?' },
  w3: { who: 'Gợi ý', v: 'w3', en: 'No! Something borrowed comes from a friend — like a friend’s [scarf] or ring.', vi: 'Không phải! Đồ đi mượn là của bạn bè — như [khăn quàng] hay nhẫn của bạn.' },
  a3: { who: 'Something borrowed', v: 'v4', en: 'Something borrowed, such as a friend’s [scarf] or ring, shows that the bride has friends and family who want to help her.', vi: 'Đồ đi mượn, như [khăn quàng] hay nhẫn của bạn, cho thấy cô dâu có bạn bè và gia đình muốn giúp đỡ mình.' },
  hold: { who: 'Something blue', v: 'n4', en: 'Hold the button to paint the bride’s nails [light blue]!', vi: 'Nhấn giữ nút để sơn móng tay cô dâu màu [xanh nhạt]!' },
  a4: { who: 'Something blue', v: 'v5', en: 'Something blue is a [sign of trust] between the [couple]. Today, some brides paint their nails light blue to follow this tradition.', vi: 'Đồ màu xanh là [dấu hiệu của sự tin tưởng] giữa [cặp đôi]. Ngày nay, một số cô dâu sơn móng tay xanh nhạt để theo truyền thống này.' },
  fin: { who: 'Wedding day', v: 'n5', en: 'Now the bride has all [four lucky things]! Let’s watch the song “I Do”!', vi: 'Giờ cô dâu đã có đủ [4 món đồ may mắn]! Cùng xem bài hát “I Do” nào!' }
};
const plainText = s => s.replace(/[[\]]/g, '');
// Các bước chọn: món k, câu hỏi, đáp án đúng, đáp án sai, nhãn mở khoá
const PICK = {
  old: { k: 0, q: 'q1', no: 'w1', yes: 'a1', ok: 'REMEMBER FAMILY & THE PAST', bad: 'SHOW OFF WEALTH', ask: '💍 Why does a bride wear something old?', tag: '💍 Something old: family & the past' },
  new: { k: 1, q: 'q2', no: 'w2', yes: 'a2', ok: 'A PAIR OF NEW SHOES', bad: 'AN OLD HAT', ask: '👠 What is often “something new”?', tag: '🍀 Good luck & hope for a happy future!' },
  borrow: { k: 2, q: 'q3', no: 'w3', yes: 'a3', ok: 'FRIEND’S SCARF OR RING', bad: 'A NEW DRESS FROM A SHOP', ask: '🧣 Which one is “something borrowed”?', tag: '🤝 Friends & family want to help her!' }
};

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', okT: [], wrongT: 0, prog: 0, holding: false, doneT: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [step, setStep] = useState('old');      // old → new → done1 | borrow → blue → done2
  const [locked, setLocked] = useState(false);  // vừa chọn đúng, đang đọc câu trong bài
  const [tags, setTags] = useState([]);         // nhãn đã mở khoá (chỉ số món)
  const [wrong, setWrong] = useState('');
  const [pct, setPct] = useState(0);
  const [mv, setMv] = useState(false);   // khung xem MV YouTube ở cảnh cuối

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const timers = useRef([]);
  const later = (ms, fn) => { timers.current.push(setTimeout(fn, ms)); };
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const say = useCallback(s => { if (Nghe.cho(() => say(s))) return; Nghe.moi(started, () => say(s)); setSub(s); if (started.current && s.v) Sound.voice(s.v, plainText(s.en)); }, []);
  const [sub, setSub] = useState(SUBS.t1);
  const chain = (list, done) => Nghe.chain(list, say, done, id => timers.current.push(id), started, () => { clearLater(); chain(list, done); });   // câu trước đọc hết mới sang câu sau
  const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); clearLater(); setMv(false); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const g = G.current;
    clearLater();
    if (scene === 'title') chain([SUBS.t1, SUBS.go]);
    if (scene === 'room') { g.okT = []; setTags([]); setStep('old'); setLocked(false); setWrong(''); chain([SUBS.q1]); }
    if (scene === 'garden') { g.prog = 0; g.holding = false; g.doneT = 0; setPct(0); setStep('borrow'); setLocked(false); setWrong(''); setTags(t => t.filter(k => k < 2)); chain([SUBS.q3]); }
    if (scene === 'finish') { saveProgress({ story: 1 }); Sound.play('weddingBells'); chain([SUBS.fin]); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); Sound.stopLoop(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, brush = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (g.scene === 'garden' && g.holding && g.prog < 1) {
        g.prog = Math.min(1, g.prog + dt / 5000);
        brush += dt; if (brush > 260) { brush = 0; Sound.play('brush'); }
        const v = Math.floor(g.prog * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.prog);
        if (g.prog >= 1) { g.holding = false; g.doneT = now; g.okT[3] = now; Sound.play('unlock'); later(350, () => Sound.play('sparkle')); setStep('done2'); setTags(t => [...t, 3]); later(600, () => say(SUBS.a4)); }
      }
      if (g.prog === 0) lastPct = -1;
      const sh = g.wrongT && now - g.wrongT < 400 && !reduceMotion ? Math.round(Math.sin((now - g.wrongT) / 30) * 3) : 0;

      const okAt = Math.max(0, ...g.okT.map(v => v || 0)), mood = g.wrongT > okAt && now - g.wrongT < 1800 ? 'wow' : okAt && now - okAt < 3200 ? 'happy' : '';

      if (g.scene === 'title') {
        roomBg(p, I);
        glow(ctx, 60, 44, 60, '255,250,220', 0.25 + (reduceMotion ? 0 : Math.sin(now / 900) * 0.06));
        glow(ctx, BRIDE.x, BRIDE.by - 70, 56, '255,230,240', 0.35);
        brideS(ctx, I, BRIDE.x, BRIDE.by, BRIDE.h, now);
        sparkles(ctx, now, BRIDE.x, BRIDE.by - 80, 40, 6);
      } else if (g.scene === 'room' || g.scene === 'garden') {
        if (g.scene === 'room') { roomBg(p, I); brideS(ctx, I, BRIDE.x + sh, BRIDE.by, BRIDE.h, now, mood, true); }
        else {
          gardenBg(p, I); if (!reduceMotion) for (let k = 0; k < 10; k++) { const q = ((now / 3000) + k / 10) % 1; ctx.fillStyle = k % 2 ? '#ffd0e0' : '#ffffff'; ctx.fillRect(Math.round((k * 37 + Math.sin(now / 700 + k) * 8) % W), Math.round(q * H), 2, 2); }   // cánh hoa bay
          brideS(ctx, I, BRIDE2.x + sh, BRIDE2.by, BRIDE2.h, now, mood, true);
          if (g.okT[2]) { const a = Math.min(1, (now - g.okT[2]) / 600); itemS(ctx, I, 2, BRIDE2.x + 12, 108 - (1 - a) * 20, 24); }
          drawHand(ctx, now, g.prog);
        }
        // 4 ô báu vật ở đáy tranh
        for (let k = 0; k < 4; k++) {
          const s = SLOTS[k], on = g.okT[k];
          ctx.fillStyle = on ? 'rgba(255,230,120,.92)' : 'rgba(30,20,40,.6)'; ctx.fillRect(s.x - 15, s.y - 15, 30, 30);
          ctx.fillStyle = on ? '#b8860b' : '#888'; ctx.fillRect(s.x - 15, s.y + 13, 30, 2);
          if (on) { const a = Math.min(1, (now - on) / 500); if (a < 1) glow(ctx, s.x, s.y, 30, '255,240,150', 0.8 * (1 - a)); itemS(ctx, I, k, s.x, s.y - (1 - a) * 6, 24); if (now - on < 2500) sparkles(ctx, now, s.x, s.y, 18, 5); }
          else { ctx.globalAlpha = 0.35; itemS(ctx, I, k, s.x, s.y, 20); ctx.globalAlpha = 1; ctx.fillStyle = '#ffd040'; ctx.fillRect(s.x - 3, s.y - 2, 6, 5); ctx.fillRect(s.x - 2, s.y - 5, 1, 3); ctx.fillRect(s.x + 1, s.y - 5, 1, 3); ctx.fillRect(s.x - 2, s.y - 6, 4, 1); }
        }
      } else if (g.scene === 'finish') {
        gardenBg(p, I); ctx.fillStyle = 'rgba(30,10,30,.5)'; ctx.fillRect(0, 0, W, H);
        if (!reduceMotion) for (let k = 0; k < 18; k++) { const q = ((now / 2600) + k / 18) % 1; ctx.fillStyle = ['#ffd0e0', '#ffffff', '#8ad8f8', '#ffd040'][k % 4]; ctx.fillRect(Math.round((k * 41 + Math.sin(now / 600 + k) * 6) % W), Math.round(q * H), 2, 2); }
      }
      if (g.fade > 0) {
        g.fade += dt / 320;
        if (g.next && g.fade >= 1) { g.scene = g.next; setScene(g.next); g.next = null; g.fade = 1; }
        const q = Math.max(0, Math.min(1, g.next ? g.fade : 2 - g.fade));
        ctx.fillStyle = '#07060f';
        for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) if (hash(x >> 3, y >> 3) < q) ctx.fillRect(x, y, 8, 8);
        if (!g.next && g.fade >= 2) g.fade = 0;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const touch = () => { started.current = true; Sound.unlock(); };
  const holdDown = e => {
    const g = G.current; if (g.prog >= 1) return; e.preventDefault();
    touch(); g.holding = true;
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const pick = ok => {
    touch(); const P = PICK[step]; if (!P || locked) return; clearLater();
    if (!ok) { G.current.wrongT = performance.now(); setWrong(P.bad); Sound.play('wrong'); say(SUBS[P.no]); return; }
    G.current.okT[P.k] = performance.now(); setWrong(''); setLocked(true); setTags(t => [...t, P.k]); Sound.play('correct'); later(250, () => Sound.play('sparkle'));
    const nx = { old: 'new', new: 'done1', borrow: 'blue' }[step];
    chain([SUBS[P.yes]], () => { setLocked(false); setStep(nx); if (nx === 'new') say(SUBS.q2); if (nx === 'blue') say(SUBS.hold); });
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-rose-900 text-white shadow-[inset_-3px_-3px_0_#4a0a2a,inset_3px_3px_0_#c86a8a,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const P = PICK[step];
  const opts = P ? (P.k % 2 ? [[P.bad, false], [P.ok, true]] : [[P.ok, true], [P.bad, false]]) : [];
  const lastTag = tags.length ? tags[tags.length - 1] : -1;
  const TAGS = ['💍 Something old: family & the past', '🍀 Good luck & hope for a happy future!', '🤝 Friends & family want to help her!', '💙 A sign of trust between the couple!'];

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} data-step={step} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: chuẩn bị 4 món đồ may mắn cho cô dâu" />
        {scene === 'title' && <div className="absolute left-[38%] right-[3%] top-[6%] bg-black/60 border-4 border-pink-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-pink-200 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(4.4vw, 34px)' }}>SOMETHING OLD,<br />SOMETHING NEW</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.4vw, 17px)' }} lang="en">Most brides in America follow an old saying from England 💐</p>
        </div>}
        {scene === 'title' && <div className="absolute right-[3%] bottom-[5%] flex flex-wrap justify-end gap-1 max-w-[58%] pointer-events-none font-pixel leading-none" data-facts style={{ fontSize: 'min(2.5vw, 17px)' }} lang="en">
          {['💍 Something old', '👠 Something new', '🧣 Something borrowed', '💙 Something blue'].map(s => <span key={s} className="bg-black/70 text-white border-2 border-white px-2 py-0.5 w-max">{s}</span>)}
        </div>}
        {(scene === 'room' || scene === 'garden') && P && !locked && <p className={`${okTag} left-[3%] top-[4%] bg-white max-w-[66%]`} data-ask style={{ fontSize: 'min(3vw, 21px)' }} lang="en">{P.ask}</p>}
        {(scene === 'room' || scene === 'garden') && lastTag >= 0 && (locked || step === 'done1' || step === 'done2' || (scene === 'garden' && step === 'blue')) && (scene === 'room' ? lastTag < 2 : lastTag >= 2) &&
          <p className={`${okTag} left-[3%] top-[4%] max-w-[66%]`} data-tag={lastTag} style={{ fontSize: 'min(3vw, 21px)' }} lang="en">{TAGS[lastTag]}</p>}
        {scene === 'garden' && (step === 'blue' || step === 'done2') && <p className="absolute font-pixel text-sky-900 bg-sky-100 border-2 border-sky-700 px-1 pointer-events-none leading-none" data-blue={pct} style={{ right: '4%', top: '58%', fontSize: 'min(2.4vw, 17px)' }} lang="en">💅 LIGHT BLUE · {step === 'done2' ? 100 : pct}%</p>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[4%] top-[4%] bg-[#fffaf0] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-2 py-1 pointer-events-none font-pixel" data-board>
            <p className="text-center leading-none text-rose-800" style={{ fontSize: 'min(3.8vw, 28px)' }}>💐 4 LUCKY THINGS FOR THE BRIDE</p>
            <ul className="grid grid-cols-2 gap-x-2 gap-y-[0.6vw] sm:gap-y-1 mt-1" style={{ fontSize: 'min(2.6vw, 18px)' }}>
              {ITEMS.map(it => <li key={it.en} className="leading-tight text-slate-900 border-l-4 border-yellow-400 pl-1">{it.icon} <b lang="en">{it.en}</b>: <span className="text-rose-700" lang="en">{it.mean}</span><br /><span className="text-slate-600">{it.vi}</span></li>)}
            </ul>
          </div>)}
        {scene === 'finish' && mv && <div className="absolute inset-0 bg-black z-10" data-mv>
          <iframe className="absolute inset-0 w-full h-full" src={YT_EMBED + '?autoplay=1&rel=0'} title={YT_TITLE} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        </div>}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-pink-300 leading-none mb-1 flex-1">{sub.who}</p>
          {sub.v && <button type="button" onClick={() => { touch(); Sound.voice(sub.v, plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>}
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-pink-100 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => { Sound.play('weddingBells'); go('room'); })}>PREPARE THE BRIDE 💐</button>}
          {(scene === 'room' || scene === 'garden') && P && !locked && opts.map(([label, ok]) =>
            <button key={label} className={`${plain} ${wrong === label ? 'ring-4 ring-rose-400' : ''}`} data-ok={ok ? 1 : 0} onClick={() => pick(ok)}>{label}</button>)}
          {scene === 'room' && step === 'done1' && <button className={gold} onClick={click(() => go('garden'))}>TO THE WEDDING GARDEN 💒 ▶</button>}
          {scene === 'garden' && step === 'blue' && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để sơn móng tay xanh nhạt">
              <span className="relative">HOLD TO PAINT NAILS LIGHT BLUE 💅 · {pct}%</span>
            </button>)}
          {scene === 'garden' && step === 'done2' && <button className={gold} onClick={click(() => go('finish'))}>FINISH ▶</button>}
          {scene === 'finish' && <button className={plain} data-mv-btn onClick={() => { touch(); clearLater(); Sound.stopVoice(); setMv(m => !m); }}>{mv ? '✕ ĐÓNG VIDEO' : '🎵 XEM MV “I DO” (911)'}</button>}
          {scene === 'finish' && <button className={gold} onClick={click(onLesson)}>VÀO GAME BÀI HỌC ▶</button>}
        </div>
      </section>
    </div>
  );
}

/* ========================= Cài đặt ảnh (Modal) ========================= */
function AssetModal({ assets, setAssets, errors, onClose }) {
  const [urls, setUrls] = useState({});
  const [note, setNote] = useState('');
  const boxRef = useRef(null);
  useEffect(() => {
    const k = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k); boxRef.current && boxRef.current.focus();
    return () => document.removeEventListener('keydown', k);
  }, [onClose]);
  const fromFile = (key, file) => {
    if (!file) return;
    if (!/^image\/(png|jpe?g)$/.test(file.type)) { setNote('Chỉ nhận ảnh PNG hoặc JPG.'); return; }
    if (file.size > 5 * 1024 * 1024) { setNote('Ảnh lớn hơn 5 MB, hãy chọn ảnh nhỏ hơn.'); return; }
    const r = new FileReader();
    r.onload = () => { setAssets(a => ({ ...a, [key]: String(r.result) })); setNote(''); Sound.play('pop'); };
    r.onerror = () => setNote('Không đọc được file ảnh.');
    r.readAsDataURL(file);
  };
  const fromUrl = key => {
    const u = String(urls[key] || '').trim();
    if (!/^https?:\/\/\S+$/i.test(u) && !/^data:image\/(png|jpe?g);base64,/i.test(u)) { setNote('Link ảnh phải bắt đầu bằng http:// hoặc https://'); return; }
    setAssets(a => ({ ...a, [key]: u })); setNote(''); Sound.play('pop');
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/75 grid place-items-center p-3" onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={boxRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Cài đặt ảnh"
        className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto bg-slate-900 border-4 border-white shadow-[8px_8px_0_#000] p-4 outline-none">
        <div className="flex items-center gap-2">
          <h2 className="font-pixel text-3xl text-yellow-300 flex-1">🖼️ Cài đặt ảnh</h2>
          <button type="button" onClick={onClose} className="min-w-[44px] min-h-[44px] font-pixel text-2xl bg-slate-700" aria-label="Đóng">✕</button>
        </div>
        <p className="text-sm text-slate-300 mt-1">Chọn ảnh PNG/JPG từ máy hoặc dán link ảnh. Ảnh chỉ dùng tạm trong lần mở trang này (tải lại trang là về ảnh mặc định).</p>
        {note && <p className="mt-2 text-rose-300" role="alert">{note}</p>}
        <div className="grid gap-3 mt-3 sm:grid-cols-2">
          {Object.keys(DEFAULT_ASSETS).map(key => (
            <div key={key} className="border-4 border-slate-600 p-2" data-asset={key}>
              <p className="font-pixel text-xl text-white">{ASSET_INFO[key].name}</p>
              <p className="text-xs text-slate-400">{ASSET_INFO[key].hint} · <code>{key}</code></p>
              <div className="mt-2 h-24 bg-slate-950 grid place-items-center overflow-hidden">
                {assets[key] && !errors[key]
                  ? <img src={assets[key]} alt={ASSET_INFO[key].name} className="max-h-24 max-w-full pixelated" />
                  : <span className="text-sm text-slate-400">{errors[key] ? '⚠ Không tải được ảnh — đang dùng tranh pixel' : 'Đang dùng tranh pixel mặc định'}</span>}
              </div>
              <label className="mt-2 flex items-center justify-center min-h-[44px] bg-indigo-800 text-white font-pixel text-xl cursor-pointer">
                📁 Chọn file ảnh
                <input type="file" accept="image/png,image/jpeg" className="sr-only" onChange={e => fromFile(key, e.target.files && e.target.files[0])} />
              </label>
              <div className="flex gap-2 mt-2">
                <input type="url" inputMode="url" placeholder="Dán link ảnh https://..." value={urls[key] || ''} onChange={e => setUrls(u => ({ ...u, [key]: e.target.value }))}
                  className="flex-1 min-w-0 min-h-[44px] px-2 text-[16px] bg-slate-950 text-white border-2 border-slate-500 focus:border-yellow-300 outline-none" />
                <button type="button" onClick={() => fromUrl(key)} className="min-h-[44px] px-3 font-pixel text-xl bg-slate-700 text-white">Dùng</button>
              </div>
              {assets[key] && <button type="button" onClick={() => { setAssets(a => ({ ...a, [key]: DEFAULT_ASSETS[key] })); Sound.play('click'); }}
                className="mt-2 w-full min-h-[40px] font-pixel text-lg bg-slate-800 text-slate-200">↺ Dùng lại ảnh mặc định</button>}
            </div>))}
        </div>
        <div className="flex justify-end mt-4"><button type="button" onClick={onClose} className="font-pixel text-2xl min-h-[48px] px-6 bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]">XONG</button></div>
      </div>
    </div>
  );
}

/* ------------------------- Đọc cả bài: mp3 từng câu, câu đang đọc sáng lên ------------------------- */
function useReader(list) {
  const [cur, setCur] = useState(-1);
  const r = useRef({ a: null });
  const api = useRef(null);
  if (!api.current) {
    const halt = () => { if (r.current.a) { try { r.current.a.pause(); } catch (e) { /* bỏ qua */ } r.current.a = null; } };
    const stop = () => { halt(); setCur(-1); };
    const playAt = i => {
      halt();
      if (i >= list.length || Sound.muted) { setCur(-1); return; }
      Sound.stopVoice();
      const a = new Audio(list[i]); r.current.a = a; setCur(i);
      const next = () => { if (r.current.a === a) playAt(i + 1); };
      a.onended = next; a.onerror = next;
      const p = a.play(); if (p && p.catch) p.catch(() => { if (r.current.a === a) stop(); });
    };
    api.current = { stop, playAt };
  }
  useEffect(() => api.current.stop, []);
  return { cur, playing: cur >= 0, stop: api.current.stop, playAt: api.current.playAt };
}
function ReadBtn({ reader, scrollRef, idOf }) {
  useEffect(() => { // cuộn khung bài đọc theo câu đang đọc
    if (reader.cur < 0) return;
    const el = document.getElementById(idOf(reader.cur)), box = scrollRef.current;
    if (el && box) box.scrollTo({ top: Math.max(0, box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top - 60), behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [reader.cur, scrollRef, idOf]);
  return (
    <button type="button" data-read onClick={() => { Sound.unlock(); if (reader.playing) reader.stop(); else reader.playAt(0); }}
      className="font-pixel text-xl min-h-[44px] px-3 bg-sky-300 text-sky-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff] whitespace-nowrap"
      aria-pressed={reader.playing}>{reader.playing ? '⏹ Dừng đọc' : '▶ Nghe cả bài'}</button>
  );
}
const READING_CLS = 'bg-sky-300/40 outline outline-2 outline-sky-400 rounded';


/* ========================= PHẦN 2: GIẢI MÃ 4 BÁU VẬT NGÀY CƯỚI ========================= */
// Nguyên văn bài đọc, mỗi dòng một câu (dòng chứa bằng chứng được tô vàng). Dòng 0 là tiêu đề; đoạn 1 = dòng 1; đoạn 2 = dòng 2–8.
const SENTENCES = DECK ? DECK.sentences : [
  'SOMETHING OLD, SOMETHING NEW',
  'In America, most brides follow an old saying from England about what to wear or carry on the wedding day: “Something old, something new, something borrowed, something blue.”',
  'A bride wears something old to remember her family and the past.',
  'Some brides wear their mother’s wedding dress or her jewellery.',
  'Something new brings good luck and hope for a happy future with her husband.',
  'It may be the dress, but often it is a pair of new shoes.',
  'Something borrowed, such as a friend’s scarf or ring, shows that the bride has friends and family who want to help her.',
  'Something blue is a sign of trust between the couple.',
  'Today, some brides paint their nails light blue to follow this tradition.'
];
// 4 món đồ may mắn: tên, ý nghĩa, ví dụ, câu bằng chứng
const ITEMS = [
  { en: 'Something old', mean: 'Past / Family', vi: 'nhớ gia đình và quá khứ', ex: 'mother’s dress, jewellery', icon: '💍', s: [2, 3] },
  { en: 'Something new', mean: 'Good luck / Future', vi: 'may mắn, hy vọng tương lai hạnh phúc', ex: 'a pair of new shoes', icon: '👠', s: [4, 5] },
  { en: 'Something borrowed', mean: 'Help / Support', vi: 'bạn bè, gia đình muốn giúp đỡ cô dâu', ex: 'a friend’s scarf or ring', icon: '🧣', s: [6] },
  { en: 'Something blue', mean: 'Trust', vi: 'niềm tin giữa cô dâu và chú rể', ex: 'light blue nails', icon: '💅', s: [7, 8] }
];
const VOCAB = DECK ? DECK.vocab : {
  'brides': { type: 'n. (số nhiều)', vi: 'các cô dâu' },
  'old saying': { type: 'n. phr.', vi: 'câu nói xưa, câu tục ngữ' },
  'carry': { type: 'v.', vi: 'mang theo, cầm theo' },
  'jewellery': { type: 'n.', vi: 'đồ trang sức' },
  'good luck': { type: 'n. phr.', vi: 'sự may mắn' },
  'happy future': { type: 'n. phr.', vi: 'tương lai hạnh phúc' },
  'borrowed': { type: 'adj. / V-ed', vi: 'được mượn, đi mượn' },
  'scarf': { type: 'n.', vi: 'khăn quàng' },
  'sign of trust': { type: 'n. phr.', vi: 'dấu hiệu của sự tin tưởng' },
  'couple': { type: 'n.', vi: 'cặp đôi (cô dâu và chú rể)' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(brides|old saying|carry|jewellery|good luck|happy future|borrowed|scarf|sign of trust|couple)\b/gi;
const OPT4 = ['jewellery', 'shoes', 'borrowed', 'trust'];
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'The saying “Something old, something new, something borrowed, something blue” comes from England.', answer: 'True', ev: 1,
    explain: 'Đúng. Các cô dâu ở Mỹ làm theo một **câu nói xưa** (old saying) **from England** — có nguồn gốc từ nước Anh.' },
  { type: 'tf', q: 'Today, some brides paint their nails red to follow the “something blue” tradition.', answer: 'False', ev: 8,
    explain: 'Sai. Ngày nay một số cô dâu sơn móng tay màu **xanh nhạt** (light blue), không phải màu đỏ.' },
  { type: 'gap', q: 'Some brides wear their mother’s wedding dress or her ____ as “something old”.', options: OPT4, answer: 'jewellery', ev: 3,
    explain: '“Something old” có thể là váy cưới của mẹ hoặc **đồ trang sức** (jewellery) của mẹ.' },
  { type: 'gap', q: '“Something new” may be the dress, but it is often a pair of new ____.', options: OPT4, answer: 'shoes', ev: 5,
    explain: '**It may be the dress, but often it is a pair of new shoes** — món đồ mới thường là **một đôi giày mới**.' },
  { type: 'mc', q: 'What do “something old” and “something new” mean?', options: [
      'Old: remembering her family and the past; New: good luck and hope for a happy future.',
      'Old: showing that she is rich; New: a new house for the couple.',
      'Old: a sign of trust; New: help from her friends.',
      'Old: good luck; New: remembering her family.'],
    answer: 'Old: remembering her family and the past; New: good luck and hope for a happy future.', ev: [2, 4],
    explain: 'Đồ cũ giúp cô dâu **nhớ gia đình và quá khứ**; đồ mới mang lại **may mắn** (good luck) và hy vọng về **tương lai hạnh phúc** (happy future).' },
  { type: 'mc', q: 'What do “something borrowed” and “something blue” show?', options: [
      'Borrowed: friends and family want to help her; Blue: trust between the couple.',
      'Borrowed: she has no money; Blue: she likes the sea.',
      'Borrowed: good luck; Blue: remembering the past.',
      'Borrowed: a new future; Blue: her mother’s dress.'],
    answer: 'Borrowed: friends and family want to help her; Blue: trust between the couple.', ev: [6, 7],
    explain: 'Đồ **đi mượn** (borrowed), như **khăn quàng** (scarf) hay nhẫn của bạn, cho thấy bạn bè và gia đình muốn giúp cô dâu; màu xanh là **dấu hiệu của sự tin tưởng** (sign of trust) giữa **cặp đôi** (couple).' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "Wearing something old helps the bride remember her family and the past.", answer: "True", ev: 2,
    explain: "Đúng. Cô dâu mang vật cũ để **nhớ về gia đình và quá khứ**." },
  { type: 'tf', q: "“Something new” is always the wedding dress.", answer: "False", ev: 5,
    explain: "Sai. Có thể là váy cưới, nhưng **thường là đôi giày mới** (a pair of new shoes)." },
  { type: 'tf', q: "A friend’s scarf can be “something borrowed”.", answer: "True", ev: 6,
    explain: "Đúng. **Khăn hoặc nhẫn của bạn** (a friend’s scarf or ring) là đồ mượn." },
  { type: 'tf', q: "Very few brides in America follow this old saying.", answer: "False", ev: 1,
    explain: "Sai. **Hầu hết** (most) cô dâu ở Mỹ làm theo câu nói này." },
  { type: 'gap', q: "A friend’s ring can be something ____.", options: OPT4, answer: "borrowed", ev: 6,
    explain: "**Something borrowed** = **vật đi mượn**." },
  { type: 'gap', q: "Something blue is a sign of ____ between the couple.", options: OPT4, answer: "trust", ev: 7,
    explain: "**Trust** = **sự tin tưởng**." },
  { type: 'gap', q: "Something new brings good ____ and hope for a happy future.", options: ["luck", "food", "marks", "weather"], answer: "luck", ev: 4,
    explain: "**Good luck** = **may mắn**." },
  { type: 'gap', q: "Today, some brides paint their ____ light blue.", options: ["nails", "shoes", "rings", "walls"], answer: "nails", ev: 8,
    explain: "**Nails** = **móng tay**." },
  { type: 'mc', q: "Where does this old saying come from?", options: ["England.", "America.", "France.", "India."], answer: "England.", ev: 1,
    explain: "Câu nói cổ này đến từ **nước Anh** (from England)." },
  { type: 'mc', q: "What is “something new” often?", options: ["A pair of new shoes.", "A new house.", "A new car.", "A new ring."], answer: "A pair of new shoes.", ev: 5,
    explain: "Thường là **một đôi giày mới** (a pair of new shoes)." },
  { type: 'mc', q: "Which of these can a bride wear as “something old”?", options: ["Her mother’s wedding dress.", "A friend’s scarf.", "A pair of new shoes.", "Light blue nails."], answer: "Her mother’s wedding dress.", ev: 3,
    explain: "Cô dâu có thể mặc **váy cưới của mẹ** (her mother’s wedding dress)." },
  { type: 'mc', q: "What does “something borrowed” show?", options: ["The bride’s friends and family want to help her.", "The bride has no money for a wedding.", "The couple trust each other.", "The bride misses the past."], answer: "The bride’s friends and family want to help her.", ev: 6,
    explain: "Nó cho thấy cô dâu có **bạn bè và người thân muốn giúp đỡ**." }
];
const PER = 6;   // số câu mỗi lần chơi
const vocabOf = w => VOCAB[w] || VOCAB[Object.keys(VOCAB).find(k => k.toLowerCase() === String(w).toLowerCase())];

// Giải thích tiếng Việt: **từ** → in đậm + gạch chân
function Bold({ text }) {
  return String(text).split(/(\*\*[^*]+\*\*)/).map((p, i) => p.startsWith('**')
    ? <b key={i} className="underline decoration-2 decoration-yellow-300 underline-offset-4">{p.slice(2, -2)}</b>
    : <React.Fragment key={i}>{p}</React.Fragment>);
}
function Words({ text, onWord }) {
  return text.split(VOCAB_RE).map((p, j) => vocabOf(p)
    ? <button key={j} type="button" onClick={e => onWord(p, e.currentTarget)}
        className="underline decoration-[3px] decoration-amber-600 underline-offset-4 font-bold text-inherit hover:text-amber-700 rounded">{p}</button>
    : <React.Fragment key={j}>{p}</React.Fragment>);
}
const READ_ID = i => 's' + i;
function Passage(props) {   // DECK: đề tùy chỉnh → bài đọc chung
  return DECK ? <DeckPassage deck={DECK} marks={props.marks} focus={props.focus} render={t => <Words text={t} onWord={props.onWord} />} /> : <PassageOrig {...props} />;
}
function PassageOrig({ marks, focus, onWord, cur }) {
  const L = i => <span id={'s' + i} className={`rounded px-1 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${cur === i ? READING_CLS : ''}`}><Words text={SENTENCES[i]} onWord={onWord} /></span>;
  return (
    <div className="text-[18px] leading-8 text-slate-900" lang="en" data-paras>
      <h3 className="font-pixel text-3xl text-rose-800 text-center leading-none mb-2">💐 {L(0)}</h3>
      <p data-para="1" className="indent-6">{L(1)}</p>
      <p data-para="2" className="indent-6 mt-3">{[2, 3, 4, 5, 6, 7, 8].map(i => <React.Fragment key={i}>{L(i)} </React.Fragment>)}</p>
    </div>
  );
}

const NQ = DECK ? QUESTIONS.length : PER;
const starsOf = r => (r >= NQ ? 3 : r >= NQ - 2 ? 2 : r >= Math.ceil(NQ / 3) ? 1 : 0);

function WordPop({ pop, onClose }) {
  useEffect(() => {
    if (!pop) return;
    const h = e => { if (!e.target.closest('[data-pop]') && !e.target.closest('button[type=button]')) onClose(); };
    const k = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('pointerdown', h); document.addEventListener('keydown', k);
    return () => { document.removeEventListener('pointerdown', h); document.removeEventListener('keydown', k); };
  }, [pop, onClose]);
  if (!pop) return null;
  const v = vocabOf(pop.word), w = Math.min(280, window.innerWidth - 16);
  const left = Math.max(8, Math.min(window.innerWidth - w - 8, pop.x - w / 2));
  const below = pop.y + 120 < window.innerHeight;
  return (
    <div data-pop role="dialog" aria-label={'Nghĩa của ' + pop.word}
      className="fixed z-50 bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000] p-3 text-white"
      style={{ left, width: w, top: below ? pop.y + 8 : undefined, bottom: below ? undefined : window.innerHeight - pop.top + 8 }}>
      <div className="flex items-start gap-2">
        <div className="flex-1">
          <p className="font-pixel text-2xl text-yellow-300 leading-none">{pop.word} <span className="text-slate-400 text-lg">{v.type}</span></p>
          <p className="mt-1 text-[17px]"><b className="underline decoration-2 decoration-yellow-300 underline-offset-4">{v.vi}</b></p>
        </div>
        <button type="button" onClick={onClose} className="min-w-[44px] min-h-[44px] font-pixel text-2xl bg-slate-700 hover:bg-slate-600" aria-label="Đóng">✕</button>
      </div>
    </div>
  );
}

/* Huy hiệu hoàn hảo: danh sách bài đã sửa đúng hết câu sai (localStorage rq-perfect). Trả true nếu là lần đầu ở bài này. */
function perfectAward(id) {
  try { const a = JSON.parse(localStorage.getItem('rq-perfect') || '[]'); if (a.includes(id)) return false; a.push(id); localStorage.setItem('rq-perfect', JSON.stringify(a)); return true; } catch (e) { return false; }
}
/* Mẫu đề cho nút "📋 Copy mẫu": lấy từ chính bài này */
const deckTemplate = () => makeTemplate({ title: SENTENCES[0], sentences: SENTENCES, questions: QUESTIONS.slice(0, PER), vocab: VOCAB });
function Lesson({ onIntro }) {
  const [QS, setQS] = useState(() => (DECK ? QUESTIONS : drawQuiz(QUESTIONS, PER, LESSON_ID)));   // đề của lần chơi này
  const run = useRef(null); if (!run.current && !DECK) run.current = makeRun(LESSON_ID);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [hearts, setHearts] = useState(3);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [wrongs, setWrongs] = useState([]), [rm, setRm] = useState(null);   // REMATCH: câu sai + vòng phục thù
  const [hide, setHide] = useState([]), [blocked, setBlocked] = useState(false); useJuice(); useEffect(() => { Juice.resetRun(); }, []);
  const [best, setBest] = useState(0);
  const [right, setRight] = useState(0);
  const [marks, setMarks] = useState([]);
  const [focus, setFocus] = useState(-1);
  const [pop, setPop] = useState(null);
  const [over, setOver] = useState(false);
  const scrollRef = useRef(null), qRef = useRef(null), t0 = useRef(Date.now());
  const reader = useReader(READ);
  const [attempt, setAttempt] = useState({ sid: '', secs: 0 });
  const qi = rm && !rm.done ? rm.queue[0] : idx; const Q = QS[qi], done = picked !== null, lastQ = idx === QS.length - 1;

  const openWord = (word, el) => { Sound.play('pop'); const r = el.getBoundingClientRect(); setPop({ word, x: r.left + r.width / 2, y: r.bottom, top: r.top }); };
  const closeWord = useCallback(() => setPop(null), []);
  const choose = opt => {
    if (done || (over && !(rm && !rm.done))) return;
    const ok = opt === Q.answer;
    if (!(rm && !rm.done) && run.current) run.current.answer(Q);
    if (!(rm && !rm.done)) (ok ? bookRight : bookWrong)(Q);   // 📒 SỔ TỪ
    setPicked(opt);
    if (opt !== Q.answer && !(rm && !rm.done)) setWrongs(w => w.includes(qi) ? w : [...w, qi]);
    if (rm && !rm.done) { Sound.play(opt === Q.answer ? 'correct' : 'wrong'); } else if (ok) { const c = combo + 1, mm = Juice.correct({ points: 100 + 50 * (c - 1) }); setCombo(c); setBest(b => Math.max(b, c)); setScore(s => s + (100 + 50 * (c - 1)) * mm); setRight(r => r + 1); Sound.play('correct'); }
    else if (!Juice.wrong()) { setBlocked(true); Sound.play('click'); }
    else { setCombo(0); setHearts(h => h - 1); Sound.play('wrong'); }
    const evs = [].concat(Q.ev); setMarks(m => [...m, ...evs.filter(e => !m.includes(e))]); setFocus(evs[0]);
    requestAnimationFrame(() => {
      const el = document.getElementById('s' + [].concat(Q.ev)[0]), box = scrollRef.current;
      if (el && box) box.scrollTo({ top: Math.max(0, box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top - 40), behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  };
  const next = () => {
    Sound.play('click');
    if (rm && !rm.done) {   // vòng phục thù: đúng → bỏ khỏi hàng; sai → về cuối hàng
      const q2 = picked === Q.answer ? rm.queue.slice(1) : [...rm.queue.slice(1), rm.queue[0]];
      setPicked(null); setHide([]); setBlocked(false); setFocus(-1);
      if (!q2.length) { const first = perfectAward(LESSON_ID); if (first) Juice.addCoins(20); Juice.win(); Sound.play('done'); setRm({ ...rm, queue: [], tries: rm.tries + 1, done: true, bonus: first }); }
      else setRm({ ...rm, queue: q2, tries: rm.tries + 1 });
      return;
    }
    if (hearts <= 0 || lastQ) {
      setOver(true); setFocus(-1); if (hearts > 0) Juice.win(); Sound.play(hearts > 0 ? 'done' : 'wrong');
      !DECK && saveProgress({ quiz: { right, total: NQ }, stars: starsOf(right) });
      if (run.current) run.current.finish(Math.round(right / PER * 1000) / 100);
      setAttempt({ sid: Send.newId(), secs: Math.min(10800, Math.round((Date.now() - t0.current) / 1000)) });
      return;
    }
    setIdx(idx + 1); setPicked(null); setHide([]); setBlocked(false); setFocus(-1);
    requestAnimationFrame(() => qRef.current && qRef.current.focus());
  };
  const startRematch = () => { Sound.play('click'); setRm({ queue: wrongs.slice(), total: wrongs.length, tries: 0, done: false }); setPicked(null); setHide([]); setBlocked(false); setFocus(-1); };
  const restart = () => {
    setRm(null); setWrongs([]);
    if (!DECK) { setQS(drawQuiz(QUESTIONS, PER, LESSON_ID)); run.current = makeRun(LESSON_ID); }
    Sound.play('click');
    Juice.resetRun(); setHide([]); setBlocked(false); setIdx(0); setPicked(null); setHearts(3); setScore(0); setCombo(0); setBest(0); setRight(0); setMarks([]); setFocus(-1); setOver(false);
    t0.current = Date.now(); setAttempt({ sid: '', secs: 0 });
  };
  const optCls = opt => {
    const base = 'w-full text-left min-h-[48px] px-4 py-2 text-[18px] border-4 transition-colors ';
    if (!done) return base + 'border-slate-500 bg-slate-800 hover:border-yellow-300 hover:bg-slate-700';
    if (opt === Q.answer) return base + 'border-emerald-400 bg-emerald-900 text-emerald-50';
    if (opt === picked) return base + 'border-rose-400 bg-rose-900 text-rose-50 animate-[shake_.35s]';
    return base + 'border-slate-700 bg-slate-900 text-slate-500';
  };
  const opts = Q.type === 'tf' ? ['True', 'False'] : Q.options;
  const stars = starsOf(right);
  const typeName = { tf: 'True / False', gap: 'Điền từ', mc: 'Trắc nghiệm' }[Q.type];

  return (
    <div className="grid gap-4 p-3 sm:p-4 lg:grid-cols-2">
      <section className="bg-amber-50 border-4 border-white shadow-[6px_6px_0_#000] flex flex-col min-h-0">
        <header className="flex items-center justify-between gap-2 px-4 py-2 border-b-4 border-slate-700 bg-sky-900">
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · Something Old, Something New"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
          <VideoBox />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">💍 GIẢI MÃ 4 BÁU VẬT NGÀY CƯỚI</h2>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-pixel text-xl mt-1" data-hud>
            <span aria-label={'Còn ' + hearts + ' tim'}>{[0, 1, 2].map(i => <span key={i} className={i < hearts ? 'text-rose-400' : 'text-slate-600'}>♥</span>)}</span>
            <span className="text-white">ĐIỂM <b className="text-yellow-300">{score}</b></span>
            <span className={combo > 1 ? 'text-orange-300' : 'text-slate-400'}>COMBO x{combo}</span>
            {Juice.fever() && <span className='text-orange-400 animate-pulse' data-fever>🔥 FEVER x2</span>}
            <span className="text-slate-400 ml-auto">{rm && !rm.done ? <span className="text-orange-300" data-rm-left={rm.queue.length}>🔥 PHỤC THÙ · còn {rm.queue.length} câu</span> : <>Câu {Math.min(idx + 1, NQ)}/{NQ}</>}</span>
          </div>
        </header>
        {!over || (rm && !rm.done) ? (
          <div className="p-4">
            <p className="font-pixel text-lg text-indigo-300">{typeName}</p>
            <h3 ref={qRef} tabIndex={-1} className="text-[20px] leading-snug font-semibold mt-1 mb-4 outline-none" lang="en">
              {Q.type === 'gap' || Q.type === 'cloze'
                ? Q.q.split('____').map((p, i, a) => <React.Fragment key={i}>{p}{i < a.length - 1 && <span className={`inline-block min-w-[90px] border-b-4 text-center mx-1 ${done ? (picked === Q.answer ? 'border-emerald-400 text-emerald-300' : 'border-rose-400 text-rose-300') : 'border-yellow-300'}`}>{done ? Q.answer : ' '}</span>}</React.Fragment>)
                : Q.q}
            </h3>
            <PowerBar className='mb-3' freezeOk={false} fiftyOk={!(rm && !rm.done) && opts.length > 2 && !done && !hide.length} onFifty={() => setHide(Juice.hideFor(opts.length, opts.indexOf(Q.answer)))} />
            <div className={Q.type === 'mc' ? 'grid gap-2' : 'grid grid-cols-2 gap-2'} data-qtype={Q.type} role="group" aria-label="Các lựa chọn">
              {opts.map((o, i) => (
                <button key={o} type="button" disabled={done || hide.includes(i)} onClick={() => choose(o)} className={`${optCls(o)} ${hide.includes(i) ? 'invisible' : ''}`} lang="en">
                  {(Q.type === 'mc' || Q.type === 'cloze') && <span className="font-pixel text-yellow-300 mr-2">{'ABCD'[i]}.</span>}{o}
                </button>))}
            </div>
            {done && (
              <div className={`mt-4 p-3 border-l-8 ${picked === Q.answer ? 'border-emerald-400 bg-emerald-950/60' : 'border-rose-400 bg-rose-950/60'}`} role="status">
                <p className="font-pixel text-2xl">{picked === Q.answer ? (combo > 1 ? `CHÍNH XÁC! COMBO x${combo} 🔥` : 'CHÍNH XÁC! 🎉') : blocked ? '🛡️ KHIÊN ĐÃ CHẶN! Không mất tim, giữ COMBO' : (rm && !rm.done ? 'CHƯA ĐÚNG! Câu này sẽ quay lại cuối hàng 🔁' : 'CHƯA ĐÚNG! −1 ♥')}</p>
                <p className="text-[17px] mt-1"><Bold text={Q.explain} /></p>
                <p className="text-sm text-yellow-200 mt-1">Câu chứa đáp án đã được tô vàng trong bài đọc.</p>
                <div className="flex justify-end mt-3">
                  <button type="button" onClick={next} className="font-pixel text-2xl min-h-[48px] px-5 bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,0_0_0_3px_#000,0_0_0_5px_#fff] active:translate-y-0.5">
                    {rm && !rm.done ? 'TIẾP TỤC ▶' : hearts <= 0 ? 'HẾT TIM · XEM KẾT QUẢ' : lastQ ? 'XEM KẾT QUẢ ▶' : 'CÂU TIẾP ▶'}
                  </button>
                </div>
              </div>)}
          </div>
        ) : (
          <div className="p-5 text-center">
            <p className="font-pixel text-4xl text-yellow-300">{hearts > 0 ? 'HOÀN THÀNH!' : 'HẾT TIM!'}</p>
            <p className="text-5xl mt-2 tracking-widest" aria-label={stars + ' sao'}>{[0, 1, 2].map(i => <span key={i} className={i < stars ? 'text-yellow-300' : 'text-slate-600'}>★</span>)}</p>
            <dl className="grid grid-cols-3 gap-2 mt-4 font-pixel text-xl">
              <div className="bg-slate-800 p-2"><dt className="text-slate-400">Điểm</dt><dd className="text-3xl text-white">{score}</dd></div>
              <div className="bg-slate-800 p-2"><dt className="text-slate-400">Đúng</dt><dd className="text-3xl text-white">{right}/{NQ}</dd></div>
              <div className="bg-slate-800 p-2"><dt className="text-slate-400">Combo</dt><dd className="text-3xl text-white">x{best}</dd></div>
            </dl>
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã giải mã đủ 4 báu vật ngày cưới.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
            {run.current && run.current.sum && <p data-lan={run.current.sum.n} className="mt-3 text-[16px] text-sky-200">{run.current.sum.n > 1 ? <>📊 Lần làm thứ <b>{run.current.sum.n}</b>{' · '}Điểm lần đầu: <b>{run.current.sum.first}/10</b>{' · '}Tổng thời gian: <b>{mmss(run.current.sum.sec)}</b></> : <>📊 Lần làm đầu tiên{' · '}Thời gian: <b>{mmss(run.current.sum.sec)}</b></>}</p>}
            {DECK && <p data-deck-nosend className="mt-3 text-[15px] text-amber-300">📝 Đang dùng đề tùy chỉnh của giáo viên — phần gửi điểm tạm tắt.</p>}
            {attempt.sid && !DECK && <SendBox run={run.current} score={Math.round(right / PER * 1000) / 100} secs={attempt.secs} sid={attempt.sid} onNewSid={id => setAttempt(a => ({ ...a, sid: id }))} />}
            {!rm && wrongs.length > 0 && <button type="button" data-rematch onClick={startRematch} className="mt-5 block w-full font-pixel text-2xl sm:text-3xl leading-tight min-h-[56px] px-4 py-2 bg-orange-500 text-white animate-pulse hover:animate-none shadow-[inset_-4px_-4px_0_#9a3412,0_0_0_3px_#000,0_0_0_6px_#fde047]">🔥 LÀM LẠI {wrongs.length} CÂU SAI ĐỂ NHẬN HUY HIỆU HOÀN HẢO</button>}
            {rm && rm.done && <div data-perfect className="mt-5 border-4 border-yellow-300 bg-amber-950 p-3 shadow-[0_0_0_3px_#000]"><p className="font-pixel text-3xl sm:text-4xl text-yellow-300">🏅 HUY HIỆU HOÀN HẢO!</p><p className="text-[17px] text-amber-50">Em đã sửa đúng cả {rm.total} câu sai{rm.tries > rm.total ? ` (sau ${rm.tries} lượt trả lời)` : ' ngay lần làm lại đầu tiên'}.{rm.bonus ? ' Thưởng lần đầu +20 🪙!' : ''}</p></div>}
            <div className="flex flex-wrap gap-3 justify-center mt-5">
              <button type="button" onClick={restart} className="font-pixel text-2xl min-h-[48px] px-5 bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,0_0_0_3px_#000,0_0_0_5px_#fff]">↺ CHƠI LẠI THỬ THÁCH</button>
              <button type="button" onClick={() => { Sound.play('click'); onIntro(); }} className="font-pixel text-2xl min-h-[48px] px-5 bg-indigo-900 text-white shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]">🎮 CHƠI INTRO</button>
            </div>
          </div>
        )}
      </section>
      <WordPop pop={pop} onClose={closeWord} />
    </div>
  );
}

/* ========================= KHUNG CHÍNH ========================= */
function useImages(assets) {
  const [imgs, setImgs] = useState({});
  const [errors, setErrors] = useState({});
  useEffect(() => {
    let alive = true;
    Object.keys(DEFAULT_ASSETS).forEach(key => {
      const src = assets[key];
      if (!src) { setImgs(m => ({ ...m, [key]: null })); setErrors(e => ({ ...e, [key]: false })); return; }
      const im = new Image(); im.__def = src === DEFAULT_ASSETS[key];
      im.onload = () => { if (alive) { setImgs(m => ({ ...m, [key]: im })); setErrors(e => ({ ...e, [key]: false })); } };
      im.onerror = () => { if (alive) { setImgs(m => ({ ...m, [key]: null })); setErrors(e => ({ ...e, [key]: true })); } };
      im.src = src;
    });
    return () => { alive = false; };
  }, [assets]);
  return [imgs, errors];
}

/* Phần 3 Luyện tập: các câu của bài đọc (lấy câu ví dụ và câu điền từ) */
const PRACTICE_TEXTS = SENTENCES.slice(1);

function App() {
  const [arenaSub, setArenaSub] = useState(() => (location.hash === '#the-thao' ? 'sport' : location.hash === '#dau-truong' ? 'action' : (store.get('rq-arena-sub') || 'action')));
  useEffect(() => { store.set('rq-arena-sub', arenaSub); }, [arenaSub]);
  const [mode, setMode] = useState(() => (location.hash === '#bai-hoc' ? 'lesson' : location.hash === '#luyen-tap' ? 'practice' : location.hash === '#dau-truong' || location.hash === '#the-thao' ? 'arena' : location.hash === '#khu-vui-choi' ? 'arcade' : 'intro'));
  const gate = useGate(LESSON_ID);   // GATE: 3 tab đầu xong mới mở tab 4 + 5
  const [shown, setShown] = useState(true);
  const [muted, setMuted] = useState(Sound.muted);
  const [assets, setAssets] = useState(DEFAULT_ASSETS);
  const [imgs, errors] = useImages(assets);
  const [modal, setModal] = useState(false);
  const nextMode = useRef(null);   // tab đang chuyển tới (bấm nhanh 2 tab vẫn nhận tab sau)
  const switchTo = m => {
    if (m === (nextMode.current || mode)) return;
    nextMode.current = m;
    Sound.play('swoosh'); Sound.stopVoice();
    if (reduceMotion) { nextMode.current = null; setMode(m); return; }
    setShown(false);
    setTimeout(() => { if (nextMode.current !== m) return; nextMode.current = null; setMode(m); setShown(true); window.scrollTo(0, 0); }, 260);
  };
  useEffect(() => { try { history.replaceState(null, '', mode === 'lesson' ? '#bai-hoc' : mode === 'practice' ? '#luyen-tap' : mode === 'arena' ? (arenaSub === 'sport' ? '#the-thao' : '#dau-truong') : mode === 'arcade' ? '#khu-vui-choi' : '#intro'); } catch (e) { /* bỏ qua */ } }, [mode, arenaSub]);
  const tab = active => `font-pixel text-lg sm:text-2xl min-h-[44px] px-2 sm:px-4 ${active ? 'bg-yellow-300 text-amber-950' : 'bg-slate-800 text-slate-300 hover:text-white'}`;
  const icon = 'font-pixel text-xl min-h-[44px] min-w-[44px] px-2 inline-flex items-center justify-center whitespace-nowrap bg-slate-800 text-white shadow-[0_0_0_3px_#fff] hover:bg-slate-700';
  const closeModal = useCallback(() => setModal(false), []);
  return (
    <div className="min-h-[100dvh] bg-[#07060f] text-slate-100 bg-dots">
      <header className="sticky top-0 z-40 flex flex-wrap items-center gap-2 px-3 py-2 bg-black/90 border-b-4 border-white">
        <a href="../index.html" className={icon} aria-label="Về danh sách bài">◀<span className="hidden md:inline ml-1">Danh sách bài</span></a>
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">SOMETHING OLD, SOMETHING NEW</h1>
        <nav className="flex shadow-[0_0_0_3px_#fff] mr-auto 2xl:mr-0" aria-label="Chọn phần">
          <button type="button" className={tab(mode === 'intro')} aria-pressed={mode === 'intro'} onClick={() => switchTo('intro')}>1. <span className="hidden sm:inline">Game </span>Intro</button>
          <button type="button" className={tab(mode === 'lesson')} aria-pressed={mode === 'lesson'} onClick={() => switchTo('lesson')}>2. <span className="hidden sm:inline">Game </span>Bài Học</button>
          <button type="button" className={tab(mode === 'practice')} aria-pressed={mode === 'practice'} onClick={() => switchTo('practice')}>3. Luyện tập</button>
          <button type="button" className={tab(mode === 'arena')} aria-pressed={mode === 'arena'} onClick={() => switchTo('arena')}>{gate.ok ? '' : '🔒'}4. ⚔️<span className="hidden sm:inline"> Đấu Trường</span></button>
          <button type="button" className={tab(mode === 'arcade')} aria-pressed={mode === 'arcade'} onClick={() => switchTo('arcade')}>{gate.ok ? '' : '🔒'}5. 🕹️<span className="hidden sm:inline"> Khu Vui Chơi</span></button>
        </nav>
        <DeckButton lessonId={LESSON_ID} deck={DECK} template={deckTemplate} />
        <GateToast />
        <a href={'ban-do.html?bai=' + LESSON_ID} className={icon} data-map-btn aria-label="Bản đồ phiêu lưu">🗺️</a>
        <BookButton Sound={Sound} />
        <JuiceHeader />
        <button type="button" className={icon} onClick={() => { Sound.play('click'); setModal(true); }} aria-label="Cài đặt ảnh">🖼️<span className="hidden 2xl:inline ml-1">Cài đặt ảnh</span></button>
        <button type="button" className={icon} aria-pressed={muted} aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          onClick={() => { const m = !muted; Sound.setMuted(m); setMuted(m); if (!m) Sound.play('click'); }}>{muted ? '🔇' : '🔊'}</button>
      </header>
      <main className={`mx-auto max-w-6xl transition-all duration-300 ${shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}>
        {mode === 'intro'
          ? <div className="max-w-4xl mx-auto sm:p-4"><div className="sm:border-4 border-white sm:shadow-[8px_8px_0_#000]"><BoQua id={LESSON_ID} Sound={Sound} onLesson={() => switchTo('lesson')} /><div data-nghe><Intro imgs={imgs} onLesson={() => switchTo('lesson')} /></div></div></div>
          : (mode === 'arena' || mode === 'arcade') && !gate.ok
            ? <GateLock gate={gate} go={switchTo} Sound={Sound} />
          : mode === 'arena'
            ? <>
              <div className="max-w-5xl mx-auto px-2 pt-2 flex gap-2 justify-center" data-arena-switch>
                <button type="button" aria-pressed={arenaSub === 'action'} onClick={() => { Sound.play('click'); setArenaSub('action'); }} data-sub="action" className={`font-pixel text-xl min-h-[44px] px-3 border-4 border-black shadow-[0_0_0_3px_#fff] ${arenaSub === 'action' ? 'bg-yellow-300 text-black' : 'bg-slate-800 text-white'}`}>⚔️ HÀNH ĐỘNG <span className="hidden sm:inline text-lg">(xe tăng · võ sĩ)</span></button>
                <button type="button" aria-pressed={arenaSub === 'sport'} onClick={() => { Sound.play('click'); setArenaSub('sport'); }} data-sub="sport" className={`font-pixel text-xl min-h-[44px] px-3 border-4 border-black shadow-[0_0_0_3px_#fff] ${arenaSub === 'sport' ? 'bg-yellow-300 text-black' : 'bg-slate-800 text-white'}`}>🏆 THỂ THAO <span className="hidden sm:inline text-lg">(⚽ 🏃 🏀)</span></button>
              </div>
              {arenaSub === 'sport' ? <Sports lessonId={LESSON_ID} questions={QUESTIONS} vocab={VOCAB} Sound={Sound} /> : <Arena lessonId={LESSON_ID} questions={QUESTIONS} vocab={VOCAB} bg={imgs[Object.keys(DEFAULT_ASSETS)[0]]} Sound={Sound} />}
            </>
          : mode === 'arcade'
            ? <Arcade lessonId={LESSON_ID} questions={QUESTIONS} vocab={VOCAB} sentences={SENTENCES} Sound={Sound} />
          : mode === 'practice'
            ? <Practice lessonId={LESSON_ID} vocab={VOCAB} texts={PRACTICE_TEXTS} words={WORDS} Sound={Sound} onLesson={() => switchTo('lesson')} />
            : <Lesson onIntro={() => switchTo('intro')} />}
      </main>
      {modal && <AssetModal assets={assets} setAssets={setAssets} errors={errors} onClose={closeModal} />}
    </div>
  );
}

setBook(LESSON_ID, VOCAB, SENTENCES, giveGift);   // 📒 SỔ TỪ
createRoot(document.getElementById('root')).render(<App />);
