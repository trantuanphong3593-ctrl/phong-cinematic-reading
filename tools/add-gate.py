# 🔒 Khóa tab 4 + 5 cho đến khi học sinh hoàn thành 3 tab đầu (tools/gate/Gate.jsx) — 20/12/2026
# Dùng: python3 tools/add-gate.py <thư mục dựng>
import os, re, sys, shutil
ROOT = os.path.dirname(os.path.abspath(__file__))
D = sys.argv[1]; S = os.path.join(D, 'src') if os.path.isfile(os.path.join(D, 'src', 'App.jsx')) else D
if os.path.isdir(os.path.join(S, 'gate')): shutil.rmtree(os.path.join(S, 'gate'))
shutil.copytree(os.path.join(ROOT, 'gate'), os.path.join(S, 'gate'))

def patch(fn, pairs, mark):
    p = os.path.join(S, fn); s = open(p).read()
    if mark in s: return 'đã có'
    for a, b in pairs:
        if a.startswith('RE:'):
            t, n = re.subn(a[3:], b, s, count=1); assert n == 1, f'{fn}: không khớp {a[:60]!r}'; s = t
        else:
            assert s.count(a) == 1, f'{fn}: không thấy (hoặc trùng) {a[:60]!r}'; s = s.replace(a, b, 1)
    open(p, 'w').write(s); return 'ok'

r1 = patch('App.jsx', [
    ("RE:(\nimport \\{ Juice[^\n]*\n)", r"\1import { Gate, GateLock, GateToast, useGate } from './gate/Gate.jsx';  // GATE: khóa tab 4 + 5\n"),
    ("function saveProgress(part) {", "function saveProgress(part) {\n  if (part.story) Gate.mark(LESSON_ID, 'intro');   // GATE\n  if (part.quiz) Gate.mark(LESSON_ID, 'game');"),
    ("RE:(\n(\\s*)const \\[mode, setMode\\] = useState\\(\\(\\) => \\(location\\.hash[^\n]*\n)", r"\1\2const gate = useGate(LESSON_ID);   // GATE: 3 tab đầu xong mới mở tab 4 + 5\n"),
    (">4. ⚔️", ">{gate.ok ? '' : '🔒'}4. ⚔️"),
    (">5. 🕹️", ">{gate.ok ? '' : '🔒'}5. 🕹️"),
    ("RE:(\n(\\s*)<JuiceHeader />)", r"\n\2<GateToast />\1"),
    ("RE:\n(\\s*): mode === '(arena|arcade)'\n", r"\n\1: (mode === 'arena' || mode === 'arcade') && !gate.ok\n\1  ? <GateLock gate={gate} go={switchTo} Sound={Sound} />\n\1: mode === '\2'\n"),   # nhánh nào đứng trước (bài 41: arcade)
], 'gate/Gate.jsx')
r2 = patch('Practice.jsx', [
    ("import React", "import { Gate } from './gate/Gate.jsx';   // GATE\nimport React"),
    ("onDone={r => { if (rec[mode] == null", "onDone={r => { Gate.mark(lessonId, 'practice'); if (rec[mode] == null"),
], 'gate/Gate.jsx')
print('gate', r1, '/', r2, ':', D)
