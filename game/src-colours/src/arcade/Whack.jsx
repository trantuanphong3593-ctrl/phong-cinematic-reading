/* 🔨 ĐẬP CHUỘT TỪ VỰNG — bãi cỏ 3x3, 60 giây, 3 tim; chuột đội mũ cầm biển A–D thò lên 2–3 giây; đập đúng +100 và nhanh dần; đập nhầm -1 tim */
import { React, useRef, useState, useEffect, CW, LETTERS, rnd, SPR, cell, pixText, hearts, useLoop, toCanvas, burst, drawParts, Frame, GameOver, getHi, saveHi, plain } from './common.jsx';

const HOLES = [0, 1, 2].flatMap(r => [0, 1, 2].map(c => ({ x: 70 + c * 90, y: 62 + r * 46 })));
const TIME = 60000;

export default function Whack({ lessonId, nextQ, sfx, onBack }) {
  const cvRef = useRef(null);
  const fresh = () => ({ lives: 3, score: 0, end: performance.now() + TIME, moles: [], parts: [], nextPop: 0, speed: 1, over: false, q: null, hammer: null, needGood: 0 });
  const G = useRef(fresh());
  const [q, setQ] = useState(null), [hud, setHud] = useState({ lives: 3, score: 0, left: 60, over: false, best: false });
  const [hi, setHi] = useState(() => getHi(lessonId, 'whack'));
  const newQ = () => { const s = G.current, nq = nextQ(); s.q = nq; setQ(nq); s.moles = s.moles.filter(m => m.stun); s.needGood = performance.now() + 1200; };
  const finish = () => { const s = G.current; if (s.over) return; s.over = true; sfx(s.lives > 0 ? 'win' : 'lose'); const best = saveHi(lessonId, 'whack', s.score); if (best) setHi(s.score); setHud(h => ({ ...h, over: true, best })); };
  useEffect(() => { newQ(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const again = () => { G.current = fresh(); setHud({ lives: 3, score: 0, left: 60, over: false, best: false }); newQ(); };
  const hit = e => {
    const s = G.current; if (s.over) return; const p = toCanvas(cvRef.current, e), now = performance.now();
    s.hammer = { x: p.x, y: p.y, t0: now };
    const m = s.moles.find(o => !o.stun && o.up > 0.4 && Math.abs(o.h.x - p.x) < 24 && p.y > o.h.y - 40 && p.y < o.h.y + 8);
    if (!m) { sfx('click'); return; }
    sfx('bonk');
    if (m.i === s.q.good) { m.stun = now; s.score += 100; s.speed = Math.min(2, s.speed + 0.08); sfx('star'); burst(s.parts, m.h.x, m.h.y - 24, 14, ['#ffd166', '#fff']); s.msg = '+100 BỐP!'; s.msgT = now; setHud(h => ({ ...h, score: s.score })); setTimeout(() => { if (!G.current.over) newQ(); }, 700); }
    else { m.stun = now; m.wrong = true; s.lives--; sfx('wrong'); s.msg = `SAI! ${LETTERS[m.i]}`; s.msgT = now; setHud(h => ({ ...h, lives: s.lives })); if (s.lives <= 0) finish(); }
  };

  useLoop(cvRef, (g, now, dt) => {
    const s = G.current;
    const left = Math.max(0, Math.ceil((s.end - now) / 1000)); if (!s.over && left !== s.lastLeft) { s.lastLeft = left; setHud(h => ({ ...h, left })); } if (!s.over && now >= s.end) finish();
    // bãi cỏ
    g.fillStyle = '#58b048'; g.fillRect(0, 0, CW, 180);
    for (let i = 0; i < 90; i++) { g.fillStyle = i % 3 ? '#4a9a3a' : '#6cc858'; g.fillRect((i * 37) % CW, (i * 53) % 180, 2, 3); }
    g.fillStyle = '#8a5a32'; g.fillRect(0, 0, CW, 14); g.fillStyle = '#a8703a'; g.fillRect(0, 12, CW, 2);
    // sinh chuột: luôn có lúc chuột cầm đáp án đúng
    if (!s.over && now > s.nextPop && s.q) {
      const free = HOLES.map((h, k) => k).filter(k => !s.moles.some(m => m.k === k));
      if (free.length) {
        const k = free[Math.floor(Math.random() * free.length)], hasGood = s.moles.some(m => m.i === s.q.good && !m.stun);
        const i = !hasGood && now > s.needGood ? s.q.good : Math.floor(Math.random() * s.q.opts.length);
        s.moles.push({ k, h: HOLES[k], i, t0: now, life: rnd(2000, 3000) / s.speed, up: 0 });
      }
      s.nextPop = now + rnd(450, 800) / s.speed;
    }
    // vẽ hang + chuột
    HOLES.forEach(h => { g.fillStyle = '#3a2412'; g.beginPath(); g.ellipse(h.x, h.y, 22, 7, 0, 0, 7); g.fill(); });
    for (let j = s.moles.length - 1; j >= 0; j--) {
      const m = s.moles[j], age = now - m.t0, life = m.stun ? 700 : m.life;
      m.up = m.stun ? Math.max(0, 1 - (now - m.stun) / 700) : Math.min(1, age / 180, (life - age) / 180);
      if (age > life || (m.stun && now - m.stun > 700)) { s.moles.splice(j, 1); continue; }
      const hgt = 36 * m.up;
      g.save(); g.beginPath(); g.rect(m.h.x - 30, m.h.y - 60, 60, 60); g.clip();
      cell(g, SPR.mole, 3, m.stun && !m.wrong ? 1 : 0, m.h.x, m.h.y + 2 + (36 - hgt), 38) || (g.fillStyle = '#8a5a32', g.fillRect(m.h.x - 12, m.h.y - hgt, 24, hgt));
      g.restore();
      if (m.up > 0.5 && !m.stun) { g.fillStyle = '#f4e1b0'; g.fillRect(m.h.x - 8, m.h.y - hgt - 13, 16, 12); g.fillStyle = '#6a3a1a'; g.fillRect(m.h.x - 1, m.h.y - hgt - 2, 2, 4); pixText(g, LETTERS[m.i], m.h.x, m.h.y - hgt - 7, 13, '#7a2a10', '#f4e1b0'); }
      if (m.stun && !m.wrong) for (let k = 0; k < 3; k++) { const a = now / 150 + k * 2.1; pixText(g, '★', m.h.x + Math.cos(a) * 12, m.h.y - 34 + Math.sin(a) * 4, 10, '#ffd166'); }
      g.fillStyle = '#58b048'; g.fillRect(m.h.x - 26, m.h.y + 3, 52, 10);   // che phần dưới hang
      g.fillStyle = '#3a2412'; g.beginPath(); g.ellipse(m.h.x, m.h.y + 1, 22, 3, 0, 0, Math.PI); g.fill();
    }
    // búa
    if (s.hammer && now - s.hammer.t0 < 250) { const k = (now - s.hammer.t0) / 250; cell(g, SPR.mole, 3, 2, s.hammer.x + 12, s.hammer.y + 14, 34, { rot: -0.9 + Math.min(1, k * 3) * 0.9 }); }
    drawParts(g, s.parts, now);
    hearts(g, s.lives, 6, 1); pixText(g, `⏱ ${left}s`, CW / 2, 7, 14, left <= 10 ? '#ff8a8a' : '#fff'); pixText(g, `⭐ ${s.score}`, CW - 6, 7, 14, '#ffd166', '#000', 'right');
    if (s.msg && now - s.msgT < 900) pixText(g, s.msg, CW / 2, 40, 20, s.msg[0] === '+' ? '#fff6a0' : '#ff8a8a');
  });

  return (
    <Frame title="🔨 ĐẬP CHUỘT TỪ VỰNG" onBack={onBack} score={hud.score} hi={hi} cvRef={cvRef} onPointer={hit}
      top={q && <div className="bg-[#8a5a32] border-4 border-white border-b-0 px-2 py-1 shadow-[inset_0_-4px_0_#5a3a1a]" data-board>
        <p className="text-white font-semibold text-center text-[15px] sm:text-[17px]" lang="en" data-q>{plain(q.q)}</p>
        <div className="grid grid-cols-2 gap-x-3 text-[13px] sm:text-[14px] text-amber-100">{q.opts.map((o, i) => <p key={i} className="leading-tight"><b className="font-pixel text-lg text-yellow-300">{LETTERS[i]}.</b> {plain(o)}</p>)}</div>
      </div>}
      overlay={hud.over && <GameOver score={hud.score} best={hud.best} win={hud.lives > 0} onAgain={again} onBack={onBack} />}>
      <p className="text-center text-[13px] text-slate-400">Click / chạm thật nhanh vào chú chuột cầm biển đáp án đúng · đập nhầm mất 1 tim · 60 giây!</p>
    </Frame>
  );
}
