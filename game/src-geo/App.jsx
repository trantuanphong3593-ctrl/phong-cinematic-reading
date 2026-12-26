/* =====================================================================
   NATURAL WONDERS OF VIET NAM — Bài 13, Lớp 6 · hội thoại Câu lạc bộ Địa lý (Alice, Elena, Nick, Tommy)
   Phần 1: Intro canvas 320x180 (4 cảnh): phòng CLB + gõ cửa → giữ nút chỉnh nét slide Gành Đá Đĩa → chọn tên + chạm đảo Tuần Châu (Vịnh Hạ Long) → ảnh số 3 bí ẩn.
     Giọng AI Kokoro: Alice bf_isabella · Elena bf_emma · Nick bm_fable (giống bài 11) · Tommy bm_george; câu hướng dẫn af_heart.
     Tên Việt (Ganh Da Dia, Dak Lak, Ha Long Bay, Tuan Chau, Sa Pa) viết lại cách đọc khi tạo giọng (tools/viet.py).
   Phần 2: Game bài học "Thử thách Câu lạc bộ Địa lý" (Tailwind, 2 cột), nút Nghe cả bài.
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (13/12/2026, tools/gen-geo-img.py) + Elena (SPR_ELENA, ảnh riêng); canvas vẽ gấp đôi (K = 2).
     Ô ảnh nào giáo viên xoá / tải lỗi thì canvas tự vẽ pixel art như cũ.
   Âm thanh retro tự tạo bằng Web Audio (gõ cửa, tách máy chiếu, sóng biển...). Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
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
import IMG_CLUB from './img/club.webp';
import IMG_GANH from './img/ganh.webp';
import IMG_HALONG from './img/halong.webp';
import IMG_ALICE from './img/alice.png';
import IMG_ELENA from './img/elena.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/stage.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  clubRoomBg: IMG_CLUB,      // phòng Câu lạc bộ Địa lý (16:9) — ảnh Gemini 16-bit (13/12/2026); cửa đo trên ảnh: DOOR_IMG
  ganhDaDiaBg: IMG_GANH,     // Gành Đá Đĩa (16:9)
  haLongBayBg: IMG_HALONG,   // Vịnh Hạ Long & đảo Tuần Châu (16:9); đảo lớn đo trên ảnh: ISLAND_IMG
  alicePortrait: IMG_ALICE   // chân dung Alice (vuông)
};
const ASSET_INFO = {
  clubRoomBg: { name: 'Phòng Câu lạc bộ Địa lý', hint: 'Ảnh ngang 16:9 (vd 320x180)' },
  ganhDaDiaBg: { name: 'Gành Đá Đĩa', hint: 'Ảnh ngang 16:9' },
  haLongBayBg: { name: 'Vịnh Hạ Long & đảo Tuần Châu', hint: 'Ảnh ngang 16:9 (đảo lớn ở góc dưới bên phải)' },
  alicePortrait: { name: 'Chân dung Alice', hint: 'Ảnh vuông' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-13';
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
    step: () => { noise(0.04, 1400, 1.5, 0.28); tone('triangle', 180, 110, 0.05, 0.16); },   // bước chân 8-bit
    knock: () => { [0, 0.16].forEach(d => { tone('square', 150, 70, 0.08, 0.35, d); noise(0.05, 500, 1.2, 0.4, d); }); },   // cốc cốc
    door: () => { tone('sawtooth', 220, 330, 0.35, 0.05); noise(0.3, 1500, 2, 0.08); },                                      // cửa mở kẽo kẹt
    slide: () => { noise(0.03, 3000, 2, 0.4); tone('square', 900, 400, 0.04, 0.18); noise(0.05, 1200, 1.5, 0.3, 0.07); tone('square', 500, 300, 0.05, 0.12, 0.07); }, // tách máy chiếu
    focus: () => tone('triangle', 700 + Math.random() * 300, 0, 0.04, 0.08),                                                   // tiếng chỉnh ống kính
    wave: () => { noise(1.6, 500, 0.4, 0.07); noise(1.1, 1600, 0.5, 0.04, 0.3); },                                           // sóng biển nhẹ
    lost: () => [392, 370, 349, 311].forEach((f, i) => { tone('square', f, f * 0.97, i === 3 ? 0.5 : 0.2, 0.12, i * 0.2); tone('triangle', f / 2, 0, 0.2, 0.08, i * 0.2); }), // "úi... lạc rồi"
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
/* Ảnh Elena (Gemini, nền trong suốt) — không nằm trong modal; tải lỗi thì vẽ Elena pixel */
const SPR_ELENA = (() => { if (typeof Image === 'undefined') return null; const im = new Image(); im.src = IMG_ELENA; return im; })();
const elenaReady = () => SPR_ELENA && SPR_ELENA.complete && SPR_ELENA.naturalWidth > 0;


/* ========================= TRANH PIXEL BÀI 13 ========================= */
const DOOR = { x: 270, y: 44, w: 34, h: 96 };
/* Phòng Câu lạc bộ Địa lý: bảng đen, bản đồ thế giới, quả địa cầu, màn chiếu, cửa ra vào (rung khi gõ, mở cho Elena) */
function drawClubFallback(p, t, knock, open) {
  const { R, disc } = p;
  R(0, 0, W, 140, '#cfe3c8'); for (let x = 0; x < W; x += 16) R(x, 0, 1, 140, '#c2d8bb');
  R(0, 132, W, 8, '#8c6a44'); R(0, 140, W, 40, '#b0875a'); for (let x = 0; x < W; x += 20) R(x, 140, 1, 40, '#9a744b');
  // bảng đen + phấn
  R(10, 22, 96, 56, '#6b4a2b'); R(13, 25, 90, 50, '#2f5d45'); R(13, 72, 90, 3, '#6b4a2b');
  for (let i = 0; i < 5; i++) R(22 + i * 14, 44 + (i % 2) * 6, 8, 1, '#dfe9e2');
  // bản đồ thế giới
  R(10, 86, 60, 36, '#f3e7c4'); R(10, 86, 60, 2, '#8c6a44');
  [[16, 94, 10, 8], [28, 92, 6, 14], [36, 92, 14, 9], [42, 102, 6, 10], [54, 96, 10, 7], [58, 110, 6, 5]].forEach(([x, y, w, h]) => R(x, y, w, h, '#6fae5a'));
  R(46, 100, 2, 6, '#e63946');                                                // Việt Nam đánh dấu đỏ
  // màn chiếu
  R(118, 10, 110, 3, '#555'); R(120, 13, 106, 64, '#f4f4f0'); R(120, 77, 106, 3, '#555');
  // bàn giáo viên + quả địa cầu
  R(124, 100, 70, 8, '#8c5a2b'); R(128, 108, 4, 26, '#6b4220'); R(186, 108, 4, 26, '#6b4220');
  const rot = reduceMotion ? 0 : t / 900;
  R(156, 96, 2, 4, '#444'); R(150, 98, 14, 2, '#444'); disc(157, 88, 8, 8, '#3a86c8');
  for (let k = 0; k < 3; k++) { const x = 151 + ((k * 6 + rot * 4) % 13); R(Math.round(x), 84 + k * 3, 3, 3, '#6fae5a'); }
  // cửa
  const sh = knock && !reduceMotion ? Math.round(Math.sin(t / 25) * 1.5) : 0;
  R(DOOR.x - 3, DOOR.y - 3, DOOR.w + 6, DOOR.h + 3, '#5a3a1f');
  if (open) {
    R(DOOR.x, DOOR.y, DOOR.w, DOOR.h, '#2a1d12');                                     // khung cửa tối
    drawElena(p, DOOR.x + 17, DOOR.y + DOOR.h, t);
    R(DOOR.x - 10, DOOR.y, 10, DOOR.h, '#a8743f'); R(DOOR.x - 10, DOOR.y, 2, DOOR.h, '#c98d4a');   // cánh cửa mở hé
  } else {
    R(DOOR.x + sh, DOOR.y, DOOR.w, DOOR.h, '#a8743f'); R(DOOR.x + 4 + sh, DOOR.y + 6, DOOR.w - 8, 36, '#966534'); R(DOOR.x + 4 + sh, DOOR.y + 48, DOOR.w - 8, 40, '#966534');
    disc(DOOR.x + DOOR.w - 6 + sh, DOOR.y + 50, 2, 2, '#f4c430');
  }
  // dãy bàn học sinh
  for (let i = 0; i < 3; i++) { R(20 + i * 86, 152, 60, 6, '#d9a066'); R(24 + i * 86, 158, 3, 20, '#8c5a2b'); R(73 + i * 86, 158, 3, 20, '#8c5a2b'); }
}
function drawElena(p, cx, by, t) {
  const { R } = p, y = by - 40;
  R(cx - 7, y, 14, 14, '#f6d1a8'); R(cx - 8, y - 2, 16, 5, '#c0392b'); R(cx - 9, y, 3, 16, '#c0392b'); R(cx + 6, y, 3, 16, '#c0392b');
  R(cx - 4, y + 6, 2, 2, '#1b1533'); R(cx + 2, y + 6, 2, 2, '#1b1533'); R(cx - 1, y + 10, 3, 1, '#b5523a');
  R(cx - 8, y + 14, 16, 14, '#7ec8e3'); R(cx - 7, y + 28, 14, 6, '#2d3a64'); R(cx - 5, y + 34, 4, 6, '#f6d1a8'); R(cx + 1, y + 34, 4, 6, '#f6d1a8');
  const wave = reduceMotion ? 0 : Math.round(Math.sin(t / 200) * 2);
  R(cx + 8, y + 8 + wave, 3, 10, '#7ec8e3'); R(cx + 8, y + 5 + wave, 3, 3, '#f6d1a8');
}
/* Cửa ra vào & màn chiếu đo trên ảnh Gemini phòng CLB (khung 320x180) */
const DOOR_IMG = { x: 282, y: 46, w: 17, h: 74 };     // cánh cửa (đáy bị bàn học che từ y ≈ 114)
const DESK_TOP = 114;                                 // mép trên bàn học trước cửa: vẽ đè lại để Elena đứng sau bàn
const SCREEN_IMG = { x: 159, y: 33, w: 70, h: 49 };
function club(p, t, imgs, knock, open) {
  const img = imgs.clubRoomBg;
  if (!img) { drawClubFallback(p, t, knock, open); return; }
  const g = p.g, D = DOOR_IMG, isDef = img.src === IMG_CLUB;
  cover(g, img, 0, 0, W, H);
  if (!isDef) { if (open) drawElena(p, DOOR.x + 17, DOOR.y + DOOR.h, t); return; }   // ảnh giáo viên tự cài: giữ cách cũ
  const sx = img.width / W, sy = img.height / H, src = [D.x * sx, D.y * sy, D.w * sx, D.h * sy];
  g.imageSmoothingEnabled = true;
  if (open) {
    const grd = g.createLinearGradient(D.x, 0, D.x + D.w, 0); grd.addColorStop(0, '#120c08'); grd.addColorStop(1, '#3a2a1c');
    g.fillStyle = grd; g.fillRect(D.x, D.y, D.w, D.h);                                             // khung cửa tối
    g.fillStyle = 'rgba(255,226,160,0.18)'; g.fillRect(D.x, D.y + D.h - 6, D.w, 6);                // vệt sáng hành lang dưới chân
    const bob = reduceMotion ? 0 : Math.sin(t / 420) * 0.4;
    if (elenaReady()) contain(g, SPR_ELENA, D.x + D.w / 2, D.y + D.h + bob, 34, D.h * 0.84);
    else drawElena(p, D.x + D.w / 2, D.y + D.h, t);
    g.imageSmoothingEnabled = true;                                                                // bàn học phía trước che chân
    g.drawImage(img, (D.x - 10) * sx, DESK_TOP * sy, (D.w + 20) * sx, (D.y + D.h + 2 - DESK_TOP) * sy, D.x - 10, DESK_TOP, D.w + 20, D.y + D.h + 2 - DESK_TOP);
    g.imageSmoothingEnabled = true; g.drawImage(img, ...src, D.x - D.w * 0.32, D.y - 1, D.w * 0.32, D.h + 2);   // cánh cửa mở hé (bản lề trái)
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(D.x - D.w * 0.32, D.y - 1, D.w * 0.32, D.h + 2);
  } else if (knock && !reduceMotion) {
    const sh = Math.sin(t / 25) * 1.2;                                                              // cửa rung khi gõ
    g.drawImage(img, ...src, D.x + sh, D.y, D.w, D.h);
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 0.8;
    for (let k = 0; k < 3; k++) { const a = -0.6 + k * 0.6, r0 = 5 + ((t / 60) % 4); g.beginPath(); g.moveTo(D.x - 3 - Math.cos(a) * r0, D.y + D.h * 0.45 + Math.sin(a) * r0); g.lineTo(D.x - 3 - Math.cos(a) * (r0 + 4), D.y + D.h * 0.45 + Math.sin(a) * (r0 + 4)); g.stroke(); }
    g.lineWidth = 1;
  }
  g.imageSmoothingEnabled = false;
}

/* Chân dung Alice (khung 40 đơn vị) */
function drawAliceFallback(p, x, y, s, t) {
  const u = s / 40, Q = (a, b, w, h, c) => p.R(x + a * u, y + b * u, w * u + 0.5, h * u + 0.5, c);
  Q(0, 0, 40, 40, '#3d5a80'); for (let i = 0; i < 40; i += 5) Q(i, 0, 1, 40, '#456691');
  Q(8, 6, 24, 30, '#e9b44c');                                     // tóc vàng
  Q(11, 9, 18, 17, '#f6d1a8'); Q(11, 8, 18, 5, '#e9b44c'); Q(10, 9, 3, 12, '#e9b44c'); Q(27, 9, 3, 12, '#e9b44c');
  Q(28, 6, 5, 4, '#e63946');                                       // nơ đỏ
  const blink = !reduceMotion && t % 3400 < 140;
  Q(14, 16, 3, blink ? 1 : 3, '#1b4d7a'); Q(23, 16, 3, blink ? 1 : 3, '#1b4d7a'); Q(13, 21, 2, 1, '#f49a9a'); Q(25, 21, 2, 1, '#f49a9a');
  Q(17, 22, 6, 1, '#b5523a'); Q(18, 23, 4, 1, '#b5523a');
  Q(8, 28, 24, 12, '#9b5de5'); Q(8, 28, 24, 2, '#b388eb'); Q(17, 27, 6, 3, '#f6d1a8');
  Q(29, 30, 6, 9, '#f4f4f0'); Q(30, 32, 4, 1, '#555'); Q(30, 34, 4, 1, '#555');      // cầm tờ ghi chú
}
function alicePortrait(p, imgs, x, y, s, t) {
  p.R(x - 3, y - 3, s + 6, s + 6, '#ffe27a'); p.R(x - 1, y - 1, s + 2, s + 2, '#1b1533');
  if (imgs.alicePortrait) { p.g.save(); p.g.beginPath(); p.g.rect(x, y, s, s); p.g.clip(); cover(p.g, imgs.alicePortrait, x, y, s, s); p.g.restore(); }
  else drawAliceFallback(p, x, y, s, t);
}

/* Gành Đá Đĩa: cột đá bazan lục giác xếp sát nhau bên biển */
function drawGanhFallback(p, t) {
  const { R, P } = p;
  p.sky(0, 66, '#69b8e8', '#d5f0ff');
  p.sky(62, H, '#2a7fb8', '#5cc0e0');
  for (let y = 68; y < H; y += 7) { const off = reduceMotion ? 0 : (t / (70 + y)) % 20; for (let x = -20 + off + (y % 14); x < W; x += 20) R(x, y, 8, 1, '#a8e4f5'); }
  // mũi đá bazan: cột lục giác cao ở trong, thấp dần ra biển
  const edge = x => 150 + Math.round(40 * Math.sin(x / 50));
  for (let x = 0; x < 236; x += 7) {
    const k = x / 236, top = Math.round(54 + k * k * 70 + hash(x, 2) * 8), c = hash(x, 3) > 0.5 ? '#3d3d46' : '#45454f';
    R(x, top, 7, H - top, c); R(x, top, 1, H - top, '#5a5a66'); R(x + 6, top, 1, H - top, '#26262d');
    R(x, top - 3, 7, 3, '#7a7a86'); R(x + 1, top - 3, 5, 1, '#9a9aa6');
    for (let yy = top + 8; yy < H; yy += 10 + Math.floor(hash(x, yy) * 8)) R(x, yy, 7, 1, '#26262d');
  }
  // bậc đá nhìn từ trên (mặt lục giác) phía trước
  for (let row = 0; row < 3; row++) for (let i = 0; i < 12 - row * 3; i++) {
    const x = 4 + i * 16 + (row % 2) * 8, y = 150 + row * 10;
    R(x + 2, y, 10, 1, '#9a9aa6'); R(x, y + 1, 14, 6, '#7a7a86'); R(x + 2, y + 7, 10, 1, '#4a4a55');
  }
  // sóng vỗ chân đá
  const sw = reduceMotion ? 0 : Math.round(Math.sin(t / 450) * 2);
  for (let y = 120; y < H; y += 6) { const x0 = Math.round(236 - (y - 120) * 0.9); for (let k = 0; k < 4; k++) P(x0 + k * 2 + sw, y + (k % 2), '#ffffff'); R(x0 + sw, y + 2, 8, 1, '#e9f8ff'); }
}
function ganh(p, t, imgs) { if (imgs.ganhDaDiaBg) cover(p.g, imgs.ganhDaDiaBg, 0, 0, W, H); else drawGanhFallback(p, t); }

/* Vịnh Hạ Long: nước xanh ngọc, núi đá vôi, thuyền buồm; đảo lớn Tuần Châu phía trước */
const ISLAND_FB = { x: 222, y: 128 };   // tâm đảo Tuần Châu trong tranh tự vẽ
const ISLAND_IMG = { x: 246, y: 128 };  // tâm đảo lớn đo trên ảnh Gemini
let ISLAND = ISLAND_IMG;                // vị trí nút sáng (đổi theo ảnh đang dùng, đặt mỗi khung hình)
let SCREEN_NOW = { x: 118, y: 8, w: 110, h: 74 };   // màn chiếu đang dùng (nhãn PICTURE 3)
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
  const { x, y } = ISLAND_FB;
  for (let r = 0; r < 18; r++) { const w = Math.round(70 - Math.abs(r - 10) * 3.2); R(x - w / 2, y - 12 + r, w, 1, r < 4 ? '#3f8a4a' : r < 13 ? '#4f9a52' : '#f2d79a'); }
  for (let i = 0; i < 9; i++) disc(x - 26 + i * 6, y - 13 - (i % 3), 3, 3, '#2f7a3a');
  R(x - 30, y + 6, 60, 1, '#ffffff');
}
function haLong(p, t, imgs) { if (imgs.haLongBayBg) cover(p.g, imgs.haLongBayBg, 0, 0, W, H); else drawHaLongFallback(p, t); }

/* Khung máy chiếu + hiệu ứng mờ (khảm điểm ảnh) theo độ nét f (0 → 1) */
let _off = null, _tiny = null;   // _off vẽ ở độ phân giải thật (K lần)
function slide(p, t, f, drawFn) {
  const g = p.g;
  if (!_off) { _off = document.createElement('canvas'); _off.width = W * K; _off.height = H * K; _tiny = document.createElement('canvas'); }
  const o = _off.getContext('2d'); o.setTransform(K, 0, 0, K, 0, 0); o.imageSmoothingEnabled = false; drawFn(pen(o), t);
  if (f >= 0.999) g.drawImage(_off, 0, 0, W, H);
  else {
    const k = 0.03 + 0.97 * f * f, tw = Math.max(4, Math.round(W * k)), th = Math.max(3, Math.round(H * k));
    _tiny.width = tw; _tiny.height = th; const q = _tiny.getContext('2d'); q.imageSmoothingEnabled = true; q.drawImage(_off, 0, 0, W * K, H * K, 0, 0, tw, th);
    g.imageSmoothingEnabled = false; g.drawImage(_tiny, 0, 0, tw, th, 0, 0, W, H);
    g.fillStyle = `rgba(240,240,235,${0.35 * (1 - f)})`; g.fillRect(0, 0, W, H);
  }
  // khung màn chiếu
  p.R(0, 0, W, 4, '#1b1533'); p.R(0, H - 4, W, 4, '#1b1533'); p.R(0, 0, 4, H, '#1b1533'); p.R(W - 4, 0, 4, H, '#1b1533');
}
function glowRing(p, x, y, t) {
  const { g } = p, r = 14 + (reduceMotion ? 0 : Math.sin(t / 200) * 3);
  g.globalAlpha = 0.35; g.fillStyle = '#fff3a0'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
  g.strokeStyle = '#ffe27a'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r + 3, 0, Math.PI * 2); g.stroke(); g.lineWidth = 1;
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  title: { who: 'Alice', v: 'v1', en: 'Hello, welcome to our [Geography Club].', vi: 'Xin chào, chào mừng đến với [Câu lạc bộ Địa lý] của chúng mình.' },
  knock: { who: '(Knock at door) · Có tiếng gõ cửa', en: 'Knock, knock! Someone is at the door.', vi: 'Cốc, cốc! Có ai đang gõ cửa.' },
  comeIn: { who: 'Alice', v: 'v2', en: "Come in, Elena. We're just starting now. But remember you must always be [on time].", vi: 'Vào đi Elena. Chúng mình vừa mới bắt đầu. Nhưng nhớ là bạn phải luôn [đúng giờ] nhé.' },
  sorry: { who: 'Elena', v: 'v3', en: 'Sure. Sorry.', vi: 'Vâng. Xin lỗi nhé.' },
  topic: { who: 'Alice', v: 'v4', en: "Today I'm going to talk about some [natural wonders] of Viet Nam.", vi: 'Hôm nay mình sẽ nói về một số [kỳ quan thiên nhiên] của Việt Nam.' },
  pic1: { who: 'Nick', v: 'v5', en: "Great! What's that in the first picture?", vi: 'Hay quá! Bức ảnh đầu tiên là gì vậy?' },
  focus: { who: 'Chỉnh nét slide 1', v: 'n1', en: 'Hold the button to [focus] slide 1!', vi: 'Nhấn giữ nút để [chỉnh nét] slide 1!' },
  ganh: { who: 'Alice', v: 'v6', en: "It's [Ganh Da Dia] in [Dak Lak].", vi: 'Đó là [Gành Đá Đĩa] ở [Đắk Lắk].' },
  wow: { who: 'Elena', v: 'v7', en: 'Wow. It looks [amazing]!', vi: 'Ồ. Trông [tuyệt vời] quá!' },
  pic2: { who: 'Nick', v: 'v8', en: 'Is picture 2 [Ha Long Bay]?', vi: 'Ảnh số 2 có phải [Vịnh Hạ Long] không?' },
  choose: { who: 'Chọn tên kỳ quan', v: 'n2', en: 'Which [natural wonder] is this? Choose the right name!', vi: 'Đây là [kỳ quan thiên nhiên] nào? Chọn đúng tên nhé!' },
  notSapa: { who: 'Gợi ý', v: 'n4', en: 'Not Sa Pa! Look, there are many [islands] in the sea.', vi: 'Không phải Sa Pa! Nhìn kìa, có rất nhiều [đảo] trên biển.' },
  right: { who: 'Alice', v: 'v9', en: 'Right. What do you know about it?', vi: 'Đúng rồi. Bạn biết gì về nơi này?' },
  islands: { who: 'Nick', v: 'v10', en: 'It has many [islands].', vi: 'Ở đó có rất nhiều [đảo].' },
  scenery: { who: 'Alice', v: 'v11', en: 'Yeah! The [scenery] is [wonderful].', vi: 'Đúng vậy! [Phong cảnh] thật [tuyệt đẹp].' },
  tap: { who: 'Tìm đảo lớn', v: 'n3', en: 'Tap the [large] glowing [island]!', vi: 'Chạm vào hòn [đảo] [lớn] đang phát sáng!' },
  tuanChau: { who: 'Alice', v: 'v12', en: 'This picture shows [Tuan Chau], a [large island].', vi: 'Bức ảnh này là [Tuần Châu], một [hòn đảo lớn].' },
  pic3: { who: 'Tommy', v: 'v13', en: 'How about picture 3?', vi: 'Còn ảnh số 3 thì sao?' }
};
const CARD_WORDS = [
  { en: 'natural wonders', vi: 'kỳ quan thiên nhiên' }, { en: 'amazing', vi: 'tuyệt vời' },
  { en: 'scenery', vi: 'phong cảnh' }, { en: 'large island', vi: 'hòn đảo lớn' }
];
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', open: false, focus: 0, holding: false, knockT: 0, shake: 0, isl: false, doneT: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.title);
  const [open, setOpen] = useState(false);        // cảnh 1: đã mở cửa
  const [ready, setReady] = useState(false);       // cảnh 1: hết lời thoại → NEXT
  const [pct, setPct] = useState(0);               // cảnh 2
  const [focused, setFocused] = useState(false);
  const [named, setNamed] = useState(false);       // cảnh 3 bước 1
  const [wrong, setWrong] = useState(false);
  const [tapReady, setTapReady] = useState(false); // cảnh 3 bước 2
  const [island, setIsland] = useState(false);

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
    if (scene === 'title') { g.open = false; setOpen(false); setReady(false); say(SUBS.title); later(2600, () => { if (!G.current.open) say(SUBS.knock); }); }
    if (scene === 'focus') { g.focus = 0; g.holding = false; setPct(0); setFocused(false); if (started.current) Sound.play('slide'); chain([SUBS.pic1, SUBS.focus]); }
    if (scene === 'halong') { g.isl = false; g.tap = false; setNamed(false); setWrong(false); setTapReady(false); setIsland(false); if (started.current) Sound.play('slide'); chain([SUBS.pic2, SUBS.choose]); }
    if (scene === 'finish') { if (started.current) Sound.play('slide'); say(SUBS.pic3); saveProgress({ story: 1 }); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, tick = 0, waveT = 0, knockT = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      ISLAND = I.haLongBayBg && I.haLongBayBg.src === IMG_HALONG ? ISLAND_IMG : ISLAND_FB;
      SCREEN_NOW = I.clubRoomBg ? SCREEN_IMG : { x: 118, y: 8, w: 110, h: 74 };
      if (g.scene === 'focus' && g.holding && g.focus < 1) {
        g.focus = Math.min(1, g.focus + dt / 4200);
        tick += dt; if (tick > 260) { tick = 0; Sound.play('focus'); }
        const v = Math.floor(g.focus * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.focus);
        if (g.focus >= 1) { g.holding = false; g.doneT = now; Sound.play('done'); setFocused(true); clearLater(); chain([SUBS.ganh, SUBS.wow]); }
      }
      // tiếng gõ cửa định kỳ khi cửa còn đóng
      let knocking = false;
      if (g.scene === 'title' && !g.open) { knockT += dt; const ph = knockT % 3000; knocking = ph < 500; if (started.current && ph < dt) Sound.play('knock'); }
      if (started.current && g.scene === 'halong') { waveT += dt; if (waveT > 3200) { waveT = 0; Sound.play('wave'); } }
      if (g.scene === 'title') {
        club(p, now, I, knocking, g.open);
        alicePortrait(p, I, 14, 44, 70, now);
      } else if (g.scene === 'focus') {
        slide(p, now, g.focus, (q, t) => ganh(q, t, I));
      } else if (g.scene === 'halong') {
        const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
        ctx.save(); ctx.translate(sh, 0); slide(p, now, 1, (q, t) => haLong(q, t, I)); ctx.restore();
        if (g.tap && !g.isl) glowRing(p, ISLAND.x, ISLAND.y, now);
      } else if (g.scene === 'finish') {
        club(p, now, I, false, true);
        const S = SCREEN_NOW;
        p.R(S.x, S.y, S.w, S.h, '#1b1533'); p.R(S.x + 4, S.y + 4, S.w - 8, S.h - 8, '#2b2350');
        for (let i = 0; i < 20; i++) p.P(S.x + 6 + hash(i, 7) * (S.w - 12), S.y + 6 + hash(7, i) * (S.h - 12), (now / 200 + i) % 6 < 3 ? '#ffe27a' : '#6b5fa8');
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
  const openDoor = () => {
    touch(); const g = G.current; if (g.open) return;
    clearLater(); Sound.play('knock'); later(350, () => Sound.play('door'));
    g.open = true; setOpen(true);
    chain([SUBS.comeIn, SUBS.sorry, SUBS.topic], () => setReady(true));
  };
  const holdDown = e => {
    const g = G.current; if (g.focus >= 1) return; e.preventDefault();
    touch(); g.holding = true; Sound.play('focus');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const pickName = k => {
    touch(); const g = G.current; if (named) return;
    clearLater();
    if (k === 'sapa') { g.shake = performance.now(); setWrong(true); Sound.play('wrong'); say(SUBS.notSapa); return; }
    setNamed(true); setWrong(false); Sound.play('correct');
    chain([SUBS.right, SUBS.islands, SUBS.scenery, SUBS.tap], () => { g.tap = true; setTapReady(true); });
  };
  const tapIsland = () => {
    touch(); const g = G.current; if (g.isl) return;
    clearLater(); g.isl = true; setIsland(true); Sound.play('correct'); Sound.play('done'); say(SUBS.tuanChau);
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none whitespace-nowrap';
  const label = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none whitespace-nowrap leading-tight';
  const pc = (x, y) => ({ left: x / W * 100 + '%', top: y / H * 100 + '%' });

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: Câu lạc bộ Địa lý và các kỳ quan thiên nhiên Việt Nam" />
        {scene === 'title' && <div className="absolute left-[36%] right-[30%] top-[6%] text-center pointer-events-none font-pixel leading-none">
          <p className="text-slate-900 bg-white/80 border-2 border-slate-900 px-1" style={{ fontSize: 'min(2.6vw, 18px)' }}>GEOGRAPHY CLUB</p>
          <p className="text-yellow-300 drop-shadow-[3px_3px_0_#000] mt-[4%]" style={{ fontSize: 'min(5.6vw, 42px)' }}>NATURAL WONDERS OF VIET NAM</p>
        </div>}
        {scene === 'title' && !open && <p className="absolute font-pixel text-white bg-rose-700 border-2 border-black px-1 pointer-events-none whitespace-nowrap animate-pulse" data-knock style={{ ...pc(232, 30), fontSize: 'min(2.6vw, 18px)' }}>KNOCK KNOCK! 🚪</p>}
        {scene === 'title' && open && <p className="absolute left-1/2 -translate-x-1/2 bottom-[6%] font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none whitespace-nowrap" data-ontime style={{ fontSize: 'min(3.4vw, 24px)' }}>⏰ Remember you must always be <b className="underline decoration-2 underline-offset-2">on time</b>!</p>}
        {scene === 'title' && <p className={`${tag} left-[4%] top-[70%]`} style={{ fontSize: 'min(3vw, 20px)' }}>ALICE</p>}
        {scene === 'focus' && <p className={`${tag} left-[3%] top-[4%]`} style={{ fontSize: 'min(3vw, 20px)' }}>SLIDE 1 · {focused ? 100 : pct}%</p>}
        {scene === 'focus' && focused && <p className={`${label} left-1/2 -translate-x-1/2 top-[40%]`} data-ganh style={{ fontSize: 'min(4.2vw, 30px)' }}>Ganh Da Dia - Dak Lak (Amazing!)</p>}
        {scene === 'halong' && <p className={`${tag} left-[3%] top-[4%]`} style={{ fontSize: 'min(3vw, 20px)' }}>SLIDE 2{named ? ' · HA LONG BAY ✓' : ' · ???'}</p>}
        {scene === 'halong' && tapReady && !island && (
          <button type="button" data-island onClick={tapIsland} aria-label="Hòn đảo lớn đang phát sáng"
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full w-[14%] aspect-square animate-pulse outline-none focus-visible:ring-4 focus-visible:ring-white"
            style={pc(ISLAND.x, ISLAND.y)}><span className="sr-only">Chạm vào đảo lớn</span></button>)}
        {scene === 'halong' && island && <>
          <p className={label} data-tuanchau style={{ ...pc(150, 92), fontSize: 'min(3vw, 22px)' }}>🏝️ Tuan Chau - a large island</p>
          <p className={label} data-scenery style={{ ...pc(170, 24), fontSize: 'min(3vw, 22px)' }}>✨ Wonderful scenery</p>
        </>}
        {scene === 'finish' && <>
          <p className="absolute font-pixel text-yellow-300 text-center pointer-events-none leading-tight" data-pic3 style={{ ...pc(SCREEN_NOW.x + 4, SCREEN_NOW.y + 14), width: (SCREEN_NOW.w - 8) / W * 100 + '%', fontSize: 'min(3.4vw, 24px)' }}>❓ PICTURE 3<br /><span className="text-white" style={{ fontSize: 'min(2.4vw, 16px)' }}>(Tommy asks...)</span></p>
          <ul className="absolute left-[3%] right-[3%] bottom-[3%] grid grid-cols-2 gap-x-[3%] gap-y-1 bg-black/75 border-2 border-yellow-300 px-2 py-1 pointer-events-none font-pixel leading-tight" data-card style={{ fontSize: 'min(2.8vw, 20px)' }}>
            {CARD_WORDS.map(w => <li key={w.en}><b className="text-white underline decoration-yellow-300 decoration-2 underline-offset-4" lang="en">{w.en}</b> <b className="text-yellow-200">{w.vi}</b></li>)}
          </ul>
        </>}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-indigo-300 leading-none mb-1 flex-1">{sub.who}</p>
          {sub.v && <button type="button" onClick={() => { touch(); Sound.voice(sub.v, plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu thoại">🔁 Nghe</button>}
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-indigo-200 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && !open && <button className={gold} onClick={openDoor}>🚪 OPEN DOOR &amp; START</button>}
          {scene === 'title' && open && ready && <button className={gold} onClick={click(() => go('focus'))}>NEXT ▶</button>}
          {scene === 'focus' && !focused && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để chỉnh nét slide 1">
              <span className="relative">🔍 HOLD TO FOCUS SLIDE 1</span>
            </button>)}
          {scene === 'focus' && focused && <button className={gold} onClick={click(() => go('halong'))}>NEXT ▶</button>}
          {scene === 'halong' && !named && <>
            <button className={plain} data-name="halong" onClick={() => pickName('halong')}>🌊 HA LONG BAY</button>
            <button className={`${plain} ${wrong ? 'ring-4 ring-rose-400' : ''}`} data-name="sapa" onClick={() => pickName('sapa')}>⛰️ SA PA</button>
          </>}
          {scene === 'halong' && island && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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


/* ========================= PHẦN 2: THỬ THÁCH CÂU LẠC BỘ ĐỊA LÝ ========================= */
// Nguyên văn hội thoại; mỗi lượt lời tách câu. Chỉ số câu đếm liên tục s0..s19 (bằng chứng + đọc cả bài). stage = lời chỉ dẫn sân khấu (không đọc, không đếm).
const DIALOGUE = [
  { who: 'Alice', s: ['Hello, welcome to our Geography Club.'] },
  { stage: '(Knock at door)' },
  { who: 'Alice', s: ['Come in, Elena.', "We're just starting now.", 'But remember you must always be on time.'] },
  { who: 'Elena', s: ['Sure.', 'Sorry.'] },
  { who: 'Alice', s: ["Today I'm going to talk about some natural wonders of Viet Nam."] },
  { who: 'Nick', s: ['Great!', "What's that in the first picture?"] },
  { who: 'Alice', s: ["It's Ganh Da Dia in Dak Lak."] },
  { who: 'Elena', s: ['Wow.', 'It looks amazing!'] },
  { who: 'Nick', s: ['Is picture 2 Ha Long Bay?'] },
  { who: 'Alice', s: ['Right.', 'What do you know about it?'] },
  { who: 'Nick', s: ['It has many islands.'] },
  { who: 'Alice', s: ['Yeah!', 'The scenery is wonderful.', 'This picture shows Tuan Chau, a large island.'] },
  { who: 'Tommy', s: ['How about picture 3?'] },
  { stage: '...' }
];
const LEFT_SIDE = ['Alice'];
const SPEAKER = {
  Alice: { vi: 'Alice', tag: 'A', bub: 'bg-violet-50', av: 'bg-violet-300 text-violet-950', name: 'text-violet-700' },
  Elena: { vi: 'Elena', tag: 'E', bub: 'bg-rose-50', av: 'bg-rose-300 text-rose-950', name: 'text-rose-700' },
  Nick: { vi: 'Nick', tag: 'N', bub: 'bg-emerald-50', av: 'bg-emerald-300 text-emerald-950', name: 'text-emerald-700' },
  Tommy: { vi: 'Tommy', tag: 'T', bub: 'bg-sky-50', av: 'bg-sky-300 text-sky-950', name: 'text-sky-700' }
};
const VOCAB = DECK ? DECK.vocab : {
  'geography club': { type: 'n. phr.', vi: 'câu lạc bộ Địa lý' },
  'on time': { type: 'phr.', vi: 'đúng giờ' },
  'natural wonders': { type: 'n. phr.', vi: 'những kỳ quan thiên nhiên' },
  'amazing': { type: 'adj.', vi: 'tuyệt vời, đáng kinh ngạc' },
  'islands': { type: 'n.', vi: 'những hòn đảo (số ít: island)' },
  'scenery': { type: 'n.', vi: 'phong cảnh, cảnh vật' },
  'wonderful': { type: 'adj.', vi: 'tuyệt đẹp, kỳ diệu' },
  'large island': { type: 'n. phr.', vi: 'hòn đảo lớn' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(Geography Club|natural wonders|large island|on time|amazing|islands|scenery|wonderful)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'Elena is late for the Geography Club.', answer: 'True', ev: 3,
    explain: 'Đúng. Elena gõ cửa khi buổi học vừa bắt đầu, nói "Sorry", và Alice nhắc phải luôn **đúng giờ** (on time) — nghĩa là Elena **đến muộn**.' },
  { type: 'tf', q: 'Alice is going to talk about natural wonders of the world.', answer: 'False', ev: 6,
    explain: 'Sai. Alice nói về một số **kỳ quan thiên nhiên** (natural wonders) **của Việt Nam**, không phải của thế giới.' },
  { type: 'gap', q: 'Alice: "But remember you must always be ____."', options: ['on time', 'late', 'quiet', 'happy'], answer: 'on time', ev: 3,
    explain: 'Quy tắc của câu lạc bộ: luôn phải **đúng giờ** (be on time).' },
  { type: 'gap', q: 'Alice: "Yeah! The ____ is wonderful."', options: ['scenery', 'weather', 'food', 'picture'], answer: 'scenery', ev: 17,
    explain: 'Alice khen Vịnh Hạ Long: **phong cảnh** (scenery) thật **tuyệt đẹp** (wonderful).' },
  { type: 'mc', q: 'Where is Ganh Da Dia?', options: ['In Dak Lak', 'In Ha Long Bay', 'In Sa Pa', 'On Tuan Chau Island'], answer: 'In Dak Lak', ev: 9,
    explain: 'Alice nói "It\'s **Ganh Da Dia** in **Dak Lak**" — Gành Đá Đĩa ở **Đắk Lắk**.' },
  { type: 'mc', q: 'What is Tuan Chau?', options: ['A large island in Ha Long Bay', 'A small village in Dak Lak', 'The name of the club', 'A mountain in Sa Pa'], answer: 'A large island in Ha Long Bay', ev: 18,
    explain: 'Trong ảnh Vịnh Hạ Long, Alice giới thiệu **Tuần Châu** là "a **large island**" — một **hòn đảo lớn**.' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "Ganh Da Dia looks amazing in the picture.", answer: "True", ev: 11,
    explain: "Đúng. Bạn ấy khen: \"**It looks amazing!**\" (Trông tuyệt quá!)." },
  { type: 'tf', q: "Picture 2 is Ha Long Bay.", answer: "True", ev: [12, 13],
    explain: "Đúng. Bạn ấy hỏi \"Is picture 2 Ha Long Bay?\" và được trả lời \"**Right**\"." },
  { type: 'tf', q: "Ha Long Bay has only one island.", answer: "False", ev: 15,
    explain: "Sai. Vịnh Hạ Long có **nhiều đảo** (many islands)." },
  { type: 'tf', q: "Tuan Chau is a small island.", answer: "False", ev: 18,
    explain: "Sai. Tuần Châu là một hòn đảo **lớn** (a large island)." },
  { type: 'gap', q: "Hello, welcome to our ____ Club.", options: ["Geography", "History", "Music", "Sports"], answer: "Geography", ev: 0,
    explain: "**Geography Club** = **câu lạc bộ Địa lý**." },
  { type: 'gap', q: "Today I'm going to talk about some natural ____ of Viet Nam.", options: ["wonders", "games", "songs", "clothes"], answer: "wonders", ev: 6,
    explain: "**Natural wonders** = **kỳ quan thiên nhiên**." },
  { type: 'gap', q: "It's Ganh Da Dia ____ Dak Lak.", options: ["in", "on", "at", "to"], answer: "in", ev: 9,
    explain: "Trước tên tỉnh, thành phố dùng giới từ **in**." },
  { type: 'gap', q: "Ha Long Bay has many ____.", options: ["islands", "deserts", "castles", "schools"], answer: "islands", ev: 15,
    explain: "**Islands** = **những hòn đảo**." },
  { type: 'mc', q: "Which club are they in?", options: ["The Geography Club.", "The Music Club.", "The English Club.", "The Art Club."], answer: "The Geography Club.", ev: 0,
    explain: "Các bạn đang ở **câu lạc bộ Địa lý** (Geography Club)." },
  { type: 'mc', q: "Which picture shows Ha Long Bay?", options: ["Picture 2.", "Picture 1.", "Picture 4.", "Picture 5."], answer: "Picture 2.", ev: 12,
    explain: "**Ảnh số 2** là vịnh Hạ Long." },
  { type: 'mc', q: "What is the scenery of Ha Long Bay like?", options: ["It is wonderful.", "It is boring.", "It is noisy.", "It is dangerous."], answer: "It is wonderful.", ev: 17,
    explain: "\"The **scenery** is **wonderful**\" = **Phong cảnh thật tuyệt vời**." },
  { type: 'mc', q: "What is the talk about today?", options: ["Natural wonders of Viet Nam.", "Big cities in the world.", "Animals in the sea.", "Food in Dak Lak."], answer: "Natural wonders of Viet Nam.", ev: 6,
    explain: "Hôm nay nói về **kỳ quan thiên nhiên của Việt Nam**." }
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
  let n = -1;
  return (
    <div className="flex flex-col gap-3 text-[18px] leading-8 text-slate-900" lang="en">
      {DIALOGUE.map((turn, ti) => {
        if (turn.stage) return <p key={ti} className="text-center italic text-slate-500" data-stage>{turn.stage}</p>;
        const sp = SPEAKER[turn.who], left = LEFT_SIDE.includes(turn.who);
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
          <h2 className="font-pixel text-2xl text-yellow-200">💬 Geography Club</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🌏 Thử thách CLB Địa lý</h2>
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
            <p className="mt-4 text-[17px]">{right === QS.length ? 'Xuất sắc! Em đã vượt qua thử thách của Câu lạc bộ Địa lý.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả hội thoại thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">GEOGRAPHY CLUB</h1>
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


