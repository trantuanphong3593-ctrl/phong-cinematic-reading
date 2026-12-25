import sys, subprocess, json; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 34 Wedding Traditions around the World (lớp 8 · Unit 5 · Reading, Workbook): bài đọc bf_isabella; câu hướng dẫn af_heart.
# "coupe de mariage" viết lại cách đọc (SAY). Bài đọc đọc bản đã điền đủ 6 chỗ trống. Tạo luôn words.js.
d = '/home/claude/kokoro/wed'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ["A lovely custom from France is the “coupe de mariage”, a cup with two handles.",
 "The cup was kept to be used from one generation to another.",
 "Drinking from the same cup shows “togetherness”.",
 "Today, the same custom is still popular at many weddings, and the two-handled cup adds a special touch to modern weddings.",
 "In the past, these cups were very difficult to find.",
 "At a wedding in Germany, the bride and groom hold candles with flowers and ribbons.",
 "This beautiful old tradition could be included in a wedding today.",
 "The couple can use their candles to light a big candle at the end of the ceremony.",
 "These candles could then be used to light the big candle.",
 "Flowers have always played a very important part in Indian weddings.",
 "A lasting tradition is that the brother of the groom throws flowers over the heads of the couple at the end of the ceremony."]
SAY = lambda t: t.replace('“coupe de mariage”', 'coop duh marry-ahzh').replace('“', '').replace('”', '')
R, N = 'bf_isabella', 'af_heart'
VOICE = {'v1': (R, ' '.join(S[0:3])), 'v2': (R, S[3] + ' ' + S[4]), 'v3': (R, S[5] + ' ' + S[6]), 'v4': (R, S[7] + ' ' + S[8]),
 'v5': (R, S[9]), 'v6': (R, S[10]),
 'n0': (N, "Let's start a world tour of wedding traditions!"),
 'n1': (N, "What does drinking from the same cup show? Choose the right answer!"),
 'n2': (N, "Not competition! The bride and groom share one cup."),
 'n3': (N, "Hold the button to light the big candle!"),
 'n4': (N, "Who throws flowers over the couple? Choose the right person!"),
 'n5': (N, "Not the chef! Think of the groom's family."),
 'n6': (N, "Press the button to throw the flowers!"),
 'n7': (N, "What beautiful wedding traditions around the world!")}
WORDS = ['custom', 'handles', 'generation', 'togetherness', 'bride and groom', 'ribbons', 'ceremony', 'lasting tradition', 'brother of the groom', 'couple']
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, SAY(t), v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, SAY(t), R); rs.append(f)
ws = {}
for w in WORDS: f = f'{d}/w-{w.replace(" ", "_")}.mp3'; make(f, w, N); ws[w] = f
js = "// Tự sinh (tools/gen-wed.py): giọng Kokoro tốc độ 0.9. Bài đọc bf_isabella; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/wed/src/voices.js', 'w').write(js)
wj = "// Tự sinh (tools/gen-wed.py): giọng từ đơn af_heart cho phần Luyện tập.\nexport const WORDS = {\n" + ''.join(f"  {json.dumps(w)}: '{data_url(f)}',\n" for w, f in ws.items()) + '};\n'
open('/home/claude/wed/src/words.js', 'w').write(wj)
print(len(vs), len(rs), len(ws), len(js) // 1024, 'KB')
