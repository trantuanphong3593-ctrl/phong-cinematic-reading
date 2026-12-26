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

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-38';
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
    clock: (i = 0) => { tone('square', i ? 1500 : 1900, 0, 0.03, 0.06); noise(0.02, i ? 2600 : 3400, 3, 0.05); },   // đồng hồ tích – tắc 8-bit
    notif: () => { tone('square', 1760, 0, 0.06, 0.06); tone('triangle', 2637, 0, 0.12, 0.06, 0.07); },               // thông báo "ting"
    shield: () => { noise(0.5, 900, 0.6, 0.22); tone('square', 220, 880, 0.35, 0.09); [1047, 1319, 1568].forEach((f, i) => tone('triangle', f, 0, 0.3, 0.09, 0.3 + i * 0.06)); },   // dựng khiên
    block: () => { tone('square', 1200, 300, 0.09, 0.08); noise(0.06, 4000, 2, 0.12); },                              // thông báo dội khỏi khiên
    charge: (q = 0) => { const f = 220 + q * 660; tone('square', f, f * 1.06, 0.12, 0.06); tone('triangle', f * 2, 0, 0.08, 0.03, 0.04); },   // nạp năng lượng tăng dần
    full: () => [523, 659, 784, 1047, 1319].forEach((f, i) => { tone('square', f, 0, 0.1, 0.11, i * 0.06); tone('triangle', f * 2, 0, 0.12, 0.04, i * 0.06); }),   // đầy pin
    check: () => { tone('square', 880, 1320, 0.06, 0.12); noise(0.03, 5000, 2, 0.08); },                              // đánh dấu việc xong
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
const CLASSES = ['9/5', '9/12', '9'];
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

/* ========================= TRANH PIXEL BÀI 38 ========================= */
/* Vẽ một lần vào canvas phụ (độ phân giải thật K lần) rồi dùng lại */
const CACHE = {};
function cached(key, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
  const q = c.getContext('2d'); q.setTransform(K, 0, 0, K, 0, 0); q.imageSmoothingEnabled = false; fn(pen(q)); return (CACHE[key] = c);
}
const bgDraw = (g, key, fn) => g.drawImage(cached(key, fn), 0, 0, W, H);

/* Vị trí trên ảnh mặc định (đo trên ảnh Gemini, khung 320x180); ảnh giáo viên tự cài dùng vị trí của tranh tự vẽ */
// Ảnh Gemini 15/12: đồng hồ treo tường (59, 43) — kim vẽ sẵn trong ảnh được che bằng mặt đồng hồ (cover) rồi vẽ kim chạy; mặt bàn trống bên phải (by 131)
const POS_DEF = { clock: { x: 58.7, y: 42.9, r: 12, cover: '#dfd5c9', coverR: 10.5 }, planner: { x: 258, by: 131, h: 40 }, cup: { x: 275, y: 104 } };   // tách trà trên bàn tròn của ảnh góc thư giãn
const POS_FB = { clock: { x: 64, y: 40, r: 13 }, planner: { x: 236, by: 150, h: 46 }, cup: { x: 210, y: 128 } };
const posDesk = I => (isDef(I.studyDeskBg, 'studyDeskBg') ? POS_DEF : POS_FB);
const posBreak = I => (isDef(I.selfCareBreakBg, 'selfCareBreakBg') ? POS_DEF : POS_FB);

/* --- Góc học tập (dự phòng): tường xanh nhạt, cửa sổ, đồng hồ, bảng kế hoạch, bàn gỗ, đèn bàn, chồng sách --- */
function drawDesk(p) {
  const { R, disc } = p;
  R(0, 0, W, 112, '#d8e8e0'); for (let x = 0; x < W; x += 18) R(x, 0, 1, 112, '#cadcd2');
  R(112, 14, 74, 54, '#8a6a48'); R(115, 17, 68, 48, '#a8d8f8'); R(148, 17, 2, 48, '#8a6a48'); R(115, 40, 68, 2, '#8a6a48');   // cửa sổ
  R(115, 54, 68, 11, '#7ac04a');
  R(200, 16, 96, 60, '#6a4a2a'); R(203, 19, 90, 54, '#f8f2e0');                                                         // bảng kế hoạch
  for (let c = 0; c < 5; c++) { R(206 + c * 17, 22, 15, 6, ['#e85a5a', '#f8b040', '#5ab85a', '#5a8ae8', '#a86ad8'][c]); for (let r = 0; r < 4; r++) R(206 + c * 17, 30 + r * 10, 15, 8, r % 2 ? '#fff' : '#f0e8d0'); }
  [[208, 31, '#ffd84a'], [242, 41, '#9ad8f8'], [259, 51, '#f8a8c8'], [276, 31, '#b8f0a0']].forEach(([x, y, c]) => R(x, y, 11, 6, c));
  disc(64, 40, 15, 15, '#5a3a2a'); disc(64, 40, 13, 13, '#fffaf0');                                                    // đồng hồ treo tường
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; R(64 + Math.cos(a) * 11 - 0.5, 40 + Math.sin(a) * 11 - 0.5, 1, 1, '#333'); }
  R(0, 112, W, 8, '#8a5a32'); R(0, 120, W, 60, '#a86e3e'); for (let x = 0; x < W; x += 40) R(x, 120, 1, 60, '#94602f');  // bàn gỗ
  R(0, 150, W, 30, '#7a4e2a');
  R(30, 84, 4, 28, '#444'); R(22, 80, 22, 6, '#f8c040'); R(26, 110, 14, 3, '#333');                                     // đèn bàn
  [[60, 104, '#e85a5a'], [62, 98, '#5a8ae8'], [58, 92, '#5ab85a']].forEach(([x, y, c]) => { R(x, y, 34, 6, c); R(x + 2, y + 1, 30, 1, '#fff'); });
  R(110, 96, 70, 16, '#333a48'); R(114, 99, 62, 10, '#5a6a80'); R(104, 112, 82, 3, '#2a2f3a');                           // laptop (không logo)
  R(150, 116, 30, 3, '#f8f8f0');
}
/* --- Góc thư giãn (dự phòng): cửa sổ trời chiều, ghế lười, thảm yoga, cây xanh, tách trà --- */
function drawBreak(p) {
  const { R, disc } = p;
  R(0, 0, W, 120, '#f6e6d2'); for (let y = 0; y < 120; y += 12) R(0, y, W, 1, '#efdcc4');
  R(36, 14, 110, 70, '#8a6a48'); R(39, 17, 104, 64, '#fcd8a0'); R(39, 17, 104, 26, '#f8c0a0'); R(90, 17, 2, 64, '#8a6a48');
  disc(118, 62, 10, 10, '#ffe0a0'); R(39, 66, 104, 15, '#9ac078');
  R(0, 120, W, 60, '#c8a07a'); for (let y = 126; y < 180; y += 9) R(0, y, W, 1, '#b8906a');
  R(40, 138, 120, 18, '#6ab8a8'); R(40, 138, 120, 2, '#8ad0c0');                                                       // thảm yoga
  disc(240, 132, 36, 22, '#e8806a'); disc(240, 126, 30, 16, '#f09a82');                                                // ghế lười
  [[290, 84], [20, 96]].forEach(([x, y]) => { R(x - 8, y + 26, 16, 14, '#b86a3a'); for (let k = 0; k < 7; k++) disc(x + Math.sin(k * 1.7) * 9, y + 16 - k * 4, 6, 4, k % 2 ? '#4a9a4a' : '#5ab85a'); });
  R(196, 120, 28, 4, '#8a5a32'); R(202, 112, 12, 9, '#fff'); R(214, 114, 4, 4, '#fff');                                // bàn nhỏ + tách trà
  R(180, 40, 30, 40, '#5a8ae8'); R(183, 43, 24, 34, '#bfe0ff');                                                         // tranh treo
}
function deskBg(p, I) { if (I.studyDeskBg) cover(p.g, I.studyDeskBg, 0, 0, W, H); else bgDraw(p.g, 'desk', drawDesk); }
function breakBg(p, I) { if (I.selfCareBreakBg) cover(p.g, I.selfCareBreakBg, 0, 0, W, H); else bgDraw(p.g, 'break', drawBreak); }

/* Kim giây đồng hồ: nhảy từng giây (tích tắc) */
function clockHands(g, c, t) {
  if (c.cover) { g.fillStyle = c.cover; g.beginPath(); g.arc(c.x, c.y, c.coverR, 0, 7); g.fill(); }
  const s = reduceMotion ? 0 : Math.floor(t / 1000), a = s / 60 * Math.PI * 2 - Math.PI / 2, m = (t / 60000 + 0.3) * Math.PI * 2 - Math.PI / 2;
  g.save(); g.lineCap = 'round';
  g.strokeStyle = '#222'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x + Math.cos(m) * c.r * 0.55, c.y + Math.sin(m) * c.r * 0.55); g.stroke();
  g.lineWidth = 1.1; g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x + Math.cos(m * 12) * c.r * 0.75, c.y + Math.sin(m * 12) * c.r * 0.75); g.stroke();
  g.strokeStyle = '#e63946'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(c.x - Math.cos(a) * c.r * 0.2, c.y - Math.sin(a) * c.r * 0.2); g.lineTo(c.x + Math.cos(a) * c.r * 0.85, c.y + Math.sin(a) * c.r * 0.85); g.stroke();
  g.fillStyle = '#e63946'; g.beginPath(); g.arc(c.x, c.y, 1, 0, 7); g.fill(); g.restore();
}

/* --- Sổ to-do list + đồng hồ cát (dự phòng) --- */
function drawPlanner(g, x, by, h, t) {
  const s = h / 46, R = (a, b, w, hh, c) => { g.fillStyle = c; g.fillRect(x + a * s, by + b * s, w * s, hh * s); };
  R(-30, -40, 44, 38, '#3a5a9a'); R(-28, -38, 40, 34, '#fffaf0'); R(-8, -40, 1, 38, '#3a5a9a');
  for (let i = 0; i < 4; i++) { R(-26, -33 + i * 7, 4, 4, '#fff'); R(-26, -33 + i * 7, 4, 1, '#555'); R(-26, -30 + i * 7, 4, 1, '#555'); R(-20, -32 + i * 7, 10, 2, '#9aa'); R(-6, -32 + i * 7, 14, 2, '#9aa'); }
  for (let i = 0; i < 2; i++) { R(-25, -33 + i * 7, 1, 2, '#2a9a3a'); R(-24, -32 + i * 7, 2, 1, '#2a9a3a'); }
  R(18, -44, 14, 3, '#8a5a2a'); R(18, -5, 14, 3, '#8a5a2a'); R(19, -41, 1, 36, '#8a5a2a'); R(30, -41, 1, 36, '#8a5a2a');   // đồng hồ cát
  const q = reduceMotion ? 0.5 : (t / 6000) % 1;
  R(21, -40, 8, 16, '#cfefff'); R(21, -23, 8, 16, '#cfefff');
  R(21, -40 + 15 * q, 8, 15 * (1 - q), '#f8c860'); R(21, -7 - 15 * q, 8, 15 * q, '#f8c860'); R(24.5, -25, 1, 2, '#f8c860');
}
function plannerS(g, I, x, by, h, t) { if (I.plannerSprite) sprite(g, I.plannerSprite, x, by, h); else drawPlanner(g, x, by, h, t); }
/* --- Khiên chặn thông báo (dự phòng): khiên xanh viền vàng, chuông có gạch chéo --- */
function drawShield(g, cx, by, h) {
  const s = h / 50, P = [[0, -50], [20, -44], [20, -20], [0, 0], [-20, -20], [-20, -44]];
  const path = k => { g.beginPath(); P.forEach(([a, b], i) => { const X = cx + a * s * k, Y = by - 25 * s + (b + 25) * s * k; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
  path(1); g.fillStyle = '#f8c840'; g.fill(); path(0.84); g.fillStyle = '#2a6ad8'; g.fill(); path(0.6); g.fillStyle = '#4a9af8'; g.fill();
  const y0 = by - 25 * s; g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, y0 - 2 * s, 7 * s, Math.PI, 0); g.fill(); g.fillRect(cx - 7 * s, y0 - 2 * s, 14 * s, 6 * s); g.fillRect(cx - 9 * s, y0 + 4 * s, 18 * s, 2 * s); g.fillRect(cx - 2 * s, y0 + 6 * s, 4 * s, 2 * s);
  g.strokeStyle = '#e63946'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(cx - 10 * s, y0 - 10 * s); g.lineTo(cx + 10 * s, y0 + 10 * s); g.stroke();
}
function shieldS(g, I, cx, by, h) { if (I.blockDistractionSprite) sprite(g, I.blockDistractionSprite, cx, by, h); else drawShield(g, cx, by, h); }

/* --- Bong bóng thông báo mạng xã hội (không logo hãng): tim, bình luận, chuông --- */
function notif(g, x, y, k, a = 1) {
  g.save(); g.globalAlpha = a;
  g.fillStyle = '#fff'; g.fillRect(x - 11, y - 7, 22, 14); g.fillRect(x - 12, y - 6, 24, 12); g.fillRect(x - 6, y + 7, 4, 3);
  g.fillStyle = ['#e63946', '#3a86ff', '#f8a000'][k % 3]; g.fillRect(x - 9, y - 4, 8, 8);
  g.fillStyle = '#fff';
  if (k % 3 === 0) { g.fillRect(x - 8, y - 2, 2, 2); g.fillRect(x - 5, y - 2, 2, 2); g.fillRect(x - 8, y, 5, 1); g.fillRect(x - 7, y + 1, 3, 1); }
  else if (k % 3 === 1) { g.fillRect(x - 8, y - 3, 6, 4); g.fillRect(x - 7, y + 1, 1, 2); }
  else { g.fillRect(x - 7, y - 3, 4, 4); g.fillRect(x - 8, y + 1, 6, 1); }
  g.fillStyle = '#c8ccd8'; g.fillRect(x + 1, y - 3, 8, 2); g.fillRect(x + 1, y + 1, 6, 2);
  g.fillStyle = '#e63946'; g.fillRect(x + 8, y - 9, 5, 5); g.restore();
}
function sparkles(g, t, x, y, r, n = 6) {
  if (reduceMotion) return;
  for (let k = 0; k < n; k++) {
    const a = t / 500 + k * (6.283 / n), d = r * (0.6 + 0.4 * Math.sin(t / 300 + k)), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, z = 1 + (Math.sin(t / 150 + k * 2) + 1);
    g.fillStyle = k % 2 ? '#fff6c0' : '#ffffff'; g.fillRect(px - z / 2, py, z, 1); g.fillRect(px, py - z / 2, 1, z);
  }
}
/* Thanh năng lượng hình viên pin */
function battery(g, x, y, w, h, q, t) {
  g.fillStyle = '#0b0b14'; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillRect(x + w + 2, y + h / 2 - 4, 4, 8);
  g.fillStyle = '#fff'; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = '#20202c'; g.fillRect(x, y, w, h);
  const c = q < 0.34 ? '#e63946' : q < 0.67 ? '#f8c840' : '#4ad66a', n = 10, cw = (w - 2) / n;
  for (let i = 0; i < n; i++) if (i < Math.round(q * n)) { g.fillStyle = c; g.fillRect(x + 1 + i * cw + 0.5, y + 1, cw - 1, h - 2); }
  if (q >= 1 && !reduceMotion) { g.fillStyle = `rgba(255,255,255,${0.3 + 0.3 * Math.sin(t / 120)})`; g.fillRect(x, y, w, h); }
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  t1: { who: 'Time Quest', v: 'v1', en: 'We can [manage our time effectively] by following some of these [strategies].', vi: 'Chúng ta có thể [quản lý thời gian hiệu quả] bằng cách làm theo một số [chiến lược] sau.' },
  go: { who: 'Time Quest', v: 'n0', en: 'Become a [Time Management Master]! Learn [5 strategies] to manage your time effectively.', vi: 'Hãy trở thành [Bậc thầy quản lý thời gian]! Học [5 chiến lược] để quản lý thời gian hiệu quả.' },
  q1: { who: 'Strategy 1 · Goals', v: 'n1', en: 'You have many tasks today. How should you [prioritise] them?', vi: 'Hôm nay em có nhiều việc. Em nên [ưu tiên] chúng thế nào?' },
  w1: { who: 'Gợi ý', v: 'w1', en: 'Not the easiest tasks! Do the [most important and urgent] tasks first.', vi: 'Không phải việc dễ nhất! Hãy làm việc [quan trọng và khẩn cấp nhất] trước.' },
  a1: { who: 'Strategy 1 · Goals', v: 'v2', en: 'Firstly, it is important to set clear and [realistic goals] and [prioritise] tasks accordingly. This means that you must identify what is the most important and [urgent] and [allocate] time and resources accordingly.', vi: 'Thứ nhất, cần đặt ra [mục tiêu] rõ ràng, [thực tế] và [ưu tiên] công việc cho phù hợp. Nghĩa là em phải xác định việc gì quan trọng và [khẩn cấp] nhất rồi [phân bổ] thời gian, nguồn lực cho phù hợp.' },
  q2: { who: 'Strategy 2 · Schedule', v: 'n2', en: 'Now create a [schedule] or a [to-do list]!', vi: 'Giờ hãy tạo [lịch trình] hoặc [danh sách việc cần làm]!' },
  a2: { who: 'Strategy 2 · Schedule', v: 'v3', en: 'Next, creating a schedule or to-do list can be helpful in [staying on track] and ensuring that all tasks are completed within the [time allotted].', vi: 'Tiếp theo, lập lịch trình hoặc danh sách việc cần làm giúp em [đi đúng hướng] và bảo đảm mọi việc xong trong [thời gian đã định].' },
  q3: { who: 'Strategy 3 · Say no', v: 'n3', en: 'Ting! Ting! Notifications are coming! [Say no] to social media!', vi: 'Ting! Ting! Thông báo đang tới! Hãy [nói không] với mạng xã hội!' },
  a3: { who: 'Strategy 3 · Say no', v: 'v4', en: 'Thirdly, it is important to learn to say no to [distractions] and time-wasting activities such as checking social media. Instead, you should [focus on the task at hand] and work efficiently to complete it.', vi: 'Thứ ba, cần học cách nói không với [những thứ gây xao nhãng] và hoạt động lãng phí thời gian như lướt mạng xã hội. Thay vào đó, hãy [tập trung vào việc đang làm] và làm việc hiệu quả để hoàn thành nó.' },
  q4: { who: 'Strategy 4 · Self-care', v: 'n4', en: 'Time for a break! Hold the button to [recharge your energy]!', vi: 'Đến giờ nghỉ rồi! Nhấn giữ nút để [nạp lại năng lượng]!' },
  a4: { who: 'Strategy 4 · Self-care', v: 'v5', en: 'Additionally, taking regular breaks and scheduling time for [self-care] activities can help increase [productivity] and [prevent burnout].', vi: 'Ngoài ra, nghỉ giải lao thường xuyên và dành thời gian [chăm sóc bản thân] giúp tăng [năng suất] và [tránh kiệt sức].' },
  a5: { who: 'Strategy 5 · Review', v: 'v6', en: 'Finally, it is essential to regularly [review and adjust] your schedule to ensure that you are making progress towards your goals and accommodating yourself to any working conditions in your life.', vi: 'Cuối cùng, cần thường xuyên [xem lại và điều chỉnh] lịch trình để bảo đảm em đang tiến tới mục tiêu và thích nghi với mọi điều kiện làm việc trong cuộc sống.' },
  fin: { who: 'Time Management Master', v: 'v7', en: 'By following these tips, you can [make the most of your time], be more [productive], and [achieve success] in all aspects of your life.', vi: 'Làm theo những lời khuyên này, em có thể [tận dụng tối đa thời gian], làm việc [năng suất] hơn và [thành công] trong mọi mặt của cuộc sống.' },
  fin2: { who: 'Time Management Master', v: 'n5', en: 'Great! You know the [5 golden strategies]. Let’s go to the lesson game!', vi: 'Tuyệt! Em đã biết [5 chiến lược vàng]. Vào game bài học thôi!' }
};
const plainText = s => s.replace(/[[\]]/g, '');
const STRATS = [
  { n: 1, icon: '🎯', en: 'Goals & Prioritise', vi: 'Mục tiêu rõ ràng, thực tế · ưu tiên việc quan trọng & khẩn cấp', s: [2, 3] },
  { n: 2, icon: '📋', en: 'Schedule / To-do list', vi: 'Lập lịch, danh sách việc · đi đúng hướng, xong đúng hạn', s: [4] },
  { n: 3, icon: '🚫', en: 'Say No to Distractions', vi: 'Tránh mạng xã hội · tập trung vào việc đang làm', s: [5, 6] },
  { n: 4, icon: '☕', en: 'Breaks & Self-care', vi: 'Nghỉ giải lao · tăng năng suất, tránh kiệt sức', s: [7] },
  { n: 5, icon: '🔄', en: 'Review & Adjust', vi: 'Thường xuyên xem lại và điều chỉnh lịch trình', s: [8] }
];
const TASKS = [
  { icon: '📕', en: 'Maths test tomorrow', tag: 'URGENT & IMPORTANT', c: 'bg-rose-200 text-rose-950' },
  { icon: '📝', en: 'English project (Friday)', tag: 'IMPORTANT', c: 'bg-amber-200 text-amber-950' },
  { icon: '🎮', en: 'Play a new game', tag: 'LATER', c: 'bg-slate-200 text-slate-800' }
];
const TODO = [['6:30', 'Revise for the Maths test', '45 min'], ['7:15', 'Short break ☕', '10 min'], ['7:25', 'English project', '40 min'], ['8:05', 'Check the list ✔', '5 min']];

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', prog: 0, holding: false, wrongT: 0, shieldT: 0, todoT: 0, prioT: 0, fullT: 0, fade: 0, next: null, notes: [] });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [step, setStep] = useState('prio');   // plan: prio → todo → done | focus: block → hold → review → done
  const [locked, setLocked] = useState(false);
  const [wrong, setWrong] = useState('');
  const [pct, setPct] = useState(0);
  const [ticks, setTicks] = useState(0);       // số việc đã đánh dấu trong to-do list

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const timers = useRef([]);
  const later = (ms, fn) => { timers.current.push(setTimeout(fn, ms)); };
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const say = useCallback(s => { if (Nghe.cho(() => say(s))) return; Nghe.moi(started, () => say(s)); setSub(s); if (started.current && s.v) Sound.voice(s.v, plainText(s.en)); }, []);
  const [sub, setSub] = useState(SUBS.t1);
  const chain = (list, done) => Nghe.chain(list, say, done, id => timers.current.push(id), started, () => { clearLater(); chain(list, done); });   // câu trước đọc hết mới sang câu sau
  const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); clearLater(); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const g = G.current;
    clearLater();
    if (scene === 'title') chain([SUBS.t1, SUBS.go]);
    if (scene === 'plan') { g.prioT = 0; g.todoT = 0; setStep('prio'); setLocked(false); setWrong(''); setTicks(0); chain([SUBS.q1]); }
    if (scene === 'focus') { g.shieldT = 0; g.prog = 0; g.holding = false; g.fullT = 0; g.notes = []; setPct(0); setStep('block'); setLocked(false); chain([SUBS.q3]); }
    if (scene === 'finish') { saveProgress({ story: 1 }); Sound.play('done'); chain([SUBS.fin, SUBS.fin2]); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, lastSec = -1, lastNote = 0, chg = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current, S = g.scene, st = cv.dataset.step;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      // tiếng đồng hồ tích tắc mỗi giây ở góc học tập
      const sec = Math.floor(now / 1000);
      if (sec !== lastSec) { lastSec = sec; if (started.current && (S === 'title' || (S === 'plan'))) Sound.play('clock', sec % 2); }
      if (S === 'focus' && g.holding && g.prog < 1) {
        g.prog = Math.min(1, g.prog + dt / 4500);
        chg += dt; if (chg > 220) { chg = 0; Sound.play('charge', g.prog); }
        const v = Math.floor(g.prog * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.prog);
        if (g.prog >= 1) {
          g.holding = false; g.fullT = now; Sound.play('full'); setStep('review'); setLocked(true);
          chain([SUBS.a4], () => { Sound.play('unlock'); chain([SUBS.a5], () => { setLocked(false); setStep('done'); }); });
        }
      }
      if (g.prog === 0) lastPct = -1;
      const sh = g.wrongT && now - g.wrongT < 400 && !reduceMotion ? Math.round(Math.sin((now - g.wrongT) / 30) * 3) : 0;

      if (S === 'title' || S === 'plan' || (S === 'focus' && /^block/.test(st || ''))) {
        deskBg(p, I); const P = posDesk(I);
        clockHands(ctx, P.clock, now);
        if (S === 'title') {
          glow(ctx, P.planner.x, P.planner.by - P.planner.h / 2, 46, '255,240,170', 0.35 + (reduceMotion ? 0 : Math.sin(now / 500) * 0.1));
          plannerS(ctx, I, P.planner.x, P.planner.by + (reduceMotion ? 0 : Math.sin(now / 600) * 1.2), P.planner.h, now);
          sparkles(ctx, now, P.planner.x, P.planner.by - P.planner.h / 2, 30, 6);
        } else if (S === 'plan') {
          if (g.todoT) {   // sổ to-do list bay lên giữa tranh
            const a = Math.min(1, (now - g.todoT) / 700), e = 1 - Math.pow(1 - a, 3);
            ctx.fillStyle = `rgba(10,8,20,${0.45 * e})`; ctx.fillRect(0, 0, W, H);
            const x = P.planner.x + (78 - P.planner.x) * e, by = P.planner.by + (150 - P.planner.by) * e, h = P.planner.h + (100 - P.planner.h) * e;
            glow(ctx, x, by - h / 2, h, '255,240,170', 0.3 * e); plannerS(ctx, I, x + sh, by, h, now);
          } else plannerS(ctx, I, P.planner.x + sh, P.planner.by, P.planner.h, now);
          if (g.prioT && !g.todoT) sparkles(ctx, now, 70, 60, 40, 8);
        } else {   // khiên chặn thông báo
          const on = g.shieldT, a = on ? Math.min(1, (now - on) / 500) : 0;
          if (!reduceMotion && now - lastNote > (on ? 650 : 900)) { lastNote = now; g.notes.push({ t: now, k: g.notes.length, y: 30 + Math.random() * 90 }); if (started.current) Sound.play('notif'); }
          g.notes = g.notes.filter(n => now - n.t < 2600);
          const cx = 150, cy = 92;
          if (on) { glow(ctx, cx, cy, 70 * a, '120,190,255', 0.45 * a); ctx.strokeStyle = `rgba(150,210,255,${0.7 * a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 52 * a + (reduceMotion ? 0 : Math.sin(now / 150) * 1.5), 0, 7); ctx.stroke(); ctx.lineWidth = 1; }
          g.notes.forEach(n => {
            const q = (now - n.t) / 2600; let x = W + 16 - q * 260, y = n.y, al = 1;
            if (on && x < cx + 58) { const b = (cx + 58 - x) / 40; x = cx + 58 + b * 30; y = n.y - b * 30; al = Math.max(0, 1 - b); if (b > 0 && b < 0.08 && !n.hit) { n.hit = 1; Sound.play('block'); } }
            if (al > 0) notif(ctx, x, y, n.k, al);
          });
          ctx.save(); ctx.globalAlpha = on ? 1 : 0.35;
          shieldS(ctx, I, cx, cy + 32 + (1 - a) * 10, 64 + a * 16); ctx.restore();
          if (on) sparkles(ctx, now, cx, cy, 46, 8);
        }
      } else if (S === 'focus') {   // góc thư giãn: giữ nút nạp năng lượng
        breakBg(p, I); const P = posBreak(I);
        if (!reduceMotion) for (let k = 0; k < 3; k++) { const q = ((now / 1600) + k / 3) % 1; ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - q)})`; ctx.fillRect(P.cup.x - 3 + k * 3 + Math.sin(now / 300 + k) * 2, P.cup.y - 6 - q * 16, 2, 3); }   // hơi trà
        if (g.holding || g.prog > 0) { glow(ctx, 160, 100, 90, '255,230,150', 0.25 * g.prog); if (!reduceMotion && g.holding) for (let k = 0; k < 8; k++) { const q = ((now / 1200) + k / 8) % 1; ctx.fillStyle = k % 2 ? '#8af8a0' : '#fff6a0'; ctx.fillRect(40 + k * 32 + Math.sin(now / 400 + k) * 4, 170 - q * 120, 2, 2); ctx.fillRect(39 + k * 32 + Math.sin(now / 400 + k) * 4, 171 - q * 120, 4, 0.6); } }
        battery(ctx, 112, 10, 96, 16, g.prog, now);
        if (g.fullT) {   // sổ kế hoạch xoay vòng "review & adjust"
          const a = Math.min(1, (now - g.fullT) / 600);
          ctx.fillStyle = `rgba(10,8,20,${0.35 * a})`; ctx.fillRect(0, 34, W, H - 34);
          const r = 34, cx = 250, cy = 104, sp = reduceMotion ? 0 : now / 500;
          ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r, sp, sp + 2.4); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, r, sp + 3.14, sp + 5.5); ctx.stroke(); ctx.lineWidth = 1;
          [sp + 2.4, sp + 5.5].forEach(e => { const x = cx + Math.cos(e) * r, y = cy + Math.sin(e) * r; ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.moveTo(x + Math.cos(e + 1.57) * 6, y + Math.sin(e + 1.57) * 6); ctx.lineTo(x + Math.cos(e) * 5, y + Math.sin(e) * 5); ctx.lineTo(x - Math.cos(e) * 5, y - Math.sin(e) * 5); ctx.fill(); });
          plannerS(ctx, I, cx, cy + 22 * a, 44 * a, now);
        }
      } else if (S === 'finish') {
        deskBg(p, I); ctx.fillStyle = 'rgba(10,8,20,.55)'; ctx.fillRect(0, 0, W, H);
        if (!reduceMotion) for (let k = 0; k < 16; k++) { const q = ((now / 2600) + k / 16) % 1; ctx.fillStyle = ['#ffe27a', '#ffffff', '#8ad8f8', '#8af8a0'][k % 4]; ctx.fillRect((k * 41 + Math.sin(now / 600 + k) * 6) % W, q * H, 2, 2); }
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
  const pickPrio = ok => {
    touch(); if (locked) return; clearLater();
    if (!ok) { G.current.wrongT = performance.now(); setWrong('EASIEST & MOST FUN FIRST'); Sound.play('wrong'); say(SUBS.w1); return; }
    G.current.prioT = performance.now(); setWrong(''); setLocked(true); setStep('prioOk'); Sound.play('correct'); later(250, () => Sound.play('sparkle'));
    chain([SUBS.a1], () => { setLocked(false); setStep('todo'); say(SUBS.q2); });
  };
  const makeTodo = () => {
    touch(); clearLater(); Sound.play('click'); G.current.todoT = performance.now(); setLocked(true); setStep('list');
    TODO.forEach((_, i) => later(900 + i * 650, () => { setTicks(i + 1); Sound.play('check'); }));
    later(900 + TODO.length * 650, () => { Sound.play('sparkle'); chain([SUBS.a2], () => { setLocked(false); setStep('done'); }); });
  };
  const block = () => {
    touch(); clearLater(); Sound.play('shield'); G.current.shieldT = performance.now(); setLocked(true); setStep('blocked');
    chain([SUBS.a3], () => { setLocked(false); setStep('blocked-ok'); });
  };
  const toBreak = () => { touch(); clearLater(); Sound.play('swoosh'); const g = G.current; g.fade = reduceMotion ? 0 : 0.0001; setStep('hold'); later(reduceMotion ? 0 : 330, () => say(SUBS.q4)); };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#1e1b4b,inset_3px_3px_0_#818cf8,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const deskStep = scene === 'focus' && (step === 'block' || step === 'blocked' || step === 'blocked-ok');

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} data-step={step} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: hành trình làm chủ thời gian với 5 chiến lược" />
        {scene === 'title' && <div className="absolute left-[18%] right-[32%] top-[40%] bg-black/70 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none" data-title>
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(4.6vw, 36px)' }}>TIME MANAGEMENT<br />MASTER ⏰</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.5vw, 18px)' }} lang="en">5 strategies to manage time effectively</p>
        </div>}
        {scene === 'plan' && step === 'prio' && <div className="absolute left-[3%] top-[4%] w-[46%] flex flex-col gap-1 font-pixel leading-tight" data-tasks style={{ fontSize: 'min(2.6vw, 18px)' }} lang="en">
          <p className="bg-white text-slate-900 border-4 border-black px-2 shadow-[3px_3px_0_#000]" style={{ fontSize: 'min(3vw, 21px)' }}>📌 TODAY’S TASKS</p>
          {[TASKS[2], TASKS[0], TASKS[1]].map(t => <span key={t.en} className="bg-amber-50 text-slate-900 border-2 border-black px-2">{t.icon} {t.en}</span>)}
        </div>}
        {scene === 'plan' && step !== 'prio' && step !== 'list' && step !== 'done' && <div className="absolute left-[3%] top-[4%] w-[52%] flex flex-col gap-1 font-pixel leading-tight pointer-events-none" data-prio style={{ fontSize: 'min(2.6vw, 18px)' }} lang="en">
          <p className={okTag.replace('absolute ', '')} style={{ fontSize: 'min(3vw, 21px)' }}>🎯 PRIORITY LIST</p>
          {TASKS.map((t, i) => <span key={t.en} className={`${t.c} border-2 border-black px-2 animate-[pop_.4s_ease-out_both]`} style={{ animationDelay: i * 0.15 + 's' }}>{i + 1}. {t.icon} {t.en} · <b>{t.tag}</b></span>)}
        </div>}
        {scene === 'plan' && (step === 'list' || step === 'done') && <div className="absolute left-[44%] right-[3%] top-[6%] bg-[#fffaf0] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-2 py-1 font-pixel text-slate-900 leading-tight" data-todo style={{ fontSize: 'min(2.6vw, 18px)' }} lang="en">
          <p className="text-indigo-800" style={{ fontSize: 'min(3.2vw, 23px)' }}>📋 MY TO-DO LIST</p>
          {TODO.map(([t, en, m], i) => <p key={t} className={i < ticks ? 'text-emerald-800' : 'text-slate-500'}>{i < ticks ? '☑' : '☐'} {t} {en} <span className="text-amber-700">· {m}</span></p>)}
          <p className="text-rose-700 mt-0.5">⏳ Time allotted: 1 h 40 min</p>
        </div>}
        {scene === 'plan' && step === 'done' && <p className={`${okTag} left-[3%] bottom-[5%] max-w-[94%]`} data-tag="todo" style={{ fontSize: 'min(3vw, 21px)' }} lang="en">✅ Stay on track & complete tasks within the time allotted!</p>}
        {deskStep && step === 'block' && <p className={`${okTag} left-[3%] top-[4%] bg-rose-200`} style={{ fontSize: 'min(3vw, 21px)' }} lang="en">📱 Ting! Social media is calling...</p>}
        {deskStep && step !== 'block' && <p className={`${okTag} left-[3%] top-[4%] max-w-[94%]`} data-tag="focus" style={{ fontSize: 'min(3vw, 21px)' }} lang="en">🛡️ Focus on the task at hand & work efficiently!</p>}
        {scene === 'focus' && !deskStep && <p className="absolute font-pixel text-white bg-black/70 border-2 border-white px-1 pointer-events-none leading-none" data-energy={step === 'hold' ? pct : 100} style={{ left: '35%', top: '16%', fontSize: 'min(2.4vw, 17px)' }} lang="en">⚡ ENERGY · {step === 'hold' ? pct : 100}%</p>}
        {scene === 'focus' && (step === 'review' || step === 'done') && <p className={`${okTag} left-[3%] top-[26%] max-w-[60%]`} data-tag="burnout" style={{ fontSize: 'min(3vw, 21px)' }} lang="en">💪 Increase productivity & prevent burnout!</p>}
        {scene === 'focus' && step === 'done' && <p className={`${okTag} left-[3%] bottom-[6%] max-w-[64%] bg-sky-200 text-sky-950`} data-tag="review" style={{ fontSize: 'min(3vw, 21px)' }} lang="en">🔄 Regularly review & adjust your schedule!</p>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[4%] top-[4%] bg-[#fffaf0] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-2 py-1 pointer-events-none font-pixel" data-board>
            <p className="text-center leading-none text-indigo-800" style={{ fontSize: 'min(3.8vw, 28px)' }}>⏰ 5 GOLDEN STRATEGIES</p>
            <ul className="grid grid-cols-1 gap-y-[0.4vw] sm:gap-y-0.5 mt-1" style={{ fontSize: 'min(2.6vw, 18px)' }}>
              {STRATS.map(s => <li key={s.n} className="leading-tight text-slate-900 border-l-4 border-yellow-400 pl-1">{s.icon} <b lang="en">{s.n}. {s.en}</b> <span className="text-slate-600">— {s.vi}</span></li>)}
            </ul>
          </div>)}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-sky-300 leading-none mb-1 flex-1">{sub.who}</p>
          {sub.v && <button type="button" onClick={() => { touch(); Sound.voice(sub.v, plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>}
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-sky-100 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => go('plan'))}>START TIME QUEST ⏰</button>}
          {scene === 'plan' && step === 'prio' && !locked && [['MOST IMPORTANT & URGENT FIRST', true], ['EASIEST & MOST FUN FIRST', false]].map(([label, ok]) =>
            <button key={label} className={`${plain} ${wrong === label ? 'ring-4 ring-rose-400' : ''}`} data-ok={ok ? 1 : 0} onClick={() => pickPrio(ok)}>{label}</button>)}
          {scene === 'plan' && step === 'todo' && <button className={gold} onClick={makeTodo}>CREATE SCHEDULE / TO-DO LIST 📋</button>}
          {scene === 'plan' && step === 'done' && <button className={gold} onClick={click(() => go('focus'))}>NEXT ▶</button>}
          {scene === 'focus' && step === 'block' && <button className={`${plain} bg-rose-800`} onClick={block}>SAY NO TO SOCIAL MEDIA 🚫</button>}
          {scene === 'focus' && step === 'blocked-ok' && <button className={gold} onClick={toBreak}>TAKE A BREAK ☕ ▶</button>}
          {scene === 'focus' && step === 'hold' && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để nghỉ giải lao và nạp năng lượng">
              <span className="relative">HOLD FOR BREAK & SELF-CARE ☕ · {pct}%</span>
            </button>)}
          {scene === 'focus' && step === 'done' && <button className={gold} onClick={click(() => go('finish'))}>FINISH ▶</button>}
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


/* ========================= PHẦN 2: BẬC THẦY QUẢN LÝ THỜI GIAN 16-BIT ========================= */
// Nguyên văn bài đọc, mỗi dòng một câu (câu chứa bằng chứng được tô vàng). Dòng 0 là tiêu đề (Claude đặt, bài gốc không có tiêu đề); dòng 1–9 = 1 đoạn.
const SENTENCES = DECK ? DECK.sentences : [
  'Time Management',
  'We can manage our time effectively by following some of these strategies.',
  'Firstly, it is important to set clear and realistic goals and prioritise tasks accordingly.',
  'This means that you must identify what is the most important and urgent and allocate time and resources accordingly.',
  'Next, creating a schedule or to-do list can be helpful in staying on track and ensuring that all tasks are completed within the time allotted.',
  'Thirdly, it is important to learn to say no to distractions and time-wasting activities such as checking social media.',
  'Instead, you should focus on the task at hand and work efficiently to complete it.',
  'Additionally, taking regular breaks and scheduling time for self-care activities can help increase productivity and prevent burnout.',
  'Finally, it is essential to regularly review and adjust your schedule to ensure that you are making progress towards your goals and accommodating yourself to any working conditions in your life.',
  'By following these tips, you can make the most of your time, be more productive, and achieve success in all aspects of your life.'
];
const VOCAB = DECK ? DECK.vocab : {
  'realistic goals': { type: 'n. phr.', vi: 'mục tiêu thực tế (có thể đạt được)' },
  'prioritise': { type: 'v.', vi: 'ưu tiên, sắp xếp theo thứ tự quan trọng' },
  'urgent': { type: 'adj.', vi: 'khẩn cấp, cần làm ngay' },
  'allocate': { type: 'v.', vi: 'phân bổ, dành (thời gian, nguồn lực) cho' },
  'staying on track': { type: 'v. phr.', vi: 'đi đúng hướng, bám sát kế hoạch' },
  'time allotted': { type: 'n. phr.', vi: 'thời gian được phân bổ / đã định' },
  'distractions': { type: 'n. (số nhiều)', vi: 'những thứ gây xao nhãng' },
  'focus on the task at hand': { type: 'v. phr.', vi: 'tập trung vào việc đang làm' },
  'prevent burnout': { type: 'v. phr.', vi: 'ngăn ngừa tình trạng kiệt sức' },
  'review and adjust': { type: 'v. phr.', vi: 'xem lại và điều chỉnh' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(realistic goals|prioritise|urgent|allocate|staying on track|time allotted|distractions|focus on the task at hand|prevent burnout|review and adjust)\b/gi;
const OPT4 = ['prioritise', 'distractions', 'burnout', 'adjust'];
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'Taking regular breaks and time for self-care can help increase productivity and prevent burnout.', answer: 'True', ev: 7,
    explain: 'Đúng. **Nghỉ giải lao thường xuyên** (taking regular breaks) và dành thời gian chăm sóc bản thân giúp **tăng năng suất** và **tránh kiệt sức** (prevent burnout).' },
  { type: 'tf', q: 'After you make a schedule, you should never change it.', answer: 'False', ev: 8,
    explain: 'Sai. Bài đọc nói cần **thường xuyên xem lại và điều chỉnh** (regularly review and adjust) lịch trình để tiến tới mục tiêu và thích nghi với hoàn cảnh.' },
  { type: 'gap', q: 'Set clear and realistic goals and ____ tasks accordingly.', options: OPT4, answer: 'prioritise', ev: 2,
    explain: 'Đặt mục tiêu rõ ràng, thực tế và **ưu tiên** (prioritise) công việc cho phù hợp — làm việc quan trọng, khẩn cấp nhất trước.' },
  { type: 'gap', q: 'Learn to say no to ____ and time-wasting activities such as checking social media.', options: OPT4, answer: 'distractions', ev: 5,
    explain: 'Học cách nói không với **những thứ gây xao nhãng** (distractions) và hoạt động lãng phí thời gian như lướt mạng xã hội.' },
  { type: 'mc', q: 'Which is an example of a time-wasting activity in the passage?', options: [
      'Checking social media.',
      'Creating a to-do list.',
      'Taking regular breaks.',
      'Reviewing your schedule.'],
    answer: 'Checking social media.', ev: 5,
    explain: 'Ví dụ về hoạt động lãng phí thời gian trong bài là **lướt mạng xã hội** (checking social media). Ba lựa chọn còn lại đều là chiến lược quản lý thời gian tốt.' },
  { type: 'mc', q: 'Why is creating a schedule or to-do list helpful?', options: [
      'It helps you stay on track and complete all tasks within the time allotted.',
      'It gives you more time to check social media.',
      'It means you never need to take a break.',
      'It makes every task easy and fun.'],
    answer: 'It helps you stay on track and complete all tasks within the time allotted.', ev: 4,
    explain: 'Lịch trình hay danh sách việc cần làm giúp em **đi đúng hướng** (staying on track) và hoàn thành mọi việc trong **thời gian đã định** (time allotted).' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "Firstly, you should set clear and realistic goals.", answer: "True", ev: 2,
    explain: "Đúng. Việc đầu tiên là **đặt mục tiêu rõ ràng, thực tế** (clear and realistic goals)." },
  { type: 'tf', q: "Checking social media helps you complete your tasks faster.", answer: "False", ev: 5,
    explain: "Sai. Lướt mạng xã hội là việc **tốn thời gian** (time-wasting)." },
  { type: 'tf', q: "A to-do list can help you stay on track.", answer: "True", ev: 4,
    explain: "Đúng. **To-do list** giúp em **đi đúng kế hoạch** (staying on track)." },
  { type: 'tf', q: "You should focus on many different things while doing a task.", answer: "False", ev: 6,
    explain: "Sai. Em nên **tập trung vào việc đang làm** (focus on the task at hand)." },
  { type: 'gap', q: "Taking regular breaks can help prevent ____.", options: ["burnout", "success", "progress", "friendship"], answer: "burnout", ev: 7,
    explain: "**Burnout** = **kiệt sức**. Nghỉ giải lao đều đặn giúp tránh kiệt sức." },
  { type: 'gap', q: "It is essential to regularly review and ____ your schedule.", options: ["adjust", "forget", "lose", "hide"], answer: "adjust", ev: 8,
    explain: "**Adjust** = **điều chỉnh**. Em nên xem lại và điều chỉnh lịch thường xuyên." },
  { type: 'gap', q: "You must identify what is the most important and ____.", options: ["urgent", "boring", "expensive", "enjoyable"], answer: "urgent", ev: 3,
    explain: "**Urgent** = **gấp, khẩn cấp**." },
  { type: 'gap', q: "Focus on the task at hand and work ____ to complete it.", options: ["efficiently", "carelessly", "slowly", "noisily"], answer: "efficiently", ev: 6,
    explain: "**Efficiently** = **một cách hiệu quả**." },
  { type: 'mc', q: "What should you do with distractions?", options: ["Say no to them.", "Put them at the top of your list.", "Share them with your friends.", "Do them before your tasks."], answer: "Say no to them.", ev: 5,
    explain: "Em cần học cách **nói không** (say no) với những thứ gây xao nhãng." },
  { type: 'mc', q: "What can regular breaks help increase?", options: ["Productivity", "Burnout", "Distractions", "Homework"], answer: "Productivity", ev: 7,
    explain: "Nghỉ giải lao giúp **tăng năng suất** (increase productivity)." },
  { type: 'mc', q: "Why should you regularly review your schedule?", options: ["To make sure you are making progress towards your goals", "To have more time for social media", "To avoid setting any goals", "To make your to-do list much longer"], answer: "To make sure you are making progress towards your goals", ev: 8,
    explain: "Để chắc rằng em **đang tiến gần tới mục tiêu** (making progress towards your goals)." },
  { type: 'mc', q: "What can you achieve by following these tips?", options: ["Success in all aspects of your life", "More distractions at work", "A life without any goals", "A longer working day"], answer: "Success in all aspects of your life", ev: 9,
    explain: "Em có thể **thành công trong mọi mặt của cuộc sống** (success in all aspects of your life)." }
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
      <h3 className="font-pixel text-3xl text-indigo-800 text-center leading-none mb-2">⏰ {L(0)}</h3>
      <p data-para="1" className="indent-6">{[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => <React.Fragment key={i}>{L(i)} </React.Fragment>)}</p>
      <div className="mt-4 grid gap-1 text-[15px] leading-snug" data-strats>
        {STRATS.map(s => <p key={s.n} className="bg-white/70 border-l-4 border-indigo-400 px-2 py-0.5"><b>{s.icon} {s.n}. {s.en}</b> <span className="text-slate-600" lang="vi">— {s.vi}</span></p>)}
      </div>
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
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · Time Management"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">⏰ BẬC THẦY QUẢN LÝ THỜI GIAN 16-BIT</h2>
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã trở thành Bậc thầy quản lý thời gian.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">TIME MANAGEMENT MASTER</h1>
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
