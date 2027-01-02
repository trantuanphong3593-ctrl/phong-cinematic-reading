/* TRẠM NỐI MANH MỐI dùng chung: bấm 1 manh mối (câu trả lời) rồi bấm từ để hỏi. items = [[manh mối, từ để hỏi, câu hỏi đầy đủ, dịch, giải thích]]. Phím 1-6 chọn từ để hỏi. */
import React, { useEffect, useRef, useState } from 'react';
import { shuffle, good, bad, Say, Again, Sparks } from './kit.jsx';
import { Sound } from '../sound.js';
import Hear from '../Hear.jsx';
const COL = ['#fda4af', '#fcd34d', '#bef264', '#7dd3fc', '#c4b5fd', '#fdba74', '#f0abfc', '#5eead4'];
export default function Matcher({ imgs, onDone, items, ask, start, over, hint, pair, left = 'Manh mối', right = 'Từ để hỏi', big = 'sm:text-4xl' }) {
  const [L, setL] = useState(() => shuffle(items)), [W, setW] = useState(() => shuffle(items.map(x => x[1]))), [sel, setSel] = useState(0), [ok, setOk] = useState([]), [no, setNo] = useState(''), [last, setLast] = useState(null), T = useRef(null), all = ok.length === items.length, colOf = w => COL[items.findIndex(x => x[1] === w)];
  useEffect(() => () => { clearTimeout(T.current); Sound.stopVoice(); }, []);
  const clue = k => { if (ok.includes(L[k][1])) return; setSel(k); setNo(''); Sound.play('clue'); };
  const word = w => {
    if (all || sel < 0 || ok.includes(w)) return; const c = L[sel];
    if (w === c[1]) { good(); Sound.say('leo', c[2], 350); const n = [...ok, w]; setOk(n); setLast(c); setNo(''); if (n.length === items.length) { setSel(-1); T.current = setTimeout(onDone, 700); } else { let k = sel; do k = (k + 1) % L.length; while (n.includes(L[k][1])); setSel(k); } }
    else { bad(); setLast(null); setNo(''); requestAnimationFrame(() => setNo(w)); }
  };
  const P = useRef(word); P.current = word;
  useEffect(() => { const k = e => { if (e.repeat || document.querySelector('[role=dialog]')) return; const n = '12345678'.indexOf(e.key); if (n >= 0 && W[n]) P.current(W[n]); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [W]);
  const again = () => { setL(shuffle(items)); setW(shuffle(items.map(x => x[1]))); setSel(0); setOk([]); setNo(''); setLast(null); Sound.stopVoice(); Sound.play('click'); };
  return (
    <div data-station="2" data-matched={ok.length}>
      <p className="text-center text-white text-[17px] mb-3">{ask} <span className="text-slate-300">(phím 1 đến {W.length})</span></p>
      <div className="grid grid-cols-[1.35fr_1fr] gap-3 sm:gap-8">
        <div className="grid gap-2 content-start" role="group" aria-label={left}>{L.map((c, k) => { const d = ok.includes(c[1]), on = sel === k; return <button key={c[0]} type="button" disabled={d} aria-pressed={on} onClick={() => clue(k)} data-clue={c[1]} className={`relative text-left border-4 px-2 sm:px-3 py-2 min-h-[64px] text-slate-900 ${on ? 'border-yellow-300 shadow-[0_0_0_3px_#000,0_0_0_6px_#fde047]' : 'border-slate-900'}`} style={{ background: d ? colOf(c[1]) : on ? '#fffbe0' : '#fff4d6' }}><span className="block font-bold text-[17px] sm:text-[20px] leading-tight" lang="en">{d ? '✓ ' : '📎 '}{c[0]}</span><span className="block text-[13px] sm:text-[15px] text-slate-700 leading-tight mt-0.5">{c[3]}</span>{d && last === c && <Sparks />}</button>; })}</div>
        <div className="grid gap-2 content-start" role="group" aria-label={right}>{W.map((w, k) => { const d = ok.includes(w); return <button key={w} type="button" disabled={d || all} onClick={() => word(w)} data-match={w} className={`border-4 px-2 min-h-[64px] font-pixel text-2xl ${big} leading-none ${d ? 'border-slate-900 text-slate-900' : 'border-white bg-indigo-900 text-white hover:border-yellow-300'} ${no === w ? 'animate-[shake_.35s] !bg-rose-700' : ''}`} style={d ? { background: colOf(w) } : undefined}><span className={`mr-2 text-base sm:text-xl ${d ? 'text-slate-700' : 'text-yellow-300'}`}>{k + 1}</span><span lang="en">{w}</span></button>; })}</div>
      </div>
      <Say imgs={imgs} pose={all || last ? 1 : no ? 2 : 0} tone={all || last ? 'ok' : no ? 'bad' : ''}>{no ? hint ? <>Chưa khớp! {hint(L[sel], no)}</> : <>Chưa khớp! <b lang="en">{L[sel][0]}</b> {({ Why: 'nêu lý do.', When: 'là thời gian.', Who: 'là một người.', Where: 'là nơi chốn.' })[L[sel][1]] || (L[sel][1] === 'How often' ? 'là số lần lặp lại.' : 'là số lượng đếm được.')}</> : last ? <>{all ? over + ' ' : 'Khớp rồi! '}{last[4]}</> : start}</Say>
      {last && <div className="mt-3 flex items-center justify-center gap-3 border-4 border-slate-900 bg-[#fff4d6] p-2 text-slate-900" data-pair><Hear text={last[2]} /><p className="text-[18px] leading-snug" lang="en">{pair ? pair(last) : <><b>{last[2]}</b> – {last[0]}.</>}</p></div>}
      {all && <div className="text-center mt-4"><Again onClick={again} /></div>}
    </div>
  );
}
