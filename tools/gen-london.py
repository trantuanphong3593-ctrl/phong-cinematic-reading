import sys, subprocess, json; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
# Bài 39 London (lớp 9 · Unit 3 · Test Yourself): bài đọc bm_george; câu hướng dẫn af_heart. Tạo luôn words.js.
d = '/home/claude/kokoro/london'
def dur(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return int(float(o) * 1000)
S = ['London.',
 'London, the capital city of England and the United Kingdom, is situated on the River Thames, which meanders through the city.',
 'It is renowned for its numerous bridges.',
 'Among the bridges, the oldest one is London Bridge, which was originally built of wood but reconstructed in stone in 1217.',
 'However, the most unique bridge is Tower Bridge, which was designed to blend in with the nearby Tower of London.',
 'London is a thriving commercial and cultural centre with many significant financial organisations such as the Bank of England and the London Stock Exchange.',
 'They are located in the area called the City.',
 'Docklands, the former port in east London, has been redeveloped as a business centre.',
 'The West End boasts theatres, cinemas, museums, and stores.',
 'Due to the high cost of housing near the city centre, many people working in London prefer to live in the suburbs and commute to work by train or bus.',
 "London's transportation system is well-connected, with various modes of transportation available, including the red London buses, black taxi cabs, and the London Underground, commonly known as 'the Tube'!",
 'London is now a cosmopolitan, multicultural city which has attracted people from around the globe.',
 "Although some people from other parts of Britain view it as very noisy and dirty, many others visit London only for the 'bright lights' - the theatres round Shaftesbury Avenue or the shops of Oxford Street.",
 'People also take their children to visit Buckingham Palace, where the royal family lives, and the clock tower, from which Big Ben tolls the hour.',
 'Young people, on the other hand, are lured to the pubs and comedy clubs of Covent Garden, live music concerts, and the stalls of Camden market.']
def SAY(t):
    for a, b in [('“', ''), ('”', ''), ('’', "'"), ('‘', "'"), (': ', ', '), ('1217', 'twelve seventeen'), (" - ", ", "), ("'the Tube'", 'the Tube'), ("'bright lights'", 'bright lights')]:
        t = t.replace(a, b)
    return t
R, N = 'bm_george', 'af_heart'
VOICE = {'v1': (R, ' '.join(S[1:3])), 'v2': (R, S[3]), 'v3': (R, S[4]), 'v4': (R, ' '.join(S[9:11])), 'v5': (R, ' '.join(S[5:9])), 'v6': (R, S[11]), 'v7': (R, S[13]), 'v8': (R, S[12]), 'v9': (R, S[14]),
 'n0': (N, "Let's explore London, a cosmopolitan capital!"),
 'n1': (N, "Which is the oldest bridge in London?"),
 'w1': (N, "Not Tower Bridge! The oldest one is London Bridge, rebuilt in stone in twelve seventeen."),
 'n2': (N, "Many Londoners live in the suburbs. Hold the button to commute into the city!"),
 'n3': (N, "Unlock the three highlights of London!"),
 'n5': (N, "Great! Here is your London postcard. Let's go to the lesson game!")}
WORDS = ['meanders', 'renowned', 'reconstructed', 'thriving', 'redeveloped', 'suburbs', 'commute', 'cosmopolitan', 'multicultural', 'lured']
vs = {}
for k, (v, t) in VOICE.items(): f = f'{d}/{k}.mp3'; make(f, SAY(t), v); vs[k] = f
rs = []
for i, t in enumerate(S): f = f'{d}/r{i:02d}.mp3'; make(f, SAY(t), R); rs.append(f)
ws = {}
for w in WORDS: f = f'{d}/w-{w.replace(" ", "_")}.mp3'; make(f, SAY(w), N); ws[w] = f
subprocess.run(['python3', '/home/claude/phong-cinematic-reading/tools/voice-boost.py', d], check=True)
js = "// Tự sinh (tools/gen-london.py): giọng Kokoro tốc độ 0.9. Bài đọc bm_george; câu hướng dẫn af_heart. mp3 nhúng dạng data URL.\nexport const VOICE = {\n"
js += ''.join(f"  {k}: '{data_url(f)}',\n" for k, f in vs.items()) + '};\n'
js += 'export const DUR = {' + ', '.join(f'{k}: {dur(f)}' for k, f in vs.items()) + '};\n'
js += 'export const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/london/src/voices.js', 'w').write(js)
wj = "// Tự sinh (tools/gen-london.py): giọng từ đơn af_heart cho phần Luyện tập.\nexport const WORDS = {\n" + ''.join(f"  {json.dumps(w)}: '{data_url(f)}',\n" for w, f in ws.items()) + '};\n'
open('/home/claude/london/src/words.js', 'w').write(wj)
print(len(vs), len(rs), len(ws), len(js) // 1024, 'KB')
