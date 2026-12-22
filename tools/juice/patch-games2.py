import sys,re,os
D=sys.argv[1]
def ed(f,*rs):
    p=f'{D}/{f}'; s=open(p).read()
    for a,b,*n in rs:
        n=n[0] if n else 1; assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('arcade/common.jsx',("FXL.draw(g, rdt); raf =","FXL.draw(g, rdt); Juice.skinLayer(g); raf ="),
 ("useJuice(); useEffect(() => { runReset(); FXL.clear(); }, []);","useJuice(); useEffect(() => { runReset(); FXL.clear(); Juice.skinClear(); Juice.playing(true); return () => Juice.playing(false); }, []);"))
p=f'{D}/arcade/Meteor.jsx'; s=open(p).read()
s,n=re.subn(r"FXL\.add\(FX\.CRIT, \{ x: ([\w.]+), y: ([\w.]+) \}\);",r"FXL.add(FX.CRIT, { x: \1, y: \2 }); Juice.hit(\1, \2);",s); assert n>=2,n
s=s.replace("r.y += r.vy * dt / 1000;","r.y += r.vy * Juice.fall() * dt / 1000;"); assert 'Juice.fall()' in s; open(p,'w').write(s)
p=f'{D}/arcade/SkyFighter.jsx'; s=open(p).read()
s,n=re.subn(r"FXL\.add\(FX\.CRIT, \{ x: ([\w.]+), y: ([\w.]+) \}\);",r"FXL.add(FX.CRIT, { x: \1, y: \2 }); Juice.hit(\1, \2);",s); assert n>=2,n
s=s.replace("o.y += o.vy * dt / 1000;","o.y += o.vy * Juice.fall() * dt / 1000;"); assert 'Juice.fall()' in s; open(p,'w').write(s)
ed('arcade/TowerDefense.jsx',("{ x: t.x, y: t.y + 4 });","{ x: t.x, y: t.y + 4, still: true });"),("FXL.sprite('boom', { x: b.tx, y: b.ty + 8 });","FXL.sprite('boom', { x: b.tx, y: b.ty + 8 }); Juice.hit(b.tx, b.ty);"))
ed('arcade/Fishing.jsx',("{ x: 80, y: by })","{ x: 80, y: by, dx: -1 })"))
ed('arcade/Whack.jsx',("m.stun = now; const pts0","Juice.hit(m.h.x, m.h.y - 14); m.stun = now; const pts0"))
ed('Arena.jsx',("if (p === 0) skinDraw(g, dr, { x: posX(p) + kb, y: GROUND }); else dr(g);","if (p === (nr.current.on ? nr.current.me : 0)) skinDraw(g, dr, { x: posX(p) + kb, y: GROUND - 3, dx: p ? 1 : -1 }); else dr(g);"),
 ("AFX.draw(g, rn - (s.fxT || rn));","AFX.draw(g, rn - (s.fxT || rn)); Juice.skinLayer(g);"),
 ("big ? 2.6 : 1.8, big ? 3 : 2);\n    sfx('boom'); if (big)","big ? 2.6 : 1.8, big ? 3 : 2); if (p !== (nr.current.on ? nr.current.me : 0)) Juice.hit(posX(p), GROUND - 20);\n    sfx('boom'); if (big)"),
 ("Juice.resetRun(['me', 'p2']); AFX.clear();","Juice.resetRun(['me', 'p2']); Juice.playing(true); Juice.skinClear(); AFX.clear();"),
 ("  useJuice();\n","  useJuice(); useEffect(() => () => Juice.playing(false), []);\n"))
ed('sports/Sports.jsx',("poolRef.current = shuffle(pool0); Juice.resetRun(['me', 'p2']);","poolRef.current = shuffle(pool0); Juice.resetRun(['me', 'p2']); Juice.playing(true);"))
ed('Practice.jsx',("import { Gate } from './gate/Gate.jsx';   // GATE","import { Gate } from './gate/Gate.jsx';   // GATE\nimport { Juice } from './juice/Juice.jsx';   // JUICE: luyện tập cộng Điểm Ấm + nhiệm vụ (không cộng xu)"),
 ("    Sound.play(ok ? 'correct' : 'wrong');","    Sound.play(ok ? 'correct' : 'wrong'); if (ok) Juice.correct({ coins: false, quiet: true }); else Juice.miss();"))
print('games2 ok')
