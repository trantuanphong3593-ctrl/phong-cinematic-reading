import sys, subprocess; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 20 One-Room Schoolhouses: bài đọc bf_emma (Anh-Anh, đúng chính tả "memorising"); câu hướng dẫn af_heart
d = '/home/claude/kokoro/school'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ["In the 1800s and early 1900s, most children went to school in one-room schoolhouses.",
 "At that time, most people lived on farms.",
 "The farms were spread out.",
 "One-room schoolhouses were built because there weren't many children in the farm areas.",
 "Most of the one-room schoolhouses only had about fifteen to twenty children.",
 "The one-room schoolhouses had just one teacher.",
 "That teacher instructed all students from the age of five or six up to ages thirteen or fourteen or even older.",
 "The teacher also taught all subjects.",
 "In one-room schoolhouses, students did a lot of reciting and memorising.",
 "Reciting means that they said out loud what they learned.",
 "The teacher would ask a question, and the students would stand up and recite the answer.",
 "Students also did a lot of memorising.",
 "They were often asked to memorise poems.",
 "They had to memorise famous speeches and important facts, too."]
R, N = 'bf_emma', 'af_heart'
VOICE = {'v1': (R, S[0]), 'v2': (R, S[1] + ' ' + S[2]), 'v3': (R, S[3]), 'v4': (R, S[4]), 'v5': (R, S[5] + ' ' + S[6]), 'v6': (R, S[7]),
 'v7': (R, S[8]), 'v8': (R, S[9]), 'v9': (R, S[10]), 'v10': (R, S[11]), 'v11': (R, S[12]), 'v12': (R, S[13]),
 'n1': (N, "How many children were there in most one-room schoolhouses? Choose the right number!"),
 'n2': (N, "Too many! There weren't many children in the farm areas."),
 'n3': (N, "Press the button. Stand up and recite the answer!"),
 'n4': (N, "Hold the button to memorise!"),
 'n5': (N, "One room, one teacher, all ages and all subjects!")}
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, t, R); rs.append(f)
js = "// Tự sinh (tools/gen-school.py): giọng Kokoro tốc độ 0.9. Bài đọc bf_emma; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/school/src/voices.js', 'w').write(js)
print(len(vs), len(rs), len(js) // 1024, 'KB')
