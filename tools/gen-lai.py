import sys, subprocess, os, json; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 30 Lai's Village in Tuyen Quang (lớp 8 · Unit 4 Getting Started): Tom am_puck (giữ như bài 25), Lai bm_fable (bạn nam, giáo viên xác nhận 4/12); câu hướng dẫn af_heart.
# Tuyen Quang / Tay / Kinh / dan tinh / Lai viết lại cách đọc trong viet.py (RESPELL).
VO = {'Tom': 'am_puck', 'Lai': 'bm_fable', 'N': 'af_heart'}
d = '/home/claude/kokoro/lai'
os.makedirs(d, exist_ok=True)
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
D = [("Tom", ["Hi, I'm Tom.", "You look new here."]),
 ("Lai", ["I am.", "I'm Lai from Tuyen Quang."]),
 ("Tom", ["Oh, I've heard about beautiful Tuyen Quang.", "Do you live in the mountains?"]),
 ("Lai", ["Yes, I do.", "I'm from the Tay ethnic group.", "We are the second largest ethnic group in Viet Nam, only after the Kinh."]),
 ("Tom", ["Oh ... I once saw a bamboo house on high posts in a travel brochure.", "Do you live in a home like that?"]),
 ("Lai", ['Yes, we call it a "stilt house".', "Our house overlooks terraced fields."]),
 ("Tom", ["Awesome.", "What is life in your village like?"]),
 ("Lai", ["It's peaceful.", "There are 16 houses in my village.", "We live very close to nature."]),
 ("Tom", ["I love it.", "Can you tell me something about your culture?"]),
 ("Lai", ["Certainly.", "We have our own culture.", "You can see it in our folk dances, musical instruments like the dan tinh, and our special five-colour sticky rice."]),
 ("Tom", ["It sounds interesting.", "I hope to visit Tuyen Quang one day."])]
J = lambda i, a=0, b=None: ' '.join(D[i][1][a:b])
VOICE = {
 'v1': ('Lai', "I'm Lai from Tuyen Quang. I'm from the Tay ethnic group. We are the second largest ethnic group in Viet Nam, only after the Kinh."),
 'v2': ('Tom', J(4)),
 'v3': ('Lai', J(5)),
 'v4': ('Lai', J(7)),
 'v5': ('Tom', "Can you tell me something about your culture?"),
 'v6': ('Lai', "Certainly. We have our own culture."),
 'v7': ('Lai', "You can see it in our folk dances,"),
 'v8': ('Lai', "musical instruments like the dan tinh,"),
 'v9': ('Lai', "and our special five-colour sticky rice."),
 'v10': ('Tom', J(10)),
 'n1': ('N', "What do we call a bamboo house on high posts? Choose the right name!"),
 'n2': ('N', "Not an apartment! Try again."),
 'n3': ('N', "Press the button to explore the village!"),
 'n4': ('N', "Hold the button to play the dan tinh!")}
vs = {}
for k, (who, t) in VOICE.items():
    f = f'{d}/{k}.mp3'; make(f, t, VO[who]); vs[k] = f
rs, n = [], 0
for who, ss in D:
    for t in ss:
        f = f'{d}/r{n:02d}.mp3'; make(f, t, VO[who]); rs.append(f); n += 1
js = "// Tự sinh (tools/gen-lai.py): giọng Kokoro tốc độ 0.9. Tom am_puck, Lai bm_fable; câu hướng dẫn af_heart. Tuyen Quang / Tay / Kinh / dan tinh / Lai viết lại cách đọc.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
os.makedirs('/home/claude/lai/src', exist_ok=True)
open('/home/claude/lai/src/voices.js', 'w').write(js)
W = ['ethnic group', 'travel brochure', 'high posts', 'stilt house', 'overlooks', 'terraced fields', 'peaceful', 'close to nature', 'folk dances', 'musical instruments']
out = {}
os.makedirs('/home/claude/kokoro/words/lai', exist_ok=True)
for i, w in enumerate(W):
    f = f'/home/claude/kokoro/words/lai/w{i:02d}.mp3'; make(f, w, 'af_heart'); out[w] = data_url(f)
open('/home/claude/lai/src/words.js', 'w').write("// Tự sinh (tools/gen-lai.py): giọng đọc từng từ vựng (Kokoro af_heart) cho phần Luyện tập.\nexport const WORDS = {\n" + ''.join(f"  {json.dumps(k)}: '{v}',\n" for k, v in out.items()) + '};\n')
print(len(vs), len(rs), n, len(js) // 1024, 'KB')
