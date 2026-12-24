/* Trục thời gian: box = chấm đóng kín trong hộp ở quá khứ, br = mũi tên cầu nối tới BÂY GIỜ. Dùng ở thẻ 1 và Trạm 1 */
import React from 'react';
export function TimeLine({ mode }) {
  const box = mode === 'box';
  return (
    <svg viewBox="0 0 300 96" className="w-full block border-2 border-slate-900 bg-white" shapeRendering="crispEdges" role="img" aria-label={box ? 'Trục thời gian: chuyện đóng kín trong hộp ở quá khứ, không chạm tới bây giờ' : 'Trục thời gian: cây cầu nối từ quá khứ tới bây giờ'} data-timeline={mode}>
      <path d="M8 70H284M278 64L290 70L278 76" fill="none" stroke="#0f172a" strokeWidth="4" /><path d="M244 58V82" stroke="#059669" strokeWidth="6" />
      <g fontFamily="VT323, monospace" fontSize="19" fill="#0f172a"><text x="10" y="92">QUÁ KHỨ</text><text x="244" y="94" textAnchor="middle" fill="#047857">BÂY GIỜ</text></g>
      {box ? <g><path d="M52 26H112V66H52Z" fill="#b45309" stroke="#0f172a" strokeWidth="4" /><path d="M46 18H118V32H46Z" fill="#d97706" stroke="#0f172a" strokeWidth="4" /><path d="M76 34H88V46H76Z" fill="#fde047" stroke="#0f172a" strokeWidth="3" /><circle cx="82" cy="70" r="7" fill="#e11d48" stroke="#0f172a" strokeWidth="3" /><path d="M150 38H214" stroke="#94a3b8" strokeWidth="4" strokeDasharray="8 8" /><path d="M174 28L190 48M190 28L174 48" stroke="#e11d48" strokeWidth="5" /></g>
        : <g><path d="M72 62Q158 -14 244 50" fill="none" stroke="#0f172a" strokeWidth="13" /><path d="M72 62Q158 -14 244 50" fill="none" stroke="#38bdf8" strokeWidth="7" className="tl-flow" strokeDasharray="14 6" /><path d="M232 36L250 56L226 56Z" fill="#0ea5e9" stroke="#0f172a" strokeWidth="3" /><circle cx="72" cy="70" r="7" fill="#e11d48" stroke="#0f172a" strokeWidth="3" /></g>}
    </svg>
  );
}
