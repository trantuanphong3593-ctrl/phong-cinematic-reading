/* 📒 SỔ TỪ CHUNG (23/12/2026) — phần lõi, không vẽ gì. Mọi game của mọi bài ghi vào MỘT sổ:
   localStorage rq-sotu-v1 = { "<lớp|stt>": { it: { "<mã>": mục }, day: ngày đã nhận quà, had: ngày có câu cần ôn } }
   mục từ   : { t:'w', L:'bai-40', w, vi, d:[[từ, nghĩa] x3], ev, st, due, n, at }
   mục câu  : { t:'q', L:'bai-40', q, o:[đáp án], a, ev, ex, st, due, n, at }
   Lịch ôn: sai → ôn lại sau 1 ngày (st 0); ngày ôn trả lời đúng → 7 ngày sau (st 1); đúng tiếp → ĐÃ THUỘC (st 2). Sai lúc nào cũng về st 0.
   Ngày = số ngày tính theo giờ máy (đổi lúc 0 giờ). Mỗi mục tự chứa đủ nội dung → bài khác cũng hỏi lại được. */
import { khacNghia } from '../nhieu.js';
import { gateWho } from '../gate/Gate.jsx';

const KEY = 'rq-sotu-v1', EVT = 'rq-sotu', CAP = 240;
export const GAP = [1, 7];   // số ngày chờ của st 0, st 1
export const GIFT = 2;       // Bánh Quy khi ôn hết phần hôm nay (1 lần / ngày)
const rd = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (e) { return {}; } };
const wr = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* đầy bộ nhớ: bỏ qua */ } try { window.dispatchEvent(new CustomEvent(EVT)); } catch (e) { /* bỏ qua */ } };
export const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); };
const plain = s => String(s == null ? '' : s).replace(/\*\*/g, '');
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const lessonNo = L => Number(String(L).replace(/\D/g, '')) || 0;

let LES = '', VOC = {}, SENTS = [], gift = null;
/* App gọi 1 lần: bài đang mở, từ vựng, câu trong bài (để lưu câu ví dụ); onGift: cộng Bánh Quy */
export function setBook(lesson, vocab, sents, onGift) {
  LES = lesson; VOC = vocab || {}; gift = onGift || gift;
  SENTS = (sents || []).map(x => plain(typeof x === 'string' ? x : (x && (x.text || x.en || x.s)) || '')).filter(Boolean);
}
const viOf = v => (v && typeof v === 'object' ? v.vi : v) || '';
const wordOf = q => {   // câu hỏi từ vựng → từ; câu đọc hiểu → null
  if (q.word && VOC[q.word]) return q.word;
  const t = plain(q.q), a = /^What does “(.+)” mean\?$/.exec(t), b = /^Từ nào nghĩa là “(.+)”\?$/.exec(t);
  if (a && VOC[a[1]]) return a[1];
  if (b) return Object.keys(VOC).find(k => viOf(VOC[k]) === b[1]) || null;
  return null;
};
const wid = w => 'w:' + String(w).trim().toLowerCase();
const qid = (L, q) => 'q:' + L + ':' + plain(q).replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 90);
const idOf = q => q.sid || (wordOf(q) ? wid(wordOf(q)) : qid(LES, q.q));
const exFor = w => { const re = new RegExp('(^|[^a-z])' + String(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z])', 'i'); return (SENTS.find(s => re.test(s)) || '').slice(0, 220); };
function make(q) {
  const w = wordOf(q);
  if (w) return { t: 'w', L: LES, w, vi: viOf(VOC[w]), d: shuffle(Object.keys(VOC).filter(k => k !== w && viOf(VOC[k]) !== viOf(VOC[w]) && khacNghia(k, w))).slice(0, 3).map(k => [k, viOf(VOC[k])]), ev: exFor(w) };
  const ans = q.ans != null ? q.ans : q.answer, o = q.opts && q.opts.length ? q.opts : q.options && q.options.length ? q.options : ['True', 'False'];
  if (ans == null || o.length < 2 || !o.includes(ans)) return null;
  const ev = q.ev == null || !Number.isInteger([].concat(q.ev)[0]) ? '' : [].concat(q.ev).map(i => SENTS[i]).filter(Boolean).join(' ').slice(0, 320);
  return { t: 'q', L: LES, q: plain(q.q), o: o.slice(), a: ans, ev, ex: plain(q.explain).slice(0, 320) };
}
const mine = all => { const k = gateWho().key; return all[k] || (all[k] = { it: {} }); };
/* Quá đầy: bỏ mục đã thuộc lâu nhất trước, rồi tới mục cũ nhất */
function trim(it) { const ks = Object.keys(it); if (ks.length <= CAP) return; ks.sort((a, b) => (it[b].st === 2) - (it[a].st === 2) || it[a].at - it[b].at).slice(0, ks.length - CAP).forEach(k => delete it[k]); }
const due = i => i.st < 2 && i.due <= today();
/* Hôm nay có câu cần ôn và vừa ôn hết → tặng Bánh Quy (1 lần / ngày) */
function settle(me) {
  if (me.day === today() || Object.keys(me.it).some(k => due(me.it[k]))) return;
  me.day = today(); if (gift) setTimeout(() => gift(GIFT), 60);
}
/* Trả lời SAI ở bất kỳ game nào */
export function bookWrong(q) {
  if (!q || !q.q && !q.sid || !LES && !q.sid) return;   // trang không đặt bài (Grammar): không ghi sổ
  const all = rd(), me = mine(all), id = idOf(q), old = me.it[id];
  const was = old && due(old), x = old || make(q); if (!x) return;
  if (old && old.st < 2 && old.at === today() && old.due > today()) return;   // cùng ngày sai nhiều lần: chỉ tính 1
  me.it[id] = { ...x, st: 0, due: today() + GAP[0], n: (x.n || 0) + 1, at: today() }; trim(me.it);
  if (was) settle(me); wr(all);
}
/* Trả lời ĐÚNG: chỉ tính khi mục đó đang tới hạn ôn */
export function bookRight(q) {
  if (!q || !q.q && !q.sid) return false; const all = rd(), me = mine(all), id = idOf(q), x = me.it[id]; if (!x || !due(x)) return false;
  const st = x.st + 1; me.it[id] = { ...x, st, due: st < 2 ? today() + GAP[st] : 0, at: today() };
  settle(me); wr(all); return st;
}
/* Mục trong sổ → câu hỏi cho game (đảo đáp án, từ vựng hỏi 2 chiều) */
export function toQuestion(id, x) {
  const base = { sid: id, review: lessonNo(x.L), L: x.L, tag: `📒 ÔN LẠI · BÀI ${lessonNo(x.L)}` };
  const mk = o => { const opts = shuffle(o.opts); return { ...base, ...o, opts, good: opts.indexOf(o.ans) }; };
  if (x.t === 'w') return Math.random() < 0.5 ? mk({ q: `What does “${x.w}” mean?`, opts: [x.vi, ...x.d.map(d => d[1])], ans: x.vi, word: x.w, vi: x.vi, evText: x.ev }) : mk({ q: `Từ nào nghĩa là “${x.vi}”?`, opts: [x.w, ...x.d.map(d => d[0])], ans: x.w, word: x.w, vi: x.vi, evText: x.ev });
  const tf = x.o.includes('True') && x.o.includes('False');
  const o4 = x.o.length > 4 ? [x.a, ...shuffle(x.o.filter(o => o !== x.a)).slice(0, 3)] : x.o;   // các game chỉ có 4 ô đáp án
  return tf ? { ...base, q: x.q, opts: x.o.slice(), ans: x.a, good: x.o.indexOf(x.a), explain: x.ex, evText: x.ev } : mk({ q: x.q, opts: o4, ans: x.a, explain: x.ex, evText: x.ev });
}
const list = () => { const it = (rd()[gateWho().key] || {}).it || {}; return Object.keys(it).map(id => ({ id, ...it[id] })); };
export const dueQuestions = () => shuffle(list().filter(due)).map(x => toQuestion(x.id, x));
/* Trộn vào game: cứ câu thứ 3, 6, 9… lấy 1 câu tới hạn (mỗi mục 1 lần / lượt chơi). Trả null = dùng câu của bài */
export function makeMixer(every = 3) {
  let n = 0, used = {};
  return { reset() { n = 0; used = {}; }, next() { if (!LES) return null; n++; if (n % every) return null; const c = list().filter(x => due(x) && !used[x.id]); if (!c.length) return null; const x = c[Math.floor(Math.random() * c.length)]; used[x.id] = 1; return toQuestion(x.id, x); } };
}
export function bookState() {
  const l = list(), t = today(), d = l.filter(due), w = l.filter(x => x.st < 2 && x.due > t), k = l.filter(x => x.st === 2);
  return { list: l, due: d.length, wait: w.length, known: k.length, next: w.length ? Math.min(...w.map(x => x.due)) - t : 0, gifted: (rd()[gateWho().key] || {}).day === t, who: gateWho().label };
}
/* Giáo viên (?gv=1): lùi lịch 1 ngày để xem thử câu ôn quay lại */
export function skipDay() { const all = rd(), me = mine(all); Object.keys(me.it).forEach(k => { const x = me.it[k]; if (x.st < 2) x.due--; x.at--; }); if (me.day) me.day--; wr(all); }
export const onBook = f => { window.addEventListener(EVT, f); window.addEventListener('storage', f); return () => { window.removeEventListener(EVT, f); window.removeEventListener('storage', f); }; };
try { if (/[?&]test/.test(location.search)) window.__sotu = { bookWrong, bookRight, bookState, dueQuestions, skipDay, makeMixer, today }; } catch (e) { /* chỉ cho kiểm thử */ }
