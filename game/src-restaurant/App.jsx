/* =====================================================================
   AT A VIETNAMESE RESTAURANT — Bài 8, Lớp 7, Unit 5 (Food and drink) · Getting Started
   Phần 1: Intro canvas 320x180 (4 cảnh), lời thoại giọng AI Kokoro, mỗi nhân vật một giọng:
     Waiter bm_george · Mark am_puck · Mark's dad bm_fable · Mark's mum bf_emma · Mark's sister bf_isabella (4 giọng UK giáo viên chọn 1/12).
     Tên tiếng Việt (canh chua) được viết lại cách đọc khi tạo giọng (tools/viet.py).
   Phần 2: Game bài học "Phục vụ bàn gia đình Mark" (Tailwind, 2 cột), nút Nghe cả bài.
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (5/12/2026, tools/gen-rest-img.py); gia đình Mark (ngồi sau bàn), người phục vụ đi bưng khay,
     từng món ăn / đồ uống, bàn tiệc nhìn từ trên là ảnh riêng (SPR). Canvas vẽ gấp đôi (K = 2). Ô ảnh nào giáo viên xoá / tải lỗi thì vẫn dùng tranh pixel.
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
import IMG_REST from './img/rest.webp';
import IMG_FEAST from './img/feast.webp';
import IMG_PORTRAIT from './img/waiter_portrait.png';
import IMG_TRAYFULL from './img/tray_full.png';
import IMG_CAN from './img/can.png';
import IMG_TABLEFRONT from './img/tablefront.png';
import IMG_DAD from './img/dad.png';
import IMG_MUM from './img/mum.png';
import IMG_MARK from './img/mark.png';
import IMG_SISTER from './img/sister.png';
import IMG_WAITER from './img/waiter.png';
import IMG_WAITERWALK from './img/waiterwalk.png';
import IMG_WATER from './img/water.png';
import IMG_TEA from './img/tea.png';
import IMG_TRAY from './img/tray.png';
import IMG_SOUP from './img/soup.png';
import IMG_PORK from './img/pork.png';
import IMG_CHICKEN from './img/chicken.png';
import IMG_TOFU from './img/tofu.png';
import IMG_ROLLS from './img/rolls.png';
import IMG_VEG from './img/veg.png';
import IMG_FISH from './img/fish.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/stage.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  restaurantBg: IMG_REST,       // nền nhà hàng (16:9) — ảnh Gemini 16-bit 5/12/2026, bàn gia đình Mark bên phải
  waiterPortrait: IMG_PORTRAIT, // chân dung người phục vụ (vuông)
  foodTraySprite: IMG_TRAYFULL, // khay món ăn, PNG tách nền (ngang)
  drinkSprite: IMG_CAN          // lon nước bí đao, PNG tách nền (dọc)
};
/* Ảnh Gemini dùng riêng trong game (không nằm trong modal ảnh) */
const SPR = {};
Object.entries({ feast: IMG_FEAST, tablefront: IMG_TABLEFRONT, dad: IMG_DAD, mum: IMG_MUM, mark: IMG_MARK, sister: IMG_SISTER, waiter: IMG_WAITER, waiterwalk: IMG_WAITERWALK,
  water: IMG_WATER, tea: IMG_TEA, tray: IMG_TRAY, soup: IMG_SOUP, pork: IMG_PORK, chicken: IMG_CHICKEN, tofu: IMG_TOFU, rolls: IMG_ROLLS, veg: IMG_VEG, fish: IMG_FISH })
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  restaurantBg: { name: 'Nền nhà hàng', hint: 'Ảnh ngang 16:9 (vd 640x360)' },
  waiterPortrait: { name: 'Chân dung người phục vụ', hint: 'Ảnh vuông' },
  foodTraySprite: { name: 'Khay món ăn (tách nền)', hint: 'PNG nền trong suốt, ảnh ngang' },
  drinkSprite: { name: 'Lon nước bí đao (tách nền)', hint: 'PNG nền trong suốt, ảnh dọc' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-08';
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
function sprite(g, im, x, by, h, flip = 1, rot = 0, breathe = 0) {
  if (!im || !im.complete || !im.naturalWidth) return;
  const w = im.naturalWidth * h / im.naturalHeight, sy = 1 + breathe;
  g.save(); g.translate(x, by); g.rotate(rot); g.scale(flip, 1);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, -w / 2, -h * sy, w, h * sy);
  g.restore(); g.imageSmoothingEnabled = false;
}
/* Người vẽ sẵn dáng sải bước nhìn ngang: thân trên nhún, phần dưới hông lắc nghiêng theo nhịp bước */
function walkerSprite(g, im, x, by, h, t, walking, hip = 0.55) {
  if (!im || !im.complete || !im.naturalWidth) return;
  const w = im.naturalWidth * h / im.naturalHeight, W0 = im.naturalWidth, H0 = im.naturalHeight, hs = H0 * hip, hd = h * hip;
  const ph = walking && !reduceMotion ? t / 150 : 0, bob = walking ? Math.abs(Math.sin(ph)) * 1.2 : 0, sk = walking ? Math.sin(ph) * 0.14 : 0;
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.save(); g.translate(x, by - h + hd); g.transform(1, 0, sk, 1, 0, 0); g.drawImage(im, 0, hs, W0, H0 - hs, -w / 2, 0, w, h - hd); g.restore();
  g.drawImage(im, 0, 0, W0, hs + 1, x - w / 2, by - h - bob, w, hd + 1);
  g.restore(); g.imageSmoothingEnabled = false;
}
function glow(g, x, y, r, c, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
function steam(g, t, x, y, n = 4, spread = 8, hgt = 18) {   // hơi nóng toả mềm
  if (reduceMotion) return;
  for (let i = 0; i < n; i++) { const ph = ((t / 1500) + i / n) % 1; glow(g, x - spread / 2 + (i / n) * spread + Math.sin(t / 400 + i) * 2, y - ph * hgt, 2.5 + ph * 4, '255,255,255', 0.35 * (1 - ph)); }
}
/* Ảnh mặc định: gia đình Mark ngồi sau bàn bên phải (thắt lưng y 128), mép trước bàn (SPR.tablefront) vẽ đè lên; đèn lồng toả sáng, hơi bếp bốc lên */
const FAMILY = [['dad', 205, 0.297], ['mum', 234, 0.297], ['mark', 263, 0.297], ['sister', 292, 0.297]];
function restaurantImg(p, t, imgs, family = true) {
  const g = p.g;
  cover(g, imgs.restaurantBg, 0, 0, W, H);
  [[18, 14], [118, 30], [198, 26], [258, 22]].forEach(([x, y], i) => glow(g, x, y, 20, '255,170,80', 0.22 + (reduceMotion ? 0 : Math.sin(t / 700 + i * 1.7) * 0.05)));
  steam(g, t, 58, 70, 5, 12, 22);
  if (!family) return;
  FAMILY.forEach(([k, x, s], i) => { if (ready(k)) sprite(g, SPR[k], x, 129, SPR[k].naturalHeight * s, 1, 0, reduceMotion ? 0 : Math.sin(t / 650 + i * 1.4) * 0.015); });
  if (ready('tablefront')) { g.imageSmoothingEnabled = true; g.drawImage(SPR.tablefront, 191.2, 120, 129, 60); g.imageSmoothingEnabled = false; }
}


/* Đèn lồng treo rung nhẹ */
function lantern(p, x, y, t, i, c = '#e63946') {
  const { R, disc } = p, sw = reduceMotion ? 0 : Math.round(Math.sin(t / 420 + i) * 1.5);
  R(x, 0, 1, y - 5, '#3b2614');
  disc(x + sw, y, 5, 6, c); R(x - 4 + sw, y - 6, 9, 1, '#f4c430'); R(x - 4 + sw, y + 6, 9, 1, '#f4c430'); R(x + sw, y + 7, 1, 3, '#f4c430'); R(x - 1 + sw, y - 3, 2, 5, '#ffb3a7');
  p.g.globalAlpha = 0.15; disc(x + sw, y, 11, 11, '#ffd84a'); p.g.globalAlpha = 1;
}
/* Người ngồi bàn (gia đình Mark) */
function diner(p, x, y, shirt, hair, small, t, i) {
  const { R, disc } = p, s = small ? 0.8 : 1, bob = reduceMotion ? 0 : Math.round(Math.sin(t / 500 + i) * 0.6);
  R(x - 6 * s, y - 14 * s + bob, 12 * s, 14 * s, shirt);
  disc(x, y - 20 * s + bob, 5 * s, 5 * s, '#f2c38a'); R(x - 5 * s, y - 26 * s + bob, 10 * s, 4 * s, hair);
  R(x - 2 * s, y - 21 * s + bob, 1, 1, '#1a1a1a'); R(x + 2 * s, y - 21 * s + bob, 1, 1, '#1a1a1a');
}
/* Nhà hàng Việt (tranh pixel mặc định): tường vàng ấm, đèn lồng, bàn gỗ, bảng thực đơn, gia đình Mark ngồi bàn */
function drawRestaurantFallback(p, t) {
  const { R, disc } = p;
  R(0, 0, W, FLOOR, '#f3d9a4'); for (let x = 0; x < W; x += 16) R(x, 0, 1, FLOOR, '#e8c886');
  R(0, 92, W, 3, '#8c4a2a'); R(0, 95, W, FLOOR - 95, '#c9874a'); for (let x = 0; x < W; x += 10) R(x, 95, 1, FLOOR - 95, '#b0723a'); // ốp gỗ chân tường
  // cửa sổ bếp + khói
  R(14, 30, 70, 44, '#5b3a1e'); R(17, 33, 64, 38, '#2b2b3a'); R(17, 60, 64, 11, '#8c8c99');
  disc(34, 58, 7, 4, '#3d3d3d'); disc(60, 58, 7, 4, '#3d3d3d'); R(30, 62, 9, 2, '#ff8c1a'); R(56, 62, 9, 2, '#ff8c1a');
  if (!reduceMotion) for (let i = 0; i < 5; i++) { const life = ((t / 1400) + i / 5) % 1; p.g.globalAlpha = 0.6 * (1 - life); R(32 + (i % 2) * 26 + Math.sin(t / 300 + i) * 2, 52 - life * 18, 3, 3, '#ffffff'); p.g.globalAlpha = 1; }
  // bảng thực đơn
  R(112, 24, 70, 50, '#5b3a1e'); R(115, 27, 64, 44, '#2f4a3a');
  for (let i = 0; i < 5; i++) { R(120, 33 + i * 8, 34 - (i % 3) * 6, 2, '#e8f0e0'); R(162, 33 + i * 8, 12, 2, '#ffd23f'); }
  // tranh tre + chậu cây
  R(204, 22, 36, 44, '#7a5a2a'); R(207, 25, 30, 38, '#f6ecd0'); for (let i = 0; i < 4; i++) R(212 + i * 6, 30 + i * 3, 1, 30 - i * 3, '#3f8f4e');
  R(290, 104, 16, 12, '#b5542b'); disc(298, 96, 12, 10, '#3f8f4e'); disc(294, 92, 7, 6, '#58b368');
  [[60, 16], [150, 12], [260, 16]].forEach(([x, y], i) => lantern(p, x, y, t, i));
  // sàn gạch
  R(0, FLOOR, W, H - FLOOR, '#a65e3a'); for (let y = FLOOR + 4; y < H; y += 8) for (let x = (y % 16) ? 0 : 8; x < W; x += 16) R(x, y, 15, 7, '#b8704a');
  // bàn gia đình Mark (bên phải)
  diner(p, 196, 140, '#3a6ea5', '#2b1d14', false, t, 0);   // bố
  diner(p, 218, 140, '#e05a8a', '#2b1d14', false, t, 1);   // mẹ
  diner(p, 266, 140, '#f4c430', '#5a3a1a', true, t, 2);    // Mark
  diner(p, 286, 140, '#9b5de5', '#5a3a1a', true, t, 3);    // em gái
  R(186, 138, 112, 6, '#7a4a2a'); R(184, 136, 116, 3, '#ffffff'); R(192, 144, 4, 22, '#5b3a1e'); R(288, 144, 4, 22, '#5b3a1e'); // bàn + khăn trải
  R(204, 132, 8, 4, '#ffffff'); R(232, 132, 8, 4, '#ffffff'); R(260, 132, 8, 4, '#ffffff'); R(282, 132, 8, 4, '#ffffff'); // chén
}
function restaurant(p, t, imgs) {
  if (isDef(imgs.restaurantBg, 'restaurantBg')) restaurantImg(p, t, imgs);
  else if (imgs.restaurantBg) cover(p.g, imgs.restaurantBg, 0, 0, W, H);
  else drawRestaurantFallback(p, t);
}

/* Chân dung người phục vụ (tranh pixel mặc định) trong ô vuông s x s */
function drawWaiterFallback(p, x, y, s, blink) {
  const { R, disc } = p, k = s / 32;
  const r = (a, b, w, h, c) => R(x + a * k, y + b * k, w * k, h * k, c);
  r(0, 0, 32, 32, '#e9b86a'); r(0, 24, 32, 8, '#d9a456');
  disc(x + 16 * k, y + 15 * k, 8 * k, 9 * k, '#f2c38a');                        // mặt
  r(8, 5, 16, 6, '#1f1a17'); r(7, 7, 3, 6, '#1f1a17'); r(22, 7, 3, 6, '#1f1a17');  // tóc
  if (blink) { r(12, 15, 3, 1, '#1a1a1a'); r(18, 15, 3, 1, '#1a1a1a'); } else { r(12, 14, 2, 3, '#1a1a1a'); r(19, 14, 2, 3, '#1a1a1a'); }
  r(14, 20, 5, 1, '#9c3b3b'); r(13, 19, 1, 1, '#9c3b3b'); r(19, 19, 1, 1, '#9c3b3b'); // cười
  r(6, 25, 20, 7, '#ffffff'); r(9, 26, 14, 6, '#1f2a44'); r(14, 25, 4, 7, '#ffffff'); // sơ mi trắng, gilê đen
  r(13, 25, 6, 2, '#c8102e'); r(15, 25, 2, 2, '#8a0c20');                            // nơ đỏ
  r(24, 22, 6, 8, '#fffbe8'); r(25, 24, 4, 1, '#7a7a7a'); r(25, 26, 4, 1, '#7a7a7a'); // sổ ghi món
}
function waiterPortrait(p, imgs, x, y, s, t) {
  p.R(x - 3, y - 3, s + 6, s + 6, '#ffffff'); p.R(x - 1, y - 1, s + 2, s + 2, '#1b1533');
  if (imgs.waiterPortrait) { p.g.save(); p.g.beginPath(); p.g.rect(x, y, s, s); p.g.clip(); cover(p.g, imgs.waiterPortrait, x, y, s, s); p.g.restore(); }
  else drawWaiterFallback(p, x, y, s, !reduceMotion && (t % 3200) < 140);
}
/* Người phục vụ đứng, bưng khay (dùng ở cảnh bưng đồ) */
function waiterWalk(p, x, y, t, moving) {
  const { R, disc } = p, st = moving && !reduceMotion ? Math.round(Math.sin(t / 90) * 2) : 0;
  R(x - 4 + st, y - 12, 3, 12, '#1f2a44'); R(x + 1 - st, y - 12, 3, 12, '#1f2a44');            // chân bước
  R(x - 6, y - 30, 12, 18, '#ffffff'); R(x - 4, y - 30, 8, 16, '#1f2a44'); R(x - 1, y - 30, 2, 14, '#ffffff'); R(x - 2, y - 30, 4, 2, '#c8102e');
  disc(x, y - 36, 5, 5, '#f2c38a'); R(x - 5, y - 42, 10, 4, '#1f1a17');
  R(x + 5, y - 30, 3, 8, '#ffffff'); R(x + 6, y - 34, 3, 5, '#f2c38a');                      // tay nâng khay
}

/* Khay món ăn (tranh pixel mặc định); soup = null | 'shrimp' | 'fish' */
function drawTrayFallback(p, cx, cy, t, soup, show) {
  const { R, disc } = p;
  disc(cx, cy, 70, 30, '#8c5a2b'); disc(cx, cy - 1, 66, 27, '#b07a42'); disc(cx, cy - 2, 62, 24, '#c99a5e'); // khay gỗ
  const plate = (x, y) => { disc(x, y, 15, 7, '#ffffff'); disc(x, y - 1, 12, 5, '#eef2f5'); };
  if (show.pork) { plate(cx - 38, cy - 8); for (let i = 0; i < 5; i++) R(cx - 46 + i * 4, cy - 12 + (i % 2) * 2, 4, 3, i % 2 ? '#7a3b16' : '#8f4a1d'); R(cx - 44, cy - 13, 12, 1, '#c9874a'); }
  if (show.chicken) { plate(cx + 38, cy - 8); disc(cx + 38, cy - 10, 8, 4, '#d98a2b'); R(cx + 33, cy - 13, 4, 2, '#f2b544'); R(cx + 45, cy - 9, 4, 3, '#c26a1a'); }
  if (show.tofu) { plate(cx - 30, cy + 10); for (let i = 0; i < 4; i++) { R(cx - 39 + i * 5, cy + 6 + (i % 2) * 3, 4, 4, '#f2c94c'); R(cx - 39 + i * 5, cy + 6 + (i % 2) * 3, 4, 1, '#ffe27a'); } }
  if (show.rolls) { plate(cx + 30, cy + 10); for (let i = 0; i < 4; i++) { R(cx + 20 + i * 5, cy + 5 + (i % 2), 4, 8, '#d9902b'); R(cx + 20 + i * 5, cy + 5 + (i % 2), 4, 1, '#f2c26a'); } R(cx + 38, cy + 6, 3, 6, '#58b368'); }
  // tô canh chua ở giữa
  disc(cx, cy, 17, 9, '#ffffff'); disc(cx, cy - 1, 14, 6, soup ? '#e9773a' : '#efe7da');
  if (soup) {
    R(cx - 9, cy - 3, 4, 2, '#f2c94c'); R(cx + 5, cy - 4, 4, 2, '#58b368'); R(cx - 2, cy + 1, 3, 2, '#e63946'); // dứa, rau, cà chua
    if (soup === 'shrimp') for (let i = 0; i < 3; i++) { R(cx - 8 + i * 6, cy - 1, 4, 2, '#ff8f6b'); R(cx - 8 + i * 6, cy - 2, 1, 1, '#ff8f6b'); }
    else { R(cx - 6, cy - 1, 10, 3, '#d6d6d6'); R(cx + 4, cy - 2, 3, 5, '#bdbdbd'); }
    if (!reduceMotion) for (let i = 0; i < 4; i++) { const life = ((t / 1500) + i / 4) % 1; p.g.globalAlpha = 0.6 * (1 - life); R(cx - 6 + i * 4, cy - 8 - life * 16, 2, 3, '#ffffff'); p.g.globalAlpha = 1; }
  }
}
/* Ảnh mặc định: khay gỗ + từng món hiện dần (show), tô canh chua ở giữa (soup) có hơi nóng */
function trayImg(g, cx, cy, t, soup, show, sc = 1) {
  const tw = 176 * sc, th = tw * SPR.tray.naturalHeight / SPR.tray.naturalWidth;
  g.save(); g.translate(cx, cy + th * 0.42); g.scale(1, 0.25); glow(g, 0, 0, tw * 0.55, '0,0,0', 0.4); g.restore();
  sprite(g, SPR.tray, cx, cy + th / 2, th);
  const d = 46 * sc, place = (k, dx, dy, on) => { if (on && ready(k)) sprite(g, SPR[k], cx + dx * sc, cy + dy * sc + d * 0.42, d * SPR[k].naturalHeight / SPR[k].naturalWidth); };
  place('pork', -50, -16, show.pork); place('chicken', 50, -16, show.chicken); place('veg', 0, -30, show.chicken);
  place('tofu', -46, 18, show.tofu); place('rolls', 46, 18, show.rolls);
  if (soup === 'shrimp') { place('soup', 0, 4, true); steam(g, t, cx, cy - 8 * sc, 4, 12 * sc, 20); }
}
function tray(p, imgs, cx, cy, t, soup, show) {
  if (isDef(imgs.foodTraySprite, 'foodTraySprite') && ready('tray')) { trayImg(p.g, cx, cy, t, soup, show); return; }
  if (imgs.foodTraySprite) contain(p.g, imgs.foodTraySprite, cx, cy + 30, 150, 72);
  else drawTrayFallback(p, cx, cy, t, soup, show);
}

/* Lon nước bí đao (tranh pixel mặc định) */
function drawCanFallback(p, x, y, t, open) {
  const { R } = p;
  R(x - 9, y - 30, 18, 30, '#2e8b57'); R(x - 9, y - 30, 3, 30, '#4fbf7f'); R(x + 6, y - 30, 3, 30, '#1f6b42');
  R(x - 9, y - 32, 18, 2, '#c0c0c0'); R(x - 8, y - 34, 16, 2, '#dcdcdc'); R(x - 9, y, 18, 2, '#a0a0a0');
  R(x - 9, y - 22, 18, 10, '#f6ecd0'); R(x - 6, y - 20, 12, 2, '#2e8b57'); R(x - 5, y - 16, 10, 2, '#c8102e');   // nhãn
  R(x - 2, y - 36, 5, 2, open ? '#8a8a8a' : '#e0e0e0');
  if (open && !reduceMotion) for (let i = 0; i < 3; i++) { const life = ((t / 700) + i / 3) % 1; p.g.globalAlpha = 1 - life; R(x - 3 + i * 3, y - 38 - life * 10, 1, 2, '#e8fbff'); p.g.globalAlpha = 1; }
}
function can(p, imgs, x, y, t, open) {
  if (imgs.drinkSprite) contain(p.g, imgs.drinkSprite, x, y, 26, 38);
  else drawCanFallback(p, x, y, t, open);
}
/* Lon nhỏ (trên khay, trên bàn) */
function canSmall(p, imgs, x, y) {
  if (imgs.drinkSprite) { contain(p.g, imgs.drinkSprite, x, y, 9, 14); return; }
  const { R } = p; R(x - 3, y - 11, 6, 11, '#2e8b57'); R(x - 3, y - 8, 6, 3, '#f6ecd0'); R(x - 3, y - 12, 6, 1, '#c0c0c0'); R(x - 3, y - 11, 1, 11, '#4fbf7f');
}
/* Chai nước khoáng, ly trà xanh */
function waterS(g, x, y, h = 14) { sprite(g, SPR.water, x, y, h); }
function teaS(g, x, y, h = 10) { sprite(g, SPR.tea, x, y, h); }
function water(p, x, y) { const { R } = p; R(x - 4, y - 24, 8, 24, '#bfe6f7'); R(x - 4, y - 14, 8, 6, '#1f6bb5'); R(x - 2, y - 28, 4, 4, '#1f6bb5'); R(x - 3, y - 22, 1, 6, '#ffffff'); }
function tea(p, x, y) { const { R } = p; R(x - 5, y - 12, 10, 12, '#ffffff'); R(x - 4, y - 10, 8, 8, '#9bc53d'); R(x + 5, y - 9, 3, 5, '#ffffff'); }

/* Cảnh cuối: bàn tiệc nhìn từ trên xuống, toả sáng */
function drawFeastTable(p, t, imgs) {
  if (isDef(imgs.restaurantBg, 'restaurantBg') && ready('feast')) {   // ảnh mặc định: bàn tiệc Gemini nhìn từ trên, tia sáng xoay, hơi nóng, lấp lánh
    const g = p.g; cover(g, SPR.feast, 0, 0, W, H);
    g.fillStyle = 'rgba(30,15,5,.25)'; g.fillRect(0, 0, W, 56);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + (reduceMotion ? 0 : t / 4000); g.globalAlpha = 0.08; p.line(160, 92, 160 + Math.cos(a) * 200, 92 + Math.sin(a) * 200, '#ffe27a'); g.globalAlpha = 1; }
    glow(g, 160, 92, 60, '255,230,150', 0.18 + (reduceMotion ? 0 : Math.sin(t / 600) * 0.05));
    steam(g, t, 160, 80, 5, 18, 26); steam(g, t, 94, 82, 3, 10, 16);
    for (let i = 0; i < 16; i++) { if (reduceMotion || Math.sin(t / 200 + i * 7) > 0.6) { const x = 30 + hash(i, 1) * 260, y = 50 + hash(i, 2) * 120; g.fillStyle = '#fff6b0'; g.fillRect(x, y - 2, 1, 5); g.fillRect(x - 2, y, 5, 1); } }
    return;
  }
  const { R, disc } = p;
  p.sky(0, H, '#3a1f12', '#6b3a1e');
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + (reduceMotion ? 0 : t / 4000); p.g.globalAlpha = 0.12; p.line(160, 92, 160 + Math.cos(a) * 200, 92 + Math.sin(a) * 200, '#ffe27a'); p.g.globalAlpha = 1; }
  disc(160, 96, 120, 58, '#ffffff'); disc(160, 95, 116, 55, '#fbf3e2');
  tray(p, imgs, 160, 92, t, 'shrimp', { pork: 1, chicken: 1, tofu: 1, rolls: 1 });
  can(p, imgs, 62, 132, t, true); can(p, imgs, 82, 138, t, true); water(p, 246, 140); tea(p, 264, 146);
  disc(118, 140, 9, 5, '#ffffff'); disc(118, 139, 7, 3, '#f6f1e6'); disc(204, 140, 9, 5, '#ffffff'); disc(204, 139, 7, 3, '#f6f1e6'); // bát cơm
  for (let i = 0; i < 18; i++) { if (reduceMotion || Math.sin(t / 200 + i * 7) > 0.6) { const x = 30 + hash(i, 1) * 260, y = 20 + hash(i, 2) * 150; R(x, y - 2, 1, 5, '#fff6b0'); R(x - 2, y, 5, 1, '#fff6b0'); } }
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  title: { who: 'Waiter · Người phục vụ', v: 'v1', en: 'Good evening. What can I get you today?', vi: 'Chào buổi tối. Hôm nay quý khách dùng gì ạ?' },
  soup: { who: 'Waiter', v: 'v2', en: "Would you like any [canh chua]? It's a kind of Vietnamese [soup]. With [shrimp] or [fish]?",
    vi: 'Quý khách có dùng [canh chua] không? Đó là một loại [canh] của Việt Nam. Nấu với [tôm] hay [cá] ạ?' },
  soupNo: { who: "Mark's dad · Bố Mark", v: 'v3', en: 'With [shrimp], please. Try again!', say: 'With shrimp, please.', vi: 'Nấu với [tôm] nhé. Chọn lại nào!' },
  soupOk: { who: "Mark's dad · Bố Mark", v: 'v3', en: 'With [shrimp], please.', vi: 'Nấu với [tôm] nhé.' },
  orderList: { who: 'Waiter', v: 'v4', en: 'OK. [Pork cooked in fish sauce], [roast chicken], [fried tofu], [spring rolls], and canh chua with [shrimp].',
    vi: 'Vâng. [Thịt kho nước mắm], [gà quay], [đậu phụ rán], [nem rán] và canh chua nấu [tôm].' },
  drink: { who: "Mark's sister · Em gái Mark", v: 'v5', en: 'Do you have [winter melon juice]? One... No, wait, two please. Tap +1 CAN!', say: 'Do you have winter melon juice? One... No, wait, two please.',
    vi: 'Có [nước bí đao] không ạ? Một... À không, hai lon ạ. Bấm +1 CAN!' },
  price: { who: 'Mark', v: 'v6', en: "The menu says it's [10,000 dong].", vi: 'Thực đơn ghi là [10.000 đồng].' },
  served: { who: "Mark's mum · Mẹ Mark", v: 'v7', en: '[Mineral water] for me, [green tea] for my husband, and juice for my children.', vi: '[Nước khoáng] cho mẹ, [trà xanh] cho bố, và nước ép cho các con.' },
  finish: { who: 'Waiter', v: 'v8', en: 'Enjoy your meal!', vi: 'Chúc quý khách ngon miệng!' }
};
const DISH_LIST = [
  { k: 'pork', en: 'pork cooked in fish sauce', vi: 'thịt kho nước mắm' }, { k: 'chicken', en: 'roast chicken', vi: 'gà quay' },
  { k: 'tofu', en: 'fried tofu', vi: 'đậu phụ rán' }, { k: 'rolls', en: 'spring rolls', vi: 'nem rán' }
];
const CARD_WORDS = [
  { en: 'spring rolls', vi: 'nem rán' }, { en: 'fried tofu', vi: 'đậu phụ rán' },
  { en: 'mineral water', vi: 'nước khoáng' }, { en: 'winter melon juice', vi: 'nước bí đao' }
];
const NEED_CANS = 2, PRICE = 10000;
const money = n => n.toLocaleString('en-US') + ' dong';
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', soup: null, shake: 0, show: 0, cans: 0, canT: 0, serve: 0, holding: false, doneT: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.title);
  const [soup, setSoup] = useState(null);
  const [cans, setCans] = useState(0);
  const [pct, setPct] = useState(0);
  const [served, setServed] = useState(false);

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const say = useCallback(s => { if (Nghe.cho(() => say(s))) return; Nghe.moi(started, () => say(s)); setSub(s); if (started.current) Sound.voice(s.v, s.say || plainText(s.en)); }, []);
  const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []);
  useEffect(() => {
    const g = G.current;
    if (scene === 'title') say(SUBS.title);
    if (scene === 'order') { g.soup = null; g.show = 0; setSoup(null); say(SUBS.soup); }
    if (scene === 'serve') { g.cans = 0; g.serve = 0; g.holding = false; g.doneT = 0; setCans(0); setPct(0); setServed(false); say(SUBS.drink); }
    if (scene === 'finish') { say(SUBS.finish); saveProgress({ story: 1 }); }
  }, [scene, say]);
  useEffect(() => () => { Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, step = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      // ---- Cập nhật ----
      if (g.scene === 'serve' && g.holding && g.serve < 1) {
        g.serve = Math.min(1, g.serve + dt / 4500);
        step += dt; if (step > 300) { step = 0; Sound.play('step'); }
        const v = Math.floor(g.serve * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.serve);
        if (g.serve >= 1) { g.holding = false; g.doneT = now; Sound.play('bell'); Sound.play('done'); setServed(true); say(SUBS.served); }
      }
      if (g.scene === 'order' && g.soup === 'shrimp' && g.show < 4) g.show = Math.min(4, g.show + dt / 450);
      // ---- Vẽ ----
      if (g.scene === 'title') {
        restaurant(p, now, I);
        waiterPortrait(p, I, 18, 40, 70, now);
        p.R(14, 114, 78, 12, '#1b1533'); p.R(16, 116, 74, 8, '#c8102e');
      } else if (g.scene === 'order') {
        restaurant(p, now, I); ctx.fillStyle = 'rgba(20,10,5,.55)'; ctx.fillRect(0, 0, W, H);
        const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
        const n = Math.floor(g.show + 0.0001);
        const show = { pork: n >= 1, chicken: n >= 2, tofu: n >= 3, rolls: n >= 4 };
        tray(p, I, 112 + sh, 104, now, g.soup === 'shrimp' ? 'shrimp' : null, g.soup === 'shrimp' ? show : { pork: 1, chicken: 1, tofu: 1, rolls: 1 });
        waiterPortrait(p, I, 252, 14, 54, now);
      } else if (g.scene === 'serve') {
        restaurant(p, now, I);
        const k = g.serve, wx = 40 + k * 120;
        // khay đồ uống trên tay người phục vụ
        const defR = isDef(I.restaurantBg, 'restaurantBg') && ready('waiterwalk');
        if (g.cans >= NEED_CANS && defR) {   // ảnh mặc định: người phục vụ bưng khay đi tới bàn, rồi đặt đồ uống lên bàn
          const x = 40 + k * 112;
          if (k < 1) { ctx.save(); ctx.translate(x, 168); ctx.scale(1, 0.2); glow(ctx, 0, 0, 16, '0,0,0', 0.35); ctx.restore(); walkerSprite(ctx, SPR.waiterwalk, x, 168, 66, now, g.holding); }
          else {
            sprite(ctx, SPR.waiter, 160, 168, 66, 1, 0, reduceMotion ? 0 : Math.sin(now / 700) * 0.012);
            waterS(ctx, 214, 122); teaS(ctx, 236, 122); canSmall(p, I, 266, 122); canSmall(p, I, 284, 122);
            for (let i = 0; i < 10; i++) { const life = (((now - g.doneT) / 1200) + i / 10) % 1; ctx.globalAlpha = 1 - life; p.R(200 + hash(i, 3) * 100, 112 - life * 40, 2, 2, '#ffe27a'); ctx.globalAlpha = 1; }
          }
        } else if (g.cans >= NEED_CANS) {
          waiterWalk(p, wx, 150, now, g.holding);
          p.R(wx - 2, 113, 30, 3, '#8c5a2b');
          water(p, wx + 4, 113); tea(p, wx + 13, 113); canSmall(p, I, wx + 21, 113); canSmall(p, I, wx + 27, 113);
          if (k >= 1) { // đồ đã lên bàn
            water(p, 212, 136); tea(p, 228, 136); canSmall(p, I, 272, 136); canSmall(p, I, 284, 136);
            for (let i = 0; i < 10; i++) { const life = (((now - g.doneT) / 1200) + i / 10) % 1; ctx.globalAlpha = 1 - life; p.R(200 + hash(i, 3) * 100, 120 - life * 40, 2, 2, '#ffe27a'); ctx.globalAlpha = 1; }
          }
        } else {
          ctx.fillStyle = 'rgba(20,10,5,.5)'; ctx.fillRect(0, 0, W, H);
          for (let i = 0; i < NEED_CANS; i++) {
            const has = i < g.cans, pop = has && now - g.canT < 300 && i === g.cans - 1 ? Math.round((1 - (now - g.canT) / 300) * -6) : 0;
            ctx.globalAlpha = has ? 1 : 0.25; can(p, I, 130 + i * 60, 118 + pop, now, has); ctx.globalAlpha = 1;
          }
        }
      } else if (g.scene === 'finish') drawFeastTable(p, now, I);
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

  // ---- Cảnh 2: chọn canh chua ----
  const pickSoup = k => {
    started.current = true; Sound.unlock();
    const g = G.current; if (g.soup === 'shrimp') return;
    if (k === 'fish') { g.shake = performance.now(); Sound.play('wrong'); setSoup('fish'); say(SUBS.soupNo); return; }
    g.soup = 'shrimp'; setSoup('shrimp'); Sound.play('correct'); Sound.play('bell'); say(SUBS.soupOk);
    setTimeout(() => { if (G.current.scene === 'order') say(SUBS.orderList); }, 1700);
  };
  // ---- Cảnh 3: thêm lon + bưng đồ ----
  const addCan = () => {
    started.current = true; Sound.unlock();
    const g = G.current; if (g.cans >= NEED_CANS) return;
    g.cans += 1; g.canT = performance.now(); setCans(g.cans); Sound.play('canOpen'); setTimeout(() => Sound.play('kaching'), 220);
    if (g.cans === NEED_CANS) say(SUBS.price);
  };
  const holdDown = e => {
    const g = G.current; if (g.serve >= 1) return; e.preventDefault();
    started.current = true; g.holding = true; Sound.unlock(); Sound.play('step');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const click = fn => () => { started.current = true; Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none';

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: nhà hàng Việt Nam" />
        {scene === 'title' && <p className="absolute left-[32%] right-[2%] top-[6%] text-center font-pixel text-yellow-300 drop-shadow-[3px_3px_0_#000] pointer-events-none leading-none" style={{ fontSize: 'min(6vw, 46px)' }}>AT A VIETNAMESE RESTAURANT</p>}
        {scene === 'title' && <p className={`${tag} left-[4%] top-[64%]`} style={{ fontSize: 'min(3vw, 20px)' }}>WAITER</p>}
        {scene === 'order' && soup === 'shrimp' && (
          <div className="absolute right-[2%] top-[38%] bg-[#fffbe8] text-slate-900 border-4 border-slate-900 px-2 py-1 font-pixel leading-tight shadow-[3px_3px_0_#000]" data-orderlist style={{ fontSize: 'min(2.8vw, 20px)' }}>
            <p className="text-red-700">ORDER ✓</p>
            {DISH_LIST.map(d => <p key={d.k}><span className="text-emerald-600">✓</span> <b className="underline decoration-2 underline-offset-2" lang="en">{d.en}</b></p>)}
            <p><span className="text-emerald-600">✓</span> <b lang="en">canh chua</b> + <b className="underline decoration-2 underline-offset-2" lang="en">shrimp</b></p>
          </div>)}
        {scene === 'order' && soup === 'shrimp' && <p className="absolute left-[26%] top-[14%] text-[min(10vw,72px)] text-emerald-400 drop-shadow-[3px_3px_0_#000] pointer-events-none leading-none" data-tick>✔</p>}
        {scene === 'order' && <p className={`${tag} left-[2%] top-[3%]`} style={{ fontSize: 'min(3vw, 20px)' }}>CANH CHUA?</p>}
        {scene === 'serve' && cans < NEED_CANS + 1 && !served && (
          <p className="absolute left-1/2 -translate-x-1/2 top-[4%] font-pixel text-white bg-black/70 border-2 border-yellow-300 px-3 pointer-events-none whitespace-nowrap" data-price style={{ fontSize: 'min(4.2vw, 30px)' }}>
            🥫 {money(PRICE)} × {cans} = <b className="text-yellow-300">{money(PRICE * cans)}</b></p>)}
        {scene === 'serve' && cans >= NEED_CANS && <p className="absolute left-[3%] top-[18%] font-pixel text-white bg-black/60 px-3 pointer-events-none" style={{ fontSize: 'min(6vw, 46px)' }}>{pct}%</p>}
        {scene === 'serve' && served && <p className={`${tag} right-[2%] top-[18%]`} style={{ fontSize: 'min(3.2vw, 22px)' }}>SERVED! 🍽</p>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[4%] top-[3%] flex flex-col items-center text-center pointer-events-none font-pixel leading-none" data-card>
            <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(4.4vw, 32px)' }}>DINNER IS READY!</p>
            <ul className="mt-[1%] flex flex-wrap justify-center gap-x-[3%] gap-y-1 bg-black/60 px-2 py-1" style={{ fontSize: 'min(3vw, 22px)' }}>
              {CARD_WORDS.map(w => <li key={w.en}><b className="text-white underline decoration-yellow-300 decoration-2 underline-offset-4" lang="en">{w.en}</b> <b className="text-yellow-200 underline decoration-yellow-300/70 decoration-2 underline-offset-4">{w.vi}</b></li>)}
            </ul>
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
          {scene === 'title' && <button className={gold} onClick={click(() => { Sound.play('bell'); go('order'); })}>🛎️ TAKE ORDER</button>}
          {scene === 'order' && soup !== 'shrimp' && <>
            <button className={`${plain} ${soup === 'fish' ? 'opacity-60' : ''}`} data-soup="shrimp" onClick={() => pickSoup('shrimp')}>🦐 WITH SHRIMP</button>
            <button className={`${plain} ${soup === 'fish' ? 'ring-4 ring-rose-400' : ''}`} data-soup="fish" onClick={() => pickSoup('fish')}>🐟 WITH FISH</button>
          </>}
          {scene === 'order' && soup === 'shrimp' && <button className={gold} onClick={click(() => go('serve'))}>NEXT ▶</button>}
          {scene === 'serve' && cans < NEED_CANS && <button className={`${plain} min-w-[160px]`} data-addcan onClick={addCan}>🥫 +1 CAN</button>}
          {scene === 'serve' && cans >= NEED_CANS && !served && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để bưng đồ ăn và đồ uống ra bàn">
              <span className="relative">🍽️ HOLD TO SERVE</span>
            </button>)}
          {scene === 'serve' && served && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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


/* ========================= PHẦN 2: PHỤC VỤ BÀN GIA ĐÌNH MARK ========================= */
// Nguyên văn hội thoại; mỗi lượt lời tách câu. Chỉ số câu đếm liên tục s0..s24 (bằng chứng + đọc cả bài).
const DIALOGUE = [
  { who: 'Waiter', s: ['Good evening.', 'What can I get you today?'] },
  { who: "Mark's mum", s: ["We'd like rice with some pork cooked in fish sauce.", 'Oh, could we also have an order of roast chicken and fried vegetables?'] },
  { who: 'Mark', s: ["And I'd like some fried tofu and spring rolls too."] },
  { who: 'Waiter', s: ['OK.', 'Would you like any canh chua?', "It's a kind of Vietnamese soup.", 'We often have it with rice.'] },
  { who: "Mark's dad", s: ["Let me see ... I think we'll try some canh chua."] },
  { who: 'Waiter', s: ['With shrimp or fish?'] },
  { who: "Mark's dad", s: ['With shrimp, please.'] },
  { who: 'Waiter', s: ['Would you like anything to drink?', 'We have a lot of drinks: juice, lemonade, green tea, mineral water, ...'] },
  { who: "Mark's mum", s: ['Mineral water for me, green tea for my husband, and juice for my children.'] },
  { who: 'Waiter', s: ['What kind of juice would you like?'] },
  { who: "Mark's sister", s: ['Do you have winter melon juice?'] },
  { who: 'Waiter', s: ['Let me see.', 'Er, yes.', 'How many cans would you like?'] },
  { who: "Mark's sister", s: ['One ... No, wait, two please.', 'By the way, how much is a can of winter melon juice?'] },
  { who: 'Mark', s: ["The menu says it's 10,000 dong."] },
  { who: 'Waiter', s: ["That's right.", "I'll be right back with your order."] }
];
const SPEAKER = {
  Waiter: { vi: 'Người phục vụ', tag: 'W', bub: 'bg-amber-50', av: 'bg-amber-300 text-amber-950', name: 'text-amber-700' },
  "Mark's mum": { vi: 'Mẹ Mark', tag: 'Mu', bub: 'bg-rose-50', av: 'bg-rose-300 text-rose-950', name: 'text-rose-700' },
  Mark: { vi: 'Mark', tag: 'Ma', bub: 'bg-sky-50', av: 'bg-sky-300 text-sky-950', name: 'text-sky-700' },
  "Mark's dad": { vi: 'Bố Mark', tag: 'D', bub: 'bg-emerald-50', av: 'bg-emerald-300 text-emerald-950', name: 'text-emerald-700' },
  "Mark's sister": { vi: 'Em gái Mark', tag: 'S', bub: 'bg-violet-50', av: 'bg-violet-300 text-violet-950', name: 'text-violet-700' }
};
const VOCAB = DECK ? DECK.vocab : {
  'pork cooked in fish sauce': { type: 'n.', vi: 'thịt kho nước mắm' },
  'roast chicken': { type: 'n.', vi: 'gà quay' },
  'fried vegetables': { type: 'n.', vi: 'rau xào' },
  'fried tofu': { type: 'n.', vi: 'đậu phụ rán (đậu hũ chiên)' },
  'spring rolls': { type: 'n.', vi: 'nem rán (chả giò)' },
  'shrimp': { type: 'n.', vi: 'tôm' },
  'mineral water': { type: 'n.', vi: 'nước khoáng' },
  'green tea': { type: 'n.', vi: 'trà xanh' },
  'winter melon juice': { type: 'n.', vi: 'nước bí đao' },
  'order': { type: 'n.', vi: 'phần ăn đã gọi; sự gọi món (an order of: một phần)' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(pork cooked in fish sauce|roast chicken|fried vegetables|fried tofu|spring rolls|shrimp|mineral water|green tea|winter melon juice|order)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: "Mark's mum orders roast chicken and fried vegetables.", answer: 'True', ev: 3,
    explain: 'Đúng. Mẹ Mark gọi thêm "an order of **roast chicken** and **fried vegetables**" — một phần **gà quay** và **rau xào**.' },
  { type: 'tf', q: "Mark's dad wants canh chua with fish.", answer: 'False', ev: 11,
    explain: 'Sai. Bố Mark nói "With **shrimp**, please" — canh chua nấu với **tôm**, không phải cá.' },
  { type: 'gap', q: 'Canh chua is a kind of Vietnamese ____.', options: ['soup', 'drink', 'cake', 'salad'], answer: 'soup', ev: 7,
    explain: 'Người phục vụ giải thích: canh chua là một loại **canh** (soup) của Việt Nam.' },
  { type: 'gap', q: "Mark's mum would like ____ to drink.", options: ['mineral water', 'green tea', 'juice', 'lemonade'], answer: 'mineral water', ev: 14,
    explain: 'Mẹ Mark nói "**Mineral water** for me" — mẹ uống **nước khoáng**; **trà xanh** là của bố.' },
  { type: 'mc', q: "What kind of juice does Mark's sister ask for?", options: ['Winter melon juice', 'Orange juice', 'Lemonade', 'Apple juice'], answer: 'Winter melon juice', ev: 16,
    explain: 'Em gái Mark hỏi "Do you have **winter melon juice**?" — **nước bí đao**.' },
  { type: 'mc', q: 'How much is a can of winter melon juice?', options: ['10,000 dong', '20,000 dong', '5,000 dong', '100,000 dong'], answer: '10,000 dong', ev: 22,
    explain: 'Mark đọc thực đơn: một lon nước bí đao giá **10.000 đồng** (2 lon là 20.000 đồng).' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "Mark's family goes to the restaurant in the evening.", answer: "True", ev: 0,
    explain: "Đúng. Người phục vụ chào \"Good **evening**\" — lúc đó là **buổi tối**." },
  { type: 'tf', q: "Mark would like some fried tofu and spring rolls.", answer: "True", ev: 4,
    explain: "Đúng. Mark gọi thêm **đậu phụ rán** (fried tofu) và **nem rán** (spring rolls)." },
  { type: 'tf', q: "The restaurant has only two kinds of drinks.", answer: "False", ev: 13,
    explain: "Sai. Người phục vụ nói \"We have **a lot of drinks**\" — nhà hàng có **rất nhiều đồ uống**." },
  { type: 'tf', q: "Mark's sister wants only one can of winter melon juice.", answer: "False", ev: 20,
    explain: "Sai. Lúc đầu em gái Mark nói một lon, rồi đổi lại: \"No, wait, **two** please\" — **hai lon**." },
  { type: 'gap', q: "Mark's mum would like rice with some ____ cooked in fish sauce.", options: ["pork", "beef", "shrimp", "chicken"], answer: "pork", ev: 2,
    explain: "Mẹ Mark gọi cơm với **thịt heo kho nước mắm** (pork cooked in fish sauce)." },
  { type: 'gap', q: "The waiter says they often have canh chua with ____.", options: ["rice", "bread", "noodles", "juice"], answer: "rice", ev: 8,
    explain: "\"We often have it with **rice**\" — canh chua thường ăn với **cơm**." },
  { type: 'gap', q: "Mark's dad will have ____ to drink.", options: ["green tea", "mineral water", "juice", "lemonade"], answer: "green tea", ev: 14,
    explain: "Mẹ Mark nói \"**green tea** for my husband\" — bố uống **trà xanh**." },
  { type: 'gap', q: "Mark's sister asks for ____ cans of winter melon juice.", options: ["two", "three", "four", "five"], answer: "two", ev: 20,
    explain: "Em gái Mark nói \"**two** please\" — **hai** lon nước bí đao." },
  { type: 'mc', q: "What does Mark order?", options: ["Fried tofu and spring rolls", "Roast chicken and fried vegetables", "Rice and pork", "Canh chua with fish"], answer: "Fried tofu and spring rolls", ev: 4,
    explain: "Mark gọi **đậu phụ rán và nem rán**. Gà quay và rau xào là do mẹ gọi." },
  { type: 'mc', q: "What do they put in the canh chua for Mark's family?", options: ["Shrimp", "Fish", "Chicken", "Pork"], answer: "Shrimp", ev: 11,
    explain: "Bố Mark chọn \"With **shrimp**, please\" — canh chua nấu với **tôm**." },
  { type: 'mc', q: "Who is the juice for?", options: ["The children", "The mother", "The father", "The waiter"], answer: "The children", ev: 14,
    explain: "Mẹ Mark nói \"**juice for my children**\" — nước ép là cho **các con**." },
  { type: 'mc', q: "How does Mark know the price of the juice?", options: ["He reads the menu.", "He asks the waiter.", "His mum tells him.", "He sees it on the can."], answer: "He reads the menu.", ev: 22,
    explain: "Mark nói \"**The menu says** it's 10,000 dong\" — Mark xem giá trên **thực đơn**." }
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
  let n = -1;
  return (
    <div className="flex flex-col gap-3 text-[18px] leading-8 text-slate-900" lang="en">
      {DIALOGUE.map((turn, ti) => {
        const sp = SPEAKER[turn.who], left = turn.who === 'Waiter';
        return (
          <div key={ti} className={`flex items-start gap-2 ${left ? '' : 'flex-row-reverse'}`}>
            <span aria-hidden="true" className={`shrink-0 w-10 h-10 grid place-items-center font-pixel text-xl border-4 border-slate-900 ${sp.av}`}>{sp.tag}</span>
            <div className={`relative max-w-[86%] px-3 py-1 border-4 border-slate-900 shadow-[3px_3px_0_#0f172a] ${sp.bub}`}>
              <p className={`font-pixel text-lg leading-none mt-1 ${sp.name}`}>{turn.who}: <span className="text-slate-500 text-base" lang="vi">({sp.vi})</span></p>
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
          <h2 className="font-pixel text-2xl text-yellow-200">💬 Waiter &amp; Mark's family</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🍜 Phục vụ bàn gia đình Mark</h2>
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
            <p className="mt-4 text-[17px]">{right === QS.length ? 'Xuất sắc! Em đã phục vụ trọn bàn gia đình Mark.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả hội thoại thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
      im.__def = src === DEFAULT_ASSETS[key];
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">VIET RESTAURANT</h1>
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
