/* =====================================================================
   PHẦN 3 — LUYỆN TẬP (dùng chung cho các game bài 4–23)
   Làm từ đúng dữ liệu sẵn có của bài: VOCAB (từ + nghĩa) và các câu của bài đọc.
   4 dạng: 🃏 Thẻ từ vựng · 🎯 Chọn nghĩa · 👂 Nghe và chọn từ · ✍️ Điền từ vào câu.
   Chỉ luyện trên máy: không gửi điểm; kỷ lục lưu ở localStorage "rq-practice-<id bài>".
   Giọng đọc từng từ: words.js (mp3 Kokoro nhúng sẵn); thiếu thì đọc bằng giọng của trình duyệt.
   ===================================================================== */
import { Nghe } from './nghe.js';   // nghe hết rồi mới qua
import { khongDien, khacNghia } from './nhieu.js';   // đáp án nhiễu không được hợp nghĩa
import { Gate } from './gate/Gate.jsx';   // GATE
import { bookRight, bookWrong } from './sotu/core.js';   // 📒 SỔ TỪ
import { Juice } from './juice/Juice.jsx';   // JUICE: luyện tập cộng Điểm Ấm + nhiệm vụ (không cộng xu)
import React, { useEffect, useMemo, useRef, useState } from 'react';

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordRe = (k, flags = 'i') => new RegExp('\\b' + esc(k) + '\\b', flags);
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const pick = (pool, n) => shuffle(pool).slice(0, n);

/* Danh sách từ: cách viết (lấy từ câu trong bài nếu từ nằm giữa câu), nghĩa, loại từ, câu ví dụ đầu tiên có từ đó */
function buildItems(vocab, texts) {
  return Object.keys(vocab).map(k => {
    const re = wordRe(k);
    let w = k, ex = null;
    for (const t of texts) {
      const m = re.exec(t);
      if (!m) continue;
      if (!ex) ex = t;
      if (m.index > 0 && !/[.!?]["”']?\s*$/.test(t.slice(0, m.index))) { w = m[0]; break; }
    }
    return { k, w, vi: vocab[k].vi, type: vocab[k].type || '', ex };
  });
}

/* Câu có từ khoá được in đậm + gạch chân (blank = thay bằng chỗ trống) */
function Hl({ text, word, blank }) {
  const m = wordRe(word).exec(text);
  if (!m) return <>{text}</>;
  return <>{text.slice(0, m.index)}{blank
    ? <span className="inline-block min-w-[5em] border-b-4 border-yellow-300 text-center text-yellow-200 font-bold" aria-label="chỗ trống">{blank === true ? ' ' : m.index ? blank : blank[0].toUpperCase() + blank.slice(1)}</span>
    : <b className="underline decoration-[3px] decoration-yellow-400 underline-offset-4 bg-yellow-200/20 px-0.5">{m[0]}</b>}{text.slice(m.index + m[0].length)}</>;
}

const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } }
};
const starsOf = (r, n) => (r >= n ? 3 : r >= n - 2 ? 2 : r >= Math.ceil(n / 2) ? 1 : 0);

/* Phát giọng một từ */
function useSay(words, Sound) {
  const cur = useRef(null);
  useEffect(() => () => { if (cur.current) try { cur.current.pause(); } catch (e) { /* bỏ qua */ } }, []);
  return it => {
    if (!it || Sound.muted) return;
    try { Sound.stopVoice(); } catch (e) { /* bỏ qua */ }
    if (cur.current) try { cur.current.pause(); } catch (e) { /* bỏ qua */ }
    const src = words && words[it.k];
    const fallback = () => { try { const u = new SpeechSynthesisUtterance(it.w); u.lang = 'en-US'; u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { /* bỏ qua */ } };
    if (!src) { fallback(); return; }
    try { const a = new Audio(src); cur.current = a; Nghe.start(a); const p = a.play(); if (p && p.catch) p.catch(fallback); } catch (e) { fallback(); }
  };
}

const card = 'bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]';
const btn = 'font-pixel text-2xl min-h-[48px] px-4 select-none active:translate-y-0.5';
const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]`;
const plain = `${btn} bg-indigo-900 text-white shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]`;
const SpeakBtn = ({ onClick, big }) => (
  <button type="button" onClick={onClick} aria-label="Nghe đọc từ"
    className={`font-pixel ${big ? 'text-3xl min-h-[64px] px-6' : 'text-xl min-h-[44px] px-3'} bg-sky-300 text-sky-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]`}>🔊{big ? ' Nghe lại' : ''}</button>
);

/* ---------- 🃏 Thẻ từ vựng ---------- */
function Flash({ items, say, Sound, known, setKnown, onBack }) {
  const [i, setI] = useState(0), [back, setBack] = useState(false);
  const it = items[i];
  const go = d => { const n = (i + d + items.length) % items.length; setI(n); setBack(false); Sound.play('click'); say(items[n]); };
  const isKnown = known.includes(it.k);
  return (
    <div data-mode="flash" data-nghe>
      <p className="font-pixel text-xl text-indigo-300 mb-2">🃏 Thẻ {i + 1}/{items.length} · Đã thuộc {known.length}/{items.length}</p>
      <button type="button" onClick={() => { setBack(b => !b); Sound.play('pop'); }} data-card data-nghe-ok
        className={`w-full min-h-[230px] p-5 text-center ${back ? 'bg-amber-50 text-slate-900' : 'bg-indigo-950 text-white'} border-4 border-white shadow-[6px_6px_0_#000] flex flex-col items-center justify-center gap-3`}>
        {!back ? <>
          <span className="font-pixel text-[40px] leading-none underline decoration-[4px] decoration-yellow-300 underline-offset-8 font-bold" lang="en">{it.w}</span>
          {it.type && <span className="text-slate-300 text-sm">({it.type})</span>}
          <span className="text-sm text-indigo-300 mt-2">Chạm để lật xem nghĩa</span>
        </> : <>
          <span className="text-[24px] font-bold underline decoration-[3px] decoration-amber-500 underline-offset-4" data-vi>{it.vi}</span>
          {it.ex && <span className="text-[17px] leading-7 mt-1" lang="en"><Hl text={it.ex} word={it.k} /></span>}
          <span className="text-sm text-slate-500">Câu trong bài đọc</span>
        </>}
      </button>
      <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
        <button type="button" className={plain} onClick={() => go(-1)} aria-label="Thẻ trước">◀</button>
        <SpeakBtn onClick={() => say(it)} />
        <button type="button" aria-pressed={isKnown} onClick={() => { setKnown(isKnown ? known.filter(x => x !== it.k) : [...known, it.k]); Sound.play(isKnown ? 'click' : 'correct'); }}
          className={`${btn} ${isKnown ? 'bg-emerald-300 text-emerald-950' : 'bg-slate-700 text-white'} shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]`}>{isKnown ? '✓ Đã thuộc' : 'Đánh dấu đã thuộc'}</button>
        <button type="button" className={plain} onClick={() => go(1)} aria-label="Thẻ sau">▶</button>
      </div>
      <div className="text-center mt-5"><button type="button" className="underline text-slate-300 min-h-[44px]" onClick={onBack}>◀ Chọn dạng luyện tập khác</button></div>
    </div>
  );
}

/* ---------- Trắc nghiệm dùng chung cho 3 dạng còn lại ---------- */
function Quiz({ mode, qs, say, Sound, best, onDone, onBack }) {
  const [n, setN] = useState(0), [picked, setPicked] = useState(null), [right, setRight] = useState(0), [over, setOver] = useState(false);
  const q = qs[n];
  useEffect(() => { if (q && q.play) say(q.item); }, [n]); // eslint-disable-line react-hooks/exhaustive-deps
  const choose = o => {
    if (picked) return;
    setPicked(o);
    const ok = o === q.answer;
    if (ok) setRight(r => r + 1);
    Sound.play(ok ? 'correct' : 'wrong'); const bq = { q: q.item.k, word: q.item.k }; if (ok) { Juice.correct({ coins: false, quiet: true }); bookRight(bq); } else { Juice.miss(); bookWrong(bq); }
    if (!q.play) say(q.item);
  };
  const next = () => {
    Sound.play('click');
    if (n + 1 >= qs.length) { setOver(true); Sound.play('done'); onDone(right); return; }
    setN(n + 1); setPicked(null);
  };
  if (over) {
    const s = starsOf(right, qs.length);
    return (
      <div className="text-center" data-over>
        <p className="font-pixel text-4xl text-yellow-300">HOÀN THÀNH!</p>
        <p className="text-5xl my-3 tracking-widest" aria-label={s + ' trên 3 sao'}>{'★★★'.slice(0, s)}<span className="text-slate-600">{'★★★'.slice(0, 3 - s)}</span></p>
        <p className="text-xl">Đúng <b className="text-yellow-300" data-score>{right}/{qs.length}</b> câu{best != null ? ` · Kỷ lục: ${Math.max(best, right)}/${qs.length}` : ''}</p>
        <p className="mt-2 text-slate-300">{right === qs.length ? 'Tuyệt vời! Em đã nắm chắc từ vựng của bài.' : 'Luyện lại để đạt điểm tối đa nhé! Mỗi lần câu hỏi được xáo trộn.'}</p>
        <div className="flex flex-wrap justify-center gap-4 mt-5">
          <button type="button" className={gold} onClick={() => onBack('again')}>↻ Làm lại</button>
          <button type="button" className={plain} onClick={() => onBack()}>Chọn dạng khác</button>
        </div>
      </div>
    );
  }
  const title = { meaning: '🎯 Chọn nghĩa đúng', listen: '👂 Nghe và chọn từ', cloze: '✍️ Điền từ vào câu' }[mode];
  return (
    <div data-mode={mode}>
      <div className="flex items-center gap-2 mb-2">
        <p className="font-pixel text-xl text-indigo-300 flex-1">{title} · Câu {n + 1}/{qs.length}</p>
        <p className="font-pixel text-xl text-yellow-300">✓ {right}</p>
      </div>
      <div className="h-2 bg-slate-700 mb-4"><div className="h-full bg-yellow-300" style={{ width: `${(n / qs.length) * 100}%` }} /></div>
      <div className="bg-amber-50 text-slate-900 border-4 border-slate-900 p-4 text-center min-h-[120px] flex flex-col items-center justify-center gap-3" data-q>
        {mode === 'meaning' && <>
          <p className="text-sm text-slate-500">Từ này nghĩa là gì?</p>
          <p className="font-pixel text-[36px] leading-none font-bold underline decoration-[4px] decoration-amber-500 underline-offset-8" lang="en">{q.item.w}</p>
          <SpeakBtn onClick={() => say(q.item)} />
        </>}
        {mode === 'listen' && <>
          <p className="text-sm text-slate-500">Nghe rồi chọn từ em vừa nghe</p>
          <SpeakBtn big onClick={() => say(q.item)} />
          {picked && <p className="text-[17px]"><b className="underline decoration-amber-500 decoration-[3px] underline-offset-4" lang="en">{q.item.w}</b> = <b className="underline decoration-amber-500 decoration-[3px] underline-offset-4">{q.item.vi}</b></p>}
        </>}
        {mode === 'cloze' && <>
          <p className="text-sm text-slate-500">Chọn từ đúng điền vào chỗ trống (câu trong bài đọc)</p>
          <p className="text-[19px] leading-8" lang="en"><Hl text={q.item.ex} word={q.item.k} blank={picked ? q.item.w : true} /></p>
          {q.hint && <p className="text-[17px] text-indigo-800" data-hint>💡 Từ cần điền nghĩa là: <b>{q.item.vi}</b></p>}
        </>}
      </div>
      <div className="grid sm:grid-cols-2 gap-3 mt-4" role="group" aria-label="Các lựa chọn">
        {q.options.map(o => {
          const ok = picked && o === q.answer, bad = picked === o && o !== q.answer;
          return <button key={o} type="button" onClick={() => choose(o)} disabled={!!picked} data-opt lang={mode === 'meaning' ? 'vi' : 'en'}
            className={`min-h-[56px] px-3 py-2 border-4 text-left text-[18px] leading-snug ${ok ? 'border-emerald-400 bg-emerald-900 text-white' : bad ? 'border-rose-400 bg-rose-900 text-white' : 'border-slate-500 bg-slate-800 text-white hover:border-yellow-300'}`}>
            {ok ? '✓ ' : bad ? '✗ ' : ''}{o}</button>;
        })}
      </div>
      {picked && (
        <div className={`mt-4 p-3 border-4 ${picked === q.answer ? 'border-emerald-400 bg-emerald-950/60' : 'border-rose-400 bg-rose-950/60'}`} role="status" data-explain>
          <p className="font-pixel text-2xl">{picked === q.answer ? '🎉 Chính xác!' : '💡 Chưa đúng, nhớ nhé:'}</p>
          <p className="text-[17px] mt-1"><b className="underline decoration-yellow-300 decoration-[3px] underline-offset-4" lang="en">{q.item.w}</b>{q.item.type ? ` (${q.item.type})` : ''} = <b className="underline decoration-yellow-300 decoration-[3px] underline-offset-4">{q.item.vi}</b></p>
          {mode !== 'cloze' && q.item.ex && <p className="text-[16px] mt-1 text-slate-200" lang="en"><Hl text={q.item.ex} word={q.item.k} /></p>}
          <div className="flex justify-end mt-2"><button type="button" className={gold} onClick={next}>{n + 1 >= qs.length ? 'Xem kết quả ▶' : 'Câu tiếp ▶'}</button></div>
        </div>)}
      {!picked && <div className="text-center mt-5"><button type="button" className="underline text-slate-300 min-h-[44px]" onClick={() => onBack()}>◀ Chọn dạng luyện tập khác</button></div>}
    </div>
  );
}

/* Tạo bộ câu hỏi (xáo trộn mỗi lần) */
function makeQs(mode, items, bai) {
  const pool = mode === 'cloze' ? items.filter(x => x.ex) : items;
  return shuffle(pool).map(it => {
    const others = items.filter(x => x.k !== it.k);
    if (mode === 'meaning') {
      const opts = [it.vi, ...pick(others.filter(x => x.vi !== it.vi && khacNghia(x.k, it.k)), 3).map(x => x.vi)];
      return { item: it, answer: it.vi, options: shuffle(opts) };
    }
    const no = mode === 'cloze' ? khongDien(bai, it.k) : [];   // nhiễu không được hợp nghĩa với chỗ trống
    const opts = [it.w, ...pick(others.filter(x => x.w.toLowerCase() !== it.w.toLowerCase() && !no.includes(x.k.toLowerCase())), 3).map(x => x.w)];
    return { item: it, answer: it.w, options: shuffle(opts), play: mode === 'listen', hint: no.includes('*') };
  });
}

const MODES = [
  { k: 'flash', icon: '🃏', title: 'Thẻ từ vựng', sub: 'Lật thẻ xem nghĩa, nghe đọc, đánh dấu từ đã thuộc' },
  { k: 'meaning', icon: '🎯', title: 'Chọn nghĩa đúng', sub: 'Nhìn từ tiếng Anh, chọn nghĩa tiếng Việt' },
  { k: 'listen', icon: '👂', title: 'Nghe và chọn từ', sub: 'Nghe giọng đọc, chọn đúng từ vừa nghe' },
  { k: 'cloze', icon: '✍️', title: 'Điền từ vào câu', sub: 'Câu trong bài đọc bị che từ khoá: chọn từ đúng' }
];

export default function Practice({ lessonId, vocab, texts, words, Sound, onLesson }) {
  const items = useMemo(() => buildItems(vocab, texts), [vocab, texts]);
  const key = 'rq-practice-' + lessonId;
  const [rec, setRec] = useState(() => store.get(key) || {});
  const [mode, setMode] = useState(null), [qs, setQs] = useState(null), [round, setRound] = useState(0);
  const say = useSay(words, Sound);
  const save = r => { setRec(r); store.set(key, r); };
  const start = m => { Sound.unlock(); Sound.play('click'); setMode(m); if (m !== 'flash') setQs(makeQs(m, items, lessonId)); setRound(x => x + 1); if (m === 'flash') say(items[0]); };
  const known = Array.isArray(rec.flash) ? rec.flash.filter(k => vocab[k]) : [];
  const label = m => {
    if (m === 'flash') return `Đã thuộc ${known.length}/${items.length}`;
    const b = rec[m], n = m === 'cloze' ? items.filter(x => x.ex).length : items.length;
    return b == null ? 'Chưa làm' : `Kỷ lục ${b}/${n} ${'★★★'.slice(0, starsOf(b, n))}`;
  };
  return (
    <div className="max-w-3xl mx-auto p-3 sm:p-4" data-practice>
      <section className={`${card} p-4 sm:p-5`}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b-4 border-slate-700 pb-2 mb-4">
          <h2 className="font-pixel text-3xl text-yellow-300 flex-1 whitespace-nowrap">✏️ LUYỆN TẬP</h2>
          <span className="text-sm text-slate-300">{items.length} từ vựng của bài · không tính điểm</span>
        </div>
        {!mode && <>
          <div className="grid sm:grid-cols-2 gap-4" role="list">
            {MODES.map(m => (
              <button key={m.k} type="button" role="listitem" data-start={m.k} onClick={() => start(m.k)}
                className="text-left p-4 min-h-[110px] bg-indigo-950 border-4 border-slate-500 hover:border-yellow-300 shadow-[4px_4px_0_#000]">
                <p className="font-pixel text-2xl text-white">{m.icon} {m.title}</p>
                <p className="text-sm text-slate-300 mt-1">{m.sub}</p>
                <p className="font-pixel text-lg text-yellow-300 mt-2">{label(m.k)}</p>
              </button>))}
          </div>
          <div className="mt-5 border-4 border-dashed border-slate-600 p-3">
            <p className="font-pixel text-xl text-indigo-300 mb-2">📒 Từ vựng của bài</p>
            <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-1 text-[16px]" data-list>
              {items.map(it => <li key={it.k}><b className="underline decoration-yellow-300 decoration-2 underline-offset-4" lang="en">{it.w}</b>: <b className="underline decoration-yellow-300/60 decoration-2 underline-offset-4 font-semibold">{it.vi}</b>{known.includes(it.k) ? ' ✓' : ''}</li>)}
            </ul>
          </div>
          <div className="flex justify-end mt-4"><button type="button" className={plain} onClick={onLesson}>📖 Về bài học</button></div>
        </>}
        {mode === 'flash' && <Flash items={items} say={say} Sound={Sound} known={known} setKnown={k => save({ ...rec, flash: k })} onBack={() => setMode(null)} />}
        {mode && mode !== 'flash' && qs && <Quiz key={round} mode={mode} qs={qs} say={say} Sound={Sound} best={rec[mode]}
          onDone={r => { Gate.mark(lessonId, 'practice'); if (rec[mode] == null || r > rec[mode]) save({ ...rec, [mode]: r }); }}
          onBack={again => { if (again) start(mode); else setMode(null); }} />}
      </section>
    </div>
  );
}
