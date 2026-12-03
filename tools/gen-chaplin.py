import sys, os, json, subprocess; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 28 Charlie Chaplin: người kể bm_fable; câu hướng dẫn af_heart; năm 1889/1908/1910/1914/1972/1977 viết lại cách đọc (viet.py)
d = '/home/claude/kokoro/chaplin'; os.makedirs(d, exist_ok=True)
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ["Charlie Chaplin was an English actor, director, producer, and composer.",
 "He is known as the greatest comic artist of the screen and one of the most important figures in motion-picture history.",
 "Chaplin was born in London in 1889.",
 "He learned to perform onstage and became a professional entertainer at eight as a clog dancer.",
 "In 1908 he joined the Fred Karno Pantomime Troupe and quickly became well-known.",
 "In 1910 he began to perform pantomime in the United States.",
 "He first appeared on screen in 1914.",
 "He created his world-famous character, the Tramp, and he played this classic role in more than 70 films during his career.",
 "He also composed background music for most of his films.",
 'In 1972 Chaplin received an Honorary Academy Award for "making motion pictures the art form of this century".',
 "Chaplin died in 1977 at his home in Switzerland."]
R, N = 'bm_fable', 'af_heart'
VOICE = {'v1': (R, S[0] + ' ' + S[1]), 'v2': (R, S[2] + ' ' + S[3]), 'v3': (R, S[4] + ' ' + S[5]), 'v4': (R, S[6]),
 'v5': (R, S[7] + ' ' + S[8]), 'v6': (R, S[9] + ' ' + S[10]),
 'n1': (N, "Unlock Chaplin's early career in the right order!"),
 'n2': (N, "Wrong order! Follow the timeline from the beginning."),
 'n3': (N, "Hold the button to crank the camera!")}
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, t, R); rs.append(f)
js = "// Tự sinh (tools/gen-chaplin.py): giọng Kokoro tốc độ 0.9. Người kể bm_fable; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/chaplin/src/voices.js', 'w').write(js)
W = ['composer', 'comic artist', 'motion-picture', 'onstage', 'professional entertainer', 'clog dancer', 'pantomime', 'classic role', 'background music', 'honorary academy award']
out = {}; os.makedirs('/home/claude/kokoro/words/chaplin', exist_ok=True)
for i, w in enumerate(W):
    f = f'/home/claude/kokoro/words/chaplin/w{i:02d}.mp3'; make(f, w.replace('motion-picture', 'motion picture'), 'af_heart'); out[w] = data_url(f)
open('/home/claude/chaplin/src/words.js', 'w').write("// Tự sinh (tools/gen-chaplin.py): giọng đọc từng từ vựng (Kokoro af_heart) cho phần Luyện tập.\nexport const WORDS = {\n" + ''.join(f"  {json.dumps(k)}: '{v}',\n" for k, v in out.items()) + '};\n')
print(len(vs), len(rs), len(js) // 1024, 'KB')
