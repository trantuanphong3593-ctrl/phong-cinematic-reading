/* Mảnh ghép dùng chung cho thẻ bài giảng và các trạm */
import React, { useEffect, useState } from 'react';
import { Leo } from '../assets.jsx';
import { Juice } from '../juice/Juice.jsx';
import { Sound } from '../sound.js';
import Hear from '../Hear.jsx';
import { Rich } from '../mark.jsx';
export const plain = s => s.replace(/ [\/–] /g, ' ');
export const Hi = ({ c = 'text-rose-700', children }) => <b data-mk="g" className={`${c} mk-hi`}>{children}</b>;
export const Sec = ({ t, children, className = '' }) => <div className={`border-4 border-slate-900 bg-white p-3 ${className}`}><p className="font-pixel text-2xl leading-none text-indigo-800 mb-2">{t}</p>{children}</div>;
export const Ex = ({ en, vi }) => <div className="flex items-center gap-2"><Hear text={plain(en)} /><p className="leading-snug"><span className="font-semibold text-slate-900" lang="en"><Rich s={en} /></span><span className="block text-[0.86em] text-slate-600">{vi}</span></p></div>;
export const Row = ({ s, c, f, en, vi }) => <div className="flex flex-wrap sm:flex-nowrap items-center gap-x-3 gap-y-1 border-t-2 border-slate-300 py-2 first:border-t-0"><span className={`font-pixel text-3xl leading-none w-11 h-11 flex items-center justify-center border-4 border-slate-900 text-white shrink-0 ${c}`}>{s}</span><p className="font-bold text-slate-900 sm:w-[46%] text-[1.05em] flex-1 sm:flex-none">{f}</p><div className="w-full sm:w-auto sm:flex-1">{<Ex en={en} vi={vi} />}</div></div>;

export const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const good = () => { Sound.play('correct'); Juice.correct({ coins: false, quiet: true }); };
export const bad = () => { Sound.play('wrong'); Juice.miss(); };
export const Say = ({ imgs, pose = 0, tone = '', children }) => <div className="flex items-end gap-3 mt-4" role="status"><Leo img={imgs.leo} pose={pose} h={88} className="shrink-0" /><p className={`flex-1 border-4 border-slate-900 shadow-[0_0_0_3px_#fff] p-3 text-[17px] leading-snug text-slate-900 ${tone === 'ok' ? 'bg-emerald-200' : tone === 'bad' ? 'bg-rose-200' : 'bg-white'}`} data-say={tone || 'info'}>{children}</p></div>;
export const Again = ({ onClick, children = '↻ Làm lại' }) => <button type="button" onClick={onClick} className="font-pixel text-2xl min-h-[48px] px-5 bg-indigo-900 text-white shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]">{children}</button>;

export function useNarrow() {   // điện thoại dọc: khối công thức xếp 3 ô một hàng cho chữ to, không tràn
  const [n, setN] = useState(() => innerWidth < 600);
  useEffect(() => { const f = () => setN(innerWidth < 600); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []); return n;
}
export function Sparks() { return <span className="absolute inset-0 pointer-events-none" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} className="hv-spark" style={{ '--a': i * 22.5 + 'deg', background: ['#4ade80', '#86efac', '#fff', '#22c55e'][i % 4] }} />)}</span>; }
