/* 4 trạm It + should. Mỗi trạm 1 component riêng, xong thì gọi onDone() (thưởng +5 xu, 1 lần / học sinh / trạm). */
import React, { useEffect, useState } from 'react';
import { MACH, SORT, sortText, ORDER, orderText, BUGS } from './data.js';
import { shuffle, good, bad, Say, Again } from '../../academy/kit.jsx';
import { Sound } from '../../sound.js';
import Hear from '../../Hear.jsx';
import Machine from '../../academy/Machine.jsx';
import Baskets from '../../academy/Baskets.jsx';
import BugFixer from '../../academy/BugFixer.jsx';

/* ---------- TRẠM 1: máy lắp ghép công thức ---------- */
const TIP = (id, k) => ({ I: k === 'd?' ? ['is it', 'Câu hỏi thì đảo is lên trước it.'] : ['It is / It isn’t', 'Chủ ngữ It nói về khoảng cách, luôn đi với is.'], K: k === 'd-' ? ['far', 'far = xa. It isn’t far = không xa.'] : ['Khoảng cách', 'about 2 km = khoảng 2 km. Biết số chính xác thì bỏ about.'], F: ['from + nơi đi', 'from đứng trước nơi bắt đầu.'], T: ['to + nơi đến', 'to đứng trước nơi mình muốn tới.'], H: ['How far', 'How far = bao xa, đứng đầu câu hỏi.'],
  S: ['S', 'Chủ ngữ. I, you, he, she, we, they đều dùng should, không đổi.'], O: ['should / shouldn’t', k === 's?' ? 'Câu hỏi: đưa Should lên đầu, không cần do / does.' : 'should = nên, shouldn’t = không nên. Không bao giờ thêm -s.'], V: ['V nguyên mẫu', 'Động từ để nguyên: không to, không -s, không -ing.'], C: ['…', 'Phần còn lại của câu.'] }[id]);
const Station1 = p => <Machine {...p} mach={MACH} ids={['H', 'S', 'I', 'O', 'K', 'V', 'F', 'C', 'T']} col={{ H: '#c084fc', I: '#facc15', K: '#fb7185', F: '#38bdf8', T: '#4ade80', S: '#38bdf8', O: '#facc15', V: '#4ade80', C: '#94a3b8' }} short={{ H: 'How far', I: 'It is', K: 'bao xa', F: 'from', T: 'to', S: 'S', O: 'should', V: 'V', C: '…' }} tip={TIP} guide="Gạt 2 công tắc để ráp đủ 6 công thức nhé!"
  switches={[{ name: 'Loại câu', opts: [['d', '📏 It + khoảng cách', 'It chỉ khoảng cách'], ['s', '🚦 should', "should / shouldn't"]] }, { name: 'Dạng câu', opts: [['+', '(+)', 'Khẳng định'], ['-', '(–)', 'Phủ định'], ['?', '(?)', 'Nghi vấn']] }]} />;

/* ---------- TRẠM 2: nên hay không nên ---------- */
const BK = [['y', 'should', 'NÊN làm', 'bg-emerald-800', 'việc này giúp mình an toàn hơn đó.'], ['n', "shouldn't", 'KHÔNG NÊN làm', 'bg-rose-800', 'việc này nguy hiểm hoặc làm phiền người khác.']];
const Station2 = p => <Baskets {...p} items={SORT} baskets={BK} of={v => v[1]} say={sortText} why={v => <><b lang="en">{sortText(v)}</b> {v[3]}</>} chip={v => v[0]} unit="VIỆC" ask="Khi đi đường, em nên hay không nên làm việc này?" start="Nghĩ xem việc này có an toàn không rồi bấm giỏ nhé!" over="Phân loại xong hết! Nhớ: sau should / shouldn’t động từ để nguyên."
  face={(v, ok) => <><p className="font-pixel text-3xl sm:text-4xl leading-none text-white" lang="en">{ok && <span className="text-yellow-300">{v[1] === 'y' ? 'should ' : "shouldn't "}</span>}{v[0]}</p><p className="text-[16px] text-sky-100 mt-1">{v[2]}</p></>} />;

/* ---------- TRẠM 3: xếp mảnh thành câu ---------- */
function Order({ o, i, onOk }) {
  const mix = () => { let a; do a = shuffle(o.p); while (a.every((x, k) => x === o.p[k])); return a; }, [pool] = useState(mix), [got, setGot] = useState([]), [no, setNo] = useState(''), ok = got.length === o.p.length;
  const put = w => { if (ok) return; if (w === o.p[got.length]) { const g = [...got, w]; setGot(g); setNo(''); if (g.length === o.p.length) { good(); Sound.say('leo', orderText(o), 350); onOk(); } else Sound.play('slide'); } else { bad(); setNo(''); requestAnimationFrame(() => setNo(w)); } };
  return (
    <div className={`border-4 p-3 bg-[#fff4d6] text-slate-900 ${ok ? 'border-emerald-400' : 'border-white'}`} data-order={i} data-done={ok ? 1 : 0}>
      <p className="text-[16px] text-slate-700"><span className="font-pixel text-2xl mr-2 text-indigo-800">{ok ? '✅' : '🧩'} {i + 1}.</span>{o.vi}</p>
      <div className="flex items-center gap-2 mt-2 min-h-[52px] border-b-4 border-slate-900 pb-2"><p className="flex-1 flex flex-wrap gap-x-2 gap-y-1 text-[20px] sm:text-[23px] font-bold" lang="en">{o.p.map((w, k) => <span key={k} className={k < got.length ? 'text-emerald-800' : 'text-slate-400'}>{k < got.length ? w : '____'}</span>)}</p>{ok && <Hear text={orderText(o)} />}</div>
      {!ok && <div className="flex flex-wrap gap-2 mt-3">{pool.filter(w => !got.includes(w)).map(w => <button key={w} type="button" lang="en" onClick={() => put(w)} data-piece data-ok={w === o.p[got.length] ? 1 : 0} className={`min-h-[48px] px-3 border-4 border-slate-900 bg-sky-200 hover:bg-amber-200 font-bold text-[18px] shadow-[3px_3px_0_#0b1020] ${no === w ? 'animate-[shake_.35s] bg-rose-200' : ''}`}>{w}</button>)}</div>}
      {(no || ok) && <p className={`mt-2 text-[16px] font-semibold ${ok ? 'text-emerald-800' : 'text-rose-800'}`} role="status">🐱 {ok ? 'Đúng rồi! ' : 'Chưa tới lượt mảnh này. '}{o.tip}</p>}
    </div>);
}
function Station3({ imgs, onDone }) {
  const [n, setN] = useState(0), [r, setR] = useState(0), all = ORDER.length;
  useEffect(() => () => Sound.stopVoice(), []);
  const okd = () => setN(x => { if (x + 1 === all) setTimeout(onDone, 500); return x + 1; });
  return (
    <div data-station="3"><p className="text-white text-[17px] mb-3 text-center">Bấm các mảnh theo <b className="text-yellow-300">đúng thứ tự</b> để thành câu!</p><div key={r} className="grid gap-3">{ORDER.map((o, i) => <Order key={i} o={o} i={i} onOk={okd} />)}</div>
      <Say imgs={imgs} pose={n === all ? 1 : 0} tone={n === all ? 'ok' : ''}>{n === all ? 'Câu nào cũng thẳng hàng! Nhớ: from nơi đi, to nơi đến.' : `Mảnh nào viết hoa thì đứng đầu, mảnh có dấu chấm thì đứng cuối. Đã xếp ${n}/${all}.`}</Say>{n === all && <div className="text-center mt-4"><Again onClick={() => { Sound.stopVoice(); setN(0); setR(r + 1); Sound.play('click'); }} /></div>}</div>);
}
/* ---------- TRẠM 4: bắt lỗi kinh điển ---------- */
const Station4 = p => <BugFixer {...p} bugs={BUGS} ready="Còi cảnh sát đã sẵn sàng!" done="Đường thông, câu sạch lỗi! Bốn lỗi này rất hay gặp trong bài kiểm tra, nhớ nhé." />;
export const STATIONS = [[Station1, '⚙️', 'Máy lắp ghép'], [Station2, '🧺', 'Nên / không'], [Station3, '🧩', 'Xếp câu'], [Station4, '🐞', 'Bắt lỗi']];
