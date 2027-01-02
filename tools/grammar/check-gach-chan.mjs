/* Kiểm danh sách gạch chân (topics/<chủ điểm>/mark.js): câu nào gõ lệch với câu gốc, câu nào chưa gạch. node --experimental-default-type=module tools/grammar/check-gach-chan.mjs [quiz] */
import { readFileSync } from 'fs';
const S = new URL('../../game/src-grammar/src/', import.meta.url).pathname, strip = s => s.replace(/[*_]/g, ''); let bad = 0;
const src = readFileSync(S + 'mark.jsx', 'utf8'), grab = n => src.match(new RegExp(`export (?:const ${n} = [^\\n]+|function ${n}[\\s\\S]+?\\n})`))[0].replace('export ', '');
for (const t of ['past', 'present', 'perfect', 'gates', 'cond', 'wish', 'prep', 'road', 'wh', 'report']) {
  const D = await import(`${S}topics/${t}/data.js`), { MARK, KEYS, GRAM } = await import(`${S}topics/${t}/mark.js`), cards = readFileSync(`${S}topics/${t}/cards.jsx`, 'utf8'), K = new Set(MARK.map(strip)), show = new Set();
  Object.values(D.LEC).forEach(x => show.add(Array.isArray(x) ? (t === 'report' ? x[1] : x[0]) : x)); if (t === 'report') D.LEO_READS.forEach(x => show.add(x));
  D.SCENES.forEach(s => { [...s.lines, ...(s.after || [])].forEach(l => show.add(l.en)); (s.asks || []).forEach(a => show.add(a.okEn)); });
  const mt = D.machText || (m => m.b.map(b => b[2]).join(' ')); Object.entries(D.MACH).forEach(([k, m]) => { const a = t === 'cond' ? mt(k) : mt(m); show.add(a); if (m.e2) show.add(m.e2); if (m.ans) show.add(m.ans); });
  if (D.SF) Object.values(D.SF).flat().forEach(x => show.add(x)); if (D.SIGNS && t === 'perfect') D.SIGNS.forEach(x => show.add(x[3])); if (D.WRONG) D.WRONG.forEach(x => show.add(x[1]));
  const lac = [...K].filter(k => !show.has(k) && !cards.includes(k)), thieu = [...show].filter(k => !K.has(k)); bad += lac.length;
  console.log(`== ${t}: ${K.size} câu có gạch chân, ${show.size} câu hiện ra`); lac.forEach(x => console.log('  ✗ không khớp câu nào:', x)); thieu.forEach(x => console.log('  · chưa gạch:', x));
  if (process.argv[2] === 'quiz') { const f = new Function('KEYS', 'GRAM', `${grab('solved')};${grab('inWhy')};return [solved,inWhy]`)(KEYS, GRAM); D.BANK.forEach(q => console.log('  ', f[0](q.q, q.answer), ' || ', f[1](q.explain, q.answer))); }
}
console.log(bad ? `LỖI ${bad}` : 'KHỚP HẾT'); process.exit(bad ? 1 : 0);
