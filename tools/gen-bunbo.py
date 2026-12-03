import sys, os, json, subprocess; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 29 Bun bo Hue (blog của Minh): người kể bm_george; câu hướng dẫn af_heart; Bun bo Hue / Hue / bun viết lại cách đọc (viet.py)
d = '/home/claude/kokoro/bunbo'; os.makedirs(d, exist_ok=True)
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ["Bun bo Hue is one of the most popular dishes in Viet Nam.",
 "It comes from Hue - the old capital city of Viet Nam.",
 "Its main ingredients are rice vermicelli (a thin form of rice noodles called bun) and slices of beef.",
 "Nowadays, we can find bun bo Hue nearly everywhere in Viet Nam.",
 "People enjoy it for all kinds of meals during the day and even for a late-night snack.",
 "Bun bo Hue has a special taste - a balance of spicy, salty, and sweet flavours.",
 "To make its broth, people stew beef bones and beef shank with lemongrass, shrimp sauce, sugar, and spicy chili oil.",
 "People often eat bun bo Hue with ox tail, pork knuckle, and a variety of herbs...",
 "It's really delicious!",
 "Tell me about a particular dish where you live!"]
R, N = 'bm_george', 'af_heart'
VOICE = {'v1': (R, S[0] + ' ' + S[1]), 'v2': (R, S[3] + ' ' + S[4]), 'v3': (R, S[5]), 'v4': (R, S[6]), 'v5': (R, S[2]),
 'v6': (R, S[7] + ' ' + S[8]), 'v7': (R, S[9]),
 'n1': (N, "Hold the button to stew the broth!"),
 'n2': (N, "Add the three toppings from Minh's blog!"),
 'n3': (N, "Not in the blog! Read again.")}
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, t, R); rs.append(f)
js = "// Tự sinh (tools/gen-bunbo.py): giọng Kokoro tốc độ 0.9. Người kể bm_george; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/bunbo/src/voices.js', 'w').write(js)
W = ['old capital city', 'main ingredients', 'rice vermicelli', 'late-night snack', 'broth', 'stew', 'beef shank', 'lemongrass', 'pork knuckle', 'herbs']
out = {}; os.makedirs('/home/claude/kokoro/words/bunbo', exist_ok=True)
for i, w in enumerate(W):
    f = f'/home/claude/kokoro/words/bunbo/w{i:02d}.mp3'; make(f, w.replace('late-night', 'late night'), 'af_heart'); out[w] = data_url(f)
open('/home/claude/bunbo/src/words.js', 'w').write("// Tự sinh (tools/gen-bunbo.py): giọng đọc từng từ vựng (Kokoro af_heart) cho phần Luyện tập.\nexport const WORDS = {\n" + ''.join(f"  {json.dumps(k)}: '{v}',\n" for k, v in out.items()) + '};\n')
print(len(vs), len(rs), len(js) // 1024, 'KB')
