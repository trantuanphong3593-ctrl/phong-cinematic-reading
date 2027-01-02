"""Giọng nhân vật cho Cốt truyện + câu ví dụ ở Học Viện (Leo đọc): Kokoro (tools/viet.py) + tools/voice-boost.py. Chạy: python3 gen-voice.py <past|cond>  → src/topics/<chủ điểm>/voices.js
Đọc thẳng lời thoại (SCENES, LEO_READS) trong data.js của chủ điểm. Sửa lời thoại tiếng Anh thì chạy lại file này rồi build. Khoá = "vai|câu"."""
import sys, os, re, json, subprocess, importlib.util
R = next(p for p in ('/home/claude/phong-cinematic-reading', '../..') if os.path.exists(p + '/tools/viet.py')); sys.path.insert(0, R + '/tools')
from viet import make, data_url
sp = importlib.util.spec_from_file_location('vb', R + '/tools/voice-boost.py'); vb = importlib.util.module_from_spec(sp); sp.loader.exec_module(vb)
# vai: (giọng, tốc độ, hiệu ứng). Leo: nâng tông cho ra chú mèo; Rusty: tiếng rô-bốt (2 bản lệch 12 ms + rung + dội ngắn)
up = lambda k: f'asetrate=24000*{k},aresample=24000,atempo={1 / k:.4f}'
CAST = {'mina': ('af_heart', 0.92, ''), 'ben': ('am_puck', 0.92, ''), 'leo': ('bm_fable', 0.95, up(1.13)), 'teacher': ('bm_george', 0.9, ''),
        'cris': ('bm_george', 0.92, ''), 'tom': ('am_michael', 0.95, up(1.08)),   # Present Simple: bác Cris, bạn Tom
        'pip': ('af_bella', 0.98, up(1.24)),   # Wh-Questions: chuột Pip
        'machine': ('am_michael', 0.86, up(1.0) + ',aecho=0.8:0.7:12:0.45,tremolo=f=38:d=0.25,highpass=f=170'),   # cỗ máy IF-MACHINE
        'rusty': ('am_michael', 0.88, up(0.94) + ',aecho=0.8:0.75:12:0.55,tremolo=f=42:d=0.35,highpass=f=170')}
TP = sys.argv[1]
# Reported Speech: người dẫn bài là Nhi (vai 'leo' trong mã), cùng Băng và Phúc
if TP == 'report': CAST = {'leo': ('af_heart', 0.92, ''), 'bang': ('af_bella', 0.94, ''), 'phuc': ('am_puck', 0.94, '')}
js = subprocess.run(['node', '--no-warnings', '--input-type=module', '-e', f"import * as T from './src/topics/{TP}/data.js';import {{voiceLines}} from './src/voice-lines.js';console.log(JSON.stringify(voiceLines(T)))"], capture_output=True, text=True)
assert js.returncode == 0, js.stderr
d = '/home/claude/kokoro/grammar' + ('' if TP == 'past' else '-' + TP); os.makedirs(d, exist_ok=True); V, D = {}, {}
for i, (w, t) in enumerate(json.loads(js.stdout)):
    if f'{w}|{t}' in V: continue
    v, s, fx = CAST[w]; s = 0.8 if re.fullmatch(r'(\w+, )+\w+\.', t) else s   # cặp / bộ ba động từ: đọc chậm
    f = f'{d}/{i:02d}-{w}.mp3'; make(f, t.replace('…', '...').replace('IF', 'if').replace('20th November', 'the twentieth of November').replace('5th May', 'the fifth of May').replace('about 2 km', 'about two kilometres').replace('ten p.m.', 'ten P M').replace('Ha Noi', 'Hanoi').replace('2010', 'twenty ten').replace('2018', 'twenty eighteen').replace('2020', 'twenty twenty').replace('2019', 'twenty nineteen').replace('2024', 'twenty twenty-four').replace('since 2015', 'since twenty fifteen'), v, s)
    if fx: g = f[:-4] + '-fx.mp3'; subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f, '-af', fx, '-ar', '24000', '-ac', '1', '-b:a', '96k', g], check=True); f = g
    b = vb.boost(open(f, 'rb').read()); assert vb.TAG in b[:400]; o = f'{d}/{i:02d}.mp3'; open(o, 'wb').write(b)
    vf = f'voice-fix/{TP}/' + re.sub('[^a-zA-Z]', '_', t) + '.mp3'   # câu đã chọn bản đọc rõ hơn bằng máy nghe (26/12/2026)
    if w == 'leo' and os.path.exists(vf): o = vf
    ms = int(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', o], capture_output=True, text=True).stdout) * 1000)
    V[f'{w}|{t}'] = data_url(o); D[f'{w}|{t}'] = ms; print(i, w, ms, t)
open(f'src/topics/{TP}/voices.js', 'w').write('// Tự sinh (gen-voice.py): ' + ', '.join(f'{k} {v[0]}' for k, v in CAST.items()) + '\nexport const VOICE = ' + json.dumps(V, ensure_ascii=False, indent=1) + ';\nexport const DUR = ' + json.dumps(D, ensure_ascii=False) + ';\n')
print(len(V), 'câu', os.path.getsize(f'src/topics/{TP}/voices.js') // 1024, 'KB')
