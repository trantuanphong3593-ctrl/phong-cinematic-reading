import sys, subprocess; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 21 Edinburgh: bài đọc bm_george (Anh-Anh); câu hướng dẫn af_heart; 1437 / Holyroodhouse viết lại cách đọc
d = '/home/claude/kokoro/edin'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ["Edinburgh is the capital city of Scotland.",
 "It has enormous historical significance.",
 "Located on the east coast of Scotland, Edinburgh proudly offers a window to the past.",
 "For many people, this city is an exciting mix of something traditional and something modern.",
 "Edinburgh has been Scotland's royal city since 1437.",
 "Most of Edinburgh's sights are within two districts: the old town and the new town.",
 "The medieval Royal Mile stretching for over a mile from Edinburgh Castle to the Palace of Holyroodhouse dominates the city's central area.",
 "The Royal Mile is one of the largest, longest and most splendid streets for buildings in Britain.",
 "To millions of visitors, Edinburgh Castle is a must-see because there are many treasures.",
 "Princess Street is in Edinburgh's new town, directly below the castle.",
 "Next to Princess Street, in the shadow of Edinburgh Castle, lies the green Princess Street Gardens.",
 "This is one of the most delightful gardens in Britain.",
 "Edinburgh is also a cultural centre.",
 "The worldwide famous Edinburgh Fringe Festival (a series of arts festivals held in August) draws thousands and thousands of visitors to the city annually.",
 "So Edinburgh is really a place no traveler should ignore."]
R, N = 'bm_george', 'af_heart'
VOICE = {'v1': (R, S[0] + ' ' + S[1]), 'v2': (R, S[2]), 'v3': (R, S[4]), 'v4': (R, S[6]), 'v5': (R, S[7]), 'v6': (R, S[8]),
 'v7': (R, S[10] + ' ' + S[11]), 'v8': (R, S[12]), 'v9': (R, S[13]), 'v10': (R, S[14]),
 'n1': (N, "Hold the button to walk the Royal Mile!"),
 'n2': (N, "When is the Edinburgh Fringe Festival held? Choose the right month!"),
 'n3': (N, "Not December! Try again."),
 'n4': (N, "Press the button to celebrate the Fringe Festival!"),
 'n5': (N, "Greetings from Edinburgh, the royal city of Scotland!")}
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, t, R); rs.append(f)
js = "// Tự sinh (tools/gen-edin.py): giọng Kokoro tốc độ 0.9. Bài đọc bm_george; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/edin/src/voices.js', 'w').write(js)
print(len(vs), len(rs), len(js) // 1024, 'KB')
