import sys, json, subprocess; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
VO = {'Alice': 'bf_isabella', 'Elena': 'bf_emma', 'Nick': 'bm_fable', 'Tommy': 'bm_george', 'N': 'af_heart'}
d = '/home/claude/kokoro/geo'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
VOICE = {
 'v1': ('Alice', "Hello, welcome to our Geography Club."),
 'v2': ('Alice', "Come in, Elena. We're just starting now. But remember you must always be on time."),
 'v3': ('Elena', "Sure. Sorry."),
 'v4': ('Alice', "Today I'm going to talk about some natural wonders of Viet Nam."),
 'v5': ('Nick', "Great! What's that in the first picture?"),
 'v6': ('Alice', "It's Ganh Da Dia in Dak Lak."),
 'v7': ('Elena', "Wow. It looks amazing!"),
 'v8': ('Nick', "Is picture 2 Ha Long Bay?"),
 'v9': ('Alice', "Right. What do you know about it?"),
 'v10': ('Nick', "It has many islands."),
 'v11': ('Alice', "Yeah! The scenery is wonderful."),
 'v12': ('Alice', "This picture shows Tuan Chau, a large island."),
 'v13': ('Tommy', "How about picture 3?"),
 'n1': ('N', "Hold the button to focus slide one!"),
 'n2': ('N', "Which natural wonder is this? Choose the right name!"),
 'n3': ('N', "Tap the large glowing island!"),
 'n4': ('N', "Not Sa Pa! Look, there are many islands in the sea."),
}
D = [("Alice", ["Hello, welcome to our Geography Club."]),
 ("Alice", ["Come in, Elena.", "We're just starting now.", "But remember you must always be on time."]),
 ("Elena", ["Sure.", "Sorry."]),
 ("Alice", ["Today I'm going to talk about some natural wonders of Viet Nam."]),
 ("Nick", ["Great!", "What's that in the first picture?"]),
 ("Alice", ["It's Ganh Da Dia in Dak Lak."]),
 ("Elena", ["Wow.", "It looks amazing!"]),
 ("Nick", ["Is picture 2 Ha Long Bay?"]),
 ("Alice", ["Right.", "What do you know about it?"]),
 ("Nick", ["It has many islands."]),
 ("Alice", ["Yeah!", "The scenery is wonderful.", "This picture shows Tuan Chau, a large island."]),
 ("Tommy", ["How about picture 3?"])]
vs = {}
for k, (who, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, VO[who]); vs[k] = f
rs, n = [], 0
for who, ss in D:
    for t in ss:
        f = f'{d}/r{n:02d}.mp3'; make(f, t, VO[who]); rs.append(f); n += 1
js = "// Tự sinh (tools/gen-geo.py): giọng Kokoro tốc độ 0.9. Alice bf_isabella, Elena bf_emma, Nick bm_fable, Tommy bm_george; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/geo/src/voices.js', 'w').write(js)
print(len(vs), len(rs), len(js) // 1024, 'KB')
