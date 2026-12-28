/* =====================================================================
   A WEEK IN A GER · MONGOLIA — Bài 50, Lớp 8 · Unit 6: Lifestyles (Reading)
   Bài đọc, câu hỏi do Claude viết mới theo chủ đề Unit 6 (không chép sách). Sinh từ tools/unit8/bai-50/ (data.py, art.py, gen.py) và tools/unit6/intro.jsx: sửa ở đó rồi chạy lại.
   Khung: bài 39; mã chung: bài 40. Giọng Kokoro thu sẵn (không dùng giọng trình duyệt).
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
import IMG_STEPPE from './img/steppe.webp';
import IMG_TRONG from './img/trong.webp';
import S_KHUNG from './img/khung.png';
import S_LEU from './img/leu.png';
import S_TUYA from './img/tuya.png';
import S_BAN from './img/ban.png';
import S_DE from './img/de.png';
const SPR_SRC = { khung: S_KHUNG, leu: S_LEU, tuya: S_TUYA, ban: S_BAN, de: S_DE };

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/thames.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  grasslandBg: IMG_STEPPE,   // Thảo nguyên Mông Cổ mùa hè
  insideGerBg: IMG_TRONG,   // Trong lều buổi tối, bếp lửa ấm
};
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  grasslandBg: { name: "Thảo nguyên Mông Cổ mùa hè", hint: "Ảnh ngang 16:9" },
  insideGerBg: { name: "Trong lều buổi tối, bếp lửa ấm", hint: "Ảnh ngang 16:9" },
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-50';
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
      const fallback = () => {};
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

/* ========================= TRANH & HOẠT CẢNH UNIT 6 ========================= */
function sparkles(g, t, x, y, r, n = 6) {
  if (reduceMotion) return;
  for (let k = 0; k < n; k++) {
    const a = t / 500 + k * (6.283 / n), d = r * (0.6 + 0.4 * Math.sin(t / 300 + k)), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, z = 1 + (Math.sin(t / 150 + k * 2) + 1);
    g.fillStyle = k % 2 ? '#fff6c0' : '#ffffff'; g.fillRect(px - z / 2, py, z, 1); g.fillRect(px, py - z / 2, 1, z);
  }
}
function shadow(g, x, y, w) { g.fillStyle = 'rgba(10,10,30,.28)'; g.beginPath(); g.ellipse(x, y, w, w * 0.22, 0, 0, 7); g.fill(); }
const breathe = (t, k = 0) => (reduceMotion ? 0 : Math.sin(t / 480 + k) * 0.012);
const SPR = {};
Object.keys(SPR_SRC).forEach(k => { const im = new Image(); im.src = SPR_SRC[k]; SPR[k] = im; });
const okImg = im => !!(im && im.complete && im.naturalWidth);
function drawBg(g, I, key) { if (I[key]) cover(g, I[key], 0, 0, W, H); else { g.fillStyle = '#7ab8e8'; g.fillRect(0, 0, W, 110); g.fillStyle = '#7aa860'; g.fillRect(0, 110, W, 70); } }
const person = (g, k, x, by, h, t, flip = 1) => { if (!okImg(SPR[k])) return; shadow(g, x, by, SPR[k].width / SPR[k].height * h * 0.42); sprite(g, SPR[k], x, by, h, flip, 0, breathe(t, x)); };
const GH = 84;   // chiều cao căn lều trên màn (khung 320x180)
/* Vẽ lều (khung gỗ hoặc lều xong), chỉ hiện phần từ mặt đất lên tới tỉ lệ up (0..1) */
function hut(g, k, x, by, h, up = 1) { const im = SPR[k]; if (!okImg(im) || up <= 0) return; const w = im.width / im.height * h; g.save(); if (up < 1) { g.beginPath(); g.rect(x - w / 2 - 4, by - h * up, w + 8, h * up + 4); g.clip(); } sprite(g, im, x, by, h, 1, 0, 0); g.restore(); }
function hutShadow(g, x, by, h) { if (okImg(SPR.leu)) shadow(g, x, by - 1, SPR.leu.width / SPR.leu.height * h * 0.52); }
/* Khói bếp bay lên từ đỉnh lều */
function smoke(g, x, y, t) { if (reduceMotion) return; for (let k = 0; k < 6; k++) { const q = ((t / 2600 + k / 6) % 1), r = 2 + q * 6; g.fillStyle = `rgba(245,245,250,${0.42 * (1 - q)})`; g.beginPath(); g.arc(x + Math.sin(q * 5 + k) * 3 + q * 12, y - q * 34, r, 0, 7); g.fill(); } }
/* Dê gặm cỏ: đứng yên, lâu lâu cúi đầu */
function goat(g, x, by, h, t, ph = 0, flip = 1) { if (!okImg(SPR.de)) return; const c = reduceMotion ? 0 : Math.max(0, Math.sin(t / 900 + ph)) * 0.05; shadow(g, x, by, SPR.de.width / SPR.de.height * h * 0.4); sprite(g, SPR.de, x, by, h, flip, -c * flip, 0); }
/* Nhà gạch cao: đáp án sai ở câu hỏi */
function brickHouse(g, x, by, a) {
  if (a <= 0) return; const w = 50, h = 104, L = Math.round(x - w / 2), T = by - h; g.save(); g.globalAlpha = a; shadow(g, x, by, 32);
  g.fillStyle = '#7d2f22'; g.fillRect(L, T, w, h); g.fillStyle = '#b4503a'; g.fillRect(L + 1.5, T + 1.5, w - 3, h - 3);
  for (let r = 0; r < 25; r++) { g.fillStyle = '#8f3a2b'; g.fillRect(L + 1.5, T + 1.5 + r * 4, w - 3, 0.7); for (let c = 0; c < 7; c++) g.fillRect(L + 4 + c * 7 + (r % 2) * 3.5, T + 1.5 + r * 4, 0.7, 4); }
  g.fillStyle = 'rgba(40,10,20,.22)'; g.fillRect(x + w / 2 - 10, T, 10, h);
  g.fillStyle = '#4a3a44'; g.fillRect(L - 3, T - 5, w + 6, 7); g.fillStyle = '#6a5866'; g.fillRect(L - 3, T - 5, w + 6, 2);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const X = L + 8 + c * 21, Y = T + 9 + r * 20; g.fillStyle = '#f0e6d2'; g.fillRect(X - 1.5, Y - 1.5, 16, 14); g.fillStyle = '#5a9bc8'; g.fillRect(X, Y, 13, 11); g.fillStyle = '#a8d8f0'; g.fillRect(X, Y, 5, 5); g.fillStyle = '#f0e6d2'; g.fillRect(X + 6, Y, 1.2, 11); }
  g.fillStyle = '#3b2418'; g.fillRect(x - 6, by - 17, 12, 17); g.fillStyle = '#6b4128'; g.fillRect(x - 4.5, by - 15.5, 9, 15.5); g.fillStyle = '#f2c14e'; g.fillRect(x + 2, by - 8, 1.6, 1.6); g.restore();
}
function artTitle(g, I, t) { hutShadow(g, 116, 153, GH); hut(g, 'leu', 116, 153, GH); smoke(g, 116, 153 - GH + 2, t); person(g, 'tuya', 206, 163, 62, t); person(g, 'ban', 238, 165, 62, t, -1); goat(g, 284, 156, 30, t); goat(g, 34, 168, 30, t, 2, -1); }
let okAt = 0;
function artAsk(g, I, t, st) {
  if (st === 'askOk') { if (!okAt) okAt = t; } else okAt = 0;
  const k = okAt ? Math.min(1, (t - okAt) / 900) : 0, hop = okAt && !reduceMotion && t - okAt < 1500 ? Math.abs(Math.sin((t - okAt) / 190)) * 6 * (1 - (t - okAt) / 1500) : 0;
  hutShadow(g, 88, 152, GH); if (k > 0) glow(g, 88, 112, 74, '255,240,170', 0.45 * k); hut(g, 'leu', 88, 152 - hop * 0.3, GH); smoke(g, 88, 152 - GH + 2, t);
  brickHouse(g, 252, 152 + k * 10, 1 - k);   // chọn đúng: toà nhà gạch mờ đi, còn lại căn lều
  person(g, 'ban', 176, 166 - hop, 62, t, okAt || Math.sin(t / 1400) > 0 ? -1 : 1); if (k > 0) { g.save(); g.globalAlpha = k; goat(g, 262, 156, 30, t); g.restore(); }
}
/* Dựng lều: khung gỗ mọc lên trước, rồi phủ vải nỉ từ dưới lên; trời ngả chiều dần, xong thì bếp đỏ lửa */
function artHold(g, I, t, p, moving) {
  const a = Math.min(1, p / 0.45), b = Math.max(0, Math.min(1, (p - 0.5) / 0.48)), X = 160, by = 148;
  if (p > 0) { const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, `rgba(255,120,60,${0.26 * p})`); s.addColorStop(0.55, `rgba(255,190,90,${0.3 * p})`); s.addColorStop(1, `rgba(120,50,60,${0.16 * p})`); g.fillStyle = s; g.fillRect(0, 0, W, H); }
  goat(g, 292, 138, 25, t, 1); goat(g, 268, 143, 27, t, 3);
  if (a > 0) hutShadow(g, X, by, GH);
  if (b < 1) hut(g, 'khung', X, by, GH, a); hut(g, 'leu', X, by, GH, b);
  if (b > 0 && b < 1) { const w = okImg(SPR.leu) ? SPR.leu.width / SPR.leu.height * GH : 120, y = by - GH * b, r = b < 0.55 ? 1 : 1 - (b - 0.55) / 0.45 * 0.8; g.fillStyle = '#b9ab90'; g.fillRect(X - w * r / 2, y - 1.6, w * r, 3.2); g.fillStyle = '#fff8e6'; g.fillRect(X - w * r / 2, y - 1.6, w * r, 1.3); }   // mép cuộn vải nỉ
  if (moving && !reduceMotion && p < 1) for (let k = 0; k < 5; k++) { const q = ((t / 520 + k / 5) % 1); g.fillStyle = `rgba(226,206,150,${0.6 * (1 - q)})`; g.beginPath(); g.arc(X + (k % 2 ? 1 : -1) * (60 + q * 16 + k * 2), by - q * 9, 1.5 + q * 3, 0, 7); g.fill(); }
  const n = moving && !reduceMotion && p < 1 ? 1 : 0, u = n * Math.abs(Math.sin(t / 130)) * 3, v = n * Math.abs(Math.sin(t / 130 + 1.6)) * 3;
  person(g, 'tuya', 66, by + 6 - u, 60, t); person(g, 'ban', 246, by + 7 - v, 60, t, -1);
  if (p >= 1) { glow(g, X, by - 20, 26, '255,190,90', reduceMotion ? 0.5 : 0.45 + 0.1 * Math.sin(t / 160)); smoke(g, X, by - GH + 2, t); }
}
/* Trong lều buổi tối: ánh bếp lập loè, nốt nhạc bay lên */
function artCards(g, I, t) {
  glow(g, STOVE[0], STOVE[1], 46, '255,170,70', reduceMotion ? 0.35 : 0.32 + 0.1 * Math.sin(t / 120) * Math.sin(t / 310));
  person(g, 'tuya', 106, 179, 30, t); person(g, 'ban', 208, 179, 30, t, -1);
  if (!reduceMotion) { g.save(); g.font = 'bold 13px VT323, monospace'; g.textAlign = 'center'; for (let k = 0; k < 4; k++) { const q = ((t / 3200 + k / 4) % 1); g.globalAlpha = Math.sin(q * 3.14); g.fillStyle = k % 2 ? '#ffe27a' : '#9be7ff'; g.fillText(k % 2 ? '♪' : '♫', 60 + k * 66 + Math.sin(q * 7 + k) * 6, 88 - q * 52); } g.restore(); }
}
const STOVE = [157, 156];


/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  t1: { who: "The writer", v: "v1", en: "Last summer, I spent a week with a [nomadic] family in Mongolia.", vi: "Hè năm ngoái, mình ở một tuần với một gia đình [du mục] ở Mông Cổ." },
  go: { who: "Lan", v: "n0", en: "Let’s visit a [ger] in Mongolia!", vi: "Cùng tới thăm một [căn lều ger] ở Mông Cổ nào!" },
  q1: { who: "Lan", v: "n1", en: "Which one is a ger? Find the [round white tent]!", vi: "Đâu là ger? Hãy tìm [căn lều tròn màu trắng]!" },
  w1: { who: "Gợi ý", v: "w1", en: "Not that one! A ger is round and covered with [felt].", vi: "Chưa đúng! Ger hình tròn và phủ [vải nỉ]." },
  a1: { who: "The writer", v: "v2", en: "Their home is a ger, a round white [tent] with a small wooden door.", vi: "Nhà của họ là ger, một căn [lều] tròn màu trắng có cánh cửa gỗ nhỏ." },
  q2: { who: "Tuya", v: "n2", en: "We are at the new place. Hold the button to [put up the ger]!", vi: "Tới chỗ mới rồi. Nhấn giữ nút để [dựng lều]!" },
  a3: { who: "The writer", v: "v3", en: "When we [reached] the new place, we put it up again before dinner.", vi: "Khi [tới] chỗ mới, chúng mình dựng lều lại trước bữa tối." },
  q3: { who: "Lan", v: "n3", en: "Open the [three cards] about life in a ger!", vi: "Mở [ba thẻ] về cuộc sống trong lều nhé!" },
  u0: { who: "1. Morning", v: "v4", en: "Every morning, I got up at five o’clock and helped Tuya, the daughter, [milk the goats].", vi: "Sáng nào mình cũng dậy lúc năm giờ và giúp Tuya, con gái chủ nhà, [vắt sữa dê]." },
  u1: { who: "2. Evening", v: "v5", en: "There was no Internet, so in the evening the family sang songs and told stories.", vi: "Không có Internet nên buổi tối cả nhà hát và kể chuyện." },
  u2: { who: "3. Manners", v: "v6", en: "If you visit a ger, don’t step on the [doorstep].", vi: "Nếu tới thăm một căn ger, đừng giẫm lên [ngưỡng cửa]." },
  fin: { who: "The writer", v: "v7", en: "If I have a [chance], I will go back next summer.", vi: "Nếu có [cơ hội], mình sẽ quay lại vào mùa hè tới." }
};
const plainText = s => s.replace(/[[\]]/g, '');
const CFG = {
 "sub": "⛺ A ger · 🐐 Goats · 🌾 Fresh grass",
 "start": "GO TO MONGOLIA 🐎",
 "startS": "jingle",
 "ask": "⛺ Which one is a ger?",
 "opts": [
  [
   "THE ROUND WHITE TENT",
   1
  ],
  [
   "THE TALL BRICK HOUSE",
   0
  ]
 ],
 "okTag": "✅ Wood + felt from sheep’s wool",
 "holdL": "HOLD TO PUT UP THE GER 🔨",
 "holdS": "pop",
 "endS": "cheer",
 "stops": [
  [
   0,
   "Wood"
  ],
  [
   0.5,
   "Felt"
  ],
  [
   1,
   "Home"
  ]
 ],
 "doneTag": "⛺ Ready before dinner!",
 "meter": "🔨 BUILDING",
 "toSpots": "LIFE IN A GER ▶",
 "spots": [
  [
   "1. MORNING",
   "🐐",
   "🐐 5:00 · milk the goats",
   "u0"
  ],
  [
   "2. EVENING",
   "🎶",
   "🎶 No Internet · songs and stories",
   "u1"
  ],
  [
   "3. MANNERS",
   "🚪",
   "🚪 Don’t step on the doorstep",
   "u2"
  ]
 ],
 "card": "📖 A WEEK IN A GER",
 "items": [
  [
   "⛺",
   "A round white tent",
   "khung gỗ, phủ vải nỉ từ lông cừu"
  ],
  [
   "🐑",
   "Moves 4 times a year",
   "đi tìm cỏ non cho cừu, dê, ngựa"
  ],
  [
   "🎶",
   "No Internet",
   "buổi tối hát và kể chuyện"
  ],
  [
   "🍵",
   "Hot tea for guests",
   "khách tới luôn có trà nóng"
  ]
 ],
 "h1": "A WEEK IN A GER · MONGOLIA",
 "bg": [
  "grasslandBg",
  "grasslandBg",
  "insideGerBg",
  "grasslandBg"
 ]
};
const SLOT_X = [17, 50, 83];   // % chiều ngang của 3 thẻ

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', prog: 0, holding: false, wrongT: 0, okT: 0, fullT: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [step, setStep] = useState('ask');   // visit: ask → askOk → hold → arrived → done | cards: open → done
  const [locked, setLocked] = useState(false);
  const [wrong, setWrong] = useState('');
  const [pct, setPct] = useState(0);
  const [opened, setOpened] = useState([]);
  const [last, setLast] = useState(-1);
  const [flip, setFlip] = useState(false);   // xáo vị trí 2 lựa chọn

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const timers = useRef([]);
  const later = (ms, fn) => { timers.current.push(setTimeout(fn, ms)); };
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const [sub, setSub] = useState(SUBS.t1);
  const say = useCallback(s => { if (Nghe.cho(() => say(s))) return; Nghe.moi(started, () => say(s)); setSub(s); if (started.current && s.v) Sound.voice(s.v); }, []);
  const chain = (list, done) => Nghe.chain(list, say, done, id => timers.current.push(id), started, () => { clearLater(); chain(list, done); });   // câu trước đọc hết mới sang câu sau
  const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); clearLater(); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const g = G.current;
    clearLater();
    if (scene === 'title') chain([SUBS.t1, SUBS.go]);
    if (scene === 'visit') { g.okT = 0; g.prog = 0; g.fullT = 0; g.holding = false; setPct(0); setStep('ask'); setLocked(false); setWrong(''); setFlip(Math.random() < 0.5); chain([SUBS.q1]); }
    if (scene === 'cards') { setOpened([]); setLast(-1); setStep('open'); setLocked(false); chain([SUBS.q3]); }
    if (scene === 'finish') { saveProgress({ story: 1 }); Sound.play('done'); chain([SUBS.fin]); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); let raf, lastT = 0, lastPct = -1, tick = 0;
    const frame = now => {
      const g = G.current, dt = lastT ? Math.min(100, now - lastT) : 16; lastT = now;
      const I = imgsRef.current, S = g.scene, st = cv.dataset.step;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (S === 'visit' && g.holding && g.prog < 1) {
        g.prog = Math.min(1, g.prog + dt / 5200);
        tick += dt; if (tick > 300) { tick = 0; Sound.play(CFG.holdS); }
        const v = Math.floor(g.prog * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.prog);
        if (g.prog >= 1) { g.holding = false; g.fullT = now; Sound.play(CFG.endS); later(400, () => Sound.play('sparkle')); setStep('arrived'); chain([SUBS.a3], () => setStep('done')); }
      }
      if (g.prog === 0) lastPct = -1;
      const sh = g.wrongT && now - g.wrongT < 400 && !reduceMotion ? Math.round(Math.sin((now - g.wrongT) / 30) * 3) : 0;
      ctx.save(); ctx.translate(sh, 0);
      const hold = S === 'visit' && /^(hold|arrived|done)$/.test(st || '');
      drawBg(ctx, I, S === 'title' || S === 'finish' ? CFG.bg[0] : S === 'cards' ? CFG.bg[2] : hold ? CFG.bg[1] : CFG.bg[3]);
      if (S === 'title') artTitle(ctx, I, now);
      if (S === 'visit' && !hold) { artAsk(ctx, I, now, st); if (g.okT && now - g.okT < 2500) sparkles(ctx, now, 160, 80, 50, 10); }
      if (hold) { artHold(ctx, I, now, g.prog, g.holding); if (g.fullT && now - g.fullT < 3000) sparkles(ctx, now, 160, 90, 60, 12); }
      if (S === 'cards') { ctx.fillStyle = 'rgba(8,8,24,.42)'; ctx.fillRect(0, 0, W, H); artCards(ctx, I, now); }
      if (S === 'finish') { ctx.fillStyle = 'rgba(10,8,20,.45)'; ctx.fillRect(0, 0, W, H); }
      ctx.restore();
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
  const pick = (ok, label) => {
    touch(); if (locked) return; clearLater();
    if (!ok) { G.current.wrongT = performance.now(); setWrong(label); Sound.play('wrong'); say(SUBS.w1); return; }
    G.current.okT = performance.now(); setWrong(''); setLocked(true); setStep('askOk'); Sound.play('correct'); later(250, () => Sound.play('sparkle'));
    chain([SUBS.a1], () => { setLocked(false); setStep('hold'); say(SUBS.q2); });
  };
  const unlock = k => {
    touch(); if (locked || opened.includes(k)) return; clearLater();
    Sound.play('unlock'); const n = [...opened, k]; setOpened(n); setLast(k); setLocked(true);
    chain([SUBS[CFG.spots[k][3]]], () => { setLocked(false); if (n.length === 3) setStep('done'); });
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-red-800 text-white shadow-[inset_-3px_-3px_0_#450a0a,inset_3px_3px_0_#f87171,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-amber-950 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const big = { fontSize: 'max(13.5px, min(3vw, 21px))' }, opts = flip ? CFG.opts.slice().reverse() : CFG.opts, inHold = /^(hold|arrived|done)$/.test(step), q = step === 'hold' ? pct / 100 : 1;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} data-step={step} className="w-full h-full block pixelated" role="img" aria-label={'Màn chơi pixel: ' + CFG.h1} />
        {scene === 'title' && <div className="absolute left-[10%] right-[10%] top-[5%] bg-black/70 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none" data-title>
          <p className="text-white drop-shadow-[2px_2px_0_#b91c1c]" style={{ fontSize: 'min(4.4vw, 34px)' }} lang="en">{CFG.h1}</p>
          <p className="text-sky-100 mt-1" style={{ fontSize: 'max(12px, min(2.5vw, 18px))' }} lang="en">{CFG.sub}</p>
        </div>}
        {scene === 'visit' && step === 'ask' && <p className={`${tag} left-[3%] top-[4%] bg-white max-w-[94%]`} data-ask style={big} lang="en">{CFG.ask}</p>}
        {scene === 'visit' && step === 'askOk' && <p className={`${tag} left-[3%] top-[4%] bg-yellow-300 max-w-[94%]`} data-tag="ask" style={big} lang="en">{CFG.okTag}</p>}
        {scene === 'visit' && inHold && <div className="absolute inset-x-[4%] bottom-[3%] pointer-events-none font-pixel" data-stops>
          <div className="relative h-[8px] bg-slate-900 border-2 border-white mx-[8%]"><div className="absolute inset-y-0 left-0 bg-yellow-300" style={{ width: q * 100 + '%' }} /></div>
          <div className="flex justify-between mt-1">{CFG.stops.map(s => <span key={s[1]} className={`px-1 border-2 leading-none whitespace-nowrap ${q >= s[0] ? 'bg-yellow-300 text-amber-950 border-black' : 'bg-slate-800 text-slate-300 border-slate-500'}`} data-stop={s[1]} data-on={q >= s[0] ? 1 : 0} style={{ fontSize: 'max(11.5px, min(2.6vw, 17px))' }} lang="en">{s[1]}</span>)}</div>
        </div>}
        {scene === 'visit' && step === 'hold' && <p className="absolute font-pixel text-white bg-black/70 border-2 border-white px-1 pointer-events-none leading-none" data-trip={Math.round(q * 100)} style={{ right: '3%', top: '4%', fontSize: 'max(11.5px, min(2.6vw, 17px))' }} lang="en">{CFG.meter} · {Math.round(q * 100)}%</p>}
        {scene === 'visit' && (step === 'arrived' || step === 'done') && <p className={`${tag} left-[3%] top-[4%] max-w-[66%] bg-yellow-300`} data-tag="hold" style={big} lang="en">{CFG.doneTag}</p>}
        {scene === 'cards' && last >= 0 && <p className={`${tag} left-[3%] top-[4%] max-w-[94%] bg-yellow-300`} data-tag={'spot' + last} style={big} lang="en">{CFG.spots[last][2]}</p>}
        {scene === 'cards' && CFG.spots.map((s, k) => { const on = opened.includes(k); return (
          <div key={k} className={`absolute -translate-x-1/2 w-[29%] text-center font-pixel border-4 pointer-events-none leading-none py-[1.6%] ${on ? 'bg-yellow-300 text-amber-950 border-black shadow-[0_0_0_3px_#fff]' : 'bg-slate-900/85 text-slate-300 border-slate-500'}`} style={{ left: SLOT_X[k] + '%', top: '52%' }} data-card={k} data-on={on ? 1 : 0}>
            <p style={{ fontSize: 'min(8vw, 60px)', lineHeight: 1.05 }}>{on ? s[1] : '🔒'}</p>
            <p className="mt-1" style={{ fontSize: 'max(12px, min(2.6vw, 18px))' }} lang="en">{s[0]}</p>
          </div>); })}
        {scene === 'finish' && (
          <div className="absolute inset-x-[4%] top-[5%] bg-[#fffaf0] border-4 border-slate-900 shadow-[4px_4px_0_#000] pointer-events-none font-pixel" data-board style={{ backgroundImage: 'repeating-linear-gradient(45deg,#c8102e 0 8px,#fffaf0 8px 16px,#1d3a8a 16px 24px,#fffaf0 24px 32px)', padding: 6 }}>
            <div className="bg-[#fffaf0] px-2 py-1">
              <p className="text-center leading-none text-red-700" style={{ fontSize: 'min(3.8vw, 28px)' }} lang="en">{CFG.card}</p>
              <ul className="grid grid-cols-2 gap-x-2 gap-y-[0.5vw] sm:gap-y-1 mt-1" style={{ fontSize: 'max(12px, min(2.6vw, 18px))' }}>
                {CFG.items.map(it => <li key={it[1]} className="leading-tight text-slate-900 border-l-4 border-yellow-400 pl-1">{it[0]} <b lang="en">{it[1]}</b><br /><span className="text-slate-600">{it[2]}</span></li>)}
              </ul>
            </div>
          </div>)}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-red-300 leading-none mb-1 flex-1">{sub.who}</p>
          <button type="button" onClick={() => { touch(); Sound.voice(sub.v); }} className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-red-100 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => { Sound.play(CFG.startS); go('visit'); })}>{CFG.start}</button>}
          {scene === 'visit' && step === 'ask' && opts.map(([label, ok]) =>
            <button key={label} className={`${plain} ${wrong === label ? 'ring-4 ring-rose-400' : ''}`} data-ok={!!ok} onClick={() => pick(ok, label)}>{label}</button>)}
          {scene === 'visit' && step === 'hold' && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp} aria-label={'Nhấn giữ: ' + CFG.holdL}>
              <span className="relative">{CFG.holdL} · {pct}%</span>
            </button>)}
          {scene === 'visit' && step === 'done' && <button className={gold} onClick={click(() => go('cards'))}>{CFG.toSpots}</button>}
          {scene === 'cards' && step === 'open' && CFG.spots.map((s, k) => <button key={k} className={opened.includes(k) ? `${btn} bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]` : plain} disabled={locked || opened.includes(k)} aria-pressed={opened.includes(k)}
            data-spot={k} onClick={() => unlock(k)}>{opened.includes(k) ? '✓' : '🔒'} {s[0]}</button>)}
          {scene === 'cards' && step === 'done' && <button className={gold} onClick={click(() => go('finish'))}>FINISH ▶</button>}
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


/* ========================= PHẦN 2: GAME BÀI HỌC ========================= */
// Dòng 0 là tiêu đề. 6 câu hỏi đầu là đề gốc (tỉ lệ dạng câu mỗi lần chơi).
const SENTENCES = DECK ? DECK.sentences : [
  "A Week in a Ger",
  "Last summer, I spent a week with a nomadic family in Mongolia.",
  "Their home is a ger, a round white tent with a small wooden door.",
  "It is made of wood and covered with felt, a thick cloth made from sheep’s wool.",
  "The family keeps sheep, goats and horses, so they have to look for fresh grass.",
  "They move to a new place about four times a year.",
  "On my second day, it was time to move.",
  "Everyone helped, and we took the ger down in about an hour.",
  "When we reached the new place, we put it up again before dinner.",
  "Life there was very different from my life in the city.",
  "Every morning, I got up at five o’clock and helped Tuya, the daughter, milk the goats.",
  "There was no Internet, so in the evening the family sang songs and told stories.",
  "“If you visit a ger, don’t step on the doorstep,” Tuya told me.",
  "“If guests come, we always give them a bowl of hot tea,” she added.",
  "I missed my phone at first, but after a few days I forgot about it.",
  "If I have a chance, I will go back next summer."
];
const PARAS = [[1, 2, 3], [4, 5, 6, 7, 8], [9, 10, 11], [12, 13], [14, 15]];
const VOCAB = DECK ? DECK.vocab : {
  "nomadic": { type: "adj.", vi: "du mục, nay đây mai đó" },
  "tent": { type: "n.", vi: "lều" },
  "felt": { type: "n.", vi: "vải nỉ dày làm từ lông thú" },
  "wool": { type: "n.", vi: "len, lông cừu" },
  "reached": { type: "V-ed (reach)", vi: "đã tới nơi" },
  "milk the goats": { type: "v. phr.", vi: "vắt sữa dê" },
  "doorstep": { type: "n.", vi: "bậc cửa, ngưỡng cửa" },
  "guests": { type: "n. (guest)", vi: "khách" },
  "missed": { type: "V-ed (miss)", vi: "đã nhớ, thấy thiếu" },
  "chance": { type: "n.", vi: "cơ hội" }
};
const VOCAB_RE = DECK ? DECK.re : /\b(milk the goats|doorstep|nomadic|reached|guests|missed|chance|tent|felt|wool)\b/gi;
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: "The writer spent a week with a family in Mongolia.", answer: "True", ev: 1,
    explain: "Đúng. Tác giả ở **một tuần** (a week) với một gia đình du mục." },
  { type: 'tf', q: "The family lives in the same place all year.", answer: "False", ev: 5,
    explain: "Sai. Họ chuyển chỗ khoảng **bốn lần một năm** (about four times a year)." },
  { type: 'gap', q: "Felt is made from sheep’s ____.", options: ["wool", "milk", "grass", "wood"], answer: "wool", ev: 3,
    explain: "Vải nỉ làm từ **lông cừu** (sheep’s wool)." },
  { type: 'gap', q: "Tuya’s family gives every guest a bowl of hot ____.", options: ["tea", "soup", "rice", "water"], answer: "tea", ev: 13,
    explain: "Khách tới nhà luôn được mời **một bát trà nóng** (hot tea)." },
  { type: 'mc', q: "Why does the family have to move?", options: ["To find fresh grass for their animals", "To be near a big city", "To get the Internet", "To visit their friends"], answer: "To find fresh grass for their animals", ev: 4,
    explain: "Nhà nuôi cừu, dê, ngựa nên phải đi **tìm cỏ non** (look for fresh grass)." },
  { type: 'mc', q: "What did the family do in the evening?", options: ["They sang songs and told stories.", "They watched films.", "They milked the goats.", "They played games on the phone."], answer: "They sang songs and told stories.", ev: 11,
    explain: "Không có Internet nên buổi tối cả nhà **hát và kể chuyện**." },
  { type: 'tf', q: "A ger has a wooden door.", answer: "True", ev: 2,
    explain: "Đúng. Lều có **một cánh cửa gỗ nhỏ** (a small wooden door)." },
  { type: 'tf', q: "It took a whole day to take the ger down.", answer: "False", ev: 7,
    explain: "Sai. Mọi người dỡ lều chỉ trong **khoảng một giờ** (about an hour)." },
  { type: 'tf', q: "Guests should not step on the doorstep of a ger.", answer: "True", ev: 12,
    explain: "Đúng. Tuya dặn **đừng giẫm lên ngưỡng cửa** (don’t step on the doorstep)." },
  { type: 'tf', q: "The writer does not want to visit Mongolia again.", answer: "False", ev: 15,
    explain: "Sai. Nếu có cơ hội, tác giả **sẽ quay lại** vào mùa hè tới." },
  { type: 'gap', q: "A ger is a round white ____.", options: ["tent", "boat", "horse", "cloth"], answer: "tent", ev: 2,
    explain: "Ger là một **căn lều** (tent) tròn màu trắng." },
  { type: 'gap', q: "They put the ger up again ____ dinner.", options: ["before", "during", "without", "between"], answer: "before", ev: 8,
    explain: "Lều được dựng lại **trước** (before) bữa tối." },
  { type: 'gap', q: "Life there was very different ____ life in the city.", options: ["from", "of", "at", "in"], answer: "from", ev: 9,
    explain: "Cấu trúc **different from**: khác với." },
  { type: 'gap', q: "If the writer ____ a chance, she will go back next summer.", options: ["has", "will have", "had", "having"], answer: "has", ev: 15,
    explain: "Câu điều kiện loại 1: mệnh đề **if** dùng thì hiện tại đơn (has)." },
  { type: 'mc', q: "What time did the writer get up every morning?", options: ["At five o’clock", "At six o’clock", "At seven o’clock", "At eight o’clock"], answer: "At five o’clock", ev: 10,
    explain: "Sáng nào tác giả cũng dậy **lúc năm giờ**." },
  { type: 'mc', q: "Who is Tuya?", options: ["The daughter of the family", "The writer’s sister", "An English teacher", "A guest from the city"], answer: "The daughter of the family", ev: 10,
    explain: "Tuya là **con gái** (the daughter) của gia đình du mục." },
  { type: 'mc', q: "How did the writer feel about her phone after a few days?", options: ["She forgot about it.", "She missed it more.", "She wanted a new one.", "She lost it."], answer: "She forgot about it.", ev: 14,
    explain: "Lúc đầu thì nhớ, nhưng sau vài ngày tác giả **quên hẳn** nó (I forgot about it)." },
  { type: 'mc', q: "What is the passage mainly about?", options: ["A week with a nomadic family", "How to make cloth from wool", "The best food in Mongolia", "A horse race in summer"], answer: "A week with a nomadic family", ev: 1,
    explain: "Cả bài kể về **một tuần sống cùng gia đình du mục**." }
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
      <h3 className="font-pixel text-3xl text-red-800 text-center leading-none mb-2">⛺ {L(0)}</h3>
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
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · A Week in a Ger"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">⛺ KHÁCH CỦA THẢO NGUYÊN</h2>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">A WEEK IN A GER · MONGOLIA</h1>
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
