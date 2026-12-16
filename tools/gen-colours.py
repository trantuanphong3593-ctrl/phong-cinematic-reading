import sys, subprocess, json; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 41 Cozy Room Colours (lớp 6 · Revision Unit 1–5): bài đọc bf_isabella; câu hướng dẫn af_heart. Tạo luôn words.js.
d = '/home/claude/kokoro/colours'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ['Colours for a comfortable home.',
 'The colours you paint the rooms in your house can make you more comfortable.',
 'The following colours can help you to eat, sleep, study and relax in your own home.',
 'The dining room.',
 'The colour orange can make you feel hungrier at mealtime.',
 'It also encourages more interesting talk between family members.',
 'The bedroom.',
 'The perfect colour for your bedroom is blue.',
 'It is a very relaxing colour, and can make you feel happier and more positive when you wake up in the morning.',
 'The study.',
 'Yellow is a good colour for this room: it makes you feel happier and helps you to think.',
 'It also makes dark spaces a little brighter.',
 'The living room.',
 'The perfect colour for your living room is pink.',
 'Don’t use such colours as red, purple, and black because they don’t help you to relax.']
def SAY(t):
    for a, b in [('“', ''), ('”', ''), ('’', "'"), ('‘', "'"), (': ', ', ')]:
        t = t.replace(a, b)
    return t
R, N = 'bf_isabella', 'af_heart'
VOICE = {'v1': (R, ' '.join(S[1:3])), 'v2': (R, ' '.join(S[4:6])), 'v3': (R, ' '.join(S[7:9])), 'v4': (R, ' '.join(S[10:12])), 'v5': (R, ' '.join(S[13:15])),
 'n0': (N, "Let's design cozy rooms! Pick up your paintbrush!"),
 'n1': (N, "The dining room. Which colour makes you feel hungrier at mealtime?"),
 'w1': (N, "Not black! Orange makes you feel hungrier at mealtime."),
 'n2': (N, "The bedroom. Which colour is perfect for relaxing?"),
 'w2': (N, "Not red! Blue is a very relaxing colour."),
 'n3': (N, "The study is too dark. Hold the button to paint it yellow!"),
 'n4': (N, "The living room. Which colour helps you to relax?"),
 'w3': (N, "Avoid red, purple and black! They don't help you to relax."),
 'n5': (N, "Great! Four rooms, four perfect colours. Let's go to the lesson game!")}
WORDS = ['comfortable', 'mealtime', 'encourages', 'relaxing', 'positive', 'wake up', 'study', 'dark spaces', 'brighter', 'relax']
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, SAY(t), v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, SAY(t), R); rs.append(f)
ws = {}
for w in WORDS: f = f'{d}/w-{w.replace(" ", "_")}.mp3'; make(f, SAY(w), N); ws[w] = f
subprocess.run(['python3', '/home/claude/phong-cinematic-reading/tools/voice-boost.py', d], check=True)
js = "// Tự sinh (tools/gen-colours.py): giọng Kokoro tốc độ 0.9. Bài đọc bf_isabella; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/colours/src/voices.js', 'w').write(js)
wj = "// Tự sinh (tools/gen-colours.py): giọng từ đơn af_heart cho phần Luyện tập.\nexport const WORDS = {\n" + ''.join(f"  {json.dumps(w)}: '{data_url(f)}',\n" for w, f in ws.items()) + '};\n'
open('/home/claude/colours/src/words.js', 'w').write(wj)
print(len(vs), len(rs), len(ws), len(js) // 1024, 'KB')
