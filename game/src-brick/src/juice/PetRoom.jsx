/* 🐾 Phòng Thú Cưng (cảnh phòng có thú đi lại + Pet Dex + lên cấp), 🥚 Ổ Ấp trên header, 📋 Nhiệm vụ ngày + điểm danh, 🎨 Theme, xem thử Skin */
import React, { useEffect, useRef, useState } from 'react';
import ROOM_IMG from './img/petroom.webp';   // Gemini 22/12
import { Juice, useJuice, PETS, GROUPS, ACCS, RARITY, EGGS, QUESTS, THEMES, XP_COOKIE, XPNEED, STARNEED, MERGE, COOKIE, RarBadge, PetCanvas, AccCanvas, EggCanvas, ItemCanvas, paintPet, eggStage, lvOf, nameOf, hapOf, wearOf, LVK, hearts, fireworks } from './Juice.jsx';
import ACC_IMG from './img/petacc.png';
import { makeSkinFx, PAL } from './skinfx.js';

const B = 'font-pixel text-lg leading-tight min-h-[44px] px-2 border-2 border-black shadow-[0_0_0_2px_#fff] disabled:opacity-40 disabled:cursor-not-allowed';
const LVN = { 1: 'Nhỏ', 2: 'Lớn hơn + phụ kiện', 3: 'Phát sáng + vương miện' };
const PLAY = ['Ném nữa đi! 🎾', 'Bắt được rồi nè!', 'Vui quá xá là vui!', 'Đố bạn bắt được tớ!', 'Chạy muốn xỉu luôn!', 'Quả bóng này ngon ghê!', 'Tớ là nhà vô địch!'];
const EAT = ['Măm măm! 🍪', 'Giòn tan luôn!', 'Thêm cái nữa nha!', 'No căng bụng rồi!'];
const PATS = ['Dễ chịu quá! 💕', 'Xoa nữa đi mà!', 'Yêu bạn nhất!', 'Hihi, nhột quá!'];
const any = a => a[Math.floor(Math.random() * a.length)];

/* Cảnh phòng 480x270, vẽ ~20 khung/giây, chỉ chạy khi đang mở. api.current(id, 'pat' | 'feed' | 'play') điều khiển thú trong phòng */
function Room({ pets, active, sel, sig, onPick, onPat, api }) {
  const cvRef = useRef(null), W = useRef({ list: [], ball: null, crumb: [] }), cb = useRef({}); cb.current = { onPick, onPat };
  useEffect(() => {
    const cv = cvRef.current, g = cv.getContext('2d'), bg = new Image(), acc = new Image(); bg.src = ROOM_IMG; acc.src = ACC_IMG; let raf, last = 0; const w0 = W.current, old = {}; w0.list.forEach(o => { old[o.id] = o; });
    const halo = document.createElement('canvas'), rb = document.createElement('canvas'); halo.width = halo.height = rb.width = rb.height = 64;
    { const o = halo.getContext('2d'), gr = o.createRadialGradient(32, 32, 4, 32, 32, 32); gr.addColorStop(0, 'rgba(255,230,130,.75)'); gr.addColorStop(0.5, 'rgba(255,180,70,.32)'); gr.addColorStop(1, 'rgba(255,180,70,0)'); o.fillStyle = gr; o.fillRect(0, 0, 64, 64);
      const r = rb.getContext('2d'); ['#ff465a', '#ff9d2e', '#ffe14a', '#6ff07a', '#46beff', '#5a78ff', '#be6eff'].forEach((c, i) => { r.strokeStyle = c; r.globalAlpha = 0.75; r.lineWidth = 1.8; r.beginPath(); r.arc(32, 32, 30 - i * 1.7, 0, 6.283); r.stroke(); }); }
    w0.list = pets.map((id, i) => { const c = document.createElement('canvas'), ch = document.createElement('canvas'); c.width = c.height = ch.width = ch.height = 128; paintPet(c, id); paintPet(ch, id, false, undefined, undefined, true); const o = old[id], x = 50 + (i * 380 / Math.max(1, pets.length)) + Math.random() * 20;
      return { id, c, ch, x: o ? o.x : x, y: o ? o.y : 192 + ((i * 41) % 66), tx: o ? o.tx : x, wait: o ? o.wait : Math.random() * 2000, dir: o ? o.dir : 1, jump: o ? o.jump : -9e9, hops: o ? o.hops : 1, joy: o ? o.joy : 0, say: o ? o.say : '', sayT: o ? o.sayT : 0, lv: lvOf(id), nm: nameOf(id), nick: !!(Juice.get().nick || {})[id], fly: (PETS.find(p => p.id === id) || {}).fly }; });
    api.current = (id, kind) => { const p = w0.list.find(o => o.id === id); if (!p) return; const now = performance.now(), r = cv.getBoundingClientRect(); p.tx = p.x; p.wait = 2600; p.joy = now + 2600; p.sayT = now + 2400;
      if (kind !== 'play') hearts(r.left + p.x * r.width / 480, r.top + (p.y - 50) * r.height / 270, kind === 'feed' ? 6 : 4);
      if (kind === 'feed') { p.jump = now + 350; p.hops = 1; p.say = any(EAT); w0.crumb.push({ x: p.x + 14, y: p.y - 18, t0: now }); } else if (kind === 'pat') { p.jump = now; p.hops = 1; p.say = any(PATS); }
      else { p.jump = now; p.hops = 5; p.say = any(PLAY); const to = p.x < 240 ? Math.min(430, p.x + 170) : Math.max(50, p.x - 170); w0.ball = { x0: p.x, x1: to, y: p.y, t0: now }; p.tx = to; p.run = now + 2000; } };
    const frame = now => { raf = requestAnimationFrame(frame); if (now - last < 48) return; const dt = Math.min(100, now - last); last = now;
      g.imageSmoothingEnabled = false; if (bg.complete && bg.naturalWidth) g.drawImage(bg, 0, 0, 480, 270); else { g.fillStyle = '#5b3a22'; g.fillRect(0, 0, 480, 270); }
      if (Math.floor(now / 240) % 2) { g.fillStyle = 'rgba(255,220,120,.10)'; g.fillRect(105, 30, 40, 46); g.fillRect(335, 30, 40, 46); }
      const tags = [];
      w0.list.sort((a, b) => a.y - b.y).forEach(p => {
        const mv = Math.abs(p.tx - p.x) > 2.5, run = p.run > now; if (mv) { p.dir = p.tx > p.x ? 1 : -1; p.x += p.dir * dt * (run ? 0.1 : 0.022); } else if ((p.wait -= dt) < 0) { p.wait = 1500 + Math.random() * 4000; p.tx = 40 + Math.random() * 400; }
        const j = (now - p.jump) / 430, up = j >= 0 && j < p.hops ? Math.abs(Math.sin(j * Math.PI)) * 24 : p.fly ? 7 + Math.sin(now / 260 + p.x) * 4 : mv ? Math.abs(Math.sin(now / 110)) * 3 : 0, sq = mv || up ? 1 : 1 + Math.sin(now / 420 + p.y) * 0.02, k = 0.86 + (p.y - 192) / 260, w = 64 * k, bh = 46 * k * LVK[p.lv];
        g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(Math.round(p.x - w * 0.26), Math.round(p.y - 2), Math.round(w * 0.52), 4);
        const my = p.id === 'clouddragon'; if (my || p.lv >= 3) { const q = w * (0.6 + 0.04 * Math.sin(now / 300)); g.globalAlpha = my ? 0.65 + 0.3 * Math.sin(now / 350) : 1; g.drawImage(my ? rb : halo, p.x - q, p.y - up - bh * 0.52 - q, q * 2, q * 2); g.globalAlpha = 1; }
        g.save(); g.translate(Math.round(p.x), Math.round(p.y - up)); g.scale(p.dir, sq); g.drawImage(p.joy > now ? p.ch : p.c, -w / 2, -w, w, w); g.restore();
        tags.push([p, p.y - up - bh - (p.lv >= 3 ? 14 : 5)]); });
      w0.crumb = w0.crumb.filter(c => { const a = (now - c.t0) / 900; if (a > 1) return false; g.fillStyle = '#d99a4e'; const z = 5 * (1 - a) + 1; g.fillRect(c.x - z, c.y - z - (1 - Math.min(1, a * 3)) * 40, z * 2, z * 2); g.fillStyle = '#6b3a16'; g.fillRect(c.x - 1, c.y - 2 - (1 - Math.min(1, a * 3)) * 40, 2, 2); return true; });
      if (w0.ball) { const b = w0.ball, a = (now - b.t0) / 2400; if (a > 1) w0.ball = null; else { const e = Math.min(1, a * 1.5), x = b.x0 + (b.x1 - b.x0) * e, y = b.y - 8 - Math.abs(Math.sin(e * 9.4)) * 46 * (1 - e); g.save(); g.translate(x, y); g.rotate(e * 9); if (acc.complete && acc.naturalWidth) g.drawImage(acc, 4 * 64, 0, 64, 44, -16, -11, 32, 22); g.restore(); } }
      g.textAlign = 'center'; g.textBaseline = 'middle';
      tags.forEach(([p, y]) => { const on = active.includes(p.id); g.font = "15px VT323, monospace";
        if (p.sayT > now && p.say) { g.font = "19px VT323, monospace"; const w = g.measureText(p.say).width + 12, x = Math.max(w / 2 + 2, Math.min(478 - w / 2, p.x)), yy = Math.max(14, y - 14); g.fillStyle = '#000'; g.fillRect(x - w / 2 - 2, yy - 12, w + 4, 24); g.fillStyle = '#fff'; g.fillRect(x - w / 2, yy - 10, w, 20); g.fillRect(p.x - 3, yy + 10, 6, 4); g.fillStyle = '#1b1533'; g.fillText(p.say, x, yy + 1); }
        else if (p.nick || on || p.id === sel) { g.fillStyle = 'rgba(0,0,0,.62)'; const w = g.measureText(p.nm).width + 8; g.fillRect(p.x - w / 2, y - 7, w, 13); g.fillStyle = on ? '#fde047' : p.id === sel ? '#8af0a0' : '#fff'; g.fillText(p.nm, p.x, y); } });
      };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [pets.join(), sig, active.join(), sel]); // eslint-disable-line react-hooks/exhaustive-deps
  const tap = e => { const r = cvRef.current.getBoundingClientRect(), x = (e.clientX - r.left) * 480 / r.width, y = (e.clientY - r.top) * 270 / r.height;
    const p = W.current.list.slice().reverse().find(o => Math.abs(o.x - x) < 26 && y > o.y - 62 && y < o.y + 6); if (!p) return; cb.current.onPick(p.id); cb.current.onPat(p.id); };
  return <canvas ref={cvRef} width={480} height={270} className="w-full block cursor-pointer" style={{ imageRendering: 'pixelated' }} onPointerDown={tap} data-room-scene />;
}
const Bar = ({ v, col, label, attr }) => <div className="relative h-5 border-2 border-white bg-black" {...attr}><div className={`h-full ${col} transition-all`} style={{ width: v + '%' }} /><span className="absolute inset-0 flex items-center justify-center font-pixel text-base leading-none text-white [text-shadow:1px_1px_0_#000,-1px_-1px_0_#000]">{label}</span></div>;

/* Ô đặt biệt danh */
function NameBox({ id, onDone }) {
  const [v, setV] = useState((Juice.get().nick || {})[id] || ''); const save = () => { Juice.rename(id, v); onDone(); };
  return (
    <div className="flex gap-1 mt-1"><input type="text" autoFocus maxLength={12} value={v} placeholder="vd: Miu" aria-label="Biệt danh cho thú cưng" data-nick-input onChange={e => setV(e.target.value)} onKeyDown={e => { e.stopPropagation(); if (e.key === 'Enter') save(); if (e.key === 'Escape') onDone(); }} className="flex-1 min-w-0 px-2 min-h-[44px] bg-white text-black text-[16px] border-2 border-black" />
      <button type="button" className={`${B} bg-emerald-400 text-emerald-950`} onClick={save} data-nick-save>LƯU</button></div>
  );
}
/* Gộp 3 Sao dư → 1 Trứng Vàng */
function MergeBox() {
  const s = useJuice(), [use, setUse] = useState({}), n = Object.values(use).reduce((a, b) => a + b, 0), have = PETS.filter(p => (s.stars[p.id] || 0) > 0);
  return (
    <div className="border-4 border-yellow-500 bg-slate-950 p-2" data-merge>
      <div className="flex items-center gap-2"><EggCanvas k={2} size={52} className="juice-wob" /><p className="flex-1 text-[13px] text-slate-200 leading-tight"><b className="font-pixel text-xl text-yellow-300 block leading-none">GỘP 3 ⭐ → 1 TRỨNG VÀNG</b>Chạm vào các Sao dư muốn đổi (loài nào cũng được). Trứng Vàng: Hiếm 45%, Huyền thoại 27%, Thần thoại 8%.</p></div>
      {have.length ? <div className="flex flex-wrap gap-2 mt-2">{have.map(p => { const u = use[p.id] || 0, left = s.stars[p.id] - u; return (
        <button key={p.id} type="button" className={`${B} ${u ? 'bg-yellow-300 text-black' : 'bg-slate-700 text-white'} inline-flex items-center gap-1`} disabled={!u && n >= MERGE} onClick={() => setUse(o => ({ ...o, [p.id]: left > 0 && n < MERGE ? u + 1 : 0 }))} data-star-of={p.id}>
          <PetCanvas id={p.id} size={30} aura={false} />{u ? `${u}/` : ''}{s.stars[p.id]} ⭐</button>); })}</div> : <p className="text-[13px] text-slate-400 mt-1">Chưa có Sao nào. Trứng nở trùng con đã có thì được 1 Sao.</p>}
      <button type="button" className={`${B} w-full mt-2 bg-yellow-300 text-amber-950 text-xl`} disabled={n !== MERGE || !!s.egg} onClick={() => { if (Juice.merge(use)) setUse({}); }} data-merge-go>{s.egg ? 'Ổ đang có trứng, chờ nở xong nhé' : `ĐỔI ${n}/${MERGE} SAO → TRỨNG VÀNG`}</button>
    </div>
  );
}

export function PetSanctuary() {
  const s = useJuice(), mine = PETS.filter(p => s.pets.includes(p.id)).map(p => p.id), [sel, setSel] = useState(s.pet || mine[0] || 'cat'), [tab, setTab] = useState('care'), [flash, setFlash] = useState(0), [naming, setNaming] = useState(false), [joy, setJoy] = useState(0), api = useRef(() => {}), jt = useRef(0);
  useEffect(() => () => clearTimeout(jt.current), []);
  const p = PETS.find(o => o.id === sel) || PETS[0], own = s.pets.includes(sel), lv = lvOf(sel), stars = s.stars[sel] || 0, xp = (s.xp || {})[sel] || 0, need = XPNEED[lv], hap = hapOf(sel), wr = wearOf(sel), G = GROUPS[p.group];
  /* Trong phòng tối đa 9 bạn để không rối và nhẹ máy: thú đang theo + con đang chọn luôn có mặt */
  const room = [...new Set([s.pet, s.pet2, own ? sel : null, ...mine].filter(id => id && mine.includes(id)))].slice(0, 9), sig = JSON.stringify([s.lv, s.wear, s.nick]);
  const happy = () => { setJoy(1); clearTimeout(jt.current); jt.current = setTimeout(() => setJoy(0), 2600); };
  const pick = id => { setSel(id); setNaming(false); };
  const evolve = r => { if (r === 'up' || r === true) { setFlash(f => f + 1); fireworks(6); } };
  const act = (id, k) => { if (!s.pets.includes(id)) return; if (k === 'feed') { const r = Juice.feed(id); if (!r) return; if (r === 'up') evolve('up'); } else Juice.care(id, k === 'pat' ? 10 : 8); happy(); setTimeout(() => api.current(id, k), 30); };
  const T = a => `font-pixel text-lg sm:text-xl min-h-[44px] flex-1 px-1 leading-none border-2 border-black ${tab === a ? 'bg-amber-300 text-amber-950' : 'bg-slate-800 text-slate-200'}`;
  return (
    <div className="p-2 sm:p-3" data-petlist data-sanctuary>
      <div className="relative border-4 border-amber-300 bg-black">
        <Room pets={room} active={[s.pet, s.pet2].filter(Boolean)} sel={own ? sel : ''} sig={sig} onPick={pick} onPat={id => act(id, 'pat')} api={api} />
        {!mine.length && <p className="absolute left-2 top-1 font-pixel text-lg sm:text-xl text-white [text-shadow:2px_2px_0_#000]">Phòng còn trống. Hãy ấp quả trứng đầu tiên!</p>}
      </div>
      <div className="flex gap-2 sm:gap-3 items-start border-4 border-t-0 border-amber-300 bg-slate-900 p-2" data-pet-detail={sel}>
        <span key={flash} className={`flex-none ${flash ? 'juice-pop' : ''}`}><PetCanvas id={sel} size={104} sil={!own} lv={lv} happy={!!joy} /></span>
        <div className="flex-1 min-w-0">
          <p className="font-pixel text-2xl text-white leading-none break-words" data-pet-name>{own ? nameOf(sel) : '???'} {own && <button type="button" className="min-w-[36px] min-h-[36px] text-lg bg-slate-700 border-2 border-black" onClick={() => setNaming(!naming)} aria-label="Đặt biệt danh" data-nick>✏️</button>} <RarBadge r={p.rar} /></p>
          {own && naming && <NameBox key={sel} id={sel} onDone={() => setNaming(false)} />}
          {own && <p className="font-pixel text-lg text-amber-200 leading-tight" data-lv={lv}>{(s.nick || {})[sel] ? p.name + ' · ' : ''}Lv.{lv} {LVN[lv]} · ⭐ {stars}</p>}
          <p className={`text-[13px] leading-tight ${own ? 'text-yellow-100' : 'text-slate-400'}`}><b style={{ color: G.col }}>{G.icon} {G.name}:</b> {p.perk(lv)}</p>
          {!own && <p className="text-[13px] text-slate-300 mt-1">Chưa gặp bạn này. Ấp trứng để tìm nhé!</p>}
        </div>
      </div>
      {own && <div className="border-4 border-t-0 border-amber-300 bg-slate-900 p-2">
        <div className="grid grid-cols-2 gap-2">
          <Bar v={need ? 100 * xp / need : 100} col="bg-sky-500" label={need ? `XP ${xp}/${need}` : '👑 CẤP TỐI ĐA'} attr={{ 'data-xp': xp }} />
          <Bar v={hap} col="bg-pink-500" label={`${hap >= 80 ? '😍' : hap >= 40 ? '🙂' : '🥺'} Hạnh phúc ${hap}`} attr={{ 'data-hap': hap }} />
        </div>
        <div className="grid grid-cols-3 gap-2 mt-2">
          <button type="button" className={`${B} bg-amber-600 text-white`} disabled={s.cookies < 1} onClick={() => act(sel, 'feed')} data-act="feed">🍪 Cho ăn<span className="block text-base">{s.cookies ? `còn ${s.cookies}${need ? ` · +${XP_COOKIE} XP` : ''}` : 'hết bánh'}</span></button>
          <button type="button" className={`${B} bg-pink-600 text-white`} onClick={() => act(sel, 'pat')} data-act="pat">✋ Xoa đầu<span className="block text-base">+10 hạnh phúc</span></button>
          <button type="button" className={`${B} bg-emerald-600 text-white`} onClick={() => act(sel, 'play')} data-act="play">🎾 Chơi đùa<span className="block text-base">+8 hạnh phúc</span></button>
          <button type="button" className={`${B} ${s.pet === sel ? 'bg-yellow-300 text-black' : 'bg-slate-700 text-white'}`} onClick={() => Juice.equip(s.pet === sel ? null : sel, 'pet')} data-equip="pet">{s.pet === sel ? '✔ THÚ CHÍNH' : 'LÀM THÚ CHÍNH'}</button>
          <button type="button" className={`${B} ${s.pet2 === sel ? 'bg-yellow-300 text-black' : 'bg-slate-700 text-white'}`} onClick={() => Juice.equip(s.pet2 === sel ? null : sel, 'pet2')} data-equip="pet2">{s.pet2 === sel ? '✔ THÚ PHỤ' : 'LÀM THÚ PHỤ'}</button>
          <button type="button" className={`${B} bg-indigo-600 text-white`} disabled={!Juice.canStar(sel)} onClick={() => evolve(Juice.starUp(sel))} data-star-up>{need ? `⬆ LV${lv + 1}: ${STARNEED[lv]} ⭐` : '👑 LV3'}</button>
        </div>
      </div>}
      <div className="flex mt-2 shadow-[0_0_0_2px_#fff]" data-pet-tabs>
        <button type="button" className={T('care')} onClick={() => setTab('care')} data-ptab="care">📖 Pet Dex {mine.length}/{PETS.length}</button>
        <button type="button" className={T('acc')} onClick={() => setTab('acc')} data-ptab="acc">🎒 Phụ Kiện</button>
        <button type="button" className={T('star')} onClick={() => setTab('star')} data-ptab="star">🍪 Bánh & Sao</button>
      </div>
      {tab === 'care' && <div className="grid grid-cols-4 sm:grid-cols-6 gap-1 sm:gap-2 mt-2" data-pets>
        {PETS.map(o => { const has = mine.includes(o.id);
          return (
            <button key={o.id} type="button" onClick={() => pick(o.id)} data-pet={o.id} data-own={has ? 1 : 0} aria-label={has ? o.name : 'Chưa mở'}
              className={`relative flex flex-col items-center p-1 border-4 ${sel === o.id ? 'bg-slate-700' : 'bg-indigo-900'} ${o.rar === 'TT' ? 'juice-rb' : ''}`} style={o.rar === 'TT' ? undefined : { borderColor: sel === o.id ? '#fde047' : RARITY[o.rar].col }}>
              <PetCanvas id={o.id} size={60} sil={!has} />
              <span className="font-pixel text-base text-white leading-none text-center break-words w-full">{has ? nameOf(o.id) : '???'}</span>
              {has && <span className="absolute left-0 top-0 font-pixel text-base leading-none px-1 bg-black text-amber-200">Lv{lvOf(o.id)}</span>}
              {(s.pet === o.id || s.pet2 === o.id) && <span className="absolute right-0 top-0 font-pixel text-base leading-none px-1 bg-yellow-300 text-black">{s.pet === o.id ? 'CHÍNH' : 'PHỤ'}</span>}
            </button>); })}
      </div>}
      {tab === 'acc' && <div className="mt-2" data-acc>
        <p className="text-[13px] text-slate-200 mb-2">{own ? <>Đang mặc đồ cho <b className="text-yellow-300">{nameOf(sel)}</b>. </> : 'Hãy chọn một bạn đã mở để mặc đồ. '}Mua 1 lần, mọi thú cưng đều mặc được. Mỗi vị trí (đầu, mắt, cổ, lưng) đeo 1 món.</p>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">{ACCS.map(a => { const has = s.acc.includes(a.id), on = own && wr[a.slot] === a.id;
          return (
            <div key={a.id} className={`flex flex-col items-center gap-1 p-2 border-4 ${on ? 'border-yellow-300 bg-slate-800' : 'border-slate-500 bg-slate-950'}`} data-acc-item={a.id}>
              <AccCanvas i={a.img} sheet={a.sheet} size={64} /><p className="font-pixel text-lg text-white leading-none text-center">{a.name}</p>
              {has ? <button type="button" className={`${B} w-full ${on ? 'bg-rose-500 text-white' : 'bg-emerald-400 text-emerald-950'}`} disabled={!own} onClick={() => Juice.wear(sel, a.id)} data-wear={a.id}>{on ? 'THÁO RA' : 'ĐEO'}</button>
                : <button type="button" className={`${B} w-full bg-yellow-300 text-amber-950`} disabled={s.coins < a.price} onClick={() => { if (Juice.buyAcc(a.id) && own) Juice.wear(sel, a.id); }} data-buy-acc={a.id}>MUA 🪙{a.price}</button>}
            </div>); })}</div>
      </div>}
      {tab === 'star' && <div className="mt-2 flex flex-col gap-2">
        <div className="flex items-center gap-2 bg-slate-950 border-4 border-amber-600 p-2">
          <ItemCanvas name="cookie" size={40} /><p className="flex-1 text-[13px] text-slate-200 leading-tight"><b className="font-pixel text-xl text-amber-200 block leading-none">BÁNH QUY: {s.cookies}</b>Mỗi bánh +{XP_COOKIE} XP. Lên Lv2 cần {XPNEED[1]} XP, Lv3 cần {XPNEED[2]} XP.</p>
          <button type="button" className={`${B} bg-yellow-300 text-amber-950`} disabled={s.coins < COOKIE} onClick={() => Juice.buyCookie()} data-buy-cookie>MUA 🪙{COOKIE}</button></div>
        <MergeBox />
      </div>}
    </div>
  );
}

/* Ổ Ấp trên header: ổ rơm + trứng theo 4 giai đoạn + điểm ấm */
export function NestChip({ eg, onClick, className = '' }) {
  const sg = eg ? eggStage(eg) : -1, E = eg && EGGS.find(o => o.id === eg.id);
  return (
    <button type="button" className={`relative font-pixel text-xl min-h-[44px] px-1 inline-flex items-center gap-1 whitespace-nowrap ${sg === 3 ? 'bg-pink-600 text-white' : 'bg-indigo-900 text-indigo-100'} shadow-[0_0_0_3px_#fff] ${className}`} onClick={onClick} data-egg-btn data-nest={sg} aria-label={!eg ? 'Ổ ấp trứng đang trống' : sg === 3 ? 'Trứng đã sẵn sàng nở' : `Ổ ấp trứng: ${eg.prog} trên ${eg.need} điểm ấm`}>
      <span className="relative inline-block" style={{ width: 36, height: 40 }}>
        {sg >= 2 && <span className="egg-glow" />}
        <ItemCanvas name="nest" size={36} className="absolute left-0 bottom-0" />
        {eg && <span key={eg.prog} className="absolute warm-pop" style={{ left: 5, bottom: 9 }}><EggCanvas k={E.img} size={27} stage={sg} className={`block egg-s${sg}`} /></span>}
        {eg && <span className="absolute left-0 bottom-0 overflow-hidden" style={{ width: 36, height: 14 }}><ItemCanvas name="nest" size={36} className="absolute left-0 bottom-0" /></span>}
      </span>
      {sg === 3 ? <span>NỞ!</span> : eg ? <span>{eg.prog}/{eg.need}</span> : <span className="hidden sm:inline text-lg">Ổ Ấp</span>}
    </button>
  );
}

/* 📋 Nhiệm vụ ngày + chuỗi điểm danh */
export function QuestButton({ className = '' }) {
  const s = useJuice(), [open, setOpen] = useState(false), d = s.day || { got: [] }, n = QUESTS.filter(q => (d[q.id] || 0) >= q.need && !d.got.includes(q.id)).length;
  useEffect(() => { if (!open) return undefined; Juice.rollDay(); const k = e => e.key === 'Escape' && setOpen(false); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [open]);
  const sn = s.streak.n, at = sn ? (sn - 1) % 7 + 1 : 0;
  return (<>
    <button type="button" className={`relative font-pixel text-xl min-h-[44px] min-w-[44px] px-2 inline-flex items-center justify-center whitespace-nowrap ${n ? 'bg-emerald-500 text-black' : 'bg-emerald-900 text-white'} shadow-[0_0_0_3px_#fff] ${className}`} onClick={() => setOpen(true)} data-quest-btn={n} aria-label={`Nhiệm vụ ngày${n ? `, ${n} phần quà chờ nhận` : ''}`}>📋<span className="hidden 2xl:inline ml-1">Nhiệm vụ</span>
      {n > 0 && <span className="absolute -right-2 -top-2 min-w-[22px] text-center text-lg leading-none bg-rose-600 text-white border-2 border-white">{n}</span>}</button>
    {open && (
      <div className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-2" role="dialog" aria-modal="true" aria-label="Nhiệm vụ ngày" onClick={e => e.target === e.currentTarget && setOpen(false)} data-quests>
        <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto bg-slate-900 border-4 border-white shadow-[8px_8px_0_#000]">
          <div className="flex items-center gap-2 px-3 py-2 bg-indigo-950 border-b-4 border-white"><h2 className="font-pixel text-2xl text-yellow-300 flex-1">📋 NHIỆM VỤ HÔM NAY</h2>
            <button type="button" className="font-pixel text-2xl min-w-[44px] min-h-[44px] bg-rose-600 text-white shadow-[0_0_0_3px_#fff]" onClick={() => setOpen(false)} aria-label="Đóng">✕</button></div>
          <div className="p-3 flex flex-col gap-2">
            {QUESTS.map(q => { const v = Math.min(q.need, d[q.id] || 0), done = v >= q.need, got = d.got.includes(q.id);
              return (
                <div key={q.id} className={`flex items-center gap-2 border-4 p-2 ${got ? 'border-slate-600 opacity-70' : done ? 'border-emerald-400 bg-slate-800' : 'border-slate-500 bg-slate-950'}`} data-quest={q.id} data-v={v}>
                  <span className="text-2xl">{q.icon}</span>
                  <div className="flex-1 min-w-0"><p className="text-[15px] text-white leading-tight">{q.name}</p>
                    <div className="h-3 border-2 border-black bg-slate-700 mt-1"><div className="h-full bg-emerald-400" style={{ width: 100 * v / q.need + '%' }} /></div></div>
                  {got ? <span className="font-pixel text-xl text-emerald-300">✔ ĐÃ NHẬN</span> : done ? <button type="button" className={`${B} bg-yellow-300 text-amber-950 animate-pulse`} onClick={() => Juice.claim(q.id)} data-claim={q.id}>NHẬN {q.gift}</button> : <span className="font-pixel text-xl text-slate-200 whitespace-nowrap">{v}/{q.need} · {q.gift}</span>}
                </div>); })}
            <p className="text-[12px] text-slate-400">Nhiệm vụ làm mới lúc 0 giờ mỗi ngày.</p>
            <div className="border-4 border-fuchsia-400 bg-slate-950 p-2" data-streak={sn}>
              <p className="font-pixel text-2xl text-fuchsia-200 leading-none">📅 ĐIỂM DANH: {sn} NGÀY LIỀN</p>
              <div className="grid grid-cols-7 gap-1 mt-2">{[1, 2, 3, 4, 5, 6, 7].map(i => <div key={i} className={`flex flex-col items-center justify-center h-14 border-2 font-pixel text-lg leading-none ${i <= at ? 'border-yellow-300 bg-yellow-300 text-black' : 'border-slate-500 bg-slate-800 text-slate-300'}`}>{i === 7 ? <ItemCanvas name="ticket" size={30} /> : i <= at ? '✔' : ''}<span>N{i}</span></div>)}</div>
              <p className="text-[13px] text-slate-200 mt-2">Vào học mỗi ngày, ngày thứ 7 được tặng <b className="text-yellow-200">1 vé Trứng Hiếm</b> (chắc chắn nở thú Hiếm trở lên). Nghỉ 1 ngày thì tính lại từ đầu.{s.tickets ? ` Em đang có ${s.tickets} vé.` : ''}</p>
            </div>
          </div>
        </div>
      </div>
    )}
  </>);
}

export function ThemePicker() {
  const s = useJuice();
  return (
    <div className="sm:col-span-2 border-t-4 border-slate-600 pt-3" data-themes>
      <p className="font-pixel text-2xl text-yellow-300 leading-none mb-2">🖼️ THEME KHUNG VIỀN WEB <span className="text-lg text-emerald-300">miễn phí</span></p>
      <div className="grid grid-cols-3 gap-2">{THEMES.map(t => (
        <button key={t.id} type="button" onClick={() => Juice.setTheme(t.id)} data-theme-pick={t.id} aria-pressed={s.theme === t.id} className="p-2 font-pixel text-lg sm:text-xl leading-none min-h-[72px] border-4" style={{ background: t.cols[0], borderColor: t.cols[1], color: t.cols[2], outline: s.theme === t.id ? '4px solid #fde047' : 'none' }}>{t.name}<span className="block text-base mt-1">{s.theme === t.id ? '✔ đang dùng' : 'chọn'}</span></button>))}</div>
    </div>
  );
}

/* Xem thử skin: phi thuyền bay có vệt đuôi, cứ ~2 giây nổ 1 lần */
const SHIP = ['....ww....', '...wwww...', '...wkkw...', '..wwwwww..', '.wwwwwwww.', 'wwwwwwwwww', 'ww.wwww.ww', '....ff....'];
export function SkinDemo({ sk }) {
  const ref = useRef(null);
  useEffect(() => {
    const g = ref.current.getContext('2d'), fx = makeSkinFx(false), base = sk.tint || '#cbd5e1'; let raf, last = 0, boom = 600 + Math.random() * 900;
    const f = now => { raf = requestAnimationFrame(f); if (now - last < 45) return; const dt = last ? Math.min(100, now - last) : 45; last = now; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0b1030'; g.fillRect(0, 0, 192, 128); g.setTransform(2, 0, 0, 2, 0, 0);
      const x = 28 + Math.sin(now / 500) * 9, y = 34; fx.trail(sk.id, x, y + 7, 0, 1); if ((boom -= dt) < 0) { boom = 1700; fx.hit(sk.id, 72, 26); } fx.draw(g);
      SHIP.forEach((r, j) => [...r].forEach((c, i) => { if (c === '.') return; g.fillStyle = c === 'k' ? '#1b1533' : c === 'f' ? PAL[sk.id].trail[1] : base; g.fillRect(x - 10 + i * 2, y - 10 + j * 2, 2, 2); })); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, [sk]);
  return <canvas ref={ref} width={192} height={128} className="flex-none" style={{ width: 96, height: 64, imageRendering: 'pixelated' }} data-skin-demo={sk.id} />;
}
