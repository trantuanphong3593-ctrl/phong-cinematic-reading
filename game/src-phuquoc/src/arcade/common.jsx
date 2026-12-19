/* =====================================================================
   KHU VUI CHƠI 5 GAME — phần dùng chung (câu hỏi, âm thanh, điểm cao, canvas, sprite)
   Mỗi game là 1 component riêng (TowerDefense, Fishing, Meteor, SkyFighter, Whack) có vòng vẽ
   và phím bấm riêng, gỡ sạch khi rời game. Sprite: Canva 18/12/2026, xử lý bằng tools/gen-arcade-img.py.
   ===================================================================== */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import TD_IMG from './img/td.png';         // tháp cung, tháp băng, tháp đại bác, quái slime, lâu đài
import CATCH_IMG from './img/catch.png';   // cá nhỏ, cá mập, rương báu, giày rách, ngôi sao
import BOAT_IMG from './img/boat.png';     // thuyền + bạn nhỏ cầm cần câu
import SHOOT_IMG from './img/shooter.png'; // phi thuyền, thiên thạch, máy bay ta, máy bay địch
import MOLE_IMG from './img/mole.png';     // chuột đội mũ, chuột choáng, búa gỗ
import NPC_IMG from './img/npc.png';       // NPC dẫn chuyện: hiệp sĩ chỉ huy, ông lão câu cá, nữ thuyền trưởng vũ trụ, cậu phi công, cô nông dân
import EXTRA_IMG from './img/extra.png';   // dơi, orc giáp, hải âu, đĩa bay, chuột vàng đội vương miện

/* 4 mức độ dùng chung cho 5 game (mỗi game tự đổi thông số theo k = 0..3) */
import { Juice, PowerBar, useJuice, skinDraw, canvasSpot } from '../juice/Juice.jsx';  // JUICE
export { Juice, skinDraw, canvasSpot };
export const LEVELS = [
  { id: 'de', name: 'DỄ', icon: '🐣' }, { id: 'tb', name: 'TRUNG BÌNH', icon: '🙂' },
  { id: 'kho', name: 'KHÓ', icon: '😤' }, { id: 'sieu', name: 'SIÊU KHÓ', icon: '👹' }
];
export const byLv = (lv, arr) => arr[Math.max(0, Math.min(3, lv))];

export const CW = 320, CH = 180, CK = 2, LETTERS = ['A', 'B', 'C', 'D'];
export const rnd = (a, b) => a + Math.random() * (b - a);
export const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const plain = s => String(s).replace(/\*\*/g, '');

/* ---------- Câu hỏi: câu của bài + nghĩa từ vựng; hết thì xáo lại ---------- */
export function buildPool(questions, vocab) {
  const out = [];
  (questions || []).forEach(q => {
    if (q.type === 'tf') out.push({ q: q.q, opts: q.options && q.options.length ? q.options : ['True', 'False'], ans: q.answer });
    else if (q.options) out.push({ q: q.q, opts: shuffle(q.options), ans: q.answer });
  });
  const words = Object.keys(vocab || {});
  words.forEach(w => {
    const others = shuffle(words.filter(x => x !== w)).slice(0, 3); if (others.length < 3) return;
    out.push({ q: `What does “${w}” mean?`, opts: shuffle([vocab[w].vi, ...others.map(o => vocab[o].vi)]), ans: vocab[w].vi });
    out.push({ q: `Từ nào nghĩa là “${vocab[w].vi}”?`, opts: shuffle([w, ...others]), ans: w });
  });
  return out;
}
export function useQuestions(questions, vocab) {
  const pool = useMemo(() => buildPool(questions, vocab), [questions, vocab]);
  const bag = useRef([]);
  return () => { if (!bag.current.length) bag.current = shuffle(pool); const q = bag.current.pop(); return { ...q, good: q.opts.indexOf(q.ans) }; };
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
export const SPR = { td: load(TD_IMG), catch: load(CATCH_IMG), boat: load(BOAT_IMG), shoot: load(SHOOT_IMG), mole: load(MOLE_IMG), npc: load(NPC_IMG), extra: load(EXTRA_IMG) };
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
    let lastR = 0; const f = rnow => { const now = Juice.now(), dt = last ? Math.min(50, now - last) : 16, rdt = lastR ? Math.min(50, rnow - lastR) : 16; last = now; lastR = rnow; g.setTransform(CK, 0, 0, CK, 0, 0); g.imageSmoothingEnabled = false; fn.current(g, now, dt, rnow, rdt); raf = requestAnimationFrame(f); };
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

/* ---------- Giao diện chung ---------- */
export const BTN = 'font-pixel tracking-wide select-none active:translate-y-0.5 transition-transform min-h-[44px] px-3';
export const GOLD = `${BTN} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000]`;
export const DARK = `${BTN} bg-indigo-800 text-white shadow-[inset_-3px_-3px_0_#1e1b4b,inset_3px_3px_0_#a5b4fc,0_0_0_3px_#000]`;
/* Khung game: thanh trên (nút ⬅️ Đổi Game, tên, điểm, kỷ lục) + canvas + phần dưới */
export function Frame({ title, onBack, score, hi, cvRef, onPointer, children, top, overlay, canvasProps = {}, q, powers = true }) {
  useJuice(); useEffect(() => { Juice.resetRun(); }, []);
  return (
    <section className="max-w-4xl mx-auto p-2 sm:p-3" data-game={title}>
      <div className="flex items-center gap-2 bg-black border-4 border-white border-b-0 px-2 py-1">
        <button type="button" className={`${DARK} text-xl`} onClick={onBack} data-back>⬅️ Đổi Game</button>
        <p className="font-pixel text-2xl text-yellow-300 flex-1 truncate">{title}</p>
        <p className="font-pixel text-xl text-white" data-score={score}>⭐ {score}</p>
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
      <p className="text-white font-semibold text-center text-[16px] sm:text-[18px] mb-1" lang="en" data-q>{plain(q.q)}</p>
      <div className={`grid ${q.opts.length > 2 ? 'grid-cols-2' : 'grid-cols-2'} gap-x-3 text-[14px] sm:text-[15px] text-slate-200`}>
        {q.opts.map((o, i) => <p key={i} className={`leading-tight ${hid.includes(i) ? 'line-through opacity-30' : ''}`}><b className="font-pixel text-lg text-yellow-300">{LETTERS[i]}.</b> {plain(o)}</p>)}
      </div>
    </div>
  );
}
export function GameOver({ score, best, win, onAgain, onBack, extra }) {
  useEffect(() => { if (win || best) Juice.win(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-2 text-center p-2" data-over>
      <p className={`font-pixel leading-none ${win ? 'text-yellow-300' : 'text-rose-400'}`} style={{ fontSize: 'min(9vw, 64px)' }}>{win ? 'VICTORY!' : 'GAME OVER'}</p>
      {extra}
      <p className="font-pixel text-2xl text-white">⭐ {score} điểm {best ? '· 🏆 KỶ LỤC MỚI!' : ''}</p>
      <div className="flex gap-2"><button type="button" className={`${GOLD} text-2xl`} onClick={onAgain}>🔁 CHƠI LẠI</button><button type="button" className={`${DARK} text-2xl`} onClick={onBack}>⬅️ Đổi Game</button></div>
    </div>
  );
}
export { React, useEffect, useMemo, useRef, useState };
