import sys, subprocess; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Người dẫn af_heart đọc bài + lời hướng dẫn; số và tên Churún Merú viết lại cách đọc trong tools/viet.py
d = '/home/claude/kokoro/angel'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ["Angel Falls is the highest waterfall in the world.", "It is in the lonely jungles of Venezuela.", "The best way to get to the Falls is by air.",
 "From the top to the bottom, the waterfall is 3,212 feet, over 1,000 feet higher than any other falls in the world.",
 "It looks like a silver thread hanging from the clouds.", "Visitors can see the spectacular scenery of the Falls.",
 "The water drops straight down the cliff and tumbles and foams over the lower canyon wall.", "The fine spray catches the light and sparkles in the sun.",
 "The Falls were named after Jimmie Angel.", "He was a pilot and he discovered the falls in 1937.",
 "However, the local people already knew it and called it the Churún Merú."]
VOICE = {'v0': S[0] + ' ' + S[1], 'v1': S[2], 'v2': S[3] + ' ' + S[4], 'v3': S[5] + ' ' + S[6] + ' ' + S[7], 'v4': S[8] + ' ' + S[9], 'v5': S[10],
 'n1': "What is the best way to get to the Falls? Choose one!",
 'n2': "There are no trains in the lonely jungles! Try again.",
 'n3': "Hold the button to measure the waterfall!",
 'n4': "Who gave the Falls their names? Unlock the two history cards!",
 'n5': "Angel Falls: the highest waterfall in the world!"}
vs = {}
for k, t in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, 'af_heart'); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, t, 'af_heart'); rs.append(f)
js = "// Tự sinh (tools/gen-angel.py): giọng Kokoro af_heart tốc độ 0.9 (người dẫn). mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/angel/src/voices.js', 'w').write(js)
print(len(vs), len(rs), len(js) // 1024, 'KB')
