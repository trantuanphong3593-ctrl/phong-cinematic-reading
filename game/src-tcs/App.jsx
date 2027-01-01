/* =====================================================================
   TRINH CONG SON — Bài 10, Lớp 7, Unit 4 (Music and arts) · Reading (Workbook)
   Phần 1: Intro canvas 320x180 (4 cảnh), lời dẫn giọng AI Kokoro af_heart (người dẫn chuyện);
     tên riêng Việt (Trinh Cong Son, Dak Lak, Hue, Sai Gon, tên ca khúc) viết lại cách đọc khi tạo giọng (tools/viet.py).
     Bản đồ cuộc đời dùng bản đồ Việt Nam chuẩn (Natural Earth) có Hoàng Sa, Trường Sa.
     Chân dung mặc định là bóng người ôm đàn (không vẽ gương mặt người thật); giáo viên có thể cài ảnh qua "Cài đặt ảnh".
   Phần 2: Game bài học "Khám phá gia tài âm nhạc" (Tailwind, 2 cột): Vòng 1 điền từ (5), Vòng 2 đọc hiểu (3).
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
import hueImg from './img/hue.webp';
import portraitImg from './img/portrait.png';
import guitarImg from './img/guitar.png';
import globeImg from './img/globe.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/stage.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  hueBg: hueImg,                // nền Huế hoàng hôn (Gemini, 12/2026)
  musicianPortrait: portraitImg, // bóng người ôm đàn bên sông lúc hoàng hôn (Canva) — không vẽ gương mặt người thật
  guitarSprite: guitarImg,       // đàn guitar & bản nhạc, PNG tách nền (Canva)
  globeSprite: globeImg          // quả địa cầu âm nhạc, PNG tách nền (Canva)
};
const isDef = (imgs, k) => !!imgs[k] && imgs[k].__src === DEFAULT_ASSETS[k];
/* Ô chân dung ở màn tiêu đề: góc trái dưới (để lộ tháp Phước Duyên trong ảnh Huế) */
const PORT = { x: 12, y: 100, s: 66 };
/* Mốc đo trên ảnh Huế mặc định (khung 320x180) */
const HUE_SUN = [248, 94], HUE_RIVER = [130, 180];
const ASSET_INFO = {
  hueBg: { name: 'Nền Huế hoàng hôn', hint: 'Ảnh ngang 16:9 (vd 320x180)' },
  musicianPortrait: { name: 'Chân dung nhạc sĩ', hint: 'Ảnh vuông' },
  guitarSprite: { name: 'Đàn guitar & bản nhạc (tách nền)', hint: 'PNG nền trong suốt, ảnh dọc' },
  globeSprite: { name: 'Quả địa cầu âm nhạc (tách nền)', hint: 'PNG nền trong suốt, ảnh vuông' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-10';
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
    swoosh: () => noise(0.3, 1800, 0.6, 0.18)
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
/* Quầng sáng mềm */
function glow(g, x, y, r, col, a) {
  if (a <= 0) return;
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0));
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}




// Bản đồ Việt Nam pixel 320x180 dựng từ Natural Earth 10m (public domain); mỗi hàng: 'x.dài.màu' (1 láng giềng, 2 đất, 3 viền, 4 sáng, 5 tối)
const VN_MAP = ["0.249.1", "0.249.1", "0.249.1", "0.243.1 244.3.1", "0.246.1", "0.243.1 244.2.1", "0.241.1", "0.241.1", "0.240.1", "0.238.1", "0.237.1", "0.234.1 235.2.1", "0.232.1", "0.232.1", "0.232.1", "0.230.1", "0.230.1", "0.228.1", "0.227.1", "0.227.1", "0.225.1", "0.222.1 223.2.1", "0.222.1", "0.102.1 102.2.3 104.114.1 221.1.1", "0.100.1 100.2.3 102.2.4 104.1.3 105.114.1", "0.98.1 98.2.3 100.2.4 102.2.2 104.1.4 105.1.3 106.111.1", "0.97.1 97.1.3 98.2.4 100.5.2 105.1.4 106.2.3 108.108.1", "0.98.1 98.1.3 99.1.4 100.6.2 106.2.4 108.5.3 113.1.1 114.2.3 116.100.1", "0.92.1 92.1.3 93.2.1 95.3.3 98.10.2 108.5.4 113.1.3 114.2.4 116.2.3 118.95.1", "0.74.1 74.2.3 76.6.1 82.6.3 88.2.1 90.2.3 92.1.4 93.2.3 95.3.4 98.15.2 113.1.4 114.2.2 116.1.4 117.1.3 118.88.1 207.3.1", "0.73.1 73.1.3 74.2.4 76.3.3 79.2.1 81.1.3 82.6.4 88.1.3 89.1.1 90.1.3 91.1.4 92.1.2 93.2.4 95.21.2 116.1.5 117.1.3 118.78.1 197.3.1 203.3.1", "0.73.1 73.1.3 74.1.4 75.1.2 76.2.4 78.1.3 79.1.1 80.1.3 81.1.4 82.6.2 88.1.4 89.1.3 90.25.2 115.1.5 116.1.3 117.70.1 188.12.1", "0.71.1 71.2.3 73.6.2 79.1.3 80.1.4 81.8.2 89.1.4 90.24.2 114.1.5 115.1.3 116.71.1 188.2.1 194.2.1", "0.71.1 71.1.3 72.1.4 73.6.2 79.1.4 80.35.2 115.1.5 116.1.3 117.70.1", "0.71.1 71.2.3 73.1.5 74.41.2 115.1.5 116.1.3 117.69.1", "0.73.1 73.1.3 74.1.4 75.40.2 115.1.5 116.1.3 117.69.1", "0.74.1 74.1.3 75.1.4 76.40.2 116.1.5 117.1.3 118.68.1 187.1.1 192.2.1", "0.74.1 74.2.3 76.41.2 117.1.4 118.3.3 121.60.1 182.1.1 187.1.1", "0.76.1 76.1.3 77.1.4 78.1.5 79.39.2 118.2.4 120.1.3 121.59.1 182.1.1", "0.76.1 76.1.3 77.1.4 78.1.3 79.42.2 121.2.3 123.51.1 175.4.1", "0.76.1 76.2.3 78.1.1 79.1.3 80.1.4 81.40.2 121.2.4 123.6.3 129.7.1 137.34.1 175.4.1", "0.79.1 79.1.3 80.1.4 81.42.2 123.6.4 129.1.3 130.6.1 140.27.1 168.1.1 175.1.1 177.2.1", "0.78.1 78.1.3 79.1.4 80.47.2 127.2.5 129.1.3 130.1.1 140.6.1 147.17.1", "0.78.1 78.1.3 79.1.4 80.47.2 127.3.3 147.12.1", "0.78.1 78.1.3 79.1.4 80.45.2 125.1.5 126.1.3 147.10.1", "0.78.1 78.1.3 79.1.4 80.45.2 125.1.5 126.1.3 146.11.1", "0.79.1 79.1.3 80.1.4 81.9.2 90.2.5 92.30.2 122.1.5 123.1.2 124.1.5 125.1.3 127.2.3 140.2.1 146.10.1", "0.80.1 80.1.3 81.1.4 82.1.5 83.5.2 88.2.5 90.2.3 92.1.5 93.28.2 121.1.5 122.1.3 123.1.2 124.1.5 125.1.3 127.2.3 146.11.1", "0.81.1 81.2.3 83.3.5 86.2.2 88.2.3 90.2.1 92.1.3 93.1.4 94.1.5 95.24.2 119.2.5 121.1.3 123.3.3 146.8.1 155.2.1", "0.83.1 83.3.3 86.1.5 87.1.3 88.5.1 93.2.3 95.22.2 117.2.5 119.2.3 123.1.3 147.8.1", "0.86.1 86.2.3 88.7.1 95.1.3 96.1.4 97.19.2 116.1.5 117.2.3 147.8.1", "0.94.1 94.1.3 95.1.4 96.19.2 115.1.5 116.1.3 148.8.1", "0.93.1 93.3.3 96.18.2 114.1.5 115.1.3 148.8.1", "0.96.1 96.1.3 97.1.4 98.1.5 99.15.2 114.1.5 115.1.3 148.7.1", "0.96.1 96.3.3 99.14.2 113.1.5 114.2.3 149.5.1", "0.96.1 96.1.3 97.2.1 99.1.3 100.1.4 101.11.2 112.1.5 113.1.3 155.2.1", "0.99.1 99.1.3 100.1.4 101.9.2 110.2.5 112.1.3 146.2.1 151.9.1", "0.97.1 97.2.3 99.11.2 110.2.3 142.2.1 145.15.1", "0.97.1 97.1.3 98.1.4 99.9.2 108.1.5 109.1.3 141.19.1", "0.92.1 92.1.3 93.3.1 96.1.3 97.1.4 98.10.2 108.1.5 109.1.3 141.20.1", "0.89.1 89.3.3 92.1.4 93.3.3 96.1.4 97.10.2 107.1.5 108.1.3 140.21.1", "0.90.1 90.1.3 91.1.4 92.1.2 93.3.4 96.11.2 107.1.5 108.1.3 139.21.1", "0.89.1 89.1.3 90.1.4 91.16.2 107.1.5 108.1.3 137.22.1", "0.88.1 88.1.3 89.1.4 90.1.5 91.16.2 107.1.5 108.1.3 136.21.1", "0.88.1 88.3.3 91.1.5 92.15.2 107.1.5 108.1.3 136.21.1", "0.91.1 91.1.3 92.1.4 93.1.5 94.12.2 106.1.5 107.1.3 136.21.1", "0.92.1 92.2.3 94.1.5 95.11.2 106.1.5 107.1.3 136.20.1", "0.94.1 94.1.3 95.1.4 96.1.5 97.8.2 105.1.5 106.1.3 136.20.1", "0.95.1 95.2.3 97.3.5 100.6.2 106.1.5 107.1.3 136.20.1", "0.97.1 97.3.3 100.1.5 101.5.2 106.1.5 107.1.3 136.20.1", "0.100.1 100.1.3 101.1.4 102.5.2 107.1.5 108.1.3 136.19.1", "0.101.1 101.1.3 102.1.4 103.4.2 107.1.5 108.1.3 136.16.1", "0.100.1 100.1.3 101.1.4 102.6.2 108.1.5 109.1.3 137.14.1", "0.101.1 101.1.3 102.1.4 103.6.2 109.1.4 110.1.3 139.12.1", "0.102.1 102.1.3 103.1.4 104.1.5 105.5.2 110.1.4 111.2.3 141.1.1 144.4.1", "0.102.1 102.3.3 105.6.2 111.2.4 113.2.3 144.3.1", "0.105.1 105.1.3 106.1.4 107.6.2 113.1.4 114.1.3", "0.105.1 105.1.3 106.1.4 107.7.2 114.1.5 115.1.3", "0.105.1 105.1.3 106.1.4 107.6.2 113.1.5 114.1.3", "0.106.1 106.1.3 107.1.4 108.5.2 113.1.5 114.1.3", "0.107.1 107.1.3 108.1.4 109.5.2 114.1.5 115.1.3", "0.108.1 108.1.3 109.1.4 110.5.2 115.1.4 116.1.3", "0.109.1 109.1.3 110.1.4 111.4.2 115.1.5 116.1.3", "0.110.1 110.1.3 111.1.4 112.1.5 113.3.2 116.1.5 117.1.3", "0.111.1 111.2.3 113.4.2 117.1.4 118.2.3", "0.19.1 20.93.1 113.1.3 114.1.4 115.3.2 118.2.4 120.1.3", "0.20.1 21.92.1 113.1.3 114.1.4 115.5.2 120.1.4 121.1.3", "0.19.1 21.93.1 114.1.3 115.1.4 116.5.2 121.1.4 122.1.3 173.1.1", "0.19.1 22.93.1 115.1.3 116.1.4 117.4.2 121.1.5 122.1.3 173.1.1", "0.19.1 22.93.1 115.1.3 116.1.4 117.6.2 123.2.3", "0.18.1 22.93.1 115.1.3 116.1.4 117.6.2 123.2.4 125.1.3 177.1.1", "0.17.1 23.93.1 116.1.3 117.1.4 118.7.2 125.1.4 126.2.3 165.2.1", "0.16.1 23.93.1 116.2.3 118.1.5 119.7.2 126.1.4 127.1.3", "0.13.1 24.94.1 118.1.3 119.1.4 120.1.5 121.7.2 128.3.3", "0.11.1 24.95.1 119.2.3 121.1.5 122.6.2 128.3.4 131.2.3", "0.9.1 25.96.1 121.1.3 122.1.4 123.8.2 131.2.4 133.1.3", "0.7.1 25.97.1 122.1.3 123.1.4 124.8.2 132.1.5 133.1.3 167.1.1", "0.7.1 26.97.1 123.1.3 124.1.4 125.7.2 132.1.5 133.1.3", "0.6.1 27.94.1 121.2.3 123.10.2 133.1.5 134.1.3", "0.5.1 27.94.1 121.1.3 122.1.4 123.10.2 133.1.5 134.1.3 161.2.1", "27.95.1 122.1.3 123.1.4 124.10.2 134.1.5 135.1.3", "26.97.1 123.1.3 124.1.4 125.10.2 135.1.4 136.1.3", "27.96.1 123.2.3 125.1.5 126.10.2 136.1.4 137.2.3", "27.98.1 125.1.3 126.1.4 127.10.2 137.1.4 138.1.3", "27.99.1 126.1.3 127.1.4 128.10.2 138.1.5 139.1.3", "28.97.1 125.1.3 126.1.4 127.11.2 138.1.5 139.1.3", "27.97.1 124.1.3 125.1.4 126.12.2 138.1.5 139.1.3", "28.96.1 124.1.3 125.1.4 126.12.2 138.1.5 139.1.3", "27.97.1 124.1.3 125.1.4 126.13.2 139.1.5 140.1.3", "28.96.1 124.1.3 125.1.4 126.13.2 139.1.5 140.1.3", "28.97.1 125.1.3 126.1.4 127.12.2 139.1.5 140.1.3", "29.95.1 124.1.3 125.1.4 126.13.2 139.1.5 140.1.3", "29.94.1 123.1.3 124.1.4 125.15.2 140.1.5 141.1.3", "29.94.1 123.1.3 124.1.4 125.15.2 140.1.5 141.1.3", "30.93.1 123.1.3 124.1.4 125.16.2 141.1.5 142.1.3", "30.93.1 123.1.3 124.1.4 125.16.2 141.1.5 142.1.3", "30.93.1 123.1.3 124.1.4 125.16.2 141.1.5 142.1.3", "30.93.1 123.1.3 124.1.4 125.16.2 141.1.5 142.1.3", "29.1.1 31.93.1 124.1.3 125.1.4 126.16.2 142.1.5 143.1.3", "29.95.1 124.1.3 125.1.4 126.16.2 142.1.5 143.1.3", "31.94.1 125.1.3 126.1.4 127.14.2 141.1.5 142.1.3", "31.1.1 33.92.1 125.1.3 126.1.4 127.15.2 142.1.5 143.1.3", "34.21.1 57.69.1 126.1.3 127.1.4 128.14.2 142.1.5 143.1.3", "34.17.1 59.67.1 126.1.3 127.1.4 128.14.2 142.1.5 143.1.3", "32.1.1 34.16.1 59.66.1 125.1.3 126.1.4 127.15.2 142.1.5 143.1.3", "32.1.1 35.16.1 58.67.1 125.1.3 126.1.4 127.15.2 142.1.5 143.1.3", "32.2.1 35.17.1 58.66.1 124.1.3 125.1.4 126.16.2 142.1.5 143.1.3", "32.2.1 35.16.1 58.66.1 124.1.3 125.1.4 126.17.2 143.1.5 144.1.3", "28.1.1 36.15.1 59.65.1 124.1.3 125.1.4 126.17.2 143.1.5 144.1.3", "28.1.1 36.14.1 58.67.1 125.1.3 126.1.4 127.15.2 142.1.5 143.1.3", "33.2.1 36.14.1 58.9.1 68.57.1 125.1.3 126.1.4 127.16.2 143.1.5 144.1.3", "28.1.1 32.3.1 36.14.1 59.1.1 64.1.1 68.57.1 125.1.3 126.1.4 127.16.2 143.1.5 144.1.3", "30.20.1 70.55.1 125.1.3 126.1.4 127.15.2 142.1.5 143.1.3", "29.3.1 33.1.1 36.15.1 71.51.1 122.3.3 125.17.2 142.1.5 143.1.3", "29.3.1 35.16.1 72.48.1 120.2.3 122.3.4 125.17.2 142.1.5 143.1.3", "30.2.1 34.17.1 72.48.1 120.1.3 121.1.4 122.20.2 142.1.5 143.1.3", "34.16.1 72.4.1 77.40.1 117.3.3 120.21.2 141.1.5 142.1.3", "26.1.1 32.1.1 34.15.1 72.3.1 77.36.1 113.4.3 117.3.4 120.21.2 141.1.5 142.1.3", "24.1.1 26.1.1 29.2.1 32.1.1 34.15.1 77.37.1 114.1.3 115.2.4 117.24.2 141.1.5 142.1.3", "24.1.1 30.1.1 32.17.1 75.1.1 78.31.1 109.5.3 114.27.2 141.1.5 142.1.3", "30.1.1 32.15.1 75.2.1 79.28.1 107.2.3 109.5.4 114.27.2 141.1.5 142.1.3", "31.2.1 34.2.1 37.10.1 75.1.1 79.28.1 107.1.3 108.1.4 109.31.2 140.1.5 141.1.3", "31.2.1 37.10.1 79.29.1 108.1.3 109.1.4 110.28.2 138.2.5 140.1.3", "36.10.1 79.29.1 108.1.3 109.1.4 110.28.2 138.3.3", "32.2.1 37.9.1 79.29.1 108.1.3 109.1.4 110.25.2 135.2.5 137.1.3", "36.10.1 80.29.1 109.1.3 110.1.4 111.23.2 134.1.5 135.3.3", "34.12.1 80.26.1 106.2.3 108.2.1 110.1.3 111.1.4 112.19.2 131.3.5 134.1.3", "28.5.1 34.12.1 80.5.1 86.14.1 100.2.3 102.1.1 103.3.3 106.2.4 108.1.3 109.2.1 111.1.3 112.1.4 113.18.2 131.3.3", "28.5.1 34.12.1 81.4.1 86.14.1 100.1.3 101.1.4 102.1.3 103.3.4 106.2.2 108.1.4 109.2.3 111.18.2 129.1.5 130.1.3", "32.1.1 34.10.1 81.3.1 85.15.1 100.1.3 101.2.4 103.6.2 109.2.4 111.16.2 127.3.5 130.1.3", "32.1.1 34.10.1 82.2.1 85.14.1 99.1.3 100.1.4 101.24.2 125.2.5 127.3.3", "31.2.1 34.9.1 82.2.1 85.10.1 95.4.3 99.1.4 100.23.2 123.2.5 125.2.3 139.1.3", "28.2.1 31.2.1 34.9.1 86.3.1 89.2.3 92.2.1 94.1.3 95.4.4 99.19.2 118.5.5 123.2.3", "35.8.1 88.1.3 89.1.4 90.1.3 94.1.3 95.1.4 96.1.2 97.1.5 98.20.2 118.5.3", "34.9.1 89.2.3 95.1.3 96.1.4 97.1.3 98.1.5 99.17.2 116.1.5 117.1.3", "31.2.1 34.8.1 89.2.3 96.1.3 98.1.3 99.1.4 100.16.2 116.1.5 117.1.3", "31.2.1 35.7.1 89.2.3 99.1.3 100.1.4 101.15.2 116.1.5 117.1.3", "31.2.1 35.7.1 100.1.3 101.1.4 102.13.2 115.1.5 116.1.3", "30.2.1 35.7.1 49.1.1 98.2.3 100.15.2 115.1.5 116.1.3", "30.1.1 33.9.1 49.2.1 98.1.3 99.1.4 100.14.2 114.1.5 115.1.3", "34.8.1 46.1.1 50.1.1 98.1.3 99.1.4 100.13.2 113.2.5 115.1.3", "34.9.1 46.2.1 49.2.1 98.1.3 99.1.4 100.12.2 112.1.5 113.3.3", "28.2.1 34.9.1 49.2.1 98.1.3 99.1.4 100.9.2 109.3.5 112.1.3", "28.1.1 33.11.1 46.3.1 98.1.3 99.1.4 100.6.2 106.3.5 109.3.3", "33.16.1 98.1.3 99.1.4 100.5.2 105.1.5 106.3.3", "32.18.1 98.1.3 99.1.4 100.4.2 104.1.5 105.1.3", "32.18.1 98.1.3 99.1.4 100.3.2 103.1.5 104.1.3", "32.18.1 98.1.3 99.1.4 100.3.2 103.1.5 104.1.3", "32.18.1 97.1.3 98.1.4 99.3.2 102.1.5 103.1.3", "32.18.1 97.1.3 98.1.4 99.3.5 102.1.3 115.2.3", "32.18.1 97.1.3 98.1.4 99.3.3 115.2.3", "31.21.1 97.2.3", "32.21.1", "32.21.1", "32.3.1 36.17.1", "32.22.1", "32.22.1", "32.5.1 39.15.1", "32.3.1 40.14.1", "32.2.1 40.14.1"];
const VN_PROJ = { x0: 70, y0: 22, lon0: 102, lat0: 23.5, sc: 10.0 };
const vnXY = (lon, lat) => [Math.round(VN_PROJ.x0 + (lon - VN_PROJ.lon0) * VN_PROJ.sc), Math.round(VN_PROJ.y0 + (VN_PROJ.lat0 - lat) * VN_PROJ.sc)];
// Đảo vẽ thêm cho rõ (toạ độ thật, kinh độ / vĩ độ): Hoàng Sa, Trường Sa, Phú Quốc, Côn Đảo — cùng màu đất Việt Nam
const HOANG_SA = [[111.6, 16.5], [112.3, 16.8], [112.7, 16.2], [111.9, 15.9], [112.0, 16.3], [111.2, 15.8]];
const TRUONG_SA = [[114.3, 10.4], [114.5, 11.0], [112.9, 8.6], [113.8, 9.9], [115.0, 9.5], [114.2, 8.9], [112.3, 9.0], [116.0, 10.2], [113.2, 10.0]];

/* Nốt nhạc bay nhẹ (vẽ chồng lên cả ảnh người dùng) */
function notes(p, t, n = 9, area = [0, 0, W, H]) {
  const [ax, ay, aw, ah] = area;
  for (let i = 0; i < n; i++) {
    const life = reduceMotion ? hash(i, 3) : ((t / 5200) * (0.6 + hash(i, 1) * 0.6) + hash(i, 2)) % 1;
    const x = ax + hash(i, 4) * aw + Math.sin(t / 600 + i) * 5, y = ay + ah - life * ah;
    p.g.globalAlpha = Math.min(1, (1 - life) * 2) * 0.9;
    const c = ['#ffe27a', '#ffffff', '#ffb3d1'][i % 3];
    p.R(x, y, 3, 2, c); p.R(x + 2, y - 6, 1, 7, c);
    if (i % 2) { p.R(x + 2, y - 6, 4, 1, c); p.R(x + 5, y - 6, 1, 6, c); p.R(x + 3, y, 3, 2, c); } else p.R(x + 3, y - 5, 2, 1, c);
    p.g.globalAlpha = 1;
  }
}
/* Huế hoàng hôn (tranh pixel mặc định): sông Hương, cầu Trường Tiền, tháp chùa Thiên Mụ, mặt trời lặn */
function drawHueFallback(p, t) {
  const { R, disc, sky } = p;
  sky(0, 104, '#3b2a6b', '#ff9a52');
  disc(232, 92, 18, 18, '#ffd36b'); disc(232, 92, 14, 14, '#fff0a8');
  for (let i = 0; i < 3; i++) { const x = ((t / 140 + i * 130) % 400) - 50, y = 22 + i * 13; R(x, y, 34, 3, '#c86a7a'); R(x + 8, y - 2, 20, 2, '#e08a8a'); }
  // núi Ngự Bình xa
  for (let x = 0; x < W; x += 2) { const h = 10 + Math.max(0, 18 - Math.abs(x - 90) / 4) + Math.sin(x / 23) * 3; R(x, 104 - h, 2, h, '#5a3b6b'); }
  // tháp Phước Duyên (chùa Thiên Mụ) 7 tầng bên trái
  for (let i = 0; i < 7; i++) { const w = 18 - i * 2, y = 100 - i * 8; R(36 - w / 2, y - 6, w, 6, '#3a2347'); R(36 - w / 2 - 2, y - 7, w + 4, 2, '#2a1736'); }
  R(35, 38, 2, 6, '#2a1736');
  for (let x = 0; x < 70; x += 5) { const h = 6 + hash(x, 9) * 6; R(x, 104 - h, 4, h, '#2f2040'); }
  // sông Hương
  sky(104, H, '#d9786a', '#3b3f7a');
  for (let y = 108; y < H; y += 5) { const off = reduceMotion ? 0 : Math.sin(t / 600 + y) * 5; for (let x = ((y * 11) % 27) - 27 + off; x < W; x += 27) R(x, y, 10, 1, '#ffd0a0'); }
  for (let y = 108; y < H; y += 3) R(222 + (reduceMotion ? 0 : Math.sin(t / 300 + y) * 3), y, 20 - (y - 108) / 5, 1, '#ffe8a8'); // bóng mặt trời
  // cầu Trường Tiền: 6 nhịp vòm thép
  const by = 118;
  R(100, by, 210, 3, '#1f1b33');
  for (let k = 0; k < 6; k++) {
    const x0 = 100 + k * 35;
    for (let i = 0; i <= 34; i++) { const yy = by - Math.round(Math.sin(i / 34 * Math.PI) * 12); R(x0 + i, yy, 1, 1, '#2b2547'); if (i % 5 === 0) R(x0 + i, yy, 1, by - yy, '#2b2547'); }
    R(x0, by, 2, 14, '#1f1b33');
  }
  R(309, by, 2, 14, '#1f1b33');
  // thuyền rồng nhỏ
  const bx = ((t / 60) % 380) - 40; R(bx, 150, 26, 4, '#7a2a2a'); R(bx + 24, 146, 4, 5, '#c8102e'); R(bx + 8, 144, 10, 6, '#3a2347');
}
function hue(p, t, imgs) {
  if (!imgs.hueBg) return drawHueFallback(p, t);
  cover(p.g, imgs.hueBg, 0, 0, W, H);
  if (!isDef(imgs, 'hueBg')) return;
  const g = p.g, pulse = reduceMotion ? 0 : Math.sin(t / 1100) * 0.05;
  glow(g, HUE_SUN[0], HUE_SUN[1], 70, 'rgba(255,200,120,A)', 0.3 + pulse);          // mặt trời lặn
  g.globalAlpha = 0.5;                                                               // vệt nắng lấp lánh trên sông Hương
  for (let y = HUE_RIVER[0] + 2; y < HUE_RIVER[1]; y += 3) {
    const off = reduceMotion ? 0 : Math.sin(t / 650 + y) * 5, near = Math.abs(y - 150) < 30;
    for (let x = ((y * 13) % 27) + off; x < W - 6; x += 27) p.R(x, y, 5, 1, '#ffe2c0');
    if (near) p.R(HUE_SUN[0] - 10 + (reduceMotion ? 0 : Math.sin(t / 300 + y) * 4), y, 20 - (y - 130) * 0.2, 1, '#fff0b0');
  }
  g.globalAlpha = 1;
  if (!reduceMotion) for (let i = 0; i < 4; i++) { // cò bay về
    const x = ((t / (55 + i * 9) + i * 85) % 380) - 30, y = 30 + i * 6 + Math.sin(t / 700 + i) * 3, f = Math.sin(t / 120 + i * 2) > 0 ? 1 : 0;
    p.R(x - 2, y - f, 2, 1, '#2a1d30'); p.R(x, y, 1, 1, '#2a1d30'); p.R(x + 1, y - f, 2, 1, '#2a1d30');
  }
}
/* Chân dung nhạc sĩ (tranh pixel mặc định): bóng người ôm đàn trong khung — không vẽ gương mặt người thật;
   giáo viên có thể cài ảnh chân dung qua "Cài đặt ảnh" */
function drawMusicianFallback(p, x, y, s, t) {
  const { R, disc } = p, k = s / 40;
  const r = (a, b, w, h, c) => R(x + a * k, y + b * k, w * k, h * k, c);
  r(0, 0, 40, 40, '#2a1d45'); for (let i = 0; i < 40; i += 4) r(0, i, 40, 1, '#33245a');
  disc(x + 20 * k, y + 13 * k, 7 * k, 8 * k, '#120c22');   // đầu (bóng)
  r(12, 6, 16, 5, '#120c22');                               // tóc
  r(13, 12, 14, 3, '#6b6b8a'); r(19, 12, 2, 3, '#120c22');   // kính
  r(8, 22, 24, 18, '#120c22');                              // vai, thân
  // đàn guitar
  disc(x + 15 * k, y + 32 * k, 8 * k, 6 * k, '#c26a2a'); disc(x + 15 * k, y + 32 * k, 3 * k, 2 * k, '#3a1d0a');
  r(21, 24, 16, 3, '#8a4a1a'); r(35, 22, 4, 7, '#5a2e0e');
  r(4, 28, 6, 3, '#f2c38a');                                 // bàn tay gảy đàn
  if (!reduceMotion && (t % 1200) < 600) r(13, 29, 1, 6, '#ffe27a');
}
function musicianPortrait(p, imgs, x, y, s, t, sharp) {
  p.R(x - 3, y - 3, s + 6, s + 6, '#ffe27a'); p.R(x - 1, y - 1, s + 2, s + 2, '#1b1533');
  if (imgs.musicianPortrait && sharp) return; // ảnh rõ nét: thẻ <img> phủ lên đúng ô này
  if (imgs.musicianPortrait) { p.g.save(); p.g.beginPath(); p.g.rect(x, y, s, s); p.g.clip(); cover(p.g, imgs.musicianPortrait, x, y, s, s); p.g.restore(); }
  else drawMusicianFallback(p, x, y, s, t);
}
/* Bản đồ cuộc đời: bản đồ Việt Nam chuẩn (dữ liệu Natural Earth) + Hoàng Sa, Trường Sa */
const PLACES = [
  { k: 'daklak', lon: 108.05, lat: 12.67, name: 'DAK LAK', btn: '1. DAK LAK (Born 1939)', v: 'v3' },
  { k: 'hue', lon: 107.58, lat: 16.46, name: 'HUE', btn: '2. HUE (Grew up)', v: 'v4' },
  { k: 'saigon', lon: 106.70, lat: 10.78, name: 'SAI GON', btn: '3. SAI GON (Studied)', v: 'v5' }
];
function drawLifeMap(p, t, visited, shake) {
  const { R } = p;
  p.sky(0, H, '#123a5e', '#1f5a80');
  for (let y = 6; y < H; y += 9) { const off = reduceMotion ? 0 : Math.round(Math.sin(t / 900 + y) * 4); for (let x = ((y * 13) % 29) - 29 + off; x < W; x += 29) R(x, y, 6, 1, '#2f74a0'); }
  const COL = [null, '#30485a', '#3f8f4e', '#1f5e3a', '#7fd08a', '#2f7340'];
  VN_MAP.forEach((row, y) => { if (!row) return; row.split(' ').forEach(r => { const [x, n, c] = r.split('.').map(Number); R(x + shake, y, n, 1, COL[c]); }); });
  [...HOANG_SA, ...TRUONG_SA].forEach(([lon, lat]) => { const [x, y] = vnXY(lon, lat); R(x + shake, y, 2, 2, '#3f8f4e'); R(x + shake, y, 1, 1, '#7fd08a'); });
  [[103.95, 10.3], [103.97, 10.1]].forEach(([lon, lat]) => { const [x, y] = vnXY(lon, lat); R(x - 1 + shake, y, 3, 2, '#3f8f4e'); });
  { const [x, y] = vnXY(106.6, 8.7); R(x + shake, y, 2, 2, '#3f8f4e'); }
  // đường đời: nối các điểm đã đến
  const pts = visited.map(k => { const pl = PLACES.find(q => q.k === k); return vnXY(pl.lon, pl.lat); });
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let j = 0; j <= n; j += 2) { const a = j / n; R(x0 + (x1 - x0) * a + shake, y0 + (y1 - y0) * a, 2, 2, (j / 2 + Math.floor(t / 150)) % 2 ? '#ffe27a' : '#ff8a3d'); }
  }
  PLACES.forEach(pl => {
    const [x, y] = vnXY(pl.lon, pl.lat), on = visited.includes(pl.k), pulse = reduceMotion ? 0 : Math.round(Math.abs(Math.sin(t / 250)) * 2);
    R(x - 3 - (on ? 0 : pulse) + shake, y - 3 - (on ? 0 : pulse), 7 + (on ? 0 : pulse * 2), 7 + (on ? 0 : pulse * 2), on ? '#ffe27a' : 'rgba(255,255,255,.35)');
    R(x - 1 + shake, y - 1, 3, 3, on ? '#c8102e' : '#ffffff');
  });
}
/* Đàn guitar & bản nhạc (tranh pixel mặc định) */
function drawGuitarFallback(p, x, y, t, strum) {
  const { R, disc } = p, wob = strum && !reduceMotion ? Math.round(Math.sin(t / 40)) : 0;
  // bản nhạc phía sau
  R(x + 14, y - 64, 46, 56, '#fdf6e3'); R(x + 14, y - 64, 46, 3, '#e8dcc0');
  for (let l = 0; l < 3; l++) for (let i = 0; i < 5; i++) R(x + 18, y - 56 + l * 16 + i * 2, 38, 1, '#9a8f7a');
  for (let i = 0; i < 6; i++) { const nx = x + 22 + i * 6, ny = y - 52 + (i % 3) * 3 + Math.floor(i / 3) * 16; R(nx, ny, 3, 2, '#2a1d45'); R(nx + 2, ny - 5, 1, 6, '#2a1d45'); }
  // thân đàn
  disc(x - 4, y - 10, 20, 15, '#c26a2a'); disc(x - 4, y - 28, 15, 12, '#c26a2a'); disc(x - 4, y - 10, 17, 12, '#d98a3a'); disc(x - 4, y - 28, 12, 9, '#d98a3a');
  disc(x - 4, y - 20, 6, 6, '#2b160a'); R(x - 12, y - 4, 16, 3, '#5a2e0e');
  R(x - 6, y - 74, 5, 50, '#6b3a16'); R(x - 8, y - 86, 9, 13, '#4a280e');
  for (let i = 0; i < 4; i++) { R(x - 10, y - 84 + i * 3, 2, 2, '#e0e0e0'); R(x + 1, y - 84 + i * 3, 2, 2, '#e0e0e0'); }
  for (let s = 0; s < 4; s++) R(x - 5 + s + (s === 1 ? wob : 0), y - 74, 1, 70, '#f3e9d2');
}
function guitar(p, imgs, x, y, t, strum) {
  if (imgs.guitarSprite) contain(p.g, imgs.guitarSprite, x + 10, y, 90, 96);
  else drawGuitarFallback(p, x, y, t, strum);
}
/* Quả địa cầu âm nhạc (tranh pixel mặc định), xoay chậm */
function drawGlobeFallback(p, cx, cy, r, t) {
  const { R, disc } = p, rot = reduceMotion ? 0 : t / 3000;
  disc(cx, cy, r + 3, r + 3, '#ffe27a'); disc(cx, cy, r, r, '#2f74c0');
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    if (x * x + y * y > r * r) continue;
    const lon = Math.asin(x / Math.sqrt(r * r - y * y + 0.01)) + rot, lat = y / r;
    if (Math.sin(lon * 3) * Math.cos(lat * 2.4) + Math.sin(lon * 5 + lat * 4) * 0.4 > 0.45) R(cx + x, cy + y, 1, 1, (x + y) < 0 ? '#7fd08a' : '#3f8f4e');
  }
  for (let y = -r; y <= r; y += Math.max(4, Math.round(r / 4))) { const w = Math.round(Math.sqrt(r * r - y * y)); p.g.globalAlpha = 0.25; R(cx - w, cy + y, w * 2, 1, '#ffffff'); p.g.globalAlpha = 1; }
  disc(cx - r * 0.4, cy - r * 0.45, r * 0.2, r * 0.14, 'rgba(255,255,255,.45)');
  R(cx - 2, cy + r + 3, 4, 8, '#8a5a2b'); R(cx - 14, cy + r + 10, 28, 4, '#6b4a2a');
}
function globe(p, imgs, cx, cy, r, t) {
  if (imgs.globeSprite) contain(p.g, imgs.globeSprite, cx, cy + r + 14, r * 2.4, r * 2.4 + 14);
  else drawGlobeFallback(p, cx, cy, r, t);
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  title: { who: 'Trinh Cong Son · Trịnh Công Sơn', v: 'v1', en: 'Trinh Cong Son was one of the most famous [musicians] and [songwriters] of Viet Nam in the [20th century].',
    vi: 'Trịnh Công Sơn là một trong những [nhạc sĩ] và [người viết ca khúc] nổi tiếng nhất Việt Nam [thế kỷ 20].' },
  map: { who: 'Bản đồ cuộc đời', v: 'v2', en: 'Tap the places in order: where he was [born], where he [grew up], and where he [studied].',
    vi: 'Chạm lần lượt các nơi: nơi ông [sinh ra], nơi ông [lớn lên], và nơi ông [đi học].' },
  daklak: { who: 'Dak Lak · 1939', v: 'v3', en: 'He was [born] in 1939 in [Dak Lak Province].', vi: 'Ông [sinh] năm 1939 ở [tỉnh Đắk Lắk].' },
  hue: { who: 'Hue · Huế', v: 'v4', en: 'As a child he [grew up] in [Hue].', vi: 'Thuở nhỏ ông [lớn lên] ở [Huế].' },
  saigon: { who: 'Sai Gon · Sài Gòn', v: 'v5', en: 'Later he went to [Sai Gon] to [study].', vi: 'Sau đó ông vào [Sài Gòn] để [học].' },
  mapDone: { who: '1958', v: 'v6', en: 'He began to write songs and became [well-known] in [1958]!', vi: 'Ông bắt đầu viết nhạc và trở nên [nổi tiếng] năm [1958]!' },
  mapNo: { who: 'Bản đồ cuộc đời', v: 'v7', en: 'Not this one yet! Follow his life in order.', vi: 'Chưa phải nơi này! Đi theo đúng thứ tự cuộc đời ông nhé.' },
  compose: { who: 'Sáng tác', v: 'v8', en: 'He continued to [compose] music all his life. Hold to compose!', vi: 'Ông tiếp tục [sáng tác] âm nhạc suốt cuộc đời. Giữ nút để sáng tác!' },
  composeDone: { who: '600 songs', v: 'v9', en: 'About [600 songs]! His songs are mostly about [love], [human condition], and [nature].',
    vi: 'Khoảng [600 ca khúc]! Nhạc của ông chủ yếu viết về [tình yêu], [thân phận con người] và [thiên nhiên].' },
  finish: { who: 'Âm nhạc khắp thế giới', v: 'v10', en: 'His songs remain [popular] all over the world. Many have been [translated] into English, French, Japanese, and other languages.',
    vi: 'Ca khúc của ông vẫn được [yêu thích] khắp thế giới. Nhiều bài đã được [dịch] sang tiếng Anh, Pháp, Nhật và nhiều thứ tiếng khác.' }
};
const SONGS = [{ vi: 'Nối vòng tay lớn', en: 'Circle of Unity' }, { vi: 'Hạ trắng', en: 'White Summer' }, { vi: 'Cát bụi', en: 'Dust' }];
const THEMES = [{ en: 'love', vi: 'tình yêu' }, { en: 'human condition', vi: 'thân phận con người' }, { en: 'nature', vi: 'thiên nhiên' }];
const LANGS = [{ en: 'English', vi: 'tiếng Anh', x: '8%', y: '14%' }, { en: 'French', vi: 'tiếng Pháp', x: '70%', y: '20%' }, { en: 'Japanese', vi: 'tiếng Nhật', x: '66%', y: '56%' }, { en: '...other languages', vi: 'và nhiều thứ tiếng khác', x: '6%', y: '58%' }];
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs, sharp }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', visited: [], shake: 0, comp: 0, holding: false, doneT: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const sharpRef = useRef(sharp);
  useEffect(() => { sharpRef.current = sharp; }, [sharp]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.title);
  const [visited, setVisited] = useState([]);
  const [pct, setPct] = useState(0);
  const [composed, setComposed] = useState(false);

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const say = useCallback(s => { if (Nghe.cho(() => say(s))) return; Nghe.moi(started, () => say(s)); setSub(s); if (started.current) Sound.voice(s.v, s.say || plainText(s.en)); }, []);
  const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []);
  useEffect(() => {
    const g = G.current;
    if (scene === 'title') say(SUBS.title);
    if (scene === 'map') { g.visited = []; setVisited([]); say(SUBS.map); }
    if (scene === 'compose') { g.comp = 0; g.holding = false; setPct(0); setComposed(false); say(SUBS.compose); }
    if (scene === 'finish') { say(SUBS.finish); saveProgress({ story: 1 }); }
  }, [scene, say]);
  useEffect(() => () => { Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(KX, 0, 0, KX, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, beat = 0, step = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.imageSmoothingEnabled = false;
      if (g.scene === 'compose' && g.holding && g.comp < 1) {
        g.comp = Math.min(1, g.comp + dt / 5500);
        beat += dt; if (beat > 420) { beat = 0; Sound.play('strum', step++); }
        const v = Math.floor(g.comp * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.comp);
        if (g.comp >= 1) { g.holding = false; g.doneT = now; Sound.play('done'); setComposed(true); say(SUBS.composeDone); }
      }
      if (g.scene === 'title') {
        hue(p, now, I);
        musicianPortrait(p, I, PORT.x, PORT.y, PORT.s, now, sharpRef.current);
        notes(p, now, 10, [10, 20, 300, 140]);
      } else if (g.scene === 'map') {
        const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 2) : 0;
        drawLifeMap(p, now, g.visited, sh);
      } else if (g.scene === 'compose') {
        hue(p, now, I); ctx.fillStyle = 'rgba(15,8,30,.55)'; ctx.fillRect(0, 0, W, H);
        glow(ctx, 80, 110, 70, 'rgba(255,200,120,A)', 0.12 + g.comp * 0.25 + (g.holding && !reduceMotion ? Math.sin(now / 90) * 0.04 : 0));
        guitar(p, I, 70, 162, now, g.holding);
        notes(p, now, g.holding || g.comp >= 1 ? 16 : 4, [40, 20, 120, 120]);
      } else if (g.scene === 'finish') {
        hue(p, now, I); ctx.fillStyle = 'rgba(15,8,30,.6)'; ctx.fillRect(0, 0, W, H);
        glow(ctx, 160, 86, 80, 'rgba(120,200,255,A)', 0.22 + (reduceMotion ? 0 : Math.sin(now / 800) * 0.05));
        globe(p, I, 160, 86, 46, now);
        notes(p, now, 14, [60, 10, 200, 150]);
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

  const visit = pl => {
    started.current = true; Sound.unlock();
    const g = G.current; if (g.visited.includes(pl.k) || g.visited.length >= 3) return;
    const want = PLACES[g.visited.length];
    if (pl.k !== want.k) { g.shake = performance.now(); Sound.play('wrong'); say(SUBS.mapNo); return; }
    g.visited = [...g.visited, pl.k]; setVisited(g.visited); Sound.play('strum', g.visited.length); Sound.play('correct');
    if (g.visited.length === 3) { say(SUBS.saigon); setTimeout(() => { if (G.current.scene === 'map') { Sound.play('done'); say(SUBS.mapDone); } }, 2400); }
    else say(SUBS[pl.k]);
  };
  const holdDown = e => {
    const g = G.current; if (g.comp >= 1) return; e.preventDefault();
    started.current = true; g.holding = true; Sound.unlock(); Sound.play('strum', 0);
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const click = fn => () => { started.current = true; Sound.play('strum', 1); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none';
  const card = 'bg-[#fffbe8] text-slate-900 border-4 border-slate-900 shadow-[3px_3px_0_#000] px-2 py-1 font-pixel leading-tight';
  const songs = Math.round(pct / 100 * 600), mapDone = visited.length === 3;
  const placeLbl = pl => { const [x, y] = vnXY(pl.lon, pl.lat); return { left: (x + 7) / W * 100 + '%', top: (y - 4) / H * 100 + '%' }; };

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black">
        <canvas ref={cvRef} width={W * KX} height={H * KX} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: cuộc đời nhạc sĩ Trịnh Công Sơn" />
        {scene === 'title' && sharp && imgs.musicianPortrait && <img src={imgs.musicianPortrait.src} alt="Chân dung nhạc sĩ Trịnh Công Sơn" data-sharp-portrait
          className="absolute object-cover pointer-events-none" style={{ left: PORT.x / W * 100 + '%', top: PORT.y / H * 100 + '%', width: PORT.s / W * 100 + '%', height: PORT.s / H * 100 + '%', imageRendering: 'auto' }} />}
        {scene === 'title' && <p className="absolute left-[34%] right-[2%] top-[8%] text-center font-pixel text-yellow-300 drop-shadow-[3px_3px_0_#000] pointer-events-none leading-none" style={{ fontSize: 'min(8vw, 60px)' }}>TRINH CONG SON</p>}
        {scene === 'title' && <p className="absolute left-[34%] right-[2%] top-[28%] text-center font-pixel text-white drop-shadow-[2px_2px_0_#000] pointer-events-none leading-none" style={{ fontSize: 'min(3.4vw, 24px)' }}>Trịnh Công Sơn (1939 – 2001)</p>}
        {scene === 'map' && PLACES.map(pl => (visited.includes(pl.k) || mapDone) && <p key={pl.k} className="absolute font-pixel text-amber-950 bg-yellow-300 border-2 border-black px-1 pointer-events-none leading-none whitespace-nowrap" style={{ ...placeLbl(pl), fontSize: 'min(2.6vw, 18px)' }}>{pl.name}</p>)}
        {scene === 'map' && <p className={`${tag} right-[2%] top-[3%]`} style={{ fontSize: 'min(3vw, 20px)' }}>LIFE MAP</p>}
        {scene === 'map' && <p className="absolute pointer-events-none font-pixel text-yellow-100 leading-none drop-shadow-[1px_1px_0_#000]" style={{ left: '57%', top: '42%', fontSize: 'min(2.2vw, 15px)' }}>QĐ. HOÀNG SA</p>}
        {scene === 'map' && <p className="absolute pointer-events-none font-pixel text-yellow-100 leading-none drop-shadow-[1px_1px_0_#000]" style={{ left: '66%', top: '82%', fontSize: 'min(2.2vw, 15px)' }}>QĐ. TRƯỜNG SA</p>}
        {scene === 'map' && mapDone && <p className="absolute right-[3%] top-[18%] font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none whitespace-nowrap" data-1958 style={{ fontSize: 'min(4.4vw, 32px)' }}>Well-known in 1958! ⭐</p>}
        {scene === 'compose' && (
          <p className="absolute right-[3%] top-[5%] font-pixel text-white bg-black/70 border-4 border-yellow-300 px-3 pointer-events-none leading-none" data-songs style={{ fontSize: 'min(7vw, 52px)' }}>
            <b className="text-yellow-300">{composed ? 600 : songs}</b> SONGS</p>)}
        {scene === 'compose' && (
          <div className="absolute right-[3%] top-[30%] flex flex-col gap-1 items-end" data-songlist>
            {SONGS.map((s, i) => pct >= (i + 1) * 30 && (
              <p key={s.en} className={card} style={{ fontSize: 'min(2.7vw, 19px)' }}>🎵 <b className="underline decoration-2 underline-offset-2">{s.vi}</b> · <b lang="en">{s.en}</b></p>))}
          </div>)}
        {scene === 'compose' && composed && (
          <div className="absolute left-[3%] bottom-[4%] flex flex-wrap gap-1" data-themes>
            {THEMES.map(th => <p key={th.en} className="font-pixel bg-rose-200 text-rose-950 border-2 border-black px-1 leading-tight" style={{ fontSize: 'min(2.6vw, 18px)' }}><b className="underline decoration-2 underline-offset-2" lang="en">{th.en}</b> · <b>{th.vi}</b></p>)}
          </div>)}
        {scene === 'finish' && LANGS.map(l => (
          <p key={l.en} className="absolute font-pixel bg-black/70 border-2 border-yellow-300 px-2 leading-tight pointer-events-none text-center" data-lang style={{ left: l.x, top: l.y, fontSize: 'min(3vw, 22px)' }}>
            <b className="text-white underline decoration-yellow-300 decoration-2 underline-offset-2" lang="en">{l.en}</b><br /><b className="text-yellow-200">{l.vi}</b></p>))}
        {scene === 'finish' && <p className="absolute inset-x-0 bottom-[3%] text-center font-pixel text-yellow-300 drop-shadow-[2px_2px_0_#000] pointer-events-none" style={{ fontSize: 'min(4vw, 30px)' }}>POPULAR ALL OVER THE WORLD</p>}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-indigo-300 leading-none mb-1 flex-1">{sub.who}</p>
          <button type="button" onClick={() => { started.current = true; Sound.unlock(); Sound.voice(sub.v, sub.say || plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu thoại">🔁 Nghe</button>
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-indigo-200 mt-1"><Marked text={sub.vi} /></p>
        {scene === 'map' && !mapDone && (
          <div className="grid sm:grid-cols-3 gap-2 mt-3" role="group" aria-label="Các nơi trong cuộc đời nhạc sĩ">
            {PLACES.map(pl => (
              <button key={pl.k} type="button" data-place={pl.k} onClick={() => visit(pl)} aria-pressed={visited.includes(pl.k)} disabled={visited.includes(pl.k)}
                className={`min-h-[52px] px-3 border-4 font-pixel text-xl text-left ${visited.includes(pl.k) ? 'border-emerald-400 bg-emerald-900/70 text-white' : 'border-slate-500 bg-slate-800 text-white hover:border-yellow-300'}`}>
                {pl.btn}{visited.includes(pl.k) ? ' ✓' : ''}</button>))}
          </div>)}
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => go('map'))}>🎸 PLAY MUSIC</button>}
          {scene === 'map' && mapDone && <button className={gold} onClick={click(() => go('compose'))}>NEXT ▶</button>}
          {scene === 'compose' && !composed && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để sáng tác">
              <span className="relative">🎼 HOLD TO COMPOSE</span>
            </button>)}
          {scene === 'compose' && composed && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
          {scene === 'finish' && <button className={gold} onClick={click(onLesson)}>VÀO GAME BÀI HỌC ▶</button>}
        </div>
      </section>
    </div>
  );
}

/* ========================= Nhạc nền MP3 (giáo viên chọn file từ máy) ========================= */
const Bgm = (() => {
  let a = null, url = '', name = '', vol = Math.min(1, Math.max(0, Number(store.get('tcs-bgm-vol') || 0.25)));
  const subs = new Set();
  const emit = () => subs.forEach(f => f());
  const api = {
    get name() { return name; }, get vol() { return vol; }, get playing() { return !!a && !a.paused; },
    sub(f) { subs.add(f); return () => subs.delete(f); },
    load(file) {
      if (a) { a.pause(); a = null; }
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(file); name = file.name;
      a = new Audio(url); a.loop = true; a.volume = vol;
      a.onplay = emit; a.onpause = emit;
      api.play(); emit();
    },
    play() { if (!a || Sound.muted) return; const p = a.play(); if (p && p.catch) p.catch(emit); },
    pause() { if (a) a.pause(); },
    setVol(v) { vol = v; store.set('tcs-bgm-vol', String(v)); if (a) a.volume = v; emit(); },
    sync(muted) { if (muted) api.pause(); }
  };
  return api;
})();
function BgmPanel({ muted, onClose }) {
  const [, tick] = useState(0);
  const [note, setNote] = useState('');
  useEffect(() => Bgm.sub(() => tick(n => n + 1)), []);
  useEffect(() => {
    const k = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k);
  }, [onClose]);
  const pick = f => {
    if (!f) return;
    if (!/\.mp3$/i.test(f.name) && f.type !== 'audio/mpeg') { setNote('Chỉ nhận file nhạc .mp3'); return; }
    if (f.size > 30 * 1024 * 1024) { setNote('File lớn hơn 30 MB, hãy chọn file nhỏ hơn.'); return; }
    setNote(''); Bgm.load(f);
  };
  return (
    <div role="dialog" aria-label="Nhạc nền MP3" data-bgm-panel
      className="absolute right-0 top-full mt-2 z-50 w-72 max-w-[90vw] bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000] p-3 text-left">
      <div className="flex items-center gap-2">
        <p className="font-pixel text-2xl text-yellow-300 flex-1">🎵 Nhạc nền</p>
        <button type="button" onClick={onClose} className="min-w-[40px] min-h-[40px] font-pixel text-xl bg-slate-700" aria-label="Đóng">✕</button>
      </div>
      <label className="mt-2 flex items-center justify-center min-h-[44px] bg-indigo-800 text-white font-pixel text-xl cursor-pointer">
        📁 Chọn file .mp3
        <input type="file" accept="audio/mpeg,.mp3" className="sr-only" onChange={e => pick(e.target.files && e.target.files[0])} />
      </label>
      {note && <p className="mt-1 text-sm text-rose-300" role="alert">{note}</p>}
      <p className="mt-2 text-sm text-slate-300 break-all" data-bgm-name>{Bgm.name ? '🎶 ' + Bgm.name : 'Chưa chọn bài nhạc nào.'}</p>
      {Bgm.name && (
        <button type="button" disabled={muted} onClick={() => (Bgm.playing ? Bgm.pause() : Bgm.play())}
          className="mt-2 w-full min-h-[44px] font-pixel text-xl bg-yellow-300 text-amber-950 disabled:opacity-50">
          {muted ? '🔇 Đang tắt âm thanh' : Bgm.playing ? '⏸ Tạm dừng' : '▶ Phát (lặp lại)'}</button>)}
      <label className="mt-3 flex items-center gap-2 text-sm text-slate-200">
        <span aria-hidden="true">🔉</span>
        <input type="range" min="0" max="1" step="0.05" value={Bgm.vol} onChange={e => Bgm.setVol(Number(e.target.value))}
          className="flex-1 accent-yellow-300" aria-label="Âm lượng nhạc nền" />
        <span className="w-10 text-right">{Math.round(Bgm.vol * 100)}%</span>
      </label>
      <p className="mt-2 text-xs text-slate-400">Nhạc phát lặp lại suốt game. Chỉ dùng trong lần mở trang này: tải lại trang thì chọn lại file. Trên iPhone, âm lượng chỉnh bằng phím bên máy.</p>
    </div>
  );
}

/* ========================= 3 ca khúc bất hủ: chuyện ra đời + YouTube ========================= */
const SONG_INFO = [
  { k: 'nvtl', vi: 'Nối vòng tay lớn', en: 'Circle of Unity', desc: 'Khúc ca về **tinh thần đoàn kết**, hoà hợp cộng đồng.',
    ids: { guitar: 'qe8Q5eX1cDM', goc: 'wDiK3tio8uM', tulieu: 'gMMI0hLDjtE' }, facts: [
    'Bài hát kêu gọi mọi người **nắm tay nhau**, nối núi rừng với biển xa, nối Bắc với Nam thành một vòng tròn Việt Nam.',
    'Năm 1970, bài hát vang lên ở trại thanh niên, sinh viên mang chính tên **"Nối vòng tay lớn"**.',
    'Trưa **30/4/1975**, nhạc sĩ hát bài này trên Đài phát thanh Sài Gòn dù không có đàn guitar.',
    'Năm 2016, Tổng thống Mỹ **Obama** nhắc đến bài hát khi thăm Việt Nam, như biểu tượng của hoà bình và hữu nghị.'] },
  { k: 'htr', vi: 'Hạ trắng', en: 'White Summer', desc: 'Khúc **tình ca mùa hè** đầy chất thơ, viết năm 1961 tại Huế.',
    ids: { guitar: 'EZ_uo5h9e6g', goc: 'zVzk3Im4qcQ' }, facts: [
    'Viết năm **1961** ở **Huế**, khi nhạc sĩ mới 22 tuổi.',
    'Bài hát thành hình sau một giấc mơ lạ giữa trưa hè **nắng gắt** ở Huế: hình ảnh cô gái áo trắng đi giữa buổi trưa không mây.',
    'Cùng với Diễm xưa, Biển nhớ, đây là những bài đầu tiên làm nên **tên tuổi** của Trịnh Công Sơn.'] },
  { k: 'cb', vi: 'Cát bụi', en: 'Dust', desc: 'Suy tư sâu sắc về **kiếp người** và sự **vô thường**.',
    ids: { guitar: 'LbpHlXhVmJQ', goc: 'iBBI7npEXh0' }, facts: [
    'Viết vào **thập niên 1960**, là một bài hát về **kiếp người**.',
    'Bài hát ví con người như **hạt bụi nhỏ**: đến từ cát bụi rồi một ngày trở về với cát bụi, nên hãy sống yêu thương.',
    'Khi nhạc sĩ mất ngày **1/4/2001**, nhiều người nói ông đã **"về làm cát bụi"** như lời bài hát.'] }
];
const SONG_MODES = [
  { k: 'guitar', label: '🎸 Hoà tấu Guitar' },
  { k: 'goc', label: '🎤 Bản hát gốc', note: 'Khánh Ly' },
  { k: 'tulieu', label: '🎙️ Tư liệu: tác giả hát' }
];
function SongBox() {
  const [open, setOpen] = useState('');
  const [mode, setMode] = useState('guitar');
  const [info, setInfo] = useState(true);
  const song = SONG_INFO.find(s => s.k === open);
  const modes = song ? SONG_MODES.filter(m => song.ids[m.k]) : [];
  const cur = song && song.ids[mode] ? mode : 'guitar';
  const id = song ? song.ids[cur] : '';
  useEffect(() => { if (id) Bgm.pause(); }, [id]);
  return (
    <div className="border-t-4 border-slate-700 bg-amber-100 px-4 py-3" data-songbox>
      <h3 className="font-pixel text-2xl text-amber-950 leading-tight">🎧 Nghe thử 3 ca khúc bất hủ của Trịnh Công Sơn</h3>
      <div className="grid grid-cols-3 gap-2 mt-2" role="group" aria-label="Chọn ca khúc">
        {SONG_INFO.map((s, i) => (
          <button key={s.k} type="button" aria-pressed={open === s.k} data-song={s.k}
            onClick={() => { Sound.play('strum', i); setOpen(o => (o === s.k ? '' : s.k)); setInfo(true); }}
            className={`min-h-[56px] px-1 py-1 border-4 border-slate-900 shadow-[3px_3px_0_#000] leading-tight ${open === s.k ? 'bg-yellow-300' : 'bg-white hover:bg-yellow-100'}`}>
            <span className="block font-semibold text-[15px] text-slate-900">{s.vi}</span>
            <span className="block text-xs text-slate-600" lang="en">{s.en}</span>
          </button>))}
      </div>
      {song && (
        <div className="mt-3 bg-white border-4 border-slate-900 p-3 text-slate-900" data-song-card={song.k}>
          <p className="font-pixel text-xl text-indigo-900">{song.vi} · <span lang="en">{song.en}</span></p>
          <p className="text-[16px]"><Bold text={song.desc} /></p>
          <div className="flex flex-wrap gap-2 mt-2" role="group" aria-label="Chọn bản nghe">
            {modes.map(m => (
              <button key={m.k} type="button" aria-pressed={cur === m.k} data-mode={m.k} onClick={() => { Sound.play('click'); setMode(m.k); }}
                className={`min-h-[44px] px-3 font-pixel text-lg border-4 border-slate-900 ${cur === m.k ? 'bg-indigo-800 text-white' : 'bg-slate-100 text-slate-800 hover:bg-indigo-100'}`}>
                {m.label}{m.note && <span className="text-sm opacity-80"> ({m.note})</span>}</button>))}
          </div>
          <div className="relative w-full aspect-video bg-black mt-2">
            <iframe key={id} className="absolute inset-0 w-full h-full" src={'https://www.youtube.com/embed/' + id} title={'YouTube: ' + song.vi + ' – ' + modes.find(m => m.k === cur).label}
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-2">
            <a href={'https://www.youtube.com/watch?v=' + id} target="_blank" rel="noopener noreferrer" data-yt-link
              className="inline-flex items-center min-h-[44px] px-3 font-pixel text-lg bg-rose-600 text-white border-4 border-slate-900">Mở trên YouTube ↗</a>
            <span className="text-xs text-slate-500">Video không hiện? Bấm nút này để nghe trên YouTube.</span>
          </div>
          <button type="button" aria-expanded={info} onClick={() => setInfo(v => !v)} className="mt-2 text-sm underline text-indigo-800">{info ? '▲ Ẩn chuyện ra đời' : '▼ Chuyện ra đời bài hát'}</button>
          {info && <ul className="list-disc pl-5 mt-1 space-y-1 text-[16px]" data-song-facts>{song.facts.map((f, i) => <li key={i}><Bold text={f} /></li>)}</ul>}
        </div>)}
    </div>
  );
}

/* ========================= Cài đặt ảnh (Modal) ========================= */
function AssetModal({ assets, setAssets, errors, onClose, sharp, setSharp }) {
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
                  ? <img src={assets[key]} alt={ASSET_INFO[key].name} className={'max-h-24 max-w-full ' + (key === 'musicianPortrait' && sharp ? '' : 'pixelated')} style={key === 'musicianPortrait' && sharp ? { imageRendering: 'auto' } : undefined} />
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
              {key === 'musicianPortrait' && (
                <label className="mt-2 flex items-start gap-2 min-h-[44px] p-2 bg-slate-800 text-slate-100 cursor-pointer" data-sharp-toggle>
                  <input type="checkbox" className="mt-1 w-5 h-5 accent-yellow-300" checked={sharp} onChange={e => { setSharp(e.target.checked); Sound.play('click'); }} />
                  <span><b className="font-pixel text-lg text-yellow-200">Ảnh tư liệu rõ nét</b><br /><span className="text-xs text-slate-300">Tắt hiệu ứng pixel cho ảnh chân dung thật (image-rendering: auto). Chỉ có tác dụng khi đã cài ảnh.</span></span>
                </label>)}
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


/* ========================= PHẦN 2: KHÁM PHÁ GIA TÀI ÂM NHẠC ========================= */
// Nguyên văn bài đọc, tách câu s0..s12 (bằng chứng + đọc cả bài)
const SENTENCES = DECK ? DECK.sentences : [
  "I'm sure that you have heard the name Trinh Cong Son many times.",
  'He was one of the most famous musicians and songwriters of Viet Nam in the 20th century.',
  'He was born in 1939 in Dak Lak Province.', 'As a child he grew up in Hue.', 'Later he went to Sai Gon to study.',
  'He began to write songs and became well-known in 1958.', 'He continued to compose music all his life.',
  'He wrote about 600 songs in all.',
  'Among his best songs are Noi vong tay lon (Circle of Unity), Ha trang (White Summer) and Cat bui (Dust).',
  'His songs are mostly about love, human condition, and nature.', 'He died in Ho Chi Minh City in 2001.',
  'His songs remain popular among the Vietnamese all over the world today.',
  'Many have been translated into English, French, Japanese, and other languages.'
];
const VOCAB = DECK ? DECK.vocab : {
  'musicians': { type: 'n.', vi: 'nhạc sĩ (số ít: musician)' },
  'songwriters': { type: 'n.', vi: 'người viết ca khúc, nhạc sĩ sáng tác' },
  '20th century': { type: 'n.', vi: 'thế kỷ 20 (1901–2000)' },
  'grew up': { type: 'phr. v.', vi: 'lớn lên (quá khứ của grow up)' },
  'well-known': { type: 'adj.', vi: 'nổi tiếng, được nhiều người biết đến' },
  'compose': { type: 'v.', vi: 'sáng tác (nhạc)' },
  'human condition': { type: 'n.', vi: 'thân phận con người' },
  'popular': { type: 'adj.', vi: 'được yêu thích, phổ biến' },
  'translated': { type: 'v. (bị động)', vi: 'được dịch (translate: dịch)' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(musicians|songwriters|20th century|grew up|well-known|compose|human condition|popular|translated)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { round: 1, type: 'gap', q: 'He was one of the most famous ____ and songwriters of Viet Nam in the 20th century.', options: ['musicians', 'painters', 'writers', 'singers'], answer: 'musicians', ev: 1,
    explain: 'Ông là một trong những **nhạc sĩ** (musicians) và **người viết ca khúc** nổi tiếng nhất Việt Nam thế kỷ 20.' },
  { round: 1, type: 'gap', q: 'He continued to ____ music all his life.', options: ['compose', 'sell', 'listen', 'teach'], answer: 'compose', ev: 6,
    explain: '**Compose** music = **sáng tác** nhạc. Ông sáng tác suốt cuộc đời.' },
  { round: 1, type: 'gap', q: 'He wrote about 600 ____ in all.', options: ['songs', 'books', 'poems', 'films'], answer: 'songs', ev: 7,
    explain: 'Ông viết tổng cộng khoảng **600 ca khúc** (songs).' },
  { round: 1, type: 'gap', q: 'His songs remain ____ among the Vietnamese all over the world today.', options: ['popular', 'boring', 'difficult', 'expensive'], answer: 'popular', ev: 11,
    explain: 'Ca khúc của ông vẫn được **yêu thích** (popular) với người Việt khắp thế giới.' },
  { round: 1, type: 'gap', q: 'Many have been translated into English, French, Japanese, and other ____.', options: ['languages', 'countries', 'songs', 'cities'], answer: 'languages', ev: 12,
    explain: 'Nhiều bài đã được **dịch** sang tiếng Anh, Pháp, Nhật và các **ngôn ngữ** (languages) khác.' },
  { round: 2, type: 'tf', q: 'Trinh Cong Son was born in Hue in 1939.', answer: 'False', ev: 2,
    explain: 'Sai. Ông **sinh** năm 1939 ở **Đắk Lắk**; ông chỉ **lớn lên** (grew up) ở Huế.' },
  { round: 2, type: 'mc', q: 'How many songs did Trinh Cong Son write?', options: ['About 600', 'About 60', 'About 1,958', 'About 6,000'], answer: 'About 600', ev: 7,
    explain: 'Bài đọc: "He wrote about **600 songs** in all." 1958 là năm ông trở nên nổi tiếng.' },
  { round: 2, type: 'mc', q: 'Which languages have his songs been translated into?', options: ['English, French, Japanese and other languages', 'Only English', 'Only Vietnamese', 'Only Chinese and Korean'], answer: 'English, French, Japanese and other languages', ev: 12,
    explain: 'Ca khúc của ông được **dịch** sang **tiếng Anh, tiếng Pháp, tiếng Nhật** và nhiều thứ tiếng khác.' },
  // --- Câu thêm 12/2026 (Claude soạn); 8 câu trên là đề gốc, phải đứng đầu ---
  { round: 1, type: 'gap', q: "He was one of the most famous musicians of Viet Nam in the 20th ____.", options: ["century", "month", "birthday", "city"], answer: "century", ev: 1,
    explain: "**20th century** = **thế kỷ 20**." },
  { round: 1, type: 'gap', q: "He was born in ____ in Dak Lak Province.", options: ["1939", "1958", "2001", "1975"], answer: "1939", ev: 2,
    explain: "Ông sinh năm **1939** ở Đắk Lắk. 1958 là năm ông nổi tiếng, 2001 là năm ông mất." },
  { round: 1, type: 'gap', q: "As a child he ____ in Hue.", options: ["grew up", "gave up", "got up", "woke up"], answer: "grew up", ev: 3,
    explain: "**Grow up** = **lớn lên**. Thuở nhỏ ông lớn lên ở Huế." },
  { round: 1, type: 'gap', q: "Later he went to Sai Gon to ____.", options: ["study", "teach", "dance", "paint"], answer: "study", ev: 4,
    explain: "Sau đó ông vào Sài Gòn **học** (study)." },
  { round: 1, type: 'gap', q: "He began to write songs and became ____ in 1958.", options: ["well-known", "tired", "unhappy", "lazy"], answer: "well-known", ev: 5,
    explain: "**Well-known** = **nổi tiếng**. Ông nổi tiếng từ năm 1958." },
  { round: 1, type: 'gap', q: "He continued to compose music all his ____.", options: ["life", "name", "home", "month"], answer: "life", ev: 6,
    explain: "**All his life** = **suốt cuộc đời**." },
  { round: 1, type: 'gap', q: "Among his ____ songs are Noi vong tay lon, Ha trang and Cat bui.", options: ["best", "worst", "longest", "shortest"], answer: "best", ev: 8,
    explain: "Đây là những ca khúc **hay nhất** (best songs) của ông." },
  { round: 1, type: 'gap', q: "His songs are mostly about love, human condition, and ____.", options: ["nature", "sport", "food", "money"], answer: "nature", ev: 9,
    explain: "Nhạc của ông chủ yếu nói về tình yêu, **thân phận con người** và **thiên nhiên** (nature)." },
  { round: 1, type: 'gap', q: "He died in Ho Chi Minh City in ____.", options: ["2001", "1939", "1958", "2010"], answer: "2001", ev: 10,
    explain: "Ông mất tại Thành phố Hồ Chí Minh năm **2001**." },
  { round: 1, type: 'gap', q: "Many of his songs have been ____ into English, French and Japanese.", options: ["translated", "painted", "cooked", "opened"], answer: "translated", ev: 12,
    explain: "**Be translated into** = **được dịch sang**." },
  { round: 2, type: 'tf', q: "Trinh Cong Son became well-known in 1958.", answer: "True", ev: 5,
    explain: "Đúng. Ông bắt đầu viết nhạc và **nổi tiếng** (well-known) vào năm **1958**." },
  { round: 2, type: 'tf', q: "Vietnamese people today no longer like his songs.", answer: "False", ev: 11,
    explain: "Sai. Ca khúc của ông **vẫn được yêu thích** (remain popular) với người Việt khắp thế giới." },
  { round: 2, type: 'mc', q: "Where did Trinh Cong Son grow up?", options: ["In Hue", "In Dak Lak", "In Sai Gon", "In Ha Noi"], answer: "In Hue", ev: 3,
    explain: "Ông **lớn lên** (grew up) ở **Huế**; Đắk Lắk là nơi ông sinh ra." },
  { round: 2, type: 'mc', q: "What are his songs mostly about?", options: ["Love, human condition, and nature", "Food, festivals, and family", "Sports, games, and school life", "History, science, and travel"], answer: "Love, human condition, and nature", ev: 9,
    explain: "Nhạc của ông chủ yếu nói về **tình yêu, thân phận con người và thiên nhiên**." },
  { round: 2, type: 'mc', q: "What is the English name of the song “Ha trang”?", options: ["White Summer", "Circle of Unity", "Dust", "Blue Sky"], answer: "White Summer", ev: 8,
    explain: "**Hạ trắng** = **White Summer**. Nối vòng tay lớn = Circle of Unity, Cát bụi = Dust." },
  { round: 2, type: 'mc', q: "Where did Trinh Cong Son die?", options: ["In Ho Chi Minh City", "In Hue", "In Dak Lak", "In Ha Noi"], answer: "In Ho Chi Minh City", ev: 10,
    explain: "Ông mất tại **Thành phố Hồ Chí Minh** năm 2001." }
];
const PER = 8;   // số câu mỗi lần chơi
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
  return (
    <div className="text-[18px] leading-8 text-slate-900" lang="en">
      <h3 className="font-pixel text-2xl text-amber-800 mb-2">TRINH CONG SON (1939 – 2001)</h3>
      <p>{SENTENCES.map((s, i) => (
        <React.Fragment key={i}>
          <span id={'s' + i} className={`rounded px-0.5 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${cur === i ? READING_CLS : ''}`}><Words text={s} onWord={onWord} /></span>{' '}
        </React.Fragment>))}</p>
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
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
        <SongBox />
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🎸 Khám phá gia tài âm nhạc</h2>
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
            <p className="font-pixel text-lg text-indigo-300"><span className="text-yellow-300">{Q.round === 1 ? 'VÒNG 1 · Điền từ' : 'VÒNG 2 · Đọc hiểu nhanh'}</span> · {typeName}</p>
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã khám phá trọn gia tài âm nhạc của Trịnh Công Sơn.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
  const [sharp, setSharp] = useState(() => store.get('tcs-sharp') === '1');
  const [bgmOpen, setBgmOpen] = useState(false);
  const closeBgm = useCallback(() => setBgmOpen(false), []);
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">TRINH CONG SON</h1>
        <nav className="flex shadow-[0_0_0_3px_#fff] mr-auto 2xl:mr-0" aria-label="Chọn phần">
          <button type="button" className={tab(mode === 'intro')} aria-pressed={mode === 'intro'} onClick={() => switchTo('intro')}>1. <span className="hidden sm:inline">Game </span>Intro</button>
          <button type="button" className={tab(mode === 'lesson')} aria-pressed={mode === 'lesson'} onClick={() => switchTo('lesson')}>2. <span className="hidden sm:inline">Game </span>Bài Học</button>
          <button type="button" className={tab(mode === 'practice')} aria-pressed={mode === 'practice'} onClick={() => switchTo('practice')}>3. Luyện tập</button>
          <button type="button" className={tab(mode === 'arena')} aria-pressed={mode === 'arena'} onClick={() => switchTo('arena')}>{gate.ok ? '' : '🔒'}4. ⚔️<span className="hidden sm:inline"> Đấu Trường</span></button>
          <button type="button" className={tab(mode === 'arcade')} aria-pressed={mode === 'arcade'} onClick={() => switchTo('arcade')}>{gate.ok ? '' : '🔒'}5. 🕹️<span className="hidden sm:inline"> Khu Vui Chơi</span></button>
        </nav>
        <div className="relative">
          <button type="button" className={icon} aria-expanded={bgmOpen} aria-label="Nhạc nền MP3" onClick={() => { Sound.play('click'); setBgmOpen(o => !o); }}>🎵<span className="hidden md:inline ml-1">Nhạc nền MP3</span></button>
          {bgmOpen && <BgmPanel muted={muted} onClose={closeBgm} />}
        </div>
        <DeckButton lessonId={LESSON_ID} deck={DECK} template={deckTemplate} />
        <GateToast />
        <a href={'ban-do.html?bai=' + LESSON_ID} className={icon} data-map-btn aria-label="Bản đồ phiêu lưu">🗺️</a>
        <BookButton Sound={Sound} />
        <JuiceHeader />
        <button type="button" className={icon} onClick={() => { Sound.play('click'); setModal(true); }} aria-label="Cài đặt ảnh">🖼️<span className="hidden 2xl:inline ml-1">Cài đặt ảnh</span></button>
        <button type="button" className={icon} aria-pressed={muted} aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          onClick={() => { const m = !muted; Sound.setMuted(m); setMuted(m); Bgm.sync(m); if (!m) Sound.play('click'); }}>{muted ? '🔇' : '🔊'}</button>
      </header>
      <main className={`mx-auto max-w-6xl transition-all duration-300 ${shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}>
        {mode === 'intro'
          ? <div className="max-w-4xl mx-auto sm:p-4"><div className="sm:border-4 border-white sm:shadow-[8px_8px_0_#000]"><BoQua id={LESSON_ID} Sound={Sound} onLesson={() => switchTo('lesson')} /><div data-nghe><Intro imgs={imgs} sharp={sharp} onLesson={() => switchTo('lesson')} /></div></div></div>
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
      {modal && <AssetModal assets={assets} setAssets={setAssets} errors={errors} onClose={closeModal} sharp={sharp} setSharp={v => { setSharp(v); store.set('tcs-sharp', v ? '1' : '0'); }} />}
    </div>
  );
}

setBook(LESSON_ID, VOCAB, SENTENCES, giveGift);   // 📒 SỔ TỪ
createRoot(document.getElementById('root')).render(<App />);
