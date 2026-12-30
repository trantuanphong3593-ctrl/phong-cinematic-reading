/* 4 trạm Present Simple. Mỗi trạm 1 component riêng, xong thì gọi onDone() (thưởng +5 xu, 1 lần / học sinh / trạm). */
import { Rich } from '../../mark.jsx';
import React, { useEffect, useRef, useState } from 'react';
import { MACH, machText, plain, pair, SORT, PLACE, placeText, BUGS } from './data.js';
import { shuffle, good, bad, Say, Again, Sparks, useNarrow } from '../../academy/kit.jsx';
import { Sound } from '../../sound.js';
import Hear from '../../Hear.jsx';
import BugFixer from '../../academy/BugFixer.jsx';
import BASKET from '../../img/obj/basket.png';

/* ---------- TRẠM 1: máy lắp ghép công thức ---------- */
const IDS = ['S', 'D', 'N', 'B', 'V', 'C', 'T'], COL = { S: '#38bdf8', D: '#c084fc', N: '#ef4444', B: '#f59e0b', V: '#facc15', C: '#94a3b8', T: '#fb7185' }, SHORT = { S: 'S', D: 'Do / Does', N: "don't / doesn't", B: 'am / is / are', V: 'V', C: '…', T: 'dấu hiệu' };
const TIP = {
  S: ['S', 'S là chủ ngữ. Trước khi chia động từ, luôn hỏi: chủ ngữ là một hay nhiều?'], D: ['Do / Does', 'Câu hỏi với động từ thường: They → Do, She → Does. Đứng đầu câu nhé!'], N: ["don't / doesn't", 'Phủ định: They → don’t, She → doesn’t. Động từ phía sau về nguyên mẫu.'],
  Bp: ['am / is / are', 'You / We / They dùng are. Riêng I dùng am: I am always on time.'], Bs: ['am / is / are', 'He / She / It dùng is. To be tự phủ định, tự hỏi, không cần do / does!'],
  Vs: ['V(s/es)', 'She + động từ thêm -s hoặc -es: play → plays.'], V: ['V nguyên mẫu', 'Động từ giữ nguyên. Có do / does / don’t / doesn’t thì càng không được thêm -s!'], C: ['…', 'Phần còn lại của câu: đồ vật, nơi chốn.'], T: ['Dấu hiệu', 'every day, every evening là dấu hiệu của Hiện tại đơn, thường đứng cuối câu.']
};
function Station1({ imgs, onDone }) {
  const [kd, setKd] = useState('v'), [gp, setGp] = useState('p'), [sg, setSg] = useState('+'), [tip, setTip] = useState(null), [seen, setSeen] = useState(['vp+']), k = kd + gp + sg, M = MACH[k], done = useRef(false), nar = useNarrow(), all = Object.keys(MACH).length;
  const change = (a, b, c) => { const n = a + b + c; if (n === k) return; setKd(a); setGp(b); setSg(c); setTip(null); Sound.play('slide'); setSeen(s => (s.includes(n) ? s : [...s, n])); };
  useEffect(() => { if (seen.length === all && !done.current) { done.current = true; setTimeout(onDone, 600); } }, [seen]);  // eslint-disable-line react-hooks/exhaustive-deps
  const n = M.b.length, per = nar ? 3 : n, rest = IDS.filter(x => !M.b.some(b => b[0] === x)), hh = nar ? 84 : 112, sw = on => `font-pixel text-xl sm:text-2xl min-h-[48px] px-3 sm:px-4 border-4 ${on ? 'bg-yellow-300 text-amber-950 border-white' : 'bg-slate-800 text-white border-slate-500'}`;
  const tk = tip === 'B' ? 'B' + gp : tip === 'V' && M.b.find(b => b[0] === 'V')[1] !== 'V' ? 'Vs' : tip;
  return (
    <div data-station="1" data-machine={k}>
      <div className="flex flex-wrap gap-x-5 gap-y-2 justify-center">
        <div className="flex gap-1" role="group" aria-label="Loại động từ">{[['v', 'Động từ thường'], ['b', 'To Be']].map(([a, t]) => <button key={a} type="button" aria-pressed={kd === a} data-kind={a} className={sw(kd === a)} onClick={() => change(a, gp, sg)}>{t}</button>)}</div>
        <div className="flex gap-1" role="group" aria-label="Nhóm chủ ngữ">{[['p', 'I-You-We-They'], ['s', 'He-She-It']].map(([a, t]) => <button key={a} type="button" aria-pressed={gp === a} data-group={a} className={sw(gp === a)} onClick={() => change(kd, a, sg)}>{t}</button>)}</div>
        <div className="flex gap-1" role="group" aria-label="Dạng câu">{[['+', 'Khẳng định'], ['-', 'Phủ định'], ['?', 'Nghi vấn']].map(([a, t]) => <button key={a} type="button" aria-label={t} title={t} aria-pressed={sg === a} data-sign={a} className={`${sw(sg === a)} min-w-[60px]`} onClick={() => change(kd, gp, a)}>({a === '-' ? '–' : a})</button>)}</div>
      </div>
      <div className="mt-4 border-4 border-white bg-slate-950 p-2 sm:p-3 shadow-[6px_6px_0_#000]">
        <div className="relative" style={{ height: nar ? 224 : 176 }}>{IDS.map(id => { const p = M.b.findIndex(b => b[0] === id), on = p >= 0, B = on ? M.b[p] : null, r = rest.indexOf(id), w = on ? 100 / per : 100 / Math.max(4, rest.length);
          return <button key={id} type="button" tabIndex={on ? 0 : -1} aria-hidden={!on} data-block={id} data-on={on ? 1 : 0} onClick={() => { if (!on) return; setTip(id); Sound.play('pop'); }}
            className="absolute p-[3px]" style={{ width: w + '%', left: (on ? p % per : r) * w + '%', top: on ? Math.floor(p / per) * hh : nar ? 180 : 128, height: on ? hh : 44, transition: 'left .45s cubic-bezier(.3,1.4,.5,1), top .45s ease, width .35s, height .35s, opacity .3s', opacity: on ? 1 : 0.4 }}>
            <span className={`h-full border-4 flex flex-col items-center justify-center text-center leading-none overflow-hidden ${tip === id ? 'border-white' : 'border-black'}`} style={{ background: COL[id], color: '#0b1020', boxShadow: 'inset -4px -4px 0 rgba(0,0,0,.28), inset 4px 4px 0 rgba(255,255,255,.35)' }}><span className="font-pixel" style={{ fontSize: on ? (nar ? 17 : 22) : nar ? 12 : 17 }}>{on ? B[1] : SHORT[id]}</span>{on && <span className="font-bold mt-1 whitespace-nowrap" lang="en" style={{ fontSize: nar ? (B[2].length > 13 ? 12 : B[2].length > 8 ? 14 : 17) : 20 }}>{B[2]}</span>}</span></button>; })}</div>
        <p className="text-[13px] text-slate-300 text-center">Hàng dưới: khối chưa dùng ở công thức này. Bấm vào khối màu để xem Leo giải thích.</p>
      </div>
      <div className="mt-3 border-4 border-slate-900 bg-[#fff4d6] p-3 text-slate-900 text-center" data-example><div className="flex items-center justify-center gap-3"><p className="text-[20px] sm:text-[24px] font-bold leading-snug" lang="en"><Rich s={machText(M)} /></p><Hear text={machText(M)} /></div><p className="text-[16px] text-slate-700">{M.vi}</p>
        {M.ans && <div className="flex items-center justify-center gap-3 mt-1"><p className="text-[17px]">Trả lời: <b lang="en"><Rich s={M.ans} /></b></p><Hear text={plain(M.ans)} /></div>}<div className="flex items-center justify-center gap-3 mt-1"><p className="text-[17px]">Thêm ví dụ: <b lang="en"><Rich s={M.e2} /></b></p><Hear text={M.e2} /></div></div>
      <Say imgs={imgs} pose={tip ? 0 : 2}>{tip ? <><b>{TIP[tk][0]}</b>: {TIP[tk][1]}</> : `Gạt 3 công tắc để ráp đủ ${all} công thức nhé! Đã ráp ${seen.length}/${all}.`}</Say>
      <p className="text-center font-pixel text-xl text-yellow-300 mt-3" data-seen={seen.length}>⚙️ {seen.length}/{all} CÔNG THỨC</p>
    </div>
  );
}

/* ---------- TRẠM 2: phân loại -s / -es / -ies ---------- */
const BK = [['s', '+ s', 'thông thường', 'bg-sky-800'], ['es', '+ es', 'o, s, sh, ch, x, z', 'bg-amber-800'], ['ies', 'y → ies', 'phụ âm + y', 'bg-emerald-800']];
const HINT = { s: 'nhìn chữ cuối: không phải o, s, sh, ch, x, z, cũng không phải phụ âm + y.', es: 'nhìn chữ cuối: nó nằm trong nhóm o, s, sh, ch, x, z đó.', ies: 'chữ cuối là y, trước y là phụ âm đó.' };
function Station2({ imgs, onDone }) {
  const [list, setList] = useState(() => shuffle(SORT)), [i, setI] = useState(0), [st, setSt] = useState(null), [shake, setShake] = useState(0), [bas, setBas] = useState({ s: [], es: [], ies: [] }), T = useRef(null), V = list[i], over = i >= list.length;
  useEffect(() => () => { clearTimeout(T.current); Sound.stopVoice(); }, []);
  const put = r => { if (st === 'ok' || over) return; if (r === V[2]) { good(); Sound.say('leo', pair(V[0], V[1]), 350); setSt('ok'); setBas(b => ({ ...b, [r]: [...b[r], V] })); T.current = setTimeout(() => { setSt(null); if (i + 1 === list.length) onDone(); setI(i + 1); }, 2400); } else { bad(); setSt('bad'); setShake(s => s + 1); } };
  const P = useRef(put); P.current = put;
  useEffect(() => { const k = e => { if (e.repeat || document.querySelector('[role=dialog]')) return; const n = '123'.indexOf(e.key); if (n >= 0) P.current(BK[n][0]); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const again = () => { setList(shuffle(SORT)); setI(0); setSt(null); setBas({ s: [], es: [], ies: [] }); Sound.play('click'); };
  return (
    <div data-station="2" data-i={i}>
      <p className="text-center text-white text-[17px]">Với He / She / It, động từ này vào giỏ nào? <span className="text-slate-300">(phím 1 2 3)</span></p>
      <div className="h-[128px] flex items-center justify-center">{over ? <p className="font-pixel text-4xl text-emerald-300" data-over>🎉 8/8 ĐỘNG TỪ!</p> : <div key={i + '-' + shake} className={`relative border-4 border-white px-6 sm:px-8 py-3 text-center min-w-[210px] ${st === 'ok' ? 'bg-emerald-600' : 'bg-indigo-900'} ${shake && st === 'bad' ? 'animate-[shake_.35s]' : 'hv-drop'}`} data-verb={V[0]}><p className="font-pixel text-4xl sm:text-5xl leading-none text-white whitespace-nowrap" lang="en">{st === 'ok' ? `${V[0]} → ${V[1]}` : V[0]}</p>{st === 'ok' && <Sparks />}</div>}</div>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">{BK.map(([r, t, n, c]) => <button key={r} type="button" disabled={over || st === 'ok'} onClick={() => put(r)} data-basket={r} className={`border-4 border-white p-2 sm:p-3 min-h-[180px] flex flex-col text-left ${c} shadow-[5px_5px_0_#000]`}><span className="font-pixel text-2xl sm:text-4xl text-white leading-none"><img src={BASKET} alt="" width="42" height="45" className="float-right w-[30px] sm:w-[42px] h-auto" /><span className="whitespace-nowrap">{t}</span><span className="block text-base sm:text-xl text-yellow-300 mt-1">{n}</span></span><span className="flex flex-wrap gap-1 mt-2">{bas[r].map(v => <span key={v[0]} className="bg-white text-slate-900 font-bold text-[13px] sm:text-[16px] px-1 sm:px-2 border-2 border-black" lang="en">{v[1]}</span>)}</span></button>)}</div>
      <Say imgs={imgs} pose={st === 'ok' || over ? 1 : st === 'bad' ? 2 : 0} tone={st || (over ? 'ok' : '')}>{over ? 'Phân loại xong hết! Nhớ thêm bạn ngoại lệ: have → has.' : st === 'ok' ? <>Đúng rồi! <b lang="en">{V[0]} → {V[1]}</b>. {V[3]}</> : st === 'bad' ? <>Chưa đúng! Gợi ý: {HINT[V[2]]}</> : 'Nhìn chữ cái cuối của động từ rồi bấm giỏ nhé!'}</Say>
      {over && <div className="text-center mt-4"><Again onClick={again} /></div>}
    </div>
  );
}

/* ---------- TRẠM 3: đặt trạng từ tần suất đúng chỗ ---------- */
function Place({ p, i, onOk }) {
  const [ok, setOk] = useState(false), [no, setNo] = useState(-1), [msg, setMsg] = useState('');
  const put = k => { if (ok) return; if (k === p.ok) { good(); Sound.say('leo', placeText(p), 350); setOk(true); setNo(-1); setMsg(''); onOk(); } else { setNo(-1); requestAnimationFrame(() => setNo(k)); bad(); setMsg(p.no); } };
  const slot = k => <button type="button" lang="en" disabled={ok} onClick={() => put(k)} data-slot={k} data-ok={k === p.ok ? 1 : 0} aria-label={ok ? undefined : `Đặt ${p.w} vào chỗ này`} className={`mx-1 min-h-[44px] border-4 font-bold ${ok ? (k === p.ok ? 'bg-emerald-600 border-emerald-900 text-white px-2 hv-drop' : 'hidden') : `border-dashed min-w-[62px] ${no === k ? 'border-rose-600 bg-rose-100 animate-[shake_.35s]' : 'border-slate-500 bg-white hover:bg-amber-200 hover:border-slate-900'}`}`}>{ok ? p.w : <span className="text-slate-400 font-pixel text-2xl">＋</span>}</button>;
  return (
    <div className={`border-4 p-3 bg-[#fff4d6] text-slate-900 ${ok ? 'border-emerald-400' : 'border-white'}`} data-place={i} data-done={ok ? 1 : 0}>
      <p className="flex items-center gap-2 mb-2"><span className="font-pixel text-2xl text-indigo-800">{ok ? '✅' : '📍'} {i + 1}.</span><span className={`font-pixel text-3xl leading-none px-3 py-1 border-4 border-slate-900 bg-yellow-300 ${ok ? 'opacity-30' : 'hv-bob'}`} lang="en">{p.w}</span></p>
      <p className="flex flex-wrap items-center gap-y-1 text-[20px] sm:text-[23px] font-bold" lang="en"><span>{p.a}</span>{slot(0)}<span className="text-indigo-800 underline decoration-4 underline-offset-4">{p.m}</span>{slot(1)}<span>{p.z}</span></p>
      {(msg || ok) && <div className="mt-2 flex items-center gap-2">{ok && <Hear text={placeText(p)} />}<p className={`text-[16px] font-semibold leading-snug ${ok ? 'text-emerald-800' : 'text-rose-800'}`} role="status">🐱 {ok ? <>{p.why}<span className="block font-normal text-slate-700">{p.vi}</span></> : msg}</p></div>}
    </div>
  );
}
function Station3({ imgs, onDone }) {
  const [n, setN] = useState(0), [r, setR] = useState(0);
  useEffect(() => () => Sound.stopVoice(), []);
  const okd = () => setN(x => { if (x + 1 === PLACE.length) setTimeout(onDone, 500); return x + 1; });
  return (
    <div data-station="3"><p className="text-white text-[17px] mb-3 text-center">Bấm vào ô <b className="text-yellow-300">＋</b> để đặt trạng từ đúng chỗ!</p><div key={r} className="grid gap-3">{PLACE.map((p, i) => <Place key={i} p={p} i={i} onOk={okd} />)}</div>
      <Say imgs={imgs} pose={n === 4 ? 1 : 0} tone={n === 4 ? 'ok' : ''}>{n === 4 ? 'Chuẩn giờ! Nhớ câu thần chú: TRƯỚC động từ thường, SAU to be.' : `Động từ gạch chân là động từ thường hay to be? Đã đặt ${n}/4.`}</Say>{n === 4 && <div className="text-center mt-4"><Again onClick={() => { Sound.stopVoice(); setN(0); setR(r + 1); Sound.play('click'); }} /></div>}</div>
  );
}

/* ---------- TRẠM 4: bắt lỗi kinh điển ---------- */
const Station4 = p => <BugFixer {...p} bugs={BUGS} ready="Còi trưởng ga đã sẵn sàng!" done="Lịch trình sạch bóng lỗi! Bốn lỗi này rất hay gặp trong bài kiểm tra, nhớ nhé." />;
export const STATIONS = [[Station1, '⚙️', 'Máy lắp ghép'], [Station2, '🧺', '-s, -es, -ies'], [Station3, '📍', 'Đặt trạng từ'], [Station4, '🐞', 'Bắt lỗi']];
