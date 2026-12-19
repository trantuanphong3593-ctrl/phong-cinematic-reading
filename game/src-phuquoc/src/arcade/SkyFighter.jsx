/* ✈️ BẮN MÁY BAY — máy bay ta (WASD / mũi tên / kéo chuột, ngón tay) tự xả đạn; 4 máy bay địch mang đáp án A–D lượn xuống, thỉnh thoảng bắn;
   hạ đúng: sóng xung kích +100; hạ nhầm hoặc trúng đạn: -1 tim, nhấp nháy bất tử 1,5 giây */
import { React, Juice, skinDraw, canvasSpot, useRef, useState, useEffect, CW, LETTERS, rnd, SPR, cell, pixText, hearts, useLoop, toCanvas, burst, drawParts, Frame, Legend, GameOver, getHi, saveHi, byLv, drawNpc, NPC } from './common.jsx';

/* Mức độ: tốc độ địch ×, khoảng cách giữa 2 lần địch bắn ×, số tim, siêu khó: địch bắn 3 tia */
const DIFF = [{ sp: 0.75, fire: 1.7, lives: 5, spread: false }, { sp: 1, fire: 1, lives: 3, spread: false }, { sp: 1.25, fire: 0.7, lives: 3, spread: false }, { sp: 1.5, fire: 0.5, lives: 2, spread: true }];

export default function SkyFighter({ lessonId, nextQ, sfx, onBack, level = 0, hiId = 'sky' }) {
  const D = byLv(level, DIFF);
  const cvRef = useRef(null);
  const fresh = () => ({ npc: '', npcT: 0, x: 160, y: 150, tx: null, ty: null, keys: {}, lives: D.lives, score: 0, foes: [], bullets: [], ebul: [], parts: [], fireT: 0, inv: 0, wave: null, over: false, q: null, scroll: 0 });
  const G = useRef(fresh());
  const [q, setQ] = useState(null), [hud, setHud] = useState({ lives: D.lives, score: 0, over: false, best: false });
  const [hi, setHi] = useState(() => getHi(lessonId, hiId));
  const newRound = () => {
    const s = G.current, nq = nextQ(); s.q = nq; setQ(nq); const n = nq.opts.length;
    s.foes = Array.from({ length: n }, (_, i) => ({ i, bx: n === 2 ? 100 + i * 120 : 40 + i * 80, y: -20 - i * 14, ph: rnd(0, 6), amp: rnd(14, 26), vy: rnd(9, 13) * D.sp, shotT: Juice.now() + rnd(1500, 3500) * D.fire }));
  };
  const talk = t => { G.current.npc = t; G.current.npcT = Juice.now(); };   // cậu phi công nói
  const hurt = why => {
    const s = G.current, now = Juice.now(); if (now < s.inv) return; s.lives--; s.inv = now + 1500; sfx('hurt'); s.msg = why; s.msgT = now; burst(s.parts, s.x, s.y - 10, 14, ['#ff4d4d', '#ffd166']);
    setHud(h => ({ ...h, lives: s.lives }));
    if (s.lives <= 0) { s.over = true; sfx('lose'); const best = saveHi(lessonId, hiId, s.score); if (best) setHi(s.score); setHud(h => ({ ...h, over: true, best })); }
  };
  useEffect(() => {
    newRound(); talk(D.spread ? 'Phi công: Địch bắn 3 tia đó, bay khéo nhé!' : 'Phi công: Hạ đúng máy bay mang đáp án đúng nhé!');
    const K = ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'];
    const dn = e => { const k = e.key.toLowerCase(); if (K.includes(k)) { G.current.keys[k] = 1; G.current.tx = null; e.preventDefault(); } };
    const up = e => { G.current.keys[e.key.toLowerCase()] = 0; };
    window.addEventListener('keydown', dn); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', dn); window.removeEventListener('keyup', up); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const move = e => { if (e.type === 'pointermove' && e.pointerType === 'mouse' && !e.buttons) { /* di chuột không cần giữ */ } const p = toCanvas(cvRef.current, e); G.current.tx = p.x; G.current.ty = Math.max(60, p.y); };
  const again = () => { Juice.resetRun(); G.current = fresh(); setHud({ lives: D.lives, score: 0, over: false, best: false }); newRound(); };

  useLoop(cvRef, (g, now, dt, rnow, rdt) => {
    const s = G.current; s.scroll = (s.scroll + dt * 0.03) % 180;
    // biển + mây cuộn dọc
    g.fillStyle = '#1e6fb8'; g.fillRect(0, 0, CW, 180);
    for (let y = -20; y < 200; y += 20) for (let x = 0; x < CW; x += 32) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + ((y / 20) % 2) * 16, (y + s.scroll) % 200 - 10, 10, 1); }
    for (let i = 0; i < 5; i++) { const y = ((i * 47 + s.scroll * 1.8) % 230) - 30, x = (i * 71) % 290; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x, y, 34, 8); g.fillRect(x + 6, y - 4, 20, 5); g.fillRect(x + 4, y + 7, 26, 3); }
    if (!s.over) {
      const k = s.keys, v = 0.16 * rdt;
      if (k.arrowleft || k.a) s.x -= v; if (k.arrowright || k.d) s.x += v; if (k.arrowup || k.w) s.y -= v; if (k.arrowdown || k.s) s.y += v;
      if (s.tx != null) { s.x += Math.max(-0.22 * rdt, Math.min(0.22 * rdt, s.tx - s.x)); s.y += Math.max(-0.22 * rdt, Math.min(0.22 * rdt, s.ty - s.y)); }
      s.x = Math.max(12, Math.min(CW - 12, s.x)); s.y = Math.max(60, Math.min(170, s.y));
      if (rnow - s.fireT > 170) { s.fireT = rnow; s.bullets.push({ x: s.x - 4, y: s.y - 22 }, { x: s.x + 4, y: s.y - 22 }); sfx('mg'); }
    }
    if (s.q && s.q.hidden) s.foes = s.foes.filter(o => !s.q.hidden.includes(o.i));
    // đạn ta
    for (let i = s.bullets.length - 1; i >= 0; i--) {
      const b = s.bullets[i]; b.y -= 0.35 * rdt; g.fillStyle = '#ffe066'; g.fillRect(b.x - 0.5, b.y, 1.5, 4);
      if (b.y < -6) { s.bullets.splice(i, 1); continue; }
      const f = s.foes.find(o => Math.abs(o.x - b.x) < 12 && Math.abs(o.y - b.y) < 10);
      if (f && !s.over) {
        s.bullets.splice(i, 1); s.foes = s.foes.filter(o => o !== f); burst(s.parts, f.x, f.y, 20, ['#ffd166', '#ff7a1a', '#555', '#fff'], 2); sfx('boom');
        if (f.i === s.q.good) { const mm = Juice.correct({ points: 100, at: canvasSpot(cvRef.current, f.x, f.y) }); s.score += 100 * mm; s.wave = { x: f.x, y: f.y, t0: now }; s.msg = `+${100 * mm} HẠ ĐÚNG!`; Juice.boom(true); s.msgT = now; sfx('shock'); if (Math.random() < 0.5) talk(['Tuyệt vời! Bầu trời sạch bóng!', 'Ngắm bắn chuẩn quá!', 'Nhiệm vụ hoàn thành!'][Math.floor(Math.random() * 3)]); s.ebul = []; setHud(h => ({ ...h, score: s.score }));
          s.foes.forEach(o => burst(s.parts, o.x, o.y, 10, ['#ffd166', '#ff7a1a'], 1.5)); s.foes = []; setTimeout(() => { if (!G.current.over) newRound(); }, 900); }
        else if (!Juice.wrong({ at: canvasSpot(cvRef.current, f.x, f.y) })) { s.msg = '🛡️ KHIÊN CHẶN!'; s.msgT = now; }
        else { hurt(`SAI! ${LETTERS[f.i]} không đúng`); talk('Bắn nhầm máy bay rồi! Xem lại đáp án.'); }
      }
    }
    // máy bay địch
    s.foes.forEach(o => {
      if (!s.over) { o.y += o.vy * dt / 1000; if (o.y > 200) o.y = -20; o.x = o.bx + Math.sin(now / 900 + o.ph) * o.amp;
        if (now > o.shotT && o.y > 0 && o.y < 120) { o.shotT = now + rnd(2200, 4200) * D.fire; const dx = s.x - o.x, dy = s.y - o.y, d = Math.hypot(dx, dy) || 1, a0 = Math.atan2(dy, dx);
          (D.spread ? [-0.3, 0, 0.3] : [0]).forEach(da => s.ebul.push({ x: o.x, y: o.y + 8, vx: Math.cos(a0 + da) * 0.07, vy: Math.sin(a0 + da) * 0.07 })); } }
      cell(g, SPR.shoot, 4, 3, o.x, o.y + 11, 22) || (g.fillStyle = '#3a6a3a', g.fillRect(o.x - 10, o.y - 6, 20, 12));
      g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(o.x - 6, o.y - 18, 12, 11); pixText(g, LETTERS[o.i], o.x, o.y - 12, 14, '#ffd166');
    });
    // đạn địch
    for (let i = s.ebul.length - 1; i >= 0; i--) {
      const b = s.ebul[i]; b.x += b.vx * dt; b.y += b.vy * dt; g.fillStyle = '#ff4d6d'; g.fillRect(b.x - 1.5, b.y - 1.5, 3, 3);
      if (b.y > 190 || b.x < -5 || b.x > CW + 5) { s.ebul.splice(i, 1); continue; }
      if (!s.over && Math.abs(b.x - s.x) < 8 && Math.abs(b.y - (s.y - 10)) < 9) { s.ebul.splice(i, 1); hurt('TRÚNG ĐẠN!'); }
    }
    // sóng xung kích
    if (s.wave) { const k = (now - s.wave.t0) / 600; if (k > 1) s.wave = null; else { g.strokeStyle = `rgba(255,255,255,${1 - k})`; g.lineWidth = 3; g.beginPath(); g.arc(s.wave.x, s.wave.y, k * 220, 0, 7); g.stroke(); } }
    // máy bay ta
    if (!s.over && !(now < s.inv && Math.floor(now / 90) % 2)) skinDraw(g, gg => cell(gg, SPR.shoot, 4, 2, s.x, s.y, 24) || (gg.fillStyle = '#e63946', gg.fillRect(s.x - 8, s.y - 20, 16, 20)), { x: s.x, y: s.y });
    drawParts(g, s.parts, now);
    hearts(g, s.lives, 6, 6, D.lives);
    drawNpc(g, NPC.pilot, s.npc, s.npcT, now); pixText(g, `⭐ ${s.score}`, CW - 6, 11, 14, '#ffd166', '#000', 'right');
    if (s.msg && now - s.msgT < 1100) pixText(g, s.msg, CW / 2, 40, 18, s.msg[0] === '+' ? '#fff6a0' : '#ff8a8a');
  });

  return (
    <Frame q={q} title="✈️ BẮN MÁY BAY" onBack={onBack} score={hud.score} hi={hi} cvRef={cvRef} onPointer={move}
      canvasProps={{ onPointerMove: move }} overlay={hud.over && <GameOver score={hud.score} best={hud.best} onAgain={again} onBack={onBack} />}>
      <Legend q={q} />
      <p className="text-center text-[13px] text-slate-400 mt-1">WASD / mũi tên, di chuột hay kéo ngón tay để bay · tự động xả đạn · né đạn đỏ của địch!</p>
    </Frame>
  );
}
