/* =====================================================================
   A LONGEVITY CELEBRATION — Bài 24, Lớp 8 · Unit 5 (Our customs and traditions) · Reading (Workbook)
   Phần 1: Intro canvas 320x180 (4 cảnh): đền làng Bình An ngày Tết, cánh hoa bay → chọn quà chúc thọ + chụp ảnh gia đình
     → giữ nút nấu 4 món tiệc trưa → thiệp chúc thọ 2 ý nghĩa.
     Giọng AI Kokoro: bài đọc bf_emma, câu hướng dẫn af_heart; Binh An / ao dai viết lại cách đọc (tools/viet.py).
   Phần 2: Game bài học "Khám phá lễ mừng thọ" (Tailwind, 2 cột), nút Nghe cả bài. Phần 3: Luyện tập (Practice.jsx).
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (7/12/2026, tools/gen-longevity-img.py); ông, bà, cờ, hoa, hộp quà, gia đình 4 người, 4 món ăn là ảnh riêng (SPR).
     Canvas vẽ gấp đôi (K = 2). Ô ảnh nào giáo viên xoá / tải lỗi thì vẫn dùng tranh pixel tự vẽ.
   Âm thanh retro tự tạo bằng Web Audio (chiêng, chuông, tách chụp ảnh, xèo xèo...). Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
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
import IMG_TEMPLE from './img/temple.webp';
import IMG_FEAST from './img/feast.webp';
import IMG_ELDERS from './img/elders.png';
import IMG_GIFT from './img/gift.png';
import IMG_GRANDPA from './img/grandpa.png';
import IMG_GRANDMA from './img/grandma.png';
import IMG_FLAG from './img/flag.png';
import IMG_BOUQUET from './img/bouquet.png';
import IMG_GIFTBOX from './img/giftbox.png';
import IMG_FAM0 from './img/fam0.png';
import IMG_FAM1 from './img/fam1.png';
import IMG_FAM2 from './img/fam2.png';
import IMG_FAM3 from './img/fam3.png';
import IMG_DISH0 from './img/dish0.png';
import IMG_DISH1 from './img/dish1.png';
import IMG_DISH2 from './img/dish2.png';
import IMG_DISH3 from './img/dish3.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/den-lang.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  villageTempleBg: IMG_TEMPLE,    // đình làng ngày Tết: đèn lồng, cờ, hoa mai đào, thảm đỏ (16:9) — ảnh Gemini 16-bit 7/12/2026
  homeFeastBg: IMG_FEAST,         // nhà ngày Tết: bàn thờ, câu đối, bình mai; bàn ăn bên phải (16:9)
  eldersPortrait: IMG_ELDERS,     // ông (áo dài xanh, khăn đóng) & bà (áo dài đỏ, khăn vấn) ngồi ghế chạm — PNG tách nền
  longevityGiftSprite: IMG_GIFT   // cờ đỏ viền vàng & bó hoa — PNG tách nền
};
/* Ảnh Gemini dùng riêng trong game (không nằm trong modal ảnh) */
const SPR = {};
Object.entries({ grandpa: IMG_GRANDPA, grandma: IMG_GRANDMA, flag: IMG_FLAG, bouquet: IMG_BOUQUET, giftbox: IMG_GIFTBOX, fam0: IMG_FAM0, fam1: IMG_FAM1, fam2: IMG_FAM2, fam3: IMG_FAM3, dish0: IMG_DISH0, dish1: IMG_DISH1, dish2: IMG_DISH2, dish3: IMG_DISH3 })
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  villageTempleBg: { name: 'Đền làng Bình An ngày Tết', hint: 'Ảnh ngang 16:9 (vd 640x360); chừa trời phía trên cho tiêu đề' },
  homeFeastBg: { name: 'Bữa tiệc gia đình buổi trưa', hint: 'Ảnh ngang 16:9; bàn tiệc ở nửa dưới bên phải (món ăn hiện trên bàn)' },
  eldersPortrait: { name: 'Các cụ mặc áo dài (tách nền)', hint: 'PNG nền trong suốt; ông bà ngồi ghế' },
  longevityGiftSprite: { name: 'Cờ thọ & bó hoa (tách nền)', hint: 'PNG nền trong suốt, ảnh đứng' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-24';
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

function clouds(p, t, ys, speed = 120) {
  const { disc } = p;
  ys.forEach((y, i) => { const cx = ((i * 113 + t / speed) % 420) - 50; disc(cx, y, 18, 5, '#ffffff'); disc(cx + 12, y - 4, 11, 5, '#ffffff'); disc(cx - 12, y - 1, 9, 4, '#fff6e6'); });
}
/* Cánh hoa mai, hoa đào bay nhẹ */
function petals(p, t, n = 22) {
  const { R } = p;
  for (let i = 0; i < n; i++) {
    const a = hash(i, 7), b = hash(i, 13), sp = 0.5 + a * 0.8;
    const y = (b * H + (reduceMotion ? 0 : t / 28) * sp) % (H + 10) - 5;
    const x = (a * W + (reduceMotion ? 0 : t / 60) * sp + Math.sin(t / 700 + i) * 6) % W;
    const c = i % 3 ? '#ffb3c6' : '#ffd166';
    R(x, y, 2, 1, c); R(x + (i % 2), y + 1, 1, 1, i % 3 ? '#ff8fab' : '#f4a300');
  }
}
/* Cây hoa mai (vàng) / hoa đào (hồng) */
function blossomTree(p, x, by, petal, dark) {
  const { R, line, disc } = p;
  R(x - 2, by - 34, 4, 34, '#5a3a22');
  [[-18, -48], [16, -50], [-8, -58], [10, -40], [-20, -36]].forEach(([dx, dy]) => line(x, by - 30, x + dx, by + dy, '#5a3a22'));
  for (let k = 0; k < 26; k++) { const px = x + Math.round((hash(k, x) - 0.5) * 44), py = by - 36 - Math.round(hash(x, k) * 26); disc(px, py, 2, 2, k % 4 ? petal : dark); }
}
/* Đèn lồng đỏ đung đưa */
function lantern(p, x, y, t) {
  const { R, disc, line } = p, sw = reduceMotion ? 0 : Math.round(Math.sin(t / 500 + x) * 2);
  line(x, y - 10, x + sw, y - 4, '#3a2a1a');
  disc(x + sw, y + 2, 6, 6, '#d6202a'); R(x + sw - 6, y + 1, 13, 1, '#a81820'); R(x + sw - 3, y - 4, 7, 2, '#ffd166'); R(x + sw - 3, y + 8, 7, 2, '#ffd166');
  R(x + sw - 1, y + 10, 3, 5, '#ffd166');
}
/* Cờ hội ngũ sắc dọc dây */
function bunting(p, x0, y0, x1, y1, t) {
  const { R, line } = p, cols = ['#d6202a', '#ffd23f', '#3fae49', '#2f6fd0', '#ffffff'];
  line(x0, y0, x1, y1, '#3a2a1a');
  for (let k = 0; k < 7; k++) { const f = (k + 0.5) / 7, x = Math.round(x0 + (x1 - x0) * f), y = Math.round(y0 + (y1 - y0) * f); for (let r = 0; r < 6; r++) R(x - 3 + Math.ceil(r / 2), y + r, 7 - Math.ceil(r / 2) * 2, 1, cols[k % 5]); }
}
/* Đền làng Bình An ngày Tết */
function drawTempleFallback(p, t) {
  const { R, P, disc, g } = p;
  p.sky(0, 100, '#86c8ee', '#fff1c8'); clouds(p, t, [14, 30, 22], 150);
  R(0, 96, W, 30, '#6aa84f'); for (let x = 0; x < W; x += 6) R(x, 96 + (x % 4), 3, 2, '#4f8a3a');   // bãi cỏ sau đền
  R(0, 122, W, 58, '#d2b88c'); for (let y = 126; y < H; y += 8) { R(0, y, W, 1, '#b89c70'); for (let x = (y / 8 % 2) * 8; x < W; x += 16) R(x, y, 1, 8, '#b89c70'); }   // sân gạch
  // nền đền + bậc
  R(56, 104, 208, 20, '#a8855a'); R(56, 104, 208, 2, '#c9a77a'); for (let i = 0; i < 3; i++) R(128 - i * 4, 116 + i * 3, 64 + i * 8, 3, i % 2 ? '#b89468' : '#9a7a50');
  // tường vàng + cột đỏ + cửa
  R(72, 70, 176, 34, '#ecc96a'); [78, 106, 134, 182, 210, 238].forEach(x => { R(x, 70, 5, 34, '#b2242a'); R(x, 70, 1, 34, '#d8484a'); });
  R(148, 78, 24, 26, '#6b1a1a'); R(159, 78, 2, 26, '#3a0e0e'); [[152, 86], [166, 86], [152, 96], [166, 96]].forEach(([x, y]) => P(x, y, '#ffd166'));
  R(92, 80, 10, 12, '#6b1a1a'); R(218, 80, 10, 12, '#6b1a1a'); for (let k = 0; k < 3; k++) { R(93, 82 + k * 4, 8, 1, '#c9a227'); R(219, 82 + k * 4, 8, 1, '#c9a227'); }
  // mái dưới cong
  for (let k = 0; k < 16; k++) { const y = 70 - k, half = Math.round(104 - k * 2.4); R(160 - half, y, half * 2, 1, k % 3 === 0 ? '#7a2418' : (k % 2 ? '#a8362a' : '#94301f')); }
  R(54, 64, 4, 3, '#7a2418'); R(262, 64, 4, 3, '#7a2418'); R(52, 62, 3, 2, '#c9a227'); R(265, 62, 3, 2, '#c9a227');   // đầu đao cong
  // tầng mái trên
  R(110, 46, 100, 10, '#ecc96a'); for (let k = 0; k < 12; k++) { const y = 46 - k, half = Math.round(64 - k * 2.6); R(160 - half, y, half * 2, 1, k % 2 ? '#a8362a' : '#94301f'); }
  R(98, 32, 124, 3, '#c9a227'); disc(160, 28, 4, 4, '#ffd166'); R(98, 28, 4, 4, '#3fae49'); R(218, 28, 4, 4, '#3fae49');   // bờ nóc, hạt châu
  // băng rôn đỏ chữ vàng
  R(112, 58, 96, 9, '#c81e2a'); R(112, 58, 96, 1, '#ffd166'); R(112, 66, 96, 1, '#ffd166'); for (let k = 0; k < 6; k++) R(120 + k * 14, 60, 8, 5, '#ffd166');
  bunting(p, 0, 40, 64, 62, t); bunting(p, 256, 62, 320, 40, t);
  lantern(p, 90, 74, t); lantern(p, 230, 74, t);
  blossomTree(p, 26, 124, '#ffd23f', '#f4a300'); blossomTree(p, 294, 124, '#ffb3c6', '#ff7aa2');
  g.globalAlpha = 0.12; R(0, 0, W, H, '#ffe6a0'); g.globalAlpha = 1;
}
/* Ảnh Gemini: đình làng — mây trôi, đèn lồng đỏ toả sáng nhấp nháy */
const LANTERNS = [[49, 108], [66, 108], [95, 106], [121, 107], [152, 107], [194, 107], [219, 106], [253, 103], [266, 104], [294, 107]];
function temple(p, t, imgs) {
  const g = p.g, im = imgs.villageTempleBg;
  if (!im) { drawTempleFallback(p, t); return; }
  cover(g, im, 0, 0, W, H); softClouds(g, t, [10, 22], 0.2);
  if (isDef(im, 'villageTempleBg')) LANTERNS.forEach(([x, y], i) => glow(g, x, y, 7, '255,120,70', 0.35 + (reduceMotion ? 0 : Math.sin(t / 300 + i * 1.7) * 0.15)));
}

/* Các cụ mặc áo dài ngồi ghế (tâm cx, đáy by): ông áo dài xanh + khăn đóng, bà áo dài đỏ + khăn vấn */
function drawElder(p, x, by, coat, trim, hat, man) {
  const { R, P, disc } = p;
  R(x - 13, by - 56, 26, 30, '#7a2a14'); R(x - 11, by - 54, 22, 2, '#c9a227'); R(x - 11, by - 30, 22, 2, '#c9a227'); disc(x, by - 46, 4, 4, '#c9a227');   // lưng ghế chạm vàng
  R(x - 14, by - 26, 28, 4, '#8a3a1a'); R(x - 13, by - 22, 3, 22, '#5a2010'); R(x + 10, by - 22, 3, 22, '#5a2010');                                       // mặt ghế, chân ghế
  R(x - 9, by - 42, 18, 18, coat); R(x - 1, by - 42, 2, 18, trim); for (let y = by - 40; y < by - 26; y += 4) P(x - 5 + (y % 8 ? 0 : 8), y, trim);             // thân áo dài
  R(x - 10, by - 26, 20, 6, coat); R(x - 8, by - 20, 7, 16, coat); R(x + 1, by - 20, 7, 16, coat);                                                           // tà áo, ống quần
  R(x - 8, by - 4, 7, 3, '#1a1a1a'); R(x + 1, by - 4, 7, 3, '#1a1a1a');                                                                                     // dép
  R(x - 12, by - 38, 4, 12, coat); R(x + 8, by - 38, 4, 12, coat); R(x - 11, by - 27, 3, 3, '#e8b88a'); R(x + 9, by - 27, 3, 3, '#e8b88a');               // tay đặt lên gối
  disc(x, by - 49, 6, 6, '#e8b88a'); P(x - 2, by - 50, '#3a2a1a'); P(x + 2, by - 50, '#3a2a1a'); R(x - 1, by - 46, 3, 1, '#b8805a');                    // mặt
  if (man) { R(x - 3, by - 45, 7, 5, '#f4f4f4'); R(x - 1, by - 41, 3, 2, '#f4f4f4'); R(x - 7, by - 56, 15, 5, hat); R(x - 6, by - 54, 13, 1, '#c9a227'); }  // râu bạc, khăn đóng
  else { R(x - 7, by - 53, 3, 6, '#f0f0f0'); R(x + 5, by - 53, 3, 6, '#f0f0f0'); R(x - 8, by - 58, 17, 5, hat); R(x - 7, by - 56, 15, 1, '#ffd166'); }      // tóc bạc, khăn vấn
}
function drawEldersFallback(p, cx, by) {
  const { R } = p;
  R(cx - 44, by - 2, 88, 4, '#b2242a'); R(cx - 44, by - 2, 88, 1, '#d8484a');   // thảm đỏ nơi trang trọng nhất
  drawElder(p, cx - 20, by - 2, '#1f3f8a', '#c9a227', '#14245a', true);
  drawElder(p, cx + 20, by - 2, '#c81e2a', '#ffd166', '#6b1a3a', false);
}
function elders(p, imgs, cx, by, maxW = 110, maxH = 80, t = 0) {
  const im = imgs.eldersPortrait, g = p.g;
  if (!im) { drawEldersFallback(p, cx, by); return; }
  if (!isDef(im, 'eldersPortrait') || !ready('grandpa')) { contain(g, im, cx, by, maxW, maxH); return; }
  const h = maxH * 0.82;   // ông bà ngồi ghế, thở nhẹ
  [['grandpa', cx - h * 0.38, 0], ['grandma', cx + h * 0.38, 1.6]].forEach(([k, x, ph]) => {
    g.save(); g.translate(x, by); g.scale(1, 0.18); glow(g, 0, 0, h * 0.5, '0,0,0', 0.35); g.restore();
    sprite(g, SPR[k], x, by, h, 1, 0, reduceMotion ? 0 : Math.sin(t / 700 + ph) * 0.012);
  });
}

/* Cờ thọ đỏ chữ vàng + bó hoa */
function drawGiftFallback(p, cx, by, t) {
  const { R, P, disc, line } = p;
  const fx = cx - 18;
  R(fx, by - 64, 2, 64, '#8a5a2a'); disc(fx + 1, by - 65, 2, 2, '#ffd166');
  for (let x = 0; x < 26; x++) { const w = reduceMotion ? 0 : Math.round(Math.sin(t / 260 - x / 5) * 1.5); R(fx + 2 + x, by - 62 + w, 1, 22, x < 2 || x > 23 ? '#ffd166' : '#d6202a'); }
  // chữ "Thọ" cách điệu
  const ox = fx + 9, oy = by - 57;
  R(ox, oy, 9, 1, '#ffd166'); R(ox + 4, oy - 1, 1, 13, '#ffd166'); R(ox + 1, oy + 3, 7, 1, '#ffd166'); R(ox, oy + 6, 9, 1, '#ffd166'); R(ox + 2, oy + 9, 5, 1, '#ffd166'); R(ox + 2, oy + 9, 1, 3, '#ffd166'); R(ox + 6, oy + 9, 1, 3, '#ffd166');
  for (let k = 0; k < 5; k++) R(fx + 4 + k * 5, by - 40, 1, 4, '#ffd166');   // tua cờ
  // bó hoa
  const bx = cx + 16;
  [[-6, -38], [0, -42], [6, -38], [-3, -34], [4, -33]].forEach(([dx, dy]) => line(bx, by - 10, bx + dx, by + dy, '#3f8a30'));
  for (let r = 0; r < 18; r++) R(bx - 9 + Math.round(r / 2.2), by - 22 + r, 19 - Math.round(r / 1.1), 1, r % 3 ? '#fff4d6' : '#f2dcae');   // giấy gói
  R(bx - 4, by - 14, 9, 2, '#d6202a');
  [[-6, -40, '#ff7aa2'], [0, -45, '#ffd23f'], [6, -40, '#ffffff'], [-3, -35, '#d6202a'], [5, -34, '#ff9f1c'], [0, -37, '#ffb3c6']].forEach(([dx, dy, c]) => { disc(bx + dx, by + dy, 3, 3, c); P(bx + dx, by + dy, '#f4a300'); });
}
function gifts(p, imgs, cx, by, t, maxW = 80, maxH = 80) {
  const im = imgs.longevityGiftSprite, g = p.g;
  if (!im) { drawGiftFallback(p, cx, by, t); return; }
  if (!isDef(im, 'longevityGiftSprite') || !ready('flag')) { contain(g, im, cx, by, maxW, maxH); return; }
  glow(g, cx, by - maxH * 0.45, maxH * 0.7, '255,220,120', 0.3);
  sprite(g, SPR.flag, cx - maxW * 0.18, by, maxH * 0.95, 1, reduceMotion ? 0 : Math.sin(t / 420) * 0.04);   // cờ phấp phới
  sprite(g, SPR.bouquet, cx + maxW * 0.26, by, maxH * 0.62);
}
/* Hộp quà bí mật (trước khi chọn) */
function mysteryBox(p, cx, by, t) {
  const { R } = p, b = reduceMotion ? 0 : Math.round(Math.abs(Math.sin(t / 300)) * 3);
  if (ready('giftbox')) { glow(p.g, cx, by - 16, 30, '255,220,120', 0.3); sprite(p.g, SPR.giftbox, cx, by - b, 34, 1, reduceMotion ? 0 : Math.sin(t / 300) * 0.05); return; }
  R(cx - 16, by - 26 - b, 32, 26, '#d6202a'); R(cx - 18, by - 32 - b, 36, 7, '#e8333c'); R(cx - 2, by - 32 - b, 5, 32, '#ffd166'); R(cx - 18, by - 16 - b, 36, 4, '#ffd166');
  R(cx - 8, by - 37 - b, 7, 5, '#ffd166'); R(cx + 2, by - 37 - b, 7, 5, '#ffd166');
}
/* Người trong gia đình (đứng) */
function drawFolk(p, x, by, shirt, hair, h = 30) {
  const { R, P, disc } = p, s = h / 30;
  R(x - 2, by - 10 * s, 2, 10 * s, '#2a2a3a'); R(x + 1, by - 10 * s, 2, 10 * s, '#2a2a3a');
  R(x - 5, by - 21 * s, 11, 12 * s, shirt); R(x - 6, by - 20 * s, 2, 8 * s, shirt); R(x + 5, by - 20 * s, 2, 8 * s, shirt);
  disc(x, by - 25 * s, 4, 4, '#e8b88a'); R(x - 4, by - 30 * s, 9, 3, hair); P(x - 1, by - 25 * s, '#2a1a10'); P(x + 2, by - 25 * s, '#2a1a10');
}
const FAMILY = [[66, '#2f6fd0', '#1a1a2a', 34], [88, '#f4a300', '#3a2414', 26], [210, '#3fae49', '#1a1a2a', 34], [232, '#ff7aa2', '#3a2414', 24]];

/* Bữa tiệc mừng thọ tại nhà buổi trưa */
const DISH_AT = [[84, 134], [134, 137], [186, 137], [236, 134]];
function drawDish(p, i, x, y, t) {
  const { R, P, disc, g } = p;
  disc(x, y + 3, i === 3 ? 17 : 14, 4, '#f4f4f4'); disc(x, y + 3, i === 3 ? 14 : 11, 3, '#dfe6ee');                                  // đĩa
  if (i === 0) { const C = ['#e23b3b', '#ffd23f', '#3fae49', '#7a3fb0', '#ffffff']; for (let dx = -10; dx <= 10; dx++) { const h = Math.round(9 * Math.sqrt(Math.max(0, 1 - (dx / 11) ** 2))); R(x + dx, y + 2 - h, 1, h, C[Math.min(4, Math.floor((dx + 10) / 4.2))]); } }   // xôi ngũ sắc
  if (i === 1) { disc(x - 2, y - 2, 9, 5, '#f2c14e'); disc(x + 7, y - 6, 3, 3, '#f2c14e'); P(x + 7, y - 10, '#d6202a'); P(x + 8, y - 10, '#d6202a'); P(x + 8, y - 7, '#3a2a1a'); R(x - 9, y + 1, 4, 2, '#e0a830'); R(x + 3, y + 1, 4, 2, '#e0a830'); R(x - 12, y + 1, 3, 2, '#3fae49'); R(x + 9, y + 1, 3, 2, '#3fae49'); }   // gà luộc
  if (i === 2) { R(x - 11, y, 22, 2, '#3fae49'); for (let k = 0; k < 4; k++) { R(x - 10 + k * 5, y - 6, 4, 7, '#d98a2b'); R(x - 10 + k * 5, y - 6, 1, 7, '#f2b25a'); P(x - 8 + k * 5, y - 3, '#b06a1a'); } }   // nem rán
  if (i === 3) { disc(x, y - 2, 11, 4, '#c8741f'); disc(x - 2, y - 3, 7, 2, '#e09a3a'); for (let r = -4; r <= 4; r++) R(x - 16 + Math.abs(r), y - 2 + r, 5 - Math.abs(r), 1, '#b0631a'); P(x + 8, y - 3, '#ffffff'); P(x + 8, y - 3, '#ffffff'); R(x - 2, y - 7, 5, 2, '#b0631a'); }   // cá rán
  if (!reduceMotion) { g.globalAlpha = 0.5; for (let k = 0; k < 2; k++) { const ph = ((t / 900) + k / 2 + i / 4) % 1; P(x - 3 + k * 6 + Math.round(Math.sin(t / 200 + k + i) * 2), y - 12 - ph * 14, '#ffffff'); } g.globalAlpha = 1; }   // hơi nóng
}
function drawFeastFallback(p, t) {
  const { R, P, disc, g } = p;
  R(0, 0, W, 112, '#f2d6a0'); for (let y = 6; y < 112; y += 12) for (let x = (y / 12 % 2) * 10; x < W; x += 20) R(x, y, 10, 1, '#e6c48a');   // tường
  R(0, 0, W, 6, '#6b4423'); [0, 106, 214, 314].forEach(x => R(x, 0, 6, 112, '#7a4a22'));                                                   // xà, cột gỗ
  // bàn thờ + mâm ngũ quả + câu đối
  R(124, 46, 72, 30, '#7a2418'); R(124, 46, 72, 2, '#c9a227'); R(130, 52, 60, 18, '#94301f'); R(150, 30, 20, 14, '#3a2414'); R(152, 32, 16, 10, '#c9b48a');
  disc(160, 44, 10, 4, '#c9a227'); [[154, 40, '#3fae49'], [160, 38, '#ffd23f'], [166, 40, '#ff7a1a'], [157, 36, '#d6202a'], [163, 36, '#3fae49']].forEach(([x, y, c]) => disc(x, y, 2, 2, c));
  if (!reduceMotion) { g.globalAlpha = 0.4; for (let k = 0; k < 3; k++) { const ph = ((t / 1600) + k / 3) % 1; P(176 + Math.round(Math.sin(t / 400 + k) * 2), 40 - ph * 30, '#ffffff'); } g.globalAlpha = 1; }
  R(175, 40, 1, 6, '#8a3a1a');
  R(98, 22, 10, 56, '#c81e2a'); R(212, 22, 10, 56, '#c81e2a'); for (let k = 0; k < 6; k++) { R(101, 26 + k * 9, 4, 5, '#ffd166'); R(215, 26 + k * 9, 4, 5, '#ffd166'); }
  // bình hoa mai + cửa sổ
  R(24, 70, 12, 26, '#2f6fd0'); R(26, 72, 8, 2, '#ffffff'); for (let k = 0; k < 20; k++) disc(30 + Math.round((hash(k, 3) - 0.5) * 36), 44 + Math.round(hash(3, k) * 26), 2, 2, k % 4 ? '#ffd23f' : '#f4a300');
  R(250, 24, 44, 34, '#6b4423'); R(253, 27, 38, 28, '#a8dcf0'); R(271, 27, 2, 28, '#6b4423'); lantern(p, 272, 68, t);
  R(0, 112, W, 68, '#a0764a'); for (let x = 0; x < W; x += 16) R(x, 112, 1, 68, '#8a6238');   // sàn gỗ
  // các cụ ngồi đầu bàn, gia đình hai bên
  drawElder(p, 138, 132, '#1f3f8a', '#c9a227', '#14245a', true); drawElder(p, 182, 132, '#c81e2a', '#ffd166', '#6b1a3a', false);
  drawFolk(p, 50, 150, '#2f6fd0', '#1a1a2a', 34); drawFolk(p, 30, 152, '#ff7aa2', '#3a2414', 26); drawFolk(p, 272, 150, '#3fae49', '#1a1a2a', 34); drawFolk(p, 292, 152, '#f4a300', '#3a2414', 24);
  // bàn tiệc
  R(60, 124, 200, 20, '#9a6232'); R(60, 124, 200, 2, '#b87a42'); R(60, 144, 200, 5, '#6b4423'); R(66, 149, 5, 20, '#5a3a1a'); R(249, 149, 5, 20, '#5a3a1a');
  disc(110, 128, 2, 2, '#f4f4f4'); disc(210, 128, 2, 2, '#f4f4f4');
}
/* Ảnh Gemini: nhà ngày Tết — đèn lồng, khói hương bàn thờ; ông bà ngồi bên trái, gia đình đứng cạnh, món ăn hiện trên bàn bên phải */
const FEAST_LANT = [[22, 32], [53, 30], [139, 28], [305, 36]];
const DISH_IMG = [[210, 140], [240, 126], [270, 116], [270, 142]];
function feast(p, t, imgs) {
  const g = p.g, im = imgs.homeFeastBg;
  if (!im) { drawFeastFallback(p, t); return false; }
  cover(g, im, 0, 0, W, H);
  if (!isDef(im, 'homeFeastBg')) return false;
  FEAST_LANT.forEach(([x, y], i) => glow(g, x, y, 12, '255,120,70', 0.35 + (reduceMotion ? 0 : Math.sin(t / 320 + i * 1.3) * 0.12)));
  if (!reduceMotion) for (let k = 0; k < 4; k++) { const a = ((t / 2200 + k / 4) % 1); glow(g, 207 + Math.sin(t / 500 + k) * 3, 34 - a * 26, 2 + a * 4, '235,235,240', 0.45 * (1 - a)); }   // khói hương
  // gia đình đứng sau, ông bà ngồi phía trước bên trái
  [['fam0', 22, 150, 64], ['fam1', 148, 150, 62], ['fam2', 128, 160, 48], ['fam3', 42, 162, 42]].forEach(([k, x, by, h], i) => { if (ready(k)) sprite(g, SPR[k], x, by, h, 1, 0, reduceMotion ? 0 : Math.sin(t / 650 + i) * 0.01); });
  elders(p, imgs, 82, 178, 130, 82, t);
  return true;
}
function dishImg(p, i, x, y, t) {
  const g = p.g; if (!ready('dish' + i)) { drawDish(p, i, x, y, t); return; }
  g.save(); g.translate(x, y + 2); g.scale(1, 0.25); glow(g, 0, 0, 16, '0,0,0', 0.3); g.restore();
  sprite(g, SPR['dish' + i], x, y + 2, [20, 24, 20, 28][i]);
  if (!reduceMotion) for (let k = 0; k < 2; k++) { const a = ((t / 1400 + k / 2 + i / 4) % 1); glow(g, x - 3 + k * 6, y - 14 - a * 14, 2 + a * 3, '255,255,255', 0.4 * (1 - a)); }
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  day: { who: 'Binh An Village · Làng Bình An', v: 'v1', en: 'On the [fifth day of Tet], [Binh An Village] holds a [longevity celebration] for [elderly people over 70].', vi: 'Vào [mùng 5 Tết], [làng Bình An] tổ chức [lễ mừng thọ] cho [các cụ trên 70 tuổi].' },
  centuries: { who: 'Binh An Village · Làng Bình An', v: 'v2', en: 'This tradition has continued [for centuries] in the village.', vi: 'Truyền thống này đã kéo dài [hàng thế kỷ] ở làng.' },
  walk: { who: 'Village temple · Đền làng', v: 'v3', en: 'In the morning, everyone [dresses nicely] and walks to the [village temple].', vi: 'Buổi sáng, mọi người [ăn mặc đẹp] và đi bộ đến [đền làng].' },
  askGift: { who: 'Quà chúc thọ', v: 'n1', en: 'What do the village leaders give each elder? Choose the right gifts!', vi: 'Lãnh đạo làng tặng mỗi cụ món quà gì? Chọn đúng nhé!' },
  nope: { who: 'Gợi ý', v: 'n2', en: 'Not [toys and candies]! Try again.', vi: 'Không phải [đồ chơi và kẹo]! Thử lại nhé.' },
  aodai: { who: 'Village temple · Đền làng', v: 'v4', en: 'According to tradition, the elderly wear [traditional ao dai]. They sit at the [most honourable place].', vi: 'Theo truyền thống, các cụ mặc [áo dài truyền thống]. Các cụ ngồi ở [nơi trang trọng nhất].' },
  congrat: { who: 'Village leaders · Lãnh đạo làng', v: 'v5', en: 'The village leaders [congratulate] them. They offer each elder a "[longevity flag]" and a [bunch of flowers].', vi: 'Lãnh đạo làng [chúc mừng] các cụ. Họ tặng mỗi cụ một "[cờ thọ]" và một [bó hoa].' },
  photoAsk: { who: 'Chụp ảnh', v: 'n3', en: 'Press the button to take a [family photo]!', vi: 'Bấm nút để chụp [ảnh gia đình] nhé!' },
  photo: { who: 'Family photo · Ảnh gia đình', v: 'v6', en: 'Then, each family [takes photographs] with their elders.', vi: 'Sau đó, mỗi gia đình [chụp ảnh] cùng các cụ.' },
  noon: { who: 'Home party · Tiệc tại nhà', v: 'v7', en: 'At noon, families hold a [home party] for their elders.', vi: 'Buổi trưa, các gia đình tổ chức [tiệc tại nhà] mừng các cụ.' },
  customary: { who: 'Home party · Tiệc tại nhà', v: 'v8', en: 'It is [customary] for the family members to [cook for their elders].', vi: 'Theo [phong tục], các thành viên trong gia đình [nấu ăn cho các cụ].' },
  cook: { who: 'Nấu ăn', v: 'n4', en: 'Hold the button to [cook for the elders]!', vi: 'Nhấn giữ nút để [nấu ăn cho các cụ]!' },
  dishes: { who: 'Traditional dishes · Món truyền thống', v: 'v9', en: 'The traditional dishes served are [five-colour sticky rice], [steamed chicken], [spring rolls], and [deep-fried fish].', vi: 'Các món truyền thống được dọn ra là [xôi ngũ sắc], [gà hấp], [nem rán] và [cá chiên giòn].' },
  important: { who: 'Ý nghĩa', v: 'v10', en: 'The longevity celebration is [important to all villagers].', vi: 'Lễ mừng thọ [quan trọng với tất cả dân làng].' },
  respect: { who: 'Ý nghĩa', v: 'v11', en: 'It is an opportunity for them to [show their respect] to the elders.', vi: 'Đó là dịp để mọi người [thể hiện lòng kính trọng] với các cụ.' },
  gather: { who: 'Ý nghĩa', v: 'v12', en: 'It is also a great time for [family gatherings].', vi: 'Đó cũng là dịp tuyệt vời để [gia đình sum họp].' }
};
const DISHES = [
  { icon: '🍚', en: 'Five-colour sticky rice', vi: 'xôi ngũ sắc' },
  { icon: '🍗', en: 'Steamed chicken', vi: 'gà hấp' },
  { icon: '🥢', en: 'Spring rolls', vi: 'nem rán' },
  { icon: '🐟', en: 'Deep-fried fish', vi: 'cá chiên giòn' }
];
const MEANINGS = [
  { icon: '🙏', en: 'Show respect to the elders', vi: 'thể hiện lòng kính trọng các cụ' },
  { icon: '👨‍👩‍👧', en: 'Family gatherings', vi: 'dịp gia đình sum họp' }
];
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', gift: false, photo: 0, cook: 0, holding: false, shake: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.day);
  const [gift, setGift] = useState(false);
  const [wrongGift, setWrongGift] = useState(false);
  const [photo, setPhoto] = useState(false);
  const [pct, setPct] = useState(0);

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const timers = useRef([]);
  const later = (ms, fn) => { timers.current.push(setTimeout(fn, ms)); };
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const say = useCallback(s => { if (Nghe.cho(() => say(s))) return; Nghe.moi(started, () => say(s)); setSub(s); if (started.current && s.v) Sound.voice(s.v, plainText(s.en)); }, []);
  const chain = (list, done) => Nghe.chain(list, say, done, id => timers.current.push(id), started, () => { clearLater(); chain(list, done); });   // câu trước đọc hết mới sang câu sau
  const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); clearLater(); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []);
  const nDish = pct >= 100 ? 4 : Math.floor(pct / 25);

  useEffect(() => {
    const g = G.current;
    clearLater();
    if (scene === 'title') chain([SUBS.day, SUBS.centuries]);
    if (scene === 'temple') { g.gift = false; g.photo = 0; setGift(false); setWrongGift(false); setPhoto(false); chain([SUBS.walk, SUBS.askGift]); }
    if (scene === 'feast') { g.cook = 0; g.holding = false; setPct(0); chain([SUBS.noon, SUBS.customary, SUBS.cook]); }
    if (scene === 'finish') { chain([SUBS.important, SUBS.respect, SUBS.gather]); saveProgress({ story: 1 }); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = 0, lastDish = 0, sz = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (g.scene === 'feast' && g.holding && g.cook < 1) {
        g.cook = Math.min(1, g.cook + dt / 5200);
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.cook);
        const pc = Math.floor(g.cook * 100); if (pc !== lastPct) { lastPct = pc; setPct(pc); }
        sz -= dt; if (sz < 0) { sz = 260 + Math.random() * 200; Sound.play('sizzle'); }
        const d = g.cook >= 1 ? 4 : Math.floor(g.cook * 4);
        if (d > lastDish) { lastDish = d; Sound.play('bell'); }
        if (g.cook >= 1) { g.holding = false; Sound.play('done'); clearLater(); chain([SUBS.dishes]); }
      }
      if (g.scene === 'feast' && g.cook === 0) { lastPct = 0; lastDish = 0; }
      if (g.scene === 'title') {
        temple(p, now, I); petals(p, now);
      } else if (g.scene === 'temple') {
        const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
        ctx.save(); ctx.translate(sh, 0);
        temple(p, now, I);
        ctx.fillStyle = 'rgba(10,8,25,.35)'; ctx.fillRect(0, 0, W, H);
        if (!isDef(I.villageTempleBg, 'villageTempleBg')) p.R(64, 166, 192, 6, '#b2242a');   // thảm đỏ trước sân đền (ảnh mặc định đã có thảm)
        if (g.photo) { if (ready('fam0')) [['fam0', 58, 64], ['fam1', 236, 62], ['fam2', 82, 50], ['fam3', 212, 44]].forEach(([k, x, h]) => { glow(ctx, x, 168, 12, '0,0,0', 0.25); sprite(ctx, SPR[k], x, 172, h); }); else FAMILY.forEach(([x, c, h, s]) => drawFolk(p, x, 170, c, h, s)); }
        elders(p, I, 150, 174, 120, 90, now);
        if (g.gift) gifts(p, I, 272, 170, now, 76, 84); else mysteryBox(p, 272, 168, now);
        ctx.restore();
        if (g.photo) {
          const a = Math.max(0, 1 - (now - g.photo) / 600);
          if (a > 0) { ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
          else { ctx.fillStyle = '#fffbe8'; ctx.fillRect(0, 0, W, 5); ctx.fillRect(0, 0, 5, H); ctx.fillRect(W - 5, 0, 5, H); ctx.fillRect(0, H - 5, W, 5); }   // khung ảnh
        }
      } else if (g.scene === 'feast') {
        const gem = feast(p, now, I);
        const d = g.cook >= 1 ? 4 : Math.floor(g.cook * 4);
        for (let i = 0; i < d; i++) { if (gem) dishImg(p, i, DISH_IMG[i][0], DISH_IMG[i][1], now); else drawDish(p, i, DISH_AT[i][0], DISH_AT[i][1], now); }
      } else if (g.scene === 'finish') {
        temple(p, now, I); ctx.fillStyle = 'rgba(10,8,25,.45)'; ctx.fillRect(0, 0, W, H); petals(p, now, 16);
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
  const join = () => { touch(); Sound.play('gong'); later(500, () => Sound.play('jingle')); go('temple'); };
  const pickGift = k => {
    touch(); if (gift) return;
    clearLater();
    if (k === 'toys') { G.current.shake = performance.now(); setWrongGift(true); Sound.play('wrong'); say(SUBS.nope); return; }
    G.current.gift = true; setGift(true); setWrongGift(false); Sound.play('correct'); later(400, () => Sound.play('jingle'));
    chain([SUBS.aodai, SUBS.congrat, SUBS.photoAsk]);
  };
  const snap = () => {
    touch(); if (photo) return;
    clearLater(); G.current.photo = performance.now(); setPhoto(true); Sound.play('shutter'); later(700, () => Sound.play('sparkle'));
    chain([SUBS.photo]);
  };
  const holdDown = e => {
    const g = G.current; if (g.cook >= 1) return; e.preventDefault();
    touch(); g.holding = true; Sound.play('sizzle');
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
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: lễ mừng thọ ở làng Bình An ngày Tết" />
        {scene === 'title' && <div className="absolute inset-x-[12%] top-[4%] bg-black/55 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(5.6vw, 42px)' }}>A LONGEVITY CELEBRATION</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.8vw, 19px)' }}>Lễ mừng thọ làng Bình An · mùng 5 Tết</p>
        </div>}
        {scene === 'temple' && !gift && <p className={`${tag} right-[11%] top-[46%]`} style={{ fontSize: 'min(4vw, 28px)' }}>❓</p>}
        {scene === 'temple' && gift && <p className={`${okTag} inset-x-[4%] top-[4%] text-center`} data-aodai style={{ fontSize: 'min(2.8vw, 19px)' }}>👘 Wear traditional ao dai &amp; sit at the most honourable place!</p>}
        {scene === 'temple' && photo && <p className={`${tag} left-[3%] bottom-[6%]`} data-photo style={{ fontSize: 'min(2.8vw, 19px)' }}>📸 Family photo saved!</p>}
        {scene === 'feast' && <p className={`${tag} left-[2%] top-[3%]`} data-cook style={{ fontSize: 'min(3vw, 20px)' }}>🍳 {pct}%</p>}
        {scene === 'feast' && <ol className="absolute right-[2%] top-[3%] grid gap-[2px] pointer-events-none" data-dishes>
          {DISHES.map((d, i) => <li key={d.en} className={`font-pixel border-2 border-black px-1 leading-tight ${i < nDish ? 'bg-[#fffbe8] text-slate-900' : 'bg-black/50 text-slate-400'}`} style={{ fontSize: 'min(2.5vw, 17px)' }} data-dish={i < nDish ? 'on' : 'off'}>
            {i < nDish ? d.icon : '⬜'} {i + 1}. {d.en}</li>)}
        </ol>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[5%] top-[7%] bg-[#fff4d6] border-4 border-[#b2242a] shadow-[4px_4px_0_#000] px-3 py-2 pointer-events-none font-pixel" data-board>
            <p className="text-[#b2242a] text-center" style={{ fontSize: 'min(4.2vw, 30px)' }}>🧧 LONGEVITY CARD · THIỆP CHÚC THỌ</p>
            <p className="text-slate-700 text-center" style={{ fontSize: 'min(2.6vw, 18px)' }}>Mùng 5 Tết · Làng Bình An · Các cụ trên 70 tuổi</p>
            <ul className="grid grid-cols-2 gap-x-[4%] mt-2 mb-1" style={{ fontSize: 'min(3.1vw, 22px)' }}>
              {MEANINGS.map(r => <li key={r.en} className="leading-tight text-slate-900 border-l-4 border-yellow-400 pl-1">{r.icon} <b className="underline decoration-yellow-500 decoration-2 underline-offset-4" lang="en">{r.en}</b><br /><span className="text-slate-600">{r.vi}</span></li>)}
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
          {scene === 'title' && <button className={gold} onClick={join}>🎎 JOIN CELEBRATION</button>}
          {scene === 'temple' && !gift && <>
            <button className={plain} data-gift="flag" onClick={() => pickGift('flag')}>🚩 LONGEVITY FLAG &amp; FLOWERS</button>
            <button className={`${plain} ${wrongGift ? 'ring-4 ring-rose-400' : ''}`} data-gift="toys" onClick={() => pickGift('toys')}>🧸 TOYS &amp; CANDIES</button>
          </>}
          {scene === 'temple' && gift && !photo && <button className={gold} data-snap onClick={snap}>TAKE FAMILY PHOTO 📸</button>}
          {scene === 'temple' && photo && <button className={gold} onClick={click(() => go('feast'))}>NEXT ▶</button>}
          {scene === 'feast' && pct < 100 && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để nấu ăn cho các cụ">
              <span className="relative">🍳 HOLD TO COOK FOR ELDERS · {pct}%</span>
            </button>)}
          {scene === 'feast' && pct >= 100 && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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
        <p className="text-sm text-slate-300 mt-1">Chọn ảnh PNG/JPG từ máy hoặc dán link ảnh. Ảnh chỉ dùng tạm trong lần mở trang này (tải lại trang là về tranh pixel mặc định). Ô nào để trống thì game tự vẽ tranh pixel.</p>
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
                className="mt-2 w-full min-h-[40px] font-pixel text-lg bg-slate-800 text-slate-200">↺ Dùng lại tranh pixel</button>}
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


/* ========================= PHẦN 2: KHÁM PHÁ LỄ MỪNG THỌ ========================= */
// Nguyên văn 3 đoạn; tách câu s0..s13 (bằng chứng + đọc cả bài).
const SENTENCES = DECK ? DECK.sentences : [
  'On the fifth day of Tet, Binh An Village holds a longevity celebration for elderly people over 70.',
  'This tradition has continued for centuries in the village.',
  'In the morning, everyone dresses nicely and walks to the village temple.',
  'According to tradition, the elderly wear traditional ao dai.',
  'They sit at the most honourable place.',
  'The village leaders congratulate them.',
  'They offer each elder a "longevity flag" and a bunch of flowers.',
  'Then, each family takes photographs with their elders.',
  'At noon, families hold a home party for their elders.',
  'It is customary for the family members to cook for their elders.',
  'The traditional dishes served are five-colour sticky rice, steamed chicken, spring rolls, and deep-fried fish.',
  'The longevity celebration is important to all villagers.',
  'It is an opportunity for them to show their respect to the elders.',
  'It is also a great time for family gatherings.'
];
const PARAS = [[0, 1], [2, 3, 4, 5, 6, 7, 8, 9, 10], [11, 12, 13]];
const VOCAB = DECK ? DECK.vocab : {
  'longevity celebration': { type: 'n. phr.', vi: 'lễ mừng thọ' },
  'elderly people': { type: 'n. phr.', vi: 'người cao tuổi, các cụ' },
  'for centuries': { type: 'phr.', vi: 'trong nhiều thế kỷ, hàng trăm năm' },
  'village temple': { type: 'n. phr.', vi: 'đền làng, đình làng' },
  'honourable place': { type: 'n. phr.', vi: 'nơi trang trọng, chỗ ngồi danh dự' },
  'congratulate': { type: 'v.', vi: 'chúc mừng' },
  'longevity flag': { type: 'n. phr.', vi: 'cờ thọ (cờ đỏ chữ Thọ tặng các cụ)' },
  'customary': { type: 'adj.', vi: 'theo phong tục, theo lệ thường' },
  'five-colour sticky rice': { type: 'n. phr.', vi: 'xôi ngũ sắc' },
  'respect': { type: 'n.', vi: 'sự kính trọng, lòng tôn kính' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(longevity celebration|elderly people|for centuries|village temple|honourable place|congratulate|longevity flag|customary|five-colour sticky rice|respect)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'Binh An Village holds the longevity celebration on the first day of Tet.', answer: 'False', ev: 0,
    explain: 'Sai. Lễ mừng thọ được tổ chức vào **mùng 5 Tết** (the fifth day of Tet), không phải mùng 1.' },
  { type: 'tf', q: 'At the village temple, the elderly wear traditional ao dai.', answer: 'True', ev: 3,
    explain: 'Đúng. Theo truyền thống, các cụ mặc **áo dài truyền thống** và ngồi ở **nơi trang trọng nhất** (the most honourable place).' },
  { type: 'gap', q: 'The celebration is for elderly people over ____.', options: ['60', '70', '80', '50'], answer: '70', ev: 0,
    explain: 'Lễ mừng thọ dành cho **các cụ trên 70 tuổi** (elderly people over 70).' },
  { type: 'gap', q: 'The village leaders offer each elder a "longevity flag" and a bunch of ____.', options: ['candies', 'toys', 'flowers', 'rice'], answer: 'flowers', ev: 6,
    explain: 'Lãnh đạo làng **chúc mừng** (congratulate) các cụ, tặng mỗi cụ một **cờ thọ** (longevity flag) và một **bó hoa** (a bunch of flowers).' },
  { type: 'mc', q: 'Which dish is NOT mentioned as a traditional dish at the home party?', options: ['Steamed chicken', 'Spring rolls', 'Beef noodle soup', 'Five-colour sticky rice'], answer: 'Beef noodle soup', ev: 10,
    explain: '4 món truyền thống là **xôi ngũ sắc**, **gà hấp**, **nem rán** và **cá chiên giòn**. Bài không nhắc đến **phở bò** (beef noodle soup).' },
  { type: 'mc', q: 'Why is the longevity celebration important to all villagers?', options: ['It is a contest for the best cook.', 'It is an opportunity to show respect to the elders.', 'It is the only day the temple is open.', 'It is a time to buy new clothes.'], answer: 'It is an opportunity to show respect to the elders.', ev: 12,
    explain: 'Lễ mừng thọ là dịp để dân làng **thể hiện lòng kính trọng** (show their respect) với các cụ, và cũng là dịp **gia đình sum họp** (family gatherings).' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "The longevity celebration is a new tradition in the village.", answer: "False", ev: 1,
    explain: "Sai. Truyền thống này đã có **hàng thế kỷ** (for centuries)." },
  { type: 'tf', q: "The elderly sit at the most honourable place.", answer: "True", ev: 4,
    explain: "Đúng. Các cụ ngồi ở **vị trí trang trọng nhất** (the most honourable place)." },
  { type: 'tf', q: "Families usually buy food from a restaurant for their elders.", answer: "False", ev: 9,
    explain: "Sai. Theo phong tục, **con cháu tự nấu** (cook) cho các cụ." },
  { type: 'tf', q: "Each family takes photographs with their elders.", answer: "True", ev: 7,
    explain: "Đúng. Mỗi gia đình **chụp ảnh** (takes photographs) với các cụ." },
  { type: 'gap', q: "In the morning, everyone dresses ____ and walks to the village temple.", options: ["nicely", "nice", "nicer", "niceness"], answer: "nicely", ev: 2,
    explain: "Sau động từ **dresses** cần **trạng từ** → **nicely**." },
  { type: 'gap', q: "The village leaders ____ the elderly.", options: ["congratulate", "forget", "punish", "ignore"], answer: "congratulate", ev: 5,
    explain: "**Congratulate** = **chúc mừng**." },
  { type: 'gap', q: "It is ____ for the family members to cook for their elders.", options: ["customary", "dangerous", "unusual", "impossible"], answer: "customary", ev: 9,
    explain: "**Customary** = **theo phong tục**." },
  { type: 'gap', q: "It is an opportunity for them to show their ____ to the elders.", options: ["respect", "anger", "homework", "fear"], answer: "respect", ev: 12,
    explain: "**Show respect to** = **thể hiện sự kính trọng với**." },
  { type: 'mc', q: "Where do the villagers go in the morning?", options: ["To the village temple", "To the market", "To the river", "To a restaurant"], answer: "To the village temple", ev: 2,
    explain: "Mọi người đi bộ đến **đền làng** (the village temple)." },
  { type: 'mc', q: "What do families do at noon?", options: ["They hold a home party.", "They walk to the temple.", "They take part in a race.", "They plant flowers."], answer: "They hold a home party.", ev: 8,
    explain: "Buổi trưa, các gia đình **tổ chức tiệc tại nhà** (hold a home party)." },
  { type: 'mc', q: "What does each elder receive from the village leaders?", options: ["A \"longevity flag\" and flowers", "An ao dai and a cake", "A photo and a card", "A box of sticky rice"], answer: "A \"longevity flag\" and flowers", ev: 6,
    explain: "Mỗi cụ được tặng **\"cờ thọ\" và một bó hoa**." },
  { type: 'mc', q: "How long has this tradition continued in the village?", options: ["For centuries", "For ten years", "For five days", "Since last year"], answer: "For centuries", ev: 1,
    explain: "Truyền thống đã kéo dài **nhiều thế kỷ** (for centuries)." }
];
const PER = 6;   // số câu mỗi lần chơi
// Giải thích tiếng Việt: **từ** → in đậm + gạch chân
function Bold({ text }) {
  return String(text).split(/(\*\*[^*]+\*\*)/).map((p, i) => p.startsWith('**')
    ? <b key={i} className="underline decoration-2 decoration-yellow-300 underline-offset-4">{p.slice(2, -2)}</b>
    : <React.Fragment key={i}>{p}</React.Fragment>);
}
function Words({ text, onWord }) {
  return text.split(VOCAB_RE).map((p, j) => VOCAB[p.toLowerCase()]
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
      <h3 className="font-pixel text-2xl px-3 py-1 border-b-4 border-slate-900 bg-rose-300 text-rose-950">🎎 A LONGEVITY CELEBRATION</h3>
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
  const v = VOCAB[pop.word.toLowerCase()], w = Math.min(280, window.innerWidth - 16);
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
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · Longevity"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🎎 Khám phá lễ mừng thọ</h2>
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã hiểu rõ lễ mừng thọ làng Bình An.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">LONGEVITY CELEBRATION</h1>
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
