/* =====================================================================
   PHẦN 4 — ⚔️ ĐẤU TRƯỜNG HÀNH ĐỘNG (dùng chung cho các game; bài mẫu: bài 41)
   2 người / 2 đội thi đấu trên cùng 1 màn hình: PLAYER 1 ĐỎ (phím 1 2 3 4) vs PLAYER 2 XANH (phím 7 8 9 0), hoặc bấm nút.
   Câu hỏi lấy từ chính bài học: QUESTIONS (đúng/sai, điền từ, trắc nghiệm) + VOCAB (nghĩa của từ, 2 chiều).
   2 chế độ: 🚜 BẮN XE TĂNG (tường gạch phá được ở giữa) · 🥊 VÕ ĐÀI ĐỐI KHÁNG (cầu lửa, laser tuyệt chiêu).
   Luật: 100 HP; đúng + nhanh hơn → tấn công -20 HP, +34% Ultimate; Ultimate đầy (3 lần đúng liên tiếp) → SUPER ULTIMATE -40 HP;
         sai → khoá 2 giây, -10 HP, mất chuỗi Ultimate; 15 giây mỗi câu.
   Đồ hoạ: canvas 320x180 (vẽ gấp đôi), tự vẽ pixel 16-bit (không dùng nhân vật có bản quyền); nền lấy từ ảnh của bài, làm tối.
   Âm thanh: Web Audio tự tổng hợp (FIGHT!, đại bác, cầu lửa, laser, nổ, gạch vỡ, nạp Ultimate, nhạc chiến thắng). Không gửi điểm.
   ===================================================================== */
import { khacNghia } from './nhieu.js';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Juice, PowerBar, useJuice, skinDraw, seeFrame } from './juice/Juice.jsx';  // JUICE
import { makeFxLayer, blit } from './pixelfx/layer.js';   // hiệu ứng pixel (pixelfx, MIT)
import * as FX from './pixelfx/fx.js';
import { makeMixer, bookRight, bookWrong } from './sotu/core.js';   // 📒 SỔ TỪ
import { useOnline, OnlineLobby, OppBox } from './online/Online.jsx';   // ONLINE: 2 máy qua Firebase
const AFX = makeFxLayer();
// Sprite Canva 18/12 (tools/gen-arena-img.py): xe tăng MAHeFLhkH74, võ sĩ 4 tư thế MAHeFFKjsp4; bản xanh = đổi màu bản đỏ. Thiếu ảnh → vẽ pixel bằng mã.
import TANK_R from './arena/tank-red.png';
import TANK_B from './arena/tank-blue.png';
import FIGHT_R from './arena/fighter-red.png';
import FIGHT_B from './arena/fighter-blue.png';
const SPR = (() => {
  if (typeof Image === 'undefined') return null;
  const ld = src => { const im = new Image(); im.src = src; return im; };
  return { tank: [ld(TANK_R), ld(TANK_B)], fighter: [ld(FIGHT_R), ld(FIGHT_B)] };
})();
const TINT = new Map();   // bản trắng (nhấp nháy khi trúng đòn) / bản tối (xe tăng cháy)
function tinted(im, col) {
  const key = im.src.slice(-40) + col; if (TINT.has(key)) return TINT.get(key);
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const q = c.getContext('2d');
  q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height);
  TINT.set(key, c); return c;
}
const ready = im => im && im.complete && im.naturalWidth > 0;
/* Vẽ sprite: tâm dưới (cx, by), cao h; side 1 lật ngang (quay sang trái); k/n = ô thứ k trong dải n ô */
function sprite(g, im, cx, by, h, side, k = 0, n = 1, mode = '') {
  const cw = im.naturalWidth / n, ch = im.naturalHeight, r = h / ch, w = cw * r, src = mode ? tinted(im, mode) : im;
  g.save(); g.translate(Math.round(cx), Math.round(by)); if (side) g.scale(-1, 1);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(src, k * cw, 0, cw, ch, -w / 2, -h, w, h); g.restore(); g.imageSmoothingEnabled = false;
}

const AW = 320, AH = 180, AK = 2, GROUND = 152, Q_TIME = 15000, LOCK = 2000;
/* Trận 8 câu (19/12 tối): sau mỗi 3 câu có 1 SỰ KIỆN NGẪU NHIÊN trong 1 lượt; câu 8 là CÂU CUỐI — mỗi đội đặt cược 25/50/100% HP trước khi thấy câu hỏi.
   Câu cuối: 2 đội cùng trả lời 1 lần (đáp án được giấu đến khi cả 2 chốt); đúng → đối thủ mất số HP đã cược, sai / hết giờ → tự mất số HP đã cược.
   Hết câu cuối mà chưa K.O. → đội nhiều HP hơn thắng; bằng HP → câu PHÂN THẮNG BẠI (ai đúng trước thắng). */
const MAXQ = 8, FAST = 7000, BETS = [25, 50, 100];
const EVENTS = [
  { id: 'fast', label: '⚡ SIÊU TỐC: 7 GIÂY', banner: 'SPEED UP!', col: '#fde047', note: 'Câu này chỉ có 7 giây!' },
  { id: 'dbl', label: '🌟 NHÂN ĐÔI ĐIỂM', banner: 'DOUBLE!', col: '#fbbf24', note: 'Đòn đánh ở câu này gây sát thương x2!' },
  { id: 'flip', label: '🔄 CƠ HỘI LẬT KÈO', banner: 'COMEBACK!', col: '#c4b5fd', note: 'Đội ít HP hơn đánh trúng sẽ gây sát thương x2!' }
];
const P_COL = [{ main: '#e63946', dark: '#9d1c26', light: '#ff8a8a', name: 'PLAYER 1' }, { main: '#2f80e0', dark: '#1b4f99', light: '#8cc4ff', name: 'PLAYER 2' }];
const KEYS = [['1', '2', '3', '4'], ['7', '8', '9', '0']];
const LETTERS = ['A', 'B', 'C', 'D'];
/* Đấu với máy (máy là PLAYER 2 XANH): thời gian máy nghĩ (ms) và tỉ lệ máy chọn đúng */
const LEVELS = [
  { id: 'de', name: 'DỄ', icon: '🐣', min: 9000, max: 13000, acc: 0.5, note: 'máy nghĩ 9–13 giây, hay chọn sai' },
  { id: 'tb', name: 'TRUNG BÌNH', icon: '🙂', min: 6000, max: 9500, acc: 0.7, note: 'máy nghĩ 6–9 giây' },
  { id: 'kho', name: 'KHÓ', icon: '😤', min: 3500, max: 6000, acc: 0.85, note: 'máy nghĩ 3–6 giây, ít sai' },
  { id: 'sieu', name: 'SIÊU KHÓ', icon: '👹', min: 1800, max: 3500, acc: 0.95, note: 'máy nghĩ 2–3 giây, gần như không sai' }
];
const rnd = (a, b) => a + Math.random() * (b - a);
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const pick4 = q => { const o = q.options; return shuffle(o.length > 4 ? [q.answer, ...shuffle(o.filter(x => x !== q.answer)).slice(0, 3)] : o); };   // game chỉ có 4 nhãn A–D
const plain = s => String(s).replace(/\*\*/g, '');

/* Bộ câu hỏi: câu của bài học + nghĩa từ vựng (Anh → Việt, Việt → Anh) */
function buildPool(questions, vocab) {
  const out = [];
  (questions || []).forEach(q => {
    if (q.type === 'tf') out.push({ q: q.q, opts: q.options && q.options.length ? q.options : ['True', 'False'], ans: q.answer, ev: q.ev, explain: q.explain, tag: q.options && q.options.length > 2 ? 'TRUE / FALSE / NOT GIVEN' : 'TRUE / FALSE' });
    else if (q.options) out.push({ q: q.q, opts: pick4(q), ans: q.answer, ev: q.ev, explain: q.explain, tag: q.type === 'gap' ? 'ĐIỀN TỪ' : 'ĐỌC HIỂU' });
  });
  const words = Object.keys(vocab || {});
  words.forEach(w => {
    const others = shuffle(words.filter(x => x !== w && khacNghia(x, w))).slice(0, 3);
    if (others.length < 3) return;
    out.push({ q: `What does “${w}” mean?`, opts: shuffle([vocab[w].vi, ...others.map(o => vocab[o].vi)]), ans: vocab[w].vi, tag: 'TỪ VỰNG' });
    out.push({ q: `Từ nào nghĩa là “${vocab[w].vi}”?`, opts: shuffle([w, ...others]), ans: w, tag: 'TỪ VỰNG' });
  });
  return shuffle(out);
}

/* Âm thanh 8-bit riêng của Đấu Trường (tắt theo nút 🔊 của game) */
function makeSfx(Sound) {
  let ac = null, out = null, nb = null;
  const ctx = () => {
    if (Sound && Sound.muted) return null;
    if (ac) { if (ac.state === 'suspended') ac.resume(); return ac; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ac = new AC(); out = ac.createGain(); out.gain.value = 0.4; out.connect(ac.destination);
    nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ac;
  };
  const tone = (type, f0, f1, dur, vol, delay = 0) => {
    const c = ctx(); if (!c) return; const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
  };
  const noise = (dur, freq, vol, delay = 0, type = 'lowpass') => {
    const c = ctx(); if (!c) return; const t = c.currentTime + delay, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = nb; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.02);
  };
  const fx = {
    click: () => tone('square', 880, 0, 0.05, 0.08),
    ready: () => { tone('square', 392, 0, 0.18, 0.12); tone('square', 392, 0, 0.18, 0.12, 0.3); },
    fight: () => { tone('sawtooth', 220, 110, 0.35, 0.16); tone('square', 660, 330, 0.3, 0.1); noise(0.35, 1200, 0.25); tone('square', 880, 0, 0.25, 0.1, 0.32); },
    cannon: () => { noise(0.4, 600, 0.6); tone('square', 160, 50, 0.3, 0.2); },
    missile: () => { noise(0.9, 900, 0.5); tone('sawtooth', 120, 600, 0.8, 0.15); },
    fireball: () => { tone('sawtooth', 200, 900, 0.25, 0.14); noise(0.3, 2500, 0.2, 0, 'bandpass'); },
    laser: () => { tone('square', 1200, 300, 0.9, 0.12); tone('sawtooth', 600, 150, 0.9, 0.1); noise(0.9, 3000, 0.15, 0, 'highpass'); },
    boom: () => { noise(0.7, 400, 0.8); tone('triangle', 90, 30, 0.6, 0.3); },
    brick: () => { noise(0.12, 2600, 0.3, 0, 'bandpass'); noise(0.1, 1800, 0.25, 0.06, 'bandpass'); },
    hurt: () => { tone('square', 300, 120, 0.25, 0.12); noise(0.15, 1500, 0.2); },
    wrong: () => { tone('square', 140, 90, 0.35, 0.12); },
    ult: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone('square', f, 0, 0.12, 0.09, i * 0.06)),
    tick: () => tone('square', 1400, 0, 0.04, 0.06),
    timeup: () => { tone('square', 440, 220, 0.3, 0.1); },
    victory: () => [[523, 0], [659, 0.14], [784, 0.28], [1047, 0.42], [988, 0.62], [1047, 0.76], [1319, 0.9]].forEach(([f, d], i) => { tone('square', f, 0, i === 6 ? 0.6 : 0.14, 0.1, d); tone('triangle', f / 2, 0, i === 6 ? 0.6 : 0.14, 0.08, d); })
  };
  return n => { try { fx[n] && fx[n](); } catch (e) { /* bỏ qua */ } };
}

/* ---------- Vẽ pixel ---------- */
function coverImg(g, img, w, h) {
  const r = Math.max(w / img.naturalWidth, h / img.naturalHeight), sw = w / r, sh = h / r;
  g.imageSmoothingEnabled = true; g.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, w, h); g.imageSmoothingEnabled = false;
}
function drawArenaBg(g, bg, t) {
  if (bg && bg.naturalWidth) { coverImg(g, bg, AW, AH); g.fillStyle = 'rgba(8,6,24,.55)'; g.fillRect(0, 0, AW, AH); }
  else { const gr = g.createLinearGradient(0, 0, 0, GROUND); gr.addColorStop(0, '#1b1440'); gr.addColorStop(1, '#5a2a6a'); g.fillStyle = gr; g.fillRect(0, 0, AW, GROUND);
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + 0.3 * Math.sin(t / 500 + i)})`; g.fillRect((i * 53) % AW, (i * 29) % 90, 1, 1); } }
  // sàn đấu
  g.fillStyle = '#3a2a1e'; g.fillRect(0, GROUND, AW, AH - GROUND); g.fillStyle = '#5a4030'; for (let x = 0; x < AW; x += 16) { g.fillRect(x, GROUND, 15, 6); g.fillRect(x + 8, GROUND + 8, 15, 6); }
  g.fillStyle = '#ffd166'; g.fillRect(0, GROUND, AW, 1);
}
function drawTank(g, x, side, col, st, t) {
  const im = SPR && SPR.tank[side];
  if (ready(im)) {
    const rc = st.recoil ? -st.recoil * (side ? -1 : 1) : 0, bob = st.dead ? 0 : Math.round(Math.sin(t / 160 + side) * 0.5);
    sprite(g, im, x + rc, GROUND + 1 + bob, 30, side, 0, 1, st.dead ? 'rgba(20,20,20,.75)' : st.flash ? '#ffffff' : '');
    if (st.dead && Math.random() < 0.3) { g.fillStyle = 'rgba(80,80,80,.6)'; g.fillRect(x + (Math.random() - 0.5) * 16, GROUND - 26 - Math.random() * 14, 3, 3); }
    return;
  }
  const f = side === 0 ? 1 : -1, y = GROUND, R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x + (f > 0 ? a : -a - w)), Math.round(y + b), w, h); };
  const white = st.flash, c1 = white ? '#fff' : col.main, c2 = white ? '#ddd' : col.dark, c3 = white ? '#fff' : col.light;
  if (st.dead) { R(-18, -8, 36, 8, '#2a2a2a'); R(-12, -14, 20, 6, '#3a3a3a'); return; }
  R(-18, -9, 36, 9, '#2b2b33'); for (let i = 0; i < 6; i++) R(-16 + i * 6, -7, 4, 5, (Math.floor(t / 80) + i) % 2 && st.moving ? '#777' : '#555');   // xích
  R(-17, -16, 34, 8, c1); R(-17, -16, 34, 2, c3); R(-17, -10, 34, 2, c2);                       // thân
  R(-8, -23, 16, 8, c1); R(-8, -23, 16, 2, c3); R(-2, -21, 4, 3, c2);                            // tháp pháo
  const rc = st.recoil || 0; R(7 - rc, -21, 16, 3, c2); R(21 - rc, -22, 3, 5, '#333');            // nòng
  R(-4, -27, 2, 4, '#222'); R(-3, -29, 5, 2, c3);                                               // ăng-ten + cờ
}
function drawFighter(g, x, side, col, st, t) {
  const im = SPR && SPR.fighter[side];
  if (ready(im)) {
    const k = st.pose === 'ko' ? 3 : st.pose === 'hit' ? 2 : st.pose === 'cast' ? 1 : 0, bob = st.pose === 'idle' ? Math.round(Math.sin(t / 220 + side) * 0.8) : 0;
    sprite(g, im, x, GROUND + 1 + bob, 44, side, k, 4, st.flash ? '#ffffff' : '');
    return;
  }
  const f = side === 0 ? 1 : -1, by = GROUND, bob = st.pose === 'idle' ? Math.round(Math.sin(t / 220 + side) * 1) : 0;
  const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x + (f > 0 ? a : -a - w)), Math.round(by + b), w, h); };
  const white = st.flash, gi = white ? '#fff' : col.main, gd = white ? '#ddd' : col.dark, skin = white ? '#fff' : '#f2c38a', hair = white ? '#fff' : '#2a1a10';
  if (st.pose === 'ko') { R(-16, -6, 30, 6, gi); R(12, -7, 7, 7, skin); R(13, -8, 6, 2, hair); R(-20, -5, 5, 4, '#222'); return; }
  const lean = st.pose === 'hit' ? -3 : st.pose === 'cast' ? 2 : 0;
  R(-6, -14, 4, 14, gd); R(3, -14, 4, 14, gd); R(-7, -2, 6, 2, '#222'); R(3, -2, 6, 2, '#222');               // chân
  R(-7 + lean, -28 + bob, 14, 15, gi); R(-7 + lean, -17 + bob, 14, 2, '#1b1533');                            // áo võ + đai
  R(-4 + lean, -36 + bob, 9, 9, skin); R(-5 + lean, -38 + bob, 10, 3, hair); R(-5 + lean, -35 + bob, 10, 2, col.light);   // đầu + băng đô
  R(2 + lean, -33 + bob, 2, 2, '#1b1533');                                                                  // mắt
  if (st.pose === 'cast') { R(5 + lean, -26 + bob, 12, 4, gi); R(16 + lean, -27 + bob, 4, 6, skin); }          // đẩy chưởng
  else if (st.pose === 'hit') { R(-11 + lean, -27 + bob, 5, 8, gi); R(6 + lean, -27 + bob, 5, 8, gi); }
  else { R(5 + lean, -26 + bob, 6, 4, gi); R(9 + lean, -29 + bob, 4, 4, skin); R(-9 + lean, -25 + bob, 4, 7, gi); }   // thế thủ
}
const WALL = { x: 150, cols: 2, rows: 8, bw: 10, bh: 8 };
function drawWall(g, bricks) {
  for (let c = 0; c < WALL.cols; c++) for (let r = 0; r < WALL.rows; r++) if (bricks[c][r]) {
    const x = WALL.x + c * WALL.bw, y = GROUND - (r + 1) * WALL.bh;
    g.fillStyle = (c + r) % 2 ? '#a8432c' : '#b8553a'; g.fillRect(x, y, WALL.bw, WALL.bh); g.fillStyle = '#6a2a1a'; g.fillRect(x, y + WALL.bh - 1, WALL.bw, 1); g.fillRect(x + ((r % 2) ? 4 : 9), y, 1, WALL.bh);
    g.fillStyle = '#d88060'; g.fillRect(x, y, WALL.bw - 1, 1);
  }
}
function pixText(g, txt, x, y, size, fill, stroke = '#000') {
  g.font = `${size}px VT323, ui-monospace, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = Math.max(2, size / 8); g.strokeStyle = stroke; g.strokeText(txt, x, y); g.fillStyle = fill; g.fillText(txt, x, y);
}
function drawHud(g, S, names, t) {
  [0, 1].forEach(p => {
    const c = P_COL[p], x0 = p ? AW - 134 : 6, hp = Math.max(0, S.hpShow[p]);
    g.fillStyle = '#000'; g.fillRect(x0 - 1, 5, 130, 9); g.fillStyle = '#5a1010'; g.fillRect(x0, 6, 128, 7);
    const w = Math.round(128 * hp / 100); g.fillStyle = hp > 30 ? '#4ade80' : '#facc15'; g.fillRect(p ? x0 + 128 - w : x0, 6, w, 7);
    g.fillStyle = '#000'; g.fillRect(x0 - 1, 15, 130, 5); const u = Math.min(100, S.ult[p]), uw = Math.round(128 * u / 100);
    g.fillStyle = u >= 100 || (u > 60 && Math.floor(t / 120) % 2) ? '#fff6a0' : '#f59e0b'; g.fillRect(p ? x0 + 128 - uw : x0, 16, uw, 3);
    g.font = '10px VT323, monospace'; g.textBaseline = 'top'; g.textAlign = p ? 'right' : 'left'; g.fillStyle = c.light;
    g.fillText(`${names[p]} · ${Math.max(0, Math.round(S.hp[p]))} HP`, p ? x0 + 128 : x0, 21);
  });
}

function Arena({ lessonId, questions, vocab, bg, Sound }) {
  useJuice(); useEffect(() => () => Juice.playing(false), []);
  const pool0 = useMemo(() => buildPool(questions, vocab), [questions, vocab]);
  const sfx = useMemo(() => makeSfx(Sound), [Sound]);
  const [screen, setScreen] = useState('select');
  const [names, setNames] = useState(() => { try { return JSON.parse(localStorage.getItem('rq-arena-names')) || ['ĐỘI ĐỎ', 'ĐỘI XANH']; } catch (e) { return ['ĐỘI ĐỎ', 'ĐỘI XANH']; } });
  const [mode, setMode] = useState('tank');
  const [vs, setVs] = useState(() => { try { return localStorage.getItem('rq-arena-vs') || '2p'; } catch (e) { return '2p'; } });   // '2p' | 'cpu'
  const [level, setLevel] = useState(() => { try { return Math.min(3, +localStorage.getItem('rq-arena-level') || 0); } catch (e) { return 0; } });
  const cpuRef = useRef({ on: false, lv: LEVELS[0] });
  const [q, setQ] = useState(null);
  const HUD0 = { hp: [100, 100], ult: [0, 0], lock: [0, 0], wrongI: [-1, -1], reveal: false, left: 15, total: 15, winner: -1, msg: '', n: 0, ev: null, betting: false, bet: [0, 0], final: false, done: [false, false], sudden: false };
  const [hud, setHud] = useState(HUD0);
  const cvRef = useRef(null), bgRef = useRef(bg); bgRef.current = bg;
  const S = useRef(null), timers = useRef([]), poolRef = useRef([]), namesRef = useRef(names);
  if (typeof location !== 'undefined' && /[?&]test/.test(location.search)) window.__arena = S;   // chỉ cho kiểm thử
  /* ONLINE: máy chủ phòng (đội đỏ, p = 0) chạy trận và phát lệnh; máy khách (đội xanh, p = 1) phát lại */
  const net = useOnline('action', lessonId), onl = vs === 'online', me = onl && net.guest ? 1 : 0;
  const nr = useRef({}); nr.current = { on: onl, host: onl && net.host, guest: onl && net.guest, me, send: net.send, delay: net.delay };
  const emit = o => { if (nr.current.host) nr.current.send(S.current ? { ...o, h: S.current.hp.slice() } : o); };
  const mine = p => (nr.current.on ? p === nr.current.me : !(p === 1 && cpuRef.current.on));   // người ngồi ở máy này điều khiển đội p?
  const whoOf = p => (nr.current.on ? 'me' : p ? 'p2' : 'me');
  const shownNames = onl ? net.names : vs === 'cpu' ? [names[0], `🤖 MÁY · ${LEVELS[level].name}`] : names; namesRef.current = shownNames;
  const later = (ms, fn) => timers.current.push(setTimeout(fn, ms));
  const clearT = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => () => clearT(), []);
  const sync = useCallback(extra => {
    const s = S.current; if (!s) return;
    setHud(h => ({ ...h, hp: s.hp.slice(), ult: s.ult.slice(), lock: s.lock.slice(), ...extra }));
  }, []);

  // Máy trả lời: đúng theo tỉ lệ của mức độ; sai thì chờ hết khoá rồi thử lại
  const answerRef = useRef(null);
  const cpuTry = (qid, delay) => later(delay, () => {
    const s = S.current; if (!s || !s.open || s.over || s.qid !== qid || !cpuRef.current.on) return;
    if (Juice.frozen()) { cpuTry(qid, 300); return; }
    if (Juice.now() < s.lock[1]) { cpuTry(qid, s.lock[1] - Juice.now() + 50); return; }
    const lv = cpuRef.current.lv, opts = s.q.opts, good = opts.indexOf(s.q.ans);
    const bad = opts.map((_, i) => i).filter(i => i !== good);
    const pick = Math.random() < lv.acc || !bad.length ? good : bad[Math.floor(Math.random() * bad.length)];
    answerRef.current(1, pick, true);
    if (pick !== good) cpuTry(qid, LOCK + rnd(lv.min, lv.max) * 0.4);
  });
  /* 📒 SỔ TỪ: ghi câu sai / tính câu ôn cho học sinh của máy này (đấu với máy hoặc online); 2 người chung máy: không ghi */
  const mixRef = useRef(null); if (!mixRef.current) mixRef.current = makeMixer(3);
  const book = (p, ok) => { const s = S.current; if (s && s.q && (nr.current.on ? p === nr.current.me : cpuRef.current.on && p === 0)) (ok ? bookRight : bookWrong)(s.q); };
  const openQuestion = useCallback(given => {
    const s = S.current; if (!s || s.over || (nr.current.guest && !given)) return;
    if (!given && !poolRef.current.length) poolRef.current = shuffle(pool0);
    const nq = given || (cpuRef.current.on && !nr.current.on && mixRef.current.next()) || poolRef.current.pop(), T = s.ev && s.ev.id === 'fast' ? FAST : Q_TIME + Juice.clock();
    nq.hidden = null; s.q = nq; s.open = true; s.deadline = Juice.now() + T; s.lock = [0, 0]; s.lastTick = 99;
    s.qid = (s.qid || 0) + 1; emit({ k: 'q', id: s.qid, n: s.n, q: { q: nq.q, opts: nq.opts, ans: nq.ans, tag: nq.tag } });
    if (cpuRef.current.on) { const lv = cpuRef.current.lv; cpuTry(s.qid, rnd(lv.min, lv.max) * (s.ev && s.ev.id === 'fast' ? 0.5 : 1)); }
    setQ(nq); sync({ wrongI: [-1, -1], reveal: false, left: T / 1000, total: T / 1000, msg: '', done: [false, false] });
  }, [pool0, sync]);  // eslint-disable-line react-hooks/exhaustive-deps
  const placeBet = useCallback((p, k, fromNet) => {
    const s = S.current; if (!s || !s.betting || s.bet[p] || !BETS[k]) return;
    if (nr.current.on && !fromNet) { if (p !== nr.current.me) return; if (nr.current.guest) { sfx('click'); nr.current.send({ k: 'bet', i: k }); return; } }
    emit({ k: 'bet', p, i: k });
    s.bet[p] = BETS[k]; sfx('click'); sync({ bet: s.bet.slice() });
    if (s.bet[0] && s.bet[1]) {
      s.betting = false; s.final = { stake: [0, 1].map(i => Math.max(5, Math.round(s.hp[i] * s.bet[i] / 100))), res: [null, null] };
      s.banner = { txt: 'FINAL!', t: Juice.now(), col: '#ffd166' }; sfx('fight');
      sync({ betting: false, final: true, msg: `Cược: ${namesRef.current[0]} ${s.final.stake[0]} HP · ${namesRef.current[1]} ${s.final.stake[1]} HP` });
      later(900, () => openQuestion());
    }
  }, [sfx, sync, openQuestion]);  // eslint-disable-line react-hooks/exhaustive-deps
  const nextQuestion = useCallback(op => {   // op: lệnh từ chủ phòng (chỉ ở máy khách)
    const s = S.current; if (!s || s.over || (nr.current.guest && !op)) return;
    s.ev = null;
    if (s.sudden) { sync({ ev: null, n: s.n }); openQuestion(); return; }
    s.n = op ? op.n : (s.n || 0) + 1;
    if (s.n === MAXQ) { emit({ k: 'bet0', n: s.n });   // CÂU CUỐI: đặt cược trước khi thấy câu hỏi
      s.betting = true; s.bet = [0, 0]; s.open = false; setQ(null);
      s.banner = { txt: 'FINAL BET!', t: Juice.now(), col: '#ffd166' }; sfx('ult');
      sync({ n: s.n, ev: null, betting: true, bet: [0, 0], reveal: false, msg: '', wrongI: [-1, -1] });
      if (cpuRef.current.on) later(rnd(1200, 2400), () => placeBet(1, Math.floor(Math.random() * BETS.length)));
      return;
    }
    if (s.n > 1 && (s.n - 1) % 3 === 0) {   // câu 4, 7: sự kiện ngẫu nhiên
      const pool = EVENTS.filter(e => e.id !== 'flip' || s.hp[0] !== s.hp[1]), ev = op ? EVENTS.find(e => e.id === op.id) : pool[Math.floor(Math.random() * pool.length)];
      s.ev = { ...ev, under: op ? op.u : s.hp[0] < s.hp[1] ? 0 : 1 }; emit({ k: 'ev', n: s.n, id: ev.id, u: s.ev.under });
      s.banner = { txt: ev.banner, t: Juice.now(), col: ev.col }; sfx('ult');
      const who = ev.id === 'flip' ? ` (${namesRef.current[s.ev.under]})` : '';
      setQ(null); sync({ n: s.n, ev: { label: ev.label, note: ev.note + who }, msg: '' });
      later(1300, () => openQuestion()); return;
    }
    sync({ n: s.n, ev: null }); openQuestion();
  }, [sync, openQuestion, placeBet, sfx]);  // eslint-disable-line react-hooks/exhaustive-deps

  const startBattle = useCallback((m, op) => {
    if (nr.current.guest && !op) return;
    clearT(); const md = m || mode; setMode(md);
    cpuRef.current = { on: vs === 'cpu', lv: LEVELS[level] };
    try { localStorage.setItem('rq-arena-vs', vs); localStorage.setItem('rq-arena-level', String(level)); } catch (e) { /* bỏ qua */ }
    try { if (!nr.current.on) localStorage.setItem('rq-arena-names', JSON.stringify(namesRef.current)); } catch (e) { /* bỏ qua */ }
    S.current = { mode: md, hp: [100, 100], hpShow: [100, 100], ult: [0, 0], lock: [0, 0], open: false, over: false, q: null, deadline: 0,
      proj: [], parts: [], shakeT: 0, shakeA: 0, flashT: 0, hitT: [0, 0], recoil: [0, 0], cast: [0, 0], beam: null, banner: { txt: 'READY?', t: Juice.now(), col: '#fff' },
      bricks: [[1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1]], winner: -1, koT: 0, n: 0, ev: null, betting: false, bet: [0, 0], final: null, sudden: false };
    emit({ k: 'start', m: md });
    Juice.playing(true, vs !== 'cpu'); Juice.resetRun(['me', 'p2']); Juice.skinClear(); AFX.clear(); mixRef.current.reset(); poolRef.current = shuffle(pool0); setQ(null); setScreen('battle');
    setHud(HUD0);
    sfx('ready');
    later(1100, () => { S.current.banner = { txt: 'FIGHT!', t: Juice.now(), col: '#ffd166' }; sfx('fight'); });
    later(2000, () => nextQuestion());
  }, [mode, vs, level, pool0, sfx, nextQuestion]);  // eslint-disable-line react-hooks/exhaustive-deps

  const burst = (x, y, n, cols, sp = 1.6, size = 2) => { const s = S.current; for (let i = 0; i < n; i++) s.parts.push({ x, y, vx: rnd(-sp, sp), vy: rnd(-sp * 1.3, sp * 0.4), life: rnd(400, 900), t0: Juice.now(), col: cols[i % cols.length], size: Math.random() < 0.3 ? size + 1 : size, g: 0.05 }); };
  const posX = p => (S.current.mode === 'tank' ? (p ? 262 : 58) : (p ? 236 : 84));

  const ko = useCallback((loser, txt = 'K.O.!', op) => {
    const s = S.current; if (s.over || (nr.current.guest && !op)) return; emit({ k: 'ko', l: loser, x: txt }); s.over = true; s.open = false; s.betting = false; s.final = null; s.winner = 1 - loser; s.koT = Juice.now();
    s.banner = { txt, t: Juice.now(), col: '#ff4d4d' }; sfx('boom'); AFX.add(FX.PLASMA, { x: posX(loser), y: GROUND });
    later(1300, () => { if (mine(s.winner) || (!nr.current.on && s.winner === 0)) { Juice.win(); AFX.add(FX.CONFETTI, { x: 160, y: 178 }); } s.banner = { txt: 'VICTORY!', t: Juice.now(), col: '#ffd166' }; sfx('victory'); sync({ winner: s.winner, reveal: true }); });
  }, [sfx, sync]);

  const damage = useCallback((p, dmg, big) => {
    const s = S.current, now = Juice.now();
    s.hp[p] = Math.max(0, s.hp[p] - dmg); s.hitT[p] = now; s.shakeT = now; s.shakeA = big ? 6 : 3;
    AFX.add(big ? FX.CRIT : FX.THUD, { x: posX(p), y: GROUND - (big ? 20 : 4) }); if (big) AFX.add(FX.FLASH, { x: 160, y: 90 });
    burst(posX(p), GROUND - 18, big ? 50 : 26, big ? ['#fff', '#ffd166', '#ff7a1a', '#ff3b3b'] : ['#ffd166', '#ff7a1a', '#fff'], big ? 2.6 : 1.8, big ? 3 : 2); if (p !== (nr.current.on ? nr.current.me : 0)) Juice.hit(posX(p), GROUND - 20);
    sfx('boom'); if (big) { s.flashT = now; Juice.boom(true); }
    sync({}); if (s.hp[p] <= 0) ko(p);
  }, [sfx, sync, ko]);  // eslint-disable-line react-hooks/exhaustive-deps

  const attack = useCallback(p => {
    const s = S.current, now = Juice.now(), tgt = 1 - p;
    const mul = s.sudden ? 10 : s.ev && (s.ev.id === 'dbl' || (s.ev.id === 'flip' && s.ev.under === p)) ? 2 : 1;
    if (mul === 2) later(150, () => { s.banner = { txt: 'x2 DAMAGE!', t: Juice.now(), col: s.ev ? s.ev.col : '#fbbf24' }; });
    s.ult[p] += 34; const sup = s.ult[p] >= 100; if (sup) s.ult[p] = 0;
    const dir = p ? -1 : 1, x0 = posX(p) + dir * (s.mode === 'tank' ? 24 : 20), x1 = posX(tgt);
    if (sup) { s.banner = { txt: 'SUPER ULTIMATE!', t: now, col: p ? '#8cc4ff' : '#ff8a8a' }; sfx('ult'); s.flashT = now; }
    if (s.mode === 'tank') {
      s.recoil[p] = now;
      if (sup) { s.proj.push({ kind: 'missile', p, x0, x1, y: GROUND - 18, t0: now + 250, dur: 900, broke: {}, mul }); later(250, () => sfx('missile')); }
      else { s.proj.push({ kind: 'shell', p, x0, x1, y0: GROUND - 20, y1: GROUND - 14, t0: now, dur: 750, hitWall: false, mul }); sfx('cannon'); AFX.sprite('muzzle', { x: x0, y: GROUND - 18, flip: !!p }); burst(x0, GROUND - 20, 8, ['#ddd', '#999'], 0.8); }
    } else {
      s.cast[p] = now;
      if (sup) { s.beam = { p, t0: now + 250, dur: 900, mul }; later(250, () => sfx('laser')); AFX.sprite('strike', { x: posX(tgt), y: GROUND + 2, skip: 0.2 }); }   // tuyệt chiêu: sét giáng xuống đối thủ đúng lúc trừ máu (~0,55 giây)
      else { s.proj.push({ kind: 'fire', p, x0, x1, y: GROUND - 25, t0: now, dur: 550, mul }); sfx('fireball'); }
    }
    sync({});
  }, [sfx, sync]);  // eslint-disable-line react-hooks/exhaustive-deps

  const answer = useCallback((p, i, fromCpu, op) => {   // op: 'net' (đã qua mạng / chủ phòng đã hoãn) — online
    const s = S.current; if (!s || !s.open || s.over) return; const now = Juice.now();
    if (p === 1 && cpuRef.current.on && !fromCpu) return;
    if (nr.current.on && !op) {
      if (p !== nr.current.me || now < s.lock[p] || i >= s.q.opts.length) return;
      if (nr.current.guest) nr.current.send({ k: 'a', i, id: s.qid });
      else { const id = s.qid; later(nr.current.delay(), () => { if (S.current && S.current.qid === id) answerRef.current(0, i, false, 'net'); }); }   // hoãn bằng độ trễ mạng cho công bằng
      return;
    }
    if ((now < s.lock[p] && !nr.current.guest) || i >= s.q.opts.length || (p === 0 && s.q.hidden && s.q.hidden.includes(i))) return;
    if (s.final) {   // câu cuối: mỗi đội chốt 1 lần, giấu đáp án đến khi cả 2 chốt
      if (s.final.res[p] !== null) return; emit({ k: 'a', p, i });
      const ok = s.q.opts[i] === s.q.ans; s.final.res[p] = ok;
      sfx('click');   // xu thưởng cộng lúc chấm, để không lộ đáp án cho đội kia
      setHud(h => { const d = h.done.slice(); d[p] = true; return { ...h, done: d, msg: `${namesRef.current[p]} đã chốt đáp án!` }; });
      if (s.final.res[0] !== null && s.final.res[1] !== null) resolveRef.current();
      return;
    }
    if (s.q.opts[i] === s.q.ans) {
      emit({ k: 'a', p, i });
      s.open = false; book(p, true); if (mine(p)) Juice.correct({ who: whoOf(p) }); attack(p);
      sync({ reveal: true, msg: `${namesRef.current[p]} trả lời đúng!` });
      return;
    }
    emit({ k: 'a', p, i }); book(p, false); if (nr.current.on) { if (mine(p)) Juice.miss({ who: 'me' }); }
    else if (!fromCpu && !Juice.wrong({ who: p ? 'p2' : 'me' })) { setHud(h => ({ ...h, msg: '🛡️ Khiên đã chặn 1 lần sai — không mất HP!' })); return; }
    s.lock[p] = now + LOCK; s.ult[p] = 0; sfx('wrong');
    AFX.sprite('freeze', { x: posX(p), y: GROUND, scale: s.mode === 'tank' ? 1.1 : 1, flip: !!p });   // trả lời sai: bị đóng băng 2 giây (dựng sẵn)
    setHud(h => { const w = h.wrongI.slice(); w[p] = i; return { ...h, wrongI: w }; });
    s.hitT[p] = now; burst(posX(p), GROUND - 22, 10, ['#a78bfa', '#fff'], 1);
    s.hp[p] = Math.max(0, s.hp[p] - 10); sync({});
    if (s.hp[p] <= 0) ko(p);
  }, [attack, sfx, sync, ko]);  // eslint-disable-line react-hooks/exhaustive-deps

  answerRef.current = answer;
  /* Chấm câu cuối: đúng → đối thủ mất số HP mình cược; sai / không trả lời → tự mất số HP đã cược */
  const resolveRef = useRef(null);
  resolveRef.current = op => {
    const s = S.current; if (!s || !s.final || s.over || (nr.current.guest && !op)) return; emit({ k: 'res' });
    const f = s.final; s.final = null; s.open = false;
    const res = f.res.map(r => r === true), nm = namesRef.current;
    sync({ reveal: true, final: false, msg: [0, 1].map(p => `${nm[p]} ${res[p] ? '✅ đúng → đối thủ -' : '❌ sai → tự mất -'}${f.stake[p]} HP`).join(' · ') });
    [0, 1].forEach(p => { if (f.res[p] !== null) book(p, res[p]); });
    [0, 1].forEach(p => later(700 + p * 900, () => {
      if (s.over) return;
      if (res[p]) { if (mine(p)) Juice.correct({ who: whoOf(p) }); damage(1 - p, f.stake[p], f.stake[p] >= 40); }
      else { s.hitT[p] = Juice.now(); burst(posX(p), GROUND - 22, 18, ['#a78bfa', '#fff'], 1.4); sfx('wrong'); s.hp[p] = Math.max(0, s.hp[p] - f.stake[p]); sync({}); if (s.hp[p] <= 0) ko(p); }
    }));
    later(3000, () => {
      if (s.over || nr.current.guest) return;
      if (s.hp[0] !== s.hp[1]) { ko(s.hp[0] < s.hp[1] ? 0 : 1, 'TIME!'); return; }
      sudRef.current(); later(1200, () => nextQuestion());
    });
  };
  const sudRef = useRef(null);
  sudRef.current = () => {
    const s = S.current; emit({ k: 'sud' }); s.sudden = true; s.banner = { txt: 'SUDDEN DEATH!', t: Juice.now(), col: '#ff4d4d' }; sfx('fight');
    sync({ sudden: true, msg: 'Bằng HP! Câu PHÂN THẮNG BẠI: ai đúng trước sẽ thắng.' });
  };
  const timeUp = () => {
    const s = S.current; s.open = false; emit({ k: 'to' });
    Juice.miss({ who: 'me' }); if (!nr.current.on) Juice.miss({ who: 'p2' }); sfx('timeup'); s.banner = { txt: 'TIME UP!', t: Juice.now(), col: '#cbd5e1' };
    setHud(h => ({ ...h, reveal: true, msg: 'Hết giờ! Không ai ghi điểm.' })); later(1500, () => nextQuestion());
  };
  const timeUpRef = useRef(timeUp); timeUpRef.current = timeUp;
  /* ONLINE: nhận lệnh. Máy khách: phát lại lệnh của chủ phòng. Chủ phòng: nhận lựa chọn của bạn. */
  net.onMsg(o => {
    const s = S.current;
    if (o.k === 'gone') { clearT(); AFX.clear(); S.current = null; setQ(null); setScreen('select'); return; }
    if (nr.current.host) {
      if (!s) return;
      if (o.k === 'a' && Number.isInteger(o.i) && o.i >= 0 && o.id === s.qid) answer(1, o.i, false, 'net');
      else if (o.k === 'bet') placeBet(1, o.i, true);
      return;
    }
    if (o.k === 'start') { startBattle(o.m === 'fight' ? 'fight' : 'tank', true); return; }
    if (o.k === 'menu') { clearT(); S.current = null; setQ(null); setScreen('select'); return; }
    if (!s) return;
    if (o.h && ['q', 'bet0', 'ev', 'ko'].includes(o.k)) s.hp = o.h.slice();
    if (o.k === 'q') { if (!s.ev || s.n !== o.n) s.ev = null; s.n = o.n; if (!s.ev) sync({ ev: null, n: s.n }); openQuestion({ ...o.q }); s.qid = o.id; }
    else if (o.k === 'bet0' || o.k === 'ev') nextQuestion(o);
    else if (o.k === 'bet') placeBet(o.p, o.i, true);
    else if (o.k === 'a') { if (!s.open) s.open = true; answer(o.p, o.i, false, 'net'); }
    else if (o.k === 'res') resolveRef.current(true);
    else if (o.k === 'to') timeUp();
    else if (o.k === 'sud') sudRef.current();
    else if (o.k === 'ko') ko(o.l, o.x, true);
  });
  // Khi 1 đòn đánh xong (đạn chạm / laser tắt) → câu tiếp theo
  const afterHit = useCallback(() => { later(900, () => { if (!S.current.over) nextQuestion(); }); }, [nextQuestion]);
  const afterRef = useRef(afterHit); afterRef.current = afterHit;
  const dmgRef = useRef(damage); dmgRef.current = damage;

  // Bàn phím: P1 1 2 3 4 · P2 7 8 9 0
  useEffect(() => {
    if (screen !== 'battle') return undefined;
    const onKey = e => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key; if (nr.current.on) { const i = Math.max(KEYS[0].indexOf(k), KEYS[1].indexOf(k)), p = nr.current.me; if (i >= 0) { e.preventDefault(); if (S.current && S.current.betting) placeBet(p, i); else answer(p, i); } return; }
      [0, 1].forEach(p => { const i = KEYS[p].indexOf(k); if (i >= 0) { e.preventDefault(); if (S.current && S.current.betting) { if (i < BETS.length && !(p === 1 && cpuRef.current.on)) placeBet(p, i); } else answer(p, i); } });
    };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, [screen, answer, placeBet]);

  useEffect(() => { if (screen === 'battle') seeFrame(); }, [screen]);
  // Vòng vẽ 60 fps
  useEffect(() => {
    if (screen !== 'battle') return undefined;
    const cv = cvRef.current, g = cv.getContext('2d'); let raf, lastLeft = -1;
    const frame = () => { const now = Juice.now();
      const s = S.current; if (!s) { raf = requestAnimationFrame(frame); return; }
      g.setTransform(AK, 0, 0, AK, 0, 0); g.imageSmoothingEnabled = false;
      // đồng hồ
      if (s.open) {
        const left = Math.max(0, Math.ceil((s.deadline - now) / 1000));
        if (left !== lastLeft) { lastLeft = left; setHud(h => ({ ...h, left })); if (left <= 3 && left > 0) sfx('tick'); }
        const over = now >= s.deadline + (nr.current.host ? nr.current.delay() + 150 : 0) && !nr.current.guest;   // online: chờ thêm độ trễ mạng; máy khách đợi lệnh
        if (over && s.final) { s.open = false; sfx('timeup'); resolveRef.current(); }
        else if (over) timeUpRef.current();
      }
      s.hpShow = s.hpShow.map((v, i) => v + (s.hp[i] - v) * 0.12);
      const sh = now - s.shakeT < 350 ? s.shakeA * (1 - (now - s.shakeT) / 350) : 0;
      g.save(); g.translate(Math.round(rnd(-sh, sh)), Math.round(rnd(-sh, sh)));
      drawArenaBg(g, bgRef.current, now);
      if (s.mode === 'tank') drawWall(g, s.bricks);
      [0, 1].forEach(p => {
        const hit = now - s.hitT[p] < 300, kb = hit ? (p ? 1 : -1) * 4 * (1 - (now - s.hitT[p]) / 300) : 0, dead = s.over && s.winner === 1 - p && now - s.koT > 200;
        const st = { flash: hit && Math.floor(now / 50) % 2 === 0, dead, recoil: now - s.recoil[p] < 160 ? 3 : 0, moving: false,
          pose: dead ? 'ko' : hit ? 'hit' : now - s.cast[p] < 400 ? 'cast' : 'idle' };
        const dr = gg => (s.mode === 'tank' ? drawTank(gg, posX(p) + kb, p, P_COL[p], st, now) : drawFighter(gg, posX(p) + kb, p, P_COL[p], st, now)); if (p === (nr.current.on ? nr.current.me : 0)) skinDraw(g, dr, { x: posX(p) + kb, y: GROUND - 3, dx: p ? 1 : -1, gap: s.mode === 'tank' ? 35 : 24, up: -3 }); else dr(g);
        if (now < s.lock[p] && !s.over) pixText(g, `🔒 ${Math.ceil((s.lock[p] - now) / 1000)}`, posX(p), GROUND - 52, 12, '#c4b5fd');
      });
      // đạn / chưởng
      s.proj = s.proj.filter(pr => {
        const k = (now - pr.t0) / pr.dur; if (k < 0) return true;
        const e = Math.min(1, k), x = pr.x0 + (pr.x1 - pr.x0) * e;
        if (pr.kind === 'shell') {
          const y = pr.y0 + (pr.y1 - pr.y0) * e - Math.sin(e * Math.PI) * 70;
          if (!pr.hitWall && Math.abs(x - 160) < 6) {   // đạn sượt đỉnh tường → bật 1 viên gạch trên cùng
            pr.hitWall = true; const c = Math.random() < 0.5 ? 0 : 1, r = s.bricks[c].lastIndexOf(1);
            if (r >= 0 && r >= 3) { s.bricks[c][r] = 0; burst(WALL.x + c * WALL.bw + 5, GROUND - (r + 0.5) * WALL.bh, 12, ['#b8553a', '#6a2a1a', '#d88060'], 1.4); sfx('brick'); }
          }
          g.fillStyle = '#222'; g.fillRect(x - 2, y - 2, 4, 4); g.fillStyle = '#ffd166'; g.fillRect(x - 1, y - 1, 2, 2);
          if (Math.random() < 0.6) s.parts.push({ x, y, vx: 0, vy: 0, life: 300, t0: now, col: '#9aa', size: 2, g: -0.01 });
        } else if (pr.kind === 'missile') {
          const y = pr.y, dir = pr.p ? -1 : 1;
          for (let c = 0; c < WALL.cols; c++) {   // xuyên tường: phá các viên gạch cùng độ cao
            const bx = WALL.x + c * WALL.bw + 5;
            if ((dir > 0 ? x >= bx : x <= bx) && !pr.broke[c]) { pr.broke[c] = 1; for (let r = 0; r < WALL.rows; r++) { const yy = GROUND - (r + 0.5) * WALL.bh; if (Math.abs(yy - y) < 14 && s.bricks[c][r]) { s.bricks[c][r] = 0; burst(bx, yy, 14, ['#b8553a', '#6a2a1a', '#ffd166'], 2); } } sfx('brick'); }
          }
          const L = 26;   // tên lửa dựng sẵn (pixelfx rocket); không có ảnh thì vẽ khối như cũ
          if (!blit(g, 'rocket', x, y, { flip: dir < 0, t: (now - pr.t0) / 1000 })) { g.fillStyle = '#ddd'; g.fillRect(x - (dir > 0 ? L : 0), y - 4, L, 8); g.fillStyle = P_COL[pr.p].main; g.fillRect(x - (dir > 0 ? L : 0), y - 4, 6, 8);
          g.fillStyle = '#ff3b3b'; g.fillRect(dir > 0 ? x : x - 6, y - 3, 6, 6); }
          for (let i = 0; i < 3; i++) s.parts.push({ x: x - dir * L, y: y + rnd(-3, 3), vx: -dir * rnd(0.5, 1.5), vy: rnd(-0.3, 0.3), life: 350, t0: now, col: i ? '#ff7a1a' : '#ffd166', size: 3, g: 0 });
        } else if (pr.kind === 'fire') {
          const y = pr.y + Math.sin(now / 40) * 1, r = 6 + Math.sin(now / 50) * 1;
          if (!blit(g, 'fireball', x, y, { flip: !!pr.p, t: (now - pr.t0) / 1000, scale: 0.85 })) {   // cầu lửa dựng sẵn (pixelfx fireball)
            const gr = g.createRadialGradient(x, y, 1, x, y, r + 6); gr.addColorStop(0, '#fff6c0'); gr.addColorStop(0.4, '#ffb020'); gr.addColorStop(1, 'rgba(255,60,0,0)');
            g.fillStyle = gr; g.fillRect(x - r - 6, y - r - 6, (r + 6) * 2, (r + 6) * 2); }
          for (let i = 0; i < 2; i++) s.parts.push({ x: x - (pr.p ? -1 : 1) * 6, y: y + rnd(-3, 3), vx: (pr.p ? 1 : -1) * rnd(0.3, 1), vy: rnd(-0.4, 0.2), life: 300, t0: now, col: i ? '#ff7a1a' : '#ffd166', size: 2, g: -0.01 });
        }
        if (k >= 1) {
          const tx = posX(1 - pr.p);   // hiệu ứng trúng đòn dựng sẵn: nổ lớn (tên lửa) / tia lửa (đạn pháo) / vệt chém (cầu lửa)
          if (pr.kind === 'missile') AFX.sprite('boom', { x: tx, y: GROUND + 2, scale: 1.3 });
          else if (pr.kind === 'shell') AFX.sprite('bulletHit', { x: tx, y: GROUND - 12, flip: !pr.p });
          else AFX.sprite('slash', { x: tx, y: GROUND - 6, flip: !!pr.p });
          dmgRef.current(1 - pr.p, Math.round((pr.kind === 'missile' ? 40 : 20) * (pr.mul || 1) * (pr.p === 0 ? Juice.dmg() : 1)), pr.kind === 'missile' || pr.mul > 1); afterRef.current(); return false; }
        return true;
      });
      // laser tuyệt chiêu
      if (s.beam) {
        const b = s.beam, k = (now - b.t0) / b.dur;
        if (k >= 0) {
          const p = b.p, x0 = posX(p) + (p ? -18 : 18), grow = Math.min(1, k / 0.3), x1 = x0 + (p ? -1 : 1) * AW * grow, y = GROUND - 25, th = 6 + 6 * Math.sin(Math.min(1, k) * Math.PI);
          const a = Math.min(x0, x1), w = Math.abs(x1 - x0);
          g.fillStyle = P_COL[p].light; g.fillRect(a, y - th - 3, w, (th + 3) * 2); g.fillStyle = '#fff'; g.fillRect(a, y - th / 2, w, th);
          if (Math.random() < 0.8) s.parts.push({ x: a + Math.random() * w, y: y + rnd(-th, th), vx: rnd(-0.5, 0.5), vy: rnd(-1, 1), life: 300, t0: now, col: '#fff', size: 2, g: 0 });
          if (k > 0.3 && !b.hit) { b.hit = true; dmgRef.current(1 - p, Math.round(40 * (b.mul || 1) * (p === 0 ? Juice.dmg() : 1)), true); }
          if (k >= 1) { s.beam = null; afterRef.current(); }
        }
      }
      // hạt
      s.parts = s.parts.filter(pt => {
        const a = (now - pt.t0) / pt.life; if (a >= 1) return false;
        pt.vy += pt.g; pt.x += pt.vx; pt.y += pt.vy; if (pt.y > GROUND - 1 && pt.g > 0) { pt.y = GROUND - 1; pt.vy *= -0.3; pt.vx *= 0.7; }
        g.globalAlpha = 1 - a; g.fillStyle = pt.col; g.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size); g.globalAlpha = 1; return true;
      });
      g.restore();
      { const rn = performance.now(); AFX.draw(g, rn - (s.fxT || rn)); Juice.skinLayer(g); s.fxT = rn; }
      drawHud(g, s, namesRef.current, now);
      if (now - s.flashT < 260) { g.fillStyle = `rgba(255,255,255,${0.8 * (1 - (now - s.flashT) / 260)})`; g.fillRect(0, 0, AW, AH); }
      // chữ lớn
      if (s.banner) {
        const a = (now - s.banner.t) / 1000, keep = s.banner.txt === 'VICTORY!' || s.over;
        if (a < 1.2 || keep) { const sc = Math.min(1, a * 5); pixText(g, s.banner.txt, AW / 2, 72, Math.round((s.banner.txt.length > 9 ? 30 : 46) * (0.6 + 0.4 * sc)), s.banner.col);
          if (s.banner.txt === 'VICTORY!') pixText(g, namesRef.current[s.winner] || '', AW / 2, 102, 20, P_COL[s.winner].light); }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [screen, sfx, nextQuestion]);  // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- Giao diện ---------- */
  const pix = 'font-pixel tracking-wide select-none active:translate-y-0.5 transition-transform';
  if (screen === 'select') return (
    <section className="max-w-4xl mx-auto p-3 sm:p-4" data-arena="select">
      <div className="border-4 border-white bg-black shadow-[8px_8px_0_#000] p-4">
        <h2 data-vs-now={vs} className="font-pixel text-4xl sm:text-5xl text-center text-yellow-300 drop-shadow-[3px_3px_0_#c2410c] leading-none">⚔️ ĐẤU TRƯỜNG HÀNH ĐỘNG</h2>
        <p className="text-center text-slate-300 mt-2 text-[15px]">2 người / 2 đội thi trên cùng 1 màn hình · trả lời <b className="text-white">đúng và nhanh hơn</b> để tấn công · {pool0.length} câu hỏi từ bài học</p>
        <div className="flex flex-wrap justify-center gap-2 mt-4" role="group" aria-label="Chọn đối thủ">
          {[['2p', '👥 2 NGƯỜI / 2 ĐỘI'], ['cpu', '🤖 ĐẤU VỚI MÁY'], ['online', '🌐 ONLINE 2 MÁY']].map(([v, t]) => <button key={v} type="button" data-vs={v} aria-pressed={vs === v} onClick={() => { sfx('click'); if (vs === 'online' && v !== 'online') net.leave(); setVs(v); }}
            className={`font-pixel text-2xl min-h-[48px] px-3 border-4 ${vs === v ? 'bg-yellow-300 text-amber-950 border-white' : 'bg-slate-800 text-white border-slate-500'}`}>{t}</button>)}
        </div>
        {onl ? <OnlineLobby net={net} sfx={sfx} what="Chọn chế độ chiến đấu bên dưới để bắt đầu." /> : <div className="grid sm:grid-cols-2 gap-3 mt-3">
          {[0, 1].map(p => (p === 1 && vs === 'cpu')
            ? <div key={p} className="border-4 p-2 border-sky-400 bg-sky-950" data-cpu>
                <span className="font-pixel text-2xl text-sky-300">PLAYER 2 🔵 XANH · 🤖 MÁY</span>
                <div className="grid grid-cols-2 gap-1 mt-1">
                  {LEVELS.map((lv, k) => <button key={lv.id} type="button" data-level={lv.id} aria-pressed={level === k} onClick={() => { sfx('click'); setLevel(k); }}
                    className={`font-pixel text-xl min-h-[44px] px-2 border-2 ${level === k ? 'bg-yellow-300 text-amber-950 border-white' : 'bg-black text-white border-sky-400'}`}>{lv.icon} {lv.name}</button>)}
                </div>
                <p className="text-[13px] text-sky-100 mt-1">Mức {LEVELS[level].name}: {LEVELS[level].note}.</p>
              </div>
            : <label key={p} className={`block border-4 p-2 ${p ? 'border-sky-400 bg-sky-950' : 'border-rose-400 bg-rose-950'}`}>
              <span className={`font-pixel text-2xl ${p ? 'text-sky-300' : 'text-rose-300'}`}>{P_COL[p].name} {p ? '🔵 XANH' : '🔴 ĐỎ'} · phím {KEYS[p].join(' ')}</span>
              <input data-name={p} value={names[p]} maxLength={14} onChange={e => { const n = names.slice(); n[p] = e.target.value.toUpperCase(); setNames(n); }}
                className="mt-1 w-full font-pixel text-2xl bg-black text-white border-2 border-white px-2 min-h-[44px]" aria-label={`Tên đội ${p + 1}`} />
            </label>)}
        </div>}
        <p className="font-pixel text-2xl text-white mt-4 text-center">{onl && net.guest ? 'CHỦ PHÒNG CHỌN CHẾ ĐỘ' : 'CHỌN CHẾ ĐỘ CHIẾN ĐẤU'}</p>
        <div className="grid sm:grid-cols-2 gap-3 mt-2">
          {[['tank', '🚜 BẮN XE TĂNG', 'TANK BATTLE', 'Hai xe tăng đối đầu qua tường gạch phá được. Tuyệt chiêu: tên lửa khổng lồ xuyên tường.'],
            ['fight', '🥊 VÕ ĐÀI ĐỐI KHÁNG', 'PIXEL FIGHTER', 'Hai võ sĩ tung chưởng cầu lửa. Tuyệt chiêu: chưởng laser toàn màn hình.']].map(([m, t1, t2, d]) => (
            <button key={m} type="button" data-mode={m} disabled={onl && !(net.host && net.ready)} onClick={() => { sfx('click'); startBattle(m); }}
              className={`${pix} disabled:opacity-40 text-left p-3 bg-indigo-900 hover:bg-indigo-800 shadow-[inset_-4px_-4px_0_#1e1b4b,inset_4px_4px_0_#a5b4fc,0_0_0_3px_#000,0_0_0_5px_#fff]`}>
              <span className="block text-3xl text-yellow-300 leading-none">{t1}</span><span className="block text-xl text-indigo-200">({t2})</span>
              <span className="block text-[14px] font-sans text-slate-200 mt-1 tracking-normal">{d}</span>
            </button>))}
        </div>
        <ul className="mt-4 text-[14px] text-slate-300 grid sm:grid-cols-2 gap-x-4 list-disc pl-5">
          <li>Mỗi bên <b className="text-white">100 HP</b>; mỗi câu <b className="text-white">15 giây</b>.</li>
          <li>Đúng + nhanh hơn: đối thủ <b className="text-white">-20 HP</b>, Ultimate <b className="text-white">+34%</b>.</li>
          <li>Đúng <b className="text-white">3 lần liên tiếp</b> → <b className="text-yellow-300">SUPER ULTIMATE -40 HP</b>.</li>
          <li>Sai: <b className="text-white">khoá 2 giây</b>, tự mất <b className="text-white">10 HP</b>, mất chuỗi Ultimate.</li>
          <li>Trận <b className="text-white">{MAXQ} câu</b>; câu 4 và câu 7 có <b className="text-yellow-300">SỰ KIỆN NGẪU NHIÊN</b>: ⚡ Siêu tốc 7 giây · 🌟 Nhân đôi · 🔄 Lật kèo.</li>
          <li><b className="text-yellow-300">CÂU CUỐI</b>: mỗi đội cược 25 / 50 / 100% HP trước khi xem câu hỏi. Hết trận đội nhiều HP hơn thắng.</li>
        </ul>
      </div>
    </section>
  );

  const left = hud.left, n = q ? q.opts.length : 4;
  const optBtn = (p, i) => {
    const s = S.current, locked = s && Juice.now() < s.lock[p], ok = q && q.opts[i] === q.ans;
    const base = p ? 'bg-sky-700 hover:bg-sky-600 border-sky-300' : 'bg-rose-700 hover:bg-rose-600 border-rose-300';
    const st = hud.reveal && ok ? 'bg-emerald-500 border-emerald-200 text-black' : hud.wrongI[p] === i ? 'bg-slate-700 border-slate-500 line-through opacity-70' : base;
    return (
      <button key={i} type="button" data-p={p} data-i={i} data-ok={ok ? 1 : 0} disabled={!q || hud.reveal || hud.winner >= 0 || hud.done[p] || (p === 1 && vs === 'cpu')}
        onClick={() => answer(p, i)} aria-label={`${P_COL[p].name} chọn ${LETTERS[i]}`}
        className={`w-full text-left border-2 px-2 py-1 min-h-[44px] text-white text-[14px] sm:text-[16px] leading-tight flex gap-2 items-center disabled:cursor-default ${st} ${locked ? 'opacity-40' : ''} ${p === 0 && q && q.hidden && q.hidden.includes(i) ? 'invisible' : ''}`}>
        <span className="font-pixel text-xl bg-black/50 px-1 shrink-0">{KEYS[onl ? 0 : p][i]}·{LETTERS[i]}</span><span>{q ? plain(q.opts[i]) : '…'}</span>
      </button>);
  };
  return (
    <section className="max-w-5xl mx-auto sm:p-3" data-arena="battle" data-vs={vs} data-hp1={hud.hp[0]} data-hp2={hud.hp[1]} data-ult1={hud.ult[0]} data-ult2={hud.ult[1]} data-winner={hud.winner}>
      <div data-juice-frame className="relative w-full mx-auto aspect-video bg-black border-4 border-white shadow-[8px_8px_0_#000]" style={{ maxWidth: 'max(320px, calc((100dvh - 340px) * 16 / 9))' }}>
        {Juice.frozen() && <div className="absolute inset-0 pointer-events-none bg-cyan-300/20 shadow-[inset_0_0_0_4px_#bff3ff]" data-frozen />}
        <canvas ref={cvRef} width={AW * AK} height={AH * AK} className="w-full h-full block pixelated" role="img" aria-label={`Đấu trường: ${shownNames[0]} ${hud.hp[0]} HP, ${shownNames[1]} ${hud.hp[1]} HP`} />
        {hud.winner >= 0 && <div className="absolute inset-x-0 bottom-[8%] flex justify-center gap-3" data-end>
          {onl && net.guest ? <p className="font-pixel text-xl bg-black/80 text-white px-3 py-2 border-2 border-white" data-waithost>⏳ Chờ chủ phòng đấu lại…</p>
            : <button type="button" data-again className={`${pix} text-2xl px-4 min-h-[48px] bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]`} onClick={() => { sfx('click'); startBattle(mode); }}>🔁 ĐẤU LẠI</button>}
          <button type="button" className={`${pix} text-2xl px-4 min-h-[48px] bg-slate-800 text-white shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]`} onClick={() => { sfx('click'); clearT(); emit({ k: 'menu' }); if (onl && net.guest) net.leave(); S.current = null; setScreen('select'); }}>{onl && net.guest ? '🚪 RỜI PHÒNG' : '🎮 CHỌN CHẾ ĐỘ'}</button>
        </div>}
      </div>
      <div className="bg-black border-4 border-white px-2 sm:px-3 py-2 mt-1">
        <div className="flex items-center gap-2">
          <span className="font-pixel text-lg text-slate-300 shrink-0" data-qn={hud.n}>{hud.sudden ? 'PHÂN THẮNG BẠI' : `CÂU ${Math.min(hud.n, MAXQ)}/${MAXQ}`}</span>
          <span className="font-pixel text-lg text-yellow-300 shrink-0">{hud.betting ? '💰 ĐẶT CƯỢC' : q ? q.tag : 'READY'}</span>
          <div className="flex-1 h-3 bg-slate-800 border border-white"><div className={`h-full ${left <= 3 ? 'bg-rose-500' : 'bg-yellow-300'}`} style={{ width: `${(left / (hud.total || 15)) * 100}%`, transition: 'width 1s linear' }} /></div>
          <span className="font-pixel text-2xl text-white w-10 text-right" data-left={left}>{left}s</span>
        </div>
        {hud.ev && <div className="mt-2 mx-auto max-w-xl text-center border-4 border-yellow-300 bg-indigo-950 shadow-[0_0_0_3px_#000] px-2 py-1 animate-pulse" data-event={hud.ev.label} role="status">
          <p className="font-pixel text-2xl text-yellow-300 leading-none">SỰ KIỆN: {hud.ev.label}</p><p className="text-[14px] text-white">{hud.ev.note}</p></div>}
        {(hud.final || (hud.betting === false && hud.n === MAXQ && !hud.sudden && q)) && !hud.ev && <p className="text-center font-pixel text-xl text-amber-300 mt-1" data-final>💰 CÂU CUỐI · mỗi đội chỉ chốt 1 lần · đáp án giấu đến khi cả 2 chốt</p>}
        <p className="text-center text-white text-[17px] sm:text-[20px] font-semibold my-2 min-h-[2.5em]" lang="en" data-q>{hud.betting ? 'CÂU CUỐI! Mỗi đội đặt cược trước khi xem câu hỏi.' : q ? plain(q.q) : hud.ev ? '…' : 'Chuẩn bị… FIGHT!'}</p>
        {hud.msg && <p className="text-center font-pixel text-xl text-emerald-300 -mt-1 mb-1" role="status">{hud.msg}</p>}
        <div className={onl ? 'flex flex-col gap-2' : 'grid grid-cols-2 gap-2 sm:gap-4'}>
          {(onl ? [me, 1 - me] : [0, 1]).map(p => (onl && p !== me) ? <OppBox key={p} name={shownNames[p]} blue={!!p}
            text={hud.betting ? (hud.bet[p] ? `✅ đã cược ${hud.bet[p]}%` : '💰 đang chọn mức cược…') : hud.done[p] && !hud.reveal ? '🔒 đã chốt đáp án' : hud.wrongI[p] >= 0 && !hud.reveal ? '❌ vừa trả lời sai' : hud.reveal ? '' : q ? '🤔 đang trả lời…' : ''} /> : (
            <div key={p} className={`border-2 p-1 sm:p-2 ${p ? 'border-sky-400' : 'border-rose-400'}`}>
              <p className={`font-pixel text-lg leading-none mb-1 ${p ? `text-sky-300 ${onl ? '' : 'text-right'}` : 'text-rose-300'}`}>{p ? '🔵' : '🔴'} {shownNames[p]}{onl ? ' (EM)' : p === 1 && vs === 'cpu' ? '' : ` · ${KEYS[p].slice(0, n).join(' ')}`}</p>
              {hud.betting
                ? <div className="flex flex-col gap-1" data-bet-panel={p}>
                    <p className="text-[13px] text-white">Đang có <b>{hud.hp[p]} HP</b>. Đúng → đối thủ mất số HP cược; sai → mình mất.</p>
                    {BETS.map((b, k) => <button key={b} type="button" data-bet={b} data-p={p} disabled={!!hud.bet[p] || (p === 1 && vs === 'cpu')} onClick={() => placeBet(p, k)}
                      className={`font-pixel text-xl min-h-[44px] px-2 border-2 text-left disabled:cursor-default ${hud.bet[p] === b ? 'bg-yellow-300 text-amber-950 border-white' : hud.bet[p] ? 'bg-slate-800 text-slate-500 border-slate-600' : p ? 'bg-sky-700 text-white border-sky-300' : 'bg-rose-700 text-white border-rose-300'}`}>
                      {KEYS[onl ? 0 : p][k]}· CƯỢC {b}% ({Math.max(5, Math.round(hud.hp[p] * b / 100))} HP)</button>)}
                    {hud.bet[p] > 0 && <p className="font-pixel text-lg text-emerald-300">✅ ĐÃ CƯỢC {hud.bet[p]}% — chờ đội bạn…</p>}
                    {!hud.bet[p] && p === 1 && vs === 'cpu' && <p className="font-pixel text-lg text-sky-300">🤖 Máy đang chọn mức cược…</p>}
                  </div>
                : <div className="flex flex-col gap-1">{Array.from({ length: n }, (_, i) => optBtn(p, i))}{hud.done[p] && !hud.reveal && <p className="font-pixel text-lg text-emerald-300" data-locked={p}>🔒 ĐÃ CHỐT ĐÁP ÁN</p>}</div>}
              {p === 0 && vs === 'cpu' && <PowerBar className="mt-2" fiftyOk={!!q && q.opts.length > 2 && !q.hidden && !hud.reveal} onFifty={() => { if (q) q.hidden = Juice.hideFor(q.opts.length, q.opts.indexOf(q.ans)); }} />}
            </div>))}
        </div>
      </div>
    </section>
  );
}

export default Arena;
