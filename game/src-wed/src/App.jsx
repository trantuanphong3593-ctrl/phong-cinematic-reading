/* =====================================================================
   WEDDING TRADITIONS AROUND THE WORLD — Bài 34, Lớp 8 · Unit 5 (Our customs and traditions) · Reading (Workbook)
   Phần 1: Intro canvas 320x180 (4 cảnh): vườn cưới châu Âu, cánh hoa bay, cốc "coupe de mariage" → chọn ý nghĩa uống chung cốc (Pháp)
     + giữ nút thắp ngọn nến lớn bằng nến kết hoa & ruy băng (Đức) → chọn người tung hoa + mưa cánh hoa (Ấn Độ) → thiệp 3 phong tục.
     Giọng AI Kokoro: bài đọc bf_isabella, câu hướng dẫn af_heart (tools/gen-wed.py).
   Phần 2: Game bài học "Chuyên gia phong tục cưới 16-bit" (Tailwind, 2 cột): bài đọc có 6 ô trống tự điền chữ xanh khi trả lời,
     2 vòng câu hỏi (6 câu điền từ A/B/C/D đúng đề gốc + 3 câu đọc hiểu nhanh), nút Nghe cả bài. Phần 3: Luyện tập (Practice.jsx).
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (12/2026, tools/gen-wed-img.py); cô dâu chú rể Đức, Ấn Độ và anh trai chú rể là ảnh riêng (SPR).
     Canvas vẽ gấp đôi (K = 2). Ô ảnh nào giáo viên xoá / tải lỗi thì vẫn dùng tranh pixel tự vẽ. Ngọn lửa, nến lớn, cánh hoa vẽ bằng code.
   Âm thanh retro tự tạo bằng Web Audio (chuông cưới 8-bit, quẹt diêm thắp nến, tung hoa lấp lánh, bấm nút, đúng/sai, nhạc chiến thắng). Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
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
import IMG_EUROPE from './img/europe.webp';
import IMG_INDIA from './img/india.webp';
import IMG_CUP from './img/cup.png';
import IMG_CANDLES from './img/candles.png';
import IMG_COUPLE from './img/couple.png';
import IMG_ICOUPLE from './img/icouple.png';
import IMG_BROTHER from './img/brother.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/cup.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  europeWeddingBg: IMG_EUROPE,       // vườn cưới châu Âu (Pháp & Đức): nhà nguyện đá, cổng hoa, bàn nhỏ, ghế trắng (16:9) — ảnh Gemini 16-bit
  indiaWeddingBg: IMG_INDIA,         // lễ cưới Ấn Độ rực rỡ: rạp cưới (mandap) kết hoa vạn thọ (16:9)
  frenchCupSprite: IMG_CUP,          // cốc 2 quai "coupe de mariage" — PNG tách nền
  germanCandlesSprite: IMG_CANDLES   // đôi nến cưới kết hoa & ruy băng — PNG tách nền (game tự vẽ ngọn lửa)
};
/* Ảnh Gemini dùng riêng trong game (không nằm trong modal ảnh) */
const SPR = {};
Object.entries({ couple: IMG_COUPLE, icouple: IMG_ICOUPLE, brother: IMG_BROTHER })
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  europeWeddingBg: { name: 'Lễ cưới châu Âu (Pháp & Đức)', hint: 'Ảnh ngang 16:9 (vd 640x360); chừa bãi cỏ ở đáy, bàn nhỏ ở giữa' },
  indiaWeddingBg: { name: 'Lễ cưới Ấn Độ', hint: 'Ảnh ngang 16:9; rạp cưới ở giữa, sàn trống ở đáy' },
  frenchCupSprite: { name: 'Cốc 2 quai “coupe de mariage” (tách nền)', hint: 'PNG nền trong suốt' },
  germanCandlesSprite: { name: 'Đôi nến cưới kết hoa & ruy băng (tách nền)', hint: 'PNG nền trong suốt, 2 cây nến đứng, bấc ở trên cùng' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-34';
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

/* ========================= TRANH PIXEL BÀI 34 ========================= */
/* Vẽ một lần vào canvas phụ 320x180 rồi dùng lại */
const CACHE = {};
function cached(key, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const q = c.getContext('2d'); q.imageSmoothingEnabled = false; fn(pen(q)); return (CACHE[key] = c);
}
const TABLE = { x: 186, y: 149 };                 // bàn nhỏ dưới cổng hoa (ảnh lễ cưới châu Âu)
const BIG = { x: 186, y: 149, h: 30 };            // ngọn nến lớn đặt trên bàn (vẽ bằng code)
const COUPLE = { x: 112, by: 178, h: 76 };        // cô dâu & chú rể Đức
const MANDAP = { x: 202, by: 141, h: 56 };        // cô dâu & chú rể Ấn Độ dưới rạp cưới
const BRO = { x: 92, by: 178, h: 70 };           // anh / em trai chú rể
const CANDLE_TIPS = [[0.32, 0.01], [0.66, 0.01]];   // đầu bấc 2 cây nến (tỉ lệ trên sprite nến)

/* --- Vườn cưới châu Âu (dự phòng khi không có ảnh) --- */
function drawEurope(p) {
  const { R, disc, line } = p;
  p.sky(0, 110, '#6fb4ea', '#dff1ff');
  disc(60, 30, 22, 7, '#ffffff'); disc(250, 24, 26, 7, '#ffffff');
  for (let x = 0; x < W; x++) R(x, 92 + Math.sin(x / 30) * 6, 1, 40, '#7cc070');
  R(0, 120, W, 60, '#5aa84a'); for (let i = 0; i < 90; i++) R(hash(i, 3) * W, 122 + hash(i, 4) * 56, 2, 1, '#78c060');
  R(230, 40, 80, 100, '#cbb89a'); for (let y = 0; y < 26; y++) R(226 + y * 1.6, 40 - y, 88 - y * 3.2, 1, '#7a5a42');
  R(262, 18, 16, 24, '#cbb89a'); R(266, 24, 8, 10, '#3a2a20'); R(262, 92, 18, 48, '#6a4a32');
  for (let a = 0; a <= 40; a++) { const an = Math.PI * a / 40, x = TABLE.x - Math.cos(an) * 26, y = 132 - Math.sin(an) * 50; disc(x, y, 3, 3, a % 3 ? '#ffffff' : '#ffc0d0'); }
  R(TABLE.x - 27, 132, 3, 42, '#e8e8e8'); R(TABLE.x + 24, 132, 3, 42, '#e8e8e8');
  R(TABLE.x - 14, TABLE.y, 28, 4, '#ffffff'); R(TABLE.x - 12, TABLE.y + 4, 2, 12, '#7a4a2a'); R(TABLE.x + 10, TABLE.y + 4, 2, 12, '#7a4a2a');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = 14 + c * 18 + r * 4, y = 140 + r * 12; R(x, y, 10, 3, '#ffffff'); R(x, y - 8, 2, 14, '#ffffff'); R(x + 8, y, 2, 8, '#ffffff'); }
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const x = 244 + c * 18 - r * 4, y = 140 + r * 12; R(x, y, 10, 3, '#ffffff'); R(x + 8, y - 8, 2, 14, '#ffffff'); R(x, y, 2, 8, '#ffffff'); }
  line(0, 0, 0, 0, '#000');
}
function europeBg(p, I) {
  if (I.europeWeddingBg) cover(p.g, I.europeWeddingBg, 0, 0, W, H);
  else p.g.drawImage(cached('europe', drawEurope), 0, 0);
}
/* --- Rạp cưới Ấn Độ (dự phòng) --- */
function drawIndia(p) {
  const { R, disc } = p;
  p.sky(0, 90, '#ffb35a', '#ffe8b0');
  R(0, 30, W, 100, '#f0c890'); for (let x = 8; x < W; x += 40) { R(x, 40, 20, 34, '#d8a060'); disc(x + 10, 40, 10, 10, '#d8a060'); }
  R(0, 130, W, 50, '#e8b878'); for (let i = 0; i < 12; i++) disc(20 + i * 26, 168, 8, 3, i % 2 ? '#e8504a' : '#f2c230');
  const x0 = MANDAP.x - 60, x1 = MANDAP.x + 56;
  R(x0 - 6, 24, x1 - x0 + 16, 10, '#c0302a'); for (let x = x0 - 6; x < x1 + 10; x += 8) disc(x + 4, 36, 4, 4, '#ff9a20');
  [x0, x1].forEach(x => { R(x, 30, 6, 116, '#d89a30'); for (let y = 36; y < 140; y += 8) disc(x + 3, y, 4, 3, y % 16 ? '#ff9a20' : '#ffd030'); });
  R(x0 + 6, 34, 20, 70, '#e85a8a'); R(x1 - 20, 34, 20, 70, '#e85a8a');
  R(x0 - 10, 146, x1 - x0 + 26, 10, '#b8302a'); R(x0 - 10, 146, x1 - x0 + 26, 2, '#ffd030');
  [40, 280].forEach(x => { R(x - 3, 140, 6, 20, '#c89a30'); disc(x, 138, 4, 3, '#ffcf40'); });
}
function indiaBg(p, I) {
  if (I.indiaWeddingBg) cover(p.g, I.indiaWeddingBg, 0, 0, W, H);
  else p.g.drawImage(cached('india', drawIndia), 0, 0);
}
/* --- Cốc 2 quai, nến cưới, nến lớn, nhân vật (dự phòng) --- */
function drawCup(g, cx, by, h) {
  const s = h / 30;
  g.save(); g.translate(cx, by); g.scale(s, s);
  const R = (x, y, w, hh, c) => { g.fillStyle = c; g.fillRect(x, y, w, hh); };
  R(-8, -30, 16, 3, '#e8e8f0'); R(-7, -27, 14, 10, '#c8ccd8'); R(-5, -17, 10, 3, '#b0b4c4'); R(-2, -14, 4, 9, '#b0b4c4'); R(-7, -5, 14, 3, '#c8ccd8');
  R(-6, -26, 3, 8, '#ffffff');
  [-1, 1].forEach(d => { R(d * 8 - (d < 0 ? 3 : 0), -27, 3, 2, '#b0b4c4'); R(d * 11 - (d < 0 ? 1 : 0), -27, 2, 8, '#b0b4c4'); R(d * 8 - (d < 0 ? 3 : 0), -21, 3, 2, '#b0b4c4'); });
  g.restore();
}
function drawCandles(g, cx, by, h) {
  const s = h / 36;
  g.save(); g.translate(cx, by); g.scale(s, s);
  const R = (x, y, w, hh, c) => { g.fillStyle = c; g.fillRect(x, y, w, hh); };
  [-9, 9].forEach((x, i) => {
    R(x - 2, -36, 4, 34, '#fffaf0'); R(x - 2, -36, 1, 34, '#ffffff'); R(x, -38, 1, 2, '#333');
    R(x - 5, -16, 10, 3, i ? '#7ab8ff' : '#ff9ac0'); R(x - 3, -13, 2, 7, i ? '#7ab8ff' : '#ff9ac0'); R(x + 2, -13, 2, 6, i ? '#7ab8ff' : '#ff9ac0');
    [[-4, -19], [3, -20], [-1, -22]].forEach(([dx, dy], k) => R(x + dx, dy, 3, 3, ['#ff6080', '#ffffff', '#ffd040'][k]));
    R(x - 4, -3, 8, 3, '#d8c8a0');
  });
  g.restore();
}
function bigCandle(g, t, lit) {   // lit 0..1
  const { x, y, h } = BIG;
  g.fillStyle = '#fffaf0'; g.fillRect(x - 6, y - h, 12, h); g.fillStyle = '#ffffff'; g.fillRect(x - 6, y - h, 3, h);
  g.fillStyle = '#e8dcc0'; g.fillRect(x - 7, y - 2, 14, 2); g.fillStyle = '#333'; g.fillRect(x, y - h - 3, 1, 3);
  g.fillStyle = '#ffd0e0'; for (let k = 0; k < 5; k++) g.fillRect(x - 6, y - h + 8 + k, 12, 1);
  if (lit > 0) flame(g, x + 0.5, y - h - 3, 1.6 * lit, t);
}
function flame(g, x, y, s, t) {
  const f = reduceMotion ? 0 : Math.sin(t / 70 + x) * 0.6;
  glow(g, x, y - 3 * s, 14 * s, '255,200,90', 0.55);
  g.fillStyle = '#ff9a20'; g.beginPath(); g.ellipse(x + f * 0.4, y - 3 * s, 2.2 * s, 4.2 * s, 0, 0, 7); g.fill();
  g.fillStyle = '#fff2a0'; g.beginPath(); g.ellipse(x + f * 0.2, y - 2.4 * s, 1.1 * s, 2.4 * s, 0, 0, 7); g.fill();
}
function drawPerson(g, x, by, h, c) {   // người pixel đơn giản: c = { top, bottom, skin, hair, veil }
  const s = h / 60; g.save(); g.translate(x, by); g.scale(s, s);
  const R = (a, b, w, hh, col) => { g.fillStyle = col; g.fillRect(a, b, w, hh); };
  if (c.dress) { R(-11, -32, 22, 32, c.top); R(-9, -38, 18, 8, c.top); } else { R(-6, -24, 5, 24, c.bottom); R(1, -24, 5, 24, c.bottom); R(-8, -42, 16, 20, c.top); }
  R(-8, -42, 16, 4, c.top); R(-11, -40, 3, 16, c.top); R(8, -40, 3, 16, c.top);
  R(-5, -54, 10, 12, c.skin); R(-6, -56, 12, 5, c.hair); if (c.veil) R(-8, -56, 16, 30, 'rgba(255,255,255,.55)');
  if (c.turban) R(-7, -60, 14, 7, c.turban);
  R(-3, -49, 1, 1, '#222'); R(2, -49, 1, 1, '#222');
  g.restore();
}
const P_BRIDE = { dress: 1, top: '#fdfdfd', skin: '#f2cfb0', hair: '#c08040', veil: 1 }, P_GROOM = { top: '#2a3048', bottom: '#20263a', skin: '#f0c8a8', hair: '#4a3020' };
const P_IBRIDE = { dress: 1, top: '#c8203a', skin: '#c88a60', hair: '#1a1010' }, P_IGROOM = { top: '#f2e6c8', bottom: '#f2e6c8', skin: '#c08058', hair: '#1a1010', turban: '#e8a020' };
const P_BRO = { top: '#2a7a9a', bottom: '#f2e6c8', skin: '#c08058', hair: '#1a1010' };
function cupS(p, I, cx, by, h) { if (I.frenchCupSprite) sprite(p.g, I.frenchCupSprite, cx, by, h); else drawCup(p.g, cx, by, h); }
function candlesS(p, I, cx, by, h) {   // trả về vị trí 2 đầu bấc
  const im = I.germanCandlesSprite;
  if (im) { sprite(p.g, im, cx, by, h); const w = im.naturalWidth * h / im.naturalHeight; return CANDLE_TIPS.map(([fx, fy]) => [cx - w / 2 + fx * w, by - h + fy * h]); }
  drawCandles(p.g, cx, by, h); const s = h / 36; return [[cx - 9 * s, by - 38 * s], [cx + 9 * s, by - 38 * s]];
}
function couple(p, t) {
  if (ready('couple')) sprite(p.g, SPR.couple, COUPLE.x, COUPLE.by, COUPLE.h, 1, 0, reduceMotion ? 0 : Math.sin(t / 700) * 0.008);
  else { drawPerson(p.g, COUPLE.x - 12, COUPLE.by, COUPLE.h * 0.92, P_BRIDE); drawPerson(p.g, COUPLE.x + 12, COUPLE.by, COUPLE.h, P_GROOM); }
}
function indianCouple(p, t) {
  if (ready('icouple')) sprite(p.g, SPR.icouple, MANDAP.x, MANDAP.by, MANDAP.h, 1, 0, reduceMotion ? 0 : Math.sin(t / 700) * 0.008);
  else { drawPerson(p.g, MANDAP.x - 12, MANDAP.by, MANDAP.h * 0.92, P_IBRIDE); drawPerson(p.g, MANDAP.x + 12, MANDAP.by, MANDAP.h, P_IGROOM); }
}
function brother(p, t, hop) {
  const j = hop && !reduceMotion ? Math.abs(Math.sin(t / 160)) * 3 : 0;
  if (ready('brother')) sprite(p.g, SPR.brother, BRO.x, BRO.by - j, BRO.h, -1, 0, reduceMotion ? 0 : Math.sin(t / 600) * 0.01);
  else drawPerson(p.g, BRO.x, BRO.by - j, BRO.h, P_BRO);
}
const PETAL_C = ['#ff5a8a', '#ffb0c8', '#ffd040', '#ff8a20', '#ffffff', '#e8203a', '#c070ff'];
function petals(g, list, t) {
  list.forEach(q => {
    const a = (t - q.t0) / 1000; if (a < 0) return;
    const x = q.x + q.vx * a + Math.sin(a * 3 + q.ph) * 4, y = q.y + q.vy * a + 26 * a * a;
    if (y > H + 4) return;
    g.fillStyle = q.c; const w = Math.abs(Math.cos(a * 5 + q.ph)) * 2 + 1; g.fillRect(Math.round(x), Math.round(y), Math.round(w), 2);
  });
}
function softPetals(g, t, n = 18) {   // cánh hoa rơi nhẹ ở màn tiêu đề
  for (let k = 0; k < n; k++) {
    const sp = 14 + hash(k, 1) * 10, y = ((reduceMotion ? 0 : t / 1000 * sp) + hash(k, 2) * 200) % 200 - 10, x = (hash(k, 3) * W + Math.sin(t / 900 + k) * 10 + W) % W;
    g.fillStyle = k % 3 ? '#ffd0e0' : '#ffffff'; g.fillRect(Math.round(x), Math.round(y), 2, 1 + (k % 2));
  }
}
function heartsUp(g, x, y, t0, t) {
  for (let k = 0; k < 8; k++) {
    const a = ((t - t0) / 1600 + k / 8) % 1, hx = x + Math.sin(k * 2.1 + a * 6) * 18, hy = y - a * 60;
    g.globalAlpha = 1 - a; g.fillStyle = k % 2 ? '#ff5a8a' : '#ffb0c8';
    [[0, 0, 2, 1], [3, 0, 2, 1], [-1, 1, 7, 2], [0, 3, 5, 1], [1, 4, 3, 1], [2, 5, 1, 1]].forEach(([dx, dy, w, h]) => g.fillRect(Math.round(hx + dx), Math.round(hy + dy), w, h));
  }
  g.globalAlpha = 1;
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  t1: { who: 'Wedding Traditions', v: 'n0', en: "Let's start a [world tour] of [wedding traditions]!", vi: 'Cùng bắt đầu chuyến [du lịch vòng quanh thế giới] tìm hiểu [phong tục cưới] nào!' },
  fr: { who: 'France', v: 'v1', en: 'A lovely [custom] from France is the “coupe de mariage”, a cup with two [handles]. The cup was kept to be used from one [generation] to another. Drinking from the same cup shows “[togetherness]”.', vi: 'Một [phong tục] đáng yêu của Pháp là “coupe de mariage”, chiếc cốc có hai [quai]. Chiếc cốc được giữ lại để dùng từ [thế hệ] này sang thế hệ khác. Uống chung một cốc thể hiện “[sự gắn kết]”.' },
  ask1: { who: 'France', v: 'n1', en: 'What does drinking from the same cup show? Choose the right answer!', vi: 'Uống chung một cốc thể hiện điều gì? Chọn đáp án đúng nhé!' },
  no1: { who: 'Gợi ý', v: 'n2', en: 'Not [competition]! The bride and groom share one cup.', vi: 'Không phải [sự cạnh tranh]! Cô dâu chú rể uống chung một cốc mà.' },
  fr2: { who: 'France', v: 'v2', en: 'Today, [the same] custom is still popular at many weddings, and the two-handled cup adds a special touch to modern weddings. In the past, these cups [were] very difficult to find.', vi: 'Ngày nay, [chính] phong tục này vẫn phổ biến ở nhiều đám cưới, và chiếc cốc hai quai làm đám cưới hiện đại thêm đặc biệt. Ngày xưa, những chiếc cốc này [rất khó tìm].' },
  de: { who: 'Germany', v: 'v3', en: 'At a wedding in Germany, the [bride and groom] hold candles with flowers and [ribbons]. This beautiful old [tradition] could be included in a wedding today.', vi: 'Ở đám cưới tại Đức, [cô dâu và chú rể] cầm nến kết hoa và [ruy băng]. [Truyền thống] xưa đẹp đẽ này có thể đưa vào đám cưới ngày nay.' },
  hold: { who: 'Germany', v: 'n3', en: 'Hold the button to light the [big candle]!', vi: 'Nhấn giữ nút để thắp [ngọn nến lớn]!' },
  de2: { who: 'Germany', v: 'v4', en: 'The [couple] can use their candles to light a big candle at the end of the [ceremony]. These candles could then be used [to light] the big candle.', vi: '[Cặp đôi] có thể dùng nến của mình để thắp một ngọn nến lớn khi [buổi lễ] kết thúc. Những cây nến ấy được dùng [để thắp] ngọn nến lớn.' },
  in1: { who: 'India', v: 'v5', en: 'Flowers have always played a very [important] part in Indian weddings.', vi: 'Hoa luôn đóng vai trò rất [quan trọng] trong đám cưới Ấn Độ.' },
  ask2: { who: 'India', v: 'n4', en: 'Who throws flowers over the couple? Choose the right person!', vi: 'Ai tung hoa lên đầu cặp đôi? Chọn đúng người nhé!' },
  no2: { who: 'Gợi ý', v: 'n5', en: "Not [the chef]! Think of the groom's family.", vi: 'Không phải [đầu bếp]! Hãy nghĩ đến gia đình chú rể.' },
  throw: { who: 'India', v: 'n6', en: 'Press the button to [throw the flowers]!', vi: 'Bấm nút để [tung hoa] nào!' },
  in2: { who: 'India', v: 'v6', en: 'A [lasting tradition] is that the [brother of the groom] throws flowers over the heads of the couple at the end of the ceremony.', vi: 'Một [truyền thống lâu đời] là [anh / em trai của chú rể] tung hoa lên đầu cặp đôi khi buổi lễ kết thúc.' },
  finish: { who: 'Tổng kết', v: 'n7', en: 'What beautiful [wedding traditions] around the world!', vi: 'Những [phong tục cưới] trên thế giới thật đẹp!' }
};
const POINTS = [
  { icon: '🏆', en: 'France: Two-handled Cup', vi: 'cốc “coupe de mariage” truyền qua nhiều thế hệ, uống chung thể hiện sự gắn kết' },
  { icon: '🕯️', en: 'Germany: Candles & Ribbons', vi: 'cô dâu chú rể cầm nến kết hoa, ruy băng, cùng thắp ngọn nến lớn cuối buổi lễ' },
  { icon: '🌸', en: 'India: Throwing Flowers', vi: 'anh / em trai chú rể tung hoa lên đầu cặp đôi khi buổi lễ kết thúc' }
];
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', step: 'france', prog: 0, holding: false, okT: 0, shake: 0, fade: 0, next: null, pet: [], who: false, thrown: 0 });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [step, setStep] = useState('france');
  const [sub, setSub] = useState(SUBS.t1);
  const [pct, setPct] = useState(0);
  const [lit, setLit] = useState(false);
  const [cupOk, setCupOk] = useState(false);
  const [who, setWho] = useState(false);
  const [thrown, setThrown] = useState(false);
  const [wrong, setWrong] = useState('');

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const timers = useRef([]);
  const later = (ms, fn) => { timers.current.push(setTimeout(fn, ms)); };
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const say = useCallback(s => { if (Nghe.cho(() => say(s))) return; Nghe.moi(started, () => say(s)); setSub(s); if (started.current && s.v) Sound.voice(s.v, plainText(s.en)); }, []);
  const chain = (list, done) => Nghe.chain(list, say, done, id => timers.current.push(id), started, () => { clearLater(); chain(list, done); });   // câu trước đọc hết mới sang câu sau
  const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); clearLater(); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []);

  useEffect(() => {
    const g = G.current;
    clearLater();
    if (scene === 'title') chain([SUBS.t1]);
    if (scene === 'europe') { g.step = 'france'; g.prog = 0; g.holding = false; g.okT = 0; setStep('france'); setPct(0); setLit(false); setCupOk(false); setWrong(''); chain([SUBS.fr, SUBS.ask1]); }
    if (scene === 'india') { g.who = false; g.thrown = 0; g.pet = []; g.okT = 0; setWho(false); setThrown(false); setWrong(''); chain([SUBS.in1, SUBS.ask2]); }
    if (scene === 'finish') { say(SUBS.finish); saveProgress({ story: 1 }); Sound.play('weddingBells'); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); Sound.stopLoop(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, crk = 0, struck = false;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (g.scene === 'europe' && g.step === 'germany' && g.holding && g.prog < 1) {
        const before = g.prog;
        g.prog = Math.min(1, g.prog + dt / 6000);
        if (before < 0.08 && g.prog >= 0.08 && !struck) { struck = true; Sound.play('strike'); }
        if (g.prog > 0.25) { crk += dt; if (crk > 260) { crk = 0; Sound.play('flicker'); } }
        const v = Math.floor(g.prog * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.prog);
        if (g.prog >= 1) { g.holding = false; g.okT = now; Sound.play('whoomp'); later(250, () => Sound.play('weddingBells')); setLit(true); clearLater(); chain([SUBS.de2]); }
      }
      if (g.prog === 0) { lastPct = -1; struck = false; }

      if (g.scene === 'title') {
        europeBg(p, I);
        glow(ctx, TABLE.x, TABLE.y - 14, 22, '255,240,200', 0.35 + 0.1 * Math.sin(now / 400));
        cupS(p, I, TABLE.x, TABLE.y + 1, 24);
        softPetals(ctx, now, 26);
      } else if (g.scene === 'europe') {
        europeBg(p, I);
        if (g.step === 'france') {
          ctx.fillStyle = 'rgba(20,10,30,.42)'; ctx.fillRect(0, 0, W, H);
          const bob = reduceMotion ? 0 : Math.sin(now / 500) * 2, sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
          glow(ctx, 160, 100, 60, g.okT ? '255,190,220' : '255,240,200', g.okT ? 0.6 : 0.35);
          cupS(p, I, 160 + sh, 150 + bob, 92);
          if (g.okT) heartsUp(ctx, 160, 90, g.okT, now);
        } else {
          const pr = g.prog, small = lit ? 1 : Math.min(1, pr / 0.25);
          softPetals(ctx, now, 10);
          bigCandle(ctx, now, lit ? 1 : Math.max(0, (pr - 0.9) / 0.1));
          couple(p, now);
          const tips = ready('couple') ? candlesS(p, I, COUPLE.x + COUPLE.h * 0.18, COUPLE.by - COUPLE.h * 0.57 + 22, 36) : candlesS(p, I, COUPLE.x, COUPLE.by - 20, 36);   // nến cầm ở chỗ 2 bàn tay
          if (small > 0) tips.forEach(([x, y]) => flame(ctx, x, y, 0.75 * small, now));
          if (pr > 0.25 && !lit && !reduceMotion) {    // dòng tia lửa bay từ 2 nến nhỏ tới bấc nến lớn
            const tx = BIG.x + 0.5, ty = BIG.y - BIG.h - 4, k = Math.min(1, (pr - 0.25) / 0.65);
            tips.forEach(([x, y], i) => { for (let n = 0; n < 9; n++) { const a = ((now / 700 + n / 9 + i * 0.5) % 1) * k; const px = x + (tx - x) * a, py = y + (ty - y) * a - Math.sin(a * Math.PI) * 22; glow(ctx, px, py, 3, '255,220,120', 0.7); ctx.fillStyle = '#fff2a0'; ctx.fillRect(Math.round(px), Math.round(py), 1, 1); } });
          }
          if (lit) { glow(ctx, BIG.x, BIG.y - BIG.h - 6, 40, '255,210,120', 0.25 + 0.05 * Math.sin(now / 200)); heartsUp(ctx, BIG.x, BIG.y - BIG.h - 10, g.okT, now); }
        }
      } else if (g.scene === 'india') {
        indiaBg(p, I);
        indianCouple(p, now);
        if (g.who) glow(ctx, BRO.x, BRO.by - BRO.h * 0.6, 34, '255,230,150', 0.35 + 0.1 * Math.sin(now / 250));
        const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
        ctx.save(); ctx.translate(sh, 0); brother(p, now, g.who && !g.thrown); ctx.restore();
        if (g.thrown && !reduceMotion && now - g.thrown < 6000 && Math.random() < 0.9) for (let k = 0; k < 6; k++) g.pet.push({ x: Math.random() * W, y: -6, vx: (Math.random() - 0.5) * 12, vy: 18 + Math.random() * 20, t0: now, c: PETAL_C[Math.floor(Math.random() * 7)], ph: Math.random() * 6 });
        if (g.pet.length > 900) g.pet = g.pet.slice(-900);
        petals(ctx, g.pet, now);
        if (g.thrown && reduceMotion) for (let k = 0; k < 160; k++) { ctx.fillStyle = PETAL_C[k % 7]; ctx.fillRect(hash(k, 7) * W, hash(k, 8) * H, 2, 2); }
      } else if (g.scene === 'finish') {
        indiaBg(p, I); ctx.fillStyle = 'rgba(10,8,25,.5)'; ctx.fillRect(0, 0, W, H); softPetals(ctx, now, 30);
      }
      if (g.fade > 0) {
        g.fade += dt / 320;
        if (g.next && g.fade >= 1) { g.scene = g.next; setScene(g.next); g.next = null; g.fade = 1; }
        const a = Math.max(0, Math.min(1, g.next ? g.fade : 2 - g.fade));
        ctx.fillStyle = '#07060f';
        for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) if (hash(x >> 3, y >> 3) < a) ctx.fillRect(x, y, 8, 8);
        if (!g.next && g.fade >= 2) g.fade = 0;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [lit]); // eslint-disable-line react-hooks/exhaustive-deps

  const touch = () => { started.current = true; Sound.unlock(); };
  const holdDown = e => {
    const g = G.current; if (g.prog >= 1) return; e.preventDefault();
    touch(); g.holding = true;
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const pickCup = k => {
    touch(); if (cupOk) return; clearLater();
    if (k === 'comp') { G.current.shake = performance.now(); setWrong('comp'); Sound.play('wrong'); say(SUBS.no1); return; }
    G.current.okT = performance.now(); setCupOk(true); setWrong(''); Sound.play('correct'); later(300, () => Sound.play('weddingBells'));
    chain([SUBS.fr2]);
  };
  const toGermany = () => { touch(); Sound.play('click'); clearLater(); const g = G.current; g.step = 'germany'; g.okT = 0; setStep('germany'); chain([SUBS.de, SUBS.hold]); };
  const pickWho = k => {
    touch(); if (who) return; clearLater();
    if (k === 'chef') { G.current.shake = performance.now(); setWrong('chef'); Sound.play('wrong'); say(SUBS.no2); return; }
    G.current.who = true; setWho(true); setWrong(''); Sound.play('correct'); later(300, () => Sound.play('sparkle'));
    chain([SUBS.throw]);
  };
  const throwFlowers = () => {
    touch(); const g = G.current; if (g.thrown) return; clearLater();
    const now = performance.now(); g.thrown = now; setThrown(true); Sound.play('swoosh'); later(150, () => Sound.play('petals')); later(900, () => Sound.play('petals')); later(1300, () => Sound.play('weddingBells'));
    const hx = BRO.x + 12, hy = BRO.by - BRO.h * 0.75;    // chùm hoa bay từ tay anh trai qua đầu cặp đôi
    for (let k = 0; k < 220; k++) g.pet.push({ x: hx, y: hy, vx: 40 + Math.random() * 130, vy: -(50 + Math.random() * 50), t0: now + Math.random() * 500, c: PETAL_C[k % 7], ph: Math.random() * 6 });
    chain([SUBS.in2]);
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const prog = lit ? 100 : pct;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} data-step={step} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: phong tục cưới ở Pháp, Đức và Ấn Độ" />
        {scene === 'title' && <div className="absolute inset-x-[6%] top-[5%] bg-black/55 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(4.2vw, 33px)' }}>WEDDING TRADITIONS AROUND THE WORLD</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.8vw, 19px)' }}>Phong tục cưới trên thế giới</p>
        </div>}
        {scene === 'title' && <div className="absolute left-[3%] bottom-[6%] flex flex-col gap-1 pointer-events-none font-pixel leading-none" data-facts style={{ fontSize: 'min(2.7vw, 19px)' }}>
          {['🇫🇷 France', '🇩🇪 Germany', '🇮🇳 India'].map(s => <span key={s} className="bg-black/70 text-white border-2 border-white px-2 py-0.5 w-max">{s}</span>)}
        </div>}
        {scene === 'europe' && step === 'france' && !cupOk && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[5%] text-center bg-white w-max max-w-[92%]`} style={{ fontSize: 'min(3vw, 21px)' }}>🇫🇷 “Coupe de mariage” — a cup with two handles.<br />Drinking from the same cup shows...?</p>}
        {scene === 'europe' && step === 'france' && cupOk && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[5%] text-center w-max max-w-[92%]`} data-cup style={{ fontSize: 'min(3vw, 21px)' }}>💞 TOGETHERNESS!<br />From one generation to another</p>}
        {scene === 'europe' && step === 'germany' && <div className="absolute left-[2%] top-[3%] bg-black/70 border-2 border-white px-2 py-1 pointer-events-none font-pixel leading-tight" data-candle={prog} style={{ fontSize: 'min(2.7vw, 19px)' }}>
          <p className="text-yellow-300">🇩🇪 Candles with flowers &amp; ribbons</p>
          <div className="h-[1.4vw] max-h-3 min-h-[6px] w-[30vw] max-w-[220px] bg-slate-700 mt-1 relative"><div className="absolute inset-y-0 left-0 bg-yellow-300" style={{ width: prog + '%' }} /></div>
        </div>}
        {scene === 'europe' && step === 'germany' && lit && <p className={`${okTag} right-[3%] top-[24%] text-center w-max max-w-[60%]`} data-lit style={{ fontSize: 'min(3vw, 21px)' }}>🕯️ The big candle is lit<br />at the end of the ceremony!</p>}
        {scene === 'india' && !who && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[5%] text-center bg-white w-max max-w-[92%]`} style={{ fontSize: 'min(3vw, 21px)' }}>🇮🇳 Who throws flowers over<br />the heads of the couple?</p>}
        {scene === 'india' && who && !thrown && <p className={`${okTag} right-[3%] top-[8%]`} data-who style={{ fontSize: 'min(2.8vw, 20px)' }}>🌸 BROTHER OF THE GROOM ✓</p>}
        {scene === 'india' && thrown && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[6%] text-center w-max max-w-[94%]`} data-thrown style={{ fontSize: 'min(3vw, 21px)' }}>🌸 Flowers play a very important part<br />in Indian weddings!</p>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[5%] top-[7%] bg-[#fff7f0] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-3 py-2 pointer-events-none font-pixel flex flex-col" data-board>
            <p className="text-rose-900 leading-none" style={{ fontSize: 'min(4.2vw, 30px)' }}>💍 <b className="text-rose-700">WEDDING TRADITIONS</b> · 3 phong tục</p>
            <ul className="flex flex-col gap-y-[1.5vw] sm:gap-y-3 mt-2 mb-1" style={{ fontSize: 'min(2.9vw, 20px)' }}>
              {POINTS.map(r => <li key={r.en} className="leading-tight text-slate-900 border-l-4 border-rose-300 pl-1">{r.icon} <b className="underline decoration-rose-400 decoration-2 underline-offset-4" lang="en">{r.en}</b><br /><span className="text-slate-600">{r.vi}</span></li>)}
            </ul>
          </div>)}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-indigo-300 leading-none mb-1 flex-1">{sub.who}</p>
          {sub.v && <button type="button" onClick={() => { touch(); Sound.voice(sub.v, plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>}
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-indigo-200 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => go('europe'))}>START WORLD TOUR 💍</button>}
          {scene === 'europe' && step === 'france' && !cupOk && <>
            <button className={plain} data-c="tog" onClick={() => pickCup('tog')}>TOGETHERNESS (Sự gắn kết)</button>
            <button className={`${plain} ${wrong === 'comp' ? 'ring-4 ring-rose-400' : ''}`} data-c="comp" onClick={() => pickCup('comp')}>COMPETITION (Sự cạnh tranh)</button>
          </>}
          {scene === 'europe' && step === 'france' && cupOk && <button className={gold} onClick={toGermany}>GERMANY ▶</button>}
          {scene === 'europe' && step === 'germany' && !lit && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để thắp ngọn nến lớn">
              <span className="relative">HOLD TO LIGHT BIG CANDLE 🕯️ · {prog}%</span>
            </button>)}
          {scene === 'europe' && step === 'germany' && lit && <button className={gold} onClick={click(() => go('india'))}>INDIA ▶</button>}
          {scene === 'india' && !who && <>
            <button className={plain} data-w="bro" onClick={() => pickWho('bro')}>BROTHER OF THE GROOM</button>
            <button className={`${plain} ${wrong === 'chef' ? 'ring-4 ring-rose-400' : ''}`} data-w="chef" onClick={() => pickWho('chef')}>THE CHEF</button>
          </>}
          {scene === 'india' && who && !thrown && <button className={gold} data-throw onClick={throwFlowers}>THROW FLOWERS OVER COUPLE 🌸</button>}
          {scene === 'india' && thrown && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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


/* ========================= PHẦN 2: CHUYÊN GIA PHONG TỤC CƯỚI 16-BIT ========================= */
// Nguyên văn bài đọc 3 đoạn (Pháp, Đức, Ấn Độ), đã điền đủ đáp án. 6 ô trống trong bài đổi theo các câu cloze rút được (numberGaps).
const SENTENCES = DECK ? DECK.sentences : [
  'A lovely custom from France is the “coupe de mariage”, a cup with two handles.',
  'The cup was kept to be used from one generation to another.',
  'Drinking from the same cup shows “togetherness”.',
  'Today, the same custom is still popular at many weddings, and the two-handled cup adds a special touch to modern weddings.',
  'In the past, these cups were very difficult to find.',
  'At a wedding in Germany, the bride and groom hold candles with flowers and ribbons.',
  'This beautiful old tradition could be included in a wedding today.',
  'The couple can use their candles to light a big candle at the end of the ceremony.',
  'These candles could then be used to light the big candle.',
  'Flowers have always played a very important part in Indian weddings.',
  'A lasting tradition is that the brother of the groom throws flowers over the heads of the couple at the end of the ceremony.'
];
const PARAS = [[0, 1, 2, 3, 4], [5, 6, 7, 8], [9, 10]];
const HEADS = ['🇫🇷 France', '🇩🇪 Germany', '🇮🇳 India'];
const cutOf = q => { const i = [].concat(q.ev)[0], [pre] = q.q.split('____'), full = q.q.replace('____', q.answer).replace(/\.$/, ''); return { i, at: SENTENCES[i].indexOf(full) + pre.length }; };   // vị trí ô trống trong bài đọc
/* Các câu cloze của đề: xếp theo thứ tự trong bài đọc, đánh số ô trống 1, 2, 3… */
const numberGaps = qs => { const c = qs.filter(q => q.type === 'cloze').map(q => ({ ...q, cut: cutOf(q) })).sort((a, b) => a.cut.i - b.cut.i || a.cut.at - b.cut.at).map((q, k) => ({ ...q, gap: k + 1 })); return [...c, ...qs.filter(q => q.type !== 'cloze')]; };
const gapText = (i, gaps) => gaps.filter(q => q.cut.i === i).sort((a, b) => b.cut.at - a.cut.at).reduce((t, q) => t.slice(0, q.cut.at) + '{' + q.gap + '}' + t.slice(q.cut.at + q.answer.length), SENTENCES[i]);
const VOCAB = DECK ? DECK.vocab : {
  'custom': { type: 'n.', vi: 'phong tục' },
  'handles': { type: 'n.', vi: 'quai (cốc, tách)' },
  'generation': { type: 'n.', vi: 'thế hệ' },
  'togetherness': { type: 'n.', vi: 'sự gắn kết, gần gũi bên nhau' },
  'bride and groom': { type: 'n. phr.', vi: 'cô dâu và chú rể' },
  'ribbons': { type: 'n.', vi: 'ruy băng, dải nơ' },
  'ceremony': { type: 'n.', vi: 'buổi lễ, nghi lễ' },
  'lasting tradition': { type: 'n. phr.', vi: 'truyền thống lâu đời' },
  'brother of the groom': { type: 'n. phr.', vi: 'anh / em trai của chú rể' },
  'couple': { type: 'n.', vi: 'cặp đôi (cô dâu và chú rể)' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(brother of the groom|bride and groom|lasting tradition|togetherness|generation|ceremony|handles|ribbons|custom|couple)\b/gi;
const QUESTIONS = DECK ? DECK.questions : [
  // Vòng 1: 6 câu điền từ A/B/C/D (đúng đề gốc)
  { round: 1, type: 'cloze', q: 'The cup was kept to be used from one ____ to another.', options: ['ancestor', 'generation', 'ceremony', 'worshipper'], answer: 'generation', ev: 1,
    explain: 'Cụm **from one generation to another** = từ **thế hệ** này sang thế hệ khác. (ancestor: tổ tiên · ceremony: nghi lễ · worshipper: người thờ cúng)' },
  { round: 1, type: 'cloze', q: 'Today, ____ same custom is still popular at many weddings.', options: ['some', 'a', 'the', 'an'], answer: 'the', ev: 3,
    explain: '**the same** = cùng một, giống nhau: "same" luôn đi với mạo từ **the**. Ở đây nói lại đúng **phong tục** (custom) đã nhắc ở trên.' },
  { round: 1, type: 'cloze', q: 'In the past, these cups ____ very difficult to find.', options: ['were', 'have been', 'had been', 'are'], answer: 'were', ev: 4,
    explain: 'Có **In the past** (trong quá khứ) → dùng **thì quá khứ đơn**; chủ ngữ số nhiều "these cups" → **were**.' },
  { round: 1, type: 'cloze', q: 'This beautiful old ____ could be included in a wedding today.', options: ['reunion', 'tradition', 'festival', 'worship'], answer: 'tradition', ev: 6,
    explain: '**This beautiful old tradition** = **truyền thống** xưa đẹp đẽ này (việc cầm nến kết hoa). (reunion: sự đoàn tụ · festival: lễ hội · worship: sự thờ cúng)' },
  { round: 1, type: 'cloze', q: 'These candles could then be used ____ the big candle.', options: ['lighting', 'to light', 'light', 'lighted'], answer: 'to light', ev: 8,
    explain: 'Câu bị động **be used + to V** = được dùng **để** làm gì → **be used to light** (được dùng để thắp). Khác với "be used to + V-ing" = quen với việc gì.' },
  { round: 1, type: 'cloze', q: 'Flowers have always played a very ____ part in Indian weddings.', options: ['import', 'importance', 'importantly', 'important'], answer: 'important', ev: 9,
    explain: 'Sau trạng từ "very" và trước danh từ "part" cần **tính từ** → **important**. Cụm **play an important part in** = đóng vai trò **quan trọng** trong.' },
  // Vòng 2: 3 câu đọc hiểu nhanh
  { round: 2, type: 'tf', q: 'In the past, it was easy to find two-handled cups like the “coupe de mariage”.', answer: 'False', ev: 4,
    explain: 'Sai. Bài viết: trong quá khứ những chiếc cốc này **rất khó tìm** (were very difficult to find).' },
  { round: 2, type: 'mc', q: 'What can the bride and groom in Germany do with their candles at the end of the ceremony?', options: ['They can use them to light a big candle.', 'They can give them to the guests.', 'They can put them on the wedding cake.', 'They can throw them over the couple.'], answer: 'They can use them to light a big candle.', ev: [5, 7],
    explain: '**Cô dâu và chú rể** (bride and groom) cầm nến kết hoa và **ruy băng**; cuối **buổi lễ** (ceremony) họ dùng nến để **thắp một ngọn nến lớn**.' },
  { round: 2, type: 'mc', q: 'Who throws flowers over the heads of the couple at an Indian wedding?', options: ['The father of the bride.', 'The brother of the groom.', 'The chef of the wedding.', 'The friends of the couple.'], answer: 'The brother of the groom.', ev: 10,
    explain: 'Một **truyền thống lâu đời** (lasting tradition): **anh / em trai của chú rể** tung hoa lên đầu **cặp đôi** khi buổi lễ kết thúc.' },
  // --- Câu thêm 12/2026 (Claude soạn); 9 câu trên là đề gốc, phải đứng đầu ---
  { round: 1, type: 'cloze', q: "A lovely ____ from France is the “coupe de mariage”, a cup with two handles.", options: ["custom", "costume", "customer", "cost"], answer: "custom", ev: 0,
    explain: "**Custom** = **phong tục**. (costume: trang phục · customer: khách hàng · cost: chi phí)" },
  { round: 1, type: 'cloze', q: "A lovely custom from France is the “coupe de mariage”, a cup ____ two handles.", options: ["with", "of", "at", "by"], answer: "with", ev: 0,
    explain: "**A cup with two handles** = chiếc cốc **có** hai quai." },
  { round: 1, type: 'cloze', q: "The cup ____ to be used from one generation to another.", options: ["was kept", "kept", "keeps", "is keeping"], answer: "was kept", ev: 1,
    explain: "Chiếc cốc **được giữ lại** → **câu bị động quá khứ**: was/were + V3 → **was kept**." },
  { round: 1, type: 'cloze', q: "____ from the same cup shows “togetherness”.", options: ["Drinking", "Drink", "Drank", "Drunk"], answer: "Drinking", ev: 2,
    explain: "Động từ làm **chủ ngữ** thì dùng **V-ing** → **Drinking**." },
  { round: 1, type: 'cloze', q: "Drinking from the same cup ____ “togetherness”.", options: ["shows", "show", "showing", "shown"], answer: "shows", ev: 2,
    explain: "Chủ ngữ là **V-ing** (số ít) → động từ thêm **-s**: **shows**." },
  { round: 1, type: 'cloze', q: "Today, the same custom is still ____ at many weddings.", options: ["popular", "popularity", "popularly", "popularise"], answer: "popular", ev: 3,
    explain: "Sau **is still** cần **tính từ** → **popular** (phổ biến)." },
  { round: 1, type: 'cloze', q: "At a wedding in Germany, the bride and ____ hold candles with flowers and ribbons.", options: ["groom", "guest", "waiter", "driver"], answer: "groom", ev: 5,
    explain: "**Bride and groom** = **cô dâu và chú rể**." },
  { round: 1, type: 'cloze', q: "This beautiful old tradition could ____ in a wedding today.", options: ["be included", "include", "including", "included"], answer: "be included", ev: 6,
    explain: "Bị động với động từ khuyết thiếu: **could + be + V3** → **be included**." },
  { round: 1, type: 'cloze', q: "The couple can use their candles to light a big candle ____ the end of the ceremony.", options: ["at", "on", "with", "of"], answer: "at", ev: 7,
    explain: "Cụm **at the end of** = **vào cuối**." },
  { round: 1, type: 'cloze', q: "Flowers have always ____ a very important part in Indian weddings.", options: ["played", "done", "made", "given"], answer: "played", ev: 9,
    explain: "**Play an important part in** = **đóng vai trò quan trọng trong**." },
  { round: 1, type: 'cloze', q: "A ____ tradition is that the brother of the groom throws flowers over the heads of the couple at the end of the ceremony.", options: ["lasting", "last", "lastly", "lasted"], answer: "lasting", ev: 10,
    explain: "**A lasting tradition** = **truyền thống lâu đời**. (last: cuối cùng · lastly: sau cùng)" },
  { round: 1, type: 'cloze', q: "A lasting tradition is that the brother of the groom ____ flowers over the heads of the couple at the end of the ceremony.", options: ["throws", "throw", "throwing", "to throw"], answer: "throws", ev: 10,
    explain: "Chủ ngữ **the brother** số ít, thì hiện tại đơn → **throws**." },
  { round: 2, type: 'tf', q: "At a German wedding, the bride and groom hold candles with flowers and ribbons.", answer: "True", ev: 5,
    explain: "Đúng. Cô dâu và chú rể **cầm nến kết hoa và ruy băng**." },
  { round: 2, type: 'tf', q: "Flowers are not important in Indian weddings.", answer: "False", ev: 9,
    explain: "Sai. Hoa luôn đóng vai trò **rất quan trọng** (a very important part)." },
  { round: 2, type: 'mc', q: "What does the “coupe de mariage” look like?", options: ["It is a cup with two handles.", "It is a big candle.", "It is a bunch of flowers.", "It is a ribbon with two colours."], answer: "It is a cup with two handles.", ev: 0,
    explain: "“Coupe de mariage” là **chiếc cốc có hai quai** (two handles)." },
  { round: 2, type: 'mc', q: "What does drinking from the same cup show?", options: ["Togetherness.", "Good luck.", "Wealth.", "Respect for old people."], answer: "Togetherness.", ev: 2,
    explain: "Uống chung một cốc thể hiện **sự gắn kết** (togetherness)." },
  { round: 2, type: 'mc', q: "What happens at the end of an Indian wedding ceremony?", options: ["Flowers are thrown over the couple.", "The couple drink from the same cup.", "The guests light a big candle.", "The bride gives away her cup."], answer: "Flowers are thrown over the couple.", ev: 10,
    explain: "Cuối buổi lễ, **anh / em trai của chú rể** **tung hoa lên đầu cặp đôi**." },
  { round: 2, type: 'mc', q: "What does the two-handled cup add to modern weddings?", options: ["A special touch.", "A new song.", "More guests.", "A longer ceremony."], answer: "A special touch.", ev: 3,
    explain: "Chiếc cốc tạo thêm **nét đặc biệt** (a special touch) cho đám cưới hiện đại." }
];
const PER = 9;   // số câu mỗi lần chơi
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
function GapText({ text, onWord, filled, gaps }) {
  return text.split(/(\{\d\})/).map((p, j) => {
    const m = p.match(/^\{(\d)\}$/);
    if (!m) return <Words key={j} text={p} onWord={onWord} />;
    const n = +m[1], f = filled[n];
    return f
      ? <b key={j} data-gap={n} data-ok={f === 'ok' ? 1 : 0} className={`px-1 rounded transition-colors ${f === 'ok' ? 'text-emerald-700 bg-emerald-100' : 'text-orange-700 bg-orange-100'}`}><sup className="font-pixel text-xs mr-0.5">({n})</sup><Words text={(gaps.find(q => q.gap === n) || {}).answer || ''} onWord={onWord} /></b>
      : <span key={j} data-gap={n} className="inline-block min-w-[74px] text-center border-b-4 border-slate-400 font-pixel text-slate-500 leading-none mx-0.5">({n})</span>;
  });
}
function Passage(props) {   // DECK: đề tùy chỉnh → bài đọc chung
  return DECK ? <DeckPassage deck={DECK} marks={props.marks} focus={props.focus} render={t => <Words text={t} onWord={props.onWord} />} /> : <PassageOrig {...props} />;
}
function PassageOrig({ marks, focus, onWord, cur, filled, gaps }) {
  const span = (i, k) => <React.Fragment key={i}><span id={'s' + i} className={`rounded px-0.5 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${cur === i ? READING_CLS : ''}`}><GapText text={gapText(i, gaps)} onWord={onWord} filled={filled} gaps={gaps} /></span>{' '}</React.Fragment>;
  return (
    <div className="bg-white border-4 border-slate-900 shadow-[4px_4px_0_#0f172a] text-[18px] leading-8 text-slate-900" lang="en" data-paras>
      <h3 className="font-pixel text-2xl px-3 py-1 border-b-4 border-slate-900 bg-rose-300 text-rose-950">💍 WEDDING TRADITIONS AROUND THE WORLD</h3>
      <div className="px-3 py-2">{PARAS.map((ps, k) => <React.Fragment key={k}>{HEADS[k] && <h4 className={`font-pixel text-xl text-rose-800 mb-0.5 leading-none ${k ? 'mt-3' : 'mt-1'}`} data-head>{HEADS[k]}</h4>}<p>{ps.map(span)}</p></React.Fragment>)}</div>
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
  const [QS, setQS] = useState(() => (DECK ? QUESTIONS : numberGaps(drawQuiz(QUESTIONS, PER, LESSON_ID))));   // đề của lần chơi này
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
  const [filled, setFilled] = useState({});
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
    if (Q.gap) setFilled(f => ({ ...f, [Q.gap]: ok ? 'ok' : 'shown' }));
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
    if (!DECK) { setQS(numberGaps(drawQuiz(QUESTIONS, PER, LESSON_ID))); run.current = makeRun(LESSON_ID); }
    Sound.play('click');
    Juice.resetRun(); setHide([]); setBlocked(false); setIdx(0); setPicked(null); setHearts(3); setScore(0); setCombo(0); setBest(0); setRight(0); setMarks([]); setFilled({}); setFocus(-1); setOver(false);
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
  const typeName = (Q.round === 1 ? 'Vòng 1 · ' : 'Vòng 2 · ') + { tf: 'True / False', gap: 'Điền từ', mc: 'Trắc nghiệm', cloze: 'Điền từ (A/B/C/D) · chỗ trống (' + Q.gap + ')' }[Q.type];
  const newRound = Q.round === 2 && idx === QS.findIndex(q => q.round === 2);

  return (
    <div className="grid grid-cols-1 gap-4 p-3 sm:p-4 lg:grid-cols-2">
      <section className="bg-amber-50 border-4 border-white shadow-[6px_6px_0_#000] flex flex-col min-h-0">
        <header className="flex items-center justify-between gap-2 px-4 py-2 border-b-4 border-slate-700 bg-sky-900">
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · Wedding Traditions"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} filled={filled} gaps={QS.filter(q => q.cut)} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">💍 CHUYÊN GIA PHONG TỤC CƯỚI 16-BIT</h2>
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
            {newRound && <p className="font-pixel text-2xl text-amber-950 bg-yellow-300 border-4 border-black px-2 mb-3 w-max max-w-full shadow-[4px_4px_0_#000]" data-round2>🎯 VÒNG 2 · ĐỌC HIỂU NHANH</p>}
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã thành chuyên gia phong tục cưới.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
const PRACTICE_TEXTS = SENTENCES;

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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">WEDDING TRADITIONS</h1>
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

setBook(LESSON_ID, VOCAB, DECK ? DECK.sentences : PRACTICE_TEXTS, giveGift);   // 📒 SỔ TỪ
createRoot(document.getElementById('root')).render(<App />);
