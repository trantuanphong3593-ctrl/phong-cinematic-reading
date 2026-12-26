/* =====================================================================
   STREET PAINTING FESTIVAL — Bài 31, Lớp 7 · Unit 3 · Test Yourself (Workbook) · Reading
   Phần 1: Intro canvas 320x180 (4 cảnh): phố lễ hội Lake Worth có dây cờ bay + hộp phấn → chọn nguồn gốc (thế kỷ 16 · phấn trên vỉa hè)
     → giữ nút vẽ phấn lên vỉa hè (tranh hiện dần, bộ đếm 600 họa sĩ / 100.000 du khách) → bảng 4 điểm vàng.
     Giọng AI Kokoro: bài đọc bf_isabella (Anh-Anh), câu hướng dẫn af_heart; 16th / 1994 / 100,000 viết lại cách đọc (tools/viet.py).
   Phần 2: Game bài học "Nghệ sĩ đường phố 16-bit" (Tailwind, 2 cột), nút Nghe cả bài. Phần 3: Luyện tập (Practice.jsx).
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (5/12/2026, tools/gen-street-img.py); vỉa hè đã vẽ xong & họa sĩ thứ hai là ảnh riêng (SPR).
     Canvas vẽ gấp đôi (K = 2). Ô ảnh nào giáo viên xoá / tải lỗi thì vẫn dùng tranh pixel tự vẽ. Dây cờ lễ hội vẽ bằng code.
   Âm thanh retro tự tạo bằng Web Audio (phấn sột soạt, đếm số, bấm nút, đúng/sai, nhạc hoàn thành). Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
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
import IMG_FEST from './img/festival.webp';
import IMG_PAVE from './img/pave.webp';
import IMG_PAINTED from './img/painted.webp';
import IMG_BOX from './img/chalkbox.png';
import IMG_ARTIST from './img/artist.png';
import IMG_ARTIST2 from './img/artist2.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/street.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  festivalStreetBg: IMG_FEST,     // con phố lễ hội Lake Worth: cửa hàng pastel, hàng cọ, ô tranh phấn trên đường (16:9) — ảnh Gemini 16-bit 5/12/2026
  chalkPavementBg: IMG_PAVE,      // vỉa hè cận cảnh, khung phấn trắng còn trống (bản đã vẽ xong nằm trong SPR.painted)
  chalkBoxSprite: IMG_BOX,        // hộp phấn màu — PNG tách nền
  streetArtistSprite: IMG_ARTIST  // họa sĩ đường phố quỳ vẽ phấn — PNG tách nền
};
/* Ảnh Gemini dùng riêng trong game (không nằm trong modal ảnh) */
const SPR = {};
Object.entries({ painted: IMG_PAINTED, artist2: IMG_ARTIST2 })
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  festivalStreetBg: { name: 'Con phố lễ hội Lake Worth', hint: 'Ảnh ngang 16:9 (vd 640x360); chừa khoảng giữa cho tiêu đề' },
  chalkPavementBg: { name: 'Vỉa hè vẽ phấn (cận cảnh)', hint: 'Ảnh ngang 16:9; game làm xám ảnh rồi tô màu lại khi giữ nút vẽ' },
  chalkBoxSprite: { name: 'Hộp phấn màu (tách nền)', hint: 'PNG nền trong suốt' },
  streetArtistSprite: { name: 'Họa sĩ đường phố (tách nền)', hint: 'PNG nền trong suốt, nhân vật quay sang phải (đứng bên trái tranh)' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-31';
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

/* ========================= TRANH PIXEL BÀI 31 ========================= */
/* Vẽ một lần vào canvas phụ 320x180 rồi dùng lại (tranh tự vẽ khá nhiều điểm ảnh) */
const CACHE = {};
function cached(key, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const q = c.getContext('2d'); q.imageSmoothingEnabled = false; fn(pen(q)); return (CACHE[key] = c);
}
const CHALK = ['#ff6b8a', '#ffd166', '#6ad8ff', '#8ef08a', '#b48cff', '#ff9a4a', '#ffffff'];
/* Phố lễ hội nhìn thẳng xuống lòng đường (điểm tụ giữa khung, như ảnh Gemini) */
function drawFestFallback(p) {
  const { R, P, disc, line, g } = p, VX = 160, VY = 80;
  p.sky(0, VY, '#4aa3ea', '#cdeefc');
  [[40, 18], [210, 12], [280, 30]].forEach(([x, y]) => { disc(x, y, 16, 5, '#ffffff'); disc(x + 12, y - 4, 10, 5, '#ffffff'); disc(x - 11, y - 1, 8, 4, '#eaf6ff'); });
  R(120, VY - 3, 80, 3, '#2f8fd0');                                                                                // biển ở cuối phố
  // dãy cửa hàng màu pastel hai bên (thu nhỏ dần về điểm tụ)
  const SH = ['#f28c7a', '#7fd3c4', '#f6d06a', '#f3a6c8', '#9fc4f2', '#c8e6a0'];
  for (const side of [-1, 1]) for (let i = 0; i < 150; i++) {
    const x = side < 0 ? i : W - 1 - i, s = 1 - i / 156, top = VY - 64 * s, bot = VY + 34 * s, k = Math.floor(Math.log(1 / s) * 5);
    R(x, top, 1, bot - top, SH[(k + (side > 0 ? 3 : 0)) % 6]);
    if (i % Math.max(2, Math.round(10 * s)) === 0) R(x, top, 1, 3, '#ffffff');
    if ((i % Math.max(3, Math.round(22 * s))) < Math.max(1, 7 * s)) R(x, top + (bot - top) * 0.38, 1, (bot - top) * 0.3, '#3a5a78');   // cửa kính
    R(x, top + (bot - top) * 0.22, 1, Math.max(1, 5 * s), k % 2 ? '#e8504a' : '#ffffff');                                       // mái hiên sọc
  }
  // vỉa hè + lòng đường (vẽ từng hàng theo độ sâu)
  for (let y = VY; y < H; y++) {
    const s = (y - VY) / (H - VY), hw = 16 + 150 * s, sw = hw + 10 + 50 * s;
    R(VX - sw, y, sw - hw, 1, '#d8cbb4'); R(VX + hw, y, sw - hw, 1, '#d8cbb4'); R(VX - hw, y, hw * 2, 1, '#6f6a72');
    if (s > 0.02) { const z = 1 / s, row = Math.floor(z * 1.6), f = z * 1.6 - row;
      if (f > 0.25 && row < 14) for (let c = 0; c < 3; c++) {                                                                    // ô tranh phấn trên đường
        const x0 = VX - hw + hw * 2 * (c / 3 + 0.03), x1 = VX - hw + hw * 2 * ((c + 1) / 3 - 0.03);
        const col = CHALK[Math.floor(hash(row, c) * 6)], col2 = CHALK[Math.floor(hash(c, row + 9) * 6)];
        R(x0, y, x1 - x0, 1, (y + c) % 3 ? col : col2);
        if (f < 0.3 || f > 0.97) R(x0, y, x1 - x0, 1, '#f4f4f4');
      } }
  }
  for (let k = 0; k < 120; k++) P(hash(k, 3) * W, VY + 8 + hash(k, 4) * 92, '#8a858c');
  // cọ & đèn đường
  [[18, 176, 1.2], [70, 138, 0.75], [104, 112, 0.5], [128, 98, 0.3], [302, 176, 1.2], [250, 138, 0.75], [216, 112, 0.5], [192, 98, 0.3]].forEach(([x, by, s], i) => {
    for (let k = 0; k < 90 * s; k++) R(x + Math.sin(k / 20) * 3 * s, by - k, Math.max(1, 3 * s), 1, k % 6 < 3 ? '#8a6a44' : '#7a5a38');
    const tx = x + Math.sin(90 * s / 20) * 3 * s, ty = by - 90 * s;
    for (let a = 0; a < 7; a++) { const an = -Math.PI + a * Math.PI / 6; line(tx, ty, tx + Math.cos(an) * 22 * s, ty + Math.sin(an) * 9 * s + 8 * s, i % 2 ? '#2f8a3a' : '#3fa04a'); line(tx, ty + 1, tx + Math.cos(an) * 20 * s, ty + Math.sin(an) * 8 * s + 9 * s, '#1f6a2a'); }
  });
  g.globalAlpha = 1;
}
/* Vỉa hè nhựa đường cận cảnh, khung phấn trắng, chưa vẽ gì */
const FR = { x: 40, y: 18, w: 240, h: 128 };
function drawPaveFallback(p) {
  const { R, P } = p;
  R(0, 0, W, H, '#6c6870');
  for (let k = 0; k < 2600; k++) { const x = hash(k, 11) * W, y = hash(k, 12) * H, v = hash(k, 13); P(x, y, v > 0.6 ? '#7e7a84' : v > 0.3 ? '#5c5860' : '#868290'); }
  for (let x = 0; x < W; x += 2) { if (hash(x, 5) > 0.2) P(x, 160 + Math.round(hash(x, 6) * 2), '#58545c'); }                   // khe nứt nhẹ
  const { x, y, w, h } = FR;
  for (let i = 0; i < w; i++) { if (hash(i, 1) > 0.08) { P(x + i, y, '#eeeeee'); P(x + i, y + h, '#eeeeee'); } if (hash(i, 2) > 0.5) P(x + i, y + 1, '#c8c8c8'); }
  for (let j = 0; j < h; j++) { if (hash(j, 3) > 0.08) { P(x, y + j, '#eeeeee'); P(x + w, y + j, '#eeeeee'); } }
  [[52, 166, '#ff6b8a'], [72, 170, '#ffd166'], [250, 168, '#6ad8ff'], [272, 164, '#8ef08a']].forEach(([cx, cy, c]) => { R(cx, cy, 10, 3, c); R(cx, cy + 3, 10, 1, '#00000055'); });   // phấn rơi
  for (let k = 0; k < 60; k++) P(40 + hash(k, 21) * 240, 156 + hash(k, 22) * 20, CHALK[k % 7]);
}
/* Bức tranh phấn rực rỡ trong khung: trời, mặt trời, sóng biển, rùa biển, hoa */
function drawPaintingFallback(p) {
  const { R, P, disc, line } = p, { x, y, w, h } = FR;
  drawPaveFallback(p);
  for (let j = 1; j < h; j++) { const t = j / h; R(x + 1, y + j, w - 1, 1, t < 0.5 ? mix('#5ab8f0', '#ffe2a0', t * 2) : mix('#2a8ad8', '#1f5aa8', (t - 0.5) * 2)); }
  disc(x + w * 0.7, y + 34, 18, 18, '#ffd23a'); disc(x + w * 0.7, y + 34, 12, 12, '#fff27a');
  for (let a = 0; a < 12; a++) { const an = a * Math.PI / 6; line(x + w * 0.7 + Math.cos(an) * 22, y + 34 + Math.sin(an) * 22, x + w * 0.7 + Math.cos(an) * 30, y + 34 + Math.sin(an) * 30, '#ff9a2a'); }
  for (let r = 0; r < 4; r++) for (let i = 1; i < w; i++) { const yy = y + 70 + r * 14 + Math.round(Math.sin(i / 9 + r) * 3); R(x + i, yy, 1, 2, '#e8f8ff'); P(x + i, yy + 2, '#6ad8ff'); }
  disc(x + 70, y + 100, 18, 11, '#3a9a4a'); disc(x + 70, y + 100, 13, 7, '#6ac85a');                                                    // rùa biển
  [[x + 50, y + 92], [x + 90, y + 92], [x + 50, y + 110], [x + 90, y + 110]].forEach(([a, b]) => disc(a, b, 5, 3, '#2f8a3a'));
  disc(x + 93, y + 100, 5, 4, '#4ab05a'); P(x + 95, y + 99, '#102010');
  for (let k = 0; k < 6; k++) { const fx = x + 18 + k * 40, fy = y + h - 8; for (let a = 0; a < 5; a++) disc(fx + Math.cos(a * 1.26) * 4, fy + Math.sin(a * 1.26) * 4, 3, 3, CHALK[k % 6]); disc(fx, fy, 2, 2, '#ffe680'); }
  for (let k = 0; k < 900; k++) { const xx = x + 1 + hash(k, 31) * (w - 2), yy = y + 1 + hash(k, 32) * (h - 2); P(xx, yy, hash(k, 33) > 0.5 ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.12)'); }   // vân phấn
}
/* Hộp phấn màu (đáy giữa cx, by) */
function drawChalkBox(p, cx, by, s = 1) {
  const { R } = p, w = 44 * s, h = 18 * s, x = cx - w / 2, y = by - h;
  for (let i = 0; i < 7; i++) { const sx = x + 3 * s + i * 5.6 * s; R(sx, y - 12 * s + (i % 2) * 2 * s, 4 * s, 16 * s, CHALK[i]); R(sx, y - 12 * s + (i % 2) * 2 * s, 4 * s, 2 * s, '#ffffff99'); }
  R(x, y, w, h, '#e8504a'); R(x, y, w, 3 * s, '#ff7a6a'); R(x, by - 2 * s, w, 2 * s, '#a8302a'); R(x + 6 * s, y + 6 * s, w - 12 * s, 7 * s, '#fff2c0');
  for (let i = 0; i < 6; i++) R(x + 9 * s + i * 5 * s, y + 8 * s, 3 * s, 3 * s, CHALK[i]);
}
/* Họa sĩ quỳ vẽ (tranh tự vẽ, nhìn ngang quay sang trái), arm = góc tay đang vẽ */
function drawArtist(p, x, by, arm) {
  const { R, disc } = p;
  R(x - 2, by - 6, 16, 6, '#3a4a7a'); R(x + 10, by - 4, 6, 4, '#2a2a2a');                       // chân quỳ + giày
  R(x - 2, by - 24, 12, 18, '#e8504a'); R(x - 2, by - 18, 12, 2, '#ffffff');                   // áo
  disc(x + 3, by - 30, 6, 6, '#f1c9a0'); R(x - 3, by - 37, 12, 4, '#ffd166'); R(x - 5, by - 34, 16, 2, '#ffd166');   // đầu + mũ lưỡi trai
  R(x - 3, by - 31, 2, 2, '#2a1a10');
  const ax = x - 6 - Math.round(arm * 3), ay = by - 12 + Math.round(arm * 2);
  R(ax, ay, 9, 3, '#f1c9a0'); R(ax - 3, ay + 1, 3, 2, '#6ad8ff');                              // tay cầm phấn
}
/* Dây cờ lễ hội bay nhẹ (vẽ bằng code, đặt trên cả ảnh mặc định lẫn tranh tự vẽ) */
function bunting(g, t, rows) {
  rows.forEach(([x0, y0, x1, y1, sag, n, sc], r) => {
    g.strokeStyle = 'rgba(60,40,30,.8)'; g.lineWidth = 0.6; g.beginPath();
    for (let i = 0; i <= 40; i++) { const u = i / 40, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(Math.PI * u) * sag; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(Math.PI * u) * sag;
      const sw = reduceMotion ? 0 : Math.sin(t / 380 + i * 0.9 + r) * 1.6 * sc;
      g.fillStyle = CHALK[(i + r * 2) % 6]; g.beginPath(); g.moveTo(x - 3 * sc, y); g.lineTo(x + 3 * sc, y); g.lineTo(x + sw, y + 7 * sc); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x - 3 * sc, y, 6 * sc, 0.8);
    }
  });
}
const BUNT = [[-4, 10, 324, 14, 16, 22, 1.25], [60, 44, 260, 46, 8, 16, 0.75], [110, 62, 210, 63, 4, 12, 0.45]];
function festStreet(p, t, imgs) {
  const g = p.g, im = imgs.festivalStreetBg;
  if (im) cover(g, im, 0, 0, W, H); else g.drawImage(cached('fest', drawFestFallback), 0, 0, W, H);
  softClouds(g, t, [10, 26], 0.18);
  bunting(g, t, BUNT);
}
/* Vỉa hè vẽ phấn: nền trống + bức tranh hiện dần theo từng ô (prog 0→1) */
const TILE = 8, TCOLS = W / TILE, TROWS = Math.ceil(H / TILE);
const ORDER = (() => {   // thứ tự tô: quét từ trái sang phải, hơi lượn theo hàng (giống tay họa sĩ)
  const a = []; for (let r = 0; r < TROWS; r++) for (let c = 0; c < TCOLS; c++) a.push([c, r, c + hash(c, r) * 5 + (r % 6) * 0.3]);
  return a.sort((u, v) => u[2] - v[2]);
})();
const PAINT = {};
function paveLayers(imgs) {   // trả về { base, paint } là 2 canvas cùng kích thước W*K x H*K
  const im = imgs.chalkPavementBg, def = isDef(im, 'chalkPavementBg') && ready('painted');
  const key = !im ? 'fallback' : def ? 'default' : im.src;
  if (PAINT.key === key && PAINT.base) return PAINT;
  const mk = () => { const c = document.createElement('canvas'); c.width = W * K; c.height = H * K; const q = c.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; return [c, q]; };
  const [b, bq] = mk(), [c, cq] = mk();
  if (!im) { bq.imageSmoothingEnabled = cq.imageSmoothingEnabled = false; bq.drawImage(cached('pave', drawPaveFallback), 0, 0, W * K, H * K); cq.drawImage(cached('paint', drawPaintingFallback), 0, 0, W * K, H * K); }
  else if (def) { cover(bq, im, 0, 0, W * K, H * K); cover(cq, SPR.painted, 0, 0, W * K, H * K); }
  else {   // ảnh giáo viên tải lên: nền xám nhạt dần → tô lại màu thật
    cover(cq, im, 0, 0, W * K, H * K); cover(bq, im, 0, 0, W * K, H * K);
    try { const d = bq.getImageData(0, 0, W * K, H * K), a = d.data; for (let i = 0; i < a.length; i += 4) { const v = (a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11) * 0.75 + 30; a[i] = a[i + 1] = a[i + 2] = v; } bq.putImageData(d, 0, 0); }
    catch (e) { bq.fillStyle = 'rgba(70,70,80,.72)'; bq.fillRect(0, 0, W * K, H * K); }   // ảnh từ link khác miền: phủ xám
  }
  PAINT.key = key; PAINT.base = b; PAINT.paint = c; return PAINT;
}
function pavement(p, imgs, prog) {
  const g = p.g, L = paveLayers(imgs), n = Math.round(ORDER.length * Math.max(0, Math.min(1, prog)));
  g.imageSmoothingEnabled = false; g.drawImage(L.base, 0, 0, W * K, H * K, 0, 0, W, H);
  for (let i = 0; i < n; i++) { const [c, r] = ORDER[i]; g.drawImage(L.paint, c * TILE * K, r * TILE * K, TILE * K, TILE * K, c * TILE, r * TILE, TILE, TILE); }
  return n ? ORDER[n - 1] : null;
}
/* Nét phấn vẽ tay ở cảnh 2 (ngôi sao, trái tim, mặt trời) hiện dần theo prog */
const DOODLES = [
  { c: '#ffd166', pts: [[52, 40], [60, 22], [68, 40], [48, 29], [72, 29], [52, 40]] },
  { c: '#ff6b8a', pts: [[256, 34], [248, 26], [252, 20], [256, 24], [260, 20], [264, 26], [256, 34]] },
  { c: '#6ad8ff', pts: [[40, 120], [52, 112], [64, 120], [76, 112], [88, 120], [100, 112]] },
  { c: '#8ef08a', pts: [[230, 118], [244, 104], [258, 118], [272, 104], [286, 118]] }
];
function doodles(g, prog) {
  g.lineCap = g.lineJoin = 'round';
  DOODLES.forEach((d, k) => {
    const f = Math.max(0, Math.min(1, prog * DOODLES.length - k)); if (!f) return;
    const segs = d.pts.length - 1, upto = f * segs;
    for (const [off, a, lw] of [[0, 1, 2.2], [0.6, 0.45, 1]]) {
      g.strokeStyle = d.c; g.globalAlpha = a; g.lineWidth = lw; g.beginPath(); g.moveTo(d.pts[0][0] + off, d.pts[0][1]);
      for (let i = 1; i <= Math.ceil(upto); i++) { const [x0, y0] = d.pts[i - 1], [x1, y1] = d.pts[i], u = Math.min(1, upto - (i - 1)); g.lineTo(x0 + (x1 - x0) * u + off, y0 + (y1 - y0) * u); }
      g.stroke();
    }
    g.globalAlpha = 1;
  });
}
/* Bụi phấn bay lên ở chỗ vừa tô */
function dust(g, list, now) {
  list.forEach(d => { const a = (now - d.t0) / 700; if (a < 0 || a > 1) return; g.globalAlpha = 1 - a; g.fillStyle = d.c; g.fillRect(d.x + d.vx * a * 10, d.y - a * 9 + a * a * 4, 1.4, 1.4); });
  g.globalAlpha = 1;
}
function chalkBox(p, imgs, cx, by, h, t) {
  const im = imgs.chalkBoxSprite;
  if (im) { p.g.save(); p.g.translate(cx, by); p.g.scale(1, 0.22); glow(p.g, 0, 0, h * 0.6, '0,0,0', 0.35); p.g.restore(); sprite(p.g, im, cx, by, h, 1, 0, reduceMotion ? 0 : Math.sin(t / 500) * 0.015); }
  else drawChalkBox(p, cx, by, h / 30);
}
function artist(p, imgs, x, by, h, t, active, flip = 1, key = 'streetArtistSprite', alt = null) {
  const im = alt || imgs[key];
  const arm = active && !reduceMotion ? Math.sin(t / 90) : 0;
  if (im) { p.g.save(); p.g.translate(x, by); p.g.scale(1, 0.2); glow(p.g, 0, 0, h * 0.45, '0,0,0', 0.35); p.g.restore(); sprite(p.g, im, x, by, h, flip, arm * 0.035, reduceMotion ? 0 : Math.sin(t / 600) * 0.01); }
  else { p.g.save(); p.g.translate(x, 0); p.g.scale(-flip, 1); drawArtist(p, -6, by, arm); p.g.restore(); }   // tranh tự vẽ quay trái → lật cho quay vào tranh
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  old: { who: 'Street Painting', v: 'v1', en: '[Street painting] - or [street art] - is an old type of art.', vi: '[Vẽ tranh đường phố] - hay [nghệ thuật đường phố] - là một loại hình nghệ thuật lâu đời.' },
  go: { who: 'Lễ hội', v: 'n0', en: "Pick up the [chalk] and let's go to the festival!", vi: 'Cầm [phấn] lên và cùng đến lễ hội nào!' },
  ask: { who: 'Câu hỏi', v: 'n1', en: 'When did street painting begin? Choose the right answer!', vi: 'Vẽ tranh đường phố bắt đầu từ khi nào? Chọn đáp án đúng nhé!' },
  oil: { who: 'Gợi ý', v: 'n2', en: 'Not [oil on canvas]! Street artists draw on the [pavement].', vi: 'Không phải [sơn dầu trên vải]! Họa sĩ đường phố vẽ trên [vỉa hè].' },
  c16: { who: 'Street Painting', v: 'v2', en: 'In the [16th century] artists began to draw on the [pavement] using [chalk].', vi: 'Vào [thế kỷ 16], các họa sĩ bắt đầu vẽ trên [vỉa hè] bằng [phấn].' },
  today: { who: 'Street Painting', v: 'v3', en: 'Today, you can see street painting [events] everywhere. They [attract] many people who come to enjoy and [take part in] them.', vi: 'Ngày nay, bạn có thể thấy các [sự kiện] vẽ tranh đường phố ở khắp nơi. Chúng [thu hút] nhiều người đến thưởng thức và [tham gia].' },
  free: { who: 'Street Painting', v: 'v4', en: 'Many of them are [free] too. So [join in] and become an artist yourself!', vi: 'Nhiều sự kiện còn [miễn phí] nữa. Vậy hãy [tham gia] và tự mình trở thành họa sĩ nhé!' },
  lake: { who: 'Lake Worth, USA', v: 'v5', en: 'One of the largest events in the United States is the [Lake Worth Street Painting Festival].', vi: 'Một trong những sự kiện lớn nhất ở Hoa Kỳ là [Lễ hội Vẽ tranh Đường phố Lake Worth].' },
  hold: { who: 'Vẽ phấn', v: 'n3', en: 'Hold the button to draw on the [pavement]!', vi: 'Nhấn giữ nút để vẽ lên [vỉa hè]!' },
  began: { who: 'Lake Worth Festival', v: 'v6', en: 'It began in [1994] and now [occurs] every [February] with the [support] of artists and [volunteers]. It is [free for everyone].', vi: 'Lễ hội bắt đầu năm [1994] và nay [diễn ra] vào mỗi [tháng Hai] với sự [hỗ trợ] của các họa sĩ và [tình nguyện viên]. Lễ hội [miễn phí cho mọi người].' },
  visitors: { who: 'Lake Worth Festival', v: 'v7', en: 'About [100,000 visitors] come to enjoy it.', vi: 'Khoảng [100.000 du khách] đến thưởng thức lễ hội.' },
  gallery: { who: 'Lake Worth Festival', v: 'v8', en: 'About [600 artists] work on the pavement to make the street a huge [art gallery]!', vi: 'Khoảng [600 họa sĩ] vẽ trên vỉa hè, biến con phố thành một [phòng trưng bày nghệ thuật] khổng lồ!' },
  finish: { who: 'Tổng kết', v: 'n4', en: '[Join in] and become a street artist yourself!', vi: 'Hãy [tham gia] và tự mình trở thành họa sĩ đường phố nhé!' }
};
const POINTS = [
  { icon: '🖍️', en: '16th Century & Chalk', vi: 'từ thế kỷ 16, vẽ bằng phấn trên vỉa hè' },
  { icon: '📍', en: 'Lake Worth USA - 1994', vi: 'lễ hội ở Lake Worth (Mỹ), bắt đầu năm 1994' },
  { icon: '📅', en: 'Every February & Free', vi: 'diễn ra mỗi tháng Hai, miễn phí cho mọi người' },
  { icon: '🎨', en: '600 Artists & 100,000 Visitors', vi: 'khoảng 600 họa sĩ và 100.000 du khách' }
];
const plainText = s => s.replace(/[[\]]/g, '');
const fmt = n => n.toLocaleString('en-US');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', paint: 0, holding: false, doodle: 0, picked: false, dust: [], shake: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.old);
  const [pct, setPct] = useState(0);
  const [painted, setPainted] = useState(false);
  const [picked, setPicked] = useState(false);
  const [wrongOil, setWrongOil] = useState(false);
  const [today, setToday] = useState(false);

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
    if (scene === 'title') chain([SUBS.old, SUBS.go]);
    if (scene === 'origin') { g.picked = false; g.doodle = 0; setPicked(false); setWrongOil(false); setToday(false); chain([SUBS.ask]); }
    if (scene === 'draw') { g.paint = 0; g.holding = false; g.dust = []; setPct(0); setPainted(false); chain([SUBS.lake, SUBS.hold]); }
    if (scene === 'finish') { say(SUBS.finish); saveProgress({ story: 1 }); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, scr = 0, cnt = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (g.scene === 'draw' && g.holding && g.paint < 1) {
        g.paint = Math.min(1, g.paint + dt / 6500);
        scr += dt; if (scr > 150 + Math.random() * 90) { scr = 0; Sound.play('chalk'); }
        cnt += dt; if (cnt > 110) { cnt = 0; Sound.play('count'); }
        const v = Math.floor(g.paint * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.paint);
        if (g.paint >= 1) { g.holding = false; Sound.play('done'); later(700, () => Sound.play('sparkle')); setPainted(true); clearLater(); chain([SUBS.began, SUBS.visitors, SUBS.gallery]); }
      }
      if (g.scene === 'draw' && g.paint === 0) lastPct = -1;
      if (g.scene === 'origin' && g.picked && g.doodle < 1) g.doodle = reduceMotion ? 1 : Math.min(1, g.doodle + dt / 2600);

      if (g.scene === 'title') {
        festStreet(p, now, I);
        glow(ctx, 160, 168, 40, '255,240,190', 0.35);
        chalkBox(p, I, 160, 176 - (reduceMotion ? 0 : Math.abs(Math.sin(now / 420)) * 2), 40, now);
        if (!reduceMotion) for (let k = 0; k < 5; k++) { const a = now / 400 + k * 1.26; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(now / 160 + k); ctx.fillStyle = CHALK[k]; ctx.fillRect(160 + Math.cos(a) * 30, 154 + Math.sin(a) * 9, 1.5, 1.5); }
        ctx.globalAlpha = 1;
      } else if (g.scene === 'origin') {
        const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
        ctx.save(); ctx.translate(sh, 0);
        pavement(p, I, 0); ctx.fillStyle = 'rgba(10,10,20,.25)'; ctx.fillRect(0, 0, W, H);
        doodles(ctx, g.doodle);
        glow(ctx, 160, 120, 50, '255,230,160', g.picked ? 0.4 : 0.22);
        chalkBox(p, I, 160, 150, 64, now);
        ctx.restore();
      } else if (g.scene === 'draw') {
        const tip = pavement(p, I, g.paint);
        if (g.holding && tip && !reduceMotion && Math.random() < 0.6) g.dust.push({ x: tip[0] * TILE + Math.random() * TILE, y: tip[1] * TILE + Math.random() * TILE, vx: Math.random() * 2 - 1, t0: now, c: CHALK[Math.floor(Math.random() * 7)] });
        g.dust = g.dust.filter(d => now - d.t0 < 700); dust(ctx, g.dust, now);
        if (tip && g.holding && !reduceMotion) { glow(ctx, tip[0] * TILE + 4, tip[1] * TILE + 4, 9, '255,255,255', 0.35); }
        const def = isDef(I.streetArtistSprite, 'streetArtistSprite');
        if (def && ready('artist2')) artist(p, I, 284, 178, 64, now + 300, g.holding, -1, null, SPR.artist2);   // họa sĩ nữ bên phải, quay vào tranh
        artist(p, I, 40, 178, 66, now, g.holding);
        if (g.paint >= 1 && !reduceMotion) for (let k = 0; k < 8; k++) { const a = now / 500 + k * 0.785; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(now / 140 + k); ctx.fillStyle = '#fff6c0'; ctx.fillRect(160 + Math.cos(a) * 110, 84 + Math.sin(a) * 62, 1.5, 1.5); }
        ctx.globalAlpha = 1;
      } else if (g.scene === 'finish') {
        festStreet(p, now, I); ctx.fillStyle = 'rgba(10,8,25,.5)'; ctx.fillRect(0, 0, W, H);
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
    const g = G.current; if (g.paint >= 1) return; e.preventDefault();
    touch(); g.holding = true; Sound.play('chalk');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const pickOrigin = k => {
    touch(); if (picked) return;
    clearLater();
    if (k === 'oil') { G.current.shake = performance.now(); setWrongOil(true); Sound.play('wrong'); say(SUBS.oil); return; }
    G.current.picked = true; setPicked(true); setWrongOil(false); Sound.play('correct'); later(400, () => Sound.play('chalk')); later(700, () => Sound.play('chalk'));
    chain([SUBS.c16, SUBS.today, SUBS.free]);
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const prog = painted ? 100 : pct, k = prog / 100;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: lễ hội vẽ tranh phấn trên đường phố Lake Worth" />
        {scene === 'title' && <div className="absolute inset-x-[10%] top-[30%] bg-black/55 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(5.4vw, 42px)' }}>STREET PAINTING FESTIVAL</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.8vw, 19px)' }}>Lễ hội vẽ tranh đường phố</p>
        </div>}
        {scene === 'origin' && !picked && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[6%] text-center bg-white`} style={{ fontSize: 'min(3.2vw, 22px)' }}>❓ When did street painting begin?</p>}
        {scene === 'origin' && picked && <p className={`${okTag} left-[3%] top-[5%]`} data-origin style={{ fontSize: 'min(3vw, 21px)' }}>🖍️ 16TH CENTURY · CHALK ON PAVEMENT ✓</p>}
        {scene === 'origin' && today && <p className={`${okTag} right-[3%] bottom-[6%] bg-emerald-300 text-emerald-950`} data-today style={{ fontSize: 'min(3vw, 21px)' }}>Today: Events everywhere<br />& Many are FREE!</p>}
        {scene === 'draw' && <div className="absolute left-[2%] top-[3%] bg-black/70 border-2 border-white px-2 py-1 pointer-events-none font-pixel leading-tight" data-count={prog} style={{ fontSize: 'min(2.9vw, 20px)' }}>
          <p className="text-yellow-300">🎨 {fmt(Math.round(600 * k))} ARTISTS</p>
          <p className="text-sky-300">👥 {fmt(Math.round(100000 * k / 100) * 100)} VISITORS</p>
          <div className="h-[1.4vw] max-h-3 min-h-[6px] w-[30vw] max-w-[220px] bg-slate-700 mt-1 relative"><div className="absolute inset-y-0 left-0 bg-yellow-300" style={{ width: prog + '%' }} /></div>
        </div>}
        {scene === 'draw' && painted && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[34%] text-center`} data-gallery style={{ fontSize: 'min(3.6vw, 26px)' }}>🖼️ A huge art gallery!</p>}
        {scene === 'draw' && painted && <p className={`${okTag} inset-x-[4%] bottom-[4%] text-center bg-white`} data-began style={{ fontSize: 'min(2.6vw, 18px)' }}>📅 BEGAN IN 1994 — EVERY FEBRUARY (FREE FOR EVERYONE)</p>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[5%] top-[7%] bg-[#fdf6e3] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-3 py-2 pointer-events-none font-pixel flex flex-col" data-board>
            <p className="text-blue-900 leading-none" style={{ fontSize: 'min(4.4vw, 32px)' }}>🎨 <b className="text-rose-700">STREET PAINTING</b> · 4 điểm vàng</p>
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
          {scene === 'title' && <button className={gold} onClick={click(() => { Sound.play('chalk'); go('origin'); })}>PICK UP CHALK 🎨</button>}
          {scene === 'origin' && !picked && <>
            <button className={plain} data-o="c16" onClick={() => pickOrigin('c16')}>16TH CENTURY - CHALK ON PAVEMENT</button>
            <button className={`${plain} ${wrongOil ? 'ring-4 ring-rose-400' : ''}`} data-o="oil" onClick={() => pickOrigin('oil')}>20TH CENTURY - OIL ON CANVAS</button>
          </>}
          {scene === 'origin' && picked && <button className={gold} onClick={click(() => go('draw'))}>NEXT ▶</button>}
          {scene === 'draw' && !painted && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để vẽ phấn lên vỉa hè">
              <span className="relative">HOLD TO DRAW ON PAVEMENT 🖍️ · {prog}%</span>
            </button>)}
          {scene === 'draw' && painted && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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


/* ========================= PHẦN 2: NGHỆ SĨ ĐƯỜNG PHỐ 16-BIT ========================= */
// Nguyên văn 2 đoạn; tách câu s0..s10 (bằng chứng + đọc cả bài).
const SENTENCES = DECK ? DECK.sentences : [
  'Street painting - or street art - is an old type of art.',
  'In the 16th century artists began to draw on the pavement using chalk.',
  'Today, you can see street painting events everywhere.',
  'They attract many people who come to enjoy and take part in them.',
  'Many of them are free too.',
  'So join in and become an artist yourself!',
  'One of the largest events in the United States is the Lake Worth Street Painting Festival.',
  'It began in 1994 and now occurs every February with the support of artists and volunteers.',
  'It is free for everyone.',
  'About 100,000 visitors come to enjoy it.',
  'About 600 artists work on the pavement to make the street a huge art gallery!'
];
const PARAS = [[0, 1, 2, 3, 4, 5], [6, 7, 8, 9, 10]];
const VOCAB = DECK ? DECK.vocab : {
  'street painting': { type: 'n. phr.', vi: 'vẽ tranh đường phố (vẽ trực tiếp trên mặt đường)' },
  'pavement': { type: 'n.', vi: 'vỉa hè, mặt đường lát' },
  'chalk': { type: 'n.', vi: 'phấn (viên phấn để vẽ)' },
  'events': { type: 'n.', vi: 'các sự kiện' },
  'attract': { type: 'v.', vi: 'thu hút, hấp dẫn' },
  'take part in': { type: 'v. phr.', vi: 'tham gia vào' },
  'occurs': { type: 'v.', vi: 'diễn ra, xảy ra (occur)' },
  'support': { type: 'n.', vi: 'sự hỗ trợ, sự ủng hộ' },
  'volunteers': { type: 'n.', vi: 'tình nguyện viên' },
  'art gallery': { type: 'n. phr.', vi: 'phòng trưng bày nghệ thuật' }
};
// "Street Painting Festival" là tên riêng nên không gạch chân "street painting" ở đó
const VOCAB_RE = DECK ? DECK.re : /\b(street painting(?! festival)|pavement|chalk|events|attract|take part in|occurs|support|volunteers|art gallery)\b/gi;
const OPT4 = ['16th', '1994', 'February', '600'];
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'About 1,000 visitors come to enjoy the Lake Worth Street Painting Festival.', answer: 'False', ev: 9,
    explain: 'Sai. Có khoảng **100.000 du khách** (100,000 visitors) đến lễ hội, không phải 1.000.' },
  { type: 'tf', q: 'The Lake Worth Street Painting Festival began in 1994 and occurs every February.', answer: 'True', ev: 7,
    explain: 'Đúng. Lễ hội bắt đầu năm **1994** và nay **diễn ra** (occurs) vào **mỗi tháng Hai** (every February).' },
  { type: 'gap', q: 'In the ____ century, artists began to draw on the pavement using chalk.', options: OPT4, answer: '16th', ev: 1,
    explain: 'Vào **thế kỷ 16** (16th century), các họa sĩ bắt đầu vẽ trên **vỉa hè** (pavement) bằng **phấn** (chalk).' },
  { type: 'gap', q: 'About ____ artists work on the pavement to make the street a huge art gallery.', options: OPT4, answer: '600', ev: 10,
    explain: 'Khoảng **600 họa sĩ** (600 artists) vẽ trên vỉa hè, biến con phố thành một **phòng trưng bày nghệ thuật** (art gallery) khổng lồ.' },
  { type: 'mc', q: 'What did artists use to draw on the pavement in the 16th century?', options: ['Chalk', 'Oil paint', 'Pencils', 'Spray paint'], answer: 'Chalk', ev: 1,
    explain: 'Các họa sĩ vẽ trên vỉa hè **bằng phấn** (using chalk), không phải sơn dầu hay bút chì.' },
  { type: 'mc', q: 'Which sentence about the Lake Worth Street Painting Festival is correct?', options: ['It is free for everyone, and about 600 artists draw on the pavement.', 'Visitors must pay, and about 600 artists draw on the pavement.', 'It is free for everyone, but only 100 artists draw on the pavement.', 'Only artists can go, and about 1,000 visitors come.'], answer: 'It is free for everyone, and about 600 artists draw on the pavement.', ev: [8, 10],
    explain: 'Lễ hội **miễn phí cho mọi người** (free for everyone) và có khoảng **600 họa sĩ** vẽ trên vỉa hè — một trong những sự kiện **lớn nhất** nước Mỹ.' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "Street painting is a new type of art.", answer: "False", ev: 0,
    explain: "Sai. Vẽ tranh đường phố là một loại hình nghệ thuật **lâu đời** (an old type of art)." },
  { type: 'tf', q: "You can see street painting events everywhere today.", answer: "True", ev: 2,
    explain: "Đúng. Ngày nay ta thấy các **sự kiện** (events) vẽ tranh đường phố **ở khắp nơi** (everywhere)." },
  { type: 'tf', q: "The Lake Worth Street Painting Festival takes place in the United States.", answer: "True", ev: 6,
    explain: "Đúng. Đây là một trong những sự kiện lớn nhất ở **Mỹ** (the United States)." },
  { type: 'tf', q: "People have to buy tickets for the Lake Worth Street Painting Festival.", answer: "False", ev: 8,
    explain: "Sai. Lễ hội **miễn phí cho mọi người** (free for everyone)." },
  { type: 'gap', q: "Street painting events ____ many people.", options: ["attract", "forget", "borrow", "follow"], answer: "attract", ev: 3,
    explain: "**Attract** = **thu hút**. Các sự kiện này thu hút nhiều người." },
  { type: 'gap', q: "The Lake Worth Street Painting Festival began in ____.", options: OPT4, answer: "1994", ev: 7,
    explain: "Lễ hội bắt đầu từ năm **1994**." },
  { type: 'gap', q: "The festival has the support of artists and ____.", options: ["volunteers", "doctors", "farmers", "drivers"], answer: "volunteers", ev: 7,
    explain: "Lễ hội có sự hỗ trợ của các họa sĩ và **tình nguyện viên** (volunteers)." },
  { type: 'gap', q: "About 100,000 ____ come to enjoy the festival.", options: ["visitors", "artists", "teachers", "volunteers"], answer: "visitors", ev: 9,
    explain: "Khoảng **100.000 du khách** (visitors) đến xem. Số họa sĩ là khoảng 600." },
  { type: 'mc', q: "When does the Lake Worth Street Painting Festival take place?", options: ["Every February", "Every summer", "Every weekend", "Every December"], answer: "Every February", ev: 7,
    explain: "Lễ hội diễn ra vào **mỗi tháng Hai** (every February)." },
  { type: 'mc', q: "Where do the artists work at the festival?", options: ["On the pavement", "In an art gallery", "In a classroom", "On the beach"], answer: "On the pavement", ev: 10,
    explain: "Các họa sĩ vẽ ngay trên **vỉa hè, mặt đường** (on the pavement)." },
  { type: 'mc', q: "What does the writer want readers to do?", options: ["Join in and become artists", "Buy some expensive paintings", "Clean the streets after the festival", "Build a new art gallery"], answer: "Join in and become artists", ev: 5,
    explain: "Người viết rủ: \"**join in and become an artist yourself!**\" (hãy tham gia và tự mình làm họa sĩ)." },
  { type: 'mc', q: "How many visitors come to the festival?", options: ["About 100,000", "About 10,000", "About 1,994", "About 600"], answer: "About 100,000", ev: 9,
    explain: "Có khoảng **100.000 du khách**. 600 là số họa sĩ, 1994 là năm bắt đầu." }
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
      <h3 className="font-pixel text-2xl px-3 py-1 border-b-4 border-slate-900 bg-rose-300 text-rose-950">🎨 STREET PAINTING</h3>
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
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · Street Painting"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🖍️ Nghệ sĩ đường phố 16-bit</h2>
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em là nghệ sĩ đường phố thật sự rồi!' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">STREET PAINTING</h1>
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
