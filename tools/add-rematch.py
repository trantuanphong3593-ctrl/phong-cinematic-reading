# Vòng PHỤC THÙ CÂU SAI (Mistake Rematch) cho "2. Game Bài Học" — 19/12/2026
# Dùng: python3 tools/add-rematch.py <thư mục dựng>   (vd /home/claude/phuquoc) — cần đã chạy add-juice.py trước.
# - Ghi lại các câu trả lời sai (kể cả lần sai được khiên chặn) trong lượt chơi chính.
# - Màn kết thúc có câu sai → nút "🔥 LÀM LẠI X CÂU SAI ĐỂ NHẬN HUY HIỆU HOÀN HẢO": làm lại từng câu, sai thì câu đó quay lại cuối hàng, đến khi đúng hết.
# - Đúng hết → 🏅 HUY HIỆU HOÀN HẢO (lưu localStorage rq-perfect; lần đầu ở mỗi bài +20 xu). Vòng phục thù không đổi điểm đã gửi, không mất tim, không cộng xu từng câu, tắt 50:50.
import os, re, sys
D = sys.argv[1]; S = os.path.join(D, 'src') if os.path.isfile(os.path.join(D, 'src', 'App.jsx')) else D
P = os.path.join(S, 'App.jsx'); s = open(P).read()
if 'REMATCH' in s: print('rematch: đã có', D); sys.exit(0)

def sub(pat, rep, flags=0, lit=False):
    global s
    if lit:
        assert s.count(pat) == 1, f'không thấy (hoặc trùng) {pat[:70]!r}'; s = s.replace(pat, rep, 1)
    else:
        t, n = re.subn(pat, rep, s, count=1, flags=flags); assert n == 1, f'không khớp {pat[:70]!r}'; s = t

sub('const [combo, setCombo] = useState(0);', 'const [combo, setCombo] = useState(0);\n  const [wrongs, setWrongs] = useState([]), [rm, setRm] = useState(null);   // REMATCH: câu sai + vòng phục thù', lit=True)
sub(r'const Q = QUESTIONS\[idx\]', 'const qi = rm && !rm.done ? rm.queue[0] : idx; const Q = QUESTIONS[qi]')
sub('    setPicked(opt);\n', "    setPicked(opt);\n    if (opt !== Q.answer && !(rm && !rm.done)) setWrongs(w => w.includes(qi) ? w : [...w, qi]);\n", lit=True)
sub('if (ok) { const c = combo + 1', "if (rm && !rm.done) { Sound.play(opt === Q.answer ? 'correct' : 'wrong'); } else if (ok) { const c = combo + 1", lit=True)
sub(r'(\n  const next = \(\) => \{\n[^\n]*\n)', r'''\1    if (rm && !rm.done) {   // vòng phục thù: đúng → bỏ khỏi hàng; sai → về cuối hàng
      const q2 = picked === Q.answer ? rm.queue.slice(1) : [...rm.queue.slice(1), rm.queue[0]];
      setPicked(null); setHide([]); setBlocked(false); setFocus(-1);
      if (!q2.length) { const first = perfectAward(LESSON_ID); if (first) Juice.addCoins(20); Juice.win(); Sound.play('done'); setRm({ ...rm, queue: [], tries: rm.tries + 1, done: true, bonus: first }); }
      else setRm({ ...rm, queue: q2, tries: rm.tries + 1 });
      return;
    }
''')
sub('  const restart = () => {\n', """  const startRematch = () => { Sound.play('click'); setRm({ queue: wrongs.slice(), total: wrongs.length, tries: 0, done: false }); setPicked(null); setHide([]); setBlocked(false); setFocus(-1); };
  const restart = () => {
    setRm(null); setWrongs([]);
""", lit=True)
sub('{!over ? (', '{!over || (rm && !rm.done) ? (', lit=True)
sub('if (done || over) return;', 'if (done || (over && !(rm && !rm.done))) return;', lit=True)
sub(r'Câu \{Math\.min\(idx \+ 1, (NQ|\d+)\)\}/(\{NQ\}|\d+)', r'{rm && !rm.done ? <span className="text-orange-300" data-rm-left={rm.queue.length}>🔥 PHỤC THÙ · còn {rm.queue.length} câu</span> : <>Câu {Math.min(idx + 1, \1)}/\2</>}')
sub(r'fiftyOk=\{', 'fiftyOk={!(rm && !rm.done) && ')
sub(r'(\n(\s*)<div className="flex flex-wrap gap-3 justify-center mt-5">)', r'''
\2{!rm && wrongs.length > 0 && <button type="button" data-rematch onClick={startRematch} className="mt-5 block w-full font-pixel text-2xl sm:text-3xl leading-tight min-h-[56px] px-4 py-2 bg-orange-500 text-white animate-pulse hover:animate-none shadow-[inset_-4px_-4px_0_#9a3412,0_0_0_3px_#000,0_0_0_6px_#fde047]">🔥 LÀM LẠI {wrongs.length} CÂU SAI ĐỂ NHẬN HUY HIỆU HOÀN HẢO</button>}
\2{rm && rm.done && <div data-perfect className="mt-5 border-4 border-yellow-300 bg-amber-950 p-3 shadow-[0_0_0_3px_#000]"><p className="font-pixel text-3xl sm:text-4xl text-yellow-300">🏅 HUY HIỆU HOÀN HẢO!</p><p className="text-[17px] text-amber-50">Em đã sửa đúng cả {rm.total} câu sai{rm.tries > rm.total ? ` (sau ${rm.tries} lượt trả lời)` : ' ngay lần làm lại đầu tiên'}.{rm.bonus ? ' Thưởng lần đầu +20 🪙!' : ''}</p></div>}\1''')
sub(r'\nfunction Lesson\(', '''
/* Huy hiệu hoàn hảo: danh sách bài đã sửa đúng hết câu sai (localStorage rq-perfect). Trả true nếu là lần đầu ở bài này. */
function perfectAward(id) {
  try { const a = JSON.parse(localStorage.getItem('rq-perfect') || '[]'); if (a.includes(id)) return false; a.push(id); localStorage.setItem('rq-perfect', JSON.stringify(a)); return true; } catch (e) { return false; }
}
function Lesson(''')
# chữ phụ (có thì sửa, không có thì bỏ qua)
s = s.replace("'CHƯA ĐÚNG! −1 ♥'", "(rm && !rm.done ? 'CHƯA ĐÚNG! Câu này sẽ quay lại cuối hàng 🔁' : 'CHƯA ĐÚNG! −1 ♥')", 1)
s = re.sub(r"\{hearts <= 0 \? 'HẾT TIM", "{rm && !rm.done ? 'TIẾP TỤC ▶' : hearts <= 0 ? 'HẾT TIM", s, count=1)
open(P, 'w').write(s); print('rematch ok:', D)
