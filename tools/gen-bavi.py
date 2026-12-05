import sys, subprocess, json; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 32 Ba Vi Camping Trip (lớp 9 · Unit 5 · Reading, Workbook): bài đọc bf_isabella (người kể là học sinh); câu hướng dẫn af_heart.
# Ba Vi / Tan Vien / Son Tinh / Thuy Tinh / Thuong / lam rice viết lại cách đọc, Ngoc Hoa đọc bằng ký hiệu âm (tools/viet.py). Tạo luôn words.js.
d = '/home/claude/kokoro/bavi'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ["We went camping at Ba Vi National Park, 60 kilometres to the west of Ha Noi.",
 "Our teacher chose this location as it is not far from Ha Noi and is famous as a mountainous ecological tourism centre.",
 "It is home to hundreds of wildlife species, so we had a chance to get into a real natural habitat.",
 "We went there on a coach.",
 "We set off early and because the road was a bit bumpy and tricky, we were tired when we arrived.",
 "After about two hours, we finally reached the campsite in Ngoc Hoa cave area.",
 "We set up our camps before exploring the park.",
 "We explored the rich nature in the Botanical Garden, trying to take deep breaths of the fresh air and enjoying the diversity of the flora there.",
 "We took photos of the places we saw.",
 "At night, we burnt wood for a campfire.",
 "We sat around the fire and sang and danced.",
 "We also had team-building activities, which were exciting and memorable.",
 "On the next day, we went trekking to Thuong Temple - a national cultural monument at Tan Vien Peak.",
 "We learnt much about the culture associated with the legend Son Tinh and Thuy Tinh from our guide.",
 "We tried lam rice, hill chicken and milk products - the specialities of the area.",
 "We were so impressed by the trip's activities, scenery and the food of the area."]
R, N = 'bf_isabella', 'af_heart'
VOICE = {'v1': (R, S[0]), 'v2': (R, S[1] + ' ' + S[2]), 'v3': (R, S[3] + ' ' + S[4]), 'v4': (R, S[5] + ' ' + S[6]),
 'v5': (R, S[7] + ' ' + S[8]), 'v6': (R, S[9] + ' ' + S[10] + ' ' + S[11]), 'v7': (R, S[12] + ' ' + S[13]), 'v8': (R, S[14] + ' ' + S[15]),
 'n0': (N, "Let's start the trip to Ba Vi National Park!"),
 'n1': (N, "Hold the button to explore the Botanical Garden and light the campfire!"),
 'n2': (N, "Which legend is associated with Thuong Temple? Choose the right answer!"),
 'n3': (N, "Not Thanh Giong! Think about the god of the mountains and the god of the water."),
 'n4': (N, "Now choose the three specialities of Ba Vi!"),
 'n5': (N, "What a memorable camping trip to Ba Vi!")}
WORDS = ['ecological tourism', 'wildlife species', 'natural habitat', 'bumpy and tricky', 'campsite', 'diversity of the flora', 'campfire', 'trekking', 'cultural monument', 'specialities']
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, t, R); rs.append(f)
ws = {}
for w in WORDS: f = f'{d}/w-{w.replace(" ", "_")}.mp3'; make(f, w, N); ws[w] = f
js = "// Tự sinh (tools/gen-bavi.py): giọng Kokoro tốc độ 0.9. Bài đọc bf_isabella; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/bavi/src/voices.js', 'w').write(js)
wj = "// Tự sinh (tools/gen-bavi.py): giọng từ đơn af_heart cho phần Luyện tập.\nexport const WORDS = {\n" + ''.join(f"  {json.dumps(w)}: '{data_url(f)}',\n" for w, f in ws.items()) + '};\n'
open('/home/claude/bavi/src/words.js', 'w').write(wj)
print(len(vs), len(rs), len(ws), len(js) // 1024, 'KB')
