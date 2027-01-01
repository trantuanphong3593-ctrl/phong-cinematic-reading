"""Dựng lại một bài đọc từ game/src-<thư mục> (1/1/2027): python3 tools/dung-bai-cu.py <thư mục> <trang> ...   vd: tet tet-traditions
Dùng cho mọi bài khung cũ (không cần thư mục làm việc riêng). Lấy tiêu đề, phông chữ từ trang đang có; xong thì chạy tools/tv-compat.py và tools/pwa.py.
Cần node_modules có react, esbuild, tailwindcss: biến NM (mặc định /home/claude/newyear/node_modules)."""
import sys,os,re,subprocess,shutil,pathlib,base64
G=pathlib.Path(__file__).resolve().parent.parent; NM=os.environ.get('NM','/home/claude/newyear/node_modules'); T=pathlib.Path('/tmp/dung-bai')
def dung(d,page):
    S=G/'game'/('src-'+d); S=S/'src' if (S/'src'/'App.jsx').exists() else S; w=T/d; shutil.rmtree(w,ignore_errors=True); w.mkdir(parents=True)
    shutil.copytree(S,w/'src',ignore=shutil.ignore_patterns('build','node_modules','*.py')); os.symlink(NM,w/'node_modules'); (w/'build').mkdir()
    (w/'tailwind.config.js').write_text("module.exports = { content: ['./src/**/*.jsx'], theme: { extend: {} }, plugins: [] };")
    r=lambda c:subprocess.run(c,shell=True,check=True,cwd=w)
    r('npx esbuild src/App.jsx --bundle --minify --format=iife --jsx=automatic --define:process.env.NODE_ENV=\\"production\\" --loader:.png=dataurl --loader:.webp=dataurl --loader:.jpg=dataurl --loader:.svg=dataurl --loader:.mp3=dataurl --outfile=build/app.js --log-level=warning')
    r('npx tailwindcss -c tailwind.config.js -i src/input.css -o build/app.css --minify 2>/dev/null')
    cu=(G/'game'/(page+'.html')).read_text(); dau=cu[:cu.index('</head>')]
    font=''.join(re.findall(r"@font-face\{font-family:'?\"?VT323.*?\}",cu)); assert font.count('VT323')>=3,page
    tit=re.search(r'<title>.*?</title>',dau)[0]; cm=re.findall(r'<!-- (?!pwa|/pwa|tvc|/tvc|cho|/cho).*?-->',dau,re.S)
    css=(w/'build/app.css').read_text(); js=(w/'build/app.js').read_text().replace('</script','<\\/script')
    o=w/'build'/(page+'.html'); o.write_text(f'<!DOCTYPE html>\n<html lang="vi">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n{tit}\n{chr(10).join(cm)}\n<style>{font}{css}</style>\n</head>\n<body>\n<div id="root"></div>\n<script>{js}</script>\n</body>\n</html>\n')
    subprocess.run(['python3',str(G/'tools/tv-compat.py'),str(o)],check=True,stdout=subprocess.DEVNULL); moi=o.read_text(); print(page,f'{len(cu)//1024} -> {len(moi)//1024} KB',flush=True); return o
if __name__=='__main__':
    A=sys.argv[1:]
    for d,p in zip(A[::2],A[1::2]): shutil.copy(dung(d,p),G/'game'/(p+'.html'))
