/* 4 thẻ bài giảng Present Perfect */
import { Rich } from '../../mark.jsx';
import React from 'react';
import { LEC, SF, sfSay, SIGNS, V3, v3Say } from './data.js';
import { Hi, Sec, Row, Ex } from '../../academy/kit.jsx';
import Hear from '../../Hear.jsx';
const E = ({ x }) => <Ex en={x[0]} vi={x[1]} />;
/* trục thời gian hình cây cầu: quá khứ ⟶ hiện tại */
function BridgeLine() {
  return (
    <div className="border-4 border-slate-900 bg-gradient-to-r from-orange-200 via-violet-100 to-sky-200 px-3 pt-2 pb-2" role="img" aria-label="Trục thời gian: cây cầu nối quá khứ với hiện tại">
      <div className="flex justify-between font-pixel text-2xl leading-none"><span className="text-rose-800">QUÁ KHỨ</span><span className="text-emerald-800">BÂY GIỜ</span></div>
      <svg viewBox="0 0 300 62" className="w-full block" shapeRendering="crispEdges" aria-hidden="true"><path d="M0 46H46V62H0ZM254 46H300V62H254Z" fill="#57a84a" /><path d="M40 34H260V44H40Z" fill="#c9b48c" stroke="#0f172a" strokeWidth="2" />{[0, 1, 2, 3].map(i => <path key={i} d={`M${46 + i * 52} 44h52v10h-6v-4h-6v-3h-28v3h-6v4h-6z`} fill="#a08a62" stroke="#0f172a" strokeWidth="1.5" />)}<path d="M62 22H226V16L242 25L226 34V28H62Z" fill="#e11d48" stroke="#0f172a" strokeWidth="1.5" className="hv-bob" /><rect x="50" y="17" width="12" height="16" fill="#fbbf24" stroke="#0f172a" strokeWidth="2" /><rect x="244" y="12" width="7" height="24" fill="#059669" stroke="#0f172a" strokeWidth="2" /></svg>
      <p className="text-center text-[0.9em] text-slate-800">Việc ở quá khứ nhưng <b className="mk-y">còn nối với bây giờ</b></p>
    </div>
  );
}
export const CARDS = [
  { t: 'Cách dùng & Trục thời gian', leo: 'Hiện tại hoàn thành là cây cầu: một đầu ở quá khứ, đầu kia chạm đến bây giờ!', pose: 0, body: () => <>
    <BridgeLine />
    <div className="mt-3 space-y-2">{[['① Kéo dài đến bây giờ', LEC.a1, 'bg-amber-100'], ['② Trải nghiệm sống (ever / never)', LEC.a2, 'bg-violet-100'], ['③ Vừa xảy ra, còn kết quả bây giờ', LEC.a3, 'bg-sky-100']].map(([a, x, bg]) => <div key={a} className={`border-4 border-slate-900 p-2 ${bg}`}><p className="font-bold text-indigo-900 mb-1">{a}</p><E x={x} /></div>)}</div></> },
  { t: 'Công thức: have / has + V3/ed', leo: 'He, She, It thì has, còn lại là have. Phía sau luôn là V3, nhớ chưa nào?', pose: 2, body: () => <>
    <Sec t="BẢNG CÔNG THỨC">
      <Row s="+" c="bg-emerald-600" f={<>I / You / We / They + <Hi>have</Hi> + <Hi c="text-indigo-700">V3/ed</Hi></>} en={LEC.b1[0]} vi={LEC.b1[1]} /><Row s="+" c="bg-emerald-600" f={<>He / She / It + <Hi>has</Hi> + <Hi c="text-indigo-700">V3/ed</Hi></>} en={LEC.b2[0]} vi={LEC.b2[1]} />
      <Row s="–" c="bg-rose-600" f={<>S + <Hi>haven't / hasn't</Hi> + <Hi c="text-indigo-700">V3/ed</Hi></>} en={LEC.b3[0]} vi={LEC.b3[1]} /><Row s="?" c="bg-indigo-600" f={<><Hi>Have / Has</Hi> + S + <Hi c="text-indigo-700">V3/ed</Hi>?</>} en={LEC.b4[0]} vi={LEC.b4[1]} /></Sec>
    <div className="mt-3 border-4 border-slate-900 bg-red-600 text-white p-3" role="note" data-warn><p className="font-pixel text-3xl leading-none">⚠️ ĐỪNG DÙNG V2 SAU have / has!</p><p className="mt-1 text-[1.02em]" lang="en"><span className="line-through opacity-90">He has went home.</span> ✗ &nbsp; <b className="bg-white text-emerald-800 px-1 pb-[5px]"><Rich s="He has gone home." /></b> ✓</p></div></> },
  { t: 'Since hay For & Dấu hiệu', leo: 'Since là cắm một cái cọc MỐC, for là kéo thước đo KHOẢNG. Dễ ợt!', pose: 0, body: () => <>
    <div className="grid sm:grid-cols-2 gap-3">{[['since', 'MỐC thời gian', 'bắt đầu từ lúc nào', '📍', 'bg-amber-200'], ['for', 'KHOẢNG thời gian', 'dài bao lâu', '📏', 'bg-sky-200']].map(([k, a, b, ic, bg]) => <div key={k} className={`border-4 border-slate-900 p-3 ${bg}`}><div className="flex items-center gap-2"><p className="flex-1"><span className="font-pixel text-5xl leading-none text-rose-700 mk-y px-1" lang="en">{k}</span></p><Hear text={sfSay(k)} /></div><p className="font-bold text-slate-900">{ic} + {a}</p><p className="text-slate-700 text-[0.86em]">{b}</p><ul className="mt-2 text-slate-900" lang="en">{SF[k].map(x => <li key={x} className="font-semibold"><Rich s={x} /></li>)}</ul></div>)}</div>
    <div className="mt-3 border-4 border-slate-900 bg-amber-300 p-3"><p className="font-pixel text-2xl leading-none text-slate-900">🔎 DẤU HIỆU NHẬN BIẾT</p>
      <div className="mt-2 space-y-1">{SIGNS.map(([w, v, n, en]) => <div key={w} className="flex items-center gap-2 bg-white border-2 border-slate-900 pl-2"><div className="flex-1 min-w-0 py-1"><p className="leading-tight"><b className="font-pixel text-3xl leading-none text-rose-700 mk-y px-1" lang="en">{w}</b> <span className="text-slate-900">= {v}</span> <span className="text-slate-600 text-[0.8em]">({n})</span></p><p className="text-slate-900 leading-snug" lang="en"><Rich s={en} /></p></div><Hear text={en} /></div>)}</div></div></> },
  { t: '10 động từ bất quy tắc: V1 – V2 – V3', leo: 'Đọc to theo ta như hát rap: go, went, gone! Mỗi ngày 10 từ là nhớ hết!', pose: 2, body: () => <>
    <div className="grid grid-cols-[1fr_1fr_1fr_auto] border-4 border-slate-900 bg-white text-slate-900" role="table" aria-label="Bảng 10 động từ bất quy tắc">
      {['V1', 'V2', 'V3', ''].map((h, i) => <p key={i} className="font-pixel text-2xl leading-none bg-indigo-900 text-yellow-300 px-2 py-2" role="columnheader">{h}</p>)}
      {V3.map((v, i) => <React.Fragment key={v[0]}>{[0, 1, 2].map(k => <p key={k} role="cell" lang="en" className={`px-2 py-1 border-t-2 border-slate-300 leading-tight self-stretch flex flex-col justify-center ${i % 2 ? 'bg-sky-50' : ''} ${k === 2 ? 'font-bold text-rose-700' : k ? 'text-indigo-800' : 'font-bold'}`}>{k === 2 ? <span><span className="mk-y px-1">{v[k]}</span></span> : v[k]}{k === 0 && <span className="text-[0.76em] font-normal text-slate-600" lang="vi">{v[3]}</span>}</p>)}<span className={`border-t-2 border-slate-300 ${i % 2 ? 'bg-sky-50' : ''}`}><Hear text={v3Say(v)} /></span></React.Fragment>)}
    </div><p className="mt-2 text-slate-900">Sau <Hi>have / has</Hi> luôn dùng cột <Hi>V3</Hi>. Động từ có quy tắc thì V2 và V3 giống nhau: finish – finished – finished.</p></> }
];
