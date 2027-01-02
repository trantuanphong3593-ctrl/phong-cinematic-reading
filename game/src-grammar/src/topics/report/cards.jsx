/* 4 thẻ bài giảng Reported Speech: Yes/No Questions */
import { Rich } from '../../mark.jsx';
import React from 'react';
import { LEC, WRONG } from './data.js';
import { Hi, Sec, Ex } from '../../academy/kit.jsx';
import Hear from '../../Hear.jsx';
const B = 'text-indigo-700';
/* câu hỏi trực tiếp → câu tường thuật */
const Pair = ({ x }) => <div><p className="leading-snug text-slate-600 text-[0.95em]" lang="en">💬 “{x[0]}”</p><div className="flex items-start gap-2 mt-1"><span className="hidden sm:inline font-pixel text-2xl leading-none text-rose-700 mt-3" aria-hidden="true">→</span><Ex en={x[1]} vi={x[2]} /></div></div>;
const Block = ({ c, t, s }) => <span className="inline-flex flex-col items-center justify-center border-4 border-slate-900 px-2 sm:px-3 py-1 leading-none" style={{ background: c, boxShadow: 'inset -3px -3px 0 rgba(0,0,0,.22)' }}><span className="text-[13px] sm:text-[15px] text-slate-900">{t}</span><b className="text-[17px] sm:text-[22px] text-slate-900 mt-1" lang="en">{s}</b></span>;
const Rule = ({ n, t, c, children }) => <div className={`border-4 border-slate-900 ${c} p-3 mt-3 first:mt-0`} data-rule={n}><p className="flex items-center gap-2 text-slate-900 font-bold leading-snug"><span className="font-pixel text-3xl leading-none w-10 h-10 shrink-0 flex items-center justify-center border-4 border-slate-900 bg-slate-900 text-yellow-300">{n}</span><span>{t}</span></p><div className="mt-2 bg-white border-2 border-slate-900 p-2 grid gap-2">{children}</div></div>;
/* 1 dòng đổi: gốc → mới + ví dụ */
const Line = ({ a, b, x }) => <div className="sm:flex sm:items-center gap-3 border-t-2 border-slate-300 py-2 first:border-t-0" data-row><p className="sm:w-[44%] shrink-0 font-bold text-slate-900 leading-snug mb-1 sm:mb-0" lang="en">{a} <span className="text-slate-500">→</span> <Hi>{b}</Hi></p><div className="flex-1 min-w-0"><Pair x={x} /></div></div>;
export const CARDS = [
  { t: 'Công thức cốt lõi', leo: 'Bạn mình hỏi câu Yes/No, mình kể lại cho người khác nghe. Chỉ cần nhớ từ nối if hoặc whether là xong một nửa rồi!', pose: 0, body: () => <>
    <Sec t="CÔNG THỨC"><div className="flex flex-wrap gap-1 sm:gap-2">{[['#cbd5e1', 'S', 'Bang'], ['#c084fc', 'asked (+ O) / wanted to know', 'asked me'], ['#facc15', 'if / whether', 'if'], ['#38bdf8', 'S', 'I'], ['#4ade80', 'V (lùi 1 thì)', 'liked Ha Long Bay.']].map(([c, t, s], i) => <Block key={i} c={c} t={t} s={s} />)}</div></Sec>
    <div className="mt-3 border-4 border-slate-900 bg-sky-100 p-3 text-slate-900" data-note><p className="font-pixel text-2xl leading-none text-indigo-900 mb-1">📌 IF HAY WHETHER?</p><p><Hi>if</Hi> và <Hi>whether</Hi> đều nghĩa là “liệu có … không”. Trong bài này dùng từ nào cũng đúng.</p></div>
    <Sec t="VÍ DỤ" className="mt-3"><div className="grid gap-3"><Pair x={LEC.f1} /><Pair x={LEC.f2} /><Pair x={LEC.f3} /></div></Sec>
    <div className="mt-3 border-4 border-slate-900 bg-red-600 text-white p-3" role="note" data-warn><p className="font-pixel text-3xl leading-none">⚠️ KHÔNG DÙNG SAID / TOLD VỚI IF, WHETHER</p>{WRONG.map(([a, b, w]) => <div key={a} className="mt-2"><p lang="en">✗ <span className="line-through opacity-90">{a}</span></p><div className="flex items-center gap-2 mt-1"><Hear text={b} /><p lang="en">✓ <b className="bg-white text-emerald-800 px-1 pb-[5px]"><Rich s={b} /></b></p></div><p className="text-[0.9em] mt-1">{w}</p></div>)}</div></> },
  { t: '3 quy tắc chuyển câu', leo: 'Câu tường thuật là câu kể, không còn là câu hỏi. Vì vậy không đảo ngữ, không dấu hỏi, không do / does / did!', pose: 3, body: () => <>
    <Rule n="1" c="bg-lime-200" t={<>Đổi về trật tự <Hi>S + V</Hi>, bỏ dấu hỏi chấm</>}><Pair x={LEC.r1} /></Rule>
    <Rule n="2" c="bg-amber-200" t={<>Bỏ <Hi>do / does / did</Hi>, không giữ lại sau if / whether</>}><Pair x={LEC.r2} /></Rule>
    <Rule n="3" c="bg-sky-200" t={<>Đổi đại từ theo người nói và người nghe</>}><p className="text-slate-900 flex flex-wrap gap-x-4 gap-y-1" lang="en"><span>you → <Hi>I / he / she / they</Hi></span><span>we → <Hi>they</Hi></span><span>your → <Hi>my / their</Hi></span></p><Pair x={LEC.r3} /><Pair x={LEC.r4} /></Rule></> },
  { t: 'Bảng lùi thì', leo: 'Câu hỏi xảy ra trước lúc mình kể lại, nên động từ lùi về quá khứ một bước.', pose: 2, body: () => <>
    <Sec t="CÂU TRỰC TIẾP → CÂU TƯỜNG THUẬT"><Line a="am / is / are" b="was / were" x={LEC.be} /><Line a="V / V(s/es)" b="V2 / V-ed" x={LEC.v} /><Line a="am / is / are + V-ing" b="was / were + V-ing" x={LEC.ing} /><Line a="will" b="would" x={LEC.will} /><Line a="can" b="could" x={LEC.can} /><Line a="have / has + V3/ed" b="had + V3/ed" x={LEC.have} /></Sec>
    <div className="mt-3 border-4 border-slate-900 bg-sky-100 p-3 text-slate-900" data-note><p className="font-pixel text-2xl leading-none text-indigo-900 mb-1">📌 CÂU HỎI VỚI DID</p><p className="mb-2">did + V cũng lùi một bước: <Hi>had + V3/ed</Hi></p><Pair x={LEC.did} /></div></> },
  { t: 'Đổi từ chỉ thời gian, nơi chốn', leo: 'Lúc kể lại, mình không còn ở chỗ đó, ngày đó nữa. Vậy nên “ở đây” thành “ở đó”, “hôm nay” thành “hôm đó”.', pose: 0, body: () => <>
    <Sec t="NƠI CHỐN VÀ VẬT"><Line a="here" b="there" x={LEC.here} /><Line a="this" b="that" x={LEC.this} /></Sec>
    <Sec t="THỜI GIAN" className="mt-3"><Line a="now" b="then" x={LEC.now} /><Line a="today" b="that day" x={LEC.today} /><Line a="tomorrow" b="the next day" x={LEC.tom} /><Line a="next week" b="the following week" x={LEC.week} /></Sec></> }
];
