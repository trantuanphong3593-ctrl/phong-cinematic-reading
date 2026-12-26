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
import IMG_BEACH from './img/beach.webp';
import IMG_MARKET from './img/market.webp';
import IMG_GEAR from './img/gear.png';
import IMG_FOOD from './img/food.png';
import IMG_REEF from './img/lan-reef.webp';      // cảnh lặn: rạn san hô
import IMG_GRASS from './img/lan-grass.webp';    // vườn san hô có rùa
import IMG_ARCH from './img/lan-arch.webp';      // vòm đá biển sâu
import IMG_LIFE from './img/lan-life.webp';      // 6 sinh vật biển
import IMG_DIVER from './img/lan-diver.webp';    // người lặn 3 dáng

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/beach.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  phuQuocBeachBg: IMG_BEACH,            // bãi biển & rừng xanh Phú Quốc (16:9); mặt biển ở 1/3 dưới
  nightMarketBg: IMG_MARKET,            // chợ đêm Phú Quốc rực rỡ (16:9)
  beachGearSprite: IMG_GEAR,            // dải ngang 3 ô bằng nhau: đồ lặn (kính + chân vịt), bình nước, biển cảnh báo sứa — PNG tách nền
  seafoodSouvenirSprite: IMG_FOOD       // dải ngang 2 ô bằng nhau: mâm hải sản tươi, quà lưu niệm — PNG tách nền
};
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  phuQuocBeachBg: { name: 'Bãi biển & rừng xanh Phú Quốc', hint: 'Ảnh ngang 16:9 (vd 640x360); mặt biển ở 1/3 dưới' },
  nightMarketBg: { name: 'Chợ đêm Phú Quốc', hint: 'Ảnh ngang 16:9; phần dưới để trống' },
  beachGearSprite: { name: 'Đồ lặn, bình nước & biển báo sứa', hint: 'PNG dải ngang 3 ô bằng nhau: đồ lặn, bình nước, biển báo sứa' },
  seafoodSouvenirSprite: { name: 'Mâm hải sản & quà lưu niệm', hint: 'PNG dải ngang 2 ô bằng nhau: hải sản, quà lưu niệm' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-40';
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
    bubble: () => { for (let i = 0; i < 4; i++) tone('sine', 500 + Math.random() * 500, 1400 + Math.random() * 600, 0.07, 0.07, i * 0.06 + Math.random() * 0.03); },   // bọt nước khi lặn "blúp blúp"
    seaWave: () => { noise(1.4, 700, 0.5, 0.06); noise(1.0, 1800, 0.6, 0.035, 0.35); tone('sine', 180, 120, 1.2, 0.02, 0.2); },            // sóng biển 8-bit nhẹ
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

/* ========================= TRANH PIXEL BÀI 40 ========================= */
const CACHE = {};
function cached(key, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
  const q = c.getContext('2d'); q.setTransform(K, 0, 0, K, 0, 0); q.imageSmoothingEnabled = false; fn(pen(q)); return (CACHE[key] = c);
}
const bgDraw = (g, key, fn) => g.drawImage(cached(key, fn), 0, 0, W, H);
const SEA_Y = { def: 96, fb: 118 };   // mép trên mặt biển (ảnh mặc định đo trên ảnh Gemini / tranh tự vẽ)
// Ảnh Gemini: bờ cát chéo từ (132, 100) xuống (0, 160) — sóng chỉ vẽ ở phía biển (bên phải đường bờ)
const SHORE_DEF = y => 132 - (y - 100) * 2.2;
const seaY = I => (isDef(I.phuQuocBeachBg, 'phuQuocBeachBg') ? SEA_Y.def : SEA_Y.fb);
const shoreOf = I => (isDef(I.phuQuocBeachBg, 'phuQuocBeachBg') ? SHORE_DEF : null);

/* --- Bãi biển Phú Quốc (dự phòng): trời xanh, đồi rừng, dừa, bãi cát trắng, biển xanh ngọc --- */
function drawBeach(p) {
  const { R, disc } = p;
  p.sky(0, 100, '#5ab4f0', '#d8f2ff');
  disc(60, 30, 18, 6, '#fff'); disc(78, 27, 12, 5, '#fff'); disc(240, 22, 20, 6, '#fff');
  for (let x = 0; x < W; x += 4) { const h = 26 + Math.sin(x / 40) * 10 + Math.sin(x / 13) * 3; R(x, 100 - h, 4, h, x % 8 ? '#3a8a4a' : '#2e7a40'); }
  p.sky(100, 118, '#f6e8c0', '#e8d4a0');
  p.sky(118, H, '#4ad0d8', '#1a7ab0');
  [[30, 100], [62, 104], [262, 100], [292, 103]].forEach(([x, y]) => { R(x, y - 34, 3, 34, '#8a5a32'); for (let k = 0; k < 5; k++) { const a = -2.6 + k * 0.55; for (let d = 2; d < 14; d += 2) R(x + 1 + Math.cos(a) * d, y - 34 + Math.sin(a) * d * 0.6 + d * 0.15, 3, 2, '#3aa84a'); } });
  R(200, 124, 14, 3, '#8a5a32'); R(206, 114, 1, 10, '#6a4a2a'); R(207, 114, 7, 6, '#fff');
}
/* --- Chợ đêm (dự phòng): trời đêm, dãy sạp mái bạt, dây đèn lồng --- */
function drawMarket(p) {
  const { R, disc } = p;
  p.sky(0, 110, '#0a0a2a', '#3a2a5a');
  for (let i = 0; i < 30; i++) R(hash(i, 1) * W, hash(1, i) * 60, 1, 1, '#fff6c0');
  const C = ['#e83a4a', '#f8a020', '#3aa8d8', '#5ab85a', '#c84ad8'];
  for (let i = 0; i < 6; i++) { const x = i * 54 - 4; R(x, 70, 50, 50, '#3a2a2a'); for (let k = 0; k < 5; k++) R(x + k * 10, 62, 10, 10, k % 2 ? '#fff' : C[i % 5]); R(x + 4, 92, 42, 8, '#8a5a32'); for (let k = 0; k < 4; k++) disc(x + 9 + k * 10, 90, 3, 2, C[(i + k) % 5]); }
  for (let x = 0; x < W; x += 16) disc(x + 8, 52 + Math.sin(x / 30) * 4, 3, 3, x % 32 ? '#ffd84a' : '#ff6a4a');
  R(0, 120, W, 60, '#2a2430'); for (let x = 0; x < W; x += 20) R(x, 140, 10, 1, '#4a4050');
}
// Đèn lồng trong ảnh chợ đêm Gemini (đo trên ảnh, khung 320x180) / trong tranh tự vẽ
const LANTERNS_DEF = [[19, 20], [49, 27], [77, 30], [108, 80], [182, 38], [201, 36], [222, 32], [245, 29], [270, 25], [299, 16]];
const LANTERNS_FB = Array.from({ length: 20 }, (_, k) => [k * 16 + 8, 52 + Math.sin((k * 16) / 30) * 4]);
function beachBg(p, I) { if (I.phuQuocBeachBg) cover(p.g, I.phuQuocBeachBg, 0, 0, W, H); else bgDraw(p.g, 'beach', drawBeach); }
function marketBg(p, I) { if (I.nightMarketBg) cover(p.g, I.nightMarketBg, 0, 0, W, H); else bgDraw(p.g, 'market', drawMarket); }
function waves(g, t, y0, shore) {
  if (reduceMotion) return;
  for (let y = y0 + 3; y < H; y += 6) {
    const sp = 10 + (y - y0) * 0.3, off = (t / (1000 - (y - y0) * 4)) * sp % 36, x0 = shore ? Math.max(0, shore(y) + 6) : 0;
    for (let x = -36 + off + (y % 12) * 2; x < W; x += 36) { if (x < x0) continue; g.fillStyle = `rgba(255,255,255,${0.16 + (y - y0) / 320})`; g.fillRect(x, y, 8 + (y - y0) / 7, 1); }
  }
  const s = (Math.sin(t / 900) + 1) / 2;
  if (shore) {   // bọt sóng vỗ theo đường bờ chéo
    g.fillStyle = `rgba(255,255,255,${0.35 + 0.35 * s})`;
    for (let y = 100; y < H; y += 2) g.fillRect(shore(y) + 1 + s * 3, y, 3, 2);
  } else { g.fillStyle = `rgba(255,255,255,${0.35 + 0.3 * s})`; g.fillRect(0, y0 - 1 + s * 2, W, 1); }   // mép sóng vỗ bờ
}
/* --- Ảnh dải N ô bằng nhau; k = ô thứ mấy --- */
function cellS(g, im, n, k, cx, by, h) {
  const cw = im.naturalWidth / n, ch = im.naturalHeight, r = h / ch;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, k * cw, 0, cw, ch, cx - cw * r / 2, by - ch * r, cw * r, ch * r); g.imageSmoothingEnabled = false;
}
/* Đồ lặn / bình nước / biển báo sứa (dự phòng) */
function drawGear(g, k, cx, by, h) {
  const s = h / 30, R = (a, b, w, hh, c) => { g.fillStyle = c; g.fillRect(cx + a * s, by + b * s, w * s, hh * s); };
  if (k === 0) { R(-12, -26, 24, 10, '#2a6ad8'); R(-10, -24, 9, 6, '#bfe8ff'); R(1, -24, 9, 6, '#bfe8ff'); R(10, -30, 3, 14, '#f8c840'); R(-14, -10, 12, 10, '#f8c840'); R(2, -10, 12, 10, '#f8c840'); }
  else if (k === 1) { R(-5, -30, 10, 4, '#2a6ad8'); R(-7, -26, 14, 26, '#bfe8ff'); R(-6, -18, 12, 17, '#5ac0f0'); R(-4, -24, 2, 20, '#fff'); }
  else { R(-1, -14, 2, 14, '#888'); R(-12, -30, 24, 18, '#f8d040'); R(-10, -28, 20, 14, '#f8e070'); R(-5, -26, 10, 5, '#f07ab0'); for (let i = 0; i < 4; i++) R(-4 + i * 3, -21, 1, 5, '#f07ab0'); }
}
function gearS(g, I, k, cx, by, h) { if (I.beachGearSprite) cellS(g, I.beachGearSprite, 3, k, cx, by, h); else drawGear(g, k, cx, by, h); }
/* Mâm hải sản / quà lưu niệm (dự phòng) */
function drawFood(g, k, cx, by, h) {
  const s = h / 30, R = (a, b, w, hh, c) => { g.fillStyle = c; g.fillRect(cx + a * s, by + b * s, w * s, hh * s); };
  if (k === 0) { R(-20, -8, 40, 8, '#b8864a'); R(-18, -14, 36, 7, '#4ab84a'); R(-14, -20, 10, 7, '#e8402a'); R(-2, -18, 10, 5, '#f8905a'); R(8, -20, 8, 6, '#e8e0c8'); R(-8, -24, 6, 5, '#e8402a'); }
  else { for (let i = 0; i < 7; i++) R(-14 + i * 4, -18 + Math.abs(3 - i), 3, 3, '#fff6f0'); R(-12, -10, 10, 8, '#f0c8a0'); R(2, -10, 8, 8, '#e8a0c0'); R(10, -14, 4, 12, '#8a5a32'); }
}
function foodS(g, I, k, cx, by, h) { if (I.seafoodSouvenirSprite) cellS(g, I.seafoodSouvenirSprite, 2, k, cx, by, h); else drawFood(g, k, cx, by, h); }
function sparkles(g, t, x, y, r, n = 6) {
  if (reduceMotion) return;
  for (let k = 0; k < n; k++) {
    const a = t / 500 + k * (6.283 / n), d = r * (0.6 + 0.4 * Math.sin(t / 300 + k)), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, z = 1 + (Math.sin(t / 150 + k * 2) + 1);
    g.fillStyle = k % 2 ? '#fff6c0' : '#ffffff'; g.fillRect(px - z / 2, py, z, 1); g.fillRect(px, py - z / 2, 1, z);
  }
}
/* ---------- CẢNH LẶN: 3 bối cảnh (rạn san hô → vườn san hô có rùa → vòm đá) ----------
   Nền, sinh vật, người lặn: ảnh Gemini giáo viên vẽ (24/12), xử lý bằng tools/gen-lan-img.py → src/img/lan-*.webp. Mỗi khung chỉ vẽ thêm sinh vật + bọt khí nên nhẹ máy. */
const DIVE = [0.2, 0.82];   // đoạn đang lặn của thanh tiến độ
const DIVE_SPOTS = [
  { key: 'reef', en: 'Coral reef', vi: 'Rạn san hô', m: [2, 6], fog: '30,150,190' },
  { key: 'garden', en: 'Coral garden & sea turtle', vi: 'Vườn san hô & rùa biển', m: [6, 10], fog: '20,130,150' },
  { key: 'arch', en: 'Deep rock arch', vi: 'Vòm đá biển sâu', m: [10, 16], fog: '10,60,130' }
];
const UWK = 2;   // mỗi điểm vẽ = nửa điểm khung 320 (lưới 640x360) cho nét mịn
function uwPen(g) {
  const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x * UWK) / UWK, Math.round(y * UWK) / UWK, w, h); };
  const ball = (cx, cy, rx, ry, C) => {   // khối tròn 4 sắc độ, sáng từ trên trái
    for (let y = -ry; y <= ry; y += 0.5) for (let x = -rx; x <= rx; x += 0.5) {
      const d = (x * x) / (rx * rx) + (y * y) / (ry * ry); if (d > 1) continue;
      const l = (-x / rx - y / ry * 1.3) * 0.5 + (((x * 2 + y * 2) & 1) ? 0.07 : -0.07);
      px(cx + x, cy + y, 0.5, 0.5, d > 0.86 && l < 0.25 ? C[0] : l > 0.42 ? C[3] : l > 0.02 ? C[2] : C[1]);
    }
  };
  return { px, ball };
}
/* --- Sinh vật: vẽ sẵn mỗi con vài dáng vào canvas nhỏ (1 lần), sau đó chỉ dán ảnh --- */
function critter(key, w, h, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const q = c.getContext('2d'); q.setTransform(2, 0, 0, 2, 0, 0); fn(uwPen(q), q); c.cw = w; c.ch = h; return (CACHE[key] = c);
}
const FISH = {
  silver: { C: ['#2a5a80', '#7ab0d0', '#c0e4f4', '#ffffff'], fin: '#5a90b4', st: (x, y) => Math.abs(y) < 0.4 ? '#ffe070' : 0, L: 5, h: 1.9 }
};
function fishImg(kind, f) {
  const F = FISH[kind], w = Math.ceil(F.L * 2 + 12), h = Math.ceil(F.h * 2 + 8);
  return critter('fish-' + kind + f, w, h, u => {
    const cx = w / 2 + 2, cy = h / 2, tw = [2.4, 1.5, 2.9][f];
    for (let i = 0; i < 5.5; i += 0.5) { const hh = 0.8 + i * 0.75 * (tw / 2.4); u.px(cx - F.L - i, cy - hh - 0.5, 0.5, hh * 2 + 1, F.C[0]); u.px(cx - F.L - i, cy - hh, 0.5, hh * 2, F.fin); }   // đuôi
    for (let i = -F.L * 0.5; i < F.L * 0.35; i += 0.5) { const q = 1 - Math.abs(i + 0.5) / (F.L * 0.55); if (q > 0) { u.px(cx + i, cy - F.h - q * 2, 0.5, q * 2 + 1.5, F.fin); u.px(cx + i, cy + F.h - 1.5, 0.5, q * 1.6 + 1.5, F.fin); } }   // vây
    for (let y = -F.h; y <= F.h; y += 0.5) for (let x = -F.L; x <= F.L; x += 0.5) {
      const ry = F.h * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / F.L, 2.1)), 0.62); if (Math.abs(y) > ry) continue;
      const s = F.st(x, y, F.L), e = Math.abs(y) > ry - 0.6; u.px(cx + x, cy + y, 0.5, 0.5, e ? F.C[0] : s || (y < -ry * 0.3 ? F.C[3] : y < ry * 0.35 ? F.C[2] : F.C[1]));
    }
    u.px(cx - F.L * 0.08, cy + 0.5, 2.5, 1.5 + (f === 1 ? 0.5 : 0), F.fin);
    if (kind !== 'silver') { u.px(cx + F.L * 0.62 - 0.5, cy - 1.8, 2, 2, '#fff'); u.px(cx + F.L * 0.62 + 0.5, cy - 1.3, 1, 1, '#0a0a20'); } else u.px(cx + F.L * 0.6, cy - 0.5, 0.5, 0.5, '#0a0a20');
  });
}
/* 6 sinh vật (ảnh Gemini giáo viên vẽ, lan-life.webp): ô [x, rộng, cao] trong ảnh */
const LIFE_BOX = { clown: [0, 108, 64], butter: [110, 92, 72], tang: [204, 107, 60], turtle: [313, 206, 116], ray: [521, 210, 116], jelly: [733, 147, 112] };
const LIFE_N = 8;
/* Từ 1 dáng làm ra 8 khung cử động (vẽ sẵn 1 lần): cá vẫy đuôi, rùa quạt chân chèo, cá đuối vỗ cánh, sứa co bóp */
function lifeFrame(kind, f) {
  const key = kind + '#' + f; if (CACHE[key]) return CACHE[key];
  const I = DIVE_IMGS.life; if (!I || !I.complete || !I.naturalWidth) return null;
  const [sx, w, h] = LIFE_BOX[kind], pad = 14, c = document.createElement('canvas'); c.width = w + pad * 2; c.height = h + pad * 2;
  const g = c.getContext('2d'), a = f / LIFE_N * 6.2832, s = Math.sin(a), co = Math.cos(a); g.imageSmoothingEnabled = false; g.translate(pad, pad);
  if (kind === 'turtle') {   // chân chèo ở phần dưới quạt tới lui
    for (let y = 0; y < h; y++) { const q = Math.max(0, y / h - 0.6); g.drawImage(I, sx, y, w, 1, Math.round(s * q * q * 150), Math.round(y - Math.max(0, co) * q * 14), w, 1); }
  } else if (kind === 'ray') {   // cánh trên và cánh dưới (nửa sau) vỗ ngược nhau
    const m1 = Math.round(h * 0.42), m2 = Math.round(h * 0.6), x1 = Math.round(w * 0.66), u = 0.72 + 0.32 * co, d = 0.86 - 0.24 * co;
    g.drawImage(I, sx, 0, w, m1, 0, m1 - m1 * u, w, m1 * u); g.drawImage(I, sx, m1, w, m2 - m1, 0, m1, w, m2 - m1);
    for (let x = 0; x < w; x++) { const k = x < x1 ? d + (1 - d) * Math.pow(x / x1, 3) : 1; g.drawImage(I, sx + x, m2, 1, h - m2, x, m2, 1, (h - m2) * k); }
  } else if (kind === 'jelly') {   // mũ co bóp, tua uốn sóng
    for (let y = 0; y < h; y++) { const q = Math.max(0, y / h - 0.42), z = q ? 1 : 1 + s * 0.05; g.drawImage(I, sx, y, w, 1, w * 0.66 * (1 - z) + Math.sin(a + y / 13) * q * 11, y, w * z, 1); }
  } else {   // cá: đuôi + vây sau co lại rồi xoè ra, thân lượn nhẹ
    const j = w * 0.4, z = 0.78 + 0.22 * co;
    for (let x = 0; x < w; x++) { const t = Math.max(0, 1 - x / j); g.drawImage(I, sx + x, 0, 1, h, x < j ? j - (j - x) * (1 - t * (1 - z)) : x, Math.round(s * t * 1.6), 2, h); }
  }
  c.cw = w + pad * 2; c.ch = h + pad * 2; c.hh = h; return (CACHE[key] = c);
}
/* h: chiều cao con vật trên khung 320x180 */
function swimmer(g, t, kind, x, y, h, dir, ph = 0) {
  g.save(); g.translate(x, y); g.scale(dir, 1);
  if (kind === 'silver') { const f = reduceMotion ? 0 : [0, 1, 2, 1][Math.floor(t / 110 + ph) % 4], im = fishImg(kind, f), s = h / im.ch; g.drawImage(im, -im.cw * s / 2, -h / 2, im.cw * s, h); }
  else {
    const big = kind === 'turtle' || kind === 'ray' || kind === 'jelly', im = lifeFrame(kind, reduceMotion ? 0 : Math.floor(t / (big ? 170 : 62) + ph * 3) % LIFE_N);
    if (im) { const s = h / im.hh; if (!reduceMotion) g.rotate(Math.sin(t / (big ? 900 : 500) + ph) * 0.05); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium'; g.drawImage(im, -im.cw * s / 2, -im.ch * s / 2, im.cw * s, im.ch * s); }
  }
  g.restore(); g.imageSmoothingEnabled = false;
}
const across = (t, sp, ph, dir, m = 40) => { const L = W + m * 2, q = ((reduceMotion ? 0 : t * sp) + ph * L) % L; return dir > 0 ? q - m : W + m - q; };
function school(g, t, kind, n, x, y, h, dir) { for (let k = 0; k < n; k++) swimmer(g, t, kind, x + (hash(k, 7) - 0.5) * 62, y + (hash(7, k) - 0.5) * 26 + (reduceMotion ? 0 : Math.sin(t / 500 + k) * 1.5), h, dir, k); }
function sunRays(g, t, a, c) {
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 5; k++) { const x = 20 + k * 66 + (reduceMotion ? 0 : Math.sin(t / 1400 + k * 1.3) * 12), w = 10 + (k % 3) * 8, q = a * (0.6 + 0.4 * Math.sin(t / 1100 + k * 2)); const gr = g.createLinearGradient(0, 0, 0, 150); gr.addColorStop(0, `rgba(${c},${q})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w + 44, 150); g.lineTo(x + 18, 150); g.fill(); }
  g.restore();
}
function bubbles(g, t, n, seed) {
  if (reduceMotion) return;
  for (let k = 0; k < n; k++) { const q = (t / (3600 + (k % 4) * 700) + hash(k, seed)) % 1, x = hash(seed, k) * W + Math.sin(t / 380 + k) * 3, y = H - q * (H + 10), r = 1 + (k % 3); g.fillStyle = 'rgba(210,245,255,.28)'; g.fillRect(x - r, y - r + 0.5, r * 2, r * 2 - 1); g.fillRect(x - r + 0.5, y - r, r * 2 - 1, r * 2); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(x - r + 0.5, y - r + 0.5, 1, 1); }
}
const loadImg = src => { const i = new Image(); i.src = src; return i; };
const DIVE_IMGS = { reef: loadImg(IMG_REEF), garden: loadImg(IMG_GRASS), arch: loadImg(IMG_ARCH), life: loadImg(IMG_LIFE), diver: loadImg(IMG_DIVER) };
/* Vẽ 1 bối cảnh dưới nước. i: thứ tự; q: 0→1 trong bối cảnh (nền trôi ngang nhẹ như đang bơi tới) */
function diveSpot(p, i, t, q) {
  const g = p.g, key = DIVE_SPOTS[i].key, im = DIVE_IMGS[key], z = 1.1, dx = reduceMotion ? 0 : -(W * (z - 1)) * q, dy = -(H * (z - 1)) * 0.75;
  if (im && im.naturalWidth) { g.imageSmoothingEnabled = im.naturalWidth > 700; g.drawImage(im, dx, dy, W * z, H * z); g.imageSmoothingEnabled = false; } else { g.fillStyle = `rgb(${DIVE_SPOTS[i].fog})`; g.fillRect(0, 0, W, H); }
  bubbles(g, t, 8, i + 9);
  if (key === 'reef') {
    sunRays(g, t, 0.12, '190,250,255');
    school(g, t, 'silver', 12, across(t, 0.026, 0.1, -1, 60), 58, 6, -1);
    swimmer(g, t, 'tang', across(t, 0.03, 0.62, 1), 112, 17, 1); swimmer(g, t, 'tang', across(t, 0.03, 0.55, 1), 121, 14, 1, 2);
    swimmer(g, t, 'butter', across(t, 0.02, 0.9, -1), 88, 24, -1); swimmer(g, t, 'butter', across(t, 0.02, 0.97, -1), 76, 19, -1, 1);
    [[104, 146, 17], [122, 156, 14], [216, 150, 18]].forEach(([x, y, h], k) => swimmer(g, t, 'clown', x + dx * 0.9 + Math.sin(t / 800 + k * 2) * 9, y + Math.sin(t / 420 + k) * 2, h, Math.cos(t / 800 + k * 2) > 0 ? 1 : -1, k));   // cá hề quanh hải quỳ
  } else if (key === 'garden') {
    sunRays(g, t, 0.1, '240,255,210');
    swimmer(g, t, 'turtle', 26 + q * 44, 126 + Math.sin(t / 800 + 2) * 3, 24, 1, 1);
    school(g, t, 'silver', 10, across(t, 0.024, 0.75, 1, 60), 66, 6, 1);
    swimmer(g, t, 'turtle', 212 + q * 40, 106 - q * 14 + Math.sin(t / 700) * 4, 56, 1);
    [0, 1, 2].forEach(k => swimmer(g, t, 'butter', across(t, 0.019, 0.92 + k * 0.07, -1), 136 + (k % 2) * 13, 18 - k * 2, -1, k));
  } else {
    glow(g, 164 + dx, 92, 52 + (reduceMotion ? 0 : Math.sin(t / 900) * 5), '120,225,255', 0.22);
    school(g, t, 'silver', 14, 162 + Math.sin(t / 1300) * 26, 84, 6, Math.cos(t / 1300) > 0 ? 1 : -1);
    [[36, 66, 34], [292, 60, 40], [34, 122, 24]].forEach(([x, y, h], k) => { glow(g, x, y, h * 0.8, '140,220,255', 0.3); swimmer(g, t, 'jelly', x + Math.sin(t / 1500 + k) * 5, y - (reduceMotion ? 0 : Math.sin(t / 1100 + k * 2) * 7), h, k === 0 ? 1 : -1, k); });
    swimmer(g, t, 'tang', across(t, 0.026, 0.15, -1), 142, 15, -1);
    swimmer(g, t, 'ray', 214 + q * 60, 118 - q * 26 + Math.sin(t / 600) * 3, 50, 1);
  }
  bubbles(g, t, 10, i + 2);
}
/* Người lặn (ảnh Gemini giáo viên vẽ, lan-diver.webp): dải 3 dáng — đạp chân 1, đạp chân 2, vẫy tay */
function diverPose(g, k, x, y, h, rot) {
  const im = DIVE_IMGS.diver; if (!im || !im.naturalWidth) return 0;
  const cw = im.naturalWidth / 3, s = h / im.naturalHeight; g.save(); g.translate(x, y); g.rotate(rot); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium'; g.drawImage(im, k * cw, 0, cw, im.naturalHeight, -cw * s / 2, -h / 2, cw * s, h); g.restore(); g.imageSmoothingEnabled = false; return cw * s;
}
const kick = t => reduceMotion ? 0 : Math.floor(t / 270) % 2;
function diver(g, t, x, y, h, wave, rot) {
  const w = diverPose(g, wave ? 2 : kick(t), x, y + (reduceMotion ? 0 : Math.sin(t / 420) * 1.5), h, rot + (reduceMotion ? 0 : Math.sin(t / 700) * 0.04));
  if (w && !reduceMotion) for (let i = 0; i < 5; i++) { const q = (t / 1500 + i / 5) % 1, r = 1 + (i % 2); g.fillStyle = `rgba(240,252,255,${0.85 * (1 - q)})`; g.fillRect(x + w * 0.24 + Math.sin(t / 200 + i * 2) * 2.5, y - h * 0.42 - q * 36, r, r); }   // bọt từ ống thở
}
/* Bơi trên mặt biển trước khi lặn: phần dưới nước mờ xanh, có vệt nước quanh người */
function surfaceSwim(g, t, x, y, h) {
  const im = DIVE_IMGS.diver; if (!im || !im.naturalWidth) return;
  const bob = reduceMotion ? 0 : Math.sin(t / 380) * 1.2, line = y + h * 0.02;
  g.save(); g.globalAlpha = 0.42; diverPose(g, kick(t), x, y + bob, h, 0.12); g.restore();
  g.save(); g.beginPath(); g.rect(x - h, y - h, h * 2, line - y + h); g.clip(); diverPose(g, kick(t), x, y + bob, h, 0.12); g.restore();
  g.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 9; k++) { const q = reduceMotion ? 0.5 : (t / 900 + k / 9) % 1; g.fillRect(x + h * 0.55 - q * h * 1.7, line + (k % 3) - 1 + q * 2, 3 + (k % 3) * 2, 1); }
  if (!reduceMotion && kick(t)) for (let k = 0; k < 6; k++) g.fillRect(x - h * 0.7 + (hash(k, t / 270 | 0) - 0.5) * 12, line - hash(t / 270 | 0, k) * 7, 1.5, 1.5);   // nước bắn ở chân vịt
}
/* q0: 0→1 suốt đoạn lặn; a: độ hiện (chìm xuống / ngoi lên bằng mặt nước dâng) */
function underwater(p, t, q0, a) {
  const g = p.g, n = DIVE_SPOTS.length, s = Math.min(n - 1e-6, Math.max(0, q0) * n), i = Math.floor(s), q = s - i, line = (1 - a) * (H + 14) - 10;
  g.save();
  if (a < 1) { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 4) g.lineTo(x, line + Math.sin(x / 16 + t / 160) * 3); g.lineTo(W, H); g.clip(); }
  diveSpot(p, i, t, q);
  if (q > 0.86 && i < n - 1) {   // chuyển bối cảnh: màn bọt khí quét ngang
    const e = (q - 0.86) / 0.14; g.save(); g.beginPath(); g.moveTo(W, 0); for (let y = 0; y <= H; y += 4) g.lineTo(W + 24 - e * (W + 48) + Math.sin(y / 11 + t / 120) * 7, y); g.lineTo(W, H); g.clip(); diveSpot(p, i + 1, t, 0); g.restore();
    for (let k = 0; k < 40; k++) { const y = hash(k, 5) * H, x = W + 24 - e * (W + 48) + Math.sin(y / 11 + t / 120) * 7 + (hash(5, k) - 0.5) * 26, r = 1 + hash(k, k) * 3.5; g.fillStyle = k % 3 ? 'rgba(235,252,255,.9)' : 'rgba(150,225,245,.9)'; g.fillRect(x - r, y - r + 0.5, r * 2, r * 2 - 1); g.fillRect(x - r + 0.5, y - r, r * 2 - 1, r * 2); }
  }
  const wave = i === 1 && q > 0.3 && q < 0.75;   // gặp rùa thì vẫy tay
  diver(g, t, 118 + Math.sin(q0 * 9) * 10, 78 + Math.sin(q0 * 12) * 7 - (1 - a) * 10, 60, wave, wave ? 0 : 0.16 - q0 * 0.3);
  g.restore();
  if (a < 1 && a > 0) { g.fillStyle = 'rgba(255,255,255,.9)'; for (let x = 0; x <= W; x += 3) g.fillRect(x, line + Math.sin(x / 16 + t / 160) * 3 - 1, 3, 2); }   // mặt nước
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  t1: { who: 'Phu Quoc Island', v: 'v1', en: 'Phu Quoc is a large and beautiful island in Vietnam. It has [clear blue waters], [sandy beaches], and [green forests]. Many people visit to enjoy nature, relax, or have fun.', vi: 'Phú Quốc là một hòn đảo lớn và đẹp ở Việt Nam. Đảo có [nước biển trong xanh], [bãi cát] và [rừng xanh]. Nhiều người đến đây để tận hưởng thiên nhiên, thư giãn hoặc vui chơi.' },
  go: { who: 'TripXL', v: 'n0', en: 'Welcome to Phu Quoc! Let’s [plan your trip] with TripXL!', vi: 'Chào mừng đến Phú Quốc! Cùng [lên kế hoạch chuyến đi] với TripXL nhé!' },
  q1: { who: 'Things to do', v: 'n1', en: 'Hold the button to [swim], [dive] and [rest on the beach]!', vi: 'Nhấn giữ nút để [bơi], [lặn] và [nằm nghỉ trên bãi biển]!' },
  a1: { who: 'Things to do', v: 'v2', en: 'There are many things to do, like [swimming], [diving], or [resting on the beach]. The weather is [warm], and the island has a [peaceful] feeling.', vi: 'Có rất nhiều việc để làm như [bơi], [lặn] hoặc [nằm nghỉ trên bãi biển]. Thời tiết [ấm áp] và hòn đảo mang cảm giác [yên bình].' },
  a2: { who: 'Night markets', v: 'v3', en: '[Fresh seafood] is very popular, and people can try different local dishes. Explore [night markets] for delicious seafood and [unique souvenirs].', vi: '[Hải sản tươi] rất được ưa chuộng và mọi người có thể thử nhiều món địa phương. Hãy khám phá [chợ đêm] để thưởng thức hải sản ngon và mua [quà lưu niệm độc đáo].' },
  q2: { who: 'Tips for travellers', v: 'n2', en: 'Tips for travellers! Visiting [temples and villages] — what should you do?', vi: 'Lời khuyên cho du khách! Khi đến [chùa chiền và làng mạc] — em nên làm gì?' },
  w0: { who: 'Gợi ý', v: 'w1', en: 'Not swimwear! [Dress modestly] at temples and villages.', vi: 'Không mặc đồ bơi! Hãy [ăn mặc kín đáo] khi đến chùa và làng.' },
  a3: { who: 'Tip 1 · Local customs', v: 'v4', en: 'Respect [local customs] by [dressing modestly] when visiting temples and villages.', vi: 'Tôn trọng [phong tục địa phương] bằng cách [ăn mặc kín đáo] khi đến chùa chiền và làng mạc.' },
  q3: { who: 'Tips for travellers', v: 'n3', en: 'At the beach in [certain seasons] — what should you do?', vi: 'Ở bãi biển vào [một số mùa nhất định] — em nên làm gì?' },
  w1: { who: 'Gợi ý', v: 'w2', en: 'No! Always follow the [safety guidelines] at beaches.', vi: 'Không được! Luôn tuân theo [hướng dẫn an toàn] ở bãi biển.' },
  a4: { who: 'Tip 2 · Safety', v: 'v5', en: 'Be [cautious of jellyfish] during certain seasons and follow [safety guidelines] at beaches.', vi: 'Hãy [cẩn thận với sứa biển] vào một số mùa và tuân theo [hướng dẫn an toàn] ở bãi biển.' },
  q4: { who: 'Tips for travellers', v: 'n4', en: 'The tropical climate is [humid] — what should you do?', vi: 'Khí hậu nhiệt đới rất [ẩm] — em nên làm gì?' },
  w2: { who: 'Gợi ý', v: 'w3', en: 'No! [Drink plenty of water] in the humid climate.', vi: 'Không được! Hãy [uống nhiều nước] trong khí hậu ẩm.' },
  a5: { who: 'Tip 3 · Climate', v: 'v6', en: 'The tropical climate can be [humid], so [drink plenty of water] while exploring the island.', vi: 'Khí hậu nhiệt đới có thể rất [ẩm], vì vậy hãy [uống nhiều nước] khi khám phá hòn đảo.' },
  fin: { who: 'TripXL postcard', v: 'v7', en: 'This island is full of [hidden beauty] waiting to be discovered. Plan your trip today with TripXL and experience the best of Phu Quoc!', vi: 'Hòn đảo đầy [vẻ đẹp ẩn giấu] đang chờ được khám phá. Hãy lên kế hoạch chuyến đi cùng TripXL và trải nghiệm những điều tuyệt vời nhất của Phú Quốc!' },
  fin2: { who: 'TripXL postcard', v: 'n5', en: 'Great! Your [Phu Quoc trip] is ready. Let’s go to the lesson game!', vi: 'Tuyệt! Chuyến đi [Phú Quốc] của em đã sẵn sàng. Vào game bài học thôi!' }
};
const plainText = s => s.replace(/[[\]]/g, '');
const ACTS = [{ q: 0, en: 'Swimming', icon: '🏊' }, { q: DIVE[0], en: 'Diving', icon: '🤿' }, { q: DIVE[1], en: 'Resting on the beach', icon: '🏖️' }];
const TIPS = [
  { place: '🛕 Temples & villages', ok: 'DRESS MODESTLY', bad: 'WEAR SWIMWEAR', ask: 'q2', wrong: 'w0', sub: 'a3', tag: '👕 Dress modestly — respect local customs', gear: -1 },
  { place: '🏖️ At beaches in certain seasons', ok: 'BE CAUTIOUS OF JELLYFISH', bad: 'IGNORE SAFETY GUIDELINES', ask: 'q3', wrong: 'w1', sub: 'a4', tag: '🪼 Be cautious of jellyfish — follow safety guidelines', gear: 2 },
  { place: '☀️ Humid tropical climate', ok: 'DRINK PLENTY OF WATER', bad: 'SKIP WATER ALL DAY', ask: 'q4', wrong: 'w2', sub: 'a5', tag: '💧 Drink plenty of water', gear: 1 }
];
const POSTCARD = [
  { icon: '🏝️', en: 'Nature', vi: 'nước trong xanh, bãi cát, rừng xanh · ấm áp, yên bình' },
  { icon: '🤿', en: 'Things to do', vi: 'bơi, lặn, nằm nghỉ trên bãi biển · khách sạn & khu nghỉ dưỡng' },
  { icon: '🦀', en: 'Night markets', vi: 'hải sản tươi, món địa phương, quà lưu niệm độc đáo' },
  { icon: '🛡️', en: 'Tips for travellers', vi: 'ăn mặc kín đáo · cẩn thận sứa · uống nhiều nước' }
];

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', prog: 0, holding: false, wrongT: 0, okT: 0, fullT: 0, marketT: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [step, setStep] = useState('dive');   // explore: dive → dived → market → done | tips: 0, 1, 2 → done
  const [tip, setTip] = useState(0);
  const [okTips, setOkTips] = useState([]);
  const [locked, setLocked] = useState(false);
  const [wrong, setWrong] = useState('');
  const [pct, setPct] = useState(0);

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
    if (scene === 'explore') { g.prog = 0; g.holding = false; g.fullT = 0; g.marketT = 0; setPct(0); setStep('dive'); setLocked(false); chain([SUBS.q1]); }
    if (scene === 'tips') { g.okT = 0; setTip(0); setOkTips([]); setStep('0'); setLocked(false); setWrong(''); chain([SUBS.q2]); }
    if (scene === 'finish') { saveProgress({ story: 1 }); Sound.play('done'); chain([SUBS.fin, SUBS.fin2]); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, lastT = 0, lastPct = -1, bub = 0, surf = 0;
    const frame = now => {
      const g = G.current, dt = lastT ? Math.min(100, now - lastT) : 16; lastT = now;
      const I = imgsRef.current, S = g.scene, st = cv.dataset.step;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (S === 'explore' && g.holding && g.prog < 1) {
        g.prog = Math.min(1, g.prog + dt / 11000);
        bub += dt; if (bub > 520) { bub = 0; Sound.play(g.prog > DIVE[0] && g.prog < DIVE[1] ? 'bubble' : 'splash'); }
        const v = Math.floor(g.prog * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.prog);
        if (g.prog >= 1) {
          g.holding = false; g.fullT = now; Sound.play('sparkle'); setStep('dived'); setLocked(true);
          chain([SUBS.a1], () => { g.marketT = performance.now(); Sound.play('unlock'); setStep('market'); chain([SUBS.a2], () => { setLocked(false); setStep('done'); }); });
        }
      }
      if (g.prog === 0) lastPct = -1;
      surf += dt; if ((S === 'title') && started.current && surf > 3200) { surf = 0; Sound.play('seaWave'); }
      const sh = g.wrongT && now - g.wrongT < 400 && !reduceMotion ? Math.round(Math.sin((now - g.wrongT) / 30) * 3) : 0;

      if (S === 'title' || (S === 'explore' && !g.marketT) || S === 'tips') {
        const under = S === 'explore' && g.prog > DIVE[0] + 0.05 && g.prog < DIVE[1] - 0.05;   // đang ở hẳn dưới nước: khỏi vẽ bãi biển phía sau
        if (!under) { ctx.save(); ctx.translate(sh, 0); beachBg(p, I); ctx.restore();
        waves(ctx, now, seaY(I), shoreOf(I)); softClouds(ctx, now, [14, 30, 22], 0.35); }
        if (S === 'explore') {
          const q = g.prog, dive = q > DIVE[0] && q < DIVE[1] ? Math.min(1, (q - DIVE[0]) / 0.05, (DIVE[1] - q) / 0.05) : 0;
          if (q > 0 && q < DIVE[0] + 0.05) surfaceSwim(ctx, now, 150 + q / DIVE[0] * 70, 128, 44);
          if (dive > 0) underwater(p, now, (q - DIVE[0]) / (DIVE[1] - DIVE[0]), dive);
          if (!dive) gearS(ctx, I, 0, 290, 172, 26);
          if (g.fullT) sparkles(ctx, now, 160, 100, 50, 10);
        } else if (S === 'tips') {
          ctx.fillStyle = 'rgba(8,20,30,.35)'; ctx.fillRect(0, 0, W, H);
          const T = TIPS[st === 'done' ? 2 : Math.min(2, Number(st) || 0)];
          if (T && T.gear >= 0) { glow(ctx, 270, 130, 40, '255,240,170', 0.35); gearS(ctx, I, T.gear, 270, 168 + (reduceMotion ? 0 : Math.sin(now / 500)), 56); }
          if (g.okT && now - g.okT < 1800) sparkles(ctx, now, 160, 90, 50, 10);
        }
      } else if (S === 'explore') {   // chợ đêm mở khoá
        marketBg(p, I);
        const a = Math.min(1, (now - g.marketT) / 700);
        const LP = isDef(I.nightMarketBg, 'nightMarketBg') ? LANTERNS_DEF : LANTERNS_FB;   // đèn lồng lung linh đúng chỗ đèn trong ảnh
        if (!reduceMotion) LP.forEach(([x, y], k) => { const q = (now / 1200 + k * 0.29) % 1; glow(ctx, x, y, 7 + 3 * Math.sin(q * 6.28), '255,200,110', 0.35); });
        ctx.fillStyle = `rgba(8,6,20,${0.35 * a})`; ctx.fillRect(0, 110, W, H - 110);
        glow(ctx, 110, 140, 44 * a, '255,220,140', 0.45 * a); glow(ctx, 220, 140, 40 * a, '255,200,230', 0.45 * a);
        foodS(ctx, I, 0, 110, 172 - (1 - a) * 8, 56 * a); foodS(ctx, I, 1, 222, 172 - (1 - a) * 8, 50 * a);
        if (!reduceMotion) for (let k = 0; k < 4; k++) { const q = ((now / 1500) + k / 4) % 1; ctx.fillStyle = `rgba(255,255,255,${0.5 * (1 - q)})`; ctx.fillRect(100 + k * 6 + Math.sin(now / 300 + k) * 2, 128 - q * 22, 2, 3); }   // khói hải sản nướng
        sparkles(ctx, now, 166, 140, 70, 8);
      } else if (S === 'finish') {
        marketBg(p, I); ctx.fillStyle = 'rgba(10,8,20,.45)'; ctx.fillRect(0, 0, W, H);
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
  const pickTip = ok => {
    touch(); if (locked) return; clearLater(); const T = TIPS[tip];
    if (!ok) { G.current.wrongT = performance.now(); setWrong(T.bad); Sound.play('wrong'); say(SUBS[T.wrong]); return; }
    G.current.okT = performance.now(); setWrong(''); setLocked(true); setOkTips(o => [...o, tip]); Sound.play('correct'); later(250, () => Sound.play('sparkle'));
    chain([SUBS[T.sub]], () => {
      setLocked(false);
      if (tip < 2) { setTip(tip + 1); setStep(String(tip + 1)); say(SUBS[TIPS[tip + 1].ask]); } else setStep('done');
    });
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-cyan-800 text-white shadow-[inset_-3px_-3px_0_#083344,inset_3px_3px_0_#67e8f9,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const tagS = okTag.replace('absolute ', '');
  const actOn = q => (step === 'dive' ? pct / 100 : 1) >= q;
  const dq = (pct / 100 - DIVE[0]) / (DIVE[1] - DIVE[0]) * DIVE_SPOTS.length, di = Math.floor(dq), spot = dq > 0.05 && dq < DIVE_SPOTS.length ? { ...DIVE_SPOTS[di], depth: Math.round(DIVE_SPOTS[di].m[0] + (DIVE_SPOTS[di].m[1] - DIVE_SPOTS[di].m[0]) * (dq - di)) } : null;   // nơi đang lặn + độ sâu

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} data-step={step} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: lên kế hoạch chuyến đi Phú Quốc — lặn biển, chợ đêm và lời khuyên cho du khách" />
        {scene === 'title' && <div className="absolute left-[14%] right-[14%] top-[6%] bg-black/60 border-4 border-cyan-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none" data-title>
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#0e7490]" style={{ fontSize: 'min(4.4vw, 34px)' }}>PHU QUOC ISLAND</p>
          <p className="text-cyan-200" style={{ fontSize: 'min(3vw, 22px)' }}>— TRIPXL GUIDE —</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.3vw, 16px)' }} lang="en">🌊 Clear blue waters · 🏖️ Sandy beaches · 🌴 Green forests · 🕊️ Peaceful feeling</p>
        </div>}
        {scene === 'explore' && <div className="absolute left-[3%] top-[4%] flex flex-col gap-1 items-start pointer-events-none font-pixel" data-acts style={{ fontSize: 'min(2.6vw, 18px)' }} lang="en">
          {ACTS.map(a => <span key={a.en} data-act={a.en} data-on={actOn(a.q) ? 1 : 0} className={`px-2 border-2 leading-tight ${actOn(a.q) ? 'bg-yellow-300 text-amber-950 border-black' : 'bg-slate-800/80 text-slate-300 border-slate-500'}`}>{a.icon} {a.en}</span>)}
        </div>}
        {scene === 'explore' && (step === 'dive' || step === 'dived') && <p className="absolute font-pixel text-white bg-black/70 border-2 border-white px-1 pointer-events-none leading-none" data-trip={step === 'dive' ? pct : 100} style={{ right: '3%', top: '4%', fontSize: 'min(2.4vw, 17px)' }} lang="en">🤿 EXPLORE · {step === 'dive' ? pct : 100}%</p>}
        {scene === 'explore' && step === 'dive' && spot && <p className="absolute left-[3%] bottom-[4%] font-pixel text-white bg-slate-900/80 border-2 border-cyan-300 px-2 py-0.5 pointer-events-none leading-tight" data-spot={spot.key} style={{ fontSize: 'min(2.8vw, 20px)' }}><b className="text-yellow-300 font-normal" lang="en">🌊 {spot.en}</b> <span className="text-cyan-100">· {spot.vi} · {spot.depth} m</span></p>}
        {scene === 'explore' && (step === 'market' || step === 'done') && <p className={`${okTag} right-[3%] top-[4%] max-w-[56%]`} data-tag="market" style={{ fontSize: 'min(2.8vw, 20px)' }} lang="en">🦀 Night Markets: Fresh seafood & unique souvenirs</p>}
        {scene === 'tips' && <div className="absolute left-[3%] top-[4%] right-[3%] flex flex-col gap-1 items-start pointer-events-none" data-tips>
          <p className={`${tagS} bg-white`} style={{ fontSize: 'min(3vw, 21px)' }} lang="en">🧳 TIPS FOR TRAVELLERS · {step === 'done' ? 3 : tip + 1}/3</p>
          {step !== 'done' && <p className={`${tagS} bg-cyan-200 text-cyan-950`} data-place style={{ fontSize: 'min(2.8vw, 20px)' }} lang="en">{TIPS[tip].place}</p>}
          {okTips.map(i => <p key={i} className={tagS} data-tag={'tip' + i} style={{ fontSize: 'min(2.6vw, 18px)' }} lang="en">✅ {TIPS[i].tag}</p>)}
        </div>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[4%] top-[5%] border-4 border-slate-900 shadow-[4px_4px_0_#000] pointer-events-none font-pixel" data-board
            style={{ backgroundImage: 'repeating-linear-gradient(45deg,#0891b2 0 8px,#fffaf0 8px 16px,#f59e0b 16px 24px,#fffaf0 24px 32px)', padding: 6 }}>
            <div className="bg-[#fffaf0] px-2 py-1">
              <p className="text-center leading-none text-cyan-800" style={{ fontSize: 'min(3.2vw, 24px)' }} lang="en">📮 Full of hidden beauty</p>
              <p className="text-center leading-none text-amber-700" style={{ fontSize: 'min(2.4vw, 17px)' }} lang="en">Experience the best of Phu Quoc with TripXL!</p>
              <ul className="grid grid-cols-2 gap-x-2 gap-y-[0.5vw] sm:gap-y-1 mt-1" style={{ fontSize: 'min(2.4vw, 17px)' }}>
                {POSTCARD.map(it => <li key={it.en} className="leading-tight text-slate-900 border-l-4 border-yellow-400 pl-1">{it.icon} <b lang="en">{it.en}</b><br /><span className="text-slate-600">{it.vi}</span></li>)}
              </ul>
            </div>
          </div>)}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-cyan-300 leading-none mb-1 flex-1">{sub.who}</p>
          {sub.v && <button type="button" onClick={() => { touch(); Sound.voice(sub.v, plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>}
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-cyan-100 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => { Sound.play('seaWave'); go('explore'); })}>PLAN YOUR TRIP 🏝️</button>}
          {scene === 'explore' && step === 'dive' && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để lặn và khám phá">
              <span className="relative">HOLD TO DIVE & EXPLORE 🤿 · {pct}%</span>
            </button>)}
          {scene === 'explore' && step === 'done' && <button className={gold} onClick={click(() => go('tips'))}>TIPS FOR TRAVELLERS 🧳 ▶</button>}
          {scene === 'tips' && step !== 'done' && !locked && [[TIPS[tip].ok, true], [TIPS[tip].bad, false]].sort((a, b) => (tip % 2 ? (a[1] ? 1 : -1) : (a[1] ? -1 : 1))).map(([label, ok]) =>
            <button key={label} className={`${plain} ${wrong === label ? 'ring-4 ring-rose-400' : ''}`} data-ok={ok ? 1 : 0} onClick={() => pickTip(ok)}>{label}</button>)}
          {scene === 'tips' && step === 'done' && <button className={gold} onClick={click(() => go('finish'))}>FINISH ▶</button>}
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


/* ========================= PHẦN 2: HƯỚNG DẪN VIÊN ĐẢO NGỌC 16-BIT ========================= */
// Nguyên văn bài đọc, mỗi dòng một câu (câu chứa bằng chứng được tô vàng). Dòng 0 là tiêu đề (Claude đặt, bài gốc không có tiêu đề).
// Đoạn giới thiệu = dòng 1–8; khung "Tips For Travellers" = dòng 9 (tiêu đề khung) và 10–13 (4 gạch đầu dòng); đoạn cuối = dòng 14–15.
const SENTENCES = DECK ? DECK.sentences : [
  'Phu Quoc Island',
  'Phu Quoc is a large and beautiful island in Vietnam.',
  'It has clear blue waters, sandy beaches, and green forests.',
  'Many people visit to enjoy nature, relax, or have fun.',
  'The island has many nice hotels and resorts where visitors can stay.',
  'Fresh seafood is very popular, and people can try different local dishes.',
  'There are many things to do, like swimming, diving, or resting on the beach.',
  'The weather is warm, and the island has a peaceful feeling.',
  'Visitors can also learn about the local culture and enjoy the friendly atmosphere.',
  'Tips For Travellers',
  'Respect local customs by dressing modestly when visiting temples and villages.',
  'Be cautious of jellyfish during certain seasons and follow safety guidelines at beaches.',
  'Explore night markets for delicious seafood and unique souvenirs.',
  'The tropical climate can be humid, so drink plenty of water while exploring the island.',
  'This island is full of hidden beauty waiting to be discovered.',
  'Plan your trip today with TripXL and experience the best of Phu Quoc!'
];
const VOCAB = DECK ? DECK.vocab : {
  'sandy beaches': { type: 'n. phr.', vi: 'những bãi cát' },
  'fresh seafood': { type: 'n. phr.', vi: 'hải sản tươi' },
  'peaceful': { type: 'adj.', vi: 'yên bình' },
  'friendly atmosphere': { type: 'n. phr.', vi: 'bầu không khí thân thiện' },
  'local customs': { type: 'n. phr.', vi: 'phong tục địa phương' },
  'dressing modestly': { type: 'v. phr.', vi: 'ăn mặc kín đáo, giản dị' },
  'cautious of jellyfish': { type: 'adj. phr.', vi: 'cẩn thận với sứa biển' },
  'safety guidelines': { type: 'n. phr.', vi: 'hướng dẫn an toàn' },
  'unique souvenirs': { type: 'n. phr.', vi: 'quà lưu niệm độc đáo' },
  'humid': { type: 'adj.', vi: 'ẩm ướt, oi ẩm' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(sandy beaches|fresh seafood|peaceful|friendly atmosphere|local customs|dressing modestly|cautious of jellyfish|safety guidelines|unique souvenirs|humid)\b/gi;
const OPT4 = ['modestly', 'jellyfish', 'night markets', 'humid'];
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'The weather on Phu Quoc is warm, and visitors can enjoy a friendly atmosphere.', answer: 'True', ev: [7, 8],
    explain: 'Đúng. Thời tiết **ấm áp** (warm), đảo mang cảm giác **yên bình** (peaceful) và du khách được tận hưởng **bầu không khí thân thiện** (friendly atmosphere).' },
  { type: 'tf', q: 'Visitors never need to worry about jellyfish on Phu Quoc’s beaches.', answer: 'False', ev: 11,
    explain: 'Sai. Bài đọc khuyên **cẩn thận với sứa biển** (be cautious of jellyfish) vào **một số mùa** (during certain seasons) và tuân theo **hướng dẫn an toàn** ở bãi biển.' },
  { type: 'gap', q: 'Respect local customs by dressing ____ when visiting temples and villages.', options: OPT4, answer: 'modestly', ev: 10,
    explain: 'Khi đến chùa và làng, hãy tôn trọng **phong tục địa phương** bằng cách **ăn mặc kín đáo** (dressing modestly).' },
  { type: 'gap', q: 'The tropical climate can be ____, so drink plenty of water while exploring the island.', options: OPT4, answer: 'humid', ev: 13,
    explain: 'Khí hậu nhiệt đới có thể **ẩm** (humid), nên du khách cần **uống nhiều nước** (drink plenty of water).' },
  { type: 'mc', q: 'Where can travellers find delicious seafood and unique souvenirs?', options: [
      'At the night markets.',
      'In the temples and villages.',
      'In the green forests.',
      'At the hotels and resorts.'],
    answer: 'At the night markets.', ev: 12,
    explain: 'Bài đọc khuyên khám phá **chợ đêm** (night markets) để thưởng thức hải sản ngon và mua **quà lưu niệm độc đáo** (unique souvenirs).' },
  { type: 'mc', q: 'Why should visitors drink plenty of water while exploring the island?', options: [
      'Because the tropical climate can be humid.',
      'Because the seafood is very salty.',
      'Because the water is clear and blue.',
      'Because they have to swim every day.'],
    answer: 'Because the tropical climate can be humid.', ev: 13,
    explain: 'Vì khí hậu nhiệt đới có thể rất **ẩm** (humid), du khách dễ mất nước nên cần **uống nhiều nước**.' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "Phu Quoc is a small island.", answer: "False", ev: 1,
    explain: "Sai. Phú Quốc là một hòn đảo **lớn** (large) và đẹp." },
  { type: 'tf', q: "Fresh seafood is very popular on Phu Quoc.", answer: "True", ev: 5,
    explain: "Đúng. **Hải sản tươi** (fresh seafood) rất được ưa chuộng trên đảo." },
  { type: 'tf', q: "There are no hotels on the island.", answer: "False", ev: 4,
    explain: "Sai. Đảo có **nhiều khách sạn và khu nghỉ dưỡng** (hotels and resorts) đẹp." },
  { type: 'tf', q: "Visitors can learn about the local culture on Phu Quoc.", answer: "True", ev: 8,
    explain: "Đúng. Du khách còn có thể **tìm hiểu văn hoá địa phương** (learn about the local culture)." },
  { type: 'gap', q: "Phu Quoc has clear blue waters, sandy ____, and green forests.", options: ["beaches", "deserts", "roads", "rivers"], answer: "beaches", ev: 2,
    explain: "**Sandy beaches** = **những bãi cát**." },
  { type: 'gap', q: "Be cautious of ____ during certain seasons.", options: OPT4, answer: "jellyfish", ev: 11,
    explain: "Hãy **cẩn thận với sứa biển** (cautious of jellyfish) vào một số mùa." },
  { type: 'gap', q: "Explore ____ for delicious seafood and unique souvenirs.", options: OPT4, answer: "night markets", ev: 12,
    explain: "Hãy khám phá **chợ đêm** (night markets) để ăn hải sản và mua quà lưu niệm." },
  { type: 'gap', q: "The weather is warm, and the island has a ____ feeling.", options: ["peaceful", "noisy", "cold", "dangerous"], answer: "peaceful", ev: 7,
    explain: "Đảo mang lại cảm giác **yên bình** (peaceful)." },
  { type: 'mc', q: "What can visitors do on Phu Quoc?", options: ["Go swimming and diving.", "Go skiing in the snow.", "Ride camels in the desert.", "See kangaroos in the forests."], answer: "Go swimming and diving.", ev: 6,
    explain: "Du khách có thể **bơi, lặn** (swimming, diving) hoặc nằm nghỉ trên bãi biển." },
  { type: 'mc', q: "Where can visitors stay on the island?", options: ["In hotels and resorts.", "In the temples.", "At the night markets.", "In the green forests."], answer: "In hotels and resorts.", ev: 4,
    explain: "Đảo có nhiều **khách sạn và khu nghỉ dưỡng** (hotels and resorts) để ở lại." },
  { type: 'mc', q: "How should visitors dress when they visit temples?", options: ["Modestly.", "In swimsuits.", "In expensive clothes.", "In sports clothes."], answer: "Modestly.", ev: 10,
    explain: "Khi đến chùa và làng, hãy **ăn mặc kín đáo** (dress modestly)." },
  { type: 'mc', q: "What should visitors do to stay safe at the beaches?", options: ["Follow the safety guidelines.", "Swim far away at night.", "Touch the jellyfish.", "Go diving alone."], answer: "Follow the safety guidelines.", ev: 11,
    explain: "Hãy tuân theo **hướng dẫn an toàn** (safety guidelines) ở bãi biển." }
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
  const cls = i => `rounded px-1 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${cur === i ? READING_CLS : ''}`;
  const L = i => <span id={'s' + i} className={cls(i)}><Words text={SENTENCES[i]} onWord={onWord} /></span>;
  return (
    <div className="text-[18px] leading-8 text-slate-900" lang="en" data-paras>
      <h3 className="font-pixel text-3xl text-cyan-800 text-center leading-none mb-2">🏝️ {L(0)}</h3>
      <p data-para="1" className="indent-6">{[1, 2, 3, 4, 5, 6, 7, 8].map(i => <React.Fragment key={i}>{L(i)} </React.Fragment>)}</p>
      <div data-para="2" className="mt-3 bg-cyan-50 border-4 border-cyan-700 shadow-[4px_4px_0_#155e75] px-3 py-2">
        <p className="font-pixel text-2xl text-cyan-800 leading-none mb-1">🧳 {L(9)}</p>
        <ul className="list-none space-y-1">
          {[10, 11, 12, 13].map(i => <li key={i} className="pl-1">• {L(i)}</li>)}
        </ul>
      </div>
      <p data-para="3" className="indent-6 mt-3">{[14, 15].map(i => <React.Fragment key={i}>{L(i)} </React.Fragment>)}</p>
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
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · Phu Quoc Island"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🏝️ HƯỚNG DẪN VIÊN ĐẢO NGỌC 16-BIT</h2>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-pixel text-xl mt-1" data-hud>
            <span aria-label={'Còn ' + hearts + ' tim'}>{[0, 1, 2].map(i => <span key={i} className={i < hearts ? 'text-rose-400' : 'text-slate-600'}>♥</span>)}</span>
            <span className="text-white">ĐIỂM <b className="text-yellow-300">{score}</b></span>
            <span className={combo > 1 ? 'text-orange-300' : 'text-slate-400'}>COMBO x{combo}</span>
            {Juice.fever() && <span className="text-orange-400 animate-pulse" data-fever>🔥 FEVER x2</span>}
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
            <PowerBar className="mb-3" freezeOk={false} fiftyOk={!(rm && !rm.done) && opts.length > 2 && !done && !hide.length} onFifty={() => setHide(Juice.hideFor(opts.length, opts.indexOf(Q.answer)))} />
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã trở thành Hướng dẫn viên đảo ngọc Phú Quốc.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
            {run.current && run.current.sum && <p data-lan={run.current.sum.n} className="mt-3 text-[16px] text-sky-200">{run.current.sum.n > 1 ? <>📊 Lần làm thứ <b>{run.current.sum.n}</b>{' · '}Điểm lần đầu: <b>{run.current.sum.first}/10</b>{' · '}Tổng thời gian: <b>{mmss(run.current.sum.sec)}</b></> : <>📊 Lần làm đầu tiên{' · '}Thời gian: <b>{mmss(run.current.sum.sec)}</b></>}</p>}
            {DECK && <p data-deck-nosend className="mt-3 text-[15px] text-amber-300">📝 Đang dùng đề tùy chỉnh của giáo viên — phần gửi điểm tạm tắt.</p>}
            {attempt.sid && !DECK && <SendBox run={run.current} score={Math.round(right / PER * 1000) / 100} secs={attempt.secs} sid={attempt.sid} onNewSid={id => setAttempt(a => ({ ...a, sid: id }))} />}
            {!rm && wrongs.length > 0 && <button type="button" data-rematch onClick={startRematch} className="mt-5 block w-full font-pixel text-2xl sm:text-3xl leading-tight min-h-[56px] px-4 py-2 bg-orange-500 text-white animate-pulse hover:animate-none shadow-[inset_-4px_-4px_0_#9a3412,0_0_0_3px_#000,0_0_0_6px_#fde047]">🔥 LÀM LẠI {wrongs.length} CÂU SAI ĐỂ NHẬN HUY HIỆU HOÀN HẢO</button>}
            {rm && rm.done && <div data-perfect className="mt-5 border-4 border-yellow-300 bg-amber-950 p-3 shadow-[0_0_0_3px_#000] juice-pop"><p className="font-pixel text-3xl sm:text-4xl text-yellow-300">🏅 HUY HIỆU HOÀN HẢO!</p><p className="text-[17px] text-amber-50">Em đã sửa đúng cả {rm.total} câu sai{rm.tries > rm.total ? ` (sau ${rm.tries} lượt trả lời)` : ' ngay lần làm lại đầu tiên'}.{rm.bonus ? ' Thưởng lần đầu +20 🪙!' : ''}</p></div>}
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">PHU QUOC ISLAND — TRIPXL GUIDE</h1>
        <nav className="flex shadow-[0_0_0_3px_#fff] mr-auto 2xl:mr-0" aria-label="Chọn phần">
          <button type="button" className={tab(mode === 'intro')} aria-pressed={mode === 'intro'} onClick={() => switchTo('intro')}>1. <span className="hidden sm:inline">Game </span>Intro</button>
          <button type="button" className={tab(mode === 'lesson')} aria-pressed={mode === 'lesson'} onClick={() => switchTo('lesson')}>2. <span className="hidden sm:inline">Game </span>Bài Học</button>
          <button type="button" className={tab(mode === 'practice')} aria-pressed={mode === 'practice'} onClick={() => switchTo('practice')}>3. Luyện tập</button>
          <button type="button" className={tab(mode === 'arena')} aria-pressed={mode === 'arena'} onClick={() => switchTo('arena')}>{gate.ok ? '' : '🔒'}4. ⚔️<span className="hidden sm:inline"> Đấu Trường</span></button>
          <button type="button" className={tab(mode === 'arcade')} aria-pressed={mode === 'arcade'} onClick={() => switchTo('arcade')}>{gate.ok ? '' : '🔒'}5. 🕹️<span className="hidden sm:inline"> Khu Vui Chơi</span></button>
        </nav>
        <DeckButton lessonId={LESSON_ID} deck={DECK} template={deckTemplate} />
        <GateToast />
        <a href={'ban-do.html?bai=' + LESSON_ID} className={icon} data-map-btn aria-label="Bản đồ phiêu lưu">🗺️<span className="hidden 2xl:inline ml-1">Bản đồ</span></a>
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
