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
import IMG_THAMES from './img/thames.webp';
import IMG_LAND from './img/landmarks.webp';
import IMG_TRANSPORT from './img/transport.png';
import IMG_ICONS from './img/icons.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/thames.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  thamesBridgeBg: IMG_THAMES,          // sông Thames & cầu Tower Bridge (16:9)
  londonLandmarksBg: IMG_LAND,    // Big Ben, cung điện & phố ánh đèn (16:9)
  londonTransportSprite: IMG_TRANSPORT,// dải ngang 3 ô bằng nhau: xe buýt đỏ, taxi đen, tàu the Tube — PNG tách nền, nhìn ngang, đầu xe hướng phải
  londonIconsSprite: IMG_ICONS         // dải ngang 3 ô bằng nhau: hoàng gia (vương miện), nhà hát, chợ / văn hoá giới trẻ — PNG tách nền
};
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  thamesBridgeBg: { name: 'Sông Thames & Tower Bridge', hint: 'Ảnh ngang 16:9 (vd 640x360); mặt sông ở 1/3 dưới' },
  londonLandmarksBg: { name: 'Big Ben, cung điện & phố ánh đèn', hint: 'Ảnh ngang 16:9' },
  londonTransportSprite: { name: 'Xe buýt đỏ, taxi đen & the Tube', hint: 'PNG dải ngang 3 ô bằng nhau: bus, taxi, tàu (đầu xe hướng phải)' },
  londonIconsSprite: { name: 'Biểu tượng hoàng gia, nhà hát & văn hoá', hint: 'PNG dải ngang 3 ô bằng nhau: hoàng gia, nhà hát, chợ / giới trẻ' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-39';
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

/* ========================= TRANH PIXEL BÀI 39 ========================= */
const CACHE = {};
function cached(key, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
  const q = c.getContext('2d'); q.setTransform(K, 0, 0, K, 0, 0); q.imageSmoothingEnabled = false; fn(pen(q)); return (CACHE[key] = c);
}
const bgDraw = (g, key, fn) => g.drawImage(cached(key, fn), 0, 0, W, H);
const WATER_Y = { def: 123, fb: 122 };   // mép trên mặt sông (ảnh mặc định đo trên ảnh Gemini / tranh tự vẽ)
const waterY = I => (isDef(I.thamesBridgeBg, 'thamesBridgeBg') ? WATER_Y.def : WATER_Y.fb);

/* --- Sông Thames & Tower Bridge (dự phòng) --- */
function drawThames(p) {
  const { R, disc } = p;
  p.sky(0, 110, '#6ab4ec', '#dff2ff');
  for (let i = 0; i < 9; i++) { const x = i * 38 - 6, h = 22 + hash(i, 3) * 26; R(x, 110 - h, 30, h, i % 2 ? '#a8b4c4' : '#98a6b8'); for (let y = 114 - h; y < 106; y += 6) for (let k = 0; k < 3; k++) R(x + 4 + k * 9, y, 4, 3, '#dfe8f0'); }
  R(0, 104, W, 18, '#6a7a5a');
  // Tower of London bên phải
  R(250, 70, 60, 40, '#c8b890'); [250, 268, 290, 302].forEach(x => { R(x, 62, 10, 10, '#c8b890'); R(x, 60, 3, 3, '#c8b890'); R(x + 5, 60, 3, 3, '#c8b890'); }); R(262, 88, 8, 22, '#7a6a50');
  // Tower Bridge giữa: 2 tháp đá + lối đi xanh trên cao + mặt cầu
  [[106, 40], [196, 40]].forEach(([x, top]) => { R(x, top, 22, 84, '#cfc2a0'); R(x + 2, top - 10, 18, 12, '#8a9aa8'); R(x + 9, top - 18, 4, 9, '#8a9aa8'); R(x + 6, top + 14, 4, 8, '#5a6a8a'); R(x + 12, top + 14, 4, 8, '#5a6a8a'); R(x + 6, top + 40, 10, 10, '#5a6a8a'); });
  R(128, 52, 68, 6, '#5aa8d8'); R(128, 56, 68, 2, '#3a7aa8');
  R(40, 98, 66, 5, '#5aa8d8'); R(218, 98, 70, 5, '#5aa8d8'); R(128, 100, 68, 5, '#5aa8d8');
  for (let k = 0; k < 6; k++) { R(44 + k * 10, 82 + Math.abs(3 - k) * 2, 2, 16, '#3a7aa8'); R(222 + k * 10, 82 + Math.abs(2 - k) * 2, 2, 16, '#3a7aa8'); }
  // mặt sông
  p.sky(122, H, '#3a6a8a', '#22486a');
  disc(60, 24, 18, 6, '#ffffff'); disc(76, 22, 12, 5, '#ffffff'); disc(250, 30, 22, 6, '#ffffff');
}
/* --- Big Ben, cung điện & phố ánh đèn lúc chiều tối (dự phòng) --- */
function drawLandmarks(p) {
  const { R, disc } = p;
  p.sky(0, 130, '#2a2a6a', '#f8a060');
  // tháp đồng hồ bên trái
  R(40, 20, 26, 120, '#c8a868'); R(36, 46, 34, 30, '#b8985a'); disc(53, 61, 11, 11, '#fff6d0'); R(52, 54, 2, 7, '#333'); R(53, 60, 6, 2, '#333');
  R(44, 4, 18, 18, '#8a7a4a'); R(50, -4, 6, 10, '#8a7a4a');
  for (let y = 84; y < 140; y += 8) R(44, y, 18, 2, '#a88848');
  // cung điện giữa
  R(100, 84, 130, 56, '#e8dcc0'); R(100, 80, 130, 6, '#c8bc9a'); for (let k = 0; k < 12; k++) { R(106 + k * 10, 92, 5, 9, '#fff2b0'); R(106 + k * 10, 110, 5, 9, '#fff2b0'); } R(158, 120, 14, 20, '#8a6a4a'); R(163, 70, 4, 12, '#555'); R(167, 70, 10, 6, '#c83a3a');
  // phố ánh đèn bên phải
  R(250, 70, 70, 70, '#4a3a5a'); for (let y = 76; y < 130; y += 12) for (let x = 254; x < 316; x += 12) R(x, y, 7, 7, hash(x, y) > 0.4 ? '#ffd860' : '#7a6a8a');
  R(254, 60, 40, 10, '#e83a6a'); R(256, 62, 36, 6, '#ffb0c8');
  R(0, 140, W, 40, '#5a5a6a'); for (let x = 0; x < W; x += 24) R(x, 158, 12, 2, '#e8e8e8');
  [90, 236].forEach(x => { R(x, 104, 2, 36, '#222'); disc(x + 1, 102, 4, 4, '#ffe890'); });
}
// Đèn trong ảnh Gemini Big Ben / cung điện / phố nhà hát (15/12, khung 320x180): mặt đồng hồ, đèn đường, biển đèn nhà hát
const LIGHTS_DEF = [[83, 61], [48, 119], [95, 127], [201, 118], [210, 103], [254, 66], [267, 99], [224, 100]];
const LIGHTS_FB = Array.from({ length: 10 }, (_, k) => [20 + k * 31, 40 + (k % 3) * 18]);
function thamesBg(p, I) { if (I.thamesBridgeBg) cover(p.g, I.thamesBridgeBg, 0, 0, W, H); else bgDraw(p.g, 'thames', drawThames); }
function landBg(p, I) { if (I.londonLandmarksBg) cover(p.g, I.londonLandmarksBg, 0, 0, W, H); else bgDraw(p.g, 'land', drawLandmarks); }
/* Sóng nước động trên mặt sông */
function waves(g, t, y0) {
  if (reduceMotion) return;
  for (let y = y0 + 4; y < H; y += 7) {
    const sp = 12 + (y - y0) * 0.35, off = (t / (900 - (y - y0) * 4)) * sp % 40;
    for (let x = -40 + off + (y % 14) * 2; x < W; x += 40) { g.fillStyle = `rgba(255,255,255,${0.18 + (y - y0) / 300})`; g.fillRect(x, y, 10 + (y - y0) / 6, 1); }
  }
}

/* --- Xe buýt đỏ, taxi đen, tàu (dự phòng); k = 0 bus, 1 taxi, 2 tube --- */
function drawVehicle(g, k, x, by, h) {
  const s = h / 20, R = (a, b, w, hh, c) => { g.fillStyle = c; g.fillRect(x + a * s, by + b * s, w * s, hh * s); };
  if (k === 0) { R(-16, -20, 32, 18, '#d82a2a'); R(-16, -11, 32, 1, '#a81a1a'); for (let i = 0; i < 4; i++) { R(-13 + i * 7, -18, 5, 5, '#bfe4ff'); R(-13 + i * 7, -9, 5, 5, '#bfe4ff'); } R(12, -9, 4, 6, '#ffe890'); }
  else if (k === 1) { R(-13, -10, 26, 7, '#222'); R(-9, -16, 16, 7, '#222'); R(-7, -15, 5, 5, '#bfe4ff'); R(0, -15, 5, 5, '#bfe4ff'); R(-2, -18, 4, 2, '#f8d040'); R(11, -9, 2, 3, '#ffe890'); }
  else { R(-22, -16, 44, 13, '#e8e8f0'); R(-22, -16, 44, 3, '#d82a2a'); R(-22, -6, 44, 2, '#2a4ad8'); for (let i = 0; i < 5; i++) R(-19 + i * 8, -12, 5, 4, '#5a6a8a'); R(-1, -16, 1, 13, '#999'); }
  g.fillStyle = '#111'; const wy = k === 2 ? -3 : -3; [-10, 10].forEach(a => { g.beginPath(); g.arc(x + a * s, by + wy * s, 2.6 * s, 0, 7); g.fill(); });
}
function vehicleS(g, I, k, x, by, h) {
  const im = I.londonTransportSprite;
  if (im) { const cw = im.naturalWidth / 3, ch = im.naturalHeight, r = h / ch; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, k * cw, 0, cw, ch, x - cw * r / 2, by - ch * r, cw * r, ch * r); g.imageSmoothingEnabled = false; }
  else drawVehicle(g, k, x, by, h);
}
/* --- 3 biểu tượng (dự phòng): vương miện, nhà hát, chợ --- */
function drawIcon(g, k, cx, cy, s) {
  const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(cx + a * s, cy + b * s, w * s, h * s); };
  if (k === 0) { R(-9, -2, 18, 8, '#f8c840'); [-9, -3, 3].forEach(a => R(a, -8, 6, 6, '#f8c840')); R(-8, 0, 16, 4, '#c83a3a'); [-6, 0, 6].forEach(a => R(a - 1, -9, 2, 2, '#5ad0f8')); }
  else if (k === 1) { R(-10, -9, 20, 18, '#a81a2a'); R(-10, -9, 6, 18, '#f8c840'); R(4, -9, 6, 18, '#f8c840'); R(-4, -2, 8, 11, '#ffe890'); R(-10, -10, 20, 2, '#7a1020'); }
  else { R(-10, -4, 20, 12, '#8a5a32'); for (let i = 0; i < 5; i++) R(-11 + i * 4.4, -9, 4.4, 5, i % 2 ? '#fff' : '#3aa85a'); R(-6, 0, 4, 4, '#f8a040'); R(0, 0, 4, 4, '#e83a6a'); R(5, 0, 3, 4, '#5ad0f8'); }
}
function iconS(g, I, k, cx, cy, size) {
  const im = I.londonIconsSprite;
  if (im) { const cw = im.naturalWidth / 3, ch = im.naturalHeight, r = Math.min(size / cw, size / ch); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, k * cw, 0, cw, ch, cx - cw * r / 2, cy - ch * r / 2, cw * r, ch * r); g.imageSmoothingEnabled = false; }
  else drawIcon(g, k, cx, cy, size / 22);
}
function sparkles(g, t, x, y, r, n = 6) {
  if (reduceMotion) return;
  for (let k = 0; k < n; k++) {
    const a = t / 500 + k * (6.283 / n), d = r * (0.6 + 0.4 * Math.sin(t / 300 + k)), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, z = 1 + (Math.sin(t / 150 + k * 2) + 1);
    g.fillStyle = k % 2 ? '#fff6c0' : '#ffffff'; g.fillRect(px - z / 2, py, z, 1); g.fillRect(px, py - z / 2, 1, z);
  }
}
/* Bản đồ tuyến đi làm: ngoại ô → the City → Docklands → West End */
const STOPS = [{ q: 0, en: 'Suburbs', c: '#7ac04a' }, { q: 0.4, en: 'the City', c: '#f8c840' }, { q: 0.7, en: 'Docklands', c: '#5ad0f8' }, { q: 1, en: 'West End', c: '#e83a6a' }];
const LINE = { x0: 26, x1: 294, y: 166 };
function commute(g, I, t, prog, moving) {
  const { x0, x1, y } = LINE, X = q => x0 + (x1 - x0) * q;
  g.fillStyle = 'rgba(8,10,24,.72)'; g.fillRect(0, 112, W, H - 112);
  g.fillStyle = '#4a4a5a'; g.fillRect(0, 134, W, 12); g.fillStyle = '#e8e8e8'; for (let x = (reduceMotion ? 0 : -(t / 20) % 24) * (moving ? 1 : 0); x < W; x += 24) g.fillRect(x, 139, 12, 1.5);   // đường phố
  g.fillStyle = '#888'; g.fillRect(x0, y, x1 - x0, 2); g.fillStyle = '#d82a2a'; g.fillRect(x0, y, (x1 - x0) * prog, 2);                                   // tuyến tàu
  STOPS.forEach(s => { const on = prog >= s.q - 0.001; g.fillStyle = '#fff'; g.beginPath(); g.arc(X(s.q), y + 1, 4, 0, 7); g.fill(); g.fillStyle = on ? s.c : '#555'; g.beginPath(); g.arc(X(s.q), y + 1, 2.6, 0, 7); g.fill(); });
  const bob = moving && !reduceMotion ? Math.sin(t / 60) * 0.4 : 0;
  vehicleS(g, I, 0, X(prog) - 34, 146 + bob, 22);   // xe buýt đỏ
  vehicleS(g, I, 1, X(prog) + 8, 146 - bob, 22);     // taxi đen (ảnh dải 3 ô cùng chiều cao → giữ đúng tỉ lệ thật)
  vehicleS(g, I, 2, X(prog), y - 1 + bob, 22);        // tàu the Tube trên tuyến
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  t1: { who: 'London', v: 'v1', en: 'London, the capital city of England and the United Kingdom, is situated on the River Thames, which [meanders] through the city. It is [renowned] for its numerous bridges.', vi: 'London, thủ đô của nước Anh và Vương quốc Anh, nằm bên sông Thames, dòng sông [uốn khúc] qua thành phố. London [nổi tiếng] với rất nhiều cây cầu.' },
  go: { who: 'London', v: 'n0', en: 'Let’s explore London, a [cosmopolitan capital]!', vi: 'Cùng khám phá London, một [thủ đô quốc tế]!' },
  q1: { who: 'The bridges', v: 'n1', en: 'Which is the [oldest bridge] in London?', vi: 'Cây cầu nào [cổ nhất] London?' },
  w1: { who: 'Gợi ý', v: 'w1', en: 'Not Tower Bridge! The oldest one is [London Bridge], rebuilt in stone in [1217].', vi: 'Không phải Tower Bridge! Cầu cổ nhất là [London Bridge], xây lại bằng đá năm [1217].' },
  a1: { who: 'The bridges', v: 'v2', en: 'Among the bridges, the oldest one is London Bridge, which was originally built of [wood] but [reconstructed] in stone in 1217.', vi: 'Trong các cây cầu, cầu cổ nhất là London Bridge, ban đầu làm bằng [gỗ] nhưng được [xây dựng lại] bằng đá năm 1217.' },
  a2: { who: 'The bridges', v: 'v3', en: 'However, the most [unique] bridge is Tower Bridge, which was designed to [blend in with] the nearby Tower of London.', vi: 'Tuy nhiên, cây cầu [độc đáo] nhất là Tower Bridge, được thiết kế để [hoà hợp với] Tháp London gần đó.' },
  q2: { who: 'Transport', v: 'n2', en: 'Many Londoners live in the [suburbs]. Hold the button to [commute] into the city!', vi: 'Nhiều người London sống ở [vùng ngoại ô]. Nhấn giữ nút để [đi làm] vào thành phố!' },
  a3: { who: 'Transport', v: 'v4', en: 'Due to the high cost of housing near the city centre, many people working in London prefer to live in the [suburbs] and [commute] to work by train or bus. London’s transportation system is well-connected, with various modes of transportation available, including the [red London buses], [black taxi cabs], and the London Underground, commonly known as [‘the Tube’]!', vi: 'Vì nhà ở gần trung tâm rất đắt, nhiều người làm việc ở London thích sống ở [ngoại ô] và [đi làm] bằng tàu hoặc xe buýt. Giao thông London kết nối tốt với nhiều phương tiện: [xe buýt đỏ], [taxi đen] và tàu điện ngầm, thường gọi là [“the Tube”]!' },
  a4: { who: 'The City & West End', v: 'v5', en: 'London is a [thriving] commercial and cultural centre with many financial organisations such as the Bank of England and the London Stock Exchange. They are located in the area called [the City]. Docklands, the former port in east London, has been [redeveloped] as a business centre. The [West End] boasts theatres, cinemas, museums, and stores.', vi: 'London là trung tâm thương mại và văn hoá [phát triển mạnh] với nhiều tổ chức tài chính như Ngân hàng Anh và Sở Giao dịch Chứng khoán London, nằm ở khu [the City]. Docklands, cảng cũ ở phía đông London, đã được [tái phát triển] thành trung tâm kinh doanh. Khu [West End] có nhà hát, rạp chiếu phim, bảo tàng và cửa hàng.' },
  q3: { who: 'Cosmopolitan London', v: 'v6', en: 'London is now a [cosmopolitan], [multicultural] city which has attracted people from around the globe.', vi: 'London giờ là một thành phố [mang tính quốc tế], [đa văn hoá], thu hút người từ khắp nơi trên thế giới.' },
  q3b: { who: 'Cosmopolitan London', v: 'n3', en: 'Unlock the [three highlights] of London!', vi: 'Mở khoá [3 điểm nhấn] của London!' },
  u0: { who: '1. Royal & Big Ben', v: 'v7', en: 'People also take their children to visit [Buckingham Palace], where the royal family lives, and the clock tower, from which [Big Ben] tolls the hour.', vi: 'Mọi người còn đưa con đi thăm [Cung điện Buckingham], nơi gia đình hoàng gia sống, và tháp đồng hồ nơi chuông [Big Ben] điểm giờ.' },
  u1: { who: '2. Bright Lights', v: 'v8', en: 'Although some people from other parts of Britain view it as very noisy and dirty, many others visit London only for the [‘bright lights’] — the theatres round [Shaftesbury Avenue] or the shops of [Oxford Street].', vi: 'Dù một số người ở nơi khác của nước Anh thấy London rất ồn ào và bẩn, nhiều người khác đến London chỉ vì [“ánh đèn rực rỡ”] — các nhà hát quanh [Shaftesbury Avenue] hay cửa hàng trên [Oxford Street].' },
  u2: { who: '3. Youth Vibes', v: 'v9', en: 'Young people, on the other hand, are [lured] to the pubs and comedy clubs of [Covent Garden], live music concerts, and the stalls of [Camden market].', vi: 'Còn giới trẻ thì [bị thu hút] tới các quán rượu, câu lạc bộ hài kịch ở [Covent Garden], các buổi nhạc sống và các quầy hàng ở [chợ Camden].' },
  fin: { who: 'London postcard', v: 'n5', en: 'Great! Here is your [London postcard]. Let’s go to the lesson game!', vi: 'Tuyệt! Đây là [bưu thiếp London] của em. Vào game bài học thôi!' }
};
const plainText = s => s.replace(/[[\]]/g, '');
const SPOTS = [
  { label: '1. ROYAL & BIG BEN', icon: '👑', tag: '👑 Buckingham Palace & Big Ben tolls the hour', sub: 'u0' },
  { label: '2. BRIGHT LIGHTS', icon: '🎭', tag: '🎭 Shaftesbury Avenue theatres & Oxford Street shops', sub: 'u1' },
  { label: '3. YOUTH VIBES', icon: '🎤', tag: '🎤 Covent Garden comedy clubs & Camden Market stalls', sub: 'u2' }
];
const SLOT_XY = [[54, 128], [160, 128], [266, 128]];
const POSTCARD = [
  { icon: '🌉', en: 'River Thames & Bridges', vi: 'London Bridge (cổ nhất, xây lại bằng đá 1217) · Tower Bridge (độc đáo nhất)' },
  { icon: '🏦', en: 'The City & West End', vi: 'the City: tài chính · Docklands: cảng cũ → trung tâm kinh doanh · West End: nhà hát, cửa hàng' },
  { icon: '🚌', en: 'Red Bus · Black Cab · The Tube', vi: 'sống ở ngoại ô, đi làm bằng tàu hoặc xe buýt' },
  { icon: '🏰', en: 'Cosmopolitan Landmarks', vi: 'Buckingham Palace, Big Ben, Covent Garden, Camden Market' }
];

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', prog: 0, holding: false, wrongT: 0, okT: 0, fullT: 0, fade: 0, next: null, open: [] });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [step, setStep] = useState('bridge');   // bridges: bridge → bridgeOk → commute → arrived → done | city: spots → done
  const [locked, setLocked] = useState(false);
  const [wrong, setWrong] = useState('');
  const [pct, setPct] = useState(0);
  const [opened, setOpened] = useState([]);
  const [last, setLast] = useState(-1);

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
    if (scene === 'bridges') { g.okT = 0; g.prog = 0; g.fullT = 0; g.holding = false; setPct(0); setStep('bridge'); setLocked(false); setWrong(''); chain([SUBS.q1]); }
    if (scene === 'city') { g.open = []; setOpened([]); setLast(-1); setStep('spots'); setLocked(true); chain([SUBS.q3, SUBS.q3b], () => setLocked(false)); }
    if (scene === 'finish') { saveProgress({ story: 1 }); Sound.play('done'); later(900, () => Sound.play('bigben')); chain([SUBS.fin]); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, lastT = 0, lastPct = -1, clack = 0;
    const frame = now => {
      const g = G.current, dt = lastT ? Math.min(100, now - lastT) : 16; lastT = now;
      const I = imgsRef.current, S = g.scene, st = cv.dataset.step;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (S === 'bridges' && g.holding && g.prog < 1) {
        g.prog = Math.min(1, g.prog + dt / 5200);
        clack += dt; if (clack > 240) { clack = 0; Sound.play('clack'); }
        const v = Math.floor(g.prog * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.prog);
        if (g.prog >= 1) { g.holding = false; g.fullT = now; Sound.play('tube'); later(500, () => Sound.play('sparkle')); setStep('arrived'); setLocked(true); chain([SUBS.a3, SUBS.a4], () => { setLocked(false); setStep('done'); }); }
      }
      if (g.prog === 0) lastPct = -1;
      const sh = g.wrongT && now - g.wrongT < 400 && !reduceMotion ? Math.round(Math.sin((now - g.wrongT) / 30) * 3) : 0;

      if (S === 'title' || S === 'bridges') {
        ctx.save(); ctx.translate(sh, 0); thamesBg(p, I); ctx.restore();
        waves(ctx, now, waterY(I)); softClouds(ctx, now, [16, 34, 26], 0.35);
        if (S === 'bridges' && g.okT && now - g.okT < 2500) sparkles(ctx, now, 160, 70, 50, 10);
        if (S === 'bridges' && /^(commute|arrived|done)$/.test(st || '')) commute(ctx, I, now, g.prog, g.holding);
      } else if (S === 'city') {
        landBg(p, I);
        const LP = isDef(I.londonLandmarksBg, 'londonLandmarksBg') ? LIGHTS_DEF : LIGHTS_FB;   // ánh đèn lấp lánh đúng chỗ đèn trong ảnh
        if (!reduceMotion) LP.forEach(([x, y], k) => { const q = (now / 900 + k * 0.37) % 1; glow(ctx, x, y, 6 + 3 * Math.sin(q * 6.28), '255,230,140', 0.3); });
        ctx.fillStyle = 'rgba(8,8,24,.45)'; ctx.fillRect(0, 108, W, H - 108);
        SLOT_XY.forEach(([x, y], k) => {
          const on = g.open[k];
          ctx.fillStyle = on ? 'rgba(255,230,120,.95)' : 'rgba(30,24,50,.85)'; ctx.fillRect(x - 22, y - 22, 44, 44);
          ctx.fillStyle = on ? '#b8860b' : '#8a8aa8'; ctx.fillRect(x - 22, y + 20, 44, 2);
          if (on) { const a = Math.min(1, (now - on) / 500); if (a < 1) glow(ctx, x, y, 44, '255,240,150', 0.8 * (1 - a)); iconS(ctx, I, k, x, y - (1 - a) * 6, 36); if (now - on < 2500) sparkles(ctx, now, x, y, 26, 6); }
          else { ctx.globalAlpha = 0.3; iconS(ctx, I, k, x, y, 30); ctx.globalAlpha = 1; ctx.fillStyle = '#ffd040'; ctx.fillRect(x - 4, y - 2, 8, 7); ctx.fillRect(x - 3, y - 7, 1.5, 5); ctx.fillRect(x + 1.5, y - 7, 1.5, 5); ctx.fillRect(x - 3, y - 8, 6, 1.5); }
        });
      } else if (S === 'finish') {
        thamesBg(p, I); waves(ctx, now, waterY(I)); ctx.fillStyle = 'rgba(10,8,20,.45)'; ctx.fillRect(0, 0, W, H);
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
  const pickBridge = ok => {
    touch(); if (locked) return; clearLater();
    if (!ok) { G.current.wrongT = performance.now(); setWrong('TOWER BRIDGE'); Sound.play('wrong'); say(SUBS.w1); return; }
    G.current.okT = performance.now(); setWrong(''); setLocked(true); setStep('bridgeOk'); Sound.play('correct'); later(250, () => Sound.play('sparkle'));
    chain([SUBS.a1, SUBS.a2], () => { setLocked(false); setStep('commute'); Sound.play('tube'); say(SUBS.q2); });
  };
  const unlock = k => {
    touch(); if (locked || opened.includes(k)) return; clearLater();
    G.current.open[k] = performance.now(); Sound.play('unlock'); if (k === 0) later(400, () => Sound.play('bigben'));
    const n = [...opened, k]; setOpened(n); setLast(k); setLocked(true);
    chain([SUBS[SPOTS[k].sub]], () => { setLocked(false); if (n.length === 3) setStep('done'); });
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-red-800 text-white shadow-[inset_-3px_-3px_0_#450a0a,inset_3px_3px_0_#f87171,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const stopOn = q => (step === 'commute' ? pct / 100 : 1) >= q;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} data-step={step} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: khám phá London — cầu, giao thông và thành phố đa văn hoá" />
        {scene === 'title' && <div className="absolute left-[16%] right-[16%] top-[6%] bg-black/65 border-4 border-red-500 px-2 py-1 text-center pointer-events-none font-pixel leading-none" data-title>
          <p className="text-white drop-shadow-[2px_2px_0_#b91c1c]" style={{ fontSize: 'min(4.8vw, 38px)' }}>LONDON</p>
          <p className="text-yellow-300" style={{ fontSize: 'min(3.4vw, 26px)' }}>COSMOPOLITAN CAPITAL</p>
          <p className="text-sky-100 mt-1" style={{ fontSize: 'min(2.4vw, 17px)' }} lang="en">🌉 River Thames · 🚌 Red buses · 🎭 Bright lights</p>
        </div>}
        {scene === 'bridges' && step === 'bridge' && <p className={`${okTag} left-[3%] top-[4%] bg-white`} data-ask style={{ fontSize: 'min(3vw, 21px)' }} lang="en">🌉 Which bridge is the OLDEST? (rebuilt in stone in 1217)</p>}
        {scene === 'bridges' && step === 'bridgeOk' && <div className="absolute left-[3%] right-[3%] top-[4%] flex flex-col gap-1 items-start pointer-events-none" data-tag="bridge">
          <p className={okTag.replace('absolute ', '')} style={{ fontSize: 'min(3vw, 21px)' }} lang="en">✅ London Bridge: oldest — wood → stone (1217)</p>
          <p className={okTag.replace('absolute ', '').replace('bg-yellow-300', 'bg-sky-200 text-sky-950')} style={{ fontSize: 'min(3vw, 21px)' }} lang="en">⭐ Tower Bridge is the most unique — blends in with the Tower of London!</p>
        </div>}
        {scene === 'bridges' && /^(commute|arrived|done)$/.test(step) && <div className="absolute inset-x-0 pointer-events-none font-pixel" style={{ top: '64%' }} data-stops>
          {STOPS.map(s => <span key={s.en} className={`absolute -translate-x-1/2 px-1 border-2 leading-none ${stopOn(s.q) ? 'bg-yellow-300 text-amber-950 border-black' : 'bg-slate-800 text-slate-300 border-slate-500'}`} data-stop={s.en} data-on={stopOn(s.q) ? 1 : 0}
            style={{ left: (LINE.x0 + (LINE.x1 - LINE.x0) * s.q) / W * 100 + '%', fontSize: 'min(2.3vw, 16px)' }} lang="en">{s.en}</span>)}
        </div>}
        {scene === 'bridges' && /^(commute|arrived|done)$/.test(step) && <p className="absolute font-pixel text-white bg-black/70 border-2 border-white px-1 pointer-events-none leading-none" data-trip={step === 'commute' ? pct : 100} style={{ right: '3%', top: '4%', fontSize: 'min(2.4vw, 17px)' }} lang="en">🚇 THE TUBE · {step === 'commute' ? pct : 100}%</p>}
        {scene === 'bridges' && (step === 'arrived' || step === 'done') && <p className={`${okTag} left-[3%] top-[4%] max-w-[70%]`} data-tag="transport" style={{ fontSize: 'min(3vw, 21px)' }} lang="en">🚌 Red buses · 🚕 Black taxi cabs · 🚇 ‘the Tube’</p>}
        {scene === 'city' && last >= 0 && <p className={`${okTag} left-[3%] top-[4%] max-w-[94%]`} data-tag={'spot' + last} style={{ fontSize: 'min(3vw, 21px)' }} lang="en">{SPOTS[last].tag}</p>}
        {scene === 'city' && <div className="absolute inset-x-0 pointer-events-none font-pixel" style={{ top: '86%' }}>
          {SPOTS.map((s, k) => <span key={k} className={`absolute -translate-x-1/2 px-1 leading-none whitespace-nowrap ${opened.includes(k) ? 'bg-yellow-300 text-amber-950' : 'bg-black/70 text-white'}`} style={{ left: SLOT_XY[k][0] / W * 100 + '%', fontSize: 'min(2.2vw, 15px)' }}>{s.label}</span>)}
        </div>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[4%] top-[5%] bg-[#fffaf0] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-2 py-1 pointer-events-none font-pixel" data-board
            style={{ backgroundImage: 'repeating-linear-gradient(45deg,#c8102e 0 8px,#fffaf0 8px 16px,#1d3a8a 16px 24px,#fffaf0 24px 32px)', padding: 6 }}>
            <div className="bg-[#fffaf0] px-2 py-1">
              <p className="text-center leading-none text-red-700" style={{ fontSize: 'min(3.8vw, 28px)' }}>📮 GREETINGS FROM LONDON</p>
              <ul className="grid grid-cols-2 gap-x-2 gap-y-[0.5vw] sm:gap-y-1 mt-1" style={{ fontSize: 'min(2.4vw, 17px)' }}>
                {POSTCARD.map(it => <li key={it.en} className="leading-tight text-slate-900 border-l-4 border-yellow-400 pl-1">{it.icon} <b lang="en">{it.en}</b><br /><span className="text-slate-600">{it.vi}</span></li>)}
              </ul>
            </div>
          </div>)}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-red-300 leading-none mb-1 flex-1">{sub.who}</p>
          {sub.v && <button type="button" onClick={() => { touch(); Sound.voice(sub.v, plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>}
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-red-100 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => { Sound.play('bigben'); go('bridges'); })}>EXPLORE LONDON 🇬🇧</button>}
          {scene === 'bridges' && step === 'bridge' && !locked && [['LONDON BRIDGE (1217)', true], ['TOWER BRIDGE', false]].map(([label, ok]) =>
            <button key={label} className={`${plain} ${wrong === label ? 'ring-4 ring-rose-400' : ''}`} data-ok={ok ? 1 : 0} onClick={() => pickBridge(ok)}>{label}</button>)}
          {scene === 'bridges' && step === 'commute' && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để đi tàu the Tube vào trung tâm">
              <span className="relative">HOLD TO COMMUTE ON THE TUBE 🚇 · {pct}%</span>
            </button>)}
          {scene === 'bridges' && step === 'done' && <button className={gold} onClick={click(() => go('city'))}>TO THE CITY LIGHTS ✨ ▶</button>}
          {scene === 'city' && step === 'spots' && SPOTS.map((s, k) => <button key={k} className={opened.includes(k) ? `${btn} bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]` : plain} disabled={locked || opened.includes(k)} aria-pressed={opened.includes(k)}
            data-spot={k} onClick={() => unlock(k)}>{opened.includes(k) ? '✓' : '🔒'} {s.label}</button>)}
          {scene === 'city' && step === 'done' && <button className={gold} onClick={click(() => go('finish'))}>FINISH ▶</button>}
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


/* ========================= PHẦN 2: CHUYÊN GIA KHÁM PHÁ LONDON 16-BIT ========================= */
// Nguyên văn bài đọc, mỗi dòng một câu (câu chứa bằng chứng được tô vàng). Dòng 0 là tiêu đề (Claude đặt, bài gốc không có tiêu đề).
// Đoạn 1 = dòng 1–4; đoạn 2 = dòng 5–10; đoạn 3 = dòng 11–14.
const SENTENCES = DECK ? DECK.sentences : [
  'London',
  'London, the capital city of England and the United Kingdom, is situated on the River Thames, which meanders through the city.',
  'It is renowned for its numerous bridges.',
  'Among the bridges, the oldest one is London Bridge, which was originally built of wood but reconstructed in stone in 1217.',
  'However, the most unique bridge is Tower Bridge, which was designed to blend in with the nearby Tower of London.',
  'London is a thriving commercial and cultural centre with many significant financial organisations such as the Bank of England and the London Stock Exchange.',
  'They are located in the area called the City.',
  'Docklands, the former port in east London, has been redeveloped as a business centre.',
  'The West End boasts theatres, cinemas, museums, and stores.',
  'Due to the high cost of housing near the city centre, many people working in London prefer to live in the suburbs and commute to work by train or bus.',
  'London’s transportation system is well-connected, with various modes of transportation available, including the red London buses, black taxi cabs, and the London Underground, commonly known as ‘the Tube’!',
  'London is now a cosmopolitan, multicultural city which has attracted people from around the globe.',
  'Although some people from other parts of Britain view it as very noisy and dirty, many others visit London only for the ‘bright lights’ - the theatres round Shaftesbury Avenue or the shops of Oxford Street.',
  'People also take their children to visit Buckingham Palace, where the royal family lives, and the clock tower, from which Big Ben tolls the hour.',
  'Young people, on the other hand, are lured to the pubs and comedy clubs of Covent Garden, live music concerts, and the stalls of Camden market.'
];
const PARAS = [[1, 2, 3, 4], [5, 6, 7, 8, 9, 10], [11, 12, 13, 14]];
const VOCAB = DECK ? DECK.vocab : {
  'meanders': { type: 'v. (meander)', vi: 'uốn khúc, chảy quanh co' },
  'renowned': { type: 'adj.', vi: 'nổi tiếng, có tiếng' },
  'reconstructed': { type: 'V-ed (reconstruct)', vi: 'được xây dựng lại' },
  'thriving': { type: 'adj.', vi: 'phát triển mạnh, thịnh vượng' },
  'redeveloped': { type: 'V-ed (redevelop)', vi: 'được tái phát triển, quy hoạch lại' },
  'suburbs': { type: 'n. (số nhiều)', vi: 'vùng ngoại ô' },
  'commute': { type: 'v.', vi: 'đi lại hằng ngày (từ nhà đến nơi làm việc)' },
  'cosmopolitan': { type: 'adj.', vi: 'mang tính quốc tế, có người từ khắp nơi' },
  'multicultural': { type: 'adj.', vi: 'đa văn hoá' },
  'lured': { type: 'V-ed (lure)', vi: 'bị thu hút, bị lôi cuốn' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(meanders|renowned|reconstructed|thriving|redeveloped|suburbs|commute|cosmopolitan|multicultural|lured)\b/gi;
const OPT4 = ['1217', 'the City', 'the Tube', 'Buckingham Palace'];
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'London Bridge was originally built of stone.', answer: 'False', ev: 3,
    explain: 'Sai. London Bridge ban đầu làm bằng **gỗ** (wood), rồi mới được **xây dựng lại** (reconstructed) bằng đá năm 1217.' },
  { type: 'tf', q: 'Many people working in London live in the suburbs because housing near the city centre is expensive.', answer: 'True', ev: 9,
    explain: 'Đúng. Vì nhà ở gần trung tâm rất đắt, nhiều người thích sống ở **vùng ngoại ô** (suburbs) và **đi làm** (commute) bằng tàu hoặc xe buýt.' },
  { type: 'gap', q: 'London Bridge was reconstructed in stone in ____.', options: OPT4, answer: '1217', ev: 3,
    explain: 'Cây cầu cổ nhất London được **xây lại bằng đá năm 1217**.' },
  { type: 'gap', q: 'The Bank of England and the London Stock Exchange are located in the area called ____.', options: OPT4, answer: 'the City', ev: [5, 6],
    explain: 'Các tổ chức tài chính lớn như Ngân hàng Anh và Sở Giao dịch Chứng khoán nằm ở khu **the City**.' },
  { type: 'mc', q: 'What was Docklands in the past?', options: [
      'A port in east London.',
      'A royal palace.',
      'A shopping street in the West End.',
      'A market for young people.'],
    answer: 'A port in east London.', ev: 7,
    explain: 'Docklands là **cảng cũ ở phía đông London** (the former port in east London), nay đã được **tái phát triển** (redeveloped) thành trung tâm kinh doanh.' },
  { type: 'mc', q: 'Which places are young people lured to?', options: [
      'The pubs and comedy clubs of Covent Garden and the stalls of Camden market.',
      'Buckingham Palace and the clock tower of Big Ben.',
      'The Bank of England and the London Stock Exchange.',
      'The quiet suburbs outside London.'],
    answer: 'The pubs and comedy clubs of Covent Garden and the stalls of Camden market.', ev: 14,
    explain: 'Giới trẻ **bị thu hút** (lured) tới các quán rượu, câu lạc bộ hài kịch ở **Covent Garden**, các buổi nhạc sống và quầy hàng ở **chợ Camden**.' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "London is situated on the River Thames.", answer: "True", ev: 1,
    explain: "Đúng. Luân Đôn nằm **bên sông Thames** (situated on the River Thames)." },
  { type: 'tf', q: "London Bridge is the oldest of London's bridges.", answer: "True", ev: 3,
    explain: "Đúng. **London Bridge** là cây cầu **lâu đời nhất** (the oldest one)." },
  { type: 'tf', q: "Tower Bridge was designed to look very different from the Tower of London.", answer: "False", ev: 4,
    explain: "Sai. Cầu được thiết kế để **hài hoà** (blend in) với Tháp Luân Đôn gần đó." },
  { type: 'tf', q: "All people in Britain think that London is clean and quiet.", answer: "False", ev: 12,
    explain: "Sai. Một số người thấy Luân Đôn rất **ồn ào và bẩn** (noisy and dirty)." },
  { type: 'gap', q: "The London Underground is commonly known as ____.", options: OPT4, answer: "the Tube", ev: 10,
    explain: "Tàu điện ngầm Luân Đôn thường được gọi là **the Tube**." },
  { type: 'gap', q: "The royal family lives in ____.", options: OPT4, answer: "Buckingham Palace", ev: 13,
    explain: "Hoàng gia sống ở **cung điện Buckingham**." },
  { type: 'gap', q: "The West End boasts theatres, cinemas, ____, and stores.", options: ["museums", "farms", "factories", "beaches"], answer: "museums", ev: 8,
    explain: "West End có nhà hát, rạp phim, **bảo tàng** (museums) và cửa hàng." },
  { type: 'gap', q: "Many people live in the suburbs and ____ to work by train or bus.", options: ["commute", "sail", "refuse", "forget"], answer: "commute", ev: 9,
    explain: "**Commute** = **đi làm hằng ngày** từ nhà đến chỗ làm." },
  { type: 'mc', q: "What is Docklands now?", options: ["A business centre", "A royal palace", "A comedy club", "A fishing village"], answer: "A business centre", ev: 7,
    explain: "Docklands đã được xây lại thành **trung tâm kinh doanh** (a business centre)." },
  { type: 'mc', q: "Which bridge is the most unique in London?", options: ["Tower Bridge", "London Bridge", "The Tube", "Shaftesbury Bridge"], answer: "Tower Bridge", ev: 4,
    explain: "**Tower Bridge** là cây cầu độc đáo nhất (the most unique bridge)." },
  { type: 'mc', q: "Why do many people working in London prefer to live in the suburbs?", options: ["Because housing near the city centre is expensive", "Because there are no buses in the city centre", "Because the suburbs have more theatres", "Because their offices are in the suburbs"], answer: "Because housing near the city centre is expensive", ev: 9,
    explain: "Vì **giá nhà gần trung tâm cao** (the high cost of housing)." },
  { type: 'mc', q: "What do many people visit Oxford Street for?", options: ["Its shops", "Its bridges", "Its royal palace", "Its port"], answer: "Its shops", ev: 12,
    explain: "Nhiều người đến phố Oxford để **mua sắm** (the shops of Oxford Street)." }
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
      <h3 className="font-pixel text-3xl text-red-800 text-center leading-none mb-2">🇬🇧 {L(0)}</h3>
      {PARAS.map((ps, k) => <p key={k} data-para={k + 1} className={`indent-6 ${k ? 'mt-3' : ''}`}>{ps.map(i => <React.Fragment key={i}>{L(i)} </React.Fragment>)}</p>)}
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
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · London"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🇬🇧 CHUYÊN GIA KHÁM PHÁ LONDON 16-BIT</h2>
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã trở thành Chuyên gia khám phá London.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">LONDON - COSMOPOLITAN CAPITAL</h1>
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
