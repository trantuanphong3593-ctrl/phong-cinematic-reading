/* =====================================================================
   TET CUSTOMS & TRADITIONS — Bài 7, Lớp 8, Unit 5 (Our customs and traditions) · Getting Started
   Phần 1: Intro canvas 320x180 (4 cảnh) có lời thoại giọng AI Kokoro: Trang + lời dẫn af_heart (giọng của web), Elena bf_emma (giáo viên chọn 2 giọng, 30/11).
   Phần 2: Game bài học "Khám phá phong tục Tết" (Tailwind, 2 cột), hội thoại Elena – Trang, nút Nghe cả bài.
   Ảnh: DEFAULT_ASSETS (4 khoá) đã gắn sẵn ảnh Gemini 16-bit (4/12/2026); nhân vật Trang, Elena, cô bé áo dài, 3 cây, chuông là ảnh Gemini riêng (SPR).
   Trang & Elena đi bộ (walkSprite). Xoá ảnh trong modal → canvas tự vẽ pixel art như cũ.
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
/* Ảnh Gemini (phong cách pixel 16-bit, xem tài liệu 39) — nhúng thẳng vào file HTML */
import IMG_VILLAGE from './img/village.webp';
import IMG_MARKET from './img/market.webp';
import IMG_YARD from './img/yard.webp';
import IMG_LANTERN from './img/lantern.png';
import IMG_BELL from './img/bell.png';
import IMG_GIRL from './img/girl.png';
import IMG_TRANG from './img/trang.png';
import IMG_ELENA from './img/elena.png';
import IMG_KUMQUAT from './img/kumquat.png';
import IMG_PEACH from './img/peach.png';
import IMG_PINE from './img/pine.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/stage.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  flowerVillageBg: IMG_VILLAGE, // Làng hoa Sa Đéc (320x180 hoặc 16:9)
  nhatTanBg: IMG_MARKET,        // Làng hoa / chợ hoa Nhật Tân (16:9)
  communalYardBg: IMG_YARD,     // Sân đình & cây nêu (16:9)
  decorSprite: IMG_LANTERN      // Đèn lồng & chuông nhỏ, PNG tách nền (vuông)
};
const ASSET_INFO = {
  flowerVillageBg: { name: 'Làng hoa Sa Đéc', hint: 'Ảnh ngang 16:9 (vd 320x180)' },
  nhatTanBg: { name: 'Làng hoa Nhật Tân', hint: 'Ảnh ngang 16:9' },
  communalYardBg: { name: 'Sân đình & cây nêu', hint: 'Ảnh ngang 16:9 (có sẵn cây nêu)' },
  decorSprite: { name: 'Đèn lồng & chuông nhỏ (tách nền)', hint: 'PNG nền trong suốt, vuông' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-07';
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
// Lớp 8: giáo viên chọn ghi chung một mã "8" (30/11), giống bài 6.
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
const KX = 2, W = 320, H = 180, GROUND = 132;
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
/* Chuyển động đi bộ cho ảnh nhân vật (tỉ lệ 0–1 theo ảnh): hip = đường hông; legs = [mép trái, khe giữa 2 chân, mép phải]; cuts = ranh giới thân trên */
function walkSprite(g, img, rig, cx, by, maxW, maxH, t, walking, o) {
  const r = Math.min(maxW / img.width, maxH / img.height), W0 = img.width, H0 = img.height, w = W0 * r, h = H0 * r;
  const ph = o ? o.phase : t / 130, A = o ? o.amp : (walking && !reduceMotion ? 1 : 0), front = o && o.mode === 'front';
  // nhún: cao nhất giữa mỗi bước (2 lần mỗi chu kỳ); đứng yên thì thở rất nhẹ; đi thẳng về phía trước thì người lắc nhẹ trái–phải
  const bob = Math.abs(Math.sin(ph)) * A * h * 0.022 + (reduceMotion ? 0 : (1 - A) * (Math.sin(t / 900) + 1) * h * 0.004);
  const sway = front ? Math.sin(ph) * A * h * 0.012 : 0;
  const x0 = cx - w / 2, y0 = by - h, hipS = Math.round(H0 * rig.hip), hipD = hipS * r;
  const piece = (sx, sy, sw, sh, dx, dy, dh) => g.drawImage(img, sx, sy, sw, sh, dx, dy, sw * r, dh == null ? sh * r : dh);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  const lh = H0 - hipS;
  rig.legs.forEach(([l, m, rr]) => {
    [[l * W0, m * W0, 0], [m * W0, rr * W0, Math.PI]].forEach(([s0, s1, off]) => {
      const sn = Math.sin(ph + off);
      g.save(); g.translate(x0 + ((s0 + s1) / 2) * r, y0 + hipD);
      if (front) { // đi về phía người xem: chân nhấc lên (co gối) luân phiên, không vung ngang
        const lift = Math.max(0, sn) * A; g.rotate(sn * A * 0.05);
        piece(s0, hipS, s1 - s0, lh, -((s1 - s0) / 2) * r, -bob * 0.3, lh * r * (1 - 0.16 * lift));
      } else { g.rotate(sn * (rig.swing || 0.3) * A); piece(s0, hipS, s1 - s0, lh, -((s1 - s0) / 2) * r, 0); }
      g.restore();
    });
  });
  const edges = [0, ...rig.legs.flatMap(([l, , rr]) => [l, rr]), 1];
  for (let k = 0; k < edges.length; k += 2) { const s0 = edges[k] * W0, s1 = edges[k + 1] * W0; if (s1 - s0 > 1) piece(s0, hipS, s1 - s0, lh, x0 + s0 * r, y0 + hipD); }
  for (let i = 0; i < rig.cuts.length - 1; i++) {
    const s0 = rig.cuts[i] * W0, s1 = rig.cuts[i + 1] * W0;
    piece(s0, 0, s1 - s0, hipS + 1, x0 + s0 * r + sway, y0 - bob);
  }
  g.imageSmoothingEnabled = false;
}
/* Nhân vật & đồ vật Gemini dùng riêng trong game (không nằm trong modal ảnh) */
const SPR = {};
Object.entries({ lantern: IMG_LANTERN, girl: IMG_GIRL, trang: IMG_TRANG, elena: IMG_ELENA, kumquat: IMG_KUMQUAT, peach: IMG_PEACH, pine: IMG_PINE, bell: IMG_BELL })
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const IMG_LANTERN_IMG = () => (ready('lantern') ? SPR.lantern : null);
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const RIG = { trang: { hip: 0.6, legs: [[0, 0.41, 0.72]], cuts: [0, 1] }, elena: { hip: 0.64, legs: [[0, 0.48, 0.86]], cuts: [0, 1] } };
/* Trang & Elena đi bộ "thật": bước chân khớp với quãng đường (không trượt), nhún theo nhịp bước, dừng thì chân về thẳng và thở nhẹ.
   Cảnh có chiều sâu (chợ, sân đình): đi từ xa lại gần theo phối cảnh của ảnh nền — càng gần càng to (h = k·(by − hy)). */
const WALK = { st: -1, last: 0, c: {} };
const SCENE_WALK = {
  title: { mode: 'side', h: 58, people: [{ k: 'elena', from: [-46, 177], to: [66, 177], delay: 180 }, { k: 'trang', from: [-22, 177], to: [92, 177], delay: 0 }] },
  // chợ Nhật Tân: điểm tụ của con đường ≈ (164, 122); đi từ cuối phố lại, dừng giữa cây đào và cây thông
  market: { mode: 'front', persp: { hy: 122, k: 1.47 }, people: [{ k: 'trang', from: [166, 128], to: [197, 152], delay: 200 }, { k: 'elena', from: [171, 128], to: [221, 151], delay: 350 }] },
  // sân đình: bước ra từ cổng giữa (≈196, 128) rồi tiến về phía trước sân
  yard: { mode: 'front', persp: { hy: 118, k: 0.963 }, people: [{ k: 'trang', from: [199, 129], to: [150, 172], delay: 300 }, { k: 'elena', from: [193, 129], to: [126, 171], delay: 450 }] }
};
function duo(p, t, st, scene) {
  if (!ready('trang') || !ready('elena')) return;
  const S = SCENE_WALK[scene];
  if (WALK.st !== st) { WALK.st = st; WALK.last = t; WALK.c = {}; }
  const dt = Math.min(60, Math.max(0, t - WALK.last)); WALK.last = t;
  const list = S.people.map(sp => {
    const c = WALK.c[sp.k] || (WALK.c[sp.k] = { u: reduceMotion ? 1 : 0, ph: 0, amp: 0 });
    const pos = u => [sp.from[0] + (sp.to[0] - sp.from[0]) * u, sp.from[1] + (sp.to[1] - sp.from[1]) * u];
    const hAt = by => (S.persp ? S.persp.k * (by - S.persp.hy) : S.h);
    let [x, by] = pos(c.u), h = hAt(by);
    const moving = c.u < 1 && t - st > sp.delay;
    if (moving) {
      const len = Math.hypot(sp.to[0] - sp.from[0], sp.to[1] - sp.from[1]);
      const ds = 0.00088 * h * dt * (S.mode === 'front' ? 0.75 : 1);     // ≈ 1,4 m/s so với chiều cao người
      c.u = Math.min(1, c.u + ds / len); c.ph += (ds / h) / 0.42 * Math.PI; // mỗi bước ≈ 0,42 chiều cao → chân không trượt
      [x, by] = pos(c.u); h = hAt(by);
    }
    c.amp += ((moving ? 1 : 0) - c.amp) * Math.min(1, dt / 140);
    if (!moving && c.amp < 0.03) { c.amp = 0; c.ph = Math.round(c.ph / Math.PI) * Math.PI; }
    return { sp, c, x, by, h };
  }).sort((a, b) => a.by - b.by); // người ở xa vẽ trước
  list.forEach(({ sp, c, x, by, h }) => {
    p.g.globalAlpha = 0.25; p.disc(Math.round(x), Math.round(by), Math.max(2, Math.round(h * 0.17)), Math.max(1, Math.round(h * 0.03)), '#000'); p.g.globalAlpha = 1;
    walkSprite(p.g, SPR[sp.k], RIG[sp.k], x, by + 1, h, h, t + (sp.k === 'elena' ? 400 : 0), false, { phase: c.ph, amp: c.amp, mode: S.mode });
  });
}

/* Cánh hoa bay nhẹ (vẽ chồng lên cả ảnh người dùng) */
function petals(p, t, n = 26, cols = ['#ff9fc0', '#ffd1e0', '#ffe066']) {
  for (let i = 0; i < n; i++) {
    const sp = 0.5 + hash(i, 1) * 0.8, life = reduceMotion ? hash(i, 2) : ((t / 9000) * sp + hash(i, 2)) % 1;
    const x = (hash(i, 3) * 360 - 20 + life * 60 + Math.sin(t / 700 + i) * 8) % W, y = life * (H + 10) - 6;
    p.R(x, y, 2, 1, cols[i % cols.length]); p.R(x + 1, y + 1, 1, 1, cols[i % cols.length]);
  }
}

/* Chậu hoa nhiều màu (dùng ở làng hoa Sa Đéc) */
function pot(p, x, y, c, t, i) {
  const { R, disc } = p, sw = reduceMotion ? 0 : Math.round(Math.sin(t / 600 + i) * 0.8);
  R(x - 4, y - 4, 9, 5, '#b5542b'); R(x - 5, y - 5, 11, 1, '#d06a3a');
  R(x, y - 9, 1, 5, '#3f8f4e');
  disc(x + sw, y - 11, 4, 3, '#3f8f4e'); disc(x + sw, y - 12, 3, 2, c); p.P(x + sw, y - 12, '#fff3a0');
}

/* Làng hoa Sa Đéc (tranh pixel mặc định): giàn hoa trên kênh, cô bé áo dài tạo dáng */
function drawFlowerVillageFallback(p, t) {
  const { R, disc, sky } = p;
  sky(0, 90, '#73c8f2', '#fff0c9');
  disc(56, 26, 10, 10, '#fff7cf');
  for (let i = 0; i < 3; i++) { const x = ((t / 110 + i * 130) % 400) - 50, y = 14 + i * 10; disc(x, y, 13, 4, '#ffffff'); disc(x + 11, y - 3, 8, 4, '#ffffff'); }
  for (let x = 0; x < W; x += 5) { const h = 16 + hash(x, 5) * 18; R(x, 90 - h, 4, h, x % 10 ? '#3f8f4e' : '#2f7340'); R(x + 1, 87 - h, 2, 3, '#5fbf6e'); } // hàng cau, tre
  R(240, 66, 44, 22, '#f4e4c1'); for (let i = 0; i < 8; i++) R(236 + i, 66 - i, 52 - i * 2, 1, '#b0442c'); R(258, 74, 8, 14, '#6b4a2a'); // nhà
  // Kênh nước
  sky(90, 104, '#5ab8d8', '#3b8fb5');
  for (let y = 92; y < 104; y += 4) for (let x = (y % 8) * 3; x < W; x += 24) R(x + (reduceMotion ? 0 : Math.sin(t / 500 + y) * 4), y, 7, 1, '#cdf3ff');
  // Giàn hoa gỗ trên kênh + đường đi
  R(0, 104, W, H - 104, '#c99a5e'); for (let x = 0; x < W; x += 8) R(x, 104, 1, H - 104, '#a87a42');
  const cols = ['#ffd23f', '#ff5d73', '#ff9fc0', '#f77f00', '#ffffff', '#c77dff'];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 22; i++) {
    const x = 8 + i * 14 + (row % 2) * 7, y = 118 + row * 22;
    if (x > 120 && x < 196 && row > 0) continue; // chừa chỗ cô bé đứng
    pot(p, x, y, cols[(i + row * 2) % 6], t, i + row * 9);
  }
  R(0, 98, W, 3, '#8a5a2b'); for (let x = 4; x < W; x += 20) R(x, 92, 2, 8, '#8a5a2b'); // lan can cầu
  // Cô bé (em họ Trang) mặc áo dài vàng, đội nón lá, tạo dáng chụp ảnh
  const bx = 160, by = 170, bob = reduceMotion ? 0 : Math.round(Math.sin(t / 400) * 1);
  R(bx - 7, by - 30 + bob, 14, 30, '#ffcc33'); R(bx - 8, by - 6, 16, 6, '#ffffff');               // áo dài + quần trắng
  R(bx - 7, by - 30 + bob, 14, 2, '#ff5d73'); for (let i = 0; i < 4; i++) R(bx - 5 + i * 3, by - 24 + bob, 1, 1, '#ff5d73'); // hoa văn
  disc(bx, by - 37 + bob, 6, 6, '#f6cc9a'); R(bx - 6, by - 43 + bob, 12, 4, '#2b1d14'); R(bx + 4, by - 39 + bob, 3, 10, '#2b1d14'); // mặt, tóc
  R(bx - 3, by - 38 + bob, 2, 2, '#1a1a1a'); R(bx + 2, by - 38 + bob, 2, 2, '#1a1a1a'); R(bx - 2, by - 34 + bob, 4, 1, '#d9475a');
  R(bx - 5, by - 36 + bob, 2, 1, '#ffa3b1'); R(bx + 4, by - 36 + bob, 2, 1, '#ffa3b1');
  for (let i = 0; i < 6; i++) R(bx - 12 + i * 2, by - 44 - (i < 3 ? i : 5 - i) * 2 + bob, 14 - i * 4 + i * 2, 1, '#e8d28a'); // nón lá
  R(bx + 7, by - 34 + bob, 6, 3, '#ffcc33'); R(bx + 12, by - 40 + bob, 3, 7, '#f6cc9a');          // tay giơ chữ V
  R(bx + 12, by - 44 + bob, 1, 4, '#f6cc9a'); R(bx + 14, by - 44 + bob, 1, 4, '#f6cc9a');
  R(bx - 12, by - 26 + bob, 5, 3, '#ffcc33'); disc(bx - 14, by - 26 + bob, 5, 4, '#ff5d73');      // ôm bó hoa
}
function flowerVillage(p, t, imgs, st) {
  if (imgs.flowerVillageBg) {
    cover(p.g, imgs.flowerVillageBg, 0, 0, W, H);
    if (ready('girl')) { // cô bé áo dài vàng tạo dáng trên lối gỗ, nhún nhẹ
      const bob = reduceMotion ? 0 : Math.round(Math.sin(t / 400) * 1);
      p.R(150, 173, 22, 2, 'rgba(0,0,0,.25)');
      contain(p.g, SPR.girl, 161, 175 + bob, 40, 48);
    }
    duo(p, t, st, 'title');
  } else drawFlowerVillageFallback(p, t);
  petals(p, t);
}

/* Cây quất, cành đào, cây thông (vẽ to ở chợ hoa) */
function plantSprite(p, k, x, y) { if (!ready(k)) return false; contain(p.g, SPR[k], x, y, 60, 64); return true; }
function kumquat(p, x, y, t) {
  if (plantSprite(p, 'kumquat', x, y)) return;
  const { R, disc } = p;
  R(x - 10, y - 10, 21, 10, '#b5542b'); R(x - 11, y - 11, 23, 2, '#d06a3a'); R(x - 4, y - 7, 9, 3, '#f4c430'); // chậu + chữ phúc
  R(x - 1, y - 22, 3, 12, '#6b4a2a');
  disc(x, y - 38, 17, 18, '#2f7a3a'); disc(x - 3, y - 41, 13, 13, '#3f8f4e');
  for (let i = 0; i < 18; i++) { const a = hash(i, 7) * 6.28, r = hash(i, 8) * 14; R(x + Math.cos(a) * r, y - 38 + Math.sin(a) * r, 2, 2, '#ff9f1c'); }
  for (let i = 0; i < 3; i++) R(x - 8 + i * 7, y - 30 + (i % 2) * 5, 2, 5, '#e63946');                          // phong bao lì xì
}
function peach(p, x, y, t) {
  if (plantSprite(p, 'peach', x, y)) return;
  const { R, disc, line } = p;
  R(x - 9, y - 9, 19, 9, '#3b4a6b'); R(x - 10, y - 10, 21, 2, '#56688f');
  line(x, y - 9, x, y - 34, '#4a2c1a'); line(x + 1, y - 9, x + 1, y - 34, '#4a2c1a');
  line(x, y - 26, x - 16, y - 48, '#4a2c1a'); line(x, y - 30, x + 15, y - 52, '#4a2c1a'); line(x, y - 34, x - 2, y - 58, '#4a2c1a');
  line(x - 9, y - 38, x - 20, y - 40, '#4a2c1a'); line(x + 8, y - 41, x + 20, y - 42, '#4a2c1a');
  for (let i = 0; i < 34; i++) {
    const a = hash(i, 11), px = x - 20 + a * 41, py = y - 60 + hash(i, 12) * 26, tw = reduceMotion ? 0 : (Math.sin(t / 400 + i) > 0.85 ? 1 : 0);
    R(px, py, 2 + tw, 2, i % 3 ? '#ff8fb3' : '#ffc2d6'); p.P(px, py, '#d6336c');
  }
}
function pine(p, x, y) {
  if (plantSprite(p, 'pine', x, y)) return;
  const { R } = p;
  R(x - 8, y - 9, 17, 9, '#6b4a2a'); R(x - 1, y - 16, 3, 7, '#4a2c1a');
  for (let i = 0; i < 4; i++) { const w = 26 - i * 6, yy = y - 16 - i * 11; for (let r = 0; r < 12; r++) R(x - (w * r / 12) / 2, yy - 12 + r, w * r / 12, 1, i % 2 ? '#1f5e3a' : '#2b7348'); }
}

/* Chợ hoa Nhật Tân (tranh pixel mặc định) */
function drawNhatTanFallback(p, t) {
  const { R, disc, sky } = p;
  sky(0, 100, '#ffd6a5', '#fff4dc');
  // dãy phố + dây đèn lồng
  for (let i = 0; i < 7; i++) { const x = i * 48 - 6, h = 40 + hash(i, 3) * 20; R(x, 100 - h, 44, h, ['#f2d0a4', '#e9c46a', '#f4a261'][i % 3]); R(x, 100 - h, 44, 3, '#9c4a2c'); for (let j = 0; j < 2; j++) R(x + 8 + j * 18, 100 - h + 12, 9, 10, '#5a7d9a'); }
  for (let x = 0; x < W; x++) { const y = 18 + Math.sin(x / 40) * 5; if (x % 2) p.P(x, y, '#3b2614'); if (x % 30 === 10) { const s = reduceMotion ? 0 : Math.round(Math.sin(t / 380 + x) * 1); disc(x + s, y + 6, 4, 4, '#e63946'); R(x - 3 + s, y + 2, 7, 1, '#f4c430'); R(x + s, y + 11, 1, 3, '#f4c430'); } }
  // mặt đường chợ
  R(0, 100, W, H - 100, '#d9b98a'); for (let y = 104; y < H; y += 8) for (let x = (y % 16) ? 0 : 10; x < W; x += 20) R(x, y, 18, 1, '#c7a271');
  // xe máy chở đào nhỏ chạy ngang phía sau
  const mx = ((t / 25) % 420) - 50; R(mx, 94, 20, 4, '#3a3a3a'); disc(mx + 3, 99, 3, 3, '#1a1a1a'); disc(mx + 17, 99, 3, 3, '#1a1a1a'); R(mx + 6, 84, 4, 10, '#4a2c1a'); disc(mx + 8, 82, 7, 5, '#ff8fb3');
}
function nhatTan(p, t, imgs, st) {
  if (imgs.nhatTanBg) { cover(p.g, imgs.nhatTanBg, 0, 0, W, H); duo(p, t, st, 'market'); }
  else drawNhatTanFallback(p, t);
  petals(p, t, 10, ['#ff8fb3', '#ffc2d6']);
}

/* Đình làng: mái cong, cột đỏ, sân gạch (tranh pixel mặc định, chưa có cây nêu) */
function drawYardFallback(p, t, k) {
  const { R, disc, sky } = p;
  sky(0, 100, mix('#2b2350', '#6fc3ee', k), mix('#5a4a7a', '#fff0c8', k));
  for (let i = 0; i < 30; i++) if (k < 0.5 && (t / 600 + i) % 5 > 0.6) R(hash(i, 1) * W, hash(i, 2) * 60, 1, 1, '#ffffff');
  for (let x = 0; x < W; x += 5) { const h = 14 + hash(x, 3) * 14; R(x, 96 - h, 4, h, mix('#1f3a2a', '#3f8f4e', k)); }
  const c = (a, b) => mix(a, b, k);
  R(30, 62, 150, 36, c('#8f7d5a', '#e9d6a8'));
  for (let x = 36; x < 180; x += 24) R(x, 60, 5, 38, c('#6b1f1a', '#b0302a'));
  R(80, 66, 50, 8, '#7a1f1a'); R(82, 68, 46, 4, '#f4c430');
  const roof = (y, x0, x1, h) => {
    for (let i = 0; i < h; i++) R(x0 + i * 1.6, y - i, x1 - x0 - i * 3.2, 1, i % 2 ? c('#3b1a12', '#6b2a1c') : c('#4f2418', '#8c3a26'));
    R(x0 - 8, y - 1, 10, 2, '#6b2a1c'); R(x0 - 11, y - 4, 3, 3, '#6b2a1c'); R(x0 - 12, y - 8, 2, 4, '#f4c430');
    R(x1 - 2, y - 1, 10, 2, '#6b2a1c'); R(x1 + 8, y - 4, 3, 3, '#6b2a1c'); R(x1 + 10, y - 8, 2, 4, '#f4c430');
  };
  roof(60, 20, 190, 12); R(64, 42, 82, 6, c('#7d6040', '#c9995e')); roof(42, 54, 156, 10);
  // sân gạch
  R(0, 98, W, H - 98, c('#6b3c2a', '#c4704a')); for (let y = 102; y < H; y += 6) for (let x = (y % 12 ? 0 : 6); x < W; x += 12) R(x, y, 11, 5, c('#5c3222', '#b5603c'));
  // dân làng đứng xem
  for (let i = 0; i < 8; i++) { const x = 20 + i * 20 + (i > 3 ? 120 : 0), hop = k >= 1 && !reduceMotion ? Math.round(Math.abs(Math.sin(t / 180 + i)) * -2) : 0; R(x, 160 + hop, 7, 12, ['#e63946', '#3a6ea5', '#f4c430', '#2a9d8f'][i % 4]); disc(x + 3, 156 + hop, 3, 3, '#f2c38a'); R(x, 152 + hop, 7, 2, '#2b1d14'); }
}
/* Cây nêu: thân tre cao, ngọn có chùm lá, dây treo đồ trang trí */
const POLE_X = 238, POLE_TOP = 14;
const YARD_POLE = { x: 245, top: 26, dir: 1 }; // cây nêu có sẵn trong ảnh sân đình Gemini (đo trên ảnh 320x180); dây treo sang phải để không che chữ HAPPY NEW YEAR
const poleAt = imgs => (imgs.communalYardBg && imgs.communalYardBg.src === IMG_YARD ? YARD_POLE : { x: POLE_X, top: POLE_TOP, dir: -1 });
/* Vị trí món thứ i trên dây (dây võng nhẹ) */
const ropePt = (PL, i) => { const u = (i + 1) / NDECOR, sag = Math.sin(u * Math.PI) * 6;
  return PL.dir > 0 ? [PL.x + 9 + i * 8, PL.top + 6 + i * 7 + sag] : [PL.x - 8 - i * 7, PL.top + 12 + i * 8]; };
function bamboo(p, t) {
  const { R, disc } = p;
  for (let y = POLE_TOP; y < 168; y++) R(POLE_X - 2, y, 4, 1, (y - POLE_TOP) % 14 === 0 ? '#5f7f2a' : '#8db84a');
  R(POLE_X - 1, POLE_TOP, 1, 168 - POLE_TOP, '#b7d96a');
  R(POLE_X - 8, 166, 16, 4, '#6b4a2a');
  const sw = reduceMotion ? 0 : Math.sin(t / 500) * 2;
  [[-12, -8], [10, -6], [-6, -12], [7, -13], [0, -15]].forEach(([dx, dy], i) => { disc(POLE_X + dx + sw, POLE_TOP + dy + 4, 7, 3, i % 2 ? '#3f8f4e' : '#58b368'); });
}
/* Đèn lồng & chuông nhỏ (tranh pixel mặc định) */
function drawDecorFallback(p, x, y, t, i) {
  const { R, disc } = p, sw = reduceMotion ? 0 : Math.round(Math.sin(t / 300 + i) * 1.5);
  if (i % 2 === 0) { // đèn lồng đỏ
    disc(x + sw, y + 5, 4, 5, '#e63946'); R(x - 4 + sw, y, 9, 1, '#f4c430'); R(x - 4 + sw, y + 10, 9, 1, '#f4c430'); R(x + sw, y + 11, 1, 3, '#f4c430'); R(x - 1 + sw, y + 3, 2, 4, '#ff8a8a');
  } else {          // chuông vàng nhỏ
    R(x - 2 + sw, y + 1, 5, 2, '#f4c430'); R(x - 3 + sw, y + 3, 7, 4, '#e0a800'); R(x - 4 + sw, y + 7, 9, 1, '#f4c430'); R(x + sw, y + 8, 1, 2, '#8a5a00'); R(x - 1 + sw, y + 3, 1, 3, '#fff3a0');
  }
}
function decor(p, imgs, x, y, t, i) {
  if (imgs.decorSprite) {
    // ảnh mặc định: xen kẽ đèn lồng đỏ và chuông vàng; ảnh giáo viên tải lên: dùng cho mọi món
    const bell = imgs.decorSprite.src === IMG_LANTERN && i % 2 === 1 && ready('bell');
    const sw = reduceMotion ? 0 : Math.sin(t / 300 + i) * 1.5;
    if (bell) contain(p.g, SPR.bell, x + sw, y + 15, 15, 15); else contain(p.g, imgs.decorSprite, x + sw, y + 22, 22, 22);
  } else drawDecorFallback(p, x, y, t, i);
}
/* Mây đen "bad luck" */
function badCloud(p, x, y, s, a, t, i) {
  if (a <= 0) return;
  const { disc, R } = p, wob = reduceMotion ? 0 : Math.sin(t / 700 + i) * 2;
  p.g.globalAlpha = a;
  const cx = Math.round(x + wob), q = v => Math.round(v * s);
  // mây giông nhiều múi: viền tối → thân → mảng sáng trên đỉnh → bóng dưới đáy (kiểu 16-bit như ảnh nền)
  const lobes = [[-13, 2, 9, 6], [-4, -3, 10, 8], [7, -1, 9, 7], [15, 3, 7, 5], [0, 4, 15, 5]];
  lobes.forEach(([dx, dy, rx, ry]) => disc(cx + q(dx), y + q(dy), q(rx) + 1, q(ry) + 1, '#110d18'));
  lobes.forEach(([dx, dy, rx, ry]) => disc(cx + q(dx), y + q(dy), q(rx), q(ry), '#332b40'));
  lobes.slice(0, 4).forEach(([dx, dy, rx, ry]) => disc(cx + q(dx) - 1, y + q(dy) - q(ry) / 2, Math.max(1, q(rx) - 3), Math.max(1, q(ry) / 2), '#4d4360'));
  p.g.fillStyle = p.dither('#211a2b', '#332b40'); p.g.fillRect(cx - q(20), y + q(6), q(38), q(3));
  // mắt đỏ phát sáng + lông mày giận
  [-5, 4].forEach((dx, j) => { R(cx + dx - 1, y - 1, 4, 3, 'rgba(255,60,60,.35)'); R(cx + dx, y, 2, 2, '#ff4d4d'); R(cx + dx, y, 1, 1, '#ffd0d0'); R(cx + dx + (j ? -1 : 0), y - 2 + (j ? 0 : 0), 3, 1, '#110d18'); R(cx + dx + (j ? -1 : 2), y - 3, 1, 1, '#110d18'); });
  if (!reduceMotion && (t / 160 + i) % 9 < 0.6) { // tia sét 2 lớp
    const pts = [[cx, y + q(8)], [cx - 4, y + q(8) + 7], [cx + 1, y + q(8) + 8], [cx - 3, y + q(8) + 16]];
    for (let k2 = 0; k2 < 3; k2++) { p.line(pts[k2][0] + 1, pts[k2][1], pts[k2 + 1][0] + 1, pts[k2 + 1][1], '#f4a300'); p.line(pts[k2][0], pts[k2][1], pts[k2 + 1][0], pts[k2 + 1][1], '#fff7b0'); }
  }
  p.g.globalAlpha = 1;
}
function yard(p, t, imgs, k, st) {
  if (imgs.communalYardBg) {
    cover(p.g, imgs.communalYardBg, 0, 0, W, H);
    duo(p, t, st, 'yard');
    if (k < 1) { p.g.globalAlpha = 0.45 * (1 - k); p.R(0, 0, W, H, '#1b1533'); p.g.globalAlpha = 1; } // trời tối phủ lên cả nhân vật
  }
  else { drawYardFallback(p, t, k); bamboo(p, t); }
}

/* Tấm thiệp Tết (cảnh cuối) */
function drawCard(p, t) {
  const { R, disc } = p;
  p.sky(0, H, '#7a0f16', '#b3141f');
  for (let i = 0; i < 40; i++) R(hash(i, 1) * W, hash(i, 2) * H, 1, 1, '#ffd23f');
  R(18, 10, 284, 160, '#f4c430'); R(21, 13, 278, 154, '#c8102e'); R(24, 16, 272, 148, '#f4c430'); R(26, 18, 268, 144, '#d4202e');
  if (ready('peach') && ready('kumquat')) { // thiệp dùng cây & đèn lồng Gemini cho đồng bộ
    contain(p.g, SPR.peach, 56, 82, 60, 64); contain(p.g, SPR.kumquat, 266, 160, 56, 60);
    const L = IMG_LANTERN_IMG(); if (L) { [[258, 20], [284, 20]].forEach(([x, y], i) => { const sw = reduceMotion ? 0 : Math.sin(t / 400 + i) * 1.5; p.R(x, 18, 1, y - 16, '#7a1f1a'); contain(p.g, L, x + sw, y + 24, 22, 22); }); }
    if (ready('bell')) contain(p.g, SPR.bell, 40, 160, 16, 16);
    return;
  }
  // hoa đào góc trái, mai/quất góc phải
  for (let i = 0; i < 18; i++) { const x = 30 + hash(i, 4) * 50, y = 22 + hash(i, 5) * 34; disc(x, y, 2, 2, '#ff9fc0'); p.P(x, y, '#ffffff'); }
  p.line(28, 60, 70, 24, '#4a2c1a'); p.line(40, 50, 52, 26, '#4a2c1a');
  for (let i = 0; i < 14; i++) { const x = 250 + hash(i, 6) * 40, y = 120 + hash(i, 7) * 34; disc(x, y, 2, 2, '#ff9f1c'); }
  disc(272, 138, 18, 14, '#2f7a3a'); for (let i = 0; i < 12; i++) R(258 + hash(i, 9) * 28, 128 + hash(i, 10) * 20, 2, 2, '#ff9f1c');
  // đèn lồng hai bên trên
  [[262, 22], [286, 22]].forEach(([x, y], i) => drawDecorFallback(p, x, y, t, 0));
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  title: { who: 'Trang · Sa Dec Flower Village', v: 'v1',
    en: 'Tet is coming soon, so many people visit flower villages to take pictures with the [blooming flowers].',
    vi: 'Tết sắp đến, nhiều người đến làng hoa chụp ảnh với [những bông hoa đang nở rộ].' },
  photo: { who: 'Elena', v: 'v2', en: 'Wow, this girl looks so cute.', vi: 'Ồ, cô bé này trông dễ thương quá.' },
  market: { who: 'Trang · Nhat Tan Village', v: 'v3',
    en: 'We usually visit Nhat Tan Village to buy [kumquat trees] and [peach blossoms]. Choose the 2 plants!',
    vi: 'Gia đình mình thường đến làng Nhật Tân mua [cây quất] và [hoa đào]. Chọn đúng 2 loại cây nhé!' },
  pineNo: { who: 'Trang', v: 'v4', en: 'Not a pine tree! Try again.', vi: 'Không phải cây thông đâu! Thử lại nhé.' },
  marketDone: { who: 'Trang', v: 'v5', en: 'We use plants and flowers for [decorations] and for [offerings].', vi: 'Chúng mình dùng cây và hoa để [trang trí] và để [cúng lễ].' },
  pole: { who: 'Trang · Communal house', v: 'v6',
    en: "It's actually a [bamboo pole]. People place it in the yard of the [communal house]. They hang [small bells] and [lanterns] on it.",
    vi: 'Đó thực ra là [cây nêu]. Người ta dựng nó ở sân [đình làng]. Họ treo [chuông nhỏ] và [đèn lồng] lên đó.' },
  poleDone: { who: 'Trang', v: 'v7', en: 'They want to [chase away bad luck] and pray for a lucky new year!', vi: 'Họ muốn [xua đuổi vận xui] và cầu một năm mới may mắn!' },
  card: { who: 'Elena', v: 'v8', en: "Interesting! I didn't know that.", vi: 'Thú vị quá! Mình không biết điều đó.' }
};
const PLANTS = [
  { k: 'kumquat', name: 'Kumquat Tree', vi: 'Cây quất', ok: true, x: 70 },
  { k: 'peach', name: 'Peach Blossoms', vi: 'Hoa đào', ok: true, x: 160 },
  { k: 'pine', name: 'Pine Tree', vi: 'Cây thông', ok: false, x: 250 }
];
const CARD_WORDS = [
  { en: 'peach blossoms', vi: 'hoa đào' }, { en: 'kumquat trees', vi: 'cây quất' },
  { en: 'bamboo pole', vi: 'cây nêu' }, { en: 'chase away bad luck', vi: 'xua đuổi vận xui' }
];
const NDECOR = 8;
const CLOUDS = [[70, 30, 1.2], [150, 22, 1], [210, 40, 0.9], [280, 26, 1.1], [120, 50, 0.8]];
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', pole: 0, holding: false, flash: 0, picked: [], shake: { k: '', t: 0 }, doneT: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.title);
  const [pct, setPct] = useState(0);
  const [poleDone, setPoleDone] = useState(false);
  const [picked, setPicked] = useState([]);
  const [flashing, setFlashing] = useState(false);

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const say = useCallback(s => { if (Nghe.cho(() => say(s))) return; Nghe.moi(started, () => say(s)); setSub(s); if (started.current) Sound.voice(s.v, plainText(s.en)); }, []);
  const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []);
  useEffect(() => {
    const g = G.current;
    if (scene === 'title') { setFlashing(false); say(SUBS.title); }
    if (scene === 'market') { g.picked = []; setPicked([]); say(SUBS.market); }
    if (scene === 'pole') { g.pole = 0; g.holding = false; g.doneT = 0; setPct(0); setPoleDone(false); say(SUBS.pole); }
    if (scene === 'card') { say(SUBS.card); saveProgress({ story: 1 }); }
  }, [scene, say]);
  useEffect(() => () => { Sound.stopVoice(); Sound.stopLoop(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(KX, 0, 0, KX, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, ring = 0, boomT = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.imageSmoothingEnabled = false;
      if (g.drawn !== g.scene) { g.drawn = g.scene; g.st = now; } // thời điểm vào cảnh (cho nhân vật đi bộ vào)
      // ---- Cập nhật ----
      if (g.scene === 'pole' && g.holding && g.pole < 1) {
        g.pole = Math.min(1, g.pole + dt / 5000);
        ring += dt; if (ring > 330) { ring = 0; Sound.play('jingle'); }
        const v = Math.floor(g.pole * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.pole);
        if (g.pole >= 1) { g.holding = false; g.doneT = now; Sound.stopLoop(); Sound.play('firework'); Sound.play('done'); setPoleDone(true); say(SUBS.poleDone); }
      }
      // ---- Vẽ ----
      if (g.scene === 'title') flowerVillage(p, now, I, g.st);
      else if (g.scene === 'market') {
        nhatTan(p, now, I, g.st);
        PLANTS.forEach(pl => {
          const on = g.picked.includes(pl.k), sh = g.shake.k === pl.k && now - g.shake.t < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake.t) / 30) * 3) : 0;
          if (on) { ctx.globalAlpha = 0.35 + (reduceMotion ? 0 : Math.sin(now / 200) * 0.1); p.disc(pl.x, 136, 30, 34, '#fff27a'); ctx.globalAlpha = 1; }
          p.R(pl.x - 16, 161, 32, 2, 'rgba(0,0,0,.25)');
          if (pl.k === 'kumquat') kumquat(p, pl.x + sh, 162, now); else if (pl.k === 'peach') peach(p, pl.x + sh, 162, now); else pine(p, pl.x + sh, 162);
          if (on) { p.R(pl.x + 14, 108, 9, 9, '#2a9d8f'); p.R(pl.x + 16, 113, 2, 2, '#fff'); p.R(pl.x + 18, 111, 2, 4, '#fff'); p.R(pl.x + 20, 109, 2, 4, '#fff'); }
        });
      } else if (g.scene === 'pole') {
        const k = g.pole;
        yard(p, now, I, k, g.st);
        // dây treo từ ngọn cây nêu + đồ trang trí lần lượt treo lên
        const n = Math.floor(k * NDECOR + 0.0001), PL = poleAt(I);
        const pt = i => ropePt(PL, i);
        if (PL.dir > 0) { let [x0, y0] = [PL.x + 1, PL.top + 1]; for (let i = 0; i < NDECOR; i++) { const [x1, y1] = pt(i); p.line(x0, y0 - 3, x1, y1 - 3, '#5a3d22'); x0 = x1; y0 = y1; } } // dây gai nâu
        else p.line(PL.x, PL.top + 8, pt(NDECOR - 1)[0], pt(NDECOR - 1)[1], '#e9d6a8');
        for (let i = 0; i < n; i++) { const [x, y] = pt(i); p.R(x, y - 3, 1, 3, PL.dir > 0 ? '#5a3d22' : '#e9d6a8'); decor(p, I, x, y, now, i); }
        if (g.holding && n < NDECOR) { const [x, y] = pt(n), up = (now % 600) / 600; ctx.globalAlpha = 0.5; decor(p, I, x, y + (1 - up) * 30, now, n); ctx.globalAlpha = 1; } // món đang được kéo lên
        // mây đen bị xua tan dần
        CLOUDS.forEach(([x, y, s], i) => { const away = k * 140 * (x < PL.x ? -1 : 1); badCloud(p, x + away * (0.6 + i * 0.1), y - k * 20, s, 1 - k * 1.25, now, i); });
        // pháo hoa chào năm mới
        if (k >= 1) {
          if (now - boomT > 900 && !reduceMotion) { boomT = now; Sound.play('firework'); }
          for (let b = 0; b < 4; b++) {
            const T = ((now - g.doneT) / 1600) + b / 4, life = T % 1, round = Math.floor(T), cols = [['#ffd23f', '#fff3a0'], ['#ff4d6d', '#ffc2cf'], ['#7dffa4', '#e0ffe9'], ['#9bd1ff', '#ffffff']][(b + round) % 4];
            const cx = 30 + b * 50 + hash(b, round) * 24, cy = 18 + hash(round, b) * 26;
            if (life < 0.25) { const u = life / 0.25, ry = H - 40 - (H - 40 - cy) * u; p.R(cx, ry, 1, 3, '#fff3a0'); ctx.globalAlpha = 0.5; p.R(cx, ry + 3, 1, 5, '#f4a300'); ctx.globalAlpha = 1; continue; } // pháo bay lên
            const u = (life - 0.25) / 0.75, r = 4 + u * 26, fall = u * u * 8;
            ctx.globalAlpha = Math.max(0, 1 - u);
            for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r + fall;
              p.R(x, y, 2, 2, cols[0]); p.R(cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7 + fall * 0.7, 1, 1, cols[1]); }
            if (u < 0.15) { p.disc(cx, cy, 4, 4, '#ffffff'); }
            ctx.globalAlpha = 1;
          }
        }
      } else if (g.scene === 'card') { drawCard(p, now); petals(p, now, 14, ['#ff9fc0', '#ffd23f']); }
      // Chớp máy ảnh
      if (g.flash > 0) { g.flash = Math.max(0, g.flash - dt / 800); ctx.globalAlpha = g.flash; p.R(0, 0, W, H, '#ffffff'); ctx.globalAlpha = 1; }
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

  // ---- Cảnh 1: chụp ảnh ----
  const takePhoto = () => {
    if (flashing) return;
    started.current = true; Sound.unlock(); Sound.play('shutter');
    G.current.flash = 1; setFlashing(true); say(SUBS.photo);
    setTimeout(() => go('market'), reduceMotion ? 300 : 2200);
  };
  // ---- Cảnh 2: chọn cây ----
  const pick = pl => {
    started.current = true; Sound.unlock();
    const g = G.current; if (g.picked.length >= 2) return;
    if (!pl.ok) { g.shake = { k: pl.k, t: performance.now() }; Sound.play('wrong'); say(SUBS.pineNo); return; }
    if (g.picked.includes(pl.k)) return;
    g.picked = [...g.picked, pl.k]; setPicked(g.picked); Sound.play('correct');
    if (g.picked.length === 2) { setTimeout(() => Sound.play('jingle'), 250); say(SUBS.marketDone); }
  };
  const canvasTap = e => {
    if (G.current.scene !== 'market') return;
    const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    if (y < 90) return;
    const pl = PLANTS.find(q => Math.abs(q.x - x) < 34); if (pl) pick(pl);
  };
  // ---- Cảnh 3: giữ nút treo chuông & đèn lồng ----
  const holdDown = e => {
    const g = G.current; if (g.pole >= 1) return; e.preventDefault();
    started.current = true; g.holding = true; Sound.unlock(); Sound.play('jingle');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const click = fn => () => { started.current = true; Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none';
  const done2 = picked.length === 2;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black">
        <canvas ref={cvRef} width={W * KX} height={H * KX} onPointerDown={canvasTap} data-scene={scene}
          className={`w-full h-full block pixelated ${scene === 'market' ? 'cursor-pointer' : ''}`} role="img" aria-label="Màn chơi pixel: phong tục Tết" />
        {scene === 'title' && <p className="absolute inset-x-0 top-[6%] text-center font-pixel text-yellow-300 drop-shadow-[3px_3px_0_#000] pointer-events-none leading-none" style={{ fontSize: 'min(6.6vw, 52px)' }}>TET CUSTOMS &amp; TRADITIONS</p>}
        {scene === 'title' && <p className={`${tag} right-[2%] bottom-[4%]`} style={{ fontSize: 'min(3.2vw, 22px)' }}>SA DEC FLOWER VILLAGE</p>}
        {scene === 'market' && <p className={`${tag} left-[2%] top-[3%]`} style={{ fontSize: 'min(3.2vw, 22px)' }}>NHAT TAN VILLAGE</p>}
        {scene === 'market' && done2 && <p className="absolute left-1/2 -translate-x-1/2 top-[14%] font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-3 pointer-events-none whitespace-nowrap" data-label style={{ fontSize: 'min(4.4vw, 32px)' }}>For decorations &amp; offerings!</p>}
        {scene === 'pole' && <p className="absolute left-[3%] top-[3%] font-pixel text-white bg-black/60 px-3 pointer-events-none" style={{ fontSize: 'min(7vw, 54px)' }}>{pct}%</p>}
        {scene === 'pole' && <p className={`${tag} right-[2%] bottom-[6%]`} style={{ fontSize: 'min(3.2vw, 22px)' }}>BAMBOO POLE</p>}
        {scene === 'pole' && !poleDone && <p className={`${tag} left-[30%] top-[4%]`} style={{ fontSize: 'min(3.2vw, 22px)' }}>BAD LUCK ☁</p>}
        {scene === 'pole' && poleDone && <p className="absolute inset-x-0 top-[40%] text-center font-pixel text-yellow-300 drop-shadow-[3px_3px_0_#000] pointer-events-none" style={{ fontSize: 'min(6vw, 46px)' }}>HAPPY NEW YEAR!</p>}
        {scene === 'card' && (
          <div className="absolute inset-[12%_14%] flex flex-col items-center justify-center text-center pointer-events-none font-pixel leading-none" data-card>
            <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(4.6vw, 34px)' }}>CHÚC MỪNG NĂM MỚI</p>
            <ul className="mt-[2%] grid grid-cols-2 gap-x-[6%] gap-y-[4%]" style={{ fontSize: 'min(3.3vw, 24px)' }}>
              {CARD_WORDS.map(w => <li key={w.en}><b className="text-white underline decoration-yellow-300 decoration-2 underline-offset-4" lang="en">{w.en}</b><br /><span className="text-yellow-100">{w.vi}</span></li>)}
            </ul>
          </div>)}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-indigo-300 leading-none mb-1 flex-1">{sub.who}</p>
          <button type="button" onClick={() => { started.current = true; Sound.unlock(); Sound.voice(sub.v, plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu thoại">🔁 Nghe</button>
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-indigo-200 mt-1"><Marked text={sub.vi} /></p>
        {scene === 'market' && (
          <div className="grid grid-cols-3 gap-2 mt-3" role="group" aria-label="Chọn 2 loại cây">
            {PLANTS.map(pl => (
              <button key={pl.k} type="button" data-plant={pl.k} onClick={() => pick(pl)} aria-pressed={picked.includes(pl.k)} disabled={done2 && !picked.includes(pl.k)}
                className={`min-h-[56px] p-2 border-4 text-left ${picked.includes(pl.k) ? 'border-emerald-400 bg-emerald-900/70' : 'border-slate-500 bg-slate-800 hover:border-yellow-300 disabled:opacity-50'}`}>
                <span className="font-pixel text-xl text-white block leading-none" lang="en">{pl.name}</span>
                <span className="text-sm text-slate-300">{pl.vi}{picked.includes(pl.k) ? ' ✓' : ''}</span>
              </button>))}
          </div>)}
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={takePhoto} disabled={flashing}>📸 TAKE PHOTO &amp; START</button>}
          {scene === 'market' && done2 && <button className={gold} onClick={click(() => go('pole'))}>NEXT ▶</button>}
          {scene === 'pole' && !poleDone && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để treo chuông và đèn lồng">
              <span className="relative">🏮 HOLD TO HANG BELLS &amp; LANTERNS</span>
            </button>)}
          {scene === 'pole' && poleDone && <button className={gold} onClick={click(() => go('card'))}>NEXT ▶</button>}
          {scene === 'card' && <button className={gold} onClick={click(onLesson)}>VÀO GAME BÀI HỌC ▶</button>}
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


/* ========================= PHẦN 2: KHÁM PHÁ PHONG TỤC TẾT ========================= */
// Nguyên văn hội thoại; mỗi lượt lời tách câu. Chỉ số câu đếm liên tục s0..s17 (dùng cho bằng chứng + đọc cả bài).
const DIALOGUE = [
  { who: 'Elena', s: ['Wow, this girl looks so cute.'] },
  { who: 'Trang', s: ['Yeah ... She’s my cousin.', "She's at Sa Dec Flower Village.", 'Tet is coming soon, so many people visit flower villages to take pictures with the blooming flowers.'] },
  { who: 'Elena', s: ["Oh, I'm fond of admiring the flowers.", 'Does your family visit places like this too?'] },
  { who: 'Trang', s: ['Yes, we do.', 'We usually visit Nhat Tan Village to buy kumquat trees and peach blossoms.'] },
  { who: 'Elena', s: ['I see flowers and ornamental trees everywhere these days.', 'What are they for?'] },
  { who: 'Trang', s: ['We, Vietnamese, use plants and flowers for decorations and for offerings.', 'They are an important part of our Tet tradition.'] },
  { who: 'Elena', s: ["And what's that tall tree in the photo?"] },
  { who: 'Trang', s: ["Well, it's actually a bamboo pole.", 'People place it in the yard of the communal house.', 'They hang decorative items like small bells and lanterns on it.', 'They want to chase away bad luck and pray for a lucky new year.'] },
  { who: 'Elena', s: ['Interesting! I didn’t know that.'] }
];
const VOCAB = DECK ? DECK.vocab : {
  'blooming flowers': { type: 'n.', vi: 'những bông hoa đang nở rộ' },
  'admiring': { type: 'v-ing', vi: 'ngắm nhìn, chiêm ngưỡng (be fond of admiring: thích ngắm)' },
  'kumquat trees': { type: 'n.', vi: 'cây quất (cây tắc)' },
  'peach blossoms': { type: 'n.', vi: 'hoa đào' },
  'ornamental trees': { type: 'n.', vi: 'cây cảnh' },
  'decorations': { type: 'n.', vi: 'việc trang trí, đồ trang trí' },
  'offerings': { type: 'n.', vi: 'đồ cúng, lễ vật' },
  'bamboo pole': { type: 'n.', vi: 'cây nêu (cây tre dựng ngày Tết)' },
  'communal house': { type: 'n.', vi: 'đình làng' },
  'chase away bad luck': { type: 'phr. v.', vi: 'xua đuổi vận xui, điều không may' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(blooming flowers|admiring|kumquat trees|peach blossoms|ornamental trees|decorations|offerings|bamboo pole|communal house|chase away bad luck)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'The girl in the photo is Trang’s sister.', answer: 'False', ev: 1,
    explain: 'Sai. Trang nói: "She’s my cousin" — cô bé là em họ (cousin), không phải em gái.' },
  { type: 'tf', q: 'Elena likes admiring flowers.', answer: 'True', ev: 4,
    explain: 'Đúng. Elena nói "I’m fond of admiring the flowers" — be fond of = thích.' },
  { type: 'gap', q: 'Many people visit flower villages to take pictures with the ____ flowers.', options: ['blooming', 'ornamental', 'decorative', 'bamboo'], answer: 'blooming', ev: 3,
    explain: 'Mọi người đến làng hoa chụp ảnh với những bông hoa đang nở rộ (blooming flowers).' },
  { type: 'gap', q: 'People place the bamboo pole in the yard of the ____.', options: ['communal house', 'flower village', 'market', 'school'], answer: 'communal house', ev: 14,
    explain: 'Cây nêu được dựng ở sân đình làng (the yard of the communal house).' },
  { type: 'mc', q: 'What do Vietnamese people use plants and flowers for at Tet?', options: ['For decorations and offerings', 'For selling to tourists', 'For cooking traditional food', 'For taking pictures only'], answer: 'For decorations and offerings', ev: 10,
    explain: 'Người Việt dùng cây và hoa để trang trí (decorations) và cúng lễ (offerings).' },
  { type: 'mc', q: 'Why do people hang small bells and lanterns on the bamboo pole?', options: ['To chase away bad luck and pray for a lucky new year', 'To light up the yard at night', 'To welcome tourists to the village', 'To decorate the flower village'], answer: 'To chase away bad luck and pray for a lucky new year', ev: 16,
    explain: 'Họ treo chuông nhỏ và đèn lồng để xua đuổi vận xui và cầu một năm mới may mắn.' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "The girl in the photo is at Sa Dec Flower Village.", answer: "True", ev: 2,
    explain: "Đúng. Trang nói: \"She's at Sa Dec Flower Village\" (làng hoa Sa Đéc)." },
  { type: 'tf', q: "Trang's family never visits flower villages.", answer: "False", ev: [6, 7],
    explain: "Sai. Gia đình Trang thường (usually) đến làng Nhật Tân." },
  { type: 'tf', q: "People put the bamboo pole in the yard of the communal house.", answer: "True", ev: 14,
    explain: "Đúng. Người ta dựng cây nêu ở sân đình (the yard of the communal house)." },
  { type: 'tf', q: "Plants and flowers are not important at Tet.", answer: "False", ev: 11,
    explain: "Sai. Cây và hoa là phần quan trọng (an important part) của truyền thống Tết." },
  { type: 'gap', q: "Trang's family usually buys ____ trees and peach blossoms.", options: ["kumquat", "coconut", "banana", "pine"], answer: "kumquat", ev: 7,
    explain: "Kumquat trees = cây quất (tắc)." },
  { type: 'gap', q: "People hang decorative items like small bells and ____ on the pole.", options: ["lanterns", "mirrors", "hats", "umbrellas"], answer: "lanterns", ev: 15,
    explain: "Lanterns = đèn lồng." },
  { type: 'gap', q: "They want to chase away bad ____.", options: ["luck", "weather", "food", "homework"], answer: "luck", ev: 16,
    explain: "Bad luck = điều xui xẻo." },
  { type: 'gap', q: "Elena is fond of ____ the flowers.", options: ["admiring", "admire", "admired", "admires"], answer: "admiring", ev: 4,
    explain: "Be fond of + V-ing = thích làm gì → admiring." },
  { type: 'mc', q: "Who is the girl in the photo?", options: ["Trang's cousin", "Trang's classmate", "Elena's sister", "Elena's friend"], answer: "Trang's cousin", ev: 1,
    explain: "Đó là em họ (cousin) của Trang." },
  { type: 'mc', q: "What is the \"tall tree\" in the photo?", options: ["A bamboo pole", "A peach tree", "A kumquat tree", "A Christmas tree"], answer: "A bamboo pole", ev: 13,
    explain: "Đó thật ra là cây nêu bằng tre (a bamboo pole)." },
  { type: 'mc', q: "Why do many people visit flower villages before Tet?", options: ["To take pictures with the flowers", "To see the communal house", "To learn how to cook", "To hang small bells"], answer: "To take pictures with the flowers", ev: 3,
    explain: "Nhiều người đến để chụp ảnh với hoa đang nở." },
  { type: 'mc', q: "Where does Trang's family usually buy peach blossoms?", options: ["In Nhat Tan Village", "In Sa Dec Flower Village", "At the communal house", "In a supermarket"], answer: "In Nhat Tan Village", ev: 7,
    explain: "Gia đình Trang thường mua ở làng Nhật Tân." }
];
const PER = 6;   // số câu mỗi lần chơi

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
  let n = -1;
  return (
    <div className="flex flex-col gap-3 text-[18px] leading-8 text-slate-900" lang="en">
      {DIALOGUE.map((turn, ti) => {
        const el = turn.who === 'Elena';
        return (
          <div key={ti} className={`flex items-start gap-2 ${el ? '' : 'flex-row-reverse'}`}>
            <span aria-hidden="true" className={`shrink-0 w-10 h-10 grid place-items-center font-pixel text-2xl border-4 border-slate-900 ${el ? 'bg-sky-300 text-sky-950' : 'bg-rose-300 text-rose-950'}`}>{turn.who[0]}</span>
            <div className={`relative max-w-[86%] px-3 py-1 border-4 border-slate-900 shadow-[3px_3px_0_#0f172a] ${el ? 'bg-sky-50' : 'bg-rose-50'}`}>
              <p className={`font-pixel text-lg leading-none mt-1 ${el ? 'text-sky-700' : 'text-rose-700'}`}>{turn.who}:</p>
              <p>{turn.s.map(s => { n += 1; const i = n; return (
                <React.Fragment key={i}>
                  <span id={'s' + i} className={`rounded px-0.5 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${cur === i ? READING_CLS : ''}`}><Words text={s} onWord={onWord} /></span>{' '}
                </React.Fragment>); })}</p>
            </div>
          </div>);
      })}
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
          <p className="mt-1 text-[17px]">{v.vi}</p>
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
          <h2 className="font-pixel text-2xl text-yellow-200">💬 Elena &amp; Trang</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🧧 Khám phá phong tục Tết</h2>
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
                <p className="text-[17px] mt-1">{Q.explain}</p>
                <p className="text-sm text-yellow-200 mt-1">Câu thoại chứa đáp án đã được tô vàng trong hội thoại.</p>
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
            <p className="mt-4 text-[17px]">{right === QS.length ? 'Xuất sắc! Em đã khám phá trọn phong tục Tết.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả hội thoại thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
const PRACTICE_TEXTS = DIALOGUE.flatMap(d => d.s || []);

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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">TET TRADITIONS</h1>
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
