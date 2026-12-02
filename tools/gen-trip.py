import sys, subprocess; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Người dẫn / hướng dẫn viên af_heart đọc bài và lời hướng dẫn
d = '/home/claude/kokoro/trip'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ["Ha Long Bay is in Quang Ninh.", "It has many islands and caves.",
 "Tuan Chau, with its beautiful beaches, is a popular tourist attraction in Ha Long Bay.", "There you can enjoy great seafood.",
 "And you can join in exciting activities.", "Ha Long Bay is Viet Nam's best natural wonder.",
 "Mui Ne is popular for its amazing landscapes.", "The sand has different colours: white, yellow, red ...", "It's like a desert here.",
 "You can ride a bike down the slopes.", "You can also fly kites, or have a picnic by the beach.",
 "The best time to visit the Mui Ne Sand Dunes is early morning or late afternoon.", "Remember to wear suncream and bring water."]
VOICE = {
 't0': "Let's take a trip to two famous places in Viet Nam: Ha Long Bay and Mui Ne!",
 'v1': S[0], 'v2': S[1], 'v3': S[2], 'v4': S[3] + ' ' + S[4], 'v5': S[5],
 'v6': S[6] + ' ' + S[7].replace(' ...', '...') + ' ' + S[8], 'v7': S[12], 'v8': S[9] + ' ' + S[10], 'v9': S[11],
 'n1': "Tap the three things to discover in Ha Long Bay!",
 'n2': "What should you bring to the sand dunes? Choose the right things!",
 'n3': "Too hot for a winter coat! It's like a desert here.",
 'n4': "Hold the button to ride down the slopes!",
 'n5': "Ha Long Bay and Mui Ne: two amazing places to visit!",
}
vs = {}
for k, t in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, 'af_heart'); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, t.replace(' ...', '...'), 'af_heart'); rs.append(f)
js = "// Tự sinh (tools/gen-trip.py): giọng Kokoro af_heart tốc độ 0.9 (người dẫn). mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/trip/src/voices.js', 'w').write(js)
print(len(vs), len(rs), len(js) // 1024, 'KB')
