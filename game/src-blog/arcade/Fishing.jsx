/* 🎣 SĂN CÁ KHỔNG LỒ — chơi đơn 10 lượt hoặc 2 đội (Đỏ / Xanh, mỗi đội 5 lượt, thay phiên); đúng → quăng cần; sai → đứt dây */
import { veNen } from '../nen.js';   // nền vẽ sẵn 1/1/2027
import { React, FXL, FX, Juice, runReset, wrongQ, noteMiss, skinDraw, canvasSpot, useRef, useState, CW, rnd, SPR, ok, cell, pixText, useLoop, burst, drawParts, Frame, QBox, GameOver, GOLD, DARK, getHi, saveHi, byLv, drawNpc, NPC } from './common.jsx';

const SEA = 98;   // mặt nước
const CATCH = [   // ô trong catch.png, tên, kg, xác suất
  { k: 0, name: 'Cá Nhỏ', icon: '🐟', w: () => Math.round(rnd(5, 15)), p: 0.38 },
  { k: 1, name: 'Cá Mập Pixel', icon: '🦈', w: () => Math.round(rnd(40, 60)), p: 0.2 },
  { k: 2, name: 'Rương Kho Báu', icon: '💰', w: () => 100, p: 0.1 },
  { k: 3, name: 'Chiếc Giày Rách', icon: '👢', w: () => 0, p: 0.2 },
  { k: 4, name: 'Ngôi Sao May Mắn', icon: '⭐', w: () => 0, p: 0.12, star: true }
];
const roll = () => { let r = Math.random(); for (const c of CATCH) { if ((r -= c.p) < 0) return c; } return CATCH[0]; };
/* Mức độ: giây trả lời mỗi câu (0 = không giới hạn), xác suất hải âu (NPC phá đám) cướp cá vừa câu */
const DIFF = [{ time: 0, gull: 0 }, { time: 20, gull: 0.06 }, { time: 12, gull: 0.14 }, { time: 8, gull: 0.24 }];
const TIP = [114, 45];   // đầu cần câu (boat.png 150x92 vẽ cao 64, tâm x 80, đáy y 106: đầu cần ở (124, 4) trong ảnh)

export default function Fishing({ lessonId, nextQ, sfx, onBack, level = 0, hiId = 'fish' }) {
  const D = byLv(level, DIFF);
  const cvRef = useRef(null);
  const [mode, setMode] = useState(null);   // 'solo' | 'teams'
  const [st, setSt] = useState(null);       // { turn, totals[2], turnsLeft, team, log[], over }
  const [q, setQ] = useState(null), [picked, setPicked] = useState(-1), [busy, setBusy] = useState(false);
  const [hi, setHi] = useState(() => getHi(lessonId, hiId)), [best, setBest] = useState(false);
  const A = useRef({ phase: 'idle', t0: 0, item: null, parts: [], txt: '', txtT: 0, npc: '', npcT: 0, deadline: 0, gull: null });
  const talk = t => { A.current.npc = t; A.current.npcT = Juice.now(); };   // ông lão câu cá nói
  const [left, setLeft] = useState(0);
  const ask = () => { const nq = nextQ(); setQ(nq); A.current.deadline = D.time ? Juice.now() + D.time * 1000 + Juice.clock() : 0; setLeft(D.time); };

  const start = m => { runReset(m === 'teams'); sfx('click'); setMode(m); setSt({ totals: [0, 0], turns: m === 'solo' ? [10, 0] : [5, 5], team: 0, log: [], over: false }); setBest(false); setPicked(-1); ask(); A.current.phase = 'idle'; talk(m === 'solo' ? 'Ông lão: Trả lời đúng thì mới quăng cần được nhé cháu!' : 'Ông lão: Hai đội thay phiên, đội nào nhiều kg hơn sẽ thắng!'); };
  const finishTurn = (s, kg, label) => {
    const totals = s.totals.slice(), turns = s.turns.slice(), team = s.team;
    totals[team] = label === 'star' ? totals[team] * 2 : totals[team] + kg; turns[team]--;
    const nextTeam = mode === 'teams' ? (turns[1 - team] > 0 ? 1 - team : team) : 0, over = turns[0] <= 0 && turns[1] <= 0;
    const ns = { ...s, totals, turns, team: over ? team : nextTeam, over };
    if (over) {
      sfx('win'); Juice.win(); const sc = mode === 'solo' ? totals[0] : Math.max(totals[0], totals[1]);
      if (mode === 'solo' && saveHi(lessonId, hiId, sc)) { setHi(sc); setBest(true); }
    }
    return ns;
  };
  const pick = i => {
    if (!q || picked >= 0 || busy || !st || st.over) return; setPicked(i); setBusy(true);
    const a = A.current; a.deadline = 0; let good = i === q.good, mm = 1, blocked = false;
    if (good) mm = Juice.correct({ quiet: true }); else if (i === -9) { Juice.miss(); noteMiss(q); } else blocked = !wrongQ(q);
    if (good) {
      sfx('correct'); const item = roll(); let kg = item.w() * mm;
      const stolen = (item.k === 0 || item.k === 1) && Math.random() < D.gull; if (stolen) kg = 0;
      a.phase = 'cast'; a.t0 = Juice.now(); a.item = item; a.kg = kg; sfx('cast');
      setTimeout(() => { sfx('splash'); FXL.add(FX.SPLASH, { x: TIP[0], y: SEA + 6 }); }, 500); setTimeout(() => FXL.add(item.star ? FX.BURST : FX.SPLASH, { x: TIP[0], y: item.star ? SEA - 10 : SEA + 6 }), 1500); setTimeout(() => sfx('reel'), 1400);
      setTimeout(() => {
        a.phase = 'show'; a.t0 = Juice.now(); sfx(stolen ? 'wrong' : item.star ? 'star' : item.k === 3 ? 'wrong' : 'coin');
        if (stolen) { a.gull = { t0: Juice.now(), k: item.k }; a.txt = `🐦 Hải âu cướp mất ${item.name}!`; talk('Ối! Con hải âu tinh nghịch cướp cá rồi!'); }
        else { if (mm > 1 && !item.star) Juice.float(`🔥 x2 = ${kg} kg!`, null, '#ffb703', 30); a.txt = item.star ? `${item.icon} ${item.name}: x2 TỔNG KG!` : `${item.icon} ${item.name}: ${kg} kg`; talk(item.k === 2 ? 'Rương kho báu! Cháu giỏi quá!' : item.k === 1 ? 'Cá mập! Kéo mạnh tay vào!' : item.k === 3 ? 'Haha, chiếc giày rách! Lần sau may hơn.' : item.star ? 'Ngôi sao may mắn! Nhân đôi số kg!' : 'Một chú cá nhỏ, khá lắm!'); }
        a.txtT = Juice.now();
        setSt(s => { const ns = finishTurn(s, kg, item.star ? 'star' : ''); ns.log = [...s.log, { team: s.team, txt: a.txt }]; return ns; });
      }, 2300);
    } else if (blocked) {
      sfx('click'); talk('Khiên đã chặn! Không mất lượt, câu mới nhé.'); a.txt = '🛡️ KHIÊN CHẶN! Không mất lượt'; a.txtT = performance.now();
      setTimeout(() => { setBusy(false); setPicked(-1); ask(); }, 900); return;
    } else {
      sfx('wrong'); talk(i === -9 ? 'Hết giờ rồi, dây câu đứt mất!' : 'Sai rồi, đứt dây mất! Đọc kỹ câu hỏi nhé.'); a.phase = 'snap'; a.t0 = Juice.now(); setTimeout(() => sfx('snap'), 300);
      a.txt = '✂️ ĐỨT DÂY! Không được cá'; a.txtT = Juice.now() + 300;
      setTimeout(() => setSt(s => { const ns = finishTurn(s, 0, ''); ns.log = [...s.log, { team: s.team, txt: '✂️ Đứt dây' }]; return ns; }), 1200);
    }
    setTimeout(() => { setBusy(false); setPicked(-1); A.current.phase = 'idle'; A.current.gull = null; ask(); }, good ? 3600 : 2200);
  };

  useLoop(cvRef, (g, now) => {
    const a = A.current;
    const coNen = veNen(g, 'cauca', 0, 0, CW, 180); if (!coNen) {
    const sky = g.createLinearGradient(0, 0, 0, SEA); sky.addColorStop(0, '#5ab0f0'); sky.addColorStop(1, '#bfe6ff'); g.fillStyle = sky; g.fillRect(0, 0, CW, SEA);
    g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(270, 24, 12, 0, 7); g.fill(); }
    for (let i = 0; i < 3; i++) { const x = ((now / 60 + i * 120) % 380) - 40; if (coNen) continue; /* tranh đã có mây */ g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(x, 16 + i * 14, 30, 6); g.fillRect(x + 6, 12 + i * 14, 16, 5); }
    if (!coNen) { const sea = g.createLinearGradient(0, SEA, 0, 180); sea.addColorStop(0, '#1f78c8'); sea.addColorStop(1, '#0a2a5a'); g.fillStyle = sea; g.fillRect(0, SEA, CW, 82); }
    for (let y = SEA + 4; y < (coNen ? 120 : 180); y += 9) for (let x = 0; x < CW; x += 24) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect((x + now / 40 + y * 3) % (CW + 24) - 12, y, 8, 1); }
    // cá bơi nền
    for (let i = 0; i < 4; i++) { const x = ((now / (30 + i * 8) + i * 90) % 360) - 20, y = 125 + i * 12; if (coNen) { g.fillStyle = ['#ffb545', '#ff7d9c', '#7ef0d2', '#ffe27a'][i]; g.beginPath(); g.ellipse(x + 5, y + 2, 6, 3, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x - 5, y - 1.5); g.lineTo(x - 5, y + 5.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x + 3, y - 1, 1.5, 6); g.fillStyle = '#102040'; g.fillRect(x + 8, y + 1, 1, 1); continue; } g.fillStyle = 'rgba(10,30,70,.6)'; g.fillRect(x, y, 10, 4); g.fillRect(x - 3, y - 1, 3, 6); }
    // thuyền
    const bob = Math.sin(now / 500) * 1.5, by = SEA + 8 + bob;
    if (!skinDraw(g, gg => cell(gg, SPR.boat, 1, 0, 80, by, 64), { x: 80, y: by, dx: -1, gap: 32, up: 14 })) { g.fillStyle = '#8a5a32'; g.fillRect(40, by - 14, 80, 14); }
    const tip = [TIP[0], TIP[1] + bob];
    // dây câu
    let hx = tip[0] + 40, hy = SEA + 30, cut = false;
    if (a.phase === 'cast') { const k = (now - a.t0) / 2300; if (k < 0.25) { hx = tip[0] + 10 + k * 4 * 60; hy = tip[1] + (k * 4) * (SEA + 40 - tip[1]); } else if (k < 0.65) { hx = tip[0] + 70 + Math.sin(now / 40) * 3; hy = SEA + 40 + Math.sin(now / 60) * 4; if (Math.random() < 0.3) burst(a.parts, tip[0] + 70, SEA, 2, ['#cfe9ff', '#fff'], 0.8); } else { const r = (k - 0.65) / 0.35; hx = tip[0] + 70 - r * 50; hy = SEA + 40 - r * (SEA + 40 - tip[1] - 14); } }
    else if (a.phase === 'show') { hx = tip[0] + 20; hy = tip[1] + 16; }
    else if (a.phase === 'snap') { const k = (now - a.t0) / 1200; hx = tip[0] + 70; hy = SEA + 36; cut = k > 0.3; }
    else { hx = tip[0] + 60; hy = SEA + 20 + Math.sin(now / 400) * 2; }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(tip[0], tip[1]);
    if (cut) { g.lineTo(tip[0] + 30, tip[1] + 20 + Math.sin(now / 50) * 4); } else { g.quadraticCurveTo((tip[0] + hx) / 2 + 6, Math.max(tip[1], hy) - 4, hx, hy); }
    g.stroke();
    if (!cut) { g.fillStyle = '#ff4d4d'; g.fillRect(hx - 1, hy - 3, 3, 3); }
    if (a.phase === 'cast' && (now - a.t0) / 2300 > 0.65) cell(g, SPR.catch, 5, a.item.k, hx, hy + 18, a.item.k === 1 ? 20 : 16, { rot: Math.sin(now / 60) * 0.3 });
    if (a.phase === 'show') {
      const k = Math.min(1, (now - a.t0) / 300), h = (a.item.k === 1 ? 34 : 28) * (0.5 + 0.5 * k);
      g.fillStyle = 'rgba(255,240,160,.35)'; g.beginPath(); g.arc(200, 62, 30 * k, 0, 7); g.fill();
      cell(g, SPR.catch, 5, a.item.k, 200, 62 + h / 2, h) || pixText(g, a.item.icon, 200, 62, 28, '#fff');
      if (Math.random() < 0.3) burst(a.parts, 200 + rnd(-20, 20), 50 + rnd(-10, 10), 1, ['#fff6c0', '#ffd166'], 0.6);
    }
    if (a.deadline && now > a.deadline) { a.deadline = 0; pickRef.current(-9); }
    if (a.deadline) { const l = Math.ceil((a.deadline - now) / 1000); if (l !== a.lastL) { a.lastL = l; setLeft(l); } }
    if (a.gull) { const k = (now - a.gull.t0) / 1400, x = 180 + k * 200, y = 60 - Math.sin(k * Math.PI) * 30;   // hải âu sà xuống ngậm cá bay đi
      cell(g, SPR.extra, 5, 2, x, y + 10, 18) || pixText(g, '🐦', x, y, 16, '#fff'); cell(g, SPR.catch, 5, a.gull.k, x + 4, y + 22, 12); }
    drawNpc(g, NPC.fisher, a.npc, a.npcT, now, true);
    drawParts(g, a.parts, now);
    if (now - a.txtT < 2400 && now > a.txtT && a.txt) pixText(g, a.txt, CW / 2, 26, 18, a.phase === 'snap' ? '#ff8a8a' : '#ffd166');
  });

  const pickRef = useRef(pick); pickRef.current = pick;
  const s = st, score = s ? (mode === 'solo' ? s.totals[0] : Math.max(s.totals[0], s.totals[1])) : 0;
  const winner = s && s.over && mode === 'teams' ? (s.totals[0] === s.totals[1] ? 'HOÀ!' : s.totals[0] > s.totals[1] ? '🔴 ĐỘI ĐỎ THẮNG!' : '🔵 ĐỘI XANH THẮNG!') : '';
  return (
    <Frame q={q} title="🎣 SĂN CÁ KHỔNG LỒ" onBack={onBack} score={`${score} kg`} hi={`${hi} kg`} cvRef={cvRef}
      overlay={!mode ? (
        <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-3 p-2" data-fishmode>
          <p className="font-pixel text-3xl text-yellow-300 text-center">CHỌN CÁCH CHƠI</p>
          <div className="flex flex-wrap gap-2 justify-center">
            <button type="button" className={`${GOLD} text-2xl`} data-fm="solo" onClick={() => start('solo')}>👤 CHƠI ĐƠN · 10 LƯỢT</button>
            <button type="button" className={`${DARK} text-2xl`} data-fm="teams" onClick={() => start('teams')}>🔴 ĐỘI ĐỎ vs 🔵 ĐỘI XANH</button>
          </div>
        </div>) : s && s.over && <GameOver score={`${score} kg`} best={best} win onAgain={() => start(mode)} onBack={onBack} extra={mode === 'teams' && <p className="font-pixel text-2xl text-white" data-winner>{winner} · 🔴 {s.totals[0]} kg · 🔵 {s.totals[1]} kg</p>} />}>
      {s && !s.over && <>
        <div className="flex justify-between items-center mb-1 font-pixel text-xl">
          {mode === 'solo' ? <p className="text-white">🎣 Còn {s.turns[0]} lượt · Tổng <b className="text-yellow-300" data-total={s.totals[0]}>{s.totals[0]} kg</b></p> : <>
            <p className={s.team === 0 ? 'text-rose-300 underline' : 'text-rose-300/60'} data-red={s.totals[0]}>🔴 ĐỎ {s.totals[0]} kg · còn {s.turns[0]}</p>
            <p className="text-yellow-300">{s.team === 0 ? '◀ LƯỢT ĐỎ' : 'LƯỢT XANH ▶'}</p>
            <p className={s.team === 1 ? 'text-sky-300 underline' : 'text-sky-300/60'} data-blue={s.totals[1]}>🔵 XANH {s.totals[1]} kg · còn {s.turns[1]}</p></>}
        </div>
        {D.time > 0 && <p className={`font-pixel text-xl text-center ${left <= 3 ? 'text-rose-400' : 'text-yellow-300'}`} data-fleft={left}>⏱ {busy ? '…' : `${left}s`}</p>}
        <QBox q={q} onPick={pick} disabled={picked !== -1 || busy} reveal={picked !== -1} picked={picked} compact />
      </>}
    </Frame>
  );
}
