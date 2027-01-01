/* =====================================================================
   LOST IN HOI AN — Bài 11, Lớp 6 · Hỏi đường ở phố cổ Hội An (hội thoại Phong, Nick, Khang và cô gái)
   Phần 1: Intro canvas 320x180 (4 cảnh): phố cổ → chọn nơi gần hơn + đi lạc → làm theo lời chỉ đường trên bản đồ → Nhà cổ Tấn Ký.
     Giọng AI Kokoro, mỗi nhân vật một giọng: Phong bm_george · Nick bm_fable · Khang am_puck · Girl bf_emma; câu nói chung = trộn giọng.
     Tên tiếng Việt (Hoi An, Chua Cau, Tan Ky, Khang, Phong) được viết lại cách đọc khi tạo giọng (tools/viet.py).
   Phần 2: Game bài học "Bậc thầy chỉ đường" (Tailwind, 2 cột), nút Nghe cả bài.
   Ảnh: DEFAULT_ASSETS (4 khoá). Chưa có ảnh → canvas tự vẽ pixel art. Có ảnh → vẽ ảnh, giữ nét pixel (imageSmoothingEnabled = false).
   Âm thanh retro tự tạo bằng Web Audio. Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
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

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/stage.png') hoặc data URL. */
import IMG_STREET from './img/street.webp';   // Gemini 16/12
import IMG_TANKY from './img/tanky.webp';     // Gemini 16/12
import IMG_BOYS from './img/boys.png';        // Canva MAHd5DZA7Cg
import IMG_GIRL from './img/girl.png';        // Canva MAHd5BnKTTU
import IMG_MAP1 from './img/bando1.webp';    // mái ngói, lát đá: Canva MAHfY-jxlPM (1/1/2027)
import IMG_MAP2 from './img/bando2.webp';
/* Hai bản đồ nhìn từ trên vẽ sẵn; chưa tải xong thì vẽ bằng mã như cũ */
const MAPS = {};
if (typeof Image !== 'undefined') Object.entries({ lost: IMG_MAP1, ask: IMG_MAP2 }).forEach(([k, src]) => { const im = new Image(); im.onload = () => { MAPS[k] = im; }; im.src = src; });
const DEFAULT_ASSETS = {
  hoiAnBg: IMG_STREET,     // nền phố cổ Hội An (16:9)
  tanKyHouseBg: IMG_TANKY, // nền nhà cổ Tấn Ký (16:9)
  boysSprite: IMG_BOYS,    // nhóm bạn Phong, Nick, Khang — PNG tách nền
  girlPortrait: IMG_GIRL   // chân dung cô gái chỉ đường (vuông)
};
const ASSET_INFO = {
  hoiAnBg: { name: 'Nền phố cổ Hội An', hint: 'Ảnh ngang 16:9 (vd 320x180)' },
  tanKyHouseBg: { name: 'Nền nhà cổ Tấn Ký', hint: 'Ảnh ngang 16:9' },
  boysSprite: { name: 'Nhóm bạn Phong, Nick, Khang (tách nền)', hint: 'PNG nền trong suốt, ảnh vuông' },
  girlPortrait: { name: 'Chân dung cô gái chỉ đường', hint: 'Ảnh vuông' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-11';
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
const W = 320, H = 180, FLOOR = 132;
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
  g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h); g.imageSmoothingEnabled = false;
}
function contain(g, img, cx, by, maxW, maxH) {
  const r = Math.min(maxW / img.width, maxH / img.height), w = img.width * r, h = img.height * r;
  g.imageSmoothingEnabled = true; g.drawImage(img, Math.round(cx - w / 2), Math.round(by - h), Math.round(w), Math.round(h)); g.imageSmoothingEnabled = false;
}


/* ========================= TRANH PIXEL BÀI 11 ========================= */
const LANT_C = ['#e63946', '#ffb703', '#06d6a0', '#ff7aa2', '#c77dff', '#f77f00'];
/* Dây đèn lồng võng qua phố, đèn đung đưa nhẹ */
function lanternRow(p, t, y0, sag, phase = 0) {
  const { R, disc, g } = p;
  for (let x = 0; x < W; x += 2) R(x, Math.round(y0 + sag * Math.sin(Math.PI * x / W)), 2, 1, '#3b2614');
  for (let i = 0, x = 12; x < W; x += 26, i++) {
    const y = Math.round(y0 + sag * Math.sin(Math.PI * x / W)) + 1, sw = reduceMotion ? 0 : Math.round(Math.sin(t / 520 + i * 0.9 + phase) * 1.6), c = LANT_C[(i + phase) % LANT_C.length];
    R(x + sw, y, 1, 3, '#3b2614');
    g.globalAlpha = 0.16; disc(x + sw, y + 8, 8, 8, '#ffd84a'); g.globalAlpha = 1;
    disc(x + sw, y + 8, 4, 5, c); R(x - 3 + sw, y + 3, 7, 1, '#f4c430'); R(x - 3 + sw, y + 13, 7, 1, '#f4c430');
    R(x - 1 + sw, y + 6, 2, 4, mix(c, '#ffffff', 0.5)); R(x + sw, y + 14, 1, 3, '#f4c430');
  }
}
/* Mái ngói âm dương phủ rêu */
function roof(p, x, y, w, h) {
  const { R, P } = p;
  for (let r = 0; r < h; r++) R(x - r, y + r, w + r * 2, 1, r % 3 === 2 ? '#3f2a20' : '#6b3d2e');
  for (let i = 0; i < w * h / 6; i++) { const a = hash(x + i, y + i * 7), b = hash(i, x); P(x - h + Math.floor(a * (w + h * 2)), y + Math.floor(b * h), b > 0.5 ? '#5c7a3a' : '#7d9a4a'); }
  R(x - h - 1, y + h, w + h * 2 + 2, 2, '#2a1a12');
}
function drawHoiAnFallback(p, t) {
  const { R, P, disc, g } = p;
  p.sky(0, 72, '#f39c5a', '#ffe0a8');
  disc(258, 28, 13, 13, '#fff2c4'); g.globalAlpha = 0.25; disc(258, 28, 22, 22, '#ffe08a'); g.globalAlpha = 1;
  // dãy nhà vàng phố cổ
  const HOUSES = [[0, 58, 46], [64, 52, 40], [124, 60, 50], [192, 56, 42], [256, 64, 48]];
  HOUSES.forEach(([x, w, top], i) => {
    roof(p, x + 3, top - 10, w - 6, 9);
    R(x, top, w, 120 - top, '#e2b33c');
    g.fillStyle = p.dither('#e2b33c', '#c99a2e'); g.fillRect(x, 112 - 6, w, 8);
    for (let k = 0; k < 14; k++) P(x + Math.floor(hash(i, k) * w), top + Math.floor(hash(k, i) * (110 - top)), '#cf9f30');
    // cửa sổ gỗ + cửa ra vào
    const shut = i % 2 ? '#2f6b5a' : '#5a3220';
    R(x + 6, top + 8, 12, 12, shut); R(x + 11, top + 8, 1, 12, '#1d140c'); R(x + w - 18, top + 8, 12, 12, shut); R(x + w - 13, top + 8, 1, 12, '#1d140c');
    R(x + w / 2 - 8, 90, 16, 30, '#4a2a16'); R(x + w / 2 - 1, 90, 2, 30, '#2a170b'); R(x + w / 2 - 9, 88, 18, 2, '#2a170b');
    if (i % 2 === 0) { // hoa giấy hồng leo tường
      for (let k = 0; k < 26; k++) P(x + w - 10 + Math.floor(hash(k, i + 9) * 12), top + 2 + Math.floor(hash(i + 9, k) * 40), hash(k, k + i) > 0.4 ? '#ff4f9a' : '#d6266e');
      for (let k = 0; k < 8; k++) P(x + w - 9 + Math.floor(hash(k, 77) * 10), top + 4 + Math.floor(hash(77, k) * 36), '#3e7a32');
    }
  });
  // mặt đường đá
  R(0, 120, W, 60, '#c9a77a');
  for (let y = 122; y < H; y += 6) for (let x = (y / 6 % 2) * 6; x < W; x += 12) R(x, y, 10, 1, '#b48f62');
  R(0, 120, W, 2, '#8a6a44');
}
/* Ảnh Gemini: hạt nắng chiều bay nhẹ + ánh đèn lồng ấm phập phồng */
function streetFx(p, t) {
  const { g } = p; if (reduceMotion) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.06 + 0.04 * Math.sin(t / 700); g.fillStyle = '#ffb347'; g.fillRect(0, 0, W, 70);
  for (let i = 0; i < 14; i++) { const life = ((t / 5200) + i / 14) % 1; g.globalAlpha = 0.5 * Math.sin(life * Math.PI); g.fillStyle = '#fff1b8'; g.fillRect(hash(i, 9) * W + Math.sin(t / 900 + i) * 6, 110 - life * 90, 1.5, 1.5); }
  g.restore();
}
function hoiAn(p, t, imgs) {
  if (imgs.hoiAnBg) cover(p.g, imgs.hoiAnBg, 0, 0, W, H); else drawHoiAnFallback(p, t);
}

/* Nhóm bạn Phong (áo xanh dương), Nick (tóc vàng, áo xanh lá), Khang (áo cam, mũ) — chibi 16-bit */
function kid(p, x, by, o, t, walk, k) {
  const { R } = p, s = o.skin || '#f2c38a', bob = walk && !reduceMotion ? Math.round(Math.abs(Math.sin(t / 130 + k)) * -1) : 0, y = by - 36 + bob;
  R(x - 7, y + 15, 3, 10, '#7a4a2a'); R(x + 5, y + 15, 3, 10, '#7a4a2a');          // quai ba lô
  R(x + 6, y + 15, 5, 11, o.bag);                                                     // ba lô
  R(x - 6, y, 12, 12, s); R(x - 6, y - 1, 12, 4, o.hair); R(x - 7, y, 2, 6, o.hair); R(x + 5, y, 2, 5, o.hair);
  if (o.cap) { R(x - 7, y - 3, 14, 4, o.cap); R(x - 8, y + 1, 7, 2, o.cap); }
  R(x - 3, y + 6, 2, 2, '#1b1533'); R(x + 2, y + 6, 2, 2, '#1b1533'); R(x - 1, y + 9, 3, 1, '#b5523a');
  R(x - 6, y + 12, 12, 12, o.shirt); R(x - 6, y + 12, 12, 2, mix(o.shirt, '#ffffff', 0.3));
  R(x - 8, y + 13, 2, 8, o.shirt); R(x + 6, y + 13, 2, 8, o.shirt); R(x - 8, y + 21, 2, 2, s); R(x + 6, y + 21, 2, 2, s);
  R(x - 5, y + 24, 10, 5, '#2d3a64');
  const st = walk && !reduceMotion ? Math.round(Math.sin(t / 120 + k) * 2) : 0;
  R(x - 4, y + 29, 3, 6 + st, s); R(x + 1, y + 29, 3, 6 - st, s); R(x - 5, y + 34 + st, 4, 2, '#3b2614'); R(x + 1, y + 34 - st, 4, 2, '#3b2614');
}
const BOYS = [
  { name: 'NICK', hair: '#e8c35a', shirt: '#2fa86a', bag: '#c0392b', skin: '#f6d1a8' },
  { name: 'PHONG', hair: '#1b1533', shirt: '#2f6fd6', bag: '#f4a261' },
  { name: 'KHANG', hair: '#1b1533', shirt: '#f08a24', bag: '#6c5ce7', cap: '#d62828' }
];
function drawBoysFallback(p, cx, by, t, walk) {
  BOYS.forEach((o, k) => kid(p, cx - 24 + k * 24, by, o, t, walk, k));
  // tấm bản đồ giấy gấp Phong cầm
  const { R } = p, y = by - 18;
  R(cx - 8, y, 16, 10, '#fff7e0'); R(cx - 8, y, 16, 1, '#c9b48a'); R(cx, y, 1, 10, '#c9b48a');
  R(cx - 6, y + 3, 5, 1, '#2fa86a'); R(cx + 2, y + 6, 4, 1, '#e63946'); R(cx - 4, y + 6, 1, 3, '#2f6fd6');
}
function boys(p, imgs, cx, by, t, walk) {
  if (imgs.boysSprite) contain(p.g, imgs.boysSprite, cx, by + (reduceMotion ? 0 : Math.round(Math.sin(t / 420) * 0.6)), 100, 66); else drawBoysFallback(p, cx, by, t, walk);
}

/* Chân dung cô gái địa phương chỉ đường (khung 40x40 đơn vị) */
function drawGirlFallback(p, x, y, s, t) {
  const u = s / 40, Q = (a, b, w, h, c) => p.R(x + a * u, y + b * u, w * u + 0.5, h * u + 0.5, c);
  Q(0, 0, 40, 40, '#1d2b53'); for (let i = 0; i < 40; i += 4) Q(i, 0, 1, 40, '#22335f');
  Q(9, 6, 20, 30, '#1b1020');                               // tóc dài
  Q(11, 9, 16, 15, '#f2c9a0'); Q(11, 8, 16, 4, '#1b1020'); Q(10, 9, 3, 12, '#1b1020'); Q(25, 9, 3, 12, '#1b1020');
  const blink = !reduceMotion && t % 3200 < 140;
  Q(14, 15, 3, blink ? 1 : 3, '#1b1533'); Q(21, 15, 3, blink ? 1 : 3, '#1b1533');
  Q(13, 19, 2, 1, '#f49a9a'); Q(23, 19, 2, 1, '#f49a9a'); Q(17, 20, 4, 1, '#b5523a'); Q(18, 21, 2, 1, '#b5523a');
  Q(13, 24, 12, 3, '#f2c9a0');
  Q(8, 27, 22, 13, '#bde0fe'); Q(8, 27, 22, 2, '#d8ecff'); Q(17, 27, 4, 3, '#f2c9a0');
  const wag = reduceMotion ? 0 : Math.round(Math.sin(t / 260));
  Q(29, 18 + wag, 4, 12, '#bde0fe'); Q(30, 12 + wag, 3, 7, '#f2c9a0'); Q(31, 8 + wag, 2, 5, '#f2c9a0');   // tay giơ lên chỉ đường
}
function girlPortrait(p, imgs, x, y, s, t) {
  p.R(x - 3, y - 3, s + 6, s + 6, '#ffe27a'); p.R(x - 1, y - 1, s + 2, s + 2, '#1b1533');
  if (imgs.girlPortrait) { p.g.save(); p.g.beginPath(); p.g.rect(x, y, s, s); p.g.clip(); cover(p.g, imgs.girlPortrait, x, y, s, s); p.g.restore(); }
  else drawGirlFallback(p, x, y, s, t);
}

/* Nhà cổ Tấn Ký: mặt tiền gỗ, đèn lồng đỏ, chậu hoa giấy */
function drawTanKyFallback(p, t) {
  const { R, P, disc, g } = p;
  p.sky(0, 60, '#f7b267', '#ffe8b8');
  roof(p, 30, 14, 260, 12);
  R(18, 26, 284, 6, '#3a2012');                               // xà ngang
  R(24, 32, 272, 28, '#5a3220');                              // tầng trên: lan can gỗ
  for (let x = 30; x < 292; x += 8) R(x, 40, 3, 18, '#3a2012');
  R(24, 38, 272, 2, '#2a170b'); R(24, 58, 272, 3, '#2a170b');
  roof(p, 40, 61, 240, 8);
  R(26, 72, 268, 54, '#4a2a16');                              // tầng dưới
  for (let i = 0; i < 6; i++) {                               // 6 cánh cửa gỗ chạm khắc
    const x = 42 + i * 40;
    R(x, 76, 34, 50, '#6b3b1f'); R(x + 2, 78, 30, 20, '#7d4a26'); R(x + 2, 100, 30, 24, '#7d4a26');
    R(x + 8, 82, 18, 12, '#5a3018'); disc(x + 17, 88, 4, 4, '#8c5a2e'); R(x + 16, 104, 2, 16, '#5a3018'); R(x + 10, 111, 14, 2, '#5a3018');
  }
  R(26, 126, 268, 4, '#2a170b'); R(0, 130, W, 50, '#c9a77a');
  for (let y = 132; y < H; y += 6) for (let x = (y / 6 % 2) * 6; x < W; x += 12) R(x, y, 10, 1, '#b48f62');
  // chậu hoa giấy hai bên
  [[10, 130], [296, 130]].forEach(([cx, by], j) => {
    R(cx - 8, by - 10, 16, 10, '#b5523a'); R(cx - 9, by - 11, 18, 2, '#8c3a26');
    for (let k = 0; k < 60; k++) { const a = hash(k, j + 3) * Math.PI * 2, r = hash(j + 3, k) * 12; P(cx + Math.cos(a) * r, by - 22 + Math.sin(a) * r * 0.9, hash(k, k + j) > 0.35 ? (k % 3 ? '#ff4f9a' : '#d6266e') : '#3e7a32'); }
  });
  // đèn lồng đỏ dưới hiên
  [60, 120, 200, 260].forEach((x, i) => {
    const sw = reduceMotion ? 0 : Math.round(Math.sin(t / 480 + i) * 1.4);
    R(x, 69, 1, 4, '#2a170b'); g.globalAlpha = 0.2; disc(x + sw, 80, 9, 9, '#ffd84a'); g.globalAlpha = 1;
    disc(x + sw, 80, 5, 6, '#d62828'); R(x - 4 + sw, 74, 9, 1, '#f4c430'); R(x - 4 + sw, 86, 9, 1, '#f4c430'); R(x - 1 + sw, 77, 2, 5, '#ff8a80'); R(x + sw, 87, 1, 4, '#f4c430');
  });
}
function tanKy(p, t, imgs) {
  if (!imgs.tanKyHouseBg) return drawTanKyFallback(p, t);
  cover(p.g, imgs.tanKyHouseBg, 0, 0, W, H);
  if (reduceMotion) return;                       // 4 đèn lồng đỏ trong ảnh Gemini toả sáng phập phồng
  const { g } = p; g.save(); g.globalCompositeOperation = 'lighter';
  [[88, 95], [138, 95], [182, 95], [232, 95]].forEach(([x, y], i) => {
    const r = 12 + Math.sin(t / 500 + i * 1.7) * 2, gr = g.createRadialGradient(x, y, 1, x, y, r);
    gr.addColorStop(0, 'rgba(255,170,90,.45)'); gr.addColorStop(1, 'rgba(255,120,60,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  });
  g.restore();
}
/* Ánh sáng toả ra (cảnh kết) */
function glow(p, t, cx, cy) {
  const { g } = p;
  if (!reduceMotion) {
    g.save(); g.globalAlpha = 0.16; g.fillStyle = '#fff2a8'; g.translate(cx, cy); g.rotate(t / 4000);
    for (let i = 0; i < 10; i++) { g.rotate(Math.PI / 5); g.fillRect(-4, 0, 8, 200); }
    g.restore();
  }
  for (let i = 0; i < 16; i++) { const life = ((t / 1800) + i / 16) % 1; g.globalAlpha = 1 - life; p.R(10 + hash(i, 4) * 300, 150 - life * 120, 2, 2, i % 2 ? '#ffe27a' : '#ffffff'); }
  g.globalAlpha = 1;
}

/* ---------- Bản đồ nhìn từ trên (top-down) ---------- */
function roofBlock(p, x, y, w, h, i) {
  const { R } = p, c = ['#c0632f', '#b4552a', '#d07a3a'][i % 3];
  R(x, y, w, h, '#7a3a1a'); R(x + 1, y + 1, w - 2, h - 2, c);
  for (let yy = y + 3; yy < y + h - 1; yy += 3) R(x + 1, yy, w - 2, 1, mix(c, '#000000', 0.25));
  if (i % 4 === 1) for (let k = 0; k < 6; k++) R(x + 2 + hash(k, i) * (w - 5), y + 2 + hash(i, k) * (h - 5), 2, 2, '#6f8f3a');
}
const ROAD = '#dcc49a', ROAD_E = '#b89c74';
function road(p, x, y, w, h) { p.R(x, y, w, h, ROAD); for (let i = 0; i < w * h / 40; i++) p.P(x + hash(i, x) * w, y + hash(y, i) * h, ROAD_E); }
/* Cảnh 2: đường lớn có vạch qua đường, rẽ trái vào ngõ cụt */
function drawLostMap(p) {
  const { R } = p;
  if (MAPS.lost) { p.g.imageSmoothingEnabled = true; p.g.drawImage(MAPS.lost, 0, 0, W, H); p.g.imageSmoothingEnabled = false; return; }
  R(0, 0, W, H, '#5f8f3e');
  [[0, 0, 140, 38], [184, 0, 136, 38], [0, 100, 140, 80], [184, 100, 136, 80], [0, 58, 40, 12], [184, 38, 136, 30]].forEach((b, i) => roofBlock(p, ...b, i));
  road(p, 0, 70, W, 26); R(0, 70, W, 1, ROAD_E); R(0, 95, W, 1, ROAD_E);
  for (let x = 4; x < W; x += 16) R(x, 82, 8, 2, '#ffffff');           // vạch giữa đường
  for (let y = 72; y < 95; y += 4) R(152, y, 16, 2, '#ffffff');         // vạch qua đường
  road(p, 152, 96, 16, 84); road(p, 152, 38, 16, 32); road(p, 48, 42, 120, 16);
  R(40, 38, 8, 24, '#8c3a26'); for (let y = 39; y < 62; y += 3) R(40, y, 8, 1, '#5a2414');   // tường ngõ cụt
}
const LOST_PATH = [[160, 168], [160, 50], [62, 50]];
/* Cảnh 3: đường thẳng, 2 ngã rẽ trái, rẽ phải tới nhà Tấn Ký */
function drawAskMap(p, t) {
  const { R, disc } = p;
  if (MAPS.ask) {
    p.g.imageSmoothingEnabled = true; p.g.drawImage(MAPS.ask, 0, 0, 236, H); p.g.imageSmoothingEnabled = false;
    // nhà Tấn Ký ở cuối đường: viền vàng nhấp nháy, hai đèn lồng
    const a = reduceMotion ? 0.5 : 0.35 + Math.sin(t / 350) * 0.25; p.g.globalAlpha = a; R(57, 0, 38, 1, '#ffe27a'); R(57, 0, 1, 24, '#ffe27a'); R(94, 0, 1, 24, '#ffe27a'); R(57, 23, 38, 1, '#ffe27a'); p.g.globalAlpha = 1;
    [64, 88].forEach((x, i) => { const sw = reduceMotion ? 0 : Math.sin(t / 400 + i) * 0.5; disc(x + sw, 27, 2, 2.5, '#d62828'); R(x + sw, 24, 0.5, 1, '#3a1c0e'); R(x - 0.5 + sw, 30, 1, 1.5, '#ffd873'); });
    R(236, 0, 84, H, '#101827'); return;
  }
  R(0, 0, 236, H, '#5f8f3e');
  [[0, 0, 68, 52], [84, 0, 96, 52], [0, 68, 180, 44], [0, 128, 180, 52], [204, 0, 32, 180]].forEach((b, i) => roofBlock(p, ...b, i + 2));
  road(p, 180, 0, 16, H); road(p, 10, 52, 170, 16); road(p, 10, 112, 170, 16); road(p, 68, 22, 16, 30);
  R(196, 0, 8, H, '#6f9f4a');
  // nhà Tấn Ký ở cuối đường
  R(60, 4, 32, 18, '#4a2a16'); R(58, 2, 36, 4, '#6b3d2e'); R(66, 10, 8, 12, '#7d4a26'); R(78, 10, 8, 12, '#7d4a26');
  const sw = reduceMotion ? 0 : Math.round(Math.sin(t / 400));
  disc(62 + sw, 12, 2, 3, '#d62828'); disc(90 + sw, 12, 2, 3, '#d62828');
  R(236, 0, 84, H, '#101827');
}
const ASK_PTS = [[188, 168], [188, 60], [76, 60], [76, 28]];
/* Nhóm 3 bạn nhìn từ trên */
function groupTop(p, x, y, t, moving) {
  const { R, disc } = p, b = moving && !reduceMotion ? Math.round(Math.sin(t / 90)) : 0;
  [[-5, 2, BOYS[0]], [0, -3, BOYS[1]], [5, 2, BOYS[2]]].forEach(([dx, dy, o]) => {
    R(x + dx - 3, y + dy - 1 + b, 6, 5, o.shirt); disc(x + dx, y + dy - 2 + b, 2, 2, o.cap || o.hair);
  });
  p.g.globalAlpha = 0.25; disc(x, y + 6, 7, 2, '#000000'); p.g.globalAlpha = 1;
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  title: { who: 'Phong', v: 'v1', en: "Wow! We're in [Hoi An]. I'm so [excited].", vi: 'Ồ! Chúng ta đến [Hội An] rồi. Mình [hào hứng] quá.' },
  where: { who: 'Nick', v: 'v2', en: "Me too. It's so beautiful. Where shall we go first?", vi: 'Mình cũng vậy. Đẹp quá. Chúng ta đi đâu trước nhỉ?' },
  chuaCau: { who: 'Khang', v: 'v3', en: "Let's go to [Chua Cau].", vi: 'Đi [Chùa Cầu] đi.' },
  pick: { who: 'Chọn nơi gần hơn', en: 'Which place is [nearer]? Tap a button!', vi: 'Nơi nào [gần hơn]? Bấm chọn nhé!' },
  nearer: { who: 'Phong', v: 'v4', en: 'Well, but [Tan Ky House] is [nearer]. Shall we go there first?', vi: 'Ừ, nhưng [Nhà cổ Tấn Ký] [gần hơn]. Mình đến đó trước nhé?' },
  sure: { who: 'Nick & Khang', v: 'v5', en: 'OK, sure.', vi: 'Ừ, được thôi.' },
  route: { who: 'Phong', v: 'v6', en: 'First, [cross the road], and then [turn left].', vi: 'Đầu tiên, [băng qua đường], rồi [rẽ trái].' },
  go: { who: 'Nick', v: 'v7', en: "Fine, let's go.", vi: 'Được, đi thôi.' },
  wait: { who: 'Phong', v: 'v8', en: 'Wait.', vi: 'Khoan đã.' },
  up: { who: 'Khang', v: 'v9', en: "What's up, Phong?", vi: 'Có chuyện gì vậy Phong?' },
  lost: { who: 'Phong', v: 'v10', en: "I think we're [lost].", vi: 'Mình nghĩ chúng ta [bị lạc] rồi.' },
  girl: { who: 'Nick', v: 'v11', en: "Look, there's a girl. Let's ask her.", vi: 'Nhìn kìa, có một bạn gái. Hỏi bạn ấy đi.' },
  ask: { who: 'Phong', v: 'v12', en: '[Excuse me]? Can you tell us the way to [Tan Ky House]?', vi: '[Xin lỗi] bạn ơi? Bạn chỉ giúp đường đến [Nhà cổ Tấn Ký] được không?' },
  way: { who: 'Girl · Cô gái', v: 'v13', en: 'Sure. [Go straight]. Take the [second turning on the left], and then [turn right].', vi: 'Được chứ. [Đi thẳng]. Rẽ vào [ngã rẽ thứ hai bên trái], rồi [rẽ phải].' },
  g1: { who: 'Girl · Cô gái', v: 'g1', en: '[Go straight].', vi: '[Đi thẳng].' },
  g2: { who: 'Girl · Cô gái', v: 'g2', en: 'Take the [second turning on the left],', vi: 'Rẽ vào [ngã rẽ thứ hai bên trái],' },
  g3: { who: 'Girl · Cô gái', v: 'g3', en: 'and then [turn right].', vi: 'rồi [rẽ phải].' },
  wrongStep: { who: 'Girl · Cô gái', v: 'v13', en: 'Not this way! Listen again: [Go straight]. Take the [second turning on the left], and then [turn right].',
    vi: 'Chưa đúng đường! Nghe lại nhé: [Đi thẳng]. Rẽ vào [ngã rẽ thứ hai bên trái], rồi [rẽ phải].' },
  thanks: { who: 'Phong, Nick & Khang', v: 'v14', en: 'Thank you.', vi: 'Cảm ơn bạn.' }
};
const STEPS = [
  { k: 'straight', label: '⬆ GO STRAIGHT', sub: 'g1' },
  { k: 'second', label: '⬅ 2ND TURNING ON THE LEFT', sub: 'g2' },
  { k: 'right', label: '➡ TURN RIGHT', sub: 'g3' }
];
const STEP_VIEW = ['right', 'straight', 'second'];   // xếp nút xáo trộn để học sinh phải nghe và nhớ thứ tự
const CARD_WORDS = [
  { en: 'cross the road', vi: 'băng qua đường' }, { en: 'go straight', vi: 'đi thẳng' },
  { en: 'second turning on the left', vi: 'ngã rẽ thứ hai bên trái' }, { en: 'turn right', vi: 'rẽ phải' }
];
const plainText = s => s.replace(/[[\]]/g, '');
const pct = (x, y) => ({ left: x / W * 100 + '%', top: y / H * 100 + '%' });

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null);
  const G = useRef({ scene: 'title', phase: 'choose', pos: [160, 168], walk: null, shake: 0, arriveT: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.title);
  const [phase, setPhase] = useState('choose');     // cảnh 2: choose → walk → lost
  const [leg, setLeg] = useState(-1);               // đoạn đường đang đi (cảnh 2: 0 qua đường, 1 rẽ trái)
  const [step, setStep] = useState(0);              // cảnh 3: số bước đã đúng
  const [moving, setMoving] = useState(false);
  const [wrongK, setWrongK] = useState('');

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const timers = useRef([]);
  const later = (ms, fn) => { timers.current.push(setTimeout(fn, ms)); };
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const say = useCallback(s => { if (Nghe.cho(() => say(s))) return; Nghe.moi(started, () => say(s)); setSub(s); if (started.current && s.v) Sound.voice(s.v, plainText(s.en)); }, []);
  const chain = (list, done) => Nghe.chain(list, say, done, id => timers.current.push(id), started, () => { clearLater(); chain(list, done); });   // câu trước đọc hết mới sang câu sau
  const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); clearLater(); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []);
  const walkTo = (pts, onLeg, done) => { G.current.walk = { pts, i: 0, onLeg, done }; setMoving(true); };

  useEffect(() => {
    const g = G.current;
    clearLater();
    if (scene === 'title') say(SUBS.title);
    if (scene === 'lost') { g.phase = 'choose'; g.walk = null; g.pos = LOST_PATH[0].slice(); setPhase('choose'); setLeg(-1); chain([SUBS.where, SUBS.chuaCau, SUBS.pick]); }
    if (scene === 'ask') { g.walk = null; g.pos = ASK_PTS[0].slice(); g.arriveT = 0; setStep(0); setWrongK(''); setMoving(false); chain([SUBS.ask, SUBS.way]); }
    if (scene === 'finish') { say(SUBS.thanks); saveProgress({ story: 1 }); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, stepT = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(2, 0, 0, 2, 0, 0);   // canvas vẽ gấp đôi (640x360) cho ảnh Gemini nét hơn
      ctx.imageSmoothingEnabled = false;
      // ---- Cập nhật: đi bộ theo đường ----
      if (g.walk) {
        const w = g.walk, [tx, ty] = w.pts[w.i], dx = tx - g.pos[0], dy = ty - g.pos[1], d = Math.hypot(dx, dy), v = 0.045 * dt;
        stepT += dt; if (stepT > 260) { stepT = 0; Sound.play('step'); }
        if (d <= v) {
          g.pos = [tx, ty]; w.i += 1;
          if (w.i >= w.pts.length) { g.walk = null; setMoving(false); w.done && w.done(); }
          else w.onLeg && w.onLeg(w.i);
        } else g.pos = [g.pos[0] + dx / d * v, g.pos[1] + dy / d * v];
      }
      // ---- Vẽ ----
      const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
      if (g.scene === 'title') {
        hoiAn(p, now, I); if (!I.hoiAnBg) { lanternRow(p, now, 2, 14); lanternRow(p, now, 30, 10, 3); } else streetFx(p, now);
        boys(p, I, 160, 166, now, false);
      } else if (g.scene === 'lost') {
        if (g.phase === 'choose') {
          hoiAn(p, now, I); if (!I.hoiAnBg) lanternRow(p, now, 2, 14); else streetFx(p, now);
          ctx.fillStyle = 'rgba(15,10,30,.35)'; ctx.fillRect(0, 0, W, H);
          // cột biển chỉ đường
          p.R(158 + sh, 70, 4, 96, '#4a2a16');
          p.R(96 + sh, 74, 62, 14, '#7d4a26'); p.R(90 + sh, 77, 6, 8, '#7d4a26'); p.R(162 + sh, 94, 70, 14, '#7d4a26'); p.R(232 + sh, 97, 6, 8, '#7d4a26');
          boys(p, I, 160, 170, now, false);
        } else {
          drawLostMap(p);
          if (g.phase === 'lost') { p.R(30, 30, 18, 40, 'rgba(255,60,60,.25)'); }
          groupTop(p, g.pos[0] + sh, g.pos[1], now, !!g.walk);
        }
      } else if (g.scene === 'ask') {
        drawAskMap(p, now);
        // dấu chân dẫn đường đã đi
        groupTop(p, g.pos[0] + sh, g.pos[1], now, !!g.walk);
        girlPortrait(p, I, 248, 34, 64, now);
        if (g.arriveT) for (let i = 0; i < 10; i++) { const life = (((now - g.arriveT) / 1200) + i / 10) % 1; ctx.globalAlpha = 1 - life; p.R(60 + hash(i, 3) * 34, 30 - life * 24, 2, 2, '#ffe27a'); ctx.globalAlpha = 1; }
      } else if (g.scene === 'finish') {
        tanKy(p, now, I); glow(p, now, 160, 90);
        boys(p, I, 160, 172, now, false);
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
  }, []);

  const touch = () => { started.current = true; Sound.unlock(); };
  // ---- Cảnh 2: chọn nơi gần hơn rồi đi theo lời Phong ----
  const pickPlace = k => {
    touch(); const g = G.current; if (g.phase !== 'choose') return;
    clearLater();
    if (k === 'chuacau') { g.shake = performance.now(); Sound.play('wrong'); say(SUBS.nearer); return; }
    Sound.play('correct'); g.phase = 'walk'; setPhase('walk');
    chain([SUBS.nearer, SUBS.sure], () => {
      say(SUBS.route); setLeg(0);
      later((DUR.v6 || 2500) + 300, () => say(SUBS.go));
      walkTo(LOST_PATH.slice(1), i => setLeg(i), () => {
        g.phase = 'lost'; setPhase('lost'); setLeg(-1); Sound.play('lost');
        chain([SUBS.wait, SUBS.up, SUBS.lost, SUBS.girl]);
      });
    });
  };
  // ---- Cảnh 3: bấm đúng thứ tự chỉ đường ----
  const doStep = k => {
    touch(); const g = G.current; if (g.walk || step >= 3) return;
    if (k !== STEPS[step].k) { clearLater(); g.shake = performance.now(); setWrongK(k); Sound.play('wrong'); say(SUBS.wrongStep); return; }
    clearLater(); setWrongK(''); Sound.play('click'); say(SUBS[STEPS[step].sub]);
    const n = step;
    walkTo([ASK_PTS[n + 1]], null, () => {
      setStep(n + 1);
      if (n === 2) { g.arriveT = performance.now(); Sound.play('done'); later(900, () => say(SUBS.thanks)); }
    });
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none whitespace-nowrap';
  const mapTag = (on, done) => `absolute font-pixel px-1 border-2 pointer-events-none whitespace-nowrap leading-none ${on ? 'bg-yellow-300 text-amber-950 border-black animate-pulse' : done ? 'bg-emerald-300 text-emerald-950 border-black' : 'bg-black/60 text-white border-transparent'}`;
  const arrived = step >= 3;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * 2} height={H * 2} data-scene={scene} data-phase={phase} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: nhóm bạn đi tham quan phố cổ Hội An" />
        {scene === 'title' && <div className="absolute inset-x-[14%] top-[22%] h-[30%] bg-black/45 pointer-events-none" />}
        {scene === 'title' && <p className="absolute inset-x-0 top-[25%] text-center font-pixel text-yellow-300 drop-shadow-[3px_3px_0_#000] pointer-events-none leading-none" style={{ fontSize: 'min(9vw, 66px)' }}>LOST IN HOI AN</p>}
        {scene === 'title' && <p className="absolute inset-x-0 top-[44%] text-center font-pixel text-white drop-shadow-[2px_2px_0_#000] pointer-events-none leading-none" style={{ fontSize: 'min(3.4vw, 24px)' }}>Lạc đường ở phố cổ Hội An</p>}
        {scene === 'title' && <p className={`${tag} left-1/2 -translate-x-1/2 bottom-[2%]`} style={{ fontSize: 'min(2.8vw, 18px)' }}>NICK · PHONG · KHANG</p>}
        {scene === 'lost' && phase === 'choose' && <>
          <p className="absolute font-pixel text-white leading-none pointer-events-none" style={{ ...pct(100, 76), fontSize: 'min(2.8vw, 19px)' }}>◀ CHUA CAU</p>
          <p className="absolute font-pixel text-yellow-200 leading-none pointer-events-none" style={{ ...pct(166, 96), fontSize: 'min(2.8vw, 19px)' }}>TAN KY HOUSE ▶</p>
          <p className={`${tag} left-[2%] top-[3%]`} style={{ fontSize: 'min(3vw, 20px)' }}>WHICH IS NEARER?</p>
        </>}
        {scene === 'lost' && phase !== 'choose' && <>
          <p className={mapTag(leg === 0, leg > 0 || phase === 'lost')} data-leg="cross" style={{ ...pct(172, 100), fontSize: 'min(2.6vw, 18px)' }}>1. CROSS THE ROAD</p>
          <p className={mapTag(leg === 1, phase === 'lost')} data-leg="left" style={{ ...pct(74, 26), fontSize: 'min(2.6vw, 18px)' }}>2. TURN LEFT ⬅</p>
          <p className={`${tag} right-[2%] top-[3%]`} style={{ fontSize: 'min(2.6vw, 18px)' }}>MAP</p>
        </>}
        {scene === 'lost' && phase === 'lost' && <p className="absolute left-[3%] top-[66%] font-pixel text-white bg-rose-700 border-4 border-black px-3 pointer-events-none whitespace-nowrap shadow-[4px_4px_0_#000]" data-lostsign style={{ fontSize: 'min(5vw, 38px)' }}>❓ WE'RE LOST!</p>}
        {scene === 'ask' && <>
          <p className={mapTag(false, step >= 2)} style={{ ...pct(118, 114), fontSize: 'min(2.4vw, 16px)' }}>1ST LEFT</p>
          <p className={mapTag(step === 1, step >= 2)} style={{ ...pct(118, 54), fontSize: 'min(2.4vw, 16px)' }}>2ND LEFT</p>
          <p className="absolute font-pixel text-amber-950 bg-yellow-300 border-2 border-black px-1 leading-none pointer-events-none whitespace-nowrap" style={{ ...pct(96, 6), fontSize: 'min(2.4vw, 16px)' }}>🏮 TAN KY HOUSE</p>
          <p className={`${tag} text-center`} style={{ ...pct(248, 104), width: 64 / W * 100 + '%', fontSize: 'min(2.6vw, 18px)' }}>GIRL</p>
          <ol className="absolute font-pixel text-white leading-tight pointer-events-none" data-steps style={{ ...pct(242, 120), fontSize: 'min(2.2vw, 15px)' }}>
            {STEPS.map((s, i) => <li key={s.k} className={i < step ? 'text-emerald-300' : 'text-slate-500'}>{i < step ? '✓' : '·'} {i + 1}. {i < step ? s.label.slice(2) : '?'}</li>)}
          </ol>
          {arrived && <p className="absolute left-[4%] top-[40%] font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none" data-arrived style={{ fontSize: 'min(4.6vw, 34px)' }}>ARRIVED! 🏮</p>}
        </>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[4%] top-[3%] flex flex-col items-center text-center pointer-events-none font-pixel leading-none" data-card>
            <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(5vw, 38px)' }}>TAN KY HOUSE ✨</p>
            <ul className="mt-[1%] grid grid-cols-2 gap-x-[4%] gap-y-1 bg-black/70 px-3 py-1" style={{ fontSize: 'min(2.8vw, 20px)' }}>
              {CARD_WORDS.map(w => <li key={w.en}><b className="text-white underline decoration-yellow-300 decoration-2 underline-offset-4" lang="en">{w.en}</b> <b className="text-yellow-200 underline decoration-yellow-300/70 decoration-2 underline-offset-4">{w.vi}</b></li>)}
            </ul>
          </div>)}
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
          {scene === 'title' && <button className={gold} onClick={click(() => go('lost'))}>🏮 EXPLORE HOI AN</button>}
          {scene === 'lost' && phase === 'choose' && <>
            <button className={plain} data-place="chuacau" onClick={() => pickPlace('chuacau')}>🌉 CHUA CAU</button>
            <button className={plain} data-place="tanky" onClick={() => pickPlace('tanky')}>🏮 TAN KY HOUSE (Nearer)</button>
          </>}
          {scene === 'lost' && phase === 'lost' && <button className={gold} onClick={click(() => go('ask'))}>🙋 ASK THE GIRL</button>}
          {scene === 'ask' && !arrived && STEP_VIEW.map(k => { const s = STEPS.find(x => x.k === k), i = STEPS.indexOf(s), ok = i < step; return (
            <button key={k} type="button" data-step={k} disabled={moving || ok} onClick={() => doStep(k)}
              className={`${plain} text-xl ${ok ? 'opacity-50' : ''} ${wrongK === k ? 'ring-4 ring-rose-400' : ''}`}>{ok ? '✓ ' : ''}{s.label}</button>); })}
          {scene === 'ask' && arrived && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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


/* ========================= PHẦN 2: BẬC THẦY CHỈ ĐƯỜNG ========================= */
// Nguyên văn hội thoại; mỗi lượt lời tách câu. Chỉ số câu đếm liên tục s0..s22 (bằng chứng + đọc cả bài).
const DIALOGUE = [
  { who: 'Phong', s: ['Wow!', "We're in Hoi An.", "I'm so excited."] },
  { who: 'Nick', s: ['Me too.', "It's so beautiful.", 'Where shall we go first?'] },
  { who: 'Khang', s: ["Let's go to Chua Cau."] },
  { who: 'Phong', s: ['Well, but Tan Ky House is nearer.', 'Shall we go there first?'] },
  { who: 'Nick & Khang', s: ['OK, sure.'] },
  { who: 'Phong', s: ['First, cross the road, and then turn left.'] },
  { who: 'Nick', s: ["Fine, let's go."] },
  { who: 'Phong', s: ['Wait.'] },
  { who: 'Khang', s: ["What's up, Phong?"] },
  { who: 'Phong', s: ["I think we're lost."] },
  { who: 'Nick', s: ["Look, there's a girl.", "Let's ask her."] },
  { who: 'Phong', s: ['Excuse me?', 'Can you tell us the way to Tan Ky House?'] },
  { who: 'Girl', s: ['Sure.', 'Go straight.', 'Take the second turning on the left, and then turn right.'] },
  { who: 'Phong, Nick & Khang', s: ['Thank you.'] }
];
const LEFT_SIDE = ['Phong', 'Girl'];
const SPEAKER = {
  Phong: { vi: 'Phong', tag: 'P', bub: 'bg-sky-50', av: 'bg-sky-300 text-sky-950', name: 'text-sky-700' },
  Nick: { vi: 'Nick', tag: 'N', bub: 'bg-emerald-50', av: 'bg-emerald-300 text-emerald-950', name: 'text-emerald-700' },
  Khang: { vi: 'Khang', tag: 'K', bub: 'bg-orange-50', av: 'bg-orange-300 text-orange-950', name: 'text-orange-700' },
  Girl: { vi: 'Cô gái', tag: 'G', bub: 'bg-rose-50', av: 'bg-rose-300 text-rose-950', name: 'text-rose-700' },
  'Nick & Khang': { vi: 'Nick và Khang', tag: 'NK', bub: 'bg-violet-50', av: 'bg-violet-300 text-violet-950', name: 'text-violet-700' },
  'Phong, Nick & Khang': { vi: 'Cả ba bạn', tag: '3', bub: 'bg-slate-100', av: 'bg-slate-300 text-slate-950', name: 'text-slate-700' }
};
const VOCAB = DECK ? DECK.vocab : {
  'excited': { type: 'adj.', vi: 'hào hứng, phấn khích' },
  'nearer': { type: 'adj.', vi: 'gần hơn (so sánh hơn của near)' },
  'cross the road': { type: 'v. phr.', vi: 'băng qua đường' },
  'turn left': { type: 'v. phr.', vi: 'rẽ trái' },
  'lost': { type: 'adj.', vi: 'bị lạc (đường)' },
  'excuse me': { type: 'phr.', vi: 'xin lỗi, làm ơn cho hỏi (câu mở đầu lịch sự khi hỏi người lạ)' },
  'go straight': { type: 'v. phr.', vi: 'đi thẳng' },
  'second turning on the left': { type: 'n. phr.', vi: 'ngã rẽ thứ hai bên trái' },
  'turn right': { type: 'v. phr.', vi: 'rẽ phải' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(second turning on the left|cross the road|go straight|turn left|turn right|excuse me|excited|nearer|lost)\b/gi;
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'Khang wants to go to Tan Ky House first.', answer: 'False', ev: 6,
    explain: 'Sai. Khang nói "Let\'s go to **Chua Cau**" — Khang muốn đi **Chùa Cầu** trước. Người đề nghị đến Nhà cổ Tấn Ký là Phong.' },
  { type: 'tf', q: 'Tan Ky House is nearer than Chua Cau.', answer: 'True', ev: 7,
    explain: 'Đúng. Phong nói "Tan Ky House is **nearer**" — Nhà cổ Tấn Ký **gần hơn**, nên cả nhóm đến đó trước.' },
  { type: 'gap', q: 'Phong: "First, ____, and then turn left."', options: ['cross the road', 'go straight', 'turn right', 'ask her'], answer: 'cross the road', ev: 10,
    explain: 'Phong chỉ đường: đầu tiên **băng qua đường** (cross the road), rồi **rẽ trái** (turn left).' },
  { type: 'gap', q: 'Girl: "Take the ____ turning on the left, and then turn right."', options: ['second', 'first', 'third', 'next'], answer: 'second', ev: 21,
    explain: 'Cô gái nói "Take the **second** turning on the left" — rẽ vào **ngã rẽ thứ hai** bên trái, không phải ngã rẽ đầu tiên.' },
  { type: 'mc', q: 'Why do the boys ask the girl?', options: ['Because they are lost.', 'Because they are hungry.', 'Because she is their friend.', 'Because they want to go to Chua Cau.'], answer: 'Because they are lost.', ev: 14,
    explain: 'Phong nói "I think we\'re **lost**" — các bạn **bị lạc**, nên Nick rủ hỏi đường cô gái.' },
  { type: 'mc', q: 'What is the LAST direction the girl gives?', options: ['Turn right.', 'Turn left.', 'Go straight.', 'Cross the road.'], answer: 'Turn right.', ev: 21,
    explain: 'Thứ tự chỉ đường: **đi thẳng** → **ngã rẽ thứ hai bên trái** → cuối cùng **rẽ phải** (turn right).' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "The friends are in Hoi An.", answer: "True", ev: 1,
    explain: "Đúng. Một bạn nói: \"**We're in Hoi An**\" (Chúng ta đang ở Hội An)." },
  { type: 'tf', q: "They think Hoi An is very beautiful.", answer: "True", ev: 4,
    explain: "Đúng. Bạn ấy khen: \"**It's so beautiful**\" (Đẹp quá!)." },
  { type: 'tf', q: "The friends decide to go to Chua Cau first.", answer: "False", ev: [7, 8, 9],
    explain: "Sai. Các bạn quyết định đến **nhà cổ Tấn Ký** trước vì nơi đó **gần hơn** (nearer)." },
  { type: 'tf', q: "They ask a boy the way to Tan Ky House.", answer: "False", ev: [15, 16],
    explain: "Sai. Các bạn hỏi đường **một cô gái** (a girl)." },
  { type: 'gap', q: "We're in Hoi An. I'm so ____.", options: ["excited", "tired", "hungry", "sad"], answer: "excited", ev: 2,
    explain: "**Excited** = **háo hức, phấn khích**." },
  { type: 'gap', q: "Can you tell us the ____ to Tan Ky House?", options: ["way", "time", "name", "price"], answer: "way", ev: 18,
    explain: "**Tell us the way to** … = **chỉ đường cho chúng tôi đến** …" },
  { type: 'gap', q: "Let's go to Chua Cau. - Well, but Tan Ky House is ____.", options: ["nearer", "older", "bigger", "newer"], answer: "nearer", ev: 7,
    explain: "**Nearer** = **gần hơn** (so sánh hơn của near)." },
  { type: 'gap', q: "Girl: \"Go ____. Take the second turning on the left.\"", options: ["straight", "home", "away", "up"], answer: "straight", ev: 20,
    explain: "**Go straight** = **đi thẳng**." },
  { type: 'mc', q: "Where are the friends?", options: ["In Hoi An.", "In Ha Noi.", "In Da Lat.", "In Sa Pa."], answer: "In Hoi An.", ev: 1,
    explain: "Các bạn đang ở **Hội An**." },
  { type: 'mc', q: "Who tells the friends the way to Tan Ky House?", options: ["A girl.", "A teacher.", "A policeman.", "An old man."], answer: "A girl.", ev: 15,
    explain: "Một **cô gái** (a girl) chỉ đường cho các bạn." },
  { type: 'mc', q: "Which place do the friends decide to visit first?", options: ["Tan Ky House.", "Chua Cau.", "The market.", "The beach."], answer: "Tan Ky House.", ev: [7, 8],
    explain: "Các bạn đến **nhà cổ Tấn Ký** trước vì gần hơn." },
  { type: 'mc', q: "What do the friends say to the girl at the end?", options: ["Thank you.", "Good morning.", "See you later.", "I'm sorry."], answer: "Thank you.", ev: 22,
    explain: "Các bạn cảm ơn: \"**Thank you**\"." }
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
          <h2 className="font-pixel text-2xl text-yellow-200">💬 Lost in Hoi An</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🧭 Bậc thầy chỉ đường</h2>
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
            <p className="mt-4 text-[17px]">{right === QS.length ? 'Xuất sắc! Em đã thành bậc thầy chỉ đường ở phố cổ Hội An.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả hội thoại thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">LOST IN HOI AN</h1>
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

