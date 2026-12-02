# Giọng đọc từng từ vựng cho phần "3. Luyện tập" của 20 game (af_heart, Kokoro 0.9) → <game>/src/words.js
import sys, json, os; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
data = json.load(open('/tmp/prac/data.json'))
FIX = {('festival', 'contestants'): 'contestants'}
for g, o in data.items():
    d = f'/home/claude/kokoro/words/{g}'; os.makedirs(d, exist_ok=True)
    out = {}
    for i, w in enumerate(o['words']):
        f = f'{d}/w{i:02d}.mp3'
        if not os.path.exists(f): make(f, FIX.get((g, w['k']), w['w']), 'af_heart')
        out[w['k']] = data_url(f)
    js = "// Tự sinh (tools/gen-words.py): giọng đọc từng từ vựng (Kokoro af_heart) cho phần Luyện tập.\nexport const WORDS = {\n" + ''.join(f"  {json.dumps(k, ensure_ascii=False)}: '{v}',\n" for k, v in out.items()) + '};\n'
    open(f'/home/claude/{g}/src/words.js', 'w').write(js)
    print(g, len(out), len(js) // 1024, 'KB', flush=True)
