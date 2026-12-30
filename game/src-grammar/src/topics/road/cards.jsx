/* 4 thẻ bài giảng It chỉ khoảng cách + should / shouldn't */
import { Rich } from '../../mark.jsx';
import React from 'react';
import { LEC, WRONG } from './data.js';
import { Hi, Sec, Row, Ex } from '../../academy/kit.jsx';
import Hear from '../../Hear.jsx';
import { Shot } from '../../academy/Figure.jsx';
import WAY from './way.webp';
import YES from './p2.webp';
import NO from './p3.webp';
const E = ({ x }) => <Ex en={x[0]} vi={x[1]} />, B = 'text-indigo-700';
/* con đường từ nhà tới trường, thước đỏ và nhãn khoảng cách vẽ đè lên tranh */
const Way = () => <div className="relative"><img src={WAY} alt="Con đường từ nhà đến trường dài khoảng 2 km" width="840" height="264" decoding="async" className="block w-full h-auto" />
  <svg viewBox="0 0 840 264" className="absolute inset-0 w-full h-full" aria-hidden="true"><path d="M150 246h540v6H150z" fill="#fff" /><path d="M150 249l22-13v26zM690 249l-22-13v26z" fill="#fff" /><path d="M270 14h300v82H270z" fill="#fff" stroke="#0b1020" strokeWidth="5" /><text x="420" y="76" fontSize="66" textAnchor="middle" fontFamily="VT323, monospace" fill="#d0342c">about 2 km</text></svg></div>;
export const CARDS = [
  { t: 'It chỉ khoảng cách', leo: 'Tiếng Việt nói “từ nhà tới trường…”, còn tiếng Anh phải bắt đầu bằng It nhé!', pose: 0, body: () => <>
    <div className="border-4 border-slate-900 mb-3"><Way /></div>
    <Sec t="BẢNG CÔNG THỨC"><Row s="+" c="bg-emerald-600" f={<><Hi>It is</Hi> (about) + khoảng cách + <Hi c={B}>from</Hi> A <Hi c={B}>to</Hi> B</>} en={LEC.d1[0]} vi={LEC.d1[1]} /><Row s="+" c="bg-emerald-600" f={<>about = <Hi c={B}>khoảng</Hi>, khi không nói số chính xác</>} en={LEC.d2[0]} vi={LEC.d2[1]} /><Row s="–" c="bg-rose-600" f={<><Hi>It isn't far</Hi> + <Hi c={B}>from</Hi> A <Hi c={B}>to</Hi> B</>} en={LEC.d3[0]} vi={LEC.d3[1]} /></Sec>
    <div className="mt-3 border-4 border-slate-900 bg-sky-100 p-3 text-slate-900"><p className="font-pixel text-2xl leading-none text-indigo-900 mb-1">📌 GHI NHỚ</p><p><Hi>It</Hi> luôn đi với <Hi>is</Hi>, dù phía sau là <b lang="en">two kilometres</b>.</p></div></> },
  { t: 'Hỏi khoảng cách: How far', leo: 'How far nghĩa là “bao xa”. Hỏi xong nhớ đảo is lên trước it!', pose: 2, body: () => <>
    <Sec t="CÂU HỎI"><Row s="?" c="bg-indigo-600" f={<><Hi>How far is it</Hi> + <Hi c={B}>from</Hi> A <Hi c={B}>to</Hi> B?</>} en={LEC.q1[0]} vi={LEC.q1[1]} /><Row s="→" c="bg-emerald-600" f={<>Trả lời: <Hi>It's</Hi> (about) + khoảng cách.</>} en={LEC.q2[0]} vi={LEC.q2[1]} /></Sec>
    <Sec t="HỎI CÓ XA KHÔNG" className="mt-3"><Row s="?" c="bg-indigo-600" f={<><Hi>Is it far</Hi> + <Hi c={B}>from</Hi> A <Hi c={B}>to</Hi> B?</>} en={LEC.q3[0]} vi={LEC.q3[1]} /></Sec>
    <div className="mt-3 border-4 border-slate-900 bg-red-600 text-white p-3" role="note" data-warn><p className="font-pixel text-3xl leading-none">⚠️ ĐỪNG BỎ QUÊN it!</p><p className="mt-1 text-[1.02em]" lang="en">✗ <span className="line-through opacity-90">How far is from here to the zoo?</span><br />✓ <b className="bg-white text-emerald-800 px-1 pb-[5px]"><Rich s="How far is it from here to the zoo?" /></b></p></div></> },
  { t: "should / shouldn't", leo: 'should là nên, shouldn’t là không nên. Động từ phía sau để nguyên, không thêm gì cả!', pose: 0, body: () => <>
    <div className="grid sm:grid-cols-2 gap-3">{[['should', 'NÊN làm', 'bg-lime-200', YES, LEC.s1], ["shouldn't", 'KHÔNG NÊN làm', 'bg-rose-200', NO, LEC.s2]].map(([w, v, bg, ic, x]) => <div key={w} className={`border-4 border-slate-900 p-3 ${bg}`}><Shot src={ic} s={x[0]} className="border-4 border-slate-900" /><p className="font-pixel text-4xl leading-none text-slate-900 mt-2" lang="en">{w}</p><p className="font-bold text-slate-900 mt-1">{v}</p><div className="mt-2 bg-white border-2 border-slate-900 p-2"><E x={x} /></div></div>)}</div>
    <Sec t="BẢNG CÔNG THỨC" className="mt-3">{[['+', 'bg-emerald-600', <>S + <Hi>should</Hi> + <Hi c={B}>V (nguyên mẫu)</Hi></>, LEC.u1], ['+', 'bg-emerald-600', <>Dùng để khuyên, hoặc nói điều nên làm nhất</>, LEC.u2], ['?', 'bg-indigo-600', <><Hi>Should</Hi> + S + <Hi c={B}>V</Hi>?</>, LEC.s3]].map(([s, c, f, x]) => <Row key={x[0]} s={s} c={c} f={f} en={x[0]} vi={x[1]} />)}</Sec></> },
  { t: 'Bốn lỗi hay gặp', leo: 'Mấy lỗi này do dịch từng chữ mà ra. Đọc to câu đúng vài lần là quen!', pose: 2, body: () => <div className="space-y-3">{WRONG.map(([a, b, w]) => <div key={a} className="border-4 border-slate-900 bg-white p-3"><p className="text-rose-700 line-through leading-snug" lang="en">✗ {a}</p><div className="flex items-center gap-2 mt-1"><Hear text={b} /><p className="font-bold text-emerald-800 leading-snug" lang="en">✓ <Rich s={b} /></p></div><p className="text-slate-700 text-[0.9em] mt-1">{w}</p></div>)}</div> }
];
