/* ☄️ BẮN THIÊN THẠCH — thiên thạch mang đáp án A–D rơi chậm; phi thuyền (←/→, chuột, chạm) tự bắn laser; trúng đúng +100; nhầm / để rơi đáp án đúng: -1 tim */
import { React, Juice, skinDraw, canvasSpot, useRef, useState, useEffect, CW, LETTERS, rnd, SPR, cell, pixText, hearts, useLoop, toCanvas, burst, drawParts, Frame, Legend, GameOver, getHi, saveHi, byLv, drawNpc, NPC } from './common.jsx';

/* Mức độ: tốc độ rơi ×, số tim, đĩa bay UFO (NPC địch) thả bom mỗi … ms (0 = không có) */
const DIFF = [{ sp: 0.7, lives: 5, ufo: 0 }, { sp: 1, lives: 3, ufo: 0 }, { sp: 1.35, lives: 3, ufo: 9000 }, { sp: 1.8, lives: 2, ufo: 5500 }];

export default function Meteor({ lessonId, nextQ, sfx, onBack, level = 0, hiId = 'meteor' }) {
  const D = byLv(level, DIFF);
  const cvRef = useRef(null);
  const fresh = () => ({ npc: '', npcT: 0, ufo: null, ufoNext: Juice.now() + 4000, bombs: [], x: 160, tx: null, keys: {}, lives: D.lives, score: 0, rocks: [], lasers: [], parts: [], fireT: 0, shake: 0, over: false, q: null, flash: 0, stars: Array.from({ length: 50 }, () => [Math.random() * CW, Math.random() * 180, rnd(0.2, 1)]) });
  const G = useRef(fresh());
  const [q, setQ] = useState(null), [hud, setHud] = useState({ lives: D.lives, score: 0, over: false, best: false });
  const [hi, setHi] = useState(() => getHi(lessonId, hiId));
  const newRound = () => {
    const s = G.current, nq = nextQ(); s.q = nq; setQ(nq);
    const n = nq.opts.length, lanes = Array.from({ length: n }, (_, i) => 30 + i * (260 / Math.max(1, n - 1)));
    s.rocks = lanes.map((x, i) => ({ i, x: n === 2 ? 90 + i * 140 : x, y: -12 - rnd(0, 24), vy: rnd(10, 14) * D.sp, rot: rnd(0, 6), spin: rnd(-1, 1) }));
  };
  const talk = t => { G.current.npc = t; G.current.npcT = Juice.now(); };   // nữ thuyền trưởng vũ trụ nói
  const hurt = why => {
    const s = G.current; s.lives--; s.shake = Juice.now(); sfx('hurt'); s.msg = why; s.msgT = Juice.now();
    setHud(h => ({ ...h, lives: s.lives }));
    if (s.lives <= 0) { s.over = true; sfx('lose'); const best = saveHi(lessonId, hiId, s.score); if (best) setHi(s.score); setHud(h => ({ ...h, over: true, best })); return true; }
    return false;
  };
  useEffect(() => {
    newRound(); talk(D.ufo ? 'Thuyền trưởng: Coi chừng đĩa bay thả bom! Bắn đúng thiên thạch nhé!' : 'Thuyền trưởng: Bắn đúng thiên thạch mang đáp án đúng!');
    const dn = e => { if (['ArrowLeft', 'ArrowRight', 'a', 'd', 'A', 'D'].includes(e.key)) { G.current.keys[e.key.toLowerCase()] = 1; G.current.tx = null; e.preventDefault(); } };
    const up = e => { G.current.keys[e.key.toLowerCase()] = 0; };
    window.addEventListener('keydown', dn); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', dn); window.removeEventListener('keyup', up); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const move = e => { const p = toCanvas(cvRef.current, e); G.current.tx = p.x; };
  const again = () => { Juice.resetRun(); G.current = fresh(); setHud({ lives: D.lives, score: 0, over: false, best: false }); newRound(); };

  useLoop(cvRef, (g, now, dt, rnow, rdt) => {
    const s = G.current, sh = now - s.shake < 300 ? 4 * (1 - (now - s.shake) / 300) : 0;
    g.save(); g.translate(rnd(-sh, sh), rnd(-sh, sh));
    g.fillStyle = '#05051a'; g.fillRect(-5, -5, CW + 10, 190);
    s.stars.forEach(st => { st[1] = (st[1] + st[2] * dt * 0.04) % 180; g.fillStyle = st[2] > 0.7 ? '#fff' : '#8888bb'; g.fillRect(st[0], st[1], st[2] > 0.7 ? 2 : 1, 1); });
    g.fillStyle = '#3a2a5a'; g.fillRect(0, 172, CW, 8); g.fillStyle = '#5a4a8a'; g.fillRect(0, 172, CW, 1);   // mặt đất
    if (!s.over) {
      const k = s.keys; if (k.arrowleft || k.a) s.x -= 0.16 * rdt; if (k.arrowright || k.d) s.x += 0.16 * rdt;
      if (s.tx != null) s.x += Math.max(-0.2 * rdt, Math.min(0.2 * rdt, s.tx - s.x)); s.x = Math.max(12, Math.min(CW - 12, s.x));
      if (rnow - s.fireT > 330) { s.fireT = rnow; s.lasers.push({ x: s.x, y: 150 }); sfx('laser'); }
    }
    // laser
    for (let i = s.lasers.length - 1; i >= 0; i--) {
      const l = s.lasers[i]; l.y -= 0.32 * rdt; g.fillStyle = '#7df9ff'; g.fillRect(l.x - 1, l.y, 2, 7); g.fillStyle = '#fff'; g.fillRect(l.x - 0.5, l.y + 1, 1, 4);
      if (l.y < -10) { s.lasers.splice(i, 1); continue; }
      const r = s.rocks.find(rk => Math.abs(rk.x - l.x) < 13 && Math.abs(rk.y - l.y) < 13);
      if (r && !s.over) {
        s.lasers.splice(i, 1); s.rocks = s.rocks.filter(x => x !== r); burst(s.parts, r.x, r.y, 22, ['#c08040', '#ffd166', '#ff7a1a', '#fff'], 2); sfx('boom');
        if (r.i === s.q.good) { const mm = Juice.correct({ points: 100, at: canvasSpot(cvRef.current, r.x, r.y) }); s.score += 100 * mm; s.flash = now; s.msg = `+${100 * mm} CHÍNH XÁC!`; Juice.boom(false); s.msgT = now; sfx('correct'); if (Math.random() < 0.5) talk(['Chính xác! Tiếp tục nào!', 'Bắn đẹp lắm!', 'Phi thuyền an toàn!'][Math.floor(Math.random() * 3)]); setHud(h => ({ ...h, score: s.score })); s.rocks = []; setTimeout(() => { if (!G.current.over) newRound(); }, 700); }
        else if (!Juice.wrong({ at: canvasSpot(cvRef.current, r.x, r.y) })) { s.msg = '🛡️ KHIÊN CHẶN!'; s.msgT = now; }
        else { hurt(`SAI! ${LETTERS[r.i]} không đúng`); talk('Không phải đáp án đó! Đọc lại câu hỏi.'); }
      }
    }
    if (s.q && s.q.hidden) s.rocks = s.rocks.filter(rk => !s.q.hidden.includes(rk.i));
    // thiên thạch
    for (let i = s.rocks.length - 1; i >= 0; i--) {
      const r = s.rocks[i]; if (!s.over) { r.y += r.vy * dt / 1000; r.rot += r.spin * dt / 1000; }
      if (!cell(g, SPR.shoot, 4, 1, r.x, r.y + 13, 26, { rot: r.rot })) { g.fillStyle = '#8a5a32'; g.beginPath(); g.arc(r.x, r.y, 12, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(r.x - 7, r.y - 7, 14, 14); pixText(g, LETTERS[r.i], r.x, r.y, 16, '#ffd166');
      if (r.y > 166 && !s.over) {
        s.rocks.splice(i, 1); burst(s.parts, r.x, 170, 12, ['#c08040', '#888'], 1.2);
        if (r.i === s.q.good) { Juice.miss(); s.rocks = []; if (!hurt('ĐÁP ÁN ĐÚNG ĐÃ RƠI!')) setTimeout(() => { if (!G.current.over) newRound(); }, 600); break; }
      }
    }
    // đĩa bay UFO (Khó / Siêu khó): bay ngang phía trên, thả bom xuống; bắn trúng UFO +50
    if (D.ufo && !s.over) {
      if (!s.ufo && now > s.ufoNext) { s.ufo = { x: Math.random() < 0.5 ? -20 : CW + 20, dir: 0, hp: 2, drop: now + 900 }; s.ufo.dir = s.ufo.x < 0 ? 1 : -1; talk('Đĩa bay xuất hiện! Né bom!'); }
      if (s.ufo) {
        const u = s.ufo; u.x += u.dir * 0.05 * dt; const uy = 24 + Math.sin(now / 300) * 4;
        cell(g, SPR.extra, 5, 3, u.x, uy + 9, 18) || (g.fillStyle = '#9ad0a0', g.fillRect(u.x - 10, uy - 4, 20, 8));
        if (now > u.drop) { u.drop = now + 1100; s.bombs.push({ x: u.x, y: uy + 8 }); }
        s.lasers.forEach(l => { if (Math.abs(l.x - u.x) < 11 && Math.abs(l.y - uy) < 8) { l.y = -99; u.hp--; burst(s.parts, u.x, uy, 8, ['#9ad0a0', '#fff']); } });
        if (u.hp <= 0) { burst(s.parts, u.x, uy, 24, ['#9ad0a0', '#ffd166', '#fff'], 2); sfx('boom'); s.score += 50; setHud(h => ({ ...h, score: s.score })); s.ufo = null; s.ufoNext = now + D.ufo; talk('Hạ đĩa bay! +50'); }
        else if (u.x < -30 || u.x > CW + 30) { s.ufo = null; s.ufoNext = now + D.ufo; }
      }
      for (let i = s.bombs.length - 1; i >= 0; i--) { const b = s.bombs[i]; b.y += 0.07 * dt; g.fillStyle = '#ff4d6d'; g.fillRect(b.x - 2, b.y - 2, 4, 4); g.fillStyle = '#fff'; g.fillRect(b.x - 1, b.y - 1, 1, 1);
        if (b.y > 180) s.bombs.splice(i, 1); else if (Math.abs(b.x - s.x) < 9 && b.y > 152) { s.bombs.splice(i, 1); burst(s.parts, s.x, 160, 14, ['#ff4d6d', '#ffd166']); hurt('TRÚNG BOM!'); } }
    }
    // phi thuyền
    if (!s.over) skinDraw(g, gg => cell(gg, SPR.shoot, 4, 0, s.x, 172, 24) || (gg.fillStyle = '#ddd', gg.fillRect(s.x - 8, 152, 16, 18)), { x: s.x, y: 172 });
    if (!s.over && Math.random() < 0.6) { g.fillStyle = Math.random() < 0.5 ? '#ffd166' : '#ff7a1a'; g.fillRect(s.x - 1 + rnd(-2, 2), 172, 2, 3); }
    drawParts(g, s.parts, now); g.restore();
    if (now - s.flash < 200) { g.fillStyle = `rgba(255,255,255,${0.4 * (1 - (now - s.flash) / 200)})`; g.fillRect(0, 0, CW, 180); }
    hearts(g, s.lives, 6, 6, D.lives);
    drawNpc(g, NPC.captain, s.npc, s.npcT, now); pixText(g, `⭐ ${s.score}`, CW - 6, 11, 14, '#ffd166', '#000', 'right');
    if (s.msg && now - s.msgT < 1100) pixText(g, s.msg, CW / 2, 90, 18, s.msg[0] === '+' ? '#7df9ff' : '#ff8a8a');
  });

  return (
    <Frame q={q} title="☄️ BẮN THIÊN THẠCH" onBack={onBack} score={hud.score} hi={hi} cvRef={cvRef} onPointer={move}
      canvasProps={{ onPointerMove: move }} overlay={hud.over && <GameOver score={hud.score} best={hud.best} onAgain={again} onBack={onBack} />}>
      <Legend q={q} />
      <p className="text-center text-[13px] text-slate-400 mt-1">← → hoặc A / D, di chuột hay chạm để lái · phi thuyền tự bắn · bắn đúng thiên thạch mang đáp án đúng!</p>
    </Frame>
  );
}
