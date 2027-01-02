/* TRẠM BẮT LỖI KINH ĐIỂN dùng chung (mỗi câu 1 từ sai: { s, w, opts, why, tip }). Bấm thẳng vào từ sai rồi chọn cách sửa. */
import React, { useEffect, useState } from 'react';
import { shuffle, good, bad, Say, Again } from './kit.jsx';
import { Sound } from '../sound.js';
import Hear from '../Hear.jsx';
import { UI } from '@topic/data.js';
export const bugText = b => b.s.map((w, k) => (k === b.w ? b.opts[0] : w)).join(' ');
const cut = w => w.replace(/[.,]$/, '');

function Bug({ b, i, onOk }) {
  const [found, setFound] = useState(false), [fixed, setFixed] = useState(false), [no, setNo] = useState(-1), [opts] = useState(() => shuffle(b.opts)), [bads, setBads] = useState([]), [msg, setMsg] = useState('');
  const word = k => { if (found) return; if (k === b.w) { setFound(true); setNo(-1); setMsg(''); Sound.play('clue'); } else { setNo(-1); requestAnimationFrame(() => setNo(k)); bad(); setMsg(b.tip); } };
  const fix = o => { if (o === b.opts[0]) { good(); Sound.say('leo', bugText(b), 350); setFixed(true); setMsg(''); onOk(); } else { bad(); setBads(x => [...x, o]); setMsg('Chưa đúng dạng! ' + b.tip); } };
  return (
    <div className={`border-4 p-3 bg-[#fff4d6] text-slate-900 ${fixed ? 'border-emerald-400' : 'border-white'}`} data-bug={i} data-fixed={fixed ? 1 : 0}>
      <p className="flex flex-wrap items-center gap-y-1" lang="en"><span className="font-pixel text-2xl mr-2 text-indigo-800">{fixed ? '✅' : '🐞'} {i + 1}.</span>{b.s.map((w, k) => <button key={k} type="button" disabled={found} onClick={() => word(k)} data-word={k} className={`px-[5px] min-h-[44px] text-[20px] sm:text-[23px] font-bold border-2 ${found && k === b.w ? (fixed ? 'bg-emerald-600 text-white border-emerald-900' : 'bg-rose-600 text-white border-rose-900 line-through') : no === k ? 'border-rose-500 animate-[shake_.35s]' : 'border-transparent'} ${found ? '' : 'hover:border-slate-900 hover:bg-amber-200'}`}>{fixed && k === b.w ? b.opts[0] : w}</button>)}</p>
      {found && !fixed && <div className="mt-2"><p className="text-[16px]">🎯 Bắt được lỗi rồi! Sửa <b lang="en">{cut(b.s[b.w])}</b> thành:</p><div className="flex flex-wrap gap-2 mt-1">{opts.map(o => <button key={o} type="button" lang="en" disabled={bads.includes(o)} onClick={() => fix(o)} data-fix data-ok={o === b.opts[0] ? 1 : 0} className={`min-h-[48px] px-5 border-4 border-slate-900 font-bold text-[18px] ${bads.includes(o) ? 'bg-rose-200 line-through' : 'bg-white hover:bg-amber-200'}`}>{cut(o)}</button>)}</div></div>}
      {(msg || fixed) && <div className="mt-2 flex items-center gap-2">{fixed && <Hear text={bugText(b)} />}<p className={`text-[16px] font-semibold leading-snug ${fixed ? 'text-emerald-800' : 'text-rose-800'}`} role="status">{UI.face || '🐱'} {fixed ? b.why : msg}</p></div>}
    </div>
  );
}
export default function BugFixer({ imgs, onDone, bugs, ready, done }) {
  useEffect(() => () => Sound.stopVoice(), []);
  const [n, setN] = useState(0), [r, setR] = useState(0);
  const okd = () => setN(x => { if (x + 1 === bugs.length) setTimeout(onDone, 500); return x + 1; });
  return (
    <div data-station="4"><p className="text-white text-[17px] mb-3 text-center">Mỗi câu có <b className="text-yellow-300">1 từ sai</b>. Bấm thẳng vào từ đó để sửa!</p><div key={r} className="grid gap-3">{bugs.map((b, i) => <Bug key={i} b={b} i={i} onOk={okd} />)}</div>
      <Say imgs={imgs} pose={n === bugs.length ? 1 : 2} tone={n === bugs.length ? 'ok' : ''}>{n === bugs.length ? done : `${ready} Đã bắt ${n}/${bugs.length} lỗi.`}</Say>{n === bugs.length && <div className="text-center mt-4"><Again onClick={() => { setN(0); setR(r + 1); Sound.play('click'); }} /></div>}</div>
  );
}
