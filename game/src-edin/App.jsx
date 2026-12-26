/* =====================================================================
   EDINBURGH - ROYAL CITY OF SCOTLAND — Bài 21, Lớp 9 · Unit 4 (Remembering the past) · Reading (Workbook)
   Phần 1: Intro canvas 320x180 (4 cảnh): lâu đài Edinburgh, mây trôi → giữ nút dạo Royal Mile (lâu đài → cung điện Holyroodhouse), mở rương kho báu
     → chọn tháng lễ hội Fringe (August / December) + bắn pháo hoa trên vườn Princes Street → bưu thiếp 4 điểm vàng.
     Giọng AI Kokoro: bài đọc bm_george (Anh-Anh), câu hướng dẫn af_heart; 1437 / Holyroodhouse viết lại cách đọc (tools/viet.py).
   Phần 2: Game bài học "Khám phá thủ đô Edinburgh" (Tailwind, 2 cột), nút Nghe cả bài.
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (5/12/2026, tools/gen-edin-img.py); lâu đài lúc chiều tối, 2 bạn du khách đi bộ,
     rương đóng, nghệ sĩ đường phố là ảnh riêng (SPR). Canvas vẽ gấp đôi (K = 2). Ô ảnh nào giáo viên xoá / tải lỗi thì vẫn dùng tranh pixel tự vẽ.
   Âm thanh retro tự tạo bằng Web Audio (kèn hoàng gia 8-bit, bước chân, mở rương...). Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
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
import IMG_CASTLE from './img/castle.webp';
import IMG_DUSK from './img/dusk.webp';
import IMG_MILE from './img/mile.webp';
import IMG_CHESTOPEN from './img/chestopen.png';
import IMG_EMBLEM from './img/emblem.png';
import IMG_CHEST from './img/chest.png';
import IMG_GIRL from './img/girl.png';
import IMG_BOY from './img/boy.png';
import IMG_PIPER from './img/piper.png';
import IMG_JUGGLER from './img/juggler.png';
import IMG_MIME from './img/mime.png';
import IMG_ACROBAT from './img/acrobat.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/castle.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  edinburghCastleBg: IMG_CASTLE,   // lâu đài Edinburgh trên đồi đá & vườn xanh Princes Street (16:9) — ảnh Gemini 16-bit 5/12/2026
  royalMileBg: IMG_MILE,           // con đường trung cổ Royal Mile nhìn ngang (lâu đài bên trái, cung điện Holyroodhouse bên phải)
  treasureSprite: IMG_CHESTOPEN,   // rương mở có vương miện & kho báu — PNG tách nền
  festivalSprite: IMG_EMBLEM       // biểu tượng lễ hội Fringe (2 mặt nạ) — PNG tách nền
};
/* Nhân vật & đồ vật Gemini dùng riêng trong game (không nằm trong modal ảnh) */
const SPR = {};
Object.entries({ dusk: IMG_DUSK, chest: IMG_CHEST, girl: IMG_GIRL, boy: IMG_BOY, piper: IMG_PIPER, juggler: IMG_JUGGLER, mime: IMG_MIME, acrobat: IMG_ACROBAT })
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  edinburghCastleBg: { name: 'Lâu đài Edinburgh & vườn xanh', hint: 'Ảnh ngang 16:9 (vd 640x360); chừa trời phía trên cho tiêu đề' },
  royalMileBg: { name: 'Con đường trung cổ Royal Mile', hint: 'Ảnh ngang 16:9 hoặc rộng hơn (game lia ngang khi đi bộ)' },
  treasureSprite: { name: 'Vương miện & kho báu (tách nền)', hint: 'PNG nền trong suốt' },
  festivalSprite: { name: 'Biểu tượng lễ hội Fringe (tách nền)', hint: 'PNG nền trong suốt, ảnh ngang' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-21';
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
function gulls(g, t, n = 3) {   // hải âu bay (Edinburgh ở bờ biển phía đông)
  if (reduceMotion) return;
  g.strokeStyle = '#2a2a3a'; g.lineWidth = 0.8;
  for (let i = 0; i < n; i++) {
    const x = (i * 113 + t / 45) % 360 - 20, y = 34 + i * 9 + Math.sin(t / 400 + i) * 3, f = Math.sin(t / 130 + i) * 2;
    g.beginPath(); g.moveTo(x - 4, y - f); g.quadraticCurveTo(x - 2, y - 2, x, y); g.quadraticCurveTo(x + 2, y - 2, x + 4, y - f); g.stroke();
  }
}

/* ========================= TRANH PIXEL BÀI 21 ========================= */
function clouds(p, t, ys, speed = 120) {
  const { disc } = p;
  ys.forEach((y, i) => { const cx = ((i * 113 + t / speed) % 420) - 50; disc(cx, y, 18, 5, '#ffffff'); disc(cx + 12, y - 4, 11, 5, '#ffffff'); disc(cx - 12, y - 1, 9, 4, '#eef3fa'); });
}
const SALTIRE = (p, x, y) => { const { R, line } = p; R(x, y, 10, 7, '#1f5fbf'); line(x, y, x + 9, y + 6, '#ffffff'); line(x + 9, y, x, y + 6, '#ffffff'); };
/* Dãy nhà phố mới (New Town) phía xa */
function newTown(p, y0, c1, c2, lit) {
  const { R, P } = p;
  for (let x = 196, i = 0; x < W; i++) {
    const w = 22 + Math.round(hash(i, 7) * 14), h = 18 + Math.round(hash(i, 8) * 14);
    R(x, y0 - h, w, h, i % 2 ? c1 : c2); R(x, y0 - h - 2, w, 2, '#5a5560');
    for (let yy = y0 - h + 4; yy < y0 - 3; yy += 6) for (let xx = x + 3; xx < x + w - 3; xx += 5) P(xx, yy, lit && hash(xx, yy) > 0.35 ? '#ffd76a' : '#3a3a48');
    x += w + 1;
  }
  R(262, y0 - 52, 6, 52, c1); for (let k = 0; k < 10; k++) R(265 - (10 - k) * 0.3, y0 - 52 - k * 2, (10 - k) * 0.6 + 1, 2, c1);   // tháp nhọn kiểu Gothic
}
/* Lâu đài Edinburgh trên đồi đá + vườn Princes Street. dusk = cảnh chiều tối (lễ hội) */
function drawCastleFallback(p, t, dusk) {
  const { R, P, disc, g } = p;
  if (dusk) { p.sky(0, 110, '#141238', '#6a3a6a'); for (let k = 0; k < 40; k++) P(hash(k, 1) * W, hash(k, 2) * 70, hash(k, 3) > 0.5 ? '#ffffff' : '#c8c8ff'); }
  else { p.sky(0, 110, '#7fb4e6', '#e6f1fb'); clouds(p, t, [12, 30, 20, 40], 150); }
  newTown(p, 118, dusk ? '#4a4258' : '#b9a98e', dusk ? '#3e3850' : '#a89a80', dusk);
  // đồi đá
  const rock = dusk ? ['#2e2a36', '#3c3644'] : ['#5a554e', '#6e675e'];
  for (let x = 14; x < 214; x++) { const top = Math.round(74 + 34 * Math.pow(Math.abs(x - 104) / 100, 1.6) + Math.sin(x / 5) * 2); R(x, top, 1, 130 - top, (x >> 2) % 2 ? rock[0] : rock[1]); }
  for (let k = 0; k < 30; k++) R(30 + hash(k, 4) * 170, 86 + hash(k, 5) * 40, 4, 1, dusk ? '#24202c' : '#4a463f');
  // lâu đài
  const st = dusk ? ['#5a5468', '#4a4458'] : ['#9a9488', '#857f74'];
  R(56, 58, 104, 22, st[0]); for (let x = 56; x < 160; x += 6) R(x, 55, 4, 3, st[0]);                          // tường thành có răng cưa
  R(70, 42, 34, 18, st[1]); for (let x = 70; x < 104; x += 5) R(x, 39, 3, 3, st[1]);                            // khối nhà chính
  R(120, 34, 18, 26, st[0]); for (let x = 120; x < 138; x += 5) R(x, 31, 3, 3, st[0]);                          // tháp
  R(128, 18, 1, 13, '#333'); SALTIRE(p, 129, 18);
  R(150, 46, 12, 14, st[1]); R(148, 44, 16, 3, '#6a6358');
  for (let x = 62; x < 156; x += 9) R(x, 64, 3, 5, dusk ? '#ffd76a' : '#3a3a48');
  for (let x = 74; x < 102; x += 7) R(x, 47, 3, 5, dusk ? '#ffd76a' : '#3a3a48');
  // vườn Princes Street
  R(0, 126, W, 54, dusk ? '#1f3a26' : '#4f9a3f'); g.fillStyle = p.dither(dusk ? '#1f3a26' : '#4f9a3f', dusk ? '#26462e' : '#5aa84a'); g.fillRect(0, 126, W, 4);
  R(0, 146, W, 5, dusk ? '#5a5048' : '#c9b48a');                                                                // lối đi
  [[20, 140], [70, 138], [150, 142], [214, 138], [292, 140]].forEach(([x, y], i) => { R(x - 1, y - 2, 3, 8, '#5a3a22'); disc(x, y - 8, 9, 7, dusk ? '#1c3a22' : '#2f7a30'); disc(x - 4, y - 11, 5, 4, dusk ? '#24482a' : '#3f9a3a'); });
  for (let k = 0; k < 26; k++) { const x = 8 + k * 12, y = 160 + (k % 3) * 5; P(x, y, ['#e63946', '#ffd166', '#f4a3c0', '#ffffff'][k % 4]); P(x + 1, y, '#2f7a30'); }   // luống hoa
  disc(110, 166, 10, 3, dusk ? '#3a3a50' : '#9ac8e8'); R(108, 156, 4, 10, dusk ? '#5a5468' : '#c8c0b0'); if (!reduceMotion) R(109, 152 - (Math.floor(t / 150) % 3), 2, 4, '#d8f0ff');   // đài phun nước
}
function castle(p, t, imgs, dusk) {
  const g = p.g;
  if (isDef(imgs.edinburghCastleBg, 'edinburghCastleBg')) {   // ảnh mặc định: bản ngày + bản chiều tối (cùng bố cục)
    if (dusk && ready('dusk')) {
      cover(g, SPR.dusk, 0, 0, W, H);
      if (!reduceMotion) for (let i = 0; i < 24; i++) {   // dây đèn lễ hội nhấp nháy trên vườn
        const x = 58 + i * 9.5, y = 140 + Math.sin(i * 0.55) * 4, a = 0.35 + 0.35 * Math.sin(t / 240 + i * 1.3);
        glow(g, x, y, 3, ['255,90,90', '255,210,100', '110,220,255', '180,140,255'][i % 4], Math.max(0, a));
      }
      glow(g, 62, 140, 10, '255,220,140', 0.25); glow(g, 245, 140, 10, '255,220,140', 0.25); glow(g, 180, 138, 10, '255,220,140', 0.22);   // đèn đường
    } else { cover(g, imgs.edinburghCastleBg, 0, 0, W, H); softClouds(g, t, [14, 30, 22], 0.25); gulls(g, t); }
    return;
  }
  if (imgs.edinburghCastleBg) { cover(g, imgs.edinburghCastleBg, 0, 0, W, H); if (dusk) { g.fillStyle = 'rgba(20,14,60,.45)'; g.fillRect(0, 0, W, H); } }
  else drawCastleFallback(p, t, dusk);
}

/* Royal Mile: dải phố dài 960px, lia ngang theo tiến độ. Đầu: lâu đài; cuối: cung điện Holyroodhouse */
const MILE = 960;
function drawMileFallback(p, t, prog) {
  const { R, P, disc } = p, off = Math.round(prog * (MILE - W));
  p.sky(0, 90, '#8fb8e0', '#e8eef5'); clouds(p, t, [10, 22], 200);
  const at = x => x - off;
  // lâu đài ở đầu phố
  R(at(0), 30, 70, 100, '#6e675e'); R(at(4), 22, 30, 16, '#9a9488'); for (let x = 4; x < 34; x += 5) R(at(x), 19, 3, 3, '#9a9488');
  R(at(36), 40, 34, 40, '#9a9488'); R(at(44), 62, 18, 30, '#3a2a20'); R(at(50), 8, 1, 14, '#333'); SALTIRE(p, at(51), 8);
  // nhà phố trung cổ cao tầng hai bên đường
  for (let x = 74, i = 0; x < MILE - 120; i++) {
    const w = 30 + Math.round(hash(i, 1) * 18), h = 64 + Math.round(hash(i, 2) * 40), top = 128 - h, sx = at(x);
    if (sx > -60 && sx < W + 10) {
      const c = ['#8a7a68', '#9a8c78', '#7a6e62', '#a89880', '#6e6a66'][i % 5];
      R(sx, top, w, h, c); R(sx - 1, top - 3, w + 2, 3, '#4a3e38');
      for (let k = 0; k < 4; k++) R(sx + 2 + k * 2, top - 3 - (4 - k) * 2, w - 4 - k * 4, 2, '#5a4a40');                  // mái nhọn bậc thang
      R(sx + w - 8, top - 14, 5, 8, '#6a5a50');                                                                      // ống khói
      for (let yy = top + 6; yy < 112; yy += 11) for (let xx = sx + 4; xx < sx + w - 6; xx += 9) { R(xx, yy, 5, 7, '#3a4048'); P(xx + 1, yy + 1, '#8aa8c8'); }
      R(sx + w / 2 - 4, 112, 8, 16, '#4a2e1a'); if (i % 3 === 0) { R(sx + 2, 104, w - 4, 5, ['#b03a2e', '#2a6a4a', '#2a4a8a'][i % 3 === 0 ? (i / 3) % 3 : 0]); }   // cửa + bảng hiệu
    }
    x += w + 2;
  }
  // cung điện Holyroodhouse ở cuối phố
  const px = at(MILE - 118);
  R(px, 60, 110, 68, '#a89c88'); for (let x = 0; x < 110; x += 6) R(px + x, 57, 4, 3, '#a89c88');
  [[px, 40], [px + 86, 40]].forEach(([x, y]) => { R(x, y, 24, 88, '#988c78'); for (let k = 0; k < 8; k++) R(x + 12 - (8 - k) * 1.6, y - 16 + k * 2, (8 - k) * 3.2, 2, '#4a4a58'); for (let yy = y + 8; yy < 118; yy += 14) R(x + 9, yy, 6, 8, '#3a4048'); });
  for (let x = px + 30; x < px + 82; x += 10) { R(x, 72, 5, 9, '#3a4048'); R(x, 94, 5, 9, '#3a4048'); }
  R(px + 48, 104, 14, 24, '#3a2a20'); disc(px + 55, 104, 7, 4, '#3a2a20'); R(px + 54, 30, 1, 27, '#333'); R(px + 55, 30, 12, 8, '#c9a227'); R(px + 58, 32, 5, 4, '#b8322a');   // cờ hoàng gia
  // đường lát đá
  R(0, 128, W, 52, '#6e6a70'); for (let y = 130; y < H; y += 7) for (let x = ((y * 3) % 14) - (off % 14); x < W; x += 14) R(x, y, 12, 5, '#7e7a82');
}
function royalMile(p, t, imgs, prog) {
  const img = imgs.royalMileBg;
  if (!img) { drawMileFallback(p, t, prog); return; }
  const r = Math.max(W * 1.35 / img.width, H / img.height), dw = img.width * r, dh = img.height * r;   // phóng to rồi lia ngang
  const def = isDef(img, 'royalMileBg');   // ảnh mặc định: giữ đáy ảnh (mặt đường lát đá) ở đáy khung
  p.g.imageSmoothingEnabled = true; p.g.drawImage(img, -(dw - W) * prog, def ? H - dh : (H - dh) / 2, dw, dh); p.g.imageSmoothingEnabled = false;
  if (def) softClouds(p.g, t, [8, 18], 0.22);
}
/* Du khách đi bộ (nhìn ngang), step = đang bước */
function drawWalker(p, x, by, t, walking) {
  const { R, disc } = p, ph = walking && !reduceMotion ? Math.floor(t / 140) % 2 : 0, bob = walking && !reduceMotion ? (Math.floor(t / 140) % 2) : 0;
  const y = by - 30 - bob;
  R(x - 3, y + 20, 3, 10 + bob - (ph ? 1 : 0), '#2a3a5a'); R(x + 1, y + 20, 3, 10 + bob - (ph ? 0 : 1), '#2a3a5a');
  R(x - 3 + (ph ? -2 : 1), by - 2, 5, 2, '#3a2a20'); R(x + 1 + (ph ? 1 : -2), by - 2, 5, 2, '#3a2a20');
  R(x - 5, y + 8, 11, 13, '#b8322a'); for (let k = 0; k < 4; k++) R(x - 5, y + 10 + k * 3, 11, 1, '#2a6a4a');    // áo sọc tartan
  R(x - 8, y + 9, 4, 8, '#c9a227'); R(x + 5, y + 10 + (ph ? 1 : -1), 3, 8, '#b8322a');                          // ba lô + tay
  disc(x, y + 2, 5, 5, '#f1c9a0'); R(x - 5, y - 4, 11, 4, '#2a4a8a'); R(x - 1, y - 6, 3, 2, '#e63946');            // mũ len
  R(x + 2, y + 1, 2, 2, '#2a1a10');
}
/* Rương kho báu (tâm cx, đáy by). open 0→1. Có ảnh treasureSprite thì ảnh bay lên khi mở */
function drawChest(p, cx, by, open, t, img) {
  const { R, P, disc, g } = p, w = 46, h = 26, x = cx - w / 2, y = by - h;
  R(x, y, w, h, '#7a4a22'); R(x, y + 8, w, 3, '#c9a227'); R(x + 6, y, 4, h, '#c9a227'); R(x + w - 10, y, 4, h, '#c9a227'); R(x, y, w, 2, '#5a3416');
  if (open <= 0) {
    R(x - 1, y - 12, w + 2, 13, '#8a5a2a'); R(x - 1, y - 12, w + 2, 2, '#a06a32'); R(x + 6, y - 12, 4, 13, '#c9a227'); R(x + w - 10, y - 12, 4, 13, '#c9a227');
    R(cx - 4, y - 4, 8, 9, '#d4a017'); R(cx - 1, y, 2, 3, '#3a2a10');                                            // ổ khoá
    return;
  }
  R(x - 1, y - 24, w + 2, 12, '#6a4020'); R(x - 1, y - 14, w + 2, 2, '#c9a227');                                    // nắp mở
  g.globalAlpha = 0.35 + 0.15 * Math.sin(t / 200); disc(cx, y - 6, 30, 16, '#ffe680'); g.globalAlpha = 1;
  for (let k = 0; k < 14; k++) disc(x + 4 + (k * 7) % 38, y + 1 - (k % 3), 2, 2, k % 4 ? '#f2c230' : '#ffe680');      // tiền vàng
  P(cx - 14, y - 2, '#e63946'); P(cx + 13, y - 1, '#2a8adf'); P(cx + 6, y - 3, '#2fbf6a');
  const rise = Math.round(14 * Math.min(1, open)), cy = y - 6 - rise;
  if (img) { contain(g, img, cx, cy + 14, 60 * Math.min(1, open + 0.2), 44 * Math.min(1, open + 0.2)); return; }
  R(cx - 11, cy, 22, 7, '#d4a017'); for (let k = 0; k < 5; k++) R(cx - 11 + k * 5, cy - 6 + (k % 2) * 2, 3, 6 - (k % 2) * 2, '#d4a017');   // vương miện
  R(cx - 11, cy + 2, 22, 2, '#b8322a'); P(cx - 6, cy + 4, '#2a8adf'); P(cx, cy + 4, '#2fbf6a'); P(cx + 6, cy + 4, '#2a8adf'); P(cx - 1, cy - 7, '#ffffff');
  if (!reduceMotion) for (let k = 0; k < 4; k++) { const a = t / 300 + k * 1.6; P(cx + Math.round(Math.cos(a) * 18), cy + Math.round(Math.sin(a) * 9), '#ffffff'); }
}
/* Biểu tượng lễ hội Fringe: hai mặt nạ sân khấu + dải băng */
function drawFestivalFallback(p, cx, by, t) {
  const { R, P, disc } = p, y = by - 30;
  R(cx - 30, by - 8, 60, 8, '#b8322a'); R(cx - 34, by - 6, 4, 5, '#8a2420'); R(cx + 30, by - 6, 4, 5, '#8a2420');
  for (let k = 0; k < 6; k++) R(cx - 24 + k * 9, by - 6, 6, 3, '#ffe680');                                      // chữ cách điệu trên băng
  disc(cx - 10, y, 13, 15, '#f2c230'); R(cx - 17, y - 5, 4, 3, '#3a2a10'); R(cx - 7, y - 5, 4, 3, '#3a2a10');     // mặt nạ cười
  for (let k = -6; k <= 6; k++) P(cx - 10 + k, y + 6 + Math.round((36 - k * k) / 12), '#3a2a10');
  disc(cx + 12, y + 2, 12, 14, '#3a8adf'); R(cx + 5, y - 1, 4, 2, '#10203a'); R(cx + 15, y - 1, 4, 2, '#10203a');     // mặt nạ buồn
  for (let k = -5; k <= 5; k++) P(cx + 12 + k, y + 11 - Math.round((25 - k * k) / 10), '#10203a');
  if (!reduceMotion) [[-30, -18], [30, -14], [0, -24]].forEach(([dx, dy], i) => { if ((Math.floor(t / 250) + i) % 3) { P(cx + dx, y + dy, '#ffffff'); P(cx + dx - 1, y + dy, '#ffe680'); P(cx + dx + 1, y + dy, '#ffe680'); } });
}
function festival(p, imgs, cx, by, t, party) {
  if (!isDef(imgs.festivalSprite, 'festivalSprite')) { if (imgs.festivalSprite) contain(p.g, imgs.festivalSprite, cx, by, 90, 64); else drawFestivalFallback(p, cx, by, t); return; }
  const g = p.g, dance = (i, sp = 170) => (party && !reduceMotion ? Math.abs(Math.sin(t / sp + i)) * 2.5 : 0), br = i => (reduceMotion ? 0 : Math.sin(t / 650 + i) * 0.012);
  // nghệ sĩ đường phố ở lối đi trong vườn
  sprite(g, SPR.piper, 36, 178 - dance(0, 260), 52, 1, party && !reduceMotion ? Math.sin(t / 260) * 0.04 : 0, br(0));
  sprite(g, SPR.juggler, 86, 178 - dance(1), 48, 1, 0, br(1));
  for (let k = 0; k < 3; k++) {   // 3 quả bóng tung hứng bay vòng
    const a = (reduceMotion ? k * 2.1 : t / 260 + k * 2.1), bx = 86 + Math.cos(a) * 9, by2 = 134 - dance(1) - Math.abs(Math.sin(a)) * 16;
    g.fillStyle = '#e23b3b'; g.beginPath(); g.arc(bx, by2, 1.7, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffb0a0'; g.fillRect(bx - 0.8, by2 - 1, 0.8, 0.8);
  }
  sprite(g, SPR.mime, 232, 178 - dance(2), 46, -1, 0, br(2));
  sprite(g, SPR.acrobat, 282, 178 - dance(3, 140), 50, -1, party && !reduceMotion ? Math.sin(t / 300) * 0.06 : 0, br(3));
  // biểu tượng lễ hội nổi nhẹ trên trời
  const fy = reduceMotion ? 0 : Math.sin(t / 700) * 2;
  glow(g, 160, 150 + fy, 26, '255,230,150', party ? 0.35 : 0.2);
  sprite(g, imgs.festivalSprite, 160, 170 + fy, 32);
}
/* Pháo hoa 8-bit: danh sách các chùm nổ {x, y, t0, c} */
const FW_COLORS = ['#ff5a5a', '#ffd166', '#6ae0ff', '#b48cff', '#7dff8a', '#ffffff'];
function drawFireworks(p, list, now) {
  const { R, g } = p;
  list.forEach(f => {
    const age = (now - f.t0) / 1000; if (age < 0 || age > 1.9) return;
    if (age < 0.5) { const yy = 150 - (150 - f.y) * (age / 0.5); R(f.x, yy, 1, 4, '#fff6c0'); return; }      // tên lửa bay lên
    const a = age - 0.5, fade = Math.max(0, 1 - a / 1.4);
    g.globalAlpha = fade;
    for (let k = 0; k < 24; k++) { const ang = k / 24 * Math.PI * 2, d = 6 + a * 34; R(f.x + Math.cos(ang) * d, f.y + Math.sin(ang) * d + a * a * 10, 2, 2, k % 2 ? f.c : '#ffffff'); }
    g.globalAlpha = 1;
  });
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  cap: { who: 'Edinburgh', v: 'v1', en: 'Edinburgh is the [capital city] of Scotland. It has enormous [historical significance].', vi: 'Edinburgh là [thủ đô] của Scotland. Thành phố có [ý nghĩa lịch sử] vô cùng to lớn.' },
  coast: { who: 'Edinburgh', v: 'v2', en: 'Located on the [east coast] of Scotland, Edinburgh proudly offers [a window to the past].', vi: 'Nằm trên [bờ biển phía đông] Scotland, Edinburgh tự hào mở ra [một ô cửa nhìn về quá khứ].' },
  royal: { who: 'Edinburgh', v: 'v3', en: "Edinburgh has been Scotland's [royal city since 1437].", vi: 'Edinburgh là [thành phố hoàng gia] của Scotland [từ năm 1437].' },
  mile: { who: 'Royal Mile', v: 'v4', en: "The [medieval] [Royal Mile] stretching for over a mile from [Edinburgh Castle] to the [Palace of Holyroodhouse] dominates the city's central area.", vi: 'Con phố [Royal Mile] [thời trung cổ], dài hơn một dặm từ [Lâu đài Edinburgh] đến [Cung điện Holyroodhouse], nổi bật giữa khu trung tâm thành phố.' },
  walk: { who: 'Dạo bước Royal Mile', v: 'n1', en: 'Hold the button to walk the [Royal Mile]!', vi: 'Nhấn giữ nút để dạo bước trên [Royal Mile]!' },
  splendid: { who: 'Royal Mile', v: 'v5', en: 'The Royal Mile is one of the largest, longest and most [splendid] streets for buildings in Britain.', vi: 'Royal Mile là một trong những con phố lớn nhất, dài nhất và [lộng lẫy] nhất Anh Quốc về các công trình kiến trúc.' },
  treasure: { who: 'Edinburgh Castle', v: 'v6', en: 'To millions of visitors, Edinburgh Castle is a [must-see] because there are many [treasures].', vi: 'Với hàng triệu du khách, Lâu đài Edinburgh là [nơi nhất định phải đến] vì có rất nhiều [báu vật].' },
  garden: { who: 'Princes Street Gardens', v: 'v7', en: 'Next to Princes Street, in the shadow of Edinburgh Castle, lies the green [Princes Street Gardens]. This is one of the most [delightful] gardens in Britain.', vi: 'Cạnh phố Princes, dưới bóng Lâu đài Edinburgh, là [Vườn Princes Street] xanh mát. Đây là một trong những khu vườn [đẹp và dễ chịu] nhất Anh Quốc.' },
  culture: { who: 'Edinburgh', v: 'v8', en: 'Edinburgh is also a [cultural centre].', vi: 'Edinburgh còn là một [trung tâm văn hóa].' },
  ask: { who: 'Lễ hội Fringe', v: 'n2', en: 'When is the Edinburgh Fringe Festival held? Choose the right month!', vi: 'Lễ hội Edinburgh Fringe diễn ra khi nào? Chọn đúng tháng nhé!' },
  dec: { who: 'Gợi ý', v: 'n3', en: 'Not [December]! Try again.', vi: 'Không phải [tháng Mười Hai]! Thử lại nhé.' },
  fringe: { who: 'Edinburgh Fringe Festival', v: 'v9', en: 'The worldwide famous [Edinburgh Fringe Festival] (a series of arts festivals held in [August]) draws thousands and thousands of visitors to the city [annually].', vi: '[Lễ hội Edinburgh Fringe] nổi tiếng thế giới (chuỗi lễ hội nghệ thuật tổ chức vào [tháng Tám]) thu hút hàng nghìn, hàng nghìn du khách đến thành phố [hằng năm].' },
  press: { who: 'Lễ hội Fringe', v: 'n4', en: 'Press the button to celebrate the [Fringe Festival]!', vi: 'Bấm nút để mừng [lễ hội Fringe]!' },
  ignore: { who: 'Edinburgh', v: 'v10', en: 'So Edinburgh is really a place no traveler should [ignore].', vi: 'Vì vậy Edinburgh thật sự là nơi không du khách nào nên [bỏ qua].' },
  finish: { who: 'Bưu thiếp', v: 'n5', en: 'Greetings from Edinburgh, the [royal city] of Scotland!', vi: 'Gửi lời chào từ Edinburgh, [thành phố hoàng gia] của Scotland!' }
};
const POINTS = [
  { icon: '👑', en: 'Royal City since 1437', vi: 'thành phố hoàng gia từ năm 1437' },
  { icon: '🏘️', en: 'Old Town & New Town', vi: 'hai khu: phố cổ và phố mới' },
  { icon: '🏰', en: 'Royal Mile & Castle', vi: 'con phố trung cổ và lâu đài nhiều báu vật' },
  { icon: '🎭', en: 'Fringe Festival in August', vi: 'lễ hội nghệ thuật Fringe vào tháng Tám' }
];
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', walk: 0, holding: false, open: 0, fw: [], fwNext: 0, party: false, shake: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.cap);
  const [pct, setPct] = useState(0);
  const [arrived, setArrived] = useState(false);
  const [month, setMonth] = useState(false);
  const [wrongDec, setWrongDec] = useState(false);
  const [party, setParty] = useState(false);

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
    if (scene === 'title') chain([SUBS.cap, SUBS.coast]);
    if (scene === 'mile') { g.walk = 0; g.holding = false; g.open = 0; setPct(0); setArrived(false); chain([SUBS.royal, SUBS.mile, SUBS.walk]); }
    if (scene === 'fest') { g.fw = []; g.party = false; setMonth(false); setWrongDec(false); setParty(false); chain([SUBS.garden, SUBS.culture, SUBS.ask]); }
    if (scene === 'finish') { say(SUBS.finish); saveProgress({ story: 1 }); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, stp = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (g.scene === 'mile') {
        if (g.holding && g.walk < 1) {
          g.walk = Math.min(1, g.walk + dt / 6000);
          stp += dt; if (stp > 280) { stp = 0; Sound.play('step'); }
          const v = Math.floor(g.walk * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
          if (holdRef.current) holdRef.current.style.setProperty('--p', g.walk);
          if (g.walk >= 1) { g.holding = false; Sound.play('chest'); later(500, () => Sound.play('done')); setArrived(true); clearLater(); chain([SUBS.splendid, SUBS.treasure]); }
        }
        if (g.walk >= 1 && g.open < 1) g.open = reduceMotion ? 1 : Math.min(1, g.open + dt / 700);
        if (g.walk === 0) lastPct = -1;
      }
      if (g.scene === 'fest' && g.party && now > g.fwNext) {
        g.fwNext = now + (reduceMotion ? 1400 : 650);
        g.fw.push({ x: 30 + Math.random() * 260, y: 18 + Math.random() * 50, t0: now, c: FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)] });
        g.fw = g.fw.filter(f => now - f.t0 < 2000); later(500, () => Sound.play('firework'));
      }
      if (g.scene === 'title') {
        castle(p, now, I, false);
      } else if (g.scene === 'mile') {
        royalMile(p, now, I, g.walk);
        if (isDef(I.royalMileBg, 'royalMileBg') && ready('girl')) {   // 2 bạn du khách đi bộ trên mặt đường lát đá
          const walking = g.holding && g.walk < 1;
          [[112, 'girl', 0], [146, 'boy', 1.6]].forEach(([x, k, ph]) => {
            ctx.save(); ctx.translate(x, 170); ctx.scale(1, 0.2); glow(ctx, 0, 0, 12, '0,0,0', 0.3); ctx.restore();
            walkerSprite(ctx, SPR[k], x, 170, 50, now, walking, 0.56, ph);
          });
        } else drawWalker(p, 120, 166, now, g.holding);
        if (isDef(I.treasureSprite, 'treasureSprite') && ready('chest')) {
          const o = g.open, cx = 266, by = 174;
          ctx.save(); ctx.translate(cx, by); ctx.scale(1, 0.2); glow(ctx, 0, 0, 22, '0,0,0', 0.35); ctx.restore();
          if (o <= 0) sprite(ctx, SPR.chest, cx, by, 26);
          else {
            glow(ctx, cx, by - 22, 34, '255,220,120', (0.3 + 0.12 * Math.sin(now / 200)) * Math.min(1, o));
            sprite(ctx, I.treasureSprite, cx, by, 26 + 9 * Math.min(1, o));
            if (!reduceMotion) for (let k = 0; k < 6; k++) { const a = now / 320 + k * 1.05, r = 16 + (k % 2) * 5; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(now / 150 + k); ctx.fillStyle = '#fff6c0'; ctx.fillRect(cx + Math.cos(a) * r, by - 20 + Math.sin(a) * r * 0.5, 1.2, 1.2); }
            ctx.globalAlpha = 1;
          }
        } else drawChest(p, 262, 172, g.open, now, I.treasureSprite);
      } else if (g.scene === 'fest') {
        const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
        ctx.save(); ctx.translate(sh, 0); castle(p, now, I, true); drawFireworks(p, g.fw, now); festival(p, I, 252, 176, now, g.party); ctx.restore();
      } else if (g.scene === 'finish') {
        castle(p, now, I, false); ctx.fillStyle = 'rgba(10,8,25,.5)'; ctx.fillRect(0, 0, W, H);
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
    const g = G.current; if (g.walk >= 1) return; e.preventDefault();
    touch(); g.holding = true; Sound.play('step');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const pickMonth = k => {
    touch(); if (month) return;
    clearLater();
    if (k === 'dec') { G.current.shake = performance.now(); setWrongDec(true); Sound.play('wrong'); say(SUBS.dec); return; }
    setMonth(true); setWrongDec(false); Sound.play('correct'); later(400, () => Sound.play('sparkle'));
    chain([SUBS.fringe, SUBS.press]);
  };
  const celebrate = () => {
    touch(); if (party) return;
    clearLater(); const g = G.current; g.party = true; g.fwNext = 0; Sound.play('fanfare'); setParty(true); say(SUBS.ignore);
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const walked = arrived ? 100 : pct;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: thành phố Edinburgh, Scotland" />
        {scene === 'title' && <div className="absolute inset-x-[8%] top-[4%] bg-black/55 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(5vw, 38px)' }}>EDINBURGH - ROYAL CITY OF SCOTLAND</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.8vw, 19px)' }}>Edinburgh - thành phố hoàng gia của Scotland</p>
        </div>}
        {scene === 'mile' && <div className="absolute inset-x-[2%] top-[3%] bg-black/65 border-2 border-white px-2 py-1 pointer-events-none font-pixel leading-none" data-mile={walked}>
          <div className="flex justify-between text-white" style={{ fontSize: 'min(2.5vw, 17px)' }}><span>🏰 Edinburgh Castle</span><span className="text-yellow-300">Over 1 mile · {walked}%</span><span>👑 Palace of Holyroodhouse</span></div>
          <div className="h-[1.6vw] max-h-3 min-h-[6px] bg-slate-700 mt-1 relative"><div className="absolute inset-y-0 left-0 bg-yellow-300" style={{ width: walked + '%' }} /></div>
        </div>}
        {scene === 'mile' && arrived && <p className={`${okTag} left-[46%] top-[30%] text-center`} data-treasure style={{ fontSize: 'min(3.2vw, 22px)' }}>🗝️ Must-see:<br />Many treasures!</p>}
        {scene === 'fest' && month && <p className={`${okTag} left-[3%] top-[5%]`} data-month style={{ fontSize: 'min(3vw, 21px)' }}>🎭 FRINGE FESTIVAL · AUGUST ✓</p>}
        {scene === 'fest' && party && <p className={`${okTag} left-[3%] top-[22%]`} data-annual style={{ fontSize: 'min(3vw, 21px)' }}>🎆 Draws thousands of<br />visitors annually!</p>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[5%] top-[8%] bg-[#fdf6e3] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-3 py-2 pointer-events-none font-pixel flex flex-col" data-board>
            <div className="flex items-start gap-2">
              <p className="text-blue-900 flex-1 leading-none" style={{ fontSize: 'min(4.6vw, 33px)' }}>✉️ Greetings from <b className="text-red-800">EDINBURGH</b></p>
              <span className="border-2 border-dashed border-blue-800 bg-blue-700 text-white px-1 leading-none text-center" style={{ fontSize: 'min(2.2vw, 15px)' }}>✕<br />SCOTLAND</span>
            </div>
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
          {scene === 'title' && <button className={gold} onClick={click(() => { Sound.play('fanfare'); go('mile'); })}>🏰 EXPLORE EDINBURGH</button>}
          {scene === 'mile' && !arrived && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để đi bộ trên Royal Mile">
              <span className="relative">🚶 HOLD TO WALK ROYAL MILE</span>
            </button>)}
          {scene === 'mile' && arrived && <button className={gold} onClick={click(() => go('fest'))}>NEXT ▶</button>}
          {scene === 'fest' && !month && <>
            <button className={plain} data-m="aug" onClick={() => pickMonth('aug')}>AUGUST 🎭</button>
            <button className={`${plain} ${wrongDec ? 'ring-4 ring-rose-400' : ''}`} data-m="dec" onClick={() => pickMonth('dec')}>DECEMBER ❄️</button>
          </>}
          {scene === 'fest' && month && !party && <button className={gold} onClick={celebrate}>🎆 CELEBRATE FRINGE FESTIVAL!</button>}
          {scene === 'fest' && party && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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


/* ========================= PHẦN 2: KHÁM PHÁ THỦ ĐÔ EDINBURGH ========================= */
// Nguyên văn 3 đoạn; tách câu s0..s14 (bằng chứng + đọc cả bài).
const SENTENCES = DECK ? DECK.sentences : [
  'Edinburgh is the capital city of Scotland.',
  'It has enormous historical significance.',
  'Located on the east coast of Scotland, Edinburgh proudly offers a window to the past.',
  'For many people, this city is an exciting mix of something traditional and something modern.',
  "Edinburgh has been Scotland's royal city since 1437.",
  "Most of Edinburgh's sights are within two districts: the old town and the new town.",
  "The medieval Royal Mile stretching for over a mile from Edinburgh Castle to the Palace of Holyroodhouse dominates the city's central area.",
  'The Royal Mile is one of the largest, longest and most splendid streets for buildings in Britain.',
  'To millions of visitors, Edinburgh Castle is a must-see because there are many treasures.',
  "Princes Street is in Edinburgh's new town, directly below the castle.",
  'Next to Princes Street, in the shadow of Edinburgh Castle, lies the green Princes Street Gardens.',
  'This is one of the most delightful gardens in Britain.',
  'Edinburgh is also a cultural centre.',
  'The worldwide famous Edinburgh Fringe Festival (a series of arts festivals held in August) draws thousands and thousands of visitors to the city annually.',
  'So Edinburgh is really a place no traveler should ignore.'
];
const PARAS = [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11, 12, 13, 14]];
const VOCAB = DECK ? DECK.vocab : {
  'historical significance': { type: 'n. phr.', vi: 'ý nghĩa, tầm quan trọng về lịch sử' },
  'east coast': { type: 'n. phr.', vi: 'bờ biển phía đông' },
  'royal city': { type: 'n. phr.', vi: 'thành phố hoàng gia (nơi vua chúa ở và trị vì)' },
  'districts': { type: 'n.', vi: 'các quận, khu vực' },
  'medieval': { type: 'adj.', vi: 'thuộc thời Trung cổ' },
  'splendid': { type: 'adj.', vi: 'lộng lẫy, tráng lệ' },
  'must-see': { type: 'n.', vi: 'nơi/điều nhất định phải đến xem' },
  'treasures': { type: 'n.', vi: 'báu vật, kho báu' },
  'delightful': { type: 'adj.', vi: 'thú vị, đẹp, làm say mê' },
  'annually': { type: 'adv.', vi: 'hằng năm' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(historical significance|east coast|royal city|districts|medieval|splendid|must-see|treasures|delightful|annually)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'Edinburgh is located on the west coast of Scotland.', answer: 'False', ev: 2,
    explain: 'Sai. Edinburgh nằm trên **bờ biển phía đông** (east coast) của Scotland, không phải phía tây.' },
  { type: 'tf', q: "Princes Street is in Edinburgh's new town.", answer: 'True', ev: 9,
    explain: 'Đúng. Phố Princes nằm ở **khu phố mới** (new town), ngay bên dưới lâu đài.' },
  { type: 'gap', q: "Edinburgh has been Scotland's royal city since ____.", options: ['1437', '1347', '1473', '1743'], answer: '1437', ev: 4,
    explain: 'Edinburgh là **thành phố hoàng gia** (royal city) của Scotland **từ năm 1437**.' },
  { type: 'gap', q: "Most of Edinburgh's sights are within two districts: the old town and the ____ town.", options: ['new', 'royal', 'modern', 'castle'], answer: 'new', ev: 5,
    explain: 'Hầu hết thắng cảnh nằm trong **hai khu vực** (two districts): **phố cổ** (old town) và **phố mới** (new town).' },
  { type: 'mc', q: 'Where does the Royal Mile stretch from and to?', options: ['From Edinburgh Castle to the Palace of Holyroodhouse', 'From Princes Street to Princes Street Gardens', 'From the Palace of Holyroodhouse to the east coast', 'From the new town to the old town'], answer: 'From Edinburgh Castle to the Palace of Holyroodhouse', ev: 6,
    explain: 'Con phố **trung cổ** (medieval) Royal Mile dài hơn một dặm, từ **Lâu đài Edinburgh** đến **Cung điện Holyroodhouse**.' },
  { type: 'mc', q: 'When is the Edinburgh Fringe Festival held?', options: ['In August', 'In December', 'In January', 'Every month'], answer: 'In August', ev: 13,
    explain: 'Lễ hội Fringe là chuỗi lễ hội nghệ thuật tổ chức vào **tháng Tám** (August), thu hút hàng nghìn du khách **hằng năm** (annually).' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "Edinburgh is the capital city of Scotland.", answer: "True", ev: 0,
    explain: "Đúng. Edinburgh là **thủ đô** (the capital city) của Scotland." },
  { type: 'tf', q: "Edinburgh Castle has few things for visitors to see.", answer: "False", ev: 8,
    explain: "Sai. Lâu đài có **nhiều báu vật** (many treasures) nên là nơi **phải xem** (a must-see)." },
  { type: 'tf', q: "Princes Street Gardens is one of the most delightful gardens in Britain.", answer: "True", ev: [10, 11],
    explain: "Đúng. Đây là một trong những khu vườn **đẹp, dễ chịu nhất** (most delightful) nước Anh." },
  { type: 'tf', q: "Few visitors come to the Edinburgh Fringe Festival.", answer: "False", ev: 13,
    explain: "Sai. Lễ hội thu hút **hàng nghìn** (thousands and thousands of) du khách mỗi năm." },
  { type: 'gap', q: "This city is an exciting ____ of something traditional and something modern.", options: ["mix", "lack", "end", "fear"], answer: "mix", ev: 3,
    explain: "Edinburgh là **sự pha trộn** (mix) thú vị giữa truyền thống và hiện đại." },
  { type: 'gap', q: "To millions of visitors, Edinburgh Castle is a ____.", options: ["must-see", "mistake", "secret", "problem"], answer: "must-see", ev: 8,
    explain: "**A must-see** = **nơi nhất định phải đến xem**." },
  { type: 'gap', q: "Edinburgh is really a place no traveler should ____.", options: ["ignore", "visit", "remember", "enjoy"], answer: "ignore", ev: 14,
    explain: "**Ignore** = **bỏ qua**. Không du khách nào nên bỏ qua Edinburgh." },
  { type: 'gap', q: "The Royal Mile is one of the longest and most ____ streets for buildings in Britain.", options: ["splendid", "ordinary", "boring", "dangerous"], answer: "splendid", ev: 7,
    explain: "**Splendid** = **lộng lẫy, tráng lệ**." },
  { type: 'mc', q: "Where is Princes Street?", options: ["Directly below the castle", "In the old town", "Behind the Palace of Holyroodhouse", "On the west coast of Scotland"], answer: "Directly below the castle", ev: 9,
    explain: "Phố Princes ở khu phố mới, **ngay bên dưới lâu đài** (directly below the castle)." },
  { type: 'mc', q: "What is the Edinburgh Fringe Festival?", options: ["A series of arts festivals", "A sports competition", "A food market", "A royal wedding"], answer: "A series of arts festivals", ev: 13,
    explain: "Đây là **chuỗi các lễ hội nghệ thuật** (a series of arts festivals)." },
  { type: 'mc', q: "Why is Edinburgh Castle a must-see?", options: ["Because there are many treasures", "Because it is free for everyone", "Because it is a modern building", "Because the festival is held there"], answer: "Because there are many treasures", ev: 8,
    explain: "Vì lâu đài có **nhiều báu vật** (many treasures)." },
  { type: 'mc', q: "Where are most of Edinburgh's sights?", options: ["In the old town and the new town", "In two small villages", "In Princes Street Gardens", "Outside the city"], answer: "In the old town and the new town", ev: 5,
    explain: "Hầu hết điểm tham quan nằm ở **khu phố cổ và khu phố mới**." }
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
      <h3 className="font-pixel text-2xl px-3 py-1 border-b-4 border-slate-900 bg-sky-300 text-sky-950">🏰 EDINBURGH</h3>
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
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · Edinburgh"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🏰 Khám phá thủ đô Edinburgh</h2>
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã khám phá trọn thủ đô Edinburgh.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">EDINBURGH</h1>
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
