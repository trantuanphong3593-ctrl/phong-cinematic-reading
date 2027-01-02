/* 4 trạm Reported Speech. Mỗi trạm 1 component riêng, xong thì gọi onDone() (thưởng +5 xu, 1 lần / học sinh / trạm). */
import React, { useEffect, useState } from 'react';
import { MACH, MATCH, ORDER, orderText, BUGS } from './data.js';
import { shuffle, good, bad, Say, Again } from '../../academy/kit.jsx';
import { Sound } from '../../sound.js';
import Hear from '../../Hear.jsx';
import { Rich } from '../../mark.jsx';
import Machine from '../../academy/Machine.jsx';
import Matcher from '../../academy/Matcher.jsx';
import BugFixer from '../../academy/BugFixer.jsx';

/* ---------- TRẠM 1: máy chuyển câu trực tiếp thành gián tiếp ---------- */
const VT = { b: 'am / is → was, are → were. Ở đây you thành I nên are thành was.', d: 'Bỏ do, động từ tự lùi thì: swim → swam.', w: 'will → would, động từ sau would để nguyên mẫu.', c: 'can → could, động từ sau could để nguyên mẫu.' };
const AT = { b: 'now → then (lúc đó).', d: 'here → there (ở đó).', w: 'tomorrow → the next day (ngày hôm sau).', c: 'today → that day (hôm đó).' };
const TIP = (id, k) => ({ R: ['asked', 'Động từ tường thuật của câu hỏi. Không dùng said hay told ở đây.'], I: ['if / whether', 'Nghĩa là “liệu có … không”. Dùng từ nào cũng được.'], S: ['S', 'Chủ ngữ đứng TRƯỚC động từ. you đổi thành I vì mình là người được hỏi.'], V: ['V lùi thì', VT[k[0]]], A: ['Trạng từ', AT[k[0]]] }[id]);
const Head = (k, m) => <div className="mt-4 border-4 border-sky-300 bg-sky-950 text-white p-3 text-center" data-direct><p className="font-pixel text-xl text-sky-200 leading-none">💬 CÂU TRỰC TIẾP</p><p className="text-[20px] sm:text-[24px] font-bold leading-snug mt-1" lang="en">“{m.d}”</p><p className="font-pixel text-2xl text-yellow-300 leading-none mt-1" aria-hidden="true">▼ MÁY CHUYỂN ĐỔI ▼</p></div>;
const Station1 = p => <Machine {...p} mach={MACH} ids={['R', 'I', 'S', 'V', 'A']} col={{ R: '#c084fc', I: '#facc15', S: '#38bdf8', V: '#4ade80', A: '#fdba74' }} short={{}} tip={TIP} head={Head} step={k => k[0]} guide="Gạt công tắc để chuyển đủ 4 kiểu câu hỏi nhé!"
  switches={[{ name: 'Thì của câu gốc', opts: [['b', 'am/is/are', 'Câu hỏi với to be'], ['d', 'do/does', 'Câu hỏi với do / does'], ['w', 'will', 'Câu hỏi với will'], ['c', 'can', 'Câu hỏi với can']] }, { name: 'Từ nối', opts: [['i', 'if', 'Dùng if'], ['h', 'whether', 'Dùng whether']] }]} />;
/* ---------- TRẠM 2: nối cặp từ biến đổi ---------- */
const VERB = ['am / is', 'will', 'can'];
const Station2 = p => <Matcher {...p} items={MATCH} left="Từ trong câu trực tiếp" right="Từ trong câu tường thuật" big="sm:text-3xl" ask="Bấm một từ của câu trực tiếp, rồi bấm từ nó biến thành!" start="Động từ thì lùi về quá khứ, từ chỉ nơi chốn và thời gian thì lùi ra xa." over="Đủ 8 cặp! Nhớ 8 cặp này là chuyển câu rất nhanh."
  hint={c => <><b lang="en">{c[0]}</b> {VERB.includes(c[0]) ? 'là động từ, hãy tìm dạng quá khứ của nó.' : `nghĩa là “${c[3]}”, hãy tìm từ có nghĩa xa hơn.`}</>} pair={c => <><span className="text-slate-600">“{c[5]}” → </span><b><Rich s={c[2]} /></b></>} />;
/* ---------- TRẠM 3: sắp xếp trật tự từ sau if / whether ---------- */
function Order({ o, i, onOk }) {
  const mix = () => { let a; do a = shuffle(o.p); while (a.every((x, k) => x === o.p[k])); return a; }, [pool] = useState(mix), [got, setGot] = useState([]), [no, setNo] = useState(''), ok = got.length === o.p.length;
  const put = w => { if (ok) return; if (w === o.p[got.length]) { const g = [...got, w]; setGot(g); setNo(''); if (g.length === o.p.length) { good(); Sound.say('leo', orderText(o), 350); onOk(); } else Sound.play('slide'); } else { bad(); setNo(''); requestAnimationFrame(() => setNo(w)); } };
  return (
    <div className={`border-4 p-3 bg-[#fff4d6] text-slate-900 ${ok ? 'border-emerald-400' : 'border-white'}`} data-order={i} data-done={ok ? 1 : 0}>
      <p className="text-[17px] leading-snug"><span className="font-pixel text-2xl mr-2 text-indigo-800">{ok ? '✅' : '🧩'} {i + 1}.</span><span lang="en">“{o.d}”</span> <span className="text-slate-600 text-[15px]">· {o.vi}</span></p>
      <div className="flex items-center gap-2 mt-2 min-h-[52px] border-b-4 border-slate-900 pb-2"><p className="flex-1 flex flex-wrap gap-x-2 gap-y-1 text-[20px] sm:text-[23px] font-bold" lang="en"><span className="text-indigo-800">{o.a}</span>{o.p.map((w, k) => <span key={k} className={k < got.length ? 'text-emerald-800' : 'text-slate-400'}>{k < got.length ? w : '____'}</span>)}</p>{ok && <Hear text={orderText(o)} />}</div>
      {!ok && <div className="flex flex-wrap gap-2 mt-3">{pool.filter(w => !got.includes(w)).map(w => <button key={w} type="button" lang="en" onClick={() => put(w)} data-piece data-ok={w === o.p[got.length] ? 1 : 0} className={`min-h-[48px] min-w-[48px] px-3 border-4 border-slate-900 bg-sky-200 hover:bg-amber-200 font-bold text-[18px] shadow-[3px_3px_0_#0b1020] ${no === w ? 'animate-[shake_.35s] bg-rose-200' : ''}`}>{w}</button>)}</div>}
      {(no || ok) && <p className={`mt-2 text-[16px] font-semibold ${ok ? 'text-emerald-800' : 'text-rose-800'}`} role="status">🎤 {ok ? 'Đúng rồi! ' : 'Chưa tới lượt mảnh này. '}{o.tip}</p>}
    </div>);
}
function Station3({ imgs, onDone }) {
  const [n, setN] = useState(0), [r, setR] = useState(0), all = ORDER.length;
  useEffect(() => () => Sound.stopVoice(), []);
  const okd = () => setN(x => { if (x + 1 === all) setTimeout(onDone, 500); return x + 1; });
  return (
    <div data-station="3"><p className="text-white text-[17px] mb-3 text-center">Bấm các mảnh theo <b className="text-yellow-300">đúng thứ tự S + V</b> để hoàn thành câu tường thuật!</p><div key={r} className="grid gap-3">{ORDER.map((o, i) => <Order key={i} o={o} i={i} onOk={okd} />)}</div>
      <Say imgs={imgs} pose={n === all ? 1 : 0} tone={n === all ? 'ok' : ''}>{n === all ? 'Câu nào cũng đúng trật tự! Nhớ: sau if / whether là chủ ngữ rồi mới tới động từ.' : `Ngay sau if / whether luôn là chủ ngữ. Đã xếp ${n}/${all}.`}</Say>{n === all && <div className="text-center mt-4"><Again onClick={() => { Sound.stopVoice(); setN(0); setR(r + 1); Sound.play('click'); }} /></div>}</div>);
}
/* ---------- TRẠM 4: bắt lỗi kinh điển ---------- */
const Station4 = p => <BugFixer {...p} bugs={BUGS} ready="Bút đỏ của biên tập viên đã sẵn sàng!" done="Bản tin sạch lỗi! Bốn lỗi này rất hay gặp trong bài kiểm tra, nhớ nhé." />;
export const STATIONS = [[Station1, '⚙️', 'Máy chuyển đổi'], [Station2, '🔗', 'Nối cặp từ'], [Station3, '🧩', 'Xếp từ'], [Station4, '🐞', 'Bắt lỗi']];
