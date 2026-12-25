"""Gắn nhieu.js vào src/ của một bài: python3 tools/nhieu/patch.py <src> [<src> ...]  (chạy lại nhiều lần không sao)"""
import sys,shutil,subprocess,pathlib
H=pathlib.Path(__file__).resolve().parent
def sub(f,pairs,imp):
    s=f.read_text(encoding='utf8')
    if 'nhieu.js' in s: return
    for a,b in pairs:
        assert s.count(a)==1,(str(f),s.count(a),a); s=s.replace(a,b)
    i=s.index('\nimport ')+1 if not s.startswith('import ') else 0
    f.write_text(s[:i]+imp+s[i:],encoding='utf8')
subprocess.run(['python3',str(H/'gen.py'),'/tmp/nhieu.js'],check=True)
OT=("shuffle(words.filter(x => x !== w)).slice(0, 3)","shuffle(words.filter(x => x !== w && khacNghia(x, w))).slice(0, 3)")
for d in sys.argv[1:]:
    S=pathlib.Path(d); shutil.copy('/tmp/nhieu.js',S/'nhieu.js')
    sub(S/'Arena.jsx',[OT],"import { khacNghia } from './nhieu.js';\n"); sub(S/'arcade/common.jsx',[OT],"import { khacNghia } from '../nhieu.js';\n"); sub(S/'sports/Sports.jsx',[OT],"import { khacNghia } from '../nhieu.js';\n")
    sub(S/'arcade/SkyFighter.jsx',[("Object.keys(V).filter(x => x !== W.w)","Object.keys(V).filter(x => x !== W.w && khacNghia(x, W.w))")],"import { khacNghia } from '../nhieu.js';\n")
    sub(S/'sotu/core.js',[("k !== w && viOf(VOC[k]) !== viOf(VOC[w])","k !== w && viOf(VOC[k]) !== viOf(VOC[w]) && khacNghia(k, w)")],"import { khacNghia } from '../nhieu.js';\n")
    sub(S/'Practice.jsx',[
      ("function makeQs(mode, items) {","function makeQs(mode, items, bai) {"),
      ("others.filter(x => x.vi !== it.vi)","others.filter(x => x.vi !== it.vi && khacNghia(x.k, it.k))"),
      ("    const opts = [it.w, ...pick(others.filter(x => x.w.toLowerCase() !== it.w.toLowerCase()), 3).map(x => x.w)];\n    return { item: it, answer: it.w, options: shuffle(opts), play: mode === 'listen' };",
       "    const no = mode === 'cloze' ? khongDien(bai, it.k) : [];   // nhiễu không được hợp nghĩa với chỗ trống\n    const opts = [it.w, ...pick(others.filter(x => x.w.toLowerCase() !== it.w.toLowerCase() && !no.includes(x.k.toLowerCase())), 3).map(x => x.w)];\n    return { item: it, answer: it.w, options: shuffle(opts), play: mode === 'listen', hint: no.includes('*') };"),
      ("setQs(makeQs(m, items))","setQs(makeQs(m, items, lessonId))"),
      ("blank={picked ? q.item.w : true} /></p>","blank={picked ? q.item.w : true} /></p>\n          {q.hint && <p className=\"text-[17px] text-indigo-800\" data-hint>💡 Từ cần điền nghĩa là: <b>{q.item.vi}</b></p>}"),
      (": blank}</span>",": m.index ? blank : blank[0].toUpperCase() + blank.slice(1)}</span>"),
    ],"import { khongDien, khacNghia } from './nhieu.js';   // đáp án nhiễu không được hợp nghĩa\n")
    print('OK',d)
