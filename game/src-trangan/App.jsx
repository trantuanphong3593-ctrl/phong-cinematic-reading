/* =====================================================================
   TRANG AN SCHOOL TRIP — Bài 17, Lớp 6 · Unit 5 (Natural wonders of Viet Nam) · Workbook
   Phần 1: Intro canvas 320x180 (4 cảnh): Tràng An + thuyền gỗ → giữ nút chèo qua hang tối → chọn phim + chụp selfie → khung ảnh kỷ niệm.
     Giọng AI Kokoro af_heart; tên Trang An, Ninh Binh viết lại cách đọc (tools/viet.py).
   Phần 2: Game bài học "Khám phá Tràng An" (Tailwind, 2 cột): Vòng 1 điền từ (5), Vòng 2 đọc hiểu nhanh (3).
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (13/12/2026, tools/gen-trangan-img.py); canvas vẽ gấp đôi (K = 2).
     Ô ảnh nào giáo viên xoá / tải lỗi thì canvas tự vẽ pixel art như cũ.
   Âm thanh retro tự tạo bằng Web Audio (mái chèo, tiếng vang trong hang, tách chụp ảnh...). Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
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
import IMG_TRANGAN from './img/trangan.webp';
import IMG_CAVE from './img/cave.webp';
import IMG_BOAT from './img/boat.png';
import IMG_PHONE from './img/phone.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/stage.png') hoặc data URL. */
import IMG_FILM from './img/film.png';   // Canva 16/12: bảng clapper, máy quay phim, đảo vách đá hình đầu lâu (biểu tượng phim Kong: Skull Island)
const DEFAULT_ASSETS = {
  trangAnBg: IMG_TRANGAN,          // non nước Tràng An (16:9) — ảnh Gemini 16-bit (13/12/2026)
  caveBg: IMG_CAVE,                // hang nước tối, cửa hang sáng bên phải (16:9)
  woodenBoatSprite: IMG_BOAT,      // thuyền gỗ: cô chèo đội nón lá + 2 học sinh (1 nam 1 nữ) áo phao cam — PNG tách nền, mũi hướng phải
  cameraSelfieSprite: IMG_PHONE    // điện thoại chụp selfie — PNG tách nền (dọc)
};
const ASSET_INFO = {
  trangAnBg: { name: 'Non nước Tràng An', hint: 'Ảnh ngang 16:9 (vd 320x180); mặt sông ở phần dưới ảnh' },
  caveBg: { name: 'Hang nước tối', hint: 'Ảnh ngang 16:9; cửa hang sáng ở bên phải' },
  woodenBoatSprite: { name: 'Thuyền gỗ chở học sinh (tách nền)', hint: 'PNG nền trong suốt, nhìn ngang, mũi thuyền hướng phải' },
  cameraSelfieSprite: { name: 'Điện thoại chụp selfie (tách nền)', hint: 'PNG nền trong suốt, ảnh dọc' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-17';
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
    roar: () => { noise(1.6, 180, 0.6, 0.35); tone('sawtooth', 110, 55, 1.4, 0.12, 0.05); tone('square', 70, 40, 1.5, 0.08, 0.1); noise(0.9, 500, 0.8, 0.1, 0.5); },   // tiếng gầm vọng từ núi xa
    clap: () => { noise(0.05, 3000, 1.5, 0.6); tone('square', 900, 300, 0.05, 0.2); tone('sine', 120, 60, 0.18, 0.25, 0.01); },   // bảng clapper đập "cạch!"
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
    paddle: () => { noise(0.18, 1100, 0.8, 0.22); tone('sine', 520, 180, 0.12, 0.08); },                                                    // mái chèo khua nước
    echo: () => [0, 0.18, 0.36].forEach((d, i) => tone('sine', 1100 - i * 40, 500, 0.12, 0.09 / (i + 1), d)),                                // giọt nước vang trong hang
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
const W = 320, H = 180, FLOOR = 132, K = 2;   // khung logic 320x180, canvas thật gấp đôi cho ảnh nét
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
  g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h); g.imageSmoothingEnabled = false;
}
function contain(g, img, cx, by, maxW, maxH) {
  const r = Math.min(maxW / img.width, maxH / img.height), w = img.width * r, h = img.height * r;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(img, cx - w / 2, by - h, w, h); g.imageSmoothingEnabled = false;
}
/* Quầng sáng mềm (nắng, cửa hang) */
function glow(g, x, y, r, rgb, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
/* Lấp lánh trên mặt nước + vệt sóng sau thuyền */
function waterSparkle(g, t, y0, y1, n) {
  if (reduceMotion) return;
  for (let k = 0; k < n; k++) { const x = hash(k, 7) * W, y = y0 + hash(7, k) * (y1 - y0), a = Math.sin(t / 400 + k * 1.7); if (a > 0.4) { g.fillStyle = `rgba(255,255,255,${((a - 0.4) * 1.4).toFixed(2)})`; g.fillRect(x, y, 3, 1); } }
}
function wake(g, cx, wy, t) {
  if (reduceMotion) return;
  for (let k = 0; k < 3; k++) { const q = ((t / 900) + k / 3) % 1; g.strokeStyle = `rgba(230,250,255,${(0.6 * (1 - q)).toFixed(2)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(cx - 40 - q * 24, wy + 3, 6 + q * 16, 1.5 + q * 2, 0, 0, Math.PI * 2); g.stroke(); }
}

/* ========================= TRANH PIXEL BÀI 17 ========================= */
const ISLAND = { x: 222, y: 128 };   // tâm đảo Tuần Châu (vị trí nút sáng)
function karst(p, cx, by, w, h, c, d) {
  const { R } = p;
  for (let y = 0; y < h; y++) { const k = y / h, ww = Math.round(w * (0.35 + 0.65 * Math.sqrt(k))); R(cx - ww / 2, by - h + y, ww, 1, y % 5 === 0 ? d : c); }
  for (let i = 0; i < w * h / 30; i++) p.P(cx - w / 3 + hash(i, cx) * w * 0.66, by - h * 0.9 + hash(cx, i) * h * 0.8, '#5f9c58');
}

/* Tràng An: núi đá vôi xanh, sông trong xanh uốn khúc, mái chùa nhỏ */
function waterBand(p, t, y0, c1, c2, hi) {
  p.sky(y0, H, c1, c2);
  for (let y = y0 + 3; y < H; y += 6) { const off = reduceMotion ? 0 : (t / (60 + y)) % 20; for (let x = -20 + off + (y % 12); x < W; x += 20) p.R(x, y, 7, 1, hi); }
}
function drawTrangAnFallback(p, t) {
  const { R } = p;
  p.sky(0, 96, '#8fd0f0', '#e8f7ff');
  [[40, 92, 44, 52], [96, 90, 34, 44], [150, 94, 50, 62], [214, 92, 38, 48], [276, 94, 52, 60]].forEach(([x, by, w, h]) => karst(p, x, by, w, h, '#7fa7a0', '#6f958f'));
  [[16, 112, 50, 74], [120, 108, 40, 58], [300, 112, 56, 78]].forEach(([x, by, w, h]) => karst(p, x, by, w, h, '#4f8f4a', '#3f7a3e'));
  // mái chùa nhỏ dưới chân núi
  R(196, 92, 24, 8, '#c0632f'); R(193, 90, 30, 3, '#8c3a26'); R(191, 88, 4, 3, '#8c3a26'); R(221, 88, 4, 3, '#8c3a26'); R(200, 100, 16, 8, '#f2e3c2'); R(206, 102, 4, 6, '#6b3b1f');
  waterBand(p, t, 104, '#3fb6c8', '#1f8aa6', '#a8eef5');
  // bãi cỏ ven sông
  R(0, 100, 60, 6, '#5fae4a'); R(250, 102, 70, 5, '#5fae4a');
}
function trangAn(p, t, imgs) { if (imgs.trangAnBg) cover(p.g, imgs.trangAnBg, 0, 0, W, H); else drawTrangAnFallback(p, t); }

/* Hang nước tối: vòm đá, nhũ đá, lối ra sáng bên phải */
function drawCaveFallback(p, t) {
  const { R, disc, g } = p;
  R(0, 0, W, H, '#1d1a24');
  for (let i = 0; i < 60; i++) R(hash(i, 3) * W, hash(3, i) * 110, 6, 3, hash(i, i) > 0.5 ? '#2a2633' : '#151219');
  // lối ra sáng
  g.globalAlpha = 0.9; disc(286, 92, 30, 40, '#bfe8d0'); g.globalAlpha = 1; disc(286, 92, 22, 32, '#e9fff2');
  // nhũ đá
  for (let x = 4; x < W; x += 14) { const h = 8 + Math.round(hash(x, 9) * 22); for (let k = 0; k < h; k++) R(x + Math.round(k / h * 2), k, Math.max(1, 5 - Math.round(k / h * 5)), 1, k % 4 ? '#3a3545' : '#4a4458'); }
  // nước tối có ánh phản chiếu
  waterBand(p, t, 112, '#123a46', '#0b2430', '#2f7a88');
  if (!reduceMotion) for (let i = 0; i < 3; i++) { const k = ((t / 1400) + i / 3) % 1; g.globalAlpha = 1 - k; R(60 + i * 70, 100 + k * 12, 1, 2, '#9fd8ff'); g.globalAlpha = 1; }   // giọt nước
}
function cave(p, t, imgs) { if (imgs.caveBg) cover(p.g, imgs.caveBg, 0, 0, W, H); else drawCaveFallback(p, t); }

/* Thuyền gỗ: người chèo đội nón lá + 2 học sinh mặc áo phao (tâm cx, mặt nước wy) */
function drawBoatFallback(p, cx, wy, t, rowing) {
  const { R } = p, bob = reduceMotion ? 0 : Math.round(Math.sin(t / 380) * 1.5), y = wy + bob, x = cx - 34;
  R(x, y - 6, 68, 6, '#8c5a2b'); R(x + 3, y, 62, 3, '#6b3b1f'); R(x - 3, y - 9, 6, 4, '#8c5a2b'); R(x + 65, y - 9, 6, 4, '#8c5a2b'); R(x, y - 7, 68, 1, '#b07a42');
  // người chèo
  R(x + 52, y - 22, 7, 16, '#3a6ea5'); R(x + 53, y - 28, 6, 6, '#f2c38a');
  for (let r = 0; r < 4; r++) R(x + 50 + r, y - 32 + r, 11 - r * 2, 1, '#e9d8a6');                   // nón lá
  const sw = rowing && !reduceMotion ? Math.round(Math.sin(t / 160) * 5) : 0;
  p.line(x + 58, y - 18, x + 66 + sw, y + 8, '#5a3a1f');                                                 // mái chèo
  // 2 học sinh áo phao cam
  [[x + 14, '#1b1533'], [x + 30, '#6b3b1f']].forEach(([px, hair]) => { R(px, y - 18, 8, 12, '#f77f00'); R(px + 1, y - 24, 6, 6, '#f2c38a'); R(px, y - 26, 8, 3, hair); R(px + 2, y - 15, 4, 1, '#ffd166'); });
}
function boat(p, imgs, cx, wy, t, rowing) {
  if (imgs.woodenBoatSprite) { const bob = reduceMotion ? 0 : Math.sin(t / 380) * 1.5, rock = reduceMotion ? 0 : Math.sin(t / 520) * 0.02; wake(p.g, cx, wy + 2, t); p.g.save(); p.g.translate(cx, wy + 4); p.g.rotate(rock); contain(p.g, imgs.woodenBoatSprite, 0, bob, 118, 60); p.g.restore(); }
  else drawBoatFallback(p, cx, wy, t, rowing);
}
/* Điện thoại chụp selfie (tâm cx, đáy by) */
function drawPhoneFallback(p, cx, by, t) {
  const { R, disc } = p, x = cx - 16, y = by - 56;
  R(x, y, 32, 56, '#1b1533'); R(x + 2, y + 5, 28, 44, '#7fd3e6'); R(x + 12, y + 2, 8, 1, '#444'); disc(x + 16, y + 52, 2, 2, '#555');
  // màn hình: núi + sông thu nhỏ
  R(x + 2, y + 30, 28, 19, '#3fb6c8'); for (let k = 0; k < 3; k++) { const kx = x + 6 + k * 9; for (let r = 0; r < 14; r++) R(kx - Math.round(r / 4), y + 16 + r, 2 + Math.round(r / 2), 1, '#4f8f4a'); }
  R(x + 10, y + 36, 12, 2, '#8c5a2b');
  // khung lấy nét
  [[x + 4, y + 7], [x + 24, y + 7], [x + 4, y + 43], [x + 24, y + 43]].forEach(([a, b], i) => { R(a, b, 4, 1, '#ffffff'); R(a + (i % 2 ? 3 : 0), b + (i > 1 ? -3 : 0), 1, 4, '#ffffff'); });
}
/* Biểu tượng phim trường (Kong: Skull Island quay ở Tràng An): k = 0 clapper, 1 máy quay, 2 đảo đầu lâu — không vẽ nhân vật phim */
function filmIcon(g, k, cx, by, h) {
  const im = FILM_IMG; if (im && im.complete && im.naturalWidth) {
    const cw = im.naturalWidth / 3, ch = im.naturalHeight, r = h / ch;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, k * cw, 0, cw, ch, cx - cw * r / 2, by - h, cw * r, h); g.imageSmoothingEnabled = false; return;
  }
  const s = h / 30, R = (a, b, w, hh, c) => { g.fillStyle = c; g.fillRect(cx + a * s, by + b * s, w * s, hh * s); };
  if (k === 0) { R(-14, -18, 28, 18, '#222'); R(-14, -24, 28, 5, '#eee'); for (let i = 0; i < 4; i++) R(-12 + i * 7, -24, 3, 5, '#222'); R(-10, -12, 20, 2, '#eee'); }
  else if (k === 1) { R(-12, -24, 20, 12, '#333'); R(8, -22, 6, 8, '#666'); R(-12, -30, 8, 8, '#555'); R(-2, -30, 8, 8, '#555'); R(-2, -12, 2, 12, '#777'); R(-10, -2, 18, 2, '#777'); }
  else { R(-15, -6, 30, 6, '#3a8a4a'); R(-9, -24, 18, 18, '#9a9aa2'); R(-6, -20, 4, 4, '#222'); R(2, -20, 4, 4, '#222'); R(-2, -14, 3, 3, '#333'); }
}
const FILM_IMG = (() => { if (typeof Image === 'undefined') return null; const im = new Image(); im.src = IMG_FILM; return im; })();
/* Thông tin thật về phim (tra cứu 16/12/2026: VnExpress, Tuổi Trẻ News, VTV, Dân trí, Vietnam Tourism) */
const MOVIE_FACTS = [
  { icon: '🎥', en: 'Filmed in Vietnam in February 2016', vi: 'Quay ở Việt Nam tháng 2/2016' },
  { icon: '🗺️', en: 'Trang An, Van Long, Tam Coc · Ha Long Bay · Quang Binh', vi: 'Tràng An, Vân Long, Tam Cốc (Ninh Bình) · vịnh Hạ Long · Quảng Bình' },
  { icon: '🍿', en: 'In cinemas: March 2017', vi: 'Ra rạp tháng 3/2017' },
  { icon: '🛖', en: 'A tribal village set was built at Trang An', vi: 'Phim trường "làng thổ dân" dựng ở Tràng An; mở cửa cho du khách từ 4/2017, tháo dỡ năm 2019 để giữ gìn di sản' }
];
/* Làng thổ dân phim trường (chòi tre lợp lá, tranh pixel chung) bên bờ trái */
function huts(g, a) {
  g.globalAlpha = a;
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  [[10, 128, 1], [34, 132, 0.8], [56, 129, 0.9]].forEach(([x, by, s]) => {
    const w = 24 * s, h = 14 * s;
    R(x + 3 * s, by - h, w - 6 * s, h, '#8a6a3a'); for (let i = 0; i < w - 6 * s; i += 3) R(x + 3 * s + i, by - h, 1, h, '#6a4a22');   // vách tre
    for (let k = 0; k < 9 * s; k++) R(x + k * 1.2, by - h - 9 * s + k, w - k * 2.4, 1.2, k % 2 ? '#c8a050' : '#b08a3a');   // mái lá dốc
    R(x + w / 2 - 3 * s, by - 8 * s, 6 * s, 8 * s, '#2a1a0a'); R(x + 2 * s, by, 2, 6 * s, '#5a3a1a'); R(x + w - 4 * s, by, 2, 6 * s, '#5a3a1a');   // cửa + cột sàn
  });
  g.globalAlpha = 1;
}
/* Đàn chim giật mình bay khỏi núi khi có tiếng gầm vọng từ xa */
function birds(g, t, t0) {
  const q = (t - t0) / 2600; if (q < 0 || q > 1 || reduceMotion) return;
  g.fillStyle = '#1b1533';
  for (let i = 0; i < 9; i++) {
    const x = 150 + i * 9 + q * (90 + i * 12), y = 40 + (i % 3) * 6 - q * (50 + i * 3), f = Math.sin(t / 70 + i) > 0 ? 1 : 0;
    g.fillRect(x - 3, y - f, 3, 1); g.fillRect(x, y, 1, 1); g.fillRect(x + 1, y - f, 3, 1);
  }
}
/* Dải phim chạy ngang trên + dưới khung (cảm giác phim trường) */
function filmStrips(g, t, a) {
  const off = reduceMotion ? 0 : (t / 40) % 16;
  g.globalAlpha = a; g.fillStyle = '#111'; g.fillRect(0, 0, W, 9); g.fillRect(0, H - 9, W, 9);
  g.fillStyle = '#f4efe0'; for (let x = -16 + off; x < W; x += 16) { g.fillRect(x, 2, 7, 5); g.fillRect(x, H - 7, 7, 5); }
  g.globalAlpha = 1;
}
function phone(p, imgs, cx, by, t) { if (imgs.cameraSelfieSprite) contain(p.g, imgs.cameraSelfieSprite, cx, by, 54, 72); else drawPhoneFallback(p, cx, by, t); }

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  title: { who: 'School trip · Chuyến đi', v: 'v0', en: 'If you are wondering where to go for your next [school trip], you must check out [Trang An] in [Ninh Binh].', vi: 'Nếu bạn đang băn khoăn đi đâu cho [chuyến đi của trường] sắp tới, hãy đến ngay [Tràng An] ở [Ninh Bình].' },
  boat: { who: 'Trang An · Tràng An', v: 'v1', en: 'Imagine sitting on a small [wooden boat] and [floating] down a [clear blue river].', vi: 'Hãy tưởng tượng bạn ngồi trên một chiếc [thuyền gỗ] nhỏ, [trôi] theo một [dòng sông xanh trong].' },
  row: { who: 'Chèo thuyền', v: 'n1', en: 'Hold the button to row through the cave!', vi: 'Nhấn giữ nút để chèo thuyền qua hang!' },
  caves: { who: 'Trang An · Tràng An', v: 'v2', en: 'The best part? You get to go right through [deep, dark caves]!', vi: 'Phần hay nhất? Bạn được đi xuyên qua những [hang động sâu và tối]!' },
  spooky: { who: 'Trang An · Tràng An', v: 'v3', en: "It's a bit [spooky] but very [exciting].", vi: 'Hơi [rờn rợn] một chút nhưng rất [thú vị, hồi hộp].' },
  movie: { who: 'Phim trường', v: 'n2', en: 'Which movie did they [film] in Trang An? Choose the right one!', vi: 'Bộ phim nào đã được [quay] ở Tràng An? Chọn đúng nhé!' },
  notThat: { who: 'Gợi ý', v: 'n3', en: 'Not that one! Try again.', vi: 'Không phải phim đó! Chọn lại nhé.' },
  kong: { who: 'Trang An · Tràng An', v: 'v4', en: 'The mountains there are huge and green. Did you know they [filmed] the movie [Kong: Skull Island] right here?', vi: 'Núi ở đó to lớn và xanh mướt. Bạn có biết người ta đã [quay] phim [Kong: Skull Island] ngay tại đây không?' },
  selfie: { who: 'Selfie', v: 'n4', en: 'Now take a [selfie]!', vi: 'Giờ tự chụp một tấm [ảnh selfie] nào!' },
  fresh: { who: 'Trang An · Tràng An', v: 'v5', en: "The air is [super fresh], and you'll take a [break from homework]. Don't forget to bring a good [camera phone] because every corner is perfect for a [selfie].",
    vi: 'Không khí [cực kỳ trong lành], và bạn được [tạm nghỉ làm bài tập]. Đừng quên mang theo [điện thoại chụp ảnh] tốt vì góc nào cũng đẹp để [chụp ảnh selfie].' },
  finish: { who: 'Trang An · Tràng An', v: 'v6', en: "Talk to your parents and teachers and make your dream trip to Trang An a reality. You won't [regret] it!", vi: 'Hãy nói với bố mẹ và thầy cô để biến chuyến đi mơ ước đến Tràng An thành hiện thực. Bạn sẽ không [hối tiếc] đâu!' }
};
const MEMORY = [
  { en: 'wooden boat', vi: 'thuyền gỗ' }, { en: 'clear blue river', vi: 'dòng sông xanh trong' },
  { en: 'deep, dark caves', vi: 'hang sâu và tối' }, { en: 'fresh air', vi: 'không khí trong lành' }
];
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', row: 0, holding: false, half: false, flashT: 0, shake: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.title);
  const [pct, setPct] = useState(0);
  const [rowed, setRowed] = useState(false);
  const [picked, setPicked] = useState(false);
  const [wrongHP, setWrongHP] = useState(false);
  const [shot, setShot] = useState(false);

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
    if (scene === 'title') say(SUBS.title);
    if (scene === 'cave') { g.row = 0; g.holding = false; g.half = false; setPct(0); setRowed(false); chain([SUBS.boat, SUBS.row]); }
    if (scene === 'film') { g.flashT = 0; g.kongT = 0; setPicked(false); setWrongHP(false); setShot(false); say(SUBS.movie); }
    if (scene === 'finish') { say(SUBS.finish); saveProgress({ story: 1 }); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, oar = 0, drip = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (g.scene === 'cave' && g.holding && g.row < 1) {
        g.row = Math.min(1, g.row + dt / 5200);
        oar += dt; if (oar > 520) { oar = 0; Sound.play('paddle'); }
        const v = Math.floor(g.row * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.row);
        if (!g.half && g.row >= 0.45) { g.half = true; clearLater(); say(SUBS.caves); }
        if (g.row >= 1) { g.holding = false; Sound.play('done'); setRowed(true); clearLater(); say(SUBS.spooky); }
      }
      if (started.current && g.scene === 'cave' && g.row > 0.15 && g.row < 0.85) { drip += dt; if (drip > 1800) { drip = 0; Sound.play('echo'); } }
      if (g.scene === 'title') {
        trangAn(p, now, I); if (I.trangAnBg) { glow(ctx, 250, 30, 70, '255,245,200', 0.22); waterSparkle(ctx, now, 128, 176, 40); } boat(p, I, 150 + Math.sin(now / 2500) * 20, 150, now, false);
      } else if (g.scene === 'cave') {
        cave(p, now, I); if (I.caveBg) { glow(ctx, 250, 96, 60 + g.row * 40, '255,250,220', 0.25 + g.row * 0.35); waterSparkle(ctx, now, 132, 176, 16); }
        boat(p, I, 30 + g.row * 250, 150, now, g.holding);
        // bóng tối ở giữa hang, sáng dần khi ra cửa hang
        const dark = Math.sin(Math.PI * Math.min(1, g.row * 1.15)) * 0.65;
        ctx.fillStyle = `rgba(5,4,12,${dark.toFixed(2)})`; ctx.fillRect(0, 0, W, H);
        if (g.row >= 1) { ctx.globalAlpha = 0.18; p.R(0, 0, W, H, '#fff6c2'); ctx.globalAlpha = 1; }
      } else if (g.scene === 'film') {
        const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
        ctx.save(); ctx.translate(sh, 0); trangAn(p, now, I); if (I.trangAnBg) waterSparkle(ctx, now, 128, 176, 40); boat(p, I, 120, 150, now, false); ctx.restore();
        phone(p, I, 268, 150, now);
        if (!g.kongT) filmIcon(ctx, 0, 38, 82 + (reduceMotion ? 0 : Math.sin(now / 400) * 2), 34);   // bảng clapper chờ chọn phim
        else {   // chọn đúng: clapper đập, dải phim, đảo đầu lâu hiện trên trời, máy quay quay cảnh
          const k = Math.min(1, (now - g.kongT) / 600), e = 1 - Math.pow(1 - k, 3);
          filmStrips(ctx, now, e); huts(ctx, e); birds(ctx, now, g.kongT + 700);
          glow(ctx, 206, 46, 40 * e, '255,240,190', 0.35 * e);
          ctx.globalAlpha = e; filmIcon(ctx, 2, 206, 74 - (1 - e) * 10, 44 * e + 1); ctx.globalAlpha = 1;
          filmIcon(ctx, 1, 34, 150, 40);
          const sn = now - g.kongT < 260 ? 0.6 : 1; ctx.save(); ctx.translate(72, 152); ctx.scale(sn, sn); filmIcon(ctx, 0, 0, 0, 26); ctx.restore();   // clapper đặt cạnh máy quay
          if (!reduceMotion && now - g.kongT < 900) { ctx.fillStyle = `rgba(255,255,255,${0.5 * (1 - (now - g.kongT) / 900)})`; ctx.fillRect(0, 0, W, H); }
        }
        if (g.flashT) { const k = (now - g.flashT) / 500; if (k < 1) { ctx.globalAlpha = 1 - k; p.R(0, 0, W, H, '#ffffff'); ctx.globalAlpha = 1; } }
      } else if (g.scene === 'finish') {
        ctx.fillStyle = '#1b1533'; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.beginPath(); ctx.rect(70, 14, 180, 110); ctx.clip(); ctx.translate(70, 14); ctx.scale(180 / W, 110 / H); trangAn(p, now, I); boat(p, I, 150, 150, now, false); ctx.restore();
        p.R(62, 6, 196, 4, '#fffbe8'); p.R(62, 6, 8, 150, '#fffbe8'); p.R(250, 6, 8, 150, '#fffbe8'); p.R(62, 124, 196, 32, '#fffbe8');   // khung ảnh polaroid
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
    const g = G.current; if (g.row >= 1) return; e.preventDefault();
    touch(); g.holding = true; Sound.play('paddle');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const pickMovie = k => {
    touch(); if (picked) return;
    clearLater();
    if (k === 'hp') { G.current.shake = performance.now(); setWrongHP(true); Sound.play('wrong'); say(SUBS.notThat); return; }
    G.current.kongT = performance.now(); setPicked(true); setWrongHP(false); Sound.play('clap'); later(180, () => Sound.play('correct')); later(700, () => { G.current.shake = performance.now(); Sound.play('roar'); }); chain([SUBS.kong, SUBS.selfie]);
  };
  const takeSelfie = () => {
    touch(); if (shot) return;
    clearLater(); G.current.flashT = performance.now(); setShot(true); Sound.play('shutter'); later(300, () => Sound.play('sparkle')); say(SUBS.fresh);
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none whitespace-nowrap';
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight whitespace-nowrap';
  const p100 = rowed ? 100 : pct;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: chuyến đi Tràng An" />
        {scene === 'title' && <div className="absolute inset-x-[12%] top-[8%] bg-black/55 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(6.6vw, 50px)' }}>TRANG AN SCHOOL TRIP</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.8vw, 19px)' }}>Chuyến đi Tràng An – Ninh Bình</p>
        </div>}
        {scene === 'cave' && <p className={`${tag} left-[2%] top-[3%]`} data-row style={{ fontSize: 'min(3vw, 20px)' }}>🚣 {p100}%</p>}
        {scene === 'cave' && p100 >= 30 && p100 < 100 && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[14%] !bg-slate-300`} data-spooky style={{ fontSize: 'min(3.6vw, 26px)' }}>👻 A bit spooky...</p>}
        {scene === 'cave' && rowed && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[14%]`} data-exciting style={{ fontSize: 'min(3.6vw, 26px)' }}>✨ ...but very exciting!</p>}
        {scene === 'film' && <p className={`${tag} left-[2%] top-[3%]`} style={{ fontSize: 'min(3vw, 20px)' }}>{picked ? '🎬 KONG: SKULL ISLAND ✓' : '🎬 MOVIE QUIZ'}</p>}
        {scene === 'film' && shot && <p className={`${okTag} left-[3%] top-[30%]`} data-fresh style={{ fontSize: 'min(3.2vw, 24px)' }}>🌿 Super fresh air &amp;<br />📚 Break from homework!</p>}
        {scene === 'finish' && <>
          <p className="absolute font-pixel text-slate-900 text-center pointer-events-none" style={{ left: '19.4%', width: '61.2%', top: '70%', fontSize: 'min(3.4vw, 24px)' }}>📸 TRANG AN · NINH BINH</p>
          <ul className="absolute left-[2%] right-[2%] bottom-[2%] grid grid-cols-4 gap-1 pointer-events-none font-pixel leading-tight" data-card style={{ fontSize: 'min(2.2vw, 15px)' }}>
            {MEMORY.map(w => <li key={w.en} className="bg-black/70 border-2 border-yellow-300 px-1 text-center"><b className="text-white underline decoration-yellow-300 decoration-2 underline-offset-2" lang="en">{w.en}</b><br /><span className="text-yellow-200">{w.vi}</span></li>)}
          </ul>
        </>}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-indigo-300 leading-none mb-1 flex-1">{sub.who}</p>
          {sub.v && <button type="button" onClick={() => { touch(); Sound.voice(sub.v, plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>}
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-indigo-200 mt-1"><Marked text={sub.vi} /></p>
        {scene === 'film' && picked && <div className="mt-2 border-2 border-yellow-300 bg-slate-900 px-2 py-1" data-facts>
          <p className="font-pixel text-lg text-yellow-300 leading-none mb-1">🎬 MOVIE FACTS · KONG: SKULL ISLAND</p>
          <ul className="grid sm:grid-cols-2 gap-x-3 text-[14px] leading-snug text-white">
            {MOVIE_FACTS.map(f => <li key={f.en}>{f.icon} <b lang="en">{f.en}</b> <span className="text-indigo-200">· {f.vi}</span></li>)}
          </ul>
        </div>}
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => go('cave'))}>🚣 START TRIP</button>}
          {scene === 'cave' && !rowed && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để chèo thuyền qua hang">
              <span className="relative">🚣 HOLD TO ROW THROUGH CAVE</span>
            </button>)}
          {scene === 'cave' && rowed && <button className={gold} onClick={click(() => go('film'))}>NEXT ▶</button>}
          {scene === 'film' && !picked && <>
            <button className={plain} data-movie="kong" onClick={() => pickMovie('kong')}>🎬 KONG: SKULL ISLAND</button>
            <button className={`${plain} ${wrongHP ? 'ring-4 ring-rose-400' : ''}`} data-movie="hp" onClick={() => pickMovie('hp')}>🎬 HARRY POTTER</button>
          </>}
          {scene === 'film' && picked && !shot && <button className={plain} data-selfie onClick={takeSelfie}>TAKE SELFIE 📸</button>}
          {scene === 'film' && shot && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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


/* ========================= PHẦN 2: KHÁM PHÁ TRÀNG AN ========================= */
// Nguyên văn 3 đoạn; tách câu s0..s12 (bằng chứng + đọc cả bài)
const SENTENCES = DECK ? DECK.sentences : [
  'Hello everyone!', 'If you are wondering where to go for your next school trip, you must check out Trang An in Ninh Binh.',
  'It is really one of the coolest places in Viet Nam.',
  'Imagine sitting on a small wooden boat and floating down a clear blue river.', 'The best part?', 'You get to go right through deep, dark caves!',
  "It's a bit spooky but very exciting.", 'The mountains there are huge and green.', 'Did you know they filmed the movie Kong: Skull Island right here?',
  "The air is super fresh, and you'll take a break from homework.", "Don't forget to bring a good camera phone because every corner is perfect for a selfie.",
  'Talk to your parents and teachers and make your dream trip to Trang An a reality.', "You won't regret it!"
];
const PARAS = [[0, 1, 2], [3, 4, 5, 6, 7, 8], [9, 10, 11, 12]];
const VOCAB = DECK ? DECK.vocab : {
  'school trip': { type: 'n. phr.', vi: 'chuyến đi tham quan của trường' },
  'wooden boat': { type: 'n. phr.', vi: 'thuyền gỗ' },
  'floating': { type: 'v.', vi: 'trôi, nổi trên mặt nước (float)' },
  'clear blue river': { type: 'n. phr.', vi: 'dòng sông xanh trong' },
  'deep, dark caves': { type: 'n. phr.', vi: 'những hang động sâu và tối' },
  'spooky': { type: 'adj.', vi: 'rờn rợn, hơi đáng sợ' },
  'exciting': { type: 'adj.', vi: 'thú vị, hồi hộp, hào hứng' },
  'filmed': { type: 'v.', vi: 'đã quay phim (film)' },
  'super fresh': { type: 'adj. phr.', vi: 'cực kỳ trong lành (fresh air: không khí trong lành)' },
  'regret': { type: 'v.', vi: 'hối tiếc' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(school trip|wooden boat|floating|clear blue river|deep, dark caves|spooky|exciting|filmed|super fresh|regret)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { round: 1, type: 'gap', q: 'If you are wondering where to go for your next school ____, you must check out Trang An in Ninh Binh.', options: ['trip', 'class', 'test', 'book'], answer: 'trip', ev: 1,
    explain: '**School trip** = **chuyến đi tham quan của trường**.' },
  { round: 1, type: 'gap', q: 'Imagine sitting on a small wooden boat and floating down a clear blue ____.', options: ['river', 'road', 'street', 'sky'], answer: 'river', ev: 3,
    explain: 'Thuyền gỗ **trôi** (floating) trên một **dòng sông** (river) xanh trong.' },
  { round: 1, type: 'gap', q: "It's a bit spooky but very ____.", options: ['exciting', 'boring', 'tired', 'angry'], answer: 'exciting', ev: 6,
    explain: 'Đi qua hang hơi **rờn rợn** (spooky) nhưng rất **thú vị, hồi hộp** (exciting). "But" nối hai ý trái ngược.' },
  { round: 1, type: 'gap', q: 'Did you know they ____ the movie Kong: Skull Island right here?', options: ['filmed', 'watched', 'wrote', 'sold'], answer: 'filmed', ev: 8,
    explain: '**Filmed** = **đã quay phim**. Phim Kong: Skull Island được quay ngay tại Tràng An.' },
  { round: 1, type: 'gap', q: "Don't forget to bring a good camera phone ____ every corner is perfect for a selfie.", options: ['because', 'but', 'so', 'or'], answer: 'because', ev: 10,
    explain: '**Because** = **vì** (nêu lý do): mang điện thoại chụp ảnh **vì** góc nào cũng đẹp để selfie.' },
  { round: 2, type: 'tf', q: 'Trang An is in Ninh Binh.', answer: 'True', ev: 1,
    explain: 'Đúng. Bài đọc: "check out **Trang An** in **Ninh Binh**" — Tràng An ở **Ninh Bình**.' },
  { round: 2, type: 'mc', q: 'Which movie did they film in Trang An?', options: ['Kong: Skull Island', 'Harry Potter', 'Frozen', 'Toy Story'], answer: 'Kong: Skull Island', ev: 8,
    explain: 'Bộ phim **Kong: Skull Island** đã được **quay** (filmed) ở Tràng An.' },
  { round: 2, type: 'mc', q: 'Why should you bring a good camera phone?', options: ['Because every corner is perfect for a selfie.', 'Because the caves are very dark.', 'Because you have a lot of homework.', 'Because the river is cold.'], answer: 'Because every corner is perfect for a selfie.', ev: 10,
    explain: 'Nên mang điện thoại chụp ảnh tốt **vì góc nào cũng đẹp để tự chụp ảnh** (selfie).' },
  // --- Câu thêm 12/2026 (Claude soạn); 8 câu trên là đề gốc, phải đứng đầu ---
  { round: 1, type: 'gap', q: "You must check out Trang An ____ Ninh Binh.", options: ["in", "on", "at", "to"], answer: "in", ev: 1,
    explain: "Trước tên tỉnh dùng giới từ **in**." },
  { round: 1, type: 'gap', q: "It is really one of the ____ places in Viet Nam.", options: ["coolest", "cooler", "cool", "coolly"], answer: "coolest", ev: 2,
    explain: "**One of the + so sánh nhất**: one of the **coolest** places." },
  { round: 1, type: 'gap', q: "Imagine sitting on a small wooden ____.", options: ["boat", "bike", "bus", "horse"], answer: "boat", ev: 3,
    explain: "**A wooden boat** = **thuyền gỗ**." },
  { round: 1, type: 'gap', q: "You get to go right through deep, dark ____!", options: ["caves", "clouds", "cities", "shops"], answer: "caves", ev: 5,
    explain: "**Caves** = **hang động**." },
  { round: 1, type: 'gap', q: "It's a bit ____ but very exciting.", options: ["spooky", "sleepy", "cheap", "hungry"], answer: "spooky", ev: 6,
    explain: "**Spooky** = **rờn rợn, hơi đáng sợ**." },
  { round: 1, type: 'gap', q: "The mountains there are huge and ____.", options: ["green", "noisy", "flat", "small"], answer: "green", ev: 7,
    explain: "Núi ở đó **to lớn và xanh** (huge and green)." },
  { round: 1, type: 'gap', q: "The air is super ____.", options: ["fresh", "dirty", "loud", "dark"], answer: "fresh", ev: 9,
    explain: "**Fresh air** = **không khí trong lành**." },
  { round: 1, type: 'gap', q: "You'll take a ____ from homework.", options: ["break", "test", "lesson", "bus"], answer: "break", ev: 9,
    explain: "**Take a break** = **nghỉ giải lao**." },
  { round: 1, type: 'gap', q: "Talk to your ____ and teachers.", options: ["parents", "pets", "pens", "pictures"], answer: "parents", ev: 11,
    explain: "Hãy nói với **bố mẹ** (parents) và thầy cô." },
  { round: 1, type: 'gap', q: "You won't ____ it!", options: ["regret", "enjoy", "like", "eat"], answer: "regret", ev: 12,
    explain: "**You won't regret it** = **Bạn sẽ không hối tiếc đâu**." },
  { round: 2, type: 'tf', q: "The river in Trang An is clear and blue.", answer: "True", ev: 3,
    explain: "Đúng. Dòng sông **trong xanh** (a clear blue river)." },
  { round: 2, type: 'tf', q: "The mountains in Trang An are small and brown.", answer: "False", ev: 7,
    explain: "Sai. Núi ở đó **to lớn và xanh** (huge and green)." },
  { round: 2, type: 'mc', q: "What can you go through in Trang An?", options: ["Deep, dark caves.", "Busy streets.", "A big market.", "A rice field."], answer: "Deep, dark caves.", ev: 5,
    explain: "Em được đi xuyên qua **những hang động sâu và tối** (deep, dark caves)." },
  { round: 2, type: 'mc', q: "What is the air like in Trang An?", options: ["It is super fresh.", "It is very dirty.", "It is too hot.", "It is full of smoke."], answer: "It is super fresh.", ev: 9,
    explain: "Không khí **rất trong lành** (super fresh)." },
  { round: 2, type: 'mc', q: "Who should you talk to about the trip?", options: ["Your parents and teachers.", "A film star.", "A pilot.", "A shop assistant."], answer: "Your parents and teachers.", ev: 11,
    explain: "Hãy nói với **bố mẹ và thầy cô** (parents and teachers)." },
  { round: 2, type: 'mc', q: "How can you travel on the river in Trang An?", options: ["On a small wooden boat.", "On a big ship.", "By motorbike.", "On a horse."], answer: "On a small wooden boat.", ev: 3,
    explain: "Em ngồi trên **chiếc thuyền gỗ nhỏ** (a small wooden boat)." }
];
const PER = 8;   // số câu mỗi lần chơi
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
  const span = i => <React.Fragment key={i}><span id={'s' + i} className={`rounded px-0.5 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${cur === i ? READING_CLS : ''}`}><Words text={SENTENCES[i]} onWord={onWord} /></span>{' '}</React.Fragment>;
  return (
    <div className="bg-white border-4 border-slate-900 shadow-[4px_4px_0_#0f172a] text-[18px] leading-8 text-slate-900" lang="en" data-paras>
      <h3 className="font-pixel text-2xl px-3 py-1 border-b-4 border-slate-900 bg-teal-300 text-teal-950">🚣 TRANG AN · NINH BINH</h3>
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
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · Trang An"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🚣 Khám phá Tràng An</h2>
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã khám phá trọn Tràng An.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">TRANG AN TRIP</h1>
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
