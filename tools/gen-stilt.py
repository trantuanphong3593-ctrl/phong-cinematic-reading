import sys, subprocess; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 22 Stilt houses: bài đọc bf_isabella; câu hướng dẫn af_heart; Tay / Nung / Ede viết lại cách đọc
d = '/home/claude/kokoro/stilt'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ["Stilt houses are popular among different ethnic minority groups, from the Thai in the Northern Highlands to the Khmer in the Mekong Delta.",
 "The houses come in different sizes and styles, and show the traditional culture of their owners.",
 "Stilt houses are made from natural materials like wood, bamboo, and leaves.",
 "They stand on strong posts, about two or three metres above the ground.",
 "This allows them to keep people safe from wild animals.",
 "People climb a seven- or nine-step staircase to enter the house.",
 "The most important place in the house is the kitchen.",
 "It has an open fire in the middle of the house.",
 "It is the place for family gatherings and receiving guests.",
 "The stilt houses of the Tay and Nung usually overlook a field.",
 "The stilt houses of the Thai, however, face mountains or a forest.",
 "The Bahnar and Ede have a communal house (called a Rong house) as the heart of their village.",
 "These communal houses are the largest and tallest ones in the village."]
R, N = 'bf_isabella', 'af_heart'
VOICE = {'v1': (R, S[0]), 'v2': (R, S[1]), 'v3': (R, S[2]), 'v4': (R, S[3] + ' ' + S[4]), 'v5': (R, S[5]), 'v6': (R, S[6]),
 'v7': (R, S[7] + ' ' + S[8]), 'v8': (R, S[9]), 'v9': (R, S[10]), 'v10': (R, S[11]), 'v11': (R, S[12]),
 'n1': (N, "What are stilt houses made from? Choose the right materials!"),
 'n2': (N, "No! Stilt houses are made from natural materials."),
 'n3': (N, "Hold the button to climb the staircase!"),
 'n4': (N, "What do the stilt houses of the Tay and Nung usually overlook? Choose the right answer!"),
 'n5': (N, "Not the ocean! Try again."),
 'n6': (N, "Press the button to unlock the Rong house!")}
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, t, R); rs.append(f)
js = "// Tự sinh (tools/gen-stilt.py): giọng Kokoro tốc độ 0.9. Bài đọc bf_isabella; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/stilt/src/voices.js', 'w').write(js)
print(len(vs), len(rs), len(js) // 1024, 'KB')
