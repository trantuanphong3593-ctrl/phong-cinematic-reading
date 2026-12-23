/* BƯỚC 2: 🎮 4 TRẠM TƯƠNG TÁC. Mỗi trạm là 1 component riêng, xong thì gọi onDone() (thưởng +5 xu, tính 1 lần / học sinh / trạm). */
import React, { useEffect, useRef, useState } from 'react';
import { ED, SORT, BUGS } from '../topics/pastSimple.js';
import { Leo } from '../assets.jsx';
import { Juice } from '../juice/Juice.jsx';
import { Sound } from '../sound.js';

const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const good = () => { Sound.play('correct'); Juice.correct({ coins: false, quiet: true }); };
const bad = () => { Sound.play('wrong'); Juice.miss(); };
const Say = ({ imgs, pose = 0, tone = '', children }) => <div className="flex items-end gap-3 mt-4" role="status"><Leo img={imgs.leoDetectiveSprite} pose={pose} h={88} className="shrink-0" /><p className={`flex-1 border-4 border-slate-900 shadow-[0_0_0_3px_#fff] p-3 text-[17px] leading-snug text-slate-900 ${tone === 'ok' ? 'bg-emerald-200' : tone === 'bad' ? 'bg-rose-200' : 'bg-white'}`} data-say={tone || 'info'}>{children}</p></div>;
const Again = ({ onClick, children = '↻ Làm lại' }) => <button type="button" onClick={onClick} className="font-pixel text-2xl min-h-[48px] px-5 bg-indigo-900 text-white shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]">{children}</button>;

/* ---------- TRẠM 1: máy lắp ghép công thức ---------- */
const COL = { S: '#38bdf8', dnt: '#ef4444', Did: '#a855f7', be: '#f59e0b', V2: '#22c55e', V: '#facc15', C: '#94a3b8', T: '#fb7185' };
const TIP = {
  S: 'S là chủ ngữ: người hoặc vật làm việc đó. Ở câu hỏi, S đứng SAU Did hoặc was / were.', dnt: 'didn’t = did not. Nó đã mang thì quá khứ, nên động từ phía sau về nguyên mẫu.', Did: 'Câu hỏi thì đưa Did lên đầu. Có Did rồi, động từ không chia nữa.',
  V2: 'V2/ed: có quy tắc thì thêm -ed (watched), bất quy tắc thì dùng cột 2 (went).', V: 'V nguyên mẫu: giữ y như trong từ điển, không -s, không -ed.', C: 'Phần còn lại của câu: nơi chốn, đồ vật, tính chất.', T: 'yesterday là dấu hiệu của Quá khứ đơn, thường đứng cuối câu.',
  be: 'I / he / she / it dùng was. You / we / they dùng were. To be tự phủ định, tự hỏi, không cần did!'
};
const MACH = {
  'v+': { b: [['S', 'S', 'She'], ['V2', 'V2/ed', 'watched'], ['C', '…', 'TV'], ['T', 'yesterday', 'yesterday.']], e2: 'He went to school yesterday.', vi: 'Hôm qua cô ấy đã xem TV.' },
  'v-': { b: [['S', 'S', 'She'], ['dnt', "didn't", "didn't"], ['V', 'V nguyên mẫu', 'watch'], ['C', '…', 'TV'], ['T', 'yesterday', 'yesterday.']], e2: "He didn't go to school yesterday.", vi: 'Hôm qua cô ấy đã không xem TV.' },
  'v?': { b: [['Did', 'Did', 'Did'], ['S', 'S', 'she'], ['V', 'V nguyên mẫu', 'watch'], ['C', '…', 'TV'], ['T', 'yesterday', 'yesterday?']], e2: 'Did he go to school yesterday?', vi: 'Hôm qua cô ấy có xem TV không?' },
  'b+': { b: [['S', 'S', 'She'], ['be', 'was / were', 'was'], ['C', '…', 'at home'], ['T', 'yesterday', 'yesterday.']], e2: 'They were at home yesterday.', vi: 'Hôm qua cô ấy ở nhà.' },
  'b-': { b: [['S', 'S', 'She'], ['be', "wasn't / weren't", "wasn't"], ['C', '…', 'at home'], ['T', 'yesterday', 'yesterday.']], e2: "They weren't at home yesterday.", vi: 'Hôm qua cô ấy không ở nhà.' },
  'b?': { b: [['be', 'Was / Were', 'Was'], ['S', 'S', 'she'], ['C', '…', 'at home'], ['T', 'yesterday', 'yesterday?']], e2: 'Were they at home yesterday?', vi: 'Hôm qua cô ấy có ở nhà không?' }
};
const IDS = ['S', 'Did', 'dnt', 'be', 'V2', 'V', 'C', 'T'], SHORT = { S: 'S', Did: 'Did', dnt: "didn't", be: 'was / were', V2: 'V2/ed', V: 'V nguyên mẫu', C: '…', T: 'yesterday' };
function useNarrow() {   // điện thoại dọc: khối công thức xếp 3 ô một hàng cho chữ to, không tràn
  const [n, setN] = useState(() => innerWidth < 600);
  useEffect(() => { const f = () => setN(innerWidth < 600); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []); return n;
}
export function Station1({ imgs, onDone }) {
  const [kind, setKind] = useState('v'), [sg, setSg] = useState('+'), [tip, setTip] = useState(null), [seen, setSeen] = useState(['v+']), k = kind + sg, M = MACH[k], done = useRef(false), nar = useNarrow();
  const change = (a, b) => { if (a === kind && b === sg) return; setKind(a); setSg(b); setTip(null); Sound.play('slide'); setSeen(s => (s.includes(a + b) ? s : [...s, a + b])); };
  useEffect(() => { if (seen.length === 6 && !done.current) { done.current = true; setTimeout(onDone, 600); } }, [seen]);  // eslint-disable-line react-hooks/exhaustive-deps
  const n = M.b.length, rest = IDS.filter(x => !M.b.some(b => b[0] === x)), sw = on => `font-pixel text-2xl min-h-[48px] px-4 border-4 ${on ? 'bg-yellow-300 text-amber-950 border-white' : 'bg-slate-800 text-white border-slate-500'}`;
  return (
    <div data-station="1" data-machine={k}>
      <div className="flex flex-wrap gap-x-6 gap-y-2 justify-center">
        <div className="flex gap-1" role="group" aria-label="Loại động từ">{[['v', 'Động từ thường'], ['b', 'To Be']].map(([a, t]) => <button key={a} type="button" aria-pressed={kind === a} data-kind={a} className={sw(kind === a)} onClick={() => change(a, sg)}>{t}</button>)}</div>
        <div className="flex gap-1" role="group" aria-label="Dạng câu">{[['+', 'Khẳng định'], ['-', 'Phủ định'], ['?', 'Nghi vấn']].map(([a, t]) => <button key={a} type="button" aria-label={t} title={t} aria-pressed={sg === a} data-sign={a} className={`${sw(sg === a)} min-w-[60px]`} onClick={() => change(kind, a)}>({a === '-' ? '–' : a})</button>)}</div>
      </div>
      <div className="mt-4 border-4 border-white bg-slate-950 p-2 sm:p-3 shadow-[6px_6px_0_#000]">
        <div className="relative" style={{ height: nar ? 224 : 176 }}>
          {IDS.map(id => { const p = M.b.findIndex(b => b[0] === id), on = p >= 0, B = on ? M.b[p] : null, r = rest.indexOf(id), per = nar ? 3 : n, w = on ? 100 / per : 100 / Math.max(4, rest.length), hh = nar ? 84 : 112;
            return <button key={id} type="button" tabIndex={on ? 0 : -1} aria-hidden={!on} data-block={id} data-on={on ? 1 : 0} onClick={() => { if (!on) return; setTip(id); Sound.play('pop'); }}
              className="absolute p-[3px]" style={{ width: w + '%', left: (on ? p % per : r) * w + '%', top: on ? Math.floor(p / per) * hh : nar ? 180 : 128, height: on ? hh : 44, transition: 'left .45s cubic-bezier(.3,1.4,.5,1), top .45s ease, width .35s, height .35s, opacity .3s', opacity: on ? 1 : 0.4 }}>
              <span className={`h-full border-4 flex flex-col items-center justify-center text-center leading-none overflow-hidden ${tip === id ? 'border-white' : 'border-black'}`} style={{ background: COL[id], color: '#0b1020', boxShadow: 'inset -4px -4px 0 rgba(0,0,0,.28), inset 4px 4px 0 rgba(255,255,255,.35)' }}>
                <span className="font-pixel" style={{ fontSize: on ? nar ? 18 : 'clamp(18px,2.4vw,25px)' : nar ? 14 : 18 }}>{on ? B[1] : SHORT[id]}</span>{on && <span className="font-bold mt-1" lang="en" style={{ fontSize: nar ? (B[2].length > 8 ? 15 : 18) : 21 }}>{B[2]}</span>}</span></button>; })}
        </div>
        <p className="text-[13px] text-slate-300 text-center">Hàng dưới: khối chưa dùng ở công thức này. Bấm vào khối màu để xem Leo giải thích.</p>
      </div>
      <div className="mt-3 border-4 border-slate-900 bg-[#fff4d6] p-3 text-slate-900 text-center" data-example><p className="text-[21px] sm:text-[24px] font-bold leading-snug" lang="en">{M.b.map(b => b[2]).join(' ')}</p><p className="text-[16px] text-slate-700">{M.vi}</p><p className="text-[17px] mt-1" lang="en">Thêm ví dụ: <b>{M.e2}</b></p></div>
      <Say imgs={imgs} pose={tip ? 0 : 2}>{tip ? <><b>{SHORT[tip]}</b>: {tip === 'be' && sg === '-' ? 'Phủ định chỉ cần thêm not: was not = wasn’t, were not = weren’t. Không dùng didn’t!' : TIP[tip]}</> : `Gạt công tắc để ráp đủ 6 công thức nhé! Đã ráp ${seen.length}/6.`}</Say>
      <p className="text-center font-pixel text-xl text-yellow-300 mt-3" data-seen={seen.length}>⚙️ {seen.length}/6 CÔNG THỨC</p>
    </div>
  );
}

/* ---------- TRẠM 2: phân loại động từ ---------- */
function Sparks() { return <span className="absolute inset-0 pointer-events-none" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} className="hv-spark" style={{ '--a': i * 22.5 + 'deg', background: ['#4ade80', '#86efac', '#fff', '#22c55e'][i % 4] }} />)}</span>; }
export function Station2({ imgs, onDone }) {
  const [list, setList] = useState(() => shuffle(SORT)), [i, setI] = useState(0), [st, setSt] = useState(null), [shake, setShake] = useState(0), [bas, setBas] = useState([[], []]), T = useRef(null), V = list[i], over = i >= list.length;
  useEffect(() => () => clearTimeout(T.current), []);
  const put = r => { if (st === 'ok' || over) return; if (r === V[2]) { good(); setSt('ok'); setBas(b => b.map((x, k) => (k === (r ? 0 : 1) ? [...x, V] : x))); T.current = setTimeout(() => { setSt(null); if (i + 1 === list.length) onDone(); setI(i + 1); }, 1500); } else { bad(); setSt('bad'); setShake(s => s + 1); } };
  const P = useRef(put); P.current = put;
  useEffect(() => { const k = e => { if (e.repeat || document.querySelector('[role=dialog]')) return; if (e.key === 'ArrowLeft') P.current(1); if (e.key === 'ArrowRight') P.current(0); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const again = () => { setList(shuffle(SORT)); setI(0); setSt(null); setBas([[], []]); Sound.play('click'); };
  return (
    <div data-station="2" data-i={i}>
      <p className="text-center text-white text-[17px]">Động từ này thuộc giỏ nào? <span className="text-slate-300">(phím ← →)</span></p>
      <div className="h-[128px] flex items-center justify-center">{over ? <p className="font-pixel text-4xl text-emerald-300" data-over>🎉 8/8 ĐỘNG TỪ!</p> : <div key={i + '-' + shake} className={`relative border-4 border-white px-8 py-3 text-center min-w-[210px] ${st === 'ok' ? 'bg-emerald-600' : 'bg-indigo-900'} ${shake && st === 'bad' ? 'animate-[shake_.35s]' : 'hv-drop'}`} data-verb={V[0]}><p className="font-pixel text-5xl leading-none text-white" lang="en">{st === 'ok' ? `${V[0]} → ${V[1]}` : V[0]}</p>{st === 'ok' && <Sparks />}</div>}</div>
      <div className="grid grid-cols-2 gap-3">{[[1, 'Có quy tắc', '+ ed', 'bg-emerald-800'], [0, 'Bất quy tắc', 'Cột 2', 'bg-fuchsia-800']].map(([r, t, n, c], k) => <button key={t} type="button" disabled={over || st === 'ok'} onClick={() => put(r)} data-basket={r} className={`border-4 border-white p-2 sm:p-3 min-h-[170px] flex flex-col text-left ${c} shadow-[5px_5px_0_#000]`}><span className="font-pixel text-2xl sm:text-3xl text-white leading-none">🧺 {t}<span className="block text-yellow-300">({n})</span></span><span className="flex flex-wrap gap-1 mt-2">{bas[k].map(v => <span key={v[0]} className="bg-white text-slate-900 font-bold text-[14px] sm:text-[16px] px-2 border-2 border-black" lang="en">{v[1]}</span>)}</span></button>)}</div>
      <Say imgs={imgs} pose={st === 'ok' || over ? 1 : st === 'bad' ? 2 : 0} tone={st || (over ? 'ok' : '')}>{over ? 'Phân loại xong hết! Giỏ bên phải phải học thuộc, giỏ bên trái chỉ cần nhớ quy tắc.' : st === 'ok' ? <>Đúng rồi! <b lang="en">{V[0]} → {V[1]}</b>. {V[3]}</> : st === 'bad' ? <>Chưa đúng! Gợi ý: {V[2] ? 'thử thêm -ed vào cuối xem, nghe rất quen đó.' : 'động từ này không thêm -ed, nó đổi hẳn sang dạng khác.'}</> : 'Bấm vào giỏ em chọn nhé!'}</Say>
      {over && <div className="text-center mt-4"><Again onClick={again} /></div>}
    </div>
  );
}

/* ---------- TRẠM 3: lật thẻ quy tắc -ed ---------- */
function FlipCard({ e, i, onOk }) {
  const [open, setOpen] = useState(false), [opts] = useState(() => shuffle(e.opts)), [bads, setBads] = useState([]), [ok, setOk] = useState(false);
  const pick = o => { if (ok || bads.includes(o)) return; if (o === e.opts[0]) { good(); setOk(true); onOk(); } else { bad(); setBads(b => [...b, o]); } };
  return (
    <div data-flip={i} data-open={open ? 1 : 0} className={`border-4 ${ok ? 'border-emerald-300' : 'border-white'} shadow-[5px_5px_0_#000] flex flex-col`}>
      {!open ? <button type="button" onClick={() => { setOpen(true); Sound.play('flip'); }} className="flex-1 min-h-[230px] bg-indigo-900 text-white p-3 text-center hover:bg-indigo-800" data-flip-btn><span className="block font-pixel text-6xl text-yellow-300 leading-none">{'①②③④'[i]}</span><span className="block font-pixel text-3xl leading-none mt-3">{e.t}</span><span className="block text-[15px] text-indigo-200 mt-3">Chạm để lật thẻ</span></button>
        : <div className="flex-1 bg-[#fff4d6] text-slate-900 p-3 hv-flip">
          <p className="text-[16px] leading-tight"><b>{e.t}</b>: <b className="text-rose-700">{e.r}</b></p><p className="font-pixel text-3xl leading-none mt-1" lang="en">{e.from} → <span className="text-rose-700">{e.to}</span></p><p className="text-[15px] leading-snug mt-1 text-slate-700">{e.why}</p>
          <p className="mt-2 border-t-4 border-slate-900 pt-2 text-[17px]">Viết quá khứ của <b className="font-pixel text-2xl text-indigo-800" lang="en">{e.chk}</b>:</p>
          <div className="grid grid-cols-3 gap-1 mt-1">{opts.map(o => { const b = bads.includes(o), g = ok && o === e.opts[0]; return <button key={o} type="button" lang="en" disabled={ok || b} onClick={() => pick(o)} data-chk data-ok={o === e.opts[0] ? 1 : 0} className={`min-h-[48px] border-4 font-bold text-[16px] ${g ? 'bg-emerald-600 text-white border-emerald-900' : b ? 'bg-rose-200 text-rose-900 border-rose-700 line-through animate-[shake_.35s]' : 'bg-white border-slate-900 hover:bg-amber-200'}`}>{o}</button>; })}</div>
          {(ok || bads.length > 0) && <p className={`mt-2 text-[15px] leading-snug font-semibold ${ok ? 'text-emerald-800' : 'text-rose-800'}`} role="status">{ok ? `✓ ${e.chk} → ${e.opts[0]}. Chuẩn!` : '🐱 ' + e.bad}</p>}
        </div>}
    </div>
  );
}
export function Station3({ imgs, onDone }) {
  const [n, setN] = useState(0), [r, setR] = useState(0);
  const okd = () => setN(x => { if (x + 1 === 4) setTimeout(onDone, 500); return x + 1; });
  return (
    <div data-station="3"><div key={r} className="grid sm:grid-cols-2 gap-4">{ED.map((e, i) => <FlipCard key={e.from} e={e} i={i} onOk={okd} />)}</div>
      <Say imgs={imgs} pose={n === 4 ? 1 : 0} tone={n === 4 ? 'ok' : ''}>{n === 4 ? 'Xuất sắc! Em đã nắm cả 4 quy tắc viết đuôi -ed.' : `Lật từng thẻ, đọc quy tắc rồi thử với từ mới. Đã xong ${n}/4.`}</Say>{n === 4 && <div className="text-center mt-4"><Again onClick={() => { setN(0); setR(r + 1); Sound.play('click'); }} /></div>}</div>
  );
}

/* ---------- TRẠM 4: bắt lỗi kinh điển ---------- */
function Bug({ b, i, onOk }) {
  const [found, setFound] = useState(false), [fixed, setFixed] = useState(false), [no, setNo] = useState(-1), [opts] = useState(() => shuffle(b.opts)), [bads, setBads] = useState([]), [msg, setMsg] = useState('');
  const word = k => { if (found) return; if (k === b.w) { setFound(true); setNo(-1); setMsg(''); Sound.play('clue'); } else { setNo(-1); requestAnimationFrame(() => setNo(k)); bad(); setMsg(b.tip); } };
  const fix = o => { if (o === b.opts[0]) { good(); setFixed(true); setMsg(''); onOk(); } else { bad(); setBads(x => [...x, o]); setMsg('Chưa đúng dạng! ' + b.tip); } };
  return (
    <div className={`border-4 p-3 bg-[#fff4d6] text-slate-900 ${fixed ? 'border-emerald-400' : 'border-white'}`} data-bug={i} data-fixed={fixed ? 1 : 0}>
      <p className="flex flex-wrap items-center gap-y-1" lang="en"><span className="font-pixel text-2xl mr-2 text-indigo-800">{fixed ? '✅' : '🐞'} {i + 1}.</span>{b.s.map((w, k) => <button key={k} type="button" disabled={found} onClick={() => word(k)} data-word={k} className={`px-[5px] min-h-[44px] text-[20px] sm:text-[23px] font-bold border-2 ${found && k === b.w ? (fixed ? 'bg-emerald-600 text-white border-emerald-900' : 'bg-rose-600 text-white border-rose-900 line-through') : no === k ? 'border-rose-500 animate-[shake_.35s]' : 'border-transparent'} ${found ? '' : 'hover:border-slate-900 hover:bg-amber-200'}`}>{fixed && k === b.w ? b.opts[0] : w}</button>)}</p>
      {found && !fixed && <div className="mt-2"><p className="text-[16px]">🎯 Bắt được lỗi rồi! Sửa <b lang="en">{b.s[b.w]}</b> thành:</p><div className="flex flex-wrap gap-2 mt-1">{opts.map(o => <button key={o} type="button" lang="en" disabled={bads.includes(o)} onClick={() => fix(o)} data-fix data-ok={o === b.opts[0] ? 1 : 0} className={`min-h-[48px] px-5 border-4 border-slate-900 font-bold text-[18px] ${bads.includes(o) ? 'bg-rose-200 line-through' : 'bg-white hover:bg-amber-200'}`}>{o}</button>)}</div></div>}
      {(msg || fixed) && <p className={`mt-2 text-[16px] font-semibold leading-snug ${fixed ? 'text-emerald-800' : 'text-rose-800'}`} role="status">🐱 {fixed ? b.why : msg}</p>}
    </div>
  );
}
export function Station4({ imgs, onDone }) {
  const [n, setN] = useState(0), [r, setR] = useState(0);
  const okd = () => setN(x => { if (x + 1 === BUGS.length) setTimeout(onDone, 500); return x + 1; });
  return (
    <div data-station="4"><p className="text-white text-[17px] mb-3 text-center">Mỗi câu có <b className="text-yellow-300">1 từ sai</b>. Bấm thẳng vào từ đó để sửa!</p><div key={r} className="grid gap-3">{BUGS.map((b, i) => <Bug key={i} b={b} i={i} onOk={okd} />)}</div>
      <Say imgs={imgs} pose={n === 4 ? 1 : 2} tone={n === 4 ? 'ok' : ''}>{n === 4 ? 'Sạch bóng lỗi! Bốn lỗi này rất hay gặp trong bài kiểm tra, nhớ nhé.' : `Kính lúp sẵn sàng! Đã bắt ${n}/4 lỗi.`}</Say>{n === 4 && <div className="text-center mt-4"><Again onClick={() => { setN(0); setR(r + 1); Sound.play('click'); }} /></div>}</div>
  );
}
