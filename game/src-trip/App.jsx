/* =====================================================================
   HA LONG BAY & MUI NE — Bài 14, Lớp 6 · bài đọc 2 đoạn về Vịnh Hạ Long và đồi cát Mũi Né
   Phần 1: Intro canvas 320x180 (4 cảnh): màn chia đôi → chọn 3 điều khám phá Hạ Long → chọn đồ + giữ nút đạp xe xuống dốc cát → bưu thiếp so sánh.
     Giọng AI Kokoro af_heart (người dẫn / hướng dẫn viên). Tên Việt (Quang Ninh, Mui Ne, Tuan Chau, Ha Long Bay) viết lại cách đọc (tools/viet.py).
   Phần 2: Game bài học "Hướng dẫn viên du lịch 16-bit" (Tailwind, 2 cột), nút Nghe cả bài.
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (13/12/2026, tools/gen-trip-img.py); canvas vẽ gấp đôi (K = 2).
     Ô ảnh nào giáo viên xoá / tải lỗi thì canvas tự vẽ pixel art như cũ.
   Âm thanh retro tự tạo bằng Web Audio (sóng biển, gió sa mạc...). Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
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
import IMG_HALONG from './img/halong.webp';
import IMG_MUINE from './img/muine.webp';
import IMG_SEAFOOD from './img/seafood.png';
import IMG_RIDER from './img/rider.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/stage.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  haLongBg: IMG_HALONG,        // Vịnh Hạ Long & Tuần Châu (16:9) — ảnh Gemini 16-bit (13/12/2026)
  muiNeBg: IMG_MUINE,          // Đồi cát Mũi Né (16:9); sườn dốc lớn từ trên trái xuống dưới phải (đường MUINE_RIDGE)
  seafoodSprite: IMG_SEAFOOD,  // đĩa hải sản — PNG tách nền (ngang)
  bikeRiderSprite: IMG_RIDER   // bạn nam đạp xe đỏ, mũ vàng, áo xanh lá — PNG tách nền, hướng phải
};
const ASSET_INFO = {
  haLongBg: { name: 'Vịnh Hạ Long & Tuần Châu', hint: 'Ảnh ngang 16:9 (vd 320x180)' },
  muiNeBg: { name: 'Đồi cát Mũi Né', hint: 'Ảnh ngang 16:9' },
  seafoodSprite: { name: 'Đĩa hải sản (tách nền)', hint: 'PNG nền trong suốt, ảnh ngang' },
  bikeRiderSprite: { name: 'Người đạp xe (tách nền)', hint: 'PNG nền trong suốt, nhìn ngang, xe hướng sang phải' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-14';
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
/* Quầng sáng mềm + lấp lánh trên mặt nước */
function glow(g, x, y, r, rgb, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
function waterSparkle(g, t, x0, x1, y0, y1, n) {
  if (reduceMotion) return;
  for (let k = 0; k < n; k++) { const x = x0 + hash(k, 7) * (x1 - x0), y = y0 + hash(7, k) * (y1 - y0), a = Math.sin(t / 400 + k * 1.7); if (a > 0.4) { g.fillStyle = `rgba(255,255,255,${((a - 0.4) * 1.4).toFixed(2)})`; g.fillRect(x, y, 3, 1); } }
}
/* Đường sống lưng đồi cát lớn trong ảnh Mũi Né (đo trên ảnh, khung 320x180) */
const MUINE_RIDGE = [[0, 45], [40, 56], [80, 71], [120, 85], [160, 97], [200, 107], [240, 118], [280, 129], [320, 138]];
function ridgeY(x) { const P = MUINE_RIDGE; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [a, b] = P[i - 1], [c, d] = P[i]; return b + (d - b) * (x - a) / (c - a); } return P[P.length - 1][1]; }

/* ========================= TRANH PIXEL BÀI 14 ========================= */
const ISLAND = { x: 222, y: 128 };   // tâm đảo Tuần Châu (vị trí nút sáng)
function karst(p, cx, by, w, h, c, d) {
  const { R } = p;
  for (let y = 0; y < h; y++) { const k = y / h, ww = Math.round(w * (0.35 + 0.65 * Math.sqrt(k))); R(cx - ww / 2, by - h + y, ww, 1, y % 5 === 0 ? d : c); }
  for (let i = 0; i < w * h / 30; i++) p.P(cx - w / 3 + hash(i, cx) * w * 0.66, by - h * 0.9 + hash(cx, i) * h * 0.8, '#5f9c58');
}
function drawHaLongFallback(p, t) {
  const { R, disc } = p;
  p.sky(0, 60, '#9fd3ef', '#e6f6ff');
  p.sky(58, H, '#3fa7a0', '#1f7f86');
  [[30, 70, 26, 30], [70, 68, 18, 22], [110, 66, 30, 36], [160, 64, 16, 20], [196, 68, 24, 28], [250, 66, 34, 40], [300, 70, 20, 24]].forEach(([x, by, w, h]) => karst(p, x, by, w, h, '#7fa7a0', '#6f958f'));
  [[20, 104, 34, 48], [90, 100, 26, 40], [150, 106, 40, 56], [290, 108, 36, 52]].forEach(([x, by, w, h]) => karst(p, x, by, w, h, '#4f7f5a', '#3f6b4a'));
  for (let y = 72; y < H; y += 6) { const off = reduceMotion ? 0 : (t / (70 + y)) % 22; for (let x = -22 + off + (y % 12); x < W; x += 22) R(x, y, 7, 1, '#7fd3c8'); }
  // thuyền buồm nâu
  [[60, 124, 0], [128, 92, 1]].forEach(([x0, y, i]) => {
    const x = Math.round(x0 + (reduceMotion ? 0 : Math.sin(t / 2000 + i) * 6));
    R(x - 10, y, 20, 4, '#6b3b1f'); R(x - 8, y + 4, 16, 2, '#4a2a16'); R(x - 1, y - 18, 2, 18, '#4a2a16');
    for (let k = 0; k < 14; k++) R(x + 1, y - 17 + k, 8 - Math.abs(k - 7) / 2, 1, k % 4 ? '#c0632f' : '#a14f25');
  });
  // đảo Tuần Châu lớn, có bãi cát và cây
  const { x, y } = ISLAND;
  for (let r = 0; r < 18; r++) { const w = Math.round(70 - Math.abs(r - 10) * 3.2); R(x - w / 2, y - 12 + r, w, 1, r < 4 ? '#3f8a4a' : r < 13 ? '#4f9a52' : '#f2d79a'); }
  for (let i = 0; i < 9; i++) disc(x - 26 + i * 6, y - 13 - (i % 3), 3, 3, '#2f7a3a');
  R(x - 30, y + 6, 60, 1, '#ffffff');
}
function haLong(p, t, imgs) { if (imgs.haLongBg) { cover(p.g, imgs.haLongBg, 0, 0, W, H); waterSparkle(p.g, t, 40, 230, 100, 175, 40); } else drawHaLongFallback(p, t); }

/* Đồi cát Mũi Né: cát nhiều màu (trắng, vàng, đỏ) chuyển nhẹ, biển xa, diều bay */
const SAND = ['#f6ead0', '#f2c86b', '#d9733f'];
const slopeY = x => 70 + (x - 30) * 0.32 + Math.round(6 * Math.sin(x / 40));   // sườn dốc chính để đạp xe xuống
function sandColor(i, t) {
  if (reduceMotion) return SAND[i % 3];
  const k = (Math.sin(t / 2600 + i * 1.3) + 1) / 2;
  return mix(SAND[i % 3], SAND[(i + 1) % 3], k * 0.35);
}
function kite(p, x, y, t, c, i) {
  const { R } = p, sw = reduceMotion ? 0 : Math.round(Math.sin(t / 400 + i) * 3), cx = x + sw, cy = y + (reduceMotion ? 0 : Math.round(Math.cos(t / 520 + i) * 2));
  for (let r = 0; r < 7; r++) R(cx - r, cy + r, r * 2 + 1, 1, r % 2 ? c : mix(c, '#ffffff', 0.3));
  for (let r = 0; r < 5; r++) R(cx - (4 - r), cy + 7 + r, (4 - r) * 2 + 1, 1, c);
  R(cx, cy, 1, 12, '#5a3a1f');
  for (let k = 0; k < 10; k++) R(cx + Math.round(Math.sin(t / 200 + k / 2 + i) * 2), cy + 12 + k * 2, 1, 2, k % 3 ? '#ffffff' : '#e63946');
  p.g.globalAlpha = 0.5; for (let k = 0; k < 30; k++) p.P(cx + k * 1.5, cy + 12 + k * 2.4, '#ffffff'); p.g.globalAlpha = 1;   // dây diều
}
function drawMuiNeFallback(p, t, warm = 0) {
  const { R, disc, g } = p;
  p.sky(0, 80, mix('#7cc6ee', '#ff9a5a', warm), mix('#e9f6ff', '#ffe0b0', warm));
  disc(270, 30 + Math.round(warm * 20), 12, 12, mix('#fff6c2', '#ffb35a', warm));
  R(200, 74, 120, 8, '#3f9fd0'); for (let x = 206; x < W; x += 14) R(x + ((t / 80) % 14), 77, 6, 1, '#bfe9ff');   // biển xa
  // 3 lớp đồi cát
  const layers = [[62, 0.9, 0], [86, 0.6, 1], [110, 0.4, 2]];
  layers.forEach(([base, amp, i]) => {
    const c = sandColor(i, t);
    for (let x = 0; x < W; x++) { const y = Math.round(base + 14 * amp * Math.sin(x / (34 + i * 9) + i)); R(x, y, 1, H - y, c); if (x % 4 === 0) R(x, y, 1, 1, mix(c, '#ffffff', 0.4)); }
  });
  // sườn dốc chính
  for (let x = 30; x < W; x++) { const y = slopeY(x); R(x, y, 1, H - y, sandColor(1, t + 500)); R(x, y, 1, 2, mix(sandColor(1, t + 500), '#ffffff', 0.45)); }
  for (let i = 0; i < 90; i++) { const x = 30 + hash(i, 4) * 290; p.P(x, slopeY(x) + 4 + hash(4, i) * 30, mix(sandColor(2, t), '#000000', 0.15)); }
  // gợn cát
  for (let y = 130; y < H; y += 9) for (let x = (y * 7) % 23; x < W; x += 23) R(x, y, 10, 1, mix(sandColor(1, t), '#000000', 0.12));
  // diều
  kite(p, 90, 22, t, '#e63946', 0); kite(p, 150, 12, t, '#2f6fd6', 1); kite(p, 210, 30, t, '#ffd166', 2);
  if (warm > 0) { g.globalAlpha = warm * 0.18; R(0, 0, W, H, '#ff8a3d'); g.globalAlpha = 1; }
}
function muiNe(p, t, imgs, warm = 0) {
  if (imgs.muiNeBg) { cover(p.g, imgs.muiNeBg, 0, 0, W, H); waterSparkle(p.g, t, 180, 320, 64, 80, 14); if (warm > 0) { p.g.globalAlpha = warm * 0.18; p.R(0, 0, W, H, '#ff8a3d'); p.g.globalAlpha = 1; } }
  else drawMuiNeFallback(p, t, warm);
}

/* Người đạp xe (tâm bánh sau x, mặt đất y) */
function drawRiderFallback(p, x, y, t, moving) {
  const { R, disc } = p, spin = moving && !reduceMotion ? Math.floor(t / 60) % 2 : 0;
  disc(x, y - 5, 5, 5, '#222'); disc(x, y - 5, 3, 3, mix('#f2c86b', '#ffffff', 0.3)); disc(x + 18, y - 5, 5, 5, '#222'); disc(x + 18, y - 5, 3, 3, mix('#f2c86b', '#ffffff', 0.3));
  R(x - 1 + spin, y - 6, 2, 1, '#888'); R(x + 17 + spin, y - 6, 2, 1, '#888');
  p.line(x, y - 5, x + 8, y - 13, '#e63946'); p.line(x + 8, y - 13, x + 18, y - 5, '#e63946'); p.line(x + 8, y - 13, x + 16, y - 14, '#e63946'); p.line(x, y - 5, x + 9, y - 5, '#e63946');
  R(x + 15, y - 17, 2, 4, '#444'); R(x + 6, y - 15, 5, 2, '#222');                     // ghi đông + yên
  R(x + 6, y - 27, 7, 12, '#2fa86a'); R(x + 9, y - 34, 7, 7, '#f2c38a'); R(x + 8, y - 36, 9, 3, '#ffd166');   // áo, đầu, mũ bảo hiểm
  R(x + 12, y - 25, 6, 2, '#2fa86a'); R(x + 7, y - 15, 3, 8, '#2d3a64'); R(x + 10, y - 9 + spin, 3, 3, '#2d3a64');
}
function rider(p, imgs, x, y, t, moving) {
  if (imgs.bikeRiderSprite) { const b = moving && !reduceMotion ? Math.sin(t / 70) * 0.6 : 0; contain(p.g, imgs.bikeRiderSprite, x + 9, y + 1 + b, 56, 46); } else drawRiderFallback(p, x, y, t, moving);
}

/* Đĩa hải sản (tâm cx, đáy by) */
function drawSeafoodFallback(p, cx, by, t) {
  const { R, disc, g } = p, y = by - 12;
  disc(cx, y, 34, 9, '#d9d9d9'); disc(cx, y - 1, 30, 7, '#ffffff'); disc(cx, y - 1, 24, 5, '#eef6ff');
  // cua
  disc(cx - 10, y - 5, 8, 5, '#e2582c'); R(cx - 14, y - 8, 2, 2, '#1b1533'); R(cx - 8, y - 8, 2, 2, '#1b1533');
  R(cx - 21, y - 9, 4, 3, '#e2582c'); R(cx - 3, y - 9, 4, 3, '#e2582c'); for (let k = 0; k < 3; k++) { R(cx - 19 + k * 2, y - 1, 1, 3, '#c0461f'); R(cx - 3 + k * 2, y - 1, 1, 3, '#c0461f'); }
  // tôm
  [0, 1, 2].forEach(i => { const x = cx + 6 + i * 7; for (let k = 0; k < 6; k++) R(x + Math.round(Math.sin(k / 2) * 2), y - 10 + k, 3, 1, k % 2 ? '#ff7a4a' : '#ff9a6a'); });
  // nghêu, chanh, rau
  [[cx - 24, y - 2], [cx + 22, y - 3]].forEach(([x, yy]) => { disc(x, yy, 3, 2, '#c9b48a'); R(x - 2, yy, 5, 1, '#8a7a5a'); });
  disc(cx + 26, y - 8, 3, 3, '#9bd35a'); R(cx - 2, y - 12, 4, 2, '#2f8a3a');
  if (!reduceMotion) { g.globalAlpha = 0.45; for (let k = 0; k < 3; k++) R(cx - 6 + k * 6 + Math.round(Math.sin(t / 300 + k)), y - 18 - ((t / 90 + k * 5) % 10), 1, 3, '#ffffff'); g.globalAlpha = 1; }
}
function seafood(p, imgs, cx, by, t) {
  if (imgs.seafoodSprite) {
    contain(p.g, imgs.seafoodSprite, cx, by, 96, 60);
    if (!reduceMotion) { p.g.globalAlpha = 0.45; for (let k = 0; k < 3; k++) p.R(cx - 8 + k * 8 + Math.round(Math.sin(t / 300 + k)), by - 34 - ((t / 90 + k * 5) % 12), 1, 4, '#ffffff'); p.g.globalAlpha = 1; }   // hơi nóng
  } else drawSeafoodFallback(p, cx, by, t);
}

/* Tim & sao bay lên */
function bursts(p, list, t) {
  const { R, g } = p;
  list.forEach(b => {
    const life = (t - b.t) / 1200; if (life > 1) return;
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2, r = 6 + life * 34, x = b.x + Math.cos(a) * r, y = b.y + Math.sin(a) * r - life * 14;
      g.globalAlpha = 1 - life;
      if (i % 2) { R(x - 2, y, 2, 2, '#ff4d6d'); R(x + 1, y, 2, 2, '#ff4d6d'); R(x - 2, y + 2, 5, 2, '#ff4d6d'); R(x - 1, y + 4, 3, 1, '#ff4d6d'); }
      else { R(x, y - 2, 1, 5, '#ffe27a'); R(x - 2, y, 5, 1, '#ffe27a'); }
    }
    g.globalAlpha = 1;
  });
}


/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  title: { who: 'Hướng dẫn viên · Tour guide', v: 't0', en: "Let's take a trip to two famous places in Viet Nam: [Ha Long Bay] and [Mui Ne]!", vi: 'Cùng đi du lịch đến hai nơi nổi tiếng của Việt Nam: [Vịnh Hạ Long] và [Mũi Né]!' },
  where: { who: 'Ha Long Bay · Vịnh Hạ Long', v: 'v1', en: 'Ha Long Bay is in [Quang Ninh].', vi: 'Vịnh Hạ Long ở [Quảng Ninh].' },
  tap: { who: 'Khám phá Vịnh Hạ Long', v: 'n1', en: 'Tap the 3 things to discover in Ha Long Bay!', vi: 'Bấm chọn 3 điều để khám phá ở Vịnh Hạ Long!' },
  caves: { who: 'Islands & Caves', v: 'v2', en: 'It has many [islands] and [caves].', vi: 'Vịnh có rất nhiều [đảo] và [hang động].' },
  beaches: { who: 'Tuan Chau · Tuần Châu', v: 'v3', en: 'Tuan Chau, with its beautiful beaches, is a popular [tourist attraction] in Ha Long Bay.', vi: 'Tuần Châu, với những bãi biển đẹp, là một [điểm du lịch] được yêu thích ở Vịnh Hạ Long.' },
  seafood: { who: 'Great Seafood', v: 'v4', en: 'There you can enjoy great [seafood]. And you can join in exciting activities.', vi: 'Ở đó bạn có thể thưởng thức [hải sản] tuyệt ngon. Và bạn có thể tham gia nhiều hoạt động thú vị.' },
  best: { who: 'Ha Long Bay · Vịnh Hạ Long', v: 'v5', en: "Ha Long Bay is Viet Nam's best [natural wonder].", vi: 'Vịnh Hạ Long là [kỳ quan thiên nhiên] đẹp nhất Việt Nam.' },
  muine: { who: 'Mui Ne · Mũi Né', v: 'v6', en: "Mui Ne is popular for its amazing [landscapes]. The sand has different colours: [white], [yellow], [red] ... It's like a [desert] here.",
    vi: 'Mũi Né nổi tiếng với [phong cảnh] tuyệt đẹp. Cát có nhiều màu: [trắng], [vàng], [đỏ]... Ở đây giống như một [sa mạc].' },
  kit: { who: 'Chuẩn bị đồ', v: 'n2', en: 'What should you bring to the [sand dunes]? Choose the right things!', vi: 'Nên mang gì đến [đồi cát]? Chọn đúng đồ nhé!' },
  coat: { who: 'Gợi ý', v: 'n3', en: "Too hot for a winter coat! It's like a [desert] here.", vi: 'Nóng quá, không cần áo khoác mùa đông! Ở đây giống như [sa mạc].' },
  sun: { who: 'Mui Ne · Mũi Né', v: 'v7', en: 'Remember to wear [suncream] and bring [water].', vi: 'Nhớ thoa [kem chống nắng] và mang theo [nước].' },
  ride: { who: 'Đạp xe xuống dốc', v: 'n4', en: 'Hold the button to ride down the [slopes]!', vi: 'Nhấn giữ nút để đạp xe xuống [dốc cát]!' },
  rideDone: { who: 'Mui Ne · Mũi Né', v: 'v8', en: 'You can ride a bike down the [slopes]. You can also fly kites, or have a picnic by the beach.', vi: 'Bạn có thể đạp xe xuống [dốc cát]. Bạn cũng có thể thả diều, hoặc đi dã ngoại bên bờ biển.' },
  bestTime: { who: 'Mui Ne · Mũi Né', v: 'v9', en: 'The best time to visit the Mui Ne [Sand Dunes] is [early morning] or [late afternoon].', vi: 'Thời điểm đẹp nhất để đến [Đồi cát] Mũi Né là [sáng sớm] hoặc [chiều muộn].' },
  finish: { who: 'Hướng dẫn viên · Tour guide', v: 'n5', en: 'Ha Long Bay and Mui Ne: two amazing places to visit!', vi: 'Vịnh Hạ Long và Mũi Né: hai nơi tuyệt vời để đến thăm!' }
};
const DISCOVER = [
  { k: 'caves', label: '🏝️ Islands & Caves', vi: 'Đảo & hang động', x: 118, y: 96 },     // cửa hang trong ảnh
  { k: 'beaches', label: '🏖️ Tuan Chau Beaches', vi: 'Bãi biển Tuần Châu', x: 250, y: 150 },   // bãi cát Tuần Châu góc dưới phải
  { k: 'seafood', label: '🦀 Great Seafood', vi: 'Hải sản tuyệt ngon', x: 160, y: 150 }
];
const POSTCARD = [
  { name: 'HA LONG BAY', vi: 'Vịnh Hạ Long', rows: [['in Quang Ninh', 'ở Quảng Ninh'], ['islands & caves', 'đảo & hang động'], ['Tuan Chau beaches', 'bãi biển Tuần Châu'], ['great seafood', 'hải sản ngon']] },
  { name: 'MUI NE', vi: 'Mũi Né', rows: [['sand dunes: white, yellow, red', 'đồi cát trắng, vàng, đỏ'], ['ride a bike, fly kites', 'đạp xe, thả diều'], ['early morning / late afternoon', 'sáng sớm / chiều muộn'], ['suncream & water', 'kem chống nắng & nước']] }
];
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', found: [], bursts: [], ride: 0, holding: false, shake: 0, doneT: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.title);
  const [found, setFound] = useState([]);
  const [kitOk, setKitOk] = useState(false);
  const [kitWrong, setKitWrong] = useState(false);
  const [pct, setPct] = useState(0);
  const [rode, setRode] = useState(false);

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
    if (scene === 'halong') { g.found = []; g.bursts = []; setFound([]); chain([SUBS.where, SUBS.tap]); }
    if (scene === 'muine') { g.ride = 0; g.holding = false; setKitOk(false); setKitWrong(false); setPct(0); setRode(false); chain([SUBS.muine, SUBS.kit]); }
    if (scene === 'finish') { say(SUBS.finish); saveProgress({ story: 1 }); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, waveT = 0, windT = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (started.current && (g.scene === 'title' || g.scene === 'halong')) { waveT += dt; if (waveT > 3200) { waveT = 0; Sound.play('wave'); } }
      if (g.scene === 'muine' && g.holding && g.ride < 1) {
        g.ride = Math.min(1, g.ride + dt / 4500);
        windT += dt; if (windT > 380) { windT = 0; Sound.play('wind'); }
        const v = Math.floor(g.ride * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.ride);
        if (g.ride >= 1) { g.holding = false; g.doneT = now; Sound.play('done'); setRode(true); clearLater(); chain([SUBS.rideDone, SUBS.bestTime]); }
      }
      if (g.scene === 'title') {
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 160, H); ctx.clip(); ctx.translate(-80, 0); haLong(p, now, I); ctx.restore();
        ctx.save(); ctx.beginPath(); ctx.rect(160, 0, 160, H); ctx.clip(); ctx.translate(40, 0); muiNe(p, now, I); ctx.restore();
        p.R(158, 0, 4, H, '#1b1533'); p.R(159, 0, 2, H, '#ffe27a');
      } else if (g.scene === 'halong') {
        haLong(p, now, I);
        seafood(p, I, 160, 172, now);
        bursts(p, g.bursts, now);
      } else if (g.scene === 'muine') {
        const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
        ctx.save(); ctx.translate(sh, 0);
        muiNe(p, now, I, g.ride);
        const x = 24 + g.ride * 250, sy = I.muiNeBg ? (q => ridgeY(q) + 3) : slopeY, y = sy(x + 9), ang = Math.atan2(sy(x + 15) - sy(x + 3), 12);
        ctx.save(); ctx.translate(x + 9, y); ctx.rotate(I.muiNeBg ? ang : Math.atan(0.32)); ctx.translate(-(x + 9), -y);
        rider(p, I, x, y, now, g.holding); ctx.restore();
        if (g.holding && !reduceMotion) for (let i = 0; i < 6; i++) { ctx.globalAlpha = 0.6; p.R(x - 4 - i * 4 - ((now / 30) % 4), y - 2 - (i % 3) * 2, 2, 1, '#fff2d0'); ctx.globalAlpha = 1; }
        ctx.restore();
      } else if (g.scene === 'finish') {
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 160, H); ctx.clip(); ctx.translate(-80, 0); haLong(p, now, I); ctx.restore();
        ctx.save(); ctx.beginPath(); ctx.rect(160, 0, 160, H); ctx.clip(); ctx.translate(40, 0); muiNe(p, now, I, 0.6); ctx.restore();
        ctx.fillStyle = 'rgba(10,8,25,.45)'; ctx.fillRect(0, 0, W, H);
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
  const pick = c => {
    touch(); const g = G.current; if (g.found.includes(c.k)) return;
    clearLater();
    g.found = [...g.found, c.k]; g.bursts = [...g.bursts, { x: c.x, y: c.y, t: performance.now() }]; setFound(g.found);
    Sound.play('sparkle'); say(SUBS[c.k]);
    if (g.found.length === 3) later((DUR[SUBS[c.k].v] || 2500) + 300, () => { Sound.play('done'); say(SUBS.best); });
  };
  const pickKit = k => {
    touch(); const g = G.current; if (kitOk) return;
    clearLater();
    if (k === 'coat') { g.shake = performance.now(); setKitWrong(true); Sound.play('wrong'); say(SUBS.coat); return; }
    setKitOk(true); setKitWrong(false); Sound.play('correct'); chain([SUBS.sun, SUBS.ride]);
  };
  const holdDown = e => {
    const g = G.current; if (g.ride >= 1) return; e.preventDefault();
    touch(); g.holding = true; Sound.play('wind');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none whitespace-nowrap';
  const allFound = found.length === 3;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: Vịnh Hạ Long và đồi cát Mũi Né" />
        {scene === 'title' && <div className="absolute inset-x-[8%] top-[8%] bg-black/55 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(6.4vw, 48px)' }}>HA LONG BAY &amp; MUI NE</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.8vw, 19px)' }}>Vịnh Hạ Long &amp; Đồi cát Mũi Né</p>
        </div>}
        {scene === 'title' && <><p className={`${tag} left-[2%] bottom-[3%]`} style={{ fontSize: 'min(2.8vw, 18px)' }}>QUANG NINH 🌊</p><p className={`${tag} right-[2%] bottom-[3%]`} style={{ fontSize: 'min(2.8vw, 18px)' }}>🪁 MUI NE</p></>}
        {scene === 'halong' && <>
          <p className={`${tag} left-[2%] top-[3%]`} style={{ fontSize: 'min(3vw, 20px)' }}>DISCOVER 🔍 {found.length}/3</p>
          <div className="absolute right-[2%] top-[3%] flex flex-col items-end gap-1 pointer-events-none" data-found>
            {DISCOVER.filter(c => found.includes(c.k)).map(c => <p key={c.k} className="font-pixel bg-[#fffbe8] text-slate-900 border-2 border-black px-1 leading-tight" style={{ fontSize: 'min(2.4vw, 16px)' }}>⭐ {c.vi}</p>)}
          </div>
          {allFound && <p className="absolute left-1/2 -translate-x-1/2 top-[34%] font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-3 pointer-events-none whitespace-nowrap shadow-[4px_4px_0_#000]" data-badge style={{ fontSize: 'min(4.2vw, 30px)' }}>🏅 Viet Nam's Best Natural Wonder!</p>}
        </>}
        {scene === 'muine' && <p className={`${tag} left-[2%] top-[3%]`} style={{ fontSize: 'min(3vw, 20px)' }}>{kitOk ? '🧴 SUNCREAM ✓ 💧 WATER ✓' : 'PACK YOUR BAG 🎒'}</p>}
        {scene === 'muine' && kitOk && <p className="absolute right-[2%] top-[3%] font-pixel text-white bg-black/60 px-2 pointer-events-none" data-pct style={{ fontSize: 'min(5vw, 36px)' }}>{rode ? 100 : pct}%</p>}
        {scene === 'muine' && rode && <p className="absolute left-1/2 -translate-x-1/2 top-[22%] font-pixel text-amber-950 bg-orange-300 border-4 border-black px-2 pointer-events-none whitespace-nowrap" data-besttime style={{ fontSize: 'min(3.6vw, 26px)' }}>🌅 early morning / late afternoon</p>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[3%] top-[4%] grid grid-cols-2 gap-[2%] pointer-events-none font-pixel" data-postcard>
            {POSTCARD.map((c, i) => (
              <div key={c.name} className={`border-4 px-2 py-1 shadow-[3px_3px_0_#000] ${i ? 'bg-[#fff3dc] border-orange-500' : 'bg-[#e6fbf6] border-teal-600'}`}>
                <p className={i ? 'text-orange-700' : 'text-teal-700'} style={{ fontSize: 'min(3.8vw, 28px)' }}>📮 {c.name}</p>
                <ul className="text-slate-900" style={{ fontSize: 'min(2.3vw, 16px)' }}>{c.rows.map(([en, vi]) => <li key={en} className="leading-tight">✓ <b className="underline decoration-2 underline-offset-2" lang="en">{en}</b> <span className="text-slate-600">· {vi}</span></li>)}</ul>
              </div>))}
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
        {scene === 'halong' && (
          <div className="grid sm:grid-cols-3 gap-2 mt-3" role="group" aria-label="Ba điều khám phá ở Vịnh Hạ Long">
            {DISCOVER.map(c => (
              <button key={c.k} type="button" data-card={c.k} onClick={() => pick(c)} aria-pressed={found.includes(c.k)}
                className={`min-h-[52px] px-3 border-4 font-pixel text-xl text-left leading-tight ${found.includes(c.k) ? 'border-emerald-400 bg-emerald-900/70 text-white' : 'border-slate-500 bg-slate-800 text-white hover:border-yellow-300'}`}>
                <span lang="en">{c.label}</span>{found.includes(c.k) ? ' ✓' : ''}</button>))}
          </div>)}
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => go('halong'))}>🧳 START TRIP</button>}
          {scene === 'halong' && allFound && <button className={gold} onClick={click(() => go('muine'))}>NEXT ▶</button>}
          {scene === 'muine' && !kitOk && <>
            <button className={plain} data-kit="sun" onClick={() => pickKit('sun')}>🧴 SUNCREAM &amp; WATER</button>
            <button className={`${plain} ${kitWrong ? 'ring-4 ring-rose-400' : ''}`} data-kit="coat" onClick={() => pickKit('coat')}>🧥 WINTER COAT</button>
          </>}
          {scene === 'muine' && kitOk && !rode && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để đạp xe xuống dốc cát">
              <span className="relative">🚲 HOLD TO RIDE DOWN SLOPES</span>
            </button>)}
          {scene === 'muine' && rode && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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


/* ========================= PHẦN 2: HƯỚNG DẪN VIÊN DU LỊCH 16-BIT ========================= */
// Nguyên văn 2 đoạn; tách câu s0..s12 (bằng chứng + đọc cả bài)
const SENTENCES = DECK ? DECK.sentences : [
  'Ha Long Bay is in Quang Ninh.', 'It has many islands and caves.',
  'Tuan Chau, with its beautiful beaches, is a popular tourist attraction in Ha Long Bay.', 'There you can enjoy great seafood.',
  'And you can join in exciting activities.', "Ha Long Bay is Viet Nam's best natural wonder.",
  'Mui Ne is popular for its amazing landscapes.', 'The sand has different colours: white, yellow, red ...', "It's like a desert here.",
  'You can ride a bike down the slopes.', 'You can also fly kites, or have a picnic by the beach.',
  'The best time to visit the Mui Ne Sand Dunes is early morning or late afternoon.', 'Remember to wear suncream and bring water.'
];
const PARAS = [{ title: '🌊 HA LONG BAY', s: [0, 1, 2, 3, 4, 5] }, { title: '🏜️ MUI NE', s: [6, 7, 8, 9, 10, 11, 12] }];
const VOCAB = DECK ? DECK.vocab : {
  'islands': { type: 'n.', vi: 'những hòn đảo (số ít: island)' },
  'caves': { type: 'n.', vi: 'những hang động (số ít: cave)' },
  'tourist attraction': { type: 'n. phr.', vi: 'điểm du lịch, nơi thu hút khách du lịch' },
  'seafood': { type: 'n.', vi: 'hải sản' },
  'natural wonder': { type: 'n. phr.', vi: 'kỳ quan thiên nhiên' },
  'landscapes': { type: 'n.', vi: 'phong cảnh, cảnh quan (số ít: landscape)' },
  'desert': { type: 'n.', vi: 'sa mạc' },
  'slopes': { type: 'n.', vi: 'những con dốc, sườn dốc (số ít: slope)' },
  'sand dunes': { type: 'n. phr.', vi: 'những đồi cát' },
  'suncream': { type: 'n.', vi: 'kem chống nắng' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(tourist attraction|natural wonder|Sand Dunes|landscapes|islands|caves|seafood|desert|slopes|suncream)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'Ha Long Bay has many islands and caves.', answer: 'True', ev: 1,
    explain: 'Đúng. Bài đọc: "It has many **islands** and **caves**" — Vịnh Hạ Long có nhiều **đảo** và **hang động**.' },
  { type: 'tf', q: 'Tuan Chau is a popular tourist attraction in Mui Ne.', answer: 'False', ev: 2,
    explain: 'Sai. Tuần Châu là **điểm du lịch** (tourist attraction) ở **Vịnh Hạ Long**, không phải ở Mũi Né.' },
  { type: 'gap', q: 'The sand has different colours: white, yellow, ____ ...', options: ['red', 'green', 'blue', 'black'], answer: 'red', ev: 7,
    explain: 'Cát ở Mũi Né có nhiều màu: **trắng**, **vàng**, **đỏ** (white, yellow, red).' },
  { type: 'gap', q: 'Remember to wear suncream and bring ____.', options: ['water', 'a winter coat', 'kites', 'seafood'], answer: 'water', ev: 12,
    explain: 'Đến đồi cát nhớ thoa **kem chống nắng** (suncream) và mang theo **nước** (water).' },
  { type: 'mc', q: 'Where is Ha Long Bay?', options: ['In Quang Ninh', 'In Mui Ne', 'In Dak Lak', 'In Ho Chi Minh City'], answer: 'In Quang Ninh', ev: 0,
    explain: 'Câu đầu tiên: "Ha Long Bay is in **Quang Ninh**" — Vịnh Hạ Long ở **Quảng Ninh**.' },
  { type: 'mc', q: 'When is the best time to visit the Mui Ne Sand Dunes?', options: ['Early morning or late afternoon', 'At noon', 'At midnight', 'In the rainy season'], answer: 'Early morning or late afternoon', ev: 11,
    explain: 'Thời điểm đẹp nhất là **sáng sớm** hoặc **chiều muộn** (early morning or late afternoon) — lúc trời không quá nắng.' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "There are beautiful beaches in Tuan Chau.", answer: "True", ev: 2,
    explain: "Đúng. Tuần Châu có **những bãi biển đẹp** (beautiful beaches)." },
  { type: 'tf', q: "The sand in Mui Ne has only one colour.", answer: "False", ev: 7,
    explain: "Sai. Cát ở đây có **nhiều màu khác nhau** (different colours): trắng, vàng, đỏ…" },
  { type: 'tf', q: "You can fly kites in Mui Ne.", answer: "True", ev: 10,
    explain: "Đúng. Em có thể **thả diều** (fly kites) ở Mũi Né." },
  { type: 'tf', q: "Noon is the best time to visit the Mui Ne Sand Dunes.", answer: "False", ev: 11,
    explain: "Sai. Nên đi lúc **sáng sớm hoặc chiều muộn** (early morning or late afternoon)." },
  { type: 'gap', q: "In Tuan Chau, you can enjoy great ____.", options: ["seafood", "snow", "homework", "traffic"], answer: "seafood", ev: 3,
    explain: "**Seafood** = **hải sản**." },
  { type: 'gap', q: "Mui Ne is popular for its amazing ____.", options: ["landscapes", "supermarkets", "museums", "factories"], answer: "landscapes", ev: 6,
    explain: "**Landscapes** = **phong cảnh**." },
  { type: 'gap', q: "You can ride a ____ down the slopes.", options: ["bike", "bus", "boat", "train"], answer: "bike", ev: 9,
    explain: "**Ride a bike** = **đạp xe**." },
  { type: 'gap', q: "Remember to wear ____ and bring water.", options: ["suncream", "gloves", "a winter coat", "a school uniform"], answer: "suncream", ev: 12,
    explain: "**Suncream** = **kem chống nắng**." },
  { type: 'mc', q: "What does Mui Ne look like?", options: ["A desert.", "A forest.", "A big city.", "A farm."], answer: "A desert.", ev: 8,
    explain: "\"It's like a **desert** here\" = Ở đây giống như **sa mạc**." },
  { type: 'mc', q: "What can you do by the beach in Mui Ne?", options: ["Have a picnic.", "Go skiing.", "Pick apples.", "Visit a zoo."], answer: "Have a picnic.", ev: 10,
    explain: "Em có thể **đi dã ngoại** (have a picnic) bên bãi biển." },
  { type: 'mc', q: "What is Viet Nam's best natural wonder in the text?", options: ["Ha Long Bay.", "Mui Ne.", "Da Nang.", "Hoi An."], answer: "Ha Long Bay.", ev: 5,
    explain: "Bài viết: **vịnh Hạ Long** là kỳ quan thiên nhiên đẹp nhất Việt Nam." },
  { type: 'mc', q: "Where is Tuan Chau?", options: ["In Ha Long Bay.", "In Mui Ne.", "In Da Nang.", "In Hoi An."], answer: "In Ha Long Bay.", ev: 2,
    explain: "Tuần Châu nằm ở **vịnh Hạ Long**." }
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
  const span = i => <React.Fragment key={i}><span id={'s' + i} className={`rounded px-0.5 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${cur === i ? READING_CLS : ''}`}><Words text={SENTENCES[i]} onWord={onWord} /></span>{' '}</React.Fragment>;
  return (
    <div className="flex flex-col gap-3 text-[18px] leading-8 text-slate-900" lang="en" data-paras>
      {PARAS.map((p, k) => (
        <section key={k} className={`border-4 border-slate-900 shadow-[4px_4px_0_#0f172a] ${k ? 'bg-orange-50' : 'bg-teal-50'}`}>
          <h3 className={`font-pixel text-2xl px-3 py-1 border-b-4 border-slate-900 ${k ? 'bg-orange-300 text-orange-950' : 'bg-teal-300 text-teal-950'}`}>{p.title}</h3>
          <p className="px-3 py-2">{p.s.map(span)}</p>
        </section>))}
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
          <h2 className="font-pixel text-2xl text-yellow-200">📖 Ha Long Bay &amp; Mui Ne</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🧭 Hướng dẫn viên du lịch 16-bit</h2>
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã thành hướng dẫn viên du lịch Hạ Long – Mũi Né.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">HA LONG &amp; MUI NE</h1>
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
