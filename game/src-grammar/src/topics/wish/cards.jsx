/* 4 thẻ bài giảng Wish Clauses */
import { Rich } from '../../mark.jsx';
import React from 'react';
import { LEC, BACK, SIGNS } from './data.js';
import { Hi, Sec, Row, Ex } from '../../academy/kit.jsx';
const E = ({ x }) => <Ex en={x[0]} vi={x[1]} />;
const V = 'text-indigo-700';
const Red = ({ t, no, yes, children }) => <div className="mt-3 border-4 border-slate-900 bg-red-600 text-white p-3" role="note" data-warn><p className="font-pixel text-3xl leading-none">⚠️ {t}</p><p className="mt-1 text-[1.02em]" lang="en"><span className="line-through opacity-90">{no}</span> ✗ &nbsp; <b className="bg-white text-emerald-800 px-1 pb-[5px]"><Rich s={yes} /></b> ✓</p>{children && <p className="mt-1 text-[0.88em]">{children}</p>}</div>;
const Sign = ({ i }) => <p className="mt-3 border-4 border-slate-900 bg-amber-300 text-slate-900 px-3 py-2">🔎 Dấu hiệu: <b lang="en" className="mk-v">{SIGNS[i][2]}</b></p>;
export const CARDS = [
  { t: 'Nguyên tắc vàng: LÙI 1 THÌ', leo: 'Điều ước thường trái với sự thật. Muốn ước thì bước lùi một thì, nhớ nha!', pose: 0, body: () => <>
    <p className="text-slate-900">Câu <Hi>wish</Hi> nói điều mình mong nhưng <b className="mk-y">trái với sự thật</b> hoặc <b className="mk-y">khó xảy ra</b>, nên động từ sau <Hi>wish</Hi> phải <b className="mk-y">lùi 1 thì</b>.</p>
    <div className="mt-3 border-4 border-slate-900 bg-white text-slate-900" role="table" aria-label="Bảng lùi một thì"><div className="grid grid-cols-[1fr_auto_1fr] bg-indigo-900 text-yellow-300 font-pixel text-2xl leading-none px-2 py-2"><span>Sự thật</span><span /><span className="text-right">Sau wish</span></div>
      {BACK.map(([a, b, x], i) => <div key={a} role="row" className={`grid grid-cols-[1fr_auto_1fr] items-center px-2 py-1 border-t-2 border-slate-300 ${i % 2 ? 'bg-sky-50' : ''}`}><b className="text-indigo-800">{a}</b><span className="font-pixel text-3xl leading-none text-rose-600 hv-bob" aria-label="lùi thành">⏪</span><span className="text-right"><b className="text-rose-700 mk-y px-1">{b}</b><span className="block text-[0.8em] text-slate-600" lang="en">{x}</span></span></div>)}</div>
    <div className="grid sm:grid-cols-2 gap-3 mt-3"><div className="border-4 border-slate-900 bg-sky-100 p-2"><p className="font-bold text-slate-900 mb-1">I / You / We / They + <Hi>wish</Hi></p><E x={LEC.a1} /></div><div className="border-4 border-slate-900 bg-amber-100 p-2"><p className="font-bold text-slate-900 mb-1">He / She / It + <Hi>wishes</Hi></p><E x={LEC.a2} /></div></div>
    <p className="mt-3 text-slate-900">Sau <Hi>wish</Hi> có thể thêm <b lang="en">that</b>, nghĩa không đổi: <b lang="en"><Rich s="I wish (that) I had a dog." /></b></p></> },
  { t: 'Ước ở HIỆN TẠI: DẠNG CHÍNH', leo: 'Bây giờ không có mà muốn có thì dùng V2. Bây giờ chưa làm được mà muốn làm được thì dùng could!', pose: 2, body: () => <>
    <Sec t="TRÁI VỚI SỰ THẬT BÂY GIỜ"><Row s="+" c="bg-emerald-600" f={<>S + <Hi>wish(es)</Hi> + S + <Hi c={V}>V2/ed</Hi></>} en={LEC.b1[0]} vi={LEC.b1[1]} /><Row s="–" c="bg-rose-600" f={<>S + <Hi>wish(es)</Hi> + S + <Hi c={V}>didn't + V</Hi></>} en={LEC.b2[0]} vi={LEC.b2[1]} /><Row s="★" c="bg-amber-600" f={<>S + <Hi>wish(es)</Hi> + S + <Hi c={V}>could + V</Hi></>} en={LEC.b4[0]} vi={LEC.b4[1]} /></Sec>
    <Red t="TO BE: ƯU TIÊN were CHO MỌI CHỦ NGỮ!" no="I wish I am taller." yes="I wish I were taller.">Với I / he / she / it, was cũng được chấp nhận (sách giáo khoa có câu dùng was). Khi làm bài, em chọn were là an toàn nhất.</Red>
    <div className="mt-3 border-4 border-slate-900 bg-white p-2"><E x={LEC.b3} /></div><Sign i={0} /></> },
  { t: 'Ước ở TƯƠNG LAI: MONG THAY ĐỔI', leo: 'Mong trời tạnh, mong bạn đến… Chuyện sắp tới thì gọi would hoặc could!', pose: 0, body: () => <>
    <Sec t="CHUYỆN SẮP TỚI, CHUYỆN MONG THAY ĐỔI"><Row s="+" c="bg-emerald-600" f={<>S + <Hi>wish(es)</Hi> + S + <Hi c={V}>would / could + V</Hi></>} en={LEC.c1[0]} vi={LEC.c1[1]} /><Row s="–" c="bg-rose-600" f={<>S + <Hi>wish(es)</Hi> + S + <Hi c={V}>wouldn't / couldn't + V</Hi></>} en={LEC.c3[0]} vi={LEC.c3[1]} /></Sec>
    <div className="mt-3 border-4 border-slate-900 bg-violet-100 p-3"><p className="text-slate-900 mb-2"><b className="mk-y">would</b>: mong <b className="mk-y">người khác, sự việc</b> thay đổi. <b className="mk-y">could</b>: mong <b className="mk-y">có thể</b> làm được. Ước cho chính mình thì chọn could.</p><E x={LEC.c2} /></div>
    <Red t="SAU wish KHÔNG DÙNG will / can!" no="I wish it will stop raining." yes="I wish it would stop raining." />
    <Red t="ƯỚC CHO CHÍNH MÌNH: KHÔNG DÙNG would!" no="I wish I would run faster." yes="I wish I could run faster." />
    <p className="mt-3 border-4 border-slate-900 bg-emerald-100 text-slate-900 p-3">💡 Chuyện tương lai <b className="mk-y">có thể xảy ra thật</b> thì dùng <Hi>hope</Hi>, không dùng wish: <b lang="en"><Rich s="I hope it will be sunny tomorrow." /></b></p><Sign i={1} /></> },
  { t: 'Ước ở QUÁ KHỨ', leo: 'Chuyện đã qua thì không sửa được, chỉ còn nuối tiếc: had + V3. Hu hu, con cá hôm qua…', pose: 2, body: () => <>
    <Sec t="NUỐI TIẾC CHUYỆN ĐÃ QUA"><Row s="+" c="bg-emerald-600" f={<>S + <Hi>wish(es)</Hi> + S + <Hi c={V}>had + V3/ed</Hi></>} en={LEC.d1[0]} vi={LEC.d1[1]} /><Row s="–" c="bg-rose-600" f={<>S + <Hi>wish(es)</Hi> + S + <Hi c={V}>hadn't + V3/ed</Hi></>} en={LEC.d2[0]} vi={LEC.d2[1]} /></Sec>
    <Sign i={2} />
    <div className="mt-3 border-4 border-slate-900 bg-white p-3"><p className="font-pixel text-2xl leading-none text-indigo-800 mb-2">📌 NHỚ NHANH 3 ĐIỀU ƯỚC</p><div className="grid sm:grid-cols-3 gap-2">{SIGNS.map(([ic, n, s, f], i) => <div key={n} className={`border-4 border-slate-900 p-2 text-center text-slate-900 ${['bg-sky-200', 'bg-emerald-200', 'bg-amber-200'][i]}`}><p className="font-pixel text-2xl leading-none">{ic} {n}</p><p className="font-bold text-rose-700 mt-1"><span className="mk-y px-1">{f}</span></p><p className="text-[0.8em] text-slate-700" lang="en">{s}</p></div>)}</div></div></> }
];
