import sys, subprocess; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 24 A Longevity Celebration: bài đọc bf_emma; câu hướng dẫn af_heart; Binh An / ao dai viết lại cách đọc
d = '/home/claude/kokoro/longevity'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ["On the fifth day of Tet, Binh An Village holds a longevity celebration for elderly people over 70.",
 "This tradition has continued for centuries in the village.",
 "In the morning, everyone dresses nicely and walks to the village temple.",
 "According to tradition, the elderly wear traditional ao dai.",
 "They sit at the most honourable place.",
 "The village leaders congratulate them.",
 "They offer each elder a \"longevity flag\" and a bunch of flowers.",
 "Then, each family takes photographs with their elders.",
 "At noon, families hold a home party for their elders.",
 "It is customary for the family members to cook for their elders.",
 "The traditional dishes served are five-colour sticky rice, steamed chicken, spring rolls, and deep-fried fish.",
 "The longevity celebration is important to all villagers.",
 "It is an opportunity for them to show their respect to the elders.",
 "It is also a great time for family gatherings."]
R, N = 'bf_emma', 'af_heart'
VOICE = {'v1': (R, S[0]), 'v2': (R, S[1]), 'v3': (R, S[2]), 'v4': (R, S[3] + ' ' + S[4]), 'v5': (R, S[5] + ' ' + S[6]),
 'v6': (R, S[7]), 'v7': (R, S[8]), 'v8': (R, S[9]), 'v9': (R, S[10]), 'v10': (R, S[11]), 'v11': (R, S[12]), 'v12': (R, S[13]),
 'n1': (N, "What do the village leaders give each elder? Choose the right gifts!"),
 'n2': (N, "Not toys and candies! Try again."),
 'n3': (N, "Press the button to take a family photo!"),
 'n4': (N, "Hold the button to cook for the elders!")}
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, t, R); rs.append(f)
js = "// Tự sinh (tools/gen-longevity.py): giọng Kokoro tốc độ 0.9. Bài đọc bf_emma; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/longevity/src/voices.js', 'w').write(js)
print(len(vs), len(rs), len(js) // 1024, 'KB')
