/* =====================================================================
   KHU VUI CHƠI 5 GAME — phần dùng chung (câu hỏi, âm thanh, điểm cao, canvas, sprite)
   Mỗi game là 1 component riêng (TowerDefense, Fishing, Meteor, SkyFighter, Whack) có vòng vẽ
   và phím bấm riêng, gỡ sạch khi rời game. Sprite: Canva 18/12/2026, xử lý bằng tools/gen-arcade-img.py.
   ===================================================================== */
import { khacNghia } from '../nhieu.js';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { makeFxLayer, blit } from '../pixelfx/layer.js';   // hiệu ứng pixel (pixelfx, MIT); blit: vẽ 1 khung hiệu ứng dựng sẵn
import * as FX from '../pixelfx/fx.js';
import { makeMixer, bookRight, bookWrong } from '../sotu/core.js';   // 📒 SỔ TỪ
import { BookBadge } from '../sotu/SoTu.jsx';
export const FXL = makeFxLayer(); export { FX, blit };   // 1 lớp hiệu ứng dùng chung cho game đang mở
import TD_IMG from './img/td.png';         // tháp cung, tháp băng, tháp đại bác, quái slime, lâu đài
import CATCH_IMG from './img/catch.png';   // cá nhỏ, cá mập, rương báu, giày rách, ngôi sao
import BOAT_IMG from './img/boat.png';     // thuyền + bạn nhỏ cầm cần câu
import SHOOT_IMG from './img/shooter.png'; // phi thuyền, thiên thạch, máy bay ta, máy bay địch
import MOLE_IMG from './img/mole.png';     // chuột đội mũ, chuột choáng, búa gỗ
import NPC_IMG from './img/npc.png';       // NPC dẫn chuyện: hiệp sĩ chỉ huy, ông lão câu cá, nữ thuyền trưởng vũ trụ, cậu phi công, cô nông dân
import EXTRA_IMG from './img/extra.png';
import MOBS2_IMG from './img/mobs2.png';     // Thủ thành nâng cấp (Canva 19/12): goblin, bộ xương, bóng ma, nhện
import BOSS2_IMG from './img/boss2.png';     // golem đá, rồng lửa (trùm wave 10)
import TOWERS2_IMG from './img/towers2.png'; // tháp lửa, tháp sét, tháp phép   // dơi, orc giáp, hải âu, đĩa bay, chuột vàng đội vương miện

/* 4 mức độ dùng chung cho 5 game (mỗi game tự đổi thông số theo k = 0..3) */
import { Juice, PowerBar, useJuice, skinDraw, canvasSpot, seeFrame } from '../juice/Juice.jsx';  // JUICE
export { Juice, skinDraw, canvasSpot };
export const LEVELS = [
  { id: 'de', name: 'DỄ', icon: '🐣' }, { id: 'tb', name: 'TRUNG BÌNH', icon: '🙂' },
  { id: 'kho', name: 'KHÓ', icon: '😤' }, { id: 'sieu', name: 'SIÊU KHÓ', icon: '👹' }
];
export const byLv = (lv, arr) => arr[Math.max(0, Math.min(3, lv))];

export const CW = 320, CH = 180, CK = 2, LETTERS = ['A', 'B', 'C', 'D'];
export const rnd = (a, b) => a + Math.random() * (b - a);
export const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const pick4 = q => { const o = q.options; return shuffle(o.length > 4 ? [q.answer, ...shuffle(o.filter(x => x !== q.answer)).slice(0, 3)] : o); };   // game chỉ có 4 nhãn A–D
export const plain = s => String(s).replace(/\*\*/g, '');

/* ---------- Câu hỏi: câu của bài + nghĩa từ vựng; hết thì xáo lại ---------- */
export function buildPool(questions, vocab) {
  const out = [];
  (questions || []).forEach(q => {
    if (q.type === 'tf') out.push({ q: q.q, opts: q.options && q.options.length ? q.options : ['True', 'False'], ans: q.answer, ev: q.ev, explain: q.explain });
    else if (q.options) out.push({ q: q.q, opts: pick4(q), ans: q.answer, ev: q.ev, explain: q.explain });
  });
  const words = Object.keys(vocab || {});
  words.forEach(w => {
    const others = shuffle(words.filter(x => x !== w && khacNghia(x, w))).slice(0, 3); if (others.length < 3) return;
    out.push({ q: `What does “${w}” mean?`, opts: shuffle([vocab[w].vi, ...others.map(o => vocab[o].vi)]), ans: vocab[w].vi, word: w, vi: vocab[w].vi });
    out.push({ q: `Từ nào nghĩa là “${vocab[w].vi}”?`, opts: shuffle([w, ...others]), ans: w, word: w, vi: vocab[w].vi });
  });
  return out;
}
/* 📒 SỔ TỪ: CUR = câu đang hỏi; TEAM = 2 đội chung máy (không ghi sổ, không trộn câu ôn cho công bằng) */
let CUR = null, TEAM = false;
const MIX = makeMixer(3);
export function useQuestions(questions, vocab) {
  const pool = useMemo(() => buildPool(questions, vocab), [questions, vocab]);
  const bag = useRef([]);
  useEffect(() => { Juice.onRight(() => { const q = CUR; CUR = null; if (q && !TEAM) bookRight(q); }); return () => Juice.onRight(null); }, []);
  return () => { const rq = TEAM ? null : MIX.next(); if (rq) return (CUR = rq); if (!bag.current.length) bag.current = shuffle(pool); const q = bag.current.pop(); return (CUR = { ...q, good: q.opts.indexOf(q.ans) }); };
}

/* ---------- 📒 SỔ TAY LỖI SAI: ghi câu trả lời sai trong lượt chơi, hiện câu dẫn chứng của bài đọc (tô màu) + giải thích, ôn lại nhanh ---------- */
let TEXT = [], VOC = {}, USE_EV = true;
/* useEv = false khi mảng câu không phải SENTENCES gốc (số thứ tự ev của câu hỏi không khớp) → tìm câu dẫn chứng theo từ khoá */
export const setLesson = (sents, vocab, useEv = true) => { TEXT = Array.isArray(sents) ? sents.map(x => plain(typeof x === 'string' ? x : (x && (x.text || x.en || x.s)) || '')).filter(Boolean) : []; VOC = vocab || {}; USE_EV = useEv; };
export const lessonText = () => TEXT;
export const lessonVocab = () => VOC;
const MISS = [];
export function noteMiss(q) { if (q && !TEAM && (q.word || q.good !== -1)) bookWrong(q);   /* trừ câu ghép từ ở chế độ 🧩 Xếp câu */
  if (!q || !q.opts || q.opts.length < 2 || MISS.some(m => m.q === q.q)) return; const ans = q.good != null && q.good >= 0 ? q.opts[q.good] : q.ans; MISS.push({ q: q.q, opts: q.opts.slice(), ans, ev: q.ev, explain: q.explain, word: q.word, vi: q.vi, evText: q.evText }); }
export function wrongQ(q, o) { noteMiss(q); return Juice.wrong(o); }
export function runReset(team = false) { MISS.length = 0; CUR = null; TEAM = team; MIX.reset(); Juice.resetRun(); }
export const missList = () => MISS.slice();
const esc = x => String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function evidence(m) {
  if (m.evText) return [m.evText];
  if (USE_EV && m.ev != null) { const r = [].concat(m.ev).map(i => TEXT[i]).filter(Boolean); if (r.length) return r; }
  for (const k of [m.word, m.ans].filter(k => k && k.length > 2 && /[a-z]/i.test(k))) { const re = new RegExp('\\b' + esc(k) + '\\b', 'i'), f = TEXT.find(t => re.test(t)); if (f) return [f]; }
  return [];
}
const terms = m => { const t = [m.ans, m.word]; String(m.explain || '').replace(/\(([A-Za-z][^)]*)\)/g, (_, x) => { t.push(x); return ''; }); return t.filter(x => x && /[a-z]/i.test(x) && x.length > 1); };
export function Highlight({ text, words }) {
  const ws = words.filter(w => new RegExp(esc(w), 'i').test(text)).sort((a, b) => b.length - a.length); if (!ws.length) return <>{text}</>;
  return <>{text.split(new RegExp('(' + ws.map(esc).join('|') + ')', 'gi')).map((p, i) => (i % 2 ? <mark key={i} className="bg-yellow-300 text-black px-0.5">{p}</mark> : p))}</>;
}
const Rich = ({ s }) => <>{String(s).split(/\*\*(.+?)\*\*/g).map((p, i) => (i % 2 ? <b key={i} className="text-yellow-200">{p}</b> : p))}</>;
const remix = m => { const opts = shuffle(m.opts); return { ...m, opts, good: opts.indexOf(m.ans) }; };
function MissCard({ m, n }) {
  const ev = evidence(m), tw = terms(m);
  return (
    <div className="border-2 border-slate-600 bg-slate-950 p-2" data-miss>
      <p className="text-white font-semibold" lang="en">{n != null && <span className="font-pixel text-xl text-rose-300 mr-1">#{n}</span>}{plain(m.q)}</p>
      <p className="text-emerald-300 text-[15px] mt-0.5">✅ Đáp án đúng: <b lang="en">{plain(m.ans)}</b>{m.vi && m.word && m.ans !== m.vi && !String(m.q).includes(m.vi) ? <span className="text-slate-300"> — nghĩa: {m.vi}</span> : null}</p>
      {ev.length > 0 && <p className="text-slate-200 text-[15px] mt-1 border-l-4 border-yellow-300 pl-2" lang="en" data-ev>📖 {ev.map((t, i) => <span key={i}><Highlight text={t} words={tw} /> </span>)}</p>}
      {m.explain && <p className="text-slate-300 text-[14px] mt-1">💡 <Rich s={m.explain} /></p>}
    </div>
  );
}
export function MistakeBook({ list, onClose }) {
  const [mode, setMode] = useState('list'), [queue, setQueue] = useState([]), [pick, setPick] = useState(-1), [done, setDone] = useState(0);
  useEffect(() => { const k = e => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  const review = () => { setQueue(shuffle(list).map(remix)); setPick(-1); setDone(0); setMode('review'); };
  const cur = queue[0];
  const choose = i => { if (pick >= 0 || !cur) return; setPick(i); if (i === cur.good) Juice.correct({ points: 0 }); else { Juice.miss(); Juice.boom(false); } };
  const next = () => { const ok = pick === cur.good, rest = queue.slice(1), nq = ok ? rest : [...rest, remix(cur)]; if (ok) setDone(d => d + 1); setPick(-1); setQueue(nq); if (!nq.length) { setMode('done'); Juice.win(); } };
  return createPortal(
    <div className="fixed inset-0 z-[65] bg-black/85 flex items-center justify-center p-2" role="dialog" aria-modal="true" aria-label="Sổ tay lỗi sai" data-book-modal onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto bg-slate-900 border-4 border-white shadow-[8px_8px_0_#000]">
        <div className="sticky top-0 flex items-center gap-2 px-3 py-2 bg-indigo-950 border-b-4 border-white z-10">
          <h2 className="font-pixel text-2xl text-yellow-300 flex-1">📒 SỔ TAY LỖI SAI {mode === 'review' ? `· ÔN LẠI (${done}/${list.length})` : `(${list.length})`}</h2>
          <button type="button" className="font-pixel text-2xl min-w-[44px] min-h-[44px] bg-rose-600 text-white shadow-[0_0_0_3px_#fff]" onClick={onClose} aria-label="Đóng">✕</button>
        </div>
        {mode === 'list' && <div className="p-3 flex flex-col gap-2">
          <p className="text-slate-300 text-[14px]">Đây là các câu em trả lời sai trong lượt vừa rồi. Đọc lại câu trong bài (phần tô vàng) rồi bấm <b>Ôn lại</b> để làm lại cho chắc nhé!</p>
          {list.map((m, i) => <MissCard key={i} m={m} n={i + 1} />)}
          <button type="button" className={`${GOLD} text-2xl self-center mt-1`} onClick={review} data-review>🔁 ÔN LẠI {list.length} CÂU · +10🪙/câu</button>
        </div>}
        {mode === 'review' && cur && <div className="p-3" data-review-q>
          <p className="text-white font-semibold text-[18px] text-center mb-2" lang="en">{plain(cur.q)}</p>
          <div className={`grid ${cur.opts.length > 2 ? 'sm:grid-cols-2' : 'grid-cols-2'} gap-1`}>
            {cur.opts.map((o, i) => { const st = pick >= 0 && i === cur.good ? 'bg-emerald-500 text-black border-emerald-200' : pick === i ? 'bg-rose-700 border-rose-300 text-white' : 'bg-slate-800 border-slate-400 text-white hover:bg-slate-700';
              return <button key={i} type="button" disabled={pick >= 0} data-ok={i === cur.good ? 1 : 0} onClick={() => choose(i)} className={`text-left border-2 px-2 py-1 min-h-[44px] text-[15px] leading-tight flex gap-2 items-center ${st}`}><span className="font-pixel text-xl bg-black/50 px-1">{LETTERS[i]}</span><span>{plain(o)}</span></button>; })}
          </div>
          {pick >= 0 && <div className="mt-2">
            <p className={`font-pixel text-2xl ${pick === cur.good ? 'text-emerald-300' : 'text-rose-300'}`}>{pick === cur.good ? '✔ ĐÚNG RỒI!' : '✘ CHƯA ĐÚNG — câu này sẽ quay lại cuối lượt ôn'}</p>
            <MissCard m={cur} />
            <div className="text-center mt-2"><button type="button" className={`${GOLD} text-2xl`} onClick={next} data-next>TIẾP ▶</button></div>
          </div>}
        </div>}
        {mode === 'done' && <div className="p-6 text-center" data-review-done>
          <p className="font-pixel text-4xl text-yellow-300">🎉 ÔN XONG!</p>
          <p className="text-white mt-1">Em đã làm đúng lại cả {list.length} câu. Giỏi lắm!</p>
          <button type="button" className={`${GOLD} text-2xl mt-3`} onClick={onClose}>ĐÓNG</button>
        </div>}
      </div>
    </div>, document.body);
}

/* ---------- Điểm cao nhất ---------- */
export const hiKey = (lessonId, game) => `rq-arcade-${lessonId}-${game}`;   // game có hậu tố mức độ, vd td-kho
export const getHi = (lessonId, game) => { try { return +localStorage.getItem(hiKey(lessonId, game)) || 0; } catch (e) { return 0; } };
export const saveHi = (lessonId, game, score) => { const h = getHi(lessonId, game); if (score > h) { try { localStorage.setItem(hiKey(lessonId, game), String(score)); } catch (e) { /* bỏ qua */ } return true; } return false; };

/* ---------- Âm thanh 8-bit (tắt theo nút 🔊 của game) ---------- */
let AC = null, OUT = null, NB = null;
export function makeSfx(Sound) {
  const ctx = () => {
    if (Sound && Sound.muted) return null;
    if (AC) { if (AC.state === 'suspended') AC.resume(); return AC; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
    AC = new A(); OUT = AC.createGain(); OUT.gain.value = 0.35; OUT.connect(AC.destination);
    NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return AC;
  };
  const tone = (type, f0, f1, dur, vol, delay = 0) => {
    const c = ctx(); if (!c) return; const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(OUT); o.start(t); o.stop(t + dur + 0.02);
  };
  const noise = (dur, freq, vol, delay = 0, type = 'lowpass') => {
    const c = ctx(); if (!c) return; const t = c.currentTime + delay, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = NB; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(OUT); s.start(t); s.stop(t + dur + 0.02);
  };
  const fx = {
    click: () => tone('square', 880, 0, 0.05, 0.08),
    correct: () => { tone('square', 660, 0, 0.08, 0.1); tone('square', 990, 0, 0.12, 0.1, 0.08); },
    wrong: () => tone('square', 160, 90, 0.35, 0.12),
    coin: () => { tone('square', 988, 0, 0.06, 0.1); tone('square', 1319, 0, 0.18, 0.1, 0.06); },
    build: () => { noise(0.12, 900, 0.3); tone('square', 220, 330, 0.12, 0.1); },
    arrow: () => noise(0.06, 3500, 0.15, 0, 'highpass'),
    ice: () => { tone('sine', 1800, 2400, 0.12, 0.08); noise(0.1, 5000, 0.08, 0, 'highpass'); },
    cannon: () => { noise(0.3, 500, 0.5); tone('square', 140, 50, 0.25, 0.15); },
    boom: () => { noise(0.5, 380, 0.6); tone('triangle', 90, 30, 0.45, 0.25); },
    hurt: () => { tone('square', 260, 110, 0.25, 0.12); noise(0.12, 1500, 0.15); },
    wave: () => [392, 523, 659].forEach((f, i) => tone('square', f, 0, 0.12, 0.09, i * 0.1)),
    cast: () => { noise(0.25, 2500, 0.15, 0, 'bandpass'); tone('sine', 900, 300, 0.25, 0.06); },
    splash: () => { noise(0.35, 1200, 0.35); noise(0.25, 3000, 0.12, 0.05, 'highpass'); },
    reel: () => { for (let i = 0; i < 6; i++) tone('square', 600 + i * 40, 0, 0.03, 0.05, i * 0.07); },
    snap: () => { tone('sawtooth', 900, 200, 0.12, 0.12); noise(0.08, 4000, 0.2, 0, 'highpass'); },
    laser: () => tone('square', 1500, 500, 0.09, 0.06),
    mg: () => noise(0.04, 2000, 0.12, 0, 'bandpass'),
    bonk: () => { tone('square', 200, 80, 0.12, 0.2); noise(0.08, 800, 0.4); },
    star: () => [1047, 1319, 1568].forEach((f, i) => tone('square', f, 0, 0.07, 0.07, i * 0.05)),
    shock: () => { tone('sawtooth', 200, 1200, 0.4, 0.1); noise(0.4, 2000, 0.2); },
    win: () => [[523, 0], [659, 0.14], [784, 0.28], [1047, 0.42], [988, 0.62], [1047, 0.76], [1319, 0.9]].forEach(([f, d], i) => { tone('square', f, 0, i === 6 ? 0.6 : 0.14, 0.09, d); tone('triangle', f / 2, 0, i === 6 ? 0.6 : 0.14, 0.07, d); }),
    lose: () => [392, 349, 311, 262].forEach((f, i) => tone('square', f, 0, 0.22, 0.09, i * 0.22))
  };
  return n => { try { fx[n] && fx[n](); } catch (e) { /* bỏ qua */ } };
}

/* ---------- Sprite ---------- */
const load = src => { if (typeof Image === 'undefined') return null; const im = new Image(); im.src = src; return im; };
export const SPR = { td: load(TD_IMG), catch: load(CATCH_IMG), boat: load(BOAT_IMG), shoot: load(SHOOT_IMG), mole: load(MOLE_IMG), npc: load(NPC_IMG), extra: load(EXTRA_IMG), mobs2: load(MOBS2_IMG), boss2: load(BOSS2_IMG), towers2: load(TOWERS2_IMG) };
export const ok = im => im && im.complete && im.naturalWidth > 0;
/* Vẽ ô k của dải n ô, tâm dưới (cx, by), cao h (giữ tỉ lệ); flipY = lật dọc */
export function cell(g, im, n, k, cx, by, h, opt = {}) {
  if (!ok(im)) return false;
  const cw = im.naturalWidth / n, ch = im.naturalHeight, r = h / ch, w = cw * r;
  g.save(); g.translate(cx, by); if (opt.rot) { g.translate(0, -h / 2); g.rotate(opt.rot); g.translate(0, h / 2); }
  if (opt.flipX) g.scale(-1, 1); if (opt.alpha != null) g.globalAlpha = opt.alpha;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, k * cw, 0, cw, ch, -w / 2, -h, w, h); g.restore(); g.imageSmoothingEnabled = false;
  return true;
}
export function pixText(g, txt, x, y, size, fill, stroke = '#000', align = 'center') {
  g.font = `${size}px VT323, ui-monospace, monospace`; g.textAlign = align; g.textBaseline = 'middle';
  g.lineWidth = Math.max(2, size / 7); g.strokeStyle = stroke; g.strokeText(txt, x, y); g.fillStyle = fill; g.fillText(txt, x, y);
}
/* NPC nói: chân dung (ô k của npc.png) + bóng thoại góc dưới trái trong 2,6 giây kể từ t0 */
export const NPC = { knight: 0, fisher: 1, captain: 2, pilot: 3, farmer: 4 };
export function drawNpc(g, k, text, t0, now, top = false) {
  if (!text || now - t0 > 2600 || now < t0) return;
  const a = Math.min(1, (now - t0) / 150, (2600 - (now - t0)) / 250), y0 = top ? 16 : 180 - 40;
  g.save(); g.globalAlpha = a;
  g.fillStyle = '#1b1533'; g.fillRect(3, y0, 36, 36); g.strokeStyle = '#ffd166'; g.lineWidth = 1; g.strokeRect(3.5, y0 + 0.5, 35, 35);
  if (!cell(g, SPR.npc, 5, k, 21, y0 + 35, 33)) pixText(g, '🙂', 21, y0 + 18, 20, '#fff');
  g.font = '11px VT323, monospace'; const words = String(text).split(' '), lines = ['']; words.forEach(w => { const t = (lines[lines.length - 1] + ' ' + w).trim(); if (g.measureText(t).width > 200 && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = t; });
  const w = Math.min(214, Math.max(...lines.map(l => g.measureText(l).width)) + 10), h = lines.length * 11 + 6;
  g.fillStyle = 'rgba(255,250,235,.95)'; g.fillRect(43, y0 + 18 - h / 2, w, h); g.fillRect(40, y0 + 16, 4, 4);
  g.fillStyle = '#1b1533'; g.textAlign = 'left'; g.textBaseline = 'top'; lines.forEach((l, i) => g.fillText(l, 48, y0 + 18 - h / 2 + 3 + i * 11));
  g.restore();
}
export function hearts(g, n, x = 6, y = 6, max = 3) { for (let i = 0; i < max; i++) pixText(g, i < n ? '♥' : '♡', x + i * 11 + 4, y + 5, 14, i < n ? '#ff4d6d' : '#555', '#000', 'center'); }

/* ---------- Vòng vẽ canvas: gọi draw(g, now, dt); gỡ khi rời game ---------- */
export function useLoop(cvRef, draw) {
  const fn = useRef(draw); fn.current = draw;
  useEffect(() => {
    const cv = cvRef.current, g = cv.getContext('2d'); let raf, last = 0;
    let lastR = 0; const f = rnow => { const now = Juice.now(), dt = last ? Math.min(50, now - last) : 16, rdt = lastR ? Math.min(50, rnow - lastR) : 16; last = now; lastR = rnow; g.setTransform(CK, 0, 0, CK, 0, 0); g.imageSmoothingEnabled = false; fn.current(g, now, dt, rnow, rdt); g.setTransform(CK, 0, 0, CK, 0, 0); FXL.draw(g, rdt); Juice.skinLayer(g); raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, [cvRef]);
}
/* Đổi toạ độ chuột / ngón tay → toạ độ canvas 320x180 */
export function toCanvas(cv, e) {
  const r = cv.getBoundingClientRect(), p = e.touches ? e.touches[0] : e;
  return { x: (p.clientX - r.left) * CW / r.width, y: (p.clientY - r.top) * CH / r.height };
}
/* Hạt nổ */
export function burst(parts, x, y, n, cols, sp = 1.6) { const now = Juice.now(); for (let i = 0; i < n; i++) parts.push({ x, y, vx: rnd(-sp, sp), vy: rnd(-sp * 1.2, sp * 0.6), life: rnd(350, 800), t0: now, col: cols[i % cols.length], s: Math.random() < 0.3 ? 3 : 2 }); }
export function drawParts(g, parts, now) {
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i], a = (now - p.t0) / p.life; if (a >= 1) { parts.splice(i, 1); continue; } p.vy += 0.04; p.x += p.vx; p.y += p.vy; g.globalAlpha = 1 - a; g.fillStyle = p.col; g.fillRect(p.x, p.y, p.s, p.s); }
  g.globalAlpha = 1;
}

/* ---------- Boss: thanh máu trên cùng + ô điểm yếu mang chữ cái ---------- */
export function bossBar(g, name, hp, max, now, hitT = 0) {
  const w = 140, x = (CW - w) / 2; g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(x - 2, 1, w + 4, 15);
  g.fillStyle = '#3a0a0a'; g.fillRect(x, 10, w, 4); g.fillStyle = now - hitT < 150 ? '#fff' : '#ff3d3d'; g.fillRect(x, 10, w * Math.max(0, hp) / max, 4);
  for (let i = 1; i < max; i++) { g.fillStyle = '#000'; g.fillRect(x + w * i / max - 0.5, 10, 1, 4); }
  pixText(g, `👑 ${name} ${Math.max(0, hp)}/${max}`, CW / 2, 5, 9, '#ffd166');
}
export function weakPoint(g, x, y, label, now, hidden) {
  if (hidden) return; const p = 0.5 + 0.5 * Math.sin(now / 160);
  g.fillStyle = '#1f2937'; g.fillRect(x - 8, y - 2, 16, 12); g.fillStyle = `rgba(255,${80 + 100 * p},60,1)`; g.fillRect(x - 6, y, 12, 8);
  g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(x - 6, y + 11, 12, 11); pixText(g, label, x, y + 17, 14, '#ffd166');
}

/* ---------- Giao diện chung ---------- */
export const BTN = 'font-pixel tracking-wide select-none active:translate-y-0.5 transition-transform min-h-[44px] px-3';
export const GOLD = `${BTN} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000]`;
export const DARK = `${BTN} bg-indigo-800 text-white shadow-[inset_-3px_-3px_0_#1e1b4b,inset_3px_3px_0_#a5b4fc,0_0_0_3px_#000]`;
/* Khung game: thanh trên (nút ⬅️ Đổi Game, tên, điểm, kỷ lục) + canvas + phần dưới */
export function Frame({ title, onBack, score, hi, cvRef, onPointer, children, top, overlay, canvasProps = {}, q, powers = true }) {
  useJuice(); useEffect(() => { runReset(); FXL.clear(); Juice.skinClear(); Juice.playing(true); seeFrame(); return () => Juice.playing(false); }, []);
  return (
    <section className="max-w-4xl mx-auto p-2 sm:p-3" data-game={title}>
      <div className="flex items-center gap-2 bg-black border-4 border-white border-b-0 px-2 py-1">
        <button type="button" className={`${DARK} text-lg sm:text-xl whitespace-nowrap shrink-0`} onClick={onBack} data-back>⬅️ Đổi Game</button>
        <p className="font-pixel text-[19px] leading-[0.95] sm:text-2xl text-yellow-300 flex-1 min-w-0 sm:truncate">{title}</p>
        <p className="font-pixel text-xl text-white whitespace-nowrap" data-score={score}>⭐ {score}</p>
        <p className="font-pixel text-lg text-slate-400 hidden sm:block">🏆 {hi}</p>
      </div>
      {top}
      <div data-juice-frame className="relative w-full mx-auto aspect-video bg-black border-4 border-white" style={{ maxWidth: 'max(320px, calc((100dvh - 330px) * 16 / 9))' }}>
        <canvas ref={cvRef} width={CW * CK} height={CH * CK} className="w-full h-full block pixelated touch-none" onPointerDown={onPointer} {...canvasProps} />
        {Juice.frozen() && <div className="absolute inset-0 pointer-events-none bg-cyan-300/20 shadow-[inset_0_0_0_4px_#bff3ff]" data-frozen />}
        {overlay}
      </div>
      <div className="bg-black border-4 border-t-0 border-white px-2 py-2">{children}
        {powers && <PowerBar className="mt-2" fiftyOk={!!q && q.opts.length > 2 && !q.hidden} onFifty={() => { if (q) q.hidden = Juice.hideFor(q.opts.length, q.good); }} />}</div>
    </section>
  );
}
/* Ô câu hỏi + đáp án (A–D). picked: chỉ số đã chọn; reveal: hiện đáp án đúng */
export function QBox({ q, onPick, disabled, reveal, picked, compact }) {
  useJuice();
  if (!q) return null; const hid = q.hidden || [];
  return (
    <div data-qbox>
      <BookBadge n={q.review} />
      <p className={`text-white font-semibold text-center ${compact ? 'text-[15px]' : 'text-[17px] sm:text-[19px]'} mb-2`} lang="en" data-q>{plain(q.q)}</p>
      <div className={`grid ${q.opts.length > 2 ? 'sm:grid-cols-2' : 'grid-cols-2'} gap-1`}>
        {q.opts.map((o, i) => {
          const st = reveal && i === q.good ? 'bg-emerald-500 text-black border-emerald-200' : picked === i ? 'bg-rose-700 border-rose-300 text-white' : 'bg-slate-800 border-slate-400 text-white hover:bg-slate-700';
          return <button key={i} type="button" data-i={i} data-ok={i === q.good ? 1 : 0} data-hidden={hid.includes(i) ? 1 : 0} disabled={disabled || hid.includes(i)} onClick={() => onPick && onPick(i)}
            className={`text-left border-2 px-2 py-1 min-h-[44px] text-[14px] sm:text-[16px] leading-tight flex gap-2 items-center ${st} ${hid.includes(i) ? 'invisible' : ''}`}>
            <span className="font-pixel text-xl bg-black/50 px-1">{LETTERS[i]}</span><span>{plain(o)}</span></button>;
        })}
      </div>
    </div>
  );
}
/* Danh sách đáp án chỉ để đọc (cho game bắn / đập theo chữ A–D) */
export function Legend({ q }) {
  useJuice();
  if (!q) return null; const hid = q.hidden || [];
  return (
    <div data-legend>
      <BookBadge n={q.review} />
      <p className="text-white font-semibold text-center text-[16px] sm:text-[18px] mb-1" lang="en" data-q>{plain(q.q)}</p>
      <div className={`grid ${q.opts.length > 2 ? 'grid-cols-2' : 'grid-cols-2'} gap-x-3 text-[14px] sm:text-[15px] text-slate-200`}>
        {q.opts.map((o, i) => <p key={i} className={`leading-tight ${hid.includes(i) ? 'line-through opacity-30' : ''}`}><b className="font-pixel text-lg text-yellow-300">{LETTERS[i]}.</b> {plain(o)}</p>)}
      </div>
    </div>
  );
}
export function GameOver({ score, best, win, onAgain, onBack, extra }) {
  useEffect(() => { if (win || best) Juice.win(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [ml] = useState(() => missList()), [book, setBook] = useState(false);
  return (
    <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-2 text-center p-2" data-over>
      <p className={`font-pixel leading-none ${win ? 'text-yellow-300' : 'text-rose-400'}`} style={{ fontSize: 'min(9vw, 64px)' }}>{win ? 'VICTORY!' : 'GAME OVER'}</p>
      {extra}
      <p className="font-pixel text-2xl text-white">⭐ {score} điểm {best ? '· 🏆 KỶ LỤC MỚI!' : ''}</p>
      {ml.length ? <button type="button" className={`${DARK} text-xl`} onClick={() => setBook(true)} data-book>📒 Sổ tay lỗi sai ({ml.length}) · Ôn lại</button> : <p className="font-pixel text-xl text-emerald-300" data-nomiss>🌟 Không sai câu nào!</p>}
      {book && <MistakeBook list={ml} onClose={() => setBook(false)} />}
      <div className="flex gap-2"><button type="button" className={`${GOLD} text-2xl`} onClick={onAgain}>🔁 CHƠI LẠI</button><button type="button" className={`${DARK} text-2xl`} onClick={onBack}>⬅️ Đổi Game</button></div>
    </div>
  );
}
export { React, useEffect, useMemo, useRef, useState };
