/* TRẠM MÁY LẮP GHÉP dùng chung (Grammar lớp 7): gạt công tắc → khối công thức trượt vào chỗ. mach[khóa] = { b: [[khối, nhãn, chữ]], vi, e2, ans? }; khóa = ghép giá trị các công tắc. */
import React, { useEffect, useRef, useState } from 'react';
import { Say, useNarrow } from './kit.jsx';
import { Sound } from '../sound.js';
import Hear from '../Hear.jsx';
import { Rich } from '../mark.jsx';
import { UI } from '@topic/data.js';
export const plain = s => s.replace(/ [\/–] /g, ' '), machText = m => m.b.map(b => b[2]).join(' ');
export default function Machine({ imgs, onDone, mach, switches, ids, col, short, tip: TIP, head, guide, step }) {
  const [v, setV] = useState(() => switches.map(s => s.opts[0][0])), [tip, setTip] = useState(null), k = v.join(''), M = mach[k], [seen, setSeen] = useState([k]), done = useRef(false), nar = useNarrow(), cnt = step || (x => x), size = a => a.map(cnt).filter((x, i, b) => b.indexOf(x) === i).length, all = size(Object.keys(mach)), now = size(seen);   // step(khóa): nhóm các khóa coi như 1 công thức (vd if / whether)
  const change = (i, a) => { if (v[i] === a) return; const w = v.map((x, j) => (j === i ? a : x)), n = w.join(''); setV(w); setTip(null); Sound.play('slide'); setSeen(s => (s.includes(n) ? s : [...s, n])); };
  useEffect(() => { if (now === all && !done.current) { done.current = true; setTimeout(onDone, 600); } }, [seen]);  // eslint-disable-line react-hooks/exhaustive-deps
  const n = M.b.length, per = nar ? 2 : n, rows = Math.ceil(n / per), rest = ids.filter(x => !M.b.some(b => b[0] === x)), hh = nar ? 78 : 112, sw = on => `font-pixel text-xl sm:text-2xl min-h-[48px] px-3 sm:px-4 border-4 ${on ? 'bg-yellow-300 text-amber-950 border-white' : 'bg-slate-800 text-white border-slate-500'}`, T = tip && TIP(tip, k), foot = rest.length ? 48 : 0;
  return (
    <div data-station="1" data-machine={k}>
      <div className="flex flex-wrap gap-x-5 gap-y-2 justify-center">{switches.map((s, i) => <div key={s.name} className="flex gap-1" role="group" aria-label={s.name}>{s.opts.map(([a, t, full]) => <button key={a} type="button" aria-pressed={v[i] === a} aria-label={full} title={full} data-sw={i + a} className={`${sw(v[i] === a)} min-w-[60px]`} onClick={() => change(i, a)}>{t}</button>)}</div>)}</div>
      {head && head(k, M)}
      <div className="mt-4 border-4 border-white bg-slate-950 p-2 sm:p-3 shadow-[6px_6px_0_#000]">
        <div className="relative" style={{ height: rows * hh + foot }}>{ids.map(id => { const p = M.b.findIndex(b => b[0] === id), on = p >= 0, B = on ? M.b[p] : null, r = rest.indexOf(id), w = on ? 100 / per : 100 / Math.max(4, rest.length);
          return <button key={id} type="button" tabIndex={on ? 0 : -1} aria-hidden={!on} data-block={id} data-on={on ? 1 : 0} onClick={() => { if (!on) return; setTip(id); Sound.play('pop'); }}
            className="absolute p-[3px]" style={{ width: w + '%', left: (on ? p % per : r) * w + '%', top: on ? Math.floor(p / per) * hh : rows * hh + 4, height: on ? hh : 42, transition: 'left .45s cubic-bezier(.3,1.4,.5,1), top .45s ease, width .35s, height .35s, opacity .3s', opacity: on ? 1 : 0.4 }}>
            <span className={`h-full border-4 flex flex-col items-center justify-center text-center leading-none overflow-hidden ${tip === id ? 'border-white' : 'border-black'}`} style={{ background: col[id], color: '#0b1020', boxShadow: 'inset -4px -4px 0 rgba(0,0,0,.28), inset 4px 4px 0 rgba(255,255,255,.35)' }}><span className="font-pixel" style={{ fontSize: on ? (nar ? 18 : 22) : nar ? 13 : 17 }}>{on ? B[1] : short[id]}</span>{on && <span className="font-bold mt-1" lang="en" style={{ fontSize: nar ? (B[2].length > 17 ? 14 : 16) : 20 }}>{B[2]}</span>}</span></button>; })}</div>
        <p className="text-[13px] text-slate-300 text-center">{rest.length ? 'Hàng dưới: khối chưa dùng ở công thức này. ' : ''}Bấm vào khối màu để xem {UI.guide || 'Leo'} giải thích.</p>
      </div>
      <div className="mt-3 border-4 border-slate-900 bg-[#fff4d6] p-3 text-slate-900 text-center" data-example><div className="flex items-center justify-center gap-3"><p className="text-[20px] sm:text-[24px] font-bold leading-snug" lang="en"><Rich s={machText(M)} /></p><Hear text={machText(M)} /></div><p className="text-[16px] text-slate-700">{M.vi}</p>
        {M.ans && <div className="flex items-center justify-center gap-3 mt-1"><p className="text-[17px]">Trả lời: <b lang="en"><Rich s={M.ans} /></b></p><Hear text={plain(M.ans)} /></div>}<div className="flex items-center justify-center gap-3 mt-1"><p className="text-[17px]">Thêm ví dụ: <b lang="en"><Rich s={M.e2} /></b></p><Hear text={M.e2} /></div></div>
      <Say imgs={imgs} pose={tip ? 0 : 2}>{T ? <><b>{T[0]}</b>: {T[1]}</> : `${guide} Đã ráp ${now}/${all}.`}</Say>
      <p className="text-center font-pixel text-xl text-yellow-300 mt-3" data-seen={now}>⚙️ {now}/{all} CÔNG THỨC</p>
    </div>
  );
}
