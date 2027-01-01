/* =====================================================================
   A WATER PUPPET SHOW — Bài 5, Lớp 7, Unit 4 (Music and arts)
   Phần 1: Intro canvas 320x180 (4 cảnh) có thoại giọng AI Kokoro af_heart (giọng của web).
   Phần 2: Game bài học "Giải mã bức thư của Mary" (Tailwind, 2 cột).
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
import stageImg from './img/stage.webp';
import crossImg from './img/cross.webp';
import maryImg from './img/mary.png';
import teuImg from './img/teu.png';
import farmerImg from './img/farmer.png';
import dragonImg from './img/dragon.png';
import artistImg from './img/artist.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/stage.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  stageBg: stageImg,        // nền sân khấu Thủy đình (320x180 hoặc 16:9)
  maryPortrait: maryImg,    // chân dung Mary (vuông)
  chuTeuSprite: teuImg,     // con rối Chú Tễu, PNG tách nền
  crossSectionBg: crossImg  // mặt cắt hậu trường (320x180 hoặc 16:9)
};
/* Hình phụ đi kèm tranh mặc định (chỉ vẽ khi đang dùng ảnh mặc định, vì vị trí đo theo ảnh đó) */
const SPR_SRC = { farmer: farmerImg, dragon: dragonImg, artist: artistImg };
const SPR = {};
if (typeof Image !== 'undefined') Object.keys(SPR_SRC).forEach(k => { const im = new Image(); im.onload = () => { SPR[k] = im; }; im.src = SPR_SRC[k]; });
const isDef = (imgs, k) => !!imgs[k] && imgs[k].__src === DEFAULT_ASSETS[k];
/* Mốc đo trên ảnh mặc định (khung 320x180) */
const ST_WATER = 134, ST_BY = 154;            // sân khấu: mặt hồ, chân rối
const ST_LAMPS = [[124, 103], [144, 103], [248, 103], [271, 103]];
const ST_REFL = [[124, 162], [250, 165], [271, 160]];
const X_WATER = 136;                          // mặt cắt: mặt nước
const X_LAMPS = [[115, 38], [239, 82], [260, 76]];
const ASSET_INFO = {
  stageBg: { name: 'Nền sân khấu Thủy đình', hint: 'Ảnh ngang 16:9 (vd 320x180)' },
  maryPortrait: { name: 'Chân dung Mary', hint: 'Ảnh vuông' },
  chuTeuSprite: { name: 'Con rối Chú Tễu (tách nền)', hint: 'PNG nền trong suốt' },
  crossSectionBg: { name: 'Mặt cắt hậu trường', hint: 'Ảnh ngang 16:9' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-05';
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
    drum: () => { tone('sine', 150, 55, 0.3, 0.7); noise(0.06, 500, 1, 0.3); tone('sine', 150, 55, 0.25, 0.4, 0.18); }, // trống chèo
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
    startLoop() { // tiếng nước khi giữ nút điều khiển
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
const KX = 2, W = 320, H = 180, WATER = 122;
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
  const curve = (x0, y0, x1, y1, sag, c) => { // dây võng (sag > 0) hoặc căng (sag = 0)
    let px = x0, py = y0;
    for (let i = 1; i <= 16; i++) { const t = i / 16, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag; line(px, py, x, y, c); px = x; py = y; }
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
  return { g, R, P, disc, line, curve, sky, dither };
}

/* Vẽ ảnh người dùng vào khung (phủ kín, cắt phần thừa), giữ nét pixel */
function cover(g, img, x, y, w, h) {
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  const r = Math.max(w / img.width, h / img.height), sw = w / r, sh = h / r;
  g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
  g.imageSmoothingEnabled = false;
}
function contain(g, img, cx, by, maxW, maxH) { // đặt theo tâm dưới (chân rối)
  const r = Math.min(maxW / img.width, maxH / img.height), w = img.width * r, h = img.height * r;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(img, cx - w / 2, by - h, w, h);
  g.imageSmoothingEnabled = false;
}
/* Ảnh phụ: vẽ theo tâm dưới, cao h, có thể lật ngang và nghiêng */
function sprite(g, img, cx, by, h, flip = false, rot = 0, alpha = 1) {
  if (!img) return;
  const w = img.width * h / img.height;
  g.save(); g.globalAlpha = alpha; g.translate(cx, by); if (rot) g.rotate(rot); if (flip) g.scale(-1, 1);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(img, -w / 2, -h, w, h); g.restore();
}
/* Quầng sáng mềm (gradient tròn) */
function glow(g, x, y, r, col, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0));
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
/* Bóng rối in xuống nước + vòng sóng quanh chân */
function wake(p, t, cx, y, w, a = 1) {
  const { g } = p;
  g.globalAlpha = 0.35 * a; g.fillStyle = '#0b2433'; g.beginPath(); g.ellipse(cx, y + 1, w / 2, 2.5, 0, 0, Math.PI * 2); g.fill();
  const k = reduceMotion ? 0.5 : (t / 900) % 1;
  g.globalAlpha = 0.55 * (1 - k) * a; g.strokeStyle = '#d6f6ff'; g.lineWidth = 1;
  g.beginPath(); g.ellipse(cx, y, w / 2 + k * 10, 2 + k * 2, 0, 0, Math.PI * 2); g.stroke();
  g.globalAlpha = 1;
}

/* Mặt nước gợn sóng (vẽ chồng lên cả ảnh người dùng) */
function ripples(p, t, y0, y1, a = 1) {
  const { g, R } = p;
  g.globalAlpha = 0.5 * a;
  for (let y = y0 + 3; y < y1; y += 5) {
    const off = reduceMotion ? 0 : Math.sin(t / 500 + y) * 6;
    for (let x = ((y * 7) % 23) - 23 + off; x < W; x += 23) R(x, y, 8 + (y % 3) * 2, 1, '#bff4ff');
  }
  g.globalAlpha = 1;
}
/* Đèn lồng rung nhẹ */
function lanterns(p, t, list) {
  const { R, disc, line } = p;
  list.forEach(([x, y, len], i) => {
    const sw = reduceMotion ? 0 : Math.sin(t / 420 + i * 1.3) * 3, lx = x + sw, ly = y + len;
    line(x, y, lx, ly - 5, '#3b2614');
    disc(lx, ly, 5, 6, '#d9473b'); R(lx - 5, ly - 6, 11, 1, '#f3c433'); R(lx - 5, ly + 6, 11, 1, '#f3c433');
    R(lx - 1, ly - 3, 3, 6, '#ff9384'); R(lx, ly + 7, 1, 3, '#f3c433');
    p.g.globalAlpha = 0.18; disc(lx, ly, 10, 10, '#ffd84a'); p.g.globalAlpha = 1;
  });
}

/* Nền sân khấu Thủy đình (tranh pixel mặc định) */
function drawStageFallback(p, t) {
  const { R, disc, sky, line } = p;
  sky(0, WATER, '#1b1440', '#4a2f6b');
  for (let i = 0; i < 30; i++) if ((t / 600 + i) % 5 > 0.5) R(hash(i, 1) * W, hash(i, 2) * 60, 1, 1, '#ffffff');
  disc(268, 26, 9, 9, '#fff3c4');
  for (let x = 0; x < W; x += 6) { const h = 14 + hash(x, 9) * 18; R(x, WATER - h, 6, h, '#1f2a3a'); } // hàng cây xa
  // Thủy đình
  R(92, 72, 136, 48, '#7b2d1d'); // khung
  for (let x = 96; x < 226; x += 26) R(x, 70, 5, 52, '#c0392b');   // cột đỏ
  R(104, 74, 112, 44, '#d8b25e');                                    // mành tre
  for (let x = 104; x < 216; x += 3) R(x, 74, 1, 44, '#a8823c');
  for (let y = 80; y < 118; y += 9) R(104, y, 112, 1, '#8a6a2c');
  // Mái 2 tầng, đầu đao cong
  const roof = (y, x0, x1, h, c, c2) => {
    for (let i = 0; i < h; i++) R(x0 + i * 1.4, y - i, x1 - x0 - i * 2.8, 1, i % 2 ? c : c2);
    R(x0 - 6, y, 8, 2, c); R(x0 - 8, y - 2, 3, 2, c); R(x0 - 9, y - 5, 2, 3, '#f3c433');      // đầu đao trái
    R(x1 - 2, y, 8, 2, c); R(x1 + 5, y - 2, 3, 2, c); R(x1 + 7, y - 5, 2, 3, '#f3c433');      // đầu đao phải
  };
  roof(68, 84, 236, 10, '#5a2418', '#7b2d1d');
  R(110, 50, 100, 8, '#c9995e'); for (let x = 114; x < 208; x += 10) R(x, 50, 3, 8, '#c0392b');
  roof(50, 100, 220, 12, '#5a2418', '#7b2d1d');
  R(152, 30, 16, 5, '#f3c433'); disc(160, 30, 4, 3, '#ff9384'); // bầu trên nóc
  // Cờ hai bên
  [[60, '#f3c433'], [258, '#e05a3a']].forEach(([x, c], i) => { R(x, 52, 2, 70, '#6b4a2a'); const w = reduceMotion ? 0 : Math.round(Math.sin(t / 300 + i) * 2); R(x + 2, 54, 16 + w, 10, c); R(x + 2, 64, 12 + w, 2, c); });
  // Mặt hồ + bóng phản chiếu
  sky(WATER, H, '#1f6f86', '#0c3445');
  p.g.globalAlpha = 0.25; R(104, WATER + 2, 112, 30, '#d8b25e'); for (let x = 96; x < 226; x += 26) R(x, WATER + 2, 5, 34, '#c0392b'); p.g.globalAlpha = 1;
  line(0, WATER, W, WATER, '#9fe0f0');
}

/* Khán giả (bóng đen hàng đầu) */
function audience(p, t, hop = 0) {
  const { R, disc } = p;
  for (let i = 0; i < 12; i++) {
    const x = 8 + i * 27 + (i % 2) * 6, b = hop ? Math.round(Math.abs(Math.sin(t / 160 + i)) * -3 * hop) : 0;
    disc(x, 166 + b, 7, 7, '#0b0a18'); R(x - 10, 172 + b, 21, 12, '#0b0a18');
  }
}

/* Chú Tễu (tranh pixel mặc định): cậu bé bụng phệ, tóc ba chỏm, đóng khố đỏ, cười toe */
function drawTeuFallback(p, cx, by, bob, wave) {
  const { R, disc } = p, y = by + bob;
  const skin = '#f2c38a', skin2 = '#d99a5e', ink = '#3b2614';
  R(cx - 9, y - 4, 18, 4, '#6b4a2a');                           // bệ gỗ dưới nước
  disc(cx, y - 13, 9, 9, skin); disc(cx + 2, y - 11, 6, 6, '#f8d5a6'); // bụng
  R(cx - 9, y - 9, 18, 5, '#d9473b'); R(cx - 3, y - 5, 6, 4, '#d9473b'); R(cx - 9, y - 9, 18, 1, '#f3c433'); // khố đỏ
  R(cx - 3, y - 19, 6, 3, skin2);                                // cổ
  disc(cx, y - 26, 8, 7, skin);                                  // đầu
  R(cx - 1, y - 34, 3, 3, ink); R(cx - 6, y - 32, 2, 2, ink); R(cx + 5, y - 32, 2, 2, ink); // ba chỏm tóc
  R(cx - 4, y - 28, 2, 2, ink); R(cx + 3, y - 28, 2, 2, ink);   // mắt
  R(cx - 4, y - 23, 9, 2, '#8c3a3a'); R(cx - 3, y - 23, 7, 1, '#ffffff'); // miệng cười
  R(cx - 6, y - 25, 2, 1, '#f6a0a8'); R(cx + 5, y - 25, 2, 1, '#f6a0a8');
  const a = wave ? Math.round(Math.sin(wave) * 3) : 0;          // tay vẫy
  R(cx - 13, y - 17 - a, 5, 3, skin); R(cx - 15, y - 21 - a, 3, 5, skin);
  R(cx + 8, y - 17 + a, 5, 3, skin); R(cx + 12, y - 21 + a, 3, 5, skin);
}
function teu(p, imgs, cx, by, bob, wave) {
  if (imgs.chuTeuSprite) contain(p.g, imgs.chuTeuSprite, cx, by + bob, 40, 44);
  else drawTeuFallback(p, cx, by, bob, wave);
}

/* Chân dung Mary (tranh pixel mặc định) trong ô vuông s x s */
function drawMaryFallback(p, x, y, s) {
  const { R, disc } = p, k = s / 32;
  const r = (a, b, w, h, c) => R(x + a * k, y + b * k, w * k, h * k, c);
  r(0, 0, 32, 32, '#5aa6d6'); r(0, 24, 32, 8, '#4a8cc0');
  disc(x + 16 * k, y + 14 * k, 11 * k, 12 * k, '#f3c433');               // tóc vàng
  r(26, 12, 4, 14, '#e9b52a');                                             // đuôi tóc
  disc(x + 16 * k, y + 16 * k, 8 * k, 9 * k, '#ffdcbc');                  // mặt
  r(8, 7, 16, 5, '#f3c433'); r(8, 7, 4, 9, '#f3c433');                     // mái
  r(12, 15, 2, 3, '#2f63b6'); r(19, 15, 2, 3, '#2f63b6'); r(12, 15, 1, 1, '#ffffff'); r(19, 15, 1, 1, '#ffffff');
  r(10, 19, 2, 1, '#f6a0a8'); r(21, 19, 2, 1, '#f6a0a8');
  r(13, 21, 6, 1, '#8c3a3a'); r(14, 22, 4, 1, '#8c3a3a');
  r(8, 26, 16, 6, '#e05a3a'); r(14, 26, 4, 2, '#ffdcbc');                  // áo
}

/* Mặt cắt hậu trường (tranh pixel mặc định) */
function drawCrossFallback(p, t) {
  const { R, sky } = p;
  sky(0, WATER, '#2a1f3d', '#4a2f6b');
  R(0, 20, 110, WATER - 20, '#3a2a24'); for (let x = 0; x < 110; x += 12) R(x, 20, 1, WATER - 20, '#2c1e19'); // trong nhà thủy đình (tối)
  R(0, 14, 118, 6, '#5a2418');
  // Tấm mành (screen) chắn giữa
  R(106, 24, 10, WATER - 22, '#d8b25e'); for (let y = 26; y < WATER; y += 3) R(106, y, 10, 1, '#a8823c');
  // Bên ngoài: khán giả nhìn thấy mặt hồ
  R(116, 70, W - 116, WATER - 70, '#4a2f6b');
  // Nước: phần trên (mặt hồ) + mặt cắt dưới nước
  R(0, WATER, W, H - WATER, '#1f6f86');
  for (let y = WATER + 10; y < H; y += 10) { p.g.fillStyle = p.dither('#1f6f86', '#185a6e'); p.g.fillRect(0, y, W, 4); }
  R(0, H - 8, W, 8, '#3b4a36'); for (let x = 0; x < W; x += 9) R(x, H - 9, 4, 2, '#4f6a3e'); // đáy hồ
  // Nghệ nhân đứng sau mành, nước ngang hông
  const ax = 70, ay = WATER;
  p.disc(ax, ay - 34, 6, 6, '#ffdcbc'); R(ax - 6, ay - 40, 12, 4, '#2c211c'); // đầu, tóc
  R(ax - 8, ay - 27, 16, 27, '#2c3d6b'); R(ax - 8, ay, 16, 26, '#1f2d52'); // áo, quần (dưới nước)
  R(ax - 2, ay + 26, 4, 10, '#1f2d52');
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  title: { who: 'A Water Puppet Show', en: 'Water puppetry is a special [traditional] art form.', vi: 'Múa rối nước là một loại hình nghệ thuật [truyền thống] đặc biệt.', v: 'v1', say: 'A water puppet show! Water puppetry is a special traditional art form.' },
  ask: { who: 'Mary', en: 'How can the puppets move on the water by themselves?', vi: 'Làm sao những con rối tự di chuyển trên mặt nước được nhỉ?', v: 'v2' },
  control: { who: 'Hậu trường', en: 'The artists performed the show in a [pool]. They stood [behind a screen]. They used [strings] under the water to [control] the puppets.', vi: 'Các nghệ nhân biểu diễn trong một [hồ nước]. Họ đứng [sau tấm mành]. Họ dùng [dây] dưới nước để [điều khiển] những con rối.', v: 'v3' },
  controlDone: { who: 'Mary', en: 'Look! The puppet is moving on the water!', vi: 'Nhìn kìa! Con rối đang di chuyển trên mặt nước!', v: 'v4' },
  pick: { who: 'Chọn tiết mục', en: 'The show was about [rice farming] and a [festival] in a village. Choose one!', vi: 'Buổi diễn kể về [trồng lúa] và một [lễ hội] ở làng quê. Chọn một tiết mục nhé!', v: 'v5' },
  rice: { who: 'Rice farming', en: 'Rice farming! People love it!', vi: 'Tiết mục trồng lúa! Mọi người rất thích!', v: 'v6' },
  fest: { who: 'Village festival', en: 'A village [festival]! The show was [fantastic]!', vi: 'Một [lễ hội] làng! Buổi diễn thật [tuyệt vời]!', v: 'v7' }
};
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', ctl: 0, holding: false, pick: null, pickT: 0, fx: [], fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.title);
  const [pct, setPct] = useState(0);
  const [ctlDone, setCtlDone] = useState(false);
  const [pick, setPick] = useState(null);

  const say = useCallback((s, speak = true) => { if (Nghe.cho(() => say(s, speak))) return; if (!speak) Nghe.moi({ current: false }, () => say(s)); setSub(s); if (speak) Sound.voice(s.v, s.say || plainText(s.en)); }, []);
  const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); Sound.play('drum'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []);
  const first = useRef(true);
  useEffect(() => {
    const g = G.current;
    const speak = !first.current; first.current = false; // lần mở trang đầu chưa chạm thì trình duyệt chặn tiếng
    if (scene === 'title') say(SUBS.title, speak);
    if (scene === 'ask') say(SUBS.ask);
    if (scene === 'control') { g.ctl = 0; g.holding = false; setPct(0); setCtlDone(false); say(SUBS.control); }
    if (scene === 'pick') { g.pick = null; g.fx = []; setPick(null); say(SUBS.pick); }
  }, [scene, say]);
  useEffect(() => () => { Sound.stopVoice(); Sound.stopLoop(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(KX, 0, 0, KX, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, dripT = 0;
    const OLD_LAMPS = [[84, 68, 14], [236, 68, 14], [130, 50, 10], [190, 50, 10]];
    const flick = (t, i) => reduceMotion ? 0 : Math.sin(t / 170 + i * 2.1) * 0.5 + Math.sin(t / 53 + i) * 0.3;
    const stage = t => {
      const I = imgsRef.current, im = I.stageBg;
      if (im && isDef(I, 'stageBg')) {
        cover(ctx, im, 0, 0, W, H);
        ripples(p, t, ST_WATER + 2, H, 0.35);
        ST_LAMPS.forEach(([x, y], i) => glow(ctx, x, y, 16 + flick(t, i) * 3, 'rgba(255,170,80,A)', 0.42 + flick(t, i) * 0.1));
        ST_REFL.forEach(([x, y], i) => { // bóng đèn lồng lung linh dưới nước
          const sx = reduceMotion ? 0 : Math.sin(t / 300 + i * 1.7) * 2;
          glow(ctx, x + sx, y, 9, 'rgba(255,110,70,A)', 0.35 + flick(t, i + 3) * 0.12);
          ctx.globalAlpha = 0.5; p.R(x - 5 + sx, y + 3, 10, 1, '#ffb27a'); p.R(x - 3 - sx, y + 6, 6, 1, '#ff8a5c'); ctx.globalAlpha = 1;
        });
        for (let i = 0; i < 9; i++) { // đom đóm quanh cây đa
          const a = reduceMotion ? 0.6 : (Math.sin(t / 400 + i * 2.3) + 1) / 2;
          const x = 14 + hash(i, 7) * 90 + (reduceMotion ? 0 : Math.sin(t / 1300 + i) * 6), y = 60 + hash(i, 8) * 70 + (reduceMotion ? 0 : Math.cos(t / 1100 + i) * 4);
          glow(ctx, x, y, 4, 'rgba(255,240,140,A)', a * 0.8); ctx.globalAlpha = a; p.R(x, y, 1, 1, '#fff7c2'); ctx.globalAlpha = 1;
        }
      } else if (im) { cover(ctx, im, 0, 0, W, H); ripples(p, t, WATER, H, 0.8); lanterns(p, t, OLD_LAMPS); }
      else { drawStageFallback(p, t); ripples(p, t, WATER, H); lanterns(p, t, OLD_LAMPS); }
    };
    const pupY = I => isDef(I, 'stageBg') ? ST_BY : 134; // chân rối trên mặt hồ
    const pup = (I, t, cx, bob, wave) => { // Chú Tễu + vòng sóng khi dùng ảnh mặc định
      const by = pupY(I); if (isDef(I, 'stageBg')) wake(p, t, cx, by, 22);
      teu(p, I, cx, by, bob, wave);
    };
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      if (g.scene === 'control' && g.holding && g.ctl < 1) {
        g.ctl = Math.min(1, g.ctl + dt / 4500);
        dripT += dt; if (dripT > 260) { dripT = 0; Sound.play('drip'); }
        const v = Math.floor(g.ctl * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.ctl);
        if (g.ctl >= 1) { g.holding = false; Sound.stopLoop(); Sound.play('splash'); Sound.play('done'); setCtlDone(true); say(SUBS.controlDone); }
      }
      // ---- Vẽ ----
      if (g.scene === 'title') {
        stage(now);
        if (isDef(I, 'stageBg')) { // Chú Tễu lấp ló chào khán giả
          const k = reduceMotion ? 1 : Math.min(1, ((now / 1000) % 9) < 6 ? 1 : 0);
          if (k) pup(I, now, 160 + (reduceMotion ? 0 : Math.sin(now / 1500) * 30), reduceMotion ? 0 : Math.sin(now / 300) * 1.5, now / 260);
        }
        audience(p, now);
      }
      else if (g.scene === 'ask') {
        stage(now); audience(p, now);
        ctx.fillStyle = 'rgba(7,6,15,.55)'; ctx.fillRect(0, 0, W, H);
        // Hộp thoại RPG: khung chân dung + bong bóng
        p.R(12, 52, 76, 76, '#ffffff'); p.R(14, 54, 72, 72, '#1b1533');
        if (I.maryPortrait) { ctx.save(); ctx.beginPath(); ctx.rect(16, 56, 68, 68); ctx.clip(); cover(ctx, I.maryPortrait, 16, 56, 68, 68); ctx.restore(); }
        else drawMaryFallback(p, 16, 56, 68);
        p.R(14, 128, 72, 12, '#1b1533'); p.R(16, 130, 68, 8, '#2f63b6');
        p.R(96, 60, 212, 56, '#ffffff'); p.R(98, 62, 208, 52, '#1b1533'); p.R(88, 84, 10, 6, '#ffffff');
        const bounce = reduceMotion ? 0 : Math.round(Math.sin(now / 200) * 2);
        teu(p, I, 270, 108 + bounce, 0, now / 200);
      }
      else if (g.scene === 'control') {
        const im = I.crossSectionBg;
        if (im && isDef(I, 'crossSectionBg')) {
          cover(ctx, im, 0, 0, W, H);
          X_LAMPS.forEach(([x, y], i) => glow(ctx, x, y, i ? 12 : 22, 'rgba(255,160,70,A)', 0.4 + flick(now, i) * 0.1));
          const WL = X_WATER, k = g.ctl, hold = g.holding;
          const tx = 206 + k * 92, bob = reduceMotion ? 0 : Math.sin(now / (hold ? 120 : 400)) * (hold ? 3 : 1);
          // Nghệ nhân đứng sau mành, nước ngang hông, tay đẩy sào
          const A = SPR.artist, ah = 72, aw = A ? A.width * ah / A.height : 68;
          const push = hold && !reduceMotion ? Math.sin(now / 160) * 2 : 0, breathe = reduceMotion ? 0 : Math.sin(now / 900) * 0.6;
          const ax = 112 + k * 8 + push, top = WL - 0.72 * ah + breathe;
          if (A) {
            ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, WL); ctx.clip(); sprite(ctx, A, ax, top + ah, ah); ctx.restore();
            ctx.save(); ctx.beginPath(); ctx.rect(0, WL, W, H - WL); ctx.clip(); sprite(ctx, A, ax, top + ah, ah, false, 0, 0.45); ctx.restore();
          }
          const tip = [ax + aw / 2 - 1, top + ah - 1];
          wake(p, now, ax - 6, WL, 30, hold ? 1 : 0.5);
          // Que + dây dưới nước nối tới bệ con rối
          const sag = 14 * (1 - k) + (hold ? 0 : 5 * (1 - k));
          p.R(tx - 10, WL + 22, 20, 3, '#6b4a2a'); p.R(tx - 1, WL, 3, 22, '#6b4a2a');
          ctx.globalAlpha = 0.9;
          p.curve(tip[0], tip[1], tx - 8, WL + 23, sag, '#fff3c4');
          p.curve(tip[0] - 3, tip[1] + 1, tx + 6, WL + 24, sag + 4, '#ffd84a');
          ctx.globalAlpha = 1;
          wake(p, now, tx, WL + 1, 22, hold ? 1.2 : 0.6);
          teu(p, I, tx, WL + 1, bob, hold ? now / 90 : 0);
          if (hold && !reduceMotion) for (let i = 0; i < 7; i++) { // tia nước bắn sau lưng rối
            const s2 = (now / 70 + i * 9) % 24; ctx.globalAlpha = 1 - s2 / 24;
            p.R(tx - 14 - i * 3 - s2, WL - 2 - Math.abs(Math.sin(s2 / 4)) * 6, 2, 2, '#e6fbff'); ctx.globalAlpha = 1;
          }
          if (g.ctl >= 1 && !reduceMotion) for (let i = 0; i < 12; i++) { // nước bắn tung khi tới nơi
            const a2 = i / 12 * Math.PI, r2 = 6 + ((now / 40 + i * 5) % 14);
            ctx.globalAlpha = 0.8 - r2 / 30; p.R(tx + Math.cos(a2) * r2, WL - Math.sin(a2) * r2 * 0.8, 2, 2, '#e6fbff'); ctx.globalAlpha = 1;
          }
          ctx.globalAlpha = 0.5; p.R(0, WL, W, 1, '#d6f6ff'); ctx.globalAlpha = 1;
        } else {
          if (im) { cover(ctx, im, 0, 0, W, H); ripples(p, now, WATER - 2, WATER + 4, 0.6); } else drawCrossFallback(p, now);
          // Dây + que dưới nước: từ tay nghệ nhân (sau mành) tới bệ con rối
          const k = g.ctl, tx = 150 + k * 130, bob = reduceMotion ? 0 : Math.sin(now / (g.holding ? 120 : 400)) * (g.holding ? 3 : 1);
          const hand = [76, WATER - 18];
          p.R(hand[0] - 2, hand[1] - 2, 6, 4, '#ffdcbc');
          const sag = 22 * (1 - k) + (g.holding ? 0 : 6 * (1 - k));
          p.curve(hand[0], hand[1], 96, WATER + 30, 0, '#c9995e');                 // tay → xuống nước
          p.curve(96, WATER + 30, tx - 6, WATER + 26, sag, '#fff3c4');             // dây 1
          p.curve(96, WATER + 34, tx + 6, WATER + 28, sag + 4, '#ffd84a');          // dây 2
          p.R(tx - 10, WATER + 24, 20, 4, '#6b4a2a'); p.R(tx - 1, WATER, 3, 26, '#6b4a2a'); // bàn trượt + trụ dưới nước
          teu(p, I, tx, WATER + 2, bob, g.holding ? now / 90 : 0);
          if (g.holding && !reduceMotion) for (let i = 0; i < 6; i++) { const s = (now / 80 + i * 7) % 20; p.R(tx - 16 - i * 4 - s, WATER - 2 - (s % 5), 2, 2, '#bff4ff'); }
          p.g.globalAlpha = 0.85; p.R(0, WATER, W, 1, '#bff4ff'); p.g.globalAlpha = 1;
        }
        // Nhãn
        p.R(4, 4, 66, 9, 'rgba(0,0,0,.6)');
      }
      else if (g.scene === 'pick') {
        stage(now);
        const t0 = g.pickT, tt = now - t0;
        const D = isDef(I, 'stageBg'), by = pupY(I), mo = reduceMotion ? 0 : 1;
        if (g.pick === 'rice') { // mạ lúa mọc trên mặt nước, các con rối cấy lúa
          const n = Math.min(14, Math.floor(tt / 160));
          for (let i = 0; i < n; i++) {
            const x = 40 + (i % 7) * 36, y = (D ? 146 : 134) + Math.floor(i / 7) * (D ? 9 : 14), sw = mo * Math.sin(now / 600 + i) * 0.8;
            if (D) wake(p, now + i * 130, x, y, 8, 0.5);
            p.R(x, y - 6, 2, 6, '#43b36b'); p.R(x - 2 + sw, y - 8, 2, 4, '#8fe3a6'); p.R(x + 2 + sw, y - 8, 2, 4, '#8fe3a6');
          }
          if (D && SPR.farmer) [[78, 0], [246, 1]].forEach(([x0, i]) => { // hai cô thôn nữ cấy lúa, nhún theo nhịp
            const x = x0 + mo * Math.sin(now / 1400 + i * 2) * 14, dip = mo * Math.max(0, Math.sin(now / 380 + i * 1.5)) * 2;
            wake(p, now + i * 400, x, by - 2, 20); sprite(ctx, SPR.farmer, x, by - 2 + dip, 34, i === 1, mo * Math.sin(now / 380 + i) * 0.05);
          });
          pup(I, now, 160 + mo * Math.sin(now / 500) * 40, mo * Math.sin(now / 150) * 2, now / 150);
        } else if (g.pick === 'fest') { // rồng phun nước + pháo hoa
          if (D && SPR.dragon) {
            const run = ((tt / 5200) % 1), x = -40 + run * 400, y = by - 6 + mo * Math.sin(now / 260) * 4;
            wake(p, now, x, by - 1, 50, 1);
            for (let i = 0; i < 8; i++) { const s2 = (now / 60 + i * 11) % 30; ctx.globalAlpha = 1 - s2 / 30; p.R(x - 30 - s2 * 1.5, by - 2 - Math.abs(Math.sin(s2 / 5)) * 8, 2, 2, '#e6fbff'); ctx.globalAlpha = 1; }
            sprite(ctx, SPR.dragon, x, y, 30, false, mo * Math.cos(now / 260) * 0.08);
            if (mo && (tt % 2600) < 900) for (let i = 0; i < 14; i++) { // phun nước từ miệng rồng
              const k2 = ((tt % 2600) / 900 + i / 14) % 1; ctx.globalAlpha = 1 - k2;
              p.R(x + 26 + k2 * 30, y - 24 - Math.sin(k2 * Math.PI) * 26 + i % 3, 2, 2, '#bff4ff'); ctx.globalAlpha = 1;
            }
          }
          pup(I, now, D ? 248 : 160, mo * Math.sin(now / 150) * 2, now / 120);
          for (let b = 0; b < 3; b++) {
            const life = ((tt / 1400) + b / 3) % 1, cx = 60 + b * 100, cy = 34 + (b % 2) * 12, cols = ['#ffd84a', '#ff4d6d', '#7dffa4'], gl = ['rgba(255,216,74,A)', 'rgba(255,77,109,A)', 'rgba(125,255,164,A)'];
            if (D) glow(ctx, cx, cy, 10 + life * 26, gl[b], (1 - life) * 0.35);
            for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = life * 26; ctx.globalAlpha = 1 - life; p.R(cx + Math.cos(a) * r, cy + Math.sin(a) * r + life * life * 6, 2, 2, cols[b]); }
            ctx.globalAlpha = 1;
          }
        } else pup(I, now, 160, mo * Math.sin(now / 400), 0);
        audience(p, now, g.pick ? 1 : 0);
        if (g.pick) for (let i = 0; i < 10; i++) { // tim bay lên từ khán giả
          const life = ((tt / 1800) + hash(i, 3)) % 1, x = 20 + hash(i, 4) * 280, y = 170 - life * 70;
          ctx.globalAlpha = 1 - life; p.R(x, y, 2, 2, '#ff4d6d'); p.R(x + 3, y, 2, 2, '#ff4d6d'); p.R(x, y + 2, 5, 2, '#ff4d6d'); p.R(x + 1, y + 4, 3, 1, '#ff4d6d'); ctx.globalAlpha = 1;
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

  const holdDown = e => {
    const g = G.current; if (g.ctl >= 1) return; e.preventDefault();
    g.holding = true; Sound.unlock(); Sound.startLoop(); Sound.play('mo');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; Sound.stopLoop(); };
  const choose = k => {
    const g = G.current; g.pick = k; g.pickT = performance.now(); setPick(k);
    Sound.play(k === 'fest' ? 'boom' : 'splash'); setTimeout(() => Sound.play('done'), 300);
    say(k === 'fest' ? SUBS.fest : SUBS.rice); saveProgress({ story: 1 });
  };
  const click = fn => () => { Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black">
        <canvas ref={cvRef} width={W * KX} height={H * KX} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: múa rối nước" />
        {scene === 'title' && <p className="absolute inset-x-0 top-[3%] text-center font-pixel text-yellow-300 drop-shadow-[3px_3px_0_#000] pointer-events-none leading-none" style={{ fontSize: 'min(7.5vw, 58px)' }}>A WATER PUPPET SHOW</p>}
        {scene === 'ask' && <div className="absolute pointer-events-none font-pixel text-white leading-tight" style={{ left: '32%', top: '36%', width: '50%', fontSize: 'min(3.6vw, 26px)' }}>
          <span className="text-yellow-300">MARY:</span> How can the puppets move on the water by themselves?</div>}
        {scene === 'control' && <p className="absolute left-1/2 -translate-x-1/2 top-[3%] font-pixel text-white bg-black/60 px-3 pointer-events-none" style={{ fontSize: 'min(7vw, 54px)' }}>{pct}%</p>}
        {scene === 'control' && <p className="absolute left-[2%] top-[13%] font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none" style={{ fontSize: 'min(3.4vw, 24px)' }}>BEHIND A SCREEN</p>}
        {scene === 'control' && <p className="absolute right-[2%] top-[38%] font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none" style={{ fontSize: 'min(3.4vw, 24px)' }}>POOL</p>}
        {scene === 'control' && <p className="absolute left-[34%] bottom-[6%] font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none" style={{ fontSize: 'min(3.4vw, 24px)' }}>STRINGS</p>}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-indigo-300 leading-none mb-1 flex-1">{sub.who}</p>
          <button type="button" onClick={() => { Sound.unlock(); Sound.voice(sub.v, sub.say || plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu thoại">🔁 Nghe</button>
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-indigo-200 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => go('ask'))}>BEGIN SHOW ▶</button>}
          {scene === 'ask' && <button className={gold} onClick={click(() => go('control'))}>LOOK BEHIND ▶</button>}
          {scene === 'control' && !ctlDone && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để điều khiển con rối">
              <span className="relative">🎎 HOLD TO CONTROL</span>
            </button>)}
          {scene === 'control' && ctlDone && <button className={gold} onClick={click(() => go('pick'))}>NEXT ▶</button>}
          {scene === 'pick' && <>
            <button className={`${plain} ${pick === 'rice' ? 'ring-4 ring-yellow-300' : ''}`} aria-pressed={pick === 'rice'} onClick={() => choose('rice')}>🌾 RICE FARMING</button>
            <button className={`${plain} ${pick === 'fest' ? 'ring-4 ring-yellow-300' : ''}`} aria-pressed={pick === 'fest'} onClick={() => choose('fest')}>🎆 VILLAGE FESTIVAL</button>
            {pick && <button className={gold} onClick={click(onLesson)}>ĐỌC THƯ &amp; CHƠI GAME ▶</button>}
          </>}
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

/* ========================= PHẦN 2: GIẢI MÃ BỨC THƯ CỦA MARY ========================= */
const LETTER = {
  to: 'sue@fastmail.com',
  subject: 'A water puppet show',
  greet: 'Dear Sue,',
  paras: [
    ['How are things with you?', 'I arrived in Viet Nam three days ago, and everything is perfect.'],
    ['Yesterday I went to see a puppet show at a theatre in the centre of Ha Noi.', 'The show was fantastic!', 'The artists performed the show in a pool.',
      'They stood behind a screen.', 'They used strings under the water to control the puppets and make them move on the water!',
      'The show was about rice farming and a festival in a village.', 'People say that these shows are normally about everyday life in the countryside of Viet Nam.',
      'Water puppetry is a special traditional art form.', 'People love it, and most tourists coming to Viet Nam love to see it.', 'I wish you were here with me.', 'See you next week.']
  ],
  close: ['Love,', 'Mary']
};
const VOCAB = DECK ? DECK.vocab : {
  'puppet show': { type: 'n.', vi: 'buổi biểu diễn múa rối' },
  'theatre': { type: 'n.', vi: 'nhà hát' },
  'fantastic': { type: 'adj.', vi: 'tuyệt vời' },
  'performed': { type: 'v.', vi: 'biểu diễn (quá khứ của perform)' },
  'screen': { type: 'n.', vi: 'tấm màn che, tấm mành' },
  'strings': { type: 'n.', vi: 'những sợi dây' },
  'control': { type: 'v.', vi: 'điều khiển' },
  'festival': { type: 'n.', vi: 'lễ hội' },
  'traditional': { type: 'adj.', vi: 'truyền thống' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(puppet show|theatre|fantastic|performed|screen|strings|control|festival|traditional)\b/g;
// Câu bằng chứng: chỉ số câu trong thư (đếm liên tục qua các đoạn: 0-1 đoạn 1, 2-12 đoạn 2)
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'Mary arrived in Viet Nam three days ago.', answer: 'True', ev: 1,
    explain: 'Đúng. Mary viết: "I arrived in Viet Nam three days ago" (Tôi đến Việt Nam ba ngày trước).' },
  { type: 'tf', q: 'The artists stood in front of the screen.', answer: 'False', ev: 5,
    explain: 'Sai. Các nghệ nhân đứng SAU tấm mành (behind a screen), không phải phía trước.' },
  { type: 'gap', q: 'The artists performed the show in a ____.', options: ['pool', 'park', 'school', 'market'], answer: 'pool', ev: 4,
    explain: 'Các nghệ nhân biểu diễn trong một hồ nước (pool).' },
  { type: 'gap', q: 'They used ____ under the water to control the puppets.', options: ['strings', 'boats', 'lights', 'fans'], answer: 'strings', ev: 6,
    explain: 'Họ dùng dây (strings) dưới nước để điều khiển con rối.' },
  { type: 'mc', q: 'Where did Mary see the puppet show?', options: ['At a theatre in the centre of Ha Noi', 'At a village festival', 'At a school in Ha Noi', 'On a farm in the countryside'], answer: 'At a theatre in the centre of Ha Noi', ev: 2,
    explain: 'Mary xem múa rối ở một nhà hát (theatre) tại trung tâm Hà Nội.' },
  { type: 'mc', q: 'What was the show about?', options: ['Rice farming and a festival in a village', 'Everyday life in a big city', 'Tourists in Viet Nam', 'A trip to Ha Noi'], answer: 'Rice farming and a festival in a village', ev: 7,
    explain: 'Buổi diễn kể về trồng lúa và một lễ hội ở làng quê.' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "Mary did not like the puppet show.", answer: "False", ev: 3,
    explain: "Sai. Mary viết: \"The show was fantastic!\" (Buổi diễn thật tuyệt vời!)." },
  { type: 'tf', q: "Water puppet shows are normally about life in the countryside.", answer: "True", ev: 8,
    explain: "Đúng. Các buổi diễn thường kể về cuộc sống hằng ngày ở vùng nông thôn (countryside) Việt Nam." },
  { type: 'tf', q: "Most tourists coming to Viet Nam do not want to see water puppetry.", answer: "False", ev: 10,
    explain: "Sai. Hầu hết du khách đến Việt Nam đều thích xem múa rối nước (love to see it)." },
  { type: 'tf', q: "Mary will see Sue next week.", answer: "True", ev: 12,
    explain: "Đúng. Cuối thư Mary viết: \"See you next week\" (Hẹn gặp bạn tuần sau)." },
  { type: 'gap', q: "Mary saw the puppet show at a ____ in the centre of Ha Noi.", options: ["theatre", "museum", "hotel", "market"], answer: "theatre", ev: 2,
    explain: "Mary xem múa rối ở một nhà hát (theatre) tại trung tâm Hà Nội." },
  { type: 'gap', q: "The artists stood ____ a screen.", options: ["behind", "on", "under", "above"], answer: "behind", ev: 5,
    explain: "Các nghệ nhân đứng phía sau (behind) tấm mành." },
  { type: 'gap', q: "Water puppetry is a special traditional ____ form.", options: ["art", "food", "sport", "school"], answer: "art", ev: 9,
    explain: "Múa rối nước là một loại hình nghệ thuật (art form) truyền thống đặc biệt." },
  { type: 'gap', q: "The show was about rice farming and a ____ in a village.", options: ["festival", "wedding", "market", "school"], answer: "festival", ev: 7,
    explain: "Buổi diễn kể về trồng lúa và một lễ hội (festival) ở làng." },
  { type: 'mc', q: "What does Mary say about her stay in Viet Nam?", options: ["Everything is perfect.", "The weather is too hot.", "The food is not good.", "She wants to go home now."], answer: "Everything is perfect.", ev: 1,
    explain: "Mary viết: \"everything is perfect\" (mọi thứ đều hoàn hảo)." },
  { type: 'mc', q: "When did Mary go to see the puppet show?", options: ["Yesterday", "Three days ago", "Last week", "Last month"], answer: "Yesterday", ev: 2,
    explain: "Mary đi xem múa rối hôm qua (yesterday). Three days ago là lúc cô đến Việt Nam." },
  { type: 'mc', q: "What did the artists use the strings for?", options: ["To control the puppets", "To catch fish in the pool", "To move the screen", "To decorate the theatre"], answer: "To control the puppets", ev: 6,
    explain: "Các nghệ nhân dùng dây dưới nước để điều khiển con rối (control the puppets)." },
  { type: 'mc', q: "Where did the puppets move?", options: ["On the water", "On a road", "Behind the theatre", "In a rice field"], answer: "On the water", ev: 6,
    explain: "Các nghệ nhân làm con rối chuyển động trên mặt nước (move on the water)." }
];
const PER = 6;   // số câu mỗi lần chơi

function Words({ text, onWord }) {
  return text.split(VOCAB_RE).map((p, j) => VOCAB[p]
    ? <button key={j} type="button" onClick={e => onWord(p, e.currentTarget)}
        className="underline decoration-2 decoration-amber-600 underline-offset-4 font-bold text-inherit hover:text-amber-700 rounded">{p}</button>
    : <React.Fragment key={j}>{p}</React.Fragment>);
}
const READ_ID = i => i === 0 ? 'l-subj' : i === 1 ? 'l-greet' : i === 15 ? 'l-close' : 's' + (i - 2);
function Letter(props) {   // DECK: đề tùy chỉnh → bài đọc chung
  return DECK ? <DeckPassage deck={DECK} marks={props.marks} focus={props.focus} render={t => <Words text={t} onWord={props.onWord} />} /> : <LetterOrig {...props} />;
}
function LetterOrig({ marks, focus, onWord, cur }) {
  let n = -1;
  const rd = id => (cur >= 0 && READ_ID(cur) === id ? READING_CLS : '');
  return (
    <div className="text-[18px] leading-8 text-slate-900" lang="en">
      <div className="text-[15px] leading-6 border-b-2 border-slate-300 pb-2 mb-3 font-mono">
        <p><span className="text-slate-500">To:</span> {LETTER.to}</p>
        <p id="l-subj" className={rd('l-subj')}><span className="text-slate-500">Subject:</span> <Words text={LETTER.subject} onWord={onWord} /></p>
      </div>
      <p id="l-greet" className={`mb-2 ${rd('l-greet')}`}>{LETTER.greet}</p>
      {LETTER.paras.map((para, pi) => (
        <p key={pi} className="mb-3">{para.map(s => { n += 1; const i = n; return (
          <React.Fragment key={i}>
            <span id={'s' + i} className={`rounded px-0.5 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${rd('s' + i)}`}><Words text={s} onWord={onWord} /></span>{' '}
          </React.Fragment>); })}</p>))}
      <p id="l-close" className={rd('l-close')}>{LETTER.close[0]}<br />{LETTER.close[1]}</p>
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

  const openWord = (word, el) => { Sound.play('mo'); const r = el.getBoundingClientRect(); setPop({ word, x: r.left + r.width / 2, y: r.bottom, top: r.top }); };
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
    Sound.play('mo');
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
          <h2 className="font-pixel text-2xl text-yellow-200">✉️ Bức thư của Mary</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Letter marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🎎 Giải mã bức thư của Mary</h2>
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
                <p className="text-sm text-yellow-200 mt-1">Câu chứa đáp án đã được tô vàng trong bức thư.</p>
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
            <p className="mt-4 text-[17px]">{right === QS.length ? 'Xuất sắc! Em đã giải mã trọn bức thư của Mary.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bức thư thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
const PRACTICE_TEXTS = LETTER.paras.flat();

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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">WATER PUPPETS</h1>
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
