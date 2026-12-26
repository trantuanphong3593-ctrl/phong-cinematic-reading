/* =====================================================================
   KHANG'S BLOG: MY NEIGHBOURHOOD — Bài 12, Lớp 6 · bài đọc blog của Khang về khu phố ở Đà Nẵng
   Phần 1: Intro canvas 320x180 (4 cảnh): biển & công viên → chọn 3 điểm cộng → giữ nút chuyển sang phố đông → thẻ LIKES/DISLIKES.
     Giọng AI Kokoro: Khang am_puck (giống bài 11); câu hướng dẫn af_heart. Tên Việt viết lại cách đọc (tools/viet.py).
   Phần 2: Game bài học "Khám phá blog của Khang" (Tailwind, 2 cột), nút Nghe cả bài.
   Ảnh: DEFAULT_ASSETS (4 khoá). Chưa có ảnh → canvas tự vẽ pixel art. Có ảnh → vẽ ảnh, giữ nét pixel (imageSmoothingEnabled = false).
   Âm thanh retro tự tạo bằng Web Audio (sóng biển, còi xe, xây nhà...). Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
   ===================================================================== */
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Nghe } from './nghe.js';   // nghe hết rồi mới qua
import { BoQua } from './BoQua.jsx';   // nút Bỏ qua cho em đã xem hết 1 lần
import { createRoot } from 'react-dom/client';
import { VOICE, READ } from './voices.js';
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
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/stage.png') hoặc data URL. */
import IMG_BEACH from './img/beach.webp';
import IMG_KHANG from './img/khang.png';
import IMG_MARKET from './img/market.png';
import IMG_CITY from './img/city.webp';
const DEFAULT_ASSETS = {
  daNangBeachBg: IMG_BEACH,     // bãi biển & công viên Đà Nẵng (16:9)
  khangPortrait: IMG_KHANG,     // chân dung Khang (vuông)
  localMarketSprite: IMG_MARKET, // sạp chợ & món ăn địa phương — PNG tách nền (ngang)
  busyStreetBg: IMG_CITY       // phố đông & tòa nhà hiện đại (16:9)
};
const ASSET_INFO = {
  daNangBeachBg: { name: 'Biển & công viên Đà Nẵng', hint: 'Ảnh ngang 16:9 (vd 320x180)' },
  khangPortrait: { name: 'Chân dung Khang', hint: 'Ảnh vuông' },
  localMarketSprite: { name: 'Chợ & ẩm thực địa phương (tách nền)', hint: 'PNG nền trong suốt, ảnh ngang' },
  busyStreetBg: { name: 'Phố đông & tòa nhà hiện đại', hint: 'Ảnh ngang 16:9' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-12';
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
const W = 320, H = 180, FLOOR = 132;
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
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(img, Math.round(cx - w / 2), Math.round(by - h), Math.round(w), Math.round(h)); g.imageSmoothingEnabled = false;
}

/* ========================= TRANH PIXEL BÀI 12 ========================= */
/* Biển & công viên Đà Nẵng: núi xa, sóng chạy, bãi cát, cỏ, hàng dừa */
function palm(p, x, by, h, t, i) {
  const { R } = p, sw = reduceMotion ? 0 : Math.round(Math.sin(t / 700 + i) * 1.5);
  for (let y = 0; y < h; y++) R(x + Math.round(Math.sin(y / h * 1.6) * 3), by - y, 3, 1, y % 4 ? '#8a5a2b' : '#6b4220');
  const tx = x + Math.round(Math.sin(1.6) * 3) + 1, ty = by - h;
  [[-1, 0], [1, 0], [-1, 1], [1, 1], [0, -1]].forEach(([dx, dy], k) => {
    for (let j = 0; j < 12; j++) R(tx + dx * j + (dx ? 0 : sw), ty + dy * Math.round(j * j / 14) + (dy < 0 ? -j / 2 : 0) + (k < 2 ? 0 : 2) + (j > 6 ? sw : 0), 2, 2, j % 3 ? '#2f8a3a' : '#1f6b2c');
  });
  R(tx - 1, ty, 3, 3, '#6b4220');
}
function drawBeachFallback(p, t) {
  const { R, disc, g } = p;
  p.sky(0, 70, '#5ec8f2', '#bfefff');
  disc(268, 22, 11, 11, '#fff6c2'); g.globalAlpha = 0.25; disc(268, 22, 19, 19, '#fff2a0'); g.globalAlpha = 1;
  for (let i = 0; i < 4; i++) { const cx = ((i * 97 + t / 120) % 380) - 30; disc(cx, 14 + i * 7, 12, 3, '#ffffff'); disc(cx + 9, 12 + i * 7, 7, 3, '#ffffff'); }
  // bán đảo xa
  for (let x = 0; x < 120; x++) { const h = Math.round(16 * Math.sin(x / 120 * Math.PI) + 4 * Math.sin(x / 9)); R(x, 70 - h, 1, h, '#4f8f6a'); }
  // biển + sóng chạy
  p.sky(70, 112, '#1e88c7', '#46b8e0');
  for (let y = 74; y < 110; y += 6) { const off = reduceMotion ? 0 : (t / (60 + y)) % 24; for (let x = -24 + off + (y % 12); x < W; x += 24) R(x, y, 9, 1, '#9fe3ff'); }
  // bãi cát + sóng vỗ bờ
  R(0, 110, W, 32, '#f2d79a');
  const sw = reduceMotion ? 0 : Math.round(Math.sin(t / 600) * 3);
  R(0, 108, W, 2 + sw + 3, '#7fd3f0'); R(0, 110 + sw, W, 2, '#ffffff'); for (let x = 0; x < W; x += 6) R(x, 112 + sw + (x % 12 ? 0 : 1), 4, 1, '#e9f8ff');
  for (let i = 0; i < 60; i++) p.P(hash(i, 2) * W, 118 + hash(2, i) * 22, '#dcbc78');
  R(0, 142, W, 38, '#5fae4a'); for (let i = 0; i < 80; i++) p.P(hash(i, 9) * W, 144 + hash(9, i) * 34, '#4a9238');
  R(0, 150, W, 6, '#d9c9a6');                                     // lối đi trong công viên
  [[18, 150, 48], [70, 148, 40], [250, 150, 52], [300, 148, 44]].forEach(([x, by, h], i) => palm(p, x, by, h, t, i));
  // ghế đá + ô dù trên bãi
  R(140, 158, 20, 3, '#8a6a44'); R(142, 161, 2, 4, '#5a4632'); R(156, 161, 2, 4, '#5a4632');
  [[110, '#ff6b6b'], [196, '#ffd166']].forEach(([x, c]) => { R(x, 118, 1, 16, '#5a4632'); for (let r = 0; r < 6; r++) R(x - 10 + r, 112 + r, 21 - r * 2, 1, r % 2 ? '#ffffff' : c); });
}
function beach(p, t, imgs) { if (imgs.daNangBeachBg) cover(p.g, imgs.daNangBeachBg, 0, 0, W, H); else drawBeachFallback(p, t); }

/* Chân dung Khang (áo cam, mũ đỏ — giống bài 11), khung 40 đơn vị */
function drawKhangFallback(p, x, y, s, t) {
  const u = s / 40, Q = (a, b, w, h, c) => p.R(x + a * u, y + b * u, w * u + 0.5, h * u + 0.5, c);
  Q(0, 0, 40, 40, '#2a6f97'); for (let i = 2; i < 40; i += 6) Q(0, i, 40, 1, '#2f7aa6');
  Q(10, 9, 20, 18, '#f2c38a'); Q(10, 8, 20, 4, '#1b1533'); Q(9, 10, 3, 8, '#1b1533'); Q(28, 10, 3, 8, '#1b1533');
  Q(8, 4, 24, 6, '#d62828'); Q(8, 9, 14, 2, '#b01f1f'); Q(24, 9, 10, 2, '#d62828');      // mũ lưỡi trai đỏ
  const blink = !reduceMotion && t % 3000 < 140;
  Q(14, 16, 3, blink ? 1 : 3, '#1b1533'); Q(23, 16, 3, blink ? 1 : 3, '#1b1533'); Q(17, 22, 6, 1, '#b5523a'); Q(18, 23, 4, 1, '#b5523a');
  Q(12, 20, 2, 1, '#f49a9a'); Q(26, 20, 2, 1, '#f49a9a');
  Q(7, 28, 26, 12, '#f08a24'); Q(7, 28, 26, 2, '#f6a65a'); Q(17, 27, 6, 3, '#f2c38a');
  Q(30, 30, 6, 10, '#6c5ce7');                                                           // quai ba lô
}
function khangPortrait(p, imgs, x, y, s, t) {
  p.R(x - 3, y - 3, s + 6, s + 6, '#ffe27a'); p.R(x - 1, y - 1, s + 2, s + 2, '#1b1533');
  if (imgs.khangPortrait) { p.g.save(); p.g.beginPath(); p.g.rect(x, y, s, s); p.g.clip(); cover(p.g, imgs.khangPortrait, x, y, s, s); p.g.restore(); }
  else drawKhangFallback(p, x, y, s, t);
}

/* Sạp chợ & món ăn địa phương (tâm dưới cx, by; rộng ~110) */
function drawMarketFallback(p, cx, by, t) {
  const { R, disc, g } = p, x = cx - 55, y = by - 70;
  R(x + 2, y + 10, 3, 60, '#6b4220'); R(x + 105, y + 10, 3, 60, '#6b4220');
  for (let i = 0; i < 11; i++) { R(x + i * 10, y, 10, 12, i % 2 ? '#ffffff' : '#e63946'); R(x + i * 10, y + 12, 10, 2, i % 2 ? '#e6e6e6' : '#b52a35'); }
  R(x, y + 40, 110, 6, '#8c5a2b'); R(x + 4, y + 46, 102, 24, '#6b3b1f');
  // rổ trái cây + rau
  [[x + 14, '#ffb703'], [x + 36, '#e63946'], [x + 58, '#7bc043'], [x + 80, '#f77f00']].forEach(([bx, c], i) => {
    R(bx - 9, y + 34, 18, 7, '#c98d4a'); for (let k = 0; k < 7; k++) disc(bx - 6 + (k % 4) * 4, y + 31 - Math.floor(k / 4) * 3, 2, 2, c);
  });
  // tô mì Quảng bốc khói
  R(x + 92, y + 33, 14, 7, '#ffffff'); R(x + 93, y + 31, 12, 2, '#f4c430'); R(x + 96, y + 30, 3, 1, '#2f8a3a');
  if (!reduceMotion) for (let k = 0; k < 3; k++) { g.globalAlpha = 0.5; R(x + 95 + k * 4 + Math.round(Math.sin(t / 300 + k) * 1), y + 22 - ((t / 90 + k * 5) % 10), 1, 3, '#ffffff'); g.globalAlpha = 1; }
  R(x + 6, y + 50, 98, 14, '#7d4a26'); R(x + 36, y + 54, 38, 6, '#f4c430'); R(x + 38, y + 55, 34, 4, '#b5523a');
}
function market(p, imgs, cx, by, t) { if (imgs.localMarketSprite) contain(p.g, imgs.localMarketSprite, cx, by, 120, 80); else drawMarketFallback(p, cx, by, t); }

/* Phố đông: nhà cao tầng mọc lên theo k (0..1), xe cộ chạy dày dần */
const TOWERS = [[6, 34, 92, '#5c7b99'], [44, 26, 118, '#6c8eb0'], [74, 30, 80, '#4e6a85'], [108, 22, 128, '#7fa3c4'], [134, 36, 100, '#5a7790'],
  [174, 28, 136, '#6889a8'], [206, 34, 86, '#52708c'], [244, 24, 112, '#7899b8'], [272, 40, 96, '#5f7f9c']];
const CARS = ['#e63946', '#ffd166', '#06d6a0', '#ffffff', '#118ab2', '#f77f00', '#8338ec'];
function drawStreetLayer(p, t, k, imgs) {
  const { R, g } = p;
  if (imgs.busyStreetBg) { g.globalAlpha = k; cover(g, imgs.busyStreetBg, 0, 0, W, H); g.globalAlpha = 1; }
  else {
    g.globalAlpha = Math.min(1, k * 1.6); p.sky(0, 140, '#9aa7b4', '#d6dde3'); g.globalAlpha = 1;
    TOWERS.forEach(([x, w, h, c], i) => {
      const e = Math.max(0, Math.min(1, k * 1.4 - i * 0.05)), hh = Math.round(h * e * e * (3 - 2 * e)); if (!hh) return;
      const top = 142 - hh;
      R(x, top, w, hh, c); R(x, top, 2, hh, mix(c, '#ffffff', 0.35)); R(x + w - 2, top, 2, hh, mix(c, '#000000', 0.3));
      for (let yy = top + 4; yy < 138; yy += 6) for (let xx = x + 4; xx < x + w - 4; xx += 6) R(xx, yy, 3, 3, hash(xx, yy) > 0.55 ? '#fff2a8' : '#2c3e50');
      if (i % 3 === 1 && hh > 40) { R(x + w / 2, top - 8, 1, 8, '#2c3e50'); R(x + w / 2 - 1, top - 9, 3, 2, '#ff4d4d'); }
    });
    R(0, 140, W, 4, '#8a8f96');
  }
  // đường + xe
  const a = imgs.busyStreetBg ? Math.min(1, k * 1.4) : 1;
  g.globalAlpha = a;
  if (!imgs.busyStreetBg) { R(0, 144, W, 36, '#3d4248'); for (let x = 0; x < W; x += 20) R(x + ((t / 30) % 20), 161, 10, 2, '#f4f4f4'); R(0, 144, W, 2, '#bfbfbf'); }
  const n = imgs.busyStreetBg ? 0 : Math.round(k * 16);   // ảnh Gemini đã có sẵn xe cộ
  for (let i = 0; i < n; i++) {
    const lane = i % 2, sp = 0.03 + hash(i, 5) * 0.03, dir = lane ? -1 : 1, len = 360;
    let x = ((hash(5, i) * len + t * sp) % len); if (dir < 0) x = len - x; x -= 20;
    const y = lane ? 166 : 150, c = CARS[i % CARS.length], bike = i % 3 === 0;
    if (bike) { R(x, y + 4, 8, 3, '#222'); R(x + 2, y, 4, 4, c); R(x + 3, y - 3, 2, 3, '#f2c38a'); R(x, y + 7, 2, 2, '#111'); R(x + 6, y + 7, 2, 2, '#111'); }
    else { R(x, y + 2, 18, 6, c); R(x + 4, y - 1, 10, 4, mix(c, '#000000', 0.2)); R(x + 5, y, 3, 2, '#bfefff'); R(x + 10, y, 3, 2, '#bfefff'); R(x + 2, y + 8, 3, 2, '#111'); R(x + 13, y + 8, 3, 2, '#111'); }
  }
  g.globalAlpha = 1;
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
  title: { who: 'Khang', v: 'v1', en: 'I live in the [suburbs] of [Da Nang City]. There are many things I like about my [neighbourhood].',
    vi: 'Mình sống ở [vùng ngoại ô] [thành phố Đà Nẵng]. Có nhiều điều mình thích ở [khu phố] của mình.' },
  likes: { who: 'Khám phá điểm cộng', v: 'n1', en: 'Tap the 3 things Khang [likes] about his [neighbourhood]!', vi: 'Bấm chọn 3 điều Khang [thích] ở [khu phố] của bạn ấy!' },
  parks: { who: 'Khang', v: 'v2', en: "It's great for [outdoor activities] because it has beautiful [parks], [sandy beaches] and [fine weather].",
    vi: 'Nơi đây rất tuyệt cho [hoạt động ngoài trời] vì có [công viên] đẹp, [bãi biển cát] và [thời tiết đẹp].' },
  shops: { who: 'Khang', v: 'v3', en: "There's almost everything I need here: [shops], [restaurants], and [markets].",
    vi: 'Ở đây có gần như mọi thứ mình cần: [cửa hàng], [nhà hàng] và [chợ].' },
  people: { who: 'Khang', v: 'v4', en: 'The people here are [friendlier], and the food is [better] than in other places.',
    vi: 'Người dân ở đây [thân thiện hơn], và đồ ăn [ngon hơn] những nơi khác.' },
  switch: { who: 'Hai điều không thích', v: 'n2', en: 'Khang [dislikes] two things. Hold the button to switch the view!', vi: 'Khang [không thích] hai điều. Nhấn giữ nút để chuyển khung cảnh!' },
  dislike: { who: 'Khang', v: 'v5', en: 'However, there are two things I [dislike] about it: there are many [modern buildings] and [offices]; and the streets are [busy] and [crowded].',
    vi: 'Tuy nhiên, có hai điều mình [không thích]: có nhiều [tòa nhà hiện đại] và [văn phòng]; và đường phố thì [nhộn nhịp] và [đông đúc].' },
  finish: { who: "Khang's blog", v: 'n3', en: 'Posted by Khang at [4:55 PM] on [Friday, December 23rd].', vi: 'Khang đăng bài lúc [4 giờ 55 chiều] [thứ Sáu, ngày 23 tháng 12].' }
};
const LIKE_CARDS = [
  { k: 'parks', label: '🌳 Parks & Sandy Beaches', vi: 'Công viên & bãi biển cát', x: 70, y: 120 },
  { k: 'shops', label: '🛒 Shops & Markets', vi: 'Cửa hàng & chợ', x: 250, y: 110 },
  { k: 'people', label: '😊 Friendlier People & Better Food', vi: 'Người thân thiện hơn & đồ ăn ngon hơn', x: 250, y: 70 }
];
const LIKES = [
  { en: 'parks, sandy beaches, fine weather', vi: 'công viên, bãi biển cát, thời tiết đẹp' },
  { en: 'shops, restaurants, markets', vi: 'cửa hàng, nhà hàng, chợ' },
  { en: 'friendlier people, better food', vi: 'người thân thiện hơn, đồ ăn ngon hơn' }
];
const DISLIKES = [
  { en: 'many modern buildings and offices', vi: 'nhiều tòa nhà hiện đại và văn phòng' },
  { en: 'busy and crowded streets', vi: 'đường phố nhộn nhịp, đông đúc' }
];
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', found: [], bursts: [], sw: 0, holding: false, doneT: 0, fade: 0, next: null, started: false });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.title);
  const [found, setFound] = useState([]);
  const [pct, setPct] = useState(0);
  const [switched, setSwitched] = useState(false);

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const say = useCallback(s => { if (Nghe.cho(() => say(s))) return; Nghe.moi(started, () => say(s)); setSub(s); if (started.current) Sound.voice(s.v, plainText(s.en)); }, []);
  const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []);
  useEffect(() => {
    const g = G.current;
    if (scene === 'title') say(SUBS.title);
    if (scene === 'likes') { g.found = []; g.bursts = []; setFound([]); say(SUBS.likes); }
    if (scene === 'switch') { g.sw = 0; g.holding = false; setPct(0); setSwitched(false); say(SUBS.switch); }
    if (scene === 'finish') { say(SUBS.finish); saveProgress({ story: 1 }); }
  }, [scene, say]);
  useEffect(() => () => { Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, waveT = 0, hornT = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(2, 0, 0, 2, 0, 0);   // canvas vẽ gấp đôi (640x360) cho ảnh nét hơn
      ctx.imageSmoothingEnabled = false;
      // tiếng sóng biển nhẹ ở cảnh biển
      if (started.current && (g.scene === 'title' || g.scene === 'likes')) { waveT += dt; if (waveT > 3200) { waveT = 0; Sound.play('wave'); } }
      if (g.scene === 'switch' && g.holding && g.sw < 1) {
        g.sw = Math.min(1, g.sw + dt / 4800);
        hornT += dt; if (hornT > 900) { hornT = 0; Sound.play(g.sw > 0.5 ? 'horn' : 'build'); }
        const v = Math.floor(g.sw * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.sw);
        if (g.sw >= 1) { g.holding = false; g.doneT = now; Sound.play('horn'); Sound.play('done'); setSwitched(true); say(SUBS.dislike); }
      }
      if (g.scene === 'title') {
        beach(p, now, I);
        khangPortrait(p, I, 16, 40, 72, now);
      } else if (g.scene === 'likes') {
        beach(p, now, I);
        market(p, I, 250, 142, now);
        bursts(p, g.bursts, now);
      } else if (g.scene === 'switch') {
        beach(p, now, I);
        drawStreetLayer(p, now, g.sw, I);
      } else if (g.scene === 'finish') {
        beach(p, now, I); ctx.save(); ctx.beginPath(); ctx.rect(160, 0, 160, H); ctx.clip(); drawStreetLayer(p, now, 1, I); ctx.restore();
        ctx.fillStyle = 'rgba(10,8,25,.55)'; ctx.fillRect(0, 0, W, H);
        p.R(159, 0, 2, H, '#ffe27a');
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
  }, [say]);

  const touch = () => { started.current = true; Sound.unlock(); };
  const pickLike = c => {
    touch(); const g = G.current; if (g.found.includes(c.k)) return;
    g.found = [...g.found, c.k]; g.bursts = [...g.bursts, { x: c.x, y: c.y, t: performance.now() }]; setFound(g.found);
    Sound.play('sparkle'); say(SUBS[c.k]);
    if (g.found.length === 3) setTimeout(() => Sound.play('done'), 400);
  };
  const holdDown = e => {
    const g = G.current; if (g.sw >= 1) return; e.preventDefault();
    touch(); g.holding = true; Sound.play('build');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none whitespace-nowrap';
  const allFound = found.length === 3;
  const item = 'leading-tight';

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * 2} height={H * 2} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: khu phố của Khang ở Đà Nẵng" />
        {scene === 'title' && <div className="absolute left-[33%] right-[2%] top-[6%] bg-black/55 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(5.4vw, 40px)' }}>KHANG'S BLOG:</p>
          <p className="text-white drop-shadow-[2px_2px_0_#000] mt-1" style={{ fontSize: 'min(5vw, 36px)' }}>MY NEIGHBOURHOOD</p>
          <p className="text-sky-200 mt-1" style={{ fontSize: 'min(2.6vw, 18px)' }}>Da Nang City · Friday, December 23rd</p>
        </div>}
        {scene === 'title' && <p className={`${tag} left-[5%] top-[66%]`} style={{ fontSize: 'min(3vw, 20px)' }}>KHANG</p>}
        {scene === 'likes' && <>
          <p className={`${tag} left-[2%] top-[3%]`} style={{ fontSize: 'min(3vw, 20px)' }}>LIKES 👍 {found.length}/3</p>
          <div className="absolute right-[2%] top-[3%] flex flex-col items-end gap-1 pointer-events-none" data-found>
            {LIKE_CARDS.filter(c => found.includes(c.k)).map(c => <p key={c.k} className="font-pixel bg-[#fffbe8] text-slate-900 border-2 border-black px-1 leading-tight" style={{ fontSize: 'min(2.4vw, 16px)' }}>💖 {c.vi}</p>)}
          </div>
          {allFound && <p className="absolute left-[3%] top-[40%] font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none" data-allfound style={{ fontSize: 'min(4.4vw, 32px)' }}>3/3 LIKES! ⭐</p>}
        </>}
        {scene === 'switch' && <p className="absolute left-[3%] top-[4%] font-pixel text-white bg-black/60 px-2 pointer-events-none" data-pct style={{ fontSize: 'min(6vw, 44px)' }}>{switched ? 100 : pct}%</p>}
        {scene === 'switch' && pct >= 45 && <p className="absolute right-[3%] top-[6%] font-pixel bg-slate-200 text-slate-900 border-2 border-black px-1 pointer-events-none" data-dis="1" style={{ fontSize: 'min(2.6vw, 18px)' }}>👎 <b className="underline decoration-2 underline-offset-2" lang="en">modern buildings</b> & <b className="underline decoration-2 underline-offset-2" lang="en">offices</b></p>}
        {scene === 'switch' && pct >= 85 && <p className="absolute right-[3%] top-[22%] font-pixel bg-slate-200 text-slate-900 border-2 border-black px-1 pointer-events-none" data-dis="2" style={{ fontSize: 'min(2.6vw, 18px)' }}>👎 streets: <b className="underline decoration-2 underline-offset-2" lang="en">busy</b> & <b className="underline decoration-2 underline-offset-2" lang="en">crowded</b></p>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[4%] top-[5%] grid grid-cols-2 items-start gap-[3%] pointer-events-none font-pixel" data-card>
            <div className="bg-emerald-950/85 border-4 border-emerald-300 px-2 py-1 overflow-hidden">
              <p className="text-emerald-300" style={{ fontSize: 'min(4vw, 30px)' }}>LIKES 👍</p>
              <ul style={{ fontSize: 'min(2.4vw, 17px)' }}>{LIKES.map(l => <li key={l.en} className={item}><b className="text-white underline decoration-emerald-300 decoration-2 underline-offset-2" lang="en">{l.en}</b><br /><span className="text-emerald-100">{l.vi}</span></li>)}</ul>
            </div>
            <div className="bg-rose-950/85 border-4 border-rose-300 px-2 py-1 overflow-hidden">
              <p className="text-rose-300" style={{ fontSize: 'min(4vw, 30px)' }}>DISLIKES 👎</p>
              <ul style={{ fontSize: 'min(2.4vw, 17px)' }}>{DISLIKES.map(l => <li key={l.en} className={item}><b className="text-white underline decoration-rose-300 decoration-2 underline-offset-2" lang="en">{l.en}</b><br /><span className="text-rose-100">{l.vi}</span></li>)}</ul>
              <p className="text-yellow-200 mt-1" style={{ fontSize: 'min(2.2vw, 15px)' }}>Friday, Dec 23rd - 4:55 PM</p>
            </div>
          </div>)}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-indigo-300 leading-none mb-1 flex-1">{sub.who}</p>
          <button type="button" onClick={() => { touch(); Sound.voice(sub.v, plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-indigo-200 mt-1"><Marked text={sub.vi} /></p>
        {scene === 'likes' && (
          <div className="grid sm:grid-cols-3 gap-2 mt-3" role="group" aria-label="Ba điều Khang thích">
            {LIKE_CARDS.map(c => (
              <button key={c.k} type="button" data-like={c.k} onClick={() => pickLike(c)} aria-pressed={found.includes(c.k)}
                className={`min-h-[52px] px-3 border-4 font-pixel text-xl text-left leading-tight ${found.includes(c.k) ? 'border-emerald-400 bg-emerald-900/70 text-white' : 'border-slate-500 bg-slate-800 text-white hover:border-yellow-300'}`}>
                <span lang="en">{c.label}</span>{found.includes(c.k) ? ' ✓' : ''}</button>))}
          </div>)}
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => go('likes'))}>📖 OPEN BLOG</button>}
          {scene === 'likes' && allFound && <button className={gold} onClick={click(() => go('switch'))}>NEXT ▶</button>}
          {scene === 'switch' && !switched && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để chuyển sang khung cảnh phố đông">
              <span className="relative">🏙️ HOLD TO SWITCH VIEW</span>
            </button>)}
          {scene === 'switch' && switched && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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


/* ========================= PHẦN 2: KHÁM PHÁ BLOG CỦA KHANG ========================= */
// Nguyên văn bài blog; thân bài tách câu s0..s5 (bằng chứng + đọc cả bài)
const SENTENCES = DECK ? DECK.sentences : [
  'I live in the suburbs of Da Nang City.', 'There are many things I like about my neighbourhood.',
  "It's great for outdoor activities because it has beautiful parks, sandy beaches and fine weather.",
  "There's almost everything I need here: shops, restaurants, and markets.",
  'The people here are friendlier, and the food is better than in other places.',
  'However, there are two things I dislike about it: there are many modern buildings and offices; and the streets are busy and crowded.'
];
const PARAS = [[0, 1], [2, 3, 4], [5]];
const VOCAB = DECK ? DECK.vocab : {
  'suburbs': { type: 'n.', vi: 'vùng ngoại ô (khu dân cư ở rìa thành phố)' },
  'neighbourhood': { type: 'n.', vi: 'khu phố, khu dân cư nơi mình sống' },
  'outdoor activities': { type: 'n. phr.', vi: 'các hoạt động ngoài trời' },
  'sandy beaches': { type: 'n. phr.', vi: 'những bãi biển cát' },
  'fine weather': { type: 'n. phr.', vi: 'thời tiết đẹp, dễ chịu' },
  'friendlier': { type: 'adj.', vi: 'thân thiện hơn (so sánh hơn của friendly)' },
  'dislike': { type: 'v.', vi: 'không thích' },
  'modern buildings': { type: 'n. phr.', vi: 'những tòa nhà hiện đại' },
  'busy': { type: 'adj.', vi: 'nhộn nhịp, tấp nập (nhiều xe cộ qua lại)' },
  'crowded': { type: 'adj.', vi: 'đông đúc, đông người' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(outdoor activities|sandy beaches|fine weather|modern buildings|neighbourhood|suburbs|friendlier|dislike|busy|crowded)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: "The people in Khang's neighbourhood are friendlier than in other places.", answer: 'True', ev: 4,
    explain: 'Đúng. Khang viết "The people here are **friendlier**" — người dân ở đây **thân thiện hơn** những nơi khác.' },
  { type: 'tf', q: "There are no markets in Khang's neighbourhood.", answer: 'False', ev: 3,
    explain: 'Sai. Khu phố có gần như mọi thứ Khang cần: **cửa hàng**, **nhà hàng** và **chợ** (markets).' },
  { type: 'gap', q: "It's great for ____ activities because it has beautiful parks, sandy beaches and fine weather.", options: ['outdoor', 'indoor', 'school', 'online'], answer: 'outdoor', ev: 2,
    explain: 'Có công viên, bãi biển cát và thời tiết đẹp nên rất hợp với **hoạt động ngoài trời** (outdoor activities).' },
  { type: 'gap', q: 'The streets are busy and ____.', options: ['crowded', 'quiet', 'clean', 'empty'], answer: 'crowded', ev: 5,
    explain: 'Khang không thích đường phố **nhộn nhịp** (busy) và **đông đúc** (crowded).' },
  { type: 'mc', q: 'Where does Khang live?', options: ['In the suburbs of Da Nang City', 'In the centre of Da Nang City', 'In a village near Hoi An', 'In the suburbs of Ha Noi'], answer: 'In the suburbs of Da Nang City', ev: 0,
    explain: 'Câu đầu tiên: "I live in the **suburbs** of Da Nang City" — Khang sống ở **vùng ngoại ô** thành phố Đà Nẵng.' },
  { type: 'mc', q: 'Which of these does Khang DISLIKE about his neighbourhood?', options: ['Many modern buildings and offices', 'Beautiful parks', 'Sandy beaches', 'The food'], answer: 'Many modern buildings and offices', ev: 5,
    explain: 'Hai điều Khang **không thích** (dislike): nhiều **tòa nhà hiện đại** và văn phòng; đường phố nhộn nhịp, đông đúc. Công viên, bãi biển, đồ ăn là điều Khang **thích**.' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "There are sandy beaches in Khang's neighbourhood.", answer: "True", ev: 2,
    explain: "Đúng. Khu của Khang có **bãi cát** (sandy beaches)." },
  { type: 'tf', q: "Khang does not like anything about his neighbourhood.", answer: "False", ev: 1,
    explain: "Sai. Khang nói có **nhiều điều** (many things) bạn ấy thích." },
  { type: 'tf', q: "The food in Khang's neighbourhood is better than in other places.", answer: "True", ev: 4,
    explain: "Đúng. Đồ ăn ở đây **ngon hơn** (better) những nơi khác." },
  { type: 'tf', q: "The streets in Khang's neighbourhood are quiet and empty.", answer: "False", ev: 5,
    explain: "Sai. Đường phố **nhộn nhịp và đông đúc** (busy and crowded)." },
  { type: 'gap', q: "Khang lives in the ____ of Da Nang City.", options: ["suburbs", "centre", "mountains", "airport"], answer: "suburbs", ev: 0,
    explain: "**Suburbs** = **vùng ngoại ô**." },
  { type: 'gap', q: "There's almost everything Khang needs here: shops, restaurants, and ____.", options: ["markets", "farms", "castles", "caves"], answer: "markets", ev: 3,
    explain: "Có cửa hàng, nhà hàng và **chợ** (markets)." },
  { type: 'gap', q: "The people here are ____ than in other places.", options: ["friendlier", "friendly", "friend", "friendliest"], answer: "friendlier", ev: 4,
    explain: "Có **than** nên dùng **so sánh hơn**: friendly → **friendlier**." },
  { type: 'gap', q: "There are many modern ____ and offices.", options: ["buildings", "boats", "beaches", "gardens"], answer: "buildings", ev: 5,
    explain: "**Modern buildings** = **tòa nhà hiện đại**." },
  { type: 'mc', q: "Why is Khang's neighbourhood great for outdoor activities?", options: ["It has parks, beaches, and fine weather.", "It has many modern offices.", "It has busy streets.", "It has a big school."], answer: "It has parks, beaches, and fine weather.", ev: 2,
    explain: "Vì có **công viên đẹp, bãi cát và thời tiết đẹp**." },
  { type: 'mc', q: "How many things does Khang dislike about his neighbourhood?", options: ["Two.", "One.", "Three.", "Five."], answer: "Two.", ev: 5,
    explain: "Khang không thích **hai điều** (two things)." },
  { type: 'mc', q: "What does Khang say about the people in his neighbourhood?", options: ["They are friendly.", "They are noisy.", "They are very old.", "They are always busy."], answer: "They are friendly.", ev: 4,
    explain: "Người dân ở đây **thân thiện hơn** (friendlier) những nơi khác." },
  { type: 'mc', q: "What is the weather like in Khang's neighbourhood?", options: ["It is fine.", "It is very cold.", "It is always rainy.", "It is foggy."], answer: "It is fine.", ev: 2,
    explain: "**Fine weather** = **thời tiết đẹp**." }
];
const PER = 6;   // số câu mỗi lần chơi
// Giải thích tiếng Việt: **từ** → in đậm + gạch chân
function Bold({ text }) {
  return String(text).split(/(\*\*[^*]+\*\*)/).map((p, i) => p.startsWith('**')
    ? <b key={i} className="underline decoration-2 decoration-yellow-300 underline-offset-4">{p.slice(2, -2)}</b>
    : <React.Fragment key={i}>{p}</React.Fragment>);
}
function Words({ text, onWord }) {
  return text.split(VOCAB_RE).map((p, j) => VOCAB[p]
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
    <article className="bg-white border-4 border-slate-900 shadow-[4px_4px_0_#0f172a] text-[18px] leading-8 text-slate-900" lang="en" data-blog>
      <header className="bg-orange-500 text-white px-3 py-1 flex items-center gap-2 border-b-4 border-slate-900">
        <span aria-hidden="true" className="w-8 h-8 grid place-items-center bg-white text-orange-600 font-pixel text-xl border-2 border-slate-900">K</span>
        <p className="font-pixel text-2xl leading-none">KHANG'S BLOG</p>
      </header>
      <div className="px-4 py-2">
        <p className="font-pixel text-lg text-slate-500">📅 Friday, December 23rd ...</p>
        <h3 className="font-pixel text-2xl text-orange-700">MY NEIGHBOURHOOD</h3>
        {PARAS.map((ps, k) => <p key={k} className="mt-2">{ps.map(span)}</p>)}
        <p className="font-pixel text-lg text-slate-500 mt-3 border-t-2 border-dashed border-slate-300 pt-1">✍️ Posted by Khang at 4:55 PM</p>
      </div>
    </article>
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
  const v = VOCAB[pop.word], w = Math.min(280, window.innerWidth - 16);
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
          <h2 className="font-pixel text-2xl text-yellow-200">📝 Khang's Blog</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🏘️ Khám phá blog của Khang</h2>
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã khám phá trọn blog của Khang.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">KHANG'S BLOG</h1>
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
