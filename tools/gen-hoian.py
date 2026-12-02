import sys, json, subprocess; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
VO = {'Phong': 'bm_george', 'Nick': 'bm_fable', 'Khang': 'am_puck', 'Girl': 'bf_emma'}
d = '/home/claude/kokoro/hoian'
def say(path, who, text):
    names = [w.strip() for w in who.replace('&', ',').split(',')]
    if len(names) == 1: make(path, text, VO[names[0]]); return
    parts = []
    for i, n in enumerate(names):
        f = f'{d}/tmp{i}.mp3'; make(f, text, VO[n]); parts.append(f)
    cmd = ['ffmpeg', '-y', '-loglevel', 'error']
    for f in parts: cmd += ['-i', f]
    cmd += ['-filter_complex', f'amix=inputs={len(parts)}:duration=longest:normalize=0,volume=0.8', '-ac', '1', '-b:a', '48k', path]
    subprocess.run(cmd, check=True)
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
VOICE = {  # khoá: (người nói, câu)
 'v1': ('Phong', "Wow! We're in Hoi An. I'm so excited."),
 'v2': ('Nick', "Me too. It's so beautiful. Where shall we go first?"),
 'v3': ('Khang', "Let's go to Chua Cau."),
 'v4': ('Phong', "Well, but Tan Ky House is nearer. Shall we go there first?"),
 'v5': ('Nick & Khang', "OK, sure."),
 'v6': ('Phong', "First, cross the road, and then turn left."),
 'v7': ('Nick', "Fine, let's go."),
 'v8': ('Phong', "Wait."),
 'v9': ('Khang', "What's up, Phong?"),
 'v10': ('Phong', "I think we're lost."),
 'v11': ('Nick', "Look, there's a girl. Let's ask her."),
 'v12': ('Phong', "Excuse me? Can you tell us the way to Tan Ky House?"),
 'v13': ('Girl', "Sure. Go straight. Take the second turning on the left, and then turn right."),
 'g1': ('Girl', "Go straight."),
 'g2': ('Girl', "Take the second turning on the left,"),
 'g3': ('Girl', "and then turn right."),
 'v14': ('Phong, Nick & Khang', "Thank you."),
}
D = [("Phong", ["Wow!", "We're in Hoi An.", "I'm so excited."]),
 ("Nick", ["Me too.", "It's so beautiful.", "Where shall we go first?"]),
 ("Khang", ["Let's go to Chua Cau."]),
 ("Phong", ["Well, but Tan Ky House is nearer.", "Shall we go there first?"]),
 ("Nick & Khang", ["OK, sure."]),
 ("Phong", ["First, cross the road, and then turn left."]),
 ("Nick", ["Fine, let's go."]),
 ("Phong", ["Wait."]),
 ("Khang", ["What's up, Phong?"]),
 ("Phong", ["I think we're lost."]),
 ("Nick", ["Look, there's a girl.", "Let's ask her."]),
 ("Phong", ["Excuse me?", "Can you tell us the way to Tan Ky House?"]),
 ("Girl", ["Sure.", "Go straight.", "Take the second turning on the left, and then turn right."]),
 ("Phong, Nick & Khang", ["Thank you."])]
vs = {}
for k, (who, t) in VOICE.items(): f = f'{d}/{k}.mp3'; say(f, who, t); vs[k] = f
rs, n = [], 0
for who, ss in D:
    for t in ss:
        f = f'{d}/r{n:02d}.mp3'; say(f, who, t); rs.append(f); n += 1
js = "// Tự sinh (tools/gen-hoian.py): giọng Kokoro tốc độ 0.9. Phong bm_george, Nick bm_fable, Khang am_puck, Girl bf_emma; câu nói chung = trộn giọng. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/hoian/src/voices.js', 'w').write(js)
json.dump({'voice': VOICE, 'dialogue': D, 'voices': VO}, open(d + '/lines.json', 'w'), ensure_ascii=False, indent=1)
print(len(vs), len(rs), len(js) // 1024, 'KB')
