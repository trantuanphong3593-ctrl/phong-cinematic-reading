# Ghép 1 file HTML: JS (React đã gói) + CSS Tailwind + phông VT323 (base64) — không tải gì từ mạng.
import base64, subprocess, pathlib
r = lambda c: subprocess.run(c, shell=True, check=True)
import sys
TOPICS = {'report': ('grammar-reported-questions', 'Reported Speech: Yes/No Questions - Wonders Field Report · Grammar'), 'wh': ('grammar-wh-questions', "Wh-Questions - Detective Leo's Case Files · Grammar"), 'prep': ('grammar-prepositions', 'Prepositions at, on, in - The School Tour · Grammar'), 'road': ('grammar-distance-should', 'It for Distance, Should - The Way to the Museum · Grammar'), 'gates': ('grammar-past-vs-perfect', 'Past Simple vs. Present Perfect - Two Gates of Time · Grammar'), 'wish': ('grammar-wish', 'Wish Clauses - The Wishing Fountain · Grammar'), 'past': ('grammar-past-simple', 'Past Simple - The Mystery of Yesterday · Grammar'), 'perfect': ('grammar-present-perfect', 'Present Perfect - The Bridge of Time · Grammar'), 'present': ('grammar-present-simple', 'Present Simple - The Clockwork Town · Grammar'), 'cond': ('grammar-conditionals', 'Conditional Sentences - The IF-Machine · Grammar')}
# python3 build.py          → dựng mọi chủ điểm;  python3 build.py cond → chỉ 1 chủ điểm (tên thư mục trong src/topics)
if len(sys.argv) < 2:
    for t in TOPICS: r(f'python3 build.py {t}')
    sys.exit()
TP = sys.argv[1]; NAME, TITLE = TOPICS[TP]
r(f'''node --no-warnings --input-type=module -e "import * as T from './src/topics/{TP}/data.js';import {{VOICE as V}} from './src/topics/{TP}/voices.js';import {{voiceLines}} from './src/voice-lines.js';voiceLines(T).map(x=>x.join('|')).filter(k=>!V[k]).forEach(k=>console.log('!! thiếu giọng:',k,'-> python3 gen-voice.py {TP}'))"''')
r(f'npx esbuild src/App.jsx --alias:@topic=./src/topics/{TP} --bundle --minify --format=iife --jsx=automatic --define:process.env.NODE_ENV=\\"production\\" --loader:.png=dataurl --loader:.webp=dataurl --outfile=build/app.js --log-level=warning')
r('npx tailwindcss -c tailwind.config.js -i src/input.css -o build/app.css --minify 2>/dev/null')
F = '/home/claude/w6/fonts/'
ranges = {
 'vietnamese': 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB',
 'latin-ext': 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
 'latin': 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'}
font = ''.join("@font-face{font-family:'VT323';font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}" %
               (base64.b64encode(open(F + 'vt323-%s-400-normal.woff2' % k, 'rb').read()).decode(), v) for k, v in ranges.items())
css = open('build/app.css').read(); js = open('build/app.js').read().replace('</script', '<\\/script')
html = f'''<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{TITLE}</title>
<!-- Phông VT323 (SIL Open Font License). React 18 (MIT) và Tailwind CSS (MIT) đã gói sẵn trong file. Mã nguồn: game/src-grammar/ -->
<style>{font}{css}</style>
</head>
<body>
<div id="root"></div>
<script>{js}</script>
</body>
</html>
'''
pathlib.Path(f'build/{NAME}.html').write_text(html)
print('OK', len(html)//1024, 'KB')

# Smart TV (12/2026): hạ chuẩn JS cho TV đời cũ + chế độ TV — xem tools/tv-compat.py
import os as _o, subprocess as _s, glob as _g
for _t in ['../../tools/tv-compat.py', '/home/claude/phong-cinematic-reading/tools/tv-compat.py']:
    if _o.path.exists(_t):
        _s.run(['python3', _t] + [f'build/{NAME}.html']); break
