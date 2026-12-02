import sys, json; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
N = 'af_heart'   # người dẫn chuyện (bài không có nhân vật)
VOICE = [
 "Some interesting facts about Vietnamese food!",
 "Viet Nam is the second largest rice exporter in the world. Which rank is it?",
 "Not the first! India is number one.",
 "Correct! Only smaller than India. And people in Viet Nam eat the largest quantity of instant noodles in Asia, even more than people in Japan!",
 "Viet Nam has many kinds of noodles, such as pho, bun, mien, and banh da. Hold to unlock the food treasure!",
 "More than 100 kinds of che, and nearly 200 kinds of cakes, like banh chung and banh gai!",
 "Nem ran is the most popular dish in Viet Nam. It is mostly served at a family gathering or an anniversary party.",
 "Four amazing food records! Let's read the facts.",
]
READ = ["Some interesting facts about Vietnamese food.",
 "Viet Nam is the second largest rice exporter in the world, only smaller than India.",
 "People in Viet Nam eat the largest quantity of instant noodles in Asia.",
 "They even eat more instant noodles than people in Japan, where instant noodles came from.",
 "Viet Nam has many kinds of noodles, such as pho, bun (vermicelli), mien (glass noodles), and banh da (rice noodles).",
 "Nem ran (spring roll) is the most popular dish in Viet Nam.",
 "It isn't usually served as an everyday dish but mostly at a family gathering or an anniversary party.",
 "Viet Nam has a large variety of che (sweet soup) with more than 100 kinds.",
 "Viet Nam has nearly 200 kinds of cakes with various shapes and tastes.",
 "Some of them are not made from butter and flour, like banh chung or banh gai."]
d = '/home/claude/kokoro/facts'; vs, rs = [], []
for i, t in enumerate(VOICE, 1): f = f'{d}/v{i:02d}.mp3'; make(f, t, N); vs.append(f)
for i, t in enumerate(READ, 1): f = f'{d}/r{i:02d}.mp3'; make(f, t.replace(' (', ', ').replace(')', ','), N); rs.append(f)
js = '// Tự sinh: giọng Kokoro af_heart (người dẫn), tốc độ 0.9; tên món Việt viết lại cách đọc (tools/viet.py). mp3 nhúng dạng data URL.\nexport const VOICE = {\n'
js += ''.join(f"  v{i}: '{data_url(f)}',\n" for i, f in enumerate(vs, 1)) + '};\nexport const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/facts/src/voices.js', 'w').write(js)
json.dump({'voice': VOICE, 'read': READ}, open(d + '/lines.json', 'w'), ensure_ascii=False, indent=1)
print(len(vs), len(rs), len(js) // 1024, 'KB')
