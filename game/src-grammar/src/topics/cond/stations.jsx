/* 4 trạm Câu Điều Kiện. Mỗi trạm 1 component riêng, xong thì gọi onDone() (thưởng +5 xu, 1 lần / học sinh / trạm). */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MACH, machText, SORT, PAIRS, BUGS } from './data.js';
import { shuffle, good, bad, Say, Again, Sparks, useNarrow } from '../../academy/kit.jsx';
import { Sound } from '../../sound.js';
import Hear from '../../Hear.jsx';

/* ---------- TRẠM 1: máy lắp ghép mệnh đề If ---------- */
const IDS = ['If', 'S1', 'V1', 'CM', 'S2', 'M', 'V', 'C'], SIZE = { If: 1, S1: 0.85, V1: 1.75, CM: 0.55, S2: 0.85, M: 1.35, V: 1.25, C: 1.6 };
const COL = { If: '#facc15', S1: '#38bdf8', V1: '#34d399', CM: '#ef4444', S2: '#38bdf8', M: '#fb7185', V: '#a5b4fc', C: '#cbd5e1' };
const LAB = { 1: { If: 'If', S1: 'S', V1: 'V(s/es)', S2: 'S', M: 'will', V: 'V ng.mẫu', C: '…' }, 2: { If: 'If', S1: 'S', V1: 'V2/ed, were', S2: 'S', M: 'would', V: 'V ng.mẫu', C: '…' } };
const TIP = {
  If: ['If', 'If = nếu. Nó mở đầu vế ĐIỀU KIỆN, đứng trước hay đứng sau câu đều được.'], S1: ['S', 'S là chủ ngữ của vế If.'], S2: ['S', 'S là chủ ngữ của vế kết quả. Hai vế có thể khác chủ ngữ.'],
  V11: ['V(s/es)', 'Loại 1: vế If dùng hiện tại đơn, nên it → rains. Tuyệt đối không có will ở đây!'], V12: ['V2/ed', 'Loại 2: vế If dùng V2/ed. To be luôn là were, kể cả với I, he, she, it.'],
  CM: ['Dấu phẩy', 'If đứng trước thì có dấu phẩy ngăn 2 vế. Chuyển If ra sau là dấu phẩy biến mất!'],
  M1: ['will / can / may', 'Loại 1: vế kết quả dùng will, can hoặc may.'], M2: ['would / could', 'Loại 2: vế kết quả dùng would hoặc could.'], V: ['V nguyên mẫu', 'Sau will / would luôn là động từ nguyên mẫu, không -s, không -ed.'], C: ['…', 'Phần còn lại của câu: nơi chốn, đồ vật, cách thức.']
};
export function Station1({ imgs, onDone }) {
  const [ty, setTy] = useState(1), [od, setOd] = useState('f'), [tip, setTip] = useState(null), [seen, setSeen] = useState(['1f']), k = ty + od, M = MACH[k], done = useRef(false), nar = useNarrow();
  const change = (a, b) => { if (a === ty && b === od) return; setTy(a); setOd(b); setTip(null); Sound.play(b === od ? 'zap' : 'slide'); setSeen(s => (s.includes(a + b) ? s : [...s, a + b])); };
  useEffect(() => { if (seen.length === 4 && !done.current) { done.current = true; setTimeout(onDone, 600); } }, [seen]);  // eslint-disable-line react-hooks/exhaustive-deps
  /* vị trí từng khối: vế If và vế kết quả đổi chỗ; máy tính 1 hàng, điện thoại mỗi vế 1 hàng */
  const A = od === 'f' ? ['If', 'S1', 'V1', 'CM'] : ['If', 'S1', 'V1'], B = ['S2', 'M', 'V', 'C'], rows = nar ? (od === 'f' ? [A, B] : [B, A]) : [od === 'f' ? [...A, ...B] : [...B, ...A]], hh = nar ? 84 : 112, pos = {};
  const full = Math.max(...rows.map(r => r.reduce((a, x) => a + SIZE[x], 0))); rows.forEach((r, i) => { let x = 0; r.forEach(id => { pos[id] = { x: 100 * x / full, w: 100 * SIZE[id] / full, y: i * hh }; x += SIZE[id]; }); });
  if (!pos.CM) { const L = pos.C; pos.CM = { x: L.x + L.w - 1, w: 2, y: L.y, off: true }; }
  const sw = on => `font-pixel text-2xl min-h-[48px] px-3 sm:px-4 border-4 ${on ? 'bg-yellow-300 text-amber-950 border-white' : 'bg-slate-800 text-white border-slate-500'}`, tk = tip === 'V1' || tip === 'M' ? tip + ty : tip;
  return (
    <div data-station="1" data-machine={k}>
      <div className="flex flex-wrap gap-x-6 gap-y-2 justify-center">
        <div className="flex gap-1" role="group" aria-label="Loại câu điều kiện">{[[1, 'Loại 1'], [2, 'Loại 2']].map(([a, t]) => <button key={a} type="button" aria-pressed={ty === a} data-type={a} className={sw(ty === a)} onClick={() => change(a, od)}>{t}</button>)}</div>
        <div className="flex gap-1" role="group" aria-label="Vị trí của If">{[['f', 'If đứng trước'], ['l', 'If đứng sau']].map(([a, t]) => <button key={a} type="button" aria-pressed={od === a} data-order={a} className={sw(od === a)} onClick={() => change(ty, a)}>{t}</button>)}</div>
      </div>
      <div className="mt-4 border-4 border-white bg-slate-950 p-2 sm:p-3 shadow-[6px_6px_0_#000]">
        <div className="relative" style={{ height: hh * (nar ? 2 : 1) }}>{IDS.map(id => { const p = pos[id], comma = id === 'CM', txt = comma ? ',' : M.b[id];
          return <button key={id} type="button" tabIndex={p.off ? -1 : 0} aria-hidden={p.off ? true : undefined} data-block={id} data-on={p.off ? 0 : 1} onClick={() => { if (p.off) return; setTip(id); Sound.play('pop'); }} aria-label={comma ? 'Dấu phẩy' : undefined}
            className="absolute p-[2px] sm:p-[3px]" style={{ left: p.x + '%', width: p.w + '%', top: p.y, height: hh, opacity: p.off ? 0 : 1, transform: p.off ? 'scale(.1)' : 'none', pointerEvents: p.off ? 'none' : 'auto', transition: 'left .5s cubic-bezier(.3,1.35,.5,1), top .5s ease, width .35s, opacity .25s, transform .25s' }}>
            <span className={`h-full border-4 flex flex-col items-center justify-center text-center leading-none overflow-hidden ${tip === id ? 'border-white' : 'border-black'}`} style={{ background: COL[id], color: '#0b1020', boxShadow: 'inset -4px -4px 0 rgba(0,0,0,.28), inset 4px 4px 0 rgba(255,255,255,.35)' }}>
              {comma ? <b className="text-white" style={{ fontSize: nar ? 34 : 44, lineHeight: 0.6, marginTop: -14 }}>,</b> : <><span className="font-pixel" style={{ fontSize: nar ? 16 : 'clamp(15px,1.9vw,21px)' }}>{LAB[ty][id]}</span><span className="font-bold mt-1 whitespace-nowrap" lang="en" style={{ fontSize: nar ? (txt.length > 7 ? 15 : 17) : 'clamp(15px,1.9vw,20px)' }}>{txt}</span></>}</span></button>; })}</div>
        <p className="text-[13px] text-slate-300 text-center mt-2">Bấm vào từng khối màu để xem Leo giải thích.</p>
      </div>
      <div className="mt-3 border-4 border-slate-900 bg-[#fff4d6] p-3 text-slate-900 text-center" data-example><div className="flex items-center justify-center gap-3"><p className="text-[20px] sm:text-[24px] font-bold leading-snug" lang="en">{machText(k)}</p><Hear text={machText(k)} /></div><p className="text-[16px] text-slate-700">{M.vi}</p><div className="flex items-center justify-center gap-3 mt-1"><p className="text-[17px]">Thêm ví dụ: <b lang="en">{M.e2}</b></p><Hear text={M.e2} /></div></div>
      <Say imgs={imgs} pose={tip ? 0 : 2}>{tip ? <><b>{TIP[tk][0]}</b>: {TIP[tk][1]}</> : `Gạt 2 công tắc để chạy đủ 4 mạch nhé! Đã chạy ${seen.length}/4.`}</Say>
      <p className="text-center font-pixel text-xl text-yellow-300 mt-3" data-seen={seen.length}>⚡ {seen.length}/4 MẠCH</p>
    </div>
  );
}

/* ---------- TRẠM 2: phân loại tình huống ---------- */
export function Station2({ imgs, onDone }) {
  const [list, setList] = useState(() => shuffle(SORT)), [i, setI] = useState(0), [st, setSt] = useState(null), [shake, setShake] = useState(0), [bas, setBas] = useState({ 1: [], 2: [] }), T = useRef(null), V = list[i], over = i >= list.length;
  useEffect(() => () => { clearTimeout(T.current); Sound.stopVoice(); }, []);
  const next = () => { clearTimeout(T.current); setSt(null); if (i + 1 === list.length) onDone(); setI(i + 1); };
  const put = r => { if (st === 'ok' || over) return; if (r === V[1]) { good(); const ms = Sound.say('leo', V[0], 350); setSt('ok'); setBas(b => ({ ...b, [r]: [...b[r], V] })); T.current = setTimeout(() => N.current(), Math.max(3200, ms + 1000)); } else { bad(); setSt('bad'); setShake(s => s + 1); } };
  const N = useRef(next), P = useRef(put); N.current = next; P.current = put;
  useEffect(() => { const k = e => { if (e.repeat || document.querySelector('[role=dialog]')) return; if (e.key === 'ArrowLeft') P.current(1); if (e.key === 'ArrowRight') P.current(2); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const again = () => { setList(shuffle(SORT)); setI(0); setSt(null); setBas({ 1: [], 2: [] }); Sound.play('click'); };
  return (
    <div data-station="2" data-i={i}>
      <p className="text-center text-white text-[17px]">Tình huống này có thể xảy ra hay chỉ là giả định? <span className="text-slate-300">(phím ← →)</span></p>
      <div className="min-h-[128px] flex items-center justify-center py-3">{over ? <p className="font-pixel text-4xl text-emerald-300" data-over>🎉 {list.length}/{list.length} TÌNH HUỐNG!</p> : <div key={i + '-' + shake} className={`relative border-4 border-white px-4 py-3 max-w-2xl flex items-center gap-3 ${st === 'ok' ? 'bg-emerald-700' : 'bg-indigo-900'} ${shake && st === 'bad' ? 'animate-[shake_.35s]' : 'hv-drop'}`} data-verb={V[0]}><p className="text-[20px] sm:text-[25px] font-bold leading-snug text-white flex-1" lang="en">{V[0]}</p><Hear text={V[0]} />{st === 'ok' && <Sparks />}</div>}</div>
      <div className="grid grid-cols-2 gap-3">{[[1, 'Loại 1', 'Có thể xảy ra', 'bg-emerald-800'], [2, 'Loại 2', 'Giả định', 'bg-violet-800']].map(([r, t, n, c]) => <button key={t} type="button" disabled={over || st === 'ok'} onClick={() => put(r)} data-basket={r} className={`border-4 border-white p-2 sm:p-3 min-h-[170px] flex flex-col text-left ${c} shadow-[5px_5px_0_#000]`}><span className="font-pixel text-2xl sm:text-3xl text-white leading-none">🧺 {t}<span className="block text-yellow-300">{n}</span></span><span className="flex flex-col gap-1 mt-2">{bas[r].map(v => <span key={v[0]} className="bg-white text-slate-900 font-semibold text-[13px] sm:text-[15px] leading-tight px-2 py-1 border-2 border-black" lang="en">{v[0]}</span>)}</span></button>)}</div>
      <Say imgs={imgs} pose={st === 'ok' || over ? 1 : st === 'bad' ? 2 : 0} tone={st || (over ? 'ok' : '')}>{over ? 'Phân loại xong hết! Thấy will là Loại 1, thấy would là Loại 2.' : st === 'ok' ? <>Đúng rồi! {V[2]}</> : st === 'bad' ? <>Chưa đúng! Gợi ý: {V[1] === 1 ? 'nhìn chữ will, đây là chuyện có thể xảy ra thật.' : 'nhìn chữ would, chuyện này làm sao có thật được!'}</> : 'Đọc câu rồi bấm vào giỏ em chọn nhé!'}</Say>
      {st === 'ok' && !over && <div className="text-center mt-4"><Again onClick={next}>Câu tiếp ▶</Again></div>}{over && <div className="text-center mt-4"><Again onClick={again} /></div>}
    </div>
  );
}

/* ---------- TRẠM 3: nối 2 vế câu như nối dây điện ---------- */
const WIRE = ['#facc15', '#38bdf8', '#fb7185', '#4ade80'];
export function Station3({ imgs, onDone }) {
  const deal = () => ({ L: shuffle([0, 1, 2, 3]), R: shuffle([0, 1, 2, 3]) }), [D, setD] = useState(deal), [sel, setSel] = useState(null), [ok, setOk] = useState([]), [no, setNo] = useState(null), [msg, setMsg] = useState(null), box = useRef(null), at = useRef({}), [lines, setLines] = useState([]), n = ok.length;
  useEffect(() => () => Sound.stopVoice(), []);
  const tap = (side, id) => {
    if (ok.includes(id)) return; setNo(null); if (!sel || sel.side === side) { setSel(sel && sel.id === id ? null : { side, id }); Sound.play('pop'); return; }
    const l = side === 'L' ? id : sel.id, r = side === 'R' ? id : sel.id; setSel(null);
    if (l === r) { Sound.play('zap'); setTimeout(() => good(), 160); Sound.say('leo', PAIRS[l][0] + ' ' + PAIRS[l][1], 560); const o = [...ok, l]; setOk(o); setMsg({ id: l }); if (o.length === 4) setTimeout(onDone, 700); }
    else { bad(); requestAnimationFrame(() => setNo([l, r])); setMsg({ bad: PAIRS[l][2] !== PAIRS[r][2] ? 'Hai đầu dây khác loại nên chập mạch! Vế If hiện tại đi với will, vế If có V2 / were đi với would.' : 'Đúng loại rồi, nhưng ghép lại nghe chưa hợp nghĩa. Thử đầu dây khác nhé!' }); }
  };
  const measure = () => { const b = box.current && box.current.getBoundingClientRect(); if (!b) return; setLines(ok.map(id => { const a = at.current['L' + id].getBoundingClientRect(), c = at.current['R' + id].getBoundingClientRect(); return { id, x1: a.right - b.left, y1: a.top + a.height / 2 - b.top, x2: c.left - b.left, y2: c.top + c.height / 2 - b.top }; })); };
  useLayoutEffect(measure, [ok, D]);
  useEffect(() => { addEventListener('resize', measure); return () => removeEventListener('resize', measure); });
  const cell = (side, id) => { const d = ok.indexOf(id), s = sel && sel.side === side && sel.id === id, w = no && no[side === 'L' ? 0 : 1] === id;
    return <button key={side + id} ref={e => { at.current[side + id] = e; }} type="button" lang="en" disabled={d >= 0} aria-pressed={!!s} onClick={() => tap(side, id)} data-end={side} data-id={id} className={`relative w-full min-h-[76px] border-4 px-2 sm:px-4 py-2 text-left text-[16px] sm:text-[20px] font-bold leading-tight ${d >= 0 ? 'bg-emerald-800 text-white' : s ? 'bg-yellow-300 text-amber-950 border-white' : 'bg-indigo-900 text-white border-slate-300 hover:border-yellow-300'} ${w ? 'animate-[shake_.35s] !border-rose-500' : ''}`} style={d >= 0 ? { borderColor: WIRE[d] } : undefined}>{d >= 0 && <span className="font-pixel mr-1" style={{ color: WIRE[d] }}>{'①②③④'[d]}</span>}{PAIRS[id][side === 'L' ? 0 : 1]}</button>; };
  return (
    <div data-station="3">
      <p className="text-center text-white text-[17px] mb-3">Bấm 1 vế <b className="text-yellow-300">If</b> rồi bấm vế <b className="text-yellow-300">Kết quả</b> để nối mạch điện.</p>
      <div ref={box} className="relative grid gap-x-9 sm:gap-x-24" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)' }}>
        <div className="space-y-3"><p className="font-pixel text-2xl leading-none text-sky-200">🔌 VẾ IF</p>{D.L.map(id => cell('L', id))}</div><div className="space-y-3"><p className="font-pixel text-2xl leading-none text-sky-200">💡 KẾT QUẢ</p>{D.R.map(id => cell('R', id))}</div>
        <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">{lines.map((l, i) => { const m = Math.round(l.x1 + (l.x2 - l.x1) * (0.23 + 0.18 * i)), d = `M${l.x1} ${l.y1}H${m}V${l.y2}H${l.x2}`; return <g key={l.id} data-wire={l.id}><path d={d} fill="none" stroke="#000" strokeWidth="8" /><path d={d} fill="none" stroke={WIRE[i]} strokeWidth="4" /><rect x={l.x1 - 3} y={l.y1 - 6} width="9" height="12" fill={WIRE[i]} stroke="#000" strokeWidth="2" /><rect x={l.x2 - 6} y={l.y2 - 6} width="9" height="12" fill={WIRE[i]} stroke="#000" strokeWidth="2" /></g>; })}</svg>
      </div>
      <Say imgs={imgs} pose={n === 4 || (msg && !msg.bad) ? 1 : msg ? 2 : 0} tone={msg ? (msg.bad ? 'bad' : 'ok') : ''}>{msg && msg.bad ? msg.bad : msg ? <><b lang="en">{PAIRS[msg.id][0]} {PAIRS[msg.id][1]}</b><br />{PAIRS[msg.id][3]}{n === 4 ? ' Cả 4 dây đã sáng đèn!' : ` Còn ${4 - n} dây nữa.`}</> : 'Đọc kỹ động từ ở hai vế, chúng phải cùng loại nhé!'}</Say>
      {msg && !msg.bad && <div className="flex justify-center items-center gap-2 mt-3"><Hear text={PAIRS[msg.id][0] + ' ' + PAIRS[msg.id][1]} /><span className="text-slate-200 text-[15px]">Nghe lại câu vừa nối</span></div>}
      {n === 4 && <div className="text-center mt-4"><Again onClick={() => { Sound.stopVoice(); setD(deal()); setOk([]); setSel(null); setMsg(null); setNo(null); Sound.play('click'); }} /></div>}
    </div>
  );
}

/* ---------- TRẠM 4: bắt lỗi kinh điển ---------- */
function Bug({ b, i, onOk }) {
  const [ws, setWs] = useState(b.s), [step, setStep] = useState(0), [found, setFound] = useState(-1), [green, setGreen] = useState([]), [no, setNo] = useState(-1), [opts, setOpts] = useState([]), [bads, setBads] = useState([]), [msg, setMsg] = useState(null), fixed = step >= b.fix.length, F = b.fix[step] || {};
  const word = k => { if (found >= 0 || fixed) return; if (F[k]) { setFound(k); setNo(-1); setMsg(null); setBads([]); setOpts(shuffle(F[k].opts)); Sound.play('clue'); } else { setNo(-1); requestAnimationFrame(() => setNo(k)); bad(); setMsg({ t: b.tip }); } };
  const fix = o => { const X = F[found]; if (o !== X.opts[0]) { bad(); setBads(x => [...x, o]); setMsg({ t: 'Chưa đúng dạng! ' + b.tip }); return; } const w2 = ws.map((w, k) => (k === found ? o : w)); good(); setWs(w2); setGreen(g => [...g, found]); setFound(-1); setStep(step + 1); setMsg({ t: X.why, ok: 1 }); if (step + 1 >= b.fix.length) { Sound.say('leo', w2.join(' '), 350); onOk(); } };
  const cut = w => w.replace(/,$/, '');
  return (
    <div className={`border-4 p-3 bg-[#fff4d6] text-slate-900 ${fixed ? 'border-emerald-400' : 'border-white'}`} data-bug={i} data-fixed={fixed ? 1 : 0} data-step-now={step}>
      <p className="flex flex-wrap items-center gap-y-1" lang="en"><span className="font-pixel text-2xl mr-2 text-indigo-800">{fixed ? '✅' : '🐞'} {i + 1}.</span>{ws.map((w, k) => <button key={k} type="button" disabled={found >= 0 || fixed} onClick={() => word(k)} data-word={k} data-wrong={F[k] ? 1 : 0} className={`px-[5px] min-h-[44px] text-[20px] sm:text-[23px] font-bold border-2 ${k === found ? 'bg-rose-600 text-white border-rose-900 line-through' : green.includes(k) ? 'bg-emerald-600 text-white border-emerald-900' : no === k ? 'border-rose-500 animate-[shake_.35s]' : 'border-transparent'} ${found >= 0 || fixed ? '' : 'hover:border-slate-900 hover:bg-amber-200'}`}>{w}</button>)}</p>
      {b.fix.length > 1 && !fixed && <p className="text-[15px] text-slate-700">Câu này có {b.fix.length} chỗ sai · đã sửa {step}/{b.fix.length}</p>}
      {found >= 0 && <div className="mt-2"><p className="text-[16px]">🎯 Bắt được lỗi rồi! Sửa <b lang="en">{cut(ws[found])}</b> thành:</p><div className="flex flex-wrap gap-2 mt-1">{opts.map(o => <button key={o} type="button" lang="en" disabled={bads.includes(o)} onClick={() => fix(o)} data-fix data-ok={o === F[found].opts[0] ? 1 : 0} className={`min-h-[48px] px-5 border-4 border-slate-900 font-bold text-[18px] ${bads.includes(o) ? 'bg-rose-200 line-through' : 'bg-white hover:bg-amber-200'}`}>{cut(o)}</button>)}</div></div>}
      {msg && <div className="mt-2 flex items-center gap-2">{fixed && <Hear text={ws.join(' ')} />}<p className={`text-[16px] font-semibold leading-snug ${msg.ok ? 'text-emerald-800' : 'text-rose-800'}`} role="status">🐱 {msg.t}</p></div>}
    </div>
  );
}
export function Station4({ imgs, onDone }) {
  const [n, setN] = useState(0), [r, setR] = useState(0);
  useEffect(() => () => Sound.stopVoice(), []);
  const okd = () => setN(x => { if (x + 1 === BUGS.length) setTimeout(onDone, 500); return x + 1; });
  return (
    <div data-station="4"><p className="text-white text-[17px] mb-3 text-center">Máy in ra 4 câu bị lỗi. Bấm thẳng vào <b className="text-yellow-300">chỗ sai</b> để sửa!</p><div key={r} className="grid gap-3">{BUGS.map((b, i) => <Bug key={i} b={b} i={i} onOk={okd} />)}</div>
      <Say imgs={imgs} pose={n === 4 ? 1 : 2} tone={n === 4 ? 'ok' : ''}>{n === 4 ? 'Máy sạch bóng lỗi! Bốn lỗi này rất hay gặp trong bài kiểm tra, nhớ nhé.' : `Kính bảo hộ sẵn sàng! Đã sửa ${n}/4 câu.`}</Say>{n === 4 && <div className="text-center mt-4"><Again onClick={() => { Sound.stopVoice(); setN(0); setR(r + 1); Sound.play('click'); }} /></div>}</div>
  );
}
export const STATIONS = [[Station1, '⚙️', 'Máy lắp ghép'], [Station2, '🧺', 'Thật hay giả định'], [Station3, '🔌', 'Nối 2 vế'], [Station4, '🐞', 'Bắt lỗi']];
