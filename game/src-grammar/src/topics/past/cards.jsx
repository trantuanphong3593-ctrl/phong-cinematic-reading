/* 4 thẻ bài giảng Past Simple */
import { Rich } from '../../mark.jsx';
import React from 'react';
import { ED, IRR, LEC, SIGNS, pair } from './data.js';
import { Hi, Sec, Row } from '../../academy/kit.jsx';
import Hear from '../../Hear.jsx';

function Timeline() {
  return (
    <div className="border-4 border-slate-900 bg-sky-100 px-3 pt-3 pb-2" role="img" aria-label="Trục thời gian: hành động xảy ra và kết thúc trong quá khứ, trước hiện tại">
      <div className="relative h-[92px]">
        <div className="absolute left-0 right-3 top-[52px] h-[6px] bg-slate-900" /><div className="absolute right-0 top-[43px]" style={{ borderLeft: '16px solid #0f172a', borderTop: '12px solid transparent', borderBottom: '12px solid transparent' }} />
        <div className="absolute top-[34px] h-[42px] w-[42px] bg-rose-600 border-4 border-slate-900 text-white font-pixel text-3xl flex items-center justify-center leading-none hv-bob" style={{ left: '24%' }}>✕</div><p className="absolute top-0 font-bold text-rose-700 text-[15px] sm:text-[17px] whitespace-nowrap" style={{ left: 'calc(24% + 21px)', transform: 'translateX(-50%)' }}>{LEC.time}</p>
        <div className="absolute top-[30px] h-[50px] w-[8px] bg-emerald-600 border-2 border-slate-900" style={{ left: '76%' }} /><p className="absolute top-0 font-bold text-emerald-800 text-[15px] sm:text-[17px]" style={{ left: '76%', transform: 'translateX(-42%)' }}>NOW</p>
      </div>
      <div className="flex text-[14px] sm:text-[16px] text-slate-800"><p className="w-1/2 text-center">Quá khứ: đã xảy ra, <b className="mk-y">đã xong</b></p><p className="w-1/2 text-center">Hiện tại</p></div>
    </div>
  );
}
export const CARDS = [
  { t: 'Cách dùng & Dấu hiệu nhận biết', leo: 'Việc gì ĐÃ XONG trong quá khứ thì gọi Quá khứ đơn. Thấy 4 dấu hiệu này là bắt được ngay!', pose: 0, body: () => <>
    <p className="text-[1.12em] leading-snug text-slate-900">Diễn tả hành động <Hi>ĐÃ XẢY RA</Hi> và <Hi>KẾT THÚC</Hi> hoàn toàn trong quá khứ.</p>
    <div className="mt-3"><Timeline /></div>
    <div className="mt-2 flex items-center gap-2"><Hear text={LEC.time} /><p className="leading-snug"><b className="text-slate-900" lang="en"><Rich s={LEC.time} /></b><span className="block text-[0.86em] text-slate-600">Tôi đã dọn phòng (và đã dọn xong).</span></p></div>
    <div className="mt-3 border-4 border-slate-900 bg-amber-300 p-3"><p className="font-pixel text-2xl leading-none text-slate-900">🔎 DẤU HIỆU NHẬN BIẾT</p>
      <div className="grid sm:grid-cols-2 gap-2 mt-2">{SIGNS.map(([a, b, say]) => <div key={a} className="bg-white border-4 border-slate-900 px-3 py-2 flex items-center gap-2"><div className="flex-1 min-w-0"><p className="font-bold text-slate-900 leading-normal" lang="en"><span className="mk-v mk-y">{a}</span></p><p className="text-slate-600 text-[0.86em] leading-tight">{b}</p></div><Hear text={say} /></div>)}</div></div></> },
  { t: 'Công thức với TO BE: was / were', leo: 'Một mình thì WAS, cả nhóm thì WERE. Riêng You lúc nào cũng WERE nhé!', pose: 2, body: () => <>
    <div className="grid sm:grid-cols-2 gap-3">{[['I / He / She / It', 'Danh từ số ít (Leo, the cup)', 'was', "wasn't", 'bg-sky-200'], ['You / We / They', 'Danh từ số nhiều (my friends)', 'were', "weren't", 'bg-lime-200']].map(([a, b, c, d, bg]) => <div key={c} className={`border-4 border-slate-900 p-3 text-center ${bg}`}><p className="font-bold text-slate-900 text-[1.05em]" lang="en">{a}</p><p className="text-slate-700 text-[0.86em]">{b}</p><p className="font-pixel text-5xl leading-none text-rose-700 mt-1"><span className="mk-y px-1">{c}</span></p><p className="text-slate-900">phủ định: <b lang="en">{d}</b></p></div>)}</div>
    <Sec t="BẢNG CÔNG THỨC" className="mt-3"><Row s="+" c="bg-emerald-600" f={<>S + <Hi>was / were</Hi> + …</>} en={LEC.be1} vi="Hôm qua tôi ở nhà." /><Row s="–" c="bg-rose-600" f={<>S + <Hi>wasn't / weren't</Hi> + …</>} en={LEC.be2} vi="Chủ nhật trước họ không ở trường." /><Row s="?" c="bg-indigo-600" f={<><Hi>Was / Were</Hi> + S + …?</>} en={LEC.be3} vi="Bạn có ở công viên không? – Có. / Không." /></Sec></> },
  { t: 'Công thức với ĐỘNG TỪ THƯỜNG', leo: 'Có didn’t hoặc Did rồi thì động từ được nghỉ ngơi, về nguyên mẫu!', pose: 0, body: () => <>
    <Sec t="BẢNG CÔNG THỨC"><Row s="+" c="bg-emerald-600" f={<>S + <Hi>V2/ed</Hi></>} en={LEC.v1} vi="Cô ấy đã xem TV. / Cậu ấy đã đi học." /><Row s="–" c="bg-rose-600" f={<>S + <Hi>didn't</Hi> + <Hi c="text-indigo-700">V (nguyên mẫu)</Hi></>} en={LEC.v2} vi="Cô ấy đã không xem TV." /><Row s="?" c="bg-indigo-600" f={<><Hi>Did</Hi> + S + <Hi c="text-indigo-700">V (nguyên mẫu)</Hi>?</>} en={LEC.v3} vi="Cô ấy có xem TV không? – Có. / Không." /></Sec>
    <div className="mt-3 border-4 border-slate-900 bg-red-600 text-white p-3" role="note" data-warn><p className="font-pixel text-3xl leading-none">⚠️ CÓ didn't THÌ KHÔNG CHIA V2/ed!</p><p className="mt-1 text-[1.02em]" lang="en"><span className="line-through opacity-90">She didn't watched TV.</span> ✗ &nbsp; <b className="bg-white text-emerald-800 px-1 pb-[5px]"><Rich s="She didn't watch TV." /></b> ✓</p></div></> },
  { t: 'Quy tắc thêm -ed & 10 động từ bất quy tắc', leo: 'Bốn quy tắc cho động từ ngoan, còn 10 bạn “bướng” này thì phải học thuộc!', pose: 2, body: () => <>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{ED.map((e, i) => <div key={e.from} className="border-4 border-slate-900 bg-white p-2 flex items-center gap-2"><div className="flex-1 min-w-0"><p className="text-slate-900 leading-tight"><b>{e.t}</b>: {e.r}</p><p className="font-pixel text-3xl leading-none mt-1" lang="en"><span className="text-slate-700">{e.from}</span> <span className="text-slate-500">→</span> <span className="text-rose-700 mk-y px-1">{e.to}</span></p></div><Hear text={pair(e.from, e.to)} /></div>)}</div>
    <Sec t="10 ĐỘNG TỪ BẤT QUY TẮC HAY GẶP" className="mt-3"><div className="grid grid-cols-2 sm:grid-cols-5 gap-2">{IRR.map(([a, b, v]) => <Hear key={a} text={pair(a, b)} className="border-2 border-slate-900 bg-sky-100 px-1 py-1 text-center"><span className="block font-bold text-slate-900 leading-tight" lang="en">{a} → <span className="text-rose-700 mk-y px-1">{b}</span></span><span className="block text-slate-600 text-[0.82em] leading-tight">{v}</span></Hear>)}</div></Sec></> }
];

