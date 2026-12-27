/* ⏩ BỎ QUA (26/12/2026): chỉ hiện với học sinh ĐÃ xem hết Intro bài này một lần (bước "intro" trong gate/Gate.jsx: tính theo từng
   học sinh đăng nhập, có đồng bộ Google Sheet), hoặc giáo viên (?gv=1). Bản gốc: tools/nghe/BoQua.jsx. */
import React, { useEffect, useState } from 'react';
import { Gate } from './gate/Gate.jsx';
import { Nghe } from './nghe.js';
const xem = id => { const s = Gate.status(id); return !!s.intro || !!s.ok; };
export function BoQua({ id, onLesson, Sound }) {
  const [hien, setHien] = useState(() => xem(id));   // chốt lúc mở Intro: em xem lần đầu tới cảnh cuối thì chưa hiện
  useEffect(() => { const f = e => { if (e.detail && e.detail.pulled && xem(id)) setHien(true); }; window.addEventListener('rq-gate', f); return () => window.removeEventListener('rq-gate', f); }, [id]);
  if (!hien) return null;
  const b = 'font-pixel text-xl leading-none min-h-[44px] px-3 border-2 flex-1 sm:flex-none';
  return (
    <div className="flex items-center gap-2 bg-slate-900 border-b-4 border-white px-2 py-1" data-bo-qua>
      <p className="font-pixel text-lg leading-none text-emerald-300 flex-1 hidden sm:block">✅ Em đã xem hết phần này</p>
      <button type="button" className={`${b} bg-slate-700 text-white border-slate-300`} data-bo-cau onClick={() => { Sound.unlock(); Nghe.boQua(); }}>⏩ Bỏ qua câu</button>
      <button type="button" className={`${b} bg-yellow-300 text-amber-950 border-white`} data-bo-het onClick={() => { Sound.play('click'); onLesson(); }}>⏭ Vào bài học</button>
    </div>
  );
}
