/* 📒 SỔ TỪ — nút trên header + bảng xem sổ + ôn nhanh. Lõi: core.js */
import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Juice, floatText } from '../juice/Juice.jsx';
import { TITLES } from './titles.js';
import { bookState, bookRight, bookWrong, dueQuestions, onBook, skipDay, lessonNo, today, GIFT } from './core.js';

const B = 'font-pixel text-2xl min-h-[48px] px-4 leading-none shadow-[0_0_0_3px_#000,0_0_0_5px_#fff] active:translate-y-0.5';
export const giveGift = n => { Juice.addCookies(n); floatText(`📒 ÔN XONG! +${n} 🍪`, { x: innerWidth / 2, y: innerHeight * 0.3 }, '#ffe066', 40); Juice.win(); };
export function useBook() { const [s, set] = useState(bookState); useEffect(() => { const f = () => set(bookState()); addEventListener('focus', f); const off = onBook(f); return () => { off(); removeEventListener('focus', f); }; }, []); return s; }
const isGv = () => { try { return localStorage.getItem('rq-gv') === '1'; } catch (e) { return false; } };
const say = w => { try { const u = new SpeechSynthesisUtterance(w); u.lang = 'en-US'; u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { /* bỏ qua */ } };

export function BookBadge({ n, L }) { return n ? <p className="text-center mb-1" data-review={n}><span className="font-pixel text-lg leading-none bg-amber-300 text-black px-2 border-2 border-black">📒 ÔN LẠI · BÀI {n}{TITLES[n] ? <span className="hidden sm:inline"> · {TITLES[n]}</span> : null}</span></p> : null; }

/* Thẻ 1 câu hỏi (dùng cho Ôn nhanh và Boss Unit): onAnswer(ok) 1 lần, onNext() */
export function AskCard({ q, onAnswer, onNext, nextLabel = 'Câu tiếp ▶' }) {
  const [pick, setPick] = useState(-1); useEffect(() => setPick(-1), [q]);
  const choose = i => { if (pick >= 0) return; setPick(i); onAnswer(i === q.good); };
  return (
    <div data-ask={q.sid || q.q}>
      <BookBadge n={q.review} />
      <p className="text-white font-semibold text-center text-[18px] mb-2" data-ask-q>{q.q}</p>
      <div className="grid sm:grid-cols-2 gap-2">{q.opts.map((o, i) => {
        const st = pick < 0 ? 'bg-slate-800 border-slate-400 text-white hover:bg-slate-700' : i === q.good ? 'bg-emerald-600 border-emerald-200 text-white' : i === pick ? 'bg-rose-700 border-rose-300 text-white' : 'bg-slate-900 border-slate-600 text-slate-400';
        return <button key={i} type="button" disabled={pick >= 0} onClick={() => choose(i)} data-ask-opt={i} data-ok={i === q.good ? 1 : 0} className={`min-h-[52px] px-3 py-2 border-4 text-left text-[17px] leading-snug ${st}`}>{pick >= 0 && i === q.good ? '✓ ' : pick === i ? '✗ ' : ''}{String(o)}</button>; })}</div>
      {pick >= 0 && <div className={`mt-2 border-4 p-2 ${pick === q.good ? 'border-emerald-400 bg-emerald-950' : 'border-rose-400 bg-rose-950'}`} role="status">
        <p className="font-pixel text-2xl text-white">{pick === q.good ? '🎉 Chính xác!' : '💡 Chưa đúng, nhớ nhé!'}</p>
        {q.word && <p className="text-[16px] text-yellow-100"><b lang="en">{q.word}</b> = <b>{q.vi}</b></p>}
        {q.evText && <p className="text-[15px] text-slate-100 border-l-4 border-yellow-300 pl-2 mt-1" lang="en">📖 {q.evText}</p>}
        {q.explain && <p className="text-[14px] text-slate-200 mt-1">💡 {String(q.explain).replace(/\*\*/g, '')}</p>}
        <div className="text-right mt-1"><button type="button" className={`${B} bg-yellow-300 text-amber-950`} onClick={onNext} data-ask-next>{nextLabel}</button></div>
      </div>}
    </div>
  );
}

const WAIT = d => (d <= 0 ? 'ôn hôm nay' : d === 1 ? 'ôn vào ngày mai' : `ôn sau ${d} ngày`);
export function BookPanel({ onClose, Sound }) {
  const s = useBook(), [qs, setQs] = useState(null), [i, setI] = useState(0), [ok, setOk] = useState(0), [tab, setTab] = useState('all'), t = today();
  useEffect(() => { const k = e => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  const snd = x => { try { if (Sound) Sound.play(x); } catch (e) { /* bỏ qua */ } };
  const start = () => { snd('click'); setQs(dueQuestions()); setI(0); setOk(0); };
  const ans = good => { snd(good ? 'correct' : 'wrong'); if (good) { setOk(n => n + 1); bookRight(qs[i]); Juice.correct({ at: { x: innerWidth / 2, y: innerHeight * 0.35 } }); } else { bookWrong(qs[i]); Juice.miss(); } };
  const rows = s.list.filter(x => tab === 'all' || (tab === 'due' ? x.st < 2 && x.due <= t : tab === 'wait' ? x.st < 2 && x.due > t : x.st === 2)).sort((a, b) => (a.st === 2) - (b.st === 2) || a.due - b.due || b.at - a.at);
  const chip = (k, icon, n, label, c) => <button type="button" aria-pressed={tab === k} onClick={() => { snd('click'); setTab(tab === k ? 'all' : k); }} data-book-chip={k} data-n={n} className={`flex-1 min-h-[56px] border-4 px-1 text-center ${tab === k ? 'border-white' : 'border-black'} ${c}`}><span className="font-pixel text-3xl leading-none block">{icon} {n}</span><span className="text-[13px] leading-none">{label}</span></button>;
  return createPortal(
    <div className="fixed inset-0 z-[65] bg-black/85 flex items-center justify-center p-2" role="dialog" aria-modal="true" aria-label="Sổ từ của em" data-sotu onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-slate-900 border-4 border-white shadow-[8px_8px_0_#000]">
        <div className="sticky top-0 z-10 flex items-center gap-2 px-3 py-2 bg-indigo-950 border-b-4 border-white">
          <h2 className="font-pixel text-2xl text-yellow-300 flex-1 leading-none">📒 SỔ TỪ CỦA EM {qs && i < qs.length ? `· ${i + 1}/${qs.length}` : ''}<span className="block text-lg text-slate-300">{s.who}</span></h2>
          <button type="button" className="font-pixel text-2xl min-w-[44px] min-h-[44px] bg-rose-600 text-white shadow-[0_0_0_3px_#fff]" onClick={onClose} aria-label="Đóng">✕</button>
        </div>
        <div className="p-3 flex flex-col gap-3">
          {qs && i < qs.length ? <AskCard q={qs[i]} onAnswer={ans} onNext={() => { snd('click'); setI(i + 1); }} nextLabel={i + 1 < qs.length ? 'Câu tiếp ▶' : 'Xong ▶'} />
            : qs ? <div className="text-center py-3" data-book-done><p className="font-pixel text-4xl text-yellow-300">🎉 ÔN XONG HÔM NAY!</p><p className="text-white text-[17px] mt-1">Đúng <b>{ok}/{qs.length}</b>. {ok < qs.length ? 'Câu nào sai, ngày mai sổ sẽ hỏi lại.' : 'Em nhớ hết rồi!'}</p><button type="button" className={`${B} bg-indigo-900 text-white mt-3`} onClick={() => setQs(null)}>Xem sổ</button></div>
            : <>
              <div className="flex gap-1">{chip('due', '🔔', s.due, 'cần ôn hôm nay', 'bg-rose-800 text-white')}{chip('wait', '⏳', s.wait, 'đang chờ', 'bg-amber-700 text-white')}{chip('known', '🌟', s.known, 'đã thuộc', 'bg-emerald-800 text-white')}</div>
              {s.due > 0 ? <div className="text-center"><button type="button" className={`${B} bg-yellow-300 text-amber-950 text-3xl`} onClick={start} data-book-start>🔁 ÔN NGAY {s.due} CÂU</button>
                {!s.gifted && <p className="text-[15px] text-amber-100 mt-2">Ôn hết phần hôm nay được 🍪 <b>+{GIFT} Bánh Quy</b> (mỗi ngày 1 lần)</p>}</div>
                : <p className="text-center text-[16px] text-emerald-200 border-4 border-emerald-600 bg-emerald-950 p-2" data-book-none>{s.list.length ? s.wait ? `✅ Hôm nay không còn câu nào cần ôn. Câu gần nhất ${WAIT(s.next)}.` : '🌟 Em đã thuộc hết sổ!' : 'Sổ còn trống. Từ hoặc câu nào em làm sai trong các game sẽ tự ghi vào đây.'}</p>}
              <p className="text-[14px] text-slate-300">Làm sai → ngày hôm sau hỏi lại → đúng thì 7 ngày sau hỏi lần nữa → đúng tiếp là <b>đã thuộc</b>. Câu cần ôn cũng tự xuất hiện trong Khu Vui Chơi, Đấu Trường khi chơi một mình.</p>
              <ul className="flex flex-col gap-1">{rows.slice(0, 80).map(x => (
                <li key={x.id} data-book-row={x.id} data-st={x.st} className="flex items-center gap-2 border-2 border-slate-600 bg-slate-950 px-2 py-1">
                  <span className="text-xl" aria-hidden="true">{x.st === 2 ? '🌟' : x.due <= t ? '🔔' : '⏳'}</span>
                  <div className="flex-1 min-w-0 leading-tight">{x.t === 'w' ? <p className="text-white text-[16px]"><b lang="en">{x.w}</b> <span className="text-slate-300">= {x.vi}</span></p> : <p className="text-white text-[15px]" lang="en">{x.q} <b className="text-emerald-300">→ {x.a}</b></p>}
                    <p className="text-[13px] text-slate-400">Bài {lessonNo(x.L)}{TITLES[lessonNo(x.L)] ? ` · ${TITLES[lessonNo(x.L)]}` : ''} · sai {x.n} lần · {x.st === 2 ? 'đã thuộc' : WAIT(x.due - t)}</p></div>
                  {x.t === 'w' && <button type="button" onClick={() => say(x.w)} className="min-w-[44px] min-h-[44px] bg-sky-300 text-xl" aria-label={`Nghe từ ${x.w}`}>🔊</button>}
                </li>))}</ul>
              {rows.length > 80 && <p className="text-[13px] text-slate-400">Hiện 80 mục đầu trong {rows.length} mục.</p>}
              {isGv() && <button type="button" className="font-pixel text-xl min-h-[44px] px-3 self-start bg-slate-700 text-white border-2 border-dashed border-yellow-300" onClick={() => { snd('click'); skipDay(); }} data-book-skip>⏩ Giáo viên: giả lập qua 1 ngày</button>}
            </>}
        </div>
      </div>
    </div>, document.body);
}
export function BookButton({ Sound, className = '' }) {
  const s = useBook(), [open, setOpen] = useState(false), close = useCallback(() => setOpen(false), []);
  return (<>
    <button type="button" className={`relative font-pixel text-xl min-h-[44px] min-w-[44px] px-2 inline-flex items-center justify-center whitespace-nowrap ${s.due ? 'bg-amber-400 text-black' : 'bg-amber-900 text-white'} shadow-[0_0_0_3px_#fff] ${className}`} onClick={() => setOpen(true)} data-book-btn={s.due} aria-label={`Sổ từ${s.due ? `, ${s.due} câu cần ôn hôm nay` : ''}`}>📒<span className="hidden 2xl:inline ml-1">Sổ từ</span>
      {s.due > 0 && <span className="absolute -right-2 -top-2 min-w-[22px] text-center text-lg leading-none bg-rose-600 text-white border-2 border-white">{s.due}</span>}</button>
    {open && <BookPanel onClose={close} Sound={Sound} />}
  </>);
}
