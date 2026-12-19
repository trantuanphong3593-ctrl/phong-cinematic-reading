# Gắn tab 4 ⚔️ Đấu Trường Hành Động + tab 5 🕹️ Khu Vui Chơi 5 Game vào 1 game khung cũ (bài 4–40).
# Cách dùng: python3 tools/add-games.py <thư mục dựng>   (vd /home/claude/puppet — có src/App.jsx và build.py)
# - chép tools/Arena.jsx, tools/arena/, tools/arcade/ vào src/
# - sửa App.jsx: import, đọc hash #dau-truong / #khu-vui-choi, 2 nút tab sau "3. Luyện tập", render 2 phần mới
# - build.py: thêm --loader:.png/.webp=dataurl nếu thiếu. Chạy lại không thêm trùng.
import sys, re, shutil, os
D = sys.argv[1].rstrip('/'); T = os.path.dirname(os.path.abspath(__file__))
p = D + '/src/App.jsx'; s = open(p).read()
shutil.copy(T + '/Arena.jsx', D + '/src/Arena.jsx')
for d in ('arena', 'arcade'): shutil.copytree(T + '/' + d, D + '/src/' + d, dirs_exist_ok=True)
if "import Arena from './Arena.jsx';" not in s:
    def rep(a, b):
        global s
        assert s.count(a) == 1, ('không tìm thấy / trùng', a[:70], s.count(a)); s = s.replace(a, b)
    rep("import Practice from './Practice.jsx';", "import Practice from './Practice.jsx';\nimport Arena from './Arena.jsx';            // tab 4 ⚔️ Đấu Trường Hành Động (tools/Arena.jsx)\nimport Arcade from './arcade/Hub.jsx';     // tab 5 🕹️ Khu Vui Chơi 5 Game (tools/arcade)")
    rep("location.hash === '#luyen-tap' ? 'practice' :", "location.hash === '#luyen-tap' ? 'practice' : location.hash === '#dau-truong' ? 'arena' : location.hash === '#khu-vui-choi' ? 'arcade' :")
    rep("mode === 'practice' ? '#luyen-tap' :", "mode === 'practice' ? '#luyen-tap' : mode === 'arena' ? '#dau-truong' : mode === 'arcade' ? '#khu-vui-choi' :")
    m = re.search(r"\n(\s*)<button[^\n]*switchTo\('practice'\)[^\n]*Luyện [tT]ập[^\n]*</button>", s); assert m, 'không thấy nút Luyện tập'
    ind = m.group(1)
    btns = (f"\n{ind}<button type=\"button\" className={{tab(mode === 'arena')}} aria-pressed={{mode === 'arena'}} onClick={{() => switchTo('arena')}}>4. ⚔️<span className=\"hidden sm:inline\"> Đấu Trường</span></button>"
            f"\n{ind}<button type=\"button\" className={{tab(mode === 'arcade')}} aria-pressed={{mode === 'arcade'}} onClick={{() => switchTo('arcade')}}>5. 🕹️<span className=\"hidden sm:inline\"> Khu Vui Chơi</span></button>")
    s = s[:m.end()] + btns + s[m.end():]
    m = re.search(r"\n(\s*): mode === 'practice'\n", s); assert m, "không thấy ': mode === practice'"
    ind = m.group(1)
    bg = "imgs[Object.keys(DEFAULT_ASSETS)[0]]" if 'DEFAULT_ASSETS' in s and 'useImages' in s else 'null'
    ins = (f"\n{ind}: mode === 'arena'\n{ind}  ? <Arena lessonId={{LESSON_ID}} questions={{QUESTIONS}} vocab={{VOCAB}} bg={{{bg}}} Sound={{Sound}} />"
           f"\n{ind}: mode === 'arcade'\n{ind}  ? <Arcade lessonId={{LESSON_ID}} questions={{QUESTIONS}} vocab={{VOCAB}} Sound={{Sound}} />")
    s = s[:m.start()] + ins + s[m.start():]
    open(p, 'w').write(s); print('App.jsx: đã gắn tab 4 + 5')
else: print('App.jsx: đã có sẵn')
b = D + '/build.py'; bs = open(b).read()
for ext in ('png', 'webp'):
    if f'--loader:.{ext}=dataurl' not in bs: bs = bs.replace('--log-level=warning', f'--loader:.{ext}=dataurl --log-level=warning', 1)
open(b, 'w').write(bs); print('build.py: loader ok')
