#!/usr/bin/env node
/* Trích câu hỏi + từ vựng + câu trong bài từ src/App.jsx của 1 bài → lessons/<bài>/quiz.json (cho 👑 Boss Unit ở trang bản đồ).
   Chạy từ thư mục gốc web:  node tools/quiz.mjs <đường dẫn App.jsx> <bai-NN> */
import fs from 'fs'; import vm from 'vm';
const [, , src, id] = process.argv, s = fs.readFileSync(src, 'utf8');
/* Bài 1–3 (khung cũ): lấy từ lessons/<bài>/lesson.json, 4 lựa chọn của câu điền từ lấy ở GAP_CHOICES trong game/src-lop9/App.jsx (tham số src).
   Bỏ câu "best title" (không trả lời được khi không có bài đọc trước mặt). */
if (/^bai-0[1-3]$/.test(id)) {
  const L = JSON.parse(fs.readFileSync(`lessons/${id}/lesson.json`, 'utf8')), G = vm.runInNewContext('(' + lit('GAP_CHOICES') + ')')[id] || [], at = {}, sentences = []; let g = 0;
  L.passage.paragraphs.forEach(p => p.sentences.forEach((x, i) => { at[p.id + i] = sentences.length; sentences.push(String(x.en).replace(/\*\*/g, '')); }));
  const vocab = {}; L.vocab.forEach(v => { vocab[v.word] = { vi: v.vi }; });
  const questions = L.questions.map(q => {
    const ev = (q.ev || []).map(e => at[e[0] + e[1]]).filter(n => n != null), b = { q: q.q, ev, explain: q.explain_vi };
    if (q.type === 'tf') return { type: 'tf', ...b, answer: q.answer };
    if (q.type === 'mcq') return { type: 'mc', ...b, options: q.options, answer: q.options[q.answer] };
    const o = G[g++] || [], a = o.find(x => q.answer.map(y => y.toLowerCase()).includes(String(x).toLowerCase())); return { type: 'gap', ...b, options: o, answer: a };
  }).filter(q => !/best title/i.test(q.q));
  (JSON.parse(fs.readFileSync('tools/quizbank/cau-moi.json', 'utf8'))[id] || []).forEach(q => questions.push({ ...q, ev: [].concat(q.ev) }));
  save({ id, sentences, vocab, questions }); process.exit(0);
}
function lit(name) {   // lấy nguyên văn giá trị sau "const NAME = (DECK ? … :)"
  const m = new RegExp(`const ${name}\\s*=\\s*(?:DECK\\s*\\?[^:]+:\\s*)?`).exec(s); if (!m) return null;
  let i = m.index + m[0].length, d = 0, q = null; const a = i;
  for (; i < s.length; i++) { const c = s[i]; if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; } if (c === '"' || c === "'" || c === '`') q = c; else if ('[{('.includes(c)) d++; else if (']})'.includes(c)) { d--; } else if (c === ';' && !d) break; }
  return s.slice(a, i);
}
const need = (lit('QUESTIONS').match(/\b[A-Z][A-Z0-9_]{2,}\b/g) || []).filter((x, i, a) => a.indexOf(x) === i && new RegExp(`^const ${x}\\s*=`, 'm').test(s));   // hằng số dùng trong câu hỏi (OPT4, PNAMES…)
if (need.includes('PNAMES')) need.unshift('PROJECTS');
const extra = need.map(n => `const ${n} = ${lit(n)};`).join('\n');
/* bài hội thoại không có SENTENCES: dựng từ PRACTICE_TEXTS (số thứ tự ev khớp) */
let sent = lit('SENTENCES'), pre = ''; const pt = lit('PRACTICE_TEXTS');
if (!sent) { const nm = /^([A-Z]+)/.exec(pt)[1]; pre = `const ${nm} = ${lit(nm)};\n`; sent = pt; }
const full = /SENTENCES\.map\(fullText\)/.test(pt || '');
if (full) { pre = `const GAP_ANS = ${lit('GAP_ANS')};\n`; sent = `(${sent}).map(t => t.replace(/\\{(\\d)\\}/g, (_, n) => GAP_ANS[n]))`; }
const out = vm.runInNewContext(`${extra}\n${pre}({ sentences: ${sent}, vocab: ${lit('VOCAB')}, questions: ${lit('QUESTIONS')} })`);
const plain = x => String(typeof x === 'string' ? x : x.text || x.en || x.s || '');
const vocab = {}; Object.keys(out.vocab).forEach(k => { const v = out.vocab[k]; vocab[k] = { vi: typeof v === 'string' ? v : v.vi }; });
const r = { id, sentences: out.sentences.map(plain), vocab, questions: out.questions.map(({ type, q, options, answer, ev, explain }) => ({ type, q, options, answer, ev, explain })) };
save(r);
function save(r) {
if (!r.sentences.length || !r.questions.length || Object.keys(r.vocab).length < 4) throw new Error('thiếu dữ liệu: ' + id);
r.questions.forEach(q => { const o = q.options && q.options.length ? q.options : ['True', 'False']; if (!o.includes(q.answer)) throw new Error('đáp án không có trong lựa chọn: ' + q.q); });
fs.writeFileSync(`lessons/${id}/quiz.json`, JSON.stringify(r)); console.log('OK', id, r.questions.length, 'câu ·', Object.keys(r.vocab).length, 'từ');
}
