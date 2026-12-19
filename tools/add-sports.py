#!/usr/bin/env python3
"""Gắn 🏆 ĐẤU TRƯỜNG THỂ THAO (⚽ luân lưu, 🏃 chạy 100m, 🏀 bóng rổ) vào tab 4 của một bài đã có tab 4 + 5 và Game Juice.
Đầu tab 4 có nút chuyển ⚔️ HÀNH ĐỘNG / 🏆 THỂ THAO (ghi nhớ lựa chọn). Địa chỉ #the-thao mở thẳng phần thể thao.
Cách dùng: python3 tools/add-sports.py <thư mục dựng bài>   (chạy lại nhiều lần không sao)"""
import os, re, shutil, sys
ROOT = os.path.dirname(os.path.abspath(__file__)); D = sys.argv[1]; S = os.path.join(D, 'src')
for sub in ('sports', 'pixelfx'):   # Sports.jsx + ảnh vận động viên; hiệu ứng pixelfx dùng chung (src/pixelfx)
    if os.path.isdir(os.path.join(S, sub)): shutil.rmtree(os.path.join(S, sub))
    shutil.copytree(os.path.join(ROOT, sub), os.path.join(S, sub))
p = os.path.join(S, 'App.jsx'); s = open(p).read()
if 'SPORTS-TAB' not in s:
    s = s.replace("import Arena from './Arena.jsx';", "import Arena from './Arena.jsx';\nimport Sports from './sports/Sports.jsx';   // SPORTS-TAB: tab 4 🏆 Đấu Trường Thể Thao (tools/sports)", 1)
    a = "location.hash === '#dau-truong' ? 'arena'"
    assert a in s, 'App.jsx: không thấy hash #dau-truong'
    s = s.replace(a, "location.hash === '#dau-truong' || location.hash === '#the-thao' ? 'arena'", 1)
    m = re.search(r"\n(\s*)const \[mode, setMode\] = useState\(", s[s.index("\nfunction App("):]); assert m   # chỉ trong App (bài 10 có SongBox cũng dùng mode)
    m = re.search(r"\n(\s*)const \[mode, setMode\] = useState\(", s[s.index("\nfunction App("):]); off = s.index("\nfunction App(")
    class _M:
        def __init__(s2, mm): s2.mm = mm
        def start(s2): return off + s2.mm.start()
        def group(s2, k): return s2.mm.group(k)
    m = _M(m)
    s = s[:m.start()] + f"\n{m.group(1)}const [arenaSub, setArenaSub] = useState(() => (location.hash === '#the-thao' ? 'sport' : location.hash === '#dau-truong' ? 'action' : (store.get('rq-arena-sub') || 'action')));\n{m.group(1)}useEffect(() => {{ store.set('rq-arena-sub', arenaSub); }}, [arenaSub]);" + s[m.start():]
    m = re.search(r"\? <Arena lessonId=\{LESSON_ID\} questions=\{QUESTIONS\} vocab=\{VOCAB\} bg=\{([^}]*\}?)\} Sound=\{Sound\} />", s); assert m, 'App.jsx: không thấy <Arena>'
    arena = m.group(0)[2:]
    sw = ("? <>\n              <div className=\"max-w-5xl mx-auto px-2 pt-2 flex gap-2 justify-center\" data-arena-switch>\n"
          "                <button type=\"button\" aria-pressed={arenaSub === 'action'} onClick={() => { Sound.play('click'); setArenaSub('action'); }} data-sub=\"action\" className={`font-pixel text-xl min-h-[44px] px-3 border-4 border-black shadow-[0_0_0_3px_#fff] ${arenaSub === 'action' ? 'bg-yellow-300 text-black' : 'bg-slate-800 text-white'}`}>⚔️ HÀNH ĐỘNG <span className=\"hidden sm:inline text-lg\">(xe tăng · võ sĩ)</span></button>\n"
          "                <button type=\"button\" aria-pressed={arenaSub === 'sport'} onClick={() => { Sound.play('click'); setArenaSub('sport'); }} data-sub=\"sport\" className={`font-pixel text-xl min-h-[44px] px-3 border-4 border-black shadow-[0_0_0_3px_#fff] ${arenaSub === 'sport' ? 'bg-yellow-300 text-black' : 'bg-slate-800 text-white'}`}>🏆 THỂ THAO <span className=\"hidden sm:inline text-lg\">(⚽ 🏃 🏀)</span></button>\n"
          "              </div>\n"
          "              {arenaSub === 'sport' ? <Sports lessonId={LESSON_ID} questions={QUESTIONS} vocab={VOCAB} Sound={Sound} /> : " + arena + "}\n            </>")
    s = s[:m.start()] + sw + s[m.end():]
    s = s.replace("mode === 'arena' ? '#dau-truong'", "mode === 'arena' ? (arenaSub === 'sport' ? '#the-thao' : '#dau-truong')", 1)
    s = re.sub(r"(history\.replaceState\(null, '', mode === 'lesson'.*?\}, \[mode)\]", r"\1, arenaSub]", s, count=1)
    open(p, 'w').write(s)
print('sports ok:', D, '| store:', 'const store' in s or 'store =' in s)
