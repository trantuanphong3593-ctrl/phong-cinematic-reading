/* ☄️ BẮN THIÊN THẠCH — phi thuyền (←/→, chuột, chạm) tự bắn laser.
   Chế độ ❓ Trả lời câu hỏi: thiên thạch mang đáp án A–D rơi; trúng đúng +100; nhầm / để rơi đáp án đúng: -1 tim.
     Cứ 6 câu đúng → 👑 PHI THUYỀN MẸ: 3 máu, bắn đúng điểm yếu mang đáp án mới trừ máu; hạ được +500.
   Chế độ 🧩 Xếp câu: mỗi thiên thạch mang 1 từ; bắn theo đúng thứ tự để ghép lại câu trong bài đọc. */
import { veNen } from '../nen.js';   // nền vẽ sẵn 1/1/2027
import { React, FXL, FX, blit, Juice, runReset, wrongQ, noteMiss, skinDraw, canvasSpot, useRef, useState, useEffect, CW, LETTERS, rnd, shuffle, SPR, cell, pixText, hearts, useLoop, toCanvas, burst, drawParts, Frame, Legend, GameOver, getHi, saveHi, byLv, drawNpc, NPC, bossBar, weakPoint, lessonText, DARK } from './common.jsx';

/* Mức độ: tốc độ rơi ×, số tim, đĩa bay UFO thả bom mỗi … ms (0 = không có), số thiên thạch-từ ở chế độ Xếp câu */
const DIFF = [{ sp: 0.7, lives: 5, ufo: 0, nw: 2 }, { sp: 1, lives: 3, ufo: 0, nw: 3 }, { sp: 1.35, lives: 3, ufo: 9000, nw: 3 }, { sp: 1.8, lives: 2, ufo: 5500, nw: 4 }];
const BOSS_EVERY = 6;

/* ---- Xếp câu: lấy câu 4–12 từ trong bài (câu dài thì lấy vế đầu) ---- */
const tok = t => String(t).replace(/[“”"()]/g, '').split(/\s+/).map(w => w.replace(/^[^A-Za-z0-9’']+|[^A-Za-z0-9’']+$/g, '')).filter(Boolean);
function sentencePool() {
  const out = [];
  lessonText().forEach((t, i) => {
    let w = tok(t);
    if (w.length > 12) { const c = tok(String(t).split(/[,;:]/)[0]); w = c.length >= 4 && c.length <= 12 ? c : w.slice(0, 10); }
    if (w.length >= 4) out.push({ w, ev: i });
  });
  return out;
}
const allWords = () => [...new Set(lessonText().flatMap(tok))];
const gapQ = (S, idx) => {
  const need = S.w[idx], lw = need.toLowerCase();
  const pool = shuffle(allWords().filter(x => x.toLowerCase() !== lw && x.length > 1)).slice(0, 3);
  return { q: `Complete the sentence: “${S.w.map((x, j) => (j === idx ? '____' : x)).join(' ')}”`, opts: shuffle([need, ...pool]), ans: need, good: -1, ev: S.ev, explain: `Từ còn thiếu là **${need}** (câu trong bài đọc).` };
};

/* Phi thuyền mẹ vẽ bằng khối pixel */
function drawMother(g, x, y, now, hit) {
  const fl = now - hit < 120;
  g.fillStyle = fl ? '#fff' : '#3f4a5a'; g.fillRect(x - 96, y + 2, 192, 6); g.fillRect(x - 84, y - 4, 168, 8); g.fillRect(x - 64, y - 10, 128, 6);
  g.fillStyle = fl ? '#fff' : '#8b98ab'; g.fillRect(x - 84, y - 4, 168, 2); g.fillRect(x - 64, y - 10, 128, 1);
  g.fillStyle = '#1f2633'; g.fillRect(x - 96, y + 7, 192, 2);
  g.fillStyle = '#22d3ee'; g.fillRect(x - 24, y - 22, 48, 12); g.fillRect(x - 16, y - 28, 32, 6);
  g.fillStyle = '#a5f3fc'; g.fillRect(x - 13, y - 26, 8, 3); g.fillRect(x - 20, y - 20, 4, 4);
  g.fillStyle = '#7c3aed'; g.fillRect(x - 5, y - 18, 10, 6); g.fillStyle = '#ff3d3d'; g.fillRect(x - 3, y - 16, 2, 2); g.fillRect(x + 1, y - 16, 2, 2);
  for (let i = -4; i <= 4; i++) { g.fillStyle = (Math.floor(now / 200) + i) % 2 ? '#facc15' : '#f97316'; g.fillRect(x + i * 20 - 2, y + 3, 4, 3); }
  g.fillStyle = `rgba(255,60,60,${0.25 + 0.15 * Math.sin(now / 150)})`; g.fillRect(x - 70, y + 9, 140, 3);
}

export default function Meteor({ lessonId, nextQ, sfx, onBack, level = 0, hiId = 'meteor', mode = 'q' }) {
  const D = byLv(level, DIFF), SENT = mode === 'sent';
  const cvRef = useRef(null);
  const fresh = () => ({ npc: '', npcT: 0, ufo: null, ufoNext: Juice.now() + 4000, bombs: [], x: 160, tx: null, keys: {}, lives: D.lives, score: 0, rocks: [], lasers: [], parts: [], fireT: 0, shake: 0, over: false, q: null, flash: 0,
    toBoss: BOSS_EVERY, boss: null, bossKills: 0, sents: SENT ? shuffle(sentencePool()) : [], S: null, idx: 0, done: 0,
    stars: Array.from({ length: 50 }, () => [Math.random() * CW, Math.random() * 180, rnd(0.2, 1)]) });
  const G = useRef(fresh());
  if (typeof window !== 'undefined' && /[?&]test\b/.test(location.search)) window.__test = G;   // chỉ dùng khi kiểm thử tự động
  const [q, setQ] = useState(null), [hud, setHud] = useState({ lives: D.lives, score: 0, over: false, best: false });
  const [sent, setSent] = useState({ w: [], idx: 0, n: 0 }), [peek, setPeek] = useState(false);
  const [hi, setHi] = useState(() => getHi(lessonId, hiId));
  const talk = t => { G.current.npc = t; G.current.npcT = Juice.now(); };   // nữ thuyền trưởng vũ trụ nói
  const lanes = n => (n === 2 ? [90, 230] : n === 3 ? [55, 160, 265] : [40, 120, 200, 280]);
  const mkPts = nq => nq.opts.map((_, i) => ({ i, dx: (i - (nq.opts.length - 1) / 2) * 44, dead: false }));
  const spawnBoss = () => {
    const s = G.current, nq = nextQ(); s.q = nq; setQ(nq); s.rocks = []; s.ufo = null;
    s.boss = { x: 160, y: -40, hp: 3, max: 3, hitT: 0, fireT: Juice.now() + 2600, pts: mkPts(nq) };
    sfx('wave'); Juice.boom(true); talk('Phi thuyền mẹ! Bắn đúng ĐIỂM YẾU mang đáp án đúng!'); s.msg = '👑 PHI THUYỀN MẸ!'; s.msgT = Juice.now();
  };
  /* Xếp câu: sinh lượt thiên thạch-từ cho từ thứ idx */
  const wordRound = () => {
    const s = G.current; if (!s.S) return; const need = s.S.w[s.idx], lw = need.toLowerCase();
    const later = s.S.w.slice(s.idx + 1).filter(x => x.toLowerCase() !== lw), others = allWords().filter(x => x.toLowerCase() !== lw && !later.includes(x));
    const dis = [...new Set([...shuffle(later), ...shuffle(others)])].slice(0, D.nw - 1);
    const opts = shuffle([need, ...dis]), L = lanes(opts.length);
    s.q = { q: 'xếp câu', opts, good: opts.indexOf(need), ans: need }; setQ(s.q);
    s.rocks = opts.map((w, i) => ({ i, w, x: L[i], y: -12 - rnd(0, 24), vy: rnd(9, 12) * D.sp, rot: rnd(0, 6), spin: rnd(-1, 1) }));
  };
  const nextSentence = () => {
    const s = G.current; if (!s.sents.length) s.sents = shuffle(sentencePool()); s.S = s.sents.pop() || { w: ['Read', 'the', 'passage', 'again'], ev: null }; s.idx = 0;
    setSent({ w: s.S.w, idx: 0, n: s.done + 1 }); wordRound();
  };
  const newRound = () => {
    const s = G.current;
    if (SENT) { wordRound(); return; }
    if (s.toBoss <= 0) { spawnBoss(); return; }
    const nq = nextQ(); s.q = nq; setQ(nq);
    const n = nq.opts.length, L = Array.from({ length: n }, (_, i) => 30 + i * (260 / Math.max(1, n - 1)));
    s.rocks = L.map((x, i) => ({ i, x: n === 2 ? 90 + i * 140 : x, y: -12 - rnd(0, 24), vy: rnd(10, 14) * D.sp, rot: rnd(0, 6), spin: rnd(-1, 1) }));
  };
  const hurt = why => {
    const s = G.current; FXL.add(FX.THUD, { x: s.x, y: 170 }); s.lives--; s.shake = Juice.now(); sfx('hurt'); s.msg = why; s.msgT = Juice.now();
    setHud(h => ({ ...h, lives: s.lives }));
    if (s.lives <= 0) { s.over = true; sfx('lose'); const best = saveHi(lessonId, hiId, s.score); if (best) setHi(s.score); setHud(h => ({ ...h, over: true, best })); return true; }
    return false;
  };
  const addScore = n => { const s = G.current; s.score = Math.max(0, s.score + n); setHud(h => ({ ...h, score: s.score })); };
  useEffect(() => {
    if (SENT) { nextSentence(); talk('Thuyền trưởng: Bắn các TỪ theo đúng thứ tự để ghép lại câu trong bài!'); }
    else { newRound(); talk(D.ufo ? 'Thuyền trưởng: Coi chừng đĩa bay thả bom! Bắn đúng thiên thạch nhé!' : 'Thuyền trưởng: Bắn đúng thiên thạch mang đáp án đúng!'); }
    const dn = e => { if (['ArrowLeft', 'ArrowRight', 'a', 'd', 'A', 'D'].includes(e.key)) { G.current.keys[e.key.toLowerCase()] = 1; G.current.tx = null; e.preventDefault(); } };
    const up = e => { G.current.keys[e.key.toLowerCase()] = 0; };
    window.addEventListener('keydown', dn); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', dn); window.removeEventListener('keyup', up); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const move = e => { const p = toCanvas(cvRef.current, e); G.current.tx = p.x; };
  const again = () => { runReset(); G.current = fresh(); setHud({ lives: D.lives, score: 0, over: false, best: false }); if (SENT) nextSentence(); else newRound(); };
  const doPeek = () => { if (peek || G.current.over) return; sfx('click'); addScore(-30); setPeek(true); setTimeout(() => setPeek(false), 2000); };

  /* Bắn trúng thiên thạch ở chế độ Xếp câu */
  const hitWord = (r, now) => {
    const s = G.current, at = canvasSpot(cvRef.current, r.x, r.y);
    if (r.i === s.q.good) {
      FXL.add(FX.BURST, { x: r.x, y: r.y + 6 }); const mm = Juice.correct({ points: 50, at }); addScore(50 * mm); sfx('correct'); s.idx++;
      s.rocks.forEach(o => burst(s.parts, o.x, o.y, 8, ['#c08040', '#888'], 1)); s.rocks = [];
      if (s.idx >= s.S.w.length) {
        s.done++; FXL.add(FX.FIREWORK, { x: 160, y: 160 }); addScore(300 * Juice.mult()); s.flash = now; s.msg = 'HOÀN THÀNH CÂU!'; s.msgT = now; sfx('win'); Juice.boom(true);
        Juice.float(`🧩 +${300 * Juice.mult()} CÂU HOÀN CHỈNH!`, null, '#7df9ff', 30); talk(['Tuyệt! Câu đã ghép xong!', 'Chính xác từng từ!', 'Đọc bài kỹ quá!'][Math.floor(Math.random() * 3)]);
        setSent(x => ({ ...x, idx: s.idx })); setTimeout(() => { if (!G.current.over) nextSentence(); }, 1400);
      } else { setSent(x => ({ ...x, idx: s.idx })); setTimeout(() => { if (!G.current.over) wordRound(); }, 350); }
    } else if (!wrongQ(gapQ(s.S, s.idx), { at })) { s.msg = '🛡️ KHIÊN CHẶN!'; s.msgT = now; }
    else { hurt(`SAI! Chưa đến từ “${r.w}”`); talk('Chưa đúng thứ tự! Nhìn chữ cái đầu của từ cần bắn.'); }
  };

  useLoop(cvRef, (g, now, dt, rnow, rdt) => {
    const s = G.current, sh = now - s.shake < 300 ? 4 * (1 - (now - s.shake) / 300) : 0;
    g.save(); g.translate(rnd(-sh, sh), rnd(-sh, sh));
    const coNen = veNen(g, 'vutru', -5, -5, CW + 10, 190); if (!coNen) { g.fillStyle = '#05051a'; g.fillRect(-5, -5, CW + 10, 190); }
    s.stars.forEach(st => { st[1] = (st[1] + st[2] * dt * 0.04) % 180; g.fillStyle = st[2] > 0.7 ? '#fff' : '#8888bb'; g.fillRect(st[0], st[1], st[2] > 0.7 ? 2 : 1, 1); });
    if (!coNen) { g.fillStyle = '#3a2a5a'; g.fillRect(0, 172, CW, 8); g.fillStyle = '#5a4a8a'; g.fillRect(0, 172, CW, 1); }   // mặt đất
    if (!s.over) {
      const k = s.keys; if (k.arrowleft || k.a) s.x -= 0.16 * rdt; if (k.arrowright || k.d) s.x += 0.16 * rdt;
      if (s.tx != null) s.x += Math.max(-0.2 * rdt, Math.min(0.2 * rdt, s.tx - s.x)); s.x = Math.max(12, Math.min(CW - 12, s.x));
      if (rnow - s.fireT > 330) { s.fireT = rnow; s.lasers.push({ x: s.x, y: 150 }); sfx('laser'); }
    }
    const B = s.boss;
    // 👑 phi thuyền mẹ
    if (B) {
      if (!s.over) { if (B.y < 52) B.y += 0.03 * dt; else B.y += 0.0012 * D.sp * dt; B.x = 160 + Math.sin(now / 1700) * 40;
        if (B.y > 112) { B.y = 52; hurt('PHI THUYỀN MẸ ÁP SÁT!'); }
        if (now > B.fireT && B.y >= 52) { B.fireT = now + 2200 / D.sp; const live = B.pts.filter(p => !p.dead); const p = live[Math.floor(Math.random() * live.length)]; if (p) s.bombs.push({ x: B.x + p.dx, y: B.y + 12 }); } }
      if (s.q && s.q.hidden) B.pts.forEach(p => { if (s.q.hidden.includes(p.i)) p.dead = true; });
      drawMother(g, B.x, B.y, now, B.hitT);
      B.pts.forEach(p => weakPoint(g, B.x + p.dx, B.y + 10, LETTERS[p.i], now, p.dead));
    }
    // laser
    for (let i = s.lasers.length - 1; i >= 0; i--) {
      const l = s.lasers[i]; l.y -= 0.32 * rdt;   // tia laser dựng sẵn (pixelfx laser-bolt), dựng đứng
      if (!blit(g, 'laser', l.x, l.y + 2, { angle: -Math.PI / 2, scale: 0.6, t: rnow / 1000 })) { g.fillStyle = '#7df9ff'; g.fillRect(l.x - 1, l.y, 2, 7); g.fillStyle = '#fff'; g.fillRect(l.x - 0.5, l.y + 1, 1, 4); }
      if (l.y < -10) { s.lasers.splice(i, 1); continue; }
      if (s.over) continue;
      if (B && B.y >= 51) {
        const p = B.pts.find(o => !o.dead && Math.abs(B.x + o.dx - l.x) < 9 && l.y < B.y + 22 && l.y > B.y + 4);
        if (p) {
          s.lasers.splice(i, 1); const px = B.x + p.dx, py = B.y + 14, at = canvasSpot(cvRef.current, px, py);
          if (p.i === s.q.good) {
            FXL.add(FX.CRIT, { x: px, y: py }); Juice.hit(px, py); const mm = Juice.correct({ points: 200, at }); addScore(200 * mm); B.hp--; B.hitT = now; burst(s.parts, px, py, 26, ['#ff3d3d', '#ffd166', '#fff'], 2.2); sfx('boom'); Juice.boom(true);
            if (B.hp <= 0) {
              for (let k = 0; k < 6; k++) setTimeout(() => { const c = G.current; burst(c.parts, B.x + rnd(-80, 80), B.y + rnd(-20, 10), 24, ['#ffd166', '#ff7a1a', '#fff', '#22d3ee'], 2.5); sfx('boom'); }, k * 140);
              FXL.add(FX.PLASMA, { x: B.x, y: B.y + 30 }); FXL.add(FX.FIREWORK, { x: 90, y: 150 }); FXL.add(FX.FIREWORK, { x: 230, y: 150 }); s.boss = null; s.toBoss = BOSS_EVERY; s.bossKills++; s.bombs = []; addScore(500 * mm); s.flash = now; s.msg = `👑 HẠ PHI THUYỀN MẸ! +${500 * mm}`; s.msgT = now; sfx('win');
              Juice.float(`💥 BOSS BỊ HẠ! +${500 * mm}`, canvasSpot(cvRef.current, 160, 60), '#ffd166', 40); talk('Hạ được phi thuyền mẹ rồi! Quá đỉnh!'); setTimeout(() => { if (!G.current.over) newRound(); }, 1400);
            } else { s.msg = `ĐIỂM YẾU! BOSS CÒN ${B.hp}/3`; s.msgT = now; const nq = nextQ(); s.q = nq; setQ(nq); B.pts = mkPts(nq); }
          } else { p.dead = true; burst(s.parts, px, py, 10, ['#888', '#fff']); if (!wrongQ(s.q, { at })) { s.msg = '🛡️ KHIÊN CHẶN!'; s.msgT = now; } else { hurt(`SAI! ${LETTERS[p.i]} không đúng`); talk('Sai điểm yếu! Đọc kỹ câu hỏi nhé.'); } }
          continue;
        }
        if (Math.abs(l.x - B.x) < 96 && l.y < B.y + 9 && l.y > B.y - 28) { s.lasers.splice(i, 1); burst(s.parts, l.x, l.y, 3, ['#7df9ff', '#fff'], 0.6); continue; }
      }
      const r = s.rocks.find(rk => Math.abs(rk.x - l.x) < (rk.w ? Math.max(13, rk.w.length * 2.6 + 4) : 13) && Math.abs(rk.y - l.y) < 13);
      if (r) {
        s.lasers.splice(i, 1); s.rocks = s.rocks.filter(x => x !== r); burst(s.parts, r.x, r.y, 22, ['#c08040', '#ffd166', '#ff7a1a', '#fff'], 2); sfx('boom');
        if (SENT) { hitWord(r, now); continue; }
        if (r.i === s.q.good) { FXL.add(FX.CRIT, { x: r.x, y: r.y }); Juice.hit(r.x, r.y); const mm = Juice.correct({ points: 100, at: canvasSpot(cvRef.current, r.x, r.y) }); addScore(100 * mm); s.toBoss--; s.flash = now; s.msg = s.toBoss <= 0 ? '⚠️ BOSS ĐANG ĐẾN!' : `+${100 * mm} CHÍNH XÁC!`; Juice.boom(false); s.msgT = now; sfx('correct'); if (Math.random() < 0.5) talk(['Chính xác! Tiếp tục nào!', 'Bắn đẹp lắm!', 'Phi thuyền an toàn!'][Math.floor(Math.random() * 3)]); s.rocks = []; setTimeout(() => { if (!G.current.over) newRound(); }, 700); }
        else if ((FXL.add(FX.POOF, { x: r.x, y: r.y + 6 }), !wrongQ(s.q, { at: canvasSpot(cvRef.current, r.x, r.y) }))) { s.msg = '🛡️ KHIÊN CHẶN!'; s.msgT = now; }
        else { hurt(`SAI! ${LETTERS[r.i]} không đúng`); talk('Không phải đáp án đó! Đọc lại câu hỏi.'); }
      }
    }
    if (s.q && s.q.hidden) s.rocks = s.rocks.filter(rk => !s.q.hidden.includes(rk.i));
    // thiên thạch
    for (let i = s.rocks.length - 1; i >= 0; i--) {
      const r = s.rocks[i]; if (!s.over) { r.y += r.vy * Juice.fall() * dt / 1000; r.rot += r.spin * dt / 1000; }
      if (!cell(g, SPR.shoot, 4, 1, r.x, r.y + 13, 26, { rot: r.rot })) { g.fillStyle = '#8a5a32'; g.beginPath(); g.arc(r.x, r.y, 12, 0, 7); g.fill(); }
      if (r.w) { const w = Math.max(16, r.w.length * 5.2 + 6); g.fillStyle = 'rgba(0,0,0,.8)'; g.fillRect(r.x - w / 2, r.y - 7, w, 13); g.strokeStyle = '#ffd166'; g.lineWidth = 1; g.strokeRect(r.x - w / 2 + 0.5, r.y - 6.5, w - 1, 12); pixText(g, r.w, r.x, r.y, 12, '#fff6a0'); }
      else { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(r.x - 7, r.y - 7, 14, 14); pixText(g, LETTERS[r.i], r.x, r.y, 16, '#ffd166'); }
      if (r.y > 166 && !s.over) {
        s.rocks.splice(i, 1); burst(s.parts, r.x, 170, 12, ['#c08040', '#888'], 1.2);
        if (r.i === s.q.good) {
          Juice.miss(); s.rocks = [];
          if (SENT) { noteMiss(gapQ(s.S, s.idx)); if (!hurt(`ĐỂ RƠI TỪ “${r.w}”!`)) setTimeout(() => { if (!G.current.over) wordRound(); }, 600); }
          else { noteMiss(s.q); if (!hurt('ĐÁP ÁN ĐÚNG ĐÃ RƠI!')) setTimeout(() => { if (!G.current.over) newRound(); }, 600); }
          break;
        }
      }
    }
    // đĩa bay UFO (Khó / Siêu khó, không xuất hiện khi có boss): bay ngang, thả bom; bắn trúng +50
    if (D.ufo && !s.over && !B) {
      if (!s.ufo && now > s.ufoNext) { s.ufo = { x: Math.random() < 0.5 ? -20 : CW + 20, dir: 0, hp: 2, drop: now + 900 }; s.ufo.dir = s.ufo.x < 0 ? 1 : -1; talk('Đĩa bay xuất hiện! Né bom!'); }
      if (s.ufo) {
        const u = s.ufo; u.x += u.dir * 0.05 * dt; const uy = 24 + Math.sin(now / 300) * 4;
        cell(g, SPR.extra, 5, 3, u.x, uy + 9, 18) || (g.fillStyle = '#9ad0a0', g.fillRect(u.x - 10, uy - 4, 20, 8));
        if (now > u.drop) { u.drop = now + 1100; s.bombs.push({ x: u.x, y: uy + 8 }); }
        s.lasers.forEach(l => { if (Math.abs(l.x - u.x) < 11 && Math.abs(l.y - uy) < 8) { l.y = -99; u.hp--; burst(s.parts, u.x, uy, 8, ['#9ad0a0', '#fff']); } });
        if (u.hp <= 0) { burst(s.parts, u.x, uy, 24, ['#9ad0a0', '#ffd166', '#fff'], 2); sfx('boom'); addScore(50); s.ufo = null; s.ufoNext = now + D.ufo; talk('Hạ đĩa bay! +50'); }
        else if (u.x < -30 || u.x > CW + 30) { s.ufo = null; s.ufoNext = now + D.ufo; }
      }
    }
    // bom (đĩa bay + phi thuyền mẹ)
    for (let i = s.bombs.length - 1; i >= 0; i--) { const b = s.bombs[i]; if (!s.over) b.y += 0.07 * dt; g.fillStyle = '#ff4d6d'; g.fillRect(b.x - 2, b.y - 2, 4, 4); g.fillStyle = '#fff'; g.fillRect(b.x - 1, b.y - 1, 1, 1);
      if (b.y > 180) s.bombs.splice(i, 1); else if (!s.over && Math.abs(b.x - s.x) < 9 && b.y > 152) { s.bombs.splice(i, 1); burst(s.parts, s.x, 160, 14, ['#ff4d6d', '#ffd166']); hurt('TRÚNG BOM!'); } }
    // phi thuyền
    drawNpc(g, NPC.captain, s.npc, s.npcT, now);   // vẽ trước phi thuyền
    if (!s.over) skinDraw(g, gg => cell(gg, SPR.shoot, 4, 0, s.x, 172, 24) || (gg.fillStyle = '#ddd', gg.fillRect(s.x - 8, 152, 16, 18)), { x: s.x, y: 172 });
    if (!s.over && Math.random() < 0.6) { g.fillStyle = Math.random() < 0.5 ? '#ffd166' : '#ff7a1a'; g.fillRect(s.x - 1 + rnd(-2, 2), 172, 2, 3); }
    drawParts(g, s.parts, now); g.restore();
    if (now - s.flash < 200) { g.fillStyle = `rgba(255,255,255,${0.4 * (1 - (now - s.flash) / 200)})`; g.fillRect(0, 0, CW, 180); }
    hearts(g, s.lives, 6, 6, D.lives);
    if (B) bossBar(g, 'PHI THUYỀN MẸ', B.hp, B.max, now, B.hitT);
    else if (!SENT) pixText(g, `BOSS: còn ${Math.max(0, s.toBoss)} câu`, CW - 6, 24, 10, '#c4b5fd', '#000', 'right');
    pixText(g, `⭐ ${s.score}`, CW - 6, 11, 14, '#ffd166', '#000', 'right');
    if (s.msg && now - s.msgT < 1100) pixText(g, s.msg, CW / 2, 90, 18, s.msg[0] === '+' || s.msg[0] === '👑' ? '#7df9ff' : '#ff8a8a');
  });

  return (
    <Frame q={q} title={SENT ? '🧩 THIÊN THẠCH · XẾP CÂU' : '☄️ BẮN THIÊN THẠCH'} onBack={onBack} score={hud.score} hi={hi} cvRef={cvRef} onPointer={move}
      canvasProps={{ onPointerMove: move }} overlay={hud.over && <GameOver score={hud.score} best={hud.best} onAgain={again} onBack={onBack} />}>
      {SENT ? (
        <div data-sent={sent.idx}>
          <p className="font-pixel text-xl text-yellow-300 text-center leading-none">🧩 CÂU {sent.n} · bắn các từ theo đúng thứ tự</p>
          <p className="text-center text-[17px] sm:text-[19px] text-white mt-1 leading-relaxed" lang="en" data-progress>
            {sent.w.map((w, j) => j < sent.idx || peek
              ? <span key={j} className={j < sent.idx ? 'text-emerald-300 font-semibold' : 'text-sky-200'}>{w} </span>
              : <span key={j} className={`inline-block mr-1.5 font-mono ${j === sent.idx ? 'bg-yellow-300 text-black px-1' : 'text-slate-400'}`}>{w[0]}{'_'.repeat(Math.max(0, w.length - 1))}</span>)}
          </p>
          <div className="text-center mt-1"><button type="button" className={`${DARK} text-lg`} onClick={doPeek} disabled={peek || hud.over} data-peek>👀 Xem cả câu 2 giây (−30 điểm)</button></div>
        </div>
      ) : <Legend q={q} />}
      <p className="text-center text-[13px] text-slate-400 mt-1">← → hoặc A / D, di chuột hay chạm để lái · phi thuyền tự bắn{SENT ? ' · ô vàng là từ cần bắn tiếp theo (chữ cái đầu)' : ' · cứ 6 câu đúng, phi thuyền mẹ xuất hiện!'}</p>
    </Frame>
  );
}
