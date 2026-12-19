#!/usr/bin/env python3
"""Gắn GAME JUICE (xu, cửa hàng skin, gacha thú cưng, Fever x3, 3 kỹ năng, chữ bay, rung, pháo giấy)
vào một bài đã có tab 4 + 5 (chạy tools/add-games.py trước).
Cách dùng: python3 tools/add-juice.py <thư mục dựng bài>   (chạy lại nhiều lần không sao)"""
import os, re, shutil, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
D = sys.argv[1]; S = os.path.join(D, 'src')
if os.path.isdir(os.path.join(S, 'juice')): shutil.rmtree(os.path.join(S, 'juice'))
shutil.copytree(os.path.join(ROOT, 'juice'), os.path.join(S, 'juice'))   # Juice.jsx + ảnh thú cưng / trứng

def patch(path, pairs, mark):
    p = os.path.join(S, path); s = open(p).read()
    if mark in s or 'runReset' in s: return   # đã có Juice (hoặc đã là bản arcade nâng cấp chép từ bài 40)
    for it in pairs:
        if callable(it): s = it(s); continue
        a, b = it
        assert a in s, f'{path}: không thấy {a[:70]!r}'
        s = s.replace(a, b, 1)
    open(p, 'w').write(s)

# ---------- arcade/common.jsx ----------
patch('arcade/common.jsx', [
    ("export const LEVELS", "import { Juice, PowerBar, useJuice, skinDraw, canvasSpot } from '../juice/Juice.jsx';  // JUICE\nexport { Juice, skinDraw, canvasSpot };\nexport const LEVELS"),
    ("const f = now => { const dt = last ? Math.min(50, now - last) : 16; last = now; g.setTransform(CK, 0, 0, CK, 0, 0); g.imageSmoothingEnabled = false; fn.current(g, now, dt); raf = requestAnimationFrame(f); };",
     "let lastR = 0; const f = rnow => { const now = Juice.now(), dt = last ? Math.min(50, now - last) : 16, rdt = lastR ? Math.min(50, rnow - lastR) : 16; last = now; lastR = rnow; g.setTransform(CK, 0, 0, CK, 0, 0); g.imageSmoothingEnabled = false; fn.current(g, now, dt, rnow, rdt); raf = requestAnimationFrame(f); };"),
    ("export function burst(parts, x, y, n, cols, sp = 1.6) { const now = performance.now();", "export function burst(parts, x, y, n, cols, sp = 1.6) { const now = Juice.now();"),
    ("export function Frame({ title, onBack, score, hi, cvRef, onPointer, children, top, overlay, canvasProps = {} }) {\n  return (",
     "export function Frame({ title, onBack, score, hi, cvRef, onPointer, children, top, overlay, canvasProps = {}, q, powers = true }) {\n  useJuice(); useEffect(() => { Juice.resetRun(); }, []);\n  return ("),
    ('<div className="relative w-full mx-auto aspect-video bg-black border-4 border-white" style',
     '<div data-juice-frame className="relative w-full mx-auto aspect-video bg-black border-4 border-white" style'),
    ("        {overlay}\n      </div>\n      <div className=\"bg-black border-4 border-t-0 border-white px-2 py-2\">{children}</div>",
     "        {Juice.frozen() && <div className=\"absolute inset-0 pointer-events-none bg-cyan-300/20 shadow-[inset_0_0_0_4px_#bff3ff]\" data-frozen />}\n        {overlay}\n      </div>\n      <div className=\"bg-black border-4 border-t-0 border-white px-2 py-2\">{children}\n        {powers && <PowerBar className=\"mt-2\" fiftyOk={!!q && q.opts.length > 2 && !q.hidden} onFifty={() => { if (q) q.hidden = Juice.hideFor(q.opts.length, q.good); }} />}</div>"),
    ("export function QBox({ q, onPick, disabled, reveal, picked, compact }) {\n  if (!q) return null;",
     "export function QBox({ q, onPick, disabled, reveal, picked, compact }) {\n  useJuice();\n  if (!q) return null; const hid = q.hidden || [];"),
    ("return <button key={i} type=\"button\" data-i={i} data-ok={i === q.good ? 1 : 0} disabled={disabled}",
     "return <button key={i} type=\"button\" data-i={i} data-ok={i === q.good ? 1 : 0} data-hidden={hid.includes(i) ? 1 : 0} disabled={disabled || hid.includes(i)}"),
    ("className={`text-left border-2 px-2 py-1 min-h-[44px] text-[14px] sm:text-[16px] leading-tight flex gap-2 items-center ${st}`}>",
     "className={`text-left border-2 px-2 py-1 min-h-[44px] text-[14px] sm:text-[16px] leading-tight flex gap-2 items-center ${st} ${hid.includes(i) ? 'invisible' : ''}`}>"),
    ("export function Legend({ q }) {\n  if (!q) return null;", "export function Legend({ q }) {\n  useJuice();\n  if (!q) return null; const hid = q.hidden || [];"),
    ('{q.opts.map((o, i) => <p key={i} className="leading-tight"><b className="font-pixel text-lg text-yellow-300">{LETTERS[i]}.</b> {plain(o)}</p>)}\n      </div>\n    </div>\n  );\n}\nexport function GameOver',
     '{q.opts.map((o, i) => <p key={i} className={`leading-tight ${hid.includes(i) ? \'line-through opacity-30\' : \'\'}`}><b className="font-pixel text-lg text-yellow-300">{LETTERS[i]}.</b> {plain(o)}</p>)}\n      </div>\n    </div>\n  );\n}\nexport function GameOver'),
    ("export function GameOver({ score, best, win, onAgain, onBack, extra }) {\n  return (",
     "export function GameOver({ score, best, win, onAgain, onBack, extra }) {\n  useEffect(() => { if (win || best) Juice.win(); }, []); // eslint-disable-line react-hooks/exhaustive-deps\n  return ("),
], 'JUICE')

def games(name, pairs, again=("const again = () => {", "const again = () => { Juice.resetRun();")):
    def nowify(s):
        head, body = s.split('\n', 1)
        return head + '\n' + body.replace('performance.now()', 'Juice.now()')
    def imp(s):
        return re.sub(r"(import \{ React,)", r"\1 Juice, skinDraw, canvasSpot,", s, count=1)
    patch(f'arcade/{name}.jsx', [imp, nowify, again] + pairs, 'Juice.resetRun')

# 🔨 Đập chuột
games('Whack', [
    ("<Frame title=", "<Frame q={q} title="),
    ("s.hammer = { x: p.x, y: p.y, t0: now };", "s.hammer = { x: p.x, y: p.y, t0: performance.now() };"),
    ("if (m.i === s.q.good) { m.stun = now; const pts = m.gold ? 300 : 100; s.score += pts;",
     "if (m.i === s.q.good) { m.stun = now; const pts0 = m.gold ? 300 : 100, mm = Juice.correct({ points: pts0, at: canvasSpot(cvRef.current, m.h.x, m.h.y - 30) }), pts = pts0 * mm; s.score += pts;"),
    ("s.msg = m.gold ? '+300 CHUỘT VÀNG!' : '+100 BỐP!';", "s.msg = m.gold ? `+${pts} CHUỘT VÀNG!` : `+${pts} BỐP!`;"),
    ("else { m.stun = now; m.wrong = true; s.lives--;", "else if (!Juice.wrong({ at: canvasSpot(cvRef.current, m.h.x, m.h.y - 30) })) { m.stun = now; m.wrong = true; s.msg = '🛡️ KHIÊN CHẶN!'; s.msgT = now; }\n    else { m.stun = now; m.wrong = true; s.lives--;"),
    ("const i = !hasGood && now > s.needGood ? s.q.good : Math.floor(Math.random() * s.q.opts.length);",
     "const hid = s.q.hidden || [], okI = s.q.opts.map((_, j) => j).filter(j => !hid.includes(j)); const i = !hasGood && now > s.needGood ? s.q.good : okI[Math.floor(Math.random() * okI.length)];"),
    ("// vẽ hang + chuột", "if (s.q && s.q.hidden) s.moles = s.moles.filter(m => m.stun || !s.q.hidden.includes(m.i));\n    // vẽ hang + chuột"),
    ("if (s.hammer && now - s.hammer.t0 < 250) { const k = (now - s.hammer.t0) / 250; cell(g, SPR.mole, 3, 2, s.hammer.x + 12, s.hammer.y + 14, 34, { rot: -0.9 + Math.min(1, k * 3) * 0.9 }); }",
     "const rn = performance.now(); if (s.hammer && rn - s.hammer.t0 < 250) { const k = (rn - s.hammer.t0) / 250; skinDraw(g, gg => cell(gg, SPR.mole, 3, 2, s.hammer.x + 12, s.hammer.y + 14, 34, { rot: -0.9 + Math.min(1, k * 3) * 0.9 }), { x: s.hammer.x + 12, y: s.hammer.y + 14 }); }"),
])
# ☄️ Thiên thạch: phi thuyền vẫn bay/bắn khi Đóng Băng, chỉ thiên thạch & UFO đứng yên
games('Meteor', [
    ("<Frame title=", "<Frame q={q} title="),
    ("useLoop(cvRef, (g, now, dt) => {", "useLoop(cvRef, (g, now, dt, rnow, rdt) => {"),
    ("const k = s.keys; if (k.arrowleft || k.a) s.x -= 0.16 * dt; if (k.arrowright || k.d) s.x += 0.16 * dt;", "const k = s.keys; if (k.arrowleft || k.a) s.x -= 0.16 * rdt; if (k.arrowright || k.d) s.x += 0.16 * rdt;"),
    ("if (s.tx != null) s.x += Math.max(-0.2 * dt, Math.min(0.2 * dt, s.tx - s.x));", "if (s.tx != null) s.x += Math.max(-0.2 * rdt, Math.min(0.2 * rdt, s.tx - s.x));"),
    ("if (now - s.fireT > 330) { s.fireT = now;", "if (rnow - s.fireT > 330) { s.fireT = rnow;"),
    ("const l = s.lasers[i]; l.y -= 0.32 * dt;", "const l = s.lasers[i]; l.y -= 0.32 * rdt;"),
    ("if (r.i === s.q.good) { s.score += 100; s.flash = now; s.msg = '+100 CHÍNH XÁC!';",
     "if (r.i === s.q.good) { const mm = Juice.correct({ points: 100, at: canvasSpot(cvRef.current, r.x, r.y) }); s.score += 100 * mm; s.flash = now; s.msg = `+${100 * mm} CHÍNH XÁC!`; Juice.boom(false);"),
    ("else { hurt(`SAI! ${LETTERS[r.i]} không đúng`);", "else if (!Juice.wrong({ at: canvasSpot(cvRef.current, r.x, r.y) })) { s.msg = '🛡️ KHIÊN CHẶN!'; s.msgT = now; }\n        else { hurt(`SAI! ${LETTERS[r.i]} không đúng`);"),
    ("if (r.i === s.q.good) { s.rocks = [];", "if (r.i === s.q.good) { Juice.miss(); s.rocks = [];"),
    ("// thiên thạch", "if (s.q && s.q.hidden) s.rocks = s.rocks.filter(rk => !s.q.hidden.includes(rk.i));\n    // thiên thạch"),
    ("if (!s.over) cell(g, SPR.shoot, 4, 0, s.x, 172, 24) || (g.fillStyle = '#ddd', g.fillRect(s.x - 8, 152, 16, 18));",
     "if (!s.over) skinDraw(g, gg => cell(gg, SPR.shoot, 4, 0, s.x, 172, 24) || (gg.fillStyle = '#ddd', gg.fillRect(s.x - 8, 152, 16, 18)), { x: s.x, y: 172 });"),
])
# ✈️ Không chiến
games('SkyFighter', [
    ("<Frame title=", "<Frame q={q} title="),
    ("useLoop(cvRef, (g, now, dt) => {", "useLoop(cvRef, (g, now, dt, rnow, rdt) => {"),
    ("const k = s.keys, v = 0.16 * dt;", "const k = s.keys, v = 0.16 * rdt;"),
    ("if (s.tx != null) { s.x += Math.max(-0.22 * dt, Math.min(0.22 * dt, s.tx - s.x)); s.y += Math.max(-0.22 * dt, Math.min(0.22 * dt, s.ty - s.y)); }",
     "if (s.tx != null) { s.x += Math.max(-0.22 * rdt, Math.min(0.22 * rdt, s.tx - s.x)); s.y += Math.max(-0.22 * rdt, Math.min(0.22 * rdt, s.ty - s.y)); }"),
    ("if (now - s.fireT > 170) { s.fireT = now;", "if (rnow - s.fireT > 170) { s.fireT = rnow;"),
    ("const b = s.bullets[i]; b.y -= 0.35 * dt;", "const b = s.bullets[i]; b.y -= 0.35 * rdt;"),
    ("if (f.i === s.q.good) { s.score += 100; s.wave = { x: f.x, y: f.y, t0: now }; s.msg = '+100 HẠ ĐÚNG!';",
     "if (f.i === s.q.good) { const mm = Juice.correct({ points: 100, at: canvasSpot(cvRef.current, f.x, f.y) }); s.score += 100 * mm; s.wave = { x: f.x, y: f.y, t0: now }; s.msg = `+${100 * mm} HẠ ĐÚNG!`; Juice.boom(true);"),
    ("else { hurt(`SAI! ${LETTERS[f.i]} không đúng`);", "else if (!Juice.wrong({ at: canvasSpot(cvRef.current, f.x, f.y) })) { s.msg = '🛡️ KHIÊN CHẶN!'; s.msgT = now; }\n        else { hurt(`SAI! ${LETTERS[f.i]} không đúng`);"),
    ("// đạn ta", "if (s.q && s.q.hidden) s.foes = s.foes.filter(o => !s.q.hidden.includes(o.i));\n    // đạn ta"),
    ("cell(g, SPR.shoot, 4, 2, s.x, s.y, 24) || (g.fillStyle = '#e63946', g.fillRect(s.x - 8, s.y - 20, 16, 20));",
     "skinDraw(g, gg => cell(gg, SPR.shoot, 4, 2, s.x, s.y, 24) || (gg.fillStyle = '#e63946', gg.fillRect(s.x - 8, s.y - 20, 16, 20)), { x: s.x, y: s.y });"),
])
# 🏰 Thủ thành: Fever x2 vàng
games('TowerDefense', [
    ("<Frame title=", "<Frame q={q} title="),
    ("if (i === q.good) { s.combo++; const g = 50 + (s.combo >= 2 ? 20 : 0); s.gold += g;",
     "if (i === q.good) { s.combo++; const mm = Juice.correct({ points: 50 + (s.combo >= 2 ? 20 : 0) }), g = (50 + (s.combo >= 2 ? 20 : 0)) * mm; s.gold += g;"),
    ("else { s.combo = 0; sfx('wrong'); say('SAI RỒI! 0 VÀNG');", "else if (!Juice.wrong()) { sfx('click'); say('🛡️ KHIÊN CHẶN! Giữ COMBO'); }\n    else { s.combo = 0; sfx('wrong'); say('SAI RỒI! 0 VÀNG');"),
    ("cell(g, SPR.td, 5, t.cell, t.x, t.y + 4, 30) || (g.fillStyle = '#777', g.fillRect(t.x - 7, t.y - 22, 14, 26));",
     "skinDraw(g, gg => cell(gg, SPR.td, 5, t.cell, t.x, t.y + 4, 30) || (gg.fillStyle = '#777', gg.fillRect(t.x - 7, t.y - 22, 14, 26)), { x: t.x, y: t.y + 4 });"),
])
# 🎣 Câu cá: Fever x2 kg
games('Fishing', [
    ("<Frame title=", "<Frame q={q} title="),
    ("const good = i === q.good, a = A.current; a.deadline = 0;", "const a = A.current; a.deadline = 0; let good = i === q.good, mm = 1, blocked = false;\n    if (good) mm = Juice.correct({ quiet: true }); else if (i === -9) Juice.miss(); else blocked = !Juice.wrong();"),
    ("let kg = item.w();", "let kg = item.w() * mm;"),
    ("else { a.txt = item.star ?", "else { if (mm > 1 && !item.star) Juice.float(`🔥 x2 = ${kg} kg!`, null, '#ffb703', 30); a.txt = item.star ?"),
    ("    } else {\n      sfx('wrong'); talk(i === -9", "    } else if (blocked) {\n      sfx('click'); talk('Khiên đã chặn! Không mất lượt, câu mới nhé.'); a.txt = '🛡️ KHIÊN CHẶN! Không mất lượt'; a.txtT = performance.now();\n      setTimeout(() => { setBusy(false); setPicked(-1); ask(); }, 900); return;\n    } else {\n      sfx('wrong'); talk(i === -9"),
    ("cell(g, SPR.boat, 1, 0, 80, by, 64)", "skinDraw(g, gg => cell(gg, SPR.boat, 1, 0, 80, by, 64), { x: 80, y: by })"),
    ("sfx('win'); const sc = mode === 'solo'", "sfx('win'); Juice.win(); const sc = mode === 'solo'"),
], again=("const start = m => { sfx('click');", "const start = m => { Juice.resetRun(); sfx('click');"))
print('arcade ok')

# ---------- Arena.jsx (⚔️ Đấu Trường): kỹ năng chỉ ở chế độ đấu với máy; xu cho mọi câu đúng của người chơi ----------
def arena_now(s):
    head, body = s.split("import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';", 1)
    return head + "import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';\nimport { Juice, PowerBar, useJuice, skinDraw } from './juice/Juice.jsx';  // JUICE" + body.replace('performance.now()', 'Juice.now()')
patch('Arena.jsx', [
    arena_now,
    ("const frame = now => {", "const frame = () => { const now = Juice.now();"),
    ("if (Juice.now() < s.lock[1]) { cpuTry(", "if (Juice.frozen()) { cpuTry(qid, 300); return; }\n    if (Juice.now() < s.lock[1]) { cpuTry("),
    ("s.q = nq; s.open = true;", "nq.hidden = null; s.q = nq; s.open = true;"),
    ("poolRef.current = shuffle(pool0); setQ(null); setScreen('battle');", "Juice.resetRun(['me', 'p2']); poolRef.current = shuffle(pool0); setQ(null); setScreen('battle');"),
    ("sfx('boom'); if (big) s.flashT = now;", "sfx('boom'); if (big) { s.flashT = now; Juice.boom(true); }"),
    ("later(1300, () => { s.banner = { txt: 'VICTORY!'", "later(1300, () => { if (!(cpuRef.current.on && s.winner === 1)) Juice.win(); s.banner = { txt: 'VICTORY!'"),
    ("if (now < s.lock[p] || i >= s.q.opts.length) return;", "if (now < s.lock[p] || i >= s.q.opts.length || (p === 0 && s.q.hidden && s.q.hidden.includes(i))) return;"),
    ("s.open = false; attack(p);", "s.open = false; if (!fromCpu) Juice.correct({ who: p ? 'p2' : 'me' }); attack(p);"),
    ("s.lock[p] = now + LOCK; s.ult[p] = 0; sfx('wrong');", "if (!fromCpu && !Juice.wrong({ who: p ? 'p2' : 'me' })) { setHud(h => ({ ...h, msg: '🛡️ Khiên đã chặn 1 lần sai — không mất HP!' })); return; }\n    s.lock[p] = now + LOCK; s.ult[p] = 0; sfx('wrong');"),
    ("if (now >= s.deadline) { s.open = false;", "if (now >= s.deadline) { s.open = false; Juice.miss({ who: 'me' }); Juice.miss({ who: 'p2' });"),
    ("if (s.mode === 'tank') drawTank(g, posX(p) + kb, p, P_COL[p], st, now); else drawFighter(g, posX(p) + kb, p, P_COL[p], st, now);",
     "const dr = gg => (s.mode === 'tank' ? drawTank(gg, posX(p) + kb, p, P_COL[p], st, now) : drawFighter(gg, posX(p) + kb, p, P_COL[p], st, now)); if (p === 0) skinDraw(g, dr, { x: posX(p) + kb, y: GROUND }); else dr(g);"),
    ("${st} ${locked ? 'opacity-40' : ''}`}>", "${st} ${locked ? 'opacity-40' : ''} ${p === 0 && q && q.hidden && q.hidden.includes(i) ? 'invisible' : ''}`}>"),
    ('<div className="relative w-full mx-auto aspect-video bg-black border-4 border-white shadow-[8px_8px_0_#000]" style={{ maxWidth: \'max(320px, calc((100dvh - 340px) * 16 / 9))\' }}>\n        <canvas ref={cvRef} width={AW * AK}',
     '<div data-juice-frame className="relative w-full mx-auto aspect-video bg-black border-4 border-white shadow-[8px_8px_0_#000]" style={{ maxWidth: \'max(320px, calc((100dvh - 340px) * 16 / 9))\' }}>\n        {Juice.frozen() && <div className="absolute inset-0 pointer-events-none bg-cyan-300/20 shadow-[inset_0_0_0_4px_#bff3ff]" data-frozen />}\n        <canvas ref={cvRef} width={AW * AK}'),
    ('<div className="flex flex-col gap-1">{Array.from({ length: n }, (_, i) => optBtn(p, i))}</div>',
     '<div className="flex flex-col gap-1">{Array.from({ length: n }, (_, i) => optBtn(p, i))}</div>\n              {p === 0 && vs === \'cpu\' && <PowerBar className="mt-2" fiftyOk={!!q && q.opts.length > 2 && !q.hidden && !hud.reveal} onFifty={() => { if (q) q.hidden = Juice.hideFor(q.opts.length, q.opts.indexOf(q.ans)); }} />}'),
    (lambda s: re.sub(r"(function Arena\([^)]*\) \{\n)", r"\1  useJuice();\n", s, count=1)),
], 'JUICE')
assert 'useJuice();' in open(os.path.join(S, 'Arena.jsx')).read(), 'Arena: chưa gắn useJuice'

# ---------- App.jsx: thanh header + Game Bài Học (khung chung của các bài kiểu cũ) ----------
HEAD = [
    ("import Arcade from './arcade/Hub.jsx';", "import Arcade from './arcade/Hub.jsx';\nimport { Juice, JuiceHeader, PowerBar, useJuice } from './juice/Juice.jsx';  // JUICE"),
    (lambda s: re.sub(r"(\n(\s*)<button type=\"button\" className=\{icon\} onClick=\{\(\) => \{ Sound\.play\('click'\); setModal\(true\))", r"\n\2<JuiceHeader />\1", s, count=1)
        if "className={icon} onClick={() => { Sound.play('click'); setModal(true)" in s
        else re.sub(r"(\n(\s*)<button type=\"button\"[^\n]*aria-pressed=\{muted\})", r"\n\2<JuiceHeader />\1", s, count=1)),
]
LESSON = [
    ("const [combo, setCombo] = useState(0);", "const [combo, setCombo] = useState(0);\n  const [hide, setHide] = useState([]), [blocked, setBlocked] = useState(false); useJuice(); useEffect(() => { Juice.resetRun(); }, []);"),
    (lambda s: re.sub(r"if \(ok\) \{ const c = combo \+ 1; setCombo\(c\); setBest\(b => Math\.max\(b, c\)\); setScore\(s => s \+ 100 \+ 50 \* \(c - 1\)\);",
                      "if (ok) { const c = combo + 1, mm = Juice.correct({ points: 100 + 50 * (c - 1) }); setCombo(c); setBest(b => Math.max(b, c)); setScore(s => s + (100 + 50 * (c - 1)) * mm);", s, count=1)),
    ("else { setCombo(0); setHearts(h => h - 1);", "else if (!Juice.wrong()) { setBlocked(true); Sound.play('click'); }\n    else { setCombo(0); setHearts(h => h - 1);"),
    ("setIdx(i => i + 1); setPicked(null);", "setIdx(i => i + 1); setPicked(null); setHide([]); setBlocked(false);"),
    ("setOver(true); setFocus(-1);", "setOver(true); setFocus(-1); if (hearts > 0) Juice.win();"),
    ("setIdx(0); setPicked(null);", "Juice.resetRun(); setHide([]); setBlocked(false); setIdx(0); setPicked(null);"),
    ("disabled={done} onClick={() => choose(o)} className={optCls(o)}", "disabled={done || hide.includes(i)} onClick={() => choose(o)} className={`${optCls(o)} ${hide.includes(i) ? 'invisible' : ''}`}"),
    (lambda s: re.sub(r"(\n(\s*)<div className=\{Q\.type === 'mc'[^?\n]*\? 'grid gap-2')", r"\n\2<PowerBar className='mb-3' freezeOk={false} fiftyOk={opts.length > 2 && !done && !hide.length} onFifty={() => setHide(Juice.hideFor(opts.length, opts.indexOf(Q.answer)))} />\1", s, count=1)),
    (": 'CHƯA ĐÚNG! −1 ♥'", ": blocked ? '🛡️ KHIÊN ĐÃ CHẶN! Không mất tim, giữ COMBO' : 'CHƯA ĐÚNG! −1 ♥'"),
    (lambda s: re.sub(r"(<span className=\{combo > 1 \? 'text-orange-300' : 'text-slate-400'\}>COMBO x\{combo\}</span>)", r"\1\n            {Juice.fever() && <span className='text-orange-400 animate-pulse' data-fever>🔥 FEVER x2</span>}", s, count=1)),
    ('<section className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">', '<section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">'),
]

def apply(s, pairs):
    for it in pairs:
        if callable(it): t = it(s); assert t != s, 'regex không khớp'; s = t; continue
        a, b = it; assert a in s, f'không thấy {a[:60]!r}'; s = s.replace(a, b, 1)
    return s
pa = os.path.join(S, 'App.jsx'); a = open(pa).read(); LESSON_OK = None
if 'juice/Juice.jsx' not in a:
    a = apply(a, HEAD)
    try: a = apply(a, LESSON); LESSON_OK = True
    except AssertionError as e: LESSON_OK = False; print('  ! Game Bài Học khác khung, chỉ gắn header + mini-game:', e)
    open(pa, 'w').write(a)
assert '<JuiceHeader />' in a, 'App.jsx: thiếu JuiceHeader'

# Sổ tay lỗi sai + Xếp câu cần câu của bài đọc: truyền SENTENCES vào Khu Vui Chơi
OLD = '<Arcade lessonId={LESSON_ID} questions={QUESTIONS} vocab={VOCAB} Sound={Sound} />'
if OLD in a:
    if 'const SENTENCES' in a: a = a.replace(OLD, '<Arcade lessonId={LESSON_ID} questions={QUESTIONS} vocab={VOCAB} sentences={SENTENCES} Sound={Sound} />')
    elif 'const PRACTICE_TEXTS' in a: a = a.replace(OLD, '<Arcade lessonId={LESSON_ID} questions={QUESTIONS} vocab={VOCAB} sentences={PRACTICE_TEXTS} evIdx={false} Sound={Sound} />')
    open(pa, 'w').write(a)
print('juice ok:', D, '· game bài học:', {True: 'có', False: 'KHÔNG (khác khung)', None: 'đã có'}[LESSON_OK], '· câu:', 'SENTENCES' if 'sentences={SENTENCES}' in a else 'PRACTICE_TEXTS' if 'sentences={PRACTICE_TEXTS}' in a else 'không')
