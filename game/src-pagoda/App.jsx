/* =====================================================================
   THE ONE PILLAR PAGODA — Bài 27, Lớp 9 · Unit 4 (Remembering the past) · Reading (Workbook)
   Phần 1: Intro canvas 320x180 (4 cảnh): Chùa Một Cột bên hồ vuông, mặt nước gợn, cánh sen bay → giấc mơ của vua (chọn hình đúng)
     → giữ nút dựng chùa nhô lên khỏi mặt nước → bảng 4 điểm vàng.
     Giọng AI Kokoro: người kể bm_george, câu hướng dẫn af_heart; Ly Thai Tong / Ly Dynasty / Thang Long / Ho Chi Minh viết lại cách đọc (tools/viet.py).
     Nhà vua vẽ kiểu pixel chung chung (long bào, mũ cánh chuồn), không phải chân dung thật.
   Phần 2: Game bài học "Giải mã huyền thoại Chùa Một Cột" (Tailwind, 2 cột), nút Nghe cả bài. Phần 3: Luyện tập (Practice.jsx).
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (5/12/2026, tools/gen-pagoda-img.py). Với ảnh mặc định, cảnh chùa vẽ bằng hồ vuông trống (SPR.pond)
     + chùa trên một cột (lotusPillarSprite) để chùa nhô lên được; ông lão trên đài sen (SPR.sage) là ảnh riêng. Canvas vẽ gấp đôi (K = 2).
     Ô ảnh nào giáo viên xoá / tải lỗi thì vẫn dùng tranh pixel tự vẽ.
   Âm thanh retro tự tạo bằng Web Audio (chuông chùa ngũ cung, sóng nước, tiếng dựng chùa...). Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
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
import IMG_ONEPILLAR from './img/onepillar.webp';
import IMG_POND from './img/pond.webp';
import IMG_DREAM from './img/dream.webp';
import IMG_KING from './img/king.png';
import IMG_PAGODA from './img/pagoda.png';
import IMG_SAGE from './img/sage.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/den-lang.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  onePillarBg: IMG_ONEPILLAR,     // Chùa Một Cột bên hồ vuông ở Hà Nội (16:9) — ảnh Gemini 16-bit 5/12/2026 (ghép từ hồ trống + chùa)
  lotusDreamBg: IMG_DREAM,        // giấc mơ: đóa sen lớn giữa hồ vuông (16:9)
  emperorPortrait: IMG_KING,      // nhà vua triều Lý (tranh minh hoạ, nét chung chung) — PNG tách nền
  lotusPillarSprite: IMG_PAGODA   // ngôi chùa trên một cột như đóa sen — PNG tách nền
};
/* Ảnh Gemini dùng riêng trong game (không nằm trong modal ảnh) */
const SPR = {};
Object.entries({ pond: IMG_POND, sage: IMG_SAGE })
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  onePillarBg: { name: 'Chùa Một Cột (Hà Nội)', hint: 'Ảnh ngang 16:9 (vd 640x360); hồ vuông ở nửa dưới' },
  lotusDreamBg: { name: 'Giấc mơ đóa sen giữa hồ vuông', hint: 'Ảnh ngang 16:9; chừa góc trái dưới cho nhà vua' },
  emperorPortrait: { name: 'Nhà vua triều Lý (tách nền)', hint: 'PNG nền trong suốt, ảnh đứng; tranh minh hoạ' },
  lotusPillarSprite: { name: 'Chùa trên một cột (tách nền)', hint: 'PNG nền trong suốt; chân cột ở mép dưới ảnh' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-27';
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
    chalk: () => { noise(0.12, 4200, 3, 0.16); noise(0.07, 6500, 4, 0.08, 0.06); } ,
    fanfare: () => { [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36], [784, 0.6], [1047, 0.72]].forEach(([f, d], i) => { tone('square', f, 0, i > 4 ? 0.5 : 0.11, 0.1, d); tone('triangle', f / 2, 0, i > 4 ? 0.5 : 0.11, 0.08, d); }); tone('triangle', 2093, 0, 0.6, 0.05, 0.75); }, // kèn hoàng gia 8-bit nhẹ
    chest: () => { tone('sawtooth', 140, 90, 0.35, 0.06); noise(0.2, 700, 1, 0.12); tone('square', 900, 1800, 0.05, 0.12, 0.3); [1047, 1319, 1568, 2093].forEach((f, i) => tone('triangle', f, 0, 0.25, 0.1, 0.4 + i * 0.07)); } ,
    woodStep: () => { tone('triangle', 200, 120, 0.09, 0.3); noise(0.05, 500, 1.2, 0.18); tone('square', 90, 70, 0.05, 0.08, 0.01); }, // bước chân lên bậc gỗ 8-bit
    chuong: () => { [523, 587, 659, 784, 880].forEach((f, i) => tone('sine', f, f, 1.2, 0.05, i * 0.16)); tone('sine', 131, 128, 2.4, 0.22); tone('triangle', 262, 258, 1.6, 0.06); }, // chuông chùa ngũ cung 8-bit
    mrt: () => { tone('square', 988, 988, 0.22, 0.09); tone('square', 784, 784, 0.36, 0.09, 0.24); tone('triangle', 494, 494, 0.5, 0.05, 0.24); }, // chuông tàu điện ngầm 8-bit (ding-dong)
    gong: () => { tone('sine', 196, 188, 1.8, 0.45); tone('triangle', 392, 380, 1.3, 0.16); tone('square', 98, 96, 0.5, 0.06); noise(0.08, 700, 1, 0.2); }, // chiêng lễ hội 8-bit
    crackle: () => { for (let i = 0; i < 3; i++) noise(0.02 + Math.random() * 0.03, 2500 + Math.random() * 3000, 2, 0.06 + Math.random() * 0.08, Math.random() * 0.2); } // lửa tí tách nhẹ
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
const W = 320, H = 180, K = 2;   // khung logic 320x180, canvas thật gấp K lần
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
function sprite(g, im, x, by, h, flip = 1, rot = 0, breathe = 0) {
  if (!im || !im.complete || !im.naturalWidth) return;
  const w = im.naturalWidth * h / im.naturalHeight, sy = 1 + breathe;
  g.save(); g.translate(x, by); g.rotate(rot); g.scale(flip, 1);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, -w / 2, -h * sy, w, h * sy);
  g.restore(); g.imageSmoothingEnabled = false;
}
function glow(g, x, y, r, c, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
/* Ảnh mặc định: hồ vuông trống (SPR.pond) + chùa trên một cột. Chân cột ở (178, 162), mặt nước quanh cột y ≈ 156; chùa cao 96 */
const PG = { x: 178, wy: 156, by: 162, h: 96 };
function ripples(g, t, x, y, n = 3, a = 0.5) {
  if (reduceMotion) return;
  for (let i = 0; i < n; i++) {
    const ph = ((t / 1600) + i / n) % 1;
    g.strokeStyle = `rgba(230,245,255,${a * (1 - ph)})`; g.lineWidth = 0.8;
    g.beginPath(); g.ellipse(x, y, 6 + ph * 22, 1.6 + ph * 5, 0, 0, Math.PI * 2); g.stroke();
  }
}
function pagodaScene(p, t, imgs, k = 1) {   // k: 0 → 1 chùa nhô lên khỏi mặt nước
  const g = p.g, pg = imgs.lotusPillarSprite, rise = (1 - k) * (PG.h + 6);
  cover(g, SPR.pond, 0, 0, W, H);
  if (!pg) return;
  // bóng chùa dưới nước (lật ngược, mờ, gợn sóng)
  g.save(); g.beginPath(); g.rect(60, PG.wy, 240, H - PG.wy); g.clip(); g.globalAlpha = 0.22;
  const wob = reduceMotion ? 0 : Math.sin(t / 500) * 0.6, pw = pg.naturalWidth * PG.h / pg.naturalHeight;
  g.translate(PG.x + wob, 2 * PG.wy - (PG.by + rise)); g.scale(1, -1); g.imageSmoothingEnabled = true; g.drawImage(pg, -pw / 2, -PG.h, pw, PG.h);
  g.restore(); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
  g.save(); g.beginPath(); g.rect(0, 0, W, PG.wy + 1); g.clip(); sprite(g, pg, PG.x, PG.by + rise, PG.h); g.restore();
  ripples(g, t, PG.x, PG.wy + 1, 3, k > 0.02 ? 0.55 : 0.25);
}

/* ========================= TRANH PIXEL BÀI 27 ========================= */
/* Cánh sen hồng bay nhẹ */
function petals(p, t, n = 18) {
  const { R } = p;
  for (let i = 0; i < n; i++) {
    const a = hash(i, 7), b = hash(i, 13), sp = 0.5 + a * 0.8;
    const y = (b * H + (reduceMotion ? 0 : t / 30) * sp) % (H + 10) - 5;
    const x = (a * W + (reduceMotion ? 0 : t / 70) * sp + Math.sin(t / 700 + i) * 6) % W;
    R(x, y, 3, 1, '#ffb3c6'); R(x + 1, y + 1, 2, 1, '#ff8fab');
  }
}
/* Hoa sen + lá sen trên mặt nước */
function lotus(p, x, y, s = 1, open = true) {
  const { R, disc } = p;
  if (open) {
    disc(x, y, 6 * s, 2 * s, '#ff8fab');
    for (let k = -2; k <= 2; k++) { const h = (5 - Math.abs(k)) * s; R(x + k * 2 * s - s, y - h, 2 * s, h, k % 2 ? '#ffb3c6' : '#ff7aa2'); }
    R(x - s, y - 2 * s, 2 * s, 2 * s, '#ffd23f');
  } else { R(x - s, y - 5 * s, 2 * s, 5 * s, '#ff7aa2'); R(x, y - 6 * s, 1, 1, '#ffb3c6'); }
}
function pad(p, x, y, r) { const { disc, R } = p; disc(x, y, r, r * 0.45, '#2f8a3a'); disc(x - 1, y - 1, r * 0.7, r * 0.3, '#3fa048'); R(x, y - 1, r, 1, '#1f6a2a'); }
/* Mặt nước gợn sóng trong hồ vuông (x, y, w, h) */
function pond(p, x, y, w, h, t, c1 = '#4f9ac8', c2 = '#8ac8e8') {
  const { R } = p;
  R(x - 4, y - 4, w + 8, h + 8, '#9a9488'); R(x - 4, y - 4, w + 8, 2, '#c8c0b0');   // bờ đá
  R(x, y, w, h, c1);
  for (let r = 4; r < h; r += 6) for (let k = 0; k < w; k += 18) { const o = reduceMotion ? 0 : Math.round(Math.sin(t / 500 + r + k / 9) * 3); R(x + k + o + (r % 12 ? 6 : 0), y + r, 7, 1, c2); }
}
/* Chùa Một Cột: cột đá + giá đỡ hình đài sen + điện nhỏ mái cong (cx, mặt nước wy) */
function drawPagoda(p, cx, wy) {
  const { R, P, line, disc } = p;
  R(cx - 4, wy - 30, 8, 34, '#a8a49a'); R(cx - 4, wy - 30, 2, 34, '#c8c4ba'); for (let y = wy - 26; y < wy + 2; y += 6) R(cx - 4, y, 8, 1, '#8a867c');   // cột đá duy nhất
  for (let k = -4; k <= 4; k++) line(cx + k, wy - 30, cx + k * 5, wy - 38, '#7a3a1a');                                                          // giá đỡ xòe như cánh sen
  R(cx - 24, wy - 40, 48, 3, '#5a2a14'); R(cx - 26, wy - 41, 52, 1, '#8a4a22');                                                              // sàn vuông
  R(cx - 22, wy - 43, 44, 3, '#a8362a'); for (let k = -20; k <= 20; k += 4) R(cx + k, wy - 43, 1, 3, '#d8b860');                              // lan can
  R(cx - 16, wy - 58, 32, 15, '#8a2a1a'); for (let k = -14; k <= 14; k += 4) R(cx + k, wy - 56, 2, 11, '#c87a3a'); R(cx - 4, wy - 55, 8, 12, '#5a1a10');   // điện, cửa
  for (let k = 0; k < 10; k++) { const y = wy - 59 - k, half = Math.round(30 - k * 2.2); R(cx - half, y, half * 2, 1, k % 2 ? '#8a3a22' : '#6a2a18'); }   // mái
  R(cx - 33, wy - 62, 4, 2, '#6a2a18'); R(cx + 29, wy - 62, 4, 2, '#6a2a18'); R(cx - 35, wy - 64, 3, 2, '#c9a227'); R(cx + 32, wy - 64, 3, 2, '#c9a227');   // đầu đao
  R(cx - 9, wy - 70, 18, 2, '#c9a227'); disc(cx, wy - 72, 3, 3, '#ffd23f'); P(cx, wy - 73, '#fff3b0');                                         // bờ nóc, hạt châu
}
function drawOnePillarFallback(p, t, withPagoda = true) {
  const { R, P, disc, g } = p;
  p.sky(0, 100, '#8ccbea', '#fff1d8');
  // cây cổ thụ, tường gạch, cổng tam quan xa
  R(0, 84, W, 26, '#b89a72'); for (let x = 0; x < W; x += 8) R(x, 84, 1, 26, '#a0845e'); R(0, 84, W, 2, '#8a2a1a');
  [[22, 90, 26], [64, 86, 20], [262, 88, 24], [300, 92, 22]].forEach(([x, by, r]) => { R(x - 2, by - 10, 5, 22, '#5a3a22'); disc(x, by - 22, r, r * 0.7, '#2f7a3a'); disc(x - 7, by - 26, r * 0.5, r * 0.4, '#3f9444'); });
  R(136, 62, 48, 24, '#c8b08a'); for (let k = 0; k < 8; k++) R(132 + k * 1, 58 - k, 56 - k * 2, 1, '#7a2a18'); R(152, 72, 16, 14, '#5a2a14');
  R(0, 110, W, 70, '#7aa85a'); for (let x = 0; x < W; x += 6) R(x, 110 + (x % 4), 3, 2, '#6a9a4a');
  // hồ vuông + sen
  pond(p, 70, 122, 180, 52, t);
  [[92, 140, 7], [116, 162, 6], [212, 136, 8], [236, 160, 6], [190, 166, 5]].forEach(([x, y, r]) => pad(p, x, y, r));
  lotus(p, 96, 138, 1); lotus(p, 214, 134, 1); lotus(p, 238, 158, 1, false); lotus(p, 118, 160, 1, false);
  // bậc thang lên chùa
  for (let k = 0; k < 6; k++) R(176 + k * 6, 136 - k * 3, 8, 3, '#a8a49a');
  if (withPagoda) {
    drawPagoda(p, 160, 146);
    g.globalAlpha = 0.25; g.save(); g.translate(0, 292); g.scale(1, -1); g.beginPath(); g.rect(70, 118, 180, 28); g.clip(); drawPagoda(p, 160, 146); g.restore(); g.globalAlpha = 1;   // bóng dưới nước
  }
  g.globalAlpha = 0.08; R(0, 0, W, H, '#fff1c8'); g.globalAlpha = 1;
}
function onePillar(p, t, imgs, withPagoda = true) {
  if (isDef(imgs.onePillarBg, 'onePillarBg') && ready('pond')) { pagodaScene(p, t, imgs, withPagoda ? 1 : 0); glow(p.g, 40, -10, 90, '255,245,215', 0.22); return; }
  if (imgs.onePillarBg) cover(p.g, imgs.onePillarBg, 0, 0, W, H); else drawOnePillarFallback(p, t, withPagoda);
}
/* Chùa (ảnh lotusPillarSprite hoặc tự vẽ) nhô lên khỏi mặt nước: k 0 → 1 */
function risingPagoda(p, imgs, cx, wy, k, t = 0) {
  if (isDef(imgs.onePillarBg, 'onePillarBg') && ready('pond')) { pagodaScene(p, t, imgs, k); return; }
  const g = p.g, rise = Math.round((1 - k) * 78);
  g.save(); g.beginPath(); g.rect(0, 0, W, wy + 4); g.clip();
  if (imgs.lotusPillarSprite) contain(g, imgs.lotusPillarSprite, cx, wy + 4 + rise, 84, 80); else drawPagoda(p, cx, wy + rise);
  g.restore();
}

/* Giấc mơ: hồ vuông, đóa sen lớn, người ngồi trên sen (không vẽ mặt) */
function drawDreamFallback(p, t, glow) {
  const { R, P, disc, g } = p;
  p.sky(0, H, '#1a1848', '#6a4a9a');
  for (let i = 0; i < 40; i++) P(hash(i, 2) * W, hash(2, i) * 110, (reduceMotion || (t / 500 + i) % 5 > 1) ? '#ffffff' : '#a8a0d8');
  [[40, 40], [250, 30], [150, 18]].forEach(([x, y], i) => { const o = reduceMotion ? 0 : Math.sin(t / 2000 + i) * 8; g.globalAlpha = 0.35; disc(x + o, y, 30, 8, '#c8b8f0'); g.globalAlpha = 1; });
  // hồ vuông nhìn chéo
  R(64, 118, 192, 50, '#c8c0b0');
  for (let r = 0; r < 44; r++) R(70 + r * 0.6, 121 + r, 180 - r * 1.2, 1, r % 6 ? '#3a5a9a' : '#5a7ac0');
  // vầng sáng
  const pulse = reduceMotion ? 0.3 : 0.25 + Math.sin(t / 400) * 0.08;
  g.globalAlpha = glow ? 0.55 : pulse; disc(160, 112, glow ? 60 : 38, glow ? 40 : 26, '#ffe8a8'); g.globalAlpha = 1;
  if (glow && !reduceMotion) { g.save(); g.translate(160, 110); g.rotate(t / 3000); g.globalAlpha = 0.18; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.fillStyle = '#fff6c8'; g.fillRect(0, -2, 140, 4); } g.restore(); g.globalAlpha = 1; }
  // đóa sen lớn
  for (let k = -5; k <= 5; k++) { const h = 22 - Math.abs(k) * 3; R(160 + k * 5 - 3, 136 - h, 6, h, k % 2 ? '#ffb3c6' : '#ff8fab'); R(160 + k * 5 - 3, 136 - h, 6, 1, '#ffe0ea'); }
  disc(160, 136, 30, 5, '#ff7aa2'); pad(p, 108, 150, 12); pad(p, 214, 152, 10);
  // người ngồi trên sen: áo trắng, vầng hào quang
  disc(160, 98, 9, 9, '#fff3b0'); R(152, 104, 16, 14, '#f4f0e8'); R(148, 114, 24, 6, '#f4f0e8'); disc(160, 98, 5, 5, '#e8c8a0'); R(156, 92, 8, 3, '#3a2a1a');
  if (glow) {   // em bé trao cho nhà vua
    const fx = reduceMotion ? 0 : Math.sin(t / 300) * 2;
    disc(186, 104 + fx, 6, 5, '#fff6e0'); disc(190, 102 + fx, 3, 3, '#f2c9a0'); R(181, 106 + fx, 10, 2, '#ffd23f');
  }
}
/* Ảnh mặc định: đoá sen sáng ở (179, 139). Chọn đúng (lit = thời điểm) → vầng sáng xoay, ông lão bế em bé hiện dần trên đài sen */
function dreamImg(p, t, imgs, lit) {
  const g = p.g;
  cover(g, imgs.lotusDreamBg, 0, 0, W, H);
  const pulse = reduceMotion ? 0.3 : 0.26 + Math.sin(t / 450) * 0.08;
  glow(g, 179, 132, 40, '255,220,170', pulse);
  if (!reduceMotion) for (let i = 0; i < 14; i++) {   // đom đóm / tia sáng lấp lánh bay lên từ đoá sen
    const ph = ((t / 2600) + i / 14) % 1, x = 179 + Math.sin(i * 2.4 + t / 900) * (14 + ph * 26), y = 132 - ph * 70;
    g.globalAlpha = (1 - ph) * 0.9; g.fillStyle = i % 3 ? '#fff3b0' : '#ffd0e0'; g.fillRect(x, y, 1.2, 1.2);
  }
  g.globalAlpha = 1;
  if (lit) {
    const a = reduceMotion ? 1 : Math.min(1, (t - lit) / 1200);
    if (!reduceMotion) { g.save(); g.translate(179, 112); g.rotate(t / 3200); g.globalAlpha = 0.14 * a; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.fillStyle = '#fff6c8'; g.fillRect(0, -2, 150, 4); } g.restore(); g.globalAlpha = 1; }
    glow(g, 179, 108, 60, '255,236,170', 0.4 * a);
    g.globalAlpha = a; sprite(g, SPR.sage, 179, 132 - (1 - a) * 6, 44, 1, 0, reduceMotion ? 0 : Math.sin(t / 900) * 0.01); g.globalAlpha = 1;
  }
}
function dream(p, t, imgs, glow) {
  if (isDef(imgs.lotusDreamBg, 'lotusDreamBg') && ready('sage')) { dreamImg(p, t, imgs, glow); return; }
  if (imgs.lotusDreamBg) { cover(p.g, imgs.lotusDreamBg, 0, 0, W, H); if (glow) { p.g.globalAlpha = 0.3; p.disc(160, 110, 70, 45, '#ffe8a8'); p.g.globalAlpha = 1; } }
  else drawDreamFallback(p, t, glow);
}
/* Vua (trang phục triều Lý, mũ cánh chuồn; nét chung chung, không phải chân dung thật) */
function drawEmperorFallback(p, cx, by, t) {
  const { R, P, disc } = p;
  R(cx - 14, by - 40, 28, 40, '#e8b820'); R(cx - 14, by - 40, 28, 2, '#fff3a0'); for (let y = by - 34; y < by - 2; y += 6) for (let x = cx - 10; x < cx + 12; x += 7) P(x + ((y / 6) % 2 ? 3 : 0), y, '#c9361a');   // long bào vàng
  R(cx - 16, by - 4, 32, 4, '#b88a10'); R(cx - 2, by - 40, 4, 36, '#c9a227');
  R(cx - 4, by - 30, 8, 6, '#e8c8a0'); R(cx - 6, by - 30, 12, 2, '#e8b820');   // hai tay chắp
  disc(cx, by - 48, 7, 8, '#e8c8a0'); P(cx - 3, by - 49, '#2a1a10'); P(cx + 2, by - 49, '#2a1a10'); R(cx - 1, by - 45, 3, 1, '#a87050'); R(cx - 3, by - 42, 6, 2, '#3a2414');   // mặt, râu
  R(cx - 8, by - 60, 16, 8, '#1a1a1a'); R(cx - 8, by - 56, 16, 1, '#c9a227'); R(cx - 16, by - 58, 8, 3, '#1a1a1a'); R(cx + 8, by - 58, 8, 3, '#1a1a1a');   // mũ cánh chuồn
}
function emperor(p, imgs, cx, by, t) {
  if (isDef(imgs.emperorPortrait, 'emperorPortrait')) {   // nhà vua đứng chắp tay cầu nguyện bên trái, thở nhẹ, có bóng mềm
    p.g.save(); p.g.translate(cx, by); p.g.scale(1, 0.22); glow(p.g, 0, 0, 22, '0,0,0', 0.45); p.g.restore();
    sprite(p.g, imgs.emperorPortrait, cx, by, 84, 1, 0, reduceMotion ? 0 : Math.sin(t / 800) * 0.012); return;
  }
  if (imgs.emperorPortrait) contain(p.g, imgs.emperorPortrait, cx, by, 70, 100); else drawEmperorFallback(p, cx, by, t);
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  s1: { who: 'Ha Noi · Hà Nội', v: 'v1', en: "The One Pillar Pagoda is a [historic] [Buddhist temple] in Ha Noi. The [unique] pagoda is located in the [western part] of the city, near [Ho Chi Minh's Mausoleum].",
    vi: 'Chùa Một Cột là một [ngôi chùa Phật giáo] [lịch sử] ở Hà Nội. Ngôi chùa [độc đáo] này nằm ở [phía tây] thành phố, gần [Lăng Chủ tịch Hồ Chí Minh].' },
  s2: { who: 'Legend · Truyền thuyết', v: 'v2', en: '[Legend has it] that Emperor [Ly Thai Tong] of the [Ly Dynasty], who had [no children], used to go to pagodas to [pray] to Buddha for a son.',
    vi: '[Tương truyền] vua [Lý Thái Tông] [nhà Lý] [không có con], thường đến các chùa để [cầu] Phật ban cho một người con trai.' },
  ask: { who: 'Giấc mơ', v: 'n1', en: 'What did the King see in his [dream]? Choose the right picture!', vi: 'Nhà vua thấy gì trong [giấc mơ]? Chọn đúng hình nhé!' },
  nope: { who: 'Gợi ý', v: 'n2', en: 'Not a [golden bridge]! Read again.', vi: 'Không phải [cây cầu vàng]! Đọc lại nhé.' },
  s3: { who: 'The dream · Giấc mơ', v: 'v3', en: 'One night, he dreamt that he met a man, who was sitting on a [great lotus flower] in a [square-shaped pond] on the western side of [Thang Long Citadel].',
    vi: 'Một đêm, nhà vua mơ thấy gặp một người đang ngồi trên [đóa sen lớn] trong một [hồ hình vuông] ở phía tây [thành Thăng Long].' },
  s4: { who: 'The dream · Giấc mơ', v: 'v4', en: 'This man gave the King a [baby boy].', vi: 'Người ấy trao cho nhà vua một [bé trai].' },
  s5: { who: 'The pagoda · Ngôi chùa', v: 'v5', en: 'Months later, when the Queen [gave birth to] a boy, the Emperor ordered the [construction] of a pagoda [supported by] only [one pillar] to look like the [lotus seat] in his dream.',
    vi: 'Vài tháng sau, khi hoàng hậu [sinh] một bé trai, nhà vua ra lệnh [xây dựng] một ngôi chùa [được đỡ bởi] chỉ [một cột] trông giống [tòa sen] trong giấc mơ.' },
  hold: { who: 'Dựng chùa', v: 'n3', en: 'Hold the button to [build the pagoda]!', vi: 'Nhấn giữ nút để [dựng chùa]!' },
  s6: { who: 'The pagoda · Ngôi chùa', v: 'v6', en: 'According to a theory, the pagoda was built in a style of a [lotus] [emerging out of] the water.', vi: 'Theo một giả thuyết, ngôi chùa được xây theo kiểu một [đóa sen] [vươn lên khỏi] mặt nước.' }
};
const SUMMARY = [
  { icon: '🏯', en: "Ha Noi – near Ho Chi Minh's Mausoleum", vi: 'phía tây Hà Nội, gần Lăng Bác' },
  { icon: '👑', en: 'Emperor Ly Thai Tong', vi: 'vua nhà Lý, cầu Phật cho một con trai' },
  { icon: '🪷', en: 'Dream of Lotus Seat', vi: 'người ngồi trên đóa sen lớn giữa hồ vuông' },
  { icon: '🌊', en: 'One Pillar Emerging from Water', vi: 'một cột, như đóa sen vươn lên mặt nước' }
];
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', glow: 0, shake: 0, build: 0, holding: false, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.s1);
  const [right, setRight] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [dreamDone, setDreamDone] = useState(false);
  const [pct, setPct] = useState(0);
  const [built, setBuilt] = useState(false);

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
    if (scene === 'title') chain([SUBS.s1]);
    if (scene === 'dream') { g.glow = 0; setRight(false); setWrong(false); setDreamDone(false); chain([SUBS.s2, SUBS.ask]); }
    if (scene === 'build') { g.build = 0; g.holding = false; setPct(0); setBuilt(false); chain([SUBS.s5, SUBS.hold]); }
    if (scene === 'finish') { chain([SUBS.s6]); saveProgress({ story: 1 }); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = 0, snd = 0, wave = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (g.scene === 'build' && g.holding && g.build < 1) {
        g.build = Math.min(1, g.build + dt / 5000);
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.build);
        const pc = Math.floor(g.build * 100); if (pc !== lastPct) { lastPct = pc; setPct(pc); }
        snd -= dt; if (snd < 0) { snd = 320; Sound.play('build'); }
        if (g.build >= 1) { g.holding = false; Sound.play('chuong'); later(500, () => Sound.play('done')); clearLater(); setBuilt(true); chain([SUBS.s6]); }
      }
      if (g.scene === 'title' || g.scene === 'build') { wave -= dt; if (wave < 0) { wave = 2600 + Math.random() * 1500; if (started.current) Sound.play('wave'); } }
      if (g.scene === 'title') {
        onePillar(p, now, I, true); petals(p, now);
      } else if (g.scene === 'dream') {
        const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
        ctx.save(); ctx.translate(sh, 0);
        dream(p, now, I, !!g.glow);
        emperor(p, I, 46, 176, now);
        ctx.restore();
      } else if (g.scene === 'build') {
        onePillar(p, now, I, false);
        const defP = isDef(I.onePillarBg, 'onePillarBg') && ready('pond');
        if (I.onePillarBg && !defP) { ctx.fillStyle = 'rgba(10,8,25,.35)'; ctx.fillRect(0, 0, W, H); }
        risingPagoda(p, I, 160, 146, g.build, now);
        const bx = defP ? PG.x : 160, bw = defP ? PG.wy : 146;
        if (g.holding && g.build < 1 && !reduceMotion) for (let i = 0; i < 8; i++) { const a = now / 120 + i; ctx.fillStyle = '#e8f6ff'; ctx.fillRect(bx + Math.cos(a) * (10 + (i % 3) * 6), bw + Math.sin(a) * 2.5, 2.5, 0.8); }   // nước sủi quanh chân cột
        if (defP && g.build >= 1) glow(ctx, PG.x, PG.wy - 60, 46, '255,236,170', 0.18 + (reduceMotion ? 0 : Math.sin(now / 600) * 0.05));
        if (g.build >= 1) petals(p, now, 12);
      } else if (g.scene === 'finish') {
        onePillar(p, now, I, true); ctx.fillStyle = 'rgba(10,8,25,.55)'; ctx.fillRect(0, 0, W, H); petals(p, now, 14);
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
  const explore = () => { touch(); Sound.play('chuong'); go('dream'); };
  const pick = k => {
    touch(); if (right) return;
    clearLater();
    if (k === 'bridge') { G.current.shake = performance.now(); setWrong(true); Sound.play('wrong'); say(SUBS.nope); return; }
    G.current.glow = performance.now(); setRight(true); setWrong(false); Sound.play('correct'); later(300, () => Sound.play('chuong'));
    chain([SUBS.s3, SUBS.s4], () => setDreamDone(true));
  };
  const holdDown = e => {
    const g = G.current; if (g.build >= 1) return; e.preventDefault();
    touch(); g.holding = true; Sound.play('build');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none whitespace-nowrap';
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: truyền thuyết Chùa Một Cột" />
        {scene === 'title' && <div className="absolute inset-x-[12%] top-[4%] bg-black/55 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(5.6vw, 42px)' }}>THE ONE PILLAR PAGODA</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.7vw, 19px)' }}>📍 Western part of Ha Noi · near Ho Chi Minh's Mausoleum</p>
        </div>}
        {scene === 'dream' && <p className={`${tag} left-[2%] top-[3%]`} style={{ fontSize: 'min(3vw, 20px)' }}>🌙 THE KING'S DREAM</p>}
        {scene === 'dream' && right && <p className={`${okTag} right-[2%] top-[4%] max-w-[62%] text-center`} data-boy style={{ fontSize: 'min(2.6vw, 18px)' }}>👶 The man gave the King a baby boy → Months later, the Queen gave birth to a boy!</p>}
        {scene === 'build' && !built && <p className={`${tag} left-[2%] top-[3%]`} data-build style={{ fontSize: 'min(3vw, 20px)' }}>🏯 BUILDING · {pct}%</p>}
        {scene === 'build' && built && <p className={`${okTag} inset-x-[6%] top-[4%] text-center`} data-pillar style={{ fontSize: 'min(2.8vw, 20px)' }}>🪷 Supported by only one pillar — A lotus emerging out of the water!</p>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[5%] top-[6%] bg-[#fff8e8] border-4 border-[#8a2a1a] shadow-[4px_4px_0_#000] px-3 py-2 pointer-events-none font-pixel" data-board>
            <p className="text-[#8a2a1a] text-center" style={{ fontSize: 'min(3.8vw, 28px)' }}>🪷 THE ONE PILLAR PAGODA · 4 ĐIỂM VÀNG</p>
            <ul className="grid grid-cols-2 gap-x-[4%] gap-y-1 mt-1" style={{ fontSize: 'min(2.6vw, 19px)' }}>
              {SUMMARY.map(r => <li key={r.en} className="leading-tight text-slate-900 border-l-4 border-yellow-400 pl-1">{r.icon} <b className="underline decoration-yellow-500 decoration-2 underline-offset-4" lang="en">{r.en}</b><br /><span className="text-slate-600">{r.vi}</span></li>)}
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
          {scene === 'title' && <button className={gold} onClick={explore}>🪷 EXPLORE LEGEND</button>}
          {scene === 'dream' && !right && <>
            <button className={plain} data-pick="lotus" onClick={() => pick('lotus')}>🪷 GREAT LOTUS IN A SQUARE POND</button>
            <button className={`${plain} ${wrong ? 'ring-4 ring-rose-400' : ''}`} data-pick="bridge" onClick={() => pick('bridge')}>🌉 GOLDEN BRIDGE ON A MOUNTAIN</button>
          </>}
          {scene === 'dream' && dreamDone && <button className={gold} onClick={click(() => go('build'))}>NEXT ▶</button>}
          {scene === 'build' && !built && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để dựng chùa">
              <span className="relative">🏯 HOLD TO BUILD PAGODA · {pct}%</span>
            </button>)}
          {scene === 'build' && built && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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


/* ========================= PHẦN 2: GIẢI MÃ HUYỀN THOẠI CHÙA MỘT CỘT ========================= */
// Nguyên văn bài đọc (1 đoạn trong đề, chia 3 khối cho dễ đọc, không đổi chữ); tách câu s0..s6 (bằng chứng + đọc cả bài).
const SENTENCES = DECK ? DECK.sentences : [
  'The One Pillar Pagoda is a historic Buddhist temple in Ha Noi.',
  "The unique pagoda is located in the western part of the city, near Ho Chi Minh's Mausoleum.",
  'Legend has it that Emperor Ly Thai Tong of the Ly Dynasty, who had no children, used to go to pagodas to pray to Buddha for a son.',
  'One night, he dreamt that he met a man, who was sitting on a great lotus flower in a square-shaped pond on the western side of Thang Long Citadel.',
  'This man gave the King a baby boy.',
  'Months later, when the Queen gave birth to a boy, the Emperor ordered the construction of a pagoda supported by only one pillar to look like the lotus seat in his dream.',
  'According to a theory, the pagoda was built in a style of a lotus emerging out of the water.'
];
const PARAS = [[0, 1], [2, 3, 4], [5, 6]];
const VOCAB = DECK ? DECK.vocab : {
  'historic': { type: 'adj.', vi: 'có tính lịch sử, nổi tiếng trong lịch sử' },
  'Buddhist temple': { type: 'n. phr.', vi: 'ngôi chùa Phật giáo' },
  'unique': { type: 'adj.', vi: 'độc đáo, có một không hai' },
  'legend has it': { type: 'phr.', vi: 'tương truyền rằng, truyền thuyết kể rằng' },
  'dynasty': { type: 'n.', vi: 'triều đại' },
  'pray': { type: 'v.', vi: 'cầu nguyện, cầu' },
  'square-shaped pond': { type: 'n. phr.', vi: 'hồ (ao) hình vuông' },
  'construction': { type: 'n.', vi: 'sự xây dựng' },
  'supported by': { type: 'phr.', vi: 'được đỡ bởi, được chống bởi' },
  'emerging out of': { type: 'phr.', vi: 'nhô lên khỏi, vươn lên khỏi' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(historic|Buddhist temple|unique|Legend has it|legend has it|Dynasty|dynasty|pray|square-shaped pond|construction|supported by|emerging out of)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'The One Pillar Pagoda is located in the eastern part of Ha Noi.', answer: 'False', ev: 1,
    explain: 'Sai. Chùa nằm ở **phía tây** (the western part) Hà Nội, **gần Lăng Chủ tịch Hồ Chí Minh**.' },
  { type: 'tf', q: 'Before his dream, Emperor Ly Thai Tong had no children.', answer: 'True', ev: 2,
    explain: 'Đúng. Tương truyền vua Lý Thái Tông **không có con** (had no children) nên thường đến chùa cầu Phật.' },
  { type: 'gap', q: 'In his dream, the man was sitting on a great lotus flower in a ____-shaped pond.', options: ['round', 'square', 'heart', 'star'], answer: 'square', ev: 3,
    explain: 'Trong giấc mơ, người ấy ngồi trên **đóa sen lớn** giữa một **hồ hình vuông** (square-shaped pond) ở phía tây thành Thăng Long.' },
  { type: 'gap', q: 'The Emperor ordered the construction of a pagoda supported by only one ____.', options: ['roof', 'wall', 'pillar', 'bridge'], answer: 'pillar', ev: 5,
    explain: 'Nhà vua cho **xây** (construction) một ngôi chùa **được đỡ bởi** (supported by) **chỉ một cột** (one pillar), giống tòa sen trong mơ.' },
  { type: 'mc', q: 'Why did Emperor Ly Thai Tong often go to pagodas?', options: ['To build a new citadel', 'To pray to Buddha for a son', 'To meet the Queen', 'To look for lotus flowers'], answer: 'To pray to Buddha for a son', ev: 2,
    explain: 'Vua đến các chùa để **cầu** (pray) Phật ban cho **một người con trai** (a son).' },
  { type: 'mc', q: 'According to a theory, the pagoda was built in the style of…', options: ['a dragon flying in the sky', 'a boat on a river', 'a lotus emerging out of the water', 'a mountain with a golden bridge'], answer: 'a lotus emerging out of the water', ev: 6,
    explain: 'Theo một giả thuyết, chùa được xây theo kiểu **một đóa sen vươn lên khỏi mặt nước** (a lotus emerging out of the water).' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "The One Pillar Pagoda is a historic Buddhist temple in Ha Noi.", answer: "True", ev: 0,
    explain: "Đúng. Đây là một **ngôi chùa Phật giáo lịch sử** ở Hà Nội." },
  { type: 'tf', q: "In his dream, the Emperor met a woman on a lotus flower.", answer: "False", ev: 3,
    explain: "Sai. Trong mơ, nhà vua gặp **một người đàn ông** (a man) ngồi trên đài sen." },
  { type: 'tf', q: "In the dream, the man gave the King a baby boy.", answer: "True", ev: 4,
    explain: "Đúng. Người ấy trao cho nhà vua **một bé trai** (a baby boy)." },
  { type: 'tf', q: "The pagoda was built before the Queen gave birth to a boy.", answer: "False", ev: 5,
    explain: "Sai. Nhà vua ra lệnh xây chùa **khi hoàng hậu đã sinh con trai**." },
  { type: 'gap', q: "The pagoda is located near Ho Chi Minh's ____.", options: ["Mausoleum", "Airport", "University", "Market"], answer: "Mausoleum", ev: 1,
    explain: "Chùa ở gần **Lăng** (Mausoleum) Chủ tịch Hồ Chí Minh." },
  { type: 'gap', q: "The man was sitting on a great ____ flower.", options: ["lotus", "rose", "peach", "cherry"], answer: "lotus", ev: 3,
    explain: "**Lotus flower** = **hoa sen**." },
  { type: 'gap', q: "Months later, the Queen gave ____ to a boy.", options: ["birth", "money", "food", "advice"], answer: "birth", ev: 5,
    explain: "**Give birth to** = **sinh con**." },
  { type: 'gap', q: "The pagoda looks like the lotus ____ in the dream.", options: ["seat", "garden", "leaf", "picture"], answer: "seat", ev: 5,
    explain: "Chùa được xây giống **đài sen** (lotus seat) trong giấc mơ." },
  { type: 'mc', q: "Where is the pagoda in Ha Noi?", options: ["In the western part of the city", "In the eastern part of the city", "In the northern part of the city", "In the southern part of the city"], answer: "In the western part of the city", ev: 1,
    explain: "Chùa ở **phía tây** (the western part) thành phố." },
  { type: 'mc', q: "When did the Emperor order the construction of the pagoda?", options: ["When the Queen gave birth to a boy", "When he first became emperor", "Before he had the dream", "After the Queen died"], answer: "When the Queen gave birth to a boy", ev: 5,
    explain: "Nhà vua ra lệnh xây chùa **khi hoàng hậu sinh con trai**." },
  { type: 'mc', q: "Where was the lotus flower in the dream?", options: ["In a square-shaped pond", "In a round lake", "On top of a mountain", "In front of the palace gate"], answer: "In a square-shaped pond", ev: 3,
    explain: "Đài sen ở trong **một cái hồ hình vuông** (a square-shaped pond)." },
  { type: 'mc', q: "What is special about the pagoda?", options: ["It is supported by only one pillar.", "It has a hundred rooms.", "It is made of gold.", "It stands on top of a hill."], answer: "It is supported by only one pillar.", ev: 5,
    explain: "Chùa chỉ được đỡ bằng **một cây cột** (only one pillar)." }
];
const PER = 6;   // số câu mỗi lần chơi
// Giải thích tiếng Việt: **từ** → in đậm + gạch chân
function Bold({ text }) {
  return String(text).split(/(\*\*[^*]+\*\*)/).map((p, i) => p.startsWith('**')
    ? <b key={i} className="underline decoration-2 decoration-yellow-300 underline-offset-4">{p.slice(2, -2)}</b>
    : <React.Fragment key={i}>{p}</React.Fragment>);
}
const vocabOf = w => VOCAB[w] || VOCAB[Object.keys(VOCAB).find(k => k.toLowerCase() === String(w).toLowerCase())];   // khoá có chữ hoa (tên riêng)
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
  const span = (i, k) => i === '\n' ? <br key={'br' + k} /> : <React.Fragment key={i}><span id={'s' + i} className={`rounded px-0.5 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${cur === i ? READING_CLS : ''}`}><Words text={SENTENCES[i]} onWord={onWord} /></span>{' '}</React.Fragment>;
  return (
    <div className="bg-white border-4 border-slate-900 shadow-[4px_4px_0_#0f172a] text-[18px] leading-8 text-slate-900" lang="en" data-paras>
      <h3 className="font-pixel text-2xl px-3 py-1 border-b-4 border-slate-900 bg-rose-300 text-rose-950">🪷 THE ONE PILLAR PAGODA</h3>
      <div className="px-3 py-2">{PARAS.map((ps, k) => <p key={k} className={k ? 'mt-3' : ''}>{ps.map(span)}</p>)}</div>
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
      const el = document.getElementById('s' + evs[0]), box = scrollRef.current;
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
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · One Pillar Pagoda"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🪷 Giải mã huyền thoại Chùa Một Cột</h2>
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
              {Q.type === 'gap'
                ? Q.q.split('____').map((p, i, a) => <React.Fragment key={i}>{p}{i < a.length - 1 && <span className={`inline-block min-w-[90px] border-b-4 text-center mx-1 ${done ? (picked === Q.answer ? 'border-emerald-400 text-emerald-300' : 'border-rose-400 text-rose-300') : 'border-yellow-300'}`}>{done ? Q.answer : ' '}</span>}</React.Fragment>)
                : Q.q}
            </h3>
            <PowerBar className='mb-3' freezeOk={false} fiftyOk={!(rm && !rm.done) && opts.length > 2 && !done && !hide.length} onFifty={() => setHide(Juice.hideFor(opts.length, opts.indexOf(Q.answer)))} />
            <div className={Q.type === 'mc' ? 'grid gap-2' : 'grid grid-cols-2 gap-2'} role="group" aria-label="Các lựa chọn">
              {opts.map((o, i) => (
                <button key={o} type="button" disabled={done || hide.includes(i)} onClick={() => choose(o)} className={`${optCls(o)} ${hide.includes(i) ? 'invisible' : ''}`} lang="en">
                  {Q.type === 'mc' && <span className="font-pixel text-yellow-300 mr-2">{'ABCD'[i]}.</span>}{o}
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã giải mã xong huyền thoại Chùa Một Cột.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
      const im = new Image();
      im.__def = src === DEFAULT_ASSETS[key];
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">THE ONE PILLAR PAGODA</h1>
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
