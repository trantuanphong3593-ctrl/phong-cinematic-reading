/* ✈️ BẮN MÁY BAY — máy bay ta (WASD / mũi tên / kéo chuột, ngón tay) tự xả đạn; máy bay địch mang đáp án A–D lượn xuống, thỉnh thoảng bắn;
   hạ đúng: sóng xung kích +100; hạ nhầm hoặc trúng đạn: -1 tim, nhấp nháy bất tử 1,5 giây.
   Cứ 6 câu đúng → 👑 PHÁO ĐÀI BAY: 3 máu, bắn đúng tháp pháo mang đáp án mới trừ máu; hạ được +500.
   Chế độ 🔤 Đánh vần: máy bay địch mang chữ cái; bắn theo đúng thứ tự để ghép thành từ vựng của bài (có nghĩa tiếng Việt gợi ý). */
import { veNen } from '../nen.js';   // nền vẽ sẵn 1/1/2027
import { khacNghia } from '../nhieu.js';
import { React, FXL, FX, blit, Juice, runReset, wrongQ, noteMiss, shuffle, bossBar, weakPoint, lessonVocab, DARK, skinDraw, canvasSpot, useRef, useState, useEffect, CW, LETTERS, rnd, SPR, cell, pixText, hearts, useLoop, toCanvas, burst, drawParts, Frame, Legend, GameOver, getHi, saveHi, byLv, drawNpc, NPC } from './common.jsx';

/* Mức độ: tốc độ địch ×, khoảng cách giữa 2 lần địch bắn ×, số tim, siêu khó: địch bắn 3 tia */
const DIFF = [{ sp: 0.75, fire: 1.7, lives: 5, spread: false, nl: 2 }, { sp: 1, fire: 1, lives: 3, spread: false, nl: 3 }, { sp: 1.25, fire: 0.7, lives: 3, spread: false, nl: 3 }, { sp: 1.5, fire: 0.5, lives: 2, spread: true, nl: 4 }];
const BOSS_EVERY = 6, ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const spellQ = W => { const V = lessonVocab(), others = shuffle(Object.keys(V).filter(x => x !== W.w && khacNghia(x, W.w))).slice(0, 3); return { q: `Từ nào nghĩa là “${W.vi}”?`, opts: shuffle([W.w, ...others]), ans: W.w, good: -1, word: W.w, vi: W.vi }; };
/* Pháo đài bay: máy bay ném bom khổng lồ vẽ bằng khối pixel */
function drawFortress(g, x, y, now, hit) {
  const fl = now - hit < 120, body = fl ? '#fff' : '#5b2a2a', wing = fl ? '#fff' : '#7a3434', hi = fl ? '#fff' : '#a54b4b';
  g.fillStyle = wing; g.fillRect(x - 100, y - 4, 200, 10); g.fillStyle = hi; g.fillRect(x - 100, y - 4, 200, 2);
  g.fillStyle = body; g.fillRect(x - 12, y - 30, 24, 52); g.fillRect(x - 30, y + 14, 60, 6);
  g.fillStyle = '#1f2633'; g.fillRect(x - 6, y + 18, 12, 6);
  g.fillStyle = '#7dd3fc'; g.fillRect(x - 6, y - 26, 12, 8); g.fillStyle = '#e0f2fe'; g.fillRect(x - 4, y - 25, 3, 3);
  [-70, -38, 38, 70].forEach(dx => { g.fillStyle = '#2b2b2b'; g.fillRect(x + dx - 6, y - 10, 12, 18); const sp = Math.floor(now / 40) % 2; g.fillStyle = '#ddd'; g.fillRect(x + dx - (sp ? 10 : 1), y - 12, sp ? 20 : 2, 2); });
  g.fillStyle = '#ffd166'; g.fillRect(x - 2, y - 2, 4, 4); g.fillStyle = '#ff3d3d'; g.fillRect(x - 1, y - 1, 2, 2);
}

export default function SkyFighter({ lessonId, nextQ, sfx, onBack, level = 0, hiId = 'sky', mode = 'q' }) {
  const D = byLv(level, DIFF), SPELL = mode === 'spell';
  const cvRef = useRef(null);
  const fresh = () => ({ npc: '', npcT: 0, x: 160, y: 150, tx: null, ty: null, keys: {}, lives: D.lives, score: 0, foes: [], bullets: [], ebul: [], parts: [], fireT: 0, inv: 0, wave: null, over: false, q: null, scroll: 0, toBoss: BOSS_EVERY, boss: null, words: [], W: null, done: 0 });
  const G = useRef(fresh());
  if (typeof window !== 'undefined' && /[?&]test\b/.test(location.search)) window.__test = G;   // chỉ dùng khi kiểm thử tự động
  const [q, setQ] = useState(null), [hud, setHud] = useState({ lives: D.lives, score: 0, over: false, best: false });
  const [hi, setHi] = useState(() => getHi(lessonId, hiId));
  const [spell, setSpell] = useState({ w: '', vi: '', k: 0, n: 0 }), [peek, setPeek] = useState(false);
  const mkFoes = n => Array.from({ length: n }, (_, i) => ({ i, bx: n === 2 ? 100 + i * 120 : n === 3 ? 60 + i * 100 : 40 + i * 80, y: -20 - i * 14, ph: rnd(0, 6), amp: rnd(14, 26), vy: rnd(9, 13) * D.sp, shotT: Juice.now() + rnd(1500, 3500) * D.fire }));
  const mkPts = nq => nq.opts.map((_, i) => ({ i, dx: [-70, -38, 38, 70][nq.opts.length === 2 ? [1, 2][i] : nq.opts.length === 3 ? [0, 1, 3][i] : i], dead: false }));
  const spawnBoss = () => {
    const s = G.current, nq = nextQ(); s.q = nq; setQ(nq); s.foes = [];
    s.boss = { x: 160, y: -40, hp: 3, max: 3, hitT: 0, fireT: Juice.now() + 2400, pts: mkPts(nq) };
    sfx('wave'); Juice.boom(true); talk('Pháo đài bay! Bắn đúng THÁP PHÁO mang đáp án đúng!'); s.msg = '👑 PHÁO ĐÀI BAY!'; s.msgT = Juice.now();
  };
  /* Đánh vần: vị trí các chữ cái (bỏ dấu cách, gạch nối) */
  const letterIdx = w => [...w].map((c, i) => (/[a-z]/i.test(c) ? i : -1)).filter(i => i >= 0);
  const spellRound = () => {
    const s = G.current, W = s.W; if (!W) return; const need = W.w[W.pos[W.k]].toUpperCase();
    const fromWord = [...new Set(W.w.toUpperCase().replace(/[^A-Z]/g, ''))].filter(c => c !== need);
    const dis = [...new Set([...shuffle(fromWord), ...shuffle([...ABC].filter(c => c !== need))])].slice(0, D.nl - 1);
    const opts = shuffle([need, ...dis]); s.q = { q: 'spell', opts, good: opts.indexOf(need), ans: need }; setQ(s.q); s.foes = mkFoes(opts.length);
  };
  const nextWord = () => {
    const s = G.current, V = lessonVocab(); if (!s.words.length) s.words = shuffle(Object.keys(V));
    const w = s.words.pop() || 'reading'; s.W = { w, vi: (V[w] && V[w].vi) || '', pos: letterIdx(w), k: 0 }; setSpell({ w, vi: s.W.vi, k: 0, n: s.done + 1 }); spellRound();
  };
  const newRound = () => {
    const s = G.current;
    if (SPELL) { spellRound(); return; }
    if (s.toBoss <= 0) { spawnBoss(); return; }
    const nq = nextQ(); s.q = nq; setQ(nq); s.foes = mkFoes(nq.opts.length);
  };
  const addScore = n => { const s = G.current; s.score = Math.max(0, s.score + n); setHud(h => ({ ...h, score: s.score })); };
  const doPeek = () => { if (peek || G.current.over) return; sfx('click'); addScore(-30); setPeek(true); setTimeout(() => setPeek(false), 2000); };
  const hitLetter = (f, now) => {
    const s = G.current, W = s.W, at = canvasSpot(cvRef.current, f.x, f.y);
    if (f.i === s.q.good) {
      FXL.add(FX.BURST, { x: f.x, y: f.y + 4 }); const mm = Juice.correct({ points: 30, at }); addScore(30 * mm); sfx('correct'); W.k++; s.foes.forEach(o => burst(s.parts, o.x, o.y, 8, ['#ffd166', '#ff7a1a'], 1.2)); s.foes = []; s.ebul = [];
      if (W.k >= W.pos.length) {
        s.done++; FXL.add(FX.FIREWORK, { x: 160, y: 160 }); addScore(200 * Juice.mult()); s.wave = { x: f.x, y: f.y, t0: now }; s.msg = `ĐÚNG TỪ: ${W.w.toUpperCase()}!`; s.msgT = now; sfx('shock'); Juice.boom(true);
        Juice.float(`🔤 ${W.w} +${200 * Juice.mult()}`, null, '#fff6a0', 32); talk(['Đánh vần chuẩn quá!', 'Từ vựng đã vào túi!', 'Phi công chính tả số 1!'][Math.floor(Math.random() * 3)]);
        setSpell(x => ({ ...x, k: W.k })); setTimeout(() => { if (!G.current.over) nextWord(); }, 1300);
      } else { setSpell(x => ({ ...x, k: W.k })); setTimeout(() => { if (!G.current.over) spellRound(); }, 300); }
    } else if (!wrongQ(spellQ(W), { at })) { s.msg = '🛡️ KHIÊN CHẶN!'; s.msgT = now; }
    else { hurt(`SAI! Chữ cần bắn không phải ${s.q.opts[f.i]}`); talk('Sai chữ rồi! Nhớ lại cách viết từ này nhé.'); }
  };
  const talk = t => { G.current.npc = t; G.current.npcT = Juice.now(); };   // cậu phi công nói
  const hurt = why => {
    const s = G.current, now = Juice.now(); if (now < s.inv) return; FXL.add(FX.THUD, { x: s.x, y: s.y }); s.lives--; s.inv = now + 1500; sfx('hurt'); s.msg = why; s.msgT = now; burst(s.parts, s.x, s.y - 10, 14, ['#ff4d4d', '#ffd166']);
    setHud(h => ({ ...h, lives: s.lives }));
    if (s.lives <= 0) { s.over = true; sfx('lose'); const best = saveHi(lessonId, hiId, s.score); if (best) setHi(s.score); setHud(h => ({ ...h, over: true, best })); }
  };
  useEffect(() => {
    if (SPELL) { nextWord(); talk('Phi công: Bắn CHỮ CÁI theo đúng thứ tự để đánh vần từ!'); }
    else { newRound(); talk(D.spread ? 'Phi công: Địch bắn 3 tia đó, bay khéo nhé!' : 'Phi công: Hạ đúng máy bay mang đáp án đúng nhé!'); }
    const K = ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'];
    const dn = e => { const k = e.key.toLowerCase(); if (K.includes(k)) { G.current.keys[k] = 1; G.current.tx = null; e.preventDefault(); } };
    const up = e => { G.current.keys[e.key.toLowerCase()] = 0; };
    window.addEventListener('keydown', dn); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', dn); window.removeEventListener('keyup', up); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const move = e => { if (e.type === 'pointermove' && e.pointerType === 'mouse' && !e.buttons) { /* di chuột không cần giữ */ } const p = toCanvas(cvRef.current, e); G.current.tx = p.x; G.current.ty = Math.max(60, p.y); };
  const again = () => { runReset(); G.current = fresh(); setHud({ lives: D.lives, score: 0, over: false, best: false }); if (SPELL) nextWord(); else newRound(); };

  useLoop(cvRef, (g, now, dt, rnow, rdt) => {
    const s = G.current; s.scroll = (s.scroll + dt * 0.03) % 180;
    // biển + mây cuộn dọc
    const cuon = (s.scroll * 0.8) % 360, coNen = veNen(g, 'bien', 0, cuon - 360, CW, 360) && veNen(g, 'bien', 0, cuon, CW, 360);   // ảnh cao gấp đôi khung, nối liền đầu đuôi
    if (!coNen) { g.fillStyle = '#1e6fb8'; g.fillRect(0, 0, CW, 180); }
    for (let y = -20; y < 200; y += 20) for (let x = 0; x < CW; x += 32) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + ((y / 20) % 2) * 16, (y + s.scroll) % 200 - 10, 10, 1); }
    for (let i = 0; i < 5; i++) { const y = ((i * 47 + s.scroll * 1.8) % 230) - 30, x = (i * 71) % 290; if (coNen && veNen(g, 'may', x - 6, y - 10, 54, 27)) continue; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x, y, 34, 8); g.fillRect(x + 6, y - 4, 20, 5); g.fillRect(x + 4, y + 7, 26, 3); }
    if (!s.over) {
      const k = s.keys, v = 0.16 * rdt;
      if (k.arrowleft || k.a) s.x -= v; if (k.arrowright || k.d) s.x += v; if (k.arrowup || k.w) s.y -= v; if (k.arrowdown || k.s) s.y += v;
      if (s.tx != null) { s.x += Math.max(-0.22 * rdt, Math.min(0.22 * rdt, s.tx - s.x)); s.y += Math.max(-0.22 * rdt, Math.min(0.22 * rdt, s.ty - s.y)); }
      s.x = Math.max(12, Math.min(CW - 12, s.x)); s.y = Math.max(s.boss ? 104 : 60, Math.min(170, s.y));   // có boss: không bay lên vùng của pháo đài
      if (rnow - s.fireT > 170) { s.fireT = rnow; s.bullets.push({ x: s.x - 4, y: s.y - 22 }, { x: s.x + 4, y: s.y - 22 }); sfx('mg'); }
    }
    if (s.q && s.q.hidden) s.foes = s.foes.filter(o => !s.q.hidden.includes(o.i));
    const B = s.boss;
    if (B) {
      if (!s.over) { if (B.y < 54) B.y += 0.03 * dt; B.x = 160 + Math.sin(now / 1500) * 50;
        if (now > B.fireT && B.y >= 54) { B.fireT = now + 1700 * D.fire; const live = B.pts.filter(p => !p.dead);
          live.forEach(p => { const ox = B.x + p.dx, oy = B.y + 12, a0 = Math.atan2(s.y - oy, s.x - ox); (D.spread ? [-0.25, 0, 0.25] : [0]).forEach(da => s.ebul.push({ x: ox, y: oy, vx: Math.cos(a0 + da) * 0.06, vy: Math.sin(a0 + da) * 0.06 })); }); } }
      if (s.q && s.q.hidden) B.pts.forEach(p => { if (s.q.hidden.includes(p.i)) p.dead = true; });
      drawFortress(g, B.x, B.y, now, B.hitT); B.pts.forEach(p => weakPoint(g, B.x + p.dx, B.y + 6, LETTERS[p.i], now, p.dead));
    }
    // đạn ta
    for (let i = s.bullets.length - 1; i >= 0; i--) {
      const b = s.bullets[i]; b.y -= 0.35 * rdt;   // đạn dựng sẵn (pixelfx laser-bolt) thu nhỏ
      if (!blit(g, 'laser', b.x, b.y + 2, { angle: -Math.PI / 2, scale: 0.38, t: rnow / 1000 })) { g.fillStyle = '#ffe066'; g.fillRect(b.x - 0.5, b.y, 1.5, 4); }
      if (b.y < -6) { s.bullets.splice(i, 1); continue; }
      if (B && !s.over && B.y >= 53) {
        const p = B.pts.find(o => !o.dead && Math.abs(B.x + o.dx - b.x) < 9 && b.y < B.y + 18 && b.y > B.y);
        if (p) {
          s.bullets.splice(i, 1); const px = B.x + p.dx, py = B.y + 10, at = canvasSpot(cvRef.current, px, py);
          if (p.i === s.q.good) {
            FXL.add(FX.CRIT, { x: px, y: py }); Juice.hit(px, py); const mm = Juice.correct({ points: 200, at }); addScore(200 * mm); B.hp--; B.hitT = now; burst(s.parts, px, py, 26, ['#ff3d3d', '#ffd166', '#fff'], 2.2); sfx('boom'); Juice.boom(true); s.ebul = [];
            if (B.hp <= 0) {
              for (let k = 0; k < 6; k++) setTimeout(() => { burst(G.current.parts, B.x + rnd(-90, 90), B.y + rnd(-25, 15), 24, ['#ffd166', '#ff7a1a', '#fff', '#555'], 2.5); sfx('boom'); }, k * 140);
              FXL.add(FX.PLASMA, { x: B.x, y: B.y + 30 }); FXL.add(FX.FIREWORK, { x: 90, y: 150 }); FXL.add(FX.FIREWORK, { x: 230, y: 150 }); s.boss = null; s.toBoss = BOSS_EVERY; s.bossKills = (s.bossKills || 0) + 1; addScore(500 * mm); s.wave = { x: B.x, y: B.y, t0: now }; s.msg = `👑 HẠ PHÁO ĐÀI BAY! +${500 * mm}`; s.msgT = now; sfx('win');
              Juice.float(`💥 BOSS BỊ HẠ! +${500 * mm}`, canvasSpot(cvRef.current, 160, 60), '#ffd166', 40); talk('Pháo đài bay đã rơi! Bầu trời an toàn!'); setTimeout(() => { if (!G.current.over) newRound(); }, 1400);
            } else { s.msg = `TRÚNG THÁP PHÁO! BOSS CÒN ${B.hp}/3`; s.msgT = now; const nq = nextQ(); s.q = nq; setQ(nq); B.pts = mkPts(nq); }
          } else { p.dead = true; burst(s.parts, px, py, 10, ['#888', '#fff']); if (!wrongQ(s.q, { at })) { s.msg = '🛡️ KHIÊN CHẶN!'; s.msgT = now; } else { hurt(`SAI! ${LETTERS[p.i]} không đúng`); talk('Sai tháp pháo! Đọc kỹ câu hỏi nhé.'); } }
          continue;
        }
        if (Math.abs(b.x - B.x) < 100 && b.y < B.y + 6 && b.y > B.y - 30) { s.bullets.splice(i, 1); burst(s.parts, b.x, b.y, 2, ['#ffd166', '#fff'], 0.5); continue; }
      }
      const f = s.foes.find(o => Math.abs(o.x - b.x) < 12 && Math.abs(o.y - b.y) < 10);
      if (f && !s.over) {
        s.bullets.splice(i, 1); s.foes = s.foes.filter(o => o !== f); burst(s.parts, f.x, f.y, 20, ['#ffd166', '#ff7a1a', '#555', '#fff'], 2); sfx('boom');
        if (SPELL) { hitLetter(f, now); continue; }
        if (f.i === s.q.good) { FXL.add(FX.CRIT, { x: f.x, y: f.y }); Juice.hit(f.x, f.y); const mm = Juice.correct({ points: 100, at: canvasSpot(cvRef.current, f.x, f.y) }); s.score += 100 * mm; s.toBoss--; if (s.toBoss <= 0) talk('Cảnh báo! Pháo đài bay đang tới!'); s.wave = { x: f.x, y: f.y, t0: now }; s.msg = `+${100 * mm} HẠ ĐÚNG!`; Juice.boom(true); s.msgT = now; sfx('shock'); if (Math.random() < 0.5) talk(['Tuyệt vời! Bầu trời sạch bóng!', 'Ngắm bắn chuẩn quá!', 'Nhiệm vụ hoàn thành!'][Math.floor(Math.random() * 3)]); s.ebul = []; setHud(h => ({ ...h, score: s.score }));
          s.foes.forEach(o => burst(s.parts, o.x, o.y, 10, ['#ffd166', '#ff7a1a'], 1.5)); s.foes = []; setTimeout(() => { if (!G.current.over) newRound(); }, 900); }
        else if ((FXL.add(FX.POOF, { x: f.x, y: f.y + 6 }), !wrongQ(s.q, { at: canvasSpot(cvRef.current, f.x, f.y) }))) { s.msg = '🛡️ KHIÊN CHẶN!'; s.msgT = now; }
        else { hurt(`SAI! ${LETTERS[f.i]} không đúng`); talk('Bắn nhầm máy bay rồi! Xem lại đáp án.'); }
      }
    }
    // máy bay địch
    s.foes.forEach(o => {
      if (!s.over) { o.y += o.vy * Juice.fall() * dt / 1000; if (o.y > 200) o.y = -20; o.x = o.bx + Math.sin(now / 900 + o.ph) * o.amp;
        if (now > o.shotT && o.y > 0 && o.y < 120) { o.shotT = now + rnd(2200, 4200) * D.fire; const dx = s.x - o.x, dy = s.y - o.y, d = Math.hypot(dx, dy) || 1, a0 = Math.atan2(dy, dx);
          (D.spread ? [-0.3, 0, 0.3] : [0]).forEach(da => s.ebul.push({ x: o.x, y: o.y + 8, vx: Math.cos(a0 + da) * 0.07, vy: Math.sin(a0 + da) * 0.07 })); } }
      cell(g, SPR.shoot, 4, 3, o.x, o.y + 11, 22) || (g.fillStyle = '#3a6a3a', g.fillRect(o.x - 10, o.y - 6, 20, 12));
      g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(o.x - 7, o.y - 19, 14, 12); pixText(g, SPELL ? s.q.opts[o.i] : LETTERS[o.i], o.x, o.y - 13, SPELL ? 16 : 14, SPELL ? '#fff6a0' : '#ffd166');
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
    drawNpc(g, NPC.pilot, s.npc, s.npcT, now);   // vẽ trước phi thuyền
    if (!s.over && !(now < s.inv && Math.floor(now / 90) % 2)) skinDraw(g, gg => cell(gg, SPR.shoot, 4, 2, s.x, s.y, 24) || (gg.fillStyle = '#e63946', gg.fillRect(s.x - 8, s.y - 20, 16, 20)), { x: s.x, y: s.y });
    drawParts(g, s.parts, now);
    hearts(g, s.lives, 6, 6, D.lives);
    if (B) bossBar(g, 'PHÁO ĐÀI BAY', B.hp, B.max, now, B.hitT);
    else if (!SPELL) pixText(g, `BOSS: còn ${Math.max(0, s.toBoss)} câu`, CW - 6, 24, 10, '#c4b5fd', '#000', 'right');
    pixText(g, `⭐ ${s.score}`, CW - 6, 11, 14, '#ffd166', '#000', 'right');
    if (s.msg && now - s.msgT < 1100) pixText(g, s.msg, CW / 2, 40, 18, s.msg[0] === '+' ? '#fff6a0' : '#ff8a8a');
  });

  return (
    <Frame q={q} title={SPELL ? '🔤 BẮN MÁY BAY · ĐÁNH VẦN' : '✈️ BẮN MÁY BAY'} onBack={onBack} score={hud.score} hi={hi} cvRef={cvRef} onPointer={move}
      canvasProps={{ onPointerMove: move }} overlay={hud.over && <GameOver score={hud.score} best={hud.best} onAgain={again} onBack={onBack} />}>
      {SPELL ? (
        <div data-spell={spell.k}>
          <p className="font-pixel text-xl text-yellow-300 text-center leading-none">🔤 TỪ {spell.n} · Đánh vần từ nghĩa là: <span className="text-white">“{spell.vi}”</span></p>
          <p className="text-center mt-1 flex flex-wrap justify-center gap-1" lang="en" data-progress>
            {(() => { let li = -1; return [...spell.w].map((c, j) => { if (!/[a-z]/i.test(c)) return <span key={j} className="w-3" />; li++;
              const shown = li < spell.k || peek, cur = li === spell.k;
              return <span key={j} className={`font-pixel text-2xl w-7 h-9 inline-flex items-center justify-center border-2 ${li < spell.k ? 'bg-emerald-400 text-black border-emerald-200' : cur ? 'bg-yellow-300 text-black border-white animate-pulse' : 'bg-slate-800 text-sky-200 border-slate-500'}`}>{shown ? c.toUpperCase() : cur ? '?' : ''}</span>; }); })()}
          </p>
          <div className="text-center mt-1"><button type="button" className={`${DARK} text-lg`} onClick={doPeek} disabled={peek || hud.over} data-peek>👀 Xem từ 2 giây (−30 điểm)</button></div>
        </div>
      ) : <Legend q={q} />}
      <p className="text-center text-[13px] text-slate-400 mt-1">WASD / mũi tên, di chuột hay kéo ngón tay để bay · tự động xả đạn · né đạn đỏ của địch!</p>
    </Frame>
  );
}
