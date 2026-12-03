import sys, os, json, subprocess; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 26 Singapore Summer Course: người kể "I" bf_isabella; câu hướng dẫn af_heart
d = '/home/claude/kokoro/singapore'; os.makedirs(d, exist_ok=True)
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ["I went to Singapore on my own for a ten-day summer course.",
 "There were about 15 students from China, Malaysia, Cambodia, India, and Iran in the course.",
 "We were all so surprised about the cleanliness and discipline of the country.",
 "On the second day of the course, we had special team-building activities.",
 "We worked in groups of five from different countries to search for a location on a map that the school staff gave us.",
 "The time we spent doing the activity together was really memorable.",
 "We discussed how to find the place.",
 "After four hours of walking, taking the bus and metro as well as getting lost, we arrived at the destination.",
 "Over the remaining days, we attended English lessons.",
 "We worked on projects and culture workshops.",
 "We discussed and shared our own traditions and customs.",
 "During the time here, we also visited the Botanic Gardens, took photos in the orchard garden and explored Chinatown where we bought souvenirs for our parents and friends.",
 "At the weekend, we went to the Discovery Centre.",
 "We were impressed by the attraction and interactive gallery as well as the brilliant learning experiences we had.",
 "After the trip, I felt proud of myself for being able to go without my parents and leaving my comfort zone."]
R, N = 'bf_isabella', 'af_heart'
J = lambda *ix: ' '.join(S[i] for i in ix)
VOICE = {'v1': (R, J(0)), 'v2': (R, J(1, 2)), 'v3': (R, J(3, 4)), 'v4': (R, J(6)), 'v5': (R, J(7)), 'v6': (R, J(5)),
 'v7': (R, J(8, 9, 10)), 'v8': (R, J(11)), 'v9': (R, J(12, 13)), 'v10': (R, J(14)),
 'n1': (N, "Hold the button to find the location on the map!"),
 'n2': (N, "Tap the three cards to unlock the activities!")}
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, t, R); rs.append(f)
js = "// Tự sinh (tools/gen-singapore.py): giọng Kokoro tốc độ 0.9. Người kể bf_isabella; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
os.makedirs('/home/claude/singapore/src', exist_ok=True)
open('/home/claude/singapore/src/voices.js', 'w').write(js)
W = ['on my own', 'cleanliness', 'discipline', 'team-building', 'destination', 'culture workshops', 'souvenirs', 'interactive gallery', 'brilliant', 'comfort zone']
out = {}; os.makedirs('/home/claude/kokoro/words/singapore', exist_ok=True)
for i, w in enumerate(W):
    f = f'/home/claude/kokoro/words/singapore/w{i:02d}.mp3'; make(f, w, 'af_heart'); out[w] = data_url(f)
open('/home/claude/singapore/src/words.js', 'w').write("// Tự sinh (tools/gen-singapore.py): giọng đọc từng từ vựng (Kokoro af_heart) cho phần Luyện tập.\nexport const WORDS = {\n" + ''.join(f"  {json.dumps(k)}: '{v}',\n" for k, v in out.items()) + '};\n')
print(len(vs), len(rs), len(js) // 1024, 'KB')
