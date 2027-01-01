/* 🏆 ĐẤU TRƯỜNG THỂ THAO 16-BIT — TEAM RED vs TEAM BLUE trên cùng 1 màn hình (hoặc đấu với máy), dùng câu hỏi đọc hiểu + từ vựng của bài.
   ⚽ Đá luân lưu 11m: 5 lượt/đội, đúng → chọn góc sút Trái/Giữa/Phải (thủ môn đổ người ngẫu nhiên), sai → sút ra ngoài; hòa thì đá luân lưu nối dài.
   🏃 Đua chạy 100m: cả 2 đội cùng 1 câu; đúng nhanh nhất TURBO +14m, đúng sau +7m, sai vấp ngã; ai chạm đích trước thắng.
   🏀 Bóng rổ: 8 câu tính điểm; đúng ném bóng +2, 3 câu đúng liên tiếp 🔥 ON FIRE ném bóng lửa +3; sai ném trượt.
   Phím: TEAM RED 1 2 3 4 · TEAM BLUE 7 8 9 0 (chọn góc sút: 1 2 3 / 7 8 9). Âm thanh Web Audio tự tổng hợp, tắt theo nút 🔊 của bài. */
import { veNen } from '../nen.js';   // nền vẽ sẵn 1/1/2027
import { khacNghia } from '../nhieu.js';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Juice, seeFrame } from '../juice/Juice.jsx';
/* Hiệu ứng pixel: thư viện pixelfx (MIT, github.com/patch-gg/pixelfx) — bản chép một phần trong ../pixelfx */
import { createFrame, clearFrame, createFx, composite } from '../pixelfx/core/index.js';
import * as FX_POW from '../pixelfx/fx/explosions/cartoon-pow.js';
import * as FX_FIREWORK from '../pixelfx/fx/explosions/firework-burst.js';
import * as FX_BURST from '../pixelfx/fx/pickups/collect-burst.js';
import * as FX_FIREBALL from '../pixelfx/fx/fire/fireball.js';
import * as FX_CONFETTI from '../pixelfx/fx/ui/confetti.js';
import * as FX_POOF from '../pixelfx/fx/spawn/poof.js';
import * as FX_THUD from '../pixelfx/fx/impacts/blunt-hit.js';
/* Vận động viên Canva (19/12): mỗi tờ 5 ô — 0 sút phạt (sau lưng), 1–2 chạy, 3 ném rổ, 4 đứng cầm bóng */
import RED_IMG from './img/red.png';
import BLUE_IMG from './img/blue.png';
import { makeMixer, bookRight, bookWrong } from '../sotu/core.js';   // 📒 SỔ TỪ
import { useOnline, OnlineLobby, OppBox } from '../online/Online.jsx';   // ONLINE: 2 máy qua Firebase
import KEEPER_IMG from './img/keeper.png';
import PEN_IMG from './img/pen.png';       // Canva MAHeLiw_mWw (sau lưng): 0 áo đỏ số 7 đứng, 1 số 7 sút chân phải (đứng bên trái bóng), 2 áo xanh nhạt số 10 đứng, 3 số 10 sút chân trái (đứng bên phải bóng)   // Canva MAHeK2U4VA4: 0 thủ môn đứng, 1 thủ môn bay người sang phải, 2 cúp vàng
const SHEET = typeof Image === 'undefined' ? [] : [RED_IMG, BLUE_IMG, KEEPER_IMG, PEN_IMG].map(src => { const im = new Image(); im.src = src; return im; });
/* vẽ ô k của đội t: tâm dưới (cx, by), cao h; trả false nếu ảnh chưa nạp (dùng hình vẽ tay) */
function spr(g, t, k, cx, by, h, o = {}) {
  const im = SHEET[t]; if (!im || !im.complete || !im.naturalWidth) return false;
  const cw = im.naturalWidth / (t === 2 ? 3 : t === 3 ? 4 : 5), ch = im.naturalHeight, w = cw * h / ch;
  g.save(); g.translate(cx, by); if (o.rot) g.rotate(o.rot); if (o.flip) g.scale(-1, 1); if (o.alpha != null) g.globalAlpha = o.alpha;
  g.imageSmoothingEnabled = true; g.drawImage(im, k * cw, 0, cw, ch, -w / 2, -h, w, h); g.restore(); return true;
}
const TEAM_PAL = [['#3a0610', '#8d1b24', '#e63946', '#ff8a8a', '#ffd6d6', '#ffffff'], ['#06183a', '#173f86', '#2f7ff0', '#8ec5ff', '#d6ecff', '#ffffff']];
const GOLD_PAL = ['#4a2c08', '#86520c', '#c48412', '#f0b424', '#ffe066', '#fff6c4', '#ffffff'];

const AW = 320, AH = 180, AK = 2;
/* 🏀 Bóng rổ (19/12 khuya): câu 4 và 7 có 1 SỰ KIỆN NGẪU NHIÊN trong 1 lượt; câu 8 (câu cuối) mỗi đội đặt cược 25 / 50 / 100% điểm đang có
   (ít nhất 2 điểm) trước khi thấy câu hỏi. Câu cuối: đáp án giấu đến khi cả 2 chốt; đúng → +điểm cược (ném bóng), sai / hết giờ → −điểm cược. */
const BAS_EVENTS = [
  { id: 'fast', label: '⚡ SIÊU TỐC: 7 GIÂY', banner: 'SPEED UP!', col: '#fde047', note: 'Câu này chỉ có 7 giây!' },
  { id: 'dbl', label: '🌟 NHÂN ĐÔI ĐIỂM', banner: 'DOUBLE!', col: '#fbbf24', note: 'Ném trúng ở câu này được điểm x2!' },
  { id: 'flip', label: '🔄 CƠ HỘI LẬT KÈO', banner: 'COMEBACK!', col: '#c4b5fd', note: 'Đội thấp điểm hơn ném trúng được x2!' }
];
const BETS = [25, 50, 100];
const stakeOf = (score, pct) => Math.max(2, Math.round(score * pct / 100));
const FXF = createFrame(AW, AH), FXI = typeof ImageData === 'undefined' ? null : new ImageData(AW, AH);
const FXC = typeof document === 'undefined' ? null : Object.assign(document.createElement('canvas'), { width: AW, height: AH });
const LEVELS = [
  { id: 'de', name: 'DỄ', icon: '🐣', min: 7000, max: 10000, acc: 0.5, note: 'máy nghĩ 7–10 giây, hay chọn sai' },
  { id: 'tb', name: 'TRUNG BÌNH', icon: '🙂', min: 4500, max: 7500, acc: 0.7, note: 'máy nghĩ 4–7 giây' },
  { id: 'kho', name: 'KHÓ', icon: '😤', min: 3000, max: 5000, acc: 0.85, note: 'máy nghĩ 3–5 giây, ít sai' },
  { id: 'sieu', name: 'SIÊU KHÓ', icon: '👹', min: 1600, max: 3000, acc: 0.95, note: 'máy nghĩ 2–3 giây, gần như không sai' }
];
const SPORTS = [
  { id: 'pen', icon: '⚽', name: 'ĐÁ LUÂN LƯU 11M', desc: 'Mỗi đội 5 lượt sút luân phiên. Trả lời đúng → chọn góc sút Trái / Giữa / Phải. Sai → sút ra ngoài!' },
  { id: 'run', icon: '🏃', name: 'ĐUA CHẠY 100M', desc: 'Cả 2 đội cùng 1 câu. Đúng nhanh nhất → TURBO lao vọt lên. Sai → vấp ngã. Chạm đích trước thắng!' },
  { id: 'bas', icon: '🏀', name: 'BÓNG RỔ 3 ĐIỂM', desc: '8 câu tính điểm. Đúng → ném bóng +2. Đúng 3 câu liên tiếp → 🔥 ON FIRE ném bóng lửa +3! Câu 4, 7 có SỰ KIỆN ngẫu nhiên; câu 8 mỗi đội ĐẶT CƯỢC điểm.' }
];
const COL = [{ main: '#e63946', dark: '#8d1b24', light: '#ff8a8a', name: 'RED' }, { main: '#2f7ff0', dark: '#173f86', light: '#8ec5ff', name: 'BLUE' }];
const KEYS = [['1', '2', '3', '4'], ['7', '8', '9', '0']];
const LET = ['A', 'B', 'C', 'D'];
const rnd = (a, b) => a + Math.random() * (b - a);
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const pick4 = q => { const o = q.options; return shuffle(o.length > 4 ? [q.answer, ...shuffle(o.filter(x => x !== q.answer)).slice(0, 3)] : o); };   // game chỉ có 4 nhãn A–D
const plain = s => String(s).replace(/\*\*/g, '');

function buildPool(questions, vocab) {
  const out = [];
  (questions || []).forEach(q => {
    if (q.type === 'tf') out.push({ q: q.q, opts: q.options && q.options.length ? q.options : ['True', 'False'], ans: q.answer, ev: q.ev, explain: q.explain, tag: 'ĐỌC HIỂU' });
    else if (q.options) out.push({ q: q.q, opts: pick4(q), ans: q.answer, ev: q.ev, explain: q.explain, tag: q.gr ? q.gr : q.type === 'gap' ? 'ĐIỀN TỪ' : 'ĐỌC HIỂU' });
  });
  const words = Object.keys(vocab || {});
  words.forEach(w => {
    const others = shuffle(words.filter(x => x !== w && khacNghia(x, w))).slice(0, 3); if (others.length < 3) return;
    out.push({ q: `What does “${w}” mean?`, opts: shuffle([vocab[w].vi, ...others.map(o => vocab[o].vi)]), ans: vocab[w].vi, tag: 'TỪ VỰNG' });
    out.push({ q: `Từ nào nghĩa là “${vocab[w].vi}”?`, opts: shuffle([w, ...others]), ans: w, tag: 'TỪ VỰNG' });
  });
  return shuffle(out);
}

/* ---------- Âm thanh 8-bit (Web Audio) ---------- */
function makeSfx(Sound) {
  let ac = null, out = null, nb = null;
  const ctx = () => {
    if (Sound && Sound.muted) return null;
    if (ac) { if (ac.state === 'suspended') ac.resume(); return ac; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ac = new AC(); out = ac.createGain(); out.gain.value = 0.4; out.connect(ac.destination);
    nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ac;
  };
  const tone = (type, f0, f1, dur, vol, delay = 0) => {
    const c = ctx(); if (!c) return; const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
  };
  const noise = (dur, freq, vol, delay = 0, type = 'lowpass', attack = 0) => {
    const c = ctx(); if (!c) return; const t = c.currentTime + delay, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = nb; f.type = type; f.frequency.value = freq;
    if (attack) { g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); } else g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.02);
  };
  /* còi trọng tài: sóng sin cao + rung (LFO) */
  const whistle = (dur, delay = 0) => {
    const c = ctx(); if (!c) return; const t = c.currentTime + delay, o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), g = c.createGain();
    o.type = 'sine'; o.frequency.value = 2900; l.frequency.value = 38; lg.gain.value = 140; l.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.02); g.gain.setValueAtTime(0.16, t + dur - 0.04); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(out); o.start(t); l.start(t); o.stop(t + dur + 0.02); l.stop(t + dur + 0.02);
  };
  /* tiếng reo hò: nhiễu dải giữa phồng lên rồi tắt dần + vài tiếng "ô" */
  const cheer = (big = 1) => { noise(1.4 * big, 900, 0.35 * big, 0, 'bandpass', 0.15); noise(1.2 * big, 1800, 0.18 * big, 0.1, 'bandpass', 0.2); [0, 0.15, 0.3].forEach(d => tone('square', rnd(500, 700), rnd(800, 1000), 0.25, 0.04, d)); };
  const fx = {
    click: () => tone('square', 880, 0, 0.05, 0.08),
    whistle: () => whistle(0.5),
    whistle3: () => { whistle(0.25); whistle(0.25, 0.35); whistle(0.7, 0.7); },
    kick: () => { tone('sine', 150, 40, 0.18, 0.5); noise(0.08, 2000, 0.3); },
    net: () => { noise(0.45, 3000, 0.25, 0, 'highpass'); noise(0.3, 600, 0.2, 0.05); },
    save: () => { tone('square', 220, 110, 0.2, 0.14); noise(0.15, 800, 0.3); },
    miss: () => { tone('square', 392, 196, 0.25, 0.12); tone('square', 330, 165, 0.35, 0.12, 0.22); },
    turbo: () => { tone('sawtooth', 200, 1400, 0.45, 0.12); noise(0.45, 2500, 0.15, 0, 'highpass'); },
    trip: () => { tone('square', 300, 80, 0.3, 0.14); noise(0.2, 500, 0.4, 0.15); },
    step: () => noise(0.04, 900, 0.08),
    throw: () => tone('triangle', 300, 700, 0.18, 0.1),
    swish: () => { noise(0.35, 4500, 0.25, 0, 'highpass', 0.05); tone('sine', 1200, 1800, 0.15, 0.05); },
    rim: () => { tone('square', 520, 0, 0.12, 0.12); tone('square', 380, 0, 0.18, 0.1, 0.08); noise(0.1, 3000, 0.15, 0, 'bandpass'); },
    fire: () => { tone('sawtooth', 120, 600, 0.5, 0.12); noise(0.6, 1500, 0.3, 0, 'bandpass'); },
    cheer: () => cheer(1), bigcheer: () => cheer(1.4), boo: () => { tone('sawtooth', 160, 110, 0.6, 0.08); noise(0.6, 400, 0.2, 0, 'lowpass', 0.1); },
    tick: () => tone('square', 1400, 0, 0.04, 0.06),
    wrong: () => tone('square', 140, 90, 0.3, 0.12),
    correct: () => { tone('square', 660, 0, 0.08, 0.1); tone('square', 990, 0, 0.12, 0.1, 0.08); },
    fanfare: () => { cheer(1.6); [[523, 0], [523, 0.14], [523, 0.28], [659, 0.42], [784, 0.7], [659, 0.98], [784, 1.12], [1047, 1.3]].forEach(([f, d], i) => { const L = i === 7 ? 0.9 : 0.13; tone('square', f, 0, L, 0.1, d); tone('triangle', f / 2, 0, L, 0.09, d); }); }
  };
  return n => { try { fx[n] && fx[n](); } catch (e) { /* bỏ qua */ } };
}

/* ---------- Vẽ pixel ---------- */
const txt = (g, s, x, y, size, col, align = 'center') => {
  g.font = `bold ${size}px "VT323", "Press Start 2P", monospace`; g.textAlign = align; g.textBaseline = 'middle';
  g.lineWidth = Math.max(2, size / 5); g.strokeStyle = '#000'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
};
const SKIN = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac'];
/* khán đài: các hàng người nhún nhảy, cầm cờ 2 màu đội */
function crowd(g, y0, y1, now, hype, bg = '#2b2d42') {
  g.fillStyle = bg; g.fillRect(0, y0, AW, y1 - y0);
  for (let r = 0; r < 4; r++) {
    const yy = y0 + 6 + r * ((y1 - y0 - 8) / 4); g.fillStyle = r % 2 ? '#3d405b' : '#34374f'; g.fillRect(0, yy + 5, AW, 3);
    for (let i = 0; i < 40; i++) {
      const x = i * 8 + (r % 2) * 4 + 2, seed = (i * 37 + r * 91) % 97, side = x < AW / 2 ? 0 : 1, jump = Math.max(0, Math.sin(now / (110 + seed) + seed)) * (1 + hype * 4) * (seed % 3 === 0 ? 1 : 0.5);
      g.fillStyle = seed % 5 === 0 ? '#ffd166' : side ? (seed % 2 ? COL[1].main : '#cfe3ff') : (seed % 2 ? COL[0].main : '#ffd0d0'); g.fillRect(x - 2, yy + 1 - jump, 5, 4);
      g.fillStyle = SKIN[seed % 5]; g.fillRect(x - 1, yy - 2 - jump, 3, 3);
      if (hype > 0.3 && seed % 7 === 0) { g.fillStyle = side ? COL[1].light : COL[0].light; g.fillRect(x + 2, yy - 7 - jump, 4, 3); g.fillStyle = '#ddd'; g.fillRect(x + 2, yy - 7 - jump, 1, 7); }
    }
  }
}
/* bảng tỷ số điện tử */
function board(g, names, a, b, mid, now) {
  g.fillStyle = '#0b0b12'; g.fillRect(0, 0, AW, 16); g.fillStyle = '#222'; g.fillRect(0, 15, AW, 1);
  g.fillStyle = COL[0].dark; g.fillRect(2, 2, 116, 12); g.fillStyle = COL[1].dark; g.fillRect(AW - 118, 2, 116, 12);
  txt(g, names[0].slice(0, 14), 6, 8, 11, '#fff', 'left'); txt(g, names[1].slice(0, 14), AW - 6, 8, 11, '#fff', 'right');
  g.fillStyle = '#111'; g.fillRect(122, 1, 76, 14);
  txt(g, `${a}`, 140, 8, 14, '#ffd60a'); txt(g, `${b}`, 180, 8, 14, '#ffd60a'); txt(g, mid, 160, 8, 9, Math.floor(now / 500) % 2 ? '#7df9ff' : '#fff');
}
/* cầu thủ pixel: cx = giữa, by = chân; pose: 'stand' | 'run' | 'kick' | 'back' | 'shoot' | 'fall' | 'dive' */
function player(g, cx, by, c, now, pose = 'stand', o = {}) {
  const s = o.s || 1, ph = o.ph || 0; g.save(); g.translate(cx, by); g.scale(s * (o.flip ? -1 : 1), s);
  if (pose === 'fall') { g.rotate(1.3); }
  if (pose === 'dive') { g.rotate(o.ang || 0); }
  const run = pose === 'run' ? Math.sin(now / 55 + ph) : 0, jump = pose === 'shoot' ? -4 : 0;
  g.translate(0, jump);
  g.fillStyle = '#222'; g.fillRect(-4 + run * 2, -6, 3, 6); g.fillRect(1 - run * 2, -6, 3, 6);   // chân + giày
  g.fillStyle = '#f5f5f5'; g.fillRect(-4 + run * 2, -9, 3, 3); g.fillRect(1 - run * 2, -9, 3, 3);   // tất
  g.fillStyle = c.dark; g.fillRect(-4, -12, 8, 4);   // quần
  g.fillStyle = c.main; g.fillRect(-5, -20, 10, 9);   // áo
  g.fillStyle = '#fff'; g.fillRect(-1, -18, 2, 5);
  const arm = pose === 'shoot' ? -8 : pose === 'run' ? run * 3 : pose === 'kick' ? -3 : 0;
  g.fillStyle = c.main; g.fillRect(-7, -19 + Math.min(0, arm), 2, 5); g.fillRect(5, -19 - Math.max(0, -arm), 2, 5);
  g.fillStyle = SKIN[o.skin || 0]; g.fillRect(-7, -14 + arm * 0.6, 2, 2); g.fillRect(5, -14 - Math.abs(arm) * 0.6, 2, 2);
  g.fillStyle = SKIN[o.skin || 0]; g.fillRect(-3, -27, 6, 7);   // đầu
  g.fillStyle = '#2b1d0e'; g.fillRect(-3, -28, 6, 2); if (pose !== 'back') { g.fillStyle = '#000'; g.fillRect(1, -25, 1, 1); g.fillRect(-2, -25, 1, 1); } else { g.fillRect(-3, -27, 6, 3); }
  if (o.gloves) { g.fillStyle = '#ffd166'; g.fillRect(-8, -21, 3, 3); g.fillRect(5, -21, 3, 3); }
  g.restore();
}

/* only: chỉ 1 môn (trang Grammar: 'pen'); offline: ẩn nút chơi online */
export default function Sports({ lessonId, questions, vocab, Sound, only = null, offline = false }) {
  const sfx = useMemo(() => makeSfx(Sound), [Sound]);
  const pool0 = useMemo(() => buildPool(questions, vocab), [questions, vocab]);
  const poolRef = useRef([]);
  /* 📒 SỔ TỪ: như ở Đấu Trường — đấu với máy hoặc online mới ghi; câu ôn chỉ trộn khi đấu với máy */
  const mixRef = useRef(null); if (!mixRef.current) mixRef.current = makeMixer(3);
  const book = (t, ok) => { const s = G.current; if (s && s.q && (nr.current.on ? t === nr.current.me : cpu && t === 0)) (ok ? bookRight : bookWrong)(s.q); };
  const nextQ = () => { const s = G.current, rq = cpu && !nr.current.on && !(s && s.sport === 'pen' && s.turn === 1) ? mixRef.current.next() : null; if (rq) return rq; if (!poolRef.current.length) poolRef.current = shuffle(pool0); const q = poolRef.current.pop(); return { ...q, opts: shuffle(q.opts) }; };
  const [screen, setScreen] = useState('select');   // select | game | over
  const [names0, setNames] = useState(() => { try { const n = JSON.parse(localStorage.getItem('rq-sport-names')); if (n && n.length === 2) return n; } catch (e) { /* bỏ qua */ } return ['TEAM RED', 'TEAM BLUE']; });
  const [vs, setVs] = useState('2p'), [lv, setLv] = useState(() => { const v = +localStorage.getItem('rq-arena-level'); return v >= 0 && v < 4 ? v : 1; }), [sport0, setSport] = useState(only || 'pen'), sport = sport0;
  const [ui, setUi] = useState({});   // phần React: câu hỏi, đã chọn, nút góc sút...
  const cvRef = useRef(null), G = useRef(null), timers = useRef([]);
  const later = (ms, f) => { const t = setTimeout(f, ms); timers.current.push(t); return t; };
  const clearAll = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => () => clearAll(), []);
  if (typeof window !== 'undefined' && /[?&]test\b/.test(location.search)) window.__sport = G;   // chỉ dùng khi kiểm thử tự động
  const cpu = vs === 'cpu', L = LEVELS[lv];
  /* ONLINE: chủ phòng (đỏ, t = 0) chạy trận và phát lệnh; máy khách (xanh, t = 1) phát lại */
  const net = useOnline('sport', lessonId), onl = vs === 'online', me = onl && net.guest ? 1 : 0, names = onl ? net.names : names0;
  const nr = useRef({}); nr.current = { on: onl, host: onl && net.host, guest: onl && net.guest, me, send: net.send, delay: net.delay };
  const emit = o => { if (nr.current.host) nr.current.send(o); };
  const mine = t => (nr.current.on ? t === nr.current.me : !(cpu && t === 1));
  const whoOf = t => (nr.current.on ? 'me' : t ? 'p2' : 'me');
  const tName = t => (cpu && t === 1 ? `🤖 ${names[1]}` : names[t]);
  const floatT = (s, x, y, col, size = 20) => G.current && G.current.floats.push({ s, x, y, col, size, t0: performance.now() });
  const hype = v => { if (G.current) G.current.hype = Math.min(1, G.current.hype + v); };
  /* thêm 1 hiệu ứng pixelfx: follow() trả vị trí mới mỗi khung (bám theo bóng / người chạy); life = giây rồi cho tắt dần */
  const addFx = (mod, o = {}, follow = null, life = 0) => { const s = G.current; if (!s) return; s.fx.push({ fx: createFx(mod, { seed: Math.floor(Math.random() * 999), ...o }), follow, life, age: 0 }); };
  const sync = () => setUi(u => ({ ...u, ...(G.current ? { score: G.current.score.slice(), tick: (u.tick || 0) + 1 } : {}) }));

  /* ---------- Bắt đầu ---------- */
  const start = op => {   // op: tên môn do chủ phòng gửi (máy khách)
    const remote = typeof op === 'string'; if (nr.current.guest && !remote) return; const sport = remote ? op : sport0; if (remote) setSport(op); emit({ k: 'start', sp: sport });
    clearAll(); try { if (!onl) localStorage.setItem('rq-sport-names', JSON.stringify(names)); localStorage.setItem('rq-arena-level', String(lv)); } catch (e) { /* bỏ qua */ }
    mixRef.current.reset(); poolRef.current = shuffle(pool0); Juice.playing(true, !cpu); Juice.resetRun(['me', 'p2']);
    G.current = { sport, score: [0, 0], floats: [], parts: [], hype: 0.3, winner: -1, over: false,
      // luân lưu
      turn: 0, kicks: [[], []], phase: 'ask', ball: null, keeper: { x: 160, dive: 0, t0: 0 }, net: 0,
      // đua chạy
      pos: [0, 0], show: [0, 0], stun: [0, 0], boostT: [0, 0],
      // bóng rổ
      qn: 0, streak: [0, 0], fire: [false, false], shots: [], swish: [0, 0], fx: [], ev: null, betting: false, bet: [0, 0], betDone: false, final: null };
    setScreen('game'); setUi({ score: [0, 0] }); sfx('whistle');
    later(700, () => newQuestion());
  };
  const finish = (winner, op) => {
    const s = G.current; if (!s || s.over || (nr.current.guest && !op)) return; emit({ k: 'fin', w: winner, sc: s.score, ps: s.pos }); s.over = true; s.winner = winner; clearAll();
    sfx('whistle3'); later(900, () => { sfx('fanfare'); if (nr.current.on ? mine(winner) : !(cpu && winner === 1)) Juice.win();
      if (winner < 2) { addFx(FX_CONFETTI, { x: 160, y: 178 }); addFx(FX_FIREWORK, { x: 80, y: 110 }); later(700, () => addFx(FX_FIREWORK, { x: 240, y: 110, palette: TEAM_PAL[winner] })); } });
    later(500, () => { setScreen('over'); setUi(u => ({ ...u, q: null, aim: false, score: s.score.slice() })); });
  };

  /* ---------- Câu hỏi ---------- */
  const newQuestion = op => {   // op: lệnh bet0 / ev từ chủ phòng
    const s = G.current; op = op && op.k ? op : null; if (!s || s.over || (nr.current.guest && !op)) return;
    if (op) s.qn = op.n - 1;
    if (s.sport === 'bas') {
      s.ev = null; const n = s.qn + 1;   // số thứ tự câu sắp hỏi
      if (n === 8 && !s.betDone) {   // CÂU CUỐI: đặt cược trước
        emit({ k: 'bet0', n }); s.betting = true; s.bet = [0, 0]; s.q = null; floatT('FINAL BET!', 160, 96, '#ffd166', 30); sfx('fire');
        setUi(u => ({ ...u, q: null, betting: true, bet: [0, 0], ev: null, score: s.score.slice() }));
        if (cpu) later(rnd(1200, 2400), () => placeBet(1, Math.floor(Math.random() * BETS.length)));
        return;
      }
      if (n === 4 || n === 7) {   // SỰ KIỆN NGẪU NHIÊN
        const pool = BAS_EVENTS.filter(e => e.id !== 'flip' || s.score[0] !== s.score[1]), e = op ? BAS_EVENTS.find(x => x.id === op.id) : pool[Math.floor(Math.random() * pool.length)];
        s.ev = { ...e, under: op ? op.u : s.score[0] < s.score[1] ? 0 : 1 }; emit({ k: 'ev', n, id: e.id, u: s.ev.under }); floatT(e.banner, 160, 96, e.col, 30); sfx('whistle');
        setUi(u => ({ ...u, q: null, ev: { label: e.label, note: e.note + (e.id === 'flip' ? ` (${tName(s.ev.under)})` : '') } }));
        later(1300, () => openQuestion()); return;
      }
    }
    openQuestion();
  };
  const openQuestion = op => {
    const s = G.current; if (!s || s.over || (nr.current.guest && !op)) return; const q = op ? op.q : nextQ(), qid = op ? op.id : Math.random();
    emit({ k: 'q', id: qid, q: { q: q.q, opts: q.opts, ans: q.ans, tag: q.tag }, n: s.qn, tn: s.turn, sc: s.score, ps: s.pos, kk: s.kicks.map(k => k.join('')) });
    s.q = q; s.qid = qid; s.answered = [false, false]; s.right = [false, false]; s.firstRight = -1;
    const fast = s.ev && s.ev.id === 'fast';
    const T = (fast ? 0 : Juice.clock()) + (s.sport === 'pen' ? 15000 : s.sport === 'run' ? 10000 : fast ? 7000 : 12000); s.deadline = performance.now() + T; s.qT = T;
    setUi(u => ({ ...u, q, qid, picked: [-1, -1], aim: false, turn: s.turn, score: s.score.slice(), msg: '', final: !!s.final, reveal: false, ev: s.ev ? u.ev : null }));
    if (cpu) cpuThink(qid, fast ? 0.5 : 1);
  };
  const placeBet = (t, k, op) => {
    const s = G.current; if (!s || s.over || !s.betting || s.bet[t] || !BETS[k]) return;
    if (nr.current.on && !op) { if (t !== nr.current.me) return; if (nr.current.guest) { sfx('click'); nr.current.send({ k: 'bet', i: k }); return; } }
    emit({ k: 'bet', t, i: k });
    s.bet[t] = BETS[k]; sfx('correct'); setUi(u => ({ ...u, bet: s.bet.slice() }));
    if (s.bet[0] && s.bet[1]) {
      s.betting = false; s.betDone = true; s.final = { stake: [0, 1].map(i => stakeOf(s.score[i], s.bet[i])), res: [null, null] };
      floatT('FINAL!', 160, 96, '#ffd166', 34); sfx('whistle');
      setUi(u => ({ ...u, betting: false, stake: s.final.stake.slice() })); later(900, () => openQuestion());
    }
  };
  /* chấm câu cuối: đúng → ném bóng +điểm cược; sai / hết giờ → −điểm cược */
  const resolveFinal = op => {
    const s = G.current; if (!s || s.over || !s.final || s.final.done || (nr.current.guest && op !== true)) return; emit({ k: 'res' }); const f = s.final; f.done = true;
    setUi(u => ({ ...u, reveal: true }));
    [0, 1].forEach(t => later(300 + t * 700, () => {
      const ok = f.res[t] === true;
      if (mine(t)) { if (ok) Juice.correct({ who: whoOf(t), quiet: true }); else Juice.miss({ who: whoOf(t) }); }
      if (ok) { s.shots.push({ t, make: true, fire: true, pts: f.stake[t], t0: performance.now(), dur: 900 }); sfx('throw'); }
      else { s.shots.push({ t, make: false, t0: performance.now(), dur: 900 }); sfx('throw'); later(900, () => { s.score[t] = Math.max(0, s.score[t] - f.stake[t]); floatT(`−${f.stake[t]} ĐIỂM CƯỢC`, t ? 240 : 80, 92, '#ff8a8a', 16); sync(); }); }
    }));
    later(2900, () => { s.final = null; endBasQ(); });
  };
  const cpuThink = (qid, k = 1) => {
    const s = G.current; if (!s || s.sport === 'pen' && s.turn !== 1) return;
    later(rnd(L.min, L.max) * (s.sport === 'pen' ? 0.6 : 1) * k, () => {
      const c = G.current; if (!c || c.over || c.qid !== qid || c.answered[1]) return;
      const good = c.q.opts.indexOf(c.q.ans), i = Math.random() < L.acc ? good : shuffle(c.q.opts.map((_, k) => k).filter(k => k !== good))[0];
      answer(1, i, true);
    });
  };
  const answer = (t, i, fromCpu = false, op = false) => {
    const s = G.current; if (!s || s.over || !s.q || s.answered[t] || i >= s.q.opts.length) return;
    if (nr.current.on && !op) {
      if (t !== nr.current.me || (s.sport === 'pen' && (t !== s.turn || s.phase !== 'ask'))) return;
      if (nr.current.guest) { nr.current.send({ k: 'a', i, id: s.qid }); return; }
      const id = s.qid; later(s.sport === 'pen' ? 0 : nr.current.delay(), () => { if (G.current && G.current.qid === id) latest.current.answer(0, i, false, true); }); return;   // hoãn bằng độ trễ mạng cho công bằng
    }
    if (cpu && t === 1 && !fromCpu) return;
    if (s.sport === 'pen' && (t !== s.turn || s.phase !== 'ask')) return;
    emit({ k: 'a', t, i }); s.answered[t] = true; const ok = s.q.opts[i] === s.q.ans; s.right[t] = ok; book(t, ok);
    setUi(u => { const p = (u.picked || [-1, -1]).slice(); p[t] = i; return { ...u, picked: p }; });
    if (mine(t) && !s.final) { if (ok) Juice.correct({ who: whoOf(t), quiet: true }); else Juice.miss({ who: whoOf(t) }); }   // câu cuối: chấm lúc cả 2 chốt
    if (s.sport === 'pen') penAnswer(t, ok);
    else if (s.sport === 'run') runAnswer(t, ok);
    else basAnswer(t, ok);
  };

  /* ---------- ⚽ Luân lưu ---------- */
  const penAnswer = (t, ok) => {
    const s = G.current;
    if (!ok) { sfx('wrong'); later(500, () => shoot(t, -1)); return; }
    sfx('correct'); s.phase = 'aim'; s.aimDeadline = performance.now() + 6000; setUi(u => ({ ...u, aim: true }));
    if (cpu && t === 1) later(rnd(500, 1100), () => shoot(1, Math.floor(Math.random() * 3)));
  };
  const shoot = (t, side, op) => {   // side: 0 trái, 1 giữa, 2 phải, -1 sai → sút ra ngoài; op: cú sút do chủ phòng tính
    const s = G.current; if (!s || s.over || (s.phase !== 'aim' && s.phase !== 'ask') || t !== s.turn) return;
    if (nr.current.guest && !op) { if (t === nr.current.me && side >= 0 && s.phase === 'aim') nr.current.send({ k: 's', i: side, id: s.qid }); return; }
    s.phase = 'fly'; setUi(u => ({ ...u, aim: false }));
    const kd = op ? op.kd : Math.floor(Math.random() * 3), saved = op ? op.sv : side >= 0 && kd === side && Math.random() < 0.5;
    const target = op ? op.tg : side < 0 ? (Math.random() < 0.5 ? { x: Math.random() < 0.5 ? 92 : 228, y: rnd(66, 96) } : { x: rnd(120, 200), y: 52 }) : { x: [122, 160, 198][side], y: [92, 84, 92][side] + rnd(-6, 6) };
    emit({ k: 'sh', t, i: side, kd, sv: saved, tg: target });
    s.ball = { x0: 160, y0: 158, ...target, t0: performance.now(), dur: 650, saved, res: side < 0 ? 'miss' : saved ? 'save' : 'goal' };
    s.keeper = { x: 160, dive: [-1, 0, 1][kd], t0: performance.now() + 120 };
    s.kickT = performance.now(); sfx('kick');
    later(650, () => {
      const r = s.ball.res; s.kicks[t].push(r === 'goal' ? 'G' : 'X');
      const bx = s.ball.x, by = s.ball.y;
      if (r === 'goal') { addFx(FX_BURST, { x: bx, y: by + 6, palette: TEAM_PAL[t] }); addFx(FX_FIREWORK, { x: rnd(40, 280), y: 82, palette: TEAM_PAL[t] }); }
      else if (r === 'save') addFx(FX_POW, { x: bx, y: by + 10 });
      else addFx(FX_POOF, { x: bx, y: by + 8 });
      if (r === 'goal') { s.score[t]++; s.net = performance.now(); sfx('net'); later(80, () => sfx('bigcheer')); floatT('GOAL!', 160, 70, '#ffd60a', 34); hype(0.8); }
      else if (r === 'save') { sfx('save'); later(100, () => sfx('cheer')); floatT('SAVED!', 160, 70, '#7df9ff', 28); hype(0.4); }
      else { sfx('miss'); sfx('boo'); floatT('MISS!', 160, 70, '#ff8a8a', 30); }
      sync(); later(1500, nextKick);
    });
  };
  const nextKick = () => {
    const s = G.current; if (!s || s.over || nr.current.guest) return;
    const [a, b] = s.kicks.map(k => k.length), [ga, gb] = s.score, R = 5;
    // kết thúc sớm trong 5 lượt đầu
    if (a <= R && b <= R) {
      const leftA = R - a, leftB = R - b;
      if (ga > gb + leftB || gb > ga + leftA) return finish(ga > gb ? 0 : 1);
      if (a === R && b === R && ga !== gb) return finish(ga > gb ? 0 : 1);
    } else if (a === b && ga !== gb) return finish(ga > gb ? 0 : 1);   // luân lưu nối dài
    if (a === b && a >= 10) return finish(ga === gb ? 2 : ga > gb ? 0 : 1);   // quá 10 lượt: hòa
    s.turn = a > b ? 1 : 0; s.phase = 'ask'; s.ball = null; s.keeper = { x: 160, dive: 0, t0: 0 };
    if (a === R && b === R) { floatT('LUÂN LƯU NỐI DÀI!', 160, 100, '#ffd166', 18); }
    sfx('whistle'); newQuestion();
  };

  /* ---------- 🏃 Đua chạy ---------- */
  const runAnswer = (t, ok) => {
    const s = G.current, now = performance.now();
    if (ok) {
      const first = s.firstRight < 0; if (first) s.firstRight = t;
      s.pos[t] = Math.min(100, s.pos[t] + (first ? 14 : 7)); s.boostT[t] = now; sfx(first ? 'turbo' : 'correct');
      if (first) addFx(FX_FIREBALL, { radius: 4, light: 0.8 }, () => ({ x: 30 + s.show[t] * 2.5 - 2, y: (t ? 150 : 114) - 12 }), 0.9);
      floatT(first ? 'TURBO!' : '+7m', 40 + s.show[t] * 2.5, t ? 128 : 92, first ? '#ffd60a' : '#9be7ff', first ? 24 : 16); hype(first ? 0.5 : 0.2);
    } else { s.stun[t] = now + 1500; sfx('trip'); addFx(FX_THUD, { x: 30 + s.show[t] * 2.5 + 4, y: t ? 150 : 114 }); floatT('VẤP NGÃ!', 40 + s.show[t] * 2.5, t ? 128 : 92, '#ff8a8a', 18); }
    if (s.answered[0] && s.answered[1]) later(900, () => newQuestion());
  };
  /* ---------- 🏀 Bóng rổ ---------- */
  const basAnswer = (t, ok) => {
    const s = G.current;
    if (s.final) { s.final.res[t] = ok; sfx('click'); if (s.answered[0] && s.answered[1]) later(400, () => resolveFinal()); return; }
    if (ok) {
      s.streak[t]++; const onFire = s.streak[t] >= 3; if (onFire && !s.fire[t]) { s.fire[t] = true; floatT('🔥 ON FIRE!', t ? 240 : 80, 60, '#ff7b00', 22); sfx('fire'); }
      const mul = s.ev && (s.ev.id === 'dbl' || (s.ev.id === 'flip' && s.ev.under === t)) ? 2 : 1;
      const shot = { t, make: true, fire: s.fire[t], pts: (s.fire[t] ? 3 : 2) * mul, t0: performance.now(), dur: 900 }; s.shots.push(shot); sfx('throw');
      if (mul > 1) floatT('x2 ĐIỂM!', t ? 240 : 80, 76, s.ev.col, 18);
      if (shot.fire) addFx(FX_FIREBALL, { radius: 3, light: 0.7 }, () => shot.cur, 0.9);
    } else { s.streak[t] = 0; s.fire[t] = false; s.shots.push({ t, make: false, t0: performance.now(), dur: 900 }); sfx('throw'); }
    if (s.answered[0] && s.answered[1]) later(1500, endBasQ);
  };
  const endBasQ = () => {
    const s = G.current; if (!s || s.over || nr.current.guest || s.basDone === s.qid) return; s.basDone = s.qid; s.qn++;
    if (s.qn >= 8 && s.score[0] !== s.score[1]) return finish(s.score[0] > s.score[1] ? 0 : 1);
    if (s.qn >= 11) return finish(2);
    if (s.qn >= 8) floatT('SUDDEN DEATH!', 160, 100, '#ffd166', 20);
    newQuestion();
  };

  /* ONLINE: nhận lệnh */
  const timeOut = () => {   // hết giờ câu hỏi
    const s = G.current; emit({ k: 'to' }); floatT('HẾT GIỜ!', 160, 110, '#ff8a8a', 18);
    if (s.sport === 'pen') { s.answered[s.turn] = true; sfx('wrong'); if (!nr.current.guest) shoot(s.turn, -1); return; }
    if (s.final) { [0, 1].forEach(t => { if (!s.answered[t]) s.final.res[t] = false; }); s.answered = [true, true]; resolveFinal(); return; }
    s.answered = [true, true]; sfx('wrong'); later(700, () => (s.sport === 'run' ? newQuestion() : endBasQ()));
  };
  const latest = useRef({}); latest.current = { answer, timeOut, shoot };
  net.onMsg(o => {
    const s = G.current;
    if (o.k === 'gone' || (o.k === 'menu' && nr.current.guest)) { clearAll(); G.current = null; setUi({}); setScreen('select'); return; }
    if (nr.current.host) {
      if (!s || !Number.isInteger(o.i) || o.i < 0) return;
      if (o.k === 'a' && o.id === s.qid) answer(1, o.i, false, true);
      else if (o.k === 'bet') placeBet(1, o.i, true);
      else if (o.k === 's' && o.id === s.qid && s.phase === 'aim' && o.i < 3) shoot(1, o.i);
      return;
    }
    if (o.k === 'start') { if (SPORTS.some(x => x.id === o.sp)) start(o.sp); return; }
    if (!s) return;
    if (o.k === 'q') {
      s.score = o.sc.slice(); s.pos = o.ps.slice(); s.qn = o.n; s.turn = o.tn; s.kicks = (o.kk || ['', '']).map(k => k.split('')); if (s.ev && s.evN !== o.n) s.ev = null;
      if (s.sport === 'pen') { s.phase = 'ask'; s.ball = null; s.keeper = { x: 160, dive: 0, t0: 0 }; sfx('whistle'); }
      if (s.sport === 'bas' && s.qn >= 8) floatT('SUDDEN DEATH!', 160, 100, '#ffd166', 20);
      if (s.final && s.final.done) s.final = null;
      openQuestion(o);
    } else if (o.k === 'bet0' || o.k === 'ev') { newQuestion(o); s.evN = s.qn; }
    else if (o.k === 'bet') placeBet(o.t, o.i, true);
    else if (o.k === 'a') answer(o.t, o.i, false, true);
    else if (o.k === 'sh') shoot(o.t, o.i, o);
    else if (o.k === 'to') timeOut();
    else if (o.k === 'res') resolveFinal(true);
    else if (o.k === 'fin') { s.score = o.sc.slice(); s.pos = o.ps.slice(); finish(o.w, true); }
  });

  /* hết giờ câu hỏi */
  useEffect(() => {
    if (screen !== 'game') return;
    const iv = setInterval(() => {
      const s = G.current; if (!s || s.over || !s.q) return; const now = performance.now();
      const grace = nr.current.host ? nr.current.delay() + 150 : 0;   // online: chờ thêm độ trễ mạng
      if (nr.current.guest) { /* máy khách đợi lệnh của chủ phòng */ }
      else if (s.sport === 'pen') {
        if (s.phase === 'ask' && now > s.deadline + grace) latest.current.timeOut();
        if (s.phase === 'aim' && now > s.aimDeadline + grace) latest.current.shoot(s.turn, Math.floor(Math.random() * 3));
      } else if (now > s.deadline + grace && !(s.answered[0] && s.answered[1])) latest.current.timeOut();
      setUi(u => ({ ...u, left: Math.max(0, Math.ceil(((s.phase === 'aim' ? s.aimDeadline : s.deadline) - now) / 1000)) }));
    }, 250);
    return () => clearInterval(iv);
  }, [screen]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (screen === 'game') seeFrame(); }, [screen]);
  /* phím: RED 1-4 · BLUE 7-0 */
  useEffect(() => {
    if (screen !== 'game') return;
    const kd = e => {
      const s = G.current; if (!s || e.repeat || e.target.tagName === 'INPUT') return;
      if (nr.current.on) { const i = Math.max(KEYS[0].indexOf(e.key), KEYS[1].indexOf(e.key)), t = nr.current.me; if (i < 0) return; e.preventDefault();
        if (s.betting) placeBet(t, i); else if (s.sport === 'pen' && s.phase === 'aim') { if (i < 3 && t === s.turn) shoot(t, i); } else answer(t, i); return; }
      for (let t = 0; t < 2; t++) { const i = KEYS[t].indexOf(e.key); if (i < 0) continue; e.preventDefault();
        if (s.betting) { if (i < 3 && !(cpu && t === 1)) placeBet(t, i); }
        else if (s.sport === 'pen' && s.phase === 'aim') { if (i < 3 && t === s.turn && !(cpu && t === 1)) shoot(t, i); }
        else answer(t, i); }
    };
    addEventListener('keydown', kd); return () => removeEventListener('keydown', kd);
  }, [screen, cpu]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- Vòng vẽ ---------- */
  useEffect(() => {
    if (screen === 'select') return; let raf, last = performance.now();
    const loop = () => {
      const cv = cvRef.current, s = G.current; if (!cv || !s) { raf = requestAnimationFrame(loop); return; }
      const g = cv.getContext('2d'), now = performance.now(), dt = Math.min(50, now - last); last = now;
      g.setTransform(AK, 0, 0, AK, 0, 0); g.imageSmoothingEnabled = false; s.hype = Math.max(0.15, s.hype - dt / 4000);
      if (s.sport === 'pen') drawPen(g, s, now); else if (s.sport === 'run') drawRun(g, s, now, dt); else drawBas(g, s, now);
      // lớp hiệu ứng pixelfx (vẽ vào khung 320×180 riêng rồi chồng lên)
      if (s.fx && s.fx.length) {
        clearFrame(FXF);
        s.fx.forEach(o => { o.age += dt / 1000; if (o.follow) { const p = o.follow(); if (p) Object.assign(o.fx.options, p); } if (o.life && o.age > o.life) o.fx.stop(); o.fx.update(dt / 1000); o.fx.draw(FXF); });
        s.fx = s.fx.filter(o => !o.fx.done());
        composite(FXF, FXI.data, null); FXC.getContext('2d').putImageData(FXI, 0, 0); g.drawImage(FXC, 0, 0);
      }
      // chữ bay
      s.floats = s.floats.filter(f => now - f.t0 < 1300);
      s.floats.forEach(f => { const k = (now - f.t0) / 1300; g.globalAlpha = 1 - k * k; txt(g, f.s, f.x, f.y - k * 26, f.size * (k < 0.12 ? 0.6 + k * 3.3 : 1), f.col); g.globalAlpha = 1; });
      // pháo giấy
      s.parts = s.parts.filter(p => now - p.t0 < p.life);
      s.parts.forEach(p => { const k = (now - p.t0) / 1000; g.fillStyle = p.c; g.fillRect(p.x + p.vx * k * 60, p.y + p.vy * k * 60 + 40 * k * k, 2, 2); });
      if (s.over && s.winner < 2 && Math.random() < 0.5) s.parts.push({ x: rnd(0, AW), y: -2, vx: rnd(-0.3, 0.3), vy: rnd(0.5, 1.2), c: ['#ffd60a', '#ff3d3d', '#3db7ff', '#2bff88', '#fff'][Math.floor(rnd(0, 5))], t0: now, life: 3000 });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, [screen]); // eslint-disable-line react-hooks/exhaustive-deps

  function drawPen(g, s, now) {
    crowd(g, 16, 58, now, s.hype);
    // mặt cỏ có sọc + vạch
    if (!veNen(g, 'sanco', 0, 58, AW, 122)) for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#3f9b3a' : '#4aab44'; g.fillRect(0, 58 + i * 16, AW, 16); }
    g.fillStyle = '#e8f5e9'; g.fillRect(0, 110, AW, 2); g.fillRect(60, 110, 2, 70); g.fillRect(258, 110, 2, 70); g.fillRect(60, 140, 200, 1);
    g.fillStyle = '#fff'; g.fillRect(158, 157, 4, 2);
    // khung thành + lưới rung
    const shake = now - s.net < 500 ? Math.sin(now / 25) * 2 * (1 - (now - s.net) / 500) : 0;
    g.fillStyle = 'rgba(255,255,255,.25)'; for (let x = 104; x <= 216; x += 6) g.fillRect(x + shake * ((x - 160) / 56), 64, 1, 46); for (let y = 64; y <= 110; y += 6) g.fillRect(104, y + shake, 112, 1);
    g.fillStyle = '#fff'; g.fillRect(100, 60, 120, 4); g.fillRect(100, 60, 4, 51); g.fillRect(216, 60, 4, 51);
    // thủ môn (màu đội đang bắt)
    const K = s.keeper, kt = K.t0 ? Math.max(0, Math.min(1, (now - K.t0) / 380)) : 0, kc = COL[1 - s.turn];
    const kx = 160 + K.dive * 34 * kt, ky = 109 - (K.dive ? Math.sin(kt * Math.PI) * 8 : 0);
    const diving = K.dive && kt > 0.15;
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(kx - 12, 109, 24, 2);
    (diving ? spr(g, 2, 1, kx, ky + 4, 32, { flip: K.dive < 0 }) : spr(g, 2, 0, kx, 111, 32))
      || player(g, kx, ky, { main: '#f4d03f', dark: kc.dark }, now, K.dive ? 'dive' : 'stand', { gloves: true, ang: K.dive * kt * 1.2, s: 1.15 });
    // bóng
    const B = s.ball; let bx = 160, by = 158, bs = 1;
    if (B) { const k = Math.min(1, (now - B.t0) / B.dur), e = B.saved ? Math.min(k, 0.85) : k; bx = B.x0 + (B.x - B.x0) * e; by = B.y0 + (B.y - B.y0) * e - Math.sin(e * Math.PI) * 18; bs = 1 - 0.45 * e; if (B.saved && k >= 0.85) { const r = (k - 0.85) / 0.15; by += r * 20; bx += (B.x < 160 ? -1 : 1) * r * 10; } }
    // cầu thủ sút (nhìn từ sau lưng)
    const kk = s.kickT && now - s.kickT < 550;
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(s.turn ? 154 : 140, 172, 26, 3);
    spr(g, 3, s.turn * 2 + (kk ? 1 : 0), s.turn ? (kk ? 164 : 168) : (kk ? 156 : 152), 176, 50) || player(g, kk ? 156 : 152, 174, COL[s.turn], now, kk ? 'kick' : 'back', { s: 1.5 });
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(bx - 3 * bs, (B ? Math.max(by, B.y) : 158) + 3, 6 * bs, 2);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(bx, by, 3.2 * bs, 0, 7); g.fill(); g.fillStyle = '#222'; g.fillRect(bx - 1 * bs, by - 1 * bs, 2 * bs, 2 * bs);
    // bảng tỷ số + chấm từng lượt
    board(g, names, s.score[0], s.score[1], 'PENALTY', now);
    for (let t = 0; t < 2; t++) for (let i = 0; i < Math.max(5, s.kicks[t].length); i++) {
      const r = s.kicks[t][i], x = t ? AW - 112 + i * 9 : 8 + i * 9, y = 20;
      g.fillStyle = r === 'G' ? '#2bff88' : r === 'X' ? '#ff3d3d' : '#555'; g.fillRect(x, y, 6, 6); g.fillStyle = '#000'; g.fillRect(x, y + 6, 6, 1);
    }
    if (!s.over && s.phase !== 'fly') txt(g, `⚽ ${tName(s.turn)} SÚT`, 160, 33, 12, COL[s.turn].light);
  }
  function drawRun(g, s, now, dt) {
    crowd(g, 16, 70, now, s.hype);
    if (!veNen(g, 'duongchay', 0, 70, AW, 110)) { g.fillStyle = '#5fae4e'; g.fillRect(0, 70, AW, 14); g.fillStyle = '#b5523b'; g.fillRect(0, 84, AW, 74); g.fillStyle = '#5fae4e'; g.fillRect(0, 158, AW, 22); }
    g.fillStyle = '#fff'; g.fillRect(0, 84, AW, 1); g.fillRect(0, 121, AW, 1); g.fillRect(0, 157, AW, 1);
    const X = m => 30 + m * 2.5;
    for (let m = 0; m <= 100; m += 10) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(X(m), 84, 1, 73); txt(g, `${m}`, X(m), 165, 8, '#fff'); }
    for (let y = 84; y < 157; y += 4) { g.fillStyle = (y / 4) % 2 ? '#000' : '#fff'; g.fillRect(X(100), y, 2, 4); g.fillStyle = (y / 4) % 2 ? '#fff' : '#000'; g.fillRect(X(100) + 2, y, 2, 4); }
    for (let t = 0; t < 2; t++) {
      const before = s.show[t]; if (!s.over || s.show[t] < s.pos[t]) s.show[t] = Math.min(s.pos[t], s.show[t] + dt * (now - s.boostT[t] < 900 ? 0.03 : 0.012));
      const moving = s.show[t] < s.pos[t] - 0.05, stunned = now < s.stun[t], x = X(s.show[t]), y = t ? 150 : 114;
      if (moving && now - s.boostT[t] < 900) { for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x - 14 - k * 6, y - 18 + k * 4, 8, 1); } if (Math.random() < 0.5) s.parts.push({ x: x - 6, y: y - 2, vx: -0.4, vy: -0.1, c: '#d9a07a', t0: now, life: 400 }); }
      if (moving && Math.floor(now / 140) !== Math.floor((now - dt) / 140)) sfx('step');
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 9, y - 1, 18, 2);
      const fr = 1 + (Math.floor((now + t * 70) / (moving ? 90 : 160)) % 2);
      spr(g, t, fr, x, stunned ? y + 2 : y + 1, 40, { rot: stunned ? 1.35 : 0 }) || player(g, x, y, COL[t], now, stunned ? 'fall' : moving || !s.over ? 'run' : 'stand', { s: 1.3, ph: t * 2, skin: t ? 2 : 0 });
      if (stunned) txt(g, '💫', x + 6, y - 30, 10, '#fff');
      if (!s.over && before < 100 && s.show[t] >= 100 && s.winner < 0) { floatT('🏁 VỀ ĐÍCH!', X(100) - 20, y - 30, '#ffd60a', 18); finish(t); }
    }
    board(g, names, `${Math.floor(s.show[0])}m`, `${Math.floor(s.show[1])}m`, '100M', now);
  }
  function drawBas(g, s, now) {
    crowd(g, 16, 62, now, s.hype, '#1d1b2f');
    if (!veNen(g, 'sanbong', 0, 62, AW, 118)) { g.fillStyle = '#c98b4b'; g.fillRect(0, 62, AW, 118); for (let x = 0; x < AW; x += 16) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(x, 62, 1, 118); } }
    g.fillStyle = '#f5f5f5'; g.fillRect(159, 62, 2, 118); g.strokeStyle = '#f5f5f5'; g.lineWidth = 1.5; g.beginPath(); g.arc(160, 130, 22, 0, 7); g.stroke();
    g.beginPath(); g.arc(24, 130, 70, -1.2, 1.2); g.stroke(); g.beginPath(); g.arc(AW - 24, 130, 70, Math.PI - 1.2, Math.PI + 1.2); g.stroke();
    // 2 rổ
    const HOOP = [{ x: 30, y: 82 }, { x: AW - 30, y: 82 }];
    HOOP.forEach((h, t) => {
      const d = t ? 1 : -1; g.fillStyle = '#ddd'; g.fillRect(h.x + d * 8 - 1, h.y - 22, 3, 30); g.fillStyle = '#555'; g.fillRect(h.x + d * 10, h.y - 20, 2, 98);
      g.fillStyle = '#fff'; g.fillRect(h.x + d * 6 - (t ? 0 : 3), h.y - 24, 4, 18);
      const sw = now - s.swish[t] < 400 ? Math.sin(now / 30) * 2 : 0;
      g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) g.fillRect(h.x - 6 + i * 3 + sw * (i - 2) * 0.3, h.y + 1, 1, 8 + (i % 2) + sw);
      g.fillStyle = '#ff6b1a'; g.fillRect(h.x - 7, h.y - 1, 14, 2);
    });
    // cầu thủ + bóng bay
    const SH = [{ x: 108, y: 160 }, { x: AW - 108, y: 160 }];
    for (let t = 0; t < 2; t++) { const sh = s.shots.some(o => o.t === t && now - o.t0 < 300);
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(SH[t].x - 10, SH[t].y - 1, 20, 3);
      spr(g, t, sh ? 3 : 4, SH[t].x, SH[t].y + 1 - (sh ? 6 : 0), sh ? 54 : 46) || player(g, SH[t].x, SH[t].y, COL[t], now, sh ? 'shoot' : 'stand', { s: 1.4, flip: t === 0, skin: t ? 3 : 1 });
      if (s.fire[t]) { for (let k = 0; k < 3; k++) { g.fillStyle = k ? '#ffd166' : '#ff5a1c'; g.fillRect(SH[t].x - 4 + rnd(-3, 3), SH[t].y - 44 - rnd(0, 6), 2, 3); } } }
    s.shots = s.shots.filter(o => now - o.t0 < o.dur + 600);
    s.shots.forEach(o => {
      const k = Math.min(1, (now - o.t0) / o.dur), h = HOOP[o.t], st = SH[o.t], ex = o.make ? h.x : h.x + (o.t ? -9 : 9), ey = h.y - 2;
      let x = st.x + (ex - st.x) * k, y = st.y - 40 + (ey - st.y + 40) * k - Math.sin(k * Math.PI) * 50;
      if (k >= 1) { const r = Math.min(1, (now - o.t0 - o.dur) / 600); if (o.make) { y = ey + r * 30; x = ex; } else { x = ex + (o.t ? -1 : 1) * r * 30; y = ey - Math.sin(r * Math.PI) * 14 + r * 40; } }
      if (k >= 1 && !o.done) { o.done = true; const S = G.current;
        addFx(o.make ? FX_BURST : FX_POOF, o.make ? { x: h.x, y: h.y + 4, palette: o.fire ? GOLD_PAL : TEAM_PAL[o.t] } : { x: ex, y: ey + 4 });
        if (o.make) { S.score[o.t] += o.pts; S.swish[o.t] = now; sfx('swish'); later(60, () => sfx('cheer')); floatT(o.fire ? `FIRE SWISH! +${o.pts}` : `SWISH! +${o.pts}`, h.x + (o.t ? -40 : 40), 70, o.fire ? '#ff7b00' : '#ffd60a', 18); hype(0.6); }
        else { sfx('rim'); floatT('MISS!', h.x + (o.t ? -40 : 40), 70, '#ff8a8a', 18); }
        sync(); }
      if (o.fire && k < 1) for (let i = 1; i < 5; i++) { const kk = Math.max(0, k - i * 0.03), tx = st.x + (ex - st.x) * kk, ty = st.y - 40 + (ey - st.y + 40) * kk - Math.sin(kk * Math.PI) * 50; g.globalAlpha = 0.6 - i * 0.12; g.fillStyle = i % 2 ? '#ffd166' : '#ff5a1c'; g.fillRect(tx - 2, ty - 2, 4, 4); g.globalAlpha = 1; }
      o.cur = { x, y, angle: Math.atan2(y - (o.py ?? y), x - (o.px ?? x - 1)) }; o.px = x; o.py = y;
      g.fillStyle = o.fire ? '#ff5a1c' : '#e8772e'; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); g.fillStyle = '#4a2008'; g.fillRect(x - 3.5, y - 0.5, 7, 1); g.fillRect(x - 0.5, y - 3.5, 1, 7);
    });
    board(g, names, s.score[0], s.score[1], `CÂU ${Math.min(s.qn + 1, Math.max(8, s.qn + 1))}/8`, now);
  }

  /* ---------- Giao diện ---------- */
  const BTN = 'font-pixel text-xl min-h-[44px] px-3 border-4 border-black shadow-[0_0_0_3px_#fff] disabled:opacity-40';
  if (screen === 'select') return (
    <div className="max-w-4xl mx-auto p-3 sm:p-4" data-sport="select">
      <div className="bg-slate-900 border-4 border-white shadow-[8px_8px_0_#000] p-3 sm:p-4">
        <h2 className="font-pixel text-3xl text-yellow-300 text-center leading-none">{only === 'pen' ? '⚽ LUÂN LƯU 2 ĐỘI' : '🏆 ĐẤU TRƯỜNG THỂ THAO 16-BIT'}</h2>
        <p className="text-center text-slate-300 text-[14px] mt-1">{only === 'pen' ? 'Trả lời đúng để được chọn góc sút: Trái, Giữa hoặc Phải!' : 'Trả lời câu hỏi đọc hiểu & từ vựng của bài để ghi bàn, tăng tốc, ném rổ!'}</p>
        {!onl && <div className="grid sm:grid-cols-2 gap-2 mt-3">
          {[0, 1].map(t => (
            <label key={t} className="block border-4 p-2" style={{ borderColor: COL[t].main, background: COL[t].dark + '55' }}>
              <span className="font-pixel text-xl" style={{ color: COL[t].light }}>{t ? '🔵 Tên đội 2' : '🔴 Tên đội 1'} {t === 1 && cpu ? '(máy)' : ''} · phím {KEYS[t].join(' ')}</span>
              <input type="text" maxLength={14} value={names[t]} data-name={t} onChange={e => { const n = names.slice(); n[t] = e.target.value.toUpperCase(); setNames(n); }}
                className="mt-1 w-full font-pixel text-2xl bg-black text-white border-2 border-slate-500 px-2 py-1 uppercase" />
            </label>))}
        </div>}
        <div className="flex flex-wrap gap-2 justify-center mt-3">
          <button type="button" className={`${BTN} ${vs === '2p' ? 'bg-yellow-300 text-black' : 'bg-slate-700 text-white'}`} onClick={() => { sfx('click'); if (onl) net.leave(); setVs('2p'); }} data-vs="2p">👥 2 ĐỘI CÙNG MÁY</button>
          <button type="button" className={`${BTN} ${vs === 'cpu' ? 'bg-yellow-300 text-black' : 'bg-slate-700 text-white'}`} onClick={() => { sfx('click'); if (onl) net.leave(); setVs('cpu'); }} data-vs="cpu">🤖 ĐẤU VỚI MÁY</button>
          {!offline && <button type="button" className={`${BTN} ${onl ? 'bg-yellow-300 text-black' : 'bg-slate-700 text-white'}`} onClick={() => { sfx('click'); setVs('online'); }} data-vs="online">🌐 ONLINE 2 MÁY</button>}
        </div>
        {onl && <OnlineLobby net={net} sfx={sfx} what="Chọn môn rồi bấm VÀO SÂN." />}
        {cpu && <div className="flex flex-wrap gap-2 justify-center mt-2" data-levels>
          {LEVELS.map((l, i) => <button key={l.id} type="button" title={l.note} className={`${BTN} text-lg ${lv === i ? 'bg-fuchsia-400 text-black' : 'bg-slate-800 text-white'}`} onClick={() => { sfx('click'); setLv(i); }} data-lv={i}>{l.icon} {l.name}</button>)}
          <p className="w-full text-center text-[13px] text-slate-300">{L.icon} {L.name}: {L.note}</p>
        </div>}
        <div className="grid sm:grid-cols-3 gap-2 mt-3">
          {SPORTS.filter(sp => !only || sp.id === only).map(sp => (
            <button key={sp.id} type="button" disabled={onl && net.guest} onClick={() => { sfx('click'); setSport(sp.id); }} data-pick={sp.id}
              className={`text-left border-4 p-3 ${sport === sp.id ? 'border-yellow-300 bg-indigo-900 shadow-[0_0_16px_#fde047]' : 'border-slate-600 bg-slate-950'}`}>
              <span className="block text-4xl">{sp.icon}</span>
              <span className="block font-pixel text-2xl text-white leading-none mt-1">{sp.name}</span>
              <span className="block text-[13px] text-slate-300 mt-1 leading-snug">{sp.desc}</span>
            </button>))}
        </div>
        <div className="text-center mt-4"><button type="button" className={`${BTN} text-3xl bg-gradient-to-r from-red-500 to-blue-500 text-white px-6`} onClick={() => start()} disabled={onl && !(net.host && net.ready)} data-start>{onl && net.guest ? '⏳ CHỜ CHỦ PHÒNG' : '▶ VÀO SÂN!'}</button></div>
      </div>
    </div>
  );

  const s = G.current || {}, q = ui.q, picked = ui.picked || [-1, -1], over = screen === 'over';
  const optBtn = (t, i) => {
    const o = q.opts[i], done = picked[t] >= 0, mine = picked[t] === i, good = o === q.ans;
    const hid = ui.final && !ui.reveal;   // câu cuối: giấu đúng / sai đến khi cả 2 chốt
    const st = done && mine ? (hid ? 'bg-yellow-300 text-black border-white' : good ? 'bg-emerald-500 text-black border-emerald-200' : 'bg-rose-700 text-white border-rose-300') : 'bg-slate-800 text-white border-slate-500 hover:bg-slate-700';
    const dis = done || over || (s.sport === 'pen' && (t !== s.turn || s.phase !== 'ask')) || (cpu && t === 1);
    return <button key={i} type="button" disabled={dis} onClick={() => answer(t, i)} data-t={t} data-ok={good ? 1 : 0}
      className={`text-left border-2 px-2 py-1 min-h-[44px] text-[14px] sm:text-[15px] leading-tight flex gap-2 items-center ${st} disabled:cursor-not-allowed`}>
      <span className="font-pixel text-lg px-1 shrink-0" style={{ background: COL[t].dark }}>{KEYS[onl ? 0 : t][i]}</span><span lang="en">{plain(o)}</span></button>;
  };
  const panel = t => (onl && t !== me ? <OppBox key={t} name={names[t]} blue={!!t} text={picked[t] >= 0 ? (ui.final && !ui.reveal ? '🔒 đã chốt đáp án' : q.opts[picked[t]] === q.ans ? '✅ trả lời ĐÚNG!' : '❌ trả lời SAI!') : s.sport === 'pen' && t !== s.turn ? '🧤 đang bắt gôn' : '🤔 đang trả lời…'} /> :
    <div className="flex-1 border-4 p-2 min-w-0" style={{ borderColor: COL[t].main, background: COL[t].dark + '44' }} data-panel={t}>
      <p className="font-pixel text-xl leading-none mb-1" style={{ color: COL[t].light }}>{t ? '🔵' : '🔴'} {tName(t)}{onl ? ' (EM)' : ''}{s.sport === 'pen' && t === s.turn && !over ? ' · ĐANG SÚT' : onl && s.sport === 'pen' ? ' · 🧤 BẮT GÔN' : ''}</p>
      {cpu && t === 1
        ? <p className="font-pixel text-xl text-slate-300 py-2" data-cpu>{picked[1] >= 0 ? (ui.final && !ui.reveal ? '🤖 Máy đã chốt đáp án 🔒' : q.opts[picked[1]] === q.ans ? '🤖 Máy trả lời ĐÚNG!' : '🤖 Máy trả lời SAI!') : s.sport === 'pen' && s.turn !== 1 ? '🧤 Máy đang bắt gôn' : '🤖 Máy đang nghĩ…'}</p>
        : <div className="flex flex-col gap-1">{q.opts.map((_, i) => optBtn(t, i))}{ui.final && !ui.reveal && picked[t] >= 0 && <p className="font-pixel text-lg text-yellow-300" data-locked={t}>🔒 ĐÃ CHỐT · chờ đội bạn</p>}</div>}
      {ui.final && ui.stake && <p className="font-pixel text-lg text-amber-300 mt-1" data-stake={t}>💰 CƯỢC {ui.stake[t]} ĐIỂM</p>}
    </div>
  );
  const aimT = s.turn, canAim = ui.aim && !(cpu && aimT === 1) && !(onl && aimT !== me);
  return (
    <div className="max-w-5xl mx-auto p-2 sm:p-3" data-sport={over ? 'over' : sport}>
      <div className="relative w-full mx-auto aspect-video bg-black border-4 border-white shadow-[8px_8px_0_#000]" style={{ maxWidth: 'max(320px, calc((100dvh - 330px) * 16 / 9))' }} data-juice-frame>
        <canvas ref={cvRef} width={AW * AK} height={AH * AK} className="w-full h-full block" style={{ imageRendering: 'pixelated' }} />
        {over && (
          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-2 p-2 text-center" data-over data-winner={s.winner}>
            <div aria-hidden="true" className="juice-pop hidden sm:block" style={{ height: 'clamp(54px, 20vw, 120px)', aspectRatio: '93 / 51', backgroundImage: `url(${KEEPER_IMG})`, backgroundSize: '300% 100%', backgroundPosition: '100% 0', backgroundRepeat: 'no-repeat', filter: 'drop-shadow(0 0 10px #ffd60a)' }} data-trophy />
            <p className="font-pixel text-4xl leading-none" style={{ color: s.winner === 2 ? '#fff' : COL[s.winner] ? COL[s.winner].light : '#fff' }}>{s.winner === 2 ? '🤝 HÒA!' : `🏆 ${tName(s.winner)} VÔ ĐỊCH!`}</p>
            <p className="font-pixel text-2xl text-white">{s.sport === 'run' ? `${Math.floor(s.show[0])}m – ${Math.floor(s.show[1])}m` : `${s.score[0]} – ${s.score[1]}`}</p>
            <div className="flex gap-2 flex-wrap justify-center">
              <button type="button" className={`${BTN} bg-yellow-300 text-black`} onClick={() => start()} disabled={onl && net.guest} data-again>{onl && net.guest ? '⏳ CHỜ CHỦ PHÒNG' : '🔁 ĐẤU LẠI'}</button>
              <button type="button" className={`${BTN} bg-slate-700 text-white`} onClick={() => { clearAll(); emit({ k: 'menu' }); if (onl && net.guest) net.leave(); G.current = null; setScreen('select'); }} data-menu>{onl && net.guest ? '🚪 RỜI PHÒNG' : '🏟️ ĐỔI MÔN'}</button>
            </div>
          </div>)}
      </div>
      {ui.ev && !over && s.sport === 'bas' && <div className="mt-2 mx-auto max-w-xl text-center border-4 border-yellow-300 bg-indigo-950 shadow-[0_0_0_3px_#000] px-2 py-1 animate-pulse" data-event={ui.ev.label} role="status">
        <p className="font-pixel text-2xl text-yellow-300 leading-none">SỰ KIỆN: {ui.ev.label}</p><p className="text-[14px] text-white">{ui.ev.note}</p></div>}
      {ui.betting && !over && (
        <div className="mt-2 bg-slate-900 border-4 border-yellow-300 p-2" data-betting>
          <p className="text-center font-pixel text-3xl text-yellow-300 leading-none">💰 CÂU CUỐI · ĐẶT CƯỢC</p>
          <p className="text-center text-[14px] text-white mb-1">Mỗi đội chọn mức cược trước khi xem câu hỏi. Đúng → <b>+điểm cược</b>, sai → <b>−điểm cược</b> (ít nhất 2 điểm).</p>
          <div className="flex flex-col sm:flex-row gap-2">{(onl ? [me, 1 - me] : [0, 1]).map(t => onl && t !== me ? <OppBox key={t} name={names[t]} blue={!!t} text={ui.bet && ui.bet[t] ? `✅ đã cược ${ui.bet[t]}%` : '💰 đang chọn mức cược…'} /> : (
            <div key={t} className="flex-1 border-4 p-2" style={{ borderColor: COL[t].main, background: COL[t].dark + '44' }} data-bet-panel={t}>
              <p className="font-pixel text-xl leading-none mb-1" style={{ color: COL[t].light }}>{t ? '🔵' : '🔴'} {tName(t)} · {s.score ? s.score[t] : 0} điểm</p>
              {cpu && t === 1
                ? <p className="font-pixel text-xl text-slate-300 py-2">{ui.bet && ui.bet[1] ? `🤖 Máy cược ${ui.bet[1]}%` : '🤖 Máy đang chọn mức cược…'}</p>
                : <div className="flex flex-col gap-1">{BETS.map((b, k) => <button key={b} type="button" data-bet={b} data-t={t} disabled={!!(ui.bet && ui.bet[t])} onClick={() => placeBet(t, k)}
                    className={`${BTN} text-left text-xl ${ui.bet && ui.bet[t] === b ? 'bg-yellow-300 text-black' : ui.bet && ui.bet[t] ? 'bg-slate-800 text-slate-500' : 'bg-slate-800 text-white'}`}>
                    {KEYS[onl ? 0 : t][k]}· CƯỢC {b}% ({stakeOf(s.score ? s.score[t] : 0, b)} điểm)</button>)}</div>}
              {ui.bet && ui.bet[t] > 0 && !(cpu && t === 1) && <p className="font-pixel text-lg text-emerald-300">✅ ĐÃ CƯỢC {ui.bet[t]}%</p>}
            </div>))}</div>
        </div>)}
      {q && !over && (
        <div className="mt-2 bg-slate-900 border-4 border-white p-2" data-question>
          {ui.final && <p className="text-center font-pixel text-xl text-amber-300 leading-none" data-final>💰 CÂU CUỐI · mỗi đội chốt 1 lần · đáp án giấu đến khi cả 2 chốt</p>}
          <p className="text-center text-[12px] text-slate-400 font-pixel leading-none">{q.tag} · ⏱ {ui.left ?? ''}s {s.sport === 'pen' ? '· đội đang sút trả lời' : '· cả 2 đội cùng trả lời'}</p>
          <p className="text-center text-white font-semibold text-[16px] sm:text-[18px] my-1" lang="en">{plain(q.q)}</p>
          {ui.aim ? (
            <div className="text-center" data-aim>
              <p className="font-pixel text-2xl leading-none mb-2" style={{ color: COL[aimT].light }}>✅ ĐÚNG! {tName(aimT)} chọn góc sút{canAim ? ` (phím ${KEYS[onl ? 0 : aimT].slice(0, 3).join(' ')})` : '…'}</p>
              {canAim && <div className="flex gap-2 justify-center">{['⬅ TRÁI', '⬆ GIỮA', 'PHẢI ➡'].map((n, i) => <button key={i} type="button" className={`${BTN} bg-yellow-300 text-black text-2xl`} onClick={() => shoot(aimT, i)} data-corner={i}>{n}</button>)}</div>}
            </div>
          ) : (
            <div className={`flex flex-col gap-2 ${onl ? '' : 'sm:flex-row'}`}>{panel(me)}{panel(1 - me)}</div>
          )}
        </div>)}
      <p className="text-center text-[12px] text-slate-400 mt-1">{onl ? "🌐 Online · bấm vào đáp án hoặc dùng phím 1 2 3 4" : "🔴 phím 1 2 3 4 · 🔵 phím 7 8 9 0 · bấm vào đáp án của đội mình cũng được"}</p>
    </div>
  );
}
