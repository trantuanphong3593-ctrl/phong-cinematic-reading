/* 🐾 Phòng Thú Cưng (cảnh phòng có thú đi lại + Pet Dex + lên cấp), 🥚 Ổ Ấp trên header, 📋 Nhiệm vụ ngày + điểm danh, 🎨 Theme, xem thử Skin */
import React, { useEffect, useRef, useState } from 'react';
import ROOM_IMG from './img/petroom.webp';   // Gemini 22/12
import { Juice, useJuice, PETS, RARITY, EGGS, QUESTS, THEMES, UPCOST, COOKIE, RarBadge, PetCanvas, EggCanvas, ItemCanvas, paintPet, eggStage, lvOf, hearts, fireworks } from './Juice.jsx';
import { makeSkinFx, PAL } from './skinfx.js';

const B = 'font-pixel text-lg leading-tight min-h-[44px] px-2 border-2 border-black shadow-[0_0_0_2px_#fff] disabled:opacity-40 disabled:cursor-not-allowed';
const LVN = { 1: 'Cơ bản', 2: 'Đeo phụ kiện', 3: 'Vương miện + hào quang' };

/* Cảnh phòng: 480x270, vẽ ~20 khung/giây, chỉ chạy khi đang mở. Chạm vào thú → xoa đầu */
function Room({ pets, active, lvs, onPick }) {
  const cvRef = useRef(null), W = useRef({ list: [] }), pick = useRef(onPick); pick.current = onPick;
  useEffect(() => {
    const cv = cvRef.current, g = cv.getContext('2d'), bg = new Image(); bg.src = ROOM_IMG; let raf, last = 0;
    const halo = document.createElement('canvas'); halo.width = halo.height = 64; { const o = halo.getContext('2d'), gr = o.createRadialGradient(32, 32, 4, 32, 32, 32); gr.addColorStop(0, 'rgba(255,230,130,.75)'); gr.addColorStop(0.5, 'rgba(255,180,70,.32)'); gr.addColorStop(1, 'rgba(255,180,70,0)'); o.fillStyle = gr; o.fillRect(0, 0, 64, 64); }
    W.current.list = pets.map((id, i) => { const c = document.createElement('canvas'); c.width = 128; c.height = 146; paintPet(c, id); const x = 60 + (i * 360 / Math.max(1, pets.length)) + Math.random() * 30; return { id, c, x, y: 196 + ((i * 37) % 62), tx: x, wait: Math.random() * 2000, dir: 1, jump: -9e9, lv: lvs[id] || 1 }; });
    const frame = now => { raf = requestAnimationFrame(frame); if (now - last < 48) return; const dt = Math.min(100, now - last); last = now;
      g.imageSmoothingEnabled = false; if (bg.complete && bg.naturalWidth) g.drawImage(bg, 0, 0, 480, 270); else { g.fillStyle = '#5b3a22'; g.fillRect(0, 0, 480, 270); }
      if (Math.floor(now / 240) % 2) { g.fillStyle = 'rgba(255,220,120,.10)'; g.fillRect(105, 30, 40, 46); g.fillRect(335, 30, 40, 46); }   // đèn lồng chập chờn
      W.current.list.sort((a, b) => a.y - b.y).forEach(p => {
        const mv = Math.abs(p.tx - p.x) > 1.5;
        if (mv) { p.dir = p.tx > p.x ? 1 : -1; p.x += p.dir * dt * 0.022; } else if ((p.wait -= dt) < 0) { p.wait = 1500 + Math.random() * 4000; p.tx = 40 + Math.random() * 400; }
        const j = (now - p.jump) / 520, up = j < 1 && j >= 0 ? Math.sin(j * Math.PI) * 22 : mv ? Math.abs(Math.sin(now / 110 + p.x)) * 3 : 0, sq = mv ? 1 : 1 + Math.sin(now / 420 + p.x) * 0.02, k = 0.72 + (p.y - 196) / 200, w = 64 * k, h = 73 * k;
        g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(Math.round(p.x - w * 0.3), Math.round(p.y - 2), Math.round(w * 0.6), 4);
        if (p.lv >= 3) { const q = w * (0.62 + 0.05 * Math.sin(now / 300)); g.drawImage(halo, p.x - q, p.y - h * 0.48 - q, q * 2, q * 2); }
        g.save(); g.translate(Math.round(p.x), Math.round(p.y - up)); g.scale(p.dir, sq); g.drawImage(p.c, -w / 2, -h, w, h); g.restore();
        if (p.id === active) { g.fillStyle = '#fde047'; const ay = p.y - h - 7 - up + Math.sin(now / 200) * 2; g.fillRect(p.x - 4, ay, 8, 3); g.fillRect(p.x - 2, ay + 3, 4, 3); }
      }); };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [pets.join(), JSON.stringify(lvs), active]); // eslint-disable-line react-hooks/exhaustive-deps
  const tap = e => { const r = cvRef.current.getBoundingClientRect(), x = (e.clientX - r.left) * 480 / r.width, y = (e.clientY - r.top) * 270 / r.height;
    const p = W.current.list.slice().reverse().find(o => Math.abs(o.x - x) < 32 && y > o.y - 74 && y < o.y + 8); if (!p) return; p.jump = performance.now(); p.tx = p.x; p.wait = 1600; hearts(e.clientX, e.clientY - 20); pick.current(p.id); };
  return <canvas ref={cvRef} width={480} height={270} className="w-full block cursor-pointer" style={{ imageRendering: 'pixelated' }} onPointerDown={tap} data-room-scene />;
}

export function PetSanctuary() {
  const s = useJuice(), [sel, setSel] = useState(s.pet || s.pets[0] || 'cat'), [flash, setFlash] = useState(0);
  const p = PETS.find(o => o.id === sel), own = s.pets.includes(sel), lv = lvOf(sel), cost = UPCOST[lv], stars = s.stars[sel] || 0, on = s.pet === sel;
  const up = by => { if (Juice.upPet(sel, by)) { setFlash(f => f + 1); fireworks(lv === 2 ? 5 : 3); } };
  return (
    <div className="p-2 sm:p-3" data-petlist data-sanctuary>
      <div className="relative border-4 border-amber-300 bg-black">
        <Room pets={s.pets} active={s.pet} lvs={s.lv || {}} onPick={setSel} />
        <p className="absolute left-2 top-1 font-pixel text-lg sm:text-xl text-white [text-shadow:2px_2px_0_#000]">{s.pets.length ? '👆 Chạm vào thú cưng để xoa đầu' : 'Phòng còn trống. Hãy ấp quả trứng đầu tiên!'}</p>
      </div>
      <div className="flex gap-3 items-center border-4 border-t-0 border-amber-300 bg-slate-900 p-2" data-pet-detail={sel}>
        <span key={flash} className={flash ? 'juice-pop' : ''}><PetCanvas id={sel} size={96} sil={!own} lv={lv} /></span>
        <div className="flex-1 min-w-0">
          <p className="font-pixel text-2xl text-white leading-none">{own ? p.name : '???'} <RarBadge r={p.rar} /></p>
          {own && <p className="font-pixel text-lg text-amber-200 leading-tight" data-lv={lv}>Lv.{lv} {LVN[lv]} · <ItemCanvas name="star" size={18} /> {stars}</p>}
          <p className={`text-[13px] leading-tight ${own ? 'text-yellow-100' : 'text-slate-400'}`}>✨ {p.perk}</p>
          {own ? (
            <div className="flex flex-wrap gap-2 mt-2">
              <button type="button" className={`${B} ${on ? 'bg-yellow-300 text-black' : 'bg-emerald-400 text-emerald-950'}`} onClick={() => Juice.equipPet(on ? null : sel)} data-equip>{on ? '✔ ĐANG THEO' : 'CHO ĐI THEO'}</button>
              {cost ? <>
                <button type="button" className={`${B} bg-amber-600 text-white`} disabled={!Juice.canUp(sel, 'cookies')} onClick={() => up('cookies')} data-up="cookies">⬆ LV{lv + 1}: {cost.cookies} <ItemCanvas name="cookie" size={20} /></button>
                <button type="button" className={`${B} bg-indigo-600 text-white`} disabled={!Juice.canUp(sel, 'stars')} onClick={() => up('stars')} data-up="stars">⬆ LV{lv + 1}: {cost.stars} <ItemCanvas name="star" size={20} /></button>
              </> : <span className="font-pixel text-xl text-yellow-300 self-center">👑 CẤP TỐI ĐA</span>}
            </div>
          ) : <p className="text-[13px] text-slate-300 mt-1">Chưa gặp bạn này. Ấp trứng để tìm nhé!</p>}
        </div>
      </div>
      <div className="flex items-center gap-2 mt-2 bg-slate-900 border-2 border-amber-600 p-2">
        <ItemCanvas name="cookie" size={36} /><p className="flex-1 text-[13px] text-slate-200 leading-tight">Bánh Quy: <b className="text-amber-200">{s.cookies}</b>. Dùng cho bất kỳ thú nào. Trứng nở trùng con đã có thì con đó được +1 ⭐ Sao Tiến Hóa.</p>
        <button type="button" className={`${B} bg-yellow-300 text-amber-950`} disabled={s.coins < COOKIE} onClick={() => Juice.buyCookie()} data-buy-cookie>MUA 🪙{COOKIE}</button>
      </div>
      <p className="font-pixel text-xl text-yellow-300 mt-3 mb-1">📖 PET DEX · {s.pets.length}/{PETS.length}</p>
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2" data-pets>
        {PETS.map(o => { const has = s.pets.includes(o.id);
          return (
            <button key={o.id} type="button" onClick={() => setSel(o.id)} data-pet={o.id} data-own={has ? 1 : 0} aria-label={has ? o.name : 'Chưa mở'}
              className={`relative flex flex-col items-center p-1 border-4 ${sel === o.id ? 'bg-slate-700' : 'bg-indigo-900'}`} style={{ borderColor: sel === o.id ? '#fde047' : RARITY[o.rar].col }}>
              <PetCanvas id={o.id} size={60} sil={!has} />
              <span className="font-pixel text-base text-white leading-none text-center">{has ? o.name : '???'}</span>
              {has && <span className="absolute left-0 top-0 font-pixel text-base leading-none px-1 bg-black text-amber-200">Lv{lvOf(o.id)}</span>}
              {s.pet === o.id && <span className="absolute right-0 top-0 font-pixel text-base leading-none px-1 bg-yellow-300 text-black">THEO</span>}
            </button>); })}
      </div>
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
