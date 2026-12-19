/* 🏰 THỦ THÀNH 16-BIT — đường ngoằn ngoèo, 6 ô đặt tháp, 3 loại tháp, 5 wave; trả lời câu hỏi để kiếm vàng */
import { React, Juice, runReset, wrongQ, noteMiss, skinDraw, canvasSpot, useRef, useState, useEffect, CW, rnd, SPR, cell, pixText, useLoop, toCanvas, burst, drawParts, Frame, QBox, GameOver, GOLD, DARK, getHi, saveHi, byLv, drawNpc, NPC } from './common.jsx';

const PATH = [[-10, 38], [80, 38], [80, 118], [168, 118], [168, 46], [250, 46], [250, 112], [292, 112]];
const SLOTS = [[40, 70], [120, 88], [122, 150], [205, 84], [210, 18], [212, 148]];
const TOWERS = [
  { id: 'arrow', name: 'Tháp Cung', icon: '🏹', cost: 50, range: 56, rate: 520, dmg: 7, cell: 0, note: 'bắn nhanh' },
  { id: 'ice', name: 'Tháp Băng', icon: '❄️', cost: 80, range: 50, rate: 1000, dmg: 3, cell: 1, note: 'làm chậm' },
  { id: 'cannon', name: 'Đại Bác', icon: '💣', cost: 120, range: 62, rate: 1600, dmg: 20, cell: 2, note: 'nổ diện rộng' }
];
const SEG = PATH.slice(1).map((p, i) => { const a = PATH[i], dx = p[0] - a[0], dy = p[1] - a[1]; return { a, dx, dy, len: Math.hypot(dx, dy) }; });
const TOTAL = SEG.reduce((s, x) => s + x.len, 0);
const at = d => { for (const s of SEG) { if (d <= s.len) return [s.a[0] + s.dx * d / s.len, s.a[1] + s.dy * d / s.len]; d -= s.len; } return PATH[PATH.length - 1]; };
const WAVES = [1, 2, 3, 4, 5].map(n => ({ count: 5 + n * 2, hp: 14 + n * 12, speed: 16 + n * 3, gap: Math.max(650, 1250 - n * 110), boss: n === 5 }));
/* Mức độ: vàng ban đầu, máu quái ×, tốc độ ×, sát thương vào thành × */
const DIFF = [{ gold: 160, hp: 0.7, sp: 0.85, dmg: 0.7 }, { gold: 100, hp: 1, sp: 1, dmg: 1 }, { gold: 80, hp: 1.35, sp: 1.12, dmg: 1.2 }, { gold: 60, hp: 1.75, sp: 1.25, dmg: 1.5 }];
/* 3 loại quái: slime (td.png ô 3), dơi bay nhanh (extra.png ô 0, từ wave 2), orc giáp chậm mà trâu (extra.png ô 1, từ wave 3) */
const KINDS = { slime: { hp: 1, sp: 1, h: 13 }, bat: { hp: 0.5, sp: 1.8, h: 12, fly: true }, orc: { hp: 2.6, sp: 0.6, h: 17 } };

export default function TowerDefense({ lessonId, nextQ, sfx, onBack, level = 0, hiId = 'td' }) {
  const D = byLv(level, DIFF);
  const cvRef = useRef(null);
  const fresh = () => ({ npc: '', npcT: 0, gold: D.gold, castle: 100, wave: 0, spawning: 0, nextSpawn: 0, mobs: [], towers: Array(6).fill(null), shots: [], parts: [], kills: 0, over: false, win: false, combo: 0, waveOn: false, shake: 0, msg: '', msgT: 0 });
  const G = useRef(fresh());
  if (typeof window !== 'undefined' && /[?&]test\b/.test(location.search)) window.__test = G;   // chỉ dùng khi kiểm thử tự động
  const [hud, setHud] = useState({ gold: D.gold, castle: 100, wave: 0, waveOn: false, over: false, win: false, score: 0, best: false });
  const [sel, setSel] = useState('arrow');
  const [q, setQ] = useState(null), [picked, setPicked] = useState(-1);
  const [hi, setHi] = useState(() => getHi(lessonId, hiId));
  const sync = () => { const s = G.current; setHud(h => ({ ...h, gold: s.gold, castle: s.castle, wave: s.wave, waveOn: s.waveOn, over: s.over, win: s.win, score: s.kills * 10 + s.castle * 5 + (s.win ? 500 : 0) })); };
  const say = m => { G.current.msg = m; G.current.msgT = Juice.now(); };
  const talk = t => { G.current.npc = t; G.current.npcT = Juice.now(); };   // hiệp sĩ chỉ huy nói
  useEffect(() => { talk('Hiệp sĩ: Trả lời đúng để kiếm vàng, xây tháp rồi bấm ▶ WAVE nhé!'); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const end = win => {
    const s = G.current; if (s.over) return; s.over = true; s.win = win; sfx(win ? 'win' : 'lose');
    const score = s.kills * 10 + s.castle * 5 + (win ? 500 : 0), best = saveHi(lessonId, hiId, score); if (best) setHi(score);
    setHud(h => ({ ...h, over: true, win, score, best })); setQ(null);
  };
  const startWave = () => { const s = G.current; if (s.waveOn || s.over || s.wave >= 5) return; s.wave++; s.waveOn = true; s.spawning = WAVES[s.wave - 1].count; s.nextSpawn = Juice.now() + 400; sfx('wave'); say(`WAVE ${s.wave}!`); talk(s.wave === 2 ? 'Cẩn thận! Dơi bay rất nhanh!' : s.wave === 3 ? 'Orc giáp rất trâu, dùng Đại Bác!' : s.wave === 5 ? 'Quái trùm xuất hiện! Giữ vững thành!' : `Wave ${s.wave}! Giữ vững thành!`); sync(); };
  const earn = () => { if (G.current.over) return; sfx('click'); setPicked(-1); setQ(nextQ()); };
  const pick = i => {
    const s = G.current; if (!q || picked >= 0) return; setPicked(i);
    if (i === q.good) { s.combo++; const mm = Juice.correct({ points: 50 + (s.combo >= 2 ? 20 : 0) }), g = (50 + (s.combo >= 2 ? 20 : 0)) * mm; s.gold += g; sfx('coin'); say(`+${g} VÀNG${s.combo >= 2 ? ' · COMBO!' : ''}`); talk(s.combo >= 3 ? 'Xuất sắc! Chuỗi đúng liên tiếp!' : 'Tốt lắm! Kho vàng đầy thêm.');
      const b = s.mobs.find(m => m.boss && m.shield > 0); if (b) { b.shield--; const [bx, by] = at(b.d); burst(s.parts, bx, by - 14, 18, ['#7dd3fc', '#fff', '#a78bfa'], 2); sfx('ice'); if (b.shield) { say(`🛡️ KHIÊN VUA ORC -1 · còn ${b.shield}`); } else { say('💥 KHIÊN VUA ORC ĐÃ VỠ!'); talk('Khiên vỡ rồi! Các tháp, bắn hết sức!'); Juice.boom(true); sfx('boom'); Juice.float('💥 KHIÊN VỠ!', canvasSpot(cvRef.current, bx, by - 20), '#7dd3fc', 36); } } }
    else if (!wrongQ(q)) { sfx('click'); say('🛡️ KHIÊN CHẶN! Giữ COMBO'); }
    else { s.combo = 0; sfx('wrong'); const b = s.mobs.find(m => m.boss && m.shield > 0 && m.shield < 3); if (b) { b.shield = 3; say('SAI! KHIÊN VUA ORC HỒI ĐẦY'); talk('Ối, khiên hồi lại rồi! Đúng 3 câu liên tiếp nhé!'); } else { say('SAI RỒI! 0 VÀNG'); talk('Chưa đúng rồi, đọc lại bài nhé!'); } }
    sync(); setTimeout(() => { setQ(null); setPicked(-1); }, i === q.good ? 500 : 1300);
  };
  const tap = e => {
    const s = G.current; if (s.over) return; const p = toCanvas(cvRef.current, e);
    const k = SLOTS.findIndex(([x, y]) => Math.hypot(p.x - x, p.y - y) < 16); if (k < 0) return;
    if (s.towers[k]) { say('Ô này đã có tháp'); return; }
    const T = TOWERS.find(t => t.id === sel); if (s.gold < T.cost) { sfx('wrong'); say(`Cần ${T.cost} vàng — bấm ⚡ KIẾM VÀNG`); return; }
    s.gold -= T.cost; s.towers[k] = { ...T, x: SLOTS[k][0], y: SLOTS[k][1], cd: 0 }; sfx('build'); burst(s.parts, SLOTS[k][0], SLOTS[k][1] - 6, 12, ['#ddd', '#a8703a']); sync();
  };
  const again = () => { runReset(); G.current = fresh(); setQ(null); setPicked(-1); sync(); setHud(h => ({ ...h, over: false, win: false, best: false })); };
  useEffect(() => { sync(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useLoop(cvRef, (g, now, dt) => {
    const s = G.current;
    // nền cỏ + đường đất
    g.fillStyle = '#4a9a3a'; g.fillRect(0, 0, CW, 180);
    for (let i = 0; i < 70; i++) { g.fillStyle = i % 2 ? '#5aae46' : '#3e8a32'; g.fillRect((i * 47) % CW, (i * 31) % 180, 2, 2); }
    g.strokeStyle = '#b08a58'; g.lineWidth = 16; g.lineJoin = 'round'; g.beginPath(); PATH.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    g.strokeStyle = '#c8a26a'; g.lineWidth = 10; g.stroke();
    cell(g, SPR.td, 5, 4, 300, 132, 40) || (g.fillStyle = '#888', g.fillRect(286, 96, 28, 36));
    // ô đặt tháp
    SLOTS.forEach(([x, y], k) => { if (!s.towers[k]) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 11, y - 5, 22, 10); g.strokeStyle = `rgba(255,236,150,${0.5 + 0.3 * Math.sin(now / 300 + k)})`; g.lineWidth = 1; g.strokeRect(x - 11.5, y - 5.5, 23, 11); } });
    // sinh quái
    if (s.waveOn && s.spawning > 0 && now >= s.nextSpawn && !s.over) {
      const W = WAVES[s.wave - 1], boss = W.boss && s.spawning === 1, r = Math.random();
      const kind = boss ? 'orc' : s.wave >= 3 && r < 0.25 ? 'orc' : s.wave >= 2 && r < 0.55 ? 'bat' : 'slime', K = KINDS[kind], hp = W.hp * K.hp * D.hp * (boss ? 4 : 1);
      s.mobs.push({ kind, d: 0, hp, max: hp, sp: W.speed * K.sp * D.sp * (boss ? 0.6 : 1), slowT: 0, boss, hitT: 0, shield: boss ? 3 : 0 }); if (boss) { sfx('wave'); say('👑 VUA ORC XUẤT HIỆN!'); talk('Vua Orc có KHIÊN! Bấm ⚡ và trả lời đúng 3 câu liên tiếp để phá khiên!'); Juice.boom(true); } s.spawning--; s.nextSpawn = now + W.gap;
    }
    // quái di chuyển
    s.mobs.forEach(m => { const slow = now < m.slowT ? 0.5 : 1; m.d += m.sp * slow * dt / 1000; });
    for (let i = s.mobs.length - 1; i >= 0; i--) {
      const m = s.mobs[i];
      if (m.d >= TOTAL) { s.mobs.splice(i, 1); s.castle = Math.max(0, s.castle - Math.round((m.boss ? 30 : m.kind === 'orc' ? 15 : 10) * D.dmg)); s.shake = now; sfx('hurt'); if (now - s.npcT > 2600) talk('Thành bị tấn công! Xây thêm tháp!'); burst(s.parts, 296, 110, 14, ['#ff4d4d', '#ddd']); sync(); if (s.castle <= 0) end(false); continue; }
      if (m.hp <= 0) { s.mobs.splice(i, 1); s.kills++; s.gold += m.boss ? 40 : 5; const [x, y] = at(m.d); burst(s.parts, x, y - 6, 14, ['#7ee05a', '#d8ff9a', '#fff']); sync(); }
    }
    if (s.waveOn && s.spawning === 0 && !s.mobs.length && !s.over) { s.waveOn = false; sfx('coin'); s.gold += 30; say(s.wave >= 5 ? 'THÀNH AN TOÀN!' : `QUA WAVE ${s.wave}! +30 VÀNG`); talk(s.wave >= 5 ? 'Chiến thắng! Thành đã an toàn!' : 'Hay lắm! Chuẩn bị wave tiếp theo.'); sync(); if (s.wave >= 5) end(true); }
    // tháp bắn
    s.towers.forEach(t => {
      if (!t) return; t.cd -= dt; if (t.cd > 0) return;
      let best = null; s.mobs.forEach(m => { const [x, y] = at(m.d); if (Math.hypot(x - t.x, y - t.y) <= t.range && (!best || m.d > best.d)) best = m; });
      if (!best) return; t.cd = t.rate; const [x, y] = at(best.d);
      s.shots.push({ kind: t.id, x: t.x, y: t.y - 16, tx: x, ty: y - 6, m: best, t0: now, dur: t.id === 'cannon' ? 420 : 220, dmg: t.dmg }); sfx(t.id === 'cannon' ? 'cannon' : t.id === 'ice' ? 'ice' : 'arrow');
    });
    for (let i = s.shots.length - 1; i >= 0; i--) {
      const b = s.shots[i], k = Math.min(1, (now - b.t0) / b.dur), x = b.x + (b.tx - b.x) * k, y = b.y + (b.ty - b.y) * k - (b.kind === 'cannon' ? Math.sin(k * Math.PI) * 18 : 0);
      g.fillStyle = b.kind === 'ice' ? '#9be7ff' : b.kind === 'cannon' ? '#222' : '#f5deb3'; g.fillRect(x - 1.5, y - 1.5, b.kind === 'cannon' ? 4 : 3, b.kind === 'cannon' ? 4 : 3);
      if (k >= 1) {
        s.shots.splice(i, 1);
        if (b.kind === 'cannon') { s.mobs.forEach(m => { const [mx, my] = at(m.d); if (Math.hypot(mx - b.tx, my - b.ty) < 24 && !(m.shield > 0)) { m.hp -= b.dmg; m.hitT = now; } }); burst(s.parts, b.tx, b.ty, 20, ['#ffd166', '#ff7a1a', '#555']); sfx('boom'); }
        else if (b.m.shield > 0) { burst(s.parts, b.tx, b.ty, 4, ['#7dd3fc', '#fff'], 0.8); }
        else { b.m.hp -= b.dmg; b.m.hitT = now; if (b.kind === 'ice') { b.m.slowT = now + 2000; burst(s.parts, b.tx, b.ty, 6, ['#9be7ff', '#fff'], 0.8); } }
      }
    }
    // vẽ tháp + quái (xếp theo y)
    const items = [];
    s.towers.forEach(t => t && items.push({ y: t.y, f: () => { skinDraw(g, gg => cell(gg, SPR.td, 5, t.cell, t.x, t.y + 4, 30) || (gg.fillStyle = '#777', gg.fillRect(t.x - 7, t.y - 22, 14, 26)), { x: t.x, y: t.y + 4 }); } }));
    s.mobs.forEach(m => { const [x, y] = at(m.d); items.push({ y, f: () => {
      const K = KINDS[m.kind], h = m.boss ? 32 : K.h, bob = K.fly ? 6 + Math.sin(now / 90 + m.d) * 3 : Math.abs(Math.sin(now / 120 + m.d)) * 1.5, al = now - m.hitT < 80 ? 0.5 : 1;
      if (K.fly) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 4, y + 1, 8, 2); }
      const drawn = m.kind === 'slime' ? cell(g, SPR.td, 5, 3, x, y + 3 - bob, h, { alpha: al }) : cell(g, SPR.extra, 5, m.kind === 'bat' ? 0 : 1, x, y + 3 - bob, h, { alpha: al, flipX: m.kind === 'orc' && x > 170 });
      if (!drawn) { g.fillStyle = m.kind === 'bat' ? '#a070d0' : m.kind === 'orc' ? '#4a7a3a' : '#7ee05a'; g.fillRect(x - 6, y - 8 - bob, 12, 10); }
      if (now < m.slowT) { g.fillStyle = 'rgba(155,231,255,.45)'; g.fillRect(x - h / 2, y - h, h, h); }
      if (m.boss) { const cy = y - h - 7 - bob; g.fillStyle = '#ffd166'; g.fillRect(x - 6, cy - 3, 12, 3); g.fillRect(x - 6, cy - 6, 2, 3); g.fillRect(x - 1, cy - 7, 2, 4); g.fillRect(x + 4, cy - 6, 2, 3); g.fillStyle = '#ff3d3d'; g.fillRect(x - 1, cy - 2, 2, 1); }
      if (m.shield > 0) { const r = h * 0.75 + Math.sin(now / 150) * 1.5; g.strokeStyle = `rgba(125,211,252,${0.6 + 0.3 * Math.sin(now / 120)})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y - h / 2, r, 0, 7); g.stroke(); g.fillStyle = 'rgba(125,211,252,.15)'; g.fill(); pixText(g, `🛡️${m.shield}`, x + r + 6, y - h, 10, '#bff3ff'); }
      g.fillStyle = '#000'; g.fillRect(x - 8, y - h - 4, 16, 3); g.fillStyle = '#ff4d4d'; g.fillRect(x - 8, y - h - 4, 16 * Math.max(0, m.hp) / m.max, 3);
    } }); });
    items.sort((a, b) => a.y - b.y).forEach(it => it.f());
    drawParts(g, s.parts, now);
    // HUD trên canvas
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, CW, 13);
    pixText(g, `🏰 ${s.castle} HP`, 6, 7, 12, s.castle > 30 ? '#fff' : '#ff6b6b', '#000', 'left');
    pixText(g, `💰 ${s.gold}`, 100, 7, 12, '#ffd166', '#000', 'left');
    pixText(g, `WAVE ${s.wave}/5`, 170, 7, 12, '#fff', '#000', 'left');
    pixText(g, `👾 ${s.mobs.length + s.spawning}`, 250, 7, 12, '#c4f0a0', '#000', 'left');
    if (now - s.msgT < 1400 && s.msg) pixText(g, s.msg, CW / 2, 90, 20, '#ffd166');
    if (now - s.shake < 200) { g.fillStyle = 'rgba(255,0,0,.18)'; g.fillRect(0, 0, CW, 180); }
    drawNpc(g, NPC.knight, s.npc, s.npcT, now);
  });

  const score = hud.score;
  return (
    <Frame q={q} title="🏰 THỦ THÀNH 16-BIT" onBack={onBack} score={score} hi={hi} cvRef={cvRef} onPointer={tap}
      overlay={hud.over && <GameOver score={hud.score} best={hud.best} win={hud.win} onAgain={again} onBack={onBack} />}>
      {q ? <QBox q={q} onPick={pick} disabled={picked >= 0} reveal={picked >= 0} picked={picked} /> : (
        <div className="flex flex-wrap gap-2 items-center justify-center">
          <button type="button" className={`${GOLD} text-xl`} onClick={earn} disabled={hud.over} data-earn>⚡ KIẾM VÀNG (TRẢ LỜI CÂU HỎI)</button>
          {TOWERS.map(t => <button key={t.id} type="button" data-tower={t.id} aria-pressed={sel === t.id} onClick={() => { sfx('click'); setSel(t.id); }}
            className={`${BTN2} ${sel === t.id ? 'bg-yellow-300 text-amber-950 border-white' : 'bg-slate-800 text-white border-slate-500'} ${hud.gold < t.cost ? 'opacity-60' : ''}`}>{t.icon} {t.name} · {t.cost}💰<span className="hidden sm:inline text-[13px] font-sans"> ({t.note})</span></button>)}
          <button type="button" className={`${DARK} text-xl`} onClick={startWave} disabled={hud.waveOn || hud.over || hud.wave >= 5} data-wave>▶ WAVE {Math.min(5, hud.wave + 1)}</button>
          <p className="w-full text-center text-[13px] text-slate-300">Chọn loại tháp rồi chạm vào ô vàng trên bản đồ để xây. Trả lời đúng +50 vàng, đúng liên tiếp +20 thưởng. Giữ thành qua 5 wave!</p>
        </div>)}
    </Frame>
  );
}
const BTN2 = 'font-pixel text-xl min-h-[44px] px-2 border-2';
