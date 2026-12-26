/* =====================================================================
   ENGLAND & FISH AND CHIPS — Bài 18, Lớp 9 · Unit 4 (Remembering the past) · Reading
   Phần 1: Intro canvas 320x180 (4 cảnh): nước Anh + khay trà → chọn mốc mở tiệm đầu tiên (London 1860s) → giữ nút chiên + chọn topping → bảng 4 điểm vàng.
     Giọng AI Kokoro: bài đọc bf_isabella (Anh-Anh), câu hướng dẫn af_heart; mốc 1860s/19th viết lại cách đọc (tools/viet.py).
   Phần 2: Game bài học "Khám phá ẩm thực Anh Quốc" (Tailwind, 2 cột), nút Nghe cả bài.
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (7/12/2026, tools/gen-fish-img.py); bếp chiên, cá sống/chín, 4 topping, 2 con cừu là ảnh riêng (SPR).
     Canvas vẽ gấp đôi (K = 2). Ô ảnh nào giáo viên xoá / tải lỗi thì vẫn dùng tranh pixel tự vẽ.
   Âm thanh retro tự tạo bằng Web Audio (chuông cửa tiệm, chiên xèo xèo...). Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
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
import IMG_ENGLAND from './img/england.webp';
import IMG_SHOP from './img/shop.webp';
import IMG_KITCHEN from './img/kitchen.webp';
import IMG_PLATE from './img/plate.png';
import IMG_TEA from './img/tea.png';
import IMG_FISHRAW from './img/fishraw.png';
import IMG_FISHGOLD from './img/fishgold.png';
import IMG_PEAS from './img/peas.png';
import IMG_VINEGAR from './img/vinegar.png';
import IMG_LEMON from './img/lemon.png';
import IMG_KETCHUP from './img/ketchup.png';
import IMG_SHEEP1 from './img/sheep1.png';
import IMG_SHEEP2 from './img/sheep2.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/stage.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  englandBg: IMG_ENGLAND,      // đồi nước Anh, xa xa Luân Đôn + tháp đồng hồ (16:9) — ảnh Gemini 16-bit 7/12/2026
  londonShopBg: IMG_SHOP,      // tiệm Fish & Chips London 1860s, bảng hiệu trống (chữ đặt bằng HTML)
  fishChipsSprite: IMG_PLATE,  // đĩa Fish & Chips trên giấy báo — PNG tách nền
  teaSconesSprite: IMG_TEA     // khay trà, scones và pudding — PNG tách nền
};
/* Ảnh Gemini dùng riêng trong game (không nằm trong modal ảnh) */
const SPR = {};
Object.entries({ kitchen: IMG_KITCHEN, fishraw: IMG_FISHRAW, fishgold: IMG_FISHGOLD, peas: IMG_PEAS, vinegar: IMG_VINEGAR, lemon: IMG_LEMON, ketchup: IMG_KETCHUP, sheep1: IMG_SHEEP1, sheep2: IMG_SHEEP2 })
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  englandBg: { name: 'Cảnh quan nước Anh', hint: 'Ảnh ngang 16:9 (vd 640x360)' },
  londonShopBg: { name: 'Tiệm Fish & Chips London 1860s', hint: 'Ảnh ngang 16:9; bảng hiệu ở phía trên' },
  fishChipsSprite: { name: 'Đĩa Fish & Chips (tách nền)', hint: 'PNG nền trong suốt, ảnh ngang' },
  teaSconesSprite: { name: 'Khay trà, scones và pudding (tách nền)', hint: 'PNG nền trong suốt, ảnh ngang' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-18';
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
    sparkle: () => { [1319, 1760, 2093, 2637].forEach((f, i) => tone('triangle', f, 0, 0.18, 0.1, i * 0.05)); } // tim / sao lấp lánh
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

/* ========================= TRANH PIXEL BÀI 18 ========================= */
function clouds(p, t, ys, speed = 120) {
  const { disc } = p;
  ys.forEach((y, i) => { const cx = ((i * 113 + t / speed) % 420) - 50; disc(cx, y, 18, 5, '#ffffff'); disc(cx + 12, y - 4, 11, 5, '#ffffff'); disc(cx - 12, y - 1, 9, 4, '#f2f7ff'); });
}
/* Nước Anh: đồi thoai thoải, hàng rào cây, cừu, thành phố xa có tháp đồng hồ */
function drawEnglandFallback(p, t) {
  const { R, disc } = p;
  p.sky(0, 90, '#8ec5e8', '#e3f3ff');
  clouds(p, t, [14, 28, 20, 34]);
  // thành phố xa
  [[176, 18, 22], [196, 12, 30], [210, 22, 16], [236, 14, 26], [254, 20, 18], [276, 16, 24]].forEach(([x, w, h]) => { R(x, 78 - h, w, h, '#9aa7b8'); for (let y = 82 - h; y < 76; y += 5) R(x + 3, y, w - 6, 1, '#b8c3d1'); });
  R(222, 34, 10, 44, '#a89070'); R(220, 30, 14, 6, '#8c7458'); R(224, 22, 6, 8, '#8c7458'); R(226, 16, 2, 6, '#6b5a44');   // tháp đồng hồ
  disc(227, 40, 3, 3, '#f4ecd0'); R(227, 38, 1, 2, '#333'); R(227, 40, 2, 1, '#333');
  // đồi thoai thoải nhiều lớp
  [[78, 10, '#8cc56a', 0.020], [96, 12, '#6fae4f', 0.028], [120, 14, '#5a9a40', 0.022]].forEach(([base, amp, c, f], i) => {
    for (let x = 0; x < W; x++) { const y = Math.round(base + amp * Math.sin(x * f + i * 1.7)); R(x, y, 1, H - y, c); }
  });
  for (let x = 0; x < W; x += 6) { const y = Math.round(96 + 12 * Math.sin(x * 0.028 + 1.7)); disc(x, y, 3, 2, '#3f7a30'); }   // hàng rào cây
  // cừu
  [[60, 136], [90, 142], [130, 132]].forEach(([x, y], i) => { const b = reduceMotion ? 0 : Math.round(Math.sin(t / 600 + i)); disc(x, y + b, 5, 3, '#f8f8f2'); R(x + 4, y - 1 + b, 3, 3, '#333'); R(x - 3, y + 3 + b, 1, 2, '#333'); R(x + 2, y + 3 + b, 1, 2, '#333'); });
}
/* Ảnh Gemini: đồi nước Anh + cừu gặm cỏ + khói bếp ống khói căn nhà tranh */
function england(p, t, imgs) {
  const g = p.g, im = imgs.englandBg;
  if (!im) { drawEnglandFallback(p, t); return; }
  cover(g, im, 0, 0, W, H); softClouds(g, t, [10, 22, 34], 0.22);
  if (isDef(im, 'englandBg')) {
    if (!reduceMotion) for (let k = 0; k < 5; k++) { const a = ((t / 2600 + k * 0.2) % 1); glow(g, 219 + a * 10 + Math.sin(t / 700 + k) * 2, 110 - a * 26, 3 + a * 5, '235,235,240', 0.45 * (1 - a)); }   // khói ống khói
    const nib = reduceMotion ? 0 : Math.sin(t / 2400) * 6;   // cừu nhích từng bước rất chậm khi gặm cỏ
    [['sheep1', 52 + nib, 170, 22, 1, 0], ['sheep2', 282, 174, 25, 1, 1.7]].forEach(([k, x, by, h, fl, ph]) => {
      if (!ready(k)) return; g.save(); g.translate(x, by); g.scale(1, 0.2); glow(g, 0, 0, h * 0.8, '0,0,0', 0.3); g.restore();
      sprite(g, SPR[k], x, by, h, fl, reduceMotion ? 0 : Math.sin(t / 500 + ph) * 0.03, reduceMotion ? 0 : Math.abs(Math.sin(t / 650 + ph)) * 0.03);
    });
  }
}

/* Khay trà, scones, pudding (tâm cx, đáy by) */
function drawTeaFallback(p, cx, by, t) {
  const { R, disc, g } = p, y = by - 8;
  R(cx - 40, y, 80, 6, '#b5835a'); R(cx - 42, y - 2, 84, 3, '#d19a6a');                                 // khay
  // ấm trà + tách
  disc(cx - 24, y - 12, 10, 9, '#f4f4f4'); R(cx - 26, y - 24, 4, 3, '#2a6f97'); R(cx - 14, y - 14, 7, 2, '#f4f4f4'); R(cx - 36, y - 16, 4, 6, '#f4f4f4');
  for (let k = 0; k < 4; k++) R(cx - 32 + k * 4, y - 12, 2, 2, '#2a6f97');
  R(cx - 6, y - 8, 9, 7, '#ffffff'); R(cx - 6, y - 8, 9, 2, '#8a4a20'); R(cx + 3, y - 7, 2, 3, '#ffffff');
  // scones + kem + mứt
  [[cx + 14, 0], [cx + 26, 1]].forEach(([x, i]) => { R(x - 5, y - 7, 10, 7, '#e0b06a'); R(x - 4, y - 9, 8, 2, '#f4f0e0'); R(x - 2, y - 10, 4, 1, '#c0392b'); });
  // pudding
  R(cx + 32, y - 10, 9, 10, '#7a3e1d'); R(cx + 31, y - 12, 11, 3, '#f4f0e0'); disc(cx + 36, y - 13, 1, 1, '#c0392b');
  if (!reduceMotion) { g.globalAlpha = 0.5; for (let k = 0; k < 3; k++) R(cx - 4 + k * 3 + Math.round(Math.sin(t / 300 + k)), y - 14 - ((t / 90 + k * 5) % 10), 1, 3, '#ffffff'); g.globalAlpha = 1; }
}
function tea(p, imgs, cx, by, t) {
  const im = imgs.teaSconesSprite, g = p.g;
  if (!im) { drawTeaFallback(p, cx, by, t); return; }
  g.save(); g.translate(cx, by); g.scale(1, 0.2); glow(g, 0, 0, 50, '0,0,0', 0.35); g.restore();
  sprite(g, im, cx, by, 44);
  if (!reduceMotion) for (let k = 0; k < 4; k++) { const a = ((t / 1800 + k * 0.25) % 1); glow(g, cx - 18 + Math.sin(t / 400 + k) * 3, by - 40 - a * 22, 2 + a * 4, '255,255,255', 0.4 * (1 - a)); }   // hơi trà
}

/* Tiệm Fish & Chips London thập niên 1860: gạch đỏ, mái hiên xanh đậm, cửa kính, đèn khí, đá lát đường */
function drawShopFallback(p, t) {
  const { R, disc, g } = p;
  p.sky(0, 40, '#9aa8b8', '#d6dde4');
  R(0, 0, W, 128, '#8c3a2a'); for (let y = 0; y < 128; y += 6) for (let x = (y / 6 % 2) * 6; x < W; x += 12) R(x, y, 11, 5, '#a2483a');
  R(40, 14, 240, 22, '#1f3d2b'); R(44, 18, 232, 14, '#26503a'); R(40, 36, 240, 3, '#c9a227');             // bảng hiệu (chữ đặt bằng HTML)
  for (let i = 0; i < 12; i++) R(40 + i * 20, 40, 20, 10, i % 2 ? '#1f3d2b' : '#f4ecd0');                 // mái hiên sọc
  R(48, 54, 110, 62, '#3a2a20'); R(52, 58, 102, 54, '#f2d48a');                                            // cửa sổ trưng bày sáng ấm
  R(60, 92, 30, 8, '#d9a441'); R(64, 88, 22, 4, '#e8b85a'); for (let k = 0; k < 6; k++) R(96 + k * 6, 92, 3, 10, '#f4d35e');   // cá & khoai trên quầy
  R(52, 84, 102, 2, '#5a3a22');
  R(186, 50, 46, 78, '#3a2a20'); R(190, 54, 38, 74, '#26503a'); R(194, 58, 30, 30, '#f2d48a'); disc(222, 96, 2, 2, '#c9a227');   // cửa ra vào
  R(206, 48, 6, 4, '#c9a227');                                                                             // chuông cửa
  // đèn khí
  R(266, 60, 3, 68, '#222'); R(260, 50, 15, 12, '#222'); R(262, 52, 11, 8, '#ffe9a0');
  g.globalAlpha = 0.25 + (reduceMotion ? 0 : Math.sin(t / 300) * 0.05); disc(267, 56, 16, 16, '#ffe9a0'); g.globalAlpha = 1;
  R(0, 128, W, 52, '#6b6b70'); for (let y = 130; y < H; y += 7) for (let x = (y % 14); x < W; x += 14) R(x, y, 12, 5, '#7c7c82');   // đá lát
}
/* Ảnh Gemini: tiệm 1860s — đèn khí lập loè, cửa sổ toả ấm, chuông cửa rung khi chọn đúng */
function shop(p, t, imgs, ring) {
  const g = p.g, im = imgs.londonShopBg;
  if (!im) { drawShopFallback(p, t); return; }
  cover(g, im, 0, 0, W, H);
  if (!isDef(im, 'londonShopBg')) return;
  const f = reduceMotion ? 0 : Math.sin(t / 130) * 0.04 + Math.sin(t / 71) * 0.03;
  glow(g, 295, 44, 34, '255,220,140', 0.4 + f); glow(g, 126, 104, 70, '255,200,120', 0.16 + f * 0.6);
  if (ring) { const a = Math.max(0, 1 - (t - ring) / 1400); if (a > 0) { glow(g, 230, 85, 16, '255,230,120', 0.6 * a); g.strokeStyle = `rgba(255,240,170,${a})`; g.lineWidth = 0.8; for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(230, 85, k * 5 + (1 - a) * 8, -2.4, -0.7); g.stroke(); } } }
}

/* Đĩa Fish & Chips: cook 0 → 1 (sống nhạt → vàng giòn), topping */
const RAW = '#f2e6c8', GOLD = '#d9902a';
function drawPlateFallback(p, cx, by, t, cook, tops) {
  const { R, disc, g } = p, y = by - 10, c = mix(RAW, GOLD, cook), c2 = mix('#f6efd8', '#f4c542', cook);
  disc(cx, y, 46, 12, '#d9d9d9'); disc(cx, y - 1, 42, 10, '#ffffff');
  // giấy báo lót
  R(cx - 30, y - 10, 40, 14, '#efe9dc'); for (let k = 0; k < 4; k++) R(cx - 28, y - 8 + k * 3, 34, 1, '#bdb6a8');
  // miếng cá chiên
  disc(cx - 12, y - 10, 18, 7, c); for (let k = 0; k < 10; k++) p.P(cx - 26 + k * 3, y - 12 + (k % 3), mix(c, '#8a4a10', 0.3 * cook));
  // khoai chiên
  for (let k = 0; k < 9; k++) R(cx + 8 + (k % 5) * 5, y - 16 + Math.floor(k / 5) * 5 + (k % 2) * 2, 3, 10, c2);
  // topping
  if (tops.includes('peas')) for (let k = 0; k < 8; k++) disc(cx - 34 + (k % 4) * 4, y - 2 + Math.floor(k / 4) * 3, 2, 2, '#4caf50');
  if (tops.includes('lemon')) { disc(cx + 32, y - 6, 6, 4, '#ffe14d'); R(cx + 28, y - 7, 8, 1, '#fff6b0'); }
  if (tops.includes('ketchup')) { disc(cx + 30, y + 3, 6, 3, '#d62828'); R(cx + 27, y + 2, 3, 1, '#ff6b6b'); }
  if (tops.includes('vinegar')) { g.globalAlpha = 0.55; for (let k = 0; k < 7; k++) R(cx - 20 + k * 4, y - 16 + (k % 2) * 3, 1, 2, '#7a4a1a'); g.globalAlpha = 1; }
}
function plate(p, imgs, cx, by, t, cook, tops, h = 50) {
  const im = imgs.fishChipsSprite, g = p.g;
  if (!im) { drawPlateFallback(p, cx, by, t, cook, tops); return; }
  g.save(); g.translate(cx, by); g.scale(1, 0.2); glow(g, 0, 0, h * 1.1, '0,0,0', 0.35); g.restore();
  g.globalAlpha = 0.3 + 0.7 * cook; sprite(g, im, cx, by, h); g.globalAlpha = 1;
  if (cook >= 1 && !reduceMotion) for (let k = 0; k < 4; k++) { const a = ((t / 1500 + k * 0.25) % 1); glow(g, cx - 14 + k * 9 + Math.sin(t / 300 + k) * 2, by - h * 0.6 - a * 24, 2 + a * 4, '255,255,255', 0.45 * (1 - a)); }   // món nóng bốc hơi
  // topping: ảnh Gemini đặt quanh đĩa (chưa có ảnh thì vẽ pixel lên đĩa)
  const TP = { peas: [cx - 46, by + 2, 18], vinegar: [cx + 42, by, 30], lemon: [cx + 14, by - h * 0.42, 11], ketchup: [cx + 58, by + 3, 30] };
  let miss = [];
  tops.forEach(k => { const [x, y, hh] = TP[k]; if (ready(k)) sprite(g, SPR[k], x, y, hh); else miss.push(k); });
  if (miss.length) drawPlateTops(p, cx, by, miss);
}
function drawPlateTops(p, cx, by, tops) {   // vẽ topping chồng lên ảnh đĩa của giáo viên
  const { R, disc } = p, y = by - 10;
  if (tops.includes('peas')) for (let k = 0; k < 8; k++) disc(cx - 40 + (k % 4) * 4, y - 2 + Math.floor(k / 4) * 3, 2, 2, '#4caf50');
  if (tops.includes('lemon')) disc(cx + 40, y - 8, 6, 4, '#ffe14d');
  if (tops.includes('ketchup')) disc(cx + 38, y + 2, 6, 3, '#d62828');
  if (tops.includes('vinegar')) R(cx - 54, y - 22, 6, 14, '#7a4a1a');
}
/* Bếp chiên: chảo dầu sủi bọt + khói */
function drawKitchenFallback(p, t, frying, cook) {
  const { R, disc, g } = p;
  R(0, 0, W, H, '#e9e2d0'); for (let y = 0; y < 120; y += 10) for (let x = (y / 10 % 2) * 10; x < W; x += 20) R(x, y, 19, 9, '#f4eedd');
  R(0, 120, W, 60, '#7a5a3a'); R(0, 120, W, 4, '#5a3e24');
  // chảo dầu
  R(30, 96, 90, 26, '#3a3a40'); R(34, 100, 82, 18, '#c98a1a'); R(26, 94, 98, 4, '#55555c'); R(120, 104, 22, 4, '#222');
  if (frying && !reduceMotion) for (let k = 0; k < 12; k++) { const ph = ((t / 180) + k / 12) % 1; disc(38 + hash(k, 2) * 74, 114 - ph * 12, 1 + (k % 2), 1 + (k % 2), '#ffe7a0'); }
  for (let k = 0; k < 4; k++) R(44 + k * 18, 102, 12, 5, mix(RAW, GOLD, cook));
  if (frying || cook > 0.95) { g.globalAlpha = 0.45; for (let k = 0; k < 5; k++) { const ph = ((t / 900) + k / 5) % 1; disc(50 + k * 14 + Math.sin(t / 300 + k) * 3, 92 - ph * 40, 4 + ph * 4, 3 + ph * 3, '#ffffff'); } g.globalAlpha = 1; }
}

/* Bếp ảnh Gemini: dầu sôi sủi bọt, 3 miếng cá từ trắng bột → vàng giòn, lửa lò, hơi nóng */
const OIL = { x0: 50, x1: 116, y: 89 };
function kitchen(p, t, frying, cook) {
  const g = p.g;
  if (!ready('kitchen')) { drawKitchenFallback(p, t, frying, cook); return; }
  cover(g, SPR.kitchen, 0, 0, W, H);
  const f = reduceMotion ? 0 : Math.sin(t / 90) * 0.05;
  glow(g, 112, 142, 22, '255,140,40', (frying ? 0.55 : 0.3) + f);   // lửa trong lò
  glow(g, 83, 88, 40, '255,190,80', 0.12 + (frying ? 0.1 : 0));
  [0, 1, 2].forEach(i => {   // cá trong chảo
    const x = 64 + i * 18, y = OIL.y + 2 + (i % 2), j = frying && !reduceMotion ? Math.sin(t / 70 + i * 2) * 0.6 : 0;
    if (ready('fishraw')) { g.globalAlpha = 1 - cook; sprite(g, SPR.fishraw, x + j, y, 9, i % 2 ? -1 : 1, 0.05 * (i - 1)); g.globalAlpha = cook; sprite(g, SPR.fishgold, x + j, y, 9, i % 2 ? -1 : 1, 0.05 * (i - 1)); g.globalAlpha = 1; }
  });
  if (frying && !reduceMotion) for (let k = 0; k < 16; k++) { const ph = ((t / 160) + k / 16) % 1, x = OIL.x0 + hash(k, 2) * (OIL.x1 - OIL.x0), y = OIL.y + 5 - ph * 7; g.globalAlpha = 1 - ph; g.fillStyle = '#fff2b0'; g.fillRect(x, y, 1.2, 1.2); g.globalAlpha = 1; }
  if (frying || cook > 0.95) for (let k = 0; k < 6; k++) { const a = ((t / 1100 + k / 6) % 1); glow(g, 60 + k * 10 + Math.sin(t / 300 + k) * 3, 82 - a * 50, 4 + a * 8, '255,255,255', 0.35 * (1 - a)); }
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  capital: { who: 'England · Nước Anh', v: 'v1', en: "Its capital is [London], one of the world's leading financial and cultural centers.", vi: 'Thủ đô là [Luân Đôn], một trong những trung tâm tài chính và văn hóa hàng đầu thế giới.' },
  land: { who: 'England · Nước Anh', v: 'v2', en: 'England is known for its [diverse landscapes], from [rolling hills] in the countryside to [bustling urban areas].', vi: 'Nước Anh nổi tiếng với [cảnh quan đa dạng], từ những [ngọn đồi thoai thoải] ở nông thôn đến các [khu đô thị nhộn nhịp].' },
  tea: { who: 'England · Nước Anh', v: 'v3', en: 'Tea, scones, and puddings are also well-known.', vi: 'Trà, bánh scone và bánh pudding cũng rất nổi tiếng.' },
  appear: { who: 'Fish & Chips', v: 'v4', en: 'It is believed that fish and chips appeared in England in the [19th century].', vi: 'Người ta tin rằng cá và khoai tây chiên xuất hiện ở Anh vào [thế kỷ 19].' },
  when: { who: 'Dòng thời gian', v: 'n1', en: 'When did the earliest fish and chip shop open in London? Choose the right time!', vi: 'Tiệm cá và khoai tây chiên đầu tiên mở ở Luân Đôn khi nào? Chọn đúng mốc nhé!' },
  late: { who: 'Gợi ý', v: 'n2', en: 'Too late! Think of the [19th century].', vi: 'Muộn quá! Hãy nghĩ đến [thế kỷ 19].' },
  shop: { who: 'Fish & Chips', v: 'v5', en: 'The earliest fish and chip shop opened in London during the [1860s].', vi: 'Tiệm cá và khoai tây chiên đầu tiên mở ở Luân Đôn vào [những năm 1860].' },
  national: { who: 'Fish & Chips', v: 'v6', en: "Since then people have considered fish and chips to be England's [national dish], and it is now a common [takeaway] in the United Kingdom.", vi: 'Từ đó, người ta coi cá và khoai tây chiên là [món ăn quốc gia] của Anh, và giờ đây nó là món [mang đi] phổ biến ở Vương quốc Anh.' },
  fry: { who: 'Chiên & dọn món', v: 'n3', en: 'Hold the button to fry the fish and chips and serve them hot!', vi: 'Nhấn giữ nút để chiên cá, khoai và dọn ra khi còn nóng!' },
  served: { who: 'Fish & Chips', v: 'v7', en: 'The [basic ingredients] of the dish are fried fish served with chips. Fish and chips is served hot as the main dish in England.', vi: '[Nguyên liệu cơ bản] của món này là cá chiên ăn kèm khoai tây chiên. Ở Anh, món này được dọn nóng như món chính.' },
  toppings: { who: 'Fish & Chips', v: 'v8', en: 'People in different places may add [peas], [vinegar], [lemon], or [ketchup].', vi: 'Người ở các nơi khác nhau có thể thêm [đậu Hà Lan], [giấm], [chanh] hoặc [tương cà].' },
  choose: { who: 'Thêm topping', v: 'n4', en: 'Now choose at least 2 toppings!', vi: 'Giờ hãy chọn ít nhất 2 loại topping!' },
  healthy: { who: 'Fish & Chips', v: 'v9', en: 'Although there is oil and [carbohydrates] in fish and chips, it is [healthier] than other takeaway dishes.', vi: 'Dù có dầu và [tinh bột] trong món này, nó vẫn [tốt cho sức khỏe hơn] các món mang đi khác.' },
  finish: { who: 'Fish & Chips', v: 'v10', en: '[Preserving and promoting] fish and chips is the way English people keep themselves [associated with the past].', vi: '[Gìn giữ và quảng bá] món cá và khoai tây chiên là cách người Anh giữ mình [gắn bó với quá khứ].' }
};
const TOPPINGS = [{ k: 'peas', label: '🟢 Peas', vi: 'đậu Hà Lan' }, { k: 'vinegar', label: '🍶 Vinegar', vi: 'giấm' }, { k: 'lemon', label: '🍋 Lemon', vi: 'chanh' }, { k: 'ketchup', label: '🍅 Ketchup', vi: 'tương cà' }];
const GOLDEN = [
  { icon: '🏪', en: 'London 1860s', vi: 'tiệm đầu tiên ở Luân Đôn, thập niên 1860' }, { icon: '🐟', en: 'Fried Fish & Chips', vi: 'nguyên liệu cơ bản: cá chiên + khoai tây chiên' },
  { icon: '💪', en: 'Healthier Takeaway', vi: 'tốt hơn các món mang đi khác' }, { icon: '🕰️', en: 'Associated with the Past', vi: 'gắn bó với quá khứ, truyền thống' }
];
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', cook: 0, holding: false, tops: [], shake: 0, ring: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.capital);
  const [badge, setBadge] = useState(false);
  const [wrong90, setWrong90] = useState(false);
  const [pct, setPct] = useState(0);
  const [cooked, setCooked] = useState(false);
  const [tops, setTops] = useState([]);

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
    if (scene === 'title') chain([SUBS.capital, SUBS.land, SUBS.tea]);
    if (scene === 'shop') { setBadge(false); setWrong90(false); if (started.current) Sound.play('shopBell'); chain([SUBS.appear, SUBS.when]); }
    if (scene === 'fry') { g.cook = 0; g.holding = false; g.tops = []; setPct(0); setCooked(false); setTops([]); say(SUBS.fry); }
    if (scene === 'finish') { say(SUBS.finish); saveProgress({ story: 1 }); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, siz = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (g.scene === 'fry' && g.holding && g.cook < 1) {
        g.cook = Math.min(1, g.cook + dt / 4800);
        siz += dt; if (siz > 340) { siz = 0; Sound.play('sizzle'); }
        const v = Math.floor(g.cook * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.cook);
        if (g.cook >= 1) { g.holding = false; Sound.play('done'); setCooked(true); clearLater(); chain([SUBS.served, SUBS.toppings, SUBS.choose]); }
      }
      if (g.scene === 'title') {
        england(p, now, I); tea(p, I, 160, 176, now);
      } else if (g.scene === 'shop') {
        const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
        ctx.save(); ctx.translate(sh, 0); shop(p, now, I, g.ring); ctx.restore();
      } else if (g.scene === 'fry') {
        kitchen(p, now, g.holding, g.cook);
        plate(p, I, 232, 168, now, g.cook, g.tops);
      } else if (g.scene === 'finish') {
        england(p, now, I); ctx.fillStyle = 'rgba(10,8,25,.5)'; ctx.fillRect(0, 0, W, H);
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
  const pickTime = k => {
    touch(); if (badge) return;
    clearLater();
    if (k === '1990s') { G.current.shake = performance.now(); setWrong90(true); Sound.play('wrong'); say(SUBS.late); return; }
    G.current.ring = performance.now(); setBadge(true); setWrong90(false); Sound.play('shopBell'); Sound.play('correct'); later(500, () => Sound.play('done'));
    chain([SUBS.shop, SUBS.national]);
  };
  const holdDown = e => {
    const g = G.current; if (g.cook >= 1) return; e.preventDefault();
    touch(); g.holding = true; Sound.play('sizzle');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const toggleTop = k => {
    touch(); const g = G.current;
    const had = g.tops.length;
    g.tops = g.tops.includes(k) ? g.tops.filter(x => x !== k) : [...g.tops, k]; setTops(g.tops); Sound.play('pop');
    if (had < 2 && g.tops.length >= 2) { clearLater(); Sound.play('correct'); say(SUBS.healthy); }
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none whitespace-nowrap';
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const healthy = tops.length >= 2;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: nước Anh và món cá, khoai tây chiên" />
        {scene === 'title' && <div className="absolute inset-x-[8%] top-[22%] bg-black/55 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(6vw, 44px)' }}>ENGLAND &amp; FISH AND CHIPS</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.8vw, 19px)' }}>Nước Anh &amp; món cá, khoai tây chiên</p>
        </div>}
        {scene === 'shop' && <p className="absolute font-pixel text-[#f4ecd0] text-center pointer-events-none leading-none drop-shadow-[2px_2px_0_#000]" data-sign
          style={imgs.londonShopBg ? { left: '20%', width: '60%', top: '15.6%', fontSize: 'min(4vw, 30px)' } : { left: '13.75%', width: '75%', top: '10.5%', fontSize: 'min(3.6vw, 26px)' }}>FISH &amp; CHIPS · LONDON</p>}
        {scene === 'shop' && badge && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[38%] text-center whitespace-nowrap`} data-badge style={{ fontSize: 'min(3.4vw, 24px)' }}>🏅 England's National Dish<br />&amp; Classic Takeaway</p>}
        {scene === 'fry' && <p className={`${tag} left-[2%] top-[3%]`} data-cook style={{ fontSize: 'min(3vw, 20px)' }}>🍳 {cooked ? 100 : pct}% {cooked ? '· HOT! 🔥' : ''}</p>}
        {scene === 'fry' && cooked && <div className="absolute right-[2%] top-[3%] flex flex-col items-end gap-1 pointer-events-none" data-tops>
          {TOPPINGS.filter(t => tops.includes(t.k)).map(t => <p key={t.k} className="font-pixel bg-[#fffbe8] text-slate-900 border-2 border-black px-1 leading-tight" style={{ fontSize: 'min(2.4vw, 16px)' }}>{t.label} · {t.vi}</p>)}
        </div>}
        {scene === 'fry' && healthy && <p className={`${okTag} left-[3%] top-[18%]`} data-healthy style={{ fontSize: 'min(3.2vw, 23px)' }}>💪 Healthier than other<br />takeaway dishes!</p>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[5%] top-[6%] bg-[#fffbe8] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-3 py-2 pointer-events-none font-pixel" data-board>
            <p className="text-sky-800 text-center" style={{ fontSize: 'min(4.2vw, 30px)' }}>🇬🇧 FISH &amp; CHIPS · 4 GOLDEN POINTS</p>
            <ul className="grid grid-cols-2 gap-x-[4%] gap-y-1 mt-1" style={{ fontSize: 'min(2.6vw, 18px)' }}>
              {GOLDEN.map(r => <li key={r.en} className="leading-tight text-slate-900">{r.icon} <b className="underline decoration-yellow-400 decoration-2 underline-offset-4" lang="en">{r.en}</b><br /><span className="text-slate-600">{r.vi}</span></li>)}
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
        {scene === 'fry' && cooked && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3" role="group" aria-label="Chọn topping">
            {TOPPINGS.map(t => (
              <button key={t.k} type="button" data-top={t.k} onClick={() => toggleTop(t.k)} aria-pressed={tops.includes(t.k)}
                className={`min-h-[48px] px-2 border-4 font-pixel text-xl leading-tight ${tops.includes(t.k) ? 'border-emerald-400 bg-emerald-900/70 text-white' : 'border-slate-500 bg-slate-800 text-white hover:border-yellow-300'}`}>
                <span lang="en">{t.label}</span>{tops.includes(t.k) ? ' ✓' : ''}</button>))}
          </div>)}
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => go('shop'))}>🔔 OPEN SHOP</button>}
          {scene === 'shop' && !badge && <>
            <button className={plain} data-time="1860s" onClick={() => pickTime('1860s')}>LONDON - 1860s (19th Century)</button>
            <button className={`${plain} ${wrong90 ? 'ring-4 ring-rose-400' : ''}`} data-time="1990s" onClick={() => pickTime('1990s')}>LONDON - 1990s (20th Century)</button>
          </>}
          {scene === 'shop' && badge && <button className={gold} onClick={click(() => go('fry'))}>NEXT ▶</button>}
          {scene === 'fry' && !cooked && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để chiên và dọn món nóng">
              <span className="relative">🔥 HOLD TO FRY &amp; SERVE HOT</span>
            </button>)}
          {scene === 'fry' && healthy && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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


/* ========================= PHẦN 2: KHÁM PHÁ ẨM THỰC ANH QUỐC ========================= */
// Nguyên văn 4 đoạn; tách câu s0..s16 (bằng chứng + đọc cả bài). Đoạn 1 có 1 lần xuống dòng trước s5 như bản gốc.
const SENTENCES = DECK ? DECK.sentences : [
  'England is a country that is part of the United Kingdom, located on the island of Great Britain.',
  "Its capital is London, one of the world's leading financial and cultural centers.",
  'England is known for its diverse landscapes, from rolling hills in the countryside to bustling urban areas.',
  'English cuisine has evolved over the centuries, fish and chips is a classic English takeaway dish.',
  'Tea, scones, and puddings are also well-known.',
  "England's traditions have been around for hundreds, even thousands of years.",
  'English cuisine is among the deep-rooted traditions that English people are proud to keep alive.',
  'Typical English cuisine has developed over many centuries, and people say that fish and chips is the most English dish of all.',
  'It is believed that fish and chips appeared in England in the 19th century.',
  'The earliest fish and chip shop opened in London during the 1860s.',
  "Since then people have considered fish and chips to be England's national dish, and it is now a common takeaway in the United Kingdom.",
  'The basic ingredients of the dish are fried fish served with chips.',
  'People in different places may add peas, vinegar, lemon, or ketchup.',
  'Fish and chips is served hot as the main dish in England.',
  'Although there is oil and carbohydrates in fish and chips, it is healthier than other takeaway dishes.',
  'Now there are fish and chip shops in many countries, and it is becoming more and more popular in other countries too.',
  'Preserving and promoting fish and chips is the way English people keep themselves associated with the past.'
];
const PARAS = [[0, 1, 2, 3, 4, '\n', 5, 6], [7, 8, 9, 10], [11, 12, 13, 14], [15, 16]];
const VOCAB = DECK ? DECK.vocab : {
  'diverse landscapes': { type: 'n. phr.', vi: 'cảnh quan đa dạng' },
  'rolling hills': { type: 'n. phr.', vi: 'những ngọn đồi thoai thoải, nhấp nhô' },
  'bustling urban areas': { type: 'n. phr.', vi: 'các khu đô thị nhộn nhịp, sầm uất' },
  'deep-rooted traditions': { type: 'n. phr.', vi: 'những truyền thống lâu đời, ăn sâu bám rễ' },
  'national dish': { type: 'n. phr.', vi: 'món ăn quốc gia' },
  'takeaway': { type: 'n./adj.', vi: '(món ăn) mua mang đi' },
  'basic ingredients': { type: 'n. phr.', vi: 'nguyên liệu cơ bản' },
  'carbohydrates': { type: 'n.', vi: 'chất bột đường, tinh bột (carbohydrate)' },
  'preserving and promoting': { type: 'v. phr.', vi: 'gìn giữ và quảng bá (preserve and promote)' },
  'associated with the past': { type: 'phr.', vi: 'gắn bó, gắn liền với quá khứ' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(diverse landscapes|rolling hills|bustling urban areas|deep-rooted traditions|national dish|takeaway|basic ingredients|carbohydrates|Preserving and promoting|associated with the past)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'The capital of England is London.', answer: 'True', ev: 1,
    explain: 'Đúng. Bài đọc: "Its **capital** is **London**" — thủ đô của nước Anh là **Luân Đôn**.' },
  { type: 'tf', q: 'Fish and chips is less healthy than other takeaway dishes.', answer: 'False', ev: 14,
    explain: 'Sai. Dù có dầu và **tinh bột** (carbohydrates), món này vẫn **tốt cho sức khỏe hơn** (healthier) các món **mang đi** khác.' },
  { type: 'gap', q: 'The earliest fish and chip shop opened in London during the ____.', options: ['1860s', '1960s', '1990s', '1760s'], answer: '1860s', ev: 9,
    explain: 'Tiệm đầu tiên mở ở Luân Đôn vào **những năm 1860** (1860s) — tức **thế kỷ 19**.' },
  { type: 'gap', q: 'People in different places may add peas, vinegar, lemon, or ____.', options: ['ketchup', 'sugar', 'chocolate', 'rice'], answer: 'ketchup', ev: 12,
    explain: 'Các topping có thể thêm: **đậu Hà Lan** (peas), **giấm** (vinegar), **chanh** (lemon) hoặc **tương cà** (ketchup).' },
  { type: 'mc', q: 'What are the basic ingredients of fish and chips?', options: ['Fried fish served with chips', 'Tea, scones and puddings', 'Peas and lemon', 'Rice and vegetables'], answer: 'Fried fish served with chips', ev: 11,
    explain: '**Nguyên liệu cơ bản** (basic ingredients) là **cá chiên** ăn kèm **khoai tây chiên**; đậu, giấm, chanh, tương cà chỉ là phần thêm.' },
  { type: 'mc', q: 'Why do English people preserve and promote fish and chips?', options: ['To keep themselves associated with the past', 'To make it cheaper', 'To make it healthier', 'To open more shops in London'], answer: 'To keep themselves associated with the past', ev: 16,
    explain: '**Gìn giữ và quảng bá** món ăn là cách người Anh **gắn bó với quá khứ** — giữ gìn truyền thống.' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "England is located on the island of Great Britain.", answer: "True", ev: 0,
    explain: "Đúng. Nước Anh nằm **trên đảo Great Britain** (located on the island of Great Britain)." },
  { type: 'tf', q: "Fish and chips appeared in England in the 18th century.", answer: "False", ev: 8,
    explain: "Sai. Người ta tin rằng món này xuất hiện vào **thế kỷ 19** (the 19th century)." },
  { type: 'tf', q: "Fish and chip shops can only be found in the United Kingdom.", answer: "False", ev: 15,
    explain: "Sai. Ngày nay **nhiều nước** (many countries) cũng có cửa hàng fish and chips." },
  { type: 'tf', q: "Fish and chips is served hot.", answer: "True", ev: 13,
    explain: "Đúng. Món này được **dọn nóng** (served hot) làm món chính." },
  { type: 'gap', q: "London is one of the world's leading financial and cultural ____.", options: ["centers", "islands", "villages", "dishes"], answer: "centers", ev: 1,
    explain: "Luân Đôn là một trong những **trung tâm** (centers) tài chính và văn hóa hàng đầu thế giới." },
  { type: 'gap', q: "Typical English cuisine has ____ over many centuries.", options: ["developed", "disappeared", "stopped", "closed"], answer: "developed", ev: 7,
    explain: "Ẩm thực Anh đã **phát triển** (developed) qua nhiều thế kỷ." },
  { type: 'gap', q: "People have considered fish and chips to be England's national ____.", options: ["dish", "team", "flag", "park"], answer: "dish", ev: 10,
    explain: "Fish and chips được xem là **món ăn quốc gia** (national dish) của Anh." },
  { type: 'gap', q: "Fish and chips is becoming more and more ____ in other countries.", options: ["popular", "dangerous", "difficult", "traditional"], answer: "popular", ev: 15,
    explain: "Món này ngày càng **phổ biến** (popular) ở các nước khác." },
  { type: 'mc', q: "What are England's landscapes like?", options: ["They are diverse, from rolling hills to bustling urban areas.", "They are flat, with only farms and small villages.", "They are covered with deserts and high mountains.", "They are full of forests, without any big cities."], answer: "They are diverse, from rolling hills to bustling urban areas.", ev: 2,
    explain: "Nước Anh có **cảnh quan đa dạng** (diverse landscapes): từ đồi thoai thoải đến đô thị nhộn nhịp." },
  { type: 'mc', q: "Where did the earliest fish and chip shop open?", options: ["In London", "In Scotland", "In the countryside", "In another country"], answer: "In London", ev: 9,
    explain: "Cửa hàng fish and chips **đầu tiên** (the earliest) mở ở **Luân Đôn**." },
  { type: 'mc', q: "What do people say about fish and chips?", options: ["It is the most English dish of all.", "It is the most expensive dish in England.", "It is a new dish from another country.", "It is only good for breakfast."], answer: "It is the most English dish of all.", ev: 7,
    explain: "Người ta nói fish and chips là **món ăn đậm chất Anh nhất** (the most English dish of all)." },
  { type: 'mc', q: "Which of these are also well-known in England?", options: ["Tea, scones, and puddings", "Noodles and spring rolls", "Pizza and pasta", "Rice and curry"], answer: "Tea, scones, and puddings", ev: 4,
    explain: "**Trà, bánh scone và bánh pudding** cũng nổi tiếng ở Anh." }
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
      <h3 className="font-pixel text-2xl px-3 py-1 border-b-4 border-slate-900 bg-sky-300 text-sky-950">🇬🇧 ENGLAND &amp; FISH AND CHIPS</h3>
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
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · England"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🐟 Khám phá ẩm thực Anh Quốc</h2>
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã khám phá trọn ẩm thực Anh Quốc.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">FISH &amp; CHIPS</h1>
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
