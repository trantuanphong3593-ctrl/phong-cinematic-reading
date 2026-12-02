import sys, json, subprocess; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Khang am_puck (giống bài 11); người dẫn af_heart cho câu hướng dẫn Claude thêm
d = '/home/claude/kokoro/blog'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
VOICE = {
 'v1': ('am_puck', "I live in the suburbs of Da Nang City. There are many things I like about my neighbourhood."),
 'v2': ('am_puck', "It's great for outdoor activities because it has beautiful parks, sandy beaches and fine weather."),
 'v3': ('am_puck', "There's almost everything I need here: shops, restaurants, and markets."),
 'v4': ('am_puck', "The people here are friendlier, and the food is better than in other places."),
 'v5': ('am_puck', "However, there are two things I dislike about it: there are many modern buildings and offices; and the streets are busy and crowded."),
 'n1': ('af_heart', "Tap the three things Khang likes about his neighbourhood!"),
 'n2': ('af_heart', "Khang dislikes two things. Hold the button to switch the view!"),
 'n3': ('af_heart', "Posted by Khang at four fifty-five p.m., on Friday, December twenty-third."),
}
S = ["I live in the suburbs of Da Nang City.", "There are many things I like about my neighbourhood.",
 "It's great for outdoor activities because it has beautiful parks, sandy beaches and fine weather.",
 "There's almost everything I need here: shops, restaurants, and markets.",
 "The people here are friendlier, and the food is better than in other places.",
 "However, there are two things I dislike about it: there are many modern buildings and offices; and the streets are busy and crowded."]
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, t, v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, t, 'am_puck'); rs.append(f)
js = "// Tự sinh (tools/gen-blog.py): giọng Kokoro tốc độ 0.9. Khang am_puck; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/blog/src/voices.js', 'w').write(js)
print(len(vs), len(rs), len(js) // 1024, 'KB')
