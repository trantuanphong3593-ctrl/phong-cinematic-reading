import sys, subprocess, json; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 38 Time Management (lớp 9 · Unit 3 · Reading Workbook): bài đọc bf_isabella; câu hướng dẫn af_heart. Tạo luôn words.js.
d = '/home/claude/kokoro/time'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ['Time Management.',
 'We can manage our time effectively by following some of these strategies.',
 'Firstly, it is important to set clear and realistic goals and prioritise tasks accordingly.',
 'This means that you must identify what is the most important and urgent and allocate time and resources accordingly.',
 'Next, creating a schedule or to-do list can be helpful in staying on track and ensuring that all tasks are completed within the time allotted.',
 'Thirdly, it is important to learn to say no to distractions and time-wasting activities such as checking social media.',
 'Instead, you should focus on the task at hand and work efficiently to complete it.',
 'Additionally, taking regular breaks and scheduling time for self-care activities can help increase productivity and prevent burnout.',
 'Finally, it is essential to regularly review and adjust your schedule to ensure that you are making progress towards your goals and accommodating yourself to any working conditions in your life.',
 'By following these tips, you can make the most of your time, be more productive, and achieve success in all aspects of your life.']
def SAY(t):
    for a, b in [('“', ''), ('”', ''), ('’', "'"), (': ', ', '), ('to-do', 'to do')]:
        t = t.replace(a, b)
    return t
R, N = 'bf_isabella', 'af_heart'
VOICE = {'v1': (R, S[1]), 'v2': (R, ' '.join(S[2:4])), 'v3': (R, S[4]), 'v4': (R, ' '.join(S[5:7])), 'v5': (R, S[7]), 'v6': (R, S[8]), 'v7': (R, S[9]),
 'n0': (N, "Become a Time Management Master! Learn five strategies to manage your time effectively."),
 'n1': (N, "You have many tasks today. How should you prioritise them?"),
 'w1': (N, "Not the easiest tasks! Do the most important and urgent tasks first."),
 'n2': (N, "Now create a schedule or a to-do list!"),
 'n3': (N, "Ting! Ting! Notifications are coming! Say no to social media!"),
 'n4': (N, "Time for a break! Hold the button to recharge your energy!"),
 'n5': (N, "Great! You know the five golden strategies. Let's go to the lesson game!")}
WORDS = ['realistic goals', 'prioritise', 'urgent', 'allocate', 'staying on track', 'time allotted', 'distractions', 'focus on the task at hand', 'prevent burnout', 'review and adjust']
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, SAY(t), v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, SAY(t), R); rs.append(f)
ws = {}
for w in WORDS: f = f'{d}/w-{w.replace(" ", "_")}.mp3'; make(f, SAY(w), N); ws[w] = f
subprocess.run(['python3', '/home/claude/phong-cinematic-reading/tools/voice-boost.py', d], check=True)
js = "// Tự sinh (tools/gen-time.py): giọng Kokoro tốc độ 0.9. Bài đọc bf_isabella; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/time/src/voices.js', 'w').write(js)
wj = "// Tự sinh (tools/gen-time.py): giọng từ đơn af_heart cho phần Luyện tập.\nexport const WORDS = {\n" + ''.join(f"  {json.dumps(w)}: '{data_url(f)}',\n" for w, f in ws.items()) + '};\n'
open('/home/claude/time/src/words.js', 'w').write(wj)
print(len(vs), len(rs), len(ws), len(js) // 1024, 'KB')
