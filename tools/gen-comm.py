import sys, subprocess, json; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 36 Bright Future Community Fair (lớp 7 · Unit 3 Community service · Reading): bài đọc bf_isabella; câu hướng dẫn af_heart. Tạo luôn words.js.
d = '/home/claude/kokoro/comm'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ['Bright Future school has many community activities for students.',
 'The school believes that a good way for students to develop themselves is through community service.',
 'All students can join any of these different projects:',
 'Tutoring: Upper grade students tutor lower grade students.',
 'Postcard-to-Help: Students make and sell postcards to raise money for local children.',
 'Visit-to-Read: Students visit a nursing home monthly and read books to the elderly.',
 'Garden-to-Give: Students grow vegetables and donate them to local schools.',
 'Paper-Plant-Exchange: Students collect paper and exchange it for plants.',
 'They then look after the plants in their school garden.',
 'Students learn that they can help people and the world around them when they do community service.',
 'They feel useful and proud because they do good things.']
def SAY(t):
    for a, b in [('Postcard-to-Help', 'Postcard to Help'), ('Visit-to-Read', 'Visit to Read'), ('Garden-to-Give', 'Garden to Give'), ('Paper-Plant-Exchange', 'Paper Plant Exchange'),
                 (':', ','), ('...', ',')]:
        t = t.replace(a, b)
    return t
R, N = 'bf_isabella', 'af_heart'
VOICE = {'v1': (R, ' '.join(S[0:2])), 'v2': (R, S[2]), 'v3': (R, S[3]), 'v4': (R, S[4]), 'v5': (R, S[5]), 'v6': (R, S[6]), 'v7': (R, ' '.join(S[7:9])), 'v8': (R, ' '.join(S[9:11])),
 'n0': (N, "Welcome to the Bright Future Community Fair! Let's start the fair!"),
 'n1': (N, "Tutoring. Upper grade students tutor... who? Choose the right answer!"),
 'n2': (N, "Postcard to Help. Students make and sell postcards to raise money for... whom?"),
 'n3': (N, "Visit to Read. Students read books to... whom?"),
 'w1': (N, "Not teachers! Upper grade students tutor lower grade students."),
 'w2': (N, "Not tourists! The money is for local children."),
 'w3': (N, "Not office workers! Students read books to the elderly at a nursing home."),
 'n4': (N, "Great job! Now let's start the green campaign!"),
 'n5': (N, "Hold the button to exchange paper for plants and harvest the vegetables!"),
 'n6': (N, "Well done! The plants grow in the school garden, and the vegetables go to local schools.")}
WORDS = ['community activities', 'develop themselves', 'community service', 'tutor', 'raise money', 'nursing home', 'monthly', 'the elderly', 'donate', 'exchange']
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, SAY(t), v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, SAY(t), R); rs.append(f)
ws = {}
for w in WORDS: f = f'{d}/w-{w.replace(" ", "_")}.mp3'; make(f, SAY(w), N); ws[w] = f
subprocess.run(['python3', '/home/claude/phong-cinematic-reading/tools/voice-boost.py', d], check=True)
js = "// Tự sinh (tools/gen-comm.py): giọng Kokoro tốc độ 0.9. Bài đọc bf_isabella; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/comm/src/voices.js', 'w').write(js)
wj = "// Tự sinh (tools/gen-comm.py): giọng từ đơn af_heart cho phần Luyện tập.\nexport const WORDS = {\n" + ''.join(f"  {json.dumps(w)}: '{data_url(f)}',\n" for w, f in ws.items()) + '};\n'
open('/home/claude/comm/src/words.js', 'w').write(wj)
print(len(vs), len(rs), len(ws), len(js) // 1024, 'KB')
