/* =====================================================================
   BRIGHT FUTURE COMMUNITY FAIR — Bài 36, Lớp 7 · Unit 3 (Community service) · Reading
   Phần 1: Intro canvas 320x180 (4 cảnh): sân trường ngày hội có mây trôi + 2 bạn tình nguyện → ghép 3 dự án (Tutoring, Postcard-to-Help,
     Visit-to-Read) với đúng đối tượng, băng rôn gian hàng hiện biểu tượng → giữ nút "đổi giấy lấy cây & thu hoạch" ở vườn trường
     (Paper-Plant-Exchange + Garden-to-Give) → huy hiệu USEFUL & PROUD + bảng 5 dự án.
     Giọng AI Kokoro: bài đọc bf_isabella, câu hướng dẫn af_heart (tools/gen-comm.py).
   Phần 2: Game bài học "Điều phối viên cộng đồng 16-bit" (Tailwind, 2 cột): bài đọc + 5 thẻ dự án, 2 vòng (ghép nhanh 5 dự án, 4 câu đọc hiểu).
     Phần 3: Luyện tập (Practice.jsx).
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (12/2026, tools/gen-comm-img.py); bạn nữ ôm giấy / bạn nam xách giỏ rau là ảnh riêng (SPR).
     Canvas vẽ gấp đôi (K = 2). Ô ảnh nào giáo viên xoá / tải lỗi thì vẫn dùng tranh pixel tự vẽ.
   Âm thanh retro tự tạo bằng Web Audio (chuông trường 8-bit, đồng xu gây quỹ, cây lớn lên, lật giấy, bấm nút, đúng/sai, nhạc chiến thắng).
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
import IMG_FAIR from './img/fair.webp';
import IMG_GARDEN from './img/garden.webp';
import IMG_PAIR from './img/pair.png';
import IMG_ICONS from './img/icons.png';
import IMG_GIRL from './img/girl.png';
import IMG_BOY from './img/boy.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/pair.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  fairCourtyardBg: IMG_FAIR,          // sân trường ngày hội cộng đồng: 5 gian hàng băng rôn trống, cờ dây (16:9) — ảnh Gemini 16-bit
  greenGardenBg: IMG_GARDEN,          // vườn rau trường + bàn đổi giấy lấy cây (16:9)
  studentVolunteerSprite: IMG_PAIR,   // 2 bạn tình nguyện (nữ + nam) — PNG tách nền
  fiveProjectsSprite: IMG_ICONS       // dải ngang 5 ô bằng nhau: Tutoring, Postcard-to-Help, Visit-to-Read, Garden-to-Give, Paper-Plant-Exchange
};
/* Ảnh Gemini dùng riêng trong game (không nằm trong modal ảnh) */
const SPR = {};
Object.entries({ girl: IMG_GIRL, boy: IMG_BOY })
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  fairCourtyardBg: { name: 'Sân trường ngày hội cộng đồng', hint: 'Ảnh ngang 16:9 (vd 640x360); nửa dưới để trống cho nhân vật' },
  greenGardenBg: { name: 'Vườn rau & trạm đổi giấy lấy cây', hint: 'Ảnh ngang 16:9; bàn đổi giấy bên trái, luống rau bên phải' },
  studentVolunteerSprite: { name: 'Học sinh tình nguyện (tách nền)', hint: 'PNG nền trong suốt, đứng toàn thân' },
  fiveProjectsSprite: { name: 'Bộ biểu tượng 5 dự án', hint: 'PNG dải ngang 5 ô bằng nhau theo thứ tự: Tutoring, Postcard-to-Help, Visit-to-Read, Garden-to-Give, Paper-Plant-Exchange' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-36';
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
    store.set('rq-read-' + LESSON_ID, JSON.stringify({ submitted: true, right: s.quiz.right, total: s.quiz.total || 9 }));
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
    coin: () => [0, 0.09, 0.18].forEach((d, i) => { tone('square', 988 + i * 330, 0, 0.07, 0.11, d); tone('square', 1976 + i * 330, 0, 0.18, 0.08, d + 0.05); }),   // đồng xu gây quỹ leng keng
    grow: () => { tone('triangle', 330 + Math.random() * 60, 990, 0.22, 0.1); tone('sine', 1320, 1760, 0.12, 0.04, 0.12); },   // cây lớn lên "tuýt" đi lên
    page: () => { noise(0.09, 3500, 1.2, 0.12); tone('triangle', 700, 1100, 0.05, 0.04); },   // lật / thả giấy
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
const CLASSES = ['7/1', '7/3', '7/7', '7'];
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

/* ========================= TRANH PIXEL BÀI 36 ========================= */
/* Vẽ một lần vào canvas phụ 320x180 rồi dùng lại */
const CACHE = {};
function cached(key, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const q = c.getContext('2d'); q.imageSmoothingEnabled = false; fn(pen(q)); return (CACHE[key] = c);
}
// Băng rôn trống của 5 gian hàng trong ảnh sân trường (khung logic 320x180) — game ghi biểu tượng dự án lên đó
const BOOTHS = [{ x: 30, y: 78, w: 40 }, { x: 109, y: 98, w: 32 }, { x: 155, y: 98, w: 28 }, { x: 258, y: 98, w: 30 }, { x: 297, y: 97, w: 32 }];
const PAIR = { x: 162, by: 174, h: 84 };          // 2 bạn tình nguyện đứng giữa sân
const EXCH = { x: 66, y: 104 };                    // bàn đổi giấy (ảnh vườn) — giấy bay tới đây
const POTS = [[42, 105], [58, 106], [86, 106], [100, 105]];   // chậu cây đổi được, đặt trên bàn
const BEDS = [[198, 118], [216, 116], [236, 118], [228, 136], [246, 138], [288, 150], [304, 146]];   // rau trong luống (ảnh vườn) — thu hoạch bay vào giỏ
const GIRL = { x: 118, by: 178, h: 76 }, BOY = { x: 176, by: 178, h: 76 };   // 2 bạn ở cảnh vườn

/* --- Sân trường ngày hội (dự phòng khi không có ảnh) --- */
function drawFair(p) {
  const { R, disc, line } = p;
  p.sky(0, 70, '#5aa8e8', '#d8f0ff');
  R(0, 40, W, 70, '#f0c860'); R(0, 40, W, 6, '#c8503a'); R(0, 34, W, 6, '#a83a2a');
  for (let x = 8; x < W; x += 22) { R(x, 52, 12, 16, '#5a8aa8'); R(x, 78, 12, 18, '#5a8aa8'); R(x - 2, 72, 16, 2, '#e8d8b0'); }
  R(0, 106, W, 74, '#e0c8a0'); for (let y = 110; y < 180; y += 9) for (let x = (y % 18 ? 0 : 9); x < W; x += 18) R(x, y, 16, 1, '#c8b088');
  for (let i = 0; i < 16; i++) { const x = i * 20 + 4, y = 20 + Math.abs(8 - i) * 1.2; line(x, y, x + 20, y, '#7a5a3a'); R(x + 4, y + 1, 6, 6, ['#e8504a', '#ffd040', '#4ab84a', '#4a8ae8'][i % 4]); }
  BOOTHS.forEach((b, i) => { const c = ['#e8504a', '#3a6ad8', '#3aa85a', '#e8a830', '#3aa85a'][i]; R(b.x - b.w / 2 - 2, b.y - 8, b.w + 4, 6, c); R(b.x - b.w / 2, b.y - 2, b.w, 9, '#fffef2'); R(b.x - b.w / 2, b.y + 12, b.w, 12, c); R(b.x - b.w / 2 - 1, b.y + 7, 2, 18, '#8a6a4a'); R(b.x + b.w / 2 - 1, b.y + 7, 2, 18, '#8a6a4a'); });
  disc(60, 46, 34, 26, '#3a8a3a'); disc(44, 40, 18, 14, '#4aa84a'); R(56, 60, 8, 50, '#7a4a2a'); disc(60, 112, 20, 4, '#b8b0a0');
}
function fairBg(p, I) { if (I.fairCourtyardBg) cover(p.g, I.fairCourtyardBg, 0, 0, W, H); else p.g.drawImage(cached('fair', drawFair), 0, 0); }
/* --- Vườn rau + trạm đổi giấy lấy cây (dự phòng) --- */
function drawGarden(p) {
  const { R, disc } = p;
  p.sky(0, 80, '#5aa8e8', '#e0f4ff');
  R(0, 50, W, 40, '#f0c860'); R(0, 46, W, 5, '#c8503a'); for (let x = 10; x < W; x += 26) R(x, 60, 12, 16, '#5a8aa8');
  R(0, 88, W, 92, '#7ac04a'); for (let y = 92; y < 180; y += 6) for (let x = (y % 12 ? 0 : 5); x < W; x += 10) R(x, y, 2, 2, '#6aac3a');
  R(140, 150, 180, 30, '#b8905a'); R(0, 160, 140, 20, '#b8905a');
  [[176, 118], [176, 138]].forEach(([x, y]) => R(x - 6, y, 136, 12, '#7a4a2a'));
  R(30, 100, 80, 6, '#9a6a3a'); R(34, 106, 4, 16, '#7a4a2a'); R(102, 106, 4, 16, '#7a4a2a');
  [[40, 94], [52, 92], [64, 95]].forEach(([x, y]) => { R(x, y, 10, 6, '#f4f0e8'); R(x, y + 2, 10, 1, '#c8c0b0'); });
  R(84, 88, 18, 12, '#3a8ad8'); R(86, 90, 14, 2, '#8ac8f8');
  R(262, 70, 50, 34, '#cfe8f0'); R(262, 70, 50, 3, '#8ab0c0'); for (let x = 268; x < 312; x += 10) R(x, 72, 1, 32, '#8ab0c0');
  disc(16, 70, 20, 22, '#3a8a3a');
}
function gardenBg(p, I) { if (I.greenGardenBg) cover(p.g, I.greenGardenBg, 0, 0, W, H); else p.g.drawImage(cached('garden', drawGarden), 0, 0); }
/* --- 2 bạn tình nguyện (dự phòng): bạn nữ + bạn nam, áo trắng, đeo băng tình nguyện xanh --- */
function drawKid(g, x, by, s, girl, wave) {
  const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x + a * s), Math.round(by + b * s), Math.ceil(w * s), Math.ceil(h * s)); };
  R(-5, -10, 4, 10, '#2a3a6a'); R(1, -10, 4, 10, '#2a3a6a'); R(-6, -1, 5, 2, '#222'); R(1, -1, 5, 2, '#222');
  if (girl) R(-7, -20, 14, 10, '#2a3a6a');
  R(-7, -36, 14, 17, '#fafaf4'); R(-7, -30, 14, 4, '#3ab86a');   // áo trắng + băng tình nguyện
  R(-10, -35, 3, wave ? 3 : 12, '#f2c8a0'); if (wave) R(-12, -44, 3, 10, '#f2c8a0'); R(7, -35, 3, 12, '#f2c8a0');
  R(-5, -47, 10, 11, '#f2c8a0'); R(-6, -49, 12, 4, '#2a1a10'); if (girl) { R(-7, -47, 3, 12, '#2a1a10'); R(4, -47, 3, 12, '#2a1a10'); }
  R(-3, -43, 2, 2, '#222'); R(2, -43, 2, 2, '#222'); R(-2, -39, 4, 1, '#c85a5a');
}
function pairS(g, I, x, by, h, t, wave = false) {
  const breathe = reduceMotion ? 0 : Math.sin(t / 600) * 0.008;
  if (I.studentVolunteerSprite) sprite(g, I.studentVolunteerSprite, x, by, h, 1, 0, breathe);
  else { const s = h / 50; drawKid(g, x - 9 * s, by, s, true, wave); drawKid(g, x + 9 * s, by, s, false, false); }
}
/* --- 5 biểu tượng dự án: ảnh là dải ngang 5 ô bằng nhau (Tutoring, Postcard, Visit, Garden, Paper); thiếu ảnh thì tự vẽ --- */
function drawIcon(g, k, cx, cy, s) {
  const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(cx + a * s), Math.round(cy + b * s), Math.ceil(w * s), Math.ceil(h * s)); };
  if (k === 0) { R(-8, -5, 8, 11, '#fff'); R(0, -5, 8, 11, '#f0f0e0'); R(-1, -5, 2, 11, '#3a6ad8'); R(-6, -2, 5, 1, '#888'); R(2, -2, 5, 1, '#888'); R(4, -9, 2, 9, '#ffd040'); }
  else if (k === 1) { R(-8, -5, 16, 11, '#fff4e0'); R(-7, -4, 6, 5, '#e8504a'); R(2, -3, 5, 1, '#888'); R(2, 0, 5, 1, '#888'); R(-6, 4, 4, 4, '#ffd040'); R(-1, 5, 4, 4, '#ffd040'); }
  else if (k === 2) { R(-8, -4, 16, 10, '#7a4ad8'); R(-7, -3, 14, 8, '#fff'); R(-4, -8, 3, 3, '#333'); R(1, -8, 3, 3, '#333'); R(-1, -7, 2, 1, '#333'); R(-2, 0, 4, 3, '#e84a7a'); }
  else if (k === 3) { R(-8, -1, 16, 8, '#a8703a'); R(-6, -6, 3, 6, '#ff8a20'); R(-1, -8, 5, 7, '#4ab84a'); R(4, -5, 4, 4, '#e8504a'); }
  else { R(-9, -2, 7, 8, '#f4f0e8'); R(-9, 0, 7, 1, '#bbb'); R(-1, 1, 3, 2, '#3ab86a'); R(2, 0, 1, 4, '#3ab86a'); R(4, 1, 6, 6, '#b8603a'); R(5, -5, 4, 6, '#4ab84a'); }
}
function iconS(g, I, k, cx, cy, size) {
  const im = I.fiveProjectsSprite;
  if (im) {
    const cw = im.naturalWidth / 5, ch = im.naturalHeight, r = Math.min(size / cw, size / ch);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(im, k * cw, 0, cw, ch, cx - cw * r / 2, cy - ch * r / 2, cw * r, ch * r); g.imageSmoothingEnabled = false;
  } else drawIcon(g, k, cx, cy, size / 22);
}
function coins(g, t0, now, x, y) {   // đồng xu bay lên khi gây quỹ
  if (reduceMotion) return;
  for (let k = 0; k < 12; k++) {
    const a = ((now - t0) / 1400 + k / 12) % 1, px = x + Math.cos(k * 2.3) * (10 + a * 30), py = y - a * 46 + Math.sin(k) * 6;
    g.globalAlpha = 1 - a; g.fillStyle = '#ffd040'; g.fillRect(Math.round(px), Math.round(py), 3, 3); g.fillStyle = '#fff2a0'; g.fillRect(Math.round(px), Math.round(py), 1, 1); g.globalAlpha = 1;
  }
}
function sprout(g, x, y, a, k) {   // cây rau lớn dần theo a (0..1)
  if (a <= 0) return;
  const h = Math.max(1, Math.round(12 * a)), c = ['#3a9a3a', '#4ab84a', '#2f8a3a'][k % 3];
  g.fillStyle = '#2a6a2a'; g.fillRect(x, y - h, 1, h);
  g.fillStyle = c; const L = Math.round(2 + 4 * a);
  g.fillRect(x - L, y - h + 1, L, 2); g.fillRect(x + 1, y - h + 3, L, 2); if (a > 0.5) g.fillRect(x - 2, y - h - 2, 5, 3);
  if (a >= 1) { g.fillStyle = ['#ff8a20', '#e8504a', '#7ac83a'][k % 3]; g.fillRect(x - 2, y - 3, 5, 3); }
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  t1: { who: 'Bright Future school', v: 'v1', en: 'Bright Future school has many [community activities] for students. The school believes that a good way for students to [develop themselves] is through [community service].', vi: 'Trường Bright Future có nhiều [hoạt động cộng đồng] cho học sinh. Nhà trường tin rằng một cách tốt để học sinh [phát triển bản thân] là qua [hoạt động phục vụ cộng đồng].' },
  go: { who: 'Bright Future school', v: 'n0', en: "Welcome to the Bright Future Community Fair! Let's start the fair!", vi: 'Chào mừng đến Ngày hội Cộng đồng Bright Future! Cùng bắt đầu ngày hội nào!' },
  all: { who: 'Ngày hội', v: 'v2', en: '[All students] can join any of these different projects.', vi: '[Tất cả học sinh] đều có thể tham gia bất kỳ dự án nào trong số các dự án khác nhau này.' },
  q1: { who: 'Tutoring', v: 'n1', en: 'Tutoring: Upper grade students [tutor] ... who? Choose the right answer!', vi: 'Dạy kèm: học sinh lớp trên [dạy kèm] ... ai? Chọn đáp án đúng nhé!' },
  w1: { who: 'Gợi ý', v: 'w1', en: 'Not teachers! Upper grade students tutor [lower grade students].', vi: 'Không phải thầy cô! Học sinh lớp trên dạy kèm [học sinh lớp dưới].' },
  a1: { who: 'Tutoring', v: 'v3', en: 'Tutoring: Upper grade students [tutor] lower grade students.', vi: 'Dạy kèm: học sinh lớp trên [dạy kèm] học sinh lớp dưới.' },
  q2: { who: 'Postcard-to-Help', v: 'n2', en: 'Postcard-to-Help: Students make and sell postcards to [raise money] for ... whom?', vi: 'Bưu thiếp giúp đỡ: học sinh làm và bán bưu thiếp để [gây quỹ] cho ... ai?' },
  w2: { who: 'Gợi ý', v: 'w2', en: 'Not tourists! The money is for [local children].', vi: 'Không phải khách du lịch! Tiền gây quỹ dành cho [trẻ em địa phương].' },
  a2: { who: 'Postcard-to-Help', v: 'v4', en: 'Postcard-to-Help: Students make and sell postcards to [raise money] for local children.', vi: 'Bưu thiếp giúp đỡ: học sinh làm và bán bưu thiếp để [gây quỹ] cho trẻ em địa phương.' },
  q3: { who: 'Visit-to-Read', v: 'n3', en: 'Visit-to-Read: Students read books to ... whom?', vi: 'Thăm và đọc sách: học sinh đọc sách cho ... ai?' },
  w3: { who: 'Gợi ý', v: 'w3', en: 'Not office workers! Students read books to [the elderly] at a [nursing home].', vi: 'Không phải nhân viên văn phòng! Học sinh đọc sách cho [người cao tuổi] ở [viện dưỡng lão].' },
  a3: { who: 'Visit-to-Read', v: 'v5', en: 'Visit-to-Read: Students visit a [nursing home] [monthly] and read books to [the elderly].', vi: 'Thăm và đọc sách: học sinh [hằng tháng] đến [viện dưỡng lão] và đọc sách cho [người cao tuổi].' },
  ok: { who: 'Ngày hội', v: 'n4', en: "Great job! Now let's start the green campaign!", vi: 'Làm tốt lắm! Giờ cùng bắt đầu chiến dịch xanh nào!' },
  gg: { who: 'Garden-to-Give', v: 'v6', en: 'Garden-to-Give: Students grow vegetables and [donate] them to local schools.', vi: 'Vườn rau sẻ chia: học sinh trồng rau và [tặng] cho các trường học địa phương.' },
  pp: { who: 'Paper-Plant-Exchange', v: 'v7', en: 'Paper-Plant-Exchange: Students collect paper and [exchange] it for plants. They then [look after] the plants in their school garden.', vi: 'Đổi giấy lấy cây: học sinh gom giấy và [đổi] lấy cây. Sau đó các em [chăm sóc] cây trong vườn trường.' },
  hold: { who: 'Chiến dịch xanh', v: 'n5', en: 'Hold the button to [exchange] paper for plants and harvest the vegetables!', vi: 'Nhấn giữ nút để [đổi] giấy lấy cây và thu hoạch rau!' },
  gdone: { who: 'Chiến dịch xanh', v: 'n6', en: 'Well done! The plants grow in the school garden, and the vegetables go to local schools.', vi: 'Giỏi lắm! Cây lớn lên trong vườn trường, còn rau được [tặng] cho các trường địa phương.' },
  fin: { who: 'Bright Future school', v: 'v8', en: 'Students learn that they can help people and the world around them when they do [community service]. They feel [useful and proud] because they do good things.', vi: 'Học sinh hiểu rằng các em có thể giúp mọi người và thế giới xung quanh khi làm [hoạt động cộng đồng]. Các em thấy [có ích và tự hào] vì đã làm việc tốt.' }
};
const plainText = s => s.replace(/[[\]]/g, '');
// 3 bước ghép đối tượng ở cảnh 2: dự án k, đáp án đúng, đáp án sai
const MATCH = [
  { k: 0, q: 'q1', no: 'w1', yes: 'a1', ask: '📚 Tutoring: Upper grade students tutor ...', ok: 'LOWER GRADE STUDENTS', bad: 'TEACHERS' },
  { k: 1, q: 'q2', no: 'w2', yes: 'a2', ask: '💌 Postcard-to-Help: raise money for ...', ok: 'LOCAL CHILDREN (Raise money)', bad: 'TOURISTS' },
  { k: 2, q: 'q3', no: 'w3', yes: 'a3', ask: '📖 Visit-to-Read: read books to ...', ok: 'THE ELDERLY AT A NURSING HOME (Monthly)', bad: 'OFFICE WORKERS' }
];

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', mstep: 0, okT: [], wrongT: 0, prog: 0, holding: false, doneT: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.t1);
  const [mstep, setMstep] = useState(0);       // 0..3 (3 = xong 3 dự án)
  const [locked, setLocked] = useState(false); // vừa chọn đúng, đang đọc câu trong bài
  const [wrong, setWrong] = useState('');
  const [pct, setPct] = useState(0);
  const [gdone, setGdone] = useState(false);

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
    if (scene === 'title') chain([SUBS.t1, SUBS.go]);
    if (scene === 'match') { g.mstep = 0; g.okT = []; setMstep(0); setLocked(false); setWrong(''); chain([SUBS.all, SUBS.q1]); }
    if (scene === 'green') { g.prog = 0; g.holding = false; g.doneT = 0; setPct(0); setGdone(false); chain([SUBS.pp, SUBS.gg, SUBS.hold]); }
    if (scene === 'finish') { say(SUBS.fin); saveProgress({ story: 1 }); Sound.play('fanfare'); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); Sound.stopLoop(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, grow = 0, nPaper = 0, nVeg = 0;
    const papers = [], veg = [];
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (g.scene === 'green' && g.holding && g.prog < 1) {
        g.prog = Math.min(1, g.prog + dt / 7000);
        while (nPaper < 6 && g.prog >= nPaper * 0.05) { papers.push({ t0: now, k: nPaper }); nPaper++; Sound.play('page'); }
        grow += dt; if (grow > 480 && g.prog > 0.3 && g.prog < 0.65) { grow = 0; Sound.play('grow'); }
        while (nVeg < BEDS.length && g.prog >= 0.62 + nVeg * 0.05) { veg.push({ t0: now, k: nVeg }); nVeg++; Sound.play('pick'); }
        const v = Math.floor(g.prog * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.prog);
        if (g.prog >= 1) { g.holding = false; g.doneT = now; Sound.play('sparkle'); later(400, () => Sound.play('fanfare')); setGdone(true); later(900, () => say(SUBS.gdone)); }
      }
      if (g.prog === 0) { lastPct = -1; nPaper = 0; nVeg = 0; papers.length = 0; veg.length = 0; }

      if (g.scene === 'title') {
        fairBg(p, I); softClouds(ctx, now, [12, 26, 18], 0.35);
        glow(ctx, PAIR.x, PAIR.by - 40, 50, '255,240,170', 0.25);
        pairS(ctx, I, PAIR.x, PAIR.by, PAIR.h, now, true);
      } else if (g.scene === 'match') {
        fairBg(p, I); softClouds(ctx, now, [12, 26], 0.3);
        BOOTHS.forEach((b, k) => {   // băng rôn gian hàng: dự án đã ghép thì hiện biểu tượng
          const on = g.okT[k], cur = k === g.mstep && g.mstep < 3;
          if (cur && !reduceMotion) glow(ctx, b.x, b.y + 4, 22 + Math.sin(now / 200) * 3, '255,240,120', 0.55);
          if (on) { const a = Math.min(1, (now - on) / 400); iconS(ctx, I, k, b.x, b.y + 3 - (1 - a) * 8, 16 + (1 - a) * 8); }
        });
        const t1 = g.okT[1]; if (t1 && now - t1 < 2600) coins(ctx, t1, now, BOOTHS[1].x, BOOTHS[1].y);
        const sh = g.wrongT && now - g.wrongT < 400 && !reduceMotion ? Math.round(Math.sin((now - g.wrongT) / 30) * 3) : 0;
        pairS(ctx, I, PAIR.x + sh, PAIR.by, PAIR.h, now);
        // 5 biểu tượng dự án hàng dưới (3 dự án đầu ghép ở cảnh này, 2 dự án xanh ở cảnh sau)
        for (let k = 0; k < 5; k++) {
          const x = 32 + k * 64, y = 160, cur = k === g.mstep && g.mstep < 3;
          ctx.fillStyle = cur ? 'rgba(255,230,90,.9)' : g.okT[k] ? 'rgba(60,180,90,.85)' : 'rgba(0,0,0,.5)'; ctx.fillRect(x - 13, y - 13, 26, 26);
          ctx.globalAlpha = k > 2 && !g.okT[k] ? 0.5 : 1; iconS(ctx, I, k, x, y + (cur && !reduceMotion ? Math.sin(now / 250) : 0), 22); ctx.globalAlpha = 1;
        }
      } else if (g.scene === 'green') {
        gardenBg(p, I);
        const a = g.doneT ? 1 : g.prog, sep = ready('girl') && ready('boy');
        POTS.forEach(([x, y], k) => {   // giấy đổi thành chậu cây trên bàn, cây lớn dần (chăm sóc)
          const q = Math.max(0, Math.min(1, (a - 0.3 - k * 0.05) / 0.3)); if (q <= 0) return;
          if (q < 1) glow(ctx, x, y - 8, 10, '200,255,150', 0.6 * (1 - q));
          ctx.save(); ctx.translate(x, y); ctx.scale(1.6, 1.6); ctx.translate(-x, -y);
          ctx.fillStyle = '#b8603a'; ctx.fillRect(x - 4, y - 5, 8, 6); ctx.fillStyle = '#8a4a2a'; ctx.fillRect(x - 5, y - 6, 10, 2); sprout(ctx, x, y - 6, q, k); ctx.restore();
        });
        if (a > 0.6 && a < 1 && !reduceMotion) BEDS.forEach(([x, y], k) => glow(ctx, x, y, 8 + Math.sin(now / 180 + k) * 2, '255,250,170', 0.45));   // rau chín lấp lánh
        if (sep) {
          sprite(ctx, SPR.girl, GIRL.x, GIRL.by, GIRL.h, 1, 0, reduceMotion ? 0 : Math.sin(now / 600) * 0.008);
          sprite(ctx, SPR.boy, BOY.x, BOY.by, BOY.h, 1, 0, reduceMotion ? 0 : Math.sin(now / 650 + 1) * 0.008);
        } else pairS(ctx, I, (GIRL.x + BOY.x) / 2, GIRL.by, PAIR.h, now, !!g.doneT);
        papers.forEach(f => {   // giấy cũ bay từ tay bạn nữ tới bàn đổi
          const q = Math.min(1, (now - f.t0) / 700); if (q >= 1) return;
          const x0 = GIRL.x, y0 = GIRL.by - 44, x = x0 + (EXCH.x - x0) * q, y = y0 + (EXCH.y - y0) * q - Math.sin(q * Math.PI) * 24;
          ctx.save(); ctx.translate(x, y); ctx.rotate(q * 6 + f.k); ctx.fillStyle = '#f8f6ee'; ctx.fillRect(-4, -3, 8, 6); ctx.fillStyle = '#b8b0a0'; ctx.fillRect(-3, -1, 6, 1); ctx.restore();
        });
        veg.forEach(f => {   // rau thu hoạch bay vào giỏ của bạn nam
          const q = Math.min(1, (now - f.t0) / 800); if (q >= 1) return;
          const [x0, y0] = BEDS[f.k], x1 = BOY.x + 6, y1 = BOY.by - 30, x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q - Math.sin(q * Math.PI) * 22;
          ctx.fillStyle = ['#7ac83a', '#ff8a20', '#e8504a'][f.k % 3]; ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 4); ctx.fillStyle = '#3a8a3a'; ctx.fillRect(Math.round(x), Math.round(y) - 4, 1, 2);
        });
        if (g.doneT) {   // xong: trái tim bay lên trên giỏ rau (tặng trường bạn) + lấp lánh quanh chậu cây
          for (let k = 0; k < 5; k++) { const q = ((now - g.doneT) / 1600 + k / 5) % 1; ctx.globalAlpha = 1 - q; ctx.fillStyle = '#ff5a7a'; const x = BOY.x + 6 + Math.sin(k * 2 + q * 6) * 6, y = BOY.by - 40 - q * 34; ctx.fillRect(Math.round(x) - 2, Math.round(y), 2, 2); ctx.fillRect(Math.round(x) + 1, Math.round(y), 2, 2); ctx.fillRect(Math.round(x) - 1, Math.round(y) + 2, 3, 1); ctx.globalAlpha = 1; }
          POTS.forEach(([x, y], k) => { const r = 1 + (Math.sin(now / 300 + k) + 1) * 1.5; ctx.fillStyle = 'rgba(255,255,220,.9)'; ctx.fillRect(Math.round(x + 4), Math.round(y - 20), r, 1); });
        }
      } else if (g.scene === 'finish') {
        fairBg(p, I); softClouds(ctx, now, [12, 26], 0.3); ctx.fillStyle = 'rgba(10,10,30,.5)'; ctx.fillRect(0, 0, W, H);
        if (!reduceMotion) for (let k = 0; k < 16; k++) { const q = ((now / 2400) + k / 16) % 1; ctx.fillStyle = ['#ffd040', '#e8504a', '#4ab84a', '#4a8ae8'][k % 4]; ctx.fillRect(Math.round((k * 41) % W), Math.round(q * H), 2, 3); }   // hoa giấy rơi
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
  const pickMatch = ok => {
    touch(); const g = G.current, m = MATCH[g.mstep]; if (!m || locked) return; clearLater();
    if (!ok) { g.wrongT = performance.now(); setWrong(m.bad); Sound.play('wrong'); say(SUBS[m.no]); return; }
    g.okT[m.k] = performance.now(); setWrong(''); setLocked(true); Sound.play('correct');
    if (m.k === 0) later(250, () => Sound.play('schoolBell')); if (m.k === 1) later(250, () => Sound.play('coin')); if (m.k === 2) later(250, () => Sound.play('sparkle'));
    const nx = g.mstep + 1;
    chain([SUBS[m.yes]], () => { g.mstep = nx; setMstep(nx); setLocked(false); if (nx < 3) say(SUBS[MATCH[nx].q]); else say(SUBS.ok); });
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-sky-900 text-white shadow-[inset_-3px_-3px_0_#062a4a,inset_3px_3px_0_#3a7ab8,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const prog = gdone ? 100 : pct, M = MATCH[mstep];
  const opts = M ? (M.k % 2 ? [[M.bad, false], [M.ok, true]] : [[M.ok, true], [M.bad, false]]) : [];
  const steps = [['📄 Collect paper', 0.25], ['♻️ Exchange it for plants', 0.4], ['🌱 Look after them in the school garden', 0.6], ['🥕 Grow vegetables', 0.8], ['🎁 Donate them to local schools', 1]];

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} data-step={mstep} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: ngày hội cộng đồng trường Bright Future" />
        {scene === 'title' && <div className="absolute left-[4%] right-[4%] top-[6%] bg-black/60 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(4.6vw, 36px)' }}>BRIGHT FUTURE COMMUNITY FAIR</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.6vw, 18px)' }} lang="en">Develop themselves through community service 🤝</p>
        </div>}
        {scene === 'match' && mstep < 3 && !locked && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[4%] text-center bg-white w-max max-w-[92%]`} data-ask style={{ fontSize: 'min(3vw, 21px)' }} lang="en">{M.ask}</p>}
        {scene === 'match' && locked && M && <div className={`${okTag} left-1/2 -translate-x-1/2 top-[4%] text-center w-max max-w-[92%]`} data-ok style={{ fontSize: 'min(3vw, 21px)' }}>
          ✅ <span lang="en">{PROJECTS[M.k].name}</span><br /><span className="text-amber-900" style={{ fontSize: 'min(2.5vw, 17px)' }}>{PROJECTS[M.k].vi}</span></div>}
        {scene === 'match' && mstep >= 3 && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[4%] text-center w-max max-w-[92%]`} data-matched style={{ fontSize: 'min(3vw, 21px)' }}>🎉 3 projects ready! Next: the green campaign 🌿</p>}
        {scene === 'green' && <div className="absolute right-[2%] top-[3%] bg-black/75 border-2 border-white px-2 py-1 pointer-events-none font-pixel leading-tight" data-green={prog} style={{ fontSize: 'min(2.5vw, 17px)' }} lang="en">
          <p className="text-lime-300">🌿 GREEN CAMPAIGN · {prog}%</p>
          <p className="text-emerald-200">♻️ Paper-Plant-Exchange</p>
          {steps.slice(0, 3).map(([s, at]) => <p key={s} className={prog >= at * 100 ? 'text-white' : 'text-slate-500'} data-st={prog >= at * 100 ? 1 : 0}>{prog >= at * 100 ? '✅' : '⬜'} {s}</p>)}
          <p className="text-orange-200 mt-0.5">🥕 Garden-to-Give</p>
          {steps.slice(3).map(([s, at]) => <p key={s} className={prog >= at * 100 ? 'text-white' : 'text-slate-500'} data-st={prog >= at * 100 ? 1 : 0}>{prog >= at * 100 ? '✅' : '⬜'} {s}</p>)}
        </div>}
        {scene === 'green' && gdone && <p className={`${okTag} left-[3%] top-[5%] max-w-[50%]`} data-gdone style={{ fontSize: 'min(3vw, 21px)' }}>🌱 Plants in the school garden!<br />🎁 Vegetables for local schools!</p>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[4%] top-[4%] bottom-[4%] bg-[#fffbe8] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-2 py-1 pointer-events-none font-pixel flex flex-col" data-board>
            <p className="text-center leading-none" style={{ fontSize: 'min(4vw, 29px)' }}><span className="inline-block bg-yellow-300 border-4 border-black px-2 text-amber-950 shadow-[3px_3px_0_#000]" data-badge>🏅 USEFUL &amp; PROUD — DOING GOOD THINGS!</span></p>
            <ul className="grid gap-y-[0.6vw] sm:gap-y-1 mt-[1.2vw] sm:mt-2" style={{ fontSize: 'min(2.8vw, 20px)' }}>
              {PROJECTS.map(pj => <li key={pj.name} className="leading-tight text-slate-900 border-l-4 border-emerald-500 pl-1">{pj.icon} <b lang="en">{pj.name}</b>: <span lang="en">{SENTENCES[pj.s].split(': ')[1]}</span><br /><span className="text-slate-600">{pj.vi}</span></li>)}
            </ul>
          </div>)}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-lime-300 leading-none mb-1 flex-1">{sub.who}</p>
          {sub.v && <button type="button" onClick={() => { touch(); Sound.voice(sub.v, plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>}
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-lime-100 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => { Sound.play('schoolBell'); go('match'); })}>START FAIR 🏫</button>}
          {scene === 'match' && mstep < 3 && !locked && opts.map(([label, ok]) =>
            <button key={label} className={`${plain} ${wrong === label ? 'ring-4 ring-rose-400' : ''}`} data-ok={ok ? 1 : 0} onClick={() => pickMatch(ok)}>{label}</button>)}
          {scene === 'match' && mstep >= 3 && <button className={gold} onClick={click(() => go('green'))}>GREEN CAMPAIGN 🌿 ▶</button>}
          {scene === 'green' && !gdone && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để đổi giấy lấy cây và thu hoạch rau">
              <span className="relative">HOLD TO EXCHANGE &amp; HARVEST 🌿 · {prog}%</span>
            </button>)}
          {scene === 'green' && gdone && <button className={gold} onClick={click(() => go('finish'))}>FINISH ▶</button>}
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


/* ========================= PHẦN 2: ĐIỀU PHỐI VIÊN CỘNG ĐỒNG 16-BIT ========================= */
// Nguyên văn bài đọc, mỗi dòng một câu (dòng chứa bằng chứng được tô vàng). Dòng 3–7 là 5 dự án "Tên: mô tả".
const SENTENCES = DECK ? DECK.sentences : [
  'Bright Future school has many community activities for students.',
  'The school believes that a good way for students to develop themselves is through community service.',
  'All students can join any of these different projects:',
  'Tutoring: Upper grade students tutor lower grade students.',
  'Postcard-to-Help: Students make and sell postcards to raise money for local children.',
  'Visit-to-Read: Students visit a nursing home monthly and read books to the elderly.',
  'Garden-to-Give: Students grow vegetables and donate them to local schools.',
  'Paper-Plant-Exchange: Students collect paper and exchange it for plants.',
  'They then look after the plants in their school garden.',
  'Students learn that they can help people and the world around them when they do community service.',
  'They feel useful and proud because they do good things.'
];
// 5 dự án: tên, biểu tượng, màu thẻ, câu trong bài, nghĩa tiếng Việt
const PROJECTS = [
  { name: 'Tutoring', icon: '📚', s: 3, cls: 'border-sky-600 bg-sky-50', head: 'text-sky-800', vi: 'Học sinh lớp trên dạy kèm học sinh lớp dưới' },
  { name: 'Postcard-to-Help', icon: '💌', s: 4, cls: 'border-rose-500 bg-rose-50', head: 'text-rose-700', vi: 'Làm và bán bưu thiếp để gây quỹ cho trẻ em địa phương' },
  { name: 'Visit-to-Read', icon: '📖', s: 5, cls: 'border-violet-500 bg-violet-50', head: 'text-violet-800', vi: 'Hằng tháng đến viện dưỡng lão đọc sách cho người cao tuổi' },
  { name: 'Garden-to-Give', icon: '🥕', s: 6, cls: 'border-orange-500 bg-orange-50', head: 'text-orange-700', vi: 'Trồng rau và tặng cho các trường học địa phương' },
  { name: 'Paper-Plant-Exchange', icon: '♻️', s: 7, cls: 'border-emerald-600 bg-emerald-50', head: 'text-emerald-800', vi: 'Gom giấy đổi lấy cây, rồi chăm cây trong vườn trường' }
];
const VOCAB = DECK ? DECK.vocab : {
  'community activities': { type: 'n. phr.', vi: 'các hoạt động cộng đồng' },
  'develop themselves': { type: 'v. phr.', vi: 'phát triển bản thân' },
  'community service': { type: 'n. phr.', vi: 'hoạt động phục vụ cộng đồng (tình nguyện)' },
  'tutor': { type: 'v.', vi: 'dạy kèm, phụ đạo' },
  'raise money': { type: 'v. phr.', vi: 'gây quỹ, quyên góp tiền' },
  'nursing home': { type: 'n. phr.', vi: 'viện dưỡng lão' },
  'monthly': { type: 'adv.', vi: 'hằng tháng' },
  'the elderly': { type: 'n. phr.', vi: 'người cao tuổi' },
  'donate': { type: 'v.', vi: 'quyên góp, tặng' },
  'exchange': { type: 'v.', vi: 'đổi, trao đổi' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(community activities|develop themselves|community service|tutor|raise money|nursing home|monthly|the elderly|donate|exchange)\b/gi;
const PNAMES = PROJECTS.map(p => p.name);
const QUESTIONS = DECK ? DECK.questions : [
  // Vòng 1 · Ghép nhanh 5 dự án: đọc mô tả, chọn đúng tên dự án
  { round: 1, type: 'proj', q: 'Grow vegetables and donate them to local schools.', options: PNAMES, answer: 'Garden-to-Give', ev: 6,
    explain: '**Garden-to-Give**: học sinh trồng rau rồi **quyên góp** (donate) cho các trường học địa phương.' },
  { round: 1, type: 'proj', q: 'Upper grade students tutor lower grade students.', options: PNAMES, answer: 'Tutoring', ev: 3,
    explain: '**Tutoring**: học sinh lớp trên **dạy kèm** (tutor) học sinh lớp dưới.' },
  { round: 1, type: 'proj', q: 'Collect paper and exchange it for plants.', options: PNAMES, answer: 'Paper-Plant-Exchange', ev: [7, 8],
    explain: '**Paper-Plant-Exchange**: gom giấy rồi **đổi** (exchange) lấy cây, sau đó chăm cây trong vườn trường.' },
  { round: 1, type: 'proj', q: 'Make and sell postcards to raise money for local children.', options: PNAMES, answer: 'Postcard-to-Help', ev: 4,
    explain: '**Postcard-to-Help**: làm và bán bưu thiếp để **gây quỹ** (raise money) cho trẻ em địa phương.' },
  { round: 1, type: 'proj', q: 'Visit a nursing home monthly and read books to the elderly.', options: PNAMES, answer: 'Visit-to-Read', ev: 5,
    explain: '**Visit-to-Read**: **hằng tháng** (monthly) đến **viện dưỡng lão** (nursing home) đọc sách cho **người cao tuổi** (the elderly).' },
  // Vòng 2 · 4 câu đọc hiểu
  { round: 2, type: 'tf', q: 'Only upper grade students can join the community projects.', answer: 'False', ev: 2,
    explain: 'Sai. Bài viết: **All students can join** any of these different projects — **tất cả học sinh** đều được tham gia bất kỳ dự án nào. (Học sinh lớp trên chỉ là người dạy kèm trong dự án Tutoring.)' },
  { round: 2, type: 'tf', q: 'In the Visit-to-Read project, students go to the nursing home every month.', answer: 'True', ev: 5,
    explain: 'Đúng. **monthly** = **hằng tháng** (every month): học sinh đến **viện dưỡng lão** mỗi tháng một lần.' },
  { round: 2, type: 'mc', q: 'Where do students look after the plants from the Paper-Plant-Exchange?', options: ['In their school garden.', 'At the nursing home.', 'At local schools.', 'In their classroom.'], answer: 'In their school garden.', ev: 8,
    explain: '**They then look after the plants in their school garden** — đổi giấy lấy cây xong, học sinh **chăm sóc cây trong vườn trường**. (Rau của Garden-to-Give mới được tặng cho các trường địa phương.)' },
  { round: 2, type: 'mc', q: 'How do students feel when they do community service?', options: ['Useful and proud.', 'Tired and bored.', 'Shy and worried.', 'Sad and lonely.'], answer: 'Useful and proud.', ev: 10,
    explain: '**They feel useful and proud because they do good things** — học sinh thấy mình **có ích và tự hào** vì đã làm việc tốt.' },
  // --- Câu thêm 12/2026 (Claude soạn); 9 câu trên là đề gốc, phải đứng đầu ---
  { round: 1, type: 'proj', q: "Give fresh vegetables to local schools.", options: PNAMES, answer: "Garden-to-Give", ev: 6,
    explain: "**Garden-to-Give**: học sinh trồng rau rồi **tặng** (donate) các trường học địa phương." },
  { round: 1, type: 'proj', q: "Work in the garden to help other schools.", options: PNAMES, answer: "Garden-to-Give", ev: 6,
    explain: "**Garden-to-Give**: trồng rau trong vườn để **tặng** các trường khác." },
  { round: 1, type: 'proj', q: "Older students help younger students with their lessons.", options: PNAMES, answer: "Tutoring", ev: 3,
    explain: "**Tutoring**: học sinh lớp trên **dạy kèm** (tutor) học sinh lớp dưới." },
  { round: 1, type: 'proj', q: "Teach students in lower grades.", options: PNAMES, answer: "Tutoring", ev: 3,
    explain: "**Tutoring**: học sinh lớp trên **dạy kèm** (tutor) các em lớp dưới." },
  { round: 1, type: 'proj', q: "Give paper and get plants.", options: PNAMES, answer: "Paper-Plant-Exchange", ev: [7, 8],
    explain: "**Paper-Plant-Exchange**: gom giấy rồi **đổi** (exchange) lấy cây." },
  { round: 1, type: 'proj', q: "Take care of new plants in the school garden.", options: PNAMES, answer: "Paper-Plant-Exchange", ev: [7, 8],
    explain: "**Paper-Plant-Exchange**: đổi giấy lấy cây, rồi **chăm sóc** (look after) cây trong vườn trường." },
  { round: 1, type: 'proj', q: "Sell cards to help local children.", options: PNAMES, answer: "Postcard-to-Help", ev: 4,
    explain: "**Postcard-to-Help**: làm và bán bưu thiếp để giúp trẻ em địa phương." },
  { round: 1, type: 'proj', q: "Make something by hand and sell it to raise money.", options: PNAMES, answer: "Postcard-to-Help", ev: 4,
    explain: "**Postcard-to-Help**: tự làm bưu thiếp rồi bán để **gây quỹ** (raise money)." },
  { round: 1, type: 'proj', q: "Read books to old people every month.", options: PNAMES, answer: "Visit-to-Read", ev: 5,
    explain: "**Visit-to-Read**: **hằng tháng** (monthly) đọc sách cho **người cao tuổi** (the elderly)." },
  { round: 1, type: 'proj', q: "Go to a nursing home once a month.", options: PNAMES, answer: "Visit-to-Read", ev: 5,
    explain: "**Visit-to-Read**: mỗi tháng đến **viện dưỡng lão** (nursing home) một lần." },
  { round: 2, type: 'tf', q: "Bright Future school has many community activities for students.", answer: "True", ev: 0,
    explain: "Đúng. Trường có **nhiều hoạt động cộng đồng** (community activities) cho học sinh." },
  { round: 2, type: 'tf', q: "In the Garden-to-Give project, students sell vegetables to local schools.", answer: "False", ev: 6,
    explain: "Sai. Học sinh **tặng** (donate) rau cho các trường, không **bán** (sell)." },
  { round: 2, type: 'tf', q: "Students sell postcards to raise money for local children.", answer: "True", ev: 4,
    explain: "Đúng. Học sinh làm và bán bưu thiếp để **gây quỹ** (raise money) cho trẻ em địa phương." },
  { round: 2, type: 'tf', q: "Students do not learn anything from community service.", answer: "False", ev: 9,
    explain: "Sai. Học sinh **học được** rằng mình có thể giúp mọi người và thế giới xung quanh." },
  { round: 2, type: 'mc', q: "What does the school believe?", options: ["Community service helps students develop themselves.", "Students should only study in the classroom.", "Only teachers should do community service.", "Students should make money for themselves."], answer: "Community service helps students develop themselves.", ev: 1,
    explain: "Nhà trường tin rằng **hoạt động cộng đồng** là cách tốt để học sinh **phát triển bản thân** (develop themselves)." },
  { round: 2, type: 'mc', q: "Who do students read books to in the Visit-to-Read project?", options: ["The elderly.", "Local children.", "Lower grade students.", "Their teachers."], answer: "The elderly.", ev: 5,
    explain: "Học sinh đọc sách cho **người cao tuổi** (the elderly) ở viện dưỡng lão." },
  { round: 2, type: 'mc', q: "What do students collect in the Paper-Plant-Exchange project?", options: ["Paper.", "Vegetables.", "Postcards.", "Money."], answer: "Paper.", ev: 7,
    explain: "Học sinh **gom giấy** (collect paper) để đổi lấy cây." },
  { round: 2, type: 'mc', q: "What do students learn when they do community service?", options: ["They can help people and the world around them.", "They can make a lot of money very quickly.", "They can become teachers at their school.", "They can stay at home and play games."], answer: "They can help people and the world around them.", ev: 9,
    explain: "Học sinh học được rằng mình **có thể giúp mọi người và thế giới xung quanh**." }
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
function Passage(props) {   // DECK: đề tùy chỉnh → bài đọc chung
  return DECK ? <DeckPassage deck={DECK} marks={props.marks} focus={props.focus} render={t => <Words text={t} onWord={props.onWord} />} /> : <PassageOrig {...props} />;
}
function PassageOrig({ marks, focus, onWord, cur }) {
  const cls = i => `rounded px-1 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${cur === i ? READING_CLS : ''}`;
  const L = i => <span id={'s' + i} className={cls(i)}><Words text={SENTENCES[i]} onWord={onWord} /></span>;
  return (
    <div className="text-[18px] leading-8 text-slate-900" lang="en" data-paras>
      <p>{L(0)} {L(1)}</p>
      <p className="mt-2 font-semibold">{L(2)}</p>
      <ul className="mt-2 grid gap-2" data-projects>
        {PROJECTS.map(pj => {
          const [name, desc] = SENTENCES[pj.s].split(': ');
          return (
            <li key={pj.name} className={`border-4 ${pj.cls} rounded px-2 py-1 shadow-[3px_3px_0_#0f172a]`} data-card={pj.name}>
              <span id={'s' + pj.s} className={cls(pj.s)}>
                <b className={`font-pixel text-2xl leading-none ${pj.head}`}>{pj.icon} {name}:</b> <Words text={desc} onWord={onWord} />
              </span>
              {pj.s === 7 && <> {L(8)}</>}
            </li>);
        })}
      </ul>
      <p className="mt-3">{L(9)} {L(10)}</p>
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
  const typeName = { proj: 'Vòng 1 · Ghép nhanh 5 dự án', tf: 'Vòng 2 · True / False', mc: 'Vòng 2 · Trắc nghiệm' }[Q.type];
  const newRound = Q.round === 2 && idx === QS.findIndex(q => q.round === 2);

  return (
    <div className="grid grid-cols-1 gap-4 p-3 sm:p-4 lg:grid-cols-2">
      <section className="bg-amber-50 border-4 border-white shadow-[6px_6px_0_#000] flex flex-col min-h-0">
        <header className="flex items-center justify-between gap-2 px-4 py-2 border-b-4 border-slate-700 bg-sky-900">
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · Bright Future School"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🤝 ĐIỀU PHỐI VIÊN CỘNG ĐỒNG 16-BIT</h2>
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
            {idx === 0 && <p className="font-pixel text-2xl text-amber-950 bg-yellow-300 border-4 border-black px-2 mb-3 w-max max-w-full shadow-[4px_4px_0_#000]" data-round1>🤝 VÒNG 1 · GHÉP NHANH 5 DỰ ÁN</p>}
            {newRound && <p className="font-pixel text-2xl text-amber-950 bg-yellow-300 border-4 border-black px-2 mb-3 w-max max-w-full shadow-[4px_4px_0_#000]" data-round2>🎯 VÒNG 2 · ĐỌC HIỂU</p>}
            <p className="font-pixel text-lg text-indigo-300">{typeName}</p>
            <h3 ref={qRef} tabIndex={-1} className="text-[20px] leading-snug font-semibold mt-1 mb-4 outline-none" lang="en">
              {Q.type === 'proj' ? <><span className="block text-[16px] font-normal text-slate-300 mb-1">Mô tả này là dự án nào? · <i lang="en">Which project is it?</i></span>“{Q.q}”</>
                : Q.type === 'gap' || Q.type === 'cloze'
                ? Q.q.split('____').map((p, i, a) => <React.Fragment key={i}>{p}{i < a.length - 1 && <span className={`inline-block min-w-[90px] border-b-4 text-center mx-1 ${done ? (picked === Q.answer ? 'border-emerald-400 text-emerald-300' : 'border-rose-400 text-rose-300') : 'border-yellow-300'}`}>{done ? Q.answer : ' '}</span>}</React.Fragment>)
                : Q.q}
            </h3>
            <PowerBar className='mb-3' freezeOk={false} fiftyOk={!(rm && !rm.done) && opts.length > 2 && !done && !hide.length} onFifty={() => setHide(Juice.hideFor(opts.length, opts.indexOf(Q.answer)))} />
            <div className={Q.type === 'mc' || Q.type === 'proj' ? 'grid gap-2' : 'grid grid-cols-2 gap-2'} data-qtype={Q.type} role="group" aria-label="Các lựa chọn">
              {opts.map((o, i) => (
                <button key={o} type="button" disabled={done || hide.includes(i)} onClick={() => choose(o)} className={`${optCls(o)} ${hide.includes(i) ? 'invisible' : ''}`} lang="en">
                  {(Q.type === 'mc' || Q.type === 'cloze') && <span className="font-pixel text-yellow-300 mr-2">{'ABCD'[i]}.</span>}{Q.type === 'proj' && <span className="mr-2">{(PROJECTS.find(p => p.name === o) || {}).icon}</span>}{o}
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã thành điều phối viên cộng đồng giỏi của trường Bright Future.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
const PRACTICE_TEXTS = SENTENCES.map(t => (t.includes(': ') ? t.split(': ')[1] : t));   // bỏ tên dự án khỏi câu luyện tập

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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">BRIGHT FUTURE FAIR</h1>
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
