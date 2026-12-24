/* 4 trạm so sánh. Mỗi trạm 1 component riêng, xong thì gọi onDone() (thưởng +5 xu, 1 lần / học sinh / trạm). */
import React, { useEffect, useRef, useState } from 'react';
import { MACH, MACH_NAME, machText, SORT, CTX, BUGS } from './data.js';
import { shuffle, good, bad, Say, Again, Sparks, useNarrow } from '../../academy/kit.jsx';
import { Sound } from '../../sound.js';
import Hear from '../../Hear.jsx';
import BugSteps from '../../academy/BugSteps.jsx';
import { TimeLine } from './timeline.jsx';

/* ---------- TRẠM 1: máy so sánh trực tiếp ---------- */
const IDS = ['S', 'H', 'T', 'V', 'C'], COL = { S: '#38bdf8', H: '#f59e0b', T: '#fb7185', V: '#4ade80', C: '#94a3b8' };
const TIP = {
  S: ['S', 'Chủ ngữ. Bên Cây Cầu phải nhìn chủ ngữ để chọn have hay has, bên Hộp Kín thì ngôi nào cũng như nhau.'],
  'V-box': ['V2/ed', 'Hộp Kín: động từ dùng V2/ed. Có didn’t rồi thì động từ trở về nguyên mẫu.'], 'V-br': ['V3/ed', 'Cây Cầu: sau have / has luôn là V3/ed.'],
  'H-box': ['didn’t', 'Phủ định của Quá khứ đơn, dùng cho mọi chủ ngữ.'], 'H-br': ['have / has', 'Trợ động từ bắc cầu tới hiện tại. He, She, It đi với has.'], C: ['…', 'Phần còn lại của câu, qua cổng nào cũng giữ nguyên.'],
  'T-box': ['Thời gian đã đóng', 'yesterday, last week, in 2018: nói rõ lúc nào trong quá khứ.'], 'T-br': ['Thời gian còn mở', 'since, already, yet: tính đến BÂY GIỜ.']
};
function Station1({ imgs, onDone }) {
  const [v, setV] = useState('a'), [md, setMd] = useState('box'), [tip, setTip] = useState(null), [seen, setSeen] = useState(['a-box']), k = v + '-' + md, X = MACH[k], done = useRef(false), nar = useNarrow(), all = Object.keys(MACH).length;
  const change = (a, m) => { const n = a + '-' + m; if (n === k) return; setV(a); setMd(m); setTip(null); Sound.play(m === md ? 'flip' : 'slide'); setSeen(s => (s.includes(n) ? s : [...s, n])); };
  useEffect(() => { if (seen.length === all && !done.current) { done.current = true; setTimeout(onDone, 600); } }, [seen]);  // eslint-disable-line react-hooks/exhaustive-deps
  const n = X.b.length, per = nar ? 3 : 5, rows = Math.ceil(5 / per), hh = nar ? 84 : 112, box = md === 'box', tk = tip && (TIP[tip] ? tip : tip + '-' + md);
  return (
    <div data-station="1" data-machine={k}>
      <div className="flex gap-1 justify-center" role="group" aria-label="Chọn câu">{Object.keys(MACH_NAME).map((a, i) => <button key={a} type="button" aria-pressed={v === a} data-verb-pick={a} onClick={() => change(a, md)} className={`font-pixel text-xl min-h-[44px] px-3 border-4 ${v === a ? 'bg-white text-slate-900 border-yellow-300' : 'bg-slate-800 text-white border-slate-500'}`}>Câu {i + 1}: <span lang="en">{MACH_NAME[a]}</span></button>)}</div>
      <div className="mt-3 grid grid-cols-2 border-4 border-white relative max-w-2xl mx-auto" role="group" aria-label="Nút gạt chọn cổng">{[['box', '📦 HỘP KÍN', 'yesterday · in 2018', 'bg-amber-700'], ['br', '🌉 CÂY CẦU', 'since · already · yet', 'bg-blue-700']].map(([m, t, s, c]) => <button key={m} type="button" aria-pressed={md === m} data-mode={m} onClick={() => change(v, m)} className={`min-h-[64px] px-1 leading-none ${md === m ? c + ' text-white' : 'bg-slate-900 text-slate-400'}`}><span className="font-pixel text-2xl sm:text-3xl block">{md === m ? '▶ ' : ''}{t}</span><span className="text-[13px] sm:text-[15px]" lang="en">{s}</span></button>)}</div>
      <div className="mt-3 border-4 border-white bg-slate-950 p-2 sm:p-3 shadow-[6px_6px_0_#000]">
        <div className="relative" style={{ height: rows * hh }}>{IDS.map(id => { const p = X.b.findIndex(b => b[0] === id), on = p >= 0, B = on ? X.b[p] : ['', '', ''], w = 100 / per, off = on && !nar ? (per - n) * w / 2 : 0;
          return <button key={id} type="button" data-block={id} data-on={on ? 1 : 0} tabIndex={on ? 0 : -1} aria-hidden={!on} disabled={!on} onClick={() => { setTip(id); Sound.play('pop'); }} className="absolute p-[3px]" style={{ width: w + '%', left: (on ? (p % per) * w + off : 40) + '%', top: on ? Math.floor(p / per) * hh : -10, height: hh, opacity: on ? 1 : 0, transform: on ? 'none' : 'scale(.4)', pointerEvents: on ? 'auto' : 'none', transition: 'left .5s cubic-bezier(.3,1.4,.5,1), top .45s ease, opacity .25s, transform .35s' }}>
            <span className={`h-full border-4 flex flex-col items-center justify-center text-center leading-none overflow-hidden ${tip === id ? 'border-white' : 'border-black'}`} style={{ background: COL[id], color: '#0b1020', boxShadow: 'inset -4px -4px 0 rgba(0,0,0,.28), inset 4px 4px 0 rgba(255,255,255,.35)' }}><span className="font-pixel" style={{ fontSize: nar ? 17 : 22 }}>{B[1]}</span><span className="font-bold mt-1 whitespace-nowrap" lang="en" style={{ fontSize: nar ? (B[2].length > 11 ? 13 : 15) : 20 }}>{B[2]}</span></span></button>; })}</div>
        <p className="text-[13px] text-slate-300 text-center mt-2">Bấm vào từng khối màu để xem Leo giải thích.</p>
      </div>
      <div className={`mt-3 border-4 border-slate-900 p-3 text-slate-900 grid sm:grid-cols-[1fr_240px] gap-3 items-center ${box ? 'bg-amber-200' : 'bg-sky-200'}`} data-example><div><div className="flex items-center gap-3"><Hear text={machText(X)} /><p className="text-[20px] sm:text-[23px] font-bold leading-snug" lang="en">{machText(X)}</p></div><p className="text-[16px] text-slate-700 mt-1">{X.vi}</p><p className="text-[16px] mt-1"><b>{box ? '📦' : '🌉'}</b> {X.why}</p></div><TimeLine mode={md} /></div>
      <Say imgs={imgs} pose={tip ? 0 : 2}>{tip ? <><b>{TIP[tk][0]}</b>: {TIP[tk][1]}</> : `Gạt nút đổi cổng cho cả 3 câu nhé! Đã so sánh ${seen.length}/${all}.`}</Say>
      <p className="text-center font-pixel text-xl text-yellow-300 mt-3" data-seen={seen.length}>⏳ {seen.length}/{all} MẪU CÂU</p>
    </div>
  );
}

/* ---------- TRẠM 2: phân loại dấu hiệu ---------- */
const BK = [['box', '📦', 'PAST SIMPLE', 'Hộp Kín', 'bg-amber-800'], ['br', '🌉', 'PRESENT PERFECT', 'Cây Cầu', 'bg-blue-800']];
function Station2({ imgs, onDone }) {
  const [list, setList] = useState(() => shuffle(SORT)), [i, setI] = useState(0), [st, setSt] = useState(null), [shake, setShake] = useState(0), [bas, setBas] = useState({ box: [], br: [] }), T = useRef(null), V = list[i], over = i >= list.length;
  useEffect(() => () => { clearTimeout(T.current); Sound.stopVoice(); }, []);
  const next = () => { clearTimeout(T.current); setSt(null); if (i + 1 === list.length) onDone(); setI(i + 1); };
  const put = r => { if (st === 'ok' || over) return; if (r === V[1]) { good(); Sound.say('leo', V[3], 350); setSt('ok'); setBas(b => ({ ...b, [r]: [...b[r], V] })); T.current = setTimeout(() => N.current(), 4200); } else { bad(); setSt('bad'); setShake(s => s + 1); } };
  const P = useRef(put), N = useRef(next); P.current = put; N.current = next; const S = useRef(st); S.current = st;
  useEffect(() => { const k = e => { if (e.repeat || document.querySelector('[role=dialog]')) return; if (e.key === 'ArrowLeft') P.current('box'); if (e.key === 'ArrowRight') P.current('br'); if (e.key === 'Enter' && S.current === 'ok' && e.target.tagName !== 'BUTTON') N.current(); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const again = () => { setList(shuffle(SORT)); setI(0); setSt(null); setBas({ box: [], br: [] }); Sound.play('click'); };
  return (
    <div data-station="2" data-i={i}>
      <p className="text-center text-white text-[17px]">Dấu hiệu này đi qua cổng nào? <span className="text-slate-300">(phím ← →)</span></p>
      <div className="min-h-[168px] py-2 flex flex-col items-center justify-center">{over ? <p className="font-pixel text-4xl text-emerald-300" data-over>🎉 {SORT.length}/{SORT.length} DẤU HIỆU!</p> : <><div key={i + '-' + shake} className={`relative border-4 border-white px-5 sm:px-8 py-3 text-center min-w-[210px] ${st === 'ok' ? 'bg-emerald-600' : 'bg-indigo-900'} ${shake && st === 'bad' ? 'animate-[shake_.35s]' : 'hv-drop'}`} data-verb={V[0]}><p className="font-pixel text-4xl sm:text-5xl leading-none text-white whitespace-nowrap" lang="en">{V[0]}</p>{st === 'ok' && <><p className="text-yellow-200 font-bold mt-1 text-[17px] sm:text-[19px]" lang="en">{V[3]}</p><Sparks /></>}</div><div className="h-[52px] mt-2">{st === 'ok' && <button type="button" onClick={next} data-sort-next className="font-pixel text-2xl min-h-[46px] px-5 bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]">Tiếp ▶</button>}</div></>}</div>
      <div className="grid grid-cols-2 gap-3">{BK.map(([r, ic, n, vi, c]) => <button key={r} type="button" disabled={over || st === 'ok'} onClick={() => put(r)} data-basket={r} className={`border-4 border-white p-2 sm:p-3 min-h-[180px] flex flex-col text-left ${c} shadow-[5px_5px_0_#000]`}><span className="font-pixel text-2xl sm:text-4xl text-white leading-none">{ic} <span lang="en">{n}</span><span className="block text-xl sm:text-2xl text-yellow-300 mt-1">{vi}</span></span><span className="flex flex-wrap gap-1 mt-2">{bas[r].map(v => <span key={v[0]} className="bg-white text-slate-900 font-bold text-[14px] sm:text-[16px] px-2 border-2 border-black" lang="en">{v[0]}</span>)}</span></button>)}</div>
      <Say imgs={imgs} pose={st === 'ok' || over ? 1 : st === 'bad' ? 2 : 0} tone={st || (over ? 'ok' : '')}>{over ? 'Phân loại xong hết! Thấy ago, last, in + năm thì đóng hộp; thấy since, already, yet, never thì bắc cầu.' : st === 'ok' ? <>Đúng rồi! {V[2]}</> : st === 'bad' ? <>Chưa đúng! {V[1] === 'box' ? 'Thời điểm này đã qua hẳn, có chạm tới bây giờ đâu.' : 'Từ này còn tính đến BÂY GIỜ đó.'}</> : 'Hỏi thầm: “Thời gian này còn chạm tới bây giờ không?” rồi bấm cổng nhé!'}</Say>
      {over && <div className="text-center mt-4"><Again onClick={again} /></div>}
    </div>
  );
}

/* ---------- TRẠM 3: chọn câu đúng ngữ cảnh ---------- */
function Ctx({ c, i, onOk }) {
  const [ok, setOk] = useState(false), [no, setNo] = useState(false);
  const pick = r => { if (ok) return; if (r === c.ok) { good(); Sound.say('leo', c[r], 350); setOk(true); onOk(); } else { bad(); setNo(true); } };
  return (
    <div className={`border-4 p-3 bg-[#fff4d6] text-slate-900 ${ok ? 'border-emerald-400' : 'border-white'}`} data-ctx={i} data-done={ok ? 1 : 0}>
      <p className="text-[17px] sm:text-[19px] leading-snug"><span className="font-pixel text-2xl mr-1 text-indigo-800">{ok ? '✅' : c.ic} {i + 1}.</span> {c.ctx}</p>
      <div className="grid sm:grid-cols-2 gap-2 mt-2">{['box', 'br'].map(r => { const g = ok && r === c.ok, b = no && r !== c.ok; return <button key={r} type="button" disabled={ok || b} onClick={() => pick(r)} data-pick={r} data-ok={r === c.ok ? 1 : 0} className={`min-h-[60px] px-3 py-2 border-4 text-left leading-tight ${g ? 'bg-emerald-600 text-white border-emerald-900' : b ? 'bg-rose-200 text-rose-900 border-rose-700 animate-[shake_.35s]' : r === 'box' ? 'bg-amber-200 border-amber-900 hover:bg-amber-300' : 'bg-sky-200 border-blue-900 hover:bg-sky-300'}`}><span className="font-pixel text-lg sm:text-xl block">{r === 'box' ? '📦 ĐÃ ĐÓNG HỘP' : '🌉 CÒN NỐI HIỆN TẠI'}</span><span className={`font-bold text-[17px] sm:text-[19px] ${b ? 'line-through' : ''}`} lang="en">{c[r]}</span></button>; })}</div>
      {(ok || no) && <div className="mt-2 flex items-center gap-2">{ok && <Hear text={c[c.ok]} />}<p className={`text-[16px] font-semibold leading-snug ${ok ? 'text-emerald-800' : 'text-rose-800'}`} role="status">🐱 {ok ? c.why : c.no}</p></div>}
    </div>
  );
}
function Station3({ imgs, onDone }) {
  const [n, setN] = useState(0), [r, setR] = useState(0), all = CTX.length;
  useEffect(() => () => Sound.stopVoice(), []);
  const okd = () => setN(x => { if (x + 1 === all) setTimeout(onDone, 500); return x + 1; });
  return (
    <div data-station="3"><p className="text-white text-[17px] mb-3 text-center">Đọc tình huống, chọn câu kể <b className="text-yellow-300">đúng ngữ cảnh</b>!</p><div key={r} className="grid gap-3">{CTX.map((c, i) => <Ctx key={i} c={c} i={i} onOk={okd} />)}</div>
      <Say imgs={imgs} pose={n === all ? 1 : 0} tone={n === all ? 'ok' : ''}>{n === all ? 'Tuyệt! Em đã biết nghe câu chuyện rồi mới chọn cổng.' : `Chuyện đã đóng hộp hay còn nối tới bây giờ? Đã xong ${n}/${all}.`}</Say>{n === all && <div className="text-center mt-4"><Again onClick={() => { Sound.stopVoice(); setN(0); setR(r + 1); Sound.play('click'); }} /></div>}</div>
  );
}

/* ---------- TRẠM 4: bắt lỗi kinh điển ---------- */
const Station4 = p => <BugSteps {...p} bugs={BUGS} intro="Có 4 tấm thẻ bị gắn nhầm cổng." ready="Kính lúp đã sẵn sàng!" done="Bảo tàng sạch lỗi! Bốn lỗi này rất hay gặp trong bài kiểm tra, nhớ nhé." />;
export const STATIONS = [[Station1, '⚖️', 'Máy so sánh'], [Station2, '🏷️', 'Dấu hiệu'], [Station3, '💬', 'Ngữ cảnh'], [Station4, '🐞', 'Bắt lỗi']];
