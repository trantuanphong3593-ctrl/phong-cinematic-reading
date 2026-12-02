import sys, json, os, re
sys.path.insert(0, '/home/claude/kokoro')
from viet import make, has_viet, patch_voices_js
W = '/home/claude/w6'; MALE = 'am_puck'; log = []
def job(path, text, voice='af_heart'):
    said = make(path, text, voice); log.append((os.path.relpath(path, '/home/claude'), voice, said))
# ---- A. Bài 1-3 (lesson.json) ----
MALE_P = {'bai-01': lambda a: a.startswith('audio/p-'),
          'bai-02': lambda a: re.match(r'audio/p-[AB]', a),
          'bai-03': lambda a: re.match(r'audio/p-[AB]', a)}
for b in ['bai-01', 'bai-02', 'bai-03']:
    d = json.load(open(f'{W}/lessons/{b}/lesson.json')); items = []
    def walk(o):
        if isinstance(o, dict):
            if 'audio' in o and (o.get('en') or o.get('text')): items.append((o['audio'], o.get('en') or o.get('text')))
            for v in o.values(): walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    walk(d)
    for a, t in items:
        male = bool(MALE_P[b](a))
        if male or has_viet(t): job(f'{W}/lessons/{b}/{a}', t, MALE if male else 'af_heart')
# ---- B. Intro bài 3: lời ông Nam ----
job(f'{W}/lessons/bai-03/audio/i-02.mp3', 'How different was Vietnamese lifestyle in the past?', MALE)
job(f'{W}/lessons/bai-03/audio/i-13.mp3', 'Today, new things replace old ones, and young people have more opportunities.', MALE)
# ---- C. Phở: intro (giọng nữ, sửa tên) + bài blog của Phong (giọng nam) ----
pho = json.load(open('/home/claude/kokoro/set2.json'))['pho']
upd_v, upd_r = {}, {}
for i, (f, t) in enumerate(pho):
    out = f'/home/claude/kokoro/pho/{f}'
    if i < 7:
        if has_viet(t): job(out, t); upd_v['v%d' % (i + 1)] = out
    else: job(out, t, MALE); upd_r[i - 7] = out
patch_voices_js('/home/claude/pho/src/voices.js', upd_v, upd_r)
# ---- D. Thư Mary (bài 5): sửa Viet Nam, Ha Noi ----
let = json.load(open('/home/claude/kokoro/set2.json'))['letter']; upd_r = {}
for i, (f, t) in enumerate(let):
    if has_viet(t): out = f'/home/claude/kokoro/letter/{f}'; job(out, t); upd_r[i] = out
patch_voices_js('/home/claude/puppet/src/voices.js', None, upd_r)
# ---- E. Hội làng (bài 6) ----
fl = json.load(open('/home/claude/kokoro/fest/lines.json')); upd_v, upd_r = {}, {}
for i, t in enumerate(fl['voice']):
    if has_viet(t): out = f'/home/claude/kokoro/fest/v{i+1:02d}.mp3'; job(out, t); upd_v['v%d' % (i + 1)] = out
for i, t in enumerate(fl['read']):
    if has_viet(t): out = f'/home/claude/kokoro/fest/r{i+1:02d}.mp3'; job(out, t); upd_r[i] = out
patch_voices_js('/home/claude/festival/src/voices.js', upd_v, upd_r)
# ---- F. Phong tục Tết (bài 7): Trang af_heart ----
job('/home/claude/kokoro/tet/v03.mp3', "We usually visit Nhat Tan Village to buy kumquat trees and peach blossoms. Choose the two plants!")
job('/home/claude/kokoro/tet/r03.mp3', "She's at Sa Dec Flower Village.")
job('/home/claude/kokoro/tet/r08.mp3', "We usually visit Nhat Tan Village to buy kumquat trees and peach blossoms.")
patch_voices_js('/home/claude/tet/src/voices.js', {'v3': '/home/claude/kokoro/tet/v03.mp3'}, {2: '/home/claude/kokoro/tet/r03.mp3', 7: '/home/claude/kokoro/tet/r08.mp3'})
json.dump(log, open('/home/claude/kokoro/regen-viet-log.json', 'w'), ensure_ascii=False, indent=1)
print(len(log), 'files')
for p, v, t in log: print(v[:8], p, '|', t[:90])
