/* =====================================================================
   STILT HOUSES OF VIET NAM — Bài 22, Lớp 8 · Unit 4 (Ethnic groups of Viet Nam) · Reading (Workbook)
   Phần 1: Intro canvas 320x180 (4 cảnh): nhà sàn vùng cao, mây trôi → chọn vật liệu + giữ nút leo cầu thang 9 bậc vào gian bếp lửa
     → chọn hướng nhà người Tày, Nùng + mở khoá nhà Rông → bảng 4 điểm vàng.
     Giọng AI Kokoro: bài đọc bf_isabella, câu hướng dẫn af_heart; Tay / Nung / Ede viết lại cách đọc (tools/viet.py).
   Phần 2: Game bài học "Chuyên gia văn hóa nhà sàn" (Tailwind, 2 cột), nút Nghe cả bài.
   Ảnh: DEFAULT_ASSETS (4 khoá). Chưa có ảnh → canvas tự vẽ pixel art. Có ảnh → vẽ ảnh, giữ nét pixel (imageSmoothingEnabled = false).
   Âm thanh retro tự tạo bằng Web Audio (bước chân gỗ, lửa tí tách...). Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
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
/* Ảnh Gemini 16-bit (phong cách bài 26, tài liệu 39) + vật liệu Canva — nhúng thẳng vào file HTML (4/12/2026) */
import IMG_HIGHLAND from './img/highland.webp';
import IMG_KITCHEN from './img/kitchen.webp';
import IMG_RONG from './img/rong.webp';
import IMG_MATERIALS from './img/materials.png';
import IMG_MAI from './img/mai.png';
import IMG_BOAR from './img/boar.png';
import IMG_GRANDMA from './img/grandma.png';
import IMG_BOY from './img/boy.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/nha-san.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  stiltHouseBg: IMG_HIGHLAND,     // nhà sàn vùng cao (16:9)
  kitchenFireBg: IMG_KITCHEN,     // gian bếp lửa giữa nhà (16:9)
  rongHouseBg: IMG_RONG,          // nhà Rông Tây Nguyên (16:9)
  materialsSprite: IMG_MATERIALS  // vật liệu gỗ, tre, lá & cầu thang — PNG tách nền (ngang)
};
const ASSET_INFO = {
  stiltHouseBg: { name: 'Nhà sàn vùng cao', hint: 'Ảnh ngang 16:9 (vd 320x180); chừa trời phía trên cho tiêu đề' },
  kitchenFireBg: { name: 'Gian bếp lửa giữa nhà', hint: 'Ảnh ngang 16:9; bếp lửa ở giữa' },
  rongHouseBg: { name: 'Nhà Rông Tây Nguyên', hint: 'Ảnh ngang 16:9; nhà Rông ở giữa' },
  materialsSprite: { name: 'Gỗ, tre, lá & cầu thang (tách nền)', hint: 'PNG nền trong suốt, ảnh ngang' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-22';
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
/* KX: khung tranh thật 640x360, toạ độ trong mã vẫn 320x180 (1/1/2027) */
const KX = 2, W = 320, H = 180;
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = hx(a), y = hx(b); return '#' + x.map((v, i) => ('0' + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2)).join(''); };
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };

function pen(g) {
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, Math.round(w * 2) / 2, Math.round(h * 2) / 2); };
  const P = (x, y, c) => R(x, y, 1, 1, c);
  const disc = (cx, cy, rx, ry, c) => { const r2 = ry * ry + 0.01; for (let y = -ry; y <= ry + 0.5; y += 0.5) { const w = Math.round(2 * rx * Math.sqrt(Math.max(0, 1 - (y - 0.25) * (y - 0.25) / r2))) / 2; R(cx - w, cy + y, w * 2 + 1, 0.5, c); } };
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
function contain(g, img, cx, by, maxW, maxH, flip = false) {
  const r = Math.min(maxW / img.width, maxH / img.height), w = img.width * r, h = img.height * r;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if (flip) { g.save(); g.translate(Math.round(cx), 0); g.scale(-1, 1); g.drawImage(img, -w / 2, by - h, w, h); g.restore(); }
  else g.drawImage(img, cx - w / 2, by - h, w, h);
  g.imageSmoothingEnabled = false;
}
/* Đi bộ: chân bước theo pha (phase), nhún giữa mỗi bước, đứng yên thì thở nhẹ (cách làm bài 7, 30) */
function walkSprite(g, img, rig, cx, by, maxW, maxH, t, ph, A) {
  const r = Math.min(maxW / img.width, maxH / img.height), W0 = img.width, H0 = img.height, w = W0 * r, h = H0 * r;
  const bob = Math.abs(Math.sin(ph)) * A * h * 0.022 + (reduceMotion ? 0 : (1 - A) * (Math.sin(t / 900) + 1) * h * 0.004);
  const x0 = cx - w / 2, y0 = by - h, hipS = Math.round(H0 * rig.hip), hipD = hipS * r, lh = H0 - hipS;
  const piece = (sx, sy, sw, sh, dx, dy) => g.drawImage(img, sx, sy, sw, sh, dx, dy, sw * r, sh * r);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  rig.legs.forEach(([l, m, rr]) => [[l * W0, m * W0, 0], [m * W0, rr * W0, Math.PI]].forEach(([s0, s1, off]) => {
    g.save(); g.translate(x0 + ((s0 + s1) / 2) * r, y0 + hipD); g.rotate(Math.sin(ph + off) * (rig.swing || 0.3) * A); piece(s0, hipS, s1 - s0, lh, -((s1 - s0) / 2) * r, 0); g.restore();
  }));
  piece(0, 0, W0, hipS + 1, x0, y0 - bob);
  g.imageSmoothingEnabled = false;
}
/* Nhân vật, con vật Gemini dùng riêng (không nằm trong modal ảnh) */
const SPR = {};
Object.entries({ mai: IMG_MAI, boar: IMG_BOAR, grandma: IMG_GRANDMA, boy: IMG_BOY })
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const MAI_RIG = { hip: 0.88, legs: [[0, 0.42, 1]], swing: 0.32 };   // váy dài: chỉ bàn chân bước
const isDef = (imgs, k) => imgs[k] && imgs[k].src === DEFAULT_ASSETS[k];   // đang dùng ảnh mặc định → vị trí đo trên ảnh đúng
/* Vị trí đo trên ảnh Gemini (320x180) */
const HL = { stairBot: [67, 159], stairTop: [131, 102], under: [150, 244], postBy: 154, ruler: 258, smoke: [192, 22] };
/* Mai (cô gái Thái dẫn đường) đi từ trái vào tới chân cầu thang */
const MAIW = { st: -1, u: 0, ph: 0, amp: 0, last: 0 };
function maiWalk(p, t, st, from, to, h) {
  if (!ready('mai')) return;
  if (MAIW.st !== st) Object.assign(MAIW, { st, u: reduceMotion ? 1 : 0, ph: 0, amp: 0, last: t });
  const dt = Math.min(60, Math.max(0, t - MAIW.last)); MAIW.last = t;
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1, moving = MAIW.u < 1 && t - st > 300;
  if (moving) { const ds = 0.00088 * h * dt; MAIW.u = Math.min(1, MAIW.u + ds / len); MAIW.ph += (ds / h) / 0.42 * Math.PI; }
  MAIW.amp += ((moving ? 1 : 0) - MAIW.amp) * Math.min(1, dt / 140);
  const x = from[0] + (to[0] - from[0]) * MAIW.u, by = from[1] + (to[1] - from[1]) * MAIW.u;
  p.g.globalAlpha = 0.25; p.disc(Math.round(x), Math.round(by), Math.round(h * 0.18), 1, '#000'); p.g.globalAlpha = 1;
  walkSprite(p.g, SPR.mai, MAI_RIG, x, by + 1, h, h, t, MAIW.ph, MAIW.amp);
}
function glow(g, x, y, rx, ry, rgb, a) { // ánh sáng toả mềm (không thành đĩa tròn phẳng)
  g.save(); g.translate(x, y); g.scale(1, ry / rx);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(0.5, `rgba(${rgb},${a * 0.45})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore();
}
function birds(p, t) {
  if (reduceMotion) return;
  for (let i = 0; i < 4; i++) { const bx = ((t / 45 + i * 13) % 460) - 60, by = 30 + i * 4 + Math.sin(t / 500 + i) * 2, w = Math.sin(t / 120 + i) > 0 ? 1 : 0;
    p.R(bx, by + w, 2, 1, '#2b2b3a'); p.R(bx + 2, by + 1 - w, 1, 1, '#2b2b3a'); p.R(bx + 3, by + w, 2, 1, '#2b2b3a'); }
}
function roofSmoke(p, t, x, y) {
  if (reduceMotion) return;
  for (let k = 0; k < 6; k++) { const ph = ((t / 2400) + k / 6) % 1; p.g.globalAlpha = 0.4 * (1 - ph); p.disc(Math.round(x + Math.sin(t / 600 + k) * 3 + ph * 10), Math.round(y - ph * 26), Math.round(2 + ph * 4), Math.round(2 + ph * 3), '#eef0f6'); }
  p.g.globalAlpha = 1;
}

/* ========================= TRANH PIXEL BÀI 22 ========================= */
function clouds(p, t, ys, speed = 120) {
  const { disc } = p;
  ys.forEach((y, i) => { const cx = ((i * 113 + t / speed) % 420) - 50; disc(cx, y, 18, 5, '#ffffff'); disc(cx + 12, y - 4, 11, 5, '#ffffff'); disc(cx - 12, y - 1, 9, 4, '#eef3fa'); });
}
const GY = 146, FLOOR = 106;   // mặt đất, sàn nhà (cột cao ~40px ≈ 2-3 m)
/* Núi xa nhiều lớp + ruộng bậc thang */
function hills(p, t) {
  const { R } = p;
  [[70, 22, '#8fb0c8', 0.018, 0], [88, 18, '#6d9a86', 0.026, 2], [108, 14, '#5a8a52', 0.03, 4]].forEach(([base, amp, c, f, ph]) => {
    for (let x = 0; x < W; x++) { const y = Math.round(base - amp * Math.abs(Math.sin(x * f + ph))); R(x, y, 1, H - y, c); }
  });
  for (let k = 0; k < 5; k++) { const y = 112 + k * 6; R(0, y, 90 - k * 8, 2, '#7db35a'); R(0, y + 2, 90 - k * 8, 1, '#4f7a3a'); }   // ruộng bậc thang
}
function bananaTree(p, x, y) {
  const { R, line } = p;
  R(x, y - 22, 3, 22, '#7a8a3a');
  [[-14, -30], [14, -30], [-12, -18], [12, -18], [0, -36]].forEach(([dx, dy]) => { line(x + 1, y - 22, x + 1 + dx, y + dy, '#3f8a30'); line(x + 1, y - 21, x + 1 + dx, y + dy + 2, '#5aa83f'); });
}
function bambooClump(p, x, y) {
  const { R, P } = p;
  for (let k = 0; k < 5; k++) { const bx = x + k * 3, h = 40 + (k % 3) * 8; R(bx, y - h, 2, h, k % 2 ? '#6aa84f' : '#4f8a3a'); for (let yy = y - h + 6; yy < y; yy += 7) P(bx, yy, '#2f5a22'); P(bx + 2, y - h + 2, '#7dc35a'); P(bx - 1, y - h + 4, '#7dc35a'); }
}
/* Nhà sàn nhìn ngang: x0 = mép trái thân nhà, cột chống, vách tre đan, mái lá dốc, cầu thang 9 bậc bên trái */
function stiltHouse(p, x0, t, smoke = true) {
  const { R, P, g } = p, w = 112;
  for (let k = 0; k < 6; k++) { const px = x0 + 4 + k * 20; R(px, FLOOR, 4, GY - FLOOR, '#5a3a22'); R(px, FLOOR, 1, GY - FLOOR, '#7a5232'); R(px - 1, GY - 2, 6, 2, '#8a8a80'); }   // cột + đá kê chân cột
  R(x0 - 4, FLOOR - 3, w + 8, 4, '#6b4423');                                                                    // sàn
  R(x0, FLOOR - 26, w, 23, '#c9a46a'); for (let y = FLOOR - 26; y < FLOOR - 3; y += 3) for (let x = x0 + ((y / 3) % 2) * 3; x < x0 + w; x += 6) R(x, y, 3, 2, '#b08a52');   // vách tre đan
  R(x0 + 44, FLOOR - 22, 16, 19, '#4a2e1a'); R(x0 + 14, FLOOR - 20, 12, 8, '#3a2a1a'); R(x0 + 82, FLOOR - 20, 12, 8, '#3a2a1a');
  for (let k = 0; k < 34; k++) { const y = FLOOR - 26 - k, half = Math.round(w / 2 + 14 - k * 1.55); R(x0 + w / 2 - half, y, half * 2, 1, k % 4 === 0 ? '#9a7a30' : (k % 2 ? '#c9a24a' : '#b8913a')); }   // mái lá
  R(x0 + w / 2 - 20, FLOOR - 61, 40, 2, '#7a5a22'); R(x0 + w / 2 - 22, FLOOR - 63, 3, 4, '#6b4423'); R(x0 + w / 2 + 19, FLOOR - 63, 3, 4, '#6b4423');
  // cầu thang 9 bậc
  const sx = x0 - 34, steps = 9;
  for (let i = 0; i <= steps; i++) { const fx = sx + i * 34 / steps, fy = GY - i * (GY - FLOOR) / steps; R(fx, fy - 1, 7, 2, '#8a5a2a'); }
  p.line(sx, GY, x0, FLOOR, '#5a3a22'); p.line(sx + 6, GY, x0 + 6, FLOOR, '#5a3a22');
  if (smoke && !reduceMotion) { g.globalAlpha = 0.45; for (let k = 0; k < 4; k++) { const ph = ((t / 1300) + k / 4) % 1; p.disc(x0 + w / 2 + Math.sin(t / 500 + k) * 4, FLOOR - 64 - ph * 36, 3 + ph * 5, 2 + ph * 4, '#ffffff'); } g.globalAlpha = 1; }
}
const STAIR = x0 => ({ x: x0 - 34, w: 34 });
function drawHighlandFallback(p, t) {
  const { R, g } = p;
  p.sky(0, 100, '#78b4e8', '#e4f2fb'); clouds(p, t, [14, 30, 22, 40], 140);
  hills(p, t);
  R(0, GY, W, H - GY, '#7a9a4a'); g.fillStyle = p.dither('#7a9a4a', '#6a8a3e'); g.fillRect(0, GY, W, 3);
  R(0, GY + 8, W, 26, '#a07a4a'); for (let x = 0; x < W; x += 9) R(x, GY + 10 + (x % 3), 4, 1, '#8a6a3e');   // sân đất
  bambooClump(p, 18, GY); bananaTree(p, 286, GY); bananaTree(p, 300, GY + 2);
  stiltHouse(p, 140, t);
}
function highland(p, t, imgs) {
  if (imgs.stiltHouseBg) { cover(p.g, imgs.stiltHouseBg, 0, 0, W, H); if (isDef(imgs, 'stiltHouseBg')) roofSmoke(p, t, ...HL.smoke); birds(p, t); }
  else drawHighlandFallback(p, t);
}
/* Vật liệu: gỗ, tre, lá + cầu thang nhỏ (tâm cx, đáy by) */
function drawMaterialsFallback(p, cx, by) {
  const { R, P, disc } = p;
  // gỗ
  [[cx - 74, by - 6], [cx - 62, by - 6], [cx - 68, by - 16]].forEach(([x, y]) => { R(x - 16, y - 5, 16, 10, '#8a5a2a'); disc(x, y, 6, 5, '#c9935a'); disc(x, y, 3, 2, '#a06a3a'); P(x, y, '#7a4a22'); });
  // tre
  for (let k = 0; k < 7; k++) { const x = cx - 32 + k * 4; R(x, by - 44, 3, 44, k % 2 ? '#7dbf4a' : '#5a9a3a'); for (let y = by - 40; y < by; y += 8) R(x, y, 3, 1, '#2f5a22'); }
  R(cx - 34, by - 30, 30, 3, '#c9a24a'); R(cx - 34, by - 12, 30, 3, '#c9a24a');                                  // dây buộc
  // lá
  for (let k = 0; k < 6; k++) { const x = cx + 10 + k * 6, y = by - 6 - (k % 2) * 4; disc(x, y - 10, 5, 12, k % 2 ? '#c9a24a' : '#6aa84f'); R(x, y - 20, 1, 22, '#3f6a2a'); }
  // cầu thang nhỏ
  const sx = cx + 54; p.line(sx, by, sx + 22, by - 42, '#6b4423'); p.line(sx + 8, by, sx + 30, by - 42, '#6b4423'); for (let i = 1; i < 9; i++) R(sx + i * 22 / 9, by - i * 42 / 9, 9, 2, '#8a5a2a');
}
function materials(p, imgs, cx, by, maxW = 200, maxH = 70) { if (imgs.materialsSprite) contain(p.g, imgs.materialsSprite, cx, by, maxW, maxH); else drawMaterialsFallback(p, cx, by); }
/* Người leo cầu thang (nhìn ngang) */
function drawClimber(p, x, by, t, moving) {
  const { R, disc } = p, ph = moving && !reduceMotion ? Math.floor(t / 150) % 2 : 0, y = by - 22;
  R(x - 2, y + 14, 2, 8 - ph, '#2a2a3a'); R(x + 1, y + 14, 2, 7 + ph, '#2a2a3a');
  R(x - 4, y + 5, 9, 10, '#2a3a6a'); R(x - 4, y + 12, 9, 2, '#c9a227'); R(x + 4, y + 6 + ph, 2, 6, '#2a3a6a');
  disc(x, y, 4, 4, '#e8b88a'); R(x - 4, y - 5, 9, 3, '#1a1a2a'); R(x + 1, y - 1, 1, 1, '#1a1a1a');
}
/* Lợn rừng đi lại dưới đất (thú hoang) */
function drawBoar(p, x, y, dir, t) {
  const { R, P } = p, leg = reduceMotion ? 0 : Math.floor(t / 180) % 2;
  R(x - 8, y - 9, 16, 7, '#4a3a2e'); R(x - 6, y - 11, 10, 2, '#3a2a20'); for (let k = 0; k < 4; k++) P(x - 6 + k * 3, y - 12, '#2a1a10');
  const hx = dir > 0 ? x + 8 : x - 13; R(hx, y - 8, 5, 5, '#4a3a2e'); P(dir > 0 ? hx + 5 : hx - 1, y - 5, '#e8d8b0'); P(dir > 0 ? hx + 2 : hx + 2, y - 7, '#ffffff');
  R(x - 6, y - 2, 2, 2 + leg, '#2a1a10'); R(x + 4, y - 2, 2, 3 - leg, '#2a1a10');
}
/* Gian bếp: vách tre, sàn tre, bếp lửa giữa nhà, gác bếp treo ngô, nồi treo, ánh lửa ấm */
function drawKitchenFallback(p, t) {
  const { R, P, disc, g } = p;
  R(0, 0, W, 120, '#6b4a2a'); for (let y = 0; y < 120; y += 4) for (let x = ((y / 4) % 2) * 4; x < W; x += 8) R(x, y, 4, 3, '#7a5632');
  R(0, 0, W, 10, '#3a2614'); for (let x = 0; x < W; x += 40) R(x, 0, 6, 120, '#4a3018');
  R(0, 120, W, 60, '#a07a4a'); for (let x = 0; x < W; x += 5) R(x, 120, 1, 60, '#8a6a3e');                        // sàn tre
  R(196, 24, 46, 36, '#4a3a2a'); R(200, 28, 38, 28, '#3a5a8a');                                                     // cửa sổ
  // gác bếp
  R(110, 34, 100, 4, '#3a2614'); R(112, 38, 2, 40, '#3a2614'); R(206, 38, 2, 40, '#3a2614');
  for (let k = 0; k < 6; k++) { R(122 + k * 14, 38, 6, 12, '#e8b83a'); R(123 + k * 14, 36, 4, 2, '#7a8a3a'); }      // bắp ngô phơi
  R(160, 38, 1, 30, '#222'); disc(160, 74, 10, 7, '#2a2a2a'); R(150, 68, 20, 3, '#3a3a3a');                         // nồi treo
  // khung bếp + tro + 3 hòn kê
  R(124, 120, 72, 22, '#5a3a1a'); R(128, 123, 64, 16, '#8a7a6a'); [[142, 126], [160, 128], [178, 126]].forEach(([x, y]) => disc(x, y + 4, 4, 3, '#4a4a48'));
  const f = reduceMotion ? 0 : t / 90;
  for (let k = 0; k < 9; k++) { const fx = 146 + k * 3.5, fh = 10 + Math.round(Math.abs(Math.sin(f + k * 1.7)) * 12); R(fx, 128 - fh, 3, fh, k % 3 ? '#f08a24' : '#ffd166'); R(fx + 1, 128 - fh * 0.6, 1, fh * 0.6, '#fff3b0'); }
  for (let k = 0; k < 5; k++) { const ph = ((t / 700) + k / 5) % 1; if (!reduceMotion) P(150 + k * 6 + Math.sin(t / 200 + k) * 3, 112 - ph * 40, '#ffd166'); }   // tàn lửa
  g.globalAlpha = 0.14 + (reduceMotion ? 0 : Math.sin(t / 130) * 0.03); disc(160, 120, 90, 50, '#ffb347'); g.globalAlpha = 1;
  // người ngồi quanh bếp (bóng)
  [[110, 1], [212, -1], [92, 1]].forEach(([x], i) => { disc(x, 122, 6, 6, '#3a2414'); R(x - 7, 128, 14, 12, i === 1 ? '#5a2a3a' : '#2a3a4a'); });
}
function kitchen(p, t, imgs) {
  if (imgs.kitchenFireBg) {
    const { g, R, disc } = p;
    cover(g, imgs.kitchenFireBg, 0, 0, W, H);
    const f = reduceMotion ? 0.5 : (Math.sin(t / 90) + Math.sin(t / 37) + 2) / 4;   // lửa bập bùng
    glow(g, 160, 132, 110, 60, '255,170,70', 0.22 + f * 0.14); glow(g, 160, 128, 26, 16, '255,215,110', 0.35 + f * 0.25);
    if (!reduceMotion) for (let k = 0; k < 10; k++) { const ph = ((t / 900) + k / 10) % 1; g.globalAlpha = 1 - ph; R(154 + (k % 5) * 3 + Math.sin(t / 160 + k * 2) * 5, 130 - ph * 46, 1, 1 + (k % 2), k % 3 ? '#ffd166' : '#ff7b2e'); } // tàn lửa bay lên
    g.globalAlpha = 1;
    if (isDef(imgs, 'kitchenFireBg')) { // cả nhà ngồi quanh bếp: bà, em bé; Mai đứng tiếp khách
      if (ready('grandma')) { g.globalAlpha = 0.25; disc(86, 165, 16, 2, '#000'); g.globalAlpha = 1; contain(g, SPR.grandma, 86, 166, 46, 44); }
      if (ready('boy')) { const b = reduceMotion ? 0 : Math.round(Math.abs(Math.sin(t / 700))); g.globalAlpha = 0.25; disc(236, 166, 12, 2, '#000'); g.globalAlpha = 1; contain(g, SPR.boy, 236, 167 - b, 36, 36); }
      if (ready('mai')) walkSprite(g, SPR.mai, MAI_RIG, 284, 176, 64, 64, t, 0, 0);
    }
  }
  else drawKitchenFallback(p, t);
}
/* Nhà Rông Tây Nguyên: mái cao vút hình lưỡi rìu, nhà sàn nhỏ xung quanh, cánh đồng bên trái, rừng núi bên phải */
function rongRoof(p, cx, color, stripe) {
  for (let y = 18; y <= 100; y++) { const half = Math.round(6 + 34 * Math.pow((y - 18) / 82, 1.25)); p.R(cx - half, y, half * 2, 1, (y % 5 === 0) ? stripe : color); }
}
function drawRongFallback(p, t, lit) {
  const { R, P, disc, g } = p;
  p.sky(0, 110, '#7fb8e6', '#f2e8d0'); clouds(p, t, [12, 26], 160);
  for (let x = 200; x < W; x++) { const y = Math.round(78 - 22 * Math.abs(Math.sin(x * 0.03))); R(x, y, 1, 130 - y, '#4f7a4a'); }       // núi rừng bên phải
  for (let k = 0; k < 14; k++) disc(214 + k * 8, 98 + (k % 3) * 4, 6, 6, '#2f6a32');
  R(0, 104, 110, 30, '#8cc25a'); for (let y = 106; y < 134; y += 4) R(0, y, 110, 1, '#6aa83f');                                       // cánh đồng
  R(0, 130, W, 50, '#a8553a'); g.fillStyle = p.dither('#a8553a', '#984a32'); g.fillRect(0, 130, W, 3);                                 // đất đỏ bazan
  // nhà sàn nhỏ hai bên
  [[44, 0.6], [252, 0.6]].forEach(([x]) => { for (let k = 0; k < 3; k++) R(x + k * 12, 116, 2, 16, '#5a3a22'); R(x - 4, 102, 34, 14, '#c9a46a'); for (let k = 0; k < 12; k++) R(x + 13 - (20 - k * 1.6), 101 - k, (20 - k * 1.6) * 2, 1, k % 2 ? '#c9a24a' : '#b8913a'); });
  // nhà Rông
  for (let k = 0; k < 6; k++) R(128 + k * 12, 112, 4, 20, '#4a2e1a');
  R(122, 98, 76, 15, '#8a5a2a'); for (let x = 124; x < 196; x += 6) R(x, 100, 3, 11, '#a06a3a');
  if (lit && !reduceMotion) { g.globalAlpha = 0.35 + Math.sin(t / 220) * 0.15; disc(160, 60, 52, 50, '#ffe680'); g.globalAlpha = 1; }
  rongRoof(p, 160, '#b8913a', '#8a6a22');
  for (let y = 30; y < 96; y += 12) for (let x = -1; x <= 1; x += 2) { const half = Math.round(6 + 34 * Math.pow((y - 18) / 82, 1.25)); R(160 + x * (half - 8) - 2, y, 4, 4, '#6b2a1a'); }   // hoa văn
  R(158, 8, 4, 10, '#5a3a22'); R(152, 6, 4, 3, '#5a3a22'); R(164, 6, 4, 3, '#5a3a22');
  R(146, 132, 28, 3, '#8a5a2a'); for (let i = 0; i < 7; i++) R(150, 113 + i * 3, 20, 1, '#8a5a2a');                                   // cầu thang
  if (lit && !reduceMotion) for (let k = 0; k < 6; k++) { const a = t / 400 + k; P(160 + Math.round(Math.cos(a) * 44), 60 + Math.round(Math.sin(a) * 40), '#ffffff'); }
}
function rongVillage(p, t, imgs, lit) {
  if (imgs.rongHouseBg) {
    cover(p.g, imgs.rongHouseBg, 0, 0, W, H);
    const cx = isDef(imgs, 'rongHouseBg') ? 182 : 160;
    if (lit && !reduceMotion) {
      glow(p.g, cx, 64, 80, 70, '255,232,128', 0.32 + Math.sin(t / 220) * 0.12);
      for (let k = 0; k < 10; k++) { const a = t / 500 + k * 0.63, rr = 46 + Math.sin(t / 300 + k) * 6; p.R(cx + Math.round(Math.cos(a) * rr), 60 + Math.round(Math.sin(a) * rr * 0.9), 2, 2, k % 2 ? '#ffffff' : '#ffe680'); } // lấp lánh quanh mái
    }
    birds(p, t);
    if (isDef(imgs, 'rongHouseBg') && ready('mai')) walkSprite(p.g, SPR.mai, MAI_RIG, 64, 168, 40, 40, t, 0, 0);
  } else drawRongFallback(p, t, lit);
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  popular: { who: 'Stilt houses · Nhà sàn', v: 'v1', en: '[Stilt houses] are popular among different [ethnic minority groups], from the Thai in the Northern Highlands to the Khmer in the Mekong Delta.', vi: '[Nhà sàn] phổ biến ở nhiều [dân tộc thiểu số], từ người Thái ở vùng núi phía Bắc đến người Khmer ở đồng bằng sông Cửu Long.' },
  culture: { who: 'Stilt houses · Nhà sàn', v: 'v2', en: 'The houses come in different sizes and styles, and show the [traditional culture] of their owners.', vi: 'Những ngôi nhà có nhiều kích cỡ, kiểu dáng khác nhau và thể hiện [văn hóa truyền thống] của chủ nhà.' },
  ask: { who: 'Vật liệu', v: 'n1', en: 'What are stilt houses made from? Choose the right materials!', vi: 'Nhà sàn được làm từ gì? Chọn đúng nhóm vật liệu nhé!' },
  nope: { who: 'Gợi ý', v: 'n2', en: 'No! Stilt houses are made from [natural materials].', vi: 'Không đúng! Nhà sàn được làm từ [vật liệu tự nhiên].' },
  made: { who: 'Stilt houses · Nhà sàn', v: 'v3', en: 'Stilt houses are made from [natural materials] like [wood], [bamboo], and [leaves].', vi: 'Nhà sàn được làm từ [vật liệu tự nhiên] như [gỗ], [tre] và [lá].' },
  posts: { who: 'Stilt houses · Nhà sàn', v: 'v4', en: 'They stand on [strong posts], about [two or three metres] above the ground. This allows them to keep people safe from [wild animals].', vi: 'Nhà dựng trên [những cây cột chắc chắn], cao khoảng [2 đến 3 mét] so với mặt đất. Nhờ vậy, mọi người được an toàn trước [thú hoang].' },
  steps: { who: 'Stilt houses · Nhà sàn', v: 'v5', en: 'People climb a [seven- or nine-step] [staircase] to enter the house.', vi: 'Mọi người leo [cầu thang] [7 hoặc 9 bậc] để vào nhà.' },
  climb: { who: 'Leo cầu thang', v: 'n3', en: 'Hold the button to climb the [staircase]!', vi: 'Nhấn giữ nút để leo [cầu thang]!' },
  kitchen: { who: 'Gian bếp', v: 'v6', en: 'The [most important place] in the house is the [kitchen].', vi: '[Nơi quan trọng nhất] trong nhà là [gian bếp].' },
  fire: { who: 'Gian bếp', v: 'v7', en: 'It has an [open fire] in the middle of the house. It is the place for [family gatherings] and [receiving guests].', vi: 'Bếp có [ngọn lửa] ở giữa nhà. Đó là nơi [sum họp gia đình] và [tiếp khách].' },
  where: { who: 'Hướng nhà', v: 'n4', en: 'What do the stilt houses of the Tay and Nung usually overlook? Choose the right answer!', vi: 'Nhà sàn của người Tày và Nùng thường nhìn ra đâu? Chọn đúng đáp án nhé!' },
  ocean: { who: 'Gợi ý', v: 'n5', en: 'Not the [ocean]! Try again.', vi: 'Không phải [biển]! Thử lại nhé.' },
  field: { who: 'Hướng nhà', v: 'v8', en: 'The stilt houses of the [Tay] and [Nung] usually [overlook a field].', vi: 'Nhà sàn của người [Tày] và [Nùng] thường [nhìn ra cánh đồng].' },
  thai: { who: 'Hướng nhà', v: 'v9', en: 'The stilt houses of the [Thai], however, [face mountains or a forest].', vi: 'Còn nhà sàn của người [Thái] lại [hướng ra núi hoặc rừng].' },
  press: { who: 'Nhà Rông', v: 'n6', en: 'Press the button to unlock the [Rong house]!', vi: 'Bấm nút để mở khóa [nhà Rông]!' },
  rong: { who: 'Nhà Rông', v: 'v10', en: 'The [Bahnar] and [Ede] have a [communal house] (called a [Rong house]) as the [heart of their village].', vi: 'Người [Ba Na] và [Ê Đê] có một [ngôi nhà chung] (gọi là [nhà Rông]), là [trái tim của buôn làng].' },
  tallest: { who: 'Nhà Rông', v: 'v11', en: 'These communal houses are the [largest and tallest] ones in the village.', vi: 'Những ngôi nhà chung này [lớn nhất và cao nhất] trong làng.' },
  finish: { who: 'Tổng kết', v: 'v2', en: 'The houses come in different sizes and styles, and show the [traditional culture] of their owners.', vi: 'Những ngôi nhà có nhiều kích cỡ, kiểu dáng khác nhau và thể hiện [văn hóa truyền thống] của chủ nhà.' }
};
const POINTS = [
  { icon: '🌿', en: 'Natural Materials', vi: 'gỗ, tre, lá' },
  { icon: '🪜', en: '2–3m Posts & 7–9 Steps', vi: 'cột cao 2–3 mét, cầu thang 7 hoặc 9 bậc' },
  { icon: '🔥', en: 'Open Fire Kitchen', vi: 'bếp lửa giữa nhà: sum họp, tiếp khách' },
  { icon: '🏛️', en: 'Rong House', vi: 'nhà Rông: trái tim buôn làng Ba Na, Ê Đê' }
];
const NSTEPS = 9;
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', picked: false, climb: 0, holding: false, lit: false, shake: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.popular);
  const [picked, setPicked] = useState(false);
  const [wrongMat, setWrongMat] = useState(false);
  const [step, setStep] = useState(0);
  const [field, setField] = useState(false);
  const [wrongSea, setWrongSea] = useState(false);
  const [lit, setLit] = useState(false);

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
    if (scene === 'title') chain([SUBS.popular, SUBS.culture]);
    if (scene === 'build') { g.picked = false; g.climb = 0; g.holding = false; setPicked(false); setWrongMat(false); setStep(0); say(SUBS.ask); }
    if (scene === 'kitchen') chain([SUBS.kitchen, SUBS.fire]);
    if (scene === 'rong') { g.lit = false; setField(false); setWrongSea(false); setLit(false); say(SUBS.where); }
    if (scene === 'finish') { say(SUBS.finish); saveProgress({ story: 1 }); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(KX, 0, 0, KX, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastStep = 0, crk = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.imageSmoothingEnabled = false;
      if (g.scene === 'build' && g.holding && g.climb < 1) {
        g.climb = Math.min(1, g.climb + dt / 4500);
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.climb);
        const s = g.climb >= 1 ? NSTEPS : Math.floor(g.climb * NSTEPS);
        if (s > lastStep) { lastStep = s; setStep(s); Sound.play('woodStep'); }
        if (g.climb >= 1) { g.holding = false; Sound.play('done'); clearLater(); later(700, () => go('kitchen')); }
      }
      if (g.scene === 'build' && g.climb === 0) lastStep = 0;
      if (g.scene === 'kitchen') { crk -= dt; if (crk < 0) { crk = 350 + Math.random() * 700; Sound.play('crackle'); } }
      if (g.drawn !== g.scene) { g.drawn = g.scene; g.st = now; }
      if (g.scene === 'title') {
        highland(p, now, I);
        if (isDef(I, 'stiltHouseBg')) maiWalk(p, now, g.st, [-20, 172], [52, 168], 38);
      } else if (g.scene === 'build') {
        const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
        ctx.save(); ctx.translate(sh, 0);
        highland(p, now, I);
        if (!g.picked) { ctx.fillStyle = 'rgba(10,8,25,.55)'; ctx.fillRect(0, 0, W, H); materials(p, I, 160, 150, 230, 96); }
        else {
          if (!I.stiltHouseBg) {
            const bx = 198 + Math.round(Math.sin(now / 1400) * 40); drawBoar(p, bx, GY, Math.cos(now / 1400) >= 0 ? 1 : -1, now);   // thú hoang dưới sàn
            p.R(262, FLOOR, 1, GY - FLOOR, '#ffe680'); p.R(259, FLOOR, 7, 1, '#ffe680'); p.R(259, GY - 1, 7, 1, '#ffe680');            // thước đo 2-3 m
            const st = STAIR(140), k = Math.min(NSTEPS, Math.floor(g.climb * NSTEPS + 0.0001)), fx = st.x + 2 + k * st.w / NSTEPS, fy = GY - k * (GY - FLOOR) / NSTEPS;
            drawClimber(p, Math.round(fx), Math.round(fy), now, g.holding);
          } else if (isDef(I, 'stiltHouseBg')) {
            // lợn rừng (thú hoang) đi qua lại dưới gầm sàn — nhà sàn cao nên người ở trên an toàn
            if (ready('boar')) { const u = (Math.sin(now / 2200) + 1) / 2, dir = Math.cos(now / 2200) >= 0, bx = HL.under[0] + u * (HL.under[1] - HL.under[0]), step = reduceMotion ? 0 : Math.round(Math.abs(Math.sin(now / 140)));
              ctx.globalAlpha = 0.3; p.disc(Math.round(bx), HL.postBy, 12, 1, '#000'); ctx.globalAlpha = 1; contain(ctx, SPR.boar, bx, HL.postBy + 1 - step, 30, 20, !dir); }
            const R0 = HL.ruler; p.R(R0, HL.stairTop[1], 1, HL.postBy - HL.stairTop[1], '#ffe680'); p.R(R0 - 3, HL.stairTop[1], 7, 1, '#ffe680'); p.R(R0 - 3, HL.postBy - 1, 7, 1, '#ffe680'); // thước đo 2-3 m
            // Mai leo cầu thang: mỗi bậc nhấc người lên rồi đặt chân (khớp với số bậc)
            if (ready('mai')) {
              const c = g.climb * NSTEPS, k = Math.min(NSTEPS, Math.floor(c + 0.0001)), fr = g.holding && k < NSTEPS ? c - k : 0;
              const [bx0, by0] = HL.stairBot, [bx1, by1] = HL.stairTop, u = (k + fr) / NSTEPS;
              const x = bx0 + (bx1 - bx0) * u, by = by0 + (by1 - by0) * u - Math.sin(fr * Math.PI) * 2;
              walkSprite(ctx, SPR.mai, MAI_RIG, x, by, 38, 38, now, (k + fr) * Math.PI, g.holding ? 1 : 0);
            }
          } else { const st = STAIR(140), k = Math.min(NSTEPS, Math.floor(g.climb * NSTEPS + 0.0001)); drawClimber(p, Math.round(st.x + 2 + k * st.w / NSTEPS), Math.round(GY - k * (GY - FLOOR) / NSTEPS), now, g.holding); }
        }
        ctx.restore();
      } else if (g.scene === 'kitchen') {
        kitchen(p, now, I);
      } else if (g.scene === 'rong') {
        const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
        ctx.save(); ctx.translate(sh, 0); rongVillage(p, now, I, g.lit); ctx.restore();
      } else if (g.scene === 'finish') {
        highland(p, now, I); ctx.fillStyle = 'rgba(10,8,25,.5)'; ctx.fillRect(0, 0, W, H);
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
  const pickMat = k => {
    touch(); if (picked) return;
    clearLater();
    if (k === 'glass') { G.current.shake = performance.now(); setWrongMat(true); Sound.play('wrong'); say(SUBS.nope); return; }
    G.current.picked = true; setPicked(true); setWrongMat(false); Sound.play('correct'); later(400, () => Sound.play('sparkle'));
    chain([SUBS.made, SUBS.posts, SUBS.steps, SUBS.climb]);
  };
  const holdDown = e => {
    const g = G.current; if (g.climb >= 1) return; e.preventDefault();
    touch(); g.holding = true; Sound.play('woodStep');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const pickView = k => {
    touch(); if (field) return;
    clearLater();
    if (k === 'ocean') { G.current.shake = performance.now(); setWrongSea(true); Sound.play('wrong'); say(SUBS.ocean); return; }
    setField(true); setWrongSea(false); Sound.play('correct');
    chain([SUBS.field, SUBS.thai, SUBS.press]);
  };
  const unlock = () => {
    touch(); if (lit) return;
    clearLater(); G.current.lit = true; setLit(true); Sound.play('unlock'); later(600, () => Sound.play('done'));
    chain([SUBS.rong, SUBS.tallest]);
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none whitespace-nowrap';
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * KX} height={H * KX} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: nhà sàn của các dân tộc Việt Nam" />
        {scene === 'title' && <div className="absolute inset-x-[14%] top-[4%] bg-black/55 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(5.6vw, 42px)' }}>STILT HOUSES OF VIET NAM</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.8vw, 19px)' }}>Nhà sàn của các dân tộc Việt Nam</p>
        </div>}
        {scene === 'build' && picked && <p className={`${okTag} right-[2%] top-[4%] text-right`} data-posts style={{ fontSize: 'min(2.8vw, 19px)' }}>🪵 Strong posts (2–3m high)<br />→ Safe from wild animals!</p>}
        {scene === 'build' && picked && <p className={`${tag} left-[2%] top-[4%]`} data-step style={{ fontSize: 'min(3vw, 20px)' }}>🪜 Step {step}/{NSTEPS}</p>}
        {scene === 'kitchen' && <p className={`${okTag} inset-x-[6%] top-[5%] text-center`} data-fire style={{ fontSize: 'min(3vw, 21px)' }}>🔥 Most important place: Open fire<br />for family gatherings &amp; receiving guests</p>}
        {scene === 'rong' && field && <div className="absolute left-[2%] top-[4%] flex flex-col gap-1 pointer-events-none" data-views>
          <p className="font-pixel bg-[#fffbe8] text-slate-900 border-2 border-black px-1 leading-tight" style={{ fontSize: 'min(2.6vw, 18px)' }} data-field>🌾 Tay &amp; Nung → overlook a field ✓</p>
          <p className="font-pixel bg-[#fffbe8] text-slate-900 border-2 border-black px-1 leading-tight" style={{ fontSize: 'min(2.6vw, 18px)' }} data-thai>⛰️ Thai stilt houses → face mountains or a forest</p>
        </div>}
        {scene === 'rong' && !lit && <p className={`${tag} left-[57%] -translate-x-1/2 top-[22%]`} style={{ fontSize: 'min(4vw, 28px)' }}>🔒</p>}
        {scene === 'rong' && lit && <p className={`${okTag} right-[2%] top-[34%] text-center`} data-rong style={{ fontSize: 'min(2.8vw, 19px)' }}>🏛️ Heart of the village<br />Largest &amp; tallest!</p>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[5%] top-[8%] bg-[#fffbe8] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-3 py-2 pointer-events-none font-pixel" data-board>
            <p className="text-amber-800 text-center" style={{ fontSize: 'min(4.2vw, 30px)' }}>🏡 STILT HOUSES · 4 GOLDEN POINTS</p>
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
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => go('build'))}>🏡 EXPLORE HOUSE</button>}
          {scene === 'build' && !picked && <>
            <button className={plain} data-mat="natural" onClick={() => pickMat('natural')}>🌿 WOOD, BAMBOO &amp; LEAVES</button>
            <button className={`${plain} ${wrongMat ? 'ring-4 ring-rose-400' : ''}`} data-mat="glass" onClick={() => pickMat('glass')}>🏢 GLASS &amp; STEEL</button>
          </>}
          {scene === 'build' && picked && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để leo cầu thang">
              <span className="relative">🪜 HOLD TO CLIMB STAIRCASE (7-9 STEPS)</span>
            </button>)}
          {scene === 'kitchen' && <button className={gold} onClick={click(() => go('rong'))}>NEXT ▶</button>}
          {scene === 'rong' && !field && <>
            <button className={plain} data-view="field" onClick={() => pickView('field')}>🌾 OVERLOOK A FIELD</button>
            <button className={`${plain} ${wrongSea ? 'ring-4 ring-rose-400' : ''}`} data-view="ocean" onClick={() => pickView('ocean')}>🌊 FACE THE OCEAN</button>
          </>}
          {scene === 'rong' && field && !lit && <button className={gold} onClick={unlock}>🔓 UNLOCK RONG HOUSE (Bahnar &amp; Ede)</button>}
          {scene === 'rong' && lit && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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
              {assets[key] !== DEFAULT_ASSETS[key] && <button type="button" onClick={() => { setAssets(a => ({ ...a, [key]: DEFAULT_ASSETS[key] })); Sound.play('click'); }}
                className="mt-2 w-full min-h-[40px] font-pixel text-lg bg-slate-800 text-slate-200">{DEFAULT_ASSETS[key] ? '↺ Dùng lại ảnh mặc định' : '↺ Dùng lại tranh pixel'}</button>}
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


/* ========================= PHẦN 2: CHUYÊN GIA VĂN HÓA NHÀ SÀN ========================= */
// Nguyên văn 3 đoạn; tách câu s0..s12 (bằng chứng + đọc cả bài).
const SENTENCES = DECK ? DECK.sentences : [
  'Stilt houses are popular among different ethnic minority groups, from the Thai in the Northern Highlands to the Khmer in the Mekong Delta.',
  'The houses come in different sizes and styles, and show the traditional culture of their owners.',
  'Stilt houses are made from natural materials like wood, bamboo, and leaves.',
  'They stand on strong posts, about two or three metres above the ground.',
  'This allows them to keep people safe from wild animals.',
  'People climb a seven- or nine-step staircase to enter the house.',
  'The most important place in the house is the kitchen.',
  'It has an open fire in the middle of the house.',
  'It is the place for family gatherings and receiving guests.',
  'The stilt houses of the Tay and Nung usually overlook a field.',
  'The stilt houses of the Thai, however, face mountains or a forest.',
  'The Bahnar and Ede have a communal house (called a Rong house) as the heart of their village.',
  'These communal houses are the largest and tallest ones in the village.'
];
const PARAS = [[0, 1], [2, 3, 4, 5, 6, 7, 8], [9, 10, 11, 12]];
const VOCAB = DECK ? DECK.vocab : {
  'stilt houses': { type: 'n. phr.', vi: 'những ngôi nhà sàn' },
  'ethnic minority groups': { type: 'n. phr.', vi: 'các nhóm dân tộc thiểu số' },
  'natural materials': { type: 'n. phr.', vi: 'vật liệu tự nhiên' },
  'strong posts': { type: 'n. phr.', vi: 'những cây cột chắc chắn' },
  'wild animals': { type: 'n. phr.', vi: 'thú hoang, thú dữ' },
  'staircase': { type: 'n.', vi: 'cầu thang' },
  'open fire': { type: 'n. phr.', vi: 'bếp lửa (ngọn lửa để trần)' },
  'family gatherings': { type: 'n. phr.', vi: 'những buổi sum họp gia đình' },
  'overlook': { type: 'v.', vi: 'nhìn ra, hướng ra (từ trên cao)' },
  'communal house': { type: 'n. phr.', vi: 'nhà chung của làng (như nhà Rông, nhà văn hóa)' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(Stilt houses|stilt houses|ethnic minority groups|natural materials|strong posts|wild animals|staircase|open fire|family gatherings|overlook|communal house)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'The stilt houses of the Thai face the ocean.', answer: 'False', ev: 10,
    explain: 'Sai. Nhà sàn của người Thái **hướng ra núi hoặc rừng** (face mountains or a forest), không phải biển.' },
  { type: 'tf', q: 'The kitchen is the most important place in a stilt house.', answer: 'True', ev: 6,
    explain: 'Đúng. **Nơi quan trọng nhất** trong nhà là **gian bếp**, có **bếp lửa** (open fire) ở giữa nhà.' },
  { type: 'gap', q: 'People climb a seven- or ____-step staircase to enter the house.', options: ['nine', 'five', 'three', 'twelve'], answer: 'nine', ev: 5,
    explain: 'Mọi người leo **cầu thang** (staircase) **7 hoặc 9 bậc** để vào nhà.' },
  { type: 'gap', q: 'The stilt houses of the Tay and Nung usually ____ a field.', options: ['overlook', 'face away from', 'stand in', 'sell'], answer: 'overlook', ev: 9,
    explain: 'Nhà sàn của người **Tày** và **Nùng** thường **nhìn ra** (overlook) một cánh đồng.' },
  { type: 'mc', q: 'Why do stilt houses stand on posts two or three metres above the ground?', options: ['To keep people safe from wild animals', 'To make the kitchen bigger', 'To receive more guests', 'To overlook the ocean'], answer: 'To keep people safe from wild animals', ev: 4,
    explain: '**Những cây cột chắc chắn** cao 2–3 mét giúp mọi người **an toàn trước thú hoang** (wild animals).' },
  { type: 'mc', q: 'Which groups have a Rong house as the heart of their village?', options: ['The Bahnar and Ede', 'The Tay and Nung', 'The Thai', 'The Khmer'], answer: 'The Bahnar and Ede', ev: 11,
    explain: 'Người **Ba Na** (Bahnar) và **Ê Đê** (Ede) có **nhà chung** (communal house) gọi là **nhà Rông**, là trái tim của buôn làng.' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "Stilt houses are made from natural materials.", answer: "True", ev: 2,
    explain: "Đúng. Nhà sàn làm từ **vật liệu tự nhiên** (natural materials): gỗ, tre, lá." },
  { type: 'tf', q: "All stilt houses have the same size and style.", answer: "False", ev: 1,
    explain: "Sai. Nhà sàn có **nhiều kích cỡ và kiểu khác nhau** (different sizes and styles)." },
  { type: 'tf', q: "There is an open fire in the middle of the house.", answer: "True", ev: 7,
    explain: "Đúng. Bếp có **bếp lửa** (an open fire) ở giữa nhà." },
  { type: 'tf', q: "Rong houses are the smallest houses in the village.", answer: "False", ev: 12,
    explain: "Sai. Nhà Rông là ngôi nhà **lớn nhất và cao nhất** (the largest and tallest) trong làng." },
  { type: 'gap', q: "Stilt houses are made from wood, ____, and leaves.", options: ["bamboo", "plastic", "glass", "metal"], answer: "bamboo", ev: 2,
    explain: "**Bamboo** = **tre**." },
  { type: 'gap', q: "They stand on strong ____, about two or three metres above the ground.", options: ["posts", "boats", "walls", "wheels"], answer: "posts", ev: 3,
    explain: "**Posts** = **cột nhà**." },
  { type: 'gap', q: "The stilt houses of the Thai face ____ or a forest.", options: ["mountains", "beaches", "streets", "markets"], answer: "mountains", ev: 10,
    explain: "Nhà sàn của người Thái hướng ra **núi** (mountains) hoặc rừng." },
  { type: 'gap', q: "People climb a ____ to enter the house.", options: ["staircase", "tree", "rope", "hill"], answer: "staircase", ev: 5,
    explain: "**Staircase** = **cầu thang**." },
  { type: 'mc', q: "What do people use the kitchen for?", options: ["Family gatherings and receiving guests", "Keeping wild animals", "Selling food to visitors", "Growing vegetables"], answer: "Family gatherings and receiving guests", ev: 8,
    explain: "Bếp là nơi **sum họp gia đình và tiếp khách**." },
  { type: 'mc', q: "What do stilt houses show?", options: ["The traditional culture of their owners", "The age of the village", "The price of wood", "The number of guests"], answer: "The traditional culture of their owners", ev: 1,
    explain: "Nhà sàn thể hiện **văn hoá truyền thống của chủ nhà**." },
  { type: 'mc', q: "What is a Rong house?", options: ["A communal house", "A small kitchen", "A house for animals", "A school on a hill"], answer: "A communal house", ev: 11,
    explain: "Nhà Rông là **nhà cộng đồng** (a communal house)." },
  { type: 'mc', q: "How high above the ground do stilt houses stand?", options: ["About two or three metres", "About seven or nine metres", "Less than one metre", "More than ten metres"], answer: "About two or three metres", ev: 3,
    explain: "Nhà sàn cao khoảng **2–3 mét** so với mặt đất." }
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
      <h3 className="font-pixel text-2xl px-3 py-1 border-b-4 border-slate-900 bg-sky-300 text-sky-950">🏡 STILT HOUSES</h3>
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
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · Stilt houses"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🏡 Chuyên gia văn hóa nhà sàn</h2>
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã trở thành chuyên gia văn hóa nhà sàn.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">STILT HOUSES</h1>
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
