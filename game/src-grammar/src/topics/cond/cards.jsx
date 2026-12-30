/* 4 thẻ bài giảng Câu Điều Kiện */
import { Rich } from '../../mark.jsx';
import React from 'react';
import { LEC } from './data.js';
import { Hi, Sec, Ex } from '../../academy/kit.jsx';

/* Công thức thành các khối màu: [chữ, màu] */
const F = ({ p }) => <p className="flex flex-wrap items-center gap-1 font-bold text-[1.05em]">{p.map(([t, c], i) => (c ? <span key={i} className={`border-4 border-slate-900 px-2 py-1 leading-tight ${c}`}>{t}</span> : <span key={i} className="px-1 text-slate-900">{t}</span>))}</p>;
const IF = 'bg-yellow-300 text-slate-900', S = 'bg-sky-300 text-slate-900', V = 'bg-emerald-600 text-white', M = 'bg-rose-600 text-white', I = 'bg-indigo-600 text-white', K = 'bg-red-600 text-white font-pixel text-3xl leading-none';
const E = ({ x }) => <Ex en={x[0]} vi={x[1]} />;
export const CARDS = [
  { t: 'Cấu trúc chung & Quy tắc dấu phẩy', leo: 'Câu điều kiện có 2 vế như 2 đầu dây điện. If đứng trước thì nhớ gắn dấu phẩy ở giữa!', pose: 0, body: () => <>
    <Sec t="CÂU ĐIỀU KIỆN GỒM 2 VẾ"><F p={[['If + Điều kiện', IF], [',', K], ['Kết quả', M]]} /></Sec>
    <div className="grid sm:grid-cols-2 gap-3 mt-3">
      <div className="border-4 border-slate-900 bg-sky-100 p-3"><p className="font-pixel text-2xl leading-none text-indigo-900 mb-2">If ĐỨNG TRƯỚC</p><p className="text-slate-900 mb-2">→ <Hi>CÓ</Hi> dấu phẩy ( <b className="text-red-700 text-[1.4em] leading-none">,</b> )</p><E x={LEC.a1} /></div>
      <div className="border-4 border-slate-900 bg-lime-100 p-3"><p className="font-pixel text-2xl leading-none text-indigo-900 mb-2">If ĐỨNG SAU</p><p className="text-slate-900 mb-2">→ <Hi>KHÔNG</Hi> cần dấu phẩy</p><E x={LEC.a2} /></div>
    </div></> },
  { t: 'Loại 1: CÓ THẬT ở hiện tại / tương lai', leo: 'Loại 1 là chuyện có thể xảy ra thật. Vế If ở hiện tại đơn, vế kết quả mới có will!', pose: 2, body: () => <>
    <Sec t="CÔNG THỨC · FIRST CONDITIONAL"><F p={[['If', IF], ['S', S], ['V(s/es)', V], [',', K], ['S', S], ['will / can / may', M], ['V (nguyên mẫu)', I]]} /></Sec>
    <Sec t="VÍ DỤ" className="mt-3"><div className="space-y-3"><E x={LEC.a1} /><E x={LEC.b2} /><E x={LEC.b3} /></div></Sec>
    <p className="mt-3 border-4 border-slate-900 bg-emerald-200 p-3 text-slate-900"><b className="mk-y">will</b>: chắc sẽ · <b className="mk-y">can</b>: có thể làm được · <b className="mk-y">may</b>: có lẽ</p></> },
  { t: 'Loại 2: KHÔNG CÓ THẬT, giả định ở hiện tại', leo: 'Loại 2 là chuyện tưởng tượng. To be lúc nào cũng là WERE, kể cả với I, he, she, it!', pose: 0, body: () => <>
    <Sec t="CÔNG THỨC · SECOND CONDITIONAL"><F p={[['If', IF], ['S', S], ['V2/ed', V], [',', K], ['S', S], ['would / could', M], ['V (nguyên mẫu)', I]]} />
      <p className="mt-3 border-4 border-slate-900 bg-amber-300 p-2 text-slate-900">To be luôn dùng <b className="font-pixel text-3xl leading-none text-rose-700">WERE</b> cho mọi chủ ngữ: <b lang="en">I were, he were, she were, it were</b></p></Sec>
    <Sec t="VÍ DỤ" className="mt-3"><div className="space-y-3"><E x={LEC.c1} /><E x={LEC.c2} /></div></Sec>
    <div className="grid grid-cols-2 gap-2 mt-3 text-center text-slate-900">{[['Loại 1', 'V hiện tại + will', 'Có thể xảy ra', 'bg-emerald-200'], ['Loại 2', 'V2 / were + would', 'Chỉ là giả định', 'bg-violet-200']].map(([a, b, c, bg]) => <div key={a} className={`border-4 border-slate-900 p-2 ${bg}`}><p className="font-pixel text-2xl leading-none">{a}</p><p className="font-bold leading-tight mt-1">{b}</p><p className="text-[0.86em] leading-tight">{c}</p></div>)}</div></> },
  { t: 'Mẹo tránh bẫy & Unless', leo: 'Hai cái bẫy này hay làm mất điểm lắm. Nhớ kỹ rồi mình đi bắt lỗi nhé!', pose: 2, body: () => <>
    <div className="border-4 border-slate-900 bg-red-600 text-white p-3" role="note" data-warn><p className="font-pixel text-3xl leading-none">⚠️ KHÔNG dùng will / would TRONG VẾ If!</p>
      <p className="mt-2 text-[1.02em]" lang="en"><span className="line-through opacity-90">If it will rain, we will stay at home.</span> ✗</p><p className="mt-1 text-[1.02em]" lang="en"><b className="bg-white text-emerald-800 px-1 pb-[5px]"><Rich s="If it rains, we will stay at home." /></b> ✓</p></div>
    <Sec t="UNLESS = IF … NOT" className="mt-3"><p className="text-slate-900 mb-3">Nghĩa là <Hi>trừ khi / nếu không</Hi>. Unless đã có nghĩa “không” nên động từ theo sau ở dạng <Hi>khẳng định</Hi>.</p>
      <div className="border-4 border-slate-900 bg-amber-100 p-2"><E x={LEC.d1} /></div><p className="text-center font-pixel text-4xl leading-none text-slate-900 my-1">=</p><div className="border-4 border-slate-900 bg-sky-100 p-2"><E x={LEC.d2} /></div></Sec></> }
];
