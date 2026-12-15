import sys, subprocess, json; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 40 Phu Quoc Island (lớp 7 · Revision Unit 1–5): bài đọc bf_emma; câu hướng dẫn af_heart. Tạo luôn words.js.
d = '/home/claude/kokoro/phuquoc'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ['Phu Quoc Island.',
 'Phu Quoc is a large and beautiful island in Vietnam.',
 'It has clear blue waters, sandy beaches, and green forests.',
 'Many people visit to enjoy nature, relax, or have fun.',
 'The island has many nice hotels and resorts where visitors can stay.',
 'Fresh seafood is very popular, and people can try different local dishes.',
 'There are many things to do, like swimming, diving, or resting on the beach.',
 'The weather is warm, and the island has a peaceful feeling.',
 'Visitors can also learn about the local culture and enjoy the friendly atmosphere.',
 'Tips for travellers.',
 'Respect local customs by dressing modestly when visiting temples and villages.',
 'Be cautious of jellyfish during certain seasons and follow safety guidelines at beaches.',
 'Explore night markets for delicious seafood and unique souvenirs.',
 'The tropical climate can be humid, so drink plenty of water while exploring the island.',
 'This island is full of hidden beauty waiting to be discovered.',
 'Plan your trip today with TripXL and experience the best of Phu Quoc!']
def SAY(t):
    for a, b in [('“', ''), ('”', ''), ('’', "'"), ('‘', "'"), (': ', ', '), ('Phu Quoc', 'Foo Kwok'), ('TripXL', 'Trip X L')]:
        t = t.replace(a, b)
    return t
R, N = 'bf_emma', 'af_heart'
VOICE = {'v1': (R, ' '.join(S[1:4])), 'v2': (R, ' '.join(S[6:8])), 'v3': (R, S[5] + ' ' + S[12]), 'v4': (R, S[10]), 'v5': (R, S[11]), 'v6': (R, S[13]), 'v7': (R, ' '.join(S[14:16])),
 'n0': (N, "Welcome to Phu Quoc! Let's plan your trip with TripXL!"),
 'n1': (N, "Hold the button to swim, dive and rest on the beach!"),
 'n2': (N, "Tips for travellers! Visiting temples and villages. What should you do?"),
 'n3': (N, "At the beach in certain seasons. What should you do?"),
 'n4': (N, "The tropical climate is humid. What should you do?"),
 'w1': (N, "Not swimwear! Dress modestly at temples and villages."),
 'w2': (N, "No! Always follow the safety guidelines at beaches."),
 'w3': (N, "No! Drink plenty of water in the humid climate."),
 'n5': (N, "Great! Your Phu Quoc trip is ready. Let's go to the lesson game!")}
WORDS = ['sandy beaches', 'fresh seafood', 'peaceful', 'friendly atmosphere', 'local customs', 'dressing modestly', 'cautious of jellyfish', 'safety guidelines', 'unique souvenirs', 'humid']
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, SAY(t), v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, SAY(t), R); rs.append(f)
ws = {}
for w in WORDS: f = f'{d}/w-{w.replace(" ", "_")}.mp3'; make(f, SAY(w), N); ws[w] = f
subprocess.run(['python3', '/home/claude/phong-cinematic-reading/tools/voice-boost.py', d], check=True)
js = "// Tự sinh (tools/gen-phuquoc.py): giọng Kokoro tốc độ 0.9. Bài đọc bf_emma; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/phuquoc/src/voices.js', 'w').write(js)
wj = "// Tự sinh (tools/gen-phuquoc.py): giọng từ đơn af_heart cho phần Luyện tập.\nexport const WORDS = {\n" + ''.join(f"  {json.dumps(w)}: '{data_url(f)}',\n" for w, f in ws.items()) + '};\n'
open('/home/claude/phuquoc/src/words.js', 'w').write(wj)
print(len(vs), len(rs), len(ws), len(js) // 1024, 'KB')
