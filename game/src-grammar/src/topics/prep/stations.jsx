/* 4 trạm at / on / in. Mỗi trạm 1 component riêng, xong thì gọi onDone() (thưởng +5 xu, 1 lần / học sinh / trạm). */
import React, { useEffect, useState } from 'react';
import { MACH, SORT, sortText, FILL, fillText, BUGS } from './data.js';
import { good, bad, Say, Again } from '../../academy/kit.jsx';
import { Sound } from '../../sound.js';
import Hear from '../../Hear.jsx';
import Machine from '../../academy/Machine.jsx';
import Baskets from '../../academy/Baskets.jsx';
import BugFixer from '../../academy/BugFixer.jsx';
import { Pic, TONE } from './cards.jsx';

/* ---------- TRẠM 1: máy ghép giới từ ---------- */
const prepOf = k => k.slice(1), TIP = (id, k) => (id === 'S' ? ['…', 'Phần đầu câu: ai làm gì, ở đâu.'] : id === 'P' ? [prepOf(k), { at: 'at chỉ MỘT ĐIỂM: một giờ trên đồng hồ, một chỗ hẹn.', on: 'on chỉ MỘT NGÀY hoặc TRÊN BỀ MẶT.', in: 'in chỉ KHOẢNG DÀI hoặc BÊN TRONG.' }[prepOf(k)]] : [MACH[k].b[2][1], 'Nhìn phần này để chọn giới từ: ' + MACH[k].use.join(' · ')]);
const Station1 = p => <Machine {...p} mach={MACH} ids={['S', 'P', 'N']} col={{ S: '#94a3b8', P: '#facc15', N: '#38bdf8' }} short={{}} tip={TIP} guide="Gạt 2 công tắc để xem đủ 6 cách dùng nhé!"
  switches={[{ name: 'Thời gian hay nơi chốn', opts: [['t', '⏰ Thời gian', 'Thời gian'], ['p', '📍 Nơi chốn', 'Nơi chốn']] }, { name: 'Giới từ', opts: ['at', 'on', 'in'].map(x => [x, x, x]) }]}
  head={(k, M) => <div className={`mt-4 border-4 border-slate-900 shadow-[0_0_0_3px_#fff] p-2 sm:p-3 flex items-center gap-3 ${TONE[prepOf(k)][1]}`} data-use><Pic k={prepOf(k)} size={72} /><div className="text-slate-900 text-[16px] sm:text-[18px] leading-snug"><p className="font-pixel text-2xl leading-none" style={{ color: TONE[prepOf(k)][0] }}>{prepOf(k)} + …</p>{M.use.map(u => <p key={u}>• {u}</p>)}</div></div>} />;

/* ---------- TRẠM 2: thả vào giỏ at / on / in ---------- */
const BK = [['at', 'at', 'một điểm', 'bg-rose-800', 'đây là MỘT ĐIỂM (giờ, chỗ hẹn) hoặc ngoại lệ at night.'], ['on', 'on', 'ngày · bề mặt', 'bg-sky-800', 'có THỨ, NGÀY, hoặc nằm TRÊN MẶT.'], ['in', 'in', 'khoảng dài · bên trong', 'bg-emerald-800', 'đây là KHOẢNG DÀI (tháng, buổi), đất nước, hoặc BÊN TRONG.']];
const Station2 = p => <Baskets {...p} items={SORT} baskets={BK} of={v => v[2]} say={sortText} why={v => v[3]} unit="CỤM TỪ" ask="Cụm từ này đi với giới từ nào?" start="Hỏi mình: một điểm, một ngày, hay một khoảng dài? Rồi bấm giỏ nhé!" over="Phân loại xong hết! Nhớ: on Monday morning nhưng in the morning."
  chip={v => sortText(v).replace('.', '')} face={(v, ok) => <p className="font-pixel text-3xl sm:text-5xl leading-none text-white" lang="en">{v[0] && v[0] + ' '}<span className={ok ? 'text-yellow-300' : 'text-yellow-300 animate-pulse'}>{ok ? v[2] : '___'}</span> {v[1]}</p>} />;

/* ---------- TRẠM 3: điền lá thư ---------- */
function Line({ f, i, onOk }) {
  const [ok, setOk] = useState(false), [bads, setBads] = useState([]), [no, setNo] = useState('');
  const put = w => { if (ok || bads.includes(w)) return; if (w === f[1]) { good(); Sound.say('leo', fillText(f), 350); setOk(true); setNo(''); onOk(); } else { bad(); setBads(b => [...b, w]); setNo(w); } };
  return (
    <div className={`border-b-2 border-dashed border-amber-700 py-3 last:border-b-0 ${ok ? 'bg-emerald-100' : ''} px-2`} data-fill={i} data-done={ok ? 1 : 0}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2"><p className="text-[19px] sm:text-[22px] font-bold text-slate-900 leading-snug flex-1 min-w-[240px]" lang="en">{f[0]} <span className={`inline-block min-w-[46px] text-center border-b-4 px-1 ${ok ? 'border-emerald-700 text-emerald-700' : 'border-slate-900 text-slate-400'}`}>{ok ? f[1] : '?'}</span> {f[2]}</p>
        {ok ? <Hear text={fillText(f)} /> : <span className="flex gap-2">{['at', 'on', 'in'].map(w => <button key={w} type="button" lang="en" disabled={bads.includes(w)} onClick={() => put(w)} data-pick={w} data-ok={w === f[1] ? 1 : 0} className={`font-pixel text-2xl min-w-[52px] min-h-[46px] border-4 border-slate-900 text-slate-900 ${bads.includes(w) ? 'bg-rose-200 line-through opacity-60' : 'bg-white hover:bg-amber-200'} ${no === w ? 'animate-[shake_.35s]' : ''}`}>{w}</button>)}</span>}</div>
      {ok ? <p className="text-[16px] text-emerald-800 font-semibold" role="status">✅ {f[3]} <span className="font-normal text-slate-700">{f[4]}</span></p> : no && <p className="text-[16px] text-rose-800 font-semibold" role="status">🐱 Chưa đúng! “{f[2].replace('.', '')}” là một điểm, một ngày / bề mặt, hay khoảng dài / bên trong?</p>}
    </div>);
}
function Station3({ imgs, onDone }) {
  const [n, setN] = useState(0), [r, setR] = useState(0), all = FILL.length;
  useEffect(() => () => Sound.stopVoice(), []);
  const okd = () => setN(x => { if (x + 1 === all) setTimeout(onDone, 500); return x + 1; });
  return (
    <div data-station="3"><p className="text-white text-[17px] mb-3 text-center">Lá thư gửi các bạn bị mất giới từ. Chọn <b className="text-yellow-300">at, on</b> hoặc <b className="text-yellow-300">in</b> cho từng dòng!</p>
      <div key={r} className="border-4 border-white shadow-[6px_6px_0_#000] bg-[#fff4d6] p-2 sm:p-4"><p className="font-pixel text-3xl text-rose-700 leading-none px-2" lang="en">✉️ Dear friends,</p>{FILL.map((f, i) => <Line key={i} f={f} i={i} onOk={okd} />)}<p className="font-pixel text-2xl text-rose-700 leading-none px-2 mt-2 text-right" lang="en">See you soon! 🐾</p></div>
      <Say imgs={imgs} pose={n === all ? 1 : 0} tone={n === all ? 'ok' : ''}>{n === all ? 'Lá thư hoàn chỉnh rồi! Khách sẽ đến đúng giờ, đúng chỗ.' : `Đọc từ đứng sau chỗ trống trước khi chọn nhé. Đã điền ${n}/${all}.`}</Say>{n === all && <div className="text-center mt-4"><Again onClick={() => { Sound.stopVoice(); setN(0); setR(r + 1); Sound.play('click'); }} /></div>}</div>);
}
/* ---------- TRẠM 4: bắt lỗi kinh điển ---------- */
const Station4 = p => <BugFixer {...p} bugs={BUGS} ready="Kính soi lỗi đã sẵn sàng!" done="Sạch bóng lỗi! Bốn lỗi giới từ này rất hay gặp trong bài kiểm tra, nhớ nhé." />;
export const STATIONS = [[Station1, '⚙️', 'Máy giới từ'], [Station2, '🧺', '3 giỏ'], [Station3, '✉️', 'Điền lá thư'], [Station4, '🐞', 'Bắt lỗi']];
