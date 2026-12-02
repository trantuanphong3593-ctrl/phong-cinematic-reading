import sys, subprocess; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Người viết bài (bạn học sinh giới thiệu chuyến đi) đọc bằng af_heart; câu hướng dẫn cũng af_heart
d = '/home/claude/kokoro/trangan'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ["Hello everyone!", "If you are wondering where to go for your next school trip, you must check out Trang An in Ninh Binh.",
 "It is really one of the coolest places in Viet Nam.",
 "Imagine sitting on a small wooden boat and floating down a clear blue river.", "The best part?", "You get to go right through deep, dark caves!",
 "It's a bit spooky but very exciting.", "The mountains there are huge and green.", "Did you know they filmed the movie Kong: Skull Island right here?",
 "The air is super fresh, and you'll take a break from homework.", "Don't forget to bring a good camera phone because every corner is perfect for a selfie.",
 "Talk to your parents and teachers and make your dream trip to Trang An a reality.", "You won't regret it!"]
VOICE = {'v0': S[1], 'v1': S[3], 'v2': S[4] + ' ' + S[5], 'v3': S[6], 'v4': S[7] + ' ' + S[8], 'v5': S[9] + ' ' + S[10], 'v6': S[11] + ' ' + S[12],
 'n1': "Hold the button to row through the cave!",
 'n2': "Which movie did they film in Trang An? Choose the right one!",
 'n3': "Not that one! Try again.",
 'n4': "Now take a selfie!"}
vs = {}
for k, t in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, 'af_heart'); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, t, 'af_heart'); rs.append(f)
js = "// Tự sinh (tools/gen-trangan.py): giọng Kokoro af_heart tốc độ 0.9. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/trangan/src/voices.js', 'w').write(js)
print(len(vs), len(rs), len(js) // 1024, 'KB')
