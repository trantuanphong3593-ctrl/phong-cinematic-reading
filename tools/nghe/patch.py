"""Gắn "nghe hết rồi mới qua" (nghe.js) vào src/ của các bài:  python3 tools/nghe/patch.py <src> [<src> ...]   (chạy lại nhiều lần không sao)"""
import sys,re,shutil,pathlib
H=pathlib.Path(__file__).resolve().parent; IMP="import { Nghe } from './nghe.js';   // nghe hết rồi mới qua\n"
def one(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:90]); return s.replace(a,b)
def app(f,intro_only=False):
    s=f.read_text(encoding='utf8')
    if 'nghe.js' in s: return
    m=re.search(r'^import React.*\n',s,re.M); s=s[:m.end()]+IMP+s[m.end():]
    return body(s,f)
def body(s,f):
    if 'voice(key, text) {' in s:
        s=re.sub(r'(voice|voiceA|vo) = new Audio\(src\);',lambda m:m.group(0)+f' Nghe.start({m.group(1)});',s,count=1); assert 'Nghe.start(' in s,f
        s,n=re.subn(r'(api|this)\.stopVoice\(\); if \(muted\) return;',r'\1.stopVoice(); if (muted) { Nghe.im(VOICE[key], text); return; }',s); assert n==1,(f,n)
    s,c=re.subn(r'const chain = \(list, (\w+)\) => \{ let t = 0; .*\};',lambda m:f"const chain = (list, {m[1]}) => Nghe.chain(list, say, {m[1]}, id => timers.current.push(id), started, () => {{ clearLater(); chain(list, {m[1]}); }});   // câu trước đọc hết mới sang câu sau",s)
    s,n=re.subn(r'const (say|talk) = useCallback\((\w+) => \{ ',lambda m:f"const {m[1]} = useCallback({m[2]} => {{ if (Nghe.cho(() => {m[1]}({m[2]}))) return; Nghe.moi(started, () => {m[1]}({m[2]})); ",s)
    a='const say = useCallback((s, speak = true) => { '
    if a in s: s=s.replace(a,a+'if (Nghe.cho(() => say(s, speak))) return; if (!speak) Nghe.moi({ current: false }, () => say(s)); '); n+=1   # bài 5
    s,g=re.subn(r'const go = useCallback\(name => \{ ',"const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); ",s)
    s,w=re.subn(r'(<Intro [^\n]*?/>)',r'<div data-nghe>\1</div>',s)
    print(f.parts[-3] if f.parts[-2]=='src' else f.name,'chain',c,'say',n,'go',g,'Intro',w); return s
def boqua(f):   # thanh "Bỏ qua" cho học sinh đã xem hết một lần (26/12)
    s=f.read_text(encoding='utf8')
    if 'BoQua.jsx' not in s and '<div data-nghe><Intro' in s:
        s=one(s,IMP,IMP+"import { BoQua } from './BoQua.jsx';   // nút Bỏ qua cho em đã xem hết 1 lần\n")
        s=one(s,'<div data-nghe><Intro',"<BoQua id={LESSON_ID} Sound={Sound} onLesson={() => switchTo('lesson')} /><div data-nghe><Intro")
        s=one(s,'topVoice(); if (muted) { Nghe.im(','topVoice(); if (Nghe.cam()) return; if (muted) { Nghe.im('); f.write_text(s,encoding='utf8'); print('bỏ qua',f.parts[-3])
if __name__=='__main__':
    for d in sys.argv[1:]:
        S=pathlib.Path(d); shutil.copy(H/'nghe.js',S/'nghe.js'); s=app(S/'App.jsx')
        if s: (S/'App.jsx').write_text(s,encoding='utf8')
        shutil.copy(H/'BoQua.jsx',S/'BoQua.jsx'); boqua(S/'App.jsx')
        p=S/'Practice.jsx'; z=p.read_text(encoding='utf8')
        if 'nghe.js' not in z:   # thẻ từ: nghe hết từ mới lật sang thẻ khác
            i=z.index('\nimport ')+1; z=z[:i]+IMP+z[i:]
            z=one(z,"const a = new Audio(src); cur.current = a;","const a = new Audio(src); cur.current = a; Nghe.start(a);")
            z=one(z,'<div data-mode="flash">','<div data-mode="flash" data-nghe>'); z=one(z,"setBack(b => !b); Sound.play('pop'); }} data-card","setBack(b => !b); Sound.play('pop'); }} data-card data-nghe-ok")
            p.write_text(z,encoding='utf8')
