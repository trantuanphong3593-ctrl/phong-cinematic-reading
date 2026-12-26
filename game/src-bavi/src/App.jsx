/* =====================================================================
   BA VI NATIONAL PARK CAMPING TRIP — Bài 32, Lớp 9 · Unit 5 (Our experiences) · Reading (Workbook)
   Phần 1: Intro canvas 320x180 (4 cảnh): khu cắm trại Ba Vì, mây trôi, xe khách chạy → giữ nút khám phá Vườn Bách Thảo rồi đốt lửa trại (ngày → đêm)
     → chọn truyền thuyết Đền Thượng (Sơn Tinh - Thủy Tinh) + chọn 3 đặc sản → bảng 4 dấu ấn vàng.
     Giọng AI Kokoro: bài đọc bf_isabella (người kể là học sinh), câu hướng dẫn af_heart; tên Việt viết lại cách đọc / ký hiệu âm (tools/viet.py).
   Phần 2: Game bài học "Nhật ký cắm trại Ba Vì" (Tailwind, 2 cột), nút Nghe cả bài. Phần 3: Luyện tập (Practice.jsx).
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (5/12/2026, tools/gen-bavi-img.py); học sinh đi bộ / nhảy múa, 3 món đặc sản là ảnh riêng (SPR).
     Canvas vẽ gấp đôi (K = 2). Ô ảnh nào giáo viên xoá / tải lỗi thì vẫn dùng tranh pixel tự vẽ. Ngọn lửa trại vẽ bằng code.
   Âm thanh retro tự tạo bằng Web Audio (động cơ xe khách, lửa tí tách, bấm nút, đúng/sai, nhạc hoàn thành). Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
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
import IMG_DAY from './img/day.webp';
import IMG_NIGHT from './img/night.webp';
import IMG_COACH from './img/coach.png';
import IMG_TRAY from './img/tray.png';
import IMG_LAMRICE from './img/lamrice.png';
import IMG_CHICKEN from './img/chicken.png';
import IMG_MILK from './img/milk.png';
import IMG_KID0 from './img/kid0.png';
import IMG_KID1 from './img/kid1.png';
import IMG_KID2 from './img/kid2.png';
import IMG_KID3 from './img/kid3.png';
import IMG_DANCE0 from './img/dance0.png';
import IMG_DANCE1 from './img/dance1.png';
import IMG_DANCE2 from './img/dance2.png';
import IMG_DANCE3 from './img/dance3.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/camp.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  baViCampBg: IMG_DAY,          // khu cắm trại & Vườn Bách Thảo Ba Vì ban ngày, đường nhựa ở đáy (16:9) — ảnh Gemini 16-bit 5/12/2026
  campfireTempleBg: IMG_NIGHT,  // đêm lửa trại (đống củi chưa cháy, lửa vẽ bằng code) & Đền Thượng trên đỉnh Tản Viên
  coachBusSprite: IMG_COACH,    // xe khách nhìn ngang, đầu xe quay phải — PNG tách nền
  baViFoodSprite: IMG_TRAY      // mâm tre: cơm lam, gà đồi, sữa & sữa chua — PNG tách nền
};
/* Ảnh Gemini dùng riêng trong game (không nằm trong modal ảnh) */
const SPR = {};
Object.entries({ lamrice: IMG_LAMRICE, chicken: IMG_CHICKEN, milk: IMG_MILK, kid0: IMG_KID0, kid1: IMG_KID1, kid2: IMG_KID2, kid3: IMG_KID3, dance0: IMG_DANCE0, dance1: IMG_DANCE1, dance2: IMG_DANCE2, dance3: IMG_DANCE3 })
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  baViCampBg: { name: 'Khu cắm trại & Vườn Bách Thảo', hint: 'Ảnh ngang 16:9 (vd 640x360), ban ngày; chừa con đường ở đáy cho xe khách' },
  campfireTempleBg: { name: 'Đêm lửa trại & Đền Thượng', hint: 'Ảnh ngang 16:9, ban đêm; game tự vẽ ngọn lửa ở góc phải dưới' },
  coachBusSprite: { name: 'Xe khách (tách nền)', hint: 'PNG nền trong suốt, đầu xe quay sang phải' },
  baViFoodSprite: { name: 'Mâm đặc sản Ba Vì (tách nền)', hint: 'PNG nền trong suốt: cơm lam, gà đồi, sản phẩm từ sữa' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-32';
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

/* ========================= TRANH PIXEL BÀI 32 ========================= */
/* Vẽ một lần vào canvas phụ 320x180 rồi dùng lại */
const CACHE = {};
function cached(key, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const q = c.getContext('2d'); q.imageSmoothingEnabled = false; fn(pen(q)); return (CACHE[key] = c);
}
const FIRE = { x: 250, y: 149 };   // đống củi trong vòng đá (ảnh đêm)
const TEMPLE = { x: 122, y: 32 };  // Đền Thượng trên đỉnh Tản Viên (ảnh đêm)
/* Khu cắm trại Ba Vì: núi Tản Viên, Vườn Bách Thảo bên trái, lều bên phải, đường nhựa ở đáy */
function drawCamp(p, night) {
  const { R, P, disc, line, g } = p;
  if (night) { p.sky(0, 100, '#0b1234', '#2a3a6a'); for (let k = 0; k < 60; k++) P(hash(k, 1) * W, hash(k, 2) * 70, hash(k, 3) > 0.6 ? '#ffffff' : '#9fb4ff'); disc(270, 22, 9, 9, '#fff6d0'); disc(273, 20, 8, 8, '#2a3a6a'); }
  else { p.sky(0, 100, '#4f9fe0', '#cdeefc'); [[50, 18], [200, 12], [290, 26]].forEach(([x, y]) => { disc(x, y, 16, 5, '#ffffff'); disc(x + 12, y - 4, 10, 5, '#ffffff'); disc(x - 11, y - 1, 8, 4, '#eaf6ff'); }); }
  const M = night ? ['#1c2a44', '#24365a', '#16243a'] : ['#6f9f7a', '#8fbf92', '#4f8a5a'];
  for (let x = 0; x < W; x++) {   // dãy núi xa + đỉnh Tản Viên
    const far = 70 - 18 * Math.exp(-((x - 230) ** 2) / 2600) - Math.sin(x / 23) * 3;
    const peak = 96 - 66 * Math.exp(-((x - 128) ** 2) / 1500) - Math.sin(x / 9) * 1.5;
    R(x, far, 1, 120 - far, M[1]); R(x, peak, 1, 130 - peak, (x >> 2) % 2 ? M[0] : M[2]);
  }
  if (night) { R(TEMPLE.x - 7, TEMPLE.y + 2, 14, 6, '#5a3a2a'); for (let k = 0; k < 4; k++) R(TEMPLE.x - 10 + k, TEMPLE.y - k, 20 - 2 * k, 1, '#8a2a20'); R(TEMPLE.x - 2, TEMPLE.y + 4, 4, 4, '#ffd76a'); }
  else { g.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k < 4; k++) g.fillRect(70 + k * 30, 70 + k * 3, 60, 3); }
  // rừng thông xa + đồng cỏ
  for (let x = 0; x < W; x += 6) { const h = 14 + hash(x, 4) * 16, y = 118; for (let k = 0; k < h; k++) R(x + 3 - k / 4, y - k, k / 2 + 1, 1, night ? '#12223a' : '#2f6a3a'); }
  R(0, 118, W, 36, night ? '#1a3a2a' : '#5aa848'); g.fillStyle = p.dither(night ? '#1a3a2a' : '#5aa848', night ? '#204430' : '#6ab858'); g.fillRect(0, 118, W, 3);
  // Vườn Bách Thảo: thông cao, dương xỉ, hoa
  [[14, 150, 80], [44, 152, 66], [80, 148, 50]].forEach(([x, by, h]) => { R(x - 1, by - h, 3, h, '#5a3a22'); for (let k = 0; k < h - 8; k += 3) { const w = (h - k) / 3.2; R(x - w, by - h + 6 + k, w * 2, 3, night ? '#10301e' : (k / 3) % 2 ? '#1f5a2a' : '#2f7a34'); } });
  for (let k = 0; k < 40; k++) { const x = hash(k, 5) * 120, y = 132 + hash(k, 6) * 18; disc(x, y, 2, 2, night ? '#2a3a50' : ['#e85a8a', '#b48cff', '#ffd166', '#ff7a5a'][k % 4]); }
  for (let k = 0; k < 12; k++) { const x = 6 + k * 10, y = 146; for (let a = -3; a <= 3; a++) line(x, y, x + a * 3, y - 8 + Math.abs(a), night ? '#16402a' : '#3f9a3a'); }
  // lều + hang đá + vòng đá
  [[168, '#2a6adf'], [200, '#e23b3b'], [232, '#f2c230'], [296, '#2fa04a']].forEach(([x, c]) => { for (let k = 0; k < 14; k++) R(x - k, 128 + k, k * 2 + 1, 1, night ? mix(c, '#000000', 0.6) : c); R(x - 2, 134, 4, 8, night ? '#000' : '#1a1a2a'); });
  disc(306, 112, 12, 12, night ? '#22222c' : '#6e6a62'); disc(306, 116, 7, 8, '#0a0a10');
  for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; disc(FIRE.x + Math.cos(a) * 9, FIRE.y + Math.sin(a) * 3, 2, 1, night ? '#3a3a44' : '#8a8a90'); }
  if (night) { R(FIRE.x - 7, FIRE.y - 3, 14, 2, '#6a4020'); R(FIRE.x - 5, FIRE.y - 5, 10, 2, '#7a4a24'); line(FIRE.x - 6, FIRE.y - 1, FIRE.x + 4, FIRE.y - 8, '#5a3618'); }
  // đường nhựa dưới cùng
  R(0, 154, W, 26, night ? '#24242c' : '#5c5a62'); R(0, 154, W, 2, night ? '#3a3a40' : '#8a887e');
  for (let x = 4; x < W; x += 24) R(x, 166, 12, 2, night ? '#8a8a70' : '#f4f4e8');
}
function campBg(p, t, imgs, night) {
  const g = p.g, key = night ? 'campfireTempleBg' : 'baViCampBg', im = imgs[key];
  if (im) cover(g, im, 0, 0, W, H); else g.drawImage(cached(night ? 'night' : 'day', q => drawCamp(q, night)), 0, 0, W, H);
  if (!night) softClouds(g, t, [12, 26], 0.2);
  else if (!reduceMotion) for (let k = 0; k < 14; k++) { const a = 0.4 + 0.6 * Math.abs(Math.sin(t / 700 + k * 1.7)); g.globalAlpha = a; g.fillStyle = '#ffffff'; g.fillRect(hash(k, 9) * W, hash(k, 8) * 50, 1, 1); g.globalAlpha = 1; }
}
/* Lửa trại: s = 0 (than hồng) → 1 (cháy to). Có quầng sáng, lưỡi lửa, tàn lửa bay */
function campfire(g, x, y, s, t) {
  if (s <= 0) return;
  const f = reduceMotion ? 0 : Math.sin(t / 70) * 0.08 + Math.sin(t / 113) * 0.06;
  glow(g, x, y - 6, 70 * s, '255,150,60', 0.32 * s); glow(g, x, y - 4, 26 * s, '255,210,120', 0.55 * s);
  const H0 = 26 * s * (1 + f);
  [['#ff4a1a', 1, 9], ['#ff9a2a', 0.72, 6.5], ['#ffe27a', 0.42, 4]].forEach(([c, k, w], i) => {
    g.fillStyle = c; g.beginPath(); g.moveTo(x - w * s - 1, y);
    for (let j = 0; j <= 6; j++) { const u = j / 6, xx = x - (w * s + 1) + u * (w * s + 1) * 2, tip = Math.sin(u * Math.PI) * H0 * k * (0.75 + 0.25 * Math.sin(t / (90 + i * 30) + j * 2)); g.lineTo(xx, y - tip); }
    g.closePath(); g.fill();
  });
  if (!reduceMotion) for (let k = 0; k < Math.round(10 * s); k++) { const a = ((t / 900 + k * 0.37) % 1), ex = x + Math.sin(k * 2.3 + t / 400) * 8 * a, ey = y - 6 - a * 50 * s; g.globalAlpha = 1 - a; g.fillStyle = k % 2 ? '#ffd166' : '#ff7a2a'; g.fillRect(ex, ey, 1.2, 1.2); }
  g.globalAlpha = 1;
}
/* Xe khách (nhìn ngang, đầu xe quay phải) — tranh tự vẽ khi chưa có ảnh */
function drawCoach(p, x, by, t, moving) {
  const { R, disc } = p, w = 74, h = 30, X = x - w / 2, Y = by - h - 4, b = moving && !reduceMotion ? Math.round(Math.abs(Math.sin(t / 90))) : 0;
  R(X, Y - b, w, h, '#f2c230'); R(X, Y + 18 - b, w, 4, '#2a6adf'); R(X + w - 6, Y + 4 - b, 6, 14, '#9fd8ff');
  for (let i = 0; i < 6; i++) R(X + 4 + i * 11, Y + 4 - b, 9, 10, '#9fd8ff');
  R(X + w - 16, Y + 4 - b, 8, 22, '#7aa8c8');
  [X + 14, X + w - 16].forEach(cx => { disc(cx, by - 4, 5, 5, '#1a1a22'); disc(cx, by - 4, 2, 2, '#c8c8d0'); if (moving && !reduceMotion) { const a = t / 60; R(cx + Math.cos(a) * 3, by - 4 + Math.sin(a) * 3, 1, 1, '#555'); } });
}
function coach(p, imgs, x, by, h, t, moving) {
  const im = imgs.coachBusSprite, g = p.g;
  g.save(); g.translate(x, by); g.scale(1, 0.18); glow(g, 0, 0, h * 1.3, '0,0,0', 0.35); g.restore();
  if (im) { const b = moving && !reduceMotion ? Math.abs(Math.sin(t / 90)) * 0.8 : 0; sprite(g, im, x, by - b, h); }
  else drawCoach(p, x, by, t, moving);
  if (moving && !reduceMotion) for (let k = 0; k < 4; k++) { const a = ((t / 500 + k * 0.25) % 1), w2 = h * 1.1; glow(g, x - w2 - a * 18, by - 4 - a * 6, 3 + a * 5, '200,200,210', 0.35 * (1 - a)); }   // khói xe
}
/* Đặc sản Ba Vì (tranh tự vẽ): 0 cơm lam, 1 gà đồi, 2 sản phẩm sữa */
function drawFood(p, k, cx, by, s = 1) {
  const { R, disc } = p;
  if (k === 0) { for (let i = 0; i < 3; i++) { R(cx - 12 * s + i * 9 * s, by - 26 * s, 7 * s, 26 * s, '#6aa83a'); R(cx - 12 * s + i * 9 * s, by - 26 * s, 7 * s, 3 * s, '#f4f0e0'); R(cx - 12 * s + i * 9 * s, by - 14 * s, 7 * s, 1.5 * s, '#4a7a2a'); } }
  if (k === 1) { disc(cx, by - 4 * s, 16 * s, 5 * s, '#f4f4f4'); disc(cx, by - 9 * s, 11 * s, 7 * s, '#c8782a'); disc(cx - 3 * s, by - 11 * s, 5 * s, 3 * s, '#e8a050'); R(cx + 8 * s, by - 14 * s, 6 * s, 3 * s, '#c8782a'); R(cx - 14 * s, by - 6 * s, 4 * s, 2 * s, '#3fa04a'); }
  if (k === 2) { R(cx - 12 * s, by - 24 * s, 9 * s, 24 * s, '#ffffff'); R(cx - 10 * s, by - 28 * s, 5 * s, 4 * s, '#2a6adf'); R(cx - 12 * s, by - 14 * s, 9 * s, 5 * s, '#9fd8ff'); R(cx + 1 * s, by - 10 * s, 8 * s, 10 * s, '#fff6e0'); R(cx + 1 * s, by - 11 * s, 8 * s, 2 * s, '#e8504a'); R(cx + 11 * s, by - 8 * s, 6 * s, 8 * s, '#fff6e0'); R(cx + 11 * s, by - 9 * s, 6 * s, 2 * s, '#e8504a'); }
}
const FOODK = ['lamrice', 'chicken', 'milk'];
function foodItem(p, k, cx, by, h) { if (ready(FOODK[k])) sprite(p.g, SPR[FOODK[k]], cx, by, h); else drawFood(p, k, cx, by, h / 28); }
function foodTray(p, imgs, cx, by, h) {
  const im = imgs.baViFoodSprite;
  if (im) sprite(p.g, im, cx, by, h);
  else { const { disc } = p; disc(cx, by - 8, 46, 12, '#b8863a'); disc(cx, by - 9, 42, 10, '#d8a84a'); [0, 1, 2].forEach(k => drawFood(p, k, cx - 26 + k * 26, by - 8, 1.1)); }
}
/* Nhóm học sinh đi bộ (ảnh Gemini) hoặc người pixel tự vẽ */
function drawKid(p, x, by, c, t, walking, k) {
  const { R, disc } = p, ph = walking && !reduceMotion ? Math.floor(t / 140 + k) % 2 : 0;
  R(x - 3, by - 10, 3, 10 - (ph ? 1 : 0), '#2a3a5a'); R(x + 1, by - 10, 3, 10 - (ph ? 0 : 1), '#2a3a5a');
  R(x - 4, by - 22, 9, 12, c); disc(x, by - 26, 4, 4, '#f1c9a0'); R(x - 4, by - 31, 9, 3, '#1a1a1a'); R(x - 6, by - 20, 3, 8, '#8a5a2a');
}
const KIDC = ['#e8504a', '#2a6adf', '#f2c230', '#2fa04a'];
function kids(p, x0, by, h, t, walking, gap = 22) {
  ['kid0', 'kid1', 'kid2', 'kid3'].forEach((k, i) => {
    const x = x0 - i * gap;
    if (ready(k)) { p.g.save(); p.g.translate(x, by); p.g.scale(1, 0.2); glow(p.g, 0, 0, h * 0.3, '0,0,0', 0.3); p.g.restore(); walkerSprite(p.g, SPR[k], x, by, h, t, walking, 0.58, i * 1.7); }
    else drawKid(p, x, by, KIDC[i], t, walking, i);
  });
}
function dancers(p, t, active, a) {   // 4 bạn quanh lửa trại; active = đang nhảy múa
  const pos = [[FIRE.x - 50, 164, 1], [FIRE.x - 28, 174, 1], [FIRE.x + 28, 174, -1], [FIRE.x + 50, 164, -1]];
  p.g.globalAlpha = a;
  pos.forEach(([x, by, fl], i) => {
    const k = 'dance' + i, j = active && !reduceMotion ? Math.abs(Math.sin(t / 180 + i * 1.3)) * 3 : 0, r = active && !reduceMotion ? Math.sin(t / 260 + i) * 0.06 : 0;
    if (ready(k)) sprite(p.g, SPR[k], x, by - j, by > 168 ? 40 : 36, fl, r, reduceMotion ? 0 : Math.sin(t / 600 + i) * 0.01);
    else drawKid(p, x, by - j, KIDC[i], t, active, i);
  });
  p.g.globalAlpha = 1;
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  park: { who: 'Ba Vi National Park', v: 'v1', en: 'We went camping at [Ba Vi National Park], [60 kilometres to the west of Ha Noi].', vi: 'Chúng tôi đi cắm trại ở [Vườn quốc gia Ba Vì], cách Hà Nội [60 ki-lô-mét về phía tây].' },
  eco: { who: 'Ba Vi National Park', v: 'v2', en: 'Our teacher chose this location as it is not far from Ha Noi and is famous as a mountainous [ecological tourism] centre. It is home to hundreds of [wildlife species], so we had a chance to get into a real [natural habitat].', vi: 'Thầy cô chọn nơi này vì không xa Hà Nội và nổi tiếng là trung tâm [du lịch sinh thái] miền núi. Đây là nơi sinh sống của hàng trăm [loài động vật hoang dã], nên chúng tôi được hòa mình vào [môi trường sống tự nhiên] thật sự.' },
  go: { who: 'Chuyến đi', v: 'n0', en: "Let's start the trip to [Ba Vi National Park]!", vi: 'Cùng bắt đầu chuyến đi đến [Vườn quốc gia Ba Vì] nào!' },
  coach: { who: 'Trên xe khách', v: 'v3', en: 'We went there on a [coach]. We set off early and because the road was a bit [bumpy and tricky], we were tired when we arrived.', vi: 'Chúng tôi đi bằng [xe khách]. Chúng tôi xuất phát sớm và vì đường hơi [gập ghềnh và khó đi], nên khi đến nơi ai cũng mệt.' },
  arrive: { who: 'Khu cắm trại', v: 'v4', en: 'After about [two hours], we finally reached the [campsite] in [Ngoc Hoa cave area]. We set up our camps before exploring the park.', vi: 'Sau khoảng [hai giờ], cuối cùng chúng tôi cũng đến [khu cắm trại] ở [khu vực động Ngọc Hoa]. Chúng tôi dựng lều trước khi đi khám phá vườn quốc gia.' },
  hold: { who: 'Khám phá', v: 'n1', en: 'Hold the button to explore the [Botanical Garden] and light the [campfire]!', vi: 'Nhấn giữ nút để khám phá [Vườn Bách Thảo] và đốt [lửa trại]!' },
  garden: { who: 'Botanical Garden', v: 'v5', en: 'We explored the rich nature in the [Botanical Garden], trying to take deep breaths of the [fresh air] and enjoying the [diversity of the flora] there. We took photos of the places we saw.', vi: 'Chúng tôi khám phá thiên nhiên phong phú ở [Vườn Bách Thảo], cố hít thật sâu [không khí trong lành] và tận hưởng [sự đa dạng của hệ thực vật] ở đó. Chúng tôi chụp ảnh những nơi đã đến.' },
  fire: { who: 'Đêm lửa trại', v: 'v6', en: 'At night, we burnt wood for a [campfire]. We sat around the fire and [sang and danced]. We also had [team-building activities], which were exciting and memorable.', vi: 'Buổi tối, chúng tôi đốt củi làm [lửa trại]. Chúng tôi ngồi quanh đống lửa, [ca hát và nhảy múa]. Chúng tôi còn chơi các [hoạt động gắn kết đội nhóm], rất sôi nổi và đáng nhớ.' },
  ask: { who: 'Đền Thượng', v: 'n2', en: 'Which legend is associated with [Thuong Temple]? Choose the right answer!', vi: '[Đền Thượng] gắn với truyền thuyết nào? Chọn đáp án đúng nhé!' },
  giong: { who: 'Gợi ý', v: 'n3', en: 'Not [Thanh Giong]! Think about the god of the mountains and the god of the water.', vi: 'Không phải [Thánh Gióng]! Hãy nghĩ đến thần núi và thần nước.' },
  temple: { who: 'Thuong Temple', v: 'v7', en: 'On the next day, we went [trekking] to [Thuong Temple] - a national [cultural monument] at [Tan Vien Peak]. We learnt much about the culture associated with the legend [Son Tinh and Thuy Tinh] from our guide.', vi: 'Ngày hôm sau, chúng tôi [đi bộ đường dài] lên [Đền Thượng] - một [di tích văn hóa] quốc gia trên [đỉnh Tản Viên]. Hướng dẫn viên kể cho chúng tôi nhiều điều về văn hóa gắn với truyền thuyết [Sơn Tinh - Thủy Tinh].' },
  food: { who: 'Đặc sản Ba Vì', v: 'n4', en: 'Now choose the three [specialities] of Ba Vi!', vi: 'Giờ hãy chọn 3 [đặc sản] của Ba Vì!' },
  tried: { who: 'Đặc sản Ba Vì', v: 'v8', en: "We tried [lam rice], [hill chicken] and [milk products] - the [specialities] of the area. We were so impressed by the trip's activities, scenery and the food of the area.", vi: 'Chúng tôi đã nếm thử [cơm lam], [gà đồi] và [các sản phẩm từ sữa] - những [đặc sản] của vùng. Chúng tôi rất ấn tượng với các hoạt động, phong cảnh và món ăn của chuyến đi.' },
  finish: { who: 'Tổng kết', v: 'n5', en: 'What a [memorable] camping trip to Ba Vi!', vi: 'Một chuyến cắm trại Ba Vì thật [đáng nhớ]!' }
};
const POINTS = [
  { icon: '🚌', en: '60km West of Ha Noi', vi: 'cách Hà Nội 60 km về phía tây, đi xe khách khoảng 2 giờ' },
  { icon: '🔥', en: 'Botanical Garden & Campfire', vi: 'Vườn Bách Thảo và đêm lửa trại ca hát, nhảy múa' },
  { icon: '⛩️', en: 'Thuong Temple - Tan Vien Peak', vi: 'Đền Thượng trên đỉnh Tản Viên, truyền thuyết Sơn Tinh - Thủy Tinh' },
  { icon: '🍗', en: 'Ba Vi Specialities', vi: 'cơm lam, gà đồi và các sản phẩm từ sữa' }
];
const FOODS = [{ k: 0, en: 'Lam rice', vi: 'cơm lam', icon: '🎋' }, { k: 1, en: 'Hill chicken', vi: 'gà đồi', icon: '🍗' }, { k: 2, en: 'Milk products', vi: 'sản phẩm từ sữa', icon: '🥛' }];
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', prog: 0, holding: false, legend: false, food: [], foodT: [], flash: 0, shake: 0, fade: 0, next: null, coachX: -60 });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.park);
  const [pct, setPct] = useState(0);
  const [lit, setLit] = useState(false);
  const [legend, setLegend] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [food, setFood] = useState([]);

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
    if (scene === 'title') chain([SUBS.park, SUBS.eco, SUBS.go]);
    if (scene === 'camp') { g.prog = 0; g.holding = false; setPct(0); setLit(false); chain([SUBS.coach, SUBS.arrive, SUBS.hold]); }
    if (scene === 'temple') { g.legend = false; g.food = []; g.foodT = []; setLegend(false); setWrong(false); setFood([]); chain([SUBS.ask]); }
    if (scene === 'finish') { say(SUBS.finish); saveProgress({ story: 1 }); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); Sound.stopLoop(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, eng = 0, crk = 0, said = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (g.scene === 'camp' && g.holding && g.prog < 1) {
        const before = g.prog;
        g.prog = Math.min(1, g.prog + dt / 8000);
        if (g.prog < 0.55) { eng += dt; if (eng > 320) { eng = 0; Sound.play('step'); } }
        else { crk += dt; if (crk > 140 + Math.random() * 160) { crk = 0; Sound.play('crackle'); } }
        if (before < 0.12 && g.prog >= 0.12 && said < 1) { said = 1; clearLater(); say(SUBS.garden); }
        if (before < 0.42 && g.prog >= 0.42) { g.flash = now; Sound.play('shutter'); }
        if (before < 0.66 && g.prog >= 0.66) Sound.play('fireup');
        const v = Math.floor(g.prog * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.prog);
        if (g.prog >= 1) { g.holding = false; Sound.play('done'); setLit(true); clearLater(); chain([SUBS.fire]); }
      }
      if (g.scene === 'camp' && g.prog === 0) { lastPct = -1; said = 0; }
      if (g.scene === 'camp' && g.prog >= 1 && !reduceMotion) { crk += dt; if (crk > 260 + Math.random() * 300) { crk = 0; Sound.play('crackle'); } }

      if (g.scene === 'title') {
        campBg(p, now, I, false);
        g.coachX = reduceMotion ? 160 : g.coachX + dt * 0.035; if (g.coachX > W + 70) g.coachX = -70;
        eng += dt; if (eng > 290 && !reduceMotion) { eng = 0; Sound.play("engine"); }
        coach(p, I, g.coachX, 175, 36, now, true);
      } else if (g.scene === 'camp') {
        const pr = g.prog, night = Math.max(0, Math.min(1, (pr - 0.5) / 0.15)), fire = lit ? 1 : Math.max(0, (pr - 0.62) / 0.38);
        if (night < 1) {
          campBg(p, now, I, false);
          const wx = -10 + Math.min(1, pr / 0.5) * 150, walking = g.holding && pr < 0.5;
          kids(p, wx + 60, 176, 44, now, walking);
          if (pr > 0.12 && pr < 0.6 && !reduceMotion) for (let k = 0; k < 10; k++) { const a = ((now / 2600 + k * 0.1) % 1); ctx.globalAlpha = 0.7 * (1 - a); ctx.fillStyle = k % 3 ? '#8ef08a' : '#ffb0d0'; ctx.fillRect(20 + k * 13 + Math.sin(now / 500 + k) * 6, 150 - a * 70, 1.5, 1.5); }
          ctx.globalAlpha = 1;
        }
        if (night > 0) {
          ctx.globalAlpha = night; campBg(p, now, I, true); ctx.globalAlpha = 1;
          campfire(ctx, FIRE.x, FIRE.y, fire, now);
          dancers(p, now, lit, night);
        }
        if (g.flash && now - g.flash < 260) { ctx.fillStyle = `rgba(255,255,255,${1 - (now - g.flash) / 260})`; ctx.fillRect(0, 0, W, H); }
      } else if (g.scene === 'temple') {
        campBg(p, now, I, true);
        campfire(ctx, FIRE.x, FIRE.y, 0.55, now);
        const tg = g.legend ? 0.55 + 0.15 * Math.sin(now / 300) : 0.25 + 0.1 * Math.sin(now / 500);
        glow(ctx, TEMPLE.x, TEMPLE.y, 26, '255,220,140', tg);
        const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
        ctx.save(); ctx.translate(sh, 0);
        const all = g.food.length === 3;
        ctx.save(); ctx.translate(96, 176); ctx.scale(1, 0.2); glow(ctx, 0, 0, 40, '0,0,0', 0.4); ctx.restore();
        if (all) { glow(ctx, 96, 150, 40, '255,230,150', 0.35 + 0.1 * Math.sin(now / 250)); foodTray(p, I, 96, 176, 56); }
        else g.food.forEach((k, i) => { const age = Math.min(1, (now - g.foodT[i]) / 300), b = reduceMotion ? 0 : (1 - age) * 10; foodItem(p, k, 60 + k * 36, 176 - b, 34); });
        ctx.restore();
      } else if (g.scene === 'finish') {
        campBg(p, now, I, false); ctx.fillStyle = 'rgba(10,8,25,.5)'; ctx.fillRect(0, 0, W, H);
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
  }, [lit]); // eslint-disable-line react-hooks/exhaustive-deps

  const touch = () => { started.current = true; Sound.unlock(); };
  const holdDown = e => {
    const g = G.current; if (g.prog >= 1) return; e.preventDefault();
    touch(); g.holding = true; Sound.play(g.prog < 0.55 ? 'step' : 'crackle');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const pickLegend = k => {
    touch(); if (legend) return;
    clearLater();
    if (k === 'giong') { G.current.shake = performance.now(); setWrong(true); Sound.play('wrong'); say(SUBS.giong); return; }
    G.current.legend = true; setLegend(true); setWrong(false); Sound.play('correct'); later(400, () => Sound.play('sparkle'));
    chain([SUBS.temple, SUBS.food]);
  };
  const pickFood = k => {
    touch(); const g = G.current; if (!g.legend || g.food.includes(k)) return;
    g.food = [...g.food, k]; g.foodT = [...g.foodT, performance.now()]; setFood(g.food); Sound.play('pick');
    if (g.food.length === 3) { clearLater(); later(300, () => { Sound.play('done'); }); later(600, () => say(SUBS.tried)); }
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const prog = lit ? 100 : pct;
  const allFood = food.length === 3;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: chuyến cắm trại ở Vườn quốc gia Ba Vì" />
        {scene === 'title' && <div className="absolute inset-x-[6%] top-[5%] bg-black/55 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(4.6vw, 36px)' }}>BA VI NATIONAL PARK CAMPING TRIP</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.8vw, 19px)' }}>Chuyến cắm trại ở Vườn quốc gia Ba Vì</p>
        </div>}
        {scene === 'title' && <div className="absolute left-[3%] top-[30%] flex flex-col gap-1 pointer-events-none font-pixel leading-none" data-facts style={{ fontSize: 'min(2.7vw, 19px)' }}>
          {['📍 60 km west of Ha Noi', '🚌 ~2 hours by coach', '⛺ Ngoc Hoa cave area'].map(s => <span key={s} className="bg-black/70 text-white border-2 border-white px-2 py-0.5 w-max">{s}</span>)}
        </div>}
        {scene === 'camp' && <div className="absolute left-[2%] top-[3%] bg-black/70 border-2 border-white px-2 py-1 pointer-events-none font-pixel leading-tight" data-camp={prog} style={{ fontSize: 'min(2.7vw, 19px)' }}>
          <p className={prog >= 12 ? 'text-emerald-300' : 'text-slate-400'}>🌿 Fresh air {prog >= 12 ? '✓' : ''}</p>
          <p className={prog >= 30 ? 'text-pink-300' : 'text-slate-400'}>🌸 Diversity of flora {prog >= 30 ? '✓' : ''}</p>
          <p className={prog >= 66 ? 'text-orange-300' : 'text-slate-400'}>🔥 Campfire {prog >= 66 ? '✓' : ''}</p>
          <div className="h-[1.4vw] max-h-3 min-h-[6px] w-[30vw] max-w-[220px] bg-slate-700 mt-1 relative"><div className="absolute inset-y-0 left-0 bg-yellow-300" style={{ width: prog + '%' }} /></div>
        </div>}
        {scene === 'camp' && lit && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[30%] text-center w-max max-w-[90%]`} data-lit style={{ fontSize: 'min(3vw, 21px)' }}>🔥 Sang, danced &amp; exciting<br />team-building activities!</p>}
        {scene === 'temple' && !legend && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[5%] text-center bg-white w-max max-w-[92%]`} style={{ fontSize: 'min(3vw, 21px)' }}>⛩️ Thuong Temple - Tan Vien Peak:<br />which legend?</p>}
        {scene === 'temple' && legend && <p className={`${okTag} right-[3%] top-[5%]`} data-legend style={{ fontSize: 'min(2.8vw, 20px)' }}>⛰️ SON TINH &amp; THUY TINH ✓</p>}
        {scene === 'temple' && legend && <div className="absolute right-[3%] top-[24%] flex flex-col gap-1 pointer-events-none font-pixel leading-none" data-food={food.length} style={{ fontSize: 'min(2.7vw, 19px)' }}>
          {FOODS.map(f => <span key={f.k} className={`border-2 px-2 py-0.5 w-max ${food.includes(f.k) ? 'bg-yellow-300 text-amber-950 border-black' : 'bg-black/60 text-slate-300 border-slate-400'}`}>{food.includes(f.k) ? '✓' : '☐'} {f.icon} {f.en}</span>)}
        </div>}
        {scene === 'temple' && allFood && <p className={`${okTag} left-[4%] top-[30%]`} data-tray style={{ fontSize: 'min(3vw, 21px)' }}>🍽️ Ba Vi specialities!</p>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[5%] top-[7%] bg-[#fdf6e3] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-3 py-2 pointer-events-none font-pixel flex flex-col" data-board>
            <p className="text-blue-900 leading-none" style={{ fontSize: 'min(4.2vw, 30px)' }}>⛺ <b className="text-emerald-800">BA VI CAMPING</b> · 4 dấu ấn vàng</p>
            <ul className="grid grid-cols-2 gap-x-[4%] gap-y-[1.5vw] sm:gap-y-3 mt-2 mb-1" style={{ fontSize: 'min(2.9vw, 20px)' }}>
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
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => { Sound.play('engine'); go('camp'); })}>START TRIP 🚌</button>}
          {scene === 'camp' && !lit && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để khám phá vườn và đốt lửa trại">
              <span className="relative">HOLD TO LIGHT CAMPFIRE 🔥 · {prog}%</span>
            </button>)}
          {scene === 'camp' && lit && <button className={gold} onClick={click(() => go('temple'))}>NEXT ▶</button>}
          {scene === 'temple' && !legend && <>
            <button className={plain} data-l="st" onClick={() => pickLegend('st')}>SON TINH &amp; THUY TINH</button>
            <button className={`${plain} ${wrong ? 'ring-4 ring-rose-400' : ''}`} data-l="giong" onClick={() => pickLegend('giong')}>THANH GIONG</button>
          </>}
          {scene === 'temple' && legend && !allFood && FOODS.map(f => (
            <button key={f.k} className={`${plain} ${food.includes(f.k) ? 'opacity-50' : ''}`} data-f={f.k} disabled={food.includes(f.k)} onClick={() => pickFood(f.k)} lang="en">{f.icon} {f.en.toUpperCase()}</button>))}
          {scene === 'temple' && allFood && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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


/* ========================= PHẦN 2: NHẬT KÝ CẮM TRẠI BA VÌ ========================= */
// Nguyên văn 3 đoạn; tách câu s0..s15 (bằng chứng + đọc cả bài).
const SENTENCES = DECK ? DECK.sentences : [
  'We went camping at Ba Vi National Park, 60 kilometres to the west of Ha Noi.',
  'Our teacher chose this location as it is not far from Ha Noi and is famous as a mountainous ecological tourism centre.',
  'It is home to hundreds of wildlife species, so we had a chance to get into a real natural habitat.',
  'We went there on a coach.',
  'We set off early and because the road was a bit bumpy and tricky, we were tired when we arrived.',
  'After about two hours, we finally reached the campsite in Ngoc Hoa cave area.',
  'We set up our camps before exploring the park.',
  'We explored the rich nature in the Botanical Garden, trying to take deep breaths of the fresh air and enjoying the diversity of the flora there.',
  'We took photos of the places we saw.',
  'At night, we burnt wood for a campfire.',
  'We sat around the fire and sang and danced.',
  'We also had team-building activities, which were exciting and memorable.',
  'On the next day, we went trekking to Thuong Temple - a national cultural monument at Tan Vien Peak.',
  'We learnt much about the culture associated with the legend Son Tinh and Thuy Tinh from our guide.',
  'We tried lam rice, hill chicken and milk products - the specialities of the area.',
  "We were so impressed by the trip's activities, scenery and the food of the area."
];
const PARAS = [[0, 1, 2], [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], [14, 15]];
const VOCAB = DECK ? DECK.vocab : {
  'ecological tourism': { type: 'n. phr.', vi: 'du lịch sinh thái' },
  'wildlife species': { type: 'n. phr.', vi: 'các loài động vật hoang dã' },
  'natural habitat': { type: 'n. phr.', vi: 'môi trường sống tự nhiên' },
  'bumpy and tricky': { type: 'adj. phr.', vi: 'gập ghềnh và khó đi' },
  'campsite': { type: 'n.', vi: 'khu cắm trại' },
  'diversity of the flora': { type: 'n. phr.', vi: 'sự đa dạng của hệ thực vật' },
  'campfire': { type: 'n.', vi: 'lửa trại' },
  'trekking': { type: 'n.', vi: 'đi bộ đường dài (đường núi, đường rừng)' },
  'cultural monument': { type: 'n. phr.', vi: 'di tích văn hóa' },
  'specialities': { type: 'n.', vi: 'đặc sản' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(ecological tourism|wildlife species|natural habitat|bumpy and tricky|campsite|diversity of the flora|campfire|trekking|cultural monument|specialities)\b/gi;
const OPT4 = ['60', 'coach', 'two hours', 'Tan Vien Peak'];
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'The teacher chose Ba Vi National Park because it is far from Ha Noi.', answer: 'False', ev: 1,
    explain: 'Sai. Thầy cô chọn Ba Vì vì nơi này **không xa Hà Nội** (not far from Ha Noi) và nổi tiếng về **du lịch sinh thái** (ecological tourism).' },
  { type: 'tf', q: 'The students went to Ba Vi on a coach and reached the campsite after about two hours.', answer: 'True', ev: [3, 5],
    explain: 'Đúng. Các bạn đi bằng **xe khách** (coach) và sau khoảng **hai giờ** thì tới **khu cắm trại** (campsite) ở khu vực động Ngọc Hoa.' },
  { type: 'gap', q: 'Ba Vi National Park is ____ kilometres to the west of Ha Noi.', options: OPT4, answer: '60', ev: 0,
    explain: 'Vườn quốc gia Ba Vì cách Hà Nội **60 ki-lô-mét về phía tây** (60 kilometres to the west).' },
  { type: 'gap', q: 'Thuong Temple is a national cultural monument at ____.', options: OPT4, answer: 'Tan Vien Peak', ev: 12,
    explain: 'Đền Thượng là một **di tích văn hóa** (cultural monument) quốc gia trên **đỉnh Tản Viên** (Tan Vien Peak).' },
  { type: 'mc', q: 'Why were the students tired when they arrived?', options: ['Because the road was a bit bumpy and tricky.', 'Because they walked 60 kilometres.', 'Because they went to bed very late.', 'Because the coach broke down on the way.'], answer: 'Because the road was a bit bumpy and tricky.', ev: 4,
    explain: 'Các bạn mệt vì con đường hơi **gập ghềnh và khó đi** (bumpy and tricky).' },
  { type: 'mc', q: 'What did the students do around the campfire, and what specialities did they try?', options: ['They sang and danced, and they tried lam rice, hill chicken and milk products.', 'They watched films, and they tried lam rice, hill chicken and milk products.', 'They sang and danced, and they tried pho, fish and green tea.', 'They went trekking, and they tried hill chicken and seafood.'], answer: 'They sang and danced, and they tried lam rice, hill chicken and milk products.', ev: [10, 14],
    explain: 'Bên **lửa trại** (campfire) các bạn **ca hát và nhảy múa** (sang and danced); các **đặc sản** (specialities) đã thử là **cơm lam, gà đồi và sản phẩm từ sữa**.' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "The students set up their camps before they explored the park.", answer: "True", ev: 6,
    explain: "Đúng. Họ **dựng trại** (set up our camps) trước rồi mới đi khám phá." },
  { type: 'tf', q: "The students went to Ba Vi by train.", answer: "False", ev: 3,
    explain: "Sai. Họ đi bằng **xe khách** (on a coach)." },
  { type: 'tf', q: "Ba Vi National Park is home to hundreds of wildlife species.", answer: "True", ev: 2,
    explain: "Đúng. Nơi đây là nhà của **hàng trăm loài động vật hoang dã** (hundreds of wildlife species)." },
  { type: 'tf', q: "The students did not like the food of the area.", answer: "False", ev: 15,
    explain: "Sai. Họ rất **ấn tượng** (impressed) với hoạt động, phong cảnh và **món ăn** ở đây." },
  { type: 'gap', q: "They reached the campsite after about ____.", options: OPT4, answer: "two hours", ev: 5,
    explain: "Sau khoảng **hai tiếng** (two hours), họ đến nơi cắm trại." },
  { type: 'gap', q: "At night, they burnt wood for a ____.", options: ["campfire", "candle", "blanket", "ticket"], answer: "campfire", ev: 9,
    explain: "**Campfire** = **lửa trại**." },
  { type: 'gap', q: "They took deep breaths of the fresh ____ in the Botanical Garden.", options: ["air", "milk", "fruit", "grass"], answer: "air", ev: 7,
    explain: "**Fresh air** = **không khí trong lành**." },
  { type: 'gap', q: "On the next day, they went ____ to Thuong Temple.", options: ["trekking", "swimming", "sailing", "cycling"], answer: "trekking", ev: 12,
    explain: "**Go trekking** = **đi bộ đường dài**." },
  { type: 'mc', q: "Who told the students about the legend of Son Tinh and Thuy Tinh?", options: ["Their guide", "Their teacher", "Their parents", "The coach driver"], answer: "Their guide", ev: 13,
    explain: "Họ học được điều này từ **người hướng dẫn** (our guide)." },
  { type: 'mc', q: "Where was the campsite?", options: ["In Ngoc Hoa cave area", "At Tan Vien Peak", "In the Botanical Garden", "Next to Thuong Temple"], answer: "In Ngoc Hoa cave area", ev: 5,
    explain: "Khu cắm trại nằm ở **khu vực động Ngọc Hoa**." },
  { type: 'mc', q: "What did the students enjoy in the Botanical Garden?", options: ["The diversity of the flora", "The campfire and dancing", "The legend of Son Tinh and Thuy Tinh", "The milk products"], answer: "The diversity of the flora", ev: 7,
    explain: "Họ thích **sự đa dạng của hệ thực vật** (the diversity of the flora)." },
  { type: 'mc', q: "What were the team-building activities like?", options: ["They were exciting and memorable.", "They were long and boring.", "They were too difficult.", "They were dangerous."], answer: "They were exciting and memorable.", ev: 11,
    explain: "Các hoạt động rất **thú vị và đáng nhớ** (exciting and memorable)." }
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
      <h3 className="font-pixel text-2xl px-3 py-1 border-b-4 border-slate-900 bg-emerald-300 text-emerald-950">⛺ BA VI CAMPING TRIP</h3>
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
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · Ba Vi Camping"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">⛺ Nhật ký cắm trại Ba Vì</h2>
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã ghi trọn nhật ký cắm trại Ba Vì.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">BA VI CAMPING</h1>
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
