import sys, subprocess; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 25 Tom's Da Lat Adventure: Tom am_puck (nhân vật mới), Mi bf_emma (giữ như bài 19); câu hướng dẫn af_heart.
VO = {'Tom': 'am_puck', 'Mi': 'bf_emma', 'N': 'af_heart'}
d = '/home/claude/kokoro/dalat'
import os; os.makedirs(d, exist_ok=True)
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
D = [("Tom", ["Hi, Mi.", "I've been back from Da Lat.", "I have some local specialities for you."]),
 ("Mi", ["Thanks, Tom.", "I guess you and your family had a great time there."]),
 ("Tom", ["Yeah, We visited Langbiang Mountain and Cu Lan Village.", "We saw a gong show in the evening."]),
 ("Mi", ["What did you do on Langbiang Mountain?"]),
 ("Tom", ["We rode a jeep to the top.", "It was a thrilling ride up there.", "Then we took an eco-tour of Langbiang Mountain.", "They said that the area is rich in flora and fauna with more than 150 plant and animal species."]),
 ("Mi", ["Sounds amazing!", "What did you do then?"]),
 ("Tom", ["We took pictures of the magnificent scenery, It was really enjoyable!"]),
 ("Mi", ["Then did you explore Cu Lan Village?"]),
 ("Tom", ["Yes.", "We had a brilliant tour around the village.", "We also rode horses and a jeep along a stream."]),
 ("Mi", ["That must have been exciting, Tom."]),
 ("Tom", ["It definitely was.", "In the evening, we saw an interesting gong show.", "We danced and sang with the locals.", "And we tried grilled pork.", "It was a really memorable evening.", "I'll show you some pictures I took there."]),
 ("Mi", ["Cool!"])]
J = lambda i, a=0, b=None: ' '.join(D[i][1][a:b])
VOICE = {'v1': ('Tom', J(0)), 'v2': ('Mi', J(1)), 'v3': ('Tom', J(2)), 'v4': ('Mi', J(3)), 'v5': ('Tom', J(4, 0, 2)), 'v6': ('Tom', J(4, 2)),
 'v7': ('Mi', J(5)), 'v8': ('Tom', J(6)), 'v9': ('Mi', J(7)), 'v10': ('Tom', J(8)), 'v11': ('Mi', J(9)), 'v12': ('Tom', J(10, 0, 3)),
 'v13': ('Tom', J(10, 3, 5)), 'v14': ('Tom', J(10, 5)), 'v15': ('Mi', J(11)),
 'n1': ('N', "Hold the button to ride the jeep to the top!"),
 'n2': ('N', "Take a photo of the magnificent scenery!"),
 'n3': ('N', "What did Tom do in Cu Lan Village? Choose the right activity!"),
 'n4': ('N', "Not skiing! Read again."),
 'n5': ('N', "Press the button to join the gong show!")}
vs = {}
for k, (who, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, VO[who]); vs[k] = f
rs, n = [], 0
for who, ss in D:
    for t in ss:
        f = f'{d}/r{n:02d}.mp3'; make(f, t, VO[who]); rs.append(f); n += 1
js = "// Tự sinh (tools/gen-dalat.py): giọng Kokoro tốc độ 0.9. Tom am_puck, Mi bf_emma; câu hướng dẫn af_heart. Da Lat / Langbiang / Cu Lan viết lại cách đọc.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
os.makedirs('/home/claude/dalat/src', exist_ok=True)
open('/home/claude/dalat/src/voices.js', 'w').write(js)
W = ['local specialities', 'gong show', 'thrilling ride', 'eco-tour', 'flora and fauna', 'species', 'magnificent scenery', 'brilliant tour', 'grilled pork', 'memorable']
import json; out = {}
os.makedirs('/home/claude/kokoro/words/dalat', exist_ok=True)
for i, w in enumerate(W):
    f = f'/home/claude/kokoro/words/dalat/w{i:02d}.mp3'; make(f, w, 'af_heart'); out[w] = data_url(f)
open('/home/claude/dalat/src/words.js', 'w').write("// Tự sinh (tools/gen-dalat.py): giọng đọc từng từ vựng (Kokoro af_heart) cho phần Luyện tập.\nexport const WORDS = {\n" + ''.join(f"  {json.dumps(k)}: '{v}',\n" for k, v in out.items()) + '};\n')
print(len(vs), len(rs), n, len(js) // 1024, 'KB')
