/* ✍️ Gạch chân trong câu tiếng Anh: *cấu trúc ngữ pháp* = tô vàng + gạch liền đỏ; _từ khoá, từ vựng cần nhớ_ = gạch chấm xanh.
   Câu nào gạch chữ nào: topics/<chủ điểm>/mark.js (thầy sửa ở đó). Câu không có trong danh sách thì hiện bình thường.
   Dùng border-bottom vì TV đời cũ chưa chỉnh được độ dày của text-decoration. */
import React from 'react';
import { MARK, KEYS, GRAM } from '@topic/mark.js';
export const strip = s => s.replace(/[*_]/g, '');
const MAP = {}; MARK.forEach(s => { MAP[strip(s)] = s; });
const cut = m => m.split(/(\*[^*]+\*|_[^_]+_)/).filter(Boolean).map(p => (/^\*.+\*$/.test(p) ? ['g', p.slice(1, -1)] : /^_.+_$/.test(p) ? ['v', p.slice(1, -1)] : ['', p]));
const Seg = ({ k, dark, children }) => (k ? <span data-mk={k} className={`mk-${k}${dark ? ' mk-dark' : ''}`}>{children}</span> : children);
/* m = câu đã có dấu * và _ */
export const Marked = ({ m, dark }) => cut(m).map(([k, t], i) => <Seg key={i} k={k} dark={dark}>{t}</Seg>);
/* s = câu gốc, tự tra trong mark.js. n = số chữ đã chạy (hộp thoại), phần còn lại trong suốt để chữ không nhảy dòng */
export function Rich({ s, n = 1e9, dark }) {
  let at = 0;
  return (MAP[s] ? cut(MAP[s]) : [['', s]]).map(([k, t], i) => { const v = Math.max(0, Math.min(t.length, n - at)); at += t.length; return <React.Fragment key={i}>{v > 0 && <Seg k={k} dark={dark}>{t.slice(0, v)}</Seg>}{v < t.length && <span className="opacity-0">{t.slice(v)}</span>}</React.Fragment>; });
}
/* Câu hỏi luyện tập sau khi trả lời: điền đáp án vào chỗ trống (gạch liền), gạch từ khoá giúp em chọn đúng (gạch chấm) */
export function solved(q, answer) {
  const n = q.split('____').length - 1, a = n === 2 ? answer.split(' / ') : [answer]; if (/[*]/.test(q)) return null;
  let m = q.replace(/____/g, '\u0001'); if (KEYS) m = m.replace(KEYS, x => `_${x}_`); if (GRAM) m = m.replace(GRAM, x => `*${x}*`);
  if (answer[0] === "'") m = m.replace(' \u0001', '\u0001');   // I ____ + 'm not → I'm not
  let i = 0; return n && a.length === n ? m.replace(/\u0001/g, () => `*${a[i++]}*`) : m;
}
export const inWhy = (why, answer) => { const f = s => s.replace(/’/g, "'"), i = answer.length > 1 ? f(why).lastIndexOf(f(answer)) : -1, e = i + answer.length, w = c => /[A-Za-z’']/.test(c || ''); return i < 0 || w(why[i - 1]) || w(why[e]) ? why : `${why.slice(0, i)}*${why.slice(i, e)}*${why.slice(e)}`; };
export const Legend = () => <p className="flex flex-wrap gap-x-4 gap-y-1 mb-3 text-[15px] leading-snug text-slate-700" data-legend><span><span className="mk-g text-rose-700 font-bold">Tô vàng, gạch liền</span> = ngữ pháp</span><span><span className="mk-v font-bold text-blue-800">Gạch chấm</span> = từ vựng, từ khoá</span></p>;
