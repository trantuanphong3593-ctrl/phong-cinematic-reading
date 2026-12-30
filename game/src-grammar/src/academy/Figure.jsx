/* Tranh minh hoạ đầu thẻ bài giảng. PICS[i] = [[ảnh, câu tiếng Anh (*chữ nhấn*), nghĩa hoặc ghi chú]] ; 1 tranh: tranh trái, câu phải; 2 tranh: xếp đôi. */
import React from 'react';
import { strip } from '../mark.jsx';
export const Mark = ({ s }) => s.split(/(\*[^*]+\*|_[^_]+_)/).filter(Boolean).map((p, i) => (p[0] === '*' ? <b key={i} data-mk="g" className="text-rose-700 mk-g">{p.slice(1, -1)}</b> : p[0] === '_' ? <span key={i} data-mk="v" className="mk-v">{p.slice(1, -1)}</span> : p));
const alt = strip;
export const Shot = ({ src, s, className = '' }) => <img src={src} alt={alt(s)} width="560" height="315" decoding="async" draggable="false" className={`block w-full h-auto ${className}`} />;
export default function Figure({ list }) {
  if (!list) return null; const two = list.length > 1;
  return (
    <div className={`mb-3 ${two ? 'grid grid-cols-2 gap-2 sm:gap-3' : ''}`} data-figure={list.length}>{list.map(([src, en, vi]) => (
      <figure key={en} className={`m-0 border-4 border-slate-900 bg-white ${two ? '' : 'sm:flex'}`}>
        <div className={two ? '' : 'sm:w-[54%] shrink-0'}><Shot src={src} s={en} /></div>
        <figcaption className={two ? 'p-2 border-t-4 border-slate-900 text-slate-900' : 'flex-1 p-3 flex flex-col justify-center border-t-4 sm:border-t-0 sm:border-l-4 border-slate-900 text-slate-900'}>
          <span className={`font-semibold leading-snug ${two ? 'text-[1em]' : 'text-[1.25em]'}`} lang="en"><Mark s={en} /></span><span className="text-[0.86em] text-slate-600 leading-snug mt-1 block">{vi}</span></figcaption>
      </figure>))}</div>);
}
