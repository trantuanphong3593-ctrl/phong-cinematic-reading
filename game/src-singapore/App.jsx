/* =====================================================================
   SINGAPORE 10-DAY SUMMER COURSE — Bài 26, Lớp 9 · Unit 5 (Our experiences) · Reading (Workbook)
   Phần 1: Intro canvas 320x180 (4 cảnh): phố Singapore + nhóm bạn → ngày 2 giữ nút tìm đích trên bản đồ (đi bộ → xe buýt & tàu → lạc → tới đích)
     → mở 3 thẻ hoạt động (vườn Bách Thảo & phố người Hoa / Discovery Centre) → huy hiệu "Proud of myself" + 4 điểm chính.
     Giọng AI Kokoro: người kể bf_isabella, câu hướng dẫn af_heart.
   Phần 2: Game bài học "Nhật ký trại hè Singapore" (Tailwind, 2 cột), nút Nghe cả bài. Phần 3: Luyện tập (Practice.jsx).
   Ảnh: DEFAULT_ASSETS (4 khoá; 4 ảnh Gemini nhúng sẵn từ src/img — Discovery Centre thêm 8/12/2026, có hiệu ứng địa cầu toả sáng, màn hình nhấp nháy, nhóm bạn đi vào sảnh). Chưa có ảnh → canvas tự vẽ pixel art. Có ảnh → vẽ ảnh, giữ nét pixel (imageSmoothingEnabled = false).
   Âm thanh retro tự tạo bằng Web Audio (chuông tàu điện ngầm, bước chân, tách chụp ảnh...). Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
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

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/den-lang.png') hoặc data URL. */
/* Ảnh mặc định do giáo viên vẽ bằng Gemini (3/12/2026), đã thu nhỏ và nhúng sẵn vào file */
import IMG_CITY from './img/city.webp';
import IMG_BOTANIC from './img/botanic.webp';
import IMG_TEAM from './img/team.png';
import IMG_DISCOVERY from './img/discovery.webp';
const DEFAULT_ASSETS = {
  singaporeCityBg: IMG_CITY,       // vịnh Marina: tượng Merlion, quốc kỳ, tàu điện trên cao (16:9)
  botanicChinatownBg: IMG_BOTANIC, // Vườn Bách Thảo & phố người Hoa (16:9)
  discoveryCentreBg: IMG_DISCOVERY, // Discovery Centre: quả địa cầu phát sáng giữa sảnh, màn hình cảm ứng, mô hình hành tinh, xương khủng long (16:9) — ảnh Gemini 8/12
  campTeamSprite: IMG_TEAM         // nhóm 5 học sinh quốc tế cầm bản đồ — PNG tách nền
};
const ASSET_INFO = {
  singaporeCityBg: { name: 'Đường phố Singapore', hint: 'Ảnh ngang 16:9 (vd 320x180); vỉa hè ở nửa dưới cho nhóm bạn đi' },
  botanicChinatownBg: { name: 'Vườn Bách Thảo & phố người Hoa', hint: 'Ảnh ngang 16:9; chừa phía trên cho 3 thẻ hoạt động' },
  discoveryCentreBg: { name: 'Discovery Centre (phòng trưng bày tương tác)', hint: 'Ảnh ngang 16:9' },
  campTeamSprite: { name: 'Nhóm 5 bạn cầm bản đồ (tách nền)', hint: 'PNG nền trong suốt, ảnh ngang' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-26';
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
function contain(g, img, cx, by, maxW, maxH) {
  const r = Math.min(maxW / img.width, maxH / img.height), w = img.width * r, h = img.height * r;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(img, cx - w / 2, by - h, w, h);
  g.imageSmoothingEnabled = false;
}

/* ========================= TRANH PIXEL BÀI 26 ========================= */
function clouds(p, t, ys, speed = 120) {
  const { disc } = p;
  ys.forEach((y, i) => { const cx = ((i * 113 + (reduceMotion ? 0 : t / speed)) % 420) - 50; disc(cx, y, 18, 5, '#ffffff'); disc(cx + 12, y - 4, 11, 5, '#ffffff'); disc(cx - 12, y - 1, 9, 4, '#eef6ff'); });
}
/* Tàu điện trên cao (MRT): x = đầu tàu, y = đáy toa */
function mrt(p, x, y, heads) {
  const { R, disc } = p;
  for (let c = 0; c < 3; c++) {
    const cx = x - c * 40;
    R(cx - 38, y - 14, 37, 14, '#f4f6f8'); R(cx - 38, y - 6, 37, 2, '#e23b3b'); R(cx - 38, y - 14, 37, 1, '#c8ced6');
    for (let k = 0; k < 4; k++) { R(cx - 35 + k * 9, y - 12, 6, 5, '#2a4a6a'); if (heads && k < 3 && c === 0) { disc(cx - 32 + k * 9, y - 9, 2, 2, ['#f2c9a0', '#c8865a', '#e8b88a'][k]); } }
  }
  R(x - 1, y - 13, 3, 11, '#d8dee6'); R(x + 1, y - 11, 1, 3, '#ffe27a');
}
/* Quốc kỳ Singapore (cán bên trái): nửa trên đỏ, nửa dưới trắng, trăng lưỡi liềm + 5 sao trắng ở góc trên. x,y = góc trên trái lá cờ */
function sgFlag(p, x, y, t, w = 30, h = 20) {
  const { R, P } = p, top = h / 2;
  for (let c = 0; c < w; c++) {
    const dy = reduceMotion ? 0 : Math.round(Math.sin(t / 260 - c * 0.35) * 1.6 * (c / w));
    const shade = !reduceMotion && Math.sin(t / 260 - c * 0.35) > 0.9 && c > 4;
    R(x + c, y + dy, 1, top, shade ? '#dc2a36' : '#ef3340'); R(x + c, y + dy + top, 1, h - top, shade ? '#eeeeee' : '#ffffff');
    if (w < 20) { if (c === 1) { P(x + 1, y + dy + 1, '#ffffff'); P(x + 1, y + dy + 2, '#ffffff'); } if (c === 2) { P(x + 2, y + dy + 1, '#ffffff'); } if (c === 3) P(x + 3, y + dy + 1, '#ffffff'); continue; }
    for (let r = 0; r < top; r++) {
      const inMoon = (c - 6) ** 2 + (r - 5) ** 2 <= 16 && (c - 8) ** 2 + (r - 5) ** 2 > 14;
      const star = [[10, 2], [12, 4], [11, 7], [9, 7], [8, 4]].some(([a, b]) => a === c && b === r);
      if (inMoon || star) P(x + c, y + dy + r, '#ffffff');
    }
  }
  R(x, y + h, w, 1, 'rgba(0,0,0,.12)');
}
/* Cột cờ + cờ: px = cột, by = chân cột */
function flagPole(p, px, by, t, top = 54) {
  const { R, disc } = p;
  R(px - 1, top, 2, by - top, '#c8ced6'); R(px - 1, top, 1, by - top, '#ffffff'); disc(px, top - 1, 2, 2, '#ffd166');
  R(px - 4, by - 2, 8, 3, '#8a929a');
  sgFlag(p, px + 1, top + 2, t);
}
/* Tượng Merlion (đầu sư tử, mình cá) phun nước, quay sang phải. bx = tâm, by = mặt bệ */
function merlion(p, bx, by, t) {
  const { R, P, disc } = p, O = '#6e7c8c', Wt = '#f4f6f8', S = '#c9d2dc';
  // bệ đá
  R(bx - 12, by, 24, 7, '#a8987e'); R(bx - 12, by, 24, 1, '#c8b89a'); R(bx - 12, by + 4, 24, 1, '#8a7a62');
  // viền tối (vẽ to hơn 1 điểm) rồi phần trắng
  const body = (o, c) => {
    R(bx - 6 - o, by - 18 - o, 11 + 2 * o, 18 + o, c);          // mình cá
    R(bx - 11 - o, by - 9 - o, 5 + 2 * o, 9 + o, c);            // đuôi cuộn
    R(bx - 13 - o, by - 15 - o, 4 + 2 * o, 7 + 2 * o, c);
    R(bx - 16 - o, by - 18 - o, 6 + 2 * o, 3 + 2 * o, c);       // vây đuôi
    disc(bx, by - 25, 8 + o, 7 + o, c);                        // đầu, bờm
    R(bx + 3 - o, by - 27 - o, 9 + 2 * o, 7 + 2 * o, c);        // mõm
  };
  body(1, O); body(0, Wt);
  // vảy cá
  for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { P(bx - 4 + k * 3 + (r % 2), by - 15 + r * 4, S); P(bx - 3 + k * 3 + (r % 2), by - 14 + r * 4, S); }
  P(bx - 9, by - 5, S); P(bx - 12, by - 11, S);
  // bờm sư tử
  for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.55; P(bx - 1 + Math.round(Math.cos(a) * 6), by - 25 + Math.round(Math.sin(a) * 5), S); P(bx - 1 + Math.round(Math.cos(a) * 4), by - 25 + Math.round(Math.sin(a) * 3), S); }
  // mắt, mũi, miệng
  R(bx + 5, by - 27, 2, 1, '#2a2a3a'); P(bx + 11, by - 26, '#8a96a4'); R(bx + 8, by - 22, 4, 2, '#4a5462');
  // tia nước vòng cung
  const mx = bx + 12, my = by - 21;
  for (let i = 0; i <= 26; i++) { const s = i / 26, x = mx + s * 46, y = my - 12 * s + 36 * s * s; R(Math.round(x), Math.round(y), 2, 2, i % 3 ? '#bfe6ff' : '#ffffff'); }
  if (!reduceMotion) for (let i = 0; i < 4; i++) { const s = ((t / 900) + i / 4) % 1, x = mx + s * 46, y = my - 12 * s + 36 * s * s; R(Math.round(x), Math.round(y) - 1, 2, 1, '#ffffff'); }
  const sx = mx + 46, sy = my + 24;
  for (let i = 0; i < 5; i++) { const j = reduceMotion ? 0 : Math.round(Math.sin(t / 120 + i * 2) * 1.5); P(sx - 4 + i * 2, sy + 2 - Math.abs(2 - i) + j, '#ffffff'); }
}
/* Đường phố Singapore sạch đẹp: nhà cao tầng, đường ray tàu trên cao, hàng cây, vỉa hè */
function drawCityFallback(p, t) {
  const { R, P, disc, g } = p;
  p.sky(0, 100, '#4fa8e8', '#d8f0ff'); clouds(p, t, [14, 30, 22], 140);
  // nhà cao tầng
  const B = [[6, 46, 22, '#9ab8d8'], [30, 30, 18, '#c8d8e8'], [50, 52, 24, '#7fa0c8'], [76, 20, 16, '#e8eef4'], [94, 40, 20, '#a8c0d8'], [190, 34, 20, '#b8cce0'], [212, 18, 18, '#dfe8f0'], [232, 44, 22, '#8fb0d0'], [256, 28, 16, '#c0d4e8'], [274, 50, 24, '#9ab8d8'], [300, 36, 20, '#e0e8f0']];
  B.forEach(([x, top, w, c], i) => { R(x, top, w, 100 - top, c); for (let y = top + 3; y < 96; y += 5) for (let k = 2; k < w - 2; k += 4) P(x + k, y, i % 2 ? '#5a7aa0' : '#ffffff'); });
  // ba toà tháp nối bằng "con thuyền" trên mái (khách sạn ven vịnh)
  [120, 140, 160].forEach(x => { R(x, 30, 12, 70, '#e8eef4'); R(x + 11, 30, 1, 70, '#b8c4d0'); for (let y = 34; y < 96; y += 4) R(x + 2, y, 8, 1, '#a8c0d8'); });
  R(114, 25, 64, 4, '#d0dae4'); R(112, 26, 4, 2, '#d0dae4'); R(176, 26, 6, 2, '#d0dae4');
  // vịnh Marina + tượng Merlion phun nước
  R(0, 64, 114, 30, '#3f8fd0'); R(0, 64, 114, 1, '#7fc0f0');
  for (let i = 0; i < 12; i++) { const x = ((i * 23 + (reduceMotion ? 0 : t / 60)) % 118) - 4, y = 68 + (i % 4) * 6; R(Math.round(x), y, 5, 1, '#8fd0ff'); }
  merlion(p, 34, 72, t);
  // đường ray trên cao + cột
  R(0, 94, W, 5, '#b8c0c8'); R(0, 99, W, 2, '#8a929a'); for (let x = 10; x < W; x += 52) R(x, 101, 6, 18, '#a0a8b0');
  // hàng cây xanh + bồn hoa
  R(0, 118, W, 8, '#6aa84f');
  for (let x = 8; x < W; x += 34) { R(x + 6, 104, 3, 16, '#6b4423'); disc(x + 7, 100, 14, 8, '#2f8a3a'); disc(x + 3, 97, 7, 5, '#3fa048'); for (let k = 0; k < 4; k++) P(x + k * 4, 121, ['#ff7aa2', '#ffd23f', '#e23b3b', '#ffffff'][k]); }
  // vỉa hè + đường
  R(0, 126, W, 14, '#d8d0c0'); for (let x = 0; x < W; x += 12) R(x, 126, 1, 14, '#c4bca8');
  R(0, 140, W, 40, '#5a5e66'); for (let x = (reduceMotion ? 0 : Math.floor(t / 40) % 24); x < W; x += 24) R(x, 158, 12, 2, '#f4f4f4');
  R(0, 140, W, 2, '#f4f4f4'); R(0, 178, W, 2, '#d8d0c0');
  // cột cờ Singapore trên vỉa hè
  flagPole(p, 286, 132, t);
  // lấp lánh: sạch sẽ
  if (!reduceMotion) for (let i = 0; i < 5; i++) { const ph = ((t / 900) + i / 5) % 1; if (ph < 0.3) { const x = Math.round(hash(i, 4) * W), y = 128 + Math.round(hash(4, i) * 10); P(x, y - 1, '#ffffff'); P(x - 1, y, '#ffffff'); P(x + 1, y, '#ffffff'); P(x, y + 1, '#ffffff'); } }
  g.globalAlpha = 0.08; R(0, 0, W, H, '#fff6d0'); g.globalAlpha = 1;
}
function city(p, t, imgs) { if (imgs.singaporeCityBg) { cover(p.g, imgs.singaporeCityBg, 0, 0, W, H); p.g.globalAlpha = 0.7; clouds(p, t, [12, 26], 160); p.g.globalAlpha = 1; } else drawCityFallback(p, t); }

/* Nhóm 5 bạn quốc tế, bạn giữa cầm bản đồ (tâm cx, đáy by) */
function qmark(p, x, y, c) { const { R } = p; R(x, y, 4, 1, c); R(x + 3, y + 1, 1, 2, c); R(x + 1, y + 3, 2, 1, c); R(x + 1, y + 4, 1, 1, c); R(x + 1, y + 6, 1, 1, c); }
function drawTeamFallback(p, cx, by, t, walking, lost) {
  const { R, P } = p;
  const kids = [['#e8b88a', '#1a1a1a', '#e23b3b'], ['#c8865a', '#2a1a10', '#2f6fd0'], ['#f2c9a0', '#3a2414', '#f4a300'], ['#a8703e', '#1a1a1a', '#3fae49'], ['#f2d0b0', '#8a5a2a', '#b07aff']];
  kids.forEach(([skin, hair, shirt], i) => {
    const x = cx - 24 + i * 12, ph = walking && !reduceMotion ? Math.sin(t / 110 + i) : 0, b = Math.round(Math.abs(ph));
    const y = by - b;
    R(x - 2, y - 8, 2, 8 - (ph > 0 ? 1 : 0), '#2a2a3a'); R(x + 1, y - 8, 2, 8 - (ph < 0 ? 1 : 0), '#2a2a3a');
    R(x - 3, y - 17, 7, 10, shirt); R(x - 3, y - 17, 7, 2, '#ffffff');
    R(x - 2, y - 23, 5, 6, skin); R(x - 3, y - 25, 7, 3, hair); P(x - 1, y - 21, '#1a1a1a'); P(x + 2, y - 21, '#1a1a1a');
    R(x + 3, y - 16, 2, 2, '#5a3a22');   // quai ba lô
    if (lost && (i === 1 || i === 3)) qmark(p, x - 1, y - 34 - (reduceMotion ? 0 : Math.round(Math.abs(Math.sin(t / 200 + i)) * 2)), '#ffe27a');
  });
  // bản đồ trên tay bạn giữa
  const y = by - (walking && !reduceMotion ? Math.round(Math.abs(Math.sin(t / 110 + 2))) : 0);
  R(cx - 6, y - 16, 13, 9, '#f4e6c0'); R(cx - 6, y - 16, 13, 1, '#c8b080'); R(cx - 3, y - 13, 6, 1, '#3fae49'); R(cx - 1, y - 15, 1, 6, '#2f6fd0'); R(cx + 3, y - 11, 2, 2, '#e23b3b');
}
/* Khung xương "đi bộ" cho ảnh nhóm 5 bạn mặc định (tỉ lệ theo chiều rộng/cao ảnh):
   hip = đường hông; legs = [mép trái, khe giữa 2 chân, mép phải] từng bạn; cuts = ranh giới thân trên giữa các bạn */
const TEAM_RIG = { hip: 0.62, legs: [[0.03, 0.105, 0.17], [0.25, 0.315, 0.37], [0.41, 0.49, 0.55], [0.61, 0.673, 0.74], [0.83, 0.9, 0.98]], cuts: [0, 0.216, 0.39, 0.591, 0.789, 1] };
function walkSprite(g, img, cx, by, maxW, maxH, t, walking) {
  const r = Math.min(maxW / img.width, maxH / img.height), W0 = img.width, H0 = img.height, w = W0 * r, h = H0 * r;
  const x0 = Math.round(cx - w / 2), y0 = Math.round(by - h), hipS = Math.round(H0 * TEAM_RIG.hip), hipD = hipS * r;
  const piece = (sx, sy, sw, sh, dx, dy) => g.drawImage(img, sx, sy, sw, sh, dx, dy, sw * r, sh * r);
  const go = walking && !reduceMotion;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  TEAM_RIG.legs.forEach(([l, m, rr], i) => {
    const ph = t / 130 + i * 1.7, a = go ? Math.sin(ph) * 0.26 : 0;
    const lx = l * W0, mx = m * W0, rx = rr * W0, lh = H0 - hipS;
    [[lx, mx, a], [mx, rx, -a]].forEach(([s0, s1, ang]) => {
      const px = x0 + ((s0 + s1) / 2) * r, py = y0 + hipD;
      g.save(); g.translate(px, py); g.rotate(ang); piece(s0, hipS, s1 - s0, lh, -((s1 - s0) / 2) * r, 0); g.restore();
    });
  });
  // phần dưới hông nằm ngoài 2 chân (tay buông, quai ba lô) vẽ đứng yên
  const edges = [0, ...TEAM_RIG.legs.flatMap(([l, , rr]) => [l, rr]), 1];
  for (let k = 0; k < edges.length; k += 2) { const s0 = edges[k] * W0, s1 = edges[k + 1] * W0; if (s1 - s0 > 1) piece(s0, hipS, s1 - s0, H0 - hipS, x0 + s0 * r, y0 + hipD); }
  // thân trên từng bạn nhún lên xuống lệch nhịp
  for (let i = 0; i < 5; i++) {
    const s0 = TEAM_RIG.cuts[i] * W0, s1 = TEAM_RIG.cuts[i + 1] * W0, b = go ? Math.abs(Math.sin(t / 130 + i * 1.7)) * 1.2 : 0;
    piece(s0, 0, s1 - s0, hipS + 1, x0 + s0 * r, y0 - b);
  }
  g.imageSmoothingEnabled = false;
}
function team(p, imgs, cx, by, t, walking, lost, maxW = 74, maxH = 44) {
  const im = imgs.campTeamSprite;
  if (im) {
    // ảnh Gemini: thu nhỏ cho hợp tỉ lệ ảnh nền, đứng trên lối đi ven vịnh
    if (imgs.singaporeCityBg && by < 176) { by = Math.min(178, by + 15); } maxW = Math.round(maxW * 0.75); maxH = Math.round(maxH * 0.75);
    if (im.src === IMG_TEAM) walkSprite(p.g, im, cx, by, maxW, maxH, t, walking);
    else { const b = walking && !reduceMotion ? Math.round(Math.abs(Math.sin(t / 110))) : 0; contain(p.g, im, cx, by - b, maxW, maxH); }
    if (lost) { qmark(p, cx - 12, by - maxH - 8, '#ffe27a'); qmark(p, cx + 10, by - maxH - 6, '#ffe27a'); }
  } else drawTeamFallback(p, cx, by, t, walking, lost);
}
/* Ghim đích trên bản đồ */
function pin(p, x, y, t, on) {
  const { R, disc, P } = p, b = on && !reduceMotion ? Math.round(Math.abs(Math.sin(t / 200)) * 3) : 0;
  disc(x, y - 12 - b, 6, 6, on ? '#e23b3b' : '#9a5a5a'); disc(x, y - 12 - b, 2, 2, '#ffffff');
  for (let r = 0; r < 6; r++) R(x - 3 + Math.ceil(r / 2), y - 7 - b + r, 7 - Math.ceil(r / 2) * 2, 1, on ? '#e23b3b' : '#9a5a5a');
  if (on && !reduceMotion) for (let i = 0; i < 6; i++) { const a = t / 300 + i; P(x + Math.round(Math.cos(a) * 12), y - 12 + Math.round(Math.sin(a) * 9), '#ffe27a'); }
}

/* Vườn Bách Thảo (trái) & khu phố Tàu (phải) */
function drawBotanicFallback(p, t) {
  const { R, P, disc, line, g } = p;
  p.sky(0, 90, '#62b4ec', '#e0f4ff'); clouds(p, t, [16, 28], 150);
  R(0, 96, 176, 84, '#5fa548'); for (let x = 0; x < 176; x += 5) R(x, 96 + (x % 3), 2, 2, '#4f9a3e');
  // cây cổ thụ + nhà kính mái vòm
  [[24, 120, 30], [70, 116, 24], [140, 122, 28]].forEach(([x, by, r]) => { R(x - 2, by - 28, 5, 28, '#6b4423'); line(x, by - 22, x - 10, by - 30, '#6b4423'); line(x, by - 22, x + 10, by - 32, '#6b4423'); disc(x, by - 38, r, r * 0.55, '#2f7d36'); disc(x - 8, by - 42, r * 0.5, r * 0.35, '#3f9444'); });
  disc(104, 96, 22, 14, '#bfe4f4'); for (let k = -18; k <= 18; k += 6) R(104 + k, 84, 1, 12, '#8ab8d0'); R(82, 96, 44, 2, '#8ab8d0');
  // luống hoa lan tím, hồng
  for (let i = 0; i < 60; i++) { const x = Math.round(hash(i, 6) * 170), y = 140 + Math.round(hash(6, i) * 36); disc(x, y, 1, 1, ['#b07aff', '#ff7aa2', '#ffffff', '#d64ad8'][i % 4]); if (i % 3 === 0) P(x, y + 2, '#2f7d36'); }
  R(0, 132, 176, 6, '#d8c8a0');   // lối đi
  // phố người Hoa: nhà phố nhiều màu, cửa chớp, đèn lồng
  const HC = ['#f4a3a3', '#a8d8b8', '#f2d27a', '#a8c8f0'];
  for (let k = 0; k < 4; k++) {
    const x = 176 + k * 36;
    R(x, 56, 36, 92, HC[k]); R(x, 56, 36, 4, '#7a2418'); R(x - 1, 54, 38, 2, '#a8362a');
    for (let r = 0; r < 3; r++) { R(x + 6, 66 + r * 16, 8, 10, '#5a7a5a'); R(x + 22, 66 + r * 16, 8, 10, '#5a7a5a'); R(x + 9, 66 + r * 16, 1, 10, '#3a5a3a'); R(x + 25, 66 + r * 16, 1, 10, '#3a5a3a'); }
    R(x + 10, 120, 16, 28, '#7a4a22'); R(x + 2, 116, 32, 4, '#c81e2a');
  }
  for (let k = 0; k < 9; k++) { const x = 182 + k * 16, sw = reduceMotion ? 0 : Math.round(Math.sin(t / 500 + k) * 1); line(x, 104, x + sw, 108, '#3a2a1a'); disc(x + sw, 112, 4, 4, '#e23b3b'); R(x + sw - 1, 116, 3, 2, '#ffd166'); }
  line(176, 104, W, 104, '#3a2a1a');
  R(176, 148, 144, 32, '#c8b898'); for (let x = 176; x < W; x += 10) R(x, 148, 1, 32, '#b0a080');
  // quầy quà lưu niệm
  R(280, 140, 34, 14, '#e23b3b'); R(280, 136, 34, 4, '#ffd166'); for (let k = 0; k < 5; k++) disc(285 + k * 6, 146, 2, 2, ['#ffd166', '#2f6fd0', '#3fae49', '#ffffff', '#ff7aa2'][k]);
  // cờ nhỏ ở quầy lưu niệm
  [284, 302].forEach((x, i) => { R(x, 124, 1, 14, '#3a2a1a'); sgFlag(p, x + 1, 124, t + i * 400, 10, 6); });
  g.globalAlpha = 0.07; R(0, 0, W, H, '#fff6d0'); g.globalAlpha = 1;
}
function botanic(p, t, imgs) { if (imgs.botanicChinatownBg) cover(p.g, imgs.botanicChinatownBg, 0, 0, W, H); else drawBotanicFallback(p, t); }

/* Discovery Centre: phòng trưng bày tương tác */
function drawDiscoveryFallback(p, t) {
  const { R, P, disc, g } = p;
  R(0, 0, W, H, '#141a3a'); for (let x = 0; x < W; x += 20) R(x, 0, 1, 110, '#1c2448');
  for (let k = 0; k < 5; k++) { R(20 + k * 64, 6, 24, 3, '#fff6d0'); g.globalAlpha = 0.15; disc(32 + k * 64, 30, 22, 20, '#fff6d0'); g.globalAlpha = 1; }
  // màn hình tương tác đổi màu
  const C = ['#3fd0ff', '#b07aff', '#3fe0a0', '#ffd23f'];
  [[18, 34, 70, 44], [232, 34, 70, 44]].forEach(([x, y, w, h], i) => {
    R(x - 3, y - 3, w + 6, h + 6, '#2a3258'); const c = C[Math.floor((reduceMotion ? 0 : t / 900) + i) % 4];
    R(x, y, w, h, c); g.globalAlpha = 0.35; for (let r = 0; r < h; r += 4) R(x, y + r, w, 1, '#ffffff'); g.globalAlpha = 1;
    disc(x + w / 2, y + h / 2, 8, 8, '#ffffff'); R(x + 6, y + h - 8, w - 12, 3, '#14304a');
  });
  // quả địa cầu xoay giữa phòng
  disc(160, 62, 26, 26, '#2f6fd0');
  for (let i = 0; i < 6; i++) { const ox = ((i * 18 + (reduceMotion ? 0 : t / 40)) % 70) - 35; if (Math.abs(ox) < 22) disc(160 + ox, 52 + (i % 3) * 10, 5 - Math.abs(ox) / 6, 4, '#3fae49'); }
  R(156, 88, 8, 22, '#8a92a8'); R(146, 108, 28, 4, '#8a92a8');
  // sàn + bục trưng bày + bạn nhỏ chạm màn hình
  R(0, 112, W, 68, '#2a3060'); for (let y = 116; y < H; y += 10) R(0, y, W, 1, '#323a70'); for (let x = 0; x < W; x += 20) R(x, 112, 1, 68, '#323a70');
  R(110, 132, 100, 18, '#3a4480'); R(110, 132, 100, 2, '#5a66a8');
  [[50, 150], [64, 152], [262, 150], [276, 152]].forEach(([x, by], i) => { R(x - 3, by - 16, 7, 9, ['#e23b3b', '#3fae49', '#f4a300', '#b07aff'][i]); R(x - 2, by - 22, 5, 6, '#e8b88a'); R(x - 3, by - 24, 7, 3, '#1a1a1a'); R(x - 2, by - 7, 2, 7, '#1a1a2a'); R(x + 1, by - 7, 2, 7, '#1a1a2a'); R(x + (i < 2 ? -4 : 4), by - 20, 2, 6, '#e8b88a'); });
  if (!reduceMotion) for (let i = 0; i < 8; i++) { const ph = ((t / 1500) + i / 8) % 1; P(120 + hash(i, 7) * 80, 130 - ph * 40, C[i % 4]); }
}
/* Ánh sáng mềm toả ra (gradient), dùng cho màn hình và quả địa cầu trên ảnh Gemini */
function softGlow(g, x, y, r, c, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
const DC_SCREENS = [[10, 96], [48, 96], [218, 98], [312, 96], [17, 120], [62, 118], [294, 122]];   // màn hình cảm ứng trên ảnh Discovery Centre (khung 320x180)
function discoveryFx(p, t) {   // hiệu ứng trên ảnh Gemini: địa cầu toả sáng + vòng quỹ đạo sáng chạy, màn hình nhấp nháy, bụi sáng bay
  const g = p.g, rm = reduceMotion;
  softGlow(g, 164, 86, 44, '120,200,255', 0.28 + (rm ? 0 : 0.1 * Math.sin(t / 500)));
  if (!rm) for (let k = 0; k < 3; k++) {   // điểm sáng chạy trên vòng quỹ đạo quanh địa cầu
    const a = t / 900 + k * 2.09, x = 164 + Math.cos(a) * 36, y = 92 + Math.sin(a) * 8;
    softGlow(g, x, y, 5, '200,240,255', 0.8); g.fillStyle = '#ffffff'; g.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  DC_SCREENS.forEach(([x, y], i) => softGlow(g, x, y, 12, i % 2 ? '90,220,255' : '120,170,255', rm ? 0.18 : 0.12 + 0.12 * ((Math.sin(t / 380 + i * 1.7) + 1) / 2)));
  if (!rm) for (let i = 0; i < 14; i++) {   // bụi sáng bay lên chậm
    const ph = ((t / 6000) + hash(i, 4)) % 1, x = 40 + hash(i, 9) * 240 + Math.sin(t / 900 + i) * 3, y = 150 - ph * 110;
    g.globalAlpha = Math.sin(ph * Math.PI) * 0.8; g.fillStyle = i % 3 ? '#bfe8ff' : '#fff6c0'; g.fillRect(Math.round(x), Math.round(y), 1, 1); g.globalAlpha = 1;
  }
}
function discovery(p, t, imgs) {
  if (imgs.discoveryCentreBg) { cover(p.g, imgs.discoveryCentreBg, 0, 0, W, H); if (imgs.discoveryCentreBg.src === IMG_DISCOVERY) discoveryFx(p, t); }
  else drawDiscoveryFallback(p, t);
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  s1: { who: 'Singapore Summer Course', v: 'v1', en: 'I went to [Singapore] [on my own] for a [ten-day summer course].', vi: 'Mình đã [tự mình] đến [Singapore] tham gia một [khóa học hè 10 ngày].' },
  s2: { who: 'Singapore Summer Course', v: 'v2', en: 'There were about [15 students] from China, Malaysia, Cambodia, India, and Iran in the course. We were all so surprised about the [cleanliness] and [discipline] of the country.',
    vi: 'Khóa học có khoảng [15 học sinh] đến từ Trung Quốc, Malaysia, Campuchia, Ấn Độ và Iran. Ai cũng rất ngạc nhiên về [sự sạch sẽ] và [tính kỷ luật] của đất nước này.' },
  s3: { who: 'Day 2 · Ngày thứ hai', v: 'v3', en: 'On the [second day] of the course, we had special [team-building] activities. We worked in [groups of five] from different countries to search for a location on a [map] that the school staff gave us.',
    vi: 'Vào [ngày thứ hai], chúng mình có các hoạt động [gắn kết đội nhóm] đặc biệt. Chúng mình làm việc theo [nhóm năm người] đến từ nhiều nước để tìm một địa điểm trên [bản đồ] mà nhân viên nhà trường đưa cho.' },
  s4: { who: 'Day 2 · Ngày thứ hai', v: 'v4', en: 'We discussed how to find the place.', vi: 'Chúng mình bàn bạc cách tìm ra nơi đó.' },
  hold: { who: 'Tìm địa điểm', v: 'n1', en: 'Hold the button to find the location on the [map]!', vi: 'Nhấn giữ nút để tìm địa điểm trên [bản đồ]!' },
  s5: { who: 'Day 2 · Ngày thứ hai', v: 'v5', en: 'After [four hours] of walking, taking the [bus and metro] as well as getting lost, we arrived at the [destination].', vi: 'Sau [bốn tiếng] đi bộ, đi [xe buýt và tàu điện ngầm] rồi cả bị lạc, chúng mình đã đến [đích].' },
  s6: { who: 'Day 2 · Ngày thứ hai', v: 'v6', en: 'The time we spent doing the activity together was really [memorable].', vi: 'Khoảng thời gian cùng nhau làm hoạt động này thật sự [đáng nhớ].' },
  cards: { who: 'Mở khoá hoạt động', v: 'n2', en: 'Tap the [3 cards] to unlock the activities!', vi: 'Chạm [3 thẻ] để mở khoá các hoạt động!' },
  c1: { who: 'Remaining days · Những ngày còn lại', v: 'v7', en: 'Over the remaining days, we attended [English lessons]. We worked on projects and [culture workshops]. We discussed and shared our own [traditions and customs].',
    vi: 'Những ngày còn lại, chúng mình học [tiếng Anh]. Chúng mình làm dự án và tham gia [hội thảo văn hoá]. Chúng mình thảo luận, chia sẻ [truyền thống và phong tục] của mình.' },
  c2: { who: 'Botanic Gardens & Chinatown', v: 'v8', en: 'During the time here, we also visited the [Botanic Gardens], took photos in the orchard garden and explored [Chinatown] where we bought [souvenirs] for our parents and friends.',
    vi: 'Trong thời gian ở đây, chúng mình còn đến [Vườn Bách Thảo], chụp ảnh trong khu vườn và khám phá [khu phố người Hoa], nơi chúng mình mua [quà lưu niệm] cho bố mẹ và bạn bè.' },
  c3: { who: 'Weekend · Cuối tuần', v: 'v9', en: 'At the weekend, we went to the [Discovery Centre]. We were impressed by the attraction and [interactive gallery] as well as the [brilliant] learning experiences we had.',
    vi: 'Cuối tuần, chúng mình đến [Trung tâm Khám phá]. Chúng mình ấn tượng với điểm tham quan và [phòng trưng bày tương tác] cũng như những trải nghiệm học tập [tuyệt vời].' },
  s10: { who: 'After the trip · Sau chuyến đi', v: 'v10', en: 'After the trip, I felt [proud of myself] for being able to go without my parents and leaving my [comfort zone].', vi: 'Sau chuyến đi, mình thấy [tự hào về bản thân] vì đã đi mà không có bố mẹ và bước ra khỏi [vùng an toàn] của mình.' }
};
const STAGES = [{ icon: '🚶', en: 'Walking' }, { icon: '🚌🚇', en: 'Bus & Metro' }, { icon: '❓', en: 'Getting Lost' }, { icon: '🎯', en: 'Arrived at Destination!' }];
const CARDS = [
  { k: 'c1', icon: '📚', en: 'English Lessons & Culture Workshops', vi: 'Học tiếng Anh & hội thảo văn hoá' },
  { k: 'c2', icon: '🌺', en: 'Botanic Gardens & Chinatown Souvenirs', vi: 'Vườn Bách Thảo & quà lưu niệm ở phố người Hoa' },
  { k: 'c3', icon: '🔭', en: 'Weekend: Discovery Centre (Interactive Gallery)', vi: 'Cuối tuần: Trung tâm Khám phá (phòng trưng bày tương tác)' }
];
const SUMMARY = [
  { icon: '✈️', en: '10-day course on my own · about 15 students', vi: 'khoá học 10 ngày, tự đi · khoảng 15 học sinh · sạch sẽ & kỷ luật' },
  { icon: '🗺️', en: 'Day 2 team-building · groups of five · 4 hours', vi: 'ngày 2: nhóm 5 người tìm đích trên bản đồ, mất 4 tiếng' },
  { icon: '🌺', en: 'English lessons · Botanic Gardens · Chinatown souvenirs', vi: 'học tiếng Anh, hội thảo văn hoá, vườn Bách Thảo, quà ở phố người Hoa' },
  { icon: '🔭', en: 'Weekend: Discovery Centre · interactive gallery', vi: 'cuối tuần: Trung tâm Khám phá, phòng trưng bày tương tác' }
];
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', find: 0, holding: false, bg: 'botanic', fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.s1);
  const [pct, setPct] = useState(0);
  const [mapDone, setMapDone] = useState(false);
  const [cards, setCards] = useState([]);
  const [allCards, setAllCards] = useState(false);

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
    if (scene === 'title') chain([SUBS.s1, SUBS.s2]);
    if (scene === 'map') { g.find = 0; g.holding = false; setPct(0); setMapDone(false); chain([SUBS.s3, SUBS.s4, SUBS.hold]); }
    if (scene === 'explore') { g.bg = 'botanic'; setCards([]); setAllCards(false); say(SUBS.cards); }
    if (scene === 'finish') { chain([SUBS.s10]); saveProgress({ story: 1 }); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(KX, 0, 0, KX, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = 0, snd = 0, lastStage = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.imageSmoothingEnabled = false;
      if (g.scene === 'map' && g.holding && g.find < 1) {
        g.find = Math.min(1, g.find + dt / 6000);
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.find);
        const pc = Math.floor(g.find * 100); if (pc !== lastPct) { lastPct = pc; setPct(pc); }
        const st = g.find >= 1 ? 3 : Math.floor(g.find * 3);   // 0 đi bộ · 1 xe buýt & tàu · 2 lạc đường
        if (st !== lastStage) { lastStage = st; if (st === 1) Sound.play('mrt'); if (st === 2) Sound.play('pop'); }
        snd -= dt; if (snd < 0) { if (st === 0) { snd = 300; Sound.play('step'); } else if (st === 1) { snd = 420; Sound.play('engine'); } else { snd = 700; Sound.play('tick'); } }
        if (g.find >= 1) { g.holding = false; Sound.play('done'); later(300, () => Sound.play('fanfare')); clearLater(); chain([SUBS.s5, SUBS.s6], () => setMapDone(true)); }
      }
      if (g.scene === 'map' && g.find === 0) lastStage = 0;
      if (g.scene === 'title') {
        city(p, now, I); if (!I.singaporeCityBg) mrt(p, ((now / 12) % 520) - 60, 94, false);
        team(p, I, I.singaporeCityBg && !reduceMotion ? ((now / 45) % 400) - 40 : 160, 152, now, true, false);   // có ảnh nền: cả nhóm đi ngang qua vịnh
      } else if (g.scene === 'map') {
        city(p, now, I);
        const k = g.find, moving = g.holding && k < 1;
        pin(p, 296, I.singaporeCityBg ? 166 : 150, now, k >= 1);
        if (I.singaporeCityBg) {   // ảnh nền đã có tàu điện: cả nhóm đi bộ suốt 2 mốc đầu
          if (k < 2 / 3) team(p, I, 40 + k * 1.5 * 196, 152, now, moving, false);
        } else if (k < 1 / 3) team(p, I, 40 + k * 3 * 80, 152, now, moving, false);
        else if (k < 2 / 3) { const f = (k - 1 / 3) * 3; mrt(p, 120 + f * 140, 94, true); }
        if (k >= 2 / 3 && k < 1) team(p, I, 236, 152, now, false, true);
        else if (k >= 1) team(p, I, 262, 152, now, false, false);
      } else if (g.scene === 'explore') {
        if (g.bg === 'discovery') {
          discovery(p, now, I);
          if (I.discoveryCentreBg) {   // cả nhóm đi vào sảnh rồi dừng lại ngắm địa cầu
            const a = reduceMotion ? 1 : Math.min(1, (now - (g.bgT || now)) / 2600);
            team(p, I, 20 + a * 74, 178, now, a < 1, false, 104, 58);
          }
        } else botanic(p, now, I);
      } else if (g.scene === 'finish') {
        city(p, now, I); ctx.fillStyle = 'rgba(10,8,25,.55)'; ctx.fillRect(0, 0, W, H);
        team(p, I, 262, 174, now, false, false, 60, 36);
        if (!reduceMotion) for (let i = 0; i < 24; i++) { const y = (hash(i, 1) * H + now / 18 * (0.6 + hash(1, i))) % H; p.R(hash(i, 3) * W + Math.sin(now / 300 + i) * 4, y, 2, 2, ['#ffd23f', '#ff7aa2', '#3fe0a0', '#3fd0ff'][i % 4]); }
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
  const startJourney = () => { touch(); Sound.play('mrt'); go('map'); };
  const holdDown = e => {
    const g = G.current; if (g.find >= 1) return; e.preventDefault();
    touch(); g.holding = true; Sound.play('step');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const openCard = c => {
    touch(); if (cards.includes(c.k)) return;
    const o = [...cards, c.k]; setCards(o); clearLater();
    G.current.bg = c.k === 'c3' ? 'discovery' : 'botanic'; if (c.k === 'c3') G.current.bgT = performance.now();
    Sound.play('unlock'); later(200, () => Sound.play(c.k === 'c2' ? 'shutter' : 'sparkle'));
    chain([SUBS[c.k]], o.length === 3 ? () => { setAllCards(true); Sound.play('done'); } : null);
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none whitespace-nowrap';
  const hours = (pct / 25).toFixed(pct >= 100 ? 0 : 1);
  const st = pct >= 100 ? 3 : Math.floor(pct / 100 * 3);

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * KX} height={H * KX} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: khoá học hè ở Singapore" />
        {scene === 'title' && <div className="absolute inset-x-[8%] top-[5%] bg-black/55 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(5vw, 38px)' }}>SINGAPORE 10-DAY SUMMER COURSE</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.7vw, 19px)' }}>👥 15 students · ✨ cleanliness &amp; discipline</p>
        </div>}
        {scene === 'map' && <ol className="absolute inset-x-[2%] top-[3%] flex flex-wrap gap-[1%] pointer-events-none" data-stages>
          {STAGES.map((s, i) => <li key={s.en} data-stage={i < st || (i === st && pct > 0) ? 'on' : 'off'} className={`font-pixel border-2 border-black px-1 leading-tight ${i < st || (i === 3 && pct >= 100) ? 'bg-yellow-300 text-amber-950' : i === st && pct > 0 && pct < 100 ? 'bg-[#fffbe8] text-slate-900' : 'bg-black/50 text-slate-300'}`} style={{ fontSize: 'min(2.5vw, 17px)' }}>
            {s.icon} {s.en}</li>)}
        </ol>}
        {scene === 'map' && <p className={`${tag} right-[2%] top-[16%]`} data-clock style={{ fontSize: 'min(3.4vw, 24px)' }}>⏱ {hours}h / 4h</p>}
        {scene === 'explore' && (
          <div className="absolute inset-x-[2%] top-[4%] grid grid-cols-3 gap-[2%]" data-cards>
            {CARDS.map((c, i) => { const on = cards.includes(c.k); return (
              <button key={c.k} type="button" data-card={c.k} onClick={() => openCard(c)} aria-pressed={on}
                className={`font-pixel border-4 px-1 py-1 leading-tight shadow-[3px_3px_0_#000] text-left ${on ? 'bg-[#fffbe8] border-yellow-400 text-slate-900' : 'bg-slate-800/90 border-slate-400 text-white hover:border-yellow-300 animate-pulse'}`}
                style={{ fontSize: 'min(2.4vw, 17px)' }}>
                {on ? <>{c.icon} <b className="text-amber-700" lang="en">{i + 1}. {c.en}</b><br /><span className="text-slate-600" style={{ fontSize: 'min(2vw, 14px)' }}>{c.vi}</span></> : <>🔒 {i + 1}. TAP TO UNLOCK</>}
              </button>); })}
          </div>)}
        {scene === 'finish' && (
          <div className="absolute left-[3%] right-[22%] top-[5%] bg-[#fffbe8] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-2 py-1 pointer-events-none font-pixel" data-board>
            <p className="text-amber-950 bg-yellow-300 border-2 border-black text-center px-1 leading-tight" data-badge style={{ fontSize: 'min(3vw, 22px)' }}>🏅 PROUD OF MYSELF — LEAVING MY COMFORT ZONE!</p>
            <ul className="mt-1" style={{ fontSize: 'min(2.3vw, 16px)' }}>
              {SUMMARY.map(s => <li key={s.en} className="leading-tight text-slate-900">{s.icon} <b className="underline decoration-yellow-400 decoration-2 underline-offset-4" lang="en">{s.en}</b> <span className="text-slate-600">({s.vi})</span></li>)}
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
          {scene === 'title' && <button className={gold} onClick={startJourney}>✈️ START JOURNEY</button>}
          {scene === 'map' && pct < 100 && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để tìm địa điểm">
              <span className="relative">🗺️ HOLD TO FIND LOCATION (4 HOURS) · {pct}%</span>
            </button>)}
          {scene === 'map' && mapDone && <button className={gold} onClick={click(() => go('explore'))}>NEXT ▶</button>}
          {scene === 'explore' && allCards && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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
        <p className="text-sm text-slate-300 mt-1">Chọn ảnh PNG/JPG từ máy hoặc dán link ảnh. Ảnh chỉ dùng tạm trong lần mở trang này (tải lại trang là về ảnh mặc định). Ô nào chưa có ảnh thì game tự vẽ tranh pixel.</p>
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


/* ========================= PHẦN 2: NHẬT KÝ TRẠI HÈ SINGAPORE ========================= */
// Nguyên văn bài đọc (1 đoạn trong đề, chia 3 khối cho dễ đọc, không đổi chữ); tách câu s0..s14 (bằng chứng + đọc cả bài).
const SENTENCES = DECK ? DECK.sentences : [
  'I went to Singapore on my own for a ten-day summer course.',
  'There were about 15 students from China, Malaysia, Cambodia, India, and Iran in the course.',
  'We were all so surprised about the cleanliness and discipline of the country.',
  'On the second day of the course, we had special team-building activities.',
  'We worked in groups of five from different countries to search for a location on a map that the school staff gave us.',
  'The time we spent doing the activity together was really memorable.',
  'We discussed how to find the place.',
  'After four hours of walking, taking the bus and metro as well as getting lost, we arrived at the destination.',
  'Over the remaining days, we attended English lessons.',
  'We worked on projects and culture workshops.',
  'We discussed and shared our own traditions and customs.',
  'During the time here, we also visited the Botanic Gardens, took photos in the orchard garden and explored Chinatown where we bought souvenirs for our parents and friends.',
  'At the weekend, we went to the Discovery Centre.',
  'We were impressed by the attraction and interactive gallery as well as the brilliant learning experiences we had.',
  'After the trip, I felt proud of myself for being able to go without my parents and leaving my comfort zone.'
];
const PARAS = [[0, 1, 2], [3, 4, 5, 6, 7], [8, 9, 10, 11, 12, 13, 14]];
const VOCAB = DECK ? DECK.vocab : {
  'on my own': { type: 'phr.', vi: 'một mình, tự mình (không có người thân đi cùng)' },
  'cleanliness': { type: 'n.', vi: 'sự sạch sẽ' },
  'discipline': { type: 'n.', vi: 'tính kỷ luật, nề nếp' },
  'team-building': { type: 'adj.', vi: '(hoạt động) gắn kết đội nhóm' },
  'destination': { type: 'n.', vi: 'điểm đến, đích' },
  'culture workshops': { type: 'n. phr.', vi: 'buổi hội thảo / sinh hoạt văn hoá' },
  'souvenirs': { type: 'n.', vi: 'quà lưu niệm' },
  'interactive gallery': { type: 'n. phr.', vi: 'phòng trưng bày tương tác' },
  'brilliant': { type: 'adj.', vi: 'tuyệt vời, xuất sắc' },
  'comfort zone': { type: 'n. phr.', vi: 'vùng an toàn (thoải mái) của bản thân' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(on my own|cleanliness|discipline|team-building|destination|culture workshops|souvenirs|interactive gallery|brilliant|comfort zone)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'The students were surprised about the cleanliness and discipline of Singapore.', answer: 'True', ev: 2,
    explain: 'Đúng. Các bạn rất ngạc nhiên về **sự sạch sẽ** (cleanliness) và **tính kỷ luật** (discipline) của Singapore.' },
  { type: 'tf', q: 'After the trip, the writer felt sad and wanted to stay with the parents next time.', answer: 'False', ev: 14,
    explain: 'Sai. Sau chuyến đi, người viết **tự hào về bản thân** (proud of myself) vì đi được mà không có bố mẹ và **bước ra khỏi vùng an toàn** (comfort zone).' },
  { type: 'gap', q: 'There were about ____ students from China, Malaysia, Cambodia, India, and Iran in the course.', options: ['5', '10', '15', '50'], answer: '15', ev: 1,
    explain: 'Khoá học có **khoảng 15 học sinh** (about 15 students) đến từ 5 nước.' },
  { type: 'gap', q: 'After ____ hours of walking, taking the bus and metro as well as getting lost, we arrived at the destination.', options: ['two', 'four', 'five', 'ten'], answer: 'four', ev: 7,
    explain: 'Hoạt động tìm địa điểm ngày thứ hai kéo dài **bốn tiếng** (four hours): đi bộ, đi xe buýt, tàu điện ngầm và cả bị lạc, rồi mới tới **đích** (destination).' },
  { type: 'mc', q: 'How long was the summer course in Singapore?', options: ['Four days', 'Five days', 'Ten days', 'Two weeks'], answer: 'Ten days', ev: 0,
    explain: 'Người viết đi Singapore một mình học **khoá hè 10 ngày** (a ten-day summer course).' },
  { type: 'mc', q: 'Where did the students buy souvenirs for their parents and friends?', options: ['In the Botanic Gardens', 'In Chinatown', 'At the Discovery Centre', 'At the school'], answer: 'In Chinatown', ev: 11,
    explain: 'Các bạn mua **quà lưu niệm** (souvenirs) khi khám phá **khu phố người Hoa** (Chinatown).' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "The writer went to Singapore without his or her parents.", answer: "True", ev: [0, 14],
    explain: "Đúng. Người viết đi **một mình** (on my own), không có bố mẹ." },
  { type: 'tf', q: "The students worked in groups of ten.", answer: "False", ev: 4,
    explain: "Sai. Các bạn làm việc theo **nhóm năm người** (groups of five)." },
  { type: 'tf', q: "The students did not get lost on their way to the destination.", answer: "False", ev: 7,
    explain: "Sai. Họ có **bị lạc** (getting lost) trước khi đến nơi." },
  { type: 'tf', q: "The students discussed and shared their own traditions and customs.", answer: "True", ev: 10,
    explain: "Đúng. Họ **thảo luận và chia sẻ** truyền thống, phong tục của nước mình." },
  { type: 'gap', q: "On the second day of the course, they had special ____ activities.", options: ["team-building", "house-building", "cooking", "farming"], answer: "team-building", ev: 3,
    explain: "**Team-building activities** = **hoạt động xây dựng tinh thần đồng đội**." },
  { type: 'gap', q: "They searched for a location on a ____ that the school staff gave them.", options: ["map", "stamp", "menu", "ticket"], answer: "map", ev: 4,
    explain: "Nhân viên trường đưa cho họ một **tấm bản đồ** (map)." },
  { type: 'gap', q: "They explored Chinatown and bought ____ for their parents and friends.", options: ["souvenirs", "textbooks", "vegetables", "furniture"], answer: "souvenirs", ev: 11,
    explain: "**Souvenirs** = **quà lưu niệm**." },
  { type: 'gap', q: "After the trip, the writer felt ____.", options: ["proud", "bored", "angry", "ashamed"], answer: "proud", ev: 14,
    explain: "Người viết thấy **tự hào** (proud) về bản thân." },
  { type: 'mc', q: "Where did the students go at the weekend?", options: ["To the Discovery Centre", "To the Botanic Gardens", "To Chinatown", "To Malaysia"], answer: "To the Discovery Centre", ev: 12,
    explain: "Cuối tuần họ đến **Discovery Centre**." },
  { type: 'mc', q: "What surprised the students about Singapore?", options: ["Its cleanliness and discipline", "Its cold weather", "Its cheap food", "Its old buildings"], answer: "Its cleanliness and discipline", ev: 2,
    explain: "Họ ngạc nhiên về **sự sạch sẽ và kỷ luật** (cleanliness and discipline)." },
  { type: 'mc', q: "What did the students do over the remaining days?", options: ["They attended English lessons and worked on projects.", "They searched for a location on a map.", "They stayed in the hotel with their parents.", "They travelled to China and India."], answer: "They attended English lessons and worked on projects.", ev: [8, 9],
    explain: "Những ngày còn lại, họ **học tiếng Anh và làm dự án**." },
  { type: 'mc', q: "What did the writer feel proud of after the trip?", options: ["Leaving the comfort zone", "Winning a competition", "Learning five languages", "Buying many souvenirs"], answer: "Leaving the comfort zone", ev: 14,
    explain: "Người viết tự hào vì đi được không có bố mẹ và **bước ra khỏi vùng an toàn** (leaving my comfort zone)." }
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
      <h3 className="font-pixel text-2xl px-3 py-1 border-b-4 border-slate-900 bg-sky-300 text-sky-950">🇸🇬 SINGAPORE SUMMER COURSE</h3>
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
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · Singapore"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">📔 Nhật ký trại hè Singapore</h2>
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã hiểu rõ nhật ký trại hè Singapore.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">SINGAPORE SUMMER COURSE</h1>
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
