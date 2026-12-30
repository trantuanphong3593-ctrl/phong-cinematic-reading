/* BƯỚC 1: 📖 BÀI GIẢNG CƠ BẢN — khung lật thẻ; nội dung 4 thẻ ở topics/<chủ điểm>/cards.jsx. Chiếu lên bảng: phím ← → để chuyển thẻ. */
import React, { useEffect, useRef, useState } from 'react';
import { CARDS } from '@topic/cards.jsx';
import { PICS } from '@topic/pics.js';
import Figure from './Figure.jsx';
import { Legend } from '../mark.jsx';
import { Leo } from '../assets.jsx';
import { Sound } from '../sound.js';

export default function Lecture({ imgs, onDone }) {
  const [i, setI] = useState(0), [flip, setFlip] = useState(false), top = useRef(null), C = CARDS[i];
  const go = k => { if (k < 0 || k >= CARDS.length || k === i) return; Sound.stopVoice(); Sound.play('flip'); setFlip(true); setTimeout(() => { setI(k); setFlip(false); }, 130); if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView(); };
  const G = useRef(go); G.current = go;
  useEffect(() => { const k = e => { if (/INPUT/.test(e.target.tagName) || document.querySelector('[role=dialog]')) return; if (e.key === 'ArrowRight') G.current(i + 1); if (e.key === 'ArrowLeft') G.current(i - 1); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [i]);
  const nav = 'font-pixel text-2xl min-h-[48px] min-w-[56px] px-4 bg-indigo-900 text-white shadow-[0_0_0_3px_#000,0_0_0_5px_#fff] disabled:opacity-30';
  return (
    <div data-lecture={i + 1} ref={top} style={{ scrollMarginTop: 200 }}>
      <div className="flex justify-center gap-2 mb-3" role="group" aria-label="Chọn thẻ">{CARDS.map((c, k) => <button key={k} type="button" aria-pressed={k === i} onClick={() => go(k)} data-card-tab={k + 1} aria-label={`Thẻ ${k + 1}: ${c.t}`} className={`font-pixel text-2xl w-12 h-11 border-4 ${k === i ? 'bg-yellow-300 text-amber-950 border-white' : 'bg-slate-800 text-white border-slate-500'}`}>{k + 1}</button>)}</div>
      <div className="md:flex md:items-end md:gap-4">
        <div className="flex items-end gap-3 mb-3 md:mb-0 md:block md:w-52 shrink-0">
          <Leo img={imgs.leo} pose={C.pose} h={150} className="hidden md:block mx-auto hv-bob" /><Leo img={imgs.leo} pose={C.pose} h={92} className="md:hidden shrink-0" />
          <p className="relative flex-1 bg-white text-slate-900 border-4 border-slate-900 shadow-[0_0_0_3px_#fff] p-2 text-[16px] leading-snug md:order-first md:mb-3" data-leo-says>{C.leo}</p>
        </div>
        <article className="flex-1 min-w-0 border-4 border-white shadow-[8px_8px_0_#000] text-[17px] lg:text-[20px]" style={{ background: '#fff4d6', transform: flip ? 'scaleX(.04)' : 'none', transition: 'transform .13s ease-in' }}>
          <header className="bg-indigo-900 border-b-4 border-slate-900 px-3 py-2"><p className="font-pixel text-xl text-yellow-300 leading-none">THẺ {i + 1}/{CARDS.length}</p><h3 className="font-pixel text-3xl lg:text-4xl text-white leading-none mt-1">{C.t}</h3></header>
          <div className="p-3 sm:p-4"><Legend /><Figure list={PICS[i]} />{C.body()}</div>
        </article>
      </div>
      <div className="flex justify-between items-center gap-3 mt-5"><button type="button" className={nav} disabled={!i} onClick={() => go(i - 1)}>◀ Thẻ trước</button>{i < CARDS.length - 1 && <button type="button" className={nav} onClick={() => go(i + 1)} data-card-next>Thẻ sau ▶</button>}</div>
      <div className="text-center mt-5"><button type="button" onClick={onDone} data-understood className={`font-pixel text-2xl sm:text-3xl leading-tight min-h-[60px] px-5 py-2 border-4 border-white shadow-[6px_6px_0_#000] ${i === CARDS.length - 1 ? 'bg-emerald-400 text-emerald-950 animate-pulse hover:animate-none' : 'bg-emerald-800 text-white'}`}>✨ ĐÃ HIỂU! VÀO BƯỚC 2: THỰC HÀNH TƯƠNG TÁC →</button></div>
    </div>
  );
}
