/* 4 trạm Wish Clauses. Mỗi trạm 1 component riêng, xong thì gọi onDone() (thưởng +5 xu, 1 lần / học sinh / trạm). */
import React, { useEffect, useRef, useState } from 'react';
import { MACH, machText, SORT, TURN, BUGS } from './data.js';
import { shuffle, good, bad, Say, Again, Sparks, useNarrow } from '../../academy/kit.jsx';
import { Sound } from '../../sound.js';
import Hear from '../../Hear.jsx';
import BugFixer from '../../academy/BugFixer.jsx';

/* ---------- TRẠM 1: máy lắp ghép câu ước ---------- */
const IDS = ['S', 'W', 'P', 'H', 'V', 'C'], COL = { S: '#38bdf8', W: '#facc15', P: '#7dd3fc', H: '#fb7185', V: '#4ade80', C: '#94a3b8' };
const TIP = {
  S: ['S', 'Người đang ước. Nhìn chủ ngữ này để chọn wish hay wishes!'], W: ['wish / wishes', 'I / You / We / They → wish. He / She / It → wishes.'], P: ['S', 'Người hoặc vật trong điều ước. Có thể trùng với người ước, cũng có thể là it, you, they…'], C: ['…', 'Phần còn lại của câu: đồ vật, thời gian, cách làm.'],
  Wre: ['hope / hopes', 'Điều còn có thể xảy ra thì dùng hope, không dùng wish.'], 'Hre+': ['will', 'Có thể xảy ra thật nên không lùi thì: giữ nguyên will.'], 'Hre-': ['won’t', 'Phủ định: won’t + V nguyên mẫu.'], Vre: ['V nguyên mẫu', 'Sau will / won’t động từ giữ nguyên mẫu.'],
  'Hpr-': ['didn’t', 'Ước phủ định ở hiện tại: didn’t + V nguyên mẫu.'], 'Hfu+': ['would / could', 'will lùi 1 thì thành would. Ước cho chính mình thì dùng could, không dùng would.'], 'Hfu-': ['wouldn’t', 'Mong người khác đừng làm điều gì đó: wouldn’t + V nguyên mẫu.'], 'Hpa+': ['had', 'Nuối tiếc chuyện đã qua thì phải có had đứng trước V3.'], 'Hpa-': ['hadn’t', 'Chuyện đã xảy ra mà mình ước là không: hadn’t + V3/ed.'],
  'Vpr+': ['V2/ed', 'has lùi 1 thì thành had. Riêng to be thì dùng were, còn can thì thành could + V.'], 'Vpr-': ['V nguyên mẫu', 'Đã có didn’t thì động từ trở về nguyên mẫu.'], Vfu: ['V nguyên mẫu', 'Sau would / could động từ luôn giữ nguyên mẫu.'], Vpa: ['V3/ed', 'Sau had / hadn’t là V3/ed: studied, missed, done, gone.']
};
const TIME = [['re', 'Loại 1', 'Có thể'], ['pr', 'Loại 2', 'Hiện tại'], ['pa', 'Loại 3', 'Quá khứ'], ['fu', 'would', 'Mong đổi']];
function Station1({ imgs, onDone }) {
  const [tm, setTm] = useState('re'), [sg, setSg] = useState('+'), [tip, setTip] = useState(null), [seen, setSeen] = useState(['re+']), k = tm + sg, M = MACH[k], done = useRef(false), nar = useNarrow(), all = Object.keys(MACH).length;
  const change = (b, c) => { const n = b + c; if (n === k) return; setTm(b); setSg(c); setTip(null); Sound.play('slide'); setSeen(s => (s.includes(n) ? s : [...s, n])); };
  useEffect(() => { if (seen.length === all && !done.current) { done.current = true; setTimeout(onDone, 600); } }, [seen]);  // eslint-disable-line react-hooks/exhaustive-deps
  const n = M.b.length, per = nar ? 3 : n, hh = nar ? 84 : 112, sw = on => `font-pixel text-xl sm:text-2xl min-h-[48px] px-[7px] sm:px-4 border-4 ${on ? 'bg-yellow-300 text-amber-950 border-white' : 'bg-slate-800 text-white border-slate-500'}`, tk = tip === 'W' && tm === 're' ? 'Wre' : tip === 'H' ? 'H' + k : tip === 'V' ? (tm === 'pr' ? 'V' + k : 'V' + tm) : tip;
  return (
    <div data-station="1" data-machine={k}>
      <div className="flex flex-wrap gap-x-5 gap-y-2 justify-center">
        <div className="flex gap-1" role="group" aria-label="Loại điều ước">{TIME.map(([a, g, t]) => <button key={a} type="button" aria-label={`${g}: ${t}`} aria-pressed={tm === a} data-time={a} className={sw(tm === a)} onClick={() => change(a, sg)}><span className="block text-base sm:text-lg leading-none opacity-80">{g}</span><span className="whitespace-nowrap leading-none">{t}</span></button>)}</div>
        <div className="flex gap-1" role="group" aria-label="Dạng câu">{[['+', 'Khẳng định'], ['-', 'Phủ định']].map(([a, t]) => <button key={a} type="button" aria-pressed={sg === a} data-sign={a} className={sw(sg === a)} onClick={() => change(tm, a)}>({a === '-' ? '–' : a}) {t}</button>)}</div>
      </div>
      <div className="mt-4 border-4 border-white bg-slate-950 p-2 sm:p-3 shadow-[6px_6px_0_#000]">
        <div className="relative" style={{ height: nar ? 168 : 112 }}>{IDS.map(id => { const p = M.b.findIndex(b => b[0] === id), on = p >= 0, B = on ? M.b[p] : ['H', '', ''], w = 100 / per, q = on ? p : 3;
          return <button key={id} type="button" tabIndex={on ? 0 : -1} aria-hidden={!on} data-block={id} data-on={on ? 1 : 0} onClick={() => { if (!on) return; setTip(id); Sound.play('pop'); }} className="absolute p-[3px]" style={{ width: w + '%', left: (q % per) * w + '%', top: Math.floor(q / per) * hh, height: hh, transition: 'left .5s cubic-bezier(.3,1.4,.5,1), top .45s ease, width .4s, opacity .25s, transform .4s', opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(-40px)', pointerEvents: on ? 'auto' : 'none' }}>
            <span className={`h-full border-4 flex flex-col items-center justify-center text-center leading-none overflow-hidden ${tip === id ? 'border-white' : 'border-black'}`} style={{ background: COL[id], color: '#0b1020', boxShadow: 'inset -4px -4px 0 rgba(0,0,0,.28), inset 4px 4px 0 rgba(255,255,255,.35)' }}><span className="font-pixel" style={{ fontSize: nar ? 17 : 22 }}>{B[1]}</span><span className="font-bold mt-1 whitespace-nowrap" lang="en" style={{ fontSize: nar ? 17 : 20 }}>{B[2]}</span></span></button>; })}</div>
        <p className="text-[13px] text-slate-300 text-center mt-2">Bấm vào từng khối màu để xem Leo giải thích.</p>
      </div>
      <div className="mt-3 border-4 border-slate-900 bg-[#fff4d6] p-3 text-slate-900 text-center" data-example><div className="flex items-center justify-center gap-3"><p className="text-[20px] sm:text-[24px] font-bold leading-snug" lang="en">{machText(M)}</p><Hear text={machText(M)} /></div><p className="text-[16px] text-slate-700">{M.vi}</p>
        <div className="flex items-center justify-center gap-3 mt-1"><p className="text-[17px]">{tm === 're' ? 'First Conditional' : 'Thêm ví dụ'}: <b lang="en">{M.e2}</b></p><Hear text={M.e2} /></div></div>
      <Say imgs={imgs} pose={tip ? 0 : 2}>{tip ? <><b>{TIP[tk][0]}</b>: {TIP[tk][1]}</> : `Gạt 2 công tắc để ghép đủ ${all} câu ước nhé! Đã ghép ${seen.length}/${all}.`}</Say>
      <p className="text-center font-pixel text-xl text-yellow-300 mt-3" data-seen={seen.length}>🪄 {seen.length}/{all} CÔNG THỨC</p>
    </div>
  );
}

/* ---------- TRẠM 2: điều ước này ở thời nào? ---------- */
const BK = [['re', '🍀', 'Loại 1', 'Có thể', 'hope + will', 'bg-emerald-800'], ['pr', '🌞', 'Loại 2', 'Hiện tại', 'V2/ed, were', 'bg-sky-800'], ['pa', '⏪', 'Loại 3', 'Quá khứ', 'had + V3', 'bg-amber-800'], ['fu', '🚀', 'Mong', 'Thay đổi', 'would / could', 'bg-violet-800']];
const HINT = { re: 'maybe, might là chuyện còn có thể xảy ra.', pr: 'đây là sự thật bây giờ, không có dấu hiệu quá khứ hay sắp tới.', pa: 'tìm từ chỉ chuyện đã qua trong câu nhé.', fu: 'câu này nói chuyện chưa tới.' };
function Station2({ imgs, onDone }) {
  const [list, setList] = useState(() => shuffle(SORT)), [i, setI] = useState(0), [st, setSt] = useState(null), [pick, setPick] = useState(''), [shake, setShake] = useState(0), [bas, setBas] = useState({ re: [], pr: [], pa: [], fu: [] }), T = useRef(null), V = list[i], over = i >= list.length;
  useEffect(() => () => { clearTimeout(T.current); Sound.stopVoice(); }, []);
  const put = r => { if (st === 'ok' || over) return; if (V.r[r]) { good(); Sound.say('leo', V.r[r], 350); setSt('ok'); setPick(r); setBas(b => ({ ...b, [r]: [...b[r], V.s] })); } else { bad(); setSt('bad'); setShake(s => s + 1); } };
  const next = () => { setSt(null); Sound.stopVoice(); if (i + 1 === list.length) onDone(); else Sound.play('swoosh'); setI(i + 1); };
  const P = useRef({}); P.current = { put, next, st };
  useEffect(() => { const k = e => { if (e.repeat || document.querySelector('[role=dialog]')) return; const n = '1234'.indexOf(e.key); if (n >= 0) P.current.put(BK[n][0]); else if (e.key === 'Enter' && P.current.st === 'ok' && e.target.tagName !== 'BUTTON') P.current.next(); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const again = () => { setList(shuffle(SORT)); setI(0); setSt(null); setBas({ re: [], pr: [], pa: [], fu: [] }); Sound.play('click'); };
  return (
    <div data-station="2" data-i={i}>
      <p className="text-center text-white text-[17px]">Sự thật thế này thì ước bằng giỏ nào? <span className="text-slate-300">(phím 1 2 3 4)</span></p>
      <div className="min-h-[150px] py-3 flex items-center justify-center">{over ? <p className="font-pixel text-4xl text-emerald-300" data-over>🎉 {SORT.length}/{SORT.length} ĐIỀU ƯỚC!</p> : <div key={i + '-' + shake} className={`relative border-4 border-white px-4 sm:px-8 py-3 text-center min-w-[210px] ${st === 'ok' ? 'bg-emerald-700' : 'bg-indigo-900'} ${shake && st === 'bad' ? 'animate-[shake_.35s]' : 'hv-drop'}`} data-verb={V.s}><p className="text-[13px] text-slate-200 leading-none mb-1">Sự thật</p><p className={`${st === 'ok' ? 'text-[17px]' : 'text-[22px] sm:text-[27px]'} font-bold leading-tight text-white`} lang="en">{V.s}</p>{st === 'ok' && <p className="mt-2 text-[20px] sm:text-[25px] font-bold leading-tight text-yellow-300" lang="en" data-wish>⭐ {V.r[pick]}</p>}{st === 'ok' && <Sparks />}</div>}</div>
      {st === 'ok' && <div className="text-center mb-3 flex items-center justify-center gap-4"><Hear text={V.r[pick]} /><button type="button" data-next-sort onClick={next} className="font-pixel text-2xl min-h-[48px] px-5 bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]">{i + 1 === list.length ? 'Xong ▶' : 'Câu tiếp ▶'}</button></div>}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">{BK.map(([r, ic, g, n, f, c]) => <button key={r} type="button" disabled={over || st === 'ok'} onClick={() => put(r)} data-basket={r} data-ok={!over && V.r[r] ? 1 : 0} className={`border-4 border-white p-2 sm:p-3 min-h-[120px] sm:min-h-[180px] flex flex-col text-left ${c} shadow-[5px_5px_0_#000]`}><span className="font-pixel text-2xl sm:text-4xl text-white leading-none"><span className="block text-lg sm:text-2xl text-slate-200">{ic} {g}</span><span className="whitespace-nowrap">{n}</span><span className="block text-lg sm:text-2xl text-yellow-300 mt-1">{f}</span></span><span className="flex flex-col gap-1 mt-2 w-full">{bas[r].map(v => <span key={v} className="bg-white text-slate-900 font-semibold text-[13px] sm:text-[16px] leading-tight px-1 sm:px-2 py-[2px] border-2 border-black" lang="en">{v}</span>)}</span></button>)}</div>
      <Say imgs={imgs} pose={st === 'ok' || over ? 1 : st === 'bad' ? 2 : 0} tone={st || (over ? 'ok' : '')}>{over ? 'Giỏi quá! Xem chuyện còn cơ hội không, rồi nhìn thời gian để lùi thì.' : st === 'ok' ? <>Đúng rồi! {V.why}</> : st === 'bad' ? <>Chưa đúng! Gợi ý: {HINT[Object.keys(V.r)[0]]}</> : 'Chuyện này còn có thể xảy ra, đang trái ý mình, đã qua hay cần thay đổi? Bấm giỏ nhé!'}</Say>
      {over && <div className="text-center mt-4"><Again onClick={again} /></div>}
    </div>
  );
}

/* ---------- TRẠM 3: từ sự thật sang câu wish ---------- */
function Turn({ q, i, onOk }) {
  const [opts] = useState(() => shuffle(q.o)), [ok, setOk] = useState(false), [bads, setBads] = useState([]), last = bads[bads.length - 1];
  const pick = o => { if (ok || bads.includes(o)) return; if (o === q.o[0]) { good(); Sound.say('leo', o, 350); setOk(true); onOk(); } else { bad(); setBads(b => [...b, o]); } };
  const Tag = ({ neg, children }) => <span className={`font-pixel text-xl leading-none px-2 py-1 border-2 border-slate-900 text-white ${neg ? 'bg-rose-600' : 'bg-emerald-700'}`}>{children}</span>;
  return (
    <div className={`border-4 p-3 bg-[#fff4d6] text-slate-900 ${ok ? 'border-emerald-400' : 'border-white'}`} data-turn={i} data-done={ok ? 1 : 0}>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1"><span className="font-pixel text-2xl text-indigo-800">{ok ? '✅' : '🪄'} {i + 1}.</span><span className="text-[20px] sm:text-[23px] font-bold" lang="en">{q.f}</span><Tag neg={q.p}>{q.p ? '– Phủ định' : '+ Khẳng định'}</Tag></p>
      <p className="text-[15px] text-slate-700">{q.vi}</p>
      <div className="grid gap-2 mt-2">{opts.map(o => { const y = ok && o === q.o[0], n = bads.includes(o); if (ok && !y) return null; return <button key={o} type="button" lang="en" disabled={ok || n} onClick={() => pick(o)} data-pick data-ok={o === q.o[0] ? 1 : 0} className={`min-h-[48px] px-3 py-1 border-4 font-bold text-left text-[17px] sm:text-[19px] ${y ? 'bg-emerald-600 text-white border-emerald-900 hv-drop' : n ? 'bg-rose-200 text-rose-900 border-rose-700 line-through animate-[shake_.35s]' : 'bg-white border-slate-900 hover:bg-amber-200'}`}>{y ? '⭐ ' : ''}{o}</button>; })}</div>
      {(ok || last) && <div className="mt-2 flex items-center gap-2">{ok && <Hear text={q.o[0]} />}<p className={`text-[16px] font-semibold leading-snug ${ok ? 'text-emerald-800' : 'text-rose-800'}`} role="status">🐱 {ok ? <>Sự thật {q.p ? 'phủ định → ước khẳng định' : 'khẳng định → ước phủ định'}: {q.why}</> : q.no[q.o.indexOf(last) - 1]}</p></div>}
    </div>
  );
}
function Station3({ imgs, onDone }) {
  const [n, setN] = useState(0), [r, setR] = useState(0), all = TURN.length;
  useEffect(() => () => Sound.stopVoice(), []);
  const okd = () => setN(x => { if (x + 1 === all) setTimeout(onDone, 500); return x + 1; });
  return (
    <div data-station="3"><p className="text-white text-[17px] mb-3 text-center">Đổi sự thật thành <b className="text-yellow-300">điều ước ngược lại</b>!</p><div key={r} className="grid gap-3">{TURN.map((q, i) => <Turn key={i} q={q} i={i} onOk={okd} />)}</div>
      <Say imgs={imgs} pose={n === all ? 1 : 0} tone={n === all ? 'ok' : ''}>{n === all ? 'Phép thuật đảo ngược thành công! Có thành không, không thành có.' : `Sự thật “không” thì ước “có”, sự thật “có” thì ước “không”. Đã đổi ${n}/${all}.`}</Say>{n === all && <div className="text-center mt-4"><Again onClick={() => { Sound.stopVoice(); setN(0); setR(r + 1); Sound.play('click'); }} /></div>}</div>
  );
}

/* ---------- TRẠM 4: bắt lỗi kinh điển ---------- */
const Station4 = p => <BugFixer {...p} bugs={BUGS} ready="Đèn thần đã sẵn sàng!" done="Năm lỗi này hay gặp trong bài kiểm tra lắm. Nhớ rồi thì khỏi phải ước đậu!" />;
export const STATIONS = [[Station1, '🪄', 'Máy ghép câu'], [Station2, '🧺', 'Phân loại'], [Station3, '🔄', 'Đổi sang wish'], [Station4, '🐞', 'Bắt lỗi']];
