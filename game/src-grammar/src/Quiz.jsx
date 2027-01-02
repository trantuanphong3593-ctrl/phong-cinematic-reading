/* 3. ⚔️ LUYỆN TẬP: 8 câu, 3 tim, combo, 3 thẻ kỹ năng, 25 giây mỗi câu, vòng phục thù câu sai */
import React, { useEffect, useRef, useState } from 'react';
import { BANK, QUIZ_MIX, KIND, TOPIC, UI } from '@topic/data.js';
import { Leo } from './assets.jsx';
import { Juice, PowerBar, useJuice, floatText } from './juice/Juice.jsx';
import { Sound } from './sound.js';
import { Marked, solved, inWhy } from './mark.jsx';
import SendBox, { Send } from './SendBox.jsx';
import { makeRun, mmss } from './quizbank.js';   // số lần làm, điểm lần đầu, tổng thời gian
const TIME = UI.time || 25, N8 = QUIZ_MIX.length;   // số câu mỗi lượt lấy theo QUIZ_MIX của chủ điểm
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const mix = q => ({ ...q, options: shuffle(q.options) });
function draw() { const by = {}; BANK.forEach(q => { (by[q.k] = by[q.k] || []).push(q); }); Object.keys(by).forEach(k => { by[k] = shuffle(by[k]); }); return shuffle(QUIZ_MIX.map(k => by[k].pop())).map(mix); }
const award = () => { try { const a = JSON.parse(localStorage.getItem('rq-perfect') || '[]'); if (a.includes(TOPIC.id)) return false; a.push(TOPIC.id); localStorage.setItem('rq-perfect', JSON.stringify(a)); return true; } catch (e) { return false; } };
const starsOf = r => (r >= N8 ? 3 : r >= N8 * 0.75 ? 2 : r >= N8 / 2 ? 1 : 0);
export default function Quiz({ imgs, save, P, go }) {
  const [qs, setQs] = useState(draw), [i, setI] = useState(0), [pick, setPick] = useState(null), [heart, setHeart] = useState(3), [score, setScore] = useState(0), [combo, setCombo] = useState(0), [best, setBest] = useState(0), [right, setRight] = useState(0), [wrongs, setWrongs] = useState([]), [rm, setRm] = useState(null), [over, setOver] = useState(false), [hide, setHide] = useState([]), [block, setBlock] = useState(false), [left, setLeft] = useState(TIME), [shk, setShk] = useState(0);
  const run = useRef(null), t0 = useRef(Date.now()), [att, setAtt] = useState({ sid: '', secs: 0 }), diem = Math.round(right / N8 * 1000) / 100; if (!run.current) run.current = makeRun(TOPIC.id);   // 📮 lượt nộp điểm về Google Sheet
  useJuice(); const end = useRef(0), box = useRef(null), redo = rm && !rm.done, Q = redo ? rm.queue[0] : qs[i], done = pick !== null;
  useEffect(() => { Juice.resetRun(); Juice.playing(true); return () => Juice.playing(false); }, []);
  /* Đồng hồ theo Juice.now(): thẻ Đóng Băng làm đồng hồ đứng 8 giây. Vòng phục thù không tính giờ */
  useEffect(() => { if (over || redo) return undefined; end.current = Juice.now() + (TIME + Juice.clock() / 1000) * 1000; setLeft(TIME); return undefined; }, [i, over, qs]);  // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (over || done || redo) return undefined; const t = setInterval(() => { if (document.querySelector('[role=dialog]')) { end.current += 200; return; } const s = Math.max(0, Math.ceil((end.current - Juice.now()) / 1000)); setLeft(o => { if (s !== o && s <= 5 && s > 0) Sound.play('tick'); return s; }); if (s <= 0) A.current('__hetgio'); }, 200); return () => clearInterval(t); }, [i, over, done, redo]);
  const at = () => { const r = box.current && box.current.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: Math.max(120, r.top + 60) } : undefined; };
  const answer = o => {
    if (done || !Q || hide.includes(o)) return; const ok = o === Q.answer; setPick(o);
    if (redo) { Sound.play(ok ? 'correct' : 'wrong'); if (!ok) setShk(s => s + 1); return; }
    run.current.answer(Q);
    if (ok) { const c = combo + 1, pts = 100 + 50 * (c - 1), m = Juice.correct({ points: pts, at: at() }); setCombo(c); setBest(b => Math.max(b, c)); setScore(s => s + pts * m); setRight(r => r + 1); Sound.play('correct'); if (left > TIME - 8 || c === N8) setTimeout(() => floatText('PERFECT!', { x: innerWidth / 2, y: innerHeight * 0.28 }, '#8af0a0', 44), 60); }
    else { setWrongs(w => [...w, Q]); if (o !== '__hetgio' && !Juice.wrong({ at: at() })) { setBlock(true); Sound.play('click'); } else { if (o === '__hetgio') Juice.miss(); setCombo(0); setHeart(h => h - 1); Sound.play('wrong'); setShk(s => s + 1); } }
  };
  const A = useRef(answer); A.current = answer;
  const next = () => {
    Sound.play('click'); setHide([]); setBlock(false); const p = pick; setPick(null);
    if (redo) { const rest = rm.queue.slice(1), q2 = p === Q.answer ? rest : [...rest, mix(Q)]; if (!q2.length) { const first = award(); if (first) Juice.addCoins(20); Juice.win(); Sound.play('victory'); setRm({ ...rm, queue: [], tries: rm.tries + 1, done: true, first }); } else setRm({ ...rm, queue: q2, tries: rm.tries + 1 }); return; }
    if (heart <= 0 || i + 1 >= qs.length) { setOver(true); run.current.finish(diem); setAtt({ sid: Send.newId(), secs: Math.min(10800, Math.round((Date.now() - t0.current) / 1000)) }); const st = heart > 0 ? starsOf(right) : 0; save({ quiz: Math.max(P.quiz || 0, st), best: Math.max(P.best || 0, score), played: 1 }); if (heart > 0) { Juice.win(); Sound.play('victory'); } else Sound.play('wrong'); if (right === N8) award(); return; }
    setI(i + 1);
  };
  const N = useRef(next); N.current = next; const R0 = useRef({}); R0.current = { done, Q };
  useEffect(() => { const k = e => { if (e.repeat || /INPUT/.test(e.target.tagName) || document.querySelector('[role=dialog]')) return; const { done: d, Q: q } = R0.current, n = '1234'.indexOf(e.key); if (!d && q && n >= 0 && q.options[n]) A.current(q.options[n]); else if (d && e.key === 'Enter' && e.target.tagName !== 'BUTTON') N.current(); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const restart = () => { Sound.play('step'); Juice.resetRun(); run.current = makeRun(TOPIC.id); t0.current = Date.now(); setAtt({ sid: '', secs: 0 }); setQs(draw()); setI(0); setPick(null); setHeart(3); setScore(0); setCombo(0); setBest(0); setRight(0); setWrongs([]); setRm(null); setOver(false); setHide([]); setBlock(false); };
  const Y = 'font-pixel text-2xl min-h-[48px] px-5 bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,0_0_0_3px_#000,0_0_0_5px_#fff]', I = 'font-pixel text-2xl min-h-[48px] px-5 bg-indigo-900 text-white shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]';
  const ok = done && pick === (Q && Q.answer);
  if (over && !redo) return (
    <section className="max-w-3xl mx-auto p-3 sm:p-4" data-quiz="over" data-right={right}><div className="bg-slate-900 border-4 border-white shadow-[8px_8px_0_#000] p-5 text-center" data-juice-frame>
      <p className="font-pixel text-5xl text-yellow-300 leading-none">{heart > 0 ? UI.win : 'HẾT TIM!'}</p><p className="text-5xl mt-2 tracking-widest" aria-label={`${heart > 0 ? starsOf(right) : 0} trên 3 sao`}>{[0, 1, 2].map(k => <span key={k} className={k < (heart > 0 ? starsOf(right) : 0) ? 'text-yellow-300' : 'text-slate-600'}>★</span>)}</p>
      <div className="grid grid-cols-3 gap-2 mt-4 font-pixel text-xl">{[['Điểm', score], ['Đúng', `${right}/${N8}`], ['Combo', 'x' + best]].map(([a, b]) => <div key={a} className="bg-slate-800 p-2"><p className="text-slate-300">{a}</p><p className="text-3xl text-white">{b}</p></div>)}</div>
      <div className="flex items-end gap-3 mt-4 text-left"><Leo img={imgs.leo} pose={right >= 6 ? 1 : 2} h={96} className="shrink-0" /><p className="flex-1 bg-white text-slate-900 border-4 border-slate-900 p-3 text-[17px]">{right === N8 ? UI.best : heart > 0 ? UI.ok : UI.lose}</p></div>
      {run.current.sum && <p data-lan={run.current.sum.n} className="mt-3 text-[16px] text-sky-200">{run.current.sum.n > 1 ? <>📊 Lần làm thứ <b>{run.current.sum.n}</b>{' · '}Điểm lần đầu: <b>{run.current.sum.first}/10</b>{' · '}Tổng thời gian: <b>{mmss(run.current.sum.sec)}</b></> : <>📊 Lần làm đầu tiên{' · '}Thời gian: <b>{mmss(run.current.sum.sec)}</b></>}</p>}
      {att.sid && <SendBox run={run.current} score={diem} secs={att.secs} sid={att.sid} onNewSid={id => setAtt(a => ({ ...a, sid: id }))} />}
      {!rm && wrongs.length > 0 && <button type="button" data-rematch onClick={() => { Sound.play('click'); setPick(null); setHide([]); setBlock(false); setRm({ queue: wrongs.map(mix), total: wrongs.length, tries: 0, done: false }); }} className="mt-5 block w-full font-pixel text-2xl sm:text-3xl leading-tight min-h-[56px] px-4 py-2 bg-orange-500 text-black animate-pulse hover:animate-none shadow-[inset_-4px_-4px_0_#9a3412,0_0_0_3px_#000,0_0_0_6px_#fde047]">🔥 LÀM LẠI {wrongs.length} CÂU SAI ĐỂ NHẬN HUY HIỆU HOÀN HẢO</button>}
      {((rm && rm.done) || right === N8) && <div data-perfect className="mt-5 border-4 border-yellow-300 bg-amber-950 p-3"><p className="font-pixel text-4xl text-yellow-300 leading-none">🏅 HUY HIỆU HOÀN HẢO!</p><p className="text-[17px] text-amber-50 mt-1">{rm ? <>Em đã sửa đúng cả {rm.total} câu sai.{rm.first ? ' Thưởng lần đầu +20 🪙!' : ''}</> : 'Đúng ' + N8 + '/' + N8 + ' ngay lần đầu!'}</p></div>}
      <div className="flex flex-wrap justify-center gap-4 mt-5"><button type="button" className={Y} onClick={restart} data-again>{UI.again}</button><button type="button" className={I} onClick={() => go('academy')}>📚 Xem lại bài giảng</button><button type="button" className={I} onClick={() => go('arcade')}>🕹️ Khu vui chơi</button></div>
    </div></section>
  );
  return (
    <section className="max-w-3xl mx-auto p-3 sm:p-4" data-quiz={redo ? 'rematch' : 'play'} data-i={i}><div key={'s' + shk} ref={box} className={`bg-slate-900 border-4 border-white shadow-[8px_8px_0_#000] ${shk ? 'animate-[shake_.35s]' : ''}`} data-juice-frame>
      <header className="px-3 sm:px-4 py-2 border-b-4 border-slate-600 bg-indigo-950"><div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-pixel text-xl sm:text-2xl">
        <span aria-label={`Còn ${heart} tim`} data-hearts={heart}>{[0, 1, 2].map(k => <span key={k} className={k < heart ? 'text-rose-400' : 'text-slate-600'}>♥</span>)}</span><span className="text-white">ĐIỂM <b className="text-yellow-300">{score}</b></span><span className={combo > 1 ? 'text-orange-300' : 'text-slate-300'}>COMBO x{combo}</span>{Juice.fever() && <span className="text-orange-300 animate-pulse" data-fever>🔥 x2</span>}
        <span className="text-slate-200 ml-auto">{redo ? <span className="text-orange-300">🔥 PHỤC THÙ · còn {rm.queue.length}</span> : `Câu ${i + 1}/${N8}`}</span></div>
        {!redo && <div className="h-4 mt-2 bg-black border-2 border-white" role="timer" aria-label={`Còn ${left} giây`} data-left={left}><div className={`h-full ${Juice.frozen() ? 'bg-cyan-300' : left <= 5 ? 'bg-rose-500' : 'bg-emerald-400'}`} style={{ width: Math.min(100, 100 * left / TIME) + '%', transition: 'width .2s linear' }} /></div>}</header>
      <div className="p-3 sm:p-4">
        <p className="font-pixel text-xl text-indigo-200 leading-none">{UI.q} {KIND[Q.k]}</p><h3 className="text-white text-[21px] sm:text-[25px] font-semibold leading-snug mt-2 mb-3" data-q>{done ? <Marked m={solved(Q.q, Q.answer) || Q.q} dark /> : Q.q}</h3>
        {!redo && <PowerBar className="mb-3" fiftyOk={!done && !hide.length} freezeOk={!done} onFifty={() => { const h = Juice.hideFor(4, Q.options.indexOf(Q.answer)); setHide(h.map(k => Q.options[k])); }} />}
        <div className="grid sm:grid-cols-2 gap-2" role="group" aria-label="Các lựa chọn">{Q.options.map((o, k) => { const g = done && o === Q.answer, b = pick === o && !g; return <button key={o} type="button" disabled={done || hide.includes(o)} onClick={() => answer(o)} data-opt data-ok={o === Q.answer ? 1 : 0} className={`text-left min-h-[54px] px-3 py-2 border-4 text-[19px] font-semibold ${hide.includes(o) ? 'invisible' : ''} ${g ? 'bg-emerald-600 border-emerald-200 text-white' : b ? 'bg-rose-700 border-rose-300 text-white' : done ? 'bg-slate-900 border-slate-600 text-slate-400' : 'bg-slate-800 border-slate-400 text-white hover:border-yellow-300'}`}><span className="font-pixel text-yellow-300 mr-2">{'ABCD'[k]}</span>{g ? '✓ ' : b ? '✗ ' : ''}{o}</button>; })}</div>
        {done && <div className="mt-4" role="status" data-explain={ok ? 'ok' : 'bad'}><div className="flex items-end gap-3"><Leo img={imgs.leo} pose={ok ? 1 : 2} h={92} className="shrink-0" /><div className={`flex-1 border-4 border-slate-900 shadow-[0_0_0_3px_#fff] p-3 text-slate-900 ${ok ? 'bg-emerald-200' : 'bg-rose-200'}`}><p className="font-pixel text-2xl leading-none">{ok ? 'CHÍNH XÁC!' : block ? '🛡️ KHIÊN ĐÃ CHẶN! Không mất tim' : pick === '__hetgio' ? '⏰ HẾT GIỜ!' : redo ? 'CHƯA ĐÚNG! Câu này sẽ quay lại' : 'CHƯA ĐÚNG! −1 ♥'}</p><p className="text-[17px] leading-snug mt-1"><Marked m={inWhy(Q.explain, Q.answer)} /></p></div></div>
          <div className="text-right mt-3"><button type="button" className={Y} onClick={next} data-next>{redo ? 'TIẾP TỤC ▶' : heart <= 0 ? 'XEM KẾT QUẢ' : i + 1 >= N8 ? 'XEM KẾT QUẢ ▶' : 'CÂU TIẾP ▶'}</button></div></div>}
      </div>
    </div></section>
  );
}
