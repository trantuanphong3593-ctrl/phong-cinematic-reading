/* 4 trạm Present Perfect. Mỗi trạm 1 component riêng, xong thì gọi onDone() (thưởng +5 xu, 1 lần / học sinh / trạm). */
import { Rich } from '../../mark.jsx';
import React, { useEffect, useRef, useState } from 'react';
import { MACH, machText, plain, SORT, FILL, WORDS, WHY, fillText, BUGS } from './data.js';
import { shuffle, good, bad, Say, Again, Sparks, useNarrow } from '../../academy/kit.jsx';
import { Sound } from '../../sound.js';
import Hear from '../../Hear.jsx';
import BugSteps from '../../academy/BugSteps.jsx';

/* ---------- TRẠM 1: máy lắp ghép công thức ---------- */
const IDS = ['S', 'H', 'T', 'V', 'C'], COL = { S: '#38bdf8', H: '#f59e0b', T: '#fb7185', V: '#4ade80', C: '#94a3b8' };
const TIP = {
  S: ['S', 'S là chủ ngữ. Nhìn chủ ngữ trước rồi mới chọn have hay has!'], Hp: ['have / haven’t', 'I / You / We / They đi với have. Phủ định: haven’t. Câu hỏi thì đưa Have lên đầu.'], Hs: ['has / hasn’t', 'He / She / It đi với has. Phủ định: hasn’t. Câu hỏi thì đưa Has lên đầu.'],
  V: ['V3/ed', 'Có quy tắc thì thêm -ed (finished), bất quy tắc thì dùng cột 3 (eaten, gone). Dạng nào cũng giữ V3!'], C: ['…', 'Phần còn lại của câu: đồ vật, nơi chốn.'], 'T+': ['already', 'already = đã… rồi, chen giữa have / has và V3 trong câu khẳng định.'], Ty: ['yet', 'yet = chưa, luôn chạy xuống CUỐI câu phủ định và câu hỏi.']
};
function Station1({ imgs, onDone }) {
  const [gp, setGp] = useState('p'), [sg, setSg] = useState('+'), [tip, setTip] = useState(null), [seen, setSeen] = useState(['p+']), k = gp + sg, M = MACH[k], done = useRef(false), nar = useNarrow(), all = Object.keys(MACH).length;
  const change = (b, c) => { const n = b + c; if (n === k) return; setGp(b); setSg(c); setTip(null); Sound.play('brick'); setSeen(s => (s.includes(n) ? s : [...s, n])); };
  useEffect(() => { if (seen.length === all && !done.current) { done.current = true; setTimeout(onDone, 600); } }, [seen]);  // eslint-disable-line react-hooks/exhaustive-deps
  const per = nar ? 3 : 5, hh = nar ? 84 : 112, sw = on => `font-pixel text-xl sm:text-2xl min-h-[48px] px-3 sm:px-4 border-4 ${on ? 'bg-yellow-300 text-amber-950 border-white' : 'bg-slate-800 text-white border-slate-500'}`, tk = tip === 'H' ? 'H' + gp : tip === 'T' ? (sg === '+' ? 'T+' : 'Ty') : tip;
  return (
    <div data-station="1" data-machine={k}>
      <div className="flex flex-wrap gap-x-5 gap-y-2 justify-center">
        <div className="flex gap-1" role="group" aria-label="Nhóm chủ ngữ">{[['p', 'I-You-We-They'], ['s', 'He-She-It']].map(([a, t]) => <button key={a} type="button" aria-pressed={gp === a} data-group={a} className={sw(gp === a)} onClick={() => change(a, sg)}>{t}</button>)}</div>
        <div className="flex gap-1" role="group" aria-label="Dạng câu">{[['+', 'Khẳng định'], ['-', 'Phủ định'], ['?', 'Nghi vấn']].map(([a, t]) => <button key={a} type="button" aria-label={t} title={t} aria-pressed={sg === a} data-sign={a} className={`${sw(sg === a)} min-w-[60px]`} onClick={() => change(gp, a)}>({a === '-' ? '–' : a})</button>)}</div>
      </div>
      <div className="mt-4 border-4 border-white bg-slate-950 p-2 sm:p-3 shadow-[6px_6px_0_#000]">
        <div className="relative" style={{ height: nar ? 168 : 112 }}>{IDS.map(id => { const p = M.b.findIndex(b => b[0] === id), B = M.b[p], w = 100 / per;
          return <button key={id} type="button" data-block={id} data-on="1" onClick={() => { setTip(id); Sound.play('pop'); }} className="absolute p-[3px]" style={{ width: w + '%', left: (p % per) * w + '%', top: Math.floor(p / per) * hh, height: hh, transition: 'left .5s cubic-bezier(.3,1.4,.5,1), top .45s ease' }}>
            <span className={`h-full border-4 flex flex-col items-center justify-center text-center leading-none overflow-hidden ${tip === id ? 'border-white' : 'border-black'}`} style={{ background: COL[id], color: '#0b1020', boxShadow: 'inset -4px -4px 0 rgba(0,0,0,.28), inset 4px 4px 0 rgba(255,255,255,.35)' }}><span className="font-pixel" style={{ fontSize: nar ? 17 : 22 }}>{B[1]}</span><span className="font-bold mt-1 whitespace-nowrap" lang="en" style={{ fontSize: nar ? 17 : 20 }}>{B[2]}</span></span></button>; })}</div>
        <p className="text-[13px] text-slate-300 text-center mt-2">Bấm vào từng viên gạch màu để xem Leo giải thích.</p>
      </div>
      <div className="mt-3 border-4 border-slate-900 bg-[#fff4d6] p-3 text-slate-900 text-center" data-example><div className="flex items-center justify-center gap-3"><p className="text-[20px] sm:text-[24px] font-bold leading-snug" lang="en"><Rich s={machText(M)} /></p><Hear text={machText(M)} /></div><p className="text-[16px] text-slate-700">{M.vi}</p>
        {M.ans && <div className="flex items-center justify-center gap-3 mt-1"><p className="text-[17px]">Trả lời: <b lang="en"><Rich s={M.ans} /></b></p><Hear text={plain(M.ans)} /></div>}<div className="flex items-center justify-center gap-3 mt-1"><p className="text-[17px]">Thêm ví dụ: <b lang="en"><Rich s={M.e2} /></b></p><Hear text={M.e2} /></div></div>
      <Say imgs={imgs} pose={tip ? 0 : 2}>{tip ? <><b>{TIP[tk][0]}</b>: {TIP[tk][1]}</> : `Gạt 2 công tắc để xây đủ ${all} công thức nhé! Đã xây ${seen.length}/${all}.`}</Say>
      <p className="text-center font-pixel text-xl text-yellow-300 mt-3" data-seen={seen.length}>🧱 {seen.length}/{all} CÔNG THỨC</p>
    </div>
  );
}

/* ---------- TRẠM 2: since hay for ---------- */
const BK = [['since', '📍', 'MỐC thời gian', 'bg-amber-800'], ['for', '📏', 'KHOẢNG thời gian', 'bg-sky-800']];
function Station2({ imgs, onDone }) {
  const [list, setList] = useState(() => shuffle(SORT)), [i, setI] = useState(0), [st, setSt] = useState(null), [shake, setShake] = useState(0), [bas, setBas] = useState({ since: [], for: [] }), T = useRef(null), V = list[i], over = i >= list.length;
  useEffect(() => () => { clearTimeout(T.current); Sound.stopVoice(); }, []);
  const put = r => { if (st === 'ok' || over) return; if (r === V[1]) { good(); Sound.say('leo', `${V[1]} ${V[0]}.`, 350); setSt('ok'); setBas(b => ({ ...b, [r]: [...b[r], V] })); T.current = setTimeout(() => { setSt(null); if (i + 1 === list.length) onDone(); setI(i + 1); }, 2400); } else { bad(); setSt('bad'); setShake(s => s + 1); } };
  const P = useRef(put); P.current = put;
  useEffect(() => { const k = e => { if (e.repeat || document.querySelector('[role=dialog]')) return; if (e.key === 'ArrowLeft') P.current('since'); if (e.key === 'ArrowRight') P.current('for'); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const again = () => { setList(shuffle(SORT)); setI(0); setSt(null); setBas({ since: [], for: [] }); Sound.play('click'); };
  return (
    <div data-station="2" data-i={i}>
      <p className="text-center text-white text-[17px]">Cụm này là MỐC hay KHOẢNG? <span className="text-slate-300">(phím ← →)</span></p>
      <div className="h-[128px] flex items-center justify-center">{over ? <p className="font-pixel text-4xl text-emerald-300" data-over>🎉 8/8 CỤM TỪ!</p> : <div key={i + '-' + shake} className={`relative border-4 border-white px-5 sm:px-8 py-3 text-center min-w-[210px] ${st === 'ok' ? 'bg-emerald-600' : 'bg-indigo-900'} ${shake && st === 'bad' ? 'animate-[shake_.35s]' : 'hv-drop'}`} data-verb={V[0]}><p className="font-pixel text-4xl sm:text-5xl leading-none text-white whitespace-nowrap" lang="en">{st === 'ok' && <span className="text-yellow-300">{V[1]} </span>}{V[0]}</p>{st === 'ok' && <Sparks />}</div>}</div>
      <div className="grid grid-cols-2 gap-3">{BK.map(([r, ic, n, c]) => <button key={r} type="button" disabled={over || st === 'ok'} onClick={() => put(r)} data-basket={r} className={`border-4 border-white p-2 sm:p-3 min-h-[180px] flex flex-col text-left ${c} shadow-[5px_5px_0_#000]`}><span className="font-pixel text-4xl text-white leading-none">{ic} <span lang="en">{r.toUpperCase()}</span><span className="block text-lg sm:text-2xl text-yellow-300 mt-1">{n}</span></span><span className="flex flex-wrap gap-1 mt-2">{bas[r].map(v => <span key={v[0]} className="bg-white text-slate-900 font-bold text-[14px] sm:text-[16px] px-2 border-2 border-black" lang="en">{v[0]}</span>)}</span></button>)}</div>
      <Say imgs={imgs} pose={st === 'ok' || over ? 1 : st === 'bad' ? 2 : 0} tone={st || (over ? 'ok' : '')}>{over ? 'Phân loại xong hết! since + MỐC, for + KHOẢNG. Khắc lên đá luôn nhé!' : st === 'ok' ? <>Đúng rồi! <b lang="en">{V[1]} {V[0]}</b>. {V[2]}</> : st === 'bad' ? <>Chưa đúng! Gợi ý: {V[1] === 'since' ? 'cụm này trả lời câu “từ lúc nào?”.' : 'cụm này trả lời câu “trong bao lâu?”.'}</> : 'Hỏi thầm “từ lúc nào?” hay “trong bao lâu?” rồi bấm giỏ nhé!'}</Say>
      {over && <div className="text-center mt-4"><Again onClick={again} /></div>}
    </div>
  );
}

/* ---------- TRẠM 3: already / yet / just / ever ---------- */
function Fill({ f, i, onOk }) {
  const [ok, setOk] = useState(false), [bads, setBads] = useState([]), last = bads[bads.length - 1];
  const pick = w => { if (ok || bads.includes(w)) return; if (w === f.w) { good(); Sound.say('leo', fillText(f), 350); setOk(true); onOk(); } else { bad(); setBads(b => [...b, w]); } };
  return (
    <div className={`border-4 p-3 bg-[#fff4d6] text-slate-900 ${ok ? 'border-emerald-400' : 'border-white'}`} data-fill={i} data-done={ok ? 1 : 0}>
      <p className="text-[20px] sm:text-[23px] font-bold leading-relaxed" lang="en"><span className="font-pixel text-2xl mr-2 text-indigo-800">{ok ? '✅' : '🧱'} {i + 1}.</span>{f.a} <span className={`inline-block text-center min-w-[86px] px-2 border-4 leading-tight ${ok ? 'bg-emerald-600 border-emerald-900 text-white hv-drop' : 'border-dashed border-slate-500 bg-white text-slate-400'}`}>{ok ? f.w : '?'}</span>{f.z === '.' ? '.' : ' ' + f.z}</p>
      <p className="text-[15px] text-slate-700">Nghĩa cần điền: <b className="text-rose-700">{f.cue}</b></p>
      {!ok && <div className="grid grid-cols-4 gap-1 sm:gap-2 mt-2">{WORDS.map(w => <button key={w} type="button" lang="en" disabled={bads.includes(w)} onClick={() => pick(w)} data-pick={w} data-ok={w === f.w ? 1 : 0} className={`min-h-[48px] border-4 font-bold text-[16px] sm:text-[18px] ${bads.includes(w) ? 'bg-rose-200 text-rose-900 border-rose-700 line-through animate-[shake_.35s]' : 'bg-white border-slate-900 hover:bg-amber-200'}`}>{w}</button>)}</div>}
      {(ok || last) && <div className="mt-2 flex items-center gap-2">{ok && <Hear text={fillText(f)} />}<p className={`text-[16px] font-semibold leading-snug ${ok ? 'text-emerald-800' : 'text-rose-800'}`} role="status">🐱 {ok ? f.why : `Chưa khớp! ${WHY[last]}`}</p></div>}
    </div>
  );
}
function Station3({ imgs, onDone }) {
  const [n, setN] = useState(0), [r, setR] = useState(0);
  useEffect(() => () => Sound.stopVoice(), []);
  const okd = () => setN(x => { if (x + 1 === FILL.length) setTimeout(onDone, 500); return x + 1; });
  return (
    <div data-station="3"><p className="text-white text-[17px] mb-3 text-center">Chọn viên gạch từ khóa hợp với từng câu!</p><div key={r} className="grid gap-3">{FILL.map((f, i) => <Fill key={i} f={f} i={i} onOk={okd} />)}</div>
      <Say imgs={imgs} pose={n === 4 ? 1 : 0} tone={n === 4 ? 'ok' : ''}>{n === 4 ? 'Khít từng viên! just – already – yet – ever, mỗi từ một chỗ đứng.' : `Câu khẳng định, phủ định hay câu hỏi? Nhìn kỹ rồi chọn nhé. Đã đặt ${n}/4.`}</Say>{n === 4 && <div className="text-center mt-4"><Again onClick={() => { Sound.stopVoice(); setN(0); setR(r + 1); Sound.play('click'); }} /></div>}</div>
  );
}

/* ---------- TRẠM 4: bắt lỗi kinh điển ---------- */
const Station4 = p => <BugSteps {...p} bugs={BUGS} intro="Có 4 câu xây lệch gạch." ready="Búa đã sẵn sàng!" done="Cầu chắc như đá! Bốn lỗi này rất hay gặp trong bài kiểm tra, nhớ nhé." />;
export const STATIONS = [[Station1, '⚙️', 'Máy lắp ghép'], [Station2, '📍', 'Since hay For'], [Station3, '🧱', 'Đặt từ khóa'], [Station4, '🐞', 'Bắt lỗi']];
