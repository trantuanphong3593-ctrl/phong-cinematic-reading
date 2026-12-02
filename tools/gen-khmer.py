import sys, subprocess; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 23 The Khmer: bài đọc bf_emma; câu hướng dẫn af_heart; Soc Trang / Tra Vinh / Can Tho viết lại cách đọc
d = '/home/claude/kokoro/khmer'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ["There are about 1.3 million Khmer people living in the southern provinces of Soc Trang, Tra Vinh, and Can Tho.",
 "They earn a living by farming, fishing and producing handicraft products.",
 "The Khmer live harmoniously with other ethnic groups in the Mekong Delta, while keeping their unique culture and lifestyle.",
 "The Khmer are Buddhists.",
 "There is a temple in every village.",
 "The temples are not only places for the Khmer to practise their religion.",
 "They are the village schools too.",
 "At the age of 12, Khmer boys come to live and study in a temple for several years before they become adults.",
 "There, they learn about Buddhism, and to read and write the Khmer language.",
 "They also learn how to behave towards their grandparents, parents, teachers, old people, and others in their community.",
 "They learn basic knowledge of their traditional culture - folk tales, songs, and dances."]
R, N = 'bf_emma', 'af_heart'
VOICE = {'v1': (R, S[0]), 'v2': (R, S[2]), 'v3': (R, S[1]), 'v4': (R, S[3] + ' ' + S[4]), 'v5': (R, S[5] + ' ' + S[6]), 'v6': (R, S[7]),
 'v7': (R, S[8]), 'v8': (R, S[9]), 'v9': (R, S[10]),
 'n1': (N, "How do the Khmer earn a living? Tap all three jobs!"),
 'n2': (N, "Hold the button to study at the temple!"),
 'n3': (N, "Welcome to the culture of the Khmer people!")}
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, t, R); rs.append(f)
js = "// Tự sinh (tools/gen-khmer.py): giọng Kokoro tốc độ 0.9. Bài đọc bf_emma; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/khmer/src/voices.js', 'w').write(js)
print(len(vs), len(rs), len(js) // 1024, 'KB')
