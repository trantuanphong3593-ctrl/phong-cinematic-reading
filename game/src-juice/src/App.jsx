/* =====================================================================
   JUNGLE JUICE BAR - GREEN BLAST — Bài 35, Lớp 7 · Unit 5 (Food and drink) · Reading (Workbook): tờ rơi quảng cáo
   Phần 1: Intro canvas 320x180 (4 cảnh): quầy nước ngoài trời, mây trôi, ly Green Blast → chọn chất tạo ngọt (mật ong) + giữ nút xay
     4 nguyên liệu bay vào máy xay → chọn giá học sinh (tiếng máy tính tiền) mở bảng ưu đãi mua 2 tặng 1 → thẻ thông tin quán.
     Giọng AI Kokoro: tờ rơi bm_george, câu hướng dẫn af_heart (tools/gen-juice.py).
   Phần 2: Game bài học "Nhân viên pha chế Jungle Juice Bar" (Tailwind, 2 cột): tờ rơi kiểu poster retro, 6 câu hỏi, nút Nghe cả bài.
     Phần 3: Luyện tập (Practice.jsx).
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (12/2026, tools/gen-juice-img.py); máy xay là ảnh riêng (SPR), nước trong cối vẽ bằng code.
     Canvas vẽ gấp đôi (K = 2). Ô ảnh nào giáo viên xoá / tải lỗi thì vẫn dùng tranh pixel tự vẽ.
   Âm thanh retro tự tạo bằng Web Audio (máy xay sinh tố 8-bit, đá rơi lách tách, máy tính tiền, bấm nút, đúng/sai, nhạc chiến thắng). Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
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
import IMG_BAR from './img/bar.webp';
import IMG_COUNTER from './img/counter.webp';
import IMG_GLASS from './img/glass.png';
import IMG_TRAY from './img/tray.png';
import IMG_BLENDER from './img/blender.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/glass.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  juiceBarBg: IMG_BAR,             // quầy Jungle Juice Bar ngoài trời: mái lá, tre, biển gỗ trống (16:9) — ảnh Gemini 16-bit
  blenderCounterBg: IMG_COUNTER,   // quầy pha chế bên trong, giữa mặt quầy để trống cho máy xay (16:9)
  greenBlastSprite: IMG_GLASS,     // ly nước ép Green Blast — PNG tách nền
  ingredientsSprite: IMG_TRAY      // khay nguyên liệu: rau chân vịt, táo xanh, chanh, bạc hà, mật ong — PNG tách nền
};
/* Ảnh Gemini dùng riêng trong game (không nằm trong modal ảnh) */
const SPR = {};
Object.entries({ blender: IMG_BLENDER })
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  juiceBarBg: { name: 'Quầy Jungle Juice Bar ngoài trời', hint: 'Ảnh ngang 16:9 (vd 640x360); biển hiệu trống ở giữa phía trên' },
  blenderCounterBg: { name: 'Quầy pha chế bên trong', hint: 'Ảnh ngang 16:9; mặt quầy ở 1/5 dưới, giữa quầy để trống' },
  greenBlastSprite: { name: 'Ly nước ép Green Blast (tách nền)', hint: 'PNG nền trong suốt' },
  ingredientsSprite: { name: 'Khay nguyên liệu (tách nền)', hint: 'PNG nền trong suốt: rau chân vịt, táo xanh, chanh, bạc hà, mật ong' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-35';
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

/* ========================= TRANH PIXEL BÀI 35 ========================= */
/* Vẽ một lần vào canvas phụ 320x180 rồi dùng lại */
const CACHE = {};
function cached(key, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const q = c.getContext('2d'); q.imageSmoothingEnabled = false; fn(pen(q)); return (CACHE[key] = c);
}
const COUNTER_Y = 124;                               // mặt quầy pha chế (ảnh quầy bên trong)
const BLENDER = { x: 160, by: 144, h: 84 };          // máy xay đặt giữa quầy
const TRAY = { x: 66, by: 145, h: 36 };              // khay nguyên liệu bên trái
const JAR = { l: 0.17, r: 0.7, t: 0.13, b: 0.5 };    // lòng cối xay (tỉ lệ trên sprite máy xay)
const ING = [
  { en: 'Fresh spinach', vi: 'rau chân vịt tươi', c: '#2f8a3a', at: 0.05 },
  { en: 'Green apples', vi: 'táo xanh', c: '#8ad04a', at: 0.25 },
  { en: 'Lime juice', vi: 'nước cốt chanh', c: '#c8e85a', at: 0.45 },
  { en: 'A hint of mint', vi: 'một chút bạc hà', c: '#5ad8a0', at: 0.65 }
];

/* --- Quầy nước ngoài trời (dự phòng khi không có ảnh) --- */
function drawBar(p) {
  const { R, disc } = p;
  p.sky(0, 120, '#6fb4ea', '#dff1ff');
  R(0, 30, 50, 110, '#c87a5a'); R(250, 40, 70, 100, '#d8a070'); for (let y = 44; y < 130; y += 18) { R(6, y, 12, 10, '#7ab8d8'); R(262, y, 12, 10, '#7ab8d8'); R(290, y, 12, 10, '#7ab8d8'); }
  R(0, 140, W, 40, '#b8aa98'); for (let y = 144; y < 180; y += 8) for (let x = (y % 16 ? 0 : 6); x < W; x += 12) R(x, y, 10, 5, '#c8bcaa');
  R(40, 70, 170, 70, '#c8a050'); for (let x = 42; x < 210; x += 7) R(x, 70, 2, 70, '#a88030');
  for (let y = 0; y < 22; y++) R(30 + y * 0.4, 50 + y, 190 - y * 0.8, 1, y % 3 ? '#d8b860' : '#b89440');
  R(112, 28, 74, 26, '#8a5a30'); R(114, 30, 70, 22, '#a8703a');
  R(40, 112, 170, 6, '#a87a30'); [60, 84, 120, 150, 180].forEach((x, i) => disc(x, 108, 6, 4, ['#ffd040', '#ff8a20', '#e8504a', '#8ad04a', '#ffd040'][i]));
  [24, 228].forEach(x => { disc(x, 128, 14, 12, '#2f8a3a'); R(x - 6, 128, 12, 12, '#b8603a'); });
}
function barBg(p, I) {
  if (I.juiceBarBg) cover(p.g, I.juiceBarBg, 0, 0, W, H);
  else p.g.drawImage(cached('bar', drawBar), 0, 0);
}
/* --- Quầy pha chế bên trong (dự phòng) --- */
function drawCounter(p) {
  const { R, disc } = p;
  R(0, 0, W, COUNTER_Y, '#e8d4a0'); for (let x = 0; x < W; x += 9) R(x, 0, 2, COUNTER_Y, '#d8bc80');
  [30, 66].forEach(y => { R(10, y, 300, 4, '#8a5a30'); for (let x = 20; x < 300; x += 24) { R(x, y - 12, 10, 12, ['#ff8a20', '#8ad04a', '#ffd040', '#e8504a'][(x / 24 | 0) % 4]); R(x, y - 14, 10, 2, '#fff'); } });
  [40, 280].forEach(x => { disc(x, 96, 16, 12, '#2f8a3a'); R(x - 7, 100, 14, 22, '#b8603a'); });
  R(0, COUNTER_Y, W, 56, '#b88a40'); R(0, COUNTER_Y, W, 5, '#d8aa58'); for (let x = 0; x < W; x += 8) R(x, COUNTER_Y + 6, 3, 50, '#a07830');
}
function counterBg(p, I) {
  if (I.blenderCounterBg) cover(p.g, I.blenderCounterBg, 0, 0, W, H);
  else p.g.drawImage(cached('counter', drawCounter), 0, 0);
}
/* --- Ly Green Blast, khay nguyên liệu, máy xay (dự phòng) --- */
function drawGlass(g, cx, by, h) {
  const s = h / 40; g.save(); g.translate(cx, by); g.scale(s, s);
  const R = (x, y, w, hh, c) => { g.fillStyle = c; g.fillRect(x, y, w, hh); };
  R(-8, -34, 16, 32, '#dff4ff'); R(-7, -30, 14, 28, '#4ab84a'); R(-7, -30, 14, 3, '#9ae86a'); R(-6, -26, 2, 20, '#7ad86a');
  R(-9, -2, 18, 2, '#c8e0f0'); R(2, -42, 2, 14, '#ff5a8a'); R(4, -42, 4, 2, '#ff5a8a');
  g.fillStyle = '#c8e85a'; g.beginPath(); g.arc(-8, -33, 5, 0, 7); g.fill(); g.fillStyle = '#eaffb0'; g.fillRect(-9, -34, 2, 2);
  R(-3, -36, 4, 3, '#3ac88a'); R(0, -38, 3, 3, '#2fa86a');
  g.restore();
}
function drawTray(g, cx, by, h) {
  const s = h / 34; g.save(); g.translate(cx, by); g.scale(s, s);
  const R = (x, y, w, hh, c) => { g.fillStyle = c; g.fillRect(x, y, w, hh); }, D = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  R(-34, -4, 68, 4, '#8a5a30');
  [[-26, -10], [-20, -13], [-14, -9]].forEach(([x, y]) => { g.fillStyle = '#2f8a3a'; g.beginPath(); g.ellipse(x, y, 6, 4, -0.4, 0, 7); g.fill(); });
  D(-2, -10, 6, '#8ad04a'); D(8, -9, 5, '#7ac03a'); R(-2, -17, 1, 3, '#5a3a1a');
  D(18, -8, 4, '#c8e85a'); D(24, -8, 4, '#b8d84a');
  R(-10, -6, 4, 2, '#5ad8a0'); R(-7, -8, 4, 2, '#3ac88a');
  R(26, -24, 9, 20, '#ffc030'); R(26, -26, 9, 3, '#8a5a30'); R(28, -18, 5, 4, '#fff2b0');
  g.restore();
}
function drawBlender(g, cx, by, h) {
  const s = h / 82; g.save(); g.translate(cx, by); g.scale(s, s);
  const R = (x, y, w, hh, c) => { g.fillStyle = c; g.fillRect(x, y, w, hh); };
  R(-18, -26, 36, 26, '#d84a3a'); R(-18, -26, 36, 4, '#f06a5a'); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -13, 5, 0, 7); g.fill(); g.fillStyle = '#d84a3a'; g.fillRect(-1, -17, 2, 4);
  g.globalAlpha = 0.45; R(-15, -76, 30, 50, '#dff4ff'); g.globalAlpha = 1; R(-15, -76, 2, 50, '#ffffff'); R(13, -76, 2, 50, '#b8d8e8'); R(-17, -80, 34, 5, '#3a3a4a'); R(15, -66, 8, 3, '#b8d8e8'); R(21, -66, 3, 26, '#b8d8e8');
  g.restore();
}
function glassS(p, I, cx, by, h, rot = 0) { if (I.greenBlastSprite) sprite(p.g, I.greenBlastSprite, cx, by, h, 1, rot); else { p.g.save(); p.g.translate(cx, by); p.g.rotate(rot); drawGlass(p.g, 0, 0, h); p.g.restore(); } }
function trayS(p, I) { if (I.ingredientsSprite) sprite(p.g, I.ingredientsSprite, TRAY.x, TRAY.by, TRAY.h); else drawTray(p.g, TRAY.x, TRAY.by, TRAY.h); }
function blenderRect() {   // lòng cối (khung logic) theo sprite máy xay đang dùng
  const im = ready('blender') ? SPR.blender : null, h = BLENDER.h, w = im ? im.naturalWidth * h / im.naturalHeight : 34 * h / 82;
  if (!im) { const s = h / 82; return { x0: BLENDER.x - 15 * s, x1: BLENDER.x + 15 * s, y0: BLENDER.by - 76 * s, y1: BLENDER.by - 26 * s }; }
  const x0 = BLENDER.x - w / 2; return { x0: x0 + JAR.l * w, x1: x0 + JAR.r * w, y0: BLENDER.by - h + JAR.t * h, y1: BLENDER.by - h + JAR.b * h };
}
function blender(p, t, spin, fill, honey) {   // spin: 0..1 đang xay; fill: 0..1 mức nước; honey: có mật ong
  const g = p.g, sh = spin && !reduceMotion ? Math.round(Math.sin(t / 25) * spin) : 0, r = blenderRect();
  g.save(); g.translate(sh, 0);
  if (ready('blender')) sprite(g, SPR.blender, BLENDER.x, BLENDER.by, BLENDER.h); else drawBlender(g, BLENDER.x, BLENDER.by, BLENDER.h);
  const top = r.y1 - (r.y1 - r.y0) * (honey ? 0.06 : 0) - (r.y1 - r.y0) * 0.8 * fill;
  if (honey && fill <= 0) { g.fillStyle = 'rgba(255,190,40,.85)'; g.fillRect(Math.round(r.x0 + 1), Math.round(r.y1 - (r.y1 - r.y0) * 0.06), Math.round(r.x1 - r.x0 - 2), Math.ceil((r.y1 - r.y0) * 0.06)); }
  if (fill > 0) {
    g.save(); g.beginPath(); g.rect(r.x0 + 1, top, r.x1 - r.x0 - 2, r.y1 - top); g.clip();
    g.fillStyle = 'rgba(70,170,60,.88)'; g.fillRect(r.x0, top, r.x1 - r.x0, r.y1 - top);
    for (let k = 0; k < 14; k++) {   // vệt xoáy
      const a = t / (spin ? 90 : 900) + k * 0.9, x = (r.x0 + r.x1) / 2 + Math.cos(a) * (r.x1 - r.x0) * 0.35, y = top + 2 + ((k * 7 + (spin ? t / 30 : 0)) % Math.max(4, r.y1 - top - 2));
      g.fillStyle = k % 3 ? 'rgba(160,230,110,.8)' : 'rgba(40,120,40,.8)'; g.fillRect(Math.round(x), Math.round(y), 3, 1);
    }
    g.restore();
  }
  g.restore();
}
function ingIcon(g, k, x, y) {
  const c = ING[k].c; g.fillStyle = c;
  if (k === 0) { g.beginPath(); g.ellipse(x, y, 5, 3, -0.5, 0, 7); g.fill(); g.fillStyle = '#1a5a2a'; g.fillRect(x - 3, y, 6, 1); }
  else if (k === 1) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.fillStyle = '#5a3a1a'; g.fillRect(x, y - 6, 1, 3); }
  else if (k === 2) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.fillStyle = '#eaffb0'; g.fillRect(x - 2, y - 1, 4, 2); }
  else { g.fillRect(x - 3, y - 2, 3, 2); g.fillRect(x, y - 4, 3, 2); g.fillRect(x - 1, y, 3, 2); }
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  t1: { who: 'Jungle Juice Bar', v: 'v1', en: 'Taste the summer with the GREEN BLAST! Are you tired of the [summer heat]? Do you need [energy] for your exams? Try the Green Blast! It is healthy, delicious, and [100% natural].', vi: 'Nếm vị mùa hè cùng GREEN BLAST! Bạn mệt mỏi vì [cái nóng mùa hè]? Bạn cần [năng lượng] cho kỳ thi? Hãy thử Green Blast! Nó tốt cho sức khoẻ, ngon và [tự nhiên 100%].' },
  go: { who: 'Jungle Juice Bar', v: 'n0', en: "Welcome to Jungle Juice Bar! Let's open the juice bar!", vi: 'Chào mừng đến Jungle Juice Bar! Cùng mở quầy nước nào!' },
  mk: { who: 'Pha chế', v: 'v2', en: 'What is it made from? We have mixed fresh [spinach], green apples, [lime juice], and [a hint of mint]. [No sugar added]! [Sweetened] with natural honey.', vi: 'Nó được làm từ gì? Chúng tôi trộn [rau chân vịt] tươi, táo xanh, [nước cốt chanh] và [một chút bạc hà]. [Không thêm đường]! [Được làm ngọt] bằng mật ong tự nhiên.' },
  ask1: { who: 'Pha chế', v: 'n1', en: 'What makes the Green Blast sweet? Choose the right answer!', vi: 'Thứ gì làm Green Blast ngọt? Chọn đáp án đúng nhé!' },
  no1: { who: 'Gợi ý', v: 'n2', en: 'Not [white sugar]! The Green Blast has [no sugar added].', vi: 'Không phải [đường trắng]! Green Blast [không thêm đường].' },
  hold: { who: 'Pha chế', v: 'n3', en: 'Hold the button to [blend] the Green Blast!', vi: 'Nhấn giữ nút để [xay] Green Blast!' },
  of: { who: 'Special Offer', v: 'v3', en: 'Special Offer! [Regular Price]: 35,000 VND. [Student Price]: 25,000 VND. Show your [student ID card]!', vi: 'Ưu đãi đặc biệt! [Giá thường]: 35.000 đồng. [Giá học sinh]: 25.000 đồng. Hãy đưa [thẻ học sinh]!' },
  ask2: { who: 'Special Offer', v: 'n4', en: 'You have a [student ID card]. Which price do you pay?', vi: 'Em có [thẻ học sinh]. Em trả giá nào?' },
  no2: { who: 'Gợi ý', v: 'n5', en: 'That is the [regular price]. Show your student ID card!', vi: 'Đó là [giá thường]. Hãy đưa thẻ học sinh ra!' },
  ok2: { who: 'Special Offer', v: 'n6', en: 'Great! You get the [student price]. Here is the special offer!', vi: 'Tuyệt! Em được [giá học sinh]. Đây là ưu đãi đặc biệt!' },
  sat: { who: 'Special Offer', v: 'v4', en: '[Buy 2, get 1 free] on [Saturday mornings] (8:00 a.m. – 11:00 a.m.).', vi: '[Mua 2 tặng 1] vào [sáng thứ Bảy] (8:00 – 11:00).' },
  vis: { who: 'Visit us', v: 'v5', en: 'Visit us: 10 Le Loi Street ([opposite] the City Cinema). Open daily: 7:00 a.m. – 9:00 p.m. Come and feel the [freshness]!', vi: 'Hãy ghé quán: số 10 đường Lê Lợi ([đối diện] rạp City Cinema). Mở cửa hằng ngày: 7:00 – 21:00. Hãy đến và cảm nhận [sự tươi mát]!' }
};
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', step: 'sweet', prog: 0, holding: false, honeyT: 0, doneT: 0, payT: 0, shake: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [step, setStep] = useState('sweet');
  const [sub, setSub] = useState(SUBS.t1);
  const [pct, setPct] = useState(0);
  const [added, setAdded] = useState(0);
  const [honey, setHoney] = useState(false);
  const [ready2, setReady2] = useState(false);
  const [paid, setPaid] = useState(false);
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
    if (scene === 'title') chain([SUBS.t1, SUBS.go]);
    if (scene === 'blend') { g.step = 'sweet'; g.prog = 0; g.holding = false; g.honeyT = 0; g.doneT = 0; setStep('sweet'); setPct(0); setAdded(0); setHoney(false); setReady2(false); setWrong(''); chain([SUBS.mk, SUBS.ask1]); }
    if (scene === 'deal') { g.payT = 0; setPaid(false); setWrong(''); chain([SUBS.of, SUBS.ask2]); }
    if (scene === 'finish') { say(SUBS.vis); saveProgress({ story: 1 }); Sound.play('fanfare'); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); Sound.stopLoop(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, buzz = 0, nAdded = 0;
    const flying = [];
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (g.scene === 'blend' && g.step === 'mix' && g.holding && g.prog < 1) {
        g.prog = Math.min(1, g.prog + dt / 6500);
        while (nAdded < 4 && g.prog >= ING[nAdded].at) { flying.push({ k: nAdded, t0: now }); nAdded++; setAdded(nAdded); Sound.play('plop'); }
        if (g.prog > 0.7) { buzz += dt; if (buzz > 140) { buzz = 0; Sound.play('blend'); } }
        const v = Math.floor(g.prog * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.prog);
        if (g.prog >= 1) { g.holding = false; g.doneT = now; Sound.play('ice'); later(500, () => Sound.play('fanfare')); setReady2(true); }
      }
      if (g.prog === 0) { lastPct = -1; nAdded = 0; flying.length = 0; }

      if (g.scene === 'title') {
        barBg(p, I); softClouds(ctx, now, [14, 30, 22], 0.35);
        const bob = reduceMotion ? 0 : Math.sin(now / 500) * 2;
        glow(ctx, 270, 128, 40, '170,255,140', 0.35);
        glassS(p, I, 270, 172 + bob, 78);
      } else if (g.scene === 'blend') {
        counterBg(p, I);
        trayS(p, I);
        const spin = g.step === 'mix' && g.holding && g.prog > 0.7 ? 1.5 : 0, fill = g.doneT ? 1 : Math.max(0, (g.prog - 0.68) / 0.32);
        if (g.doneT) {   // xay xong: rót ra ly bên phải
          blender(p, now, 0, Math.max(0.35, 1 - (now - g.doneT) / 1800 * 0.65), true);
          const a = Math.min(1, (now - g.doneT) / 900);
          glow(ctx, 252, 112, 36, '170,255,140', 0.45 * a);
          ctx.globalAlpha = a; glassS(p, I, 252, 144, 60); ctx.globalAlpha = 1;
        } else blender(p, now, spin, fill, g.honeyT > 0);
        const r = blenderRect();
        if (g.honeyT && !g.doneT && now - g.honeyT < 1600) for (let k = 0; k < 6; k++) {   // giọt mật ong rơi vào cối
          const a = ((now - g.honeyT) / 900 + k / 6) % 1, x = TRAY.x + 30 + ((r.x0 + r.x1) / 2 - TRAY.x - 30) * a, y = TRAY.by - 30 - Math.sin(a * Math.PI) * 26 + a * (r.y0 - TRAY.by + 30);
          glow(ctx, x, y, 4, '255,200,60', 0.6); ctx.fillStyle = '#ffc030'; ctx.fillRect(Math.round(x), Math.round(y), 2, 3);
        }
        flying.forEach(f => {   // nguyên liệu bay từ khay vào cối
          const a = Math.min(1, (now - f.t0) / 650); if (a >= 1) return;
          const x0 = TRAY.x - 22 + f.k * 12, y0 = TRAY.by - 12, x1 = (r.x0 + r.x1) / 2, y1 = r.y0 + 4;
          ingIcon(ctx, f.k, x0 + (x1 - x0) * a, y0 + (y1 - y0) * a - Math.sin(a * Math.PI) * 30);
        });
        if (g.doneT && !reduceMotion) for (let k = 0; k < 10; k++) { const a = ((now - g.doneT) / 1200 + k / 10) % 1; ctx.fillStyle = 'rgba(220,250,255,.9)'; ctx.fillRect(Math.round(240 + (k * 7) % 24), Math.round(78 + a * 60), 2, 2); }
      } else if (g.scene === 'deal') {
        barBg(p, I);
        ctx.fillStyle = 'rgba(10,20,10,.25)'; ctx.fillRect(0, 0, W, H);
        const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0, bob = reduceMotion ? 0 : Math.sin(now / 500) * 2;
        glow(ctx, 92, 110, 44, g.payT ? '255,230,120' : '170,255,140', 0.4);
        glassS(p, I, 92 + sh, 168 + bob, 92);
        if (g.payT && !reduceMotion) for (let k = 0; k < 12; k++) {   // đồng xu lấp lánh
          const a = ((now - g.payT) / 1400 + k / 12) % 1, x = 92 + Math.cos(k * 2.3) * (16 + a * 40), y = 100 - a * 50 + Math.sin(k) * 8;
          ctx.globalAlpha = 1 - a; ctx.fillStyle = '#ffd040'; ctx.fillRect(Math.round(x), Math.round(y), 3, 3); ctx.fillStyle = '#fff2a0'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); ctx.globalAlpha = 1;
        }
      } else if (g.scene === 'finish') {
        barBg(p, I); softClouds(ctx, now, [14, 30], 0.3); ctx.fillStyle = 'rgba(10,20,10,.45)'; ctx.fillRect(0, 0, W, H);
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
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const touch = () => { started.current = true; Sound.unlock(); };
  const holdDown = e => {
    const g = G.current; if (g.prog >= 1) return; e.preventDefault();
    touch(); g.holding = true;
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const pickSweet = k => {
    touch(); if (honey) return; clearLater();
    if (k === 'sugar') { G.current.shake = performance.now(); setWrong('sugar'); Sound.play('wrong'); say(SUBS.no1); return; }
    G.current.honeyT = performance.now(); setHoney(true); setWrong(''); Sound.play('correct'); later(300, () => Sound.play('plop'));
    later(1500, () => { G.current.step = 'mix'; setStep('mix'); chain([SUBS.hold]); });
  };
  const pickPrice = k => {
    touch(); if (paid) return; clearLater();
    if (k === 'reg') { G.current.shake = performance.now(); setWrong('reg'); Sound.play('wrong'); say(SUBS.no2); return; }
    G.current.payT = performance.now(); setPaid(true); setWrong(''); Sound.play('register'); later(500, () => Sound.play('correct'));
    chain([SUBS.ok2, SUBS.sat]);
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-emerald-900 text-white shadow-[inset_-3px_-3px_0_#062a1a,inset_3px_3px_0_#3a8a5a,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const prog = ready2 ? 100 : pct;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} data-step={step} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: quầy nước Jungle Juice Bar pha nước ép Green Blast" />
        {(scene === 'title' || scene === 'deal') && <p className="absolute left-[36%] w-[21%] top-[15%] text-center font-pixel text-yellow-200 leading-none pointer-events-none drop-shadow-[2px_2px_0_#3a1a00]" style={{ fontSize: 'min(2.5vw, 19px)' }} data-sign>JUNGLE<br />JUICE BAR</p>}
        {scene === 'title' && <div className="absolute left-[4%] right-[30%] top-[52%] bg-black/60 border-4 border-lime-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-lime-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(4vw, 31px)' }}>JUNGLE JUICE BAR - GREEN BLAST</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.6vw, 18px)' }}>Quầy nước ép Jungle · ly Green Blast</p>
        </div>}
        {scene === 'title' && <div className="absolute left-[3%] bottom-[5%] flex flex-wrap gap-1 max-w-[70%] pointer-events-none font-pixel leading-none" data-facts style={{ fontSize: 'min(2.6vw, 18px)' }}>
          {['🥬 Healthy', '😋 Delicious', '🌿 100% natural', '⚡ Energy for exams'].map(s => <span key={s} className="bg-black/70 text-white border-2 border-white px-2 py-0.5 w-max">{s}</span>)}
        </div>}
        {scene === 'blend' && step === 'sweet' && !honey && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[5%] text-center bg-white w-max max-w-[92%]`} style={{ fontSize: 'min(3vw, 21px)' }}>🍯 What makes the Green Blast sweet?</p>}
        {scene === 'blend' && honey && step === 'sweet' && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[5%] text-center w-max max-w-[92%]`} data-honey style={{ fontSize: 'min(3vw, 21px)' }}>🍯 Sweetened with natural honey!<br />No sugar added</p>}
        {scene === 'blend' && step === 'mix' && <div className="absolute right-[2%] top-[3%] bg-black/75 border-2 border-white px-2 py-1 pointer-events-none font-pixel leading-tight" data-blend={prog} style={{ fontSize: 'min(2.6vw, 18px)' }}>
          <p className="text-lime-300">🥤 GREEN BLAST · {prog}%</p>
          {ING.map((it, k) => <p key={it.en} className={k < added ? 'text-white' : 'text-slate-500'} data-ing={k < added ? 1 : 0}>{k < added ? '✅' : '⬜'} {it.en}</p>)}
        </div>}
        {scene === 'blend' && ready2 && <p className={`${okTag} left-[3%] top-[5%] max-w-[55%]`} data-ready style={{ fontSize: 'min(3vw, 21px)' }}>🥬 GREEN BLAST is ready!<br />Healthy &amp; 100% natural</p>}
        {scene === 'deal' && <div className="absolute right-[4%] top-[34%] flex flex-col gap-1 pointer-events-none font-pixel leading-none" style={{ fontSize: 'min(2.8vw, 20px)' }}>
          <span className="bg-white text-slate-900 border-4 border-black px-2 py-1 shadow-[3px_3px_0_#000]">🏷️ Regular Price: <b>35,000 VND</b></span>
          <span className="bg-lime-200 text-slate-900 border-4 border-black px-2 py-1 shadow-[3px_3px_0_#000]">🎓 Student Price: <b>25,000 VND</b></span>
        </div>}
        {scene === 'deal' && !paid && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[4%] text-center bg-white w-max max-w-[92%]`} style={{ fontSize: 'min(3vw, 21px)' }}>🎓 You show your student ID card.<br />How much do you pay?</p>}
        {scene === 'deal' && paid && <div className="absolute left-[30%] right-[3%] top-[4%] bg-yellow-300 border-4 border-black shadow-[4px_4px_0_#000] px-2 py-1 text-center pointer-events-none font-pixel text-amber-950 leading-tight" data-offer style={{ fontSize: 'min(3vw, 21px)' }}>
          🎉 SPECIAL OFFER UNLOCKED!<br /><b>Buy 2, get 1 free</b> — Saturday mornings<br />(8:00 a.m. – 11:00 a.m.)<br /><span style={{ fontSize: 'min(4vw, 28px)' }}>🥤🥤 + 🎁</span>
        </div>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[7%] top-[8%] bg-[#f4ffe8] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-3 py-2 pointer-events-none font-pixel flex flex-col" data-board>
            <p className="text-emerald-900 leading-none" style={{ fontSize: 'min(4.2vw, 30px)' }}>🥤 <b className="text-emerald-700">JUNGLE JUICE BAR</b></p>
            <ul className="flex flex-col gap-y-[1.5vw] sm:gap-y-3 mt-2 mb-1" style={{ fontSize: 'min(3vw, 21px)' }}>
              <li className="leading-tight text-slate-900 border-l-4 border-lime-400 pl-1">📍 <b lang="en">10 Le Loi Street — opposite the City Cinema</b><br /><span className="text-slate-600">số 10 đường Lê Lợi, đối diện rạp City Cinema</span></li>
              <li className="leading-tight text-slate-900 border-l-4 border-lime-400 pl-1">🕖 <b lang="en">Open daily: 7:00 a.m. - 9:00 p.m.</b><br /><span className="text-slate-600">mở cửa hằng ngày từ 7 giờ sáng đến 9 giờ tối</span></li>
              <li className="leading-tight text-slate-900 border-l-4 border-lime-400 pl-1">🎓 <b lang="en">Student Price: 25,000 VND</b><br /><span className="text-slate-600">đưa thẻ học sinh · thứ Bảy 8:00 – 11:00 mua 2 tặng 1</span></li>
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
          {scene === 'title' && <button className={gold} onClick={click(() => go('blend'))}>OPEN JUICE BAR 🥤</button>}
          {scene === 'blend' && step === 'sweet' && !honey && <>
            <button className={plain} data-s="honey" onClick={() => pickSweet('honey')}>NATURAL HONEY (No sugar added)</button>
            <button className={`${plain} ${wrong === 'sugar' ? 'ring-4 ring-rose-400' : ''}`} data-s="sugar" onClick={() => pickSweet('sugar')}>WHITE SUGAR</button>
          </>}
          {scene === 'blend' && step === 'mix' && !ready2 && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để xay Green Blast">
              <span className="relative">HOLD TO BLEND GREEN BLAST 🥬 · {prog}%</span>
            </button>)}
          {scene === 'blend' && ready2 && <button className={gold} onClick={click(() => go('deal'))}>SPECIAL OFFER ▶</button>}
          {scene === 'deal' && !paid && <>
            <button className={plain} data-p="student" onClick={() => pickPrice('student')}>25,000 VND (Student Price)</button>
            <button className={`${plain} ${wrong === 'reg' ? 'ring-4 ring-rose-400' : ''}`} data-p="reg" onClick={() => pickPrice('reg')}>35,000 VND (Regular Price)</button>
          </>}
          {scene === 'deal' && paid && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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


/* ========================= PHẦN 2: NHÂN VIÊN PHA CHẾ JUNGLE JUICE BAR ========================= */
// Nguyên văn tờ rơi, mỗi dòng một câu (dòng chứa bằng chứng được tô vàng).
const SENTENCES = DECK ? DECK.sentences : [
  'JUNGLE JUICE BAR',
  'Taste the summer with the GREEN BLAST!',
  'Are you tired of the summer heat?',
  'Do you need energy for your exams?',
  'Try the Green Blast!',
  'It is healthy, delicious, and 100% natural.',
  'What is it made from?',
  'We have mixed fresh spinach, green apples, lime juice, and a hint of mint.',
  'No sugar added!',
  'Sweetened with natural honey.',
  'Special Offer!',
  'Regular Price: 35,000 VND',
  'Student Price: 25,000 VND (Show your student ID card!)',
  'Buy 2, get 1 free on Saturday mornings (8:00 a.m. – 11:00 a.m.).',
  'Visit us: 10 Le Loi Street (opposite the City Cinema).',
  'Open daily: 7:00 a.m. – 9:00 p.m.',
  'Come and feel the freshness!'
];
const VOCAB = DECK ? DECK.vocab : {
  'summer heat': { type: 'n. phr.', vi: 'cái nóng mùa hè' },
  'energy': { type: 'n.', vi: 'năng lượng' },
  '100% natural': { type: 'adj. phr.', vi: 'tự nhiên 100%' },
  'spinach': { type: 'n.', vi: 'rau chân vịt (cải bó xôi)' },
  'lime juice': { type: 'n. phr.', vi: 'nước cốt chanh' },
  'a hint of mint': { type: 'n. phr.', vi: 'một chút bạc hà' },
  'sweetened': { type: 'V-ed / adj.', vi: 'được làm ngọt' },
  'regular price': { type: 'n. phr.', vi: 'giá thường (giá gốc)' },
  'opposite': { type: 'prep.', vi: 'đối diện' },
  'freshness': { type: 'n.', vi: 'sự tươi mát' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(summer heat|energy|100% natural|spinach|lime juice|a hint of mint|sweetened|regular price|opposite|freshness)\b/gi;
const OPT4 = ['25,000 VND', '35,000 VND', '8:00 a.m. – 11:00 a.m.', '7:00 a.m. – 9:00 p.m.'];
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'The Green Blast has some white sugar in it.', answer: 'False', ev: [8, 9],
    explain: 'Sai. Tờ rơi ghi **No sugar added!** (không thêm đường); nước ép **được làm ngọt** (sweetened) bằng **mật ong tự nhiên** (natural honey).' },
  { type: 'tf', q: 'On Saturday mornings from 8:00 a.m. to 11:00 a.m., you can buy 2 drinks and get 1 free.', answer: 'True', ev: 13,
    explain: 'Đúng. **Buy 2, get 1 free** (mua 2 tặng 1) vào **sáng thứ Bảy, 8:00 – 11:00**.' },
  { type: 'gap', q: 'If you show your student ID card, a Green Blast costs ____.', options: OPT4, answer: '25,000 VND', ev: 12,
    explain: '**Student Price: 25,000 VND** — giá học sinh khi **đưa thẻ học sinh** (student ID card). Giá thường (**regular price**) là 35,000 VND.' },
  { type: 'gap', q: 'Jungle Juice Bar is open every day from ____.', options: OPT4, answer: '7:00 a.m. – 9:00 p.m.', ev: 15,
    explain: '**Open daily: 7:00 a.m. – 9:00 p.m.** = mở cửa **hằng ngày** từ 7 giờ sáng đến 9 giờ tối. (8:00 – 11:00 là giờ khuyến mãi sáng thứ Bảy.)' },
  { type: 'mc', q: 'What makes the Green Blast sweet?', options: ['Natural honey.', 'White sugar.', 'Lime juice.', 'A hint of mint.'], answer: 'Natural honey.', ev: [8, 9],
    explain: '**Sweetened with natural honey** = **được làm ngọt** bằng mật ong tự nhiên; không thêm đường. Nước cốt chanh (**lime juice**) và bạc hà là nguyên liệu, không phải chất tạo ngọt.' },
  { type: 'mc', q: 'What must a student do to get the student price?', options: ['Show a student ID card.', 'Come on a Saturday morning.', 'Buy two drinks.', 'Go to the City Cinema first.'], answer: 'Show a student ID card.', ev: 12,
    explain: 'Muốn mua giá học sinh 25,000 VND thì phải **Show your student ID card!** (đưa thẻ học sinh). Quán ở số 10 Lê Lợi, **đối diện** (opposite) rạp City Cinema.' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "The Green Blast is 100% natural.", answer: "True", ev: 5,
    explain: "Đúng. Tờ rơi ghi: **healthy, delicious, and 100% natural** (tự nhiên 100%)." },
  { type: 'tf', q: "Jungle Juice Bar is closed on Sundays.", answer: "False", ev: 15,
    explain: "Sai. Quán **mở cửa hằng ngày** (Open daily), kể cả Chủ nhật." },
  { type: 'tf', q: "There are green apples in the Green Blast.", answer: "True", ev: 7,
    explain: "Đúng. Green Blast có rau chân vịt, **táo xanh** (green apples), nước cốt chanh và bạc hà." },
  { type: 'tf', q: "The student price is higher than the regular price.", answer: "False", ev: [11, 12],
    explain: "Sai. Giá học sinh **25,000 VND** thấp hơn **giá thường** (regular price) 35,000 VND." },
  { type: 'gap', q: "The regular price of a Green Blast is ____.", options: OPT4, answer: "35,000 VND", ev: 11,
    explain: "**Regular Price: 35,000 VND** (giá thường). 25,000 VND là giá học sinh." },
  { type: 'gap', q: "You can buy 2 and get 1 free on Saturday mornings from ____.", options: OPT4, answer: "8:00 a.m. – 11:00 a.m.", ev: 13,
    explain: "Khuyến mãi mua 2 tặng 1 vào sáng thứ Bảy, **8:00 – 11:00**." },
  { type: 'gap', q: "Jungle Juice Bar is ____ the City Cinema.", options: ["opposite", "inside", "behind", "under"], answer: "opposite", ev: 14,
    explain: "**Opposite** = **đối diện**. Quán ở đối diện rạp City Cinema." },
  { type: 'gap', q: "The Green Blast has fresh spinach, green apples, lime juice, and a hint of ____.", options: ["mint", "milk", "salt", "chocolate"], answer: "mint", ev: 7,
    explain: "**A hint of mint** = **một chút bạc hà**." },
  { type: 'mc', q: "Where is Jungle Juice Bar?", options: ["At 10 Le Loi Street.", "At 35 Le Loi Street.", "In the City Cinema.", "In a student club."], answer: "At 10 Le Loi Street.", ev: 14,
    explain: "Quán ở **số 10 đường Lê Lợi** (10 Le Loi Street), đối diện rạp City Cinema." },
  { type: 'mc', q: "When is it good to try the Green Blast?", options: ["When you are tired of the summer heat.", "When you want a very hot drink.", "When you need a lot of sugar.", "When you want to eat a big meal."], answer: "When you are tired of the summer heat.", ev: 2,
    explain: "Tờ rơi hỏi: \"Are you **tired of the summer heat**?\" (Bạn mệt vì **cái nóng mùa hè**?)." },
  { type: 'mc', q: "Which fruit is in the Green Blast?", options: ["Green apples.", "Bananas.", "Oranges.", "Strawberries."], answer: "Green apples.", ev: 7,
    explain: "Thành phần có **táo xanh** (green apples)." },
  { type: 'mc', q: "Lan buys two Green Blasts at 9:00 a.m. on Saturday. How many does she get?", options: ["Three.", "Two.", "Four.", "One."], answer: "Three.", ev: 13,
    explain: "Sáng thứ Bảy, 8:00 – 11:00: **mua 2 tặng 1** nên Lan có **3** ly." }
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
  const L = (i, cls = '') => <span id={'s' + i} className={`rounded px-1 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${cur === i ? READING_CLS : ''} ${cls}`}><Words text={SENTENCES[i]} onWord={onWord} /></span>;
  return (
    <div className="bg-[#fffbe8] border-4 border-slate-900 shadow-[4px_4px_0_#0f172a] text-[18px] leading-8 text-slate-900 overflow-hidden" lang="en" data-paras>
      <div className="bg-[repeating-linear-gradient(45deg,#14532d_0_12px,#166534_12px_24px)] px-3 py-3 text-center border-b-4 border-slate-900">
        <p className="font-pixel text-4xl text-lime-300 leading-none drop-shadow-[3px_3px_0_#000]">🌴 {L(0, 'text-lime-300')} 🌴</p>
        <p className="font-pixel text-2xl text-yellow-200 mt-1 leading-tight">{L(1, 'text-yellow-200')}</p>
      </div>
      <div className="px-3 py-2" data-poster>
        <p className="text-center">{L(2)} {L(3)}</p>
        <p className="text-center font-bold text-emerald-800">🥤 {L(4)}</p>
        <p className="text-center">{L(5)}</p>
        <div className="mt-2 border-2 border-dashed border-emerald-700 rounded px-2 py-1 bg-white/70">
          <p className="font-pixel text-xl text-emerald-800 leading-none">🥬 {L(6)}</p>
          <p>{L(7)}</p>
          <p><span className="font-bold text-rose-700">{L(8)}</span> {L(9)}</p>
        </div>
        <div className="mt-3 border-4 border-slate-900 bg-yellow-200 rounded px-2 py-1 shadow-[3px_3px_0_#0f172a]">
          <p className="font-pixel text-2xl text-rose-700 leading-none text-center">⭐ {L(10)} ⭐</p>
          <p>🏷️ {L(11)}</p>
          <p>🎓 {L(12)}</p>
          <p>🎁 {L(13)}</p>
        </div>
        <div className="mt-3 text-[16px] leading-7">
          <p>📍 {L(14)}</p>
          <p>🕖 {L(15)}</p>
        </div>
        <p className="font-pixel text-2xl text-emerald-700 text-center mt-1 leading-tight">{L(16)}</p>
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
  const typeName = { tf: 'True / False', gap: 'Điền số / giờ', mc: 'Trắc nghiệm' }[Q.type];

  return (
    <div className="grid gap-4 p-3 sm:p-4 lg:grid-cols-2">
      <section className="bg-amber-50 border-4 border-white shadow-[6px_6px_0_#000] flex flex-col min-h-0">
        <header className="flex items-center justify-between gap-2 px-4 py-2 border-b-4 border-slate-700 bg-sky-900">
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Tờ rơi · Jungle Juice Bar"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🥤 NHÂN VIÊN PHA CHẾ JUNGLE JUICE BAR</h2>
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã thành nhân viên pha chế giỏi của Jungle Juice Bar.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">JUNGLE JUICE BAR</h1>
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
