import sys, subprocess, json; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 33 Popular Traditions in Britain (lớp 8 · Unit 5 · Reading, Workbook): bài đọc bf_emma; câu hướng dẫn af_heart.
# 25th December / Auld Lang Syne viết lại cách đọc (tools/viet.py). Tạo luôn words.js.
d = '/home/claude/kokoro/brit'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ["When one thinks of the British, one often imagines people drinking tea and eating fish and chips.",
 "But there are many other traditions that British people have maintained for centuries.",
 "Pancake Day is also called Shrove Tuesday, and it is a day people make pancakes.",
 "They hold a pancake race.",
 "Runners wear a traditional apron and scarf and carry a pan with a pancake in it.",
 "They have to flip the pancake as they run.",
 "The first person to reach the finish line with their pancake is the winner.",
 "Christmas is on 25th December but people prepare for it long before the event.",
 "Christmas trees are everywhere.",
 "People decorate the trees and place gifts under them.",
 "They cook traditional foods, wear their best clothes, and have family reunions.",
 "On New Year's Eve, crowds gather at Trafalgar Square or Piccadilly Circus to wait for the start of the new year.",
 "At midnight, there is a huge fireworks celebration over the London Eye, followed by Big Ben ringing in the New Year and people singing Auld Lang Syne."]
R, N = 'bf_emma', 'af_heart'
VOICE = {'v1': (R, S[0] + ' ' + S[1]), 'v2': (R, S[2] + ' ' + S[3]), 'v3': (R, S[4] + ' ' + S[5] + ' ' + S[6]), 'v4': (R, S[7] + ' ' + S[8]),
 'v5': (R, S[9] + ' ' + S[10]), 'v6': (R, S[11]), 'v7': (R, S[12]),
 'n0': (N, "Let's explore popular traditions in Britain!"),
 'n1': (N, "Hold the button to run and flip the pancake!"),
 'n2': (N, "Press the button to decorate the Christmas tree!"),
 'n3': (N, "Where do crowds gather on New Year's Eve? Choose the right place!"),
 'n4': (N, "Not a school garden! Think of famous places in London."),
 'n5': (N, "Happy New Year from London!")}
WORDS = ['maintained for centuries', 'Shrove Tuesday', 'apron', 'flip', 'finish line', 'decorate', 'family reunions', 'crowds gather', 'fireworks celebration', 'ringing in']
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, t, R); rs.append(f)
ws = {}
for w in WORDS: f = f'{d}/w-{w.replace(" ", "_")}.mp3'; make(f, w, N); ws[w] = f
js = "// Tự sinh (tools/gen-brit.py): giọng Kokoro tốc độ 0.9. Bài đọc bf_emma; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/brit/src/voices.js', 'w').write(js)
wj = "// Tự sinh (tools/gen-brit.py): giọng từ đơn af_heart cho phần Luyện tập.\nexport const WORDS = {\n" + ''.join(f"  {json.dumps(w)}: '{data_url(f)}',\n" for w, f in ws.items()) + '};\n'
open('/home/claude/brit/src/words.js', 'w').write(wj)
print(len(vs), len(rs), len(ws), len(js) // 1024, 'KB')
