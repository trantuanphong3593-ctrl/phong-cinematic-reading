/* =====================================================================
   ONE-ROOM SCHOOLHOUSES — Bài 20, Lớp 9 · Unit 4 (Remembering the past) · Reading (Workbook)
   Phần 1: Intro canvas 320x180 (4 cảnh): trường một phòng giữa nông trại (chuông đung đưa) → chọn sĩ số lớp (15-20 / 100)
     → đứng dậy đọc to (reciting) + giữ nút học thuộc (poems, famous speeches, important facts) → bảng 4 đặc điểm.
     Giọng AI Kokoro: bài đọc bf_emma (Anh-Anh), câu hướng dẫn af_heart; 1800s/1900s viết lại cách đọc (tools/viet.py).
   Phần 2: Game bài học "Khám phá lớp học xưa" (Tailwind, 2 cột), nút Nghe cả bài.
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (5/12/2026, tools/gen-school-img.py); chuông trên tháp, 6 bạn ngồi bàn nhiều lứa tuổi,
     bạn đứng đọc to, cô giáo, cuộn giấy thơ là ảnh riêng (SPR). Canvas vẽ gấp đôi (K = 2). Ô ảnh nào giáo viên xoá / tải lỗi thì vẫn dùng tranh pixel tự vẽ.
   Âm thanh retro tự tạo bằng Web Audio (chuông trường 8-bit, tiếng phấn viết...). Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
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
import IMG_FARM from './img/farm.webp';
import IMG_CLASS from './img/class.webp';
import IMG_PORTRAIT from './img/teacher_portrait.png';
import IMG_BOARD from './img/board.png';
import IMG_BELL from './img/bell.png';
import IMG_K0 from './img/kid0.png';
import IMG_K1 from './img/kid1.png';
import IMG_K2 from './img/kid2.png';
import IMG_K3 from './img/kid3.png';
import IMG_K4 from './img/kid4.png';
import IMG_K5 from './img/kid5.png';
import IMG_RECITER from './img/reciter.png';
import IMG_TEACHER from './img/teacher.png';
import IMG_TEACHERPOINT from './img/teacherpoint.png';
import IMG_SCROLL from './img/scroll.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/school.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  farmSchoolBg: IMG_FARM,         // ngôi trường một phòng giữa nông trại (16:9) — ảnh Gemini 16-bit 5/12/2026 (chuông tách riêng)
  classroomBg: IMG_CLASS,         // lớp học cổ điển bên trong (16:9), sàn trống để đặt bàn học sinh
  teacherPortrait: IMG_PORTRAIT,  // chân dung giáo viên thế kỷ 19 (dọc)
  chalkboardSprite: IMG_BOARD     // bảng phấn — PNG tách nền
};
/* Nhân vật & đồ vật Gemini dùng riêng trong game (không nằm trong modal ảnh). Học sinh lưu cùng tỉ lệ → giữ chênh lệch tuổi */
const SPR = {};
Object.entries({ bell: IMG_BELL, k0: IMG_K0, k1: IMG_K1, k2: IMG_K2, k3: IMG_K3, k4: IMG_K4, k5: IMG_K5, reciter: IMG_RECITER, teacher: IMG_TEACHER, teacherPoint: IMG_TEACHERPOINT, scroll: IMG_SCROLL })
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  farmSchoolBg: { name: 'Trường một phòng giữa nông trại', hint: 'Ảnh ngang 16:9 (vd 640x360); chừa trời phía trên cho tiêu đề' },
  classroomBg: { name: 'Lớp học cổ điển bên trong', hint: 'Ảnh ngang 16:9' },
  teacherPortrait: { name: 'Chân dung giáo viên thế kỷ 19', hint: 'Ảnh vuông hoặc dọc, mặt ở giữa' },
  chalkboardSprite: { name: 'Bảng phấn & cuộn giấy thơ (tách nền)', hint: 'PNG nền trong suốt' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-20';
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
    chalk: () => { noise(0.12, 4200, 3, 0.16); noise(0.07, 6500, 4, 0.08, 0.06); } // tiếng phấn viết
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
/* Sprite: đáy giữa tại (x, by), cao h (hoặc theo tỉ lệ s nếu h < 0); flip < 0: lật ngang; breathe: thở nhẹ */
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
function softClouds(g, t, ys, a = 0.3) {
  ys.forEach((y, i) => { const x = ((i * 157 + (reduceMotion ? 0 : t / 200)) % 440) - 60; g.save(); g.translate(x, y); g.scale(1, 0.32); glow(g, 0, 0, 34, '255,255,255', a); glow(g, 22, -10, 24, '255,255,255', a * 0.8); g.restore(); });
}

/* ========================= TRANH PIXEL BÀI 20 ========================= */
function clouds(p, t, ys, speed = 120) {
  const { disc } = p;
  ys.forEach((y, i) => { const cx = ((i * 113 + t / speed) % 420) - 50; disc(cx, y, 18, 5, '#ffffff'); disc(cx + 12, y - 4, 11, 5, '#ffffff'); disc(cx - 12, y - 1, 9, 4, '#f2f7ff'); });
}
/* Nhà trại nhỏ nằm rải rác ở xa (x trái, y đáy) */
function farmhouse(p, x, y) {
  const { R } = p;
  R(x, y - 7, 12, 7, '#e8dcc0'); for (let k = 0; k < 6; k++) R(x - 1 + k, y - 8 - k, 14 - 2 * k, 1, '#8a3a2e');
  R(x + 5, y - 4, 3, 4, '#5a3a22'); R(x + 1, y - 6, 3, 2, '#9cc8e8');
  R(x + 15, y - 12, 7, 12, '#b03a2e'); R(x + 15, y - 14, 7, 2, '#6b4a3a'); R(x + 17, y - 6, 3, 6, '#f4ecd0');   // kho thóc đỏ
}
/* Bên ngoài: cánh đồng trải rộng, trang trại rải rác, trường một phòng màu đỏ có tháp chuông. ring = thời điểm rung chuông */
function drawFarmSchoolFallback(p, t, ring) {
  const { R, P, disc, g } = p;
  p.sky(0, 92, '#7ec0ee', '#e4f4ff');
  clouds(p, t, [12, 26, 18, 32]);
  // cánh đồng ô ruộng nhiều màu
  const C = ['#a8cf6a', '#c9d77a', '#93c05a', '#d8cf86', '#b4d070'];
  for (let r = 0; r < 4; r++) { const y = 86 + r * 10, h = 10; for (let x = -20, i = 0; x < W; i++) { const w = 40 + Math.round(hash(i, r) * 50); R(x, y, w, h, C[(i + r * 2) % 5]); for (let k = 2; k < w; k += 4) P(x + k, y + 4 + (k % 3), mix(C[(i + r * 2) % 5], '#5a8a30', 0.4)); x += w; } }
  [[8, 92], [62, 98], [236, 90], [284, 104]].forEach(([x, y]) => farmhouse(p, x, y));
  disc(30, 104, 9, 7, '#3f7a30'); disc(296, 96, 8, 6, '#3f7a30');
  R(0, 124, W, 56, '#6aa84f'); g.fillStyle = p.dither('#6aa84f', '#5c9a43'); g.fillRect(0, 124, W, 3);
  for (let k = 0; k < 40; k++) P(hash(k, 9) * W, 130 + hash(k, 3) * 48, '#4f8a3a');
  for (let y = 136; y < H; y++) { const w = 18 + (y - 136) * 1.1; R(160 - w / 2, y, w, 1, '#c9a46a'); }          // lối đi
  // cây hai bên
  [[60, 138, 1], [262, 140, 1.1]].forEach(([x, y, s]) => { R(x - 2, y - 18, 5, 20, '#6b4423'); disc(x, y - 26, 14 * s, 11 * s, '#3f7a30'); disc(x - 6, y - 30, 8, 7, '#4f9a3a'); });
  // trường học
  R(118, 92, 84, 44, '#b8322a'); for (let y = 95; y < 136; y += 4) R(118, y, 84, 1, '#9a2820');
  R(118, 92, 3, 44, '#f4f0e0'); R(199, 92, 3, 44, '#f4f0e0');
  for (let k = 0; k < 26; k++) R(112 + k * 1.7, 92 - k, 96 - k * 3.4, 1, k < 2 ? '#2e2424' : '#4a3a3a');           // mái tam giác
  [[126, 102], [182, 102]].forEach(([x, y]) => { R(x, y, 14, 16, '#cfe8ff'); R(x - 1, y - 1, 16, 1, '#f4f0e0'); R(x - 1, y + 16, 16, 2, '#f4f0e0'); R(x + 6, y, 2, 16, '#f4f0e0'); R(x, y + 7, 14, 2, '#f4f0e0'); });
  R(151, 108, 18, 28, '#5a3a22'); R(153, 110, 6, 24, '#6b4423'); R(161, 110, 6, 24, '#6b4423'); P(165, 122, '#c9a227');
  R(147, 136, 26, 3, '#a89a8a');
  // tháp chuông trên nóc
  R(151, 54, 2, 14, '#f4f0e0'); R(167, 54, 2, 14, '#f4f0e0'); R(149, 66, 22, 3, '#f4f0e0');
  for (let k = 0; k < 6; k++) R(148 + k, 53 - k, 24 - 2 * k, 1, '#4a3a3a');
  const amp = ring && t - ring < 2400 ? 0.55 * (1 - (t - ring) / 2400) + 0.08 : 0.08, a = reduceMotion ? 0 : Math.sin(t / (ring && t - ring < 2400 ? 90 : 420)) * amp;
  const dx = Math.round(Math.sin(a) * 6);
  R(159, 54, 2, 2, '#333'); R(156 + dx, 56, 8, 6, '#d4a017'); R(157 + dx, 56, 2, 5, '#f2cf4a'); R(155 + dx, 62, 10, 2, '#b8860b'); P(160 + Math.round(dx * 1.4), 65, '#555');
  if (ring && t - ring < 1600 && !reduceMotion) { g.globalAlpha = 0.8; [[142, 56], [176, 58], [146, 44], [172, 46]].forEach(([x, y], i) => { if (((t - ring) / 120 + i) % 3 < 2) { R(x, y, 3, 1, '#fff6b0'); R(x + 1, y - 1, 1, 3, '#fff6b0'); } }); g.globalAlpha = 1; }
}
/* Ảnh mặc định: quả chuông được tách khỏi tháp (trục treo ở (179.8, 62.4), cao 11.2) để đung đưa; rung chuông thì lắc mạnh + sóng âm toả ra */
function farmSchoolImg(p, t, imgs, ring) {
  const g = p.g;
  cover(g, imgs.farmSchoolBg, 0, 0, W, H);
  softClouds(g, t, [16, 30, 10], 0.28);
  const on = ring && t - ring < 2400, amp = on ? 0.6 * (1 - (t - ring) / 2400) + 0.06 : 0.06;
  const a = reduceMotion ? 0 : Math.sin(t / (on ? 95 : 520)) * amp;
  if (ready('bell')) { g.save(); g.translate(179.8, 62.4); g.rotate(a); g.imageSmoothingEnabled = true; g.drawImage(SPR.bell, -4.8, 0, 9.6, 11.2); g.imageSmoothingEnabled = false; g.restore(); }
  if (on && !reduceMotion) {
    const k = t - ring;
    glow(g, 180, 68, 22, '255,230,140', 0.35 * (1 - k / 2400));
    for (let i = 0; i < 3; i++) {   // sóng âm "ding" toả ra
      const ph = ((k / 700) + i / 3) % 1, r = 8 + ph * 34; if (k / 700 < i / 3) continue;
      g.strokeStyle = `rgba(255,246,190,${0.7 * (1 - ph) * (1 - k / 2400)})`; g.lineWidth = 1;
      g.beginPath(); g.arc(180, 68, r, -Math.PI * 0.95, -Math.PI * 0.05); g.stroke();
    }
  }
  if (ready('teacher')) sprite(g, SPR.teacher, 205, 158, 27, -1, 0, reduceMotion ? 0 : Math.sin(t / 650) * 0.012);   // cô giáo đứng đón ở cửa
}
function farmSchool(p, t, imgs, ring) {
  if (isDef(imgs.farmSchoolBg, 'farmSchoolBg')) farmSchoolImg(p, t, imgs, ring);
  else if (imgs.farmSchoolBg) cover(p.g, imgs.farmSchoolBg, 0, 0, W, H); else drawFarmSchoolFallback(p, t, ring);
}

/* Học sinh nhìn từ phía sau, ngồi ở bàn gỗ; s = cỡ (tuổi 5-6 nhỏ, 13-14 lớn) */
const SHIRTS = ['#3a5a9a', '#8a3a3a', '#4a7a4a', '#7a5a9a', '#b07a3a', '#3a7a8a'];
const HAIRS = ['#4a2c1a', '#2a1a10', '#c9a24a', '#7a4a2a'];
function kidBack(p, x, y, s, i) {
  const { R, disc } = p, h = Math.round(9 * s);
  R(x - 4, y - h, 9, h, SHIRTS[i % 6]); disc(x, y - h - 4, Math.round(4 * s), Math.round(4 * s), HAIRS[i % 4]);
  if (i % 3 === 0) { R(x - 5, y - h - 2, 2, 5, HAIRS[i % 4]); R(x + 4, y - h - 2, 2, 5, HAIRS[i % 4]); }        // bím tóc
  R(x - 8, y, 17, 3, '#6b4423'); R(x - 7, y + 3, 2, 6, '#4a2e18'); R(x + 6, y + 3, 2, 6, '#4a2e18');
}
/* Bên trong: tường ván gỗ, bảng đen, lò sưởi, cửa sổ, 3 dãy bàn với 16 học sinh nhiều lứa tuổi */
function drawClassroomFallback(p, t, kids = true) {
  const { R, disc, g } = p;
  R(0, 0, W, 124, '#a0703f'); for (let x = 0; x < W; x += 9) R(x, 0, 1, 124, '#8c5f33'); R(0, 118, W, 6, '#6b4423');
  R(0, 124, W, 56, '#7a5232'); for (let y = 128; y < H; y += 6) R(0, y, W, 1, '#6a4428');
  R(104, 18, 150, 54, '#6b4423'); R(108, 22, 142, 46, '#24453a'); R(104, 72, 150, 3, '#7a5232');                  // bảng đen
  g.globalAlpha = 0.55; R(116, 30, 40, 1, '#e8efe8'); R(116, 36, 56, 1, '#e8efe8'); R(116, 42, 30, 1, '#e8efe8'); R(190, 30, 2, 12, '#e8efe8'); R(186, 34, 10, 1, '#e8efe8'); R(206, 32, 30, 1, '#e8efe8'); R(206, 40, 24, 1, '#e8efe8'); g.globalAlpha = 1;
  R(268, 26, 38, 46, '#6b4423'); R(271, 29, 32, 40, '#cfe8ff'); R(286, 29, 2, 40, '#6b4423'); R(271, 48, 32, 2, '#6b4423');   // cửa sổ
  R(271, 56, 32, 13, '#a8cf6a');
  R(86, 0, 6, 92, '#333'); R(80, 92, 18, 30, '#2a2a2a'); R(82, 96, 14, 10, '#1a1a1a');                              // lò sưởi
  if (!reduceMotion) { const f = Math.sin(t / 120) > 0; R(84, 100, 10, 5, f ? '#f08a24' : '#e0601a'); }
  R(258, 92, 2, 30, '#5a3a22'); disc(259, 90, 3, 3, '#5a3a22');                                                       // giá treo
  if (!kids) return;
  let i = 0;
  [[120, 0.9], [144, 1.05], [166, 1.2]].forEach(([y, sc], r) => {
    const n = r === 2 ? 5 : 6;
    for (let c = 0; c < n; c++) { const x = 122 + c * (r === 2 ? 38 : 32) + (r === 1 ? 8 : 0), s = (0.75 + hash(c, r) * 0.55) * sc; kidBack(p, x, y, s, i++); }
  });
}
/* Ảnh mặc định: sàn trống từ y ≈ 130 → đặt 3 dãy bàn (16 bạn nhiều lứa tuổi, xa nhỏ gần to), nắng từ cửa sổ, lửa lò sưởi */
const SEATS = [
  ...[0, 1, 2, 3, 4, 5].map(c => ({ x: 98 + c * 27, by: 150, s: 0.3, k: ['k1', 'k3', 'k0', 'k5', 'k4', 'k2'][c], f: c % 2 ? -1 : 1 })),
  ...[0, 1, 2, 3, 4, 5].map(c => ({ x: 78 + c * 35, by: 170, s: 0.39, k: ['k4', 'k2', 'k1', 'k0', 'k3', 'k5'][c], f: c % 2 ? 1 : -1 })),
  ...[0, 1, 2, 3].map(c => ({ x: 84 + c * 52, by: 198, s: 0.5, k: ['k0', 'k5', 'k3', 'k1'][c], f: c % 2 ? -1 : 1 }))];
function classroomImg(p, t, imgs, kids) {
  const g = p.g;
  cover(g, imgs.classroomBg, 0, 0, W, H);
  const f = reduceMotion ? 0 : Math.sin(t / 110) * 0.05;
  glow(g, 60, 128, 22, '255,140,50', 0.22 + f);   // ánh lửa lò sưởi
  glow(g, 120, 70, 40, '255,240,190', 0.12); glow(g, 236, 70, 40, '255,240,190', 0.12);   // nắng cửa sổ
  if (!reduceMotion) for (let i = 0; i < 10; i++) {   // bụi lấp lánh trong nắng
    const x = 110 + hash(i, 2) * 140 + Math.sin(t / 900 + i) * 6, y = 60 + ((t / 60 + i * 23) % 80), a = 0.3 + 0.3 * Math.sin(t / 300 + i);
    g.globalAlpha = Math.max(0, a); g.fillStyle = '#fff6d0'; g.fillRect(x, y, 1, 1);
  }
  g.globalAlpha = 1;
  if (!kids) return;
  SEATS.forEach((d, i) => { if (ready(d.k)) sprite(g, SPR[d.k], d.x, d.by, SPR[d.k].naturalHeight * d.s, d.f, 0, reduceMotion ? 0 : Math.sin(t / 700 + i * 1.3) * 0.01); });
}
function classroom(p, t, imgs, kids) {
  if (isDef(imgs.classroomBg, 'classroomBg')) classroomImg(p, t, imgs, kids);
  else if (imgs.classroomBg) cover(p.g, imgs.classroomBg, 0, 0, W, H); else drawClassroomFallback(p, t, kids);
}

/* Chân dung giáo viên thế kỷ 19 trong khung vàng: tóc búi, cổ áo cao trắng, váy sẫm, trâm cài */
function drawTeacherFallback(p, x, y, w, h) {
  const { R, disc, P } = p, cx = x + Math.round(w / 2);
  R(x, y, w, h, '#3b2a4a'); R(x, y + h - 10, w, 10, '#2c1f38');
  disc(cx, y + 9, 6, 5, '#4a2c1a');                                          // búi tóc
  disc(cx, y + 22, 12, 13, '#4a2c1a'); disc(cx, y + 25, 9, 10, '#f1c9a0'); R(cx - 9, y + 15, 18, 5, '#4a2c1a');
  R(cx - 5, y + 23, 2, 2, '#2a1a10'); R(cx + 3, y + 23, 2, 2, '#2a1a10'); R(cx - 6, y + 22, 4, 1, '#7a5a4a'); R(cx + 2, y + 22, 4, 1, '#7a5a4a');
  P(cx, y + 27, '#d9a080'); R(cx - 2, y + 30, 5, 1, '#a05a4a'); P(cx - 7, y + 27, '#f0a8a0'); P(cx + 7, y + 27, '#f0a8a0');
  R(cx - 3, y + 34, 7, 4, '#f1c9a0');
  disc(cx - 14, y + 44, 7, 5, '#2f3550'); disc(cx + 14, y + 44, 7, 5, '#2f3550');   // tay áo phồng
  R(cx - 17, y + 42, 35, h - 42, '#2f3550'); R(cx - 6, y + 36, 13, 5, '#f4f0e0'); R(cx - 1, y + 41, 3, h - 41, '#262b44');
  disc(cx, y + 43, 1, 1, '#c9a227'); for (let k = 0; k < 4; k++) P(cx, y + 48 + k * 5, '#c9a227');
}
function teacherPic(p, imgs, x, y, w, h) {
  p.R(x - 3, y - 3, w + 6, h + 6, '#c9a227'); p.R(x - 1, y - 1, w + 2, h + 2, '#6b4423');
  if (imgs.teacherPortrait) cover(p.g, imgs.teacherPortrait, x, y, w, h); else drawTeacherFallback(p, x, y, w, h);
}

/* Bảng phấn lớn (tâm cx, đáy by) + cuộn giấy thơ bên phải. prog 0→1 = phần đã ghi nhớ (vẽ dòng phấn) */
function drawChalkboardFallback(p, cx, by, t) {
  const { R, disc } = p;
  R(cx - 100, by - 112, 200, 100, '#6b4423'); R(cx - 95, by - 107, 190, 90, '#24453a');
  for (let k = 0; k < 12; k++) R(cx - 90 + hash(k, 4) * 170, by - 100 + hash(k, 5) * 76, 6, 1, '#2f5548');
  R(cx - 100, by - 12, 200, 5, '#7a5232'); R(cx - 70, by - 14, 6, 2, '#f4f4f0'); R(cx - 60, by - 14, 4, 2, '#f4f0b0'); R(cx + 40, by - 15, 12, 3, '#d9c38f');  // phấn + giẻ lau
  R(cx - 4, by - 7, 3, 7, '#5a3a22'); R(cx - 90, by - 7, 4, 7, '#5a3a22'); R(cx + 86, by - 7, 4, 7, '#5a3a22');
  // cuộn giấy thơ
  const sx = cx + 108, sy = by - 66;
  R(sx, sy, 30, 48, '#f1e2b8'); R(sx - 3, sy - 4, 36, 6, '#d9c38f'); R(sx - 3, sy + 46, 36, 6, '#d9c38f'); disc(sx - 3, sy - 1, 2, 3, '#b89a5a'); disc(sx + 33, sy + 49, 2, 3, '#b89a5a');
  for (let k = 0; k < 7; k++) R(sx + 4, sy + 6 + k * 6, 22 - (k % 3) * 5, 1, '#7a5a3a');
  disc(sx + 24, sy + 46, 3, 2, '#b8322a');
}
function chalkboard(p, imgs, cx, by, t) {
  if (isDef(imgs.chalkboardSprite, 'chalkboardSprite')) {   // mặt bảng xanh (ảnh 248x240: x 23–223, y 9–157) phủ vùng x 64–262, y 30–176
    const g = p.g; g.imageSmoothingEnabled = true; g.drawImage(imgs.chalkboardSprite, 41.2, 21, 245.5, 237.6); g.imageSmoothingEnabled = false;
    if (ready('scroll')) sprite(g, SPR.scroll, 262, 92, 38, 1, 0.12);   // cuộn giấy thơ ghim ở góc bảng
  } else if (imgs.chalkboardSprite) contain(p.g, imgs.chalkboardSprite, cx, by, 236, 124); else drawChalkboardFallback(p, cx, by, t);
}
/* Dòng phấn viết dần theo phần trăm học thuộc (3 dòng) */
function chalkLines(p, x0, ys, prog) {
  const { R, P } = p;
  ys.forEach((y, i) => {
    const f = Math.max(0, Math.min(1, prog * 3 - i)), w = Math.round(84 * f);
    for (let x = 0; x < w; x++) { const yy = y + Math.round(Math.sin((x + i * 7) / 3) * 1.5); P(x0 + x, yy, '#f4f4f0'); if (x % 9 < 6) P(x0 + x, yy + 1, '#cfd8cf'); }
    if (f > 0 && f < 1) R(x0 + w, y - 3, 3, 5, '#ffffff');   // viên phấn
  });
}
/* Học sinh nhìn chính diện: ngồi (stand = 0) → đứng dậy đọc to (stand = 1) */
function drawReciter(p, x, by, stand, t) {
  const { R, disc } = p, lift = Math.round(stand * 12), y = by - 26 - lift;
  R(x - 14, by - 18, 30, 4, '#6b4423'); R(x - 12, by - 14, 3, 14, '#4a2e18'); R(x + 11, by - 14, 3, 14, '#4a2e18');   // bàn
  if (stand > 0.5) { R(x - 4, y + 22, 3, 14 + lift - 10, '#3a3a5a'); R(x + 2, y + 22, 3, 14 + lift - 10, '#3a3a5a'); }
  R(x - 6, y + 8, 13, 15, '#3a5a9a'); R(x - 2, y + 8, 5, 3, '#f4f0e0');
  const arm = stand > 0.9 && !reduceMotion ? Math.round(Math.sin(t / 180) * 2) : 0;
  R(x - 9, y + 9, 3, 10, '#3a5a9a'); R(x + 7, y + 9 - (stand > 0.9 ? 8 : 0) + arm, 3, 10, '#3a5a9a'); disc(x + 8, y + 7 - (stand > 0.9 ? 8 : -12) + arm, 2, 2, '#f1c9a0');
  disc(x, y + 1, 6, 6, '#f1c9a0'); R(x - 6, y - 6, 13, 5, '#7a4a2a'); R(x - 6, y - 3, 2, 4, '#7a4a2a'); R(x + 5, y - 3, 2, 4, '#7a4a2a');
  R(x - 3, y + 1, 2, 2, '#2a1a10'); R(x + 2, y + 1, 2, 2, '#2a1a10');
  if (stand > 0.9) R(x - 2, y + 4, 4, 2, '#8a3a3a'); else R(x - 1, y + 5, 3, 1, '#a05a4a');
}

/* Ảnh mặc định: bạn học sinh ngồi (kid0) → đứng dậy giơ tay đọc to (reciter); cô giáo đứng bên phải chỉ vào bảng */
function reciteImg(g, stand, t) {
  if (stand < 0.5) sprite(g, SPR.k0, 32, 182 - stand * 8, 62, 1, 0, reduceMotion ? 0 : Math.sin(t / 700) * 0.01);
  else {
    sprite(g, SPR.reciter, 32, 182 + (1 - stand) * 14, 76, 1, 0, reduceMotion ? 0 : Math.sin(t / 500) * 0.012);
    if (stand > 0.9 && !reduceMotion) for (let i = 0; i < 3; i++) {   // tiếng đọc to toả ra
      const ph = ((t / 600) + i / 3) % 1;
      g.strokeStyle = `rgba(255,246,190,${0.8 * (1 - ph)})`; g.lineWidth = 1; g.beginPath(); g.arc(40, 122, 4 + ph * 14, -0.7, 0.7); g.stroke();
    }
  }
  sprite(g, SPR.teacherPoint, 294, 182, 92, -1, 0, reduceMotion ? 0 : Math.sin(t / 800) * 0.01);
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  start: { who: 'One-Room Schoolhouses', v: 'v1', en: 'In the [1800s] and early [1900s], most children went to school in [one-room schoolhouses].', vi: 'Vào [những năm 1800] và đầu [những năm 1900], hầu hết trẻ em đi học ở [những ngôi trường chỉ có một phòng học].' },
  farms: { who: 'One-Room Schoolhouses', v: 'v2', en: 'At that time, most people lived on [farms]. The farms were [spread out].', vi: 'Thời đó, hầu hết mọi người sống ở [nông trại]. Các nông trại [nằm rải rác, cách xa nhau].' },
  why: { who: 'One-Room Schoolhouses', v: 'v3', en: "One-room schoolhouses were built because there weren't [many children] in the farm areas.", vi: 'Trường một phòng được xây vì ở vùng nông trại [không có nhiều trẻ em].' },
  ask: { who: 'Sĩ số lớp', v: 'n1', en: 'How many children were there in most one-room schoolhouses? Choose the right number!', vi: 'Hầu hết các trường một phòng có bao nhiêu học sinh? Chọn đúng con số nhé!' },
  many: { who: 'Gợi ý', v: 'n2', en: "Too many! There weren't [many children] in the farm areas.", vi: 'Nhiều quá! Ở vùng nông trại [không có nhiều trẻ em].' },
  size: { who: 'One-Room Schoolhouses', v: 'v4', en: 'Most of the one-room schoolhouses only had about [fifteen to twenty children].', vi: 'Hầu hết trường một phòng chỉ có khoảng [15 đến 20 học sinh].' },
  teacher: { who: 'One-Room Schoolhouses', v: 'v5', en: 'The one-room schoolhouses had just [one teacher]. That teacher [instructed] all students from the age of five or six up to ages thirteen or fourteen or even older.', vi: 'Trường một phòng chỉ có [một giáo viên]. Người giáo viên ấy [dạy] tất cả học sinh từ 5, 6 tuổi đến 13, 14 tuổi hoặc lớn hơn.' },
  subjects: { who: 'One-Room Schoolhouses', v: 'v6', en: 'The teacher also taught [all subjects].', vi: 'Giáo viên cũng dạy [tất cả các môn học].' },
  recite: { who: 'One-Room Schoolhouses', v: 'v7', en: 'In one-room schoolhouses, students did a lot of [reciting] and [memorising].', vi: 'Ở trường một phòng, học sinh [đọc thuộc lòng] và [học thuộc] rất nhiều.' },
  press: { who: 'Đứng dậy đọc to', v: 'n3', en: 'Press the button. [Stand up] and [recite] the answer!', vi: 'Bấm nút: [đứng dậy] và [đọc to] câu trả lời!' },
  mean: { who: 'One-Room Schoolhouses', v: 'v8', en: '[Reciting] means that they [said out loud] what they learned.', vi: '[Đọc thuộc lòng] nghĩa là các em [nói to thành tiếng] điều mình đã học.' },
  stand: { who: 'One-Room Schoolhouses', v: 'v9', en: 'The teacher would ask a question, and the students would [stand up] and [recite] the answer.', vi: 'Giáo viên hỏi một câu, và học sinh [đứng dậy] [đọc to] câu trả lời.' },
  memo: { who: 'One-Room Schoolhouses', v: 'v10', en: 'Students also did a lot of [memorising].', vi: 'Học sinh cũng [học thuộc] rất nhiều.' },
  hold: { who: 'Học thuộc', v: 'n4', en: 'Hold the button to [memorise]!', vi: 'Nhấn giữ nút để [học thuộc]!' },
  poems: { who: 'One-Room Schoolhouses', v: 'v11', en: 'They were often asked to memorise [poems].', vi: 'Các em thường phải học thuộc [những bài thơ].' },
  facts: { who: 'One-Room Schoolhouses', v: 'v12', en: 'They had to memorise [famous speeches] and [important facts], too.', vi: 'Các em cũng phải học thuộc [những bài diễn văn nổi tiếng] và [những sự kiện quan trọng].' },
  finish: { who: 'Tổng kết', v: 'n5', en: '[One room], [one teacher], [all ages] and [all subjects]!', vi: '[Một phòng học], [một giáo viên], [mọi lứa tuổi] và [mọi môn học]!' }
};
const MEMO = [{ en: '1. Poems', vi: 'những bài thơ' }, { en: '2. Famous speeches', vi: 'những bài diễn văn nổi tiếng' }, { en: '3. Important facts', vi: 'những sự kiện quan trọng' }];
const FEATURES = [
  { icon: '🌾', en: 'Farms spread out → few children', vi: 'nông trại rải rác, ít trẻ em' },
  { icon: '👧', en: 'Only 15 - 20 children', vi: 'chỉ khoảng 15 - 20 học sinh' },
  { icon: '🧑‍🏫', en: '1 teacher · all ages & all subjects', vi: 'một giáo viên dạy mọi lứa tuổi, mọi môn' },
  { icon: '🗣️', en: 'Reciting & memorising', vi: 'đọc to, học thuộc thơ, diễn văn, sự kiện' }
];
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', ring: 0, mem: 0, holding: false, stand: 0, standing: false, shake: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.start);
  const [ringing, setRinging] = useState(false);
  const [badge, setBadge] = useState(false);
  const [wrong100, setWrong100] = useState(false);
  const [recited, setRecited] = useState(false);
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
    if (scene === 'title') { setRinging(false); chain([SUBS.start, SUBS.farms]); }
    if (scene === 'class') { setBadge(false); setWrong100(false); chain([SUBS.why, SUBS.ask]); }
    if (scene === 'recite') { g.mem = 0; g.holding = false; g.stand = 0; g.standing = false; setRecited(false); setPct(0); setItems(0); chain([SUBS.recite, SUBS.press]); }
    if (scene === 'finish') { say(SUBS.finish); saveProgress({ story: 1 }); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, lastItems = 0, scr = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (g.scene === 'recite') {
        if (g.standing && g.stand < 1) g.stand = reduceMotion ? 1 : Math.min(1, g.stand + dt / 500);
        if (g.holding && g.mem < 1) {
          g.mem = Math.min(1, g.mem + dt / 4500);
          scr += dt; if (scr > 300) { scr = 0; Sound.play('chalk'); }
          const v = Math.floor(g.mem * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
          if (holdRef.current) holdRef.current.style.setProperty('--p', g.mem);
          const n = g.mem >= 1 ? 3 : Math.floor(g.mem * 3 + 0.0001);
          if (n > lastItems) { lastItems = n; setItems(n); Sound.play(n === 3 ? 'unlock' : 'sparkle'); }
          if (g.mem >= 1) { g.holding = false; later(400, () => Sound.play('done')); clearLater(); chain([SUBS.poems, SUBS.facts]); }
        }
        if (g.mem === 0) { lastItems = 0; lastPct = -1; }
      }
      if (g.scene === 'title') {
        farmSchool(p, now, I, g.ring);
      } else if (g.scene === 'class') {
        const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
        ctx.save(); ctx.translate(sh, 0); classroom(p, now, I, true); teacherPic(p, I, 12, 22, 56, 66); ctx.restore();
      } else if (g.scene === 'recite') {
        classroom(p, now, I, false); ctx.fillStyle = 'rgba(10,8,25,.45)'; ctx.fillRect(0, 0, W, H);
        chalkboard(p, I, 176, 152, now); chalkLines(p, 160, [58, 84, 110], g.mem);
        if (isDef(I.classroomBg, 'classroomBg') && ready('reciter')) reciteImg(ctx, g.stand, now); else drawReciter(p, 36, 176, g.stand, now);
      } else if (g.scene === 'finish') {
        farmSchool(p, now, I, 0); ctx.fillStyle = 'rgba(10,8,25,.5)'; ctx.fillRect(0, 0, W, H);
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
  const ringBell = () => {
    touch(); if (ringing) return;
    setRinging(true); clearLater(); Sound.stopVoice(); G.current.ring = performance.now(); Sound.play('schoolBell');
    later(1300, () => go('class'));
  };
  const pickSize = k => {
    touch(); if (badge) return;
    clearLater();
    if (k === '100') { G.current.shake = performance.now(); setWrong100(true); Sound.play('wrong'); say(SUBS.many); return; }
    setBadge(true); setWrong100(false); Sound.play('correct'); later(500, () => Sound.play('done'));
    chain([SUBS.size, SUBS.teacher, SUBS.subjects]);
  };
  const doRecite = () => {
    touch(); if (recited) return;
    clearLater(); G.current.standing = true; Sound.play('step'); later(150, () => Sound.play('step')); later(450, () => Sound.play('correct'));
    setRecited(true); chain([SUBS.mean, SUBS.stand, SUBS.memo, SUBS.hold]);
  };
  const holdDown = e => {
    const g = G.current; if (g.mem >= 1) return; e.preventDefault();
    touch(); g.holding = true; Sound.play('chalk');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none whitespace-nowrap';
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const memDone = items >= 3;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: ngôi trường một phòng học thế kỷ 19" />
        {scene === 'title' && <div className="absolute inset-x-[12%] top-[4%] bg-black/55 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(5.6vw, 42px)' }}>ONE-ROOM SCHOOLHOUSES (1800s)</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.8vw, 19px)' }}>Những ngôi trường một phòng học</p>
        </div>}
        {scene === 'class' && badge && <p className={`${okTag} left-[24%] right-[2%] top-[5%] text-center`} data-badge style={{ fontSize: 'min(3vw, 21px)' }}>👧 15 - 20 CHILDREN ✓<br />🧑‍🏫 1 Teacher → All ages (5-6 to 13-14+) &amp; All subjects!</p>}
        {scene === 'class' && !badge && <p className={`${tag} left-[24%] top-[44%]`} style={{ fontSize: 'min(3vw, 20px)' }}>❓ How many children?</p>}
        {scene === 'recite' && recited && <p className={`${okTag} left-[2%] top-[6%]`} data-recite style={{ fontSize: 'min(2.8vw, 19px)' }}>🗣️ RECITING<br />= saying out loud</p>}
        {scene === 'recite' && <div className="absolute pointer-events-none font-pixel leading-none" style={{ left: '22%', top: '26%' }} data-memo>
          {MEMO.map((m, i) => <p key={m.en} className={`mb-[2.2vw] sm:mb-4 ${items > i ? 'text-yellow-200' : 'text-slate-400/70'}`} style={{ fontSize: 'min(3.1vw, 22px)' }}>
            {items > i ? '✓ ' : '🔒 '}<span lang="en">{m.en}</span></p>)}
        </div>}
        {scene === 'recite' && recited && <p className={`${tag} right-[2%] bottom-[3%]`} data-mem style={{ fontSize: 'min(3vw, 20px)' }}>🧠 {memDone ? 100 : pct}%</p>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[5%] top-[6%] bg-[#fffbe8] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-3 py-2 pointer-events-none font-pixel" data-board>
            <p className="text-red-800 text-center" style={{ fontSize: 'min(4.2vw, 30px)' }}>🏫 ONE-ROOM SCHOOLHOUSES · 4 KEY POINTS</p>
            <ul className="grid grid-cols-2 gap-x-[4%] gap-y-1 mt-1" style={{ fontSize: 'min(2.6vw, 18px)' }}>
              {FEATURES.map(r => <li key={r.en} className="leading-tight text-slate-900">{r.icon} <b className="underline decoration-yellow-400 decoration-2 underline-offset-4" lang="en">{r.en}</b><br /><span className="text-slate-600">{r.vi}</span></li>)}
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
        {scene === 'recite' && memDone && (
          <ul className="grid sm:grid-cols-3 gap-2 mt-3" data-memo-list>
            {MEMO.map(m => <li key={m.en} className="border-4 border-emerald-400 bg-emerald-900/60 px-2 py-1 font-pixel text-xl leading-tight"><b lang="en" className="underline decoration-yellow-300 decoration-2 underline-offset-4">{m.en}</b><br /><span className="text-emerald-100"><b className="underline decoration-yellow-300 decoration-2 underline-offset-4">{m.vi}</b></span></li>)}
          </ul>)}
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} disabled={ringing} onClick={ringBell}>🔔 RING BELL &amp; START</button>}
          {scene === 'class' && !badge && <>
            <button className={plain} data-size="15-20" onClick={() => pickSize('15-20')}>15 - 20 CHILDREN</button>
            <button className={`${plain} ${wrong100 ? 'ring-4 ring-rose-400' : ''}`} data-size="100" onClick={() => pickSize('100')}>100 CHILDREN</button>
          </>}
          {scene === 'class' && badge && <button className={gold} onClick={click(() => go('recite'))}>NEXT ▶</button>}
          {scene === 'recite' && !recited && <button className={gold} onClick={() => { Sound.play('click'); doRecite(); }}>STAND UP &amp; RECITE 🗣️</button>}
          {scene === 'recite' && recited && !memDone && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để học thuộc">
              <span className="relative">🧠 HOLD TO MEMORISE</span>
            </button>)}
          {scene === 'recite' && memDone && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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


/* ========================= PHẦN 2: KHÁM PHÁ LỚP HỌC XƯA ========================= */
// Nguyên văn 1 đoạn; tách câu s0..s13 (bằng chứng + đọc cả bài).
const SENTENCES = DECK ? DECK.sentences : [
  'In the 1800s and early 1900s, most children went to school in one-room schoolhouses.',
  'At that time, most people lived on farms.',
  'The farms were spread out.',
  "One-room schoolhouses were built because there weren't many children in the farm areas.",
  'Most of the one-room schoolhouses only had about fifteen to twenty children.',
  'The one-room schoolhouses had just one teacher.',
  'That teacher instructed all students from the age of five or six up to ages thirteen or fourteen or even older.',
  'The teacher also taught all subjects.',
  'In one-room schoolhouses, students did a lot of reciting and memorising.',
  'Reciting means that they said out loud what they learned.',
  'The teacher would ask a question, and the students would stand up and recite the answer.',
  'Students also did a lot of memorising.',
  'They were often asked to memorise poems.',
  'They had to memorise famous speeches and important facts, too.'
];
const PARAS = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]];
const VOCAB = DECK ? DECK.vocab : {
  'one-room schoolhouses': { type: 'n. phr.', vi: 'những ngôi trường chỉ có một phòng học' },
  'spread out': { type: 'adj. phr.', vi: 'nằm rải rác, trải rộng, cách xa nhau' },
  'instructed': { type: 'v. (instruct)', vi: 'đã dạy, hướng dẫn' },
  'subjects': { type: 'n.', vi: 'các môn học' },
  'reciting': { type: 'n. (recite)', vi: 'việc đọc thuộc lòng, đọc to bài đã học' },
  'memorising': { type: 'n. (memorise)', vi: 'việc học thuộc, ghi nhớ' },
  'said out loud': { type: 'v. phr. (say out loud)', vi: 'đã nói to thành tiếng' },
  'poems': { type: 'n.', vi: 'những bài thơ' },
  'famous speeches': { type: 'n. phr.', vi: 'những bài diễn văn nổi tiếng' },
  'important facts': { type: 'n. phr.', vi: 'những sự kiện, dữ kiện quan trọng' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(one-room schoolhouses|One-room schoolhouses|spread out|instructed|subjects|Reciting|reciting|memorising|said out loud|poems|famous speeches|important facts)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'Most one-room schoolhouses had about one hundred children.', answer: 'False', ev: 4,
    explain: 'Sai. Hầu hết trường một phòng chỉ có khoảng **15 đến 20 học sinh** (fifteen to twenty children), vì vùng nông trại không có nhiều trẻ em.' },
  { type: 'tf', q: 'The teacher in a one-room schoolhouse taught all subjects.', answer: 'True', ev: 7,
    explain: 'Đúng. Trường chỉ có **một giáo viên**, và người đó dạy **tất cả các môn học** (all subjects).' },
  { type: 'gap', q: 'At that time, most people lived on farms. The farms were ____.', options: ['spread out', 'close together', 'in big cities', 'very small'], answer: 'spread out', ev: 2,
    explain: 'Các nông trại **nằm rải rác, cách xa nhau** (spread out) — vì vậy mỗi vùng có ít trẻ em.' },
  { type: 'gap', q: 'They had to memorise famous speeches and important ____, too.', options: ['facts', 'games', 'songs', 'pictures'], answer: 'facts', ev: 13,
    explain: 'Học sinh phải học thuộc **những bài diễn văn nổi tiếng** (famous speeches) và **những sự kiện quan trọng** (important facts), ngoài **những bài thơ** (poems).' },
  { type: 'mc', q: 'Why were one-room schoolhouses built?', options: ["Because there weren't many children in the farm areas", 'Because the teachers liked small rooms', 'Because the farms were very close together', 'Because children only studied one subject'], answer: "Because there weren't many children in the farm areas", ev: 3,
    explain: 'Trường một phòng được xây vì ở vùng nông trại **không có nhiều trẻ em**; các nông trại lại **nằm rải rác**.' },
  { type: 'mc', q: 'What does "reciting" mean?', options: ['Saying out loud what they learned', 'Writing answers on the chalkboard', 'Reading quietly in their heads', 'Drawing pictures of the farms'], answer: 'Saying out loud what they learned', ev: 9,
    explain: '**Đọc thuộc lòng** (reciting) nghĩa là **nói to thành tiếng** (said out loud) điều mình đã học; học sinh đứng dậy đọc to câu trả lời.' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "Each one-room schoolhouse had many teachers.", answer: "False", ev: 5,
    explain: "Sai. Mỗi trường chỉ có **một giáo viên** (just one teacher)." },
  { type: 'tf', q: "At that time, most people lived on farms.", answer: "True", ev: 1,
    explain: "Đúng. Thời đó, hầu hết mọi người **sống ở nông trại** (lived on farms)." },
  { type: 'tf', q: "Students were often asked to memorise poems.", answer: "True", ev: 12,
    explain: "Đúng. Học sinh thường phải **học thuộc thơ** (memorise poems)." },
  { type: 'tf', q: "Only children under ten studied in one-room schoolhouses.", answer: "False", ev: 6,
    explain: "Sai. Học sinh từ **5–6 tuổi đến 13–14 tuổi** hoặc lớn hơn đều học ở đây." },
  { type: 'gap', q: "Most of the one-room schoolhouses only had about fifteen to ____ children.", options: ["twenty", "fifty", "seventy", "ninety"], answer: "twenty", ev: 4,
    explain: "Hầu hết chỉ có khoảng **15 đến 20** học sinh." },
  { type: 'gap', q: "The students would stand up and ____ the answer.", options: ["recite", "draw", "hide", "forget"], answer: "recite", ev: 10,
    explain: "**Recite** = **đọc to, trả bài**. Học sinh đứng lên trả bài." },
  { type: 'gap', q: "One teacher instructed all students and taught all ____.", options: ["subjects", "sports", "parents", "farmers"], answer: "subjects", ev: 7,
    explain: "Một giáo viên dạy **tất cả các môn** (all subjects)." },
  { type: 'gap', q: "Students had to memorise famous ____ and important facts.", options: ["speeches", "buildings", "farmers", "games"], answer: "speeches", ev: 13,
    explain: "Học sinh phải học thuộc các **bài diễn văn** (speeches) nổi tiếng." },
  { type: 'mc', q: "When did most children go to one-room schoolhouses?", options: ["In the 1800s and early 1900s", "In the 1600s and 1700s", "In the late 1900s", "In the early 2000s"], answer: "In the 1800s and early 1900s", ev: 0,
    explain: "Đó là vào **những năm 1800 và đầu những năm 1900**." },
  { type: 'mc', q: "How did students answer the teacher's questions?", options: ["They stood up and recited the answers.", "They wrote the answers in a letter.", "They drew pictures on the board.", "They asked their parents to answer."], answer: "They stood up and recited the answers.", ev: 10,
    explain: "Học sinh **đứng lên và đọc to câu trả lời** (stand up and recite the answer)." },
  { type: 'mc', q: "How old were the youngest students?", options: ["Five or six", "Nine or ten", "Thirteen or fourteen", "Two or three"], answer: "Five or six", ev: 6,
    explain: "Học sinh nhỏ nhất khoảng **5 hoặc 6 tuổi** (from the age of five or six)." },
  { type: 'mc', q: "What did students do a lot of in one-room schoolhouses?", options: ["Reciting and memorising", "Painting and singing", "Farming and cooking", "Travelling and reading maps"], answer: "Reciting and memorising", ev: 8,
    explain: "Học sinh **trả bài** (reciting) và **học thuộc lòng** (memorising) rất nhiều." }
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
      <h3 className="font-pixel text-2xl px-3 py-1 border-b-4 border-slate-900 bg-sky-300 text-sky-950">🏫 ONE-ROOM SCHOOLHOUSES</h3>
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
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · One-Room Schoolhouses"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🏫 Khám phá lớp học xưa</h2>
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã khám phá trọn lớp học xưa.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">ONE-ROOM SCHOOL</h1>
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
