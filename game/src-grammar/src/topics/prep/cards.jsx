/* 4 thẻ bài giảng at / on / in */
import { Rich, Marked } from '../../mark.jsx';
import React from 'react';
import { LEC, PAIRS, pair } from './data.js';
import { Hi, Sec, Ex } from '../../academy/kit.jsx';
import Hear from '../../Hear.jsx';
import AT from './mat.webp';
import ON from './mon.webp';
import IN from './min.webp';
import SAT from './sat.webp';
import SON from './son.webp';
import SIN from './sin.webp';
const E = ({ x }) => <Ex en={x[0]} vi={x[1]} />;
export const TONE = { at: ['#d0342c', 'bg-rose-200'], on: ['#1f6fd0', 'bg-sky-200'], in: ['#1f8a4a', 'bg-lime-200'] };
/* hình nhớ: at = Leo đứng ngay một điểm hẹn, on = Leo ngồi trên mặt bàn, in = Leo ngồi trong hộp */
const SQ = { at: SAT, on: SON, in: SIN }, MEM = { at: [AT, 'Leo đứng ngay cổng trường, một điểm'], on: [ON, 'Leo ngồi trên mặt bàn'], in: [IN, 'Leo ngồi bên trong chiếc hộp'] };
export const Pic = ({ k, size = 84 }) => <img src={SQ[k]} alt={MEM[k][1]} width={size} height={size} decoding="async" className="border-4 border-slate-900 object-cover shrink-0" style={{ width: size, height: size }} />;
const Big = ({ k, t, x }) => <div className={`border-4 border-slate-900 p-3 text-center ${TONE[k][1]}`}><img src={MEM[k][0]} alt={MEM[k][1]} width="420" height="236" decoding="async" className="block w-full h-auto border-4 border-slate-900" /><p className="font-pixel text-6xl leading-none mt-2" lang="en" style={{ color: TONE[k][0] }}>{k}</p><p className="font-bold text-slate-900 mt-1">{t}</p><div className="mt-2 text-left bg-white border-2 border-slate-900 p-2"><E x={x} /></div></div>;
const Part = ({ k, items, xs }) => <div className={`border-4 border-slate-900 p-3 mt-3 first:mt-0 ${TONE[k][1]}`}><div className="sm:flex sm:gap-4"><div className="flex items-center gap-2 sm:w-[118px] shrink-0"><Pic k={k} size={48} /><p className="font-pixel text-5xl leading-none" lang="en" style={{ color: TONE[k][0] }}>{k}</p></div><ul className="flex-1 mt-2 sm:mt-0 text-slate-900 space-y-1">{items.map(([a, b]) => <li key={a}><b>{a}</b>: <span lang="en"><Marked m={b.replace(/\b(at|on|in)\b/g, '*$1*')} /></span></li>)}</ul></div><div className="mt-2 bg-white border-2 border-slate-900 p-2 grid sm:grid-cols-2 gap-2">{xs.map(x => <E key={x[0]} x={x} />)}</div></div>;
export const CARDS = [
  { t: 'Ba hình dễ nhớ: at · on · in', leo: 'Nhìn hình là nhớ: một chấm nhỏ, một mặt phẳng, một cái hộp!', pose: 0, body: () => <>
    <div className="grid sm:grid-cols-3 gap-3"><Big k="at" t="MỘT ĐIỂM" x={LEC.h1} /><Big k="on" t="MỘT NGÀY · TRÊN MẶT" x={LEC.h2} /><Big k="in" t="KHOẢNG DÀI · BÊN TRONG" x={LEC.h3} /></div>
    <div className="mt-3 border-4 border-slate-900 bg-sky-100 p-3"><p className="font-pixel text-2xl leading-none text-indigo-900 mb-1">📌 GHI NHỚ</p><p className="text-slate-900">Đi từ nhỏ đến lớn: <Hi>at</Hi> (giờ, một điểm) → <Hi c="text-blue-700">on</Hi> (ngày, bề mặt) → <Hi c="text-emerald-700">in</Hi> (tháng, năm, thành phố, đất nước).</p></div></> },
  { t: 'at / on / in chỉ THỜI GIAN', leo: 'Có thứ hay có ngày cụ thể thì gọi on ngay, đừng để chữ in đánh lừa!', pose: 2, body: () => <>
    <Part k="at" items={[['Giờ', "7 o'clock, half past six"], ['Ngoại lệ', 'at night, at noon'], ['Dịp lễ', 'at Tet, at Christmas']]} xs={[LEC.t1, LEC.t2]} />
    <Part k="on" items={[['Thứ', 'on Monday, on Sunday'], ['Ngày', 'on 20th November'], ['Thứ + buổi', 'on Friday morning']]} xs={[LEC.t3, LEC.t4]} />
    <Part k="in" items={[['Tháng, mùa, năm', 'in May, in summer, in 1990'], ['Buổi', 'in the morning / afternoon / evening']]} xs={[LEC.t5, LEC.t6]} /></> },
  { t: 'at / on / in chỉ NƠI CHỐN', leo: 'Đứng ở một điểm hẹn, nằm trên mặt, hay chui vào trong? Trả lời được là chọn đúng!', pose: 0, body: () => <>
    <Part k="at" items={[['Điểm hẹn', 'at the gate, at the bus stop'], ['Số nhà', 'at 25 Green Street'], ['Nơi quen', 'at home, at school, at work']]} xs={[LEC.p1, LEC.p2]} />
    <Part k="on" items={[['Bề mặt', 'on the wall, on the table'], ['Tầng, tên đường', 'on the second floor, on Green Street'], ['Bên', 'on the left, on the right']]} xs={[LEC.p3, LEC.p4]} />
    <Part k="in" items={[['Bên trong', 'in the bag, in the room'], ['Thành phố, đất nước', 'in Da Nang, in Viet Nam']]} xs={[LEC.p5, LEC.p6]} /></> },
  { t: 'Cặp dễ nhầm', leo: 'Bốn cặp này hay gài trong bài kiểm tra lắm. Bấm loa nghe rồi đọc theo ta!', pose: 2, body: () => <>
    <Sec t="SO SÁNH TỪNG CẶP"><div className="space-y-2">{PAIRS.map(([a, b, w]) => <div key={a} className="flex items-center gap-2 border-2 border-slate-900 bg-amber-100 p-2"><Hear text={pair(a, b)} /><div className="flex-1"><p className="font-bold text-slate-900 leading-snug" lang="en"><span className="whitespace-nowrap"><Marked m={a.replace(/^(at|on|in)\b/, '*$1*')} /></span> <span className="text-rose-700">↔</span> <span className="whitespace-nowrap"><Marked m={b.replace(/^(at|on|in)\b/, '*$1*')} /></span></p><p className="text-[0.86em] text-slate-700 leading-snug">{w}</p></div></div>)}</div></Sec>
    <div className="mt-3 border-4 border-slate-900 bg-red-600 text-white p-3" role="note" data-warn><p className="font-pixel text-3xl leading-none">⚠️ CÓ last, next, this, every THÌ BỎ GIỚI TỪ!</p><p className="mt-1 text-[1.02em]" lang="en"><span>✗ <span className="line-through opacity-90">in last week</span> → ✓ <b className="bg-white text-emerald-800 px-1 pb-[5px]"><Rich s="last week" /></b></span><br /><span>✗ <span className="line-through opacity-90">on every Monday</span> → ✓ <b className="bg-white text-emerald-800 px-1 pb-[5px]"><Rich s="every Monday" /></b></span></p><div className="mt-2 bg-white border-2 border-slate-900 p-2"><E x={LEC.n1} /></div></div></> }
];
