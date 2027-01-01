/* =====================================================================
   VIETNAMESE FOOD FACTS — Bài 9, Lớp 7, Unit 5 (Food and drink) · Reading (Workbook)
   Phần 1: Intro canvas 320x180 (4 cảnh), lời dẫn giọng AI Kokoro af_heart (người dẫn chuyện);
     tên món Việt (pho, bun, mien, banh da, nem ran, che, banh chung, banh gai) viết lại cách đọc khi tạo giọng (tools/viet.py).
   Phần 2: Game bài học "Thử thách kỷ lục ẩm thực" (Tailwind, 2 cột), nút Nghe cả bài.
   Ảnh: DEFAULT_ASSETS (4 khoá). Chưa có ảnh → canvas tự vẽ pixel art. Có ảnh → vẽ ảnh, giữ nét pixel.
   Âm thanh retro tự tạo bằng Web Audio. Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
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
import recordImg from './img/record.png';
import nemImg from './img/nem.png';
import sweetImg from './img/sweet.png';
import riceSackImg from './img/rice.png';
import cupImg from './img/cup.png';
import chungImg from './img/chung.png';
import cheImg from './img/che.png';
import phoImg from './img/pho.png';
import bunImg from './img/bun.png';
import mienImg from './img/mien.png';
import banhdaImg from './img/banhda.png';
import fieldImg from './img/field.webp';
import marketImg from './img/market.webp';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/stage.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  foodMapBg: '',             // nền ẩm thực (để trống = bản đồ Việt Nam vẽ theo dữ liệu thật, có Hoàng Sa, Trường Sa)
  recordSprite: recordImg,   // cúp kỷ lục, gạo & mì gói, PNG tách nền (ngang)
  nemRanSprite: nemImg,      // đĩa nem rán, PNG tách nền (ngang)
  sweetCakeSprite: sweetImg  // chè & bánh chưng, bánh gai, PNG tách nền (ngang)
};
/* Hình phụ (Canva, 12/2026): món ăn quanh bản đồ, 4 tô sợi trong kho tàng */
const SPR_SRC = { rice: riceSackImg, cup: cupImg, chung: chungImg, che: cheImg, nem: nemImg, pho: phoImg, bun: bunImg, mien: mienImg, banhda: banhdaImg };
const SPR = {};
if (typeof Image !== 'undefined') Object.keys(SPR_SRC).forEach(k => { const im = new Image(); im.onload = () => { SPR[k] = im; }; im.src = SPR_SRC[k]; });
/* Ảnh nền cảnh (Gemini) — thêm vào BG khi có */
const BG_SRC = { field: fieldImg, market: marketImg };
const BG = {};
if (typeof Image !== 'undefined') Object.keys(BG_SRC).forEach(k => { const im = new Image(); im.onload = () => { BG[k] = im; }; im.src = BG_SRC[k]; });
const ASSET_INFO = {
  foodMapBg: { name: 'Nền ẩm thực', hint: 'Ảnh ngang 16:9 (vd 320x180)' },
  recordSprite: { name: 'Cúp kỷ lục, gạo & mì gói (tách nền)', hint: 'PNG nền trong suốt, ảnh ngang' },
  nemRanSprite: { name: 'Đĩa nem rán (tách nền)', hint: 'PNG nền trong suốt, ảnh ngang' },
  sweetCakeSprite: { name: 'Chè & bánh chưng (tách nền)', hint: 'PNG nền trong suốt, ảnh ngang' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-09';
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
    store.set('rq-read-' + LESSON_ID, JSON.stringify({ submitted: true, right: s.quiz.right, total: 6 }));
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
    swoosh: () => noise(0.3, 1800, 0.6, 0.18)
  };
  const api = {
    play(n) { ctx(); fx[n] && fx[n](); },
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
/* KX: khung tranh thật 640x360, toạ độ trong mã vẫn 320x180 (1/1/2027) */
const KX = 2, W = 320, H = 180, FLOOR = 132;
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
/* Ảnh phụ theo tâm dưới, cao h */
function sprite(g, img, cx, by, h, alpha = 1, rot = 0) {
  if (!img) return;
  const w = img.width * h / img.height;
  g.save(); g.globalAlpha = alpha; g.translate(cx, by); if (rot) g.rotate(rot);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(img, -w / 2, -h, w, h); g.restore();
}
/* Quầng sáng mềm */
function glow(g, x, y, r, col, a) {
  if (a <= 0) return;
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0));
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
/* Hơi nóng mềm bốc lên */
function softSteam(g, x, y, w, n, t, a = 1, rise = 26) {
  if (reduceMotion) return;
  for (let i = 0; i < n; i++) {
    const life = ((t / 1000) * (0.5 + hash(i, 3) * 0.4) + hash(i, 1)) % 1;
    glow(g, x + (hash(i, 2) - 0.5) * w + Math.sin(life * 5 + i) * 3, y - life * rise, 2 + life * 6, 'rgba(255,255,255,A)', (1 - life) * 0.3 * a * Math.min(1, life * 6));
  }
}



/* Sao lấp lánh (vẽ chồng lên cả ảnh người dùng) */
function twinkle(p, t, n = 30) {
  for (let i = 0; i < n; i++) {
    const x = hash(i, 1) * W, y = hash(i, 2) * H, ph = (t / 600 + hash(i, 3) * 6) % 6;
    if (!reduceMotion && ph > 1.2) continue;
    const c = i % 3 ? '#fff6b0' : '#ffffff', s = ph < 0.6 || reduceMotion ? 2 : 1;
    p.R(x, y - s, 1, s * 2 + 1, c); p.R(x - s, y, s * 2 + 1, 1, c);
  }
}
/* Nền ẩm thực (tranh pixel mặc định): bản đồ hình chữ S trên nền xanh đêm, quanh là biểu tượng món ăn */
// Bản đồ Việt Nam pixel 320x180 dựng từ Natural Earth 10m (public domain); mỗi hàng: 'x.dài.màu' (1 láng giềng, 2 đất, 3 viền, 4 sáng, 5 tối)
const VN_MAP = ["0.249.1", "0.249.1", "0.249.1", "0.243.1 244.3.1", "0.246.1", "0.243.1 244.2.1", "0.241.1", "0.241.1", "0.240.1", "0.238.1", "0.237.1", "0.234.1 235.2.1", "0.232.1", "0.232.1", "0.232.1", "0.230.1", "0.230.1", "0.228.1", "0.227.1", "0.227.1", "0.225.1", "0.222.1 223.2.1", "0.222.1", "0.102.1 102.2.3 104.114.1 221.1.1", "0.100.1 100.2.3 102.2.4 104.1.3 105.114.1", "0.98.1 98.2.3 100.2.4 102.2.2 104.1.4 105.1.3 106.111.1", "0.97.1 97.1.3 98.2.4 100.5.2 105.1.4 106.2.3 108.108.1", "0.98.1 98.1.3 99.1.4 100.6.2 106.2.4 108.5.3 113.1.1 114.2.3 116.100.1", "0.92.1 92.1.3 93.2.1 95.3.3 98.10.2 108.5.4 113.1.3 114.2.4 116.2.3 118.95.1", "0.74.1 74.2.3 76.6.1 82.6.3 88.2.1 90.2.3 92.1.4 93.2.3 95.3.4 98.15.2 113.1.4 114.2.2 116.1.4 117.1.3 118.88.1 207.3.1", "0.73.1 73.1.3 74.2.4 76.3.3 79.2.1 81.1.3 82.6.4 88.1.3 89.1.1 90.1.3 91.1.4 92.1.2 93.2.4 95.21.2 116.1.5 117.1.3 118.78.1 197.3.1 203.3.1", "0.73.1 73.1.3 74.1.4 75.1.2 76.2.4 78.1.3 79.1.1 80.1.3 81.1.4 82.6.2 88.1.4 89.1.3 90.25.2 115.1.5 116.1.3 117.70.1 188.12.1", "0.71.1 71.2.3 73.6.2 79.1.3 80.1.4 81.8.2 89.1.4 90.24.2 114.1.5 115.1.3 116.71.1 188.2.1 194.2.1", "0.71.1 71.1.3 72.1.4 73.6.2 79.1.4 80.35.2 115.1.5 116.1.3 117.70.1", "0.71.1 71.2.3 73.1.5 74.41.2 115.1.5 116.1.3 117.69.1", "0.73.1 73.1.3 74.1.4 75.40.2 115.1.5 116.1.3 117.69.1", "0.74.1 74.1.3 75.1.4 76.40.2 116.1.5 117.1.3 118.68.1 187.1.1 192.2.1", "0.74.1 74.2.3 76.41.2 117.1.4 118.3.3 121.60.1 182.1.1 187.1.1", "0.76.1 76.1.3 77.1.4 78.1.5 79.39.2 118.2.4 120.1.3 121.59.1 182.1.1", "0.76.1 76.1.3 77.1.4 78.1.3 79.42.2 121.2.3 123.51.1 175.4.1", "0.76.1 76.2.3 78.1.1 79.1.3 80.1.4 81.40.2 121.2.4 123.6.3 129.7.1 137.34.1 175.4.1", "0.79.1 79.1.3 80.1.4 81.42.2 123.6.4 129.1.3 130.6.1 140.27.1 168.1.1 175.1.1 177.2.1", "0.78.1 78.1.3 79.1.4 80.47.2 127.2.5 129.1.3 130.1.1 140.6.1 147.17.1", "0.78.1 78.1.3 79.1.4 80.47.2 127.3.3 147.12.1", "0.78.1 78.1.3 79.1.4 80.45.2 125.1.5 126.1.3 147.10.1", "0.78.1 78.1.3 79.1.4 80.45.2 125.1.5 126.1.3 146.11.1", "0.79.1 79.1.3 80.1.4 81.9.2 90.2.5 92.30.2 122.1.5 123.1.2 124.1.5 125.1.3 127.2.3 140.2.1 146.10.1", "0.80.1 80.1.3 81.1.4 82.1.5 83.5.2 88.2.5 90.2.3 92.1.5 93.28.2 121.1.5 122.1.3 123.1.2 124.1.5 125.1.3 127.2.3 146.11.1", "0.81.1 81.2.3 83.3.5 86.2.2 88.2.3 90.2.1 92.1.3 93.1.4 94.1.5 95.24.2 119.2.5 121.1.3 123.3.3 146.8.1 155.2.1", "0.83.1 83.3.3 86.1.5 87.1.3 88.5.1 93.2.3 95.22.2 117.2.5 119.2.3 123.1.3 147.8.1", "0.86.1 86.2.3 88.7.1 95.1.3 96.1.4 97.19.2 116.1.5 117.2.3 147.8.1", "0.94.1 94.1.3 95.1.4 96.19.2 115.1.5 116.1.3 148.8.1", "0.93.1 93.3.3 96.18.2 114.1.5 115.1.3 148.8.1", "0.96.1 96.1.3 97.1.4 98.1.5 99.15.2 114.1.5 115.1.3 148.7.1", "0.96.1 96.3.3 99.14.2 113.1.5 114.2.3 149.5.1", "0.96.1 96.1.3 97.2.1 99.1.3 100.1.4 101.11.2 112.1.5 113.1.3 155.2.1", "0.99.1 99.1.3 100.1.4 101.9.2 110.2.5 112.1.3 146.2.1 151.9.1", "0.97.1 97.2.3 99.11.2 110.2.3 142.2.1 145.15.1", "0.97.1 97.1.3 98.1.4 99.9.2 108.1.5 109.1.3 141.19.1", "0.92.1 92.1.3 93.3.1 96.1.3 97.1.4 98.10.2 108.1.5 109.1.3 141.20.1", "0.89.1 89.3.3 92.1.4 93.3.3 96.1.4 97.10.2 107.1.5 108.1.3 140.21.1", "0.90.1 90.1.3 91.1.4 92.1.2 93.3.4 96.11.2 107.1.5 108.1.3 139.21.1", "0.89.1 89.1.3 90.1.4 91.16.2 107.1.5 108.1.3 137.22.1", "0.88.1 88.1.3 89.1.4 90.1.5 91.16.2 107.1.5 108.1.3 136.21.1", "0.88.1 88.3.3 91.1.5 92.15.2 107.1.5 108.1.3 136.21.1", "0.91.1 91.1.3 92.1.4 93.1.5 94.12.2 106.1.5 107.1.3 136.21.1", "0.92.1 92.2.3 94.1.5 95.11.2 106.1.5 107.1.3 136.20.1", "0.94.1 94.1.3 95.1.4 96.1.5 97.8.2 105.1.5 106.1.3 136.20.1", "0.95.1 95.2.3 97.3.5 100.6.2 106.1.5 107.1.3 136.20.1", "0.97.1 97.3.3 100.1.5 101.5.2 106.1.5 107.1.3 136.20.1", "0.100.1 100.1.3 101.1.4 102.5.2 107.1.5 108.1.3 136.19.1", "0.101.1 101.1.3 102.1.4 103.4.2 107.1.5 108.1.3 136.16.1", "0.100.1 100.1.3 101.1.4 102.6.2 108.1.5 109.1.3 137.14.1", "0.101.1 101.1.3 102.1.4 103.6.2 109.1.4 110.1.3 139.12.1", "0.102.1 102.1.3 103.1.4 104.1.5 105.5.2 110.1.4 111.2.3 141.1.1 144.4.1", "0.102.1 102.3.3 105.6.2 111.2.4 113.2.3 144.3.1", "0.105.1 105.1.3 106.1.4 107.6.2 113.1.4 114.1.3", "0.105.1 105.1.3 106.1.4 107.7.2 114.1.5 115.1.3", "0.105.1 105.1.3 106.1.4 107.6.2 113.1.5 114.1.3", "0.106.1 106.1.3 107.1.4 108.5.2 113.1.5 114.1.3", "0.107.1 107.1.3 108.1.4 109.5.2 114.1.5 115.1.3", "0.108.1 108.1.3 109.1.4 110.5.2 115.1.4 116.1.3", "0.109.1 109.1.3 110.1.4 111.4.2 115.1.5 116.1.3", "0.110.1 110.1.3 111.1.4 112.1.5 113.3.2 116.1.5 117.1.3", "0.111.1 111.2.3 113.4.2 117.1.4 118.2.3", "0.19.1 20.93.1 113.1.3 114.1.4 115.3.2 118.2.4 120.1.3", "0.20.1 21.92.1 113.1.3 114.1.4 115.5.2 120.1.4 121.1.3", "0.19.1 21.93.1 114.1.3 115.1.4 116.5.2 121.1.4 122.1.3 173.1.1", "0.19.1 22.93.1 115.1.3 116.1.4 117.4.2 121.1.5 122.1.3 173.1.1", "0.19.1 22.93.1 115.1.3 116.1.4 117.6.2 123.2.3", "0.18.1 22.93.1 115.1.3 116.1.4 117.6.2 123.2.4 125.1.3 177.1.1", "0.17.1 23.93.1 116.1.3 117.1.4 118.7.2 125.1.4 126.2.3 165.2.1", "0.16.1 23.93.1 116.2.3 118.1.5 119.7.2 126.1.4 127.1.3", "0.13.1 24.94.1 118.1.3 119.1.4 120.1.5 121.7.2 128.3.3", "0.11.1 24.95.1 119.2.3 121.1.5 122.6.2 128.3.4 131.2.3", "0.9.1 25.96.1 121.1.3 122.1.4 123.8.2 131.2.4 133.1.3", "0.7.1 25.97.1 122.1.3 123.1.4 124.8.2 132.1.5 133.1.3 167.1.1", "0.7.1 26.97.1 123.1.3 124.1.4 125.7.2 132.1.5 133.1.3", "0.6.1 27.94.1 121.2.3 123.10.2 133.1.5 134.1.3", "0.5.1 27.94.1 121.1.3 122.1.4 123.10.2 133.1.5 134.1.3 161.2.1", "27.95.1 122.1.3 123.1.4 124.10.2 134.1.5 135.1.3", "26.97.1 123.1.3 124.1.4 125.10.2 135.1.4 136.1.3", "27.96.1 123.2.3 125.1.5 126.10.2 136.1.4 137.2.3", "27.98.1 125.1.3 126.1.4 127.10.2 137.1.4 138.1.3", "27.99.1 126.1.3 127.1.4 128.10.2 138.1.5 139.1.3", "28.97.1 125.1.3 126.1.4 127.11.2 138.1.5 139.1.3", "27.97.1 124.1.3 125.1.4 126.12.2 138.1.5 139.1.3", "28.96.1 124.1.3 125.1.4 126.12.2 138.1.5 139.1.3", "27.97.1 124.1.3 125.1.4 126.13.2 139.1.5 140.1.3", "28.96.1 124.1.3 125.1.4 126.13.2 139.1.5 140.1.3", "28.97.1 125.1.3 126.1.4 127.12.2 139.1.5 140.1.3", "29.95.1 124.1.3 125.1.4 126.13.2 139.1.5 140.1.3", "29.94.1 123.1.3 124.1.4 125.15.2 140.1.5 141.1.3", "29.94.1 123.1.3 124.1.4 125.15.2 140.1.5 141.1.3", "30.93.1 123.1.3 124.1.4 125.16.2 141.1.5 142.1.3", "30.93.1 123.1.3 124.1.4 125.16.2 141.1.5 142.1.3", "30.93.1 123.1.3 124.1.4 125.16.2 141.1.5 142.1.3", "30.93.1 123.1.3 124.1.4 125.16.2 141.1.5 142.1.3", "29.1.1 31.93.1 124.1.3 125.1.4 126.16.2 142.1.5 143.1.3", "29.95.1 124.1.3 125.1.4 126.16.2 142.1.5 143.1.3", "31.94.1 125.1.3 126.1.4 127.14.2 141.1.5 142.1.3", "31.1.1 33.92.1 125.1.3 126.1.4 127.15.2 142.1.5 143.1.3", "34.21.1 57.69.1 126.1.3 127.1.4 128.14.2 142.1.5 143.1.3", "34.17.1 59.67.1 126.1.3 127.1.4 128.14.2 142.1.5 143.1.3", "32.1.1 34.16.1 59.66.1 125.1.3 126.1.4 127.15.2 142.1.5 143.1.3", "32.1.1 35.16.1 58.67.1 125.1.3 126.1.4 127.15.2 142.1.5 143.1.3", "32.2.1 35.17.1 58.66.1 124.1.3 125.1.4 126.16.2 142.1.5 143.1.3", "32.2.1 35.16.1 58.66.1 124.1.3 125.1.4 126.17.2 143.1.5 144.1.3", "28.1.1 36.15.1 59.65.1 124.1.3 125.1.4 126.17.2 143.1.5 144.1.3", "28.1.1 36.14.1 58.67.1 125.1.3 126.1.4 127.15.2 142.1.5 143.1.3", "33.2.1 36.14.1 58.9.1 68.57.1 125.1.3 126.1.4 127.16.2 143.1.5 144.1.3", "28.1.1 32.3.1 36.14.1 59.1.1 64.1.1 68.57.1 125.1.3 126.1.4 127.16.2 143.1.5 144.1.3", "30.20.1 70.55.1 125.1.3 126.1.4 127.15.2 142.1.5 143.1.3", "29.3.1 33.1.1 36.15.1 71.51.1 122.3.3 125.17.2 142.1.5 143.1.3", "29.3.1 35.16.1 72.48.1 120.2.3 122.3.4 125.17.2 142.1.5 143.1.3", "30.2.1 34.17.1 72.48.1 120.1.3 121.1.4 122.20.2 142.1.5 143.1.3", "34.16.1 72.4.1 77.40.1 117.3.3 120.21.2 141.1.5 142.1.3", "26.1.1 32.1.1 34.15.1 72.3.1 77.36.1 113.4.3 117.3.4 120.21.2 141.1.5 142.1.3", "24.1.1 26.1.1 29.2.1 32.1.1 34.15.1 77.37.1 114.1.3 115.2.4 117.24.2 141.1.5 142.1.3", "24.1.1 30.1.1 32.17.1 75.1.1 78.31.1 109.5.3 114.27.2 141.1.5 142.1.3", "30.1.1 32.15.1 75.2.1 79.28.1 107.2.3 109.5.4 114.27.2 141.1.5 142.1.3", "31.2.1 34.2.1 37.10.1 75.1.1 79.28.1 107.1.3 108.1.4 109.31.2 140.1.5 141.1.3", "31.2.1 37.10.1 79.29.1 108.1.3 109.1.4 110.28.2 138.2.5 140.1.3", "36.10.1 79.29.1 108.1.3 109.1.4 110.28.2 138.3.3", "32.2.1 37.9.1 79.29.1 108.1.3 109.1.4 110.25.2 135.2.5 137.1.3", "36.10.1 80.29.1 109.1.3 110.1.4 111.23.2 134.1.5 135.3.3", "34.12.1 80.26.1 106.2.3 108.2.1 110.1.3 111.1.4 112.19.2 131.3.5 134.1.3", "28.5.1 34.12.1 80.5.1 86.14.1 100.2.3 102.1.1 103.3.3 106.2.4 108.1.3 109.2.1 111.1.3 112.1.4 113.18.2 131.3.3", "28.5.1 34.12.1 81.4.1 86.14.1 100.1.3 101.1.4 102.1.3 103.3.4 106.2.2 108.1.4 109.2.3 111.18.2 129.1.5 130.1.3", "32.1.1 34.10.1 81.3.1 85.15.1 100.1.3 101.2.4 103.6.2 109.2.4 111.16.2 127.3.5 130.1.3", "32.1.1 34.10.1 82.2.1 85.14.1 99.1.3 100.1.4 101.24.2 125.2.5 127.3.3", "31.2.1 34.9.1 82.2.1 85.10.1 95.4.3 99.1.4 100.23.2 123.2.5 125.2.3 139.1.3", "28.2.1 31.2.1 34.9.1 86.3.1 89.2.3 92.2.1 94.1.3 95.4.4 99.19.2 118.5.5 123.2.3", "35.8.1 88.1.3 89.1.4 90.1.3 94.1.3 95.1.4 96.1.2 97.1.5 98.20.2 118.5.3", "34.9.1 89.2.3 95.1.3 96.1.4 97.1.3 98.1.5 99.17.2 116.1.5 117.1.3", "31.2.1 34.8.1 89.2.3 96.1.3 98.1.3 99.1.4 100.16.2 116.1.5 117.1.3", "31.2.1 35.7.1 89.2.3 99.1.3 100.1.4 101.15.2 116.1.5 117.1.3", "31.2.1 35.7.1 100.1.3 101.1.4 102.13.2 115.1.5 116.1.3", "30.2.1 35.7.1 49.1.1 98.2.3 100.15.2 115.1.5 116.1.3", "30.1.1 33.9.1 49.2.1 98.1.3 99.1.4 100.14.2 114.1.5 115.1.3", "34.8.1 46.1.1 50.1.1 98.1.3 99.1.4 100.13.2 113.2.5 115.1.3", "34.9.1 46.2.1 49.2.1 98.1.3 99.1.4 100.12.2 112.1.5 113.3.3", "28.2.1 34.9.1 49.2.1 98.1.3 99.1.4 100.9.2 109.3.5 112.1.3", "28.1.1 33.11.1 46.3.1 98.1.3 99.1.4 100.6.2 106.3.5 109.3.3", "33.16.1 98.1.3 99.1.4 100.5.2 105.1.5 106.3.3", "32.18.1 98.1.3 99.1.4 100.4.2 104.1.5 105.1.3", "32.18.1 98.1.3 99.1.4 100.3.2 103.1.5 104.1.3", "32.18.1 98.1.3 99.1.4 100.3.2 103.1.5 104.1.3", "32.18.1 97.1.3 98.1.4 99.3.2 102.1.5 103.1.3", "32.18.1 97.1.3 98.1.4 99.3.5 102.1.3 115.2.3", "32.18.1 97.1.3 98.1.4 99.3.3 115.2.3", "31.21.1 97.2.3", "32.21.1", "32.21.1", "32.3.1 36.17.1", "32.22.1", "32.22.1", "32.5.1 39.15.1", "32.3.1 40.14.1", "32.2.1 40.14.1"];
const VN_PROJ = { x0: 70, y0: 22, lon0: 102, lat0: 23.5, sc: 10.0 };
const vnXY = (lon, lat) => [Math.round(VN_PROJ.x0 + (lon - VN_PROJ.lon0) * VN_PROJ.sc), Math.round(VN_PROJ.y0 + (VN_PROJ.lat0 - lat) * VN_PROJ.sc)];
// Đảo vẽ thêm cho rõ (toạ độ thật, kinh độ / vĩ độ): Hoàng Sa, Trường Sa, Phú Quốc, Côn Đảo — cùng màu đất Việt Nam
const HOANG_SA = [[111.6, 16.5], [112.3, 16.8], [112.7, 16.2], [111.9, 15.9], [112.0, 16.3], [111.2, 15.8]];
const TRUONG_SA = [[114.3, 10.4], [114.5, 11.0], [112.9, 8.6], [113.8, 9.9], [115.0, 9.5], [114.2, 8.9], [112.3, 9.0], [116.0, 10.2], [113.2, 10.0]];
/* Nền ẩm thực (tranh pixel mặc định): bản đồ Việt Nam đúng tỉ lệ (Natural Earth) có Hoàng Sa, Trường Sa; quanh là biểu tượng món ăn */
function drawFoodMapFallback(p, t) {
  const { R, disc } = p;
  p.sky(0, H, '#123a5e', '#1f5a80');
  for (let y = 6; y < H; y += 9) { const off = reduceMotion ? 0 : Math.round(Math.sin(t / 900 + y) * 4); for (let x = ((y * 13) % 29) - 29 + off; x < W; x += 29) R(x, y, 6, 1, '#2f74a0'); }
  const COL = [null, '#30485a', '#3f8f4e', '#1f5e3a', '#7fd08a', '#2f7340'];
  VN_MAP.forEach((row, y) => { if (!row) return; row.split(' ').forEach(r => { const [x, n, c] = r.split('.').map(Number); R(x, y, n, 1, COL[c]); }); });
  // láng giềng: chấm mờ cho có chất liệu 16-bit
  p.g.fillStyle = '#2a4152'; VN_MAP.forEach((row, y) => { if (!row || y % 2) return; row.split(' ').forEach(r => { const [x, n, c] = r.split('.').map(Number); if (c === 1) for (let i = x + (y % 4 ? 0 : 2); i < x + n; i += 4) p.g.fillRect(i, y, 1, 1); }); });
  const isl = ([lon, lat], i) => { const [x, y] = vnXY(lon, lat); R(x, y, 2, 2, '#3f8f4e'); R(x, y, 1, 1, '#7fd08a'); if (!reduceMotion && Math.sin(t / 500 + i) > 0.92) R(x - 1, y - 1, 4, 4, 'rgba(255,255,255,.35)'); };
  HOANG_SA.forEach(isl); TRUONG_SA.forEach(isl);
  [[103.95, 10.3], [103.97, 10.1]].forEach(([lon, lat]) => { const [x, y] = vnXY(lon, lat); R(x - 1, y, 3, 2, '#3f8f4e'); }); // Phú Quốc
  { const [x, y] = vnXY(106.6, 8.7); R(x, y, 2, 2, '#3f8f4e'); }                                                            // Côn Đảo
  // Hà Nội (sao đỏ), TP.HCM (chấm vàng)
  { const [x, y] = vnXY(105.85, 21.03); R(x - 1, y, 3, 1, '#ff3b3b'); R(x, y - 1, 1, 3, '#ff3b3b'); }
  { const [x, y] = vnXY(106.7, 10.8); R(x - 1, y - 1, 3, 3, '#ffd23f'); }
  // biểu tượng món ăn quanh bản đồ (nhún nhẹ)
  const b = i => reduceMotion ? 0 : Math.round(Math.sin(t / 400 + i) * 2);
  if (SPR.pho && SPR.rice && SPR.nem && SPR.chung && SPR.che && SPR.cup) { // món ăn vẽ đẹp quanh bản đồ, nhún nhẹ + toả sáng
    [[SPR.pho, 38, 66, 30, 0], [SPR.rice, 280, 56, 30, 1], [SPR.nem, 34, 128, 34, 2], [SPR.chung, 290, 118, 28, 3], [SPR.che, 44, 172, 34, 4], [SPR.cup, 276, 172, 34, 5]].forEach(([im, x, by, h, i]) => {
      glow(p.g, x, by - h / 2, h * 0.9, 'rgba(255,240,180,A)', 0.16 + (reduceMotion ? 0 : Math.sin(t / 500 + i) * 0.05));
      sprite(p.g, im, x, by + b(i), h);
    });
    softSteam(p.g, 38, 44, 18, 6, t, 0.9, 20); softSteam(p.g, 280, 142, 14, 5, t, 0.8, 18);
    return;
  }
  disc(36, 58 + b(0), 16, 7, '#ffffff'); disc(36, 56 + b(0), 13, 4, '#e9a23b'); R(28, 53 + b(0), 16, 1, '#fff3d6'); R(46, 44 + b(0), 2, 12, '#8a5a2b'); R(49, 44 + b(0), 2, 12, '#8a5a2b'); // tô phở
  disc(278, 46 + b(1), 14, 6, '#ffffff'); disc(278, 41 + b(1), 11, 6, '#f8f6ee'); for (let i = 0; i < 6; i++) R(272 + i * 2, 38 + b(1) + (i % 2), 1, 1, '#e0dccf'); // bát cơm
  for (let i = 0; i < 3; i++) { R(14 + i * 10, 104 + b(2), 8, 18, '#d9902b'); R(14 + i * 10, 104 + b(2), 8, 2, '#f2c26a'); }                       // nem rán
  R(278, 92 + b(3), 26, 26, '#3f8f4e'); R(278, 92 + b(3), 26, 2, '#58b368'); R(290, 92 + b(3), 2, 26, '#e9d6a8'); R(278, 104 + b(3), 26, 2, '#e9d6a8'); // bánh chưng
  R(40, 146 + b(4), 12, 18, '#e6f3ff'); R(41, 154 + b(4), 10, 9, '#b5651d'); R(41, 150 + b(4), 10, 4, '#f6ecd0'); R(43, 148 + b(4), 6, 2, '#58b368');   // ly chè
  R(262, 146 + b(5), 18, 18, '#e63946'); R(262, 150 + b(5), 18, 4, '#ffd23f'); R(261, 145 + b(5), 20, 2, '#ffffff');                                   // ly mì gói
}
function foodMap(p, t, imgs) {
  if (imgs.foodMapBg) cover(p.g, imgs.foodMapBg, 0, 0, W, H);
  else drawFoodMapFallback(p, t);
  twinkle(p, t);
}
/* Cảnh kỷ lục gạo (ảnh Gemini): đồng lúa chín, bến sông chất bao gạo, tàu container */
function riceField(p, t) {
  const g = p.g; cover(g, BG.field, 0, 0, W, H);
  g.fillStyle = 'rgba(5,10,25,.28)'; g.fillRect(0, 0, W, H);
  glow(g, 188, 69, 70, 'rgba(255,210,130,A)', 0.3 + (reduceMotion ? 0 : Math.sin(t / 900) * 0.05));     // nắng chiều
  if (!reduceMotion) { // gió lướt qua đồng lúa
    const x = ((t / 22) % 420) - 100;
    g.save(); g.beginPath(); g.rect(0, 88, 212, 66); g.clip(); g.globalCompositeOperation = 'lighter';
    const gr = g.createLinearGradient(x - 40, 0, x + 40, 0); gr.addColorStop(0, 'rgba(255,230,150,0)'); gr.addColorStop(0.5, 'rgba(255,230,150,0.16)'); gr.addColorStop(1, 'rgba(255,230,150,0)');
    g.fillStyle = gr; g.fillRect(x - 40, 88, 80, 66); g.restore();
  }
  g.globalAlpha = 0.45;
  for (let y = 83; y < 96; y += 3) { const off = reduceMotion ? 0 : Math.sin(t / 600 + y) * 5; for (let x = 166 + ((y * 13) % 23) + off; x < W - 4; x += 23) p.R(x, y, 5, 1, '#ffe8c0'); }
  g.globalAlpha = 1;
  if (!reduceMotion) for (let i = 0; i < 4; i++) { // chim bay về tổ
    const x = ((t / (50 + i * 8) + i * 80) % 380) - 30, y = 24 + i * 5 + Math.sin(t / 700 + i) * 3, f = Math.sin(t / 110 + i * 2) > 0 ? 1 : 0;
    p.R(x - 2, y - f, 2, 1, '#3a2a30'); p.R(x, y, 1, 1, '#3a2a30'); p.R(x + 1, y - f, 2, 1, '#3a2a30');
  }
}
/* Chợ đêm ẩm thực (ảnh Gemini): đèn lồng, dây đèn, nồi nước dùng bốc khói; dim = độ tối phủ lên */
const MK_LAMPS = [[16, 47], [74, 56], [94, 67], [128, 76], [223, 64], [255, 49], [203, 75]];
function market(p, t, dim) {
  const g = p.g; cover(g, BG.market, 0, 0, W, H);
  MK_LAMPS.forEach(([x, y], i) => glow(g, x, y, 12 + (reduceMotion ? 0 : Math.sin(t / 300 + i * 1.7)) * 2, 'rgba(255,120,70,A)', 0.3));
  for (let i = 0; i < 12; i++) { // dây đèn nhấp nháy
    const x = 95 + i * 13, y = 40 - i * 2.2 + Math.sin(i * 0.9) * 3, on = reduceMotion ? 0.6 : (Math.sin(t / 250 + i * 1.3) + 1) / 2;
    glow(g, x, y, 5, 'rgba(255,236,160,A)', 0.25 + on * 0.35);
  }
  softSteam(g, 30, 108, 16, 7, t, 0.9, 30); softSteam(g, 240, 96, 12, 6, t + 500, 0.8, 26);
  if (dim) { g.fillStyle = `rgba(5,10,25,${dim})`; g.fillRect(0, 0, W, H); }
}
/* Cúp kỷ lục + bao gạo + ly mì gói (tranh pixel mặc định) */
function drawRecordFallback(p, x, y, t) {
  const { R, disc } = p;
  // cúp vàng
  R(x - 6, y - 8, 12, 8, '#8a5a2b'); R(x - 9, y - 2, 18, 3, '#6b4a2a'); R(x - 2, y - 16, 4, 8, '#e0a800');
  disc(x, y - 26, 13, 11, '#f4c430'); R(x - 13, y - 37, 26, 6, '#f4c430'); disc(x, y - 30, 8, 6, '#ffe27a');
  R(x - 19, y - 34, 6, 3, '#f4c430'); R(x - 19, y - 34, 3, 10, '#f4c430'); R(x + 13, y - 34, 6, 3, '#f4c430'); R(x + 16, y - 34, 3, 10, '#f4c430');
  R(x - 3, y - 31, 6, 7, '#c8102e'); R(x - 1, y - 30, 2, 5, '#ffffff');
  if (!reduceMotion && (t % 1600) < 200) R(x - 8, y - 34, 2, 6, '#ffffff');
  // bao gạo
  R(x - 46, y - 22, 20, 22, '#f6ecd0'); R(x - 46, y - 22, 20, 3, '#c9a86a'); R(x - 42, y - 14, 12, 6, '#3f8f4e'); R(x - 40, y - 12, 8, 2, '#ffd23f');
  // ly mì gói
  R(x + 28, y - 20, 18, 20, '#e63946'); R(x + 28, y - 15, 18, 5, '#ffd23f'); R(x + 27, y - 21, 20, 2, '#ffffff');
  if (!reduceMotion) for (let i = 0; i < 3; i++) { const life = ((t / 1200) + i / 3) % 1; p.g.globalAlpha = 0.7 * (1 - life); R(x + 32 + i * 4, y - 24 - life * 14, 2, 3, '#ffffff'); p.g.globalAlpha = 1; }
}
function record(p, imgs, x, y, t) {
  if (imgs.recordSprite) contain(p.g, imgs.recordSprite, x, y, 110, 56);
  else drawRecordFallback(p, x, y, t);
}
/* Biểu đồ mì gói: Japan cố định, Viet Nam vượt lên (k = 0..1) */
function noodleChart(p, k, t) {
  const { R } = p, base = 160, x0 = 196;
  R(x0 - 6, 70, 1, base - 70, '#ffffff'); R(x0 - 6, base, 116, 1, '#ffffff');
  const jp = 58, vn = Math.round(8 + k * 66);
  R(x0 + 6, base - jp, 30, jp, '#d9d9d9'); R(x0 + 6, base - jp, 30, 3, '#ffffff'); R(x0 + 17, base - jp + 6, 8, 8, '#ffffff'); p.disc(x0 + 21, base - jp + 10, 2, 2, '#c8102e'); // cờ Nhật
  R(x0 + 56, base - vn, 30, vn, '#e63946'); R(x0 + 56, base - vn, 30, 3, '#ff8a8a');
  if (vn > 14) { R(x0 + 64, base - vn + 5, 14, 10, '#da251d'); R(x0 + 70, base - vn + 8, 2, 4, '#ffd23f'); R(x0 + 68, base - vn + 9, 6, 2, '#ffd23f'); } // cờ Việt Nam
  if (k >= 1 && !reduceMotion) for (let i = 0; i < 8; i++) { const life = ((t / 900) + i / 8) % 1; p.g.globalAlpha = 1 - life; R(x0 + 56 + hash(i, 4) * 30, base - vn - life * 20, 2, 2, '#ffd23f'); p.g.globalAlpha = 1; }
}
/* Đĩa nem rán (tranh pixel mặc định) */
function drawNemFallback(p, x, y, t) {
  const { R, disc } = p;
  disc(x, y, 30, 11, '#ffffff'); disc(x, y - 1, 26, 8, '#eef2f5');
  for (let i = 0; i < 5; i++) { const nx = x - 20 + i * 8; R(nx, y - 8 + (i % 2), 6, 14, '#cf7f22'); R(nx, y - 8 + (i % 2), 6, 2, '#f2c26a'); R(nx + 1, y - 4, 1, 6, '#a85f12'); }
  R(x + 18, y - 6, 6, 3, '#58b368'); R(x + 20, y - 9, 3, 3, '#3f8f4e'); disc(x - 24, y + 2, 4, 2, '#f4a261');
  if (!reduceMotion) for (let i = 0; i < 3; i++) { const life = ((t / 1300) + i / 3) % 1; p.g.globalAlpha = 0.6 * (1 - life); R(x - 8 + i * 8, y - 14 - life * 14, 2, 3, '#ffffff'); p.g.globalAlpha = 1; }
}
function nemRan(p, imgs, x, y, t) {
  if (imgs.nemRanSprite) contain(p.g, imgs.nemRanSprite, x, y + 12, 70, 40);
  else drawNemFallback(p, x, y, t);
}
/* Chè & bánh chưng (tranh pixel mặc định) */
function drawSweetFallback(p, x, y, t) {
  const { R } = p;
  // bánh chưng
  R(x - 30, y - 26, 28, 26, '#2f7a3a'); R(x - 30, y - 26, 28, 3, '#58b368'); R(x - 17, y - 26, 2, 26, '#e9d6a8'); R(x - 30, y - 14, 28, 2, '#e9d6a8');
  // bánh gai (đen, gói lá chuối)
  R(x - 2, y - 14, 16, 14, '#6b8f3a'); R(x, y - 12, 12, 10, '#2b2420'); R(x + 5, y - 14, 2, 14, '#c9b27a');
  // ly chè ba màu
  R(x + 18, y - 30, 16, 30, '#e6f3ff'); R(x + 19, y - 10, 14, 9, '#58b368'); R(x + 19, y - 19, 14, 9, '#f2c94c'); R(x + 19, y - 26, 14, 7, '#c8102e');
  R(x + 19, y - 29, 14, 3, '#ffffff'); R(x + 30, y - 38, 2, 10, '#ff8fb3');
}
function sweetCake(p, imgs, x, y, t) {
  if (imgs.sweetCakeSprite) contain(p.g, imgs.sweetCakeSprite, x, y, 76, 44);
  else drawSweetFallback(p, x, y, t);
}
/* Rương báu mở dần */
function chest(p, x, y, k, t) {
  const { R } = p, lift = Math.round(k * 10);
  R(x - 22, y - 16, 44, 16, '#8a5a2b'); R(x - 22, y - 16, 44, 2, '#b07a42'); R(x - 22, y - 9, 44, 2, '#f4c430'); R(x - 3, y - 14, 6, 6, '#f4c430');
  R(x - 22, y - 26 - lift, 44, 10, '#9c6634'); R(x - 22, y - 26 - lift, 44, 2, '#c48a4a'); R(x - 22, y - 18 - lift, 44, 2, '#f4c430');
  if (k > 0) { p.g.globalAlpha = Math.min(1, k) * 0.6; for (let i = 0; i < 6; i++) p.line(x, y - 16, x - 30 + i * 12, y - 60 - (i % 2) * 10, '#fff27a'); p.g.globalAlpha = 1; }
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  title: { who: 'Vietnamese Food Facts', v: 'v1', en: 'Some [interesting facts] about [Vietnamese food]!', vi: 'Vài [sự thật thú vị] về [ẩm thực Việt Nam]!' },
  rank: { who: 'Kỷ lục 1 · Gạo', v: 'v2', en: 'Viet Nam is the [second largest] [rice exporter] in the world. What rank is it?', vi: 'Việt Nam là [nước xuất khẩu gạo] [lớn thứ hai] thế giới. Hạng mấy nhỉ?' },
  rankNo: { who: 'Kỷ lục 1 · Gạo', v: 'v3', en: 'Not the first! [India] is number one.', vi: 'Không phải hạng nhất! [Ấn Độ] mới đứng đầu.' },
  rankOk: { who: 'Kỷ lục 2 · Mì gói', v: 'v4', en: 'Correct! Only smaller than India. And people in Viet Nam eat the largest [quantity] of [instant noodles] in Asia, even more than people in Japan!',
    vi: 'Đúng rồi! Chỉ sau Ấn Độ. Và người Việt ăn [số lượng] [mì ăn liền] nhiều nhất châu Á, còn nhiều hơn cả người Nhật!' },
  unlock: { who: 'Kho tàng món ngon', v: 'v5', en: 'Viet Nam has many kinds of [noodles]: pho, bun, mien, and banh da. Hold to unlock the food treasure!',
    vi: 'Việt Nam có nhiều loại [sợi]: phở, bún, miến và bánh đa. Giữ nút để mở kho tàng món ngon!', say: 'Viet Nam has many kinds of noodles, such as pho, bun, mien, and banh da. Hold to unlock the food treasure!' },
  unlockDone: { who: 'Kho tàng món ngon', v: 'v6', en: 'More than 100 kinds of [che (sweet soup)], and nearly 200 kinds of [cakes], like banh chung and banh gai!',
    vi: 'Hơn 100 loại [chè], và gần 200 loại [bánh], như bánh chưng và bánh gai!', say: 'More than 100 kinds of che, and nearly 200 kinds of cakes, like banh chung and banh gai!' },
  nem: { who: 'Nem rán', v: 'v7', en: '[Nem ran (spring roll)] is the most popular dish in Viet Nam. It is mostly served at a [family gathering] or an [anniversary party].',
    vi: '[Nem rán (chả giò)] là món phổ biến nhất ở Việt Nam. Món này thường dọn trong [buổi họp mặt gia đình] hoặc [tiệc kỷ niệm].',
    say: 'Nem ran is the most popular dish in Viet Nam. It is mostly served at a family gathering or an anniversary party.' },
  finish: { who: 'Bảng kỷ lục', v: 'v8', en: "Four amazing food [records]! Let's read the facts.", vi: 'Bốn [kỷ lục] ẩm thực tuyệt vời! Cùng đọc bài nhé.' }
};
const NOODLES = [{ en: 'pho', vi: 'phở' }, { en: 'bun (vermicelli)', vi: 'bún' }, { en: 'mien (glass noodles)', vi: 'miến' }, { en: 'banh da (rice noodles)', vi: 'bánh đa' }];
const RECORDS = [
  { n: '#2', en: 'rice exporter in the world', vi: 'xuất khẩu gạo thế giới' },
  { n: '#1', en: 'instant noodles in Asia', vi: 'ăn mì ăn liền ở châu Á' },
  { n: '100+', en: 'more than 100 kinds of che (sweet soup)', vi: 'hơn 100 loại chè' },
  { n: '200', en: 'nearly 200 kinds of cakes', vi: 'gần 200 loại bánh' }
];
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', rank: null, shake: 0, chart: 0, unlock: 0, holding: false, doneT: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.title);
  const [rank, setRank] = useState(null);
  const [chartDone, setChartDone] = useState(false);
  const [pct, setPct] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [nemCard, setNemCard] = useState(false);

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const say = useCallback(s => { if (Nghe.cho(() => say(s))) return; Nghe.moi(started, () => say(s)); setSub(s); if (started.current) Sound.voice(s.v, s.say || plainText(s.en)); }, []);
  const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []);
  useEffect(() => {
    const g = G.current;
    if (scene === 'title') say(SUBS.title);
    if (scene === 'rank') { g.rank = null; g.chart = 0; setRank(null); setChartDone(false); say(SUBS.rank); }
    if (scene === 'treasure') { g.unlock = 0; g.holding = false; setPct(0); setUnlocked(false); setNemCard(false); say(SUBS.unlock); }
    if (scene === 'finish') { say(SUBS.finish); saveProgress({ story: 1 }); }
  }, [scene, say]);
  useEffect(() => () => { Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(KX, 0, 0, KX, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, tick = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.imageSmoothingEnabled = false;
      // ---- Cập nhật ----
      if (g.scene === 'rank' && g.rank === '2nd' && g.chart < 1) {
        g.chart = Math.min(1, g.chart + dt / 2200);
        tick += dt; if (tick > 120) { tick = 0; Sound.play('count'); }
        if (g.chart >= 1) { Sound.play('done'); setChartDone(true); }
      }
      if (g.scene === 'treasure' && g.holding && g.unlock < 1) {
        g.unlock = Math.min(1, g.unlock + dt / 5000);
        tick += dt; if (tick > 90) { tick = 0; Sound.play('count'); }
        const v = Math.floor(g.unlock * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.unlock);
        if (g.unlock >= 1) {
          g.holding = false; g.doneT = now; Sound.play('unlock'); setTimeout(() => Sound.play('done'), 350); setUnlocked(true); say(SUBS.unlockDone);
          setTimeout(() => { if (G.current.scene === 'treasure') { setNemCard(true); Sound.play('pop'); say(SUBS.nem); } }, 4200);
        }
      }
      // ---- Vẽ ----
      if (g.scene === 'title') foodMap(p, now, I);
      else if (g.scene === 'rank') {
        if (BG.field && !I.foodMapBg) riceField(p, now); else { foodMap(p, now, I); ctx.fillStyle = 'rgba(5,10,25,.6)'; ctx.fillRect(0, 0, W, H); }
        const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
        record(p, I, 86 + sh, 150, now);
        // bục xếp hạng gạo
        if (g.rank === '2nd') {
          p.R(28, 168, 34, 12, '#9aa5b1'); p.R(62, 160, 34, 20, '#f4c430'); p.R(96, 172, 34, 8, '#c48a4a');
        }
        if (g.rank === '2nd') noodleChart(p, g.chart, now);
      } else if (g.scene === 'treasure') {
        const MK = BG.market && !I.foodMapBg;
        if (MK) market(p, now, 0.22); else { foodMap(p, now, I); ctx.fillStyle = 'rgba(5,10,25,.55)'; ctx.fillRect(0, 0, W, H); }
        const k = g.unlock;
        chest(p, 160, MK ? 166 : 176, k, now);
        ctx.globalAlpha = 0.35 + k * 0.65; nemRan(p, I, 66, 150, now); sweetCake(p, I, 258, 160, now); ctx.globalAlpha = 1;
        if (k >= 0.5 && SPR.pho) [SPR.pho, SPR.bun, SPR.mien, SPR.banhda].forEach((im, i) => { // 4 tô sợi bật ra khỏi rương
          const e = Math.min(1, (k - 0.5) / 0.15 - i * 0.25), x = 160 + (i - 1.5) * 34, y = 140 - Math.max(0, e) * 22;
          if (e > 0) { sprite(ctx, im, x, y + (reduceMotion ? 0 : Math.sin(now / 400 + i) * 1.5), 22, Math.min(1, e)); softSteam(ctx, x, y - 20, 10, 3, now + i * 300, 0.7, 14); }
        });
        if (k > 0) glow(ctx, 160, 158, 40 + k * 30, 'rgba(255,220,120,A)', 0.15 + k * 0.25);
        if (k >= 1 && !reduceMotion) for (let i = 0; i < 14; i++) { const life = (((now - g.doneT) / 1400) + i / 14) % 1; ctx.globalAlpha = 1 - life; p.R(160 + Math.cos(i) * life * 90, 150 - life * 80, 2, 2, ['#ffd23f', '#ff8fb3', '#7dffa4'][i % 3]); ctx.globalAlpha = 1; }
      } else if (g.scene === 'finish') { if (BG.market && !I.foodMapBg) market(p, now, 0.5); else { foodMap(p, now, I); ctx.fillStyle = 'rgba(5,10,25,.55)'; ctx.fillRect(0, 0, W, H); } twinkle(p, now, 40); }
      // Chuyển cảnh tan pixel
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

  const pickRank = k => {
    started.current = true; Sound.unlock();
    const g = G.current; if (g.rank === '2nd') return;
    if (k === '1st') { g.shake = performance.now(); setRank('1st'); Sound.play('wrong'); say(SUBS.rankNo); return; }
    g.rank = '2nd'; setRank('2nd'); Sound.play('correct'); say(SUBS.rankOk);
  };
  const holdDown = e => {
    const g = G.current; if (g.unlock >= 1) return; e.preventDefault();
    started.current = true; g.holding = true; Sound.unlock(); Sound.play('count');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const click = fn => () => { started.current = true; Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none';
  const che = Math.round(Math.min(1, pct / 100) * 100), cakes = Math.round(Math.min(1, pct / 100) * 200);
  const card = 'bg-[#fffbe8] text-slate-900 border-4 border-slate-900 shadow-[3px_3px_0_#000] px-2 py-1 font-pixel leading-tight';

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black">
        <canvas ref={cvRef} width={W * KX} height={H * KX} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: kỷ lục ẩm thực Việt Nam" />
        {scene === 'title' && <p className="absolute pointer-events-none font-pixel text-yellow-100 leading-none drop-shadow-[1px_1px_0_#000]" data-hs style={{ left: '57%', top: '42%', fontSize: 'min(2.4vw, 16px)' }}>QĐ. HOÀNG SA</p>}
        {scene === 'title' && <p className="absolute pointer-events-none font-pixel text-yellow-100 leading-none drop-shadow-[1px_1px_0_#000]" data-ts style={{ left: '66%', top: '82%', fontSize: 'min(2.4vw, 16px)' }}>QĐ. TRƯỜNG SA</p>}
        {scene === 'title' && <p className="absolute inset-x-0 top-[4%] text-center font-pixel text-yellow-300 drop-shadow-[3px_3px_0_#000] pointer-events-none leading-none" style={{ fontSize: 'min(7vw, 54px)' }}>VIETNAMESE FOOD FACTS</p>}
        {scene === 'rank' && <p className={`${tag} left-[2%] top-[3%]`} style={{ fontSize: 'min(3vw, 20px)' }}>RICE EXPORTER RANK?</p>}
        {scene === 'rank' && rank === '2nd' && <p className="absolute left-[10%] top-[18%] font-pixel text-yellow-300 drop-shadow-[2px_2px_0_#000] pointer-events-none" data-rank style={{ fontSize: 'min(6vw, 44px)' }}>#2 ✔</p>}
        {scene === 'rank' && rank === '2nd' && <p className="absolute -translate-x-1/2 pointer-events-none font-pixel text-white leading-none" style={{ left: '67.8%', top: '91%', fontSize: 'min(2.6vw, 18px)' }}>JAPAN</p>}
        {scene === 'rank' && rank === '2nd' && <p className="absolute -translate-x-1/2 pointer-events-none font-pixel text-yellow-200 leading-none" style={{ left: '83.4%', top: '91%', fontSize: 'min(2.6vw, 18px)' }}>VIET NAM</p>}
        {scene === 'rank' && rank === '2nd' && <p className={`${tag} left-[60%] top-[10%]`} style={{ fontSize: 'min(3vw, 20px)' }}>INSTANT NOODLES</p>}
        {scene === 'rank' && chartDone && <p className="absolute left-[70%] top-[22%] font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none whitespace-nowrap" data-asia style={{ fontSize: 'min(3.6vw, 26px)' }}>#1 IN ASIA</p>}
        {scene === 'treasure' && <p className="absolute left-1/2 -translate-x-1/2 top-[3%] font-pixel text-white bg-black/60 px-3 pointer-events-none" style={{ fontSize: 'min(6vw, 44px)' }}>{pct}%</p>}
        {scene === 'treasure' && (
          <div className="absolute left-[2%] top-[4%] font-pixel text-white leading-none pointer-events-none" data-counter style={{ fontSize: 'min(3.4vw, 24px)' }}>
            <p className="bg-black/70 px-2 py-0.5"><b className="text-yellow-300">{unlocked ? '>100' : che}</b> kinds of <b className="underline decoration-yellow-300 decoration-2 underline-offset-2">che (sweet soup)</b></p>
            <p className="bg-black/70 px-2 py-0.5 mt-1"><b className="text-yellow-300">{unlocked ? 'nearly 200' : cakes}</b> kinds of <b className="underline decoration-yellow-300 decoration-2 underline-offset-2">cakes</b> <span className="text-[0.8em] text-slate-300">(banh chung, banh gai)</span></p>
          </div>)}
        {scene === 'treasure' && pct >= 50 && (
          <div className={`absolute right-[2%] top-[4%] ${card}`} data-noodles style={{ fontSize: 'min(2.6vw, 18px)' }}>
            <p className="text-red-700">4 KINDS OF NOODLES</p>
            {NOODLES.map(n => <p key={n.en}><b lang="en">{n.en}</b> · <b className="underline decoration-2 underline-offset-2">{n.vi}</b></p>)}
          </div>)}
        {scene === 'treasure' && nemCard && (
          <div className={`absolute left-[2%] bottom-[4%] ${card}`} data-nem style={{ fontSize: 'min(2.6vw, 18px)' }}>
            <p className="text-red-700">NEM RAN = <b className="underline decoration-2 underline-offset-2" lang="en">spring roll</b> · <b className="underline decoration-2 underline-offset-2">nem rán</b></p>
            <p>🎉 <b className="underline decoration-2 underline-offset-2" lang="en">family gathering</b> · <b className="underline decoration-2 underline-offset-2">họp mặt gia đình</b></p>
            <p>🎂 <b className="underline decoration-2 underline-offset-2" lang="en">anniversary party</b> · <b className="underline decoration-2 underline-offset-2">tiệc kỷ niệm</b></p>
          </div>)}
        {scene === 'finish' && (
          <div className="absolute inset-[5%] grid grid-cols-2 gap-[3%] pointer-events-none" data-records>
            {RECORDS.map(r => (
              <div key={r.n} className="bg-black/70 border-4 border-yellow-300 grid place-items-center text-center font-pixel leading-none p-1">
                <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(8vw, 60px)' }}>{r.n}</p>
                <p style={{ fontSize: 'min(2.8vw, 20px)' }}><b className="text-white underline decoration-yellow-300 decoration-2 underline-offset-2" lang="en">{r.en}</b><br /><b className="text-yellow-100 underline decoration-yellow-300/70 decoration-2 underline-offset-2">{r.vi}</b></p>
              </div>))}
          </div>)}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-indigo-300 leading-none mb-1 flex-1">{sub.who}</p>
          <button type="button" onClick={() => { started.current = true; Sound.unlock(); Sound.voice(sub.v, sub.say || plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu thoại">🔁 Nghe</button>
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-indigo-200 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => go('rank'))}>🔍 EXPLORE FACTS</button>}
          {scene === 'rank' && rank !== '2nd' && <>
            <button className={`${plain} ${rank === '1st' ? 'ring-4 ring-rose-400' : ''}`} data-rank-btn="1st" onClick={() => pickRank('1st')}>🥇 1ST LARGEST</button>
            <button className={plain} data-rank-btn="2nd" onClick={() => pickRank('2nd')}>🥈 2ND LARGEST (after India)</button>
          </>}
          {scene === 'rank' && chartDone && <button className={gold} onClick={click(() => go('treasure'))}>NEXT ▶</button>}
          {scene === 'treasure' && !unlocked && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để mở kho tàng món ngon">
              <span className="relative">🔓 HOLD TO UNLOCK</span>
            </button>)}
          {scene === 'treasure' && unlocked && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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
        <p className="text-sm text-slate-300 mt-1">Chọn ảnh PNG/JPG từ máy hoặc dán link ảnh. Ảnh chỉ dùng tạm trong lần mở trang này (tải lại trang là về ảnh mặc định). Ô nào để trống thì game tự vẽ tranh pixel.</p>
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


/* ========================= PHẦN 2: THỬ THÁCH KỶ LỤC ẨM THỰC ========================= */
const TITLE = 'SOME INTERESTING FACTS ABOUT VIETNAMESE FOOD';
// Nguyên văn bài đọc theo gạch đầu dòng; chỉ số câu đếm liên tục s0..s8 (bằng chứng + đọc cả bài)
const FACTS = [
  { icon: '🌾', s: ['Viet Nam is the second largest rice exporter in the world (only smaller than India).'] },
  { icon: '🍜', s: ['People in Viet Nam eat the largest quantity of instant noodles in Asia.', 'They even eat more instant noodles than people in Japan, where instant noodles came from.'] },
  { icon: '🥢', s: ['Viet Nam has many kinds of noodles, such as pho, bun (vermicelli), mien (glass noodles), and banh da (rice noodles).'] },
  { icon: '🥟', s: ['Nem ran (spring roll) is the most popular dish in Viet Nam.', "It isn't usually served as an everyday dish but mostly at a family gathering or an anniversary party."] },
  { icon: '🍧', s: ['Viet Nam has a large variety of che (sweet soup) with more than 100 kinds.'] },
  { icon: '🎂', s: ['Viet Nam has nearly 200 kinds of cakes with various shapes and tastes.', 'Some of them are not made from butter and flour, like banh chung or banh gai.'] }
];
const VOCAB = DECK ? DECK.vocab : {
  'rice exporter': { type: 'n.', vi: 'nước xuất khẩu gạo' },
  'quantity': { type: 'n.', vi: 'số lượng' },
  'instant noodles': { type: 'n.', vi: 'mì ăn liền, mì gói' },
  'vermicelli': { type: 'n.', vi: 'bún' },
  'glass noodles': { type: 'n.', vi: 'miến' },
  'spring roll': { type: 'n.', vi: 'nem rán, chả giò' },
  'family gathering': { type: 'n.', vi: 'buổi họp mặt gia đình' },
  'anniversary party': { type: 'n.', vi: 'tiệc kỷ niệm (ngày giỗ, ngày cưới…)' },
  'sweet soup': { type: 'n.', vi: 'chè' },
  'butter and flour': { type: 'n.', vi: 'bơ và bột mì' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(rice exporter|quantity|instant noodles|vermicelli|glass noodles|spring roll|family gathering|anniversary party|sweet soup|butter and flour)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'Viet Nam is the largest rice exporter in the world.', answer: 'False', ev: 0,
    explain: 'Sai. Việt Nam là **nước xuất khẩu gạo** lớn **thứ hai** thế giới, chỉ sau **Ấn Độ** (only smaller than India).' },
  { type: 'tf', q: 'Instant noodles came from Japan.', answer: 'True', ev: 2,
    explain: 'Đúng. Bài viết: "...people in Japan, where **instant noodles** came from" — **mì ăn liền** có nguồn gốc từ **Nhật Bản**.' },
  { type: 'gap', q: 'Viet Nam has more than ____ kinds of che (sweet soup).', options: ['100', '200', '50', '10'], answer: '100', ev: 6,
    explain: 'Việt Nam có hơn **100** loại **chè** (sweet soup). Con số 200 là số loại **bánh**.' },
  { type: 'gap', q: 'Mien is also called ____.', options: ['glass noodles', 'rice noodles', 'vermicelli', 'instant noodles'], answer: 'glass noodles', ev: 3,
    explain: '**Miến** trong tiếng Anh là **glass noodles**; bún là vermicelli, bánh đa là rice noodles.' },
  { type: 'mc', q: 'When do people mostly eat nem ran?', options: ['At a family gathering or an anniversary party', 'Every day at breakfast', 'Only at school', 'When they travel to Japan'], answer: 'At a family gathering or an anniversary party', ev: 5,
    explain: '**Nem rán** không phải món hằng ngày mà thường dọn trong **buổi họp mặt gia đình** hoặc **tiệc kỷ niệm**.' },
  { type: 'mc', q: 'Which cakes are NOT made from butter and flour?', options: ['Banh chung and banh gai', 'All Vietnamese cakes', 'Pho and bun', 'Cakes from India'], answer: 'Banh chung and banh gai', ev: 8,
    explain: 'Một số bánh không làm từ **bơ và bột mì**, như **bánh chưng** và **bánh gai**.' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "India exports more rice than Viet Nam.", answer: "True", ev: 0,
    explain: "Đúng. Việt Nam xuất khẩu gạo lớn thứ hai thế giới, **chỉ sau Ấn Độ** (only smaller than India)." },
  { type: 'tf', q: "People in Japan eat more instant noodles than people in Viet Nam.", answer: "False", ev: 2,
    explain: "Sai. Người Việt Nam ăn **nhiều mì gói hơn** người Nhật (more instant noodles than people in Japan)." },
  { type: 'tf', q: "Nem ran is the most popular dish in Viet Nam.", answer: "True", ev: 4,
    explain: "Đúng. Bài viết: **nem rán** là món ăn **phổ biến nhất** (the most popular dish) ở Việt Nam." },
  { type: 'tf', q: "All Vietnamese cakes are made from butter and flour.", answer: "False", ev: 8,
    explain: "Sai. **Một số** bánh không làm từ **bơ và bột mì**, như bánh chưng, bánh gai." },
  { type: 'gap', q: "Viet Nam is the ____ largest rice exporter in the world.", options: ["second", "third", "fifth", "tenth"], answer: "second", ev: 0,
    explain: "Việt Nam là nước xuất khẩu gạo lớn **thứ hai** (second) thế giới." },
  { type: 'gap', q: "Viet Nam has nearly ____ kinds of cakes.", options: ["200", "100", "50", "20"], answer: "200", ev: 7,
    explain: "Việt Nam có gần **200** loại **bánh**. Con số 100 là số loại **chè**." },
  { type: 'gap', q: "Nem ran is mostly served at a family ____ or an anniversary party.", options: ["gathering", "breakfast", "lesson", "picnic"], answer: "gathering", ev: 5,
    explain: "Nem rán thường có trong buổi **họp mặt gia đình** (family gathering) hoặc **tiệc kỷ niệm**." },
  { type: 'gap', q: "Instant noodles came from ____.", options: ["Japan", "India", "Viet Nam", "China"], answer: "Japan", ev: 2,
    explain: "**Mì ăn liền** có nguồn gốc từ **Nhật Bản** (Japan)." },
  { type: 'mc', q: "Which country is the largest rice exporter in the world?", options: ["India", "Viet Nam", "Japan", "China"], answer: "India", ev: 0,
    explain: "Việt Nam đứng thứ hai, chỉ sau **Ấn Độ** (only smaller than India)." },
  { type: 'mc', q: "What is che?", options: ["A kind of sweet soup", "A kind of noodles", "A kind of spring roll", "A kind of cake"], answer: "A kind of sweet soup", ev: 6,
    explain: "**Chè** trong tiếng Anh là **sweet soup**." },
  { type: 'mc', q: "Which of these is a kind of noodles?", options: ["Mien", "Banh chung", "Nem ran", "Che"], answer: "Mien", ev: 3,
    explain: "**Miến** (glass noodles) là một loại sợi, cùng với phở, bún, bánh đa." },
  { type: 'mc', q: "What does the text say about cakes in Viet Nam?", options: ["They have various shapes and tastes.", "They are all made from butter.", "There are more than 500 kinds.", "People only eat them at parties."], answer: "They have various shapes and tastes.", ev: 7,
    explain: "Bánh Việt Nam có **nhiều hình dạng và hương vị** khác nhau (various shapes and tastes)." }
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
// Thứ tự đọc: 0 = tiêu đề, 1..9 = câu s0..s8
const READ_ID = i => (i === 0 ? 'p-title' : 's' + (i - 1));
function Passage(props) {   // DECK: đề tùy chỉnh → bài đọc chung
  return DECK ? <DeckPassage deck={DECK} marks={props.marks} focus={props.focus} render={t => <Words text={t} onWord={props.onWord} />} /> : <PassageOrig {...props} />;
}
function PassageOrig({ marks, focus, onWord, cur }) {
  let n = -1;
  const rd = id => (cur >= 0 && READ_ID(cur) === id ? READING_CLS : '');
  return (
    <div className="text-[18px] leading-8 text-slate-900" lang="en">
      <h3 id="p-title" className={`font-pixel text-2xl text-amber-800 mb-3 leading-tight ${rd('p-title')}`}>{TITLE}</h3>
      <ul className="flex flex-col gap-2">
        {FACTS.map((f, fi) => {
          const ids = f.s.map((_, k) => n + 1 + k), lit = ids.some(i => marks.includes(i));
          return (
            <li key={fi} className={`flex gap-2 p-2 border-4 border-slate-900 shadow-[3px_3px_0_#0f172a] transition-colors duration-500 ${lit ? 'bg-yellow-100' : 'bg-white'}`}>
              <span aria-hidden="true" className="text-2xl leading-8">{f.icon}</span>
              <p>{f.s.map(s => { n += 1; const i = n; return (
                <React.Fragment key={i}>
                  <span id={'s' + i} className={`rounded px-0.5 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${rd('s' + i)}`}><Words text={s} onWord={onWord} /></span>{' '}
                </React.Fragment>); })}</p>
            </li>);
        })}
      </ul>
    </div>
  );
}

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
const deckTemplate = () => makeTemplate({ title: document.title.split(' - ')[0], sentences: (typeof PRACTICE_TEXTS !== 'undefined' ? ['', ...PRACTICE_TEXTS] : ['']), questions: QUESTIONS.slice(0, PER), vocab: VOCAB });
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
      !DECK && saveProgress({ quiz: { right, total: 6 }, stars: right >= 6 ? 3 : right >= 4 ? 2 : right >= 2 ? 1 : 0 });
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
  const stars = right >= 6 ? 3 : right >= 4 ? 2 : right >= 2 ? 1 : 0;
  const typeName = { tf: 'True / False', gap: 'Điền từ', mc: 'Trắc nghiệm' }[Q.type];

  return (
    <div className="grid gap-4 p-3 sm:p-4 lg:grid-cols-2">
      <section className="bg-amber-50 border-4 border-white shadow-[6px_6px_0_#000] flex flex-col min-h-0">
        <header className="flex items-center justify-between gap-2 px-4 py-2 border-b-4 border-slate-700 bg-sky-900">
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🏆 Thử thách kỷ lục ẩm thực</h2>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-pixel text-xl mt-1" data-hud>
            <span aria-label={'Còn ' + hearts + ' tim'}>{[0, 1, 2].map(i => <span key={i} className={i < hearts ? 'text-rose-400' : 'text-slate-600'}>♥</span>)}</span>
            <span className="text-white">ĐIỂM <b className="text-yellow-300">{score}</b></span>
            <span className={combo > 1 ? 'text-orange-300' : 'text-slate-400'}>COMBO x{combo}</span>
            {Juice.fever() && <span className='text-orange-400 animate-pulse' data-fever>🔥 FEVER x2</span>}
            <span className="text-slate-400 ml-auto">{rm && !rm.done ? <span className="text-orange-300" data-rm-left={rm.queue.length}>🔥 PHỤC THÙ · còn {rm.queue.length} câu</span> : <>Câu {Math.min(idx + 1, QS.length)}/{QS.length}</>}</span>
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
                <p className="text-sm text-yellow-200 mt-1">Dòng chứa đáp án đã được tô vàng trong bài đọc.</p>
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
              <div className="bg-slate-800 p-2"><dt className="text-slate-400">Đúng</dt><dd className="text-3xl text-white">{right}/{QS.length}</dd></div>
              <div className="bg-slate-800 p-2"><dt className="text-slate-400">Combo</dt><dd className="text-3xl text-white">x{best}</dd></div>
            </dl>
            <p className="mt-4 text-[17px]">{right === QS.length ? 'Xuất sắc! Em đã chinh phục mọi kỷ lục ẩm thực.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
      im.__src = src; im.src = src;
    });
    return () => { alive = false; };
  }, [assets]);
  return [imgs, errors];
}

/* Phần 3 Luyện tập: các câu của bài đọc (lấy câu ví dụ và câu điền từ) */
const PRACTICE_TEXTS = FACTS.flatMap(f => f.s);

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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">FOOD FACTS</h1>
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
            ? <Arcade lessonId={LESSON_ID} questions={QUESTIONS} vocab={VOCAB} sentences={PRACTICE_TEXTS} evIdx={false} Sound={Sound} />
          : mode === 'practice'
            ? <Practice lessonId={LESSON_ID} vocab={VOCAB} texts={PRACTICE_TEXTS} words={WORDS} Sound={Sound} onLesson={() => switchTo('lesson')} />
            : <Lesson onIntro={() => switchTo('intro')} />}
      </main>
      {modal && <AssetModal assets={assets} setAssets={setAssets} errors={errors} onClose={closeModal} />}
    </div>
  );
}

setBook(LESSON_ID, VOCAB, DECK ? DECK.sentences : PRACTICE_TEXTS, giveGift);   // 📒 SỔ TỪ
createRoot(document.getElementById('root')).render(<App />);
