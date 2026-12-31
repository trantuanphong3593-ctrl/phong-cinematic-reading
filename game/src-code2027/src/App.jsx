/* =====================================================================
   UNLOCKING THE 2027 CODE — Bài 57, Lớp 8 và 9: khởi động năm mới 2027 (Reading & Writing)
   Bài đọc do thầy Phong đưa, giữ nguyên văn. Sinh từ tools/unit8/bai-57/ (data.py, intro.jsx, art.js, gen.py) + khung bài 48: sửa ở đó rồi chạy lại.
   Giọng Kokoro thu sẵn (không dùng Web Speech API).
   ===================================================================== */
import { GoalCard } from './GoalCard.jsx';   // ✍️ Thẻ Mục Tiêu 2027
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
import A0 from './img/class.webp';
import A1 from './img/board.webp';
import A2 from './img/teacher.png';
import A3 from './img/hieu.png';
import S_HERO from './img/hero.png';
import S_WALK from './img/walk.png';
import S_ICON from './img/icon.png';
import S_VIET from './img/viet.png';
const SPR_SRC = { hero: S_HERO, walk: S_WALK, icon: S_ICON, viet: S_VIET };

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/thames.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  classroom2027Bg: A0,   // Lớp học ngày đầu năm
  whiteboardFocusBg: A1,   // Bảng trắng phóng to
  mrPhongSprite: A2,   // Thầy Phong
  hieuStudentSprite: A3,   // Hiếu
};
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  classroom2027Bg: { name: "Lớp học ngày đầu năm", hint: "Ảnh ngang 16:9, bảng trắng ở giữa" },
  whiteboardFocusBg: { name: "Bảng trắng phóng to", hint: "Ảnh ngang 16:9" },
  mrPhongSprite: { name: "Thầy Phong", hint: "Ảnh PNG nền trong suốt" },
  hieuStudentSprite: { name: "Hiếu", hint: "Ảnh PNG nền trong suốt" },
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-57';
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
    blip: () => tone('square', 760 + Math.random() * 90, 0, 0.018, 0.022),   // chữ chạy kiểu game nhập vai
    clap: () => { noise(0.05, 1900, 1.2, 0.4); noise(0.03, 3600, 2, 0.25, 0.012); tone('square', 210, 120, 0.05, 0.1); },   // tiếng mõ gỗ
    phan: () => { noise(0.09, 2600, 6, 0.16); tone('sine', 1500, 2100, 0.09, 0.03); noise(0.12, 2100, 5, 0.18, 0.13); tone('sine', 1900, 1400, 0.11, 0.03, 0.13); },   // bút lông viết bảng
    lat: () => { noise(0.07, 3400, 1.2, 0.2); noise(0.1, 1800, 0.9, 0.16, 0.06); noise(0.05, 5200, 2, 0.1, 0.15); },   // lật giấy
    chuong: () => { [0, 0.55, 1.1].forEach(d => { tone('sine', 523, 520, 0.7, 0.16, d); tone('sine', 1047, 1040, 0.4, 0.06, d); }); },   // chuông đồng hồ
    trong: () => { [0, 0.22, 0.44, 0.55, 0.66].forEach((d, i) => { tone('sine', i % 2 ? 128 : 104, 46, 0.24, 0.34, d); noise(0.05, 320, 1, 0.16, d); }); noise(0.4, 5200, 3, 0.05, 0.88); },   // trống hội
    cheo: () => { tone('sine', 118, 58, 0.16, 0.2); noise(0.16, 900, 0.8, 0.07, 0.06); },   // nhịp trống chèo và mái chèo
    magic: () => { [1047, 1319, 1568, 2093, 2637].forEach((f, i) => { tone('triangle', f, f * 1.02, 0.22, 0.08, i * 0.06); tone('sine', f * 2, 0, 0.12, 0.03, i * 0.06 + 0.03); }); },   // phép thuật lấp lánh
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
    tube: () => { tone('sine', 880, 870, 0.35, 0.07); tone('sine', 660, 655, 0.45, 0.07, 0.36); tone('triangle', 1760, 0, 0.2, 0.02); },   // còi tàu điện ngầm nhẹ "bíp – bíp"
    clack: () => { noise(0.04, 900, 1.5, 0.12); tone('square', 110, 80, 0.05, 0.05); noise(0.03, 1400, 2, 0.08, 0.09); },               // bánh tàu lạch cạch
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
      const fallback = () => {};
      if (!src) { fallback(); return; }
      try { voice = new Audio(src); Nghe.start(voice); voice.volume = 1; const p = voice.play(); if (p && p.catch) p.catch(() => { voice = null; }); } catch (e) { fallback(); }
    },
    stopVoice() { if (voice) { try { voice.pause(); } catch (e) { /* bỏ qua */ } voice = null; } try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { /* bỏ qua */ } }
  };
  return api;
})();

/* ------------------------- Gửi điểm (giống js/api.js của web) ------------------------- */
const CLASSES = ['8', '9/5', '9/12', '9'];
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

/* ========================= TRANH & HOẠT CẢNH "UNLOCKING THE 2027 CODE" ========================= */
const SPR = {};
Object.keys(SPR_SRC).forEach(k => { const im = new Image(); im.src = SPR_SRC[k]; SPR[k] = im; });
const okImg = im => !!(im && im.complete && im.naturalWidth);
const breathe = (t, k = 0) => (reduceMotion ? 0 : Math.sin(t / 480 + k) * 0.012);
function shadow(g, x, y, w) { g.fillStyle = 'rgba(10,10,30,.28)'; g.beginPath(); g.ellipse(x, y, w, w * 0.2, 0, 0, 7); g.fill(); }
function sparkles(g, t, x, y, r, n = 6) {
  if (reduceMotion) return;
  for (let k = 0; k < n; k++) { const a = t / 500 + k * (6.283 / n), d = r * (0.6 + 0.4 * Math.sin(t / 300 + k)), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, z = 2 + Math.sin(t / 150 + k * 2); g.fillStyle = k % 2 ? '#fff6c0' : '#ffffff'; g.fillRect(px - z / 2, py, z, 1); g.fillRect(px, py - z / 2, 1, z); }
}
/* Một khung trong dải ảnh n khung bằng nhau; đáy giữa tại (x, by), cao h */
function frame(g, im, n, i, x, by, h, flip = 1, br = 0, rot = 0) {
  if (!okImg(im)) return; const fw = im.naturalWidth / n, H0 = im.naturalHeight, w = fw * h / H0, sy = 1 + br;
  g.save(); g.translate(x, by); g.rotate(rot); g.scale(flip, 1); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, fw * i, 0, fw, H0, -w / 2, -h * sy, w, h * sy); g.restore(); g.imageSmoothingEnabled = false;
}
/* Mina / Ben là bạn cùng lớp: dải hero 4 khung (Mina thường, Mina vui, Ben thường, Ben vui) */
function mate(g, who, x, by, h, t, o = {}) { shadow(g, x, by, h * 0.24); frame(g, SPR.hero, 4, (who === 'ben' ? 2 : 0) + (o.happy ? 1 : 0), x, by - (o.hop || 0), h, 1, breathe(t, x)); }
/* Hiếu (người kể chuyện): 0 đứng, 1 vui, 2 gãi đầu, 3 cầm tờ giấy. Ảnh thầy cô tự đặt thì vẽ nguyên một hình */
function hieu(g, I, x, by, h, t, pose = 0, hop = 0) {
  const im = I.hieuStudentSprite; if (!im) { person(g, HIEU_PX, x, by, h, hop); return; }
  shadow(g, x, by, h * 0.24); if (isDef(im, 'hieuStudentSprite')) frame(g, im, 4, pose, x, by - hop, h, 1, breathe(t, 3)); else contain(g, im, x, by - hop, h * 1.1, h);
}
/* Thầy Phong (áo sơ mi đỏ, như thầy giáo trong Grammar Past Simple): 0 vẫy tay, 1 ôm cúp, 2 giơ ngón tay; walk = 2 khung bước sang trái (fl = -1: sang phải); teacherWrite: quay lưng viết bảng */
function teacher(g, I, x, by, h, t, pose = 0, walk = false, bad = false, fl = 1) {
  const im = I.mrPhongSprite; if (!im) { person(g, PHONG_PX, x, by, h, 0); return; } const dx = bad && !reduceMotion ? Math.sin(t / 55) * 1.6 : 0;
  if (!isDef(im, 'mrPhongSprite')) { shadow(g, x, by, h * 0.27); contain(g, im, x + dx, by, h * 1.1, h); return; }
  shadow(g, x, by, h * 0.27); if (walk && !reduceMotion && okImg(SPR.walk)) { const f = Math.floor(t / 190) % 2; frame(g, SPR.walk, 2, f, x, by - (f ? 1 : 0), h, fl); } else frame(g, im, 3, pose, x + dx, by, h, 1, breathe(t, 2));
}
/* Thầy quay lưng viết bảng: đầu bút ở (hx, hy) */
function teacherWrite(g, I, hx, hy, by, t) {
  const im = I.mrPhongSprite, h = 78; if (!im || !isDef(im, 'mrPhongSprite') || !okImg(SPR.viet)) { teacher(g, I, hx - 24, by, h, t, 0); return; }
  const x = hx - h * 0.245; shadow(g, x, by, h * 0.25); frame(g, SPR.viet, 1, 0, x, by, h, 1, reduceMotion ? 0 : Math.sin(t / 60) * 0.008);
}
/* Người vẽ bằng ô vuông (khi chưa có ảnh) */
const PHONG_PX = ['..KKKKKK..', '.KKKKKKKK.', '.KSSSSSSK.', '.SGGSSGGS.', '.SSSSSSSS.', '..SSMMSS..', '.RRRRRRRR.', 'RRRRYRRRRR', 'RRRRYRRRRR', 'SRRRRRRRRS', '..BBBBBB..', '..BBBBBB..', '..BB..BB..', '..KK..KK..'];
const HIEU_PX = ['..K.KK.K..', '.KKKKKKKK.', '.KSSSSSSK.', '.SGSSSSGS.', '.SSSSSSSS.', '..SSMMSS..', '..WRRRRW..', '.WWWRRWWW.', '.SWWWWWWS.', '.SWWWWWWS.', '..NNNNNN..', '..NN..NN..', '..NN..NN..', '..WW..WW..'];
function person(g, px, x, by, h, hop) {
  const z = h / 14, C = { K: '#1a1a2a', S: '#f2c49a', G: '#22304a', M: '#c8505a', R: '#b0202c', Y: '#ffd23f', B: '#22242e', W: '#ffffff', N: '#24407a' }; shadow(g, x, by, h * 0.26);
  px.forEach((r, j) => [...r].forEach((c, i) => { if (C[c]) { g.fillStyle = C[c]; g.fillRect(x - 5 * z + i * z, by - h - hop + j * z, z + 0.4, z + 0.4); } }));
}
/* Nền pixel dự phòng khi chưa có ảnh: k = 0 lớp học, 1 bảng trắng phóng to */
function plainBg(g, k) {
  const { R } = pen(g);
  if (k === 1) { R(0, 0, W, H, '#f0dca8'); R(0, 146, W, 34, '#c89a68'); R(10, 14, 300, 112, '#8a94a4'); R(13, 17, 294, 106, '#fbfdff'); R(30, 124, 260, 4, '#6a7484'); R(150, 121, 18, 4, '#d0282e'); R(172, 121, 18, 4, '#1f63c4'); return; }
  R(0, 0, W, 116, '#f6e2ae'); R(0, 116, W, 64, '#d8b88a'); for (let i = 0; i < 5; i++) R(0, 124 + i * 12, W, 1, '#c09e70'); R(87, 49, 145, 58, '#8a94a4'); R(90, 52, 139, 52, '#fbfdff'); R(0, 14, 52, 84, '#8a5a34'); R(4, 18, 20, 76, '#a8dcf4'); R(28, 18, 20, 76, '#a8dcf4');
  R(264, 40, 28, 76, '#7a4424'); R(268, 44, 20, 68, '#94562e'); R(286, 78, 3, 3, '#ffd23f'); for (let i = 0; i < 16; i++) R(i * 20, 4 + (i % 2) * 4, 12, 5, ['#d0282e', '#ffd23f', '#2f8a4a'][i % 3]); R(0, 118, 60, 7, '#c8803c'); R(4, 125, 4, 50, '#4a5264'); R(50, 125, 4, 50, '#4a5264'); R(262, 118, 58, 7, '#c8803c'); R(266, 125, 4, 50, '#4a5264'); R(312, 125, 4, 50, '#4a5264');
}
const BG_KEYS = ['classroom2027Bg', 'whiteboardFocusBg'];
function drawBg(g, I, k, off = 0) {
  const im = I[BG_KEYS[k]]; if (!im) { plainBg(g, k); return; }
  if (!off) { cover(g, im, 0, 0, W, H); return; }
  /* nền trôi vô tận: tấm chẵn để nguyên, tấm lẻ lật ngang nên mép luôn khớp */
  const n = Math.floor(off / W); for (let q = n; q <= n + 1; q++) { const x = q * W - off; if (q % 2) { g.save(); g.translate(x + W, 0); g.scale(-1, 1); cover(g, im, 0, 0, W + 0.5, H); g.restore(); } else cover(g, im, x, 0, W + 0.5, H); }
}
/* Pháo hoa 8-bit: từng chùm ô vuông bay lên rồi nổ */
const FW = [[62, 44, '#ffd23f'], [250, 38, '#ff6b9d'], [156, 30, '#7dffb0'], [104, 66, '#7dc8ff'], [214, 62, '#ff9a4d']];
function fireworks(g, t, t0) {
  g.fillStyle = `rgba(16,10,48,${0.16 * Math.min(1, (t - t0) / 700)})`; g.fillRect(0, 0, W, H);   // tối lại cho pháo hoa nổi
  FW.forEach(([x, y, c], k) => { const q = ((t - t0) / 1600 - k * 0.2); if (q < 0) return; const p = reduceMotion ? 0.62 : q % 1;
    if (p < 0.25) { g.fillStyle = '#ffffff'; g.fillRect(x - 1, 112 - (112 - y) * (p / 0.25), 2.5, 6); return; }
    const e = Math.min(1, (p - 0.25) / 0.75), r = 40 * (1 - (1 - e) * (1 - e) * (1 - e)); g.globalAlpha = Math.max(0, 1 - e * e * e); if (e < 0.35) glow(g, x, y, 34, '255,255,220', 0.5 * (1 - e / 0.35));
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, d = r * (i % 3 === 0 ? 0.45 : i % 2 ? 1 : 0.74), z = 3.6 - e * 1.4; g.fillStyle = i % 3 === 0 ? '#ffffff' : c; g.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d + e * e * 10), z, z); } g.globalAlpha = 1; });
}
const FONT = (z, b = 1) => `${b ? 'bold ' : ''}${z}px VT323, monospace`;
const near = (a, b, v) => (Math.abs(b - a) <= v ? b : a + Math.sign(b - a) * v);
const ease = q => 1 - (1 - q) * (1 - q) * (1 - q), k01 = q => Math.max(0, Math.min(1, q));
/* Hình nhỏ: 0 đồi thông Đà Lạt, 1 núi Phú Sĩ và hoa anh đào, 2 điện thoại, 3 bóng đá, 4 mi-crô, 5 sách và bút, 6 bảng gõ phim, 7 bút lông, 8 sách giáo khoa, 9 tờ giấy bốn ô màu, 10 người nổi tiếng, 11 giường và trăng */
const icon = (g, i, x, by, h, rot = 0, a = 1) => { g.save(); g.globalAlpha *= a; frame(g, SPR.icon, 12, i, x, by, h, 1, 0, rot); g.restore(); };
/* Bảng giấy đỏ viền vàng, thả xuống theo q (0..1); rows = [[chữ, màu, cỡ]] tự thu vừa bề ngang */
function sheet(g, x, y, w, rows, q = 1) {
  const h = rows.reduce((a, r) => a + r[2] * 0.9, 0) + 9, Y = y - (1 - ease(k01(q))) * 24; g.save(); g.globalAlpha = k01(q * 1.6); g.fillStyle = 'rgba(20,8,20,.35)'; g.fillRect(x - w / 2 + 2, Y + 3, w, h);
  g.fillStyle = '#c4202c'; g.fillRect(x - w / 2, Y, w, h); g.fillStyle = '#ffd24a'; g.fillRect(x - w / 2 + 2, Y + 2, w - 4, h - 4); g.fillStyle = '#fff6dc'; g.fillRect(x - w / 2 + 3, Y + 3, w - 6, h - 6);
  g.textAlign = 'center'; g.textBaseline = 'top'; let yy = Y + 4; rows.forEach(([s, c, z]) => { txt(g, s, x, yy, z, c, w - 12); yy += z * 0.9; }); g.restore();
}
/* Chữ giữa tại x, tự thu vừa bề ngang mw */
function txt(g, s, x, y, z, c, mw = 300) { g.font = FONT(z); g.textAlign = 'center'; g.textBaseline = 'top'; const f = Math.min(1, mw / g.measureText(s).width); g.save(); g.translate(x, y + (1 - f) * z * 0.4); g.scale(f, f); g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); }
/* Bóng lời nói trên đầu */
function bubble(g, x, y, s, q = 1, c = '#1d2b53') {
  if (q <= 0) return; g.save(); g.globalAlpha = k01(q); g.font = FONT(11.5); const w = g.measureText(s).width + 12, X = Math.max(3, Math.min(W - w - 3, x - w / 2)); g.fillStyle = '#1d2b53'; g.fillRect(X - 1, y - 1, w + 2, 15); g.fillStyle = '#ffffff'; g.fillRect(X, y, w, 13); g.fillStyle = '#1d2b53'; g.fillRect(x - 3, y + 14, 6, 2); g.fillStyle = '#ffffff'; g.fillRect(x - 2, y + 12, 4, 3); g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(s, X + w / 2, y + 1); g.restore();
}
function confetti(g, t, n = 30) {
  if (reduceMotion) n = 10; for (let k = 0; k < n; k++) { const tt = reduceMotion ? 3000 : t, y = (k * 41 + tt * (0.014 + (k % 4) * 0.004)) % 190 - 6, x = (k * 67 + Math.sin(tt / 700 + k) * 10) % 324 - 2; g.fillStyle = ['#ff6b9d', '#ffd23f', '#3fc98a', '#4aa8ff', '#ff9a4d'][k % 5]; g.fillRect(x, y, 1.4 + Math.abs(Math.sin(tt / 240 + k)) * 1.8, 2); }
}
/* Bụi nắng bay chậm trong lớp */
function dust(g, t, n = 12) { if (reduceMotion) return; for (let k = 0; k < n; k++) { const x = (20 + k * 29 + Math.sin(t / 1700 + k) * 12) % 320, y = 150 - ((t * 0.006 + k * 23) % 120); g.fillStyle = `rgba(255,244,190,${0.25 + 0.25 * Math.sin(t / 600 + k)})`; g.fillRect(x, y, 1.4, 1.4); } }
const state = (t, G) => ({ ok: G.okT ? t - G.okT : 0, ask: G.step === 'ask', bad: G.wrongT && t - G.wrongT < 1500, L: G.ln, a: t - G.lnT });
const jump = (t, k = 0, h = 5) => (reduceMotion ? 0 : Math.abs(Math.sin(t / 170 + k)) * h);
const COL = ['#d0282e', '#1f63c4', '#1f8a48', '#e07a10'], DIG = ['2', '0', '2', '7'];
/* Bốn chữ số viết bằng bút lông trên bảng: n = số chữ đã viết (số lẻ = đang viết dở) */
function code(g, x, y, gap, z, n = 4, t = 0, hop = 0) {
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  DIG.forEach((d, i) => { const q = k01(n - i); if (q <= 0) return; const X = x + (i - 1.5) * gap, Y = y - (hop ? jump(t, i * 0.9, hop) : 0); g.save(); g.beginPath(); g.rect(X - gap / 2, y - z, gap, z * 2 * q); g.clip(); g.font = FONT(z); g.fillStyle = 'rgba(30,40,70,.18)'; g.fillText(d, X + 1.2, Y + 1.4); g.fillStyle = COL[i]; g.fillText(d, X, Y); g.restore();
    if (i && n >= i + 0.2) { g.fillStyle = '#5a6478'; g.fillRect(X - gap / 2 - 0.7, y - z * 0.36, 1.4, z * 0.68); } }); g.restore();
}
const marks = (g, t, xs, y) => xs.forEach((x, i) => { const b = reduceMotion ? 0 : Math.sin(t / 260 + i * 1.7) * 2.5; g.font = FONT(19); g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = '#5a0a14'; g.fillText('?', x + 1, y + b + 1); g.fillStyle = '#ffe34a'; g.fillText('?', x, y + b); });
/* Sách giáo khoa đóng, có dấu gạch chéo */
function noBook(g, x, y, q) { if (q <= 0) return; g.save(); g.globalAlpha = k01(q); icon(g, 8, x, y + 15, 30); g.strokeStyle = '#ffffff'; g.lineWidth = 5; for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(x - 13, y - 11); g.lineTo(x + 13, y + 13); g.moveTo(x + 13, y - 11); g.lineTo(x - 13, y + 13); g.stroke(); g.strokeStyle = '#d0282e'; g.lineWidth = 3; } g.restore(); }
/* Cả nhóm học sinh: Hiếu (cao, tròn người, không đeo kính, nốt ruồi nhỏ trên má), Mina, Ben */
function pupils(g, I, t, o = {}) {
  const j = o.hop || 0, d = o.up || 0; mate(g, 'mina', 136, 174 - d, 56, t, { happy: o.happy, hop: j ? jump(t, 1, j) : 0 }); mate(g, 'ben', 178, 175 - d, 57, t, { happy: o.happy, hop: j ? jump(t, 2, j) : 0 }); hieu(g, I, 88, 176 - d, 74, t, o.pose || 0, j ? jump(t, 0, j) : 0);
}
const BX = 159.5, BY = 77, BG = 34, BZ = 50;   // tâm bảng trắng trong ảnh lớp, khoảng cách và cỡ bốn chữ số
const nameTag = (g, x, s) => { g.font = FONT(10.5); const w = g.measureText(s).width + 7; g.fillStyle = 'rgba(16,18,50,.82)'; g.fillRect(x - w / 2, 169, w, 10.5); g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = '#ffe98a'; g.fillText(s, x, 169); };
function artTitle(g, I, t, G) {
  drawBg(g, I, 0); dust(g, t); const p = reduceMotion ? 1 : 0.5 + 0.5 * Math.sin(t / 420); glow(g, BX, BY, 70, '255,226,120', 0.2 + 0.14 * p); code(g, BX, BY, BG, BZ, 4, t, 2); sparkles(g, t, BX, BY, 62, 12); confetti(g, t, 20);
  const h = Math.sin(t / 900); pupils(g, I, t, { pose: h > 0.3 ? 1 : 0, happy: h < -0.2, up: 7 }); teacher(g, I, 236, 168, 82, t, 0); [[88, 'Hiếu'], [136, 'Mina'], [178, 'Ben'], [236, 'Mr. Phong']].forEach(a => nameTag(g, a[0], a[1]));
}
/* Cảnh 1: thầy bước vào từ cửa, đi tới bảng, quay lưng viết bốn chữ số, cả lớp ngơ ngác */
function artBoard(g, I, t, G, dt) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok; drawBg(g, I, 0); dust(g, t); if (G.x === 200) G.x = 286;
  const goal = L === 1 && !all ? 246 : 236, mv = G.x > goal; G.x = near(G.x, goal, dt * 0.026);
  const n = all || L > 2 ? 4 : L === 2 ? k01((a - T2[0]) / 480) + k01((a - T2[1]) / 480) + k01((a - T2[2]) / 480) + k01((a - T2[3]) / 480) : 0;
  if (n) code(g, BX, BY, BG, BZ, n, t, ok ? 4 : 0);
  const puz = (L === 3 && !all) || ask, joy = !!ok || (L === 4 && !all), W0 = 1500, W1 = T2[0] - 350, hx = BX - 1.5 * BG - 19, ex = BX + 1.5 * BG - 19, say = () => teacher(g, I, G.x, 174, 80, t, ok ? 1 : ask || L === 4 ? 2 : 0, mv && L > 0 && !all, s.bad);
  if (L === 2 && !all && a > W0) {
    if (a < W1) { const q = (a - W0) / (W1 - W0), k = q * q * (3 - 2 * q); teacher(g, I, 236 + (hx - 236) * k, 174 - 26 * k, 80 - 2 * k, t, 0, true); }
    else { const u = Math.max(0, Math.min(3, n - 0.0001)), i = Math.floor(u), f = u - i, b = reduceMotion ? 0 : Math.sin(t / 55) * 1.6; teacherWrite(g, I, BX + (Math.min(3, i + (f > 0.9 && i < 3 ? (f - 0.9) * 10 : 0)) - 1.5) * BG + 3 + (n < 4 ? b : 0), 0, 148, t); }
  } else if (L === 3 && !all && a < 1500) { const q = a / 1500; teacher(g, I, ex + (236 - ex) * q, 148 + 26 * q, 78 + 2 * q, t, 0, true, false, -1); }
  if (L === 2 && !all && a > W0) pupils(g, I, t, { pose: 0 }); else { pupils(g, I, t, { pose: puz ? 2 : joy ? 1 : 0, happy: joy, hop: joy ? 4 : 0 }); if (!(L === 3 && !all && a < 1500)) say(); }
  if (!all) {
    if (L === 1) { sheet(g, BX, 57, 126, [['FIRST ENGLISH LESSON', '#7a3a10', 14], ['OF THE NEW YEAR', '#b01828', 16]], a / 500); if (a > 2700) noBook(g, 209, 118, (a - 2700) / 350); }
    if (L === 3) { marks(g, t, [136, 178], 101); if (a > 2200) bubble(g, 96, 88, 'A SECRET MATHS TEST?!', (a - 2200) / 300, '#b01828'); else marks(g, t, [88], 86); }
    if (L === 4) { confetti(g, t, 26); bubble(g, 88, 87, 'WOW!', a / 300, '#1f63c4'); if (a > 1500) bubble(g, 156, 101, 'THE COOLEST WARM-UP!', (a - 1500) / 300, '#1f8a48'); }
  }
  if (ask) { marks(g, t, [136, 178], 101); marks(g, t, [88], 86); sheet(g, BX, 4, 128, [['WE THOUGHT IT WAS...', '#7a3a10', 14], ['? ? ?', '#b01828', 19]], 1); }
  if (ok) { confetti(g, t, 34); sheet(g, BX, 4, 146, [['A MATHS TEST? NO!', '#7a3a10', 14], ['IT’S A WARM-UP!', '#c4202c', 20]], ok / 400); }
}
/* Cảnh 2: bảng phóng to, giải mã từng chữ số */
const CX = [56, 124, 192, 260], LAB = ['2 PLACES', '1 BAD HABIT', '2 FAMOUS PEOPLE', '7 WORDS'], ON = { 6: 0, 7: 0, 8: 1, 9: 1, 10: 2, 11: 2, 12: 3 };
const cap = (g, s, x, y, c = '#1d2b53', z = 12) => txt(g, s, x, y, z, c, 84);
function star(g, x, y, z, c) { g.fillStyle = c; g.fillRect(x - z / 2, y - z * 1.5, z, z * 3); g.fillRect(x - z * 1.5, y - z / 2, z * 3, z); g.fillRect(x - z, y - z, z * 2, z * 2); }
const WORDS7 = ['BRAVE', 'CREATIVE', 'HEALTHY', 'HOPEFUL', '?', '?', '?'];
/* Thanh thói quen xấu tụt về 0 */
function meter(g, x, y, w, v) { g.fillStyle = '#1d2b53'; g.fillRect(x, y, w, 11); g.fillStyle = '#ffffff'; g.fillRect(x + 1, y + 1, w - 2, 9); g.fillStyle = v > 0.5 ? '#e0383e' : v > 0.15 ? '#f0a020' : '#2aa85a'; g.fillRect(x + 2, y + 2, (w - 4) * v, 7); txt(g, Math.round(v * 100) + '%', x + w / 2, y - 0.5, 12, '#1d2b53', w); }
function artDigits(g, I, t, G) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok, on = all ? 1 : ON[L] == null ? -1 : ON[L]; drawBg(g, I, 1);
  DIG.forEach((d, i) => { const act = i === on, seen = all || (L >= 5 && on >= i), z = act ? 46 : 36, y = 42 - (L === 5 && !all ? jump(t, i * 0.8, 4) : 0); if (act) { glow(g, CX[i], 43, 28, '255,214,80', 0.55 + (reduceMotion ? 0 : 0.2 * Math.sin(t / 260))); }
    g.save(); g.globalAlpha = on < 0 || act ? 1 : 0.42; g.font = FONT(z); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = COL[i]; g.fillText(d, CX[i], y); g.restore(); if (i) { g.fillStyle = '#9aa4b8'; g.fillRect(CX[i] - 34.5, 28, 1.2, 38); }
    if (seen && (i !== 1 || !ask)) { g.save(); g.globalAlpha = act ? 1 : 0.5; txt(g, LAB[i], CX[i], 57, 11.5, '#1d2b53', 62); g.restore(); } });
  if (!all) {
    const p = d => ease(k01((a - d) / 420));
    if (L === 5) sheet(g, 160, 73, 170, [['EACH DIGIT = A CHALLENGE', '#b01828', 17]], a / 500);
    if (L === 6) sheet(g, 160, 73, 190, [['TWO PLACES WE WANT TO VISIT', '#b01828', 17]], a / 500);
    if (L === 7) { [[0, 112, 'DA LAT', 500], [1, 208, 'TOKYO', 1300]].forEach(([i, x, n, d]) => { const q = p(d); if (q > 0) { icon(g, i, x, 102 + (1 - q) * 8, 31, 0, q); g.save(); g.globalAlpha = q; cap(g, n, x, 102); g.restore(); } }); if (a > 2600) cap(g, '♥', 160, 78, '#e0383e', 22); }
    if (L === 8) sheet(g, 160, 73, 190, [['ONE BAD HABIT TO STOP DOING', '#b01828', 17]], a / 500);
    if (L === 9) { const v = 1 - ease(k01((a - 3300) / 2300)), sh = reduceMotion || v < 0.02 ? 0 : Math.sin(t / 50) * 0.05 * v; if (v > 0.02) icon(g, 2, 98, 113, 41, sh); else icon(g, 11, 98, 113, 41, 0, k01((a - 4900) / 300)); cap(g, 'STAYING UP LATE', 188, 73, '#1d2b53', 14); cap(g, 'SCROLLING...', 188, 84, '#1d2b53', 14); meter(g, 142, 101, 92, v); if (v < 0.02) sparkles(g, t, 98, 92, 26, 8); }
    if (L === 10) { sheet(g, 160, 79, 132, [['TWO FAMOUS PEOPLE', '#b01828', 16]], a / 500); if (a > 700) { g.save(); g.globalAlpha = p(700); const b = reduceMotion ? 0 : Math.sin(t / 300) * 1.2; icon(g, 10, 75, 107 + b, 34); icon(g, 10, 245, 107 - b, 34); g.restore(); } }
    if (L === 11) { [[3, 96, 700], [4, 128, 1700], [5, 196, 3600], [6, 230, 4500]].forEach(([i, x, d]) => { const q = p(d); if (q > 0) icon(g, i, x, 101 + (1 - q) * 8, 29, 0, q); }); if (a > 600) cap(g, 'MY DESKMATE', 112, 102, '#1f8a48'); if (a > 3500) cap(g, 'ME (HIEU)', 213, 102, '#1f63c4'); g.fillStyle = '#9aa4b8'; g.fillRect(161, 72, 1.2, 42); }
    if (L === 12) WORDS7.forEach((w, i) => { const q = p(i < 4 ? 3300 + i * 620 : 6000 + (i - 4) * 160); if (q <= 0) return; const r = i < 4 ? 0 : 1, x = r ? 118 + (i - 4) * 42 : 64 + i * 64, y = r ? 97 : 76; g.save(); g.globalAlpha = q; const ww = r ? 34 : 58; g.fillStyle = r ? '#8a94a8' : COL[i % 4]; g.fillRect(x - ww / 2, y + (1 - q) * 6, ww, 16); txt(g, w, x, y + 1.5 + (1 - q) * 6, 13.5, '#ffffff', ww - 6); g.restore(); });
  }
  if (ask) sheet(g, 160, 73, 150, [['0  =  ? ? ?', '#1f63c4', 26]], 1);
  if (ok) { sheet(g, 160, 71, 196, [['ONE BAD HABIT TO STOP DOING', '#1f63c4', 16], ['STOP + V-ING: STOP STAYING UP LATE!', '#c4202c', 14]], ok / 400); if (!reduceMotion) sparkles(g, t, 124, 43, 28, 10); }
  const joy = !!ok; mate(g, 'ben', 84, 177, 52, t, { happy: joy || L === 11, hop: joy ? jump(t, 2, 4) : 0 }); hieu(g, I, 36, 178, 68, t, ok ? 1 : ask ? 2 : L === 7 || L === 11 ? 1 : L === 9 ? 2 : L === 12 ? 3 : 0, joy ? jump(t, 0, 4) : 0); teacher(g, I, 284, 177, 70, t, ok ? 1 : 2, false, s.bad);
}
/* Cảnh 3: đổi bài với bạn, giới thiệu mục tiêu của bạn, cả lớp vui vẻ ra về */
const sheetOf = (g, x, y, r) => { g.save(); g.translate(x, y); g.rotate(r); icon(g, 9, 0, 13, 26); g.restore(); };
function artShare(g, I, t, G) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok; drawBg(g, I, 0); dust(g, t); code(g, BX, BY, BG, BZ, 4, t, ok || (L === 14 && !all) ? 4 : 0); if (ok) fireworks(g, t, G.okT + 200);
  const joy = !!ok || (L === 14 && !all), sw = L === 13 && !all;
  mate(g, 'mina', 62, 172, 55, t, { happy: joy, hop: joy ? jump(t, 1, 4) : 0 }); hieu(g, I, 114, 176, 74, t, joy ? 1 : ask ? 2 : sw && a > 3900 ? 3 : 0, joy ? jump(t, 0, 5) : 0); mate(g, 'ben', 190, 175, 58, t, { happy: joy || sw, hop: joy ? jump(t, 2, 5) : 0 }); teacher(g, I, 246, 174, 80, t, ok ? 1 : ask ? 2 : 0, false, s.bad);
  if (sw) { sheet(g, BX, 4, 120, [['SWAP PAPERS!', '#c4202c', 20]], a / 500); const q = reduceMotion ? 0.5 : (t / 1900) % 1, e = q < 0.5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q); if (a < 4200 || q < 0.02) { sheetOf(g, 128 + 56 * e, 134 - Math.sin(e * 3.14) * 22, e * 6.283); sheetOf(g, 184 - 56 * e, 140 + Math.sin(e * 3.14) * 9, -e * 6.283); } else bubble(g, 114, 87, 'MY FRIEND’S GOAL IS...', (a - 4200) / 300, '#1f63c4'); }
  if (L === 14 && !all) { confetti(g, t, 30); sheet(g, BX, 4, 136, [['READY FOR 2027!', '#c4202c', 21]], a / 500); if (a < 3600) icon(g, 7, 216, 124 + (reduceMotion ? 0 : Math.sin(t / 260) * 3), 30, 0, k01(a / 400)); }
  if (ask) sheet(g, BX, 4, 132, [['AFTER WRITING, THEY...', '#7a3a10', 14], ['? ? ?', '#b01828', 19]], 1);
  if (ok) { sheet(g, BX, 4, 150, [['HAPPY NEW YEAR 2027!', '#c4202c', 20]], ok / 400); confetti(g, t, 40); }
}
const ART = [artBoard, artDigits, artShare];


/* ========================= PHẦN 1: READING CINEMATIC ========================= */
const LINES = [["Unlocking the 2027 Code", "Giải mã con số 2027"], ["On the first English lesson of the new year, Mr. Phong didn’t tell us to open our textbooks.", "Vào tiết tiếng Anh đầu tiên của năm mới, thầy Phong không bảo chúng mình mở sách giáo khoa."], ["Instead, he smiled, walked straight to the whiteboard, and wrote four huge numbers: 2 | 0 | 2 | 7.", "Thay vào đó, thầy mỉm cười, đi thẳng tới bảng trắng và viết bốn chữ số thật to: 2 | 0 | 2 | 7."], ["At first, the whole class looked confused—we thought it was a secret maths test!", "Lúc đầu cả lớp trông rất bối rối, tụi mình tưởng đó là một bài kiểm tra toán bí mật!"], ["However, it turned out to be the coolest warm-up activity we had ever done.", "Nhưng hoá ra đó lại là hoạt động khởi động hay nhất mà tụi mình từng làm."], ["Each digit stood for a simple challenge.", "Mỗi chữ số tượng trưng cho một thử thách đơn giản."], ["The first 2 meant two places we wanted to visit in 2027.", "Số 2 đầu tiên là hai nơi tụi mình muốn đến trong năm 2027."], ["I wrote Da Lat and Tokyo because I love cool weather and anime.", "Mình viết Đà Lạt và Tokyo vì mình thích thời tiết mát mẻ và phim hoạt hình Nhật Bản."], ["Next, 0 represented one bad habit we promised to stop doing.", "Tiếp theo, số 0 tượng trưng cho một thói quen xấu mà tụi mình hứa sẽ bỏ."], ["Honestly, I decided to bring my habit of staying up late scrolling on my phone down to zero.", "Thật lòng thì mình quyết định đưa thói quen thức khuya lướt điện thoại về con số 0."], ["The second 2 asked for two famous people we would love to meet.", "Số 2 thứ hai hỏi về hai người nổi tiếng mà tụi mình rất muốn gặp."], ["My deskmate immediately wrote a famous footballer and a rapper, while I picked an author and a film director.", "Bạn cùng bàn của mình viết ngay một cầu thủ bóng đá và một rapper nổi tiếng, còn mình chọn một nhà văn và một đạo diễn phim."], ["Finally, 7 was for seven positive words to describe our year, such as brave, creative, healthy, and hopeful.", "Cuối cùng, số 7 là bảy từ tích cực để miêu tả năm của tụi mình, như dũng cảm, sáng tạo, khoẻ mạnh và tràn đầy hi vọng."], ["After ten minutes, Mr. Phong asked us to swap papers with our partner and introduce one interesting goal from our friend to the class.", "Sau mười phút, thầy Phong bảo tụi mình đổi bài với bạn bên cạnh và giới thiệu trước lớp một mục tiêu thú vị của bạn."], ["It only needed a whiteboard and a marker, yet everyone left the room smiling and ready for 2027.", "Chỉ cần một tấm bảng trắng và một cây bút lông, vậy mà ai rời lớp cũng mỉm cười và sẵn sàng cho năm 2027."]];   // [Anh, Việt] theo thứ tự câu trong bài
const SAY = {"t1": {"who": "phong", "v": "t1", "en": "Good morning, class! Happy New Year!", "vi": "Chào buổi sáng cả lớp! Chúc mừng năm mới!"}, "t2": {"who": "hieu", "v": "t2", "en": "Hi, I’m Hieu! Come in and unlock the 2027 code with us!", "vi": "Chào bạn, mình là Hiếu! Vào lớp giải mã con số 2027 cùng tụi mình nhé!"}, "hh": {"who": "hieu", "v": "hh", "en": "Shh! The lesson is starting.", "vi": "Suỵt! Tiết học bắt đầu rồi."}, "q0": {"who": "phong", "v": "q0", "en": "What did the class think the four numbers were?", "vi": "Lúc đầu cả lớp tưởng bốn chữ số đó là gì?"}, "w0": {"who": "phong", "v": "w0", "en": "Not quite! Nobody talked about homework. Try again!", "vi": "Chưa đúng! Có ai nhắc tới bài tập về nhà đâu. Thử lại nhé!"}, "a0": {"who": "phong", "v": "a0", "en": "That’s right! But don’t worry, it’s not a test!", "vi": "Đúng rồi! Nhưng đừng lo, không phải kiểm tra đâu!"}, "q1": {"who": "phong", "v": "q1", "en": "What did the number zero mean?", "vi": "Số 0 có ý nghĩa gì?"}, "w1": {"who": "phong", "v": "w1", "en": "Nice dream, but no! We still have exams. Try again!", "vi": "Ước mơ đẹp đấy, nhưng không phải! Vẫn còn thi mà. Thử lại nhé!"}, "a1": {"who": "phong", "v": "a1", "en": "Exactly! Bring your bad habit down to zero!", "vi": "Chính xác! Đưa thói quen xấu về số 0 nào!"}, "q2": {"who": "phong", "v": "q2", "en": "What did the students do after writing?", "vi": "Viết xong, các bạn làm gì?"}, "w2": {"who": "phong", "v": "w2", "en": "No textbooks today! Try again!", "vi": "Hôm nay không mở sách đâu! Thử lại nhé!"}, "a2": {"who": "phong", "v": "a2", "en": "Great job! Your 2027 is unlocked. Happy New Year!", "vi": "Làm tốt lắm! Con số 2027 đã được giải mã. Chúc mừng năm mới!"}};
const SCENE = [{"vi": "CẢNH 1 · MẬT MÃ TRÊN BẢNG", "head": "The secret code", "lines": [1, 2, 3, 4], "opts": [["A SECRET MATHS TEST", "Bài kiểm tra toán bí mật", 1], ["A HOMEWORK DEADLINE", "Hạn nộp bài tập về nhà", 0]]}, {"vi": "CẢNH 2 · GIẢI MÃ 4 CHỮ SỐ", "head": "Four digits, four challenges", "lines": [5, 6, 7, 8, 9, 10, 11, 12], "opts": [["ONE BAD HABIT TO STOP DOING", "Một thói quen xấu cần bỏ", 1], ["ZERO EXAMS IN 2027", "Năm 2027 không có bài thi nào", 0]]}, {"vi": "CẢNH 3 · ĐỔI BÀI & CHIA SẺ", "head": "Swap and share", "lines": [13, 14], "opts": [["SWAP PAPERS & SHARE A FRIEND’S GOAL", "Đổi bài và chia sẻ mục tiêu của bạn", 1], ["OPEN THE TEXTBOOKS & DO A TEST", "Mở sách giáo khoa và làm kiểm tra", 0]]}];
const KW = {"instead": {"type": "adv.", "vi": "thay vào đó"}, "confused": {"type": "adj.", "vi": "bối rối"}, "turned out to be": {"type": "phr. v. (turn out to be)", "vi": "hoá ra là"}, "warm-up activity": {"type": "n. phr.", "vi": "hoạt động khởi động"}, "digit": {"type": "n.", "vi": "chữ số"}, "stood for": {"type": "phr. v. (stand for)", "vi": "tượng trưng cho, là viết tắt của"}, "represented": {"type": "v. (represent)", "vi": "đại diện cho, thể hiện"}, "stop doing": {"type": "v. phr. (stop + V-ing)", "vi": "ngừng làm, bỏ hẳn việc gì"}, "scrolling": {"type": "v. (scroll)", "vi": "lướt (điện thoại)"}, "deskmate": {"type": "n.", "vi": "bạn cùng bàn"}, "positive": {"type": "adj.", "vi": "tích cực"}, "swap papers": {"type": "v. phr.", "vi": "đổi bài cho nhau"}, "partner": {"type": "n.", "vi": "bạn cùng cặp"}, "introduce": {"type": "v.", "vi": "giới thiệu"}, "goal": {"type": "n.", "vi": "mục tiêu"}, "marker": {"type": "n.", "vi": "bút lông viết bảng"}};   // từ tô vàng trong phần truyện (không đổi khi thầy cô dùng đề khác)
const KW_RE = /\b(turned out to be|warm-up activity|represented|swap papers|stop doing|stood for|scrolling|introduce|confused|deskmate|positive|instead|partner|marker|digit|goal)\b/i;
const NAME = { phong: '👨‍🏫 Mr. Phong', hieu: '👦 Hiếu' };
const T2 = [4650, 5100, 5560, 6020];   // lúc giọng đọc tới từng chữ số ở câu 2 (ms)
/* Chữ chạy như game nhập vai: chữ chưa tới lượt vẫn chiếm chỗ (trong suốt) nên dòng không nhảy; từ khoá là nút xem nghĩa */
function Typed({ text, onWord, instant }) {
  const [n, setN] = useState(instant || reduceMotion ? 999 : 0);
  useEffect(() => {
    if (instant || reduceMotion) { setN(999); return; }
    let i = 0; setN(0); const id = setInterval(() => { i += 1; setN(i); if (i % 3 === 1 && text[i] && text[i] !== ' ') Sound.play('blip'); if (i >= text.length) clearInterval(id); }, 30);
    return () => clearInterval(id);
  }, [text, instant]);
  let at = 0;
  return <>{text.split(KW_RE).map((p, i) => { const a = at; at += p.length; const k = Math.max(0, Math.min(p.length, n - a)), v = KW[p.toLowerCase()];
    const in_ = <>{p.slice(0, k)}<span className="opacity-0">{p.slice(k)}</span></>;
    return v ? <button key={i} type="button" data-nghe-ok data-kw={p} onClick={e => onWord(p, v, e.currentTarget)} className={`font-bold text-left underline decoration-2 underline-offset-4 ${k ? 'text-yellow-300 decoration-yellow-300' : 'decoration-transparent'}`} aria-label={p + ': xem nghĩa'}>{in_}</button> : <React.Fragment key={i}>{in_}</React.Fragment>; })}</>;
}

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), imgsRef = useRef(imgs);
  const G = useRef({ scene: -1, step: 'title', ln: -1, lnT: 0, sT: 0, okT: 0, wrongT: 0, who: 'hieu', fade: 0, next: null, off: 0, x: 200 });
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState(-1);        // -1 màn chào, 0..2 ba cảnh
  const [step, setStep] = useState('title');     // title | read | ask | ok | done
  const [who, setWho] = useState('');
  const [wrong, setWrong] = useState(false);
  const [seen, setSeen] = useState([]);          // các câu đã nghe trong cảnh
  const [flip, setFlip] = useState(false);
  const [sub, setSub] = useState({ ...SAY.t1, n: 0 });
  const [pop, setPop] = useState(null);
  const started = useRef(false), timers = useRef([]), cnt = useRef(0);
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const mode = (sc, st) => { const g = G.current; if (g.scene !== sc) { g.sT = performance.now(); g.okT = 0; g.wrongT = 0; g.ln = -1; g.x = 200; } g.scene = sc; g.step = st; setStep(st); };
  const say = useCallback(s => {
    if (Nghe.cho(() => say(s))) return; Nghe.moi(started, () => say(s)); setSub({ ...s, n: ++cnt.current });
    if (s.v === 'r2') T2.forEach(ms => timers.current.push(setTimeout(() => Sound.play('phan'), ms))); if (s.v === 'r13') timers.current.push(setTimeout(() => Sound.play('lat'), 700), setTimeout(() => Sound.play('lat'), 2600));
    if (s.ln != null) { G.current.ln = s.ln; G.current.lnT = performance.now(); setSeen(a => (a.includes(s.ln) ? a : [...a, s.ln])); }
    if (started.current && s.v) Sound.voice(s.v);
  }, []);
  const chain = (list, done) => Nghe.chain(list, say, done, id => timers.current.push(id), started, () => { clearLater(); chain(list, done); });
  const read = k => SCENE[k].lines.map(i => ({ who: 'doc', v: 'r' + i, en: LINES[i][0], vi: LINES[i][1], ln: i }));

  useEffect(() => { chain([SAY.t1, SAY.t2]); return () => { clearLater(); Sound.stopVoice(); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const enter = k => {   // vào cảnh k: đọc từng câu rồi hỏi tình huống
    clearLater(); setScene(k); setSeen([]); setWrong(false); setPop(null); setFlip(Math.random() < 0.5); mode(k, 'read');
    Sound.play(k === 0 ? 'chuong' : k === 1 ? 'magic' : 'lat');
    const r = cvRef.current.getBoundingClientRect(), hd = document.querySelector('header'), top = hd && getComputedStyle(hd).position === 'sticky' ? hd.offsetHeight : 0;
    if (r.top < top - 2) window.scrollTo(0, Math.max(0, window.scrollY + r.top - top - 6));   // điện thoại: kéo tranh vào tầm mắt khi sang cảnh mới
    chain(read(k), () => { mode(k, 'ask'); Sound.play('clap'); say(SAY['q' + k]); });
  };
  const go = k => { if (Nghe.cho(() => go(k))) return; Nghe.nghi(500); clearLater(); Sound.play('swoosh'); if (reduceMotion) { enter(k); return; } const g = G.current; g.fade = 0.0001; g.next = () => enter(k); };
  const touch = () => { started.current = true; Sound.unlock(); };
  const choose = w => { touch(); clearLater(); Sound.play('jingle'); setWho(w); G.current.who = w; chain([SAY.hh], () => go(0)); };
  const pick = ok => {
    touch(); if (G.current.step !== 'ask' || Nghe.busy()) return; clearLater();
    if (!ok) { G.current.wrongT = performance.now(); setWrong(true); Sound.play('wrong'); timers.current.push(setTimeout(() => Sound.play('clap'), 220)); say(SAY['w' + scene]); return; }
    const last = scene === 2; setWrong(false); G.current.okT = performance.now(); mode(scene, 'ok'); Sound.play('correct');
    timers.current.push(setTimeout(() => Sound.play('magic'), 500)); if (last) { timers.current.push(setTimeout(() => Sound.play('fanfare'), 900), setTimeout(() => Sound.play('firework'), 1500)); }
    chain([SAY['a' + scene]], () => { mode(scene, 'done'); if (last) { saveProgress({ story: 1 }); Sound.play('done'); } });
  };
  const word = (w, v, el) => { Sound.play('pop'); const r = el.getBoundingClientRect(); setPop({ word: w, v, x: r.left + r.width / 2, y: r.bottom, top: r.top }); if (!Sound.muted && !Nghe.busy() && WORDS[w.toLowerCase()]) { touch(); const a = new Audio(WORDS[w.toLowerCase()]); Nghe.start(a); const p = a.play(); if (p && p.catch) p.catch(() => {}); } };
  const closePop = useCallback(() => setPop(null), []);
  useEffect(() => {   // phím 1, 2: chọn đáp án
    if (step !== 'ask') return; const f = e => { const b = (e.key === '1' || e.key === '2') && document.querySelector(`[data-pick="${e.key}"]`); if (b) b.click(); };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, [step]);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); let raf, last = 0;
    const loop = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now; const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      const sh = g.wrongT && now - g.wrongT < 450 && !reduceMotion ? Math.round(Math.sin((now - g.wrongT) / 28) * 4) : 0;
      ctx.save(); ctx.translate(sh, 0); if (sh) { ctx.fillStyle = '#07060f'; ctx.fillRect(-6, 0, W + 12, H); }
      (g.scene < 0 ? artTitle : ART[g.scene])(ctx, I, now, g, dt);
      ctx.restore();
      if (g.fade > 0) {
        g.fade += dt / 300; if (g.next && g.fade >= 1) { const f = g.next; g.next = null; g.fade = 1; f(); }
        const q = Math.max(0, Math.min(1, g.next ? g.fade : 2 - g.fade)); ctx.fillStyle = '#07060f';
        for (let y = 0; y < H; y += 10) for (let x = 0; x < W; x += 10) if (hash(x / 10 | 0, y / 10 | 0) < q) ctx.fillRect(x, y, 10, 10);
        if (!g.next && g.fade >= 2) g.fade = 0;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, []);

  const btn = 'font-pixel text-2xl leading-none tracking-wide min-h-[52px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const blue = `${btn} bg-blue-900 text-white shadow-[inset_-3px_-3px_0_#0b1a4a,inset_3px_3px_0_#5b8def,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const S = SCENE[scene], opts = S ? (flip ? S.opts.slice().reverse() : S.opts) : [], bar = { fontSize: 'max(13px, min(2.7vw, 20px))' };
  const rules = S ? S.lines : [];
  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene < 0 ? 'title' : 's' + (scene + 1)} data-step={step} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: UNLOCKING THE 2027 CODE" />
        {scene < 0 && <div className="absolute inset-x-0 flex flex-col items-center text-center pointer-events-none font-pixel leading-none" style={{ top: '5%' }} data-title>
          <p className="text-yellow-300" style={{ fontSize: 'min(6.6vw, 9.8vh, 58px)', whiteSpace: 'nowrap', textShadow: '3px 0 0 #8c1420, -3px 0 0 #8c1420, 0 3px 0 #8c1420, 0 -3px 0 #8c1420, 3px 4px 0 #5a0a14' }} lang="en">UNLOCKING THE 2027 CODE</p>
          <p className="text-white bg-red-700/90 border-2 border-yellow-300 px-3 py-1 mt-[1.6%]" style={{ fontSize: 'max(12px, min(2.6vw, 3.4vh, 21px))', whiteSpace: 'nowrap' }}>Cùng thầy Phong và Hiếu giải mã 2 | 0 | 2 | 7</p>
        </div>}
        {S && <p className="absolute left-[2%] top-[3%] font-pixel bg-black/75 text-yellow-300 border-2 border-yellow-300 px-2 leading-tight pointer-events-none" style={bar} data-tag="scene">{S.vi.split(' · ')[0]}<span className="hidden lg:inline"> · {S.vi.split(' · ')[1]}</span></p>}
        {S && (step === 'read' || step === 'ask') && <p className="absolute right-[2%] top-[3%] font-pixel bg-black/75 text-white border-2 border-white px-2 leading-tight pointer-events-none" style={bar} data-count={rules.filter(i => seen.includes(i)).length}>📋 {rules.filter(i => seen.includes(i)).length}/{rules.length}</p>}
        {S && step === 'done' && <p className="absolute left-1/2 -translate-x-1/2 bottom-[3%] font-pixel bg-yellow-300 text-amber-950 border-4 border-black shadow-[4px_4px_0_#000] px-3 leading-tight pointer-events-none whitespace-nowrap" style={{ fontSize: 'max(15px, min(3.6vw, 28px))' }} data-tag="ok">{scene === 2 ? '🏆 WELL DONE!' : ['🔓 CODE FOUND!', '🔓 DIGITS UNLOCKED!'][scene]}</p>}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[190px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-red-300 leading-none mb-1 flex-1">{NAME[sub.who] || '📖 Bài đọc'}{sub.ln != null && S ? ` · câu ${rules.indexOf(sub.ln) + 1}/${rules.length}` : ''}</p>
          <button type="button" onClick={() => { touch(); Sound.voice(sub.v); }} className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>
        </div>
        <p className="font-pixel text-[27px] leading-tight text-white" lang="en" data-line><Typed key={sub.n} text={sub.en} onWord={word} /></p>
        <p className="font-pixel text-[21px] leading-tight text-sky-100 mt-1">{sub.vi}</p>
        <div className="flex flex-wrap gap-3 justify-end mt-4">
          {step === 'title' && [['hieu', '🔑 VÀO LỚP CÙNG HIẾU ▶']].map(([k, n]) => <button key={k} type="button" data-hero={k} aria-pressed={who === k} className={gold} onClick={() => choose(k)}>{n}</button>)}
          {step === 'ask' && opts.map(([en, vi, ok], i) => <button key={en} type="button" data-ok={!!ok} data-pick={i + 1} className={`${blue} flex-1 basis-[230px] text-left ${wrong && !ok ? 'ring-4 ring-rose-400' : ''}`} onClick={() => pick(ok)}><span lang="en"><span className="text-yellow-300">{i + 1}.</span> {en}</span><span className="block text-lg text-sky-200 mt-1">{vi}</span></button>)}
          {step === 'done' && scene < 2 && <button type="button" className={gold} onClick={() => { touch(); Sound.play('click'); go(scene + 1); }}>CẢNH TIẾP THEO ▶</button>}
          {step === 'done' && scene === 2 && <button type="button" className={gold} data-finish onClick={() => { touch(); Sound.play('click'); onLesson(); }}>VÀO PHẦN LUYỆN TẬP →</button>}
        </div>
        {S && <div className="mt-4 border-2 border-slate-600 bg-slate-900/70 px-3 py-2" data-rules>
          <p className="font-pixel text-lg leading-none text-emerald-300">📋 <span lang="en">{S.head}</span> <span className="text-slate-400">· chạm từ vàng để xem nghĩa</span></p>
          <ol className="mt-1 text-[16px] leading-snug" lang="en">{rules.map((i, k) => <li key={i} className={seen.includes(i) ? 'text-slate-100' : 'text-slate-600'} data-rule={k + 1}>{seen.includes(i) && i !== sub.ln ? <Typed text={LINES[i][0]} onWord={word} instant /> : seen.includes(i) ? <span className="text-emerald-200">{LINES[i][0]}</span> : '• • •'}</li>)}</ol>
        </div>}
      </section>
      <WordPop pop={pop} onClose={closePop} />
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


/* ========================= PHẦN 2: GAME BÀI HỌC (Đọc hiểu & Phục thù) ========================= */
// Dòng 0 là tiêu đề. 10 câu hỏi đầu là đề gốc (tỉ lệ dạng câu mỗi lần chơi).
const SENTENCES = DECK ? DECK.sentences : [
  "Unlocking the 2027 Code",
  "On the first English lesson of the new year, Mr. Phong didn’t tell us to open our textbooks.",
  "Instead, he smiled, walked straight to the whiteboard, and wrote four huge numbers: 2 | 0 | 2 | 7.",
  "At first, the whole class looked confused—we thought it was a secret maths test!",
  "However, it turned out to be the coolest warm-up activity we had ever done.",
  "Each digit stood for a simple challenge.",
  "The first 2 meant two places we wanted to visit in 2027.",
  "I wrote Da Lat and Tokyo because I love cool weather and anime.",
  "Next, 0 represented one bad habit we promised to stop doing.",
  "Honestly, I decided to bring my habit of staying up late scrolling on my phone down to zero.",
  "The second 2 asked for two famous people we would love to meet.",
  "My deskmate immediately wrote a famous footballer and a rapper, while I picked an author and a film director.",
  "Finally, 7 was for seven positive words to describe our year, such as brave, creative, healthy, and hopeful.",
  "After ten minutes, Mr. Phong asked us to swap papers with our partner and introduce one interesting goal from our friend to the class.",
  "It only needed a whiteboard and a marker, yet everyone left the room smiling and ready for 2027."
];
const VOCAB = DECK ? DECK.vocab : {
  "instead": { type: "adv.", vi: "thay vào đó" },
  "confused": { type: "adj.", vi: "bối rối" },
  "turned out to be": { type: "phr. v. (turn out to be)", vi: "hoá ra là" },
  "warm-up activity": { type: "n. phr.", vi: "hoạt động khởi động" },
  "digit": { type: "n.", vi: "chữ số" },
  "stood for": { type: "phr. v. (stand for)", vi: "tượng trưng cho, là viết tắt của" },
  "represented": { type: "v. (represent)", vi: "đại diện cho, thể hiện" },
  "stop doing": { type: "v. phr. (stop + V-ing)", vi: "ngừng làm, bỏ hẳn việc gì" },
  "scrolling": { type: "v. (scroll)", vi: "lướt (điện thoại)" },
  "deskmate": { type: "n.", vi: "bạn cùng bàn" },
  "positive": { type: "adj.", vi: "tích cực" },
  "swap papers": { type: "v. phr.", vi: "đổi bài cho nhau" },
  "partner": { type: "n.", vi: "bạn cùng cặp" },
  "introduce": { type: "v.", vi: "giới thiệu" },
  "goal": { type: "n.", vi: "mục tiêu" },
  "marker": { type: "n.", vi: "bút lông viết bảng" }
};
const VOCAB_RE = DECK ? DECK.re : /\b(turned out to be|warm-up activity|represented|swap papers|stop doing|stood for|scrolling|introduce|confused|deskmate|positive|instead|partner|marker|digit|goal)\b/gi;
const QUESTIONS = DECK ? DECK.questions : [
  {"type": "mc", "q": "What did Mr. Phong do at the start of the first English lesson?", "options": ["He wrote four big numbers on the whiteboard.", "He told the class to open their textbooks.", "He gave the students a secret maths test.", "He asked the students to swap their books."], "answer": "He wrote four big numbers on the whiteboard.", "ev": 2, "explain": "Thầy **viết bốn chữ số thật to lên bảng trắng** (wrote four huge numbers)."},
  {"type": "mc", "q": "What did the number “0” represent in the activity?", "options": ["One bad habit students wanted to stop doing.", "The number of exams students would take.", "One place that nobody wanted to visit.", "The score of students who had no goals."], "answer": "One bad habit students wanted to stop doing.", "ev": 8, "explain": "Số 0 là **một thói quen xấu** mà các bạn hứa sẽ bỏ."},
  {"type": "mc", "q": "Why did Hieu choose Da Lat and Tokyo?", "options": ["Because he loves cool weather and anime.", "Because his deskmate lives in those cities.", "Because he has visited both places before.", "Because he wants to meet a footballer there."], "answer": "Because he loves cool weather and anime.", "ev": 7, "explain": "“Because I love **cool weather and anime**.”"},
  {"type": "mc", "q": "What did the students do after writing down their answers?", "options": ["They swapped papers and introduced a partner’s goal.", "They opened their textbooks and did some exercises.", "They took photos of the board and went home early.", "They gave their papers to Mr. Phong for a mark."], "answer": "They swapped papers and introduced a partner’s goal.", "ev": 13, "explain": "Các bạn **đổi bài** (swap papers) rồi **giới thiệu một mục tiêu** của bạn mình."},
  {"type": "tf", "q": "At first, some students thought the four numbers were a secret maths test.", "answer": "True", "ev": 3, "explain": "Đúng. Cả lớp tưởng là **bài kiểm tra toán bí mật** (a secret maths test)."},
  {"type": "tf", "q": "Hieu’s deskmate wanted to meet an author and a film director.", "answer": "False", "ev": 11, "explain": "Sai. Bạn cùng bàn chọn **cầu thủ bóng đá và rapper**; Hiếu mới chọn nhà văn và đạo diễn phim."},
  {"type": "tf", "q": "The teacher needed a lot of expensive equipment to run this activity.", "answer": "False", "ev": 14, "explain": "Sai. Chỉ cần **một bảng trắng và một cây bút lông** (a whiteboard and a marker)."},
  {"type": "cloze", "q": "What does “stood for” mean?", "options": ["represented", "stopped", "stayed", "started"], "answer": "represented", "ev": 5, "explain": "**stand for** = represent / mean: tượng trưng cho."},
  {"type": "cloze", "q": "Which phrase uses “stop + V-ing” correctly, as in the text?", "options": ["stop staying up late", "stop to staying up late", "stop stay up late", "stop stayed up late"], "answer": "stop staying up late", "ev": 8, "explain": "Bỏ một thói quen: **stop + V-ing** (stop doing → stop staying up late)."},
  {"type": "cloze", "q": "What does “turned out to be” mean?", "options": ["became in the end", "looked very easy", "went outside", "came back late"], "answer": "became in the end", "ev": 4, "explain": "**turn out to be**: hoá ra là, cuối cùng lại là (thường gây bất ngờ)."},
  {"type": "mc", "q": "What did the students think about the activity in the end?", "options": ["It was the coolest warm-up they had ever done.", "It was too difficult for the whole class.", "It was the longest maths test of the year.", "It was less interesting than their textbooks."], "answer": "It was the coolest warm-up they had ever done.", "ev": 4, "explain": "“The **coolest warm-up activity** we had ever done”."},
  {"type": "mc", "q": "What did the first “2” stand for?", "options": ["Two places to visit in 2027.", "Two books to read in 2027.", "Two friends to help in 2027.", "Two songs to learn in 2027."], "answer": "Two places to visit in 2027.", "ev": 6, "explain": "Số 2 đầu tiên: **hai nơi muốn đến** (two places)."},
  {"type": "mc", "q": "Which bad habit did Hieu want to give up?", "options": ["Staying up late scrolling on his phone.", "Coming to school late in the morning.", "Eating too many sweets after dinner.", "Forgetting to do his English homework."], "answer": "Staying up late scrolling on his phone.", "ev": 9, "explain": "Hiếu muốn bỏ thói quen **thức khuya lướt điện thoại**."},
  {"type": "mc", "q": "Who did Hieu want to meet?", "options": ["An author and a film director.", "A footballer and a rapper.", "A doctor and a scientist.", "A singer and a maths teacher."], "answer": "An author and a film director.", "ev": 11, "explain": "“I picked **an author and a film director**.”"},
  {"type": "mc", "q": "What was the number 7 for?", "options": ["Seven positive words about the year.", "Seven days of holiday at home.", "Seven new classmates to talk to.", "Seven rules of the classroom."], "answer": "Seven positive words about the year.", "ev": 12, "explain": "Số 7: **bảy từ tích cực** để miêu tả năm mới."},
  {"type": "mc", "q": "How long did the students write before they swapped papers?", "options": ["Ten minutes.", "Two minutes.", "Seven minutes.", "Twenty minutes."], "answer": "Ten minutes.", "ev": 13, "explain": "“After **ten minutes**, Mr. Phong asked us to swap papers”."},
  {"type": "mc", "q": "How did the students feel when they left the room?", "options": ["Happy and ready for the new year.", "Tired and worried about the test.", "Sad and angry with their partners.", "Bored and hungry after the lesson."], "answer": "Happy and ready for the new year.", "ev": 14, "explain": "Ai cũng **mỉm cười và sẵn sàng** cho năm 2027."},
  {"type": "mc", "q": "What is the text mainly about?", "options": ["A fun new year activity in an English lesson.", "A difficult maths test at the end of the year.", "A class trip to two famous cities.", "A meeting with a famous film director."], "answer": "A fun new year activity in an English lesson.", "ev": [4, 5], "explain": "Cả bài kể về **một hoạt động khởi động đầu năm** trong tiết tiếng Anh."},
  {"type": "tf", "q": "Mr. Phong asked the class to open their textbooks first.", "answer": "False", "ev": 1, "explain": "Sai. Thầy **không** bảo cả lớp mở sách (didn’t tell us to open our textbooks)."},
  {"type": "tf", "q": "Each digit in “2027” had its own meaning.", "answer": "True", "ev": 5, "explain": "Đúng. **Mỗi chữ số** tượng trưng cho một thử thách."},
  {"type": "tf", "q": "Hieu loves hot weather.", "answer": "False", "ev": 7, "explain": "Sai. Hiếu thích **thời tiết mát mẻ** (cool weather)."},
  {"type": "tf", "q": "Hieu often stayed up late because of his phone.", "answer": "True", "ev": 9, "explain": "Đúng. Bạn ấy có thói quen **thức khuya lướt điện thoại**."},
  {"type": "tf", "q": "Students introduced one of their own goals to the class.", "answer": "False", "ev": 13, "explain": "Sai. Các bạn giới thiệu mục tiêu **của bạn mình** (from our friend), không phải của mình."},
  {"type": "tf", "q": "“Creative” is one of the positive words in the text.", "answer": "True", "ev": 12, "explain": "Đúng. Các từ trong bài: brave, **creative**, healthy, hopeful."},
  {"type": "cloze", "q": "He wasn’t angry. ____, he smiled at us.", "options": ["Instead", "Because", "Although", "Until"], "answer": "Instead", "ev": 2, "explain": "**Instead**: thay vào đó."},
  {"type": "cloze", "q": "The question was hard, so everyone looked ____.", "options": ["confused", "creative", "healthy", "brave"], "answer": "confused", "ev": 3, "explain": "Câu hỏi khó nên ai cũng **bối rối** (confused)."},
  {"type": "cloze", "q": "My ____ sits next to me in class.", "options": ["deskmate", "marker", "digit", "goal"], "answer": "deskmate", "ev": 11, "explain": "**deskmate**: bạn cùng bàn."},
  {"type": "cloze", "q": "My brother promised to stop ____ junk food.", "options": ["eating", "to eat", "eat", "eaten"], "answer": "eating", "ev": 8, "explain": "**stop + V-ing**: ngừng hẳn một thói quen → stop eating."},
  {"type": "cloze", "q": "“Kind”, “brave” and “hopeful” are ____ words.", "options": ["positive", "secret", "confused", "late"], "answer": "positive", "ev": 12, "explain": "Tử tế, dũng cảm, hi vọng: những từ **tích cực** (positive)."},
  {"type": "cloze", "q": "My ____ this year is to read ten English books.", "options": ["goal", "digit", "habit", "marker"], "answer": "goal", "ev": 13, "explain": "**goal**: mục tiêu."}
];
const PER = 10;   // số câu mỗi lần chơi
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
      <h3 className="font-pixel text-3xl text-red-800 text-center leading-none mb-1">🔑 {L(0)}</h3>
      {[[1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12], [13, 14]].map((ps, k) => <p key={k} data-para={k + 1} className={`indent-6 ${k ? 'mt-3' : ''}`}>{ps.map(i => <React.Fragment key={i}>{L(i)} </React.Fragment>)}</p>)}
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
  const v = pop.v || vocabOf(pop.word), w = Math.min(280, window.innerWidth - 16);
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
const deckTemplate = () => makeTemplate({ title: SENTENCES[0], sentences: SENTENCES, questions: QUESTIONS.slice(0, PER).map(q => (q.type === 'cloze' ? { ...q, type: 'mc' } : q)), vocab: VOCAB });
function Lesson({ onIntro, onCard }) {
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
  const typeName = { tf: 'True / False', gap: 'Điền từ', mc: 'Trắc nghiệm', cloze: 'Từ vựng & Ngữ pháp' }[Q.type];

  return (
    <div className="grid gap-4 p-3 sm:p-4 lg:grid-cols-2">
      <section className="bg-amber-50 border-4 border-white shadow-[6px_6px_0_#000] flex flex-col min-h-0">
        <header className="flex items-center justify-between gap-2 px-4 py-2 border-b-4 border-slate-700 bg-sky-900">
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · Unlocking the 2027 Code"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">⚔️ ĐỌC HIỂU & PHỤC THÙ</h2>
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em trả lời đúng hết rồi!' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
            {run.current && run.current.sum && <p data-lan={run.current.sum.n} className="mt-3 text-[16px] text-sky-200">{run.current.sum.n > 1 ? <>📊 Lần làm thứ <b>{run.current.sum.n}</b>{' · '}Điểm lần đầu: <b>{run.current.sum.first}/10</b>{' · '}Tổng thời gian: <b>{mmss(run.current.sum.sec)}</b></> : <>📊 Lần làm đầu tiên{' · '}Thời gian: <b>{mmss(run.current.sum.sec)}</b></>}</p>}
            {DECK && <p data-deck-nosend className="mt-3 text-[15px] text-amber-300">📝 Đang dùng đề tùy chỉnh của giáo viên — phần gửi điểm tạm tắt.</p>}
            {attempt.sid && !DECK && <SendBox run={run.current} score={Math.round(right / PER * 1000) / 100} secs={attempt.secs} sid={attempt.sid} onNewSid={id => setAttempt(a => ({ ...a, sid: id }))} />}
            {!rm && wrongs.length > 0 && <button type="button" data-rematch onClick={startRematch} className="mt-5 block w-full font-pixel text-2xl sm:text-3xl leading-tight min-h-[56px] px-4 py-2 bg-orange-500 text-white animate-pulse hover:animate-none shadow-[inset_-4px_-4px_0_#9a3412,0_0_0_3px_#000,0_0_0_6px_#fde047]">🔥 LÀM LẠI {wrongs.length} CÂU SAI ĐỂ NHẬN HUY HIỆU HOÀN HẢO</button>}
            {rm && rm.done && <div data-perfect className="mt-5 border-4 border-yellow-300 bg-amber-950 p-3 shadow-[0_0_0_3px_#000]"><p className="font-pixel text-3xl sm:text-4xl text-yellow-300">🏅 HUY HIỆU HOÀN HẢO!</p><p className="text-[17px] text-amber-50">Em đã sửa đúng cả {rm.total} câu sai{rm.tries > rm.total ? ` (sau ${rm.tries} lượt trả lời)` : ' ngay lần làm lại đầu tiên'}.{rm.bonus ? ' Thưởng lần đầu +20 🪙!' : ''}</p></div>}
            <div className="flex flex-wrap gap-3 justify-center mt-5">
              <button type="button" onClick={restart} className="font-pixel text-2xl min-h-[48px] px-5 bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,0_0_0_3px_#000,0_0_0_5px_#fff]">↺ CHƠI LẠI THỬ THÁCH</button>
              <button type="button" data-go-card onClick={() => { Sound.play('click'); onCard(); }} className="font-pixel text-2xl min-h-[48px] px-5 bg-emerald-400 text-black shadow-[inset_-3px_-3px_0_#15803d,0_0_0_3px_#000,0_0_0_5px_#fff]">✍️ LÀM THẺ 2027 CỦA EM</button>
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
  const [mode, setMode] = useState(() => (location.hash === '#bai-hoc' ? 'lesson' : location.hash === '#the-2027' ? 'card' : location.hash === '#luyen-tap' ? 'practice' : location.hash === '#dau-truong' || location.hash === '#the-thao' ? 'arena' : location.hash === '#khu-vui-choi' ? 'arcade' : 'intro'));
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
  useEffect(() => { try { history.replaceState(null, '', mode === 'lesson' ? '#bai-hoc' : mode === 'card' ? '#the-2027' : mode === 'practice' ? '#luyen-tap' : mode === 'arena' ? (arenaSub === 'sport' ? '#the-thao' : '#dau-truong') : mode === 'arcade' ? '#khu-vui-choi' : '#intro'); } catch (e) { /* bỏ qua */ } }, [mode, arenaSub]);
  const tab = active => `font-pixel text-lg sm:text-2xl min-h-[44px] px-2 sm:px-4 ${active ? 'bg-yellow-300 text-amber-950' : 'bg-slate-800 text-slate-300 hover:text-white'}`;
  const icon = 'font-pixel text-xl min-h-[44px] min-w-[44px] px-2 inline-flex items-center justify-center whitespace-nowrap bg-slate-800 text-white shadow-[0_0_0_3px_#fff] hover:bg-slate-700';
  const closeModal = useCallback(() => setModal(false), []);
  return (
    <div className="min-h-[100dvh] bg-[#07060f] text-slate-100 bg-dots">
      <header className="sticky top-0 z-40 flex flex-wrap items-center gap-2 px-3 py-2 bg-black/90 border-b-4 border-white">
        <a href="../index.html" className={icon} aria-label="Về danh sách bài">◀<span className="hidden md:inline ml-1">Danh sách bài</span></a>
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">UNLOCKING THE 2027 CODE</h1>
        <nav className="flex shadow-[0_0_0_3px_#fff] mr-auto 2xl:mr-0" aria-label="Chọn phần">
          <button type="button" className={tab(mode === 'intro')} aria-pressed={mode === 'intro'} onClick={() => switchTo('intro')}>1. <span className="hidden sm:inline">Game </span>Intro</button>
          <button type="button" className={tab(mode === 'lesson')} aria-pressed={mode === 'lesson'} onClick={() => switchTo('lesson')}>2. <span className="hidden sm:inline">Game </span>Bài Học</button>
          <button type="button" className={tab(mode === 'card')} aria-pressed={mode === 'card'} data-tab-card onClick={() => switchTo('card')}>✍️ <span className="hidden sm:inline">Thẻ </span>2027</button>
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
          : mode === 'card'
            ? <GoalCard Sound={Sound} imgs={imgs} isDef={isDef} onPractice={() => switchTo('practice')} />
          : mode === 'practice'
            ? <Practice lessonId={LESSON_ID} vocab={VOCAB} texts={PRACTICE_TEXTS} words={WORDS} Sound={Sound} onLesson={() => switchTo('lesson')} />
            : <Lesson onIntro={() => switchTo('intro')} onCard={() => switchTo('card')} />}
      </main>
      {modal && <AssetModal assets={assets} setAssets={setAssets} errors={errors} onClose={closeModal} />}
    </div>
  );
}

setBook(LESSON_ID, VOCAB, SENTENCES, giveGift);   // 📒 SỔ TỪ
createRoot(document.getElementById('root')).render(<App />);
