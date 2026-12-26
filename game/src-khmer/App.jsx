/* =====================================================================
   THE KHMER PEOPLE OF VIET NAM — Bài 23, Lớp 8 · Unit 4 (Ethnic groups of Viet Nam) · Reading (Workbook)
   Phần 1: Intro canvas 320x180 (4 cảnh): chùa Khmer, mây trôi, mặt nước gợn sóng → chọn 3 nghề mưu sinh
     → giữ nút học ở chùa (12 tuổi) mở 4 bài học → bảng 4 nét văn hóa.
     Giọng AI Kokoro: bài đọc bf_emma, câu hướng dẫn af_heart; Soc Trang / Tra Vinh / Can Tho viết lại cách đọc (tools/viet.py).
   Phần 2: Game bài học "Khám phá văn hóa Khmer" (Tailwind, 2 cột): Vòng 1 điền từ (8), Vòng 2 đọc hiểu nhanh (3).
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (7/12/2026, tools/gen-khmer-img.py); đồng bằng, 3 biểu tượng nghề, 3 chú tiểu ngồi học là ảnh riêng (SPR).
     Canvas vẽ gấp đôi (K = 2). Ô ảnh nào giáo viên xoá / tải lỗi thì vẫn dùng tranh pixel tự vẽ.
   Âm thanh retro tự tạo bằng Web Audio (chuông chùa ngũ cung 8-bit...). Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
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
import IMG_SCHOOL from './img/school.webp';
import IMG_DELTA from './img/delta.webp';
import IMG_LIFE from './img/life.png';
import IMG_BOY from './img/boy.png';
import IMG_ICON0 from './img/icon0.png';
import IMG_ICON1 from './img/icon1.png';
import IMG_ICON2 from './img/icon2.png';
import IMG_NOV0 from './img/novice0.png';
import IMG_NOV1 from './img/novice1.png';
import IMG_NOV2 from './img/novice2.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/chua-khmer.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  khmerTempleBg: IMG_TEMPLE,     // chùa Khmer Nam Bộ, ao sen phía trước (16:9) — ảnh Gemini 16-bit 7/12/2026
  templeSchoolBg: IMG_SCHOOL,    // lớp học trong sân chùa: cây bồ đề, bàn thấp, sân trống (16:9)
  mekongLifeSprite: IMG_LIFE,    // 3 biểu tượng xếp ngang: bó lúa – cá & lưới – giỏ đan + khăn krama — PNG tách nền
  khmerBoyPortrait: IMG_BOY      // chân dung cậu bé Khmer 12 tuổi áo vàng nghệ (vuông)
};
/* Ảnh Gemini dùng riêng trong game (không nằm trong modal ảnh) */
const SPR = {};
Object.entries({ delta: IMG_DELTA, icon0: IMG_ICON0, icon1: IMG_ICON1, icon2: IMG_ICON2, novice0: IMG_NOV0, novice1: IMG_NOV1, novice2: IMG_NOV2 })
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  khmerTempleBg: { name: 'Chùa Khmer Nam Bộ', hint: 'Ảnh ngang 16:9 (vd 640x360); tiêu đề đặt ở phía dưới' },
  templeSchoolBg: { name: 'Lớp học trong sân chùa', hint: 'Ảnh ngang 16:9' },
  mekongLifeSprite: { name: 'Làm ruộng, đánh cá & thủ công (tách nền)', hint: 'PNG nền trong suốt, 3 biểu tượng xếp ngang: ruộng – cá – thủ công' },
  khmerBoyPortrait: { name: 'Cậu bé Khmer 12 tuổi', hint: 'Ảnh vuông hoặc dọc, mặt ở giữa' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-23';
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
    crackle: () => { for (let i = 0; i < 3; i++) noise(0.02 + Math.random() * 0.03, 2500 + Math.random() * 3000, 2, 0.06 + Math.random() * 0.08, Math.random() * 0.2); } ,
    penta: (i = 0) => { const N = [523, 587, 659, 784, 880, 1047]; const f = N[Math.abs(i) % N.length]; tone('triangle', f, 0, 1.1, 0.14); tone('sine', f * 2, 0, 0.7, 0.04, 0.01); tone('sine', f / 2, 0, 1.3, 0.05); }, // nốt chuông ngũ cung
    templeBell: () => { [[392, 0], [523, 0.18], [587, 0.36], [784, 0.54]].forEach(([f, d]) => { tone('triangle', f, 0, 1.4, 0.12, d); tone('sine', f * 2.01, 0, 0.9, 0.04, d); }); tone('sine', 98, 0, 2.2, 0.12, 0.7); } // chuông chùa ngũ cung 8-bit nhẹ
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
  ys.forEach((y, i) => { const cx = ((i * 113 + t / speed) % 420) - 50; disc(cx, y, 18, 5, '#ffffff'); disc(cx + 12, y - 4, 11, 5, '#ffffff'); disc(cx - 12, y - 1, 9, 4, '#eef3fa'); });
}
/* Cây thốt nốt: thân cao mảnh, tán lá quạt tròn */
function sugarPalm(p, x, gy, h) {
  const { R, line, disc } = p;
  R(x, gy - h, 3, h, '#5a4a3a'); for (let y = gy - h + 4; y < gy; y += 6) R(x, y, 3, 1, '#4a3a2e');
  disc(x + 1, gy - h - 4, 7, 6, '#3f7a30');
  for (let k = 0; k < 9; k++) { const a = Math.PI * (k / 8), dx = Math.round(Math.cos(a) * 14), dy = -Math.round(Math.sin(a) * 10); line(x + 1, gy - h, x + 1 + dx, gy - h + dy, k % 2 ? '#4f9a3a' : '#2f6a28'); }
}
/* Mái chùa nhiều tầng với đầu đao uốn cong (rồng naga) */
function roofTier(p, cx, y, w, h, c1, c2) {
  const { R, P } = p;
  for (let k = 0; k < h; k++) { const ww = Math.round(w - k * (w * 0.35) / h); R(cx - ww / 2, y + k, ww, 1, k % 3 === 0 ? c2 : c1); }
  R(cx - w / 2 - 2, y + h, w + 4, 2, '#d4a017');
  [-1, 1].forEach(s => { const ex = cx + s * (w / 2 + 2); R(ex - (s > 0 ? 0 : 2), y + h - 4, 3, 5, '#d4a017'); P(ex + s * 2, y + h - 6, '#d4a017'); P(ex + s * 3, y + h - 7, '#f2cf4a'); });
}
function drawTempleFallback(p, t) {
  const { R, P, disc, g } = p;
  p.sky(0, 120, '#6fb0e8', '#fbe9c8'); clouds(p, t, [14, 30, 22, 38], 140);
  R(0, 118, W, 22, '#5a9a4a'); for (let x = 0; x < W; x += 7) R(x, 118, 3, 2, '#6aaa52');
  sugarPalm(p, 30, 122, 64); sugarPalm(p, 54, 124, 52); sugarPalm(p, 270, 122, 60); sugarPalm(p, 294, 124, 70);
  // chùa
  R(84, 112, 152, 8, '#f2ece0'); R(92, 106, 136, 6, '#e8e0d0'); for (let k = 0; k < 4; k++) R(146 + k * 2, 112 + k * 2, 28 - k * 4, 2, '#d8d0c0');   // bậc thềm
  R(100, 80, 120, 26, '#e8c35a'); for (let x = 104; x < 220; x += 14) { R(x, 80, 4, 26, '#c8502a'); R(x, 80, 4, 2, '#d4a017'); }                  // tường + cột
  R(152, 88, 16, 18, '#7a3a1a'); R(154, 90, 12, 16, '#9a4a22'); disc(160, 88, 8, 4, '#d4a017');                                                     // cửa chính
  roofTier(p, 160, 66, 156, 14, '#c8502a', '#a83a1e');
  roofTier(p, 160, 52, 112, 13, '#d0602e', '#a83a1e');
  roofTier(p, 160, 40, 70, 12, '#c8502a', '#a83a1e');
  R(158, 24, 4, 16, '#d4a017'); for (let k = 0; k < 4; k++) R(156 + k * 0.5, 28 + k * 3, 8 - k, 1, '#f2cf4a'); P(159, 22, '#f2cf4a');            // tháp nhọn vàng
  for (let k = 0; k < 3; k++) { R(150 - k * 6, 40 + k * 2, 2, 2, '#f2cf4a'); R(168 + k * 6, 40 + k * 2, 2, 2, '#f2cf4a'); }
  // ao nước gợn sóng + phản chiếu
  R(0, 140, W, 40, '#3f86b8');
  g.globalAlpha = 0.35; R(100, 140, 120, 14, '#e8c35a'); R(90, 154, 140, 8, '#c8502a'); g.globalAlpha = 1;
  for (let k = 0; k < 26; k++) { const y = 143 + (k % 9) * 4, x = (hash(k, 3) * W + (reduceMotion ? 0 : t / (40 + k % 5 * 10))) % (W + 20) - 10; R(x, y, 8 + (k % 3) * 3, 1, '#9cd0ee'); }
  [[30, 170], [70, 162], [250, 166], [290, 172]].forEach(([x, y]) => { disc(x, y, 6, 2, '#3f8a3a'); P(x + 2, y - 3, '#f4a3c0'); P(x + 3, y - 3, '#f7c6d8'); });   // lá sen
}
/* Ảnh Gemini: chùa + ao sen — mây trôi, tháp vàng lấp lánh, mặt ao gợn sáng */
function temple(p, t, imgs) {
  const g = p.g, im = imgs.khmerTempleBg;
  if (!im) { drawTempleFallback(p, t); return; }
  cover(g, im, 0, 0, W, H); softClouds(g, t, [14, 30], 0.22);
  if (!isDef(im, 'khmerTempleBg')) return;
  glow(g, 160, 10, 14, '255,236,150', 0.35 + (reduceMotion ? 0 : Math.sin(t / 400) * 0.2));   // ngọn tháp vàng
  if (!reduceMotion) for (let k = 0; k < 22; k++) { const y = 160 + (k % 6) * 3, x = (hash(k, 3) * W + t / (40 + k % 5 * 8)) % W, a = 0.35 + 0.35 * Math.sin(t / 300 + k); g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(x, y, 4 + (k % 3) * 2, 0.7); }
}
/* Đồng bằng sông Cửu Long: ruộng lúa, sông, dừa */
function drawDelta(p, t) {
  const { R, disc } = p;
  p.sky(0, 70, '#7fbce8', '#e8f4fb'); clouds(p, t, [12, 26], 160);
  R(0, 60, W, 40, '#8cc25a'); for (let y = 62; y < 100; y += 5) R(0, y, W, 1, '#6aa83f');
  R(0, 100, W, 30, '#5a9ac0'); for (let k = 0; k < 14; k++) R((hash(k, 2) * W + (reduceMotion ? 0 : t / 60)) % W, 104 + (k % 5) * 5, 10, 1, '#9cd0ee');
  R(0, 130, W, 50, '#7ab04a');
  [[20, 64], [44, 60], [280, 62], [304, 66]].forEach(([x, y]) => { R(x, y - 26, 2, 26, '#7a5a3a'); disc(x + 1, y - 28, 9, 4, '#3f8a30'); });
}
const LIFE = [{ k: 'farm', label: '🌾 Farming', vi: 'làm ruộng' }, { k: 'fish', label: '🐟 Fishing', vi: 'đánh cá' }, { k: 'craft', label: '🧺 Handicraft Products', vi: 'làm đồ thủ công' }];
/* Ba biểu tượng nghề: bó lúa – cá & lưới – giỏ đan (tâm cx, đáy by); lit = các nghề đã chọn */
function drawLifeFallback(p, cx, by, lit, t) {
  const { R, P, disc, g } = p, xs = [cx - 92, cx, cx + 92];
  xs.forEach((x, i) => {
    const on = lit.includes(LIFE[i].k);
    R(x - 38, by - 66, 76, 66, on ? '#fff4c0' : '#f4ecd8'); R(x - 38, by - 66, 76, 3, on ? '#d4a017' : '#b8a888'); R(x - 38, by - 3, 76, 3, on ? '#d4a017' : '#b8a888');
    if (on && !reduceMotion) { g.globalAlpha = 0.25 + Math.sin(t / 200 + i) * 0.1; R(x - 42, by - 70, 84, 74, '#ffe680'); g.globalAlpha = 1; }
  });
  // bó lúa
  let x = xs[0]; R(x - 24, by - 14, 48, 8, '#6aa83f');
  for (let k = 0; k < 11; k++) { const sx = x - 12 + k * 2.4; R(sx, by - 50, 2, 38, '#d9b43a'); P(sx - 1, by - 52 - (k % 3), '#f2cf4a'); P(sx + 1, by - 54 + (k % 2), '#f2cf4a'); }
  R(x - 13, by - 30, 27, 3, '#8a5a2a');
  // cá + lưới
  x = xs[1]; for (let k = 0; k < 6; k++) { p.line(x - 24 + k * 9, by - 52, x - 30 + k * 9, by - 12, '#8a8a80'); p.line(x - 28, by - 48 + k * 7, x + 22, by - 48 + k * 7, '#8a8a80'); }
  [[x - 6, by - 34, '#3a86c8'], [x + 12, by - 22, '#e8833a']].forEach(([fx, fy, c]) => { disc(fx, fy, 9, 5, c); R(fx + 8, fy - 4, 4, 9, c); P(fx - 5, fy - 1, '#ffffff'); P(fx - 5, fy - 1, '#1a1a1a'); });
  // giỏ đan + khăn krama
  x = xs[2]; for (let y = by - 36; y < by - 8; y++) { const w = 22 + Math.round((y - (by - 36)) * 0.3); R(x - w, y, w * 2, 1, (y % 4 < 2) ? '#b8833a' : '#8a5a2a'); for (let k = -w; k < w; k += 6) P(x + k + (y % 4 < 2 ? 0 : 3), y, '#d9a85a'); }
  R(x - 26, by - 38, 52, 3, '#6b4423'); for (let k = 0; k < 5; k++) for (let j = 0; j < 3; j++) R(x - 28 + k * 6, by - 60 + j * 6, 3, 3, (k + j) % 2 ? '#c83a3a' : '#ffffff');   // krama kẻ ô
}
function life(p, imgs, cx, by, lit, t) {
  const im = imgs.mekongLifeSprite, g = p.g;
  if (!im) { drawLifeFallback(p, cx, by, lit, t); return; }
  if (!isDef(im, 'mekongLifeSprite') || !ready('icon0')) { contain(g, im, cx, by, 290, 90); return; }
  [cx - 92, cx, cx + 92].forEach((x, i) => {   // 3 thẻ nghề, thẻ đã chọn sáng vàng + nhún
    const on = lit.includes(LIFE[i].k), b = on && !reduceMotion ? Math.abs(Math.sin(t / 260 + i)) * 2 : 0;
    if (on) glow(g, x, by - 34, 52, '255,226,120', 0.45 + (reduceMotion ? 0 : Math.sin(t / 200 + i) * 0.1));
    g.fillStyle = on ? 'rgba(255,248,214,.92)' : 'rgba(244,236,216,.78)'; g.fillRect(x - 38, by - 68, 76, 68);
    g.strokeStyle = on ? '#d4a017' : '#8a7a5a'; g.lineWidth = 1.5; g.strokeRect(x - 38, by - 68, 76, 68);
    g.globalAlpha = on ? 1 : 0.75; sprite(g, SPR['icon' + i], x, by - 6 - b, 52); g.globalAlpha = 1;
  });
}
const RIVER = { y0: 134, y1: 148 };   // dải sông trên ảnh đồng bằng (đo trên ảnh)
/* Đồng bằng sông Cửu Long (ảnh Gemini) — sông lấp lánh, mây trôi */
function delta(p, t) {
  const g = p.g;
  if (!ready('delta')) { drawDelta(p, t); return; }
  cover(g, SPR.delta, 0, 0, W, H); softClouds(g, t, [12, 28], 0.2);
  if (!reduceMotion) for (let k = 0; k < 16; k++) { const y = RIVER.y0 + (k % 5) * ((RIVER.y1 - RIVER.y0) / 5), x = (hash(k, 7) * W + t / (50 + k % 4 * 10)) % W; g.fillStyle = `rgba(255,255,255,${0.3 + 0.3 * Math.sin(t / 280 + k)})`; g.fillRect(x, y, 5, 0.7); }
}
/* Sân chùa: tường chùa, cây bồ đề, bàn thấp, kinh lá buông, các cậu bé áo vàng nghệ ngồi học */
function drawSchoolFallback(p, t, kids = true) {
  const { R, P, disc } = p;
  p.sky(0, 40, '#8cc4ec', '#eaf4fb');
  R(0, 24, W, 66, '#e8c35a'); for (let x = 0; x < W; x += 24) { R(x, 24, 4, 66, '#c8502a'); }
  R(0, 18, W, 8, '#c8502a'); R(0, 26, W, 2, '#d4a017'); for (let x = 6; x < W; x += 24) { R(x, 40, 12, 18, '#7a3a1a'); disc(x + 6, 40, 6, 3, '#d4a017'); }
  R(0, 90, W, 90, '#c89a6a'); for (let y = 92; y < H; y += 8) for (let x = ((y / 8) % 2) * 10; x < W; x += 20) R(x, y, 19, 7, '#d4a87a');   // sân gạch
  R(268, 30, 8, 64, '#6b4a2a'); disc(272, 30, 40, 26, '#3f7a30'); disc(252, 24, 20, 14, '#4f9a3a'); disc(292, 38, 18, 12, '#2f6a28');   // cây bồ đề
  if (!kids) return;
  [[110, 140], [170, 140], [230, 140]].forEach(([x, y], i) => {
    R(x - 22, y + 6, 44, 4, '#7a4a22'); R(x - 20, y + 10, 3, 8, '#5a3416'); R(x + 17, y + 10, 3, 8, '#5a3416');      // bàn thấp
    R(x - 14, y + 3, 28, 3, '#e8d8a0'); for (let k = 0; k < 4; k++) R(x - 12, y + 3 + (k % 2), 24, 1, '#8a6a3a');      // kinh lá buông
    [-12, 12].forEach((dx, j) => { const bx = x + dx; R(bx - 7, y - 16, 14, 18, '#e8902a'); R(bx - 7, y - 16, 4, 18, '#c8701a'); disc(bx, y - 22, 6, 6, '#c98a5a'); R(bx - 4, y - 28, 8, 2, '#3a2a1a'); });
  });
}
function school(p, t, imgs, kids) {
  const g = p.g, im = imgs.templeSchoolBg;
  if (!im) { drawSchoolFallback(p, t, kids); return; }
  cover(g, im, 0, 0, W, H);
  if (!reduceMotion) for (let k = 0; k < 8; k++) { const a = ((t / 5000 + k / 8) % 1); g.fillStyle = `rgba(255,240,180,${0.5 * Math.sin(a * Math.PI)})`; g.fillRect(250 + Math.sin(t / 900 + k) * 30, 20 + a * 90, 1.2, 1.2); }   // nắng lọt qua lá bồ đề
}
/* 3 chú tiểu ngồi học (ảnh Gemini): đọc kinh lá buông, gật nhẹ khi đang học; mỗi bài mở thì loé sáng */
function novices(p, t, studying, flash) {
  const g = p.g;
  [[62, 0], [124, 1], [186, 2]].forEach(([x, i]) => {
    const k = 'novice' + i; if (!ready(k)) return;
    const nod = studying && !reduceMotion ? Math.sin(t / 380 + i * 1.3) * 0.025 : 0;
    g.save(); g.translate(x, 178); g.scale(1, 0.18); glow(g, 0, 0, 30, '0,0,0', 0.35); g.restore();
    sprite(g, SPR[k], x, 178, 62, 1, nod, reduceMotion ? 0 : Math.sin(t / 700 + i) * 0.008);
  });
  if (flash) { const a = Math.max(0, 1 - (t - flash) / 900); if (a > 0) glow(g, 124, 150, 90, '255,230,140', 0.45 * a); }
}
/* Chân dung cậu bé Khmer 12 tuổi: tóc đen ngắn, mặt tròn, áo vàng nghệ vắt vai */
function drawBoyFallback(p, x, y, w, h) {
  const { R, disc, P } = p, cx = x + Math.round(w / 2);
  R(x, y, w, h, '#3a5a8a'); R(x, y + h - 12, w, 12, '#2a4a7a');
  disc(cx, y + 22, 13, 13, '#2a1a10'); disc(cx, y + 26, 11, 12, '#b87a4a'); R(cx - 11, y + 13, 22, 6, '#2a1a10');
  R(cx - 6, y + 24, 3, 2, '#1a1008'); R(cx + 3, y + 24, 3, 2, '#1a1008'); P(cx - 5, y + 24, '#ffffff'); P(cx + 4, y + 24, '#ffffff');
  P(cx, y + 28, '#9a5a32'); R(cx - 3, y + 32, 7, 1, '#7a3a2a'); P(cx - 4, y + 31, '#7a3a2a'); P(cx + 4, y + 31, '#7a3a2a');
  R(cx - 3, y + 37, 7, 4, '#b87a4a');
  R(cx - 20, y + 41, 41, h - 41, '#e8902a'); for (let k = 0; k < h - 41; k++) R(cx - 18 + k, y + 41 + k, 3, 1, '#c8701a');   // áo vắt vai
  R(cx + 10, y + 41, 11, 10, '#b87a4a');
}
function boyPic(p, imgs, x, y, w, h) {
  p.R(x - 3, y - 3, w + 6, h + 6, '#d4a017'); p.R(x - 1, y - 1, w + 2, h + 2, '#7a3a1a');
  if (imgs.khmerBoyPortrait) cover(p.g, imgs.khmerBoyPortrait, x, y, w, h); else drawBoyFallback(p, x, y, w, h);
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  people: { who: 'The Khmer · Người Khmer', v: 'v1', en: 'There are about [1.3 million] Khmer people living in the southern provinces of [Soc Trang], [Tra Vinh], and [Can Tho].', vi: 'Có khoảng [1,3 triệu] người Khmer sống ở các tỉnh phía Nam: [Sóc Trăng], [Trà Vinh] và [Cần Thơ].' },
  ask: { who: 'Mưu sinh', v: 'n1', en: 'How do the Khmer [earn a living]? Tap all three jobs!', vi: 'Người Khmer [kiếm sống] bằng cách nào? Chạm đủ ba nghề nhé!' },
  jobs: { who: 'The Khmer · Người Khmer', v: 'v3', en: 'They [earn a living] by [farming], [fishing] and producing [handicraft products].', vi: 'Họ [kiếm sống] bằng nghề [làm ruộng], [đánh cá] và làm [sản phẩm thủ công].' },
  harmony: { who: 'The Khmer · Người Khmer', v: 'v2', en: 'The Khmer live [harmoniously] with other [ethnic groups] in the Mekong Delta, while keeping their [unique culture] and lifestyle.', vi: 'Người Khmer sống [hòa thuận] với các [dân tộc] khác ở đồng bằng sông Cửu Long, đồng thời giữ gìn [nền văn hóa độc đáo] và lối sống của mình.' },
  temple: { who: 'Chùa Khmer', v: 'v4', en: 'The Khmer are [Buddhists]. There is a [temple] in every village.', vi: 'Người Khmer theo [đạo Phật]. Làng nào cũng có một [ngôi chùa].' },
  school: { who: 'Chùa Khmer', v: 'v5', en: 'The temples are not only places for the Khmer to [practise their religion]. They are the [village schools] too.', vi: 'Chùa không chỉ là nơi người Khmer [thực hành tôn giáo]. Chùa còn là [trường học của làng].' },
  age: { who: 'Chùa Khmer', v: 'v6', en: 'At the [age of 12], Khmer boys come to live and [study in a temple] for several years before they become adults.', vi: 'Đến [12 tuổi], các cậu bé Khmer vào sống và [học ở chùa] vài năm trước khi trưởng thành.' },
  hold: { who: 'Học ở chùa', v: 'n2', en: 'Hold the button to [study at the temple]!', vi: 'Nhấn giữ nút để [học ở chùa]!' },
  learn: { who: 'Chùa Khmer', v: 'v7', en: 'There, they learn about [Buddhism], and to read and write the [Khmer language].', vi: 'Ở đó, các em học về [đạo Phật], học đọc và viết [chữ Khmer].' },
  behave: { who: 'Chùa Khmer', v: 'v8', en: 'They also learn how to [behave] towards their grandparents, parents, teachers, old people, and others in their [community].', vi: 'Các em cũng học cách [cư xử] với ông bà, cha mẹ, thầy cô, người già và mọi người trong [cộng đồng].' },
  folk: { who: 'Chùa Khmer', v: 'v9', en: 'They learn basic knowledge of their traditional culture - [folk tales], [songs], and [dances].', vi: 'Các em học kiến thức cơ bản về văn hóa truyền thống: [truyện dân gian], [bài hát] và [điệu múa].' },
  finish: { who: 'Tổng kết', v: 'n3', en: 'Welcome to the [culture] of the [Khmer] people!', vi: 'Chào mừng em đến với [văn hóa] của người [Khmer]!' }
};
const LESSONS = [
  { en: '1. Buddhism', vi: 'đạo Phật' },
  { en: '2. Khmer Language', vi: 'đọc, viết chữ Khmer' },
  { en: '3. Respect Elders & Community', vi: 'cư xử lễ phép với người lớn, cộng đồng' },
  { en: '4. Folk Tales, Songs & Dances', vi: 'truyện dân gian, bài hát, điệu múa' }
];
const POINTS = [
  { icon: '🌾', en: 'Farming, Fishing & Handicrafts', vi: 'làm ruộng, đánh cá, làm đồ thủ công' },
  { icon: '🤝', en: 'Living Harmoniously', vi: 'sống hòa thuận với các dân tộc khác' },
  { icon: '🛕', en: 'Temple = Religion + School', vi: 'chùa vừa là nơi tu hành vừa là trường học' },
  { icon: '📜', en: 'Khmer Language & Folk Culture', vi: 'chữ Khmer, truyện dân gian, hát, múa' }
];
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', lit: [], study: 0, holding: false, flash: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.people);
  const [lit, setLit] = useState([]);
  const [pct, setPct] = useState(0);
  const [items, setItems] = useState(0);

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
    if (scene === 'title') say(SUBS.people);
    if (scene === 'life') { g.lit = []; setLit([]); say(SUBS.ask); }
    if (scene === 'school') { g.study = 0; g.holding = false; setPct(0); setItems(0); chain([SUBS.temple, SUBS.school, SUBS.age, SUBS.hold]); }
    if (scene === 'finish') { say(SUBS.finish); saveProgress({ story: 1 }); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, lastItems = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (g.scene === 'school') {
        if (g.holding && g.study < 1) {
          g.study = Math.min(1, g.study + dt / 6000);
          const v = Math.floor(g.study * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
          if (holdRef.current) holdRef.current.style.setProperty('--p', g.study);
          const n = g.study >= 1 ? 4 : Math.floor(g.study * 4 + 0.0001);
          if (n > lastItems) { lastItems = n; setItems(n); g.flash = now; Sound.play('penta', n - 1); }
          if (g.study >= 1) { g.holding = false; later(500, () => Sound.play('done')); clearLater(); chain([SUBS.learn, SUBS.behave, SUBS.folk]); }
        }
        if (g.study === 0) { lastItems = 0; lastPct = -1; }
      }
      if (g.scene === 'title') {
        temple(p, now, I);
      } else if (g.scene === 'life') {
        delta(p, now); ctx.fillStyle = 'rgba(10,8,25,.22)'; ctx.fillRect(0, 0, W, H);
        life(p, I, 160, 176, g.lit, now);
      } else if (g.scene === 'school') {
        school(p, now, I, true); ctx.fillStyle = 'rgba(10,8,25,.3)'; ctx.fillRect(0, 0, W, H);
        if (isDef(I.templeSchoolBg, 'templeSchoolBg')) novices(p, now, g.holding, g.flash);
        p.R(84, 14, 224, 90, '#3a2410'); p.R(87, 17, 218, 84, '#f1e2b8');                                     // bảng bài học (lá buông)
        boyPic(p, I, 12, 22, 56, 66);
      } else if (g.scene === 'finish') {
        temple(p, now, I); ctx.fillStyle = 'rgba(10,8,25,.5)'; ctx.fillRect(0, 0, W, H);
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
  const pickJob = k => {
    touch(); const g = G.current; if (g.lit.includes(k) || g.lit.length >= 3) return;
    g.lit = [...g.lit, k]; setLit(g.lit); Sound.play('penta', g.lit.length - 1);
    if (g.lit.length === 3) { clearLater(); Sound.play('correct'); later(500, () => Sound.play('done')); chain([SUBS.jobs, SUBS.harmony]); }
  };
  const holdDown = e => {
    const g = G.current; if (g.study >= 1) return; e.preventDefault();
    touch(); g.holding = true; Sound.play('click');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none whitespace-nowrap';
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const allJobs = lit.length >= 3, studied = items >= 4;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: chùa Khmer và cuộc sống người Khmer ở đồng bằng sông Cửu Long" />
        {scene === 'title' && <div className="absolute inset-x-[10%] bottom-[4%] bg-black/55 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(5.2vw, 40px)' }}>THE KHMER PEOPLE OF VIET NAM</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.8vw, 19px)' }}>Người Khmer ở Việt Nam</p>
        </div>}
        {scene === 'life' && <p className={`${tag} left-[2%] top-[4%]`} data-jobs style={{ fontSize: 'min(3vw, 20px)' }}>✋ {lit.length}/3 jobs</p>}
        {scene === 'life' && allJobs && <p className={`${okTag} inset-x-[4%] top-[4%] text-center`} data-harmony style={{ fontSize: 'min(2.9vw, 20px)' }}>👥 1.3 Million people in Soc Trang, Tra Vinh, Can Tho<br />— Living harmoniously!</p>}
        {scene === 'school' && <div className="absolute pointer-events-none font-pixel leading-none" style={{ left: '29%', top: '11%', right: '5%' }} data-memo>
          <p className="text-red-900 mb-[1.4vw] sm:mb-2" style={{ fontSize: 'min(3vw, 21px)' }}>🛕 TEMPLE SCHOOL · AGE 12</p>
          {LESSONS.map((m, i) => <p key={m.en} className={`mb-[1.4vw] sm:mb-2 ${items > i ? 'text-amber-950' : 'text-slate-500'}`} style={{ fontSize: 'min(2.9vw, 20px)' }}>
            {items > i ? '✓ ' : '🔒 '}<span lang="en" className={items > i ? 'font-bold underline decoration-yellow-500 decoration-2 underline-offset-4' : ''}>{m.en}</span>{items > i && <span className="text-amber-800 hidden sm:inline"> · {m.vi}</span>}</p>)}
        </div>}
        {scene === 'school' && <p className={`${tag} left-[3%] bottom-[4%]`} data-study style={{ fontSize: 'min(3vw, 20px)' }}>📚 {studied ? 100 : pct}%</p>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[5%] top-[8%] bg-[#fffbe8] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-3 py-2 pointer-events-none font-pixel" data-board>
            <p className="text-amber-800 text-center" style={{ fontSize: 'min(4.2vw, 30px)' }}>🛕 KHMER CULTURE · 4 GOLDEN POINTS</p>
            <ul className="grid grid-cols-2 gap-x-[4%] gap-y-[1.5vw] sm:gap-y-3 mt-2 mb-1" style={{ fontSize: 'min(3vw, 21px)' }}>
              {POINTS.map(r => <li key={r.en} className="leading-tight text-slate-900 border-l-4 border-yellow-400 pl-1">{r.icon} <b className="underline decoration-yellow-400 decoration-2 underline-offset-4" lang="en">{r.en}</b><br /><span className="text-slate-600">{r.vi}</span></li>)}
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
        {scene === 'life' && (
          <div className="grid sm:grid-cols-3 gap-2 mt-3" role="group" aria-label="Chọn nghề mưu sinh">
            {LIFE.map(j => (
              <button key={j.k} type="button" data-job={j.k} onClick={() => pickJob(j.k)} aria-pressed={lit.includes(j.k)}
                className={`min-h-[48px] px-2 border-4 font-pixel text-xl leading-tight ${lit.includes(j.k) ? 'border-emerald-400 bg-emerald-900/70 text-white' : 'border-slate-500 bg-slate-800 text-white hover:border-yellow-300'}`}>
                <span lang="en">{j.label}</span>{lit.includes(j.k) ? <> ✓ <span className="text-emerald-200 underline decoration-yellow-300 decoration-2 underline-offset-4">{j.vi}</span></> : ''}</button>))}
          </div>)}
        {scene === 'school' && studied && (
          <ul className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3" data-memo-list>
            {LESSONS.map(m => <li key={m.en} className="border-4 border-emerald-400 bg-emerald-900/60 px-2 py-1 font-pixel text-lg leading-tight"><b lang="en" className="underline decoration-yellow-300 decoration-2 underline-offset-4">{m.en}</b><br /><span className="text-emerald-100"><b className="underline decoration-yellow-300 decoration-2 underline-offset-4">{m.vi}</b></span></li>)}
          </ul>)}
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={() => { touch(); Sound.play('templeBell'); go('life'); }}>🛕 EXPLORE CULTURE</button>}
          {scene === 'life' && allJobs && <button className={gold} onClick={click(() => go('school'))}>NEXT ▶</button>}
          {scene === 'school' && !studied && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để học ở chùa">
              <span className="relative">📚 HOLD TO STUDY AT TEMPLE (AGE 12)</span>
            </button>)}
          {scene === 'school' && studied && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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


/* ========================= PHẦN 2: KHÁM PHÁ VĂN HÓA KHMER ========================= */
// Nguyên văn 2 đoạn; tách câu s0..s10 (bằng chứng + đọc cả bài).
const SENTENCES = DECK ? DECK.sentences : [
  'There are about 1.3 million Khmer people living in the southern provinces of Soc Trang, Tra Vinh, and Can Tho.',
  'They earn a living by farming, fishing and producing handicraft products.',
  'The Khmer live harmoniously with other ethnic groups in the Mekong Delta, while keeping their unique culture and lifestyle.',
  'The Khmer are Buddhists.',
  'There is a temple in every village.',
  'The temples are not only places for the Khmer to practise their religion.',
  'They are the village schools too.',
  'At the age of 12, Khmer boys come to live and study in a temple for several years before they become adults.',
  'There, they learn about Buddhism, and to read and write the Khmer language.',
  'They also learn how to behave towards their grandparents, parents, teachers, old people, and others in their community.',
  'They learn basic knowledge of their traditional culture - folk tales, songs, and dances.'
];
const PARAS = [[0, 1, 2], [3, 4, 5, 6, 7, 8, 9, 10]];
const VOCAB = DECK ? DECK.vocab : {
  'earn a living': { type: 'v. phr.', vi: 'kiếm sống' },
  'handicraft products': { type: 'n. phr.', vi: 'sản phẩm thủ công' },
  'harmoniously': { type: 'adv.', vi: 'một cách hòa thuận' },
  'ethnic groups': { type: 'n. phr.', vi: 'các dân tộc, nhóm dân tộc' },
  'unique culture': { type: 'n. phr.', vi: 'nền văn hóa độc đáo' },
  'Buddhists': { type: 'n.', vi: 'người theo đạo Phật, Phật tử' },
  'practise their religion': { type: 'v. phr.', vi: 'thực hành tôn giáo (tín ngưỡng) của họ' },
  'behave': { type: 'v.', vi: 'cư xử' },
  'community': { type: 'n.', vi: 'cộng đồng' },
  'folk tales': { type: 'n. phr.', vi: 'truyện dân gian' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(earn a living|handicraft products|harmoniously|ethnic groups|unique culture|Buddhists|practise their religion|behave|community|folk tales)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { round: 1, type: 'gap', q: 'They earn a living by farming, ____ and producing handicraft products.', options: ['fishing', 'swimming', 'driving', 'shopping'], answer: 'fishing', ev: 1,
    explain: 'Người Khmer **kiếm sống** bằng làm ruộng, **đánh cá** (fishing) và làm **sản phẩm thủ công**.' },
  { round: 1, type: 'gap', q: 'The Khmer live harmoniously with other ethnic ____ in the Mekong Delta.', options: ['groups', 'cities', 'houses', 'rivers'], answer: 'groups', ev: 2,
    explain: 'Người Khmer sống **hòa thuận** với các **dân tộc** khác (other ethnic **groups**).' },
  { round: 1, type: 'gap', q: 'The Khmer are Buddhists. There is a ____ in every village.', options: ['temple', 'market', 'hospital', 'bridge'], answer: 'temple', ev: 4,
    explain: 'Người Khmer theo đạo Phật, nên làng nào cũng có một **ngôi chùa** (temple).' },
  { round: 1, type: 'gap', q: 'The temples are not only places for the Khmer to practise ____ religion.', options: ['their', 'its', 'our', 'his'], answer: 'their', ev: 5,
    explain: '"The Khmer" là số nhiều, nên dùng **their** (của họ): **thực hành tôn giáo của họ**.' },
  { round: 1, type: 'gap', q: 'At the age of 12, Khmer boys come to live and ____ in a temple for several years.', options: ['study', 'play', 'sell', 'cook'], answer: 'study', ev: 7,
    explain: 'Đến **12 tuổi**, các cậu bé vào sống và **học** (study) ở chùa vài năm.' },
  { round: 1, type: 'gap', q: 'There, they learn about Buddhism, and to read and write the Khmer ____.', options: ['language', 'songs', 'money', 'food'], answer: 'language', ev: 8,
    explain: 'Ở chùa, các em học đạo Phật và học đọc, viết **chữ Khmer** (the Khmer **language**).' },
  { round: 1, type: 'gap', q: 'They also learn how to behave towards their grandparents, parents, teachers, old people, and others in their ____.', options: ['community', 'kitchen', 'garden', 'market'], answer: 'community', ev: 9,
    explain: 'Các em học cách **cư xử** với mọi người trong **cộng đồng** (community).' },
  { round: 1, type: 'gap', q: 'They learn basic knowledge of their traditional culture - folk tales, songs, and ____.', options: ['dances', 'games', 'sports', 'films'], answer: 'dances', ev: 10,
    explain: 'Văn hóa truyền thống gồm **truyện dân gian** (folk tales), **bài hát** và **điệu múa** (dances).' },
  { round: 2, type: 'tf', q: 'Khmer temples are only places to practise religion.', answer: 'False', ev: 6,
    explain: 'Sai. Chùa không chỉ là nơi **thực hành tôn giáo**, mà còn là **trường học của làng** (village schools).' },
  { round: 2, type: 'mc', q: 'At what age do Khmer boys come to live and study in a temple?', options: ['At the age of 12', 'At the age of 6', 'At the age of 18', 'At the age of 20'], answer: 'At the age of 12', ev: 7,
    explain: 'Các cậu bé Khmer vào chùa sống và học từ **12 tuổi**, trong vài năm trước khi trưởng thành.' },
  { round: 2, type: 'mc', q: 'What do Khmer boys learn in the temple?', options: ['Buddhism, the Khmer language and their traditional culture', 'Farming, fishing and handicrafts', 'Maths, science and English', 'How to drive and swim'], answer: 'Buddhism, the Khmer language and their traditional culture', ev: [8, 10],
    explain: 'Ở chùa, các em học **đạo Phật**, **chữ Khmer**, cách **cư xử** và **văn hóa truyền thống** (truyện dân gian, bài hát, điệu múa).' },
  // --- Câu thêm 12/2026 (Claude soạn); 11 câu trên là đề gốc, phải đứng đầu ---
  { round: 1, type: 'gap', q: "There are about 1.3 million Khmer people living in the ____ provinces of Soc Trang, Tra Vinh, and Can Tho.", options: ["southern", "northern", "coldest", "highest"], answer: "southern", ev: 0,
    explain: "Đây là các tỉnh **miền Nam** (southern)." },
  { round: 1, type: 'gap', q: "They ____ a living by farming, fishing and producing handicraft products.", options: ["earn", "spend", "lose", "pay"], answer: "earn", ev: 1,
    explain: "**Earn a living** = **kiếm sống**." },
  { round: 1, type: 'gap', q: "They earn a living by farming, fishing and producing ____ products.", options: ["handicraft", "plastic", "electric", "chemical"], answer: "handicraft", ev: 1,
    explain: "**Handicraft products** = **hàng thủ công**." },
  { round: 1, type: 'gap', q: "The Khmer live ____ with other ethnic groups in the Mekong Delta.", options: ["harmoniously", "harmonious", "harmony", "harmonise"], answer: "harmoniously", ev: 2,
    explain: "Sau động từ **live** cần **trạng từ** → **harmoniously** (hòa thuận)." },
  { round: 1, type: 'gap', q: "The Khmer live with other ethnic groups while keeping their ____ culture and lifestyle.", options: ["unique", "foreign", "boring", "modern"], answer: "unique", ev: 2,
    explain: "**Unique** = **độc đáo, riêng biệt**." },
  { round: 1, type: 'gap', q: "The Khmer live with other ethnic groups in the Mekong ____.", options: ["Delta", "Island", "Desert", "Ocean"], answer: "Delta", ev: 2,
    explain: "**The Mekong Delta** = **đồng bằng sông Cửu Long**." },
  { round: 1, type: 'gap', q: "The Khmer are ____. They have a temple in every village.", options: ["Buddhists", "tourists", "scientists", "pilots"], answer: "Buddhists", ev: 3,
    explain: "**Buddhists** = **người theo đạo Phật**." },
  { round: 1, type: 'gap', q: "There is a temple in ____ village.", options: ["every", "all", "many", "some of"], answer: "every", ev: 4,
    explain: "Trước danh từ số ít **village** dùng **every** (mỗi)." },
  { round: 1, type: 'gap', q: "The temples are the village ____ too.", options: ["schools", "shops", "hotels", "farms"], answer: "schools", ev: 6,
    explain: "Chùa cũng là **trường học** (schools) của làng." },
  { round: 1, type: 'gap', q: "Khmer boys come to live and study in a temple for several ____.", options: ["years", "hours", "days", "minutes"], answer: "years", ev: 7,
    explain: "Các em ở chùa **vài năm** (several years)." },
  { round: 1, type: 'gap', q: "Khmer boys live and study in a temple before they become ____.", options: ["adults", "babies", "tourists", "drivers"], answer: "adults", ev: 7,
    explain: "**Adults** = **người trưởng thành**." },
  { round: 1, type: 'gap', q: "There, they learn to read and ____ the Khmer language.", options: ["write", "sell", "build", "cook"], answer: "write", ev: 8,
    explain: "**Read and write** = **đọc và viết**." },
  { round: 1, type: 'gap', q: "They also learn how to ____ towards their grandparents and parents.", options: ["behave", "drive", "shout", "borrow"], answer: "behave", ev: 9,
    explain: "**Behave towards** = **cư xử với**." },
  { round: 1, type: 'gap', q: "They learn how to behave towards teachers, old ____, and others.", options: ["people", "houses", "books", "clothes"], answer: "people", ev: 9,
    explain: "**Old people** = **người già**." },
  { round: 1, type: 'gap', q: "They learn basic ____ of their traditional culture.", options: ["knowledge", "know", "knowing", "known"], answer: "knowledge", ev: 10,
    explain: "Sau tính từ **basic** cần **danh từ** → **knowledge** (kiến thức)." },
  { round: 1, type: 'gap', q: "They learn folk tales, ____, and dances.", options: ["songs", "sports", "maths", "films"], answer: "songs", ev: 10,
    explain: "Các em học truyện dân gian, **bài hát** (songs) và điệu múa." },
  { round: 2, type: 'tf', q: "Many Khmer people live in Soc Trang, Tra Vinh, and Can Tho.", answer: "True", ev: 0,
    explain: "Đúng. Có khoảng **1,3 triệu** người Khmer sống ở các tỉnh này." },
  { round: 2, type: 'tf', q: "Khmer boys stay in a temple for only a few days.", answer: "False", ev: 7,
    explain: "Sai. Các em ở chùa **vài năm** (several years)." },
  { round: 2, type: 'mc', q: "How do the Khmer earn a living?", options: ["By farming, fishing and making handicrafts", "By working in big factories", "By teaching foreign languages", "By selling cars and boats"], answer: "By farming, fishing and making handicrafts", ev: 1,
    explain: "Họ sống bằng **trồng trọt, đánh cá và làm hàng thủ công**." },
  { round: 2, type: 'mc', q: "Where can you find a Khmer temple?", options: ["In every Khmer village", "Only in Can Tho", "In every city in Viet Nam", "Only near the river"], answer: "In every Khmer village", ev: 4,
    explain: "**Làng nào** (every village) của người Khmer cũng có chùa." },
  { round: 2, type: 'mc', q: "What are Khmer temples used as?", options: ["Places of worship and schools", "Markets and hospitals", "Hotels and theatres", "Farms and shops"], answer: "Places of worship and schools", ev: [5, 6],
    explain: "Chùa vừa là **nơi thực hành tôn giáo**, vừa là **trường học** của làng." },
  { round: 2, type: 'mc', q: "Which of these is part of the traditional culture that Khmer boys learn?", options: ["Folk tales", "Computer games", "Football", "Photography"], answer: "Folk tales", ev: 10,
    explain: "Các em học **truyện dân gian** (folk tales), bài hát và điệu múa." }
];
const PER = 11;   // số câu mỗi lần chơi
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
      <h3 className="font-pixel text-2xl px-3 py-1 border-b-4 border-slate-900 bg-sky-300 text-sky-950">🛕 THE KHMER PEOPLE</h3>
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
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · The Khmer"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🛕 Khám phá văn hóa Khmer</h2>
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
            <p className="font-pixel text-lg text-indigo-300"><span className="text-yellow-300">{Q.round === 1 ? 'VÒNG 1 · Điền từ' : 'VÒNG 2 · Đọc hiểu nhanh'}</span> · {typeName}</p>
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã khám phá trọn văn hóa Khmer.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">THE KHMER</h1>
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
