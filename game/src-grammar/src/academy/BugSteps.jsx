/* TRẠM BẮT LỖI NHIỀU BƯỚC dùng chung. fix = các bước sửa; mỗi bước { vị trí từ sai: { opts (đầu tiên là đúng), why } }; bước có 2 vị trí = sửa chỗ nào cũng được. */
import React, { useEffect, useState } from 'react';
import { shuffle, good, bad, Say, Again } from './kit.jsx';
import { Sound } from '../sound.js';
import Hear from '../Hear.jsx';
import { UI } from '@topic/data.js';
function Bug({ b, i, onOk }) {
  const [ws, setWs] = useState(b.s), [step, setStep] = useState(0), [found, setFound] = useState(-1), [green, setGreen] = useState([]), [no, setNo] = useState(-1), [opts, setOpts] = useState([]), [bads, setBads] = useState([]), [msg, setMsg] = useState(null), fixed = step >= b.fix.length, F = b.fix[step] || {};
  const word = k => { if (found >= 0 || fixed) return; if (F[k]) { setFound(k); setNo(-1); setMsg(null); setBads([]); setOpts(shuffle(F[k].opts)); Sound.play('clue'); } else { setNo(-1); requestAnimationFrame(() => setNo(k)); bad(); setMsg({ t: b.tip }); } };
  const fix = o => { const X = F[found]; if (o !== X.opts[0]) { bad(); setBads(x => [...x, o]); setMsg({ t: 'Chưa đúng dạng! ' + b.tip }); return; } const w2 = ws.map((w, k) => (k === found ? o : w)); good(); setWs(w2); setGreen(g => [...g, found]); setFound(-1); setStep(step + 1); setMsg({ t: X.why, ok: 1 }); if (step + 1 >= b.fix.length) { Sound.say('leo', w2.join(' '), 350); onOk(); } };
  const cut = w => w.replace(/[.,]$/, '');
  return (
    <div className={`border-4 p-3 bg-[#fff4d6] text-slate-900 ${fixed ? 'border-emerald-400' : 'border-white'}`} data-bug={i} data-fixed={fixed ? 1 : 0} data-step-now={step}>
      <p className="flex flex-wrap items-center gap-y-1" lang="en"><span className="font-pixel text-2xl mr-2 text-indigo-800">{fixed ? '✅' : '🐞'} {i + 1}.</span>{ws.map((w, k) => <button key={k} type="button" disabled={found >= 0 || fixed} onClick={() => word(k)} data-word={k} data-wrong={F[k] ? 1 : 0} className={`px-[5px] min-h-[44px] text-[20px] sm:text-[23px] font-bold border-2 ${k === found ? 'bg-rose-600 text-white border-rose-900 line-through' : green.includes(k) ? 'bg-emerald-600 text-white border-emerald-900' : no === k ? 'border-rose-500 animate-[shake_.35s]' : 'border-transparent'} ${found >= 0 || fixed ? '' : 'hover:border-slate-900 hover:bg-amber-200'}`}>{w}</button>)}</p>
      {b.fix.length > 1 && !fixed && <p className="text-[15px] text-slate-700">Câu này có {b.fix.length} chỗ sai · đã sửa {step}/{b.fix.length}</p>}
      {found >= 0 && <div className="mt-2"><p className="text-[16px]">🎯 Bắt được lỗi rồi! Sửa <b lang="en">{cut(ws[found])}</b> thành:</p><div className="flex flex-wrap gap-2 mt-1">{opts.map(o => <button key={o} type="button" lang="en" disabled={bads.includes(o)} onClick={() => fix(o)} data-fix data-ok={o === F[found].opts[0] ? 1 : 0} className={`min-h-[48px] px-5 border-4 border-slate-900 font-bold text-[18px] ${bads.includes(o) ? 'bg-rose-200 line-through' : 'bg-white hover:bg-amber-200'}`}>{cut(o)}</button>)}</div></div>}
      {msg && <div className="mt-2 flex items-center gap-2">{fixed && <Hear text={ws.join(' ')} />}<p className={`text-[16px] font-semibold leading-snug ${msg.ok ? 'text-emerald-800' : 'text-rose-800'}`} role="status">{UI.face || '🐱'} {msg.t}</p></div>}
    </div>
  );
}
export default function BugSteps({ imgs, onDone, bugs, intro, ready, done }) {
  const [n, setN] = useState(0), [r, setR] = useState(0);
  useEffect(() => () => Sound.stopVoice(), []);
  const okd = () => setN(x => { if (x + 1 === bugs.length) setTimeout(onDone, 500); return x + 1; });
  return (
    <div data-station="4"><p className="text-white text-[17px] mb-3 text-center">{intro} Bấm thẳng vào <b className="text-yellow-300">chỗ sai</b> để sửa!</p><div key={r} className="grid gap-3">{bugs.map((b, i) => <Bug key={i} b={b} i={i} onOk={okd} />)}</div>
      <Say imgs={imgs} pose={n === bugs.length ? 1 : 2} tone={n === bugs.length ? 'ok' : ''}>{n === bugs.length ? done : `${ready} Đã sửa ${n}/${bugs.length} câu.`}</Say>{n === bugs.length && <div className="text-center mt-4"><Again onClick={() => { Sound.stopVoice(); setN(0); setR(r + 1); Sound.play('click'); }} /></div>}</div>
  );
}
