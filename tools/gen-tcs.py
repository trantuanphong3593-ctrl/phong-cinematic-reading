import sys, json; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
N = 'af_heart'   # người dẫn chuyện
VOICE = [
 "Trinh Cong Son was one of the most famous musicians and songwriters of Viet Nam in the 20th century.",
 "Tap the places in order: where he was born, where he grew up, and where he studied.",
 "He was born in 1939 in Dak Lak Province.",
 "As a child he grew up in Hue.",
 "Later he went to Sai Gon to study.",
 "He began to write songs and became well-known in 1958!",
 "Not this one yet! Follow his life in order.",
 "He continued to compose music all his life. Hold to compose!",
 "About 600 songs! His songs are mostly about love, human condition, and nature.",
 "His songs remain popular all over the world. Many have been translated into English, French, Japanese, and other languages.",
]
READ = ["I'm sure that you have heard the name Trinh Cong Son many times.",
 "He was one of the most famous musicians and songwriters of Viet Nam in the 20th century.",
 "He was born in 1939 in Dak Lak Province.", "As a child he grew up in Hue.", "Later he went to Sai Gon to study.",
 "He began to write songs and became well-known in 1958.", "He continued to compose music all his life.",
 "He wrote about 600 songs in all.",
 "Among his best songs are Noi vong tay lon, Circle of Unity, Ha trang, White Summer, and Cat bui, Dust.",
 "His songs are mostly about love, human condition, and nature.", "He died in Ho Chi Minh City in 2001.",
 "His songs remain popular among the Vietnamese all over the world today.",
 "Many have been translated into English, French, Japanese, and other languages."]
d = '/home/claude/kokoro/tcs'; vs, rs = [], []
for i, t in enumerate(VOICE, 1): f = f'{d}/v{i:02d}.mp3'; make(f, t, N); vs.append(f)
for i, t in enumerate(READ, 1): f = f'{d}/r{i:02d}.mp3'; make(f, t, N); rs.append(f)
js = '// Tự sinh: giọng Kokoro af_heart (người dẫn), tốc độ 0.9; tên riêng Việt viết lại cách đọc (tools/viet.py). mp3 nhúng dạng data URL.\nexport const VOICE = {\n'
js += ''.join(f"  v{i}: '{data_url(f)}',\n" for i, f in enumerate(vs, 1)) + '};\nexport const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/tcs/src/voices.js', 'w').write(js)
json.dump({'voice': VOICE, 'read': READ}, open(d + '/lines.json', 'w'), ensure_ascii=False, indent=1)
print(len(vs), len(rs), len(js) // 1024, 'KB')
