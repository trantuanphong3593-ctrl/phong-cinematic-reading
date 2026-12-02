import sys, subprocess; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài đọc về nước Anh → giọng Anh-Anh bf_isabella đọc bài; câu hướng dẫn af_heart
d = '/home/claude/kokoro/fish'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ["England is a country that is part of the United Kingdom, located on the island of Great Britain.",
 "Its capital is London, one of the world's leading financial and cultural centers.",
 "England is known for its diverse landscapes, from rolling hills in the countryside to bustling urban areas.",
 "English cuisine has evolved over the centuries, fish and chips is a classic English takeaway dish.",
 "Tea, scones, and puddings are also well-known.",
 "England's traditions have been around for hundreds, even thousands of years.",
 "English cuisine is among the deep-rooted traditions that English people are proud to keep alive.",
 "Typical English cuisine has developed over many centuries, and people say that fish and chips is the most English dish of all.",
 "It is believed that fish and chips appeared in England in the 19th century.",
 "The earliest fish and chip shop opened in London during the 1860s.",
 "Since then people have considered fish and chips to be England's national dish, and it is now a common takeaway in the United Kingdom.",
 "The basic ingredients of the dish are fried fish served with chips.",
 "People in different places may add peas, vinegar, lemon, or ketchup.",
 "Fish and chips is served hot as the main dish in England.",
 "Although there is oil and carbohydrates in fish and chips, it is healthier than other takeaway dishes.",
 "Now there are fish and chip shops in many countries, and it is becoming more and more popular in other countries too.",
 "Preserving and promoting fish and chips is the way English people keep themselves associated with the past."]
R = 'bf_isabella'
VOICE = {'v1': (R, S[1]), 'v2': (R, S[2]), 'v3': (R, S[4]), 'v4': (R, S[8]), 'v5': (R, S[9]), 'v6': (R, S[10]),
 'v7': (R, S[11] + ' ' + S[13]), 'v8': (R, S[12]), 'v9': (R, S[14]), 'v10': (R, S[16]),
 'n1': ('af_heart', "When did the earliest fish and chip shop open in London? Choose the right time!"),
 'n2': ('af_heart', "Too late! Think of the nineteenth century."),
 'n3': ('af_heart', "Hold the button to fry the fish and chips and serve them hot!"),
 'n4': ('af_heart', "Now choose at least two toppings!")}
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, t, R); rs.append(f)
js = "// Tự sinh (tools/gen-fish.py): giọng Kokoro tốc độ 0.9. Bài đọc bf_isabella (Anh-Anh); câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/fish/src/voices.js', 'w').write(js)
print(len(vs), len(rs), len(js) // 1024, 'KB')
