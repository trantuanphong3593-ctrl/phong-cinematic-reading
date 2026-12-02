import sys, subprocess; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Người dẫn af_heart đọc bài và lời hướng dẫn
d = '/home/claude/kokoro/rules'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ["To make our neighbourhood a wonderful place to live, everyone should follow some simple rules.",
 "First, it is important to keep the streets clean and tidy.",
 "We must not throw rubbish on the ground because it makes the area dirty and unsafe.",
 "Second, we should respect our neighbours by keeping the noise down, especially at night, so the neighbourhood stays quiet and peaceful.",
 "Third, we should be careful on the road.",
 "Some streets are narrow and busy, so we should drive slowly to keep everyone safe.",
 "Finally, let's be friendly and helpful to our neighbours.",
 "If we follow these rules, our neighbourhood will be a better and more pleasant place to live."]
VOICE = {'v0': S[0], 'v1': S[1], 'v2': S[2], 'v3': S[3], 'v4': S[4] + ' ' + S[5], 'v5': S[6], 'v6': S[7],
 'n1': "Tap the rubbish to put it in the bin!",
 'n2': "It's night. It's too noisy! Turn the noise down!",
 'n3': "Hold the button to drive slowly!",
 'n4': "Now be friendly and helpful to your neighbours!"}
vs = {}
for k, t in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, 'af_heart'); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, t, 'af_heart'); rs.append(f)
js = "// Tự sinh (tools/gen-rules.py): giọng Kokoro af_heart tốc độ 0.9 (người dẫn). mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/rules/src/voices.js', 'w').write(js)
print(len(vs), len(rs), len(js) // 1024, 'KB')
