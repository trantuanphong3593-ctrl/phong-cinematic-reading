#!/usr/bin/env node
/* Trích câu hỏi + từ vựng + câu trong bài từ src/App.jsx của 1 bài → lessons/<bài>/quiz.json (cho 👑 Boss Unit ở trang bản đồ).
   Chạy từ thư mục gốc web:  node tools/quiz.mjs <đường dẫn App.jsx> <bai-NN> */
import fs from 'fs'; import vm from 'vm';
const [, , src, id] = process.argv, s = fs.readFileSync(src, 'utf8');
function lit(name) {   // lấy nguyên văn giá trị sau "const NAME = (DECK ? … :)"
  const m = new RegExp(`const ${name}\\s*=\\s*(?:DECK\\s*\\?[^:]+:\\s*)?`).exec(s); if (!m) return null;
  let i = m.index + m[0].length, d = 0, q = null; const a = i;
  for (; i < s.length; i++) { const c = s[i]; if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; } if (c === '"' || c === "'" || c === '`') q = c; else if ('[{('.includes(c)) d++; else if (']})'.includes(c)) { d--; } else if (c === ';' && !d) break; }
  return s.slice(a, i);
}
const extra = [...s.matchAll(/^const (OPT\w*|WORDS4|TFNG)\s*=/gm)].map(m => `const ${m[1]} = ${lit(m[1])};`).join('\n');
const out = vm.runInNewContext(`${extra}\n({ sentences: ${lit('SENTENCES')}, vocab: ${lit('VOCAB')}, questions: ${lit('QUESTIONS')} })`);
const plain = x => String(typeof x === 'string' ? x : x.text || x.en || x.s || '');
const vocab = {}; Object.keys(out.vocab).forEach(k => { const v = out.vocab[k]; vocab[k] = { vi: typeof v === 'string' ? v : v.vi }; });
const r = { id, sentences: out.sentences.map(plain), vocab, questions: out.questions.map(({ type, q, options, answer, ev, explain }) => ({ type, q, options, answer, ev, explain })) };
if (!r.sentences.length || !r.questions.length || Object.keys(vocab).length < 4) throw new Error('thiếu dữ liệu: ' + id);
r.questions.forEach(q => { const o = q.options && q.options.length ? q.options : ['True', 'False']; if (!o.includes(q.answer)) throw new Error('đáp án không có trong lựa chọn: ' + q.q); });
fs.writeFileSync(`lessons/${id}/quiz.json`, JSON.stringify(r)); console.log('OK', id, r.questions.length, 'câu ·', Object.keys(vocab).length, 'từ');
