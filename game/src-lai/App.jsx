/* =====================================================================
   LAI'S VILLAGE IN TUYEN QUANG — Bài 30, Lớp 8, Unit 4 (Ethnic groups of Viet Nam) · Getting Started
   Phần 1: Intro canvas 320x180 (4 cảnh) có lời thoại giọng AI Kokoro: Tom am_puck (như bài 25), Lai bm_fable (bạn nam), câu hướng dẫn af_heart.
   Phần 2: Game bài học "Khám phá văn hoá người Tày" (Tailwind, 2 cột), hội thoại Tom – Lai, nút Nghe cả bài. Phần 3: Luyện tập.
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (4/12/2026); nhân vật Tom, Lai gảy đàn, cảnh trong nhà sàn, múa, tờ quảng cáo là ảnh Gemini riêng (SPR).
   Xoá ảnh trong modal → canvas tự vẽ pixel art. Âm thanh retro tự tạo bằng Web Audio (tiếng đàn tính ngũ cung 8-bit).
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
import IMG_LAI from './img/lai.png';
import IMG_DANTINH from './img/dantinh.png';
import IMG_RICE from './img/rice.png';
import IMG_HOUSE from './img/house.webp';
import IMG_TOM from './img/tom.png';
import IMG_LAIPLAY from './img/laiplay.png';
import IMG_DANCERS from './img/dancers.png';
import IMG_BROCHURE from './img/brochure.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/stage.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  tuyenQuangBg: IMG_VILLAGE,      // Bản làng Tuyên Quang & ruộng bậc thang (16:9)
  laiPortrait: IMG_LAI,           // Chân dung bạn Lai (PNG tách nền, toàn thân)
  danTinhSprite: IMG_DANTINH,     // Đàn tính (PNG tách nền)
  stickyRiceSprite: IMG_RICE      // Đĩa xôi ngũ sắc (PNG tách nền)
};
const ASSET_INFO = {
  tuyenQuangBg: { name: 'Bản làng Tuyên Quang & ruộng bậc thang', hint: 'Ảnh ngang 16:9 (vd 320x180)' },
  laiPortrait: { name: 'Chân dung bạn Lai', hint: 'PNG nền trong suốt, đứng toàn thân' },
  danTinhSprite: { name: 'Đàn tính (tách nền)', hint: 'PNG nền trong suốt, dựng đứng' },
  stickyRiceSprite: { name: 'Đĩa xôi ngũ sắc (tách nền)', hint: 'PNG nền trong suốt' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-30';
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
    tinh: (() => { let k = 0; const PENTA = [392, 440, 523, 587, 659, 784, 659, 587, 523, 440]; // ngũ cung: gảy đàn tính 8-bit (dây gảy tắt nhanh + bồi âm)
      return () => { const f = PENTA[k++ % PENTA.length]; tone('triangle', f * 1.01, f, 0.5, 0.16); tone('square', f * 2, 0, 0.09, 0.04); noise(0.02, 2500, 2, 0.06); }; })(),
    unlock: () => [659, 784, 988, 1319].forEach((f, i) => tone('square', f, 0, 0.12, 0.1, i * 0.06)),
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
Object.entries({ house: IMG_HOUSE, tom: IMG_TOM, laiplay: IMG_LAIPLAY, dancers: IMG_DANCERS, brochure: IMG_BROCHURE })
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const okImg = im => im && im.complete && im.naturalWidth > 0;
/* Khung chân dùng cho chuyển động đi bộ (đo trên ảnh Gemini đã cắt, tỉ lệ 0–1) */
const RIG = { tom: { hip: 0.6, legs: [[0.06, 0.37, 0.66]], cuts: [0, 1] }, lai: { hip: 0.62, legs: [[0.05, 0.375, 0.68]], cuts: [0, 1] } };

/* Người đi bộ: bước chân khớp quãng đường (không trượt), dừng thì đứng thở nhẹ (cách làm giống bài 7) */
const WALK = { st: -1, last: 0, c: {} };
function walkers(p, t, st, list, imgOf) {
  if (WALK.st !== st) { WALK.st = st; WALK.last = t; WALK.c = {}; }
  const dt = Math.min(60, Math.max(0, t - WALK.last)); WALK.last = t;
  list.map(sp => {
    const c = WALK.c[sp.k] || (WALK.c[sp.k] = { u: reduceMotion ? 1 : 0, ph: 0, amp: 0 });
    const len = Math.hypot(sp.to[0] - sp.from[0], sp.to[1] - sp.from[1]) || 1;
    const moving = c.u < 1 && t - st > (sp.delay || 0);
    if (moving) { const ds = 0.00088 * sp.h * dt; c.u = Math.min(1, c.u + ds / len); c.ph += (ds / sp.h) / 0.42 * Math.PI; }
    c.amp += ((moving ? 1 : 0) - c.amp) * Math.min(1, dt / 140);
    if (!moving && c.amp < 0.03) { c.amp = 0; c.ph = Math.round(c.ph / Math.PI) * Math.PI; }
    return { sp, c, x: sp.from[0] + (sp.to[0] - sp.from[0]) * c.u, by: sp.from[1] + (sp.to[1] - sp.from[1]) * c.u };
  }).sort((a, b) => a.by - b.by).forEach(({ sp, c, x, by }) => {
    const im = imgOf(sp.k); if (!okImg(im)) return;
    p.g.globalAlpha = 0.25; p.disc(Math.round(x), Math.round(by), Math.round(sp.h * 0.17), Math.max(1, Math.round(sp.h * 0.03)), '#000'); p.g.globalAlpha = 1;
    const rig = sp.rig && sp.rigFor === im.src ? sp.rig : { hip: 0.98, legs: [], cuts: [0, 1] }; // ảnh giáo viên tải lên: chỉ nhún cả người
    walkSprite(p.g, im, rig, x, by + 1, sp.h, sp.h, t + (sp.k === 'lai' ? 400 : 0), false, { phase: c.ph, amp: c.amp, mode: 'side' });
  });
}

/* ========================= TRANH PIXEL BÀI 30 ========================= */
/* Mây trôi kiểu 16-bit: nhiều múi, đáy xanh nhạt */
function cloud(p, x, y, s, a = 0.92) {
  const { disc, g } = p; g.globalAlpha = a;
  [[-10, 2, 8, 4], [0, -2, 10, 6], [11, 1, 8, 5], [0, 4, 16, 3]].forEach(([dx, dy, rx, ry]) => disc(Math.round(x + dx * s), Math.round(y + dy * s), Math.round(rx * s), Math.max(1, Math.round(ry * s)), '#ffffff'));
  disc(Math.round(x), Math.round(y + 5 * s), Math.round(15 * s), Math.max(1, Math.round(2 * s)), '#cfe6f5');
  g.globalAlpha = 1;
}
function skyLife(p, t, n = 3) { // mây trôi chậm + đàn chim nhỏ bay qua
  for (let i = 0; i < n; i++) { const sp = 0.004 + i * 0.0015, x = ((t * sp + i * 140) % 420) - 50; cloud(p, x, 10 + i * 11, 0.8 + (i % 2) * 0.3, 0.75); }
  if (reduceMotion) return;
  for (let i = 0; i < 4; i++) {
    const bx = ((t / 45 + i * 13) % 460) - 60, by = 26 + i * 4 + Math.sin(t / 500 + i) * 2, w = Math.sin(t / 120 + i) > 0 ? 1 : 0;
    p.R(bx, by + w, 2, 1, '#2b2b3a'); p.R(bx + 2, by + 1 - w, 1, 1, '#2b2b3a'); p.R(bx + 3, by + w, 2, 1, '#2b2b3a');
  }
}
function smoke(p, t, x, y) { // khói bếp bốc lên từ mái nhà sàn
  if (reduceMotion) return;
  for (let i = 0; i < 6; i++) {
    const k = ((t / 2600) + i / 6) % 1; p.g.globalAlpha = 0.35 * (1 - k);
    p.disc(Math.round(x + Math.sin(t / 700 + i) * 3 + k * 10), Math.round(y - k * 30), Math.round(2 + k * 4), Math.round(2 + k * 3), '#e8e8ef');
  }
  p.g.globalAlpha = 1;
}
/* Bản làng tự vẽ (khi chưa có ảnh): núi, ruộng bậc thang, nhà sàn, lối đất */
function drawVillageFallback(p, t) {
  const { R, disc, sky } = p;
  sky(0, 96, '#6fb6e8', '#d9f0ff');
  for (let x = 0; x < W; x++) { const h1 = 40 + Math.sin(x / 37) * 10 + Math.sin(x / 13) * 3; R(x, 96 - h1, 1, h1, '#7fa4c4'); }
  for (let x = 0; x < W; x++) { const h2 = 22 + Math.sin(x / 23 + 2) * 7; R(x, 104 - h2, 1, h2, '#4e8f4a'); }
  for (let i = 0; i < 7; i++) { const y = 70 + i * 9; for (let x = 120; x < W; x += 1) { const off = Math.sin((x + i * 30) / 40) * 3; R(x, y + off, 1, 8, i % 2 ? '#7cc24f' : '#a2d95e'); R(x, y + off, 1, 1, '#4b8a35'); } }
  R(0, 132, W, H - 132, '#a5733f'); for (let x = 0; x < W; x += 9) R(x + (x % 2) * 3, 140 + (x % 4) * 6, 5, 1, '#8b5d30');
  // nhà sàn
  const hx = 18, hy = 52;
  for (let i = 0; i < 6; i++) R(hx + 4 + i * 16, hy + 34, 3, 42, '#5b3a1e');
  R(hx, hy + 20, 96, 16, '#8a5a2e'); for (let x = hx; x < hx + 96; x += 6) R(x, hy + 20, 1, 16, '#6b4422');
  for (let i = 0; i < 18; i++) R(hx - 8 + i, hy + 20 - i, 112 - i * 2, 1, i % 3 ? '#6b5a3a' : '#55472d');
  for (let i = 0; i < 6; i++) R(hx + 40, hy + 40 + i * 6, 14, 2, '#7a4f28');
  R(hx + 40, hy + 36, 2, 40, '#7a4f28'); R(hx + 52, hy + 36, 2, 40, '#7a4f28');
  // chuối, tre
  for (let i = 0; i < 5; i++) { const bx = 128 + i * 6; R(bx, 70, 2, 62, '#3f7d32'); disc(bx, 70, 5, 3, '#5da84a'); }
  disc(230, 120, 18, 10, '#2f7a3a');
}
function village(p, t, imgs) {
  if (okImg(imgs.tuyenQuangBg)) cover(p.g, imgs.tuyenQuangBg, 0, 0, W, H);
  else drawVillageFallback(p, t);
  smoke(p, t, 52, 30);
  skyLife(p, t);
}
/* Lai tự vẽ (khi chưa có ảnh): bạn nam người Tày, áo cánh chàm ngắn, quần chàm, tóc ngắn */
function drawLaiFallback(p, x, by, t) {
  const { R, disc } = p, b = reduceMotion ? 0 : Math.round(Math.sin(t / 500));
  R(x - 7, by - 22, 6, 20, '#1f2347'); R(x + 1, by - 22, 6, 20, '#1f2347');                 // quần chàm
  R(x - 8, by - 2, 7, 2, '#3a3a4a'); R(x + 1, by - 2, 7, 2, '#3a3a4a');                     // giày vải
  R(x - 8, by - 40 + b, 16, 19, '#27306b'); R(x - 8, by - 40 + b, 2, 19, '#1b2250');         // áo cánh chàm
  for (let i = 0; i < 4; i++) R(x, by - 37 + i * 4 + b, 1, 1, '#c9d2ff');                    // khuy áo
  R(x - 8, by - 27 + b, 16, 2, '#3a3150');                                                    // thắt lưng vải
  disc(x, by - 46 + b, 6, 6, '#e9bf94'); R(x - 6, by - 53 + b, 12, 4, '#15151f'); R(x - 6, by - 50 + b, 2, 3, '#15151f'); // mặt, tóc ngắn
  R(x - 3, by - 47 + b, 2, 2, '#1a1a1a'); R(x + 2, by - 47 + b, 2, 2, '#1a1a1a'); R(x - 2, by - 43 + b, 4, 1, '#b5524a');
  R(x + 8, by - 42 + b, 3, 10, '#27306b'); R(x + 9, by - 46 + b, 3, 4, '#e9bf94');           // tay vẫy
}
function lai(p, imgs, x, by, h, t) {
  if (okImg(imgs.laiPortrait)) {
    const b = reduceMotion ? 0 : (Math.sin(t / 900) + 1) * 0.5;
    p.g.globalAlpha = 0.25; p.disc(x, by, Math.round(h * 0.17), 2, '#000'); p.g.globalAlpha = 1;
    contain(p.g, imgs.laiPortrait, x, by - b, h * 0.7, h);
  } else drawLaiFallback(p, x, by, t);
}
/* Đàn tính tự vẽ */
function drawDanTinhFallback(p, cx, by, h) {
  const { R, disc } = p, s = h / 60;
  disc(cx, Math.round(by - 9 * s), Math.round(9 * s), Math.round(9 * s), '#7a4a22'); disc(cx, Math.round(by - 9 * s), Math.round(7 * s), Math.round(7 * s), '#c58b4a');
  R(cx - 1, by - 58 * s, 2, 50 * s, '#8a5a2e'); R(cx - 4, by - 56 * s, 8, 2, '#5b3a1e'); R(cx - 4, by - 50 * s, 8, 2, '#5b3a1e');
  R(cx - 1, by - 52 * s, 1, 44 * s, '#e9e2c8'); R(cx + 1, by - 52 * s, 1, 44 * s, '#e9e2c8');
}
function danTinh(p, imgs, cx, by, h) { if (okImg(imgs.danTinhSprite)) contain(p.g, imgs.danTinhSprite, cx, by, h * 0.5, h); else drawDanTinhFallback(p, cx, by, h); }
/* Xôi ngũ sắc tự vẽ */
function drawRiceFallback(p, cx, by, w) {
  const { disc } = p, s = w / 60;
  disc(cx, Math.round(by - 8 * s), Math.round(30 * s), Math.round(9 * s), '#a87a3e'); disc(cx, Math.round(by - 10 * s), Math.round(26 * s), Math.round(7 * s), '#3f8f4e');
  ['#d8343f', '#f4c430', '#7b3fa0', '#7cc24f', '#f7f3e8'].forEach((c, i) => disc(Math.round(cx - 16 * s + i * 8 * s), Math.round(by - 13 * s), Math.round(6 * s), Math.round(5 * s), c));
}
function rice(p, imgs, cx, by, w) { if (okImg(imgs.stickyRiceSprite)) contain(p.g, imgs.stickyRiceSprite, cx, by, w, w * 0.8); else drawRiceFallback(p, cx, by, w); }
/* Trong nhà sàn (ảnh Gemini, có dự phòng) + lửa bếp bập bùng */
function house(p, t) {
  const { R, disc, g } = p;
  if (ready('house')) cover(g, SPR.house, 0, 0, W, H);
  else { p.sky(0, H, '#5a3a20', '#8a5a2e'); R(176, 40, 120, 90, '#7cc24f'); R(0, 134, W, 46, '#6b4422'); }
  const f = reduceMotion ? 0.5 : (Math.sin(t / 90) + Math.sin(t / 37) + 2) / 4;
  g.globalAlpha = 0.18 + f * 0.12; disc(92, 130, 34, 16, '#ffb347'); g.globalAlpha = 1;               // ánh lửa hắt lên sàn
  if (!reduceMotion) for (let i = 0; i < 6; i++) { const k = ((t / 700) + i / 6) % 1; g.globalAlpha = 1 - k; R(88 + Math.sin(t / 150 + i * 2) * 4, 128 - k * 16, 1, 1, i % 2 ? '#ffd23f' : '#ff7b2e'); } // tàn lửa
  g.globalAlpha = 1;
}
/* Nốt nhạc bay lên khi gảy đàn */
function notes(p, t, x, y, on) {
  if (reduceMotion || !on) return;
  for (let i = 0; i < 4; i++) {
    const k = ((t / 1400) + i / 4) % 1, nx = x + Math.sin(t / 300 + i * 2) * 6 + i * 4, ny = y - k * 40;
    p.g.globalAlpha = 1 - k; const c = ['#ffd23f', '#9bd1ff', '#ff9fc0', '#7dffa4'][i];
    p.R(nx, ny, 3, 2, c); p.R(nx + 2, ny - 6, 1, 6, c); p.R(nx + 3, ny - 6, 2, 1, c);
  }
  p.g.globalAlpha = 1;
}
/* Ô mở khoá văn hoá (cảnh 3) */
function unlockCard(p, imgs, i, x, y, open, t, openT) {
  const { R, g } = p, w = 62, h = 56;
  const pop = open ? Math.min(1, (t - openT) / 300) : 1, sc = open && !reduceMotion ? 1 + (1 - pop) * 0.25 : 1;
  g.save(); g.translate(x + w / 2, y + h / 2); g.scale(sc, sc); g.translate(-(x + w / 2), -(y + h / 2));
  R(x - 2, y - 2, w + 4, h + 4, '#0f0c18'); R(x, y, w, h, open ? '#f6e7c1' : '#2a2438'); R(x + 2, y + 2, w - 4, h - 4, open ? '#fff4d6' : '#3a3150');
  if (open) {
    if (i === 0 && ready('dancers')) contain(g, SPR.dancers, x + w / 2, y + h - 4, w - 8, h - 8);
    if (i === 1) danTinh(p, imgs, x + w / 2, y + h - 3, h - 6);
    if (i === 2) rice(p, imgs, x + w / 2, y + h - 6, w - 12);
    if (!reduceMotion && t - openT < 900) for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28, r = 8 + (t - openT) / 30; g.globalAlpha = 1 - (t - openT) / 900; R(x + w / 2 + Math.cos(a) * r, y + h / 2 + Math.sin(a) * r, 2, 2, '#ffd23f'); }
    g.globalAlpha = 1;
  } else { R(x + w / 2 - 6, y + 22, 12, 10, '#8a7fa8'); R(x + w / 2 - 4, y + 16, 8, 2, '#8a7fa8'); R(x + w / 2 - 4, y + 16, 2, 7, '#8a7fa8'); R(x + w / 2 + 2, y + 16, 2, 7, '#8a7fa8'); R(x + w / 2 - 1, y + 25, 2, 3, '#2a2438'); }
  g.restore();
}
/* Bưu thiếp (cảnh 4) */
function postcard(p, t, imgs) {
  const { R, g } = p;
  p.sky(0, H, '#7cc6f0', '#e7f6ff'); skyLife(p, t, 4);
  R(14, 12, 292, 156, '#0f0c18'); R(16, 14, 288, 152, '#fff8e6'); R(16, 14, 288, 3, '#e9d6a8');
  // ảnh bản làng bên trái (viền trắng)
  R(22, 22, 132, 112, '#ffffff'); R(22, 22, 132, 112, '#d9cfb8'); R(24, 24, 128, 108, '#ffffff');
  g.save(); g.beginPath(); g.rect(27, 27, 122, 102); g.clip();
  if (okImg(imgs.tuyenQuangBg)) cover(g, imgs.tuyenQuangBg, 27, 27, 122, 102); else { g.translate(27, 27); g.scale(122 / W, 102 / H); drawVillageFallback(p, t); }
  g.restore();
  if (okImg(imgs.laiPortrait)) contain(g, imgs.laiPortrait, 128, 128, 30, 50); else drawLaiFallback(p, 128, 128, t);
  // đường kẻ địa chỉ + tem
  for (let i = 0; i < 4; i++) R(172, 120 + i * 11, 120, 1, '#c9b98f');
  R(160, 24, 1, 136, '#d9cfb8');
  R(262, 22, 36, 44, '#c8102e'); for (let i = 0; i < 9; i++) { R(262 + i * 4, 21, 2, 2, '#fff8e6'); R(262 + i * 4, 65, 2, 2, '#fff8e6'); }
  R(265, 25, 30, 38, '#fff4d6'); danTinh(p, imgs, 280, 61, 34);
  g.globalAlpha = 0.7; p.disc(258, 62, 11, 11, '#8a4a2a'); p.disc(258, 62, 10, 10, '#fff8e6'); p.disc(258, 62, 7, 7, '#8a4a2a'); p.disc(258, 62, 6, 6, '#fff8e6'); for (let i = 0; i < 3; i++) p.R(226, 56 + i * 5, 20, 1, '#8a4a2a'); g.globalAlpha = 1; // dấu bưu điện
  if (okImg(imgs.stickyRiceSprite)) contain(g, imgs.stickyRiceSprite, 52, 160, 44, 30); else drawRiceFallback(p, 52, 160, 40);
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  title: { who: 'Lai · Tuyen Quang', v: 'v1',
    en: "I'm Lai from Tuyen Quang. I'm from the [Tay ethnic group]. We are the [second largest] ethnic group in Viet Nam, only after the Kinh.",
    vi: 'Mình là Lai đến từ Tuyên Quang. Mình là [người dân tộc Tày]. Dân tộc mình [lớn thứ hai] ở Việt Nam, chỉ sau người Kinh.' },
  brochure: { who: 'Tom', v: 'v2',
    en: 'Oh ... I once saw a bamboo house on [high posts] in a [travel brochure]. Do you live in a home like that?',
    vi: 'Ồ… mình từng thấy một ngôi nhà tre trên [cột cao] trong một [tờ quảng cáo du lịch]. Cậu có sống trong ngôi nhà như thế không?' },
  ask: { who: 'Câu hỏi', v: 'n1', en: 'What do we call a bamboo house on [high posts]? Choose the right name!', vi: 'Ngôi nhà tre trên [cột cao] gọi là gì? Chọn đúng tên nhé!' },
  aptNo: { who: 'Câu hỏi', v: 'n2', en: 'Not an apartment! Try again.', vi: 'Không phải căn hộ chung cư đâu! Thử lại nhé.' },
  stilt: { who: 'Lai', v: 'v3', en: 'Yes, we call it a "[stilt house]". Our house [overlooks] [terraced fields].', vi: 'Đúng vậy, chúng mình gọi đó là "[nhà sàn]". Nhà mình [nhìn ra] [ruộng bậc thang].' },
  village: { who: 'Lai', v: 'v4', en: "It's [peaceful]. There are [16 houses] in my village. We live very [close to nature].", vi: 'Ở đó rất [yên bình]. Làng mình có [16 nóc nhà]. Chúng mình sống rất [gần gũi với thiên nhiên].' },
  culture: { who: 'Tom', v: 'v5', en: 'Can you tell me something about your [culture]?', vi: 'Cậu kể cho mình nghe về [văn hoá] của các cậu được không?' },
  hold: { who: 'Lai', v: 'v6', en: 'Certainly. We have our own [culture].', vi: 'Tất nhiên rồi. Chúng mình có nền [văn hoá] riêng của mình.' },
  c1: { who: 'Lai', v: 'v7', en: 'You can see it in our [folk dances],', vi: 'Bạn có thể thấy điều đó qua những [điệu múa dân gian],' },
  c2: { who: 'Lai', v: 'v8', en: '[musical instruments] like the [dan tinh],', vi: '[nhạc cụ] như [đàn tính],' },
  c3: { who: 'Lai', v: 'v9', en: 'and our special [five-colour sticky rice].', vi: 'và món [xôi ngũ sắc] đặc biệt của chúng mình.' },
  card: { who: 'Tom', v: 'v10', en: 'It sounds interesting. I [hope to visit] Tuyen Quang one day.', vi: 'Nghe thú vị quá. Mình [mong được đến thăm] Tuyên Quang một ngày nào đó.' }
};
const CULTURE = [{ en: 'Folk dances', vi: 'Điệu múa dân gian' }, { en: 'Musical instruments: Dan tinh', vi: 'Nhạc cụ: đàn tính' }, { en: 'Special five-colour sticky rice', vi: 'Xôi ngũ sắc đặc biệt' }];
const CARD_WORDS = [
  { en: 'Tay ethnic group', vi: 'dân tộc Tày' }, { en: 'stilt house', vi: 'nhà sàn' },
  { en: 'terraced fields', vi: 'ruộng bậc thang' }, { en: 'five-colour sticky rice', vi: 'xôi ngũ sắc' }
];
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', met: 0, step: 0, explore: 0, music: 0, holding: false, open: [0, 0, 0], shake: 0, fade: 0, next: null, st: 0, drawn: '' });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.title);
  const [met, setMet] = useState(false);
  const [step, setStep] = useState(0);          // cảnh 2: 0 = chọn tên nhà, 1 = đã chọn đúng, 2 = đã khám phá
  const [pct, setPct] = useState(0);
  const [opened, setOpened] = useState(0);

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const say = useCallback(s => { if (Nghe.cho(() => say(s))) return; Nghe.moi(started, () => say(s)); setSub(s); if (started.current) Sound.voice(s.v, plainText(s.en)); }, []);
  const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []);
  useEffect(() => {
    const g = G.current;
    if (scene === 'title') { say(SUBS.title); }
    if (scene === 'village') { g.step = 0; setStep(0); say(SUBS.brochure); }
    if (scene === 'culture') { g.music = 0; g.holding = false; g.open = [0, 0, 0]; setPct(0); setOpened(0); say(SUBS.culture); setTimeout(() => G.current.scene === 'culture' && G.current.music === 0 && say(SUBS.hold), 3200); }
    if (scene === 'card') { say(SUBS.card); saveProgress({ story: 1 }); }
  }, [scene, say]);
  useEffect(() => () => { Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(KX, 0, 0, KX, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, pluck = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.imageSmoothingEnabled = false;
      if (g.drawn !== g.scene) { g.drawn = g.scene; g.st = now; }
      // ---- Cập nhật: giữ nút gảy đàn tính ----
      if (g.scene === 'culture' && g.holding && g.music < 1) {
        g.music = Math.min(1, g.music + dt / 6000);
        pluck += dt; if (pluck > 260) { pluck = 0; Sound.play('tinh'); }
        const v = Math.floor(g.music * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.music);
        [0.33, 0.66, 1].forEach((th, i) => {
          if (g.music >= th && !g.open[i]) {
            g.open[i] = now; setOpened(i + 1); Sound.play('unlock'); say([SUBS.c1, SUBS.c2, SUBS.c3][i]);
            if (i === 2) { g.holding = false; setTimeout(() => Sound.play('done'), 2600); }
          }
        });
      }
      // ---- Vẽ ----
      if (g.scene === 'title') {
        village(p, now, I);
        walkers(p, now, g.st, [{ k: 'tom', from: [-30, 176], to: [176, 176], h: 60, delay: 400, rig: RIG.tom, rigFor: IMG_TOM }], () => SPR.tom);
        if (g.met) { const k = Math.min(1, (now - g.met) / 500); ctx.globalAlpha = 0.35 * k; p.disc(236, 140, 26 + (reduceMotion ? 0 : Math.sin(now / 250) * 2), 40, '#fff27a'); ctx.globalAlpha = 1; }
        lai(p, I, 236, 176, 66, now);
      } else if (g.scene === 'village') {
        village(p, now, I);
        // nhà sàn được chọn đúng: khung vàng nhấp nháy quanh nhà; khám phá: mũi tên chỉ ruộng bậc thang + 16 nóc nhà
        if (g.step >= 1) {
          const a = reduceMotion ? 1 : 0.6 + Math.sin(now / 200) * 0.4; ctx.globalAlpha = a;
          p.R(2, 30, 104, 2, '#ffd23f'); p.R(2, 30, 2, 100, '#ffd23f'); p.R(104, 30, 2, 100, '#ffd23f'); p.R(2, 128, 104, 2, '#ffd23f'); ctx.globalAlpha = 1;
        }
        if (g.step >= 2) {
          const k = Math.min(1, (now - g.explore) / 1600), n = Math.floor(k * 16);
          const ay = 60 + (reduceMotion ? 0 : Math.round(Math.sin(now / 250) * 2));
          p.R(196, ay - 14, 3, 10, '#ffd23f'); [[-3, 0], [-2, 1], [-1, 2], [0, 3], [1, 2], [2, 1], [3, 0]].forEach(([dx, dy]) => p.R(197 + dx, ay - 4 + dy, 1, 1, '#ffd23f'));
          for (let i = 0; i < n; i++) { const hx = 114 + (i % 8) * 12, hy = 3 + Math.floor(i / 8) * 11; p.R(hx, hy + 4, 9, 4, '#8a5a2e'); for (let j = 0; j < 5; j++) p.R(hx - 1 + j, hy + 4 - j, 11 - j * 2, 1, '#55472d'); p.R(hx + 1, hy + 8, 1, 2, '#5b3a1e'); p.R(hx + 7, hy + 8, 1, 2, '#5b3a1e'); }
        }
        walkers(p, now, g.st, [
          { k: 'tom', from: [-64, 176], to: [202, 176], h: 60, delay: 250, rig: RIG.tom, rigFor: IMG_TOM },
          { k: 'lai', from: [-30, 177], to: [238, 177], h: 62, delay: 0, rig: RIG.lai, rigFor: IMG_LAI }], k => (k === 'tom' ? SPR.tom : I.laiPortrait));
        if (!okImg(I.laiPortrait)) drawLaiFallback(p, 236, 177, now);
        if (g.step === 0 && ready('brochure')) { // tờ quảng cáo du lịch Tom từng xem
          const k = reduceMotion ? 1 : Math.min(1, (now - g.st) / 600), bob = reduceMotion ? 0 : Math.sin(now / 400) * 1.5;
          ctx.globalAlpha = k; p.R(226, 10, 86, 64, '#0f0c18'); p.R(228, 12, 82, 60, '#fff4d6'); contain(ctx, SPR.brochure, 269, 68 + bob, 76, 54); ctx.globalAlpha = 1;
        }
        if (g.shake && now - g.shake < 400 && !reduceMotion) { ctx.globalAlpha = 0.25; p.R(0, 0, W, H, '#ff3b3b'); ctx.globalAlpha = 1; }
      } else if (g.scene === 'culture') {
        house(p, now);
        if (g.open[2]) { const k = Math.min(1, (now - g.open[2]) / 500); ctx.globalAlpha = k; rice(p, I, 120, 176, 52); ctx.globalAlpha = 1; }
        walkers(p, now, g.st, [{ k: 'tom', from: [-30, 178], to: [64, 178], h: 64, delay: 300, rig: RIG.tom, rigFor: IMG_TOM }], () => SPR.tom);
        // Lai ngồi gảy đàn tính: lắc lư theo nhịp khi đang chơi
        const playing = g.holding && g.music < 1, sway = playing && !reduceMotion ? Math.sin(now / 160) * 1 : 0;
        if (ready('laiplay')) { ctx.globalAlpha = 0.25; p.disc(236, 177, 20, 2, '#000'); ctx.globalAlpha = 1; contain(ctx, SPR.laiplay, 236 + sway, 177 - (playing && !reduceMotion ? Math.abs(Math.sin(now / 160)) : 0), 70, 76); }
        else { drawLaiFallback(p, 236, 176, now); drawDanTinhFallback(p, 252, 170, 40); }
        notes(p, now, 254, 112, playing);
        [10, 88, 166].forEach((x, i) => unlockCard(p, I, i, x, 8, !!g.open[i], now, g.open[i]));
        if (g.music >= 1 && !reduceMotion) for (let i = 0; i < 26; i++) { const k = ((now - g.open[2]) / 2400 + hash(i, 3)) % 1; ctx.globalAlpha = 1 - k; p.R(hash(i, 1) * W, k * H, 2, 3, ['#ffd23f', '#ff4d6d', '#7dffa4', '#9bd1ff', '#c77dff'][i % 5]); } // giấy màu ăn mừng
        ctx.globalAlpha = 1;
      } else if (g.scene === 'card') postcard(p, now, I);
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

  // ---- Cảnh 1: gặp Lai ----
  const meet = () => { started.current = true; Sound.unlock(); Sound.play('correct'); G.current.met = performance.now(); setMet(true); say(SUBS.title); };
  // ---- Cảnh 2: chọn tên nhà, khám phá bản ----
  const pickHouse = ok => {
    started.current = true; Sound.unlock();
    if (!ok) { G.current.shake = performance.now(); Sound.play('wrong'); say(SUBS.aptNo); return; }
    G.current.step = 1; setStep(1); Sound.play('correct'); say(SUBS.stilt);
  };
  const explore = () => { started.current = true; Sound.play('unlock'); G.current.step = 2; G.current.explore = performance.now(); setStep(2); say(SUBS.village); };
  // ---- Cảnh 3: giữ nút gảy đàn tính ----
  const holdDown = e => {
    const g = G.current; if (g.music >= 1) return; e.preventDefault();
    started.current = true; Sound.unlock(); if (!g.holding) Sound.play('tinh'); g.holding = true;
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const click = fn => () => { started.current = true; Sound.unlock(); Sound.play('click'); fn(); };
  const ask = () => { started.current = true; Sound.unlock(); say(SUBS.ask); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none';
  const info = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none leading-none';

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black">
        <canvas ref={cvRef} width={W * KX} height={H * KX} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: bản làng của Lai ở Tuyên Quang" />
        {scene === 'title' && <p className="absolute inset-x-0 top-[5%] text-center font-pixel text-yellow-300 drop-shadow-[3px_3px_0_#000] pointer-events-none leading-none" style={{ fontSize: 'min(6vw, 48px)' }}>LAI&apos;S VILLAGE IN TUYEN QUANG</p>}
        {scene === 'title' && met && <p className={`${info} left-[3%] top-[24%] max-w-[52%]`} data-badge style={{ fontSize: 'min(3.4vw, 24px)' }}>TAY ETHNIC GROUP<br /><span style={{ fontSize: '0.8em' }}>2nd largest in Viet Nam — after the Kinh</span></p>}
        {scene === 'village' && <p className={`${tag} left-[2%] bottom-[4%]`} style={{ fontSize: 'min(3.2vw, 22px)' }}>TUYEN QUANG · TAY VILLAGE</p>}
        {scene === 'village' && step === 0 && <p className={`${tag} right-[3%] top-[42%]`} style={{ fontSize: 'min(2.8vw, 18px)' }}>TRAVEL BROCHURE</p>}
        {scene === 'village' && step >= 1 && <p className={`${info} left-[2%] top-[19%]`} data-stilt style={{ fontSize: 'min(3.6vw, 26px)' }}>STILT HOUSE ✓</p>}
        {scene === 'village' && step >= 2 && <p className={`${info} right-[2%] top-[22%]`} data-info style={{ fontSize: 'min(3vw, 22px)' }}>Overlooks terraced fields</p>}
        {scene === 'village' && step >= 2 && <p className={`${info} right-[2%] top-[42%] max-w-[46%] text-right`} data-info style={{ fontSize: 'min(3vw, 22px)' }}>Peaceful village with 16 houses — Close to nature!</p>}
        {scene === 'culture' && <p className="absolute right-[3%] top-[4%] font-pixel text-white bg-black/60 px-3 pointer-events-none" style={{ fontSize: 'min(6vw, 46px)' }}>{pct}%</p>}
        {scene === 'culture' && CULTURE.map((c, i) => (
          <p key={c.en} className={`absolute font-pixel px-1 pointer-events-none leading-none ${opened > i ? 'text-amber-950 bg-yellow-300' : 'text-slate-300 bg-black/60'}`} data-culture={opened > i ? 'open' : 'lock'}
            style={{ left: `${(([10, 88, 166][i]) / 320) * 100}%`, top: '37%', width: `${(62 / 320) * 100}%`, fontSize: 'min(2.3vw, 16px)' }}>{opened > i ? `${i + 1}. ${c.en}` : `${i + 1}. ???`}</p>))}
        {scene === 'card' && (
          <div className="absolute left-[52%] right-[6%] top-[38%] bottom-[30%] flex flex-col justify-center pointer-events-none font-pixel leading-none" data-card>
            <p className="text-rose-700" style={{ fontSize: 'min(3.6vw, 26px)' }}>Hope to visit Tuyen Quang one day!</p>
            <ul className="mt-[3%] grid grid-cols-2 gap-x-[4%] gap-y-[6%]" style={{ fontSize: 'min(2.5vw, 18px)' }}>
              {CARD_WORDS.map(w => <li key={w.en}><b className="text-slate-900 underline decoration-amber-500 decoration-2 underline-offset-2" lang="en">{w.en}</b><br /><b className="text-amber-800 underline decoration-amber-500 decoration-1 underline-offset-2">{w.vi}</b></li>)}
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
        {scene === 'village' && step === 0 && (
          <div className="mt-3">
            <p className="font-pixel text-lg text-yellow-200 mb-1">A bamboo house on high posts is called a …</p>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Chọn tên ngôi nhà">
              <button type="button" data-house="stilt" onClick={() => pickHouse(true)} className="min-h-[56px] p-2 border-4 border-slate-500 bg-slate-800 hover:border-yellow-300 font-pixel text-2xl text-white">STILT HOUSE</button>
              <button type="button" data-house="apartment" onClick={() => pickHouse(false)} className="min-h-[56px] p-2 border-4 border-slate-500 bg-slate-800 hover:border-yellow-300 font-pixel text-2xl text-white">APARTMENT</button>
            </div>
          </div>)}
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && !met && <button className={gold} onClick={meet}>👋 MEET LAI</button>}
          {scene === 'title' && met && <button className={gold} onClick={click(() => go('village'))}>NEXT ▶</button>}
          {scene === 'village' && step === 0 && <button className={plain} onClick={ask}>❓ Nghe câu hỏi</button>}
          {scene === 'village' && step === 1 && <button className={gold} onClick={explore}>🧭 EXPLORE VILLAGE</button>}
          {scene === 'village' && step === 2 && <button className={gold} onClick={click(() => go('culture'))}>NEXT ▶</button>}
          {scene === 'culture' && opened < 3 && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để gảy đàn tính">
              <span className="relative">HOLD TO PLAY DAN TINH 🎵</span>
            </button>)}
          {scene === 'culture' && opened >= 3 && <button className={gold} onClick={click(() => go('card'))}>NEXT ▶</button>}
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
  { who: 'Tom', s: ["Hi, I'm Tom.", 'You look new here.'] },
  { who: 'Lai', s: ['I am.', "I'm Lai from Tuyen Quang."] },
  { who: 'Tom', s: ["Oh, I've heard about beautiful Tuyen Quang.", 'Do you live in the mountains?'] },
  { who: 'Lai', s: ['Yes, I do.', "I'm from the Tay ethnic group.", 'We are the second largest ethnic group in Viet Nam, only after the Kinh.'] },
  { who: 'Tom', s: ['Oh ... I once saw a bamboo house on high posts in a travel brochure.', 'Do you live in a home like that?'] },
  { who: 'Lai', s: ['Yes, we call it a "stilt house".', 'Our house overlooks terraced fields.'] },
  { who: 'Tom', s: ['Awesome.', 'What is life in your village like?'] },
  { who: 'Lai', s: ["It's peaceful.", 'There are 16 houses in my village.', 'We live very close to nature.'] },
  { who: 'Tom', s: ['I love it.', 'Can you tell me something about your culture?'] },
  { who: 'Lai', s: ['Certainly.', 'We have our own culture.', 'You can see it in our folk dances, musical instruments like the dan tinh, and our special five-colour sticky rice.'] },
  { who: 'Tom', s: ['It sounds interesting.', 'I hope to visit Tuyen Quang one day.'] }
];
const VOCAB = DECK ? DECK.vocab : {
  'ethnic group': { type: 'n.', vi: 'nhóm dân tộc, dân tộc (vd: the Tay ethnic group – dân tộc Tày)' },
  'travel brochure': { type: 'n.', vi: 'tờ quảng cáo du lịch, tờ gấp giới thiệu du lịch' },
  'high posts': { type: 'n.', vi: 'những cây cột cao' },
  'stilt house': { type: 'n.', vi: 'nhà sàn' },
  'overlooks': { type: 'v.', vi: 'nhìn ra, nhìn xuống (cảnh vật bên dưới)' },
  'terraced fields': { type: 'n.', vi: 'ruộng bậc thang' },
  'peaceful': { type: 'adj.', vi: 'yên bình, thanh bình' },
  'close to nature': { type: 'phr.', vi: 'gần gũi với thiên nhiên' },
  'folk dances': { type: 'n.', vi: 'những điệu múa dân gian' },
  'musical instruments': { type: 'n.', vi: 'nhạc cụ' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(ethnic group|travel brochure|high posts|stilt house|overlooks|terraced fields|peaceful|close to nature|folk dances|musical instruments)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'Lai’s village is noisy and busy.', answer: 'False', ev: 15,
    explain: 'Sai. Lai nói "It’s peaceful" — làng của bạn ấy rất yên bình, không ồn ào.' },
  { type: 'tf', q: 'Lai’s house overlooks terraced fields.', answer: 'True', ev: 12,
    explain: 'Đúng. Lai nói "Our house overlooks terraced fields" — nhà bạn ấy nhìn ra ruộng bậc thang.' },
  { type: 'gap', q: 'The Tay are the ____ largest ethnic group in Viet Nam, only after the Kinh.', options: ['second', '16', 'stilt house', 'terraced fields'], answer: 'second', ev: 8,
    explain: 'Người Tày là dân tộc lớn thứ hai (the second largest) ở Việt Nam, chỉ sau người Kinh.' },
  { type: 'gap', q: 'There are ____ houses in Lai’s village.', options: ['second', '16', 'stilt house', 'terraced fields'], answer: '16', ev: 16,
    explain: 'Lai nói "There are 16 houses in my village" — làng bạn ấy có 16 nóc nhà.' },
  { type: 'mc', q: 'Where did Tom see a bamboo house on high posts?', options: ['In a travel brochure', 'On a TV programme', 'In Tuyen Quang', 'In a museum'], answer: 'In a travel brochure', ev: 9,
    explain: 'Tom kể: "I once saw a bamboo house on high posts in a travel brochure" — Tom thấy nhà sàn trong một tờ quảng cáo du lịch.' },
  { type: 'mc', q: 'According to Lai, where can you see the Tay culture?', options: ['In their folk dances, the dan tinh and five-colour sticky rice', 'In their gong shows, grilled pork and horse riding', 'In water puppet shows, pho and ao dai', 'In their apartments, cars and big cities'], answer: 'In their folk dances, the dan tinh and five-colour sticky rice', ev: 22,
    explain: 'Lai nói văn hoá người Tày thể hiện qua điệu múa dân gian (folk dances), nhạc cụ như đàn tính (dan tinh) và xôi ngũ sắc (five-colour sticky rice).' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "Lai comes from Tuyen Quang.", answer: "True", ev: 3,
    explain: "Đúng. Lai giới thiệu: \"I'm Lai from Tuyen Quang\"." },
  { type: 'tf', q: "Lai belongs to the Kinh ethnic group.", answer: "False", ev: 7,
    explain: "Sai. Lai là người dân tộc Tày (the Tay ethnic group)." },
  { type: 'tf', q: "Tom has visited Tuyen Quang many times.", answer: "False", ev: 24,
    explain: "Sai. Tom chỉ hy vọng (hope) một ngày nào đó được đến Tuyên Quang." },
  { type: 'tf', q: "People in Lai’s village live close to nature.", answer: "True", ev: 17,
    explain: "Đúng. Lai nói: \"We live very close to nature\" (rất gần gũi thiên nhiên)." },
  { type: 'gap', q: "Lai: \"Yes, we call it a “____”.\"", options: ["stilt house", "flat", "tent", "cottage"], answer: "stilt house", ev: 11,
    explain: "Stilt house = nhà sàn." },
  { type: 'gap', q: "Life in Lai’s village is ____.", options: ["peaceful", "noisy", "dangerous", "busy"], answer: "peaceful", ev: 15,
    explain: "Peaceful = yên bình." },
  { type: 'gap', q: "The dan tinh is a ____ instrument.", options: ["musical", "cooking", "medical", "sports"], answer: "musical", ev: 22,
    explain: "Musical instrument = nhạc cụ." },
  { type: 'gap', q: "Lai’s house overlooks terraced ____.", options: ["fields", "rivers", "streets", "beaches"], answer: "fields", ev: 12,
    explain: "Terraced fields = ruộng bậc thang." },
  { type: 'mc', q: "What ethnic group is Lai from?", options: ["The Tay", "The Kinh", "The Thai", "The Ede"], answer: "The Tay", ev: 7,
    explain: "Lai là người dân tộc Tày." },
  { type: 'mc', q: "What kind of sticky rice do the Tay have?", options: ["Five-colour sticky rice", "Black sticky rice", "Sticky rice with mango", "Sticky rice with corn"], answer: "Five-colour sticky rice", ev: 22,
    explain: "Người Tày có xôi ngũ sắc (five-colour sticky rice)." },
  { type: 'mc', q: "What does Tom hope to do one day?", options: ["Visit Tuyen Quang", "Build a stilt house", "Play the dan tinh", "Live in the mountains"], answer: "Visit Tuyen Quang", ev: 24,
    explain: "Tom hy vọng được đến thăm Tuyên Quang." },
  { type: 'mc', q: "How does Lai feel about living close to nature?", options: ["He loves it.", "He is bored with it.", "He is afraid of it.", "He wants to change it."], answer: "He loves it.", ev: 18,
    explain: "Lai nói: \"I love it\" (Mình rất thích)." }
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
        const el = turn.who === 'Tom';
        return (
          <div key={ti} className={`flex items-start gap-2 ${el ? '' : 'flex-row-reverse'}`}>
            <span aria-hidden="true" className={`shrink-0 w-10 h-10 grid place-items-center font-pixel text-2xl border-4 border-slate-900 ${el ? 'bg-sky-300 text-sky-950' : 'bg-indigo-300 text-indigo-950'}`}>{turn.who[0]}</span>
            <div className={`relative max-w-[86%] px-3 py-1 border-4 border-slate-900 shadow-[3px_3px_0_#0f172a] ${el ? 'bg-sky-50' : 'bg-indigo-50'}`}>
              <p className={`font-pixel text-lg leading-none mt-1 ${el ? 'text-sky-700' : 'text-indigo-700'}`}>{turn.who}:</p>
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
          <h2 className="font-pixel text-2xl text-yellow-200">💬 Tom &amp; Lai</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🏡 Khám phá văn hoá người Tày</h2>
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
            <p className="mt-4 text-[17px]">{right === QS.length ? 'Xuất sắc! Em đã hiểu trọn về bản làng và văn hoá người Tày của Lai.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả hội thoại thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">LAI&apos;S VILLAGE</h1>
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
