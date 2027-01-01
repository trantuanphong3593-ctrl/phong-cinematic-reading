/* ⚙️ ĐỔI ĐỀ NHANH CHO GIÁO VIÊN (19/12/2026)
   - Giáo viên mở web với ?gv=1 (máy nhớ chế độ giáo viên; ?gv=0 để tắt) → header có nút "⚙️ Đổi đề".
   - Modal: Tiêu đề · Bài đọc (mỗi dòng 1 câu) · Câu hỏi + từ vựng (JSON), nút "📋 Copy mẫu" (mẫu lấy từ chính bài đang mở),
     "💾 Lưu & Áp dụng ngay" (lưu localStorage rq-deck-<bài> rồi tải lại trang), "↩️ Dùng lại đề gốc".
   - Đề tùy chỉnh chỉ nằm trên trình duyệt của máy đó: thay bài đọc + câu hỏi của Game Bài Học, Đấu Trường, Khu Vui Chơi.
     Intro, Luyện tập (thẻ từ có giọng đọc) giữ nguyên. Khi đang dùng đề tùy chỉnh: TẮT gửi điểm và tắt nút đọc to bài cũ.
   Định dạng JSON:
   { "title": "...", "passage": ["câu 1", "câu 2", ...] (hoặc 1 đoạn văn),
     "vocab": { "từ": "nghĩa tiếng Việt", ... },
     "questions": [ { "type": "tf", "q": "...", "answer": "True" | "False", "ev": 3, "explain": "..." },
                    { "type": "mc", "q": "...", "options": ["...", "...", "...", "..."], "answer": "...", "ev": [2, 3], "explain": "..." },
                    { "type": "gap", "q": "... ____ ...", "options": ["...", "...", "...", "..."], "answer": "...", "ev": 5, "explain": "..." } ] }
   ev = số thứ tự câu chứa đáp án trong bài đọc (câu đầu tiên là 1) — câu đó được tô vàng khi trả lời. */
import React, { useEffect, useRef, useState } from 'react';

const KEY = id => 'rq-deck-' + id;
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const splitSentences = t => String(t).replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+(?=[A-Z0-9"“‘'(])/).filter(Boolean);

/* Bật / tắt chế độ giáo viên bằng ?gv=1 / ?gv=0 */
export function teacherMode() {
  try {
    const m = /[?&]gv=([01])/.exec(location.search);
    if (m) { if (m[1] === '1') localStorage.setItem('rq-gv', '1'); else localStorage.removeItem('rq-gv'); }
    return localStorage.getItem('rq-gv') === '1';
  } catch (e) { return false; }
}

/* Kiểm tra + chuẩn hoá đề. Trả { deck } hoặc { err } (tiếng Việt). */
export function normalizeDeck(raw) {
  const o = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (!o || typeof o !== 'object') return { err: 'Đề phải là một đối tượng JSON { ... }.' };
  const title = String(o.title || '').trim() || 'Bài đọc tùy chỉnh';
  const passage = Array.isArray(o.passage) ? o.passage.map(s => String(s).trim()).filter(Boolean) : splitSentences(o.passage || '');
  if (!passage.length) return { err: 'Bài đọc đang trống.' };
  const qs = Array.isArray(o.questions) ? o.questions : [];
  if (!qs.length) return { err: 'Chưa có câu hỏi nào trong "questions".' };
  const questions = [];
  for (let k = 0; k < qs.length; k++) {
    const q = qs[k] || {}, n = 'Câu hỏi ' + (k + 1) + ': ';
    const type = String(q.type || (Array.isArray(q.options) ? 'mc' : 'tf')).toLowerCase();
    if (!['tf', 'mc', 'gap'].includes(type)) return { err: n + 'type phải là "tf", "mc" hoặc "gap".' };
    if (!String(q.q || '').trim()) return { err: n + 'thiếu nội dung "q".' };
    let answer = String(q.answer == null ? '' : q.answer).trim(), options;
    if (type === 'tf') {
      const a = answer.toLowerCase(); if (!['true', 'false', 't', 'f', 'đúng', 'sai'].includes(a)) return { err: n + 'answer của câu Đúng/Sai phải là "True" hoặc "False".' };
      answer = ['true', 't', 'đúng'].includes(a) ? 'True' : 'False';
    } else {
      options = (Array.isArray(q.options) ? q.options : []).map(x => String(x).trim()).filter(Boolean);
      if (options.length < 2) return { err: n + 'cần ít nhất 2 lựa chọn trong "options".' };
      if (new Set(options).size !== options.length) return { err: n + 'có 2 lựa chọn trùng nhau.' };
      if (!options.includes(answer)) return { err: n + 'answer "' + answer + '" phải trùng đúng 1 lựa chọn trong options.' };
      if (type === 'gap' && !String(q.q).includes('____')) return { err: n + 'câu điền từ phải có chỗ trống "____" (4 dấu gạch dưới).' };
    }
    const ev = [].concat(q.ev == null ? [] : q.ev).map(Number).filter(x => Number.isInteger(x));
    if (ev.some(x => x < 1 || x > passage.length)) return { err: n + 'ev phải là số thứ tự câu trong bài đọc (từ 1 đến ' + passage.length + ').' };
    questions.push({ type, q: String(q.q).trim(), ...(options ? { options } : {}), answer, ev: ev.length === 1 ? ev[0] : ev.length ? ev : undefined, explain: String(q.explain || '') });
  }
  const vocab = {};
  Object.entries(o.vocab && typeof o.vocab === 'object' ? o.vocab : {}).forEach(([w, v]) => {
    const vi = typeof v === 'string' ? v : v && v.vi; if (String(w).trim() && vi) vocab[String(w).trim()] = { type: (v && v.type) || '', vi: String(vi) };
  });
  return { deck: { title, passage, questions, vocab } };
}

/* Đọc đề tùy chỉnh của bài (nếu có) → dạng dùng thẳng trong App: sentences[0] = tiêu đề, ev trỏ đúng câu */
export function loadDeck(id) {
  try {
    const raw = localStorage.getItem(KEY(id)); if (!raw) return null;
    const r = normalizeDeck(raw); if (!r.deck) return null; const d = r.deck;
    const keys = Object.keys(d.vocab).sort((a, b) => b.length - a.length);
    return { ...d, sentences: [d.title, ...d.passage], re: keys.length ? new RegExp('\\b(' + keys.map(esc).join('|') + ')\\b', 'gi') : /(\u0000\u0001)/g };
  } catch (e) { return null; }
}

/* Mẫu JSON từ chính bài đang mở (để giáo viên sửa) */
export function makeTemplate({ title, sentences, questions, vocab }) {
  const passage = (sentences || []).slice(1).map(x => String(x).replace(/\*\*/g, ''));
  const strip = x => String(x || '').replace(/\*\*/g, '');
  return {
    title: strip(title || (sentences && sentences[0]) || 'Tên bài đọc'),
    passage: passage.length ? passage : ['Câu thứ nhất của bài đọc.', 'Câu thứ hai của bài đọc.'],
    vocab: Object.fromEntries(Object.entries(vocab || {}).map(([w, v]) => [w, v && v.vi ? v.vi : String(v)])),
    questions: (questions || []).filter(q => ['tf', 'mc', 'gap'].includes(q.type)).map(q => ({
      type: q.type, q: strip(q.q), ...(q.type !== 'tf' ? { options: q.options } : {}), answer: q.answer,
      ...(q.ev != null && passage.length && [].concat(q.ev).every(x => x >= 1 && x <= passage.length) ? { ev: q.ev } : {}), explain: strip(q.explain)
    }))
  };
}

const btn = 'font-pixel text-xl min-h-[44px] px-3 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff] active:translate-y-0.5 disabled:opacity-40';

export function DeckModal({ lessonId, deck, template, onClose }) {
  const base = deck ? { title: deck.title, passage: deck.passage, vocab: Object.fromEntries(Object.entries(deck.vocab).map(([w, v]) => [w, v.vi])), questions: deck.questions } : template();
  const [title, setTitle] = useState(base.title);
  const [passage, setPassage] = useState(base.passage.join('\n'));
  const [json, setJson] = useState(JSON.stringify({ vocab: base.vocab, questions: base.questions }, null, 2));
  const [msg, setMsg] = useState({ t: '', ok: true });
  const ref = useRef(null), jsonRef = useRef(null);
  useEffect(() => { const k = e => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); ref.current && ref.current.focus(); return () => window.removeEventListener('keydown', k); }, [onClose]);
  const lines = passage.split('\n').map(s => s.trim()).filter(Boolean);
  const build = () => {
    let o; try { o = JSON.parse(json); } catch (e) { return { err: 'Ô câu hỏi chưa đúng định dạng JSON: ' + e.message }; }
    if (Array.isArray(o)) o = { questions: o };
    return normalizeDeck({ title: o.title || title, passage: o.passage || lines, vocab: o.vocab, questions: o.questions });
  };
  const copyTemplate = async () => {
    const t = template(), full = JSON.stringify(t, null, 2);
    setTitle(t.title); setPassage(t.passage.join('\n')); setJson(JSON.stringify({ vocab: t.vocab, questions: t.questions }, null, 2));
    let ok = false; try { await navigator.clipboard.writeText(full); ok = true; } catch (e) { /* trình duyệt chặn → vẫn điền sẵn vào các ô */ }
    setMsg({ ok: true, t: ok ? '📋 Đã chép mẫu đầy đủ (JSON) vào bộ nhớ tạm và điền sẵn vào các ô. Sửa rồi bấm Lưu.' : '📋 Đã điền mẫu vào các ô (trình duyệt không cho chép vào bộ nhớ tạm).' });
  };
  const save = () => {
    const r = build(); if (r.err) { setMsg({ ok: false, t: '⚠️ ' + r.err }); return; }
    try { localStorage.setItem(KEY(lessonId), JSON.stringify(r.deck)); } catch (e) { setMsg({ ok: false, t: '⚠️ Không lưu được (bộ nhớ trình duyệt bị chặn).' }); return; }
    setMsg({ ok: true, t: `✅ Đã lưu: ${r.deck.passage.length} câu bài đọc, ${r.deck.questions.length} câu hỏi. Đang áp dụng…` });
    setTimeout(() => location.reload(), 500);
  };
  const reset = () => { try { localStorage.removeItem(KEY(lessonId)); } catch (e) { /* bỏ qua */ } location.reload(); };
  const check = () => { const r = build(); setMsg(r.err ? { ok: false, t: '⚠️ ' + r.err } : { ok: true, t: `✔ Hợp lệ: ${r.deck.passage.length} câu bài đọc, ${r.deck.questions.length} câu hỏi, ${Object.keys(r.deck.vocab).length} từ vựng.` }); };
  return (
    <div className="fixed inset-0 z-50 bg-black/80 grid place-items-center p-2" role="dialog" aria-modal="true" aria-label="Đổi đề" data-deck-modal onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} tabIndex={-1} className="w-full max-w-4xl max-h-[94dvh] overflow-y-auto bg-slate-900 border-4 border-white shadow-[8px_8px_0_#000] p-3 sm:p-4 outline-none text-white">
        <div className="flex items-center gap-2">
          <h2 className="font-pixel text-3xl text-yellow-300 mr-auto">⚙️ QUẢN LÝ ĐỀ</h2>
          <button type="button" className={`${btn} bg-slate-700`} onClick={onClose} aria-label="Đóng">✕</button>
        </div>
        <p className="text-[14px] text-slate-300 mt-1">Đề mới chỉ lưu trên trình duyệt của máy này và thay cho bài đọc + câu hỏi của Game Bài Học, Đấu Trường, Khu Vui Chơi. Khi dùng đề tùy chỉnh, phần <b>gửi điểm tạm tắt</b>.</p>
        <label className="block mt-3"><span className="font-pixel text-xl text-sky-300">TIÊU ĐỀ</span>
          <input data-deck-title value={title} onChange={e => setTitle(e.target.value)} className="mt-1 w-full bg-black border-2 border-white px-2 min-h-[44px] text-[17px]" /></label>
        <label className="block mt-3"><span className="font-pixel text-xl text-sky-300">BÀI ĐỌC</span> <span className="text-[13px] text-slate-400">mỗi dòng 1 câu · câu đầu là số 1 (dùng cho "ev" để tô vàng câu chứa đáp án) · {lines.length} câu</span>
          <textarea data-deck-passage value={passage} onChange={e => setPassage(e.target.value)} rows={7} lang="en" className="mt-1 w-full bg-black border-2 border-white p-2 text-[15px] leading-6" /></label>
        <label className="block mt-3"><span className="font-pixel text-xl text-sky-300">CÂU HỎI + TỪ VỰNG (JSON)</span> <span className="text-[13px] text-slate-400">type: "tf" (True/False) · "mc" (trắc nghiệm) · "gap" (điền từ, có ____)</span>
          <textarea ref={jsonRef} data-deck-json value={json} onChange={e => setJson(e.target.value)} rows={12} spellCheck={false} size={1} className="mt-1 w-full bg-black border-2 border-white p-2 font-mono text-[13px] leading-5" /></label>
        {msg.t && <p data-deck-msg={msg.ok ? 'ok' : 'err'} role="status" className={`mt-2 p-2 border-l-8 text-[15px] ${msg.ok ? 'border-emerald-400 bg-emerald-950' : 'border-rose-400 bg-rose-950'}`}>{msg.t}</p>}
        <div className="flex flex-wrap gap-3 mt-3">
          <button type="button" data-deck-copy className={`${btn} bg-indigo-700`} onClick={copyTemplate}>📋 COPY MẪU</button>
          <button type="button" data-deck-check className={`${btn} bg-slate-700`} onClick={check}>🔍 KIỂM TRA</button>
          <button type="button" data-deck-save className={`${btn} bg-yellow-300 text-amber-950`} onClick={save}>💾 LƯU & ÁP DỤNG NGAY</button>
          {deck && <button type="button" data-deck-reset className={`${btn} bg-rose-800 ml-auto`} onClick={reset}>↩️ DÙNG LẠI ĐỀ GỐC</button>}
        </div>
      </div>
    </div>
  );
}

/* Nút header: chỉ hiện ở chế độ giáo viên (?gv=1) hoặc khi máy đang dùng đề tùy chỉnh */
export function DeckButton({ lessonId, deck, template }) {
  const [open, setOpen] = useState(false);
  const [gv] = useState(teacherMode);
  if (!gv && !deck) return null;
  return (<>
    <button type="button" data-deck-btn onClick={() => setOpen(true)} title={deck ? 'Đang dùng đề tùy chỉnh — bấm để sửa / dùng lại đề gốc' : 'Đổi bài đọc và câu hỏi'}
      className={`font-pixel text-xl min-h-[44px] px-2 whitespace-nowrap shadow-[0_0_0_3px_#fff] ${deck ? 'bg-amber-500 text-black animate-pulse' : 'bg-slate-800 text-white hover:bg-slate-700'}`}>
      ⚙️<span className="hidden sm:inline"> {deck ? 'Đề tùy chỉnh' : 'Đổi đề'}</span></button>
    {open && <DeckModal lessonId={lessonId} deck={deck} template={template} onClose={() => setOpen(false)} />}
  </>);
}

/* Bài đọc chung cho đề tùy chỉnh: id 's' + i giống bài gốc (để cuộn tới & tô vàng câu chứa đáp án) */
export function DeckPassage({ deck, marks = [], focus = -1, render, dark = false }) {   // dark: bài đọc nền tối (bài 4)
  return (
    <div className={`text-[18px] leading-8 ${dark ? 'text-slate-100' : 'text-slate-900'}`} lang="en" data-deck-passage>
      <h3 id="s0" className={`font-pixel text-3xl mb-2 ${dark ? 'text-yellow-200' : 'text-sky-900'}`}>{deck.title}</h3>
      <p>{deck.passage.map((t, k) => {
        const i = k + 1, on = marks.includes(i);
        return <React.Fragment key={i}><span id={'s' + i} className={`${on ? (dark ? 'bg-yellow-300 text-slate-900' : 'bg-yellow-200') : ''} ${focus === i ? 'outline outline-4 outline-yellow-400 rounded' : ''} transition-colors`}>{render ? render(t) : t}</span>{' '}</React.Fragment>;
      })}</p>
    </div>
  );
}
