import sys, subprocess; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
VO = {'Teacher': 'af_heart', 'Mi': 'bf_emma', 'Nam': 'bm_george', 'Lan': 'bf_isabella', 'N': 'af_heart'}
d = '/home/claude/kokoro/heritage'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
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
D = [("Teacher", ["Now let's look at what you've done on your projects.", "Group one first, please."]),
 ("Mi", ["OK.", "This is Angkor Wat in Cambodia.", "It's a temple complex, the largest religious monument in the world."]),
 ("Teacher", ["Fantastic!", "When did people build it?"]),
 ("Mi", ["They built it in the 12th century.", "It's a World Heritage Site.", "Millions of visitors go there every year."]),
 ("Teacher", ["Thank you.", "I wish I could go there one day too.", "And now group two, please."]),
 ("Nam", ["Our project is about Dinh Bang Communal House in Bac Ninh Province - a national historic site.", "People were building it for 36 years, and it's about 300 years old!"]),
 ("Teacher", ["Great!", "It's quite magnificent!", "Now group three, please."]),
 ("Lan", ["Well, this is Windsor Castle in England.", "It was built about a thousand years ago.", "It's been the home for about 40 English kings and queens."]),
 ("Teacher", ["Yeah.", "It's the oldest and largest occupied castle in the world."]),
 ("Mi & Nam", ["Amazing!", "So we need to preserve our heritage for future generations."]),
 ("Teacher", ["Right.", "Thanks to preservation efforts, we know a lot about our history and life in the past."])]
J = lambda i: ' '.join(D[i][1])
VOICE = {'v1': ('Teacher', J(0)), 'v2': ('Mi', J(1)), 'v3': ('Teacher', J(2)), 'v4': ('Mi', J(3)), 'v5': ('Teacher', J(4)), 'v6': ('Nam', J(5)),
 'v7': ('Teacher', "Great! It's quite magnificent!"), 'v8': ('Teacher', "Now group three, please."), 'v9': ('Lan', D[7][1][0]),
 'v10': ('Lan', D[7][1][1] + ' ' + D[7][1][2]), 'v11': ('Teacher', J(8)), 'v12': ('Mi & Nam', J(9)), 'v13': ('Teacher', J(10)),
 'n1': ('N', "When did people build Angkor Wat? Choose the right century!"),
 'n2': ('N', "Not the twentieth century! Angkor Wat is very old."),
 'n3': ('N', "Tap the two cards to unlock the numbers of Dinh Bang!"),
 'n4': ('N', "Hold the button to preserve the castle!")}
vs = {}
for k, (who, t) in VOICE.items(): f = f'{d}/{k}.mp3'; say(f, who, t); vs[k] = f
rs, n = [], 0
for who, ss in D:
    for t in ss:
        f = f'{d}/r{n:02d}.mp3'; say(f, who, t); rs.append(f); n += 1
js = "// Tự sinh (tools/gen-heritage.py): giọng Kokoro tốc độ 0.9. Teacher af_heart, Mi bf_emma, Nam bm_george, Lan bf_isabella; Mi & Nam = trộn giọng; câu hướng dẫn af_heart.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/heritage/src/voices.js', 'w').write(js)
print(len(vs), len(rs), len(js) // 1024, 'KB')
