/* 🗺️ BẢN ĐỒ PHIÊU LƯU (23/12/2026) — game/ban-do.html
   Mỗi khối 1 bản đồ, mỗi Unit 1 vùng; mỗi bài 1 điểm trên đường đi. Sao = 3 tab đầu của bài (Gate: Intro / Truyện, Bài Học, Luyện tập); xong 3 sao → điểm sáng.
   Xong mọi bài của Unit → mở 👑 BOSS UNIT (câu hỏi của cả Unit + 📒 Sổ từ). Bản đồ tưởng tượng, KHÔNG phải bản đồ địa lý.
   Vào từ nút 🗺️ ở trang danh sách bài (?lop=7) và ở bài 4–41 (?bai=bai-NN). Tiến độ lấy từ rq-gate-v1 (đồng bộ Google Sheet sẵn có). */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Juice, JuiceHeader, useJuice, PetCanvas, floatText } from '../src/juice/Juice.jsx';
import { Gate, gateWho } from '../src/gate/Gate.jsx';
import { BookButton, giveGift } from '../src/sotu/SoTu.jsx';
import { setBook } from '../src/sotu/core.js';
import Boss, { BossSprite, bossOf } from './Boss.jsx';
import { Sound } from './sound.js';
import BG_SEA from './img/bg-sea.webp';
import BG_FIELD from './img/bg-field.webp';
import BG_HILL from './img/bg-hill.webp';
import BG_TOWN from './img/bg-town.webp';

const rd = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } };
const P = new URLSearchParams(location.search), HERE = P.get('bai') || '', LOP = /^[6-9]$/.test(P.get('lop') || '') ? P.get('lop') : null;
const gv = () => { try { const m = P.get('gv'); if (m === '1') localStorage.setItem('rq-gv', '1'); if (m === '0') localStorage.removeItem('rq-gv'); return localStorage.getItem('rq-gv') === '1'; } catch (e) { return false; } };
const BGS = { 3: BG_TOWN, 4: BG_FIELD, 5: BG_HILL, 6: BG_TOWN, R: BG_SEA };

const khoi = l => (l.grades || [l.grade]).map(String);   // bài dùng cho nhiều khối: index.json có "grades": [8, 9]
/* Gom bài theo Unit. Bài 11–14 lớp 6 ghi theo chủ đề, không ghi số Unit → xếp theo tên Unit trong sách */
function zoneOf(l) {
  const m = /^Unit (\d+):\s*([^(]+)/.exec(l.unit); if (m) return { k: m[1], name: `UNIT ${m[1]}`, sub: m[2].trim() };
  if (/^Revision/.test(l.unit)) return { k: 'R', name: 'ÔN TẬP UNIT 1–5', sub: 'Revision' };
  if (/natural wonders/i.test(l.unit)) return { k: '5', name: 'UNIT 5', sub: 'Natural wonders of Viet Nam' };
  if (/neighbourhood|directions/i.test(l.unit)) return { k: '4', name: 'UNIT 4', sub: 'My neighbourhood' };
  if (/tưởng nhớ/i.test(l.unit)) return { k: 'T', name: 'TƯỞNG NHỚ', sub: 'In loving memory' };   // bài tri ân: vùng riêng, không có Boss
  if (/năm mới/i.test(l.unit)) return { k: 'X', name: 'CHÀO NĂM MỚI', sub: 'Happy New Year 2027' };
  return { k: 'X', name: 'KHÁM PHÁ', sub: l.unit };
}
function stateOf(l, perfect) {
  const n = Gate.status(l.id).done;
  return { n, done: n >= 3, crown: perfect.includes(l.id) };
}
const href = l => '../' + (l.intro || 'lesson.html?id=' + encodeURIComponent(l.id));

function useWidth(ref) { const [w, set] = useState(360); useEffect(() => { const f = () => ref.current && set(ref.current.clientWidth); f(); addEventListener('resize', f); return () => removeEventListener('resize', f); }, [ref]); return w; }

function Node({ l, s, x, y, w, here, lit, pet }) {
  return (
    <a href={href(l)} data-node={l.id} data-stars={s.n} data-done={s.done ? 1 : 0} data-here={here ? 1 : 0} onClick={() => Sound.play('click')} aria-label={`Bài ${l.number}: ${l.title}, ${s.n} trên 3 sao${s.crown ? ', huy hiệu hoàn hảo' : ''}`}
      className={`absolute flex flex-col items-center no-underline ${lit ? 'node-lit' : ''}`} style={{ left: x - w / 2, top: y - 46, width: w }}>
      <span className={`relative block border-4 ${s.done ? 'border-yellow-300 node-glow' : s.n ? 'border-white' : 'border-slate-400'} bg-black`}>
        <img src={`../lessons/${l.id}/thumb.webp`} width="96" height="54" alt="" loading="lazy" className="block w-[96px] h-[54px]" style={{ filter: s.done ? 'none' : s.n ? 'brightness(.85)' : 'grayscale(.45) brightness(.8)' }} />
        <span className="absolute -left-3 -top-3 min-w-[28px] text-center font-pixel text-xl leading-none bg-indigo-900 text-white border-2 border-white px-1">{l.number}</span>
        {s.crown && <span className="absolute -right-3 -top-4 text-2xl leading-none" aria-hidden="true">💯</span>}
        {here && <span className="absolute left-1/2 -top-[50px] map-hop" style={{ marginLeft: -22 }} data-marker aria-hidden="true">{pet ? <PetCanvas id={pet} size={44} aura={false} /> : <span className="text-4xl leading-none block w-[44px] text-center">🚩</span>}</span>}
      </span>
      <span className="font-pixel text-xl leading-none mt-1 bg-black px-1 border-2 border-black" aria-hidden="true"><span className="text-yellow-300">{'★'.repeat(s.n)}</span><span className="text-slate-500">{'★'.repeat(3 - s.n)}</span></span>
      <span className="text-[13px] leading-tight text-center text-white bg-black/80 px-1 mt-0.5 max-w-full node-title">{l.title}</span>
    </a>
  );
}
const RH = /\btv\b/.test(document.documentElement.className) ? 236 : 158; /* TV: chữ to hơn nên hàng cao hơn */
function Zone({ z, here, lit, pet, win, onBoss }) {
  const box = useRef(null), W = useWidth(box), coBoss = z.k !== 'T', n = z.lessons.length + (coBoss ? 1 : 0), cols = Math.min(W < 560 ? 2 : W < 860 ? 3 : 4, n), rows = Math.ceil(n / cols), cw = W / cols;
  const pt = i => { const r = Math.floor(i / cols), c = i % cols, cc = r % 2 ? cols - 1 - c : c; return [Math.round(cw * (cc + 0.5)), Math.round(r * RH + 108 + (cc % 2 ? 18 : 0))]; };
  const pts = Array.from({ length: n }, (_, i) => pt(i)), done = z.st.filter(s => s.done).length, all = done === z.lessons.length;
  const seg = (a, b) => (a[1] === b[1] || Math.abs(a[1] - b[1]) < 30 ? `M${a[0]} ${a[1]} L${b[0]} ${b[1]}` : `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`);
  const [bx, by] = pts[n - 1], open = all || gv();
  return (
    <section className="mb-5 border-4 border-white shadow-[6px_6px_0_#000]" data-zone={z.id} data-zone-done={done}>
      <h2 className="flex items-center gap-2 px-3 py-2 bg-indigo-950 border-b-4 border-white"><span className="flex-1 min-w-0"><span className="font-pixel text-2xl text-yellow-300 leading-none block">{z.name}{win ? ' 👑' : ''}</span><span className="text-[14px] text-slate-200 leading-tight block font-normal" lang="en">{z.sub}</span></span>
        <span className={`font-pixel text-xl leading-none px-2 py-1 border-2 ${all ? 'bg-yellow-300 text-black border-black' : 'text-white border-slate-400'}`}>{done}/{z.lessons.length} bài</span></h2>
      <div ref={box} className="relative overflow-hidden pixelated" style={{ height: rows * RH + 58, backgroundImage: `url(${BGS[z.k] || BG_FIELD})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <svg className="absolute inset-0 pointer-events-none" width={W} height={rows * RH + 58} aria-hidden="true">{pts.slice(1).map((p, i) => <g key={i}><path d={seg(pts[i], p)} stroke="#2a1a0c" strokeWidth="14" strokeDasharray="14 8" fill="none" /><path d={seg(pts[i], p)} stroke={z.st[i].done ? '#ffd23f' : '#d8c49a'} strokeWidth="8" strokeDasharray="12 10" strokeDashoffset="-1" fill="none" /></g>)}</svg>
        {z.lessons.map((l, i) => <Node key={l.id} l={l} s={z.st[i]} x={pts[i][0]} y={pts[i][1]} w={Math.min(cw - 6, 170)} here={here === l.id} lit={lit.includes(l.id)} pet={pet} />)}
        {coBoss && <button type="button" disabled={!open} onClick={() => { Sound.play('click'); onBoss(z); }} data-boss-node={open ? 'open' : 'lock'} data-win={win ? 1 : 0} className="absolute flex flex-col items-center" style={{ left: bx - 75, top: by - 56, width: 150 }}
          aria-label={open ? `Đánh Boss ${z.name}` : `Boss ${z.name} đang khóa`}>
          <span className={`relative ${open && !win ? 'map-hop' : ''}`}><BossSprite b={bossOf(z.k)} size={0.95} lock={!open} />{!open && <span className="absolute inset-0 flex items-center justify-center text-4xl">🔒</span>}{win && <span className="absolute -top-4 left-1/2 -ml-4 text-3xl">👑</span>}</span>
          <span className={`font-pixel text-xl leading-none px-2 py-1 border-2 border-black ${open ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-100'}`}>{open ? (win ? 'ĐÁNH LẠI BOSS' : '⚔️ ĐÁNH BOSS') : 'BOSS UNIT'}</span>
          {!open && <span className="text-[13px] leading-tight text-center text-white bg-black/80 px-1 mt-0.5">{`Còn ${z.lessons.length - done} bài nữa là mở`}</span>}
        </button>}
      </div>
    </section>
  );
}

function App() {
  const j = useJuice(), [data, setData] = useState(null), [ver, setVer] = useState(0), [muted, setMuted] = useState(Sound.muted), [boss, setBoss] = useState(null), [lit, setLit] = useState([]);
  const who = rd('rq-who'), mine = who && who.lop ? (/^(\d)/.exec(who.lop) || [])[1] : null, me = gateWho();
  const [grade, setGrade] = useState(LOP);
  useEffect(() => { fetch('../lessons/index.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => setData(d.lessons)).catch(() => setData([])); Gate.sync(HERE || 'bai-40'); setBook('', {}, [], giveGift); }, []);
  useEffect(() => { const f = () => setVer(v => v + 1); ['rq-gate', 'focus', 'storage', 'pageshow'].forEach(e => addEventListener(e, f)); return () => ['rq-gate', 'focus', 'storage', 'pageshow'].forEach(e => removeEventListener(e, f)); }, []);
  const grades = data ? ['6', '7', '8', '9'].filter(g => data.some(l => khoi(l).includes(g))) : [];
  const hereL = data && data.find(l => l.id === HERE), g = mine && !gv() ? mine : grade || (hereL && !(mine && khoi(hereL).includes(mine)) ? String(hereL.grade) : mine || '7');
  const zones = useMemo(() => {
    if (!data) return []; const perfect = rd('rq-perfect') || [], m = {};
    data.filter(l => khoi(l).includes(g)).sort((a, b) => a.number - b.number).forEach(l => { const z = zoneOf(l), k = g + '|' + z.k; (m[k] = m[k] || { ...z, id: k, lessons: [], st: [] }).lessons.push(l); m[k].st.push(stateOf(l, perfect)); });
    const o = k => (k === 'R' ? 90 : k === 'T' ? 94 : k === 'X' ? 95 : Number(k)); return Object.keys(m).map(k => m[k]).sort((a, b) => o(a.k) - o(b.k));
  }, [data, g, ver]);
  const flat = [].concat(...zones.map(z => z.lessons.map((l, i) => ({ l, s: z.st[i] })))), done = flat.filter(x => x.s.done), stars = flat.reduce((a, x) => a + x.s.n, 0);
  const next = flat.find(x => !x.s.done), here = hereL && khoi(hereL).includes(g) ? HERE : next ? next.l.id : flat.length ? flat[flat.length - 1].l.id : '';
  const wins = (rd('rq-boss-v1') || {})[me.key] || {};
  /* Điểm vừa sáng kể từ lần xem bản đồ trước */
  useEffect(() => {
    if (!flat.length) return; const all = rd('rq-map-seen') || {}, seen = all[me.key], ids = done.map(x => x.l.id), fresh = seen ? ids.filter(i => !seen.includes(i)) : ids.filter(i => i === HERE);
    if (seen && !fresh.length) return; all[me.key] = Array.from(new Set([...(seen || []), ...ids])); wr('rq-map-seen', all);
    if (fresh.length) { setLit(fresh); setTimeout(() => { Sound.play('light'); const t = done.filter(x => fresh.includes(x.l.id)).map(x => x.l.number); floatText(`✨ BÀI ${t.join(', ')} ĐÃ SÁNG!`, { x: innerWidth / 2, y: innerHeight * 0.35 }, '#ffe066', 38); }, 500); }
  }, [flat.length, done.length, g]);  // eslint-disable-line react-hooks/exhaustive-deps
  const scrolled = useRef('');
  useEffect(() => { if (!zones.length || scrolled.current === g) return; scrolled.current = g; const el = document.querySelector('[data-here="1"]'); if (el) setTimeout(() => window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.pageYOffset - innerHeight / 2 + 40)), 150); }, [zones, g]);
  const close = useCallback(() => setBoss(null), []);
  const onWin = () => {
    const all = rd('rq-boss-v1') || {}, m = all[me.key] || (all[me.key] = {}), k = boss.z.id, first = !m[k]; m[k] = (m[k] || 0) + 1; wr('rq-boss-v1', all); setVer(v => v + 1);
    if (first) { Juice.addCoins(50); Juice.addCookies(3); setTimeout(() => floatText('+50 🪙  +3 🍪', { x: innerWidth / 2, y: innerHeight * 0.3 }, '#ffe066', 44), 500); }
  };
  const icon = 'font-pixel text-xl min-h-[44px] min-w-[44px] px-2 inline-flex items-center justify-center whitespace-nowrap bg-indigo-900 text-white shadow-[0_0_0_3px_#fff]';
  return (
    <div className="min-h-screen bg-[#07060f] text-slate-100 bg-dots">
      <header className="sticky top-0 z-40 flex flex-wrap items-center gap-2 px-3 py-2 bg-black border-b-4 border-white">
        <a href="../index.html" className={icon} aria-label="Về danh sách bài">◀<span className="hidden md:inline ml-1">Danh sách bài</span></a>
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto leading-none">🗺️ BẢN ĐỒ PHIÊU LƯU</h1>
        <BookButton Sound={Sound} /><JuiceHeader />
        <button type="button" className={icon} aria-pressed={muted} aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'} onClick={() => { Sound.setMuted(!muted); setMuted(!muted); if (muted) Sound.play('click'); }}>{muted ? '🔇' : '🔊'}</button>
      </header>
      <main className="mx-auto max-w-4xl p-2 sm:p-4">
        {(!mine || gv()) && grades.length > 0 && <div className="flex gap-2 mb-3 justify-center" role="group" aria-label="Chọn khối">{grades.map(x => <button key={x} type="button" aria-pressed={x === g} data-grade={x} onClick={() => { Sound.play('click'); setGrade(x); }} className={`font-pixel text-2xl min-h-[44px] px-4 border-4 border-black shadow-[0_0_0_3px_#fff] ${x === g ? 'bg-yellow-300 text-black' : 'bg-slate-800 text-white'}`}>Lớp {x}</button>)}</div>}
        {data && flat.length > 0 && <div className="mb-4 bg-slate-900 border-4 border-white p-3" data-total={`${done.length}/${flat.length}`}>
          <p className="text-[15px] text-slate-200">{me.label}</p>
          <p className="font-pixel text-2xl text-white leading-none">🏁 {done.length}/{flat.length} bài đã sáng · <span className="text-yellow-300">★ {stars}/{flat.length * 3}</span></p>
          <div className="h-4 border-2 border-white bg-black mt-2"><div className="h-full bg-yellow-300" style={{ width: 100 * stars / (flat.length * 3) + '%' }} /></div>
          <p className="text-[14px] text-slate-300 mt-2">3 sao = xem hết Intro (Truyện), chơi xong Game Bài Học, làm 1 dạng Luyện tập. Đủ 3 sao là điểm sáng; sáng hết các bài trong Unit thì Boss mở cửa.</p>
        </div>}
        {!data && <p className="font-pixel text-2xl text-center py-10">Đang mở bản đồ…</p>}
        {data && !flat.length && <p className="text-center py-10">{data.length ? 'Chưa có bài cho khối này.' : 'Không tải được danh sách bài. Kiểm tra mạng rồi tải lại trang.'}</p>}
        {zones.map(z => <Zone key={z.id} z={z} here={here} lit={lit} pet={j.pet} win={wins[z.id]} onBoss={x => setBoss({ z: x, first: !wins[x.id] })} />)}
      </main>
      {boss && <Boss zone={boss.z} bg={BGS[boss.z.k] || BG_FIELD} first={boss.first} onWin={onWin} onClose={close} />}
    </div>
  );
}
gv();
createRoot(document.getElementById('root')).render(<App />);
