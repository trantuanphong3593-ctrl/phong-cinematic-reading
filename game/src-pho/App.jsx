/* =====================================================================
   PHỞ MASTER — Intro 16-bit (canvas 320x180) + Game bài học (Tailwind)
   Bài đọc: "Pho is a special kind of traditional Vietnamese dish..." (giữ nguyên văn)
   Âm thanh retro tự tạo bằng Web Audio. Không tải gì từ mạng ngoài.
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
import shopImg from './img/shop.webp';
import nightImg from './img/night.webp';
import potImg from './img/pot.png';
import bowlBoImg from './img/bowlbo.png';
import bowlGaImg from './img/bowlga.png';
import beefImg from './img/beef.png';
import chickenImg from './img/chicken.png';
import kitchenImg from './img/kitchen.webp';
import counterImg from './img/counter.webp';
import thitBoImg from './img/thitbo.webp';
import thitGaImg from './img/thitga.webp';
import daoImg from './img/dao.webp';
import toBanhImg from './img/tobanh.webp';

/* ------------------------- Ảnh vẽ sẵn (Gemini + Canva, 12/2026) -------------------------
   Nhúng sẵn trong file. Ảnh nào không tải được thì canvas tự vẽ tranh pixel như bản cũ. */
const IMG_SRC = { shop: shopImg, night: nightImg, pot: potImg, bowlbo: bowlBoImg, bowlga: bowlGaImg, beef: beefImg, chicken: chickenImg, kitchen: kitchenImg, counter: counterImg, thitbo: thitBoImg, thitga: thitGaImg, dao: daoImg, tobanh: toBanhImg };
const IMG = {};
const IMG_READY = typeof Image === 'undefined' ? Promise.resolve() : Promise.all(Object.keys(IMG_SRC).map(k => new Promise(ok => { const im = new Image(); im.onload = () => { IMG[k] = im; ok(); }; im.onerror = () => ok(); im.src = IMG_SRC[k]; })));
/* Mốc đo trên ảnh (khung 320x180) */
const SHOP_POT = [85, 124], SHOP_SIGN = [240, 76];
const SHOP_LAMPS = [[66, 97], [182, 97], [198, 75], [285, 75], [306, 87]];
const NIGHT_LAMPS = [[56, 106], [156, 106], [170, 86], [245, 86], [262, 97], [291, 106]];
const NIGHT_WIN = [[117, 36, 20], [196, 46, 16], [196, 116, 22], [252, 106, 12]]; // cửa sổ sáng: x, y, bán kính
const NIGHT_POT = [73, 128], NIGHT_LAMP = [293, 20];
const KITCHEN_BY = 141; // chân nồi đứng trên bếp (nền tự vẽ)
const KIT_STOVE = [187, 123], KIT_WIN = [46, 72, 0, 84]; // ảnh bếp: tâm bếp ga + chân nồi; ô cửa sổ x0,x1,y0,y1

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
/* Kết quả cho menu web chính (bài 4, lớp 7): rq-read-<id> = đã hoàn thành; rq-stars-<id>.game = số sao tốt nhất */
const LESSON_ID = 'bai-04';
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
/* ------------------------- Gửi điểm (giống js/api.js của web) -------------------------
   Gửi: mã lớp, số thứ tự, id bài, điểm (thang 10), thời gian làm (giây), mã lượt nộp + số lần làm, điểm lần đầu, tổng thời gian.
   JSON dạng text/plain (không lỗi CORS). Bài cất trong hàng chờ "rq-outbox" trước khi gửi; lỗi mạng thì
   thử lại sau khoảng chờ ngẫu nhiên; chỉ báo "đã nộp" khi máy chủ trả { ok: true }. Địa chỉ ở ../site.json → apiUrl. */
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
    const b = new Uint8Array(16); (window.crypto || { getRandomValues: a => a.forEach((_, i) => { a[i] = Math.random() * 256; }) }).getRandomValues(b);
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
    if (!outbox().some(x => x.d.submissionId === d.submissionId)) return false; // bộ nhớ trình duyệt bị chặn
    flush(); return true;
  };
  const drop = sid => put('rq-outbox', outbox().filter(x => x.d.submissionId !== sid));
  const soon = () => { const o = outbox(); o.forEach(x => { if (x.err === CHUA_MO) delete x.err; if (!x.err) x.next = Date.now() + Math.random() * 3000; }); put('rq-outbox', o); schedule(); };
  if (typeof window !== 'undefined') {
    config().then(u => { if (u) soon(); });
    window.addEventListener('online', soon);
  }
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

const reduceMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------- Âm thanh retro ------------------------- */
const Sound = (() => {
  let ac = null, master = null, muted = store.get('rq-muted') === '1', loop = null;
  const ctx = () => {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return ac; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ac = new AC(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ac.destination); return ac;
  };
  const tone = (type, f0, f1, dur, vol, delay = 0) => {
    if (!ctx() || muted) return;
    const t = ac.currentTime + delay, o = ac.createOscillator(), v = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(v); v.connect(master); o.start(t); o.stop(t + dur + 0.02);
  };
  let noiseBuf = null;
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
    chop: () => { noise(0.07, 2600, 1.2, 0.5); tone('triangle', 160, 70, 0.12, 0.45, 0.01); },
    bubble: () => tone('sine', 300 + Math.random() * 500, 700 + Math.random() * 400, 0.06, 0.12),
    splash: () => { noise(0.25, 900, 0.8, 0.35); tone('sine', 500, 180, 0.25, 0.15); },
    correct: () => [784, 988, 1319].forEach((f, i) => tone('square', f, 0, 0.1, 0.13, i * 0.07)),
    wrong: () => { tone('square', 220, 110, 0.28, 0.16); tone('sawtooth', 150, 90, 0.3, 0.08, 0.04); },
    done: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(i > 4 ? 'triangle' : 'square', f, 0, i === 6 ? 0.45 : 0.12, 0.13, i * 0.1)),
    pop: () => tone('triangle', 900, 1400, 0.06, 0.18),
    swoosh: () => noise(0.3, 1800, 0.6, 0.18)
  };
  let vo = null;
  return {
    play(n) { ctx(); fx[n] && fx[n](); },
    // Giọng AI (Kokoro af_heart); lỗi thì đọc bằng giọng trình duyệt
    voice(key, text) {
      this.stopVoice(); if (Nghe.cam()) return; if (muted) { Nghe.im(VOICE[key], text); return; }
      const src = VOICE[key];
      const fb = () => { try { const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.9; speechSynthesis.speak(u); } catch (e) { /* bỏ qua */ } };
      if (!src) { fb(); return; }
      try { vo = new Audio(src); Nghe.start(vo); const pr = vo.play(); if (pr && pr.catch) pr.catch(() => { vo = null; }); } catch (e) { fb(); }
    },
    stopVoice() { if (vo) { try { vo.pause(); } catch (e) { /* bỏ qua */ } vo = null; } try { speechSynthesis.cancel(); } catch (e) { /* bỏ qua */ } },
    unlock() { ctx(); },
    get muted() { return muted; },
    setMuted(m) {
      muted = m; store.set('rq-muted', m ? '1' : '0');
      if (master) master.gain.setTargetAtTime(m ? 0 : 0.5, ac.currentTime, 0.02);
      if (m) { this.stopLoop(); this.stopVoice(); }
    },
    startLoop() { // tiếng lửa + sôi lục bục khi giữ nút hầm
      if (!ctx() || muted || loop) return;
      if (!noiseBuf) noise(0.01, 500, 1, 0);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
      s.buffer = noiseBuf; s.loop = true; f.type = 'lowpass'; f.frequency.value = 380; v.gain.value = 0;
      v.gain.setTargetAtTime(0.25, ac.currentTime, 0.08); s.connect(f); f.connect(v); v.connect(master); s.start();
      loop = { s, v };
    },
    stopLoop() { if (!loop) return; const l = loop; loop = null; l.v.gain.setTargetAtTime(0, ac.currentTime, 0.05); l.s.stop(ac.currentTime + 0.4); }
  };
})();

/* ------------------------- Phụ đề: [từ] tô vàng ------------------------- */
function Marked({ text, className }) {
  const parts = String(text || '').split(/(\[[^\]]+\])/).filter(Boolean);
  return <span className={className}>{parts.map((p, i) => p[0] === '['
    ? <span key={i} className="text-yellow-300 font-bold underline decoration-2 decoration-yellow-300 underline-offset-4">{p.slice(1, -1)}</span>
    : <React.Fragment key={i}>{p}</React.Fragment>)}</span>;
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
  // Khói: các cụm ô vuông bay lên, lắc nhẹ, mờ dần
  const steam = (x, y, w, n, t, a = 1) => {
    for (let i = 0; i < n; i++) {
      const sp = 22 + hash(i, 3) * 18, life = ((t / 1000) * sp / 40 + hash(i, 1)) % 1;
      const yy = y - life * 46, xx = x + (hash(i, 2) - 0.5) * w + Math.sin(life * 6 + i) * 4;
      g.globalAlpha = (1 - life) * 0.65 * a; const s = life < 0.4 ? 2 : 3;
      R(xx, yy, s, s, '#ffffff'); R(xx + 2, yy - 1, s - 1, s - 1, '#ffffff');
      g.globalAlpha = 1;
    }
  };
  return { g, R, P, disc, line, sky, steam, dither };
}

/* Ảnh phủ kín khung, thu nhỏ mịn */
function cover(g, img, x = 0, y = 0, w = W, h = H) {
  const r = Math.max(w / img.width, h / img.height), sw = w / r, sh = h / r;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
  g.imageSmoothingEnabled = false;
}
/* Ảnh phụ: đặt theo tâm dưới, cao h */
function sprite(g, img, cx, by, h, rot = 0, alpha = 1) {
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
/* Hơi nước mềm (đám mây trắng mờ bay lên, nở dần) */
function softSteam(g, x, y, w, n, t, a = 1, rise = 46) {
  for (let i = 0; i < n; i++) {
    const sp = 0.7 + hash(i, 3) * 0.6, life = ((t / 1000) * sp * 0.55 + hash(i, 1)) % 1;
    const yy = y - life * rise, xx = x + (hash(i, 2) - 0.5) * w * (0.6 + life * 0.6) + (reduceMotion ? 0 : Math.sin(life * 5 + i) * 4);
    glow(g, xx, yy, 3 + life * 9, 'rgba(255,255,255,A)', (1 - life) * 0.32 * a * Math.min(1, life * 6));
  }
}
const flick = (t, i) => reduceMotion ? 0 : Math.sin(t / 170 + i * 2.1) * 0.5 + Math.sin(t / 53 + i) * 0.3;

/* Tô phở (dùng ở cảnh thái thịt và cảnh cuối). kind: 'bo' | 'ga'; slices: số lát đã vào tô */
function bowl(p, cx, by, s, kind, slices, t) {
  const { R, disc } = p, k = s;
  if (IMG.tobanh && s === 1) { // tô bánh phở vẽ sẵn, lát thịt xếp dần lên trên
    const im = IMG.tobanh, w = 62, h = w * im.height / im.width, TH = IMG[kind === 'ga' ? 'thitga' : 'thitbo'], g = p.g;
    g.globalAlpha = 0.35; disc(cx, by + 4, 24, 4, '#1a0c04'); g.globalAlpha = 1; g.imageSmoothingEnabled = true; g.drawImage(im, cx - w / 2, by + 7 - h, w, h);
    if (TH) for (let i = 0; i < slices; i++) { const a = i * 2.4, x = cx + Math.cos(a) * 13, y = by - 30 + Math.sin(a) * 6; g.save(); g.translate(x, y); g.rotate(a * 0.35 % 0.6); g.drawImage(TH, (i % 8) * TH.width / 8, TH.height * 0.12, TH.width / 8, TH.height * 0.76, -4, -6, 8, 12); g.restore(); }
    return;
  }
  disc(cx, by - 2 * k, 30 * k, 6 * k, '#2b2350');                            // bóng
  for (let y = 0; y < 18 * k; y++) { const w = (30 - y * 0.55 / k) * k; R(cx - w, by - 18 * k + y, w * 2, 1, y % 5 === 0 ? '#e9eef7' : '#ffffff'); }
  R(cx - 26 * k, by - 12 * k, 52 * k, 2 * k, '#2f63b6');                      // viền xanh kiểu bát sứ
  for (let i = -22; i <= 22; i += 8) R(cx + i * k, by - 9 * k, 3 * k, 2 * k, '#4384e3');
  disc(cx, by - 18 * k, 30 * k, 6 * k, '#c98a3a');                            // nước dùng
  disc(cx, by - 18 * k, 27 * k, 5 * k, '#e2a650');
  for (let i = 0; i < 9; i++) { const x = cx - 22 * k + i * 5 * k, y = by - 20 * k + (i % 2) * k; R(x, y, 4 * k, 1 * k, '#fff7e0'); R(x + 1 * k, y + 2 * k, 3 * k, 1 * k, '#fff7e0'); } // bánh phở
  const mc = kind === 'ga' ? ['#fff0c8', '#e9cf94'] : ['#b5654e', '#8c4636'];
  for (let i = 0; i < slices; i++) {
    const a = (i / Math.max(1, slices)) * Math.PI * 2, x = cx + Math.cos(a) * 14 * k, y = by - 19 * k + Math.sin(a) * 3 * k;
    R(x - 5 * k, y - 1 * k, 10 * k, 2 * k, mc[0]); R(x - 5 * k, y + 1 * k, 10 * k, 1 * k, mc[1]);
  }
  if (slices) { [[-6, -21], [4, -22], [12, -20], [-14, -20]].forEach(([dx, dy]) => R(cx + dx * k, by + dy * k, 3 * k, 2 * k, '#43b36b')); R(cx + 18 * k, by - 21 * k, 3 * k, 2 * k, '#2f8752'); }
}

/* Cảnh 1: quán phở */
function drawShop(p, t, night = 0) {
  if (IMG.shop) {
    const g = p.g; cover(g, IMG.shop);
    SHOP_LAMPS.forEach(([x, y], i) => glow(g, x, y, 9 + flick(t, i) * 2, 'rgba(255,140,90,A)', 0.22 + flick(t, i) * 0.06));
    softSteam(g, SHOP_POT[0], SHOP_POT[1], 18, 16, t, 1, 40);
    for (let i = 0; i < 6; i++) { // lá cây rơi lả tả
      const life = ((t / 7000) + hash(i, 11)) % 1, x = 10 + hash(i, 12) * 90 + (reduceMotion ? 0 : Math.sin(life * 9 + i) * 10), y = 10 + life * 150;
      g.globalAlpha = Math.min(1, (1 - life) * 3); p.R(x, y, 2, 1, i % 2 ? '#c9a23a' : '#7a9a3a'); p.R(x + 1, y + 1, 1, 1, '#5a7a2a'); g.globalAlpha = 1;
    }
    return;
  }
  const { R, disc, sky, steam } = p;
  sky(0, 70, mix('#ffe2a8', '#151a3a', night), mix('#f5a25b', '#2b2a5e', night));
  if (night > 0.5) for (let i = 0; i < 26; i++) { if ((t / 500 + i) % 7 > 0.6) R(hash(i, 5) * W, hash(i, 6) * 60, 1, 1, '#ffffff'); }
  disc(270, 26, 10, 10, night > 0.5 ? '#f4f1d8' : '#fff1c4');
  if (night > 0.5) disc(274, 23, 8, 8, mix('#ffe2a8', '#151a3a', night));
  R(0, 30, W, 120, mix('#e9d3a4', '#5b4a6e', night * 0.7));                   // tường nhà
  for (let y = 36; y < 150; y += 8) R(0, y, W, 1, mix('#d9bd85', '#4a3c5c', night * 0.7));
  // Biển hiệu
  R(96, 34, 128, 22, '#c0392b'); R(96, 34, 128, 2, '#e05a3a'); R(96, 54, 128, 2, '#7b231d');
  R(99, 37, 122, 16, night > 0.5 ? '#ff5b3d' : '#d9473b');
  // Mái hiên sọc đỏ trắng, mép lượn sóng
  for (let x = 20; x < 300; x += 12) { R(x, 60, 6, 14, '#e05a3a'); R(x + 6, 60, 6, 14, '#fff4e6'); disc(x + 3, 74, 3, 2, '#e05a3a'); disc(x + 9, 74, 3, 2, '#fff4e6'); }
  // Trong quán: cửa tối, đèn vàng
  R(30, 78, 260, 72, mix('#3a2a24', '#1a1222', night)); R(30, 78, 260, 3, '#241914');
  for (let i = 0; i < 3; i++) { const lx = 80 + i * 80; R(lx, 78, 1, 8, '#241914'); disc(lx, 90, 5, 4, '#f3c433'); disc(lx, 91, 3, 2, '#fff3a6'); }
  // Quầy + nồi nước dùng
  R(40, 116, 110, 34, '#8a5a2c'); R(40, 116, 110, 4, '#b07a42');
  R(60, 92, 40, 26, '#c8cdd8'); R(60, 92, 4, 26, '#e9eef7'); R(96, 92, 4, 26, '#9aa3b8'); R(56, 90, 48, 4, '#9aa3b8'); R(54, 102, 6, 3, '#9aa3b8'); R(100, 102, 6, 3, '#9aa3b8');
  disc(80, 92, 20, 3, '#c98a3a');
  steam(80, 88, 34, 14, t);
  R(110, 104, 26, 12, '#ffffff'); R(112, 106, 22, 3, '#2f63b6'); // chồng bát
  // Bàn ghế nhựa đỏ, xanh
  [[180, '#e05a3a'], [216, '#4384e3'], [252, '#e05a3a']].forEach(([x, c], i) => { R(x, 132, 22, 3, '#d9d6e2'); R(x + 2, 135, 2, 15, '#a3a3b8'); R(x + 18, 135, 2, 15, '#a3a3b8'); R(x + 24, 140, 10, 3, c); R(x + 25, 143, 2, 7, c); R(x + 31, 143, 2, 7, c); if (i === 1) { R(x + 5, 126, 12, 6, '#ffffff'); disc(x + 11, 126, 5, 1, '#e2a650'); } });
  // Vỉa hè
  R(0, 150, W, 30, mix('#b9a58a', '#3a3550', night)); for (let x = 0; x < W; x += 20) R(x, 150, 1, 30, mix('#9c8a70', '#2c2840', night));
  R(0, 150, W, 2, mix('#8f7e60', '#2a2540', night));
  // Đèn lồng
  [[24, '#e05a3a'], [296, '#e05a3a']].forEach(([x, c]) => { R(x, 58, 1, 6, '#3b2614'); disc(x, 70, 5, 6, c); R(x - 5, 64, 11, 1, '#f3c433'); R(x - 5, 76, 11, 1, '#f3c433'); if (night > 0.5) { p.R(x - 1, 68, 3, 4, '#fff3a6'); } });
}

/* Cảnh 2: hầm xương trong nồi lớn */
function drawStew(p, t, prog, holding) {
  if (IMG.pot) return drawStewImg(p, t, prog, holding);
  const { R, disc, steam } = p;
  R(0, 0, W, H, '#3d5a73');
  for (let y = 0; y < 120; y += 12) for (let x = (y / 12) % 2 ? 6 : 0; x < W; x += 12) { R(x, y, 11, 11, '#4f7390'); R(x, y, 11, 1, '#6a8fab'); }
  R(0, 120, W, 60, '#5b4a3a'); R(0, 120, W, 3, '#3b2e24');
  // Bếp + lửa
  R(90, 138, 140, 30, '#2a2a36'); R(90, 138, 140, 3, '#4a4a5a');
  const fl = holding ? 1 : 0.45;
  for (let i = 0; i < 14; i++) {
    const x = 100 + i * 9, h = (6 + Math.abs(Math.sin(t / 90 + i * 1.7)) * 9) * fl + 2;
    R(x, 138 - h, 6, h, '#ff7a1a'); R(x + 1, 138 - h * 0.7, 4, h * 0.7, '#ffd84a'); R(x + 2, 138 - h * 0.35, 2, h * 0.35, '#fff6c4');
  }
  // Nồi lớn
  const px = 100, py = 62, pw = 120, ph = 74;
  R(px, py, pw, ph, '#b9c0cc'); R(px, py, 6, ph, '#e1e6ee'); R(px + pw - 8, py, 8, ph, '#8a92a3'); R(px, py + ph - 4, pw, 4, '#7a8294');
  R(px - 10, py + 14, 10, 6, '#8a92a3'); R(px + pw, py + 14, 10, 6, '#8a92a3');
  disc(px + pw / 2, py, pw / 2 + 2, 7, '#7a8294');
  const broth = mix('#d9ecf2', '#c27a2c', prog);
  disc(px + pw / 2, py, pw / 2 - 2, 6, broth); disc(px + pw / 2 - 10, py - 1, pw / 2 - 26, 3, mix('#ffffff', '#e2a650', prog));
  // Xương nổi lên xuống
  for (let i = 0; i < 4; i++) {
    const bx = px + 22 + i * 24, by = py - 2 + Math.round(Math.sin(t / 300 + i) * 1.5);
    R(bx, by, 12, 3, '#fff8e6'); R(bx - 2, by - 1, 3, 5, '#fff8e6'); R(bx + 11, by - 1, 3, 5, '#fff8e6'); R(bx, by + 2, 12, 1, '#d9cfb4');
  }
  // Bong bóng sôi
  if (holding || prog > 0) for (let i = 0; i < 10; i++) { const life = ((t / 400) + hash(i, 9)) % 1; if (life < 0.5 * (prog + (holding ? 0.5 : 0))) disc(px + 12 + hash(i, 4) * (pw - 24), py + 1 - life * 2, 1 + (life * 3 | 0), 1, '#fff8e6'); }
  steam(px + pw / 2, py - 6, pw - 20, Math.round(6 + prog * 26), t, 0.5 + prog * 0.5);
  // Thanh tiến độ trên nồi
  R(px + 10, py + 30, pw - 20, 10, '#1b1533'); R(px + 12, py + 32, (pw - 24) * prog, 6, prog >= 1 ? '#7dffa4' : '#ffd84a');
  // Cái muôi
  R(px + pw - 26, py - 30, 3, 34, '#6b4a2a'); disc(px + pw - 25, py - 2, 4, 2, '#9aa3b8');
}

/* Cảnh 2 (ảnh): nồi inox lớn trên bếp, nước dùng chuyển từ trong sang vàng nâu */
function drawStewImg(p, t, prog, holding) {
  const { R, disc, g } = p;
  if (IMG.kitchen) {
    cover(g, IMG.kitchen);
    // Nắng sớm chiếu xiên qua cửa sổ + bụi lấp lánh
    const [x0, x1, y0, y1] = KIT_WIN;
    g.save(); g.globalCompositeOperation = 'lighter';
    const gr = g.createLinearGradient(x0, y0, x0 + 90, y1 + 70); gr.addColorStop(0, 'rgba(255,230,160,0.22)'); gr.addColorStop(1, 'rgba(255,230,160,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x0, y0 + 10); g.lineTo(x1, y0 + 4); g.lineTo(x1 + 110, y1 + 80); g.lineTo(x0 + 70, y1 + 90); g.closePath(); g.fill();
    g.restore();
    if (!reduceMotion) for (let i = 0; i < 10; i++) { const k = ((t / 6000) + hash(i, 31)) % 1, x = x0 + 10 + hash(i, 32) * 70 + k * 40, y = y0 + 20 + hash(i, 33) * 60 + Math.sin(t / 900 + i) * 4; g.globalAlpha = Math.sin(k * Math.PI) * 0.7; R(x, y, 1, 1, '#fff6c4'); g.globalAlpha = 1; }
  } else { // nền bếp tự vẽ (gạch men xanh, sàn gỗ)
    R(0, 0, W, H, '#3d5a73');
    for (let y = 0; y < 120; y += 12) for (let x = (y / 12) % 2 ? 6 : 0; x < W; x += 12) { R(x, y, 11, 11, '#4f7390'); R(x, y, 11, 1, '#6a8fab'); }
    R(0, 120, W, 60, '#5b4a3a'); R(0, 120, W, 3, '#3b2e24');
    R(96, 140, 128, 26, '#2a2a36'); R(96, 140, 128, 3, '#4a4a5a'); R(100, 166, 8, 10, '#1b1b24'); R(212, 166, 8, 10, '#1b1b24');
  }
  const cx = IMG.kitchen ? KIT_STOVE[0] : 160, by = IMG.kitchen ? KIT_STOVE[1] : KITCHEN_BY, ph = IMG.kitchen ? 76 : 92, pw = IMG.pot.width * ph / IMG.pot.height, top = by - ph;
  // Lửa bếp ga: vòng lửa xanh + lưỡi lửa cam, mạnh khi giữ nút
  const fl = holding ? 1 : 0.4;
  glow(g, cx, by + 2, 60, 'rgba(255,140,40,A)', 0.25 + 0.3 * fl);
  for (let i = 0; i < 16; i++) {
    const x = cx - pw * 0.42 + i * (pw * 0.84 / 15), h = (3 + Math.abs(Math.sin(t / 80 + i * 1.7)) * 7) * fl + 2;
    R(x, by + 1 - h, 3, h, '#ff7a1a'); R(x, by + 1 - h * 0.6, 2, h * 0.6, '#ffd84a'); R(x, by - 1, 3, 3, '#4aa8ff');
  }
  sprite(g, IMG.pot, cx, by, ph);
  // Nước dùng trong miệng nồi
  const mx = cx, my = top + ph * 0.125, rx = pw * 0.34, ry = ph * 0.075;
  g.save(); g.beginPath(); g.ellipse(mx, my, rx, ry, 0, 0, Math.PI * 2); g.clip();
  const broth = mix('#cfe3ea', '#c27a2c', prog);
  R(mx - rx, my - ry, rx * 2, ry * 2, broth);
  g.globalAlpha = 0.5; disc(mx - rx * 0.3, my - ry * 0.3, rx * 0.5, ry * 0.4, mix('#ffffff', '#f0c070', prog)); g.globalAlpha = 1;
  for (let i = 0; i < 4; i++) { // xương ống nổi lên chìm xuống
    const bx = mx - rx * 0.7 + i * rx * 0.45, bb = my - 1 + (reduceMotion ? 0 : Math.round(Math.sin(t / (holding ? 160 : 320) + i * 1.3) * 1.5));
    R(bx, bb, 9, 2, '#fff8e6'); R(bx - 2, bb - 1, 3, 4, '#fff8e6'); R(bx + 8, bb - 1, 3, 4, '#fff8e6'); R(bx, bb + 2, 9, 1, '#d9cfb4');
  }
  if (holding || prog > 0) for (let i = 0; i < 14; i++) { // bong bóng sôi
    const life = ((t / (holding ? 260 : 500)) + hash(i, 9)) % 1;
    if (life < 0.35 + 0.5 * (holding ? 1 : prog)) { g.globalAlpha = 1 - life; disc(mx - rx + 4 + hash(i, 4) * (rx * 2 - 8), my - ry * 0.6 + hash(i, 5) * ry * 1.2, 1 + (life * 2 | 0), 1, '#fff8e6'); g.globalAlpha = 1; }
  }
  g.restore();
  // Muôi khuấy khi giữ nút
  const a = holding && !reduceMotion ? t / 300 : 0.6, lx = mx + Math.cos(a) * rx * 0.5, ly = my + Math.sin(a) * ry * 0.5;
  p.line(lx, ly, lx + 16, ly - 34, '#6b4a2a'); p.line(lx + 1, ly, lx + 17, ly - 34, '#8a6034');
  softSteam(g, mx, my - 4, rx * 1.6, Math.round(8 + prog * 22 + (holding ? 6 : 0)), t, 0.5 + prog * 0.5, 60);
  // Mùi thơm: hoa hồi, quế bay lên khi gần xong
  if (prog > 0.5 && !reduceMotion) for (let i = 0; i < 4; i++) {
    const life = ((t / 2600) + i / 4) % 1, x = mx - 40 + i * 26 + Math.sin(life * 6 + i) * 6, y = my - 10 - life * 50;
    g.globalAlpha = (1 - life) * (prog - 0.5) * 2; R(x, y, 3, 1, '#7a3b1e'); R(x + 1, y - 1, 1, 3, '#7a3b1e'); g.globalAlpha = 1;
  }
  // Thanh tiến độ trên thân nồi
  const bw = pw * 0.6; R(cx - bw / 2 - 2, by - ph * 0.42, bw + 4, 9, '#1b1533'); R(cx - bw / 2, by - ph * 0.42 + 2, bw * prog, 5, prog >= 1 ? '#7dffa4' : '#ffd84a');
}

/* Cảnh 3: thái thịt */
function drawSlice(p, t, g) {
  const { R, disc, line } = p;
  if (IMG.counter) cover(p.g, IMG.counter);
  else {
    R(0, 0, W, H, '#7a5634'); for (let y = 0; y < H; y += 6) R(0, y, W, 1, '#6b4a2a');
    R(0, 0, W, 34, '#4a6b52'); for (let x = 0; x < W; x += 16) R(x, 0, 1, 34, '#3e5a45');
  }
  if (!g.kind && IMG.beef && IMG.chicken) { // hai đĩa thịt để chọn, nhấp nhô mời chọn
    (IMG.counter ? [[104, IMG.beef, 0], [244, IMG.chicken, 1]] : [[96, IMG.beef, 0], [224, IMG.chicken, 1]]).forEach(([x, im, i]) => {
      const b = reduceMotion ? 0 : Math.abs(Math.sin(t / 380 + i * 1.6)) * 3;
      p.g.globalAlpha = 0.35; disc(x, 122, 40, 7, '#1f1830'); p.g.globalAlpha = 1;
      glow(p.g, x, 100, 46, 'rgba(255,230,150,A)', 0.18 + b * 0.04);
      sprite(p.g, im, x, 124 - b, 62);
    });
    return;
  }
  if (!g.kind) {
    // Hai đĩa để chọn
    [[96, 'bo'], [224, 'ga']].forEach(([x, k]) => {
      disc(x, 112, 44, 12, '#1f1830'); disc(x, 108, 44, 12, '#ffffff'); disc(x, 108, 36, 9, '#eceaf3');
      const c = k === 'ga' ? ['#fff0c8', '#e9cf94', '#d9b46e'] : ['#b5654e', '#8c4636', '#6e3428'];
      disc(x, 102, 22, 9, c[2]); disc(x, 100, 20, 8, c[0]); disc(x - 5, 98, 7, 3, c[1]);
      if (k === 'ga') { R(x + 14, 92, 4, 10, c[1]); disc(x + 16, 92, 3, 3, '#fff8e6'); }
      else for (let i = -12; i < 14; i += 6) R(x + i, 101, 3, 1, '#ffffff');
    });
    return;
  }
  // Thớt + miếng thịt
  const MX = IMG.counter ? 56 : 62, MY = IMG.counter ? 74 : 110; // vị trí miếng thịt (trên thớt gỗ tròn của ảnh)
  if (!IMG.counter) { R(36, 92, 150, 60, '#c9995e'); R(36, 92, 150, 4, '#e0b77a'); R(36, 148, 150, 4, '#8a6034'); for (let x = 46; x < 186; x += 18) R(x, 96, 1, 52, '#b8884e'); }
  else if (g.flyT < 0) { p.g.globalAlpha = 0.3; disc(MX + 48, MY + 27, 54, 5, '#2a160a'); p.g.globalAlpha = 1; }
  const c = g.kind === 'ga' ? ['#fff0c8', '#e9cf94', '#d9b46e'] : ['#b5654e', '#8c4636', '#6e3428'];
  const n = [1, 2, 4, 8][g.cuts] || 8, total = 96, gap = g.cuts ? 3 : 0, w = (total - gap * (n - 1)) / n;
  const flying = g.flyT >= 0;
  for (let i = 0; i < n; i++) {
    let x = MX + i * (w + gap), y = MY;
    if (flying) { // lát thịt bay vào tô
      const a = Math.min(1, Math.max(0, (g.flyT - i * 0.06) / 0.5));
      if (a >= 1) continue;
      const tx = 252, ty = 104; x = x + (tx - x) * a; y = y + (ty - y) * a - Math.sin(a * Math.PI) * 40;
    }
    const TH = IMG[g.kind === 'ga' ? 'thitga' : 'thitbo'];
    if (TH) { // lát cắt ra từ chính miếng thịt vẽ sẵn
      const hh = total * TH.height / TH.width, sw = TH.width / n, yy = y + 28 - hh; p.g.imageSmoothingEnabled = true;
      p.g.drawImage(TH, i * sw, 0, sw, TH.height, x, yy, w, hh);
      continue;
    }
    R(x, y, w, 26, c[0]); R(x, y + 20, w, 6, c[2]); R(x, y, Math.max(1, w * 0.3), 20, c[1]);
  }
  // Dao
  const k = g.knifeT > 0 ? g.knifeT : 0, ky = MY - 40 + (k > 0 ? Math.sin(k * Math.PI) * 26 : 0);
  if (!flying) {
    const kx = MX + total * ([0.5, 0.25, 0.625][g.cuts % 3] || 0.5);
    if (IMG.dao) { p.g.imageSmoothingEnabled = true; p.g.drawImage(IMG.dao, kx - 4, ky - 8, 66, 66 * IMG.dao.height / IMG.dao.width); }
    else { R(kx - 1, ky - 6, 32, 14, '#d6d6e2'); R(kx - 1, ky - 6, 32, 2, '#ffffff'); R(kx - 1, ky + 6, 32, 2, '#8a8aa6');
    R(kx + 31, ky - 4, 22, 9, '#3b2614'); R(kx + 34, ky - 2, 2, 2, '#c9995e'); R(kx + 44, ky - 2, 2, 2, '#c9995e'); }
    if (k > 0.4 && k < 0.7) for (let i = 0; i < 4; i++) R(kx - 6 + i * 3, ky + 10 - i, 2, 1, '#ffffff');
  }
  // Tô bánh phở bên phải
  const full = IMG[g.kind === 'ga' ? 'bowlga' : 'bowlbo'];
  const a = full && g.inBowl >= 8 ? Math.min(1, Math.max(0, (g.flyT - 1.0) / 0.2)) : 0;
  if (a < 1) bowl(p, 252, 150, 1, g.kind, g.inBowl, t);
  if (a > 0) { // tô phở hoàn chỉnh hiện ra (rau thơm, chanh, ớt), lấp lánh
    sprite(p.g, full, 252, 156, 52, 0, a);
    if (!reduceMotion) for (let i = 0; i < 5; i++) { const k = ((t / 900) + i / 5) % 1, x = 226 + hash(i, 21) * 52, y = 112 + hash(i, 22) * 30; p.g.globalAlpha = Math.sin(k * Math.PI) * a; p.R(x, y - 2, 1, 5, '#fff6c4'); p.R(x - 2, y, 5, 1, '#fff6c4'); p.g.globalAlpha = 1; }
  }
  if (g.inBowl) softSteam(p.g, 252, 120, 40, 14, t, 1, 40);
  if (!IMG.counter) { line(286, 112, 304, 70, '#c9995e'); line(290, 114, 308, 72, '#c9995e'); } // đôi đũa
}

/* Cảnh 4: tô phở, trời từ sáng sang đêm khuya */
function drawFinish(p, t, night, kind) {
  if (IMG.night) return drawFinishImg(p, t, night, kind);
  const { R, disc, sky, steam } = p;
  sky(0, H, mix('#9fd8ff', '#0f1430', night), mix('#ffe2a8', '#2b2a5e', night));
  if (night > 0.3) for (let i = 0; i < 40; i++) { if ((t / 400 + i * 1.3) % 6 > 0.8) { p.R(hash(i, 1) * W, hash(i, 2) * 90, 1, 1, '#ffffff'); } }
  const sunY = 30 + night * 80;
  if (night < 0.7) disc(60, sunY, 12, 12, '#fff1c4');
  if (night > 0.4) { disc(264, 34, 11, 11, '#f4f1d8'); disc(269, 30, 9, 9, mix('#9fd8ff', '#0f1430', night)); }
  // Thành phố phía xa, cửa sổ sáng dần khi đêm xuống
  [[0, 40, 60], [36, 30, 82], [62, 44, 50], [214, 36, 74], [246, 30, 92], [272, 48, 60]].forEach(([x, w, h]) => {
    R(x, 120 - h, w, h, mix('#7a8fb8', '#1c2347', night));
    for (let wy = 124 - h; wy < 114; wy += 7) for (let wx = x + 4; wx < x + w - 3; wx += 6) if (hash(wx, wy) < 0.2 + night * 0.6) R(wx, wy, 3, 3, mix('#d9ecf2', '#ffd84a', night));
  });
  R(0, 120, W, 60, mix('#c9995e', '#3a2a24', night * 0.8)); R(0, 120, W, 3, mix('#8a6034', '#241914', night));
  // Tô phở lớn ở giữa
  bowl(p, 160, 168, 2, kind || 'bo', 8, t);
  steam(160, 120, 80, 26, t);
  // Đũa, thìa
  p.line(214, 160, 268, 128, '#c9995e'); p.line(218, 162, 272, 130, '#b07a42');
  R(70, 154, 26, 4, '#ffffff'); disc(66, 156, 6, 3, '#ffffff');
  // Đèn đường
  R(300, 40, 3, 80, '#2a2a36'); R(288, 38, 16, 4, '#2a2a36'); disc(290, 44, 4, 2, night > 0.4 ? '#fff3a6' : '#c8cdd8');
  if (night > 0.4) { p.R(282, 46, 16, 1, 'rgba(255,243,166,.4)'); }
}

/* Cảnh 4 (ảnh): quán phở từ hoàng hôn sang đêm khuya, tô phở nóng ở bàn phía trước */
function drawFinishImg(p, t, night, kind) {
  const { g, R } = p;
  cover(g, IMG.night);
  const day = 1 - night;
  if (day > 0) { // ánh hoàng hôn cam–hồng nhạt dần
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, `rgba(255,170,110,${0.55 * day})`); gr.addColorStop(0.6, `rgba(255,200,150,${0.35 * day})`); gr.addColorStop(1, `rgba(255,220,180,${0.2 * day})`);
    g.globalCompositeOperation = 'soft-light'; g.fillStyle = gr; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
    g.fillStyle = `rgba(255,190,140,${0.28 * day})`; g.fillRect(0, 0, W, H);
  }
  // Đèn bật dần khi trời tối
  const on = Math.max(0, (night - 0.25) / 0.75);
  NIGHT_LAMPS.forEach(([x, y], i) => glow(g, x, y, 12 + flick(t, i) * 2, 'rgba(255,120,70,A)', on * (0.32 + flick(t, i) * 0.06)));
  NIGHT_WIN.forEach(([x, y, r], i) => glow(g, x, y, r, 'rgba(255,200,110,A)', on * (0.22 + flick(t, i + 7) * 0.03)));
  glow(g, NIGHT_LAMP[0], NIGHT_LAMP[1], 30, 'rgba(255,240,170,A)', on * 0.45);
  if (on > 0.5 && !reduceMotion) for (let i = 0; i < 6; i++) { // thiêu thân bay quanh đèn đường
    const a = t / (300 + i * 40) + i, x = NIGHT_LAMP[0] - 6 + Math.cos(a) * (5 + i), y = NIGHT_LAMP[1] + 4 + Math.sin(a * 1.3) * 4;
    g.globalAlpha = 0.8; R(x, y, 1, 1, '#fff6c4'); g.globalAlpha = 1;
  }
  softSteam(g, NIGHT_POT[0], NIGHT_POT[1], 14, 12, t, 0.8, 34);
  // Bàn gỗ phía trước + tô phở nóng
  const tg = g.createLinearGradient(0, 146, 0, H); tg.addColorStop(0, '#6b4024'); tg.addColorStop(1, '#3a2214');
  g.fillStyle = tg; g.fillRect(0, 148, W, H - 148); R(0, 146, W, 3, '#8a5a34');
  g.globalAlpha = 0.25 + 0.2 * on; glow(g, 160, 160, 70, 'rgba(255,190,110,A)', 0.6); g.globalAlpha = 1;
  const im = IMG[kind === 'ga' ? 'bowlga' : 'bowlbo'] || IMG.bowlbo;
  if (im) { g.globalAlpha = 0.35; p.disc(160, 176, 50, 4, '#1a0f08'); g.globalAlpha = 1; sprite(g, im, 160, 178, 72); }
  softSteam(g, 160, 122, 70, 26, t, 1, 60);
  p.line(214, 168, 266, 140, '#d9a86a'); p.line(218, 170, 270, 142, '#b07a42'); // đôi đũa
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  title: { v: 'v1', who: 'Phở Master', en: 'Pho is a special kind of [traditional] Vietnamese dish. Let\'s cook it!', vi: 'Phở là một món ăn [truyền thống] đặc biệt của Việt Nam. Cùng nấu nhé!' },
  stew: { v: 'v2', who: 'Bước 1 · Hầm xương', en: 'The [broth] for pho is made by [stewing] beef or chicken [bones] for a long time in a big pot.', vi: '[Nước dùng] phở được nấu bằng cách [hầm] [xương] bò hoặc gà thật lâu trong một nồi lớn.' },
  stewDone: { v: 'v3', who: 'Bước 1 · Xong!', en: 'The [broth] is ready! The [bones] were [stewing] for a long time.', vi: '[Nước dùng] đã xong! [Xương] đã được [hầm] rất lâu.' },
  pick: { v: 'v4', who: 'Bước 2 · Chọn loại phở', en: 'There are two main kinds of pho: pho bo (beef noodle soup) and pho ga (chicken noodle soup).', vi: 'Có hai loại phở chính: phở bò và phở gà.' },
  slice: { v: 'v5', who: 'Bước 2 · Thái thịt', en: 'The meat is [boneless] and cut into [thin slices]. Press SLICE 3 times!', vi: 'Thịt [không xương] và được thái thành [lát mỏng]. Bấm SLICE 3 lần!' },
  sliceDone: { v: 'v6', who: 'Bước 2 · Xong!', en: 'Put the [thin slices] on the [rice noodles]. It\'s really delicious!', vi: 'Xếp những [lát mỏng] lên [bánh phở]. Ngon tuyệt!' },
  finish: { v: 'v7', who: 'Đêm khuya', en: 'People enjoy pho at all times of the day, even for a [late night snack].', vi: 'Mọi người ăn phở vào mọi lúc trong ngày, kể cả làm [bữa ăn khuya].' }
};

function Intro({ onLesson }) {
  const cvRef = useRef(null);
  const G = useRef({ scene: 'title', stew: 0, holding: false, kind: null, cuts: 0, knifeT: 0, flyT: -1, inBowl: 0, night: 0, t0: 0, fade: 0, next: null });
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.title);
  const [pct, setPct] = useState(0);
  const [stewDone, setStewDone] = useState(false);
  const [kind, setKind] = useState(null);
  const [cuts, setCuts] = useState(0);
  const [bowlDone, setBowlDone] = useState(false);
  const [nightDone, setNightDone] = useState(false);
  const [, setImgTick] = useState(0);
  useEffect(() => { let on = true; IMG_READY.then(() => on && setImgTick(1)); return () => { on = false; }; }, []);
  const holdRef = useRef(null);
  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const talk = useCallback(sb => { if (Nghe.cho(() => talk(sb))) return; Nghe.moi(started, () => talk(sb)); setSub(sb); if (started.current) Sound.voice(sb.v, sb.en.replace(/[[\]]/g, '')); }, []);

  const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []);
  useEffect(() => { // khi đổi cảnh: đặt lại trạng thái
    const g = G.current;
    if (scene === 'title') { talk(SUBS.title); }
    if (scene === 'stew') { g.stew = 0; g.holding = false; setPct(0); setStewDone(false); talk(SUBS.stew); }
    if (scene === 'slice') { g.kind = null; g.cuts = 0; g.flyT = -1; g.inBowl = 0; setKind(null); setCuts(0); setBowlDone(false); talk(SUBS.pick); }
    if (scene === 'finish') { g.night = 0; g.t0 = performance.now(); setNightDone(false); talk(SUBS.finish); Sound.play('done'); saveProgress({ story: 1 }); }
  }, [scene, talk]);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(KX, 0, 0, KX, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, bubbleT = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      if (g.scene === 'stew' && g.holding && g.stew < 1) {
        g.stew = Math.min(1, g.stew + dt / 5000);
        bubbleT += dt; if (bubbleT > 140) { bubbleT = 0; Sound.play('bubble'); }
        const v = Math.floor(g.stew * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.stew);
        if (g.stew >= 1) { g.holding = false; Sound.stopLoop(); Sound.play('done'); setStewDone(true); talk(SUBS.stewDone); }
      }
      if (g.knifeT > 0) { g.knifeT = Math.max(0, g.knifeT - dt / 260); }
      if (g.flyT >= 0 && g.flyT < 1.2) {
        const before = g.flyT; g.flyT += dt / 1100;
        const landed = Math.min(8, Math.floor(Math.max(0, (g.flyT - 0.5) / 0.06) + 1));
        if (before < 0.5 && g.flyT >= 0.5) Sound.play('splash');
        if (g.flyT >= 0.5) g.inBowl = landed;
        if (g.flyT >= 1.2) { g.inBowl = 8; setBowlDone(true); talk(SUBS.sliceDone); Sound.play('done'); }
      }
      if (g.scene === 'finish' && g.night < 1) { g.night = Math.min(1, (now - g.t0) / (reduceMotion ? 1 : 4500)); if (g.night >= 1) setNightDone(true); }
      // Vẽ
      if (g.scene === 'title') drawShop(p, now, 0);
      else if (g.scene === 'stew') drawStew(p, now, g.stew, g.holding);
      else if (g.scene === 'slice') drawSlice(p, now, g);
      else if (g.scene === 'finish') drawFinish(p, now, g.night, g.kind);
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
    return () => { cancelAnimationFrame(raf); Sound.stopLoop(); Sound.stopVoice(); };
  }, [talk]);

  // Nút giữ để hầm (chuột + cảm ứng + phím)
  const holdDown = e => {
    const g = G.current; if (g.stew >= 1) return; e.preventDefault();
    g.holding = true; Sound.unlock(); Sound.startLoop();
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; Sound.stopLoop(); };
  const pick = k => { Sound.play('pop'); G.current.kind = k; setKind(k); talk(SUBS.slice); };
  const slice = () => {
    const g = G.current; if (g.cuts >= 3 || g.knifeT > 0) return;
    g.knifeT = 1; Sound.play('chop');
    setTimeout(() => { g.cuts += 1; setCuts(g.cuts); if (g.cuts === 3) setTimeout(() => { g.flyT = 0; Sound.play('swoosh'); }, 350); }, 130);
  };
  const click = fn => () => { started.current = true; Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black">
        <canvas ref={cvRef} width={W * KX} height={H * KX} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel nấu phở" />
        {scene === 'title' && (IMG.shop
          ? <span className="absolute -translate-x-1/2 -translate-y-1/2 font-pixel text-yellow-200 drop-shadow-[2px_2px_0_#000] pointer-events-none leading-none" style={{ left: `${SHOP_SIGN[0] / W * 100}%`, top: `${SHOP_SIGN[1] / H * 100}%`, fontSize: 'min(5vw, 38px)' }}>PHỞ</span>
          : <div className="absolute left-0 right-0 top-[20%] text-center pointer-events-none">
            <span className="font-pixel text-yellow-200 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(7vw, 52px)' }}>PHỞ</span>
          </div>)}
        {scene === 'title' && <p className="absolute left-1/2 -translate-x-1/2 bottom-[2%] font-pixel text-yellow-300 bg-black/70 px-3 drop-shadow-[2px_2px_0_#000] whitespace-nowrap" style={{ fontSize: 'min(6vw, 44px)' }}>PHỞ MASTER</p>}
        {scene === 'stew' && <p className="absolute left-1/2 -translate-x-1/2 top-[4%] font-pixel text-white bg-black/60 px-3" style={{ fontSize: 'min(7vw, 54px)' }}>{pct}%</p>}
        {scene === 'slice' && kind && <p className="absolute right-[3%] top-[4%] font-pixel text-white bg-black/60 px-2" style={{ fontSize: 'min(4.4vw, 32px)' }}>SLICE {cuts}/3</p>}
        {scene === 'slice' && !kind && <div className="absolute inset-x-0 top-[70%] flex justify-around pointer-events-none font-pixel text-white" style={{ fontSize: 'min(4.4vw, 32px)' }}>
          <span className="bg-black/60 px-2">PHO BO · phở bò</span><span className="bg-black/60 px-2">PHO GA · phở gà</span></div>}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[156px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-indigo-300 leading-none mb-1 flex-1">{sub.who}</p>
          <button type="button" onClick={() => { started.current = true; Sound.unlock(); Sound.voice(sub.v, sub.en.replace(/[[\]]/g, '')); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu thoại">🔁 Nghe</button>
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-indigo-200 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => go('stew'))}>START COOKING ▶</button>}
          {scene === 'stew' && !stewDone && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để hầm xương">
              <span className="relative">🔥 HOLD TO STEW</span>
            </button>)}
          {scene === 'stew' && stewDone && <button className={gold} onClick={click(() => go('slice'))}>NEXT ▶</button>}
          {scene === 'slice' && !kind && <>
            <button className={plain} onClick={() => pick('bo')}>🐄 PHO BO</button>
            <button className={plain} onClick={() => pick('ga')}>🐔 PHO GA</button></>}
          {scene === 'slice' && kind && cuts < 3 && <button className={`${gold} flex-1 basis-full min-h-[60px]`} onClick={slice}>🔪 SLICE ({cuts}/3)</button>}
          {scene === 'slice' && bowlDone && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
          {scene === 'finish' && <>
            <button className={plain} onClick={click(() => go('title'))}>↺ CHƠI LẠI</button>
            <button className={`${gold} ${nightDone ? '' : 'opacity-90'}`} onClick={click(onLesson)}>VÀO GAME BÀI HỌC ▶</button></>}
        </div>
      </section>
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

/* ========================= PHẦN 2: GAME BÀI HỌC ========================= */
const SENTENCES = DECK ? DECK.sentences : [
  'Pho is a special kind of traditional Vietnamese dish.',
  'Its main ingredients are rice noodles and slices of beef or chicken.',
  'It is one of the most common dishes you will find in Viet Nam.',
  'People enjoy pho at all times of the day, even for a late night snack.',
  'Pho has a very special taste.',
  'The rice noodles are made from the best kind of rice.',
  'There are two main kinds of pho: pho bo (beef noodle soup) and pho ga (chicken noodle soup).',
  'The broth for pho is made by stewing beef or chicken bones for a long time in a big pot.',
  'The meat (beef and chicken) served with pho is boneless and cut into thin slices ...',
  'It\'s really delicious!',
  'Tell me about a popular dish in your area!'
];
const POSTED = 'Posted by Phong on Feb 22 at 5:30 pm.';
const VOCAB = DECK ? DECK.vocab : {
  'traditional': { type: 'adj.', vi: 'truyền thống' },
  'ingredients': { type: 'n.', vi: 'nguyên liệu, thành phần (món ăn)' },
  'rice noodles': { type: 'n.', vi: 'bánh phở, sợi làm từ gạo' },
  'slices': { type: 'n.', vi: 'lát (thịt), miếng mỏng' },
  'broth': { type: 'n.', vi: 'nước dùng' },
  'stewing': { type: 'v.', vi: 'hầm, ninh (stew)' },
  'boneless': { type: 'adj.', vi: 'không xương' },
  'late night snack': { type: 'n.', vi: 'bữa ăn khuya, món ăn khuya' }
};
const VOCAB_RE = DECK ? DECK.re : /(late night snack|rice noodles|traditional|ingredients|slices|broth|stewing|boneless)/g;

const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'People in Viet Nam only eat pho for breakfast.', answer: 'False', ev: 3,
    explain: 'Sai. Bài viết: người ta ăn phở vào mọi lúc trong ngày, kể cả làm bữa ăn khuya (late night snack).' },
  { type: 'tf', q: 'The broth for pho is made by stewing beef or chicken bones for a long time.', answer: 'True', ev: 7,
    explain: 'Đúng. Nước dùng (broth) được nấu bằng cách hầm (stewing) xương bò hoặc gà thật lâu trong nồi lớn.' },
  { type: 'gap', q: 'The rice noodles are made from the best kind of ____.', options: ['rice', 'wheat', 'beef', 'corn'], answer: 'rice', ev: 5,
    explain: 'Bánh phở được làm từ loại gạo (rice) ngon nhất.' },
  { type: 'gap', q: 'The meat served with pho is ____ and cut into thin slices.', options: ['boneless', 'raw', 'fried', 'big'], answer: 'boneless', ev: 8,
    explain: 'Thịt ăn kèm phở không xương (boneless) và thái lát mỏng (thin slices).' },
  { type: 'mc', q: 'What are the main ingredients of pho?', options: ['Rice noodles and slices of beef or chicken', 'Bread and slices of beef', 'Rice and fish', 'Noodles and vegetables only'], answer: 'Rice noodles and slices of beef or chicken', ev: 1,
    explain: 'Câu 2 của bài: nguyên liệu chính (main ingredients) là bánh phở và thịt bò hoặc gà thái lát.' },
  { type: 'mc', q: 'How many main kinds of pho does the writer talk about?', options: ['One', 'Two', 'Three', 'Four'], answer: 'Two', ev: 6,
    explain: 'Có hai loại chính: phở bò (pho bo) và phở gà (pho ga).' },
  // --- Câu thêm 24/12/2026 (Claude soạn) — 6 câu trên là đề gốc giáo viên đã duyệt, phải đứng đầu ---
  { type: 'tf', q: 'Pho is a traditional Vietnamese dish.', answer: 'True', ev: 0,
    explain: 'Đúng. Phở là một món ăn truyền thống (traditional) của Việt Nam.' },
  { type: 'tf', q: 'It is difficult to find pho in Viet Nam.', answer: 'False', ev: 2,
    explain: 'Sai. Phở là một trong những món phổ biến nhất (most common) ở Việt Nam nên rất dễ tìm.' },
  { type: 'tf', q: 'You can eat pho late at night.', answer: 'True', ev: 3,
    explain: 'Đúng. Người ta ăn phở cả vào bữa ăn khuya (late night snack).' },
  { type: 'tf', q: 'The meat served with pho has bones in it.', answer: 'False', ev: 8,
    explain: 'Sai. Thịt ăn kèm phở là thịt không xương (boneless).' },
  { type: 'gap', q: 'Pho is a special kind of ____ Vietnamese dish.', options: ['traditional', 'modern', 'sweet', 'cold'], answer: 'traditional', ev: 0,
    explain: 'Phở là một món ăn truyền thống (traditional) đặc biệt của Việt Nam.' },
  { type: 'gap', q: 'People enjoy pho at all ____ of the day.', options: ['times', 'places', 'kinds', 'dishes'], answer: 'times', ev: 3,
    explain: 'At all times of the day = vào mọi lúc trong ngày.' },
  { type: 'gap', q: 'Pho bo is noodle soup with ____.', options: ['beef', 'chicken', 'fish', 'pork'], answer: 'beef', ev: 6,
    explain: 'Pho bo là phở bò (beef noodle soup).' },
  { type: 'gap', q: 'People stew the bones for a long time in a big ____.', options: ['pot', 'cup', 'bowl', 'plate'], answer: 'pot', ev: 7,
    explain: 'Xương được hầm thật lâu trong một cái nồi lớn (a big pot).' },
  { type: 'mc', q: 'What is pho ga?', options: ['Chicken noodle soup', 'Beef noodle soup', 'Fish noodle soup', 'Fried chicken with rice'], answer: 'Chicken noodle soup', ev: 6,
    explain: 'Pho ga là phở gà (chicken noodle soup).' },
  { type: 'mc', q: 'What do people use to make the broth for pho?', options: ['Beef or chicken bones', 'Fish and vegetables', 'Pork and rice noodles', 'Thin slices of beef'], answer: 'Beef or chicken bones', ev: 7,
    explain: 'Nước dùng (broth) được nấu từ xương bò hoặc xương gà.' },
  { type: 'mc', q: 'What does the writer say about the taste of pho?', options: ['It is very special.', 'It is too salty.', 'It is very sweet.', 'It is not very good.'], answer: 'It is very special.', ev: 4,
    explain: 'Bài viết: phở có hương vị rất đặc biệt (a very special taste).' },
  { type: 'mc', q: 'What does the writer ask readers to do at the end?', options: ['Talk about a popular dish in their area', 'Cook pho for their family at home', 'Visit a famous pho restaurant', 'Write down the ingredients of pho'], answer: 'Talk about a popular dish in their area', ev: 10,
    explain: 'Câu cuối bài: hãy kể về một món ăn phổ biến (a popular dish) ở nơi bạn sống.' }
];
const PER = 6;   // số câu mỗi lần chơi

function Passage(props) {   // DECK: đề tùy chỉnh → bài đọc chung
  return DECK ? <DeckPassage deck={DECK} marks={props.marks} focus={props.focus} dark /> : <PassageOrig {...props} />;
}
function PassageOrig({ marks, focus, onWord, boxRef, cur }) {
  return (
    <div ref={boxRef} className="text-[18px] leading-8 text-slate-100">
      {SENTENCES.map((s, i) => {
        const parts = s.split(VOCAB_RE);
        return (
          <React.Fragment key={i}>
            <span id={'s' + i} className={`rounded px-0.5 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300 text-slate-900' : ''} ${focus === i ? 'ring-4 ring-yellow-300/60 animate-pulse' : ''} ${cur === i ? READING_CLS : ''}`}>
              {parts.map((p, j) => VOCAB[p]
                ? <button key={j} type="button" onClick={e => onWord(p, e.currentTarget)}
                    className="underline decoration-2 decoration-yellow-400 underline-offset-4 font-bold text-inherit hover:text-yellow-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-300 rounded">{p}</button>
                : <React.Fragment key={j}>{p}</React.Fragment>)}
            </span>{' '}
          </React.Fragment>
        );
      })}
      <p id="s11" className={`mt-4 text-sm italic text-slate-400 ${cur === 11 ? READING_CLS : ''}`}>{POSTED}</p>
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
  const boxRef = useRef(null), scrollRef = useRef(null), qRef = useRef(null);
  const reader = useReader(READ);
  const idOf = useCallback(i => 's' + i, []);
  const t0 = useRef(Date.now());
  const [attempt, setAttempt] = useState({ sid: '', secs: 0 });
  const qi = rm && !rm.done ? rm.queue[0] : idx; const Q = QS[qi];
  const done = picked !== null;
  const lastQ = idx === QS.length - 1;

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
    // Cuộn khung bài đọc tới câu bằng chứng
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
      if (run.current) run.current.finish(Math.round(right / PER * 1000) / 100);
      setAttempt({ sid: Send.newId(), secs: Math.min(10800, Math.round((Date.now() - t0.current) / 1000)) });
      !DECK && saveProgress({ quiz: { right, total: 6 }, stars: right >= 6 ? 3 : right >= 4 ? 2 : right >= 2 ? 1 : 0 });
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
      {/* Cột trái: bài đọc */}
      <section className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000] flex flex-col min-h-0">
        <header className="flex items-center justify-between gap-2 px-4 py-2 border-b-4 border-slate-700 bg-amber-900/60">
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · Pho"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={idOf} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[38vh] lg:max-h-[calc(100dvh-170px)]" lang="en">
          <p className="text-xs text-slate-400 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} boxRef={boxRef} cur={reader.cur} />
        </div>
      </section>

      {/* Cột phải: thử thách */}
      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🍜 Thử thách Chủ Quán Phở</h2>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-pixel text-xl mt-1">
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
                <p className="text-sm text-yellow-200 mt-1">Câu bằng chứng đã được tô vàng trong bài đọc.</p>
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
            <p className="mt-4 text-[17px]">{right === QS.length ? 'Xuất sắc! Bạn đã là Chủ Quán Phở thực thụ.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
/* Phần 3 Luyện tập: các câu của bài đọc (lấy câu ví dụ và câu điền từ) */
const PRACTICE_TEXTS = SENTENCES;

function App() {
  const [arenaSub, setArenaSub] = useState(() => (location.hash === '#the-thao' ? 'sport' : location.hash === '#dau-truong' ? 'action' : (store.get('rq-arena-sub') || 'action')));
  useEffect(() => { store.set('rq-arena-sub', arenaSub); }, [arenaSub]);
  const [mode, setMode] = useState(() => (location.hash === '#bai-hoc' ? 'lesson' : location.hash === '#luyen-tap' ? 'practice' : location.hash === '#dau-truong' || location.hash === '#the-thao' ? 'arena' : location.hash === '#khu-vui-choi' ? 'arcade' : 'intro'));
  const gate = useGate(LESSON_ID);   // GATE: 3 tab đầu xong mới mở tab 4 + 5
  const [shown, setShown] = useState(true);
  const [muted, setMuted] = useState(Sound.muted);
  const nextMode = useRef(null);   // tab đang chuyển tới (bấm nhanh 2 tab vẫn nhận tab sau)
  const switchTo = m => {
    if (m === (nextMode.current || mode)) return;
    nextMode.current = m;
    Sound.play('swoosh');
    if (reduceMotion) { nextMode.current = null; setMode(m); return; }
    setShown(false);
    setTimeout(() => { if (nextMode.current !== m) return; nextMode.current = null; setMode(m); setShown(true); window.scrollTo(0, 0); }, 260);
  };
  useEffect(() => { try { history.replaceState(null, '', mode === 'lesson' ? '#bai-hoc' : mode === 'practice' ? '#luyen-tap' : mode === 'arena' ? (arenaSub === 'sport' ? '#the-thao' : '#dau-truong') : mode === 'arcade' ? '#khu-vui-choi' : '#intro'); } catch (e) { /* bỏ qua */ } }, [mode, arenaSub]);
  const tab = active => `font-pixel text-xl sm:text-2xl min-h-[44px] px-3 sm:px-4 ${active ? 'bg-yellow-300 text-amber-950' : 'bg-slate-800 text-slate-300 hover:text-white'}`;
  return (
    <div className="min-h-[100dvh] bg-[#07060f] text-slate-100 bg-dots">
      <header className="sticky top-0 z-40 flex flex-wrap items-center gap-2 px-3 py-2 bg-black/90 border-b-4 border-white">
        <a href="../index.html" className="font-pixel text-xl min-h-[44px] min-w-[44px] px-2 grid place-items-center bg-slate-800 text-white shadow-[0_0_0_3px_#fff] hover:bg-slate-700" aria-label="Về danh sách bài">◀<span className="hidden md:inline ml-1">Danh sách bài</span></a>
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">PHỞ MASTER</h1>
        <nav className="flex shadow-[0_0_0_3px_#fff] mr-auto 2xl:mr-0" aria-label="Chọn phần">
          <button type="button" className={tab(mode === 'intro')} aria-pressed={mode === 'intro'} onClick={() => switchTo('intro')}>1. <span className="hidden sm:inline">Game </span>Intro</button>
          <button type="button" className={tab(mode === 'lesson')} aria-pressed={mode === 'lesson'} onClick={() => switchTo('lesson')}>2. <span className="hidden sm:inline">Game </span>Bài Học</button>
          <button type="button" className={tab(mode === 'practice')} aria-pressed={mode === 'practice'} onClick={() => switchTo('practice')}>3. Luyện tập</button>
          <button type="button" className={tab(mode === 'arena')} aria-pressed={mode === 'arena'} onClick={() => switchTo('arena')}>{gate.ok ? '' : '🔒'}4. ⚔️<span className="hidden sm:inline"> Đấu Trường</span></button>
          <button type="button" className={tab(mode === 'arcade')} aria-pressed={mode === 'arcade'} onClick={() => switchTo('arcade')}>{gate.ok ? '' : '🔒'}5. 🕹️<span className="hidden sm:inline"> Khu Vui Chơi</span></button>
        </nav>
        <DeckButton lessonId={LESSON_ID} deck={DECK} template={deckTemplate} />
        <GateToast />
        <a href={'ban-do.html?bai=' + LESSON_ID} className="font-pixel text-xl min-h-[44px] min-w-[44px] px-2 grid place-items-center bg-slate-800 text-white shadow-[0_0_0_3px_#fff] hover:bg-slate-700" data-map-btn aria-label="Bản đồ phiêu lưu">🗺️</a>
        <BookButton Sound={Sound} />
        <JuiceHeader />
        <button type="button" className="w-12 h-12 text-2xl bg-slate-800 shadow-[0_0_0_3px_#fff]" aria-pressed={muted} aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          onClick={() => { const m = !muted; Sound.setMuted(m); setMuted(m); if (!m) Sound.play('click'); }}>{muted ? '🔇' : '🔊'}</button>
      </header>
      <main className={`mx-auto max-w-6xl transition-all duration-300 ${shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}>
        {mode === 'intro'
          ? <div className="max-w-4xl mx-auto sm:p-4"><div className="border-0 sm:border-4 border-white sm:shadow-[8px_8px_0_#000]"><BoQua id={LESSON_ID} Sound={Sound} onLesson={() => switchTo('lesson')} /><div data-nghe><Intro onLesson={() => switchTo('lesson')} /></div></div></div>
          : (mode === 'arena' || mode === 'arcade') && !gate.ok
            ? <GateLock gate={gate} go={switchTo} Sound={Sound} />
          : mode === 'arena'
            ? <>
              <div className="max-w-5xl mx-auto px-2 pt-2 flex gap-2 justify-center" data-arena-switch>
                <button type="button" aria-pressed={arenaSub === 'action'} onClick={() => { Sound.play('click'); setArenaSub('action'); }} data-sub="action" className={`font-pixel text-xl min-h-[44px] px-3 border-4 border-black shadow-[0_0_0_3px_#fff] ${arenaSub === 'action' ? 'bg-yellow-300 text-black' : 'bg-slate-800 text-white'}`}>⚔️ HÀNH ĐỘNG <span className="hidden sm:inline text-lg">(xe tăng · võ sĩ)</span></button>
                <button type="button" aria-pressed={arenaSub === 'sport'} onClick={() => { Sound.play('click'); setArenaSub('sport'); }} data-sub="sport" className={`font-pixel text-xl min-h-[44px] px-3 border-4 border-black shadow-[0_0_0_3px_#fff] ${arenaSub === 'sport' ? 'bg-yellow-300 text-black' : 'bg-slate-800 text-white'}`}>🏆 THỂ THAO <span className="hidden sm:inline text-lg">(⚽ 🏃 🏀)</span></button>
              </div>
              {arenaSub === 'sport' ? <Sports lessonId={LESSON_ID} questions={QUESTIONS} vocab={VOCAB} Sound={Sound} /> : <Arena lessonId={LESSON_ID} questions={QUESTIONS} vocab={VOCAB} bg={null} Sound={Sound} />}
            </>
          : mode === 'arcade'
            ? <Arcade lessonId={LESSON_ID} questions={QUESTIONS} vocab={VOCAB} sentences={SENTENCES} Sound={Sound} />
          : mode === 'practice'
            ? <Practice lessonId={LESSON_ID} vocab={VOCAB} texts={PRACTICE_TEXTS} words={WORDS} Sound={Sound} onLesson={() => switchTo('lesson')} />
            : <Lesson onIntro={() => switchTo('intro')} />}
      </main>
    </div>
  );
}

setBook(LESSON_ID, VOCAB, SENTENCES, giveGift);   // 📒 SỔ TỪ
createRoot(document.getElementById('root')).render(<App />);
