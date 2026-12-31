/* TRẠM PHÂN LOẠI dùng chung (Grammar lớp 7): thả từng thẻ vào giỏ. baskets = [[mã, tên, ghi chú, màu, gợi ý khi sai]]; items = mảng; hàm: of(v) giỏ đúng, face(v, ok) mặt thẻ, chip(v) nhãn trong giỏ, say(v) câu đọc, why(v) giải thích. Phím 1 2 3. */
import React, { useEffect, useRef, useState } from 'react';
import { shuffle, good, bad, Say, Again, Sparks } from './kit.jsx';
import { Sound } from '../sound.js';
import BASKET from '../img/obj/basket.png';
export default function Baskets({ imgs, onDone, items, baskets: BK, of, face, chip, say, why, ask, start, over: end, unit, no = '2' }) {
  const none = () => Object.fromEntries(BK.map(b => [b[0], []])), [list, setList] = useState(() => shuffle(items)), [i, setI] = useState(0), [st, setSt] = useState(null), [shake, setShake] = useState(0), [bas, setBas] = useState(none), T = useRef(null), V = list[i], over = i >= list.length;
  useEffect(() => () => { clearTimeout(T.current); Sound.stopVoice(); }, []);
  const put = r => { if (st === 'ok' || over) return; if (r === of(V)) { good(); const ms = Sound.say('leo', say(V), 350); setSt('ok'); setBas(b => ({ ...b, [r]: [...b[r], V] })); T.current = setTimeout(() => { setSt(null); if (i + 1 === list.length) onDone(); setI(i + 1); }, Math.max(2400, ms + 700)); } else { bad(); setSt('bad'); setShake(s => s + 1); } };
  const P = useRef(put); P.current = put;
  useEffect(() => { const k = e => { if (e.repeat || document.querySelector('[role=dialog]')) return; const n = '123456'.indexOf(e.key); if (n >= 0 && BK[n]) P.current(BK[n][0]); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);  // eslint-disable-line react-hooks/exhaustive-deps
  const again = () => { setList(shuffle(items)); setI(0); setSt(null); setBas(none()); Sound.play('click'); }, hint = V && st === 'bad' && BK.find(b => b[0] === of(V))[4];
  return (
    <div data-station={no} data-i={i}>
      <p className="text-center text-white text-[17px]">{ask} <span className="text-slate-300">(phím {BK.map((_, k) => k + 1).join(' ')})</span></p>
      <div className="min-h-[136px] flex items-center justify-center py-2">{over ? <p className="font-pixel text-4xl text-emerald-300" data-over>🎉 {list.length}/{list.length} {unit}!</p> : <div key={i + '-' + shake} className={`relative border-4 border-white px-4 sm:px-8 py-3 text-center min-w-[210px] ${st === 'ok' ? 'bg-emerald-600' : 'bg-indigo-900'} ${shake && st === 'bad' ? 'animate-[shake_.35s]' : 'hv-drop'}`} data-item={say(V)} data-basket-ok={of(V)}>{face(V, st === 'ok')}{st === 'ok' && <Sparks />}</div>}</div>
      <div className={`grid gap-2 sm:gap-3 ${BK.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>{BK.map(([r, t, n, c]) => <button key={r} type="button" disabled={over || st === 'ok'} onClick={() => put(r)} data-basket={r} className={`border-4 border-white p-2 sm:p-3 min-h-[190px] flex flex-col text-left ${c} shadow-[5px_5px_0_#000]`}><span className="font-pixel text-2xl sm:text-4xl text-white leading-none"><img src={BASKET} alt="" width="42" height="45" className="float-right w-[30px] sm:w-[42px] h-auto" /><span className="whitespace-nowrap">{t}</span><span className="block text-base sm:text-xl text-yellow-300 mt-1">{n}</span></span><span className="flex flex-wrap gap-1 mt-2">{bas[r].map((v, k) => <span key={k} className="bg-white text-slate-900 font-bold text-[13px] sm:text-[16px] px-1 sm:px-2 border-2 border-black" lang="en">{chip(v)}</span>)}</span></button>)}</div>
      <Say imgs={imgs} pose={st === 'ok' || over ? 1 : st === 'bad' ? 2 : 0} tone={st || (over ? 'ok' : '')}>{over ? end : st === 'ok' ? <>Đúng rồi! {why(V)}</> : st === 'bad' ? <>Chưa đúng! Gợi ý: {hint}</> : start}</Say>
      {over && <div className="text-center mt-4"><Again onClick={again} /></div>}
    </div>
  );
}
