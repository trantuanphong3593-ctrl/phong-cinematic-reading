import sys, subprocess, json; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 31 Street Painting (lớp 7 · Unit 3 · Test Yourself, Workbook): bài đọc bf_isabella; câu hướng dẫn af_heart.
# 1994 / 100,000 / 16th viết lại cách đọc (tools/viet.py). Tạo luôn words.js (giọng từ đơn cho Luyện tập).
d = '/home/claude/kokoro/street'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ["Street painting - or street art - is an old type of art.",
 "In the 16th century artists began to draw on the pavement using chalk.",
 "Today, you can see street painting events everywhere.",
 "They attract many people who come to enjoy and take part in them.",
 "Many of them are free too.",
 "So join in and become an artist yourself!",
 "One of the largest events in the United States is the Lake Worth Street Painting Festival.",
 "It began in 1994 and now occurs every February with the support of artists and volunteers.",
 "It is free for everyone.",
 "About 100,000 visitors come to enjoy it.",
 "About 600 artists work on the pavement to make the street a huge art gallery!"]
R, N = 'bf_isabella', 'af_heart'
VOICE = {'v1': (R, S[0]), 'v2': (R, S[1]), 'v3': (R, S[2] + ' ' + S[3]), 'v4': (R, S[4] + ' ' + S[5]),
 'v5': (R, S[6]), 'v6': (R, S[7] + ' ' + S[8]), 'v7': (R, S[9]), 'v8': (R, S[10]),
 'n0': (N, "Pick up the chalk and let's go to the festival!"),
 'n1': (N, "When did street painting begin? Choose the right answer!"),
 'n2': (N, "Not oil on canvas! Street artists draw on the pavement."),
 'n3': (N, "Hold the button to draw on the pavement!"),
 'n4': (N, "Join in and become a street artist yourself!")}
WORDS = ['street painting', 'pavement', 'chalk', 'events', 'attract', 'take part in', 'occurs', 'support', 'volunteers', 'art gallery']
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, t, R); rs.append(f)
ws = {}
for w in WORDS: f = f'{d}/w-{w.replace(" ", "_")}.mp3'; make(f, w, N); ws[w] = f
js = "// Tự sinh (tools/gen-street.py): giọng Kokoro tốc độ 0.9. Bài đọc bf_isabella; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/street/src/voices.js', 'w').write(js)
wj = "// Tự sinh (tools/gen-street.py): giọng từ đơn af_heart cho phần Luyện tập.\nexport const WORDS = {\n" + ''.join(f"  {json.dumps(w)}: '{data_url(f)}',\n" for w, f in ws.items()) + '};\n'
open('/home/claude/street/src/words.js', 'w').write(wj)
print(len(vs), len(rs), len(ws), len(js) // 1024, 'KB')
