/* =====================================================================
   WILL THE PIG — Bài 55, Lớp 6 · Unit 7: Television (Reading)
   Bài đọc do thầy Phong đưa, giữ nguyên văn. Sinh từ tools/unit7/bai-55/ (data.py, intro.jsx, art.js, gen.py) + khung bài 48: sửa ở đó rồi chạy lại.
   Giọng Kokoro thu sẵn (không dùng Web Speech API).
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
import A0 from './img/farm.webp';
import A1 from './img/stadium.webp';
import A2 from './img/cinema.webp';
import A3 from './img/leo.png';
import S_HERO from './img/hero.png';
import S_WILL from './img/will.png';
import S_TEAM from './img/team.png';
import S_PROP from './img/prop.png';
const SPR_SRC = { hero: S_HERO, will: S_WILL, team: S_TEAM, prop: S_PROP };

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/thames.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  sunnyFarmBg: A0,   // Nông trại nắng
  sportsStadiumBg: A1,   // Sân vận động
  cinemaPremiereBg: A2,   // Rạp phim đêm công chiếu
  leoSportSprite: A3,   // Mèo bình luận viên Leo
};
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  sunnyFarmBg: { name: "Nông trại nắng", hint: "Ảnh ngang 16:9" },
  sportsStadiumBg: { name: "Sân vận động", hint: "Ảnh ngang 16:9" },
  cinemaPremiereBg: { name: "Rạp phim đêm công chiếu", hint: "Ảnh ngang 16:9" },
  leoSportSprite: { name: "Mèo bình luận viên Leo", hint: "Ảnh PNG nền trong suốt" },
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-55';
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
    coi: () => { [0, 0.24].forEach((d, k) => { for (let i = 0; i < (k ? 9 : 4); i++) tone('sine', i % 2 ? 2350 : 2120, i % 2 ? 2150 : 2300, 0.035, 0.09, d + i * 0.032); }); },   // tiếng còi thể thao nhẹ
    hoan: () => { noise(1.5, 1300, 0.6, 0.09); noise(1.2, 2600, 0.8, 0.05, 0.15); [0.1, 0.35, 0.6].forEach(d => tone('triangle', 520, 760, 0.18, 0.05, d)); },   // khán giả reo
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
const CLASSES = ['6'];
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

/* ========================= TRANH & HOẠT CẢNH "WILL THE PIG" ========================= */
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
/* Mina / Ben đứng hoặc bước đi: dải hero 4 khung (Mina thường, Mina vui, Ben thường, Ben vui) */
function kid(g, who, x, by, h, t, o = {}) {
  const im = SPR.hero; if (!okImg(im)) return; const i = (who === 'ben' ? 2 : 0) + (o.happy ? 1 : 0), fl = o.flip || 1; shadow(g, x, by, h * 0.24);
  if (!o.walk || reduceMotion) { frame(g, im, 4, i, x, by - (o.hop || 0), h, fl, breathe(t, x)); return; }
  const fw = im.naturalWidth / 4, H0 = im.naturalHeight, w = fw * h / H0, hip = 0.76, ph = t / 95, up = Math.abs(Math.sin(ph)) * 1.4;
  g.save(); g.translate(x, by); g.scale(fl, 1); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  [0, 1].forEach(s => { const lift = Math.max(0, Math.sin(ph + s * Math.PI)) * 2.6; g.drawImage(im, fw * i + fw / 2 * s, H0 * hip, fw / 2, H0 * (1 - hip), -w / 2 + w / 2 * s, -h * (1 - hip) - lift, w / 2, h * (1 - hip)); });
  g.drawImage(im, fw * i, 0, fw, H0 * hip + 1, -w / 2, -h - up, w, h * hip + 1.5); g.restore(); g.imageSmoothingEnabled = false;
}
/* Leo: 0 cầm micro, 1 giơ tay hỏi, 2 nhảy mừng, 3 thổi còi. Ảnh thầy cô tự đặt thì vẽ nguyên một hình */
function leo(g, I, x, by, h, t, pose, flip = 1) {
  const im = I.leoSportSprite; if (!im) { leoPixel(g, x, by, h, t, pose); return; }
  shadow(g, x, by, h * 0.27); const hop = pose === 2 && !reduceMotion ? Math.abs(Math.sin(t / 170)) * 5 : 0;
  if (isDef(im, 'leoSportSprite')) frame(g, im, 4, pose, x, by - hop, h, flip, breathe(t, 2)); else contain(g, im, x, by - hop, h * 1.1, h);
}
/* Mèo Leo vẽ bằng ô vuông (khi chưa có ảnh) */
const LEO_PX = ['..KKKKKK..', '.OKOOOOKO.', 'KOOOOOOOOK', 'KOKOOOOKOK', '.OOOPPOOO.', '..OOOOOO..', '..RRRRRR..', '.LLLRRLLL.', 'OLLLWWLLLO', '.LLLWWLLL.', '..NNNNNN..', '..NN..NN..', '..OO..OO..'];
function leoPixel(g, x, by, h, t, pose) {
  const z = h / 13, C = { L: '#3a78c8', O: '#f59a3a', W: '#ffffff', N: '#1d2b53', K: '#1a1a2a', P: '#ff9fb0', B: '#7a4a2a', Y: '#ffd23f', R: '#c8283c' }; shadow(g, x, by, h * 0.27);
  LEO_PX.forEach((r, j) => [...r].forEach((c, i) => { if (C[c]) { g.fillStyle = C[c]; g.fillRect(x - 5 * z + i * z, by - h + j * z - (pose === 2 && !reduceMotion ? Math.abs(Math.sin(t / 170)) * 5 : 0), z + 0.4, z + 0.4); } }));
}
/* Nền pixel dự phòng khi chưa có ảnh: k = 0 nông trại, 1 sân vận động, 2 rạp phim ban đêm */
function plainBg(g, k) {
  const { R, sky } = pen(g);
  if (k === 2) {
    sky(0, 150, '#101c40', '#2a3a6a'); for (let i = 0; i < 30; i++) R((i * 73) % 320, (i * 41) % 70, 1, 1, '#fff6c0'); R(42, 14, 236, 134, '#8a3a2a'); for (let i = 0; i < 12; i++) R(42, 18 + i * 11, 236, 1, '#6a2a1e'); R(42, 12, 236, 5, '#d8b878'); R(112, 100, 96, 46, '#ffd98a'); for (let i = 0; i < 5; i++) R(112 + i * 23, 100, 3, 46, '#a8742a');
    R(0, 146, W, 34, '#5a5a6a'); g.fillStyle = '#c4202c'; g.beginPath(); g.moveTo(142, 146); g.lineTo(178, 146); g.lineTo(212, 180); g.lineTo(108, 180); g.fill(); R(SCR[2][0] - 5, SCR[2][1] - 5, SCR[2][2] + 10, SCR[2][3] + 10, '#d8a848'); R(...SCR[2], '#fff3d0'); return;
  }
  sky(0, 110, '#5cb0ee', '#dff2ff'); R(20, 22, 50, 8, '#ffffff'); R(32, 15, 26, 8, '#ffffff'); R(236, 34, 54, 8, '#ffffff');
  if (k === 1) { R(0, 74, W, 46, '#8a94a6'); const c = ['#d9434a', '#3a78c8', '#ffd23f', '#e8883a']; for (let y = 0; y < 8; y++) for (let x = 0; x < 64; x++) R(x * 5 + (y % 2), 77 + y * 5, 4, 3, c[(x * 7 + y * 3) % 4]); R(0, 120, W, 26, '#5fae4a'); for (let i = 0; i < 8; i++) R(i * 40, 120, 20, 26, '#6fbe58'); R(0, 146, W, 34, '#b8543c'); [152, 160, 169].forEach(y => R(0, y, W, 1, '#f4e4dc')); R(SCR[1][0] - 4, SCR[1][1] - 4, SCR[1][2] + 8, SCR[1][3] + 8, '#a8b0bc'); R(...SCR[1], '#1a2438'); return; }
  for (let i = 0; i < 12; i++) R(i * 30, 92 - (i * 17) % 14, 32, 30, '#7cba5a'); R(0, 112, W, 30, '#e8c25a'); R(0, 140, W, 40, '#d0a468'); R(4, 62, 100, 78, '#b83a2c'); for (let i = 0; i < 7; i++) R(-2 + i * 7, 58 - i * 4, 112 - i * 14, 5, '#8a2a20'); R(38, 96, 34, 44, '#3a1c14'); R(36, 94, 38, 3, '#ffffff'); R(4, 86, 100, 3, '#ffffff'); for (let i = 0; i < 8; i++) R(180 + i * 18, 122, 4, 18, '#ffffff'); R(176, 126, 144, 3, '#ffffff'); R(260, 112, 16, 10, '#d9343a'); R(266, 122, 3, 20, '#6a4326');
}
const BG_KEYS = ['sunnyFarmBg', 'sportsStadiumBg', 'cinemaPremiereBg'];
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
/* Khung chữ trên ảnh nền (toạ độ 320x180): 1 màn hình sân vận động, 2 bảng đèn rạp phim */
const SCR = { 1: [101.5, 20.5, 117.5, 53], 2: [84, 46, 152, 32] };
/* Đồ vật: 0 cúp vàng, 1 phong bì có cánh, 2 bắp rang. Đội: 0 cười nhạo, 1 reo mừng, 2 bạn ở nông trại. Will: 0 đứng, 1 cầm thư, 2 buồn, 3 chạy, 4 chiến thắng */
const prop = (g, i, x, by, h, rot = 0) => frame(g, SPR.prop, 3, i, x, by, h, 1, 0, rot);
const team = (g, i, x, by, h, t, up = 0) => { shadow(g, x, by, h * 0.4); frame(g, SPR.team, 3, i, x, by - (reduceMotion ? 0 : Math.abs(Math.sin(t / 180 + i)) * up), h, 1, breathe(t, i)); };
const will = (g, i, x, by, h, t, o = {}) => { shadow(g, x, by, h * 0.3); frame(g, SPR.will, 5, i, x, by - (o.hop || 0), h, o.flip || 1, i === 3 ? 0 : breathe(t, 5), o.rot || 0); };
/* Bảng áp phích viền xanh lá, vàng, thả xuống theo q (0..1); rows = [[chữ, màu, cỡ]] tự thu vừa bề ngang */
function sheet(g, x, y, w, rows, q = 1) {
  const h = rows.reduce((a, r) => a + r[2] * 0.9, 0) + 9, Y = y - (1 - ease(k01(q))) * 24; g.save(); g.globalAlpha = k01(q * 1.6); g.fillStyle = 'rgba(20,8,20,.35)'; g.fillRect(x - w / 2 + 2, Y + 3, w, h);
  g.fillStyle = '#1f6a3a'; g.fillRect(x - w / 2, Y, w, h); g.fillStyle = '#ffd24a'; g.fillRect(x - w / 2 + 2, Y + 2, w - 4, h - 4); g.fillStyle = '#fff6dc'; g.fillRect(x - w / 2 + 3, Y + 3, w - 6, h - 6);
  g.textAlign = 'center'; g.textBaseline = 'top'; let yy = Y + 4; rows.forEach(([s, c, z]) => { g.font = FONT(z); const m = g.measureText(s).width, f = Math.min(1, (w - 12) / m); g.save(); g.translate(x, yy + (1 - f) * z * 0.4); g.scale(f, f); g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); yy += z * 0.9; }); g.restore();
}
/* Bóng lời chúc trên đầu người nói */
function bubble(g, x, y, s, q = 1, c = '#1d2b53') {
  if (q <= 0) return; g.save(); g.globalAlpha = k01(q); g.font = FONT(11.5); const w = g.measureText(s).width + 12, X = Math.max(3, Math.min(W - w - 3, x - w / 2)); g.fillStyle = '#1d2b53'; g.fillRect(X - 1, y - 1, w + 2, 15); g.fillStyle = '#ffffff'; g.fillRect(X, y, w, 13); g.fillStyle = '#1d2b53'; g.fillRect(x - 3, y + 14, 6, 2); g.fillStyle = '#ffffff'; g.fillRect(x - 2, y + 12, 4, 3); g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(s, X + w / 2, y + 1); g.restore();
}
/* Chữ sáng trên màn hình / bảng đèn, tự thu vừa khung */
function screen(g, k, rows, q = 1) {
  const [x, y, w, h] = SCR[k], tot = rows.reduce((a, r) => a + r[2] * 0.9, 0); let Y = y + (h - tot) / 2; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.globalAlpha = k01(q); g.textAlign = 'center'; g.textBaseline = 'top';
  rows.forEach(([s, c, z]) => { g.font = FONT(z); const m = g.measureText(s).width, f = Math.min(1, (w - 8) / m); g.save(); g.translate(x + w / 2, Y + (1 - f) * z * 0.4); g.scale(f, f); if (k === 1) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(s, 0.8, 0.8); } g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); Y += z * 0.9; }); g.restore();
}
const heart = (g, x, y, z, c) => { g.fillStyle = c; g.fillRect(x - 2 * z, y - z, 2 * z - z / 2, 2 * z); g.fillRect(x + z / 2, y - z, 2 * z - z / 2, 2 * z); g.fillRect(x - 2 * z, y, 4 * z, z); g.fillRect(x - z, y + z, 2 * z, z); };
const hop = ok => (ok && ok < 1700 && !reduceMotion ? Math.abs(Math.sin(ok / 150)) * 5 : 0);
const state = (t, G) => ({ ok: G.okT ? t - G.okT : 0, ask: G.step === 'ask', bad: G.wrongT && t - G.wrongT < 1500, L: G.ln, a: t - G.lnT });
const pose = s => (s.ok ? 2 : s.bad ? 3 : s.ask ? 1 : 0);
function confetti(g, t, t0) { const c = ['#ffd23f', '#ff5a6a', '#5ac8ff', '#7ee08a', '#ffffff']; for (let k = 0; k < 46; k++) { const v = reduceMotion ? 60 + (k * 31) % 90 : ((t - t0) * (0.05 + (k % 5) * 0.008) - (k * 23) % 160); if (v < 0) continue; const y = v % 190, x = (k * 47 + Math.sin(t / 300 + k) * 8) % 322; g.fillStyle = c[k % 5]; g.fillRect(x, y, 2.4, 1.2 + Math.abs(Math.sin(t / 110 + k)) * 2.6); } }
/* Bướm, phấn hoa bay ở nông trại */
function motes(g, t) { if (reduceMotion) return; for (let k = 0; k < 14; k++) { const q = (t / 7000 + k * 0.137) % 1; g.fillStyle = `rgba(255,248,190,${0.75 * Math.sin(q * 3.14)})`; g.fillRect((k * 53 + Math.sin(t / 900 + k) * 10) % 320, 158 - q * 110, 1.6, 1.6); } [[0, '#ffd23f'], [1, '#ff8fb0']].forEach(([i, c]) => { const x = 130 + i * 70 + Math.sin(t / 1100 + i * 2) * 34, y = 112 + Math.sin(t / 620 + i) * 10, f = Math.abs(Math.sin(t / 90 + i)) * 3; g.fillStyle = c; g.fillRect(x - f, y - 1, f, 2.4); g.fillRect(x + 1, y - 1, f, 2.4); g.fillStyle = '#3a2a1a'; g.fillRect(x, y - 1.4, 1, 3); }); }

function artTitle(g, I, t, G) {
  drawBg(g, I, 0); motes(g, t); const up = reduceMotion ? 0 : Math.abs(Math.sin(t / 320)) * 4, win = Math.sin(t / 1500) > 0;
  ['mina', 'ben'].forEach((k, i) => { const x = i ? 268 : 52; if (!reduceMotion) glow(g, x, 134, 30, '255,235,150', 0.2 + 0.1 * Math.sin(t / 300 + i * 3)); kid(g, k, x, 172, 64, t, { happy: Math.sin(t / 900 + i * 2) > 0.3 }); });
  leo(g, I, 122, 174, 70, t, Math.sin(t / 1300) > 0.55 ? 2 : 0); will(g, win ? 4 : 0, 196, 174, 60, t, { hop: win ? up : 0 });
}
/* Cảnh 1: nông trại. Áp phích phim, Will và các bạn, phong bì có cánh bay tới */
function artFarm(g, I, t, G, dt) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok; drawBg(g, I, 0); motes(g, t);
  const goal = 36; if (G.x === 200) G.x = -16; const mv = Math.abs(G.x - goal) > 0.5; G.x = near(G.x, goal, dt * 0.05);
  const f = all || L >= 3 ? (L === 3 && !all ? ease(k01(a / 700)) : 1) : 0; if (f > 0) { g.save(); g.globalAlpha = f; team(g, 2, 106 - (1 - f) * 26, 170, 84, t, ok || L === 3 ? 4 : 0); g.restore(); }
  const got = L === 4 && a > 2300 || all, W0 = 184, wp = ok ? 4 : got ? 1 : !all && L === 0 ? 4 : 0;
  if (!all && L === 2 || got && !ok) glow(g, W0, 142, 40, '255,240,160', 0.5); will(g, wp, W0, 173, 52, t, { hop: ok ? hop(ok) : !all && L === 0 && !reduceMotion ? Math.abs(Math.sin(t / 220)) * 5 : 0 });
  if (!all && L === 2) sparkles(g, t, W0, 140, 34, 10);
  if (!all && L === 4 && a < 2300) { const q = ease(k01(a / 2200)), x = 330 - q * (330 - W0), y = 40 + q * 78 + (reduceMotion ? 0 : Math.sin(t / 150) * 4); sparkles(g, t, x, y - 10, 16, 6); prop(g, 1, x, y, 26, reduceMotion ? 0 : Math.sin(t / 200) * 0.12); }
  kid(g, G.who, G.x, 172, 62, t, { walk: mv, happy: !!ok || L === 0 || L === 4, hop: hop(ok) }); leo(g, I, 252, 175, 68, t, pose(s));
  if (!all) {
    if (L <= 0) sheet(g, 160, 24, 160, [['GET READY FOR', '#7a3a10', 14], ['WILL THE PIG', '#c4202c', 27]], L < 0 ? 1 : a / 450);
    if (L === 1) { sheet(g, 160, 24, 166, [['ONE OF THE MOST EXCITING', '#7a3a10', 13], ['ANIMATED FILMS', '#c4202c', 20], ['THIS SUMMER', '#1f5f8f', 13]], a / 450); prop(g, 2, 138, 174, 30, reduceMotion ? 0 : Math.sin(t / 200) * 0.05); }
    if (L === 2) sheet(g, 160, 24, 150, [['AN INSPIRING STORY', '#c4202c', 17], ['A SMALL PIG NAMED WILL', '#7a3a10', 13]], a / 450);
    if (L === 3) sheet(g, 160, 24, 166, [['A FARM', '#1f6a3a', 20], ['WITH MANY OTHER ANIMALS', '#7a3a10', 13]], a / 450);
    if (L === 4) { if (a < 5000) sheet(g, 160, 24, 166, [['ONCE-IN-A-LIFETIME', '#c4202c', 18], ['INVITATION', '#1f5f8f', 16]], a / 450); else { sheet(g, 160, 24, 176, [['SPORTS COMPETITION', '#c4202c', 18], ['ONLY THE STRONGEST & FASTEST', '#1f5f8f', 13]], (a - 5000) / 450); prop(g, 0, 214, 174, 30); sparkles(g, t, 214, 158, 18, 6); } }
  }
  if (ask) sheet(g, 160, 26, 130, [['WHERE DOES WILL LIVE?', '#7a3a10', 14], ['? ? ?', '#c4202c', 22]], 1);
  if (ok) sheet(g, 160, 24, 150, [['WILL LIVES', '#7a3a10', 14], ['ON A FARM!', '#1f6a3a', 24]], ok / 400);
}
/* Cảnh 2: sân vận động. Đồng đội cười nhạo, Will buồn, rồi đứng lên chạy hết sức */
function dust(g, x, by, t) { if (reduceMotion) return; for (let k = 0; k < 7; k++) { const u = (t / 420 + k / 7) % 1; g.fillStyle = `rgba(240,210,190,${0.8 * (1 - u)})`; const z = 2 + u * 4; g.fillRect(x - 12 - u * 24 - k, by - u * 8 - (k % 3), z, z * 0.7); } for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x - 40 - k * 9 - (t / 14 + k * 5) % 12, by - 12 - k * 8, 13, 1.3); } }
function artStadium(g, I, t, G) {
  const s = state(t, G), { ok, ask, L, a } = s, all = ask || ok; drawBg(g, I, 1);
  if (!reduceMotion) for (let k = 0; k < 10; k++) { const q = Math.sin(t / 130 + k * 5.3); if (q > 0.9) glow(g, (k * 71 + Math.floor(t / 900) * 37) % 320, 84 + (k * 13) % 28, 6, '255,255,255', 0.9); }   // đèn chụp ảnh trên khán đài
  const run = !all && L === 8 || ok > 0 && ok < 2600, x = run ? (ok ? -20 + ease(k01(ok / 2300)) * 116 : (reduceMotion ? 140 : -30 + (a * 0.085) % 380)) : 96;
  const mock = !all && L <= 6, cheer = ok || !all && L === 8;
  team(g, cheer ? 1 : 0, 188, 170, 116, t, mock || cheer ? 4 : 0);
  if (!run) { const w = ok ? 4 : !all && L <= 6 || all && !ok ? 2 : 0; if (!all && L === 7) { glow(g, 96, 148, 36, '255,240,150', 0.6); sparkles(g, t, 96, 146, 28, 10); } will(g, w, 96, 173, 44, t, { hop: ok ? hop(ok - 2600 || 1) : 0 }); if (w === 2 && !reduceMotion && !ask) { const u = (t / 900) % 1; g.fillStyle = '#8fd4ff'; g.fillRect(99, 142 + u * 18, 1.6, 2.6); } }
  if (mock && L >= 5) [['HA HA!', 152, 88, 0], ['HA HA HA!', 214, 78, 700]].forEach(([w, X, Y, d]) => { const u = reduceMotion ? 1 : ((t + d) % 1700) / 1700; if (u < 0.72) bubble(g, X, Y - u * 3, L === 6 && d === 0 ? 'TOO SMALL!' : w, Math.min(1, u * 6), '#c4202c'); });
  if (run) { const up = reduceMotion ? 0 : Math.abs(Math.sin(t / 85)) * 4; dust(g, x, 175, t); will(g, 3, x, 176, 44, t, { hop: up, rot: 0.05 }); }
  kid(g, G.who, 34, 171, 62, t, { happy: !!cheer || L === 7, hop: cheer && !reduceMotion ? Math.abs(Math.sin(t / 170)) * 5 : 0 }); leo(g, I, 284, 173, 66, t, pose(s));
  const q = a / 350; if (!all) {
    if (L === 5) screen(g, 1, [['TEAMMATES', '#9fd0ff', 16], ['LAUGH AT WILL', '#ff8a8a', 18]], q); if (L === 6) screen(g, 1, [['TOO SMALL', '#ff8a8a', 22], ['TO HELP THE TEAM?', '#ffffff', 15]], q);
    if (L === 7) screen(g, 1, [['WILL DOES NOT', '#ffffff', 17], ['GIVE UP!', '#ffe14d', 27]], q); if (L === 8) screen(g, 1, [['HE TRIES HIS BEST!', '#7ee08a', 18], ['SMALL BUT A WINNER', '#ffffff', 14]], q);
  }
  if (ask) screen(g, 1, [['WHAT DOES WILL DO?', '#ffffff', 16], ['? ? ?', '#ffe14d', 26]]);
  if (ok) { screen(g, 1, [['WINNER!', '#ffe14d', 32]], reduceMotion ? 1 : 0.86 + 0.14 * Math.sin(t / 110)); if (ok > 2300) { prop(g, 0, 126, 176, 28); sparkles(g, t, 126, 162, 16, 8); } confetti(g, t, G.okT); }
}
/* Cảnh 3: đêm công chiếu. Bảng đèn rạp hiện tên phim, nơi chiếu rồi ngày chiếu */
function lights(g, t) { if (reduceMotion) return; const [x, y, w, h] = SCR[2]; for (let i = 0; i < 34; i++) { if ((i + Math.floor(t / 200)) % 3) continue; const n = i % 17, px = x - 2 + (w + 4) * n / 16; glow(g, px, i < 17 ? y - 3.6 : y + h + 3.2, 6, '255,232,150', 0.7); } }
function artCinema(g, I, t, G) {
  const s = state(t, G), { ok, ask, a } = s; drawBg(g, I, 2); lights(g, t); if (ok > 500) fireworks(g, t, G.okT + 500);
  if (!reduceMotion) for (let k = 0; k < 5; k++) if (Math.sin(t / 95 + k * 9.1) > 0.93) glow(g, 40 + k * 60, 150 - (k % 2) * 8, 14, '255,255,255', 0.75);   // đèn máy ảnh
  team(g, 1, 100, 167, 92, t, ok ? 5 : 1.5); team(g, 2, 220, 167, 78, t, ok ? 5 : 1.5); will(g, ok ? 4 : 0, 161, 175, 50, t, { hop: ok && !reduceMotion ? Math.abs(Math.sin(t / 170)) * 6 : 0 });
  kid(g, G.who, 36, 174, 62, t, { happy: !!ok || !ask, hop: ok && !reduceMotion ? Math.abs(Math.sin(t / 170)) * 5 : 0 }); leo(g, I, 286, 175, 66, t, pose(s));
  if (ok) screen(g, 2, [['IN CINEMAS', '#7a3a10', 14], ['20TH MARCH!', '#c4202c', 24]]); else if (ask) screen(g, 2, [['IN CINEMAS ACROSS THE USA', '#7a3a10', 14], ['ON ? ? ?', '#c4202c', 21]]);
  else if (a < 2600) screen(g, 2, [['WILL THE PIG', '#c4202c', 28]], a / 350); else if (a < 4700) screen(g, 2, [['ON THE BIG SCREEN', '#7a3a10', 15], ['ACROSS THE USA', '#1f5f8f', 20]], (a - 2600) / 300); else screen(g, 2, [['ON', '#7a3a10', 12], ['20TH MARCH', '#c4202c', 25]], (a - 4700) / 300);
  if (ok) confetti(g, t, G.okT);
}
const ART = [artFarm, artStadium, artCinema];


/* ========================= PHẦN 1: READING CINEMATIC ========================= */
const LINES = [["GET READY FOR WILL THE PIG", "Hãy sẵn sàng đón xem CHÚ HEO WILL"], ["one of the most exciting animated films this summer", "một trong những phim hoạt hình hấp dẫn nhất mùa hè này"], ["Will the Pig tells the inspiring story of a small pig named Will.", "Chú heo Will kể câu chuyện truyền cảm hứng về một chú heo nhỏ tên Will."], ["He lives on a farm with many other animals.", "Will sống ở một nông trại cùng nhiều con vật khác."], ["One day, Will gets a once-in-a-lifetime invitation to join a major sports competition in which only the strongest and fastest animals in the world can take part.", "Một ngày nọ, Will nhận được lời mời có một không hai: tham gia một giải thể thao lớn, nơi chỉ những con vật mạnh nhất và nhanh nhất thế giới mới được dự."], ["At first, Will’s teammates laugh at him and make fun of him.", "Lúc đầu, các đồng đội cười nhạo và trêu chọc Will."], ["They think he is too small and cannot help the team win.", "Họ nghĩ Will quá nhỏ bé và không thể giúp đội chiến thắng."], ["But Will does not give up.", "Nhưng Will không bỏ cuộc."], ["He tries his best to show that even a small animal can be a winner.", "Will cố gắng hết sức để chứng tỏ rằng một con vật nhỏ bé cũng có thể là người chiến thắng."], ["Will the Pig will hit the big screen across the USA on 20th March.", "Phim Chú heo Will sẽ ra rạp trên khắp nước Mỹ vào ngày 20 tháng Ba."]];   // [Anh, Việt] theo thứ tự câu trong bài
const SAY = {"t1": {"who": "leo", "v": "t1", "en": "Welcome, sports fans! I’m Leo, your commentator.", "vi": "Chào các fan thể thao! Anh là Leo, bình luận viên đây."}, "t2": {"who": "leo", "v": "t2", "en": "Choose a friend, and let’s meet a very brave little pig!", "vi": "Hãy chọn một người bạn, rồi cùng gặp một chú heo nhỏ rất dũng cảm nhé!"}, "hm": {"who": "mina", "v": "hm", "en": "Hi, I’m Mina! Go, Will, go!", "vi": "Chào bạn, mình là Mina! Cố lên Will ơi!"}, "hb": {"who": "ben", "v": "hb", "en": "Hi, I’m Ben! Go, Will, go!", "vi": "Chào bạn, mình là Ben! Cố lên Will ơi!"}, "q0": {"who": "leo", "v": "q0", "en": "First question! Where does Will live?", "vi": "Câu hỏi đầu tiên! Will sống ở đâu?"}, "w0": {"who": "leo", "v": "w0", "en": "Foul! Look at the barn and the animals. Try again!", "vi": "Phạm lỗi! Nhìn chuồng trại và các con vật kìa. Thử lại nhé!"}, "a0": {"who": "leo", "v": "a0", "en": "Goal! Will lives on a farm. Off to the stadium!", "vi": "Ghi bàn! Will sống ở nông trại. Tới sân vận động thôi!"}, "q1": {"who": "leo", "v": "q1", "en": "Will’s teammates laugh at him. What does he do?", "vi": "Đồng đội cười nhạo Will. Will làm gì?"}, "w1": {"who": "leo", "v": "w1", "en": "Foul! Will is a brave pig. Try again!", "vi": "Phạm lỗi! Will là chú heo dũng cảm mà. Thử lại nhé!"}, "a1": {"who": "leo", "v": "a1", "en": "What a run! He never gives up!", "vi": "Cú bứt tốc tuyệt vời! Cậu ấy không bao giờ bỏ cuộc!"}, "q2": {"who": "leo", "v": "q2", "en": "When does the film come out in the USA?", "vi": "Phim ra rạp ở Mỹ vào ngày nào?"}, "w2": {"who": "leo", "v": "w2", "en": "Foul! Read the date again. Try again!", "vi": "Phạm lỗi! Đọc lại ngày chiếu nhé. Thử lại nào!"}, "a2": {"who": "leo", "v": "a2", "en": "And the winner is you! The twentieth of March!", "vi": "Và người chiến thắng là em! Ngày 20 tháng Ba!"}};
const SCENE = [{"vi": "CẢNH 1 · LỜI MỜI ĐẶC BIỆT", "head": "The invitation", "lines": [0, 1, 2, 3, 4], "opts": [["ON A FARM", "Ở nông trại", 1], ["IN A BIG CITY", "Ở thành phố lớn", 0]]}, {"vi": "CẢNH 2 · KHÔNG BỎ CUỘC", "head": "Never give up", "lines": [5, 6, 7, 8], "opts": [["HE DOES NOT GIVE UP AND TRIES HIS BEST", "Không bỏ cuộc, cố gắng hết sức", 1], ["HE GOES BACK HOME", "Bỏ về nhà", 0]]}, {"vi": "CẢNH 3 · CÔNG CHIẾU", "head": "On the big screen", "lines": [9], "opts": [["20TH MARCH", "Ngày 20 tháng Ba", 1], ["2ND MARCH", "Ngày 2 tháng Ba", 0]]}];
const KW = {"animated films": {"type": "n. phr. (animated film)", "vi": "phim hoạt hình"}, "inspiring": {"type": "adj.", "vi": "truyền cảm hứng"}, "once-in-a-lifetime": {"type": "adj.", "vi": "cả đời chỉ có một lần, hiếm có"}, "invitation": {"type": "n.", "vi": "lời mời"}, "competition": {"type": "n.", "vi": "cuộc thi đấu, giải đấu"}, "take part": {"type": "phr. v.", "vi": "tham gia"}, "teammates": {"type": "n. (teammate)", "vi": "đồng đội"}, "laugh at": {"type": "phr. v.", "vi": "cười nhạo"}, "make fun of": {"type": "phr. v.", "vi": "trêu chọc, chế giễu"}, "give up": {"type": "phr. v.", "vi": "bỏ cuộc"}, "tries his best": {"type": "v. phr. (try one’s best)", "vi": "cố gắng hết sức"}, "winner": {"type": "n.", "vi": "người chiến thắng"}, "hit the big screen": {"type": "v. phr.", "vi": "ra rạp, công chiếu ở rạp"}, "across the usa": {"type": "phr.", "vi": "trên khắp nước Mỹ"}};   // từ tô vàng trong phần truyện (không đổi khi thầy cô dùng đề khác)
const KW_RE = /\b(once-in-a-lifetime|hit the big screen|animated films|tries his best|across the usa|competition|make fun of|invitation|inspiring|take part|teammates|laugh at|give up|winner)\b/i;
const NAME = { leo: '🐱 Leo', mina: '👧 Mina', ben: '👦 Ben' };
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
  const G = useRef({ scene: -1, step: 'title', ln: -1, lnT: 0, sT: 0, okT: 0, wrongT: 0, who: 'mina', fade: 0, next: null, off: 0, x: 200 });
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
    if (s.ln != null) { G.current.ln = s.ln; G.current.lnT = performance.now(); setSeen(a => (a.includes(s.ln) ? a : [...a, s.ln])); }
    if (started.current && s.v) Sound.voice(s.v);
  }, []);
  const chain = (list, done) => Nghe.chain(list, say, done, id => timers.current.push(id), started, () => { clearLater(); chain(list, done); });
  const read = k => SCENE[k].lines.map(i => ({ who: 'doc', v: 'r' + i, en: LINES[i][0], vi: LINES[i][1], ln: i }));

  useEffect(() => { chain([SAY.t1, SAY.t2]); return () => { clearLater(); Sound.stopVoice(); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const enter = k => {   // vào cảnh k: đọc từng câu rồi hỏi tình huống
    clearLater(); setScene(k); setSeen([]); setWrong(false); setPop(null); setFlip(Math.random() < 0.5); mode(k, 'read');
    Sound.play(k === 1 ? 'coi' : 'magic');
    const r = cvRef.current.getBoundingClientRect(), hd = document.querySelector('header'), top = hd && getComputedStyle(hd).position === 'sticky' ? hd.offsetHeight : 0;
    if (r.top < top - 2) window.scrollTo(0, Math.max(0, window.scrollY + r.top - top - 6));   // điện thoại: kéo tranh vào tầm mắt khi sang cảnh mới
    chain(read(k), () => { mode(k, 'ask'); Sound.play('clap'); say(SAY['q' + k]); });
  };
  const go = k => { if (Nghe.cho(() => go(k))) return; Nghe.nghi(500); clearLater(); Sound.play('swoosh'); if (reduceMotion) { enter(k); return; } const g = G.current; g.fade = 0.0001; g.next = () => enter(k); };
  const touch = () => { started.current = true; Sound.unlock(); };
  const choose = w => { touch(); clearLater(); Sound.play('jingle'); setWho(w); G.current.who = w; chain([w === 'mina' ? SAY.hm : SAY.hb], () => go(0)); };
  const pick = ok => {
    touch(); if (G.current.step !== 'ask' || Nghe.busy()) return; clearLater();
    if (!ok) { G.current.wrongT = performance.now(); setWrong(true); Sound.play('wrong'); timers.current.push(setTimeout(() => Sound.play('coi'), 220)); say(SAY['w' + scene]); return; }
    const last = scene === 2; setWrong(false); G.current.okT = performance.now(); mode(scene, 'ok'); Sound.play('correct');
    timers.current.push(setTimeout(() => Sound.play('hoan'), 350)); if (last) { timers.current.push(setTimeout(() => Sound.play('fanfare'), 900), setTimeout(() => Sound.play('firework'), 1500)); }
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
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene < 0 ? 'title' : 's' + (scene + 1)} data-step={step} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: WILL THE PIG" />
        {scene < 0 && <div className="absolute inset-x-0 flex flex-col items-center text-center pointer-events-none font-pixel leading-none" style={{ top: '5%' }} data-title>
          <p className="text-yellow-300" style={{ fontSize: 'min(11vw, 14vh, 96px)', whiteSpace: 'nowrap', textShadow: '3px 0 0 #8c1420, -3px 0 0 #8c1420, 0 3px 0 #8c1420, 0 -3px 0 #8c1420, 3px 4px 0 #5a0a14' }} lang="en">WILL THE PIG</p>
          <p className="text-white bg-red-700/90 border-2 border-yellow-300 px-3 py-1 mt-[1.6%]" style={{ fontSize: 'max(12px, min(2.6vw, 3.4vh, 21px))', whiteSpace: 'nowrap' }}>Bình luận trực tiếp: Mèo Leo</p>
        </div>}
        {S && <p className="absolute left-[2%] top-[3%] font-pixel bg-black/75 text-yellow-300 border-2 border-yellow-300 px-2 leading-tight pointer-events-none" style={bar} data-tag="scene">{S.vi}</p>}
        {S && (step === 'read' || step === 'ask') && <p className="absolute right-[2%] top-[3%] font-pixel bg-black/75 text-white border-2 border-white px-2 leading-tight pointer-events-none" style={bar} data-count={rules.filter(i => seen.includes(i)).length}>📋 {rules.filter(i => seen.includes(i)).length}/{rules.length}</p>}
        {S && step === 'done' && <p className="absolute left-1/2 -translate-x-1/2 bottom-[3%] font-pixel bg-yellow-300 text-amber-950 border-4 border-black shadow-[4px_4px_0_#000] px-3 leading-tight pointer-events-none whitespace-nowrap" style={{ fontSize: 'max(15px, min(3.6vw, 28px))' }} data-tag="ok">{scene === 2 ? '🏆 WINNER!' : '⚽ GOAL!'}</p>}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[190px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-red-300 leading-none mb-1 flex-1">{NAME[sub.who] || '📖 Bài đọc'}{sub.ln != null && S ? ` · câu ${rules.indexOf(sub.ln) + 1}/${rules.length}` : ''}</p>
          <button type="button" onClick={() => { touch(); Sound.voice(sub.v); }} className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>
        </div>
        <p className="font-pixel text-[27px] leading-tight text-white" lang="en" data-line><Typed key={sub.n} text={sub.en} onWord={word} /></p>
        <p className="font-pixel text-[21px] leading-tight text-sky-100 mt-1">{sub.vi}</p>
        <div className="flex flex-wrap gap-3 justify-end mt-4">
          {step === 'title' && [['mina', '👧 MINA'], ['ben', '👦 BEN']].map(([k, n]) => <button key={k} type="button" data-hero={k} aria-pressed={who === k} className={who === k ? gold : blue} onClick={() => choose(k)}>{n}</button>)}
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
  "GET READY FOR WILL THE PIG",
  "one of the most exciting animated films this summer",
  "Will the Pig tells the inspiring story of a small pig named Will.",
  "He lives on a farm with many other animals.",
  "One day, Will gets a once-in-a-lifetime invitation to join a major sports competition in which only the strongest and fastest animals in the world can take part.",
  "At first, Will’s teammates laugh at him and make fun of him.",
  "They think he is too small and cannot help the team win.",
  "But Will does not give up.",
  "He tries his best to show that even a small animal can be a winner.",
  "Will the Pig will hit the big screen across the USA on 20th March."
];
const VOCAB = DECK ? DECK.vocab : {
  "animated films": { type: "n. phr. (animated film)", vi: "phim hoạt hình" },
  "inspiring": { type: "adj.", vi: "truyền cảm hứng" },
  "once-in-a-lifetime": { type: "adj.", vi: "cả đời chỉ có một lần, hiếm có" },
  "invitation": { type: "n.", vi: "lời mời" },
  "competition": { type: "n.", vi: "cuộc thi đấu, giải đấu" },
  "take part": { type: "phr. v.", vi: "tham gia" },
  "teammates": { type: "n. (teammate)", vi: "đồng đội" },
  "laugh at": { type: "phr. v.", vi: "cười nhạo" },
  "make fun of": { type: "phr. v.", vi: "trêu chọc, chế giễu" },
  "give up": { type: "phr. v.", vi: "bỏ cuộc" },
  "tries his best": { type: "v. phr. (try one’s best)", vi: "cố gắng hết sức" },
  "winner": { type: "n.", vi: "người chiến thắng" },
  "hit the big screen": { type: "v. phr.", vi: "ra rạp, công chiếu ở rạp" },
  "across the USA": { type: "phr.", vi: "trên khắp nước Mỹ" }
};
const VOCAB_RE = DECK ? DECK.re : /\b(once-in-a-lifetime|hit the big screen|animated films|tries his best|across the usa|competition|make fun of|invitation|inspiring|take part|teammates|laugh at|give up|winner)\b/gi;
const QUESTIONS = DECK ? DECK.questions : [
  {"type": "mc", "q": "Where does Will live?", "options": ["On a farm.", "In a big city.", "In a zoo.", "In a forest."], "answer": "On a farm.", "ev": 3, "explain": "Will sống **ở một nông trại** (on a farm) cùng nhiều con vật."},
  {"type": "mc", "q": "What does Will get one day?", "options": ["An invitation to a competition.", "A ticket to the cinema.", "A letter from his parents.", "A new pair of running shoes."], "answer": "An invitation to a competition.", "ev": 4, "explain": "Will nhận được **lời mời dự giải thể thao** (an invitation to join a sports competition)."},
  {"type": "mc", "q": "Why do Will’s teammates laugh at him?", "options": ["They think he is too small.", "They think he is too old.", "They think he is too slow.", "They think he is too lazy."], "answer": "They think he is too small.", "ev": 6, "explain": "Họ nghĩ Will **quá nhỏ bé** (too small) nên không giúp được đội."},
  {"type": "mc", "q": "When does the film hit the big screen in the USA?", "options": ["On 20th March.", "On 2nd March.", "On 20th May.", "On 12th March."], "answer": "On 20th March.", "ev": 9, "explain": "Phim ra rạp ngày **20 tháng Ba** (20th March)."},
  {"type": "tf", "q": "Will the Pig is an animated film.", "answer": "True", "ev": 1, "explain": "Đúng. Đây là **phim hoạt hình** (animated films)."},
  {"type": "tf", "q": "Will gives up when his teammates make fun of him.", "answer": "False", "ev": 7, "explain": "Sai. Will **không bỏ cuộc** (does not give up)."},
  {"type": "tf", "q": "Any animal can take part in the competition.", "answer": "False", "ev": 4, "explain": "Sai. **Chỉ** những con vật mạnh nhất và nhanh nhất thế giới (only the strongest and fastest)."},
  {"type": "gap", "q": "This is a ____ chance: it will never come again.", "options": ["once-in-a-lifetime", "everyday", "boring", "terrible"], "answer": "once-in-a-lifetime", "ev": 4, "explain": "Không bao giờ có lại (never come again) → **once-in-a-lifetime**: cả đời chỉ một lần."},
  {"type": "gap", "q": "Don’t ____ your friends. It makes them sad.", "options": ["make fun of", "look after", "take part in", "wait for"], "answer": "make fun of", "ev": 5, "explain": "Làm bạn buồn (sad) → **make fun of**: trêu chọc."},
  {"type": "gap", "q": "The film will ____ in March, so we can see it at the cinema then.", "options": ["hit the big screen", "give up", "make fun of us", "try its best"], "answer": "hit the big screen", "ev": 9, "explain": "Xem ở rạp (at the cinema) → **hit the big screen**: ra rạp."},
  {"type": "mc", "q": "What is the text?", "options": ["A film poster.", "A farm report.", "A sports lesson.", "A school notice."], "answer": "A film poster.", "ev": 0, "explain": "“**GET READY FOR** Will the Pig”: đây là lời giới thiệu trên **áp phích phim**."},
  {"type": "mc", "q": "Who is Will?", "options": ["A small pig.", "A strong horse.", "A fast dog.", "A young farmer."], "answer": "A small pig.", "ev": 2, "explain": "Will là **một chú heo nhỏ** (a small pig)."},
  {"type": "mc", "q": "Who does Will live with?", "options": ["Many other animals.", "Only his parents.", "His sports teacher.", "A famous actor."], "answer": "Many other animals.", "ev": 3, "explain": "Will sống cùng **nhiều con vật khác** (many other animals)."},
  {"type": "mc", "q": "What kind of competition does Will join?", "options": ["A sports competition.", "A singing competition.", "A cooking competition.", "A drawing competition."], "answer": "A sports competition.", "ev": 4, "explain": "Đó là **giải thể thao lớn** (a major sports competition)."},
  {"type": "mc", "q": "Which animals can take part in the competition?", "options": ["The strongest and fastest.", "The smallest and cutest.", "The oldest and tallest.", "The youngest and quietest."], "answer": "The strongest and fastest.", "ev": 4, "explain": "Chỉ **những con mạnh nhất và nhanh nhất** (the strongest and fastest)."},
  {"type": "mc", "q": "What does Will want to show?", "options": ["A small animal can win.", "A farm is a fun place.", "Big animals are lazy.", "Sports are dangerous."], "answer": "A small animal can win.", "ev": 8, "explain": "Will muốn chứng tỏ **con vật nhỏ bé cũng có thể chiến thắng**."},
  {"type": "mc", "q": "What does Will do when others laugh at him?", "options": ["He tries his best.", "He goes back home.", "He laughs at them too.", "He leaves the team."], "answer": "He tries his best.", "ev": [7, 8], "explain": "Will không bỏ cuộc mà **cố gắng hết sức** (tries his best)."},
  {"type": "mc", "q": "What is the main message of the film?", "options": ["Never give up.", "Eat healthy food.", "Protect wild animals.", "Always tell the truth."], "answer": "Never give up.", "ev": [7, 8], "explain": "Bài học của phim: **đừng bao giờ bỏ cuộc** (never give up)."},
  {"type": "tf", "q": "Will lives alone on a farm.", "answer": "False", "ev": 3, "explain": "Sai. Will sống **cùng nhiều con vật khác** (with many other animals)."},
  {"type": "tf", "q": "The story of Will is inspiring.", "answer": "True", "ev": 2, "explain": "Đúng. Bài viết: “the **inspiring** story”, câu chuyện truyền cảm hứng."},
  {"type": "tf", "q": "Will’s teammates think he can help the team win.", "answer": "False", "ev": 6, "explain": "Sai. Họ nghĩ Will **không thể** giúp đội thắng (cannot help the team win)."},
  {"type": "tf", "q": "At first, Will’s teammates are not nice to him.", "answer": "True", "ev": 5, "explain": "Đúng. Lúc đầu họ **cười nhạo và trêu chọc** Will."},
  {"type": "tf", "q": "Will tries his best in the competition.", "answer": "True", "ev": 8, "explain": "Đúng. “He **tries his best**”: Will cố gắng hết sức."},
  {"type": "tf", "q": "The film comes out in the USA on 2nd March.", "answer": "False", "ev": 9, "explain": "Sai. Phim ra rạp ngày **20 tháng Ba**, không phải ngày 2."},
  {"type": "gap", "q": "Cartoons are ____ for both children and adults.", "options": ["animated films", "invitations", "teammates", "competitions"], "answer": "animated films", "ev": 1, "explain": "Cartoons chính là **phim hoạt hình** (animated films)."},
  {"type": "gap", "q": "We got an ____ to Nam’s birthday party.", "options": ["invitation", "competition", "animation", "attraction"], "answer": "invitation", "ev": 4, "explain": "Được mời tới tiệc sinh nhật: **an invitation** (lời mời)."},
  {"type": "gap", "q": "Only strong runners can ____ in this race.", "options": ["take part", "give up", "laugh", "sit down"], "answer": "take part", "ev": 4, "explain": "**Take part** in: tham gia."},
  {"type": "gap", "q": "Keep trying! Never ____!", "options": ["give up", "take part", "have fun", "stand up"], "answer": "give up", "ev": 7, "explain": "Cứ cố lên (keep trying), đừng **give up** (bỏ cuộc)."},
  {"type": "gap", "q": "The people who play in the same team as you are your ____.", "options": ["teammates", "winners", "actors", "farmers"], "answer": "teammates", "ev": 5, "explain": "Người chơi cùng đội là **đồng đội** (teammates)."},
  {"type": "gap", "q": "The person who comes first in a race is the ____.", "options": ["winner", "teammate", "farmer", "invitation"], "answer": "winner", "ev": 8, "explain": "Về nhất là **người chiến thắng** (winner)."}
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
      <h3 className="font-pixel text-3xl text-red-800 text-center leading-none mb-1">🐷 {L(0)}</h3>
      <p className="text-center text-slate-700 italic text-[17px] mb-2">⭐ {L(1)}</p>
      {[[2, 3, 4], [5, 6, 7, 8], [9]].map((ps, k) => <p key={k} data-para={k + 1} className={`indent-6 ${k ? 'mt-3' : ''}`}>{ps.map(i => <React.Fragment key={i}>{L(i)} </React.Fragment>)}</p>)}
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
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Áp phích phim · Will the Pig"}</h2>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">WILL THE PIG</h1>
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
