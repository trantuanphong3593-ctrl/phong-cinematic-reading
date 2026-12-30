/* 4 thẻ bài giảng so sánh Past Simple vs Present Perfect. Màu cố định: hổ phách = Hộp Kín, xanh trời = Cây Cầu */
import { Rich } from '../../mark.jsx';
import React from 'react';
import { LEC, WORDS, wordSay } from './data.js';
import { Hi, Ex } from '../../academy/kit.jsx';
import Hear from '../../Hear.jsx';
import { TimeLine } from './timeline.jsx';
const E = ({ x }) => <Ex en={x[0]} vi={x[1]} />;
const BOX = 'bg-amber-200', BR = 'bg-sky-200', B = 'text-amber-900', K = 'text-blue-800';
const Head = ({ box }) => <p className={`font-pixel text-xl sm:text-3xl leading-none px-2 py-2 text-white border-4 border-slate-900 ${box ? 'bg-amber-800' : 'bg-blue-800'}`}>{box ? '📦 PAST SIMPLE' : '🌉 PRESENT PERFECT'}</p>;
const ROWS = [['+', 'bg-emerald-600', 'V2/ed', 'have / has + V3/ed', 'p1', 'h1'], ['–', 'bg-rose-600', "didn't + V", "haven't / hasn't + V3/ed", 'p2', 'h2'], ['?', 'bg-indigo-600', '', '', 'p3', 'h3']];
const PAIRS = [['live', 'c1', 'c2', 'Giờ không sống nữa', 'Giờ vẫn sống'], ['finish', 'd1', 'd2', 'Nói rõ xong lúc nào', 'Chỉ cần biết giờ đã xong'], ['go / be', 'e1', 'e2', 'Kể một chuyến đi cũ', 'Đếm số lần đến nay']];
export const CARDS = [
  { t: 'Bản chất: Hộp Kín hay Cây Cầu Nối', leo: 'Chuyện xong rồi thì đóng hộp. Chuyện còn dính tới bây giờ thì bắc cầu. Hết bài, meo!', pose: 0, body: () => <>
    <div className="grid sm:grid-cols-2 gap-3 text-slate-900">
      <div className={`border-4 border-slate-900 ${BOX}`}><Head box /><div className="p-2"><TimeLine mode="box" /><p className="mt-2"><b>HỘP KÍN:</b> chuyện <Hi c={B}>đã xong hẳn</Hi> ở một thời điểm trong quá khứ.</p><div className="mt-2 bg-white border-2 border-slate-900 p-2"><E x={LEC.a1} /></div></div></div>
      <div className={`border-4 border-slate-900 ${BR}`}><Head /><div className="p-2"><TimeLine mode="br" /><p className="mt-2"><b>CÂY CẦU:</b> chuyện ở quá khứ nhưng <Hi c={K}>còn nối tới bây giờ</Hi>.</p><div className="mt-2 bg-white border-2 border-slate-900 p-2"><E x={LEC.a2} /></div></div></div>
    </div>
    <p className="mt-3 border-4 border-slate-900 bg-emerald-200 p-3 text-slate-900">🔑 Câu hỏi thần chú: <b className="mk-y">“Chuyện này còn dính tới BÂY GIỜ không?”</b> Không → 📦. Có → 🌉.</p></> },
  { t: 'So sánh công thức: + / – / ?', leo: 'Hộp Kín mượn did, Cây Cầu mượn have và has. Đừng mượn nhầm nhà nhé!', pose: 2, body: () => <div data-compare>
    <div className="grid grid-cols-2 gap-1 sm:gap-2"><Head box /><Head /></div>
    {ROWS.map(([s, c, a, b, x, y]) => <div key={s} className="mt-2 border-4 border-slate-900 bg-white text-slate-900">
      <div className="grid grid-cols-[1fr_auto_1fr] items-stretch text-center font-bold leading-snug"><p className={`p-2 flex flex-wrap items-center justify-center ${BOX}`} lang="en">{s === '?' ? <span><Hi c={B}>Did</Hi> + S + <Hi c={B}>V</Hi>?</span> : <span>S + <Hi c={B}>{a}</Hi></span>}</p><span className={`font-pixel text-3xl w-10 flex items-center justify-center text-white ${c}`}>{s}</span><p className={`p-2 flex flex-wrap items-center justify-center ${BR}`} lang="en">{s === '?' ? <span><Hi c={K}>Have / Has</Hi> + S + <Hi c={K}>V3/ed</Hi>?</span> : <span>S + <Hi c={K}>{b}</Hi></span>}</p></div>
      <div className="grid sm:grid-cols-2 gap-x-3 gap-y-2 p-2 border-t-2 border-slate-900"><E x={LEC[x]} /><E x={LEC[y]} /></div></div>)}
    <p className="mt-3 text-slate-900">He / She / It đi với <Hi c={K}>has</Hi>, còn lại là <Hi c={K}>have</Hi>. Sau <Hi c={B}>did / didn't</Hi> động từ trở về <b className="mk-y">nguyên mẫu</b>.</p></div> },
  { t: 'Từ khóa nhận biết', leo: 'Gạch chân từ chỉ thời gian trước, rồi mới chia động từ. Bí kíp giám tuyển đó!', pose: 0, body: () => <>
    <div className="grid sm:grid-cols-2 gap-3 text-slate-900">{['box', 'br'].map(k => <div key={k} className={`border-4 border-slate-900 ${k === 'box' ? BOX : BR}`}><Head box={k === 'box'} /><div className="p-2"><ul className="space-y-1">{WORDS[k].map(([w, v]) => <li key={w} className="bg-white border-2 border-slate-900 px-2 py-1 leading-tight"><b className={`mk-v mk-y ${k === 'box' ? B : K}`} lang="en">{w}</b> <span className="text-slate-600 text-[0.84em]">= {v}</span></li>)}</ul><div className="flex items-center gap-2 mt-2"><Hear text={wordSay[k]} /><span className="text-[0.9em]">Nghe Leo đọc cả nhóm</span></div></div></div>)}</div>
    <p className="mt-3 border-4 border-slate-900 bg-white p-3 text-slate-900">💡 <b lang="en" className="mk-y">for 5 years</b> dùng được cả hai: còn tiếp tới bây giờ thì 🌉 <b lang="en" className="mk-y">have lived</b>, đã kết thúc rồi thì 📦 <b lang="en" className="mk-y">lived</b>.</p></> },
  { t: '3 cặp câu đối chiếu kinh điển', leo: 'Cùng một động từ mà đổi cổng là đổi nghĩa. Đọc từng cặp cho thấm!', pose: 2, body: () => <>
    <div className="space-y-3">{PAIRS.map(([v, a, b, na, nb], i) => <div key={v} className="border-4 border-slate-900 bg-white text-slate-900" data-pair><p className="font-pixel text-2xl leading-none bg-indigo-900 text-yellow-300 px-2 py-2">CẶP {i + 1} · <span lang="en">{v}</span></p><div className="grid sm:grid-cols-2"><div className={`p-2 ${BOX}`}><p className="font-bold mb-1">📦 {na}</p><E x={LEC[a]} /></div><div className={`p-2 ${BR}`}><p className="font-bold mb-1">🌉 {nb}</p><E x={LEC[b]} /></div></div></div>)}</div>
    <div className="mt-3 border-4 border-slate-900 bg-red-600 text-white p-3" role="note" data-warn><p className="font-pixel text-2xl sm:text-3xl leading-none">⚠️ KHÔNG dùng have / has + V3 với yesterday, last…, …ago, in 2020!</p><p className="mt-2 text-[1.02em]" lang="en"><span className="line-through opacity-90">I have seen him yesterday.</span> ✗ &nbsp; <b className="bg-white text-emerald-800 px-1 pb-[5px]"><Rich s="I saw him yesterday." /></b> ✓</p></div></> }
];
