"""Gắn NGÂN HÀNG CÂU HỎI (tools/quizbank/quizbank.js) + câu mới vào 1 bài game React.
   python3 tools/add-quizbank.py <thư mục dựng> <bai-NN>      (câu mới lấy ở tools/quizbank/cau-moi.json)
   Chạy lại không gắn trùng. Đề gốc luôn đứng đầu; PER = số câu của đề gốc."""
import sys, re, json, os, shutil
D, ID = sys.argv[1], sys.argv[2]; HERE = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(D, 'src/App.jsx'); s = open(P, encoding='utf8').read()
if 'quizbank' in s: sys.exit('đã gắn rồi: ' + D)
new = json.load(open(os.path.join(HERE, 'quizbank/cau-moi.json'), encoding='utf8'))[ID]
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (D, a[:80], s.count(a)); s = s.replace(a, b)
def rx(a, b, n=1):
    global s
    s, k = re.subn(a, b, s); assert k == n, (D, a[:80], k)
js = lambda v: json.dumps(v, ensure_ascii=False)
# 1. câu mới vào cuối QUESTIONS
i = s.index('const QUESTIONS = DECK ? DECK.questions : ['); e = s.index('\n];', i); body = s[i:e]
per = len(re.findall(r"\btype: '", body)); rows = []
for q in new:
    o = q.get('options'); opt = '' if not o else ', options: ' + (o if isinstance(o, str) else js(o))
    rows.append('  { ' + (f"round: {q['round']}, " if 'round' in q else '') + f"type: '{q['type']}', q: {js(q['q'])}{opt}, answer: {js(q['answer'])}, ev: {js(q['ev'])},\n    explain: {js(q['explain'])} }}")
s = s[:i] + body.rstrip().rstrip(',') + f',\n  // --- Câu thêm 12/2026 (Claude soạn); {per} câu trên là đề gốc, phải đứng đầu ---\n' + ',\n'.join(rows) + '\n];\n' + f'const PER = {per};   // số câu mỗi lần chơi' + s[e+3:]
# 2. số câu mỗi lần chơi
if 'const NQ = QUESTIONS.length;' in s: r('const NQ = QUESTIONS.length;', 'const NQ = DECK ? QUESTIONS.length : PER;')
rx(r'questions: QUESTIONS, vocab: VOCAB \}\);', 'questions: QUESTIONS.slice(0, PER), vocab: VOCAB });')
# 3. gói gửi điểm
rx(r"import \{ loadDeck,", "import { drawQuiz, makeRun, mmss } from './quizbank/quizbank.js';  // NGÂN HÀNG CÂU HỎI + số lần làm\nimport { loadDeck,")
r('function SendBox({ score, secs, sid, onNewSid }) {', 'function SendBox({ score, secs, sid, onNewSid, run }) {')
r('seconds: secs, submissionId: id });', 'seconds: secs, submissionId: id, ...(run ? run.sendAs(who) : {}) });')
# 4. Lesson
j = s.index('function Lesson({'); k = s.index('\n', j) + 1
s = s[:k] + "  const [QS, setQS] = useState(() => (DECK ? QUESTIONS : drawQuiz(QUESTIONS, PER, LESSON_ID)));   // đề của lần chơi này\n  const run = useRef(null); if (!run.current && !DECK) run.current = makeRun(LESSON_ID);\n" + s[k:]
k = s.index('makeRun(LESSON_ID);', j) + 20; z = s.index('\nfunction App(', k); L = s[k:z]
L = L.replace('QUESTIONS', 'QS')
def l(a, b, n=1):
    global L
    assert L.count(a) == n, (D, a[:80], L.count(a)); L = L.replace(a, b)
a = '    if (!(rm && !rm.done)) (ok ? bookRight : bookWrong)(Q);'
l(a, '    if (!(rm && !rm.done) && run.current) run.current.answer(Q);\n' + a)
SC = 'Math.round(right / PER * 1000) / 100'
l('      setAttempt({ sid: Send.newId(),', f'      if (run.current) run.current.finish({SC});\n      setAttempt({{ sid: Send.newId(),')
l('    setRm(null); setWrongs([]);\n', '    setRm(null); setWrongs([]);\n    if (!DECK) { setQS(drawQuiz(QUESTIONS, PER, LESSON_ID)); run.current = makeRun(LESSON_ID); }\n')
L, k1 = re.subn(r"<SendBox score=\{Math\.round\(right / (?:6|NQ) \* 1000\) / 100\}", '<SendBox run={run.current} score={' + SC + '}', L); assert k1 == 1, (D, 'SendBox')
L, k1 = re.subn(r"Đọc lại các câu tô vàng rồi thử lại để đạt (?:6/6\.'|' \+ NQ \+ '/' \+ NQ \+ '\.')", "Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.'", L); assert k1 == 1, (D, 'Tốt lắm')
L, k1 = re.subn(r"Đọc lại (bài|bức thư|hội thoại|đoạn hội thoại|thư)[^']*?, chú ý các (?:câu|dòng) tô vàng, rồi chơi lại nhé\.", r"Đọc lại cả \1 thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.", L); print(D, 'per', per, '+', len(new), '· lời hết tim' , k1)
m = re.search(r"\n( *)\{DECK && <p data-deck-nosend", L); assert m, (D, 'nosend')
L = L[:m.start()] + """
            {run.current && run.current.sum && <p data-lan={run.current.sum.n} className="mt-3 text-[16px] text-sky-200">{run.current.sum.n > 1 ? <>📊 Lần làm thứ <b>{run.current.sum.n}</b>{' · '}Điểm lần đầu: <b>{run.current.sum.first}/10</b>{' · '}Tổng thời gian: <b>{mmss(run.current.sum.sec)}</b></> : <>📊 Lần làm đầu tiên{' · '}Thời gian: <b>{mmss(run.current.sum.sec)}</b></>}</p>}""" + L[m.start():]
if 'PROJECTS[i].icon' in L: l('PROJECTS[i].icon', '(PROJECTS.find(p => p.name === o) || {}).icon')
s = s[:k] + L + s[z:]
open(P, 'w', encoding='utf8').write(s)
os.makedirs(os.path.join(D, 'src/quizbank'), exist_ok=True); shutil.copy(os.path.join(HERE, 'quizbank/quizbank.js'), os.path.join(D, 'src/quizbank/'))
