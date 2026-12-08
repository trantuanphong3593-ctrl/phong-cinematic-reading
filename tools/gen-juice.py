import sys, subprocess, json; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 35 Jungle Juice Bar · Green Blast (lớp 7 · Unit 5 · Reading, Workbook): tờ rơi đọc bằng bm_george; câu hướng dẫn af_heart.
# Giá tiền, giờ, "Le Loi", "100%" viết lại cách đọc (SAY). Tạo luôn words.js.
d = '/home/claude/kokoro/juice'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ["JUNGLE JUICE BAR",
 "Taste the summer with the GREEN BLAST!",
 "Are you tired of the summer heat?",
 "Do you need energy for your exams?",
 "Try the Green Blast!",
 "It is healthy, delicious, and 100% natural.",
 "What is it made from?",
 "We have mixed fresh spinach, green apples, lime juice, and a hint of mint.",
 "No sugar added!",
 "Sweetened with natural honey.",
 "Special Offer!",
 "Regular Price: 35,000 VND",
 "Student Price: 25,000 VND (Show your student ID card!)",
 "Buy 2, get 1 free on Saturday mornings (8:00 a.m. – 11:00 a.m.).",
 "Visit us: 10 Le Loi Street (opposite the City Cinema).",
 "Open daily: 7:00 a.m. – 9:00 p.m.",
 "Come and feel the freshness!"]
def SAY(t):
    for a, b in [('JUNGLE JUICE BAR', 'Jungle Juice Bar'), ('GREEN BLAST', 'Green Blast'), ('35,000 VND', 'thirty-five thousand dong'), ('25,000 VND', 'twenty-five thousand dong'),
                 ('(8:00 a.m. – 11:00 a.m.)', 'from eight a.m. to eleven a.m.'), ('7:00 a.m. – 9:00 p.m.', 'seven a.m. to nine p.m.'), ('Buy 2, get 1 free', 'Buy two, get one free'),
                 ('10 Le Loi Street', 'ten Leh Loy Street'), ('100%', 'one hundred percent'), ('ID', 'I.D.'), ('(', ''), (')', ''), (': ', ', ')]:
        t = t.replace(a, b)
    return t
R, N = 'bm_george', 'af_heart'
VOICE = {'v1': (R, ' '.join(S[1:6])), 'v2': (R, ' '.join(S[6:10])), 'v3': (R, ' '.join(S[10:13])), 'v4': (R, S[13]), 'v5': (R, ' '.join(S[14:17])),
 'n0': (N, "Welcome to Jungle Juice Bar! Let's open the juice bar!"),
 'n1': (N, "What makes the Green Blast sweet? Choose the right answer!"),
 'n2': (N, "Not white sugar! The Green Blast has no sugar added."),
 'n3': (N, "Hold the button to blend the Green Blast!"),
 'n4': (N, "You have a student ID card. Which price do you pay?"),
 'n5': (N, "That is the regular price. Show your student ID card!"),
 'n6': (N, "Great! You get the student price. Here is the special offer!"),
 'n7': (N, "Come and feel the freshness at Jungle Juice Bar!")}
WORDS = ['summer heat', 'energy', '100% natural', 'spinach', 'lime juice', 'a hint of mint', 'sweetened', 'regular price', 'opposite', 'freshness']
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, SAY(t), v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, SAY(t), R); rs.append(f)
ws = {}
for w in WORDS: f = f'{d}/w-{w.replace(" ", "_")}.mp3'; make(f, SAY(w), N); ws[w] = f
js = "// Tự sinh (tools/gen-juice.py): giọng Kokoro tốc độ 0.9. Tờ rơi bm_george; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/juice/src/voices.js', 'w').write(js)
wj = "// Tự sinh (tools/gen-juice.py): giọng từ đơn af_heart cho phần Luyện tập.\nexport const WORDS = {\n" + ''.join(f"  {json.dumps(w)}: '{data_url(f)}',\n" for w, f in ws.items()) + '};\n'
open('/home/claude/juice/src/words.js', 'w').write(wj)
print(len(vs), len(rs), len(ws), len(js) // 1024, 'KB')
