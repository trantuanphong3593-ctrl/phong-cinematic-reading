import sys, subprocess, json; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 37 Something Old, Something New (lớp 8 · Unit 5 · Reading): bài đọc bf_emma; câu hướng dẫn af_heart. Tạo luôn words.js.
d = '/home/claude/kokoro/old'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ['Something old, something new.',
 'In America, most brides follow an old saying from England about what to wear or carry on the wedding day: “Something old, something new, something borrowed, something blue.”',
 'A bride wears something old to remember her family and the past.',
 'Some brides wear their mother’s wedding dress or her jewellery.',
 'Something new brings good luck and hope for a happy future with her husband.',
 'It may be the dress, but often it is a pair of new shoes.',
 'Something borrowed, such as a friend’s scarf or ring, shows that the bride has friends and family who want to help her.',
 'Something blue is a sign of trust between the couple.',
 'Today, some brides paint their nails light blue to follow this tradition.']
def SAY(t):
    for a, b in [('“', ''), ('”', ''), ('’', "'"), (': ', ', ')]:
        t = t.replace(a, b)
    return t
R, N = 'bf_emma', 'af_heart'
VOICE = {'v1': (R, S[1]), 'v2': (R, ' '.join(S[2:4])), 'v3': (R, ' '.join(S[4:6])), 'v4': (R, S[6]), 'v5': (R, ' '.join(S[7:9])),
 'n0': (N, "It's the wedding morning! Let's prepare the bride!"),
 'n1': (N, "Why does a bride wear something old?"),
 'w1': (N, "Not to show off! Something old helps her remember her family and the past."),
 'n2': (N, "What is often the something new?"),
 'w2': (N, "An old hat is not new! It is often a pair of new shoes."),
 'n3': (N, "Which one is something borrowed?"),
 'w3': (N, "No! Something borrowed comes from a friend, like a friend's scarf or ring."),
 'n4': (N, "Hold the button to paint the bride's nails light blue!"),
 'n5': (N, "Now the bride has all four lucky things! Let's watch the song I Do!")}
WORDS = ['brides', 'old saying', 'carry', 'jewellery', 'good luck', 'happy future', 'borrowed', 'scarf', 'sign of trust', 'couple']
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, SAY(t), v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, SAY(t), R); rs.append(f)
ws = {}
for w in WORDS: f = f'{d}/w-{w.replace(" ", "_")}.mp3'; make(f, SAY(w), N); ws[w] = f
subprocess.run(['python3', '/home/claude/phong-cinematic-reading/tools/voice-boost.py', d], check=True)
js = "// Tự sinh (tools/gen-old.py): giọng Kokoro tốc độ 0.9. Bài đọc bf_emma; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/old/src/voices.js', 'w').write(js)
wj = "// Tự sinh (tools/gen-old.py): giọng từ đơn af_heart cho phần Luyện tập.\nexport const WORDS = {\n" + ''.join(f"  {json.dumps(w)}: '{data_url(f)}',\n" for w, f in ws.items()) + '};\n'
open('/home/claude/old/src/words.js', 'w').write(wj)
print(len(vs), len(rs), len(ws), len(js) // 1024, 'KB')
