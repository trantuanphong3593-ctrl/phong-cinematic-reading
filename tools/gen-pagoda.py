import sys, os, json, subprocess; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 27 The One Pillar Pagoda: người kể bm_george; câu hướng dẫn af_heart; Ly Thai Tong / Ly Dynasty / Thang Long / Ho Chi Minh / Ha Noi viết lại cách đọc
d = '/home/claude/kokoro/pagoda'; os.makedirs(d, exist_ok=True)
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ["The One Pillar Pagoda is a historic Buddhist temple in Ha Noi.",
 "The unique pagoda is located in the western part of the city, near Ho Chi Minh's Mausoleum.",
 "Legend has it that Emperor Ly Thai Tong of the Ly Dynasty, who had no children, used to go to pagodas to pray to Buddha for a son.",
 "One night, he dreamt that he met a man, who was sitting on a great lotus flower in a square-shaped pond on the western side of Thang Long Citadel.",
 "This man gave the King a baby boy.",
 "Months later, when the Queen gave birth to a boy, the Emperor ordered the construction of a pagoda supported by only one pillar to look like the lotus seat in his dream.",
 "According to a theory, the pagoda was built in a style of a lotus emerging out of the water."]
R, N = 'bm_george', 'af_heart'
VOICE = {'v1': (R, S[0] + ' ' + S[1]), 'v2': (R, S[2]), 'v3': (R, S[3]), 'v4': (R, S[4]), 'v5': (R, S[5]), 'v6': (R, S[6]),
 'n1': (N, "What did the King see in his dream? Choose the right picture!"),
 'n2': (N, "Not a golden bridge! Read again."),
 'n3': (N, "Hold the button to build the pagoda!")}
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, t, R); rs.append(f)
js = "// Tự sinh (tools/gen-pagoda.py): giọng Kokoro tốc độ 0.9. Người kể bm_george; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
os.makedirs('/home/claude/pagoda/src', exist_ok=True)
open('/home/claude/pagoda/src/voices.js', 'w').write(js)
W = ['historic', 'buddhist temple', 'unique', 'legend has it', 'dynasty', 'pray', 'square-shaped pond', 'construction', 'supported by', 'emerging out of']
out = {}; os.makedirs('/home/claude/kokoro/words/pagoda', exist_ok=True)
for i, w in enumerate(W):
    f = f'/home/claude/kokoro/words/pagoda/w{i:02d}.mp3'; make(f, w, 'af_heart'); out[w] = data_url(f)
open('/home/claude/pagoda/src/words.js', 'w').write("// Tự sinh (tools/gen-pagoda.py): giọng đọc từng từ vựng (Kokoro af_heart) cho phần Luyện tập.\nexport const WORDS = {\n" + ''.join(f"  {json.dumps(k)}: '{v}',\n" for k, v in out.items()) + '};\n')
print(len(vs), len(rs), len(js) // 1024, 'KB')
