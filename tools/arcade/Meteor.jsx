/* ☄️ BẮN THIÊN THẠCH — thiên thạch mang đáp án A–D rơi chậm; phi thuyền (←/→, chuột, chạm) tự bắn laser; trúng đúng +100; nhầm / để rơi đáp án đúng: -1 tim */
import { React, useRef, useState, useEffect, CW, LETTERS, rnd, SPR, cell, pixText, hearts, useLoop, toCanvas, burst, drawParts, Frame, Legend, GameOver, getHi, saveHi } from './common.jsx';

export default function Meteor({ lessonId, nextQ, sfx, onBack }) {
  const cvRef = useRef(null);
  const fresh = () => ({ x: 160, tx: null, keys: {}, lives: 3, score: 0, rocks: [], lasers: [], parts: [], fireT: 0, shake: 0, over: false, q: null, flash: 0, stars: Array.from({ length: 50 }, () => [Math.random() * CW, Math.random() * 180, rnd(0.2, 1)]) });
  const G = useRef(fresh());
  const [q, setQ] = useState(null), [hud, setHud] = useState({ lives: 3, score: 0, over: false, best: false });
  const [hi, setHi] = useState(() => getHi(lessonId, 'meteor'));
  const newRound = () => {
    const s = G.current, nq = nextQ(); s.q = nq; setQ(nq);
    const n = nq.opts.length, lanes = Array.from({ length: n }, (_, i) => 30 + i * (260 / Math.max(1, n - 1)));
    s.rocks = lanes.map((x, i) => ({ i, x: n === 2 ? 90 + i * 140 : x, y: -12 - rnd(0, 24), vy: rnd(10, 14), rot: rnd(0, 6), spin: rnd(-1, 1) }));
  };
  const hurt = why => {
    const s = G.current; s.lives--; s.shake = performance.now(); sfx('hurt'); s.msg = why; s.msgT = performance.now();
    setHud(h => ({ ...h, lives: s.lives }));
    if (s.lives <= 0) { s.over = true; sfx('lose'); const best = saveHi(lessonId, 'meteor', s.score); if (best) setHi(s.score); setHud(h => ({ ...h, over: true, best })); return true; }
    return false;
  };
  useEffect(() => {
    newRound();
    const dn = e => { if (['ArrowLeft', 'ArrowRight', 'a', 'd', 'A', 'D'].includes(e.key)) { G.current.keys[e.key.toLowerCase()] = 1; G.current.tx = null; e.preventDefault(); } };
    const up = e => { G.current.keys[e.key.toLowerCase()] = 0; };
    window.addEventListener('keydown', dn); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', dn); window.removeEventListener('keyup', up); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const move = e => { const p = toCanvas(cvRef.current, e); G.current.tx = p.x; };
  const again = () => { G.current = fresh(); setHud({ lives: 3, score: 0, over: false, best: false }); newRound(); };

  useLoop(cvRef, (g, now, dt) => {
    const s = G.current, sh = now - s.shake < 300 ? 4 * (1 - (now - s.shake) / 300) : 0;
    g.save(); g.translate(rnd(-sh, sh), rnd(-sh, sh));
    g.fillStyle = '#05051a'; g.fillRect(-5, -5, CW + 10, 190);
    s.stars.forEach(st => { st[1] = (st[1] + st[2] * dt * 0.04) % 180; g.fillStyle = st[2] > 0.7 ? '#fff' : '#8888bb'; g.fillRect(st[0], st[1], st[2] > 0.7 ? 2 : 1, 1); });
    g.fillStyle = '#3a2a5a'; g.fillRect(0, 172, CW, 8); g.fillStyle = '#5a4a8a'; g.fillRect(0, 172, CW, 1);   // mặt đất
    if (!s.over) {
      const k = s.keys; if (k.arrowleft || k.a) s.x -= 0.16 * dt; if (k.arrowright || k.d) s.x += 0.16 * dt;
      if (s.tx != null) s.x += Math.max(-0.2 * dt, Math.min(0.2 * dt, s.tx - s.x)); s.x = Math.max(12, Math.min(CW - 12, s.x));
      if (now - s.fireT > 330) { s.fireT = now; s.lasers.push({ x: s.x, y: 150 }); sfx('laser'); }
    }
    // laser
    for (let i = s.lasers.length - 1; i >= 0; i--) {
      const l = s.lasers[i]; l.y -= 0.32 * dt; g.fillStyle = '#7df9ff'; g.fillRect(l.x - 1, l.y, 2, 7); g.fillStyle = '#fff'; g.fillRect(l.x - 0.5, l.y + 1, 1, 4);
      if (l.y < -10) { s.lasers.splice(i, 1); continue; }
      const r = s.rocks.find(rk => Math.abs(rk.x - l.x) < 13 && Math.abs(rk.y - l.y) < 13);
      if (r && !s.over) {
        s.lasers.splice(i, 1); s.rocks = s.rocks.filter(x => x !== r); burst(s.parts, r.x, r.y, 22, ['#c08040', '#ffd166', '#ff7a1a', '#fff'], 2); sfx('boom');
        if (r.i === s.q.good) { s.score += 100; s.flash = now; s.msg = '+100 CHÍNH XÁC!'; s.msgT = now; sfx('correct'); setHud(h => ({ ...h, score: s.score })); s.rocks = []; setTimeout(() => { if (!G.current.over) newRound(); }, 700); }
        else hurt(`SAI! ${LETTERS[r.i]} không đúng`);
      }
    }
    // thiên thạch
    for (let i = s.rocks.length - 1; i >= 0; i--) {
      const r = s.rocks[i]; if (!s.over) { r.y += r.vy * dt / 1000; r.rot += r.spin * dt / 1000; }
      if (!cell(g, SPR.shoot, 4, 1, r.x, r.y + 13, 26, { rot: r.rot })) { g.fillStyle = '#8a5a32'; g.beginPath(); g.arc(r.x, r.y, 12, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(r.x - 7, r.y - 7, 14, 14); pixText(g, LETTERS[r.i], r.x, r.y, 16, '#ffd166');
      if (r.y > 166 && !s.over) {
        s.rocks.splice(i, 1); burst(s.parts, r.x, 170, 12, ['#c08040', '#888'], 1.2);
        if (r.i === s.q.good) { s.rocks = []; if (!hurt('ĐÁP ÁN ĐÚNG ĐÃ RƠI!')) setTimeout(() => { if (!G.current.over) newRound(); }, 600); break; }
      }
    }
    // phi thuyền
    if (!s.over) cell(g, SPR.shoot, 4, 0, s.x, 172, 24) || (g.fillStyle = '#ddd', g.fillRect(s.x - 8, 152, 16, 18));
    if (!s.over && Math.random() < 0.6) { g.fillStyle = Math.random() < 0.5 ? '#ffd166' : '#ff7a1a'; g.fillRect(s.x - 1 + rnd(-2, 2), 172, 2, 3); }
    drawParts(g, s.parts, now); g.restore();
    if (now - s.flash < 200) { g.fillStyle = `rgba(255,255,255,${0.4 * (1 - (now - s.flash) / 200)})`; g.fillRect(0, 0, CW, 180); }
    hearts(g, s.lives); pixText(g, `⭐ ${s.score}`, CW - 6, 11, 14, '#ffd166', '#000', 'right');
    if (s.msg && now - s.msgT < 1100) pixText(g, s.msg, CW / 2, 90, 18, s.msg[0] === '+' ? '#7df9ff' : '#ff8a8a');
  });

  return (
    <Frame title="☄️ BẮN THIÊN THẠCH" onBack={onBack} score={hud.score} hi={hi} cvRef={cvRef} onPointer={move}
      canvasProps={{ onPointerMove: move }} overlay={hud.over && <GameOver score={hud.score} best={hud.best} onAgain={again} onBack={onBack} />}>
      <Legend q={q} />
      <p className="text-center text-[13px] text-slate-400 mt-1">← → hoặc A / D, di chuột hay chạm để lái · phi thuyền tự bắn · bắn đúng thiên thạch mang đáp án đúng!</p>
    </Frame>
  );
}
