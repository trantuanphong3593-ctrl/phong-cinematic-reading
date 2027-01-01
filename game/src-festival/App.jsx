/* =====================================================================
   A VILLAGE FESTIVAL DAY — Bài 6, Lớp 8, Unit 5 (Our customs and traditions)
   Phần 1: Intro canvas 320x180 (4 cảnh) có lời dẫn giọng AI Kokoro af_heart (giọng của web).
   Phần 2: Game bài học "Khám phá hội làng" (Tailwind, 2 cột), nút Nghe cả bài.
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
/* Ảnh Gemini 16-bit (phong cách bài 26, tài liệu 39) — nhúng thẳng vào file HTML (4/12/2026) */
import IMG_RIVER from './img/river.webp';
import IMG_FEAST from './img/feast.webp';
import IMG_BOAT from './img/boat.png';
import IMG_DUCK from './img/duck.png';
import IMG_REFEREE from './img/referee.png';
import IMG_ELDER from './img/elder.png';
import IMG_CROWD from './img/crowd.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/stage.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  festivalBg: IMG_RIVER,  // nền bờ sông lễ hội (320x180 hoặc 16:9)
  boatSprite: IMG_BOAT,   // thuyền đua nấu cơm, PNG tách nền, mũi thuyền quay sang PHẢI
  duckSprite: IMG_DUCK,   // chú vịt, PNG tách nền, quay sang PHẢI
  feastBg: IMG_FEAST      // đình làng & mâm cỗ (320x180 hoặc 16:9)
};
const ASSET_INFO = {
  festivalBg: { name: 'Nền bờ sông lễ hội', hint: 'Ảnh ngang 16:9 (vd 320x180)' },
  boatSprite: { name: 'Thuyền đua nấu cơm (tách nền)', hint: 'PNG nền trong suốt, mũi quay phải' },
  duckSprite: { name: 'Chú vịt (tách nền)', hint: 'PNG nền trong suốt, quay phải' },
  feastBg: { name: 'Đình làng & mâm cỗ', hint: 'Ảnh ngang 16:9' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-06';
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
// Lớp 8: giáo viên chọn ghi chung một mã "8" (30/11).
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
const KX = 2, W = 320, H = 180, BANK = 104, RIVER = 112;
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
function contain(g, img, cx, by, maxW, maxH, flip) {
  const r = Math.min(maxW / img.width, maxH / img.height), w = img.width * r, h = img.height * r;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if (flip) { g.save(); g.translate(Math.round(cx), 0); g.scale(-1, 1); g.drawImage(img, -w / 2, by - h, w, h); g.restore(); }
  else g.drawImage(img, cx - w / 2, by - h, w, h);
  g.imageSmoothingEnabled = false;
}
/* Nhân vật Gemini dùng riêng (không nằm trong modal ảnh) */
const SPR = {};
Object.entries({ referee: IMG_REFEREE, elder: IMG_ELDER, crowd: IMG_CROWD })
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const isDef = (imgs, k) => imgs[k] && imgs[k].src === DEFAULT_ASSETS[k];
const BANK_IMG = 121;   // mép bờ sông trong ảnh Gemini (320x180)
/* Đám đông đi hội trên bờ: nhún nhảy, càng hào hứng càng nhảy cao */
function crowd(p, x, by, h, t, hype = 1, flip = false, ph = 0) {
  if (!ready('crowd')) return;
  const hop = reduceMotion ? 0 : Math.abs(Math.sin(t / (hype > 1 ? 160 : 260) + ph)) * 1.6 * hype;
  contain(p.g, SPR.crowd, x, by - hop, h * 1.1, h, flip);
}
function glow(g, x, y, rx, ry, rgb, a) { // ánh sáng toả mềm
  g.save(); g.translate(x, y); g.scale(1, ry / rx);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(0.55, `rgba(${rgb},${a * 0.4})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore();
}

/* Mặt nước gợn sóng (vẽ chồng lên cả ảnh người dùng) */
function ripples(p, t, y0, y1, a = 1) {
  const { g, R } = p;
  g.globalAlpha = 0.5 * a;
  for (let y = y0 + 3; y < y1; y += 5) {
    const off = reduceMotion ? 0 : Math.sin(t / 500 + y) * 6;
    for (let x = ((y * 7) % 23) - 23 + off; x < W; x += 23) R(x, y, 8 + (y % 3) * 2, 1, '#e8fbff');
  }
  g.globalAlpha = 1;
}

/* Cờ hội ngũ sắc + dây cờ đuôi nheo bay trong gió (vẽ chồng lên cả ảnh người dùng) */
const FIVE = ['#e63946', '#f4c430', '#2a9d8f', '#3a6ea5', '#f1faee'];
function flags(p, t) {
  const { R } = p;
  [[18, 30], [300, 34], [118, 46]].forEach(([x, top], k) => {
    R(x, top, 2, BANK - top, '#5b3a1e'); R(x - 1, top - 3, 4, 3, '#f4c430');
    for (let i = 0; i < 5; i++) for (let j = 0; j < 18; j++) {
      const wv = reduceMotion ? 0 : Math.round(Math.sin(t / 220 + j / 3 + k) * 1.5);
      R(x + 2 + j, top + 2 + i * 3 + wv, 1, 3, FIVE[i]);
    }
  });
  // dây cờ đuôi nheo
  for (let x = 20; x < 300; x += 1) { const y = 24 + Math.sin((x - 20) / 280 * Math.PI) * 14; if (x % 2) p.P(x, y, '#3b2614'); }
  for (let i = 0; i < 20; i++) {
    const x = 26 + i * 14, y = 24 + Math.sin((x - 20) / 280 * Math.PI) * 14, s = reduceMotion ? 0 : Math.round(Math.sin(t / 180 + i) * 1.5);
    for (let r = 0; r < 6; r++) R(x - 3 + r / 2 + s * r / 6, y + r, 6 - r, 1, FIVE[i % 5]);
  }
}

/* Nền bờ sông lễ hội (tranh pixel mặc định) */
function drawFestivalFallback(p, t) {
  const { R, disc, sky } = p;
  sky(0, BANK, '#6fc3ee', '#ffe2a8');
  disc(262, 30, 11, 11, '#fff4c2'); disc(262, 30, 8, 8, '#ffffff');
  // mây trôi
  for (let i = 0; i < 3; i++) { const x = ((t / 90 + i * 120) % 380) - 40, y = 14 + i * 9; disc(x, y, 12, 4, '#ffffff'); disc(x + 10, y - 3, 8, 4, '#ffffff'); }
  // núi xa + tre + mái nhà làng
  for (let x = 0; x < W; x += 2) { const h = 22 + Math.sin(x / 37) * 9 + Math.sin(x / 13) * 3; R(x, BANK - 26 - h * 0.6, 2, h * 0.6 + 6, '#7fa7b8'); }
  for (let x = 0; x < W; x += 5) { const h = 18 + hash(x, 7) * 16; R(x, BANK - h, 4, h, x % 3 ? '#3f8f4e' : '#2f7340'); R(x + 1, BANK - h - 3, 2, 3, '#58b368'); }
  [[52, '#a5452e'], [176, '#8c3a26'], [236, '#a5452e']].forEach(([x, c]) => { R(x, BANK - 14, 30, 10, '#e9d9b6'); for (let i = 0; i < 7; i++) R(x - 4 + i, BANK - 15 - i, 38 - i * 2, 1, c); R(x + 12, BANK - 11, 6, 7, '#5b3a1e'); });
  // bờ sông cỏ + đám đông đi hội
  R(0, BANK - 4, W, RIVER - BANK + 4, '#6bb34a'); for (let x = 0; x < W; x += 4) R(x, BANK - 5, 2, 1, '#8fd16a');
  const cols = ['#e63946', '#3a6ea5', '#f4c430', '#2a9d8f', '#ffffff', '#9b5de5'];
  for (let i = 0; i < 34; i++) {
    const x = 4 + i * 9.3, hop = reduceMotion ? 0 : Math.round(Math.abs(Math.sin(t / 240 + i * 1.7)) * -1.6);
    R(x, BANK - 1 + hop, 5, 6, cols[i % 6]); disc(x + 2, BANK - 4 + hop, 2, 2, '#f2c38a'); R(x + 1, BANK - 7 + hop, 3, 1, '#2b1d14');
  }
  // sông
  sky(RIVER, H, '#4fb3d9', '#1e6e98');
  R(0, RIVER, W, 1, '#d8f6ff');
}
function festival(p, t, imgs) {
  if (imgs.festivalBg) {
    cover(p.g, imgs.festivalBg, 0, 0, W, H);
    if (isDef(imgs, 'festivalBg')) { ripples(p, t, BANK_IMG + 2, H, 0.45); return; } // ảnh Gemini đã có cờ hội, dây cờ
    ripples(p, t, RIVER, H, 0.7);
  } else { drawFestivalFallback(p, t); ripples(p, t, RIVER, H); }
  flags(p, t);
}

/* Thuyền đua nấu cơm (tranh pixel mặc định): mũi rồng, 4 tay chèo, nồi cơm ở giữa */
function drawBoatFallback(p, x, y, t, rowing, hull = '#b5542b') {
  const { R, disc } = p;
  R(x - 40, y - 2, 80, 6, hull); R(x - 36, y + 4, 72, 3, '#7a3519'); R(x - 40, y - 3, 80, 1, '#f4c430');
  R(x + 38, y - 10, 4, 10, hull); R(x + 40, y - 14, 6, 5, '#2a9d8f'); R(x + 45, y - 12, 2, 1, '#ffffff'); R(x + 46, y - 10, 3, 1, '#e63946'); // đầu rồng
  R(x - 44, y - 8, 4, 8, hull); R(x - 47, y - 10, 4, 3, '#2a9d8f');                                                             // đuôi rồng
  // nồi cơm + bếp lửa
  R(x - 5, y - 9, 10, 7, '#3d3d3d'); R(x - 6, y - 10, 12, 2, '#5a5a5a'); R(x - 4, y - 2, 8, 2, t % 300 < 150 ? '#ff8c1a' : '#ffd23f');
  // 4 người chèo
  const ph = rowing ? Math.sin(t / 110) : 0;
  [-30, -18, 14, 26].forEach((dx, i) => {
    const bx = x + dx;
    R(bx - 2, y - 9, 5, 7, i % 2 ? '#e63946' : '#f4c430'); disc(bx, y - 12, 2, 2, '#f2c38a'); R(bx - 2, y - 15, 5, 1, '#2b1d14');
    const a = ph * 4, px = bx + 3 + Math.round(a);
    p.line(bx + 2, y - 8, px + 2, y + 9, '#8a5a2b'); R(px + 1, y + 8, 3, 3, '#8a5a2b');
  });
}
function boat(p, imgs, x, y, t, rowing, rival) {
  if (imgs.boatSprite) {
    const g = p.g, bob = reduceMotion ? 0 : Math.sin(t / 260 + (rival ? 1 : 0)) * 1.2, row = rowing && !reduceMotion;
    // vệt sóng sau đuôi + nước bắn ở mái chèo khi đang chèo
    g.globalAlpha = 0.55; p.R(x - 44, y + 7, 88, 1, '#e8fbff'); g.globalAlpha = 1;
    if (row) for (let i = 0; i < 6; i++) { const k = ((t / 420) + i / 6) % 1; g.globalAlpha = 1 - k; p.R(x - 30 + i * 9 - k * 10, y + 4 - Math.sin(k * Math.PI) * 6, 2, 2, '#e8fbff'); }
    g.globalAlpha = 1;
    if (rival) g.globalAlpha = 0.85;   // thuyền đối thủ ở xa hơn: nhỏ hơn, nhạt hơn
    contain(g, imgs.boatSprite, x, y + 8 + bob, rival ? 80 : 96, rival ? 30 : 36);
    g.globalAlpha = 1;
  } else drawBoatFallback(p, x, y, t, rowing, rival ? '#4f6d8a' : '#b5542b');
}

/* Chú vịt (tranh pixel mặc định) */
function drawDuckFallback(p, x, y, t, flip) {
  const { R, disc } = p, f = flip ? -1 : 1;
  disc(x, y - 4, 9, 5, '#ffffff'); disc(x - 5 * f, y - 6, 4, 3, '#ffffff'); R(x - 9 * f - (flip ? 0 : 2), y - 9, 3, 2, '#ffffff'); // thân, đuôi
  disc(x + 7 * f, y - 12, 4, 4, '#ffffff'); R(x + 4 * f, y - 9, 3, 4, '#ffffff');                                                // cổ, đầu
  R(x + (flip ? -14 : 10), y - 12, 4, 2, '#ff9f1c');                                                                         // mỏ cam
  R(x + 8 * f - (flip ? 1 : 0), y - 14, 1, 1, '#1a1a1a');
  R(x - 3, y - 6, 7, 1, '#d9d9d9');                                                                                            // cánh
  if (!reduceMotion) { const s = Math.round(Math.sin(t / 90) * 2); R(x - 12, y + 1, 4 + s, 1, '#d8f6ff'); R(x + 9, y + 1, 4 - s, 1, '#d8f6ff'); }
}
function duck(p, imgs, x, y, t, flip) {
  if (imgs.duckSprite) contain(p.g, imgs.duckSprite, x, y + 2, 30, 26, flip);
  else drawDuckFallback(p, x, y, t, flip);
}

/* Người dự thi bơi dưới sông */
function swimmer(p, x, y, t, i) {
  const { R, disc } = p, s = reduceMotion ? 0 : Math.round(Math.sin(t / 120 + i) * 3);
  disc(x, y - 3, 3, 3, '#f2c38a'); R(x - 3, y - 6, 7, 2, '#2b1d14');
  R(x - 7 + s, y - 4, 3, 2, '#f2c38a'); R(x + 5 - s, y - 4, 3, 2, '#f2c38a');
  p.g.globalAlpha = 0.6; R(x - 6, y, 13, 1, '#e8fbff'); p.g.globalAlpha = 1;
}

/* Đình làng & mâm cỗ (tranh pixel mặc định) */
function drawFeastFallback(p, t) {
  const { R, disc, sky } = p;
  sky(0, 96, '#8ad0f0', '#fff0c8');
  for (let x = 0; x < W; x += 5) { const h = 20 + hash(x, 3) * 14; R(x, 96 - h, 4, h, '#3f8f4e'); }
  // Đình: mái cong 2 lớp, cột đỏ, hoành phi
  R(56, 58, 208, 40, '#e9d6a8');
  for (let x = 62; x < 262; x += 28) R(x, 56, 6, 42, '#b0302a');
  R(132, 62, 56, 9, '#7a1f1a'); R(134, 64, 52, 5, '#f4c430');
  const roof = (y, x0, x1, h) => {
    for (let i = 0; i < h; i++) R(x0 + i * 1.6, y - i, x1 - x0 - i * 3.2, 1, i % 2 ? '#6b2a1c' : '#8c3a26');
    R(x0 - 8, y - 1, 10, 2, '#6b2a1c'); R(x0 - 11, y - 4, 3, 3, '#6b2a1c'); R(x0 - 12, y - 8, 2, 4, '#f4c430');
    R(x1 - 2, y - 1, 10, 2, '#6b2a1c'); R(x1 + 8, y - 4, 3, 3, '#6b2a1c'); R(x1 + 10, y - 8, 2, 4, '#f4c430');
  };
  roof(56, 44, 276, 14); R(104, 36, 112, 6, '#c9995e'); roof(36, 92, 228, 12);
  disc(160, 17, 6, 4, '#f4c430'); R(150, 19, 20, 2, '#8c3a26');
  // sân gạch
  R(0, 96, W, H - 96, '#c4704a'); for (let y = 100; y < H; y += 6) for (let x = (y % 12 ? 0 : 6); x < W; x += 12) R(x, y, 11, 5, '#b5603c');
  // chiếu + mâm cỗ
  R(70, 122, 180, 40, '#e8c872'); for (let x = 72; x < 250; x += 6) R(x, 122, 1, 40, '#d4b05a');
  disc(160, 140, 46, 13, '#8c3a26'); disc(160, 139, 43, 11, '#a5452e');
  disc(134, 136, 9, 5, '#ffffff'); disc(134, 134, 7, 3, '#7cbf5a');   // xôi gấc? → xôi
  disc(160, 132, 10, 5, '#ffffff'); disc(160, 130, 8, 3, '#f2b544');  // gà
  disc(186, 136, 9, 5, '#ffffff'); disc(186, 134, 7, 3, '#c9874a');   // bún chả
  disc(160, 146, 9, 4, '#ffffff'); disc(160, 145, 7, 2, '#f4c430'); R(156, 144, 2, 1, '#e63946'); R(162, 145, 2, 1, '#e63946'); // pizza
  // các cụ cao niên ngồi quanh mâm, khăn xếp, áo the
  [[96, 140], [224, 140], [124, 160], [196, 160]].forEach(([x, y], i) => {
    const nod = reduceMotion ? 0 : Math.round(Math.sin(t / 500 + i) * 1);
    R(x - 6, y - 8, 12, 12, i % 2 ? '#2b2b4f' : '#1f3a5f'); disc(x, y - 13 + nod, 4, 4, '#f2c38a');
    R(x - 4, y - 18 + nod, 9, 3, '#1a1a1a'); R(x - 3, y - 11 + nod, 6, 2, '#e8e8e8'); // khăn xếp, râu bạc
  });
  // khói bốc từ mâm
  if (!reduceMotion) for (let i = 0; i < 6; i++) { const life = ((t / 1600) + i / 6) % 1; p.g.globalAlpha = 0.5 * (1 - life); R(140 + i * 8, 128 - life * 26, 2, 3, '#ffffff'); p.g.globalAlpha = 1; }
}
function feast(p, t, imgs) {
  if (imgs.feastBg) cover(p.g, imgs.feastBg, 0, 0, W, H);
  else drawFeastFallback(p, t);
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  title: { who: 'A Village Festival Day', v: 'v1', say: 'A village festival day! Every year, people in my village look forward to the third day of Tet.',
    en: 'Every year, people in my village [look forward to] the third day of Tet.', vi: 'Mỗi năm, người dân làng tôi [mong chờ] ngày mùng ba Tết.' },
  race: { who: 'Đua thuyền nấu cơm', v: 'v2',
    en: 'First, there is a special [boat race]. Some team members [cook rice] on the boat while others [row] the boat as fast as they can.',
    vi: 'Đầu tiên là một cuộc [đua thuyền] đặc biệt. Vài thành viên [nấu cơm] trên thuyền, những người khác [chèo] thuyền nhanh hết sức.' },
  raceDone: { who: 'Về đích!', v: 'v3', en: 'The fastest team with [well-cooked] rice wins the race!', vi: 'Đội nhanh nhất có cơm [chín ngon] sẽ thắng cuộc đua!' },
  duck: { who: 'Bắt vịt trên sông', v: 'v4',
    en: 'Then, the [referee] [releases a duck] into the middle of the river. [Contestants] jump into the river to catch it.',
    vi: 'Sau đó, [trọng tài] [thả một con vịt] ra giữa sông. Các [người dự thi] nhảy xuống sông để bắt nó.' },
  duckDone: { who: 'Bắt được vịt!', v: 'v5',
    en: 'The atmosphere becomes loud with the sound of [drums] and [cheers]. You caught the duck!',
    vi: 'Không khí rộn ràng tiếng [trống] và tiếng [reo hò]. Em bắt được vịt rồi!' },
  feast: { who: 'Tiệc trưa ở đình làng', v: 'v6',
    en: 'At noon, there is a village party at the [communal house] for the [elders]. Tap the dishes!',
    vi: 'Buổi trưa có tiệc làng ở [đình làng] dành cho các [cụ cao niên]. Chạm vào các món ăn nhé!' },
  finish: { who: 'Lễ hội làng', v: 'v11', en: 'The village festival helps us strengthen our [family bonds].', vi: 'Lễ hội làng giúp chúng tôi thắt chặt [tình cảm gia đình].' }
};
const DISHES = [
  { k: 'sticky', icon: '🍙', name: 'Sticky Rice', vi: 'Xôi', v: 'v7', en: 'Sticky rice — a [traditional] dish.', vvi: 'Xôi — món ăn [truyền thống].' },
  { k: 'chicken', icon: '🍗', name: 'Steamed Chicken', vi: 'Gà hấp', v: 'v8', en: 'Steamed chicken — a [traditional] dish.', vvi: 'Gà hấp — món ăn [truyền thống].' },
  { k: 'buncha', icon: '🍜', name: 'Bun Cha', vi: 'Bún chả', v: 'v9', en: 'Bun cha — food that [children love]!', vvi: 'Bún chả — món [trẻ em thích]!' },
  { k: 'pizza', icon: '🍕', name: 'Pizza', vi: 'Pizza', v: 'v10', en: 'Pizza! [Children love] it too!', vvi: 'Pizza! [Trẻ em] cũng [rất thích]!' }
];
const plainText = s => s.replace(/[[\]]/g, '').replace(/—/g, '.');
const DUCK_Y = 146, CATCH_ZONE = 34, NEED = 3;
const DISH_POS = { sticky: [130, 142], chicken: [162, 134], buncha: [152, 152], pizza: [211, 132] }; // vị trí món trên mâm cỗ (ảnh Gemini)

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ tapped: [], tapT: 0, scene: 'title', race: 0, holding: false, caught: 0, duckT: 0, dive: 0, speed: 1, fx: [], fade: 0, next: null, cheer: 0 });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.title);
  const [pct, setPct] = useState(0);
  const [raceDone, setRaceDone] = useState(false);
  const [caught, setCaught] = useState(0);
  const [tapped, setTapped] = useState([]);

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const say = useCallback(s => { if (Nghe.cho(() => say(s))) return; Nghe.moi(started, () => say(s)); setSub(s); if (started.current) Sound.voice(s.v, s.say || plainText(s.en)); }, []);
  const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); Sound.play('drum'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []);
  useEffect(() => {
    const g = G.current;
    if (scene === 'title') say(SUBS.title);
    if (scene === 'race') { g.race = 0; g.holding = false; setPct(0); setRaceDone(false); say(SUBS.race); }
    if (scene === 'duck') { g.caught = 0; g.dive = 0; g.speed = 1; g.fx = []; setCaught(0); say(SUBS.duck); }
    if (scene === 'feast') { setTapped([]); g.tapped = []; say(SUBS.feast); }
  }, [scene, say]);
  useEffect(() => () => { Sound.stopVoice(); Sound.stopLoop(); }, []);

  const duckPos = now => { // vịt bơi qua lại trên sông
    const g = G.current, ph = g.duckT;
    return { x: 160 + Math.sin(ph) * 128, flip: Math.cos(ph) < 0 };
  };

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(KX, 0, 0, KX, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, beat = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.imageSmoothingEnabled = false;
      // ---- Cập nhật ----
      if (g.scene === 'race' && g.holding && g.race < 1) {
        g.race = Math.min(1, g.race + dt / 5000);
        beat += dt; if (beat > 380) { beat = 0; Sound.play('row'); }
        const v = Math.floor(g.race * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.race);
        if (g.race >= 1) { g.holding = false; Sound.stopLoop(); Sound.play('drum'); Sound.play('cheer'); Sound.play('done'); setRaceDone(true); say(SUBS.raceDone); }
      }
      if (g.scene === 'duck') {
        if (g.dive > 0) g.dive = Math.max(0, g.dive - dt / 700);
        else if (g.caught < NEED) g.duckT += dt / 1000 * (0.9 + g.speed * 0.45);
      }
      // ---- Vẽ ----
      if (g.scene === 'title') {
        festival(p, now, I);
        if (isDef(I, 'festivalBg')) { crowd(p, 46, BANK_IMG + 2, 34, now); crowd(p, 286, BANK_IMG - 2, 30, now, 1, true, 1.3); }
        boat(p, I, 90 + Math.sin(now / 900) * 6, 136, now, true, false);
        duck(p, I, 236 + Math.sin(now / 700) * 14, DUCK_Y + 8, now, Math.cos(now / 700) < 0);
      } else if (g.scene === 'race') {
        festival(p, now, I);
        // vạch đích
        for (let y = RIVER + 2; y < H; y += 4) p.R(292, y, 3, 2, (y >> 2) % 2 ? '#ffffff' : '#e63946');
        p.R(290, RIVER - 18, 2, 20, '#5b3a1e'); p.R(292, RIVER - 18, 12, 8, '#e63946');
        if (isDef(I, 'festivalBg')) { const hype = g.holding ? 2 : 1; crowd(p, 40, BANK_IMG + 2, 32, now, hype); crowd(p, 250, BANK_IMG - 1, 28, now, hype, true, 1.3); }
        const k = g.race, x = 46 + k * 236, rivalX = 40 + Math.min(k * 0.86, 0.9) * 230;
        boat(p, I, rivalX, 128, now, g.holding, true);
        boat(p, I, x, 156, now, g.holding, false);
        // khói cơm: càng gần đích càng nhiều; xong thì bốc mạnh
        const n = Math.round(2 + k * 8 + (k >= 1 ? 6 : 0));
        for (let i = 0; i < n; i++) {
          const life = ((now / 1300) + i / n) % 1, sx = x + Math.sin(i * 2.3 + now / 400) * 4 - life * 6;
          ctx.globalAlpha = 0.85 * (1 - life); p.R(sx, 146 - life * 34, 3, 3, '#ffffff'); ctx.globalAlpha = 1;
        }
        if (g.holding && !reduceMotion) for (let i = 0; i < 8; i++) { const s = (now / 60 + i * 9) % 30; p.R(x - 46 - s, 160 + (i % 3) * 2, 3, 1, '#e8fbff'); }
      } else if (g.scene === 'duck') {
        festival(p, now, I);
        // vùng giữa sông (để bấm CATCH!)
        ctx.globalAlpha = 0.18 + (reduceMotion ? 0 : Math.sin(now / 200) * 0.06); p.R(160 - CATCH_ZONE, RIVER + 8, CATCH_ZONE * 2, H - RIVER - 10, '#fff27a'); ctx.globalAlpha = 1;
        p.R(160 - CATCH_ZONE, RIVER + 8, 1, H - RIVER - 10, '#fff27a'); p.R(160 + CATCH_ZONE, RIVER + 8, 1, H - RIVER - 10, '#fff27a');
        // trọng tài trên bờ
        if (isDef(I, 'festivalBg') && ready('referee')) {
          const wave = reduceMotion ? 0 : Math.round(Math.sin(now / 300));
          contain(ctx, SPR.referee, 150, BANK_IMG + 1 + wave * 0, 22, 40);
          crowd(p, 40, BANK_IMG + 2, 30, now, g.caught >= NEED ? 2.2 : 1.2); crowd(p, 268, BANK_IMG - 1, 28, now, g.caught >= NEED ? 2.2 : 1.2, true, 1.1);
        } else { p.R(150, BANK - 14, 8, 12, '#1a1a1a'); p.disc(154, BANK - 17, 3, 3, '#f2c38a'); p.R(158, BANK - 12, 6, 2, '#f2c38a'); p.R(163, BANK - 13, 2, 4, '#f4c430'); }
        const d = duckPos(now);
        // người dự thi bơi về phía vịt
        [0, 1, 2].forEach(i => { const sx = d.x + Math.sin(now / 900 + i * 2.1) * 50 + (i - 1) * 30; swimmer(p, Math.max(8, Math.min(312, sx)), 128 + i * 9, now, i); });
        if (g.caught >= NEED) { // vịt đã bắt: người thắng giơ vịt lên
          swimmer(p, 160, 150, now, 4); duck(p, I, 160, 140 + (reduceMotion ? 0 : Math.sin(now / 150) * 2), now, false);
        } else if (g.dive > 0) { // vịt lặn: bọt nước
          for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = (1 - g.dive) * 14; p.R(d.x + Math.cos(a) * r, DUCK_Y - 2 + Math.sin(a) * r * 0.4, 2, 2, '#e8fbff'); }
        } else duck(p, I, d.x, DUCK_Y, now, d.flip);
        // chữ +1 bay lên
        g.fx = g.fx.filter(f => now - f.t < 900);
        g.fx.forEach(f => { const a = (now - f.t) / 900; ctx.globalAlpha = 1 - a; p.R(f.x - 6, f.y - a * 20, 12, 7, '#000'); p.R(f.x - 5, f.y - a * 20 + 1, 10, 5, f.ok ? '#7dffa4' : '#ff6b6b'); ctx.globalAlpha = 1; });
      } else if (g.scene === 'feast') {
        feast(p, now, I);
        if (isDef(I, 'feastBg')) {
          if (ready('elder')) { const nod = reduceMotion ? 0 : Math.round(Math.sin(now / 600)); contain(ctx, SPR.elder, 40, 176 + nod * 0, 44, 42); contain(ctx, SPR.elder, 280, 176, 44, 42, true); }
          if (!reduceMotion) for (let i = 0; i < 7; i++) { const life = ((now / 1800) + i / 7) % 1; ctx.globalAlpha = 0.45 * (1 - life); p.disc(Math.round(138 + i * 11 + Math.sin(now / 500 + i) * 2), Math.round(130 - life * 26), 2, 2, '#ffffff'); } // hơi nóng bốc từ mâm cỗ
          ctx.globalAlpha = 1;
          g.tapped.forEach(k => { const d = DISH_POS[k]; if (!d) return; glow(ctx, d[0], d[1], 24, 15, '255,240,130', 0.8 + (reduceMotion ? 0 : Math.sin(now / 200) * 0.15)); });
          const lastK = g.tapped[g.tapped.length - 1]; if (lastK && DISH_POS[lastK] && !reduceMotion && now - g.tapT < 800) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28, r = 4 + (now - g.tapT) / 50; ctx.globalAlpha = 1 - (now - g.tapT) / 800; p.R(DISH_POS[lastK][0] + Math.cos(a) * r, DISH_POS[lastK][1] + Math.sin(a) * r * 0.7, 2, 2, '#ffe680'); }
          ctx.globalAlpha = 1;
        }
        if (g.cheer) for (let i = 0; i < 16; i++) { // pháo giấy khi chạm đủ 4 món
          const life = ((now - g.cheer) / 2200 + hash(i, 5)) % 1, x = 10 + hash(i, 6) * 300, y = life * 120;
          ctx.globalAlpha = 1 - life; p.R(x + Math.sin(now / 200 + i) * 4, y, 2, 3, FIVE[i % 5]); ctx.globalAlpha = 1;
        }
      }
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

  // ---- Cảnh 2: giữ nút chèo ----
  const holdDown = e => {
    const g = G.current; if (g.race >= 1) return; e.preventDefault();
    started.current = true; g.holding = true; Sound.unlock(); Sound.startLoop(); Sound.play('drum');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; Sound.stopLoop(); };

  // ---- Cảnh 3: bắt vịt ----
  const tryCatch = hitX => {
    const g = G.current; if (g.scene !== 'duck' || g.caught >= NEED || g.dive > 0 || g.fade > 0) return;
    const d = duckPos(); started.current = true; Sound.unlock();
    const ok = hitX == null ? Math.abs(d.x - 160) <= CATCH_ZONE : Math.abs(hitX - d.x) <= 18;
    if (!ok) { Sound.play('splash'); g.fx.push({ x: hitX == null ? 160 : hitX, y: DUCK_Y - 14, t: performance.now(), ok: false }); return; }
    g.caught += 1; g.dive = 1; g.speed += 1; g.duckT += 1.7 + Math.random(); setCaught(g.caught);
    g.fx.push({ x: d.x, y: DUCK_Y - 18, t: performance.now(), ok: true });
    Sound.play('quack'); Sound.play('splash'); Sound.play('drum');
    if (g.caught >= NEED) { setTimeout(() => { Sound.play('cheer'); Sound.play('done'); }, 250); say(SUBS.duckDone); saveProgress({ story: 1 }); }
  };
  const canvasTap = e => {
    if (G.current.scene !== 'duck') return;
    const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    if (y < RIVER - 6) return;
    tryCatch(x);
  };

  // ---- Cảnh 4: món ăn ----
  const tapDish = d => {
    started.current = true; Sound.unlock(); Sound.play('pop');
    const now = tapped.includes(d.k) ? tapped : [...tapped, d.k]; setTapped(now); G.current.tapped = now; G.current.tapT = performance.now();
    if (now.length === DISHES.length && tapped.length < DISHES.length) {
      G.current.cheer = performance.now(); Sound.play('drum'); setTimeout(() => Sound.play('done'), 200);
      setSub({ who: d.name, en: d.en, vi: d.vvi, v: d.v });
      Sound.voice(d.v, plainText(d.en));
      setTimeout(() => { if (G.current.scene === 'feast') say(SUBS.finish); }, 2600);
      return;
    }
    say({ who: d.name + ' · ' + d.vi, en: d.en, vi: d.vvi, v: d.v });
  };
  const click = fn => () => { started.current = true; Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none';

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black">
        <canvas ref={cvRef} width={W * KX} height={H * KX} onPointerDown={canvasTap} data-scene={scene}
          className={`w-full h-full block pixelated ${scene === 'duck' ? 'cursor-crosshair touch-none' : ''}`} role="img" aria-label="Màn chơi pixel: lễ hội làng bên bờ sông" />
        {scene === 'title' && <p className="absolute inset-x-0 top-[22%] text-center font-pixel text-yellow-300 drop-shadow-[3px_3px_0_#000] pointer-events-none leading-none" style={{ fontSize: 'min(7.2vw, 56px)' }}>A VILLAGE FESTIVAL DAY</p>}
        {scene === 'race' && <p className="absolute left-1/2 -translate-x-1/2 top-[3%] font-pixel text-white bg-black/60 px-3 pointer-events-none" style={{ fontSize: 'min(7vw, 54px)' }}>{pct}%</p>}
        {scene === 'race' && raceDone && <p className={`${tag} right-[2%] top-[36%]`} style={{ fontSize: 'min(3.6vw, 26px)' }}>WELL-COOKED! 🍚</p>}
        {scene === 'duck' && <p className="absolute right-[2%] top-[3%] font-pixel text-white bg-black/60 px-2 pointer-events-none" data-caught style={{ fontSize: 'min(5vw, 38px)' }}>🦆 {caught}/{NEED}</p>}
        {scene === 'duck' && <p className={`${tag} left-[2%] top-[3%]`} style={{ fontSize: 'min(3.2vw, 22px)' }}>REFEREE</p>}
        {scene === 'duck' && <p className={`${tag} left-[2%] bottom-[4%]`} style={{ fontSize: 'min(3.2vw, 22px)' }}>CONTESTANTS</p>}
        {scene === 'feast' && <p className={`${tag} left-1/2 -translate-x-1/2 top-[3%]`} style={{ fontSize: 'min(3.6vw, 26px)' }}>COMMUNAL HOUSE</p>}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-indigo-300 leading-none mb-1 flex-1">{sub.who}</p>
          <button type="button" onClick={() => { started.current = true; Sound.unlock(); Sound.voice(sub.v, sub.say || plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu thoại">🔁 Nghe</button>
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-indigo-200 mt-1"><Marked text={sub.vi} /></p>
        {scene === 'feast' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3" role="group" aria-label="Các món ăn">
            {DISHES.map(d => (
              <button key={d.k} type="button" data-dish={d.k} onClick={() => tapDish(d)} aria-pressed={tapped.includes(d.k)}
                className={`min-h-[64px] p-2 border-4 text-left transition-transform active:translate-y-0.5 ${tapped.includes(d.k) ? 'border-yellow-300 bg-amber-900/70' : 'border-slate-500 bg-slate-800 hover:border-yellow-300'}`}>
                <span className="text-2xl mr-1" aria-hidden="true">{d.icon}</span>
                <span className="font-pixel text-xl text-white" lang="en">{d.name}</span>
                <span className="block text-sm text-slate-300">{d.vi}{tapped.includes(d.k) ? ' ✓' : ''}</span>
              </button>))}
          </div>)}
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => go('race'))}>JOIN FESTIVAL ▶</button>}
          {scene === 'race' && !raceDone && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để chèo thuyền và nấu cơm">
              <span className="relative">🚣 HOLD TO ROW &amp; COOK</span>
            </button>)}
          {scene === 'race' && raceDone && <button className={gold} onClick={click(() => go('duck'))}>NEXT ▶</button>}
          {scene === 'duck' && caught < NEED && <>
            <p className="text-sm text-slate-300 self-center mr-auto">Chạm trực tiếp vào chú vịt, hoặc bấm CATCH! khi vịt bơi vào vùng vàng giữa sông.</p>
            <button className={`${plain} min-w-[160px]`} onClick={() => tryCatch(null)} data-catch>🦆 CATCH!</button>
          </>}
          {scene === 'duck' && caught >= NEED && <button className={gold} onClick={click(() => go('feast'))}>NEXT ▶</button>}
          {scene === 'feast' && <button className={gold} onClick={click(onLesson)}>VÀO GAME BÀI HỌC ▶</button>}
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

/* ========================= PHẦN 2: KHÁM PHÁ HỘI LÀNG ========================= */
const TITLE = 'A village festival day';
// Nguyên văn bài đọc, tách câu (chỉ số câu đếm liên tục qua các đoạn: 0-2, 3-9, 10-13, 14)
const PARAS = [
  ['I live in a small village in northern Viet Nam.', 'Every year, people in my village look forward to the third day of Tet.', 'It is one of our most important festival days.'],
  ['In the morning, we gather along the riverside to watch some competitions.', 'First, there is a special boat race.',
    'Some team members cook rice on the boat while others row the boat as fast as they can.', 'The fastest team with well-cooked rice wins the race.',
    'Then, the referee releases a duck into the middle of the river.', 'Contestants jump into the river to catch it.',
    'The atmosphere becomes loud with the sound of drums and cheers of festival goers.'],
  ['At noon, there is a village party at the communal house for the elders.', 'Each family also holds a home party.',
    'We cook traditional dishes like sticky rice and steamed chicken.', 'Sometimes, we include food that children love, such as bun cha or even pizzas!'],
  ['The village festival helps us maintain our traditions, connect with other people, and strengthen our family bonds.']
];
const VOCAB = DECK ? DECK.vocab : {
  'look forward to': { type: 'phr. v.', vi: 'mong chờ, háo hức chờ đợi' },
  'riverside': { type: 'n.', vi: 'bờ sông, ven sông' },
  'competitions': { type: 'n.', vi: 'các cuộc thi (số ít: competition)' },
  'boat race': { type: 'n.', vi: 'cuộc đua thuyền' },
  'referee': { type: 'n.', vi: 'trọng tài' },
  'contestants': { type: 'n.', vi: 'người dự thi, thí sinh (số ít: contestant)' },
  'festival goers': { type: 'n.', vi: 'người đi xem hội, người dự lễ hội' },
  'communal house': { type: 'n.', vi: 'đình làng' },
  'elders': { type: 'n.', vi: 'các cụ cao niên, người lớn tuổi' },
  'family bonds': { type: 'n.', vi: 'sự gắn bó, tình cảm gia đình' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(look forward to|riverside|competitions|boat race|referee|Contestants|festival goers|communal house|elders|family bonds)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'People in the village look forward to the first day of Tet.', answer: 'False', ev: 1,
    explain: 'Sai. Người dân trong làng mong chờ ngày mùng BA Tết (the third day of Tet), không phải mùng một.' },
  { type: 'tf', q: 'Contestants jump into the river to catch the duck.', answer: 'True', ev: 8,
    explain: 'Đúng. Bài viết: "Contestants jump into the river to catch it" — "it" chính là con vịt trọng tài thả ra.' },
  { type: 'gap', q: 'In the morning, people gather along the ____ to watch some competitions.', options: ['riverside', 'communal house', 'market', 'school'], answer: 'riverside', ev: 3,
    explain: 'Buổi sáng, mọi người tụ họp dọc bờ sông (riverside) để xem các cuộc thi.' },
  { type: 'gap', q: 'At noon, there is a village party at the communal house for the ____.', options: ['elders', 'children', 'contestants', 'tourists'], answer: 'elders', ev: 10,
    explain: 'Buổi trưa có tiệc làng ở đình làng dành cho các cụ cao niên (elders).' },
  { type: 'mc', q: 'Which team wins the boat race?', options: ['The fastest team with well-cooked rice', 'The team with the biggest boat', 'The team that catches the duck', 'The team with the loudest drums'], answer: 'The fastest team with well-cooked rice', ev: 6,
    explain: 'Đội thắng là đội nhanh nhất VÀ có cơm chín ngon (well-cooked rice) — phải chèo nhanh lẫn nấu cơm giỏi.' },
  { type: 'mc', q: 'What does the village festival help people do?', options: ['Maintain traditions and strengthen family bonds', 'Learn how to make pizzas', 'Travel to other villages', 'Win money in competitions'], answer: 'Maintain traditions and strengthen family bonds', ev: 14,
    explain: 'Câu cuối bài: lễ hội giúp giữ gìn truyền thống, kết nối mọi người và thắt chặt tình cảm gia đình.' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "The third day of Tet is an important festival day in the village.", answer: "True", ev: [1, 2],
    explain: "Đúng. Đây là một trong những ngày hội quan trọng nhất của làng." },
  { type: 'tf', q: "The writer lives in a big city in the south of Viet Nam.", answer: "False", ev: 0,
    explain: "Sai. Người viết sống ở một ngôi làng nhỏ miền Bắc (a small village in northern Viet Nam)." },
  { type: 'tf', q: "In the race, some team members cook rice on the boat.", answer: "True", ev: 5,
    explain: "Đúng. Vài thành viên nấu cơm trên thuyền trong khi những người khác chèo." },
  { type: 'tf', q: "Children in the village never have pizzas at the party.", answer: "False", ev: 13,
    explain: "Sai. Đôi khi có món trẻ em thích như bún chả hoặc cả pizza (even pizzas)." },
  { type: 'gap', q: "The ____ releases a duck into the middle of the river.", options: ["referee", "winner", "drummer", "cook"], answer: "referee", ev: 7,
    explain: "Referee = trọng tài." },
  { type: 'gap', q: "The atmosphere becomes loud with the sound of ____ and cheers.", options: ["drums", "guitars", "cars", "phones"], answer: "drums", ev: 9,
    explain: "Không khí náo nhiệt với tiếng trống (drums) và tiếng reo hò." },
  { type: 'gap', q: "Each family also ____ a home party.", options: ["holds", "does", "plays", "goes"], answer: "holds", ev: 11,
    explain: "Hold a party = tổ chức tiệc." },
  { type: 'gap', q: "The village festival helps us ____ our traditions.", options: ["maintain", "forget", "lose", "sell"], answer: "maintain", ev: 14,
    explain: "Maintain = duy trì, gìn giữ." },
  { type: 'mc', q: "What do people in the village do in the morning?", options: ["They watch some competitions.", "They travel to the city.", "They stay at home and cook.", "They go shopping for Tet."], answer: "They watch some competitions.", ev: 3,
    explain: "Buổi sáng mọi người ra bờ sông xem các cuộc thi (watch some competitions)." },
  { type: 'mc', q: "What do the contestants try to catch in the river?", options: ["A duck", "A big fish", "A boat", "A ball"], answer: "A duck", ev: [7, 8],
    explain: "Người chơi nhảy xuống sông bắt vịt (a duck)." },
  { type: 'mc', q: "Which traditional dishes do they cook?", options: ["Sticky rice and steamed chicken", "Pizzas and hamburgers", "Fish and chips", "Noodles and salad"], answer: "Sticky rice and steamed chicken", ev: 12,
    explain: "Các món truyền thống là xôi và gà hấp." },
  { type: 'mc', q: "Where is the village party held at noon?", options: ["At the communal house", "On the riverside", "On a boat", "At the school"], answer: "At the communal house", ev: 10,
    explain: "Tiệc của làng tổ chức ở đình làng (the communal house)." }
];
const PER = 6;   // số câu mỗi lần chơi

const vocabOf = w => VOCAB[w] || VOCAB[Object.keys(VOCAB).find(k => k.toLowerCase() === String(w).toLowerCase())];   // khoá có chữ hoa (tên riêng)
function Words({ text, onWord }) {
  return text.split(VOCAB_RE).map((p, j) => vocabOf(p)
    ? <button key={j} type="button" onClick={e => onWord(p, e.currentTarget)}
        className="underline decoration-[3px] decoration-amber-600 underline-offset-4 font-bold text-inherit hover:text-amber-700 rounded">{p}</button>
    : <React.Fragment key={j}>{p}</React.Fragment>);
}
// Thứ tự đọc: 0 = tiêu đề, 1..15 = câu s0..s14
const READ_ID = i => (i === 0 ? 'p-title' : 's' + (i - 1));
function Passage(props) {   // DECK: đề tùy chỉnh → bài đọc chung
  return DECK ? <DeckPassage deck={DECK} marks={props.marks} focus={props.focus} render={t => <Words text={t} onWord={props.onWord} />} /> : <PassageOrig {...props} />;
}
function PassageOrig({ marks, focus, onWord, cur }) {
  let n = -1;
  const rd = id => (cur >= 0 && READ_ID(cur) === id ? READING_CLS : '');
  return (
    <div className="text-[18px] leading-8 text-slate-900" lang="en">
      <h3 id="p-title" className={`font-pixel text-3xl text-amber-800 mb-2 ${rd('p-title')}`}>{TITLE}</h3>
      {PARAS.map((para, pi) => (
        <p key={pi} className="mb-3">{para.map(s => { n += 1; const i = n; return (
          <React.Fragment key={i}>
            <span id={'s' + i} className={`rounded px-0.5 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${rd('s' + i)}`}><Words text={s} onWord={onWord} /></span>{' '}
          </React.Fragment>); })}</p>))}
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
  const v = vocabOf(pop.word), w = Math.min(280, window.innerWidth - 16);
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
          <h2 className="font-pixel text-2xl text-yellow-300">🏮 Khám phá hội làng</h2>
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
              <div className="bg-slate-800 p-2"><dt className="text-slate-400">Đúng</dt><dd className="text-3xl text-white">{right}/{QS.length}</dd></div>
              <div className="bg-slate-800 p-2"><dt className="text-slate-400">Combo</dt><dd className="text-3xl text-white">x{best}</dd></div>
            </dl>
            <p className="mt-4 text-[17px]">{right === QS.length ? 'Xuất sắc! Em đã khám phá trọn ngày hội làng.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
const PRACTICE_TEXTS = PARAS.flat();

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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">VILLAGE FESTIVAL</h1>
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
