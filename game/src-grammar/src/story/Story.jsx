/* 1. 🕵️ CỐT TRUYỆN — canvas 320x180 phóng to (pixelated) + hộp thoại RPG chữ chạy, song ngữ. 5 cảnh trong topics/<chủ điểm>/data.js; đồ vật, vai phụ vẽ ở look.jsx */
import { Rich } from '../mark.jsx';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { SCENES, TOPIC, UI } from '@topic/data.js';
import * as LOOK from '@topic/look.jsx';
import { cellsOf, LEO_N, HERO_N } from '../assets.jsx';
import { drawHero } from '../draw.js';
import { Juice, canvasSpot } from '../juice/Juice.jsx';
import { Sound } from '../sound.js';

const { WHO, BG, drawLeo, drawBack, drawFront } = LOOK, W = 320, H = 180, FLOOR = 172, HD = 2;   // vẽ theo toạ độ 320x180, khung thật 640x360 cho ảnh nét
const LH = Object(LOOK).LEO_H || 84;   // chiều cao Mèo Leo trong tranh (chủ điểm nào cần thì đặt LEO_H ở look.jsx)
const CAST = Object(LOOK).drawCast;   // chủ điểm có dàn nhân vật riêng (Reported Speech: Nhi, Băng, Phúc): tự vẽ cả nhóm, không chọn Mina / Ben
const FACE = UI.face || '🐱';
const SPOT = Object(LOOK).SPOT;   // chủ điểm nào cần chỗ trống bên phải thì đặt SPOT = [x Leo, x bạn đồng hành]
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const BTN = 'font-pixel text-2xl min-h-[48px] px-5 bg-yellow-300 text-amber-950 leading-none shadow-[inset_-3px_-3px_0_#b88a10,0_0_0_3px_#000,0_0_0_5px_#fff] active:translate-y-0.5 disabled:opacity-40';

/* vẽ 1 ô sprite (hoặc hình dự phòng), chân ở (x, y), cao h */
function sprite(g, im, N, k, x, y, h, fallback) {
  if (!im) { fallback(); return; } const n = cellsOf(im, N), w = im.naturalWidth / n, s = h / im.naturalHeight, c = Math.min(n - 1, k), dw = Math.round(w * s);
  g.drawImage(im, c * w, 0, w, im.naturalHeight, Math.round(x - dw / 2), Math.round(y - h), dw, h);
}
/* Khung vẽ: 1 vòng requestAnimationFrame, tự gỡ khi rời tab */
function Stage({ st, imgs, onTap }) {
  const cv = useRef(null), S = useRef(st), I = useRef(imgs), t0 = useRef(0), parts = useRef([]); I.current = imgs;
  useEffect(() => { if (S.current.key !== st.key) { t0.current = 0; parts.current = []; } S.current = st; }, [st]);
  useEffect(() => {
    const g = cv.current.getContext('2d'); let raf, base = 0, last = 0, nextFw = 0; g.setTransform(HD, 0, 0, HD, 0, 0); g.imageSmoothingEnabled = false;
    const bgOf = k => { const [key, own] = BG[k], im = I.current[key]; if (!im) { own(g); return; } const s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); };
    const f = now => {
      raf = requestAnimationFrame(f); if (now - last < 30) return; last = now; if (!base) base = now; if (!t0.current) t0.current = now;
      const s = S.current, t = now - base, a = Math.min(1, (now - t0.current) / 500), im = I.current, hop = k => (s.happy ? Math.round(Math.abs(Math.sin(t / 130 + k)) * -5) : 0), tk = Sound.talking, br = (k, w) => (w && w === tk ? -Math.round(Math.abs(Math.sin(t / 95)) * 3) : Math.round(Math.sin(t / 420 + k)));   // ai đang nói thì nhún theo lời
      bgOf(s.bg);
      if (CAST) { if (!s.pickStage) drawBack({ g, s, t, now, t0: t0.current, imgs: im, br }); CAST({ g, s, t, a, imgs: im, hop, br, talk: tk, floor: FLOOR, sprite }); if (s.pickStage) return; }
      else if (s.pickStage) {   // màn chọn bạn đồng hành
        g.fillStyle = 'rgba(16,12,40,.45)'; g.fillRect(0, 0, W, H);
        ['mina', 'ben'].forEach((h, i) => { const on = s.hero === h, x = i ? 238 : 82; g.fillStyle = on ? 'rgba(255,214,90,.95)' : 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(x, FLOOR - 1, 30, 6, 0, 0, 7); g.fill(); sprite(g, im.heroSprite, HERO_N, i * 2 + (on ? 1 : 0), x, FLOOR + (on ? Math.round(Math.abs(Math.sin(t / 160)) * -4) : 0), 92, () => drawHero(g, x, FLOOR, !!i, on)); });
        sprite(g, im.leo, LEO_N, s.hero ? 1 : 0, 160, FLOOR + br(0), LH, () => drawLeo(g, 160, FLOOR, s.hero ? 1 : 0)); return;
      }
      const e = 1 - Math.pow(1 - a, 3);
      if (!CAST) { drawBack({ g, s, t, now, t0: t0.current, imgs: im, br });
      const lx = Math.round(-40 + (SPOT ? SPOT[0] + 40 : s.suspect ? 92 : 112) * e), hx = Math.round(-90 + (SPOT ? SPOT[1] + 90 : s.suspect ? 226 : 252) * e);
      sprite(g, im.leo, LEO_N, s.happy ? 1 : s.asking ? 2 : 0, lx, FLOOR + (a < 1 ? Math.round(Math.abs(Math.sin(t / 90)) * -4) : s.happy ? hop(0) : br(0, 'leo')), LH, () => drawLeo(g, lx, FLOOR, s.happy ? 1 : s.asking ? 2 : 0));
      const ben = s.hero === 'ben', hero = () => { sprite(g, im.heroSprite, HERO_N, (ben ? 2 : 0) + (s.happy ? 1 : 0), hx, FLOOR + (a < 1 ? Math.round(Math.abs(Math.sin(t / 90 + 1)) * -4) : s.happy ? hop(1.5) : br(2, s.hero)), 80, () => drawHero(g, hx, FLOOR, ben, s.happy)); };
      if (LOOK.moveHero) LOOK.moveHero({ g, s, t, now, x: hx, y: FLOOR, draw: hero }); else hero(); }
      drawFront({ g, s, t, now, t0: t0.current, e, imgs: im, br, talk: tk });
      if (s.fire && !reduce) {   // pháo hoa 8-bit
        if (now > nextFw) { nextFw = now + 520; const x = 40 + Math.random() * 240, y = 22 + Math.random() * 50, c = ['#ffd23f', '#ff5c8a', '#6ff0ff', '#8af0a0', '#ff9d3c'][Math.floor(Math.random() * 5)]; for (let i = 0; i < 26; i++) { const an = i / 26 * 6.28, v = 0.6 + Math.random() * 1.1; parts.current.push({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, c, l: 34 }); } Sound.play('firework'); }
        parts.current = parts.current.filter(p => p.l-- > 0); parts.current.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.025; g.fillStyle = p.l < 8 && p.l % 2 ? '#fff' : p.c; g.fillRect(p.x | 0, p.y | 0, 2, 2); });
      }
    };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={cv} width={W * HD} height={H * HD} onPointerDown={e => { if (!onTap) return; const r = cv.current.getBoundingClientRect(); onTap((e.clientX - r.left) / r.width); }} className="w-full block pixelated" style={{ aspectRatio: '16 / 9' }} role="img" aria-label={UI.stageAlt || 'Tranh cảnh câu chuyện của Mèo Leo'} data-stage={st.key} data-cv />;
}

/* Hộp thoại RPG: chữ chạy khớp giọng; phải NGHE HẾT câu (tắt tiếng: đủ thời gian đọc chữ) mới sang câu sau */
function Dialog({ role, who, color, en, vi, onDone, onNext, nextLabel, xem, children }) {
  const [n, setN] = useState(reduce ? 999 : 0), full = n >= en.length, pace = useRef(26), [khoa, setKhoa] = useState(true), [nhac, setNhac] = useState(false);
  useEffect(() => {
    setN(reduce ? 999 : 0); setKhoa(true); setNhac(false); const ms = Sound.say(role, en); pace.current = ms ? Math.max(24, Math.min(75, ms * 0.9 / en.length)) : 26;
    const mo = () => setKhoa(false), het = setTimeout(mo, ms ? ms + 2500 : Math.min(9000, 700 + en.split(/\s+/).length * 330)), off = Sound.onTalk(() => { if (ms && !Sound.reading(role, en)) { if (Sound.muted) setTimeout(mo, 1500); else mo(); } });
    return () => { clearTimeout(het); off(); Sound.stopVoice(); };
  }, [role, en]);   // chữ chạy khớp lời nói
  useEffect(() => { if (full) { onDone && onDone(); return undefined; } const t = setTimeout(() => { setN(n + 1); if (n % 2 === 0 && en[n] !== ' ') Sound.play('blip', who.length % 4); }, pace.current); return () => clearTimeout(t); }, [n, en]);  // eslint-disable-line react-hooks/exhaustive-deps
  const go = useCallback(() => { if (khoa) { setNhac(true); return; } if (!full) setN(999); else if (onNext) { Sound.play('click'); onNext(); } }, [khoa, full, onNext]);
  useEffect(() => { const k = e => { if (e.repeat || document.querySelector('[role=dialog]')) return; if ((e.key === 'Enter' || e.key === ' ') && !/^(BUTTON|INPUT|A)$/.test(e.target.tagName)) { e.preventDefault(); go(); } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [go]);
  return (
    <div className="bg-[#14235c] border-4 border-white p-3 sm:p-4 select-none" style={{ boxShadow: 'inset 0 0 0 3px #0a1238' }} onClick={e => !e.target.closest('button') && go()} data-dialog={full ? 'full' : 'typing'}>
      <div className="flex items-center gap-2"><p className="font-pixel text-2xl leading-none flex-1" style={{ color }}>{who}</p><button type="button" data-say-again onClick={() => Sound.say(role, en)} className="font-pixel text-xl min-h-[44px] px-3 -my-2 text-sky-100 hover:text-white" aria-label="Nghe lại câu này">🔊 Nghe lại</button>{xem && onNext && khoa && <button type="button" data-bo-cau onClick={() => { Sound.play('click'); onNext(); }} className="font-pixel text-xl min-h-[44px] px-3 -my-2 bg-slate-700 text-white border-2 border-slate-300">⏩ Bỏ qua câu</button>}</div>
      <p className="text-white text-[19px] sm:text-[22px] font-semibold leading-normal mt-1" lang="en"><Rich s={en} n={n} dark /></p>
      <p className="text-sky-200 text-[16px] sm:text-[17px] leading-snug mt-1">{vi}</p>
      {children}
      {onNext && <div className="text-right mt-2"><button type="button" className={nextLabel ? BTN : 'font-pixel text-2xl min-h-[44px] px-3 text-yellow-300 animate-pulse'} style={khoa ? { opacity: 0.45, filter: 'grayscale(.6)', animation: 'none' } : undefined} onClick={go} data-next data-khoa={khoa ? 1 : 0}>{khoa ? (nhac ? (Sound.muted ? '📖 Đọc hết câu đã nhé' : '🔊 Nghe hết câu đã nhé') : nextLabel || 'Tiếp ▼') : full ? nextLabel || 'Tiếp ▼' : '▸▸ Hiện hết'}</button></div>}
    </div>
  );
}

function Ask({ q, onOk }) {
  const [opts] = useState(() => shuffle(q.options)), [bad, setBad] = useState([]), [ok, setOk] = useState(false), B = q.bug, [found, setFound] = useState(!B), [no, setNo] = useState(-1);   // bug: phải bấm trúng chỗ sai trong câu rồi mới chọn cách sửa
  const word = k => { if (found) return; if (k === B.w) { setFound(true); setNo(-1); Sound.play('clue'); } else { setNo(-1); requestAnimationFrame(() => setNo(k)); Sound.play('wrong'); Juice.miss(); } };
  const pick = o => {
    if (ok || !found || !o || bad.includes(o)) return; const cv = document.querySelector('[data-cv]');
    if (o === q.answer) { setOk(true); Sound.play('correct'); Juice.correct({ at: cv ? canvasSpot(cv, 200, 60) : undefined }); onOk('good'); } else { setBad(b => [...b, o]); Sound.play('wrong'); Juice.wrong(); onOk('bad'); }
  };
  const P = useRef(pick); P.current = pick;
  useEffect(() => { const k = e => { const i = '123'.indexOf(e.key); if (i >= 0 && !e.repeat && !/INPUT/.test(e.target.tagName) && !document.querySelector('[role=dialog]')) P.current(opts[i]); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [opts]);
  return (
    <div className="bg-[#14235c] border-4 border-white p-3 sm:p-4" style={{ boxShadow: 'inset 0 0 0 3px #0a1238' }} data-ask>
      <p className="font-pixel text-2xl text-yellow-300 leading-none">{q.ask || UI.ask}</p>
      {!B ? <p className="text-white text-[19px] sm:text-[22px] font-semibold leading-snug mt-2" lang="en">{q.en}</p>
        : <p className="flex flex-wrap items-center gap-y-1 mt-2 text-white" lang="en">{B.s.map((w, k) => <button key={k} type="button" disabled={found} onClick={() => word(k)} data-word={k} data-wrong={k === B.w ? 1 : 0} className={`px-[6px] min-h-[44px] text-[20px] sm:text-[23px] font-bold border-2 ${found && k === B.w ? (ok ? 'bg-emerald-600 border-emerald-200' : 'bg-rose-700 border-rose-300 line-through') : no === k ? 'border-rose-400 animate-[shake_.35s]' : 'border-transparent'} ${found ? '' : 'hover:border-yellow-300 hover:bg-slate-900'}`}>{ok && k === B.w ? q.answer : w}</button>)}</p>}
      {B && !found && no >= 0 && <p className="mt-2 text-[17px] text-amber-200" role="status" data-hint>{FACE} {B.tip}</p>}
      {B && found && !ok && <p className="mt-2 text-[17px] text-sky-200">🎯 Bắt được rồi! Sửa <b lang="en">{B.s[B.w]}</b> thành:</p>}
      {found && <div className={`grid gap-2 mt-3 ${opts.some(o => o.length > 20 || o.split(' ').some(w => w.length > 9)) ? '' : 'sm:grid-cols-3'}`} data-opts>{opts.map((o, i) => { const g = ok && o === q.answer, b = bad.includes(o); return <button key={o} type="button" lang="en" disabled={ok || b} onClick={() => pick(o)} data-opt data-ok={o === q.answer ? 1 : 0} className={`min-h-[52px] px-3 py-2 border-4 text-[18px] font-semibold text-left ${g ? 'bg-emerald-600 border-emerald-200 text-white' : b ? 'bg-rose-900 border-rose-400 text-rose-100 line-through animate-[shake_.35s]' : 'bg-slate-900 border-slate-300 text-white hover:border-yellow-300'}`}><span className="font-pixel text-yellow-300 mr-2">{i + 1}</span>{g ? '✓ ' : b ? '✗ ' : ''}{o}</button>; })}</div>}
      {!ok && bad.length > 0 && <p className="mt-2 text-[17px] text-amber-200" role="status" data-hint>{FACE} {q.badVi}</p>}
    </div>
  );
}

let opened = false;   // mở lại trang: hiện màn chọn nhân vật trước, vì trình duyệt chỉ cho phát tiếng sau 1 lần chạm
export default function Story({ imgs, hero, setHero, onFinish, daXem }) {
  const [xem] = useState(!!daXem);   // em đã xem hết truyện một lần (tính theo từng học sinh)
  const [sc, setSc] = useState((hero || CAST) && opened ? 0 : -1), [ln, setLn] = useState(0), [phase, setPhase] = useState('talk'), [qi, setQi] = useState(0), [happy, setHappy] = useState(false);
  useEffect(() => { Juice.resetRun(); }, []);
  const start = () => { opened = true; Sound.play('step'); setSc(0); setLn(0); setPhase('talk'); setQi(0); setHappy(false); };
  const heroName = hero === 'ben' ? 'Ben' : 'Mina';
  if (sc < 0) return (
    <section className="max-w-4xl mx-auto p-2 sm:p-4" data-story="pick">
      <div className="border-4 border-white shadow-[8px_8px_0_#000] relative" data-juice-frame>
        <Stage st={{ key: 'pick', bg: SCENES[0].bg, pickStage: true, hero }} imgs={imgs} onTap={CAST ? undefined : x => { setHero(x < 0.5 ? 'mina' : 'ben'); Sound.play('choose'); }} />
        <div className="absolute left-0 right-0 top-2 text-center pointer-events-none"><h2 className="font-pixel text-yellow-300 leading-none px-2" style={{ fontSize: 'min(7.4vw, 50px)', textShadow: '3px 3px 0 #000' }}>{TOPIC.story.toUpperCase()}</h2><p className="font-pixel text-white leading-none" style={{ fontSize: 'min(5vw, 28px)', textShadow: '2px 2px 0 #000' }}>{TOPIC.storyVi}</p></div>
      </div>
      <div className="bg-[#14235c] border-4 border-t-0 border-white p-3 text-center">
        <p className="text-white text-[18px]">{UI.pick}</p>
        {!CAST && <div className="flex justify-center gap-3 mt-2">{[['mina', 'Mina'], ['ben', 'Ben']].map(([k, n]) => <button key={k} type="button" aria-pressed={hero === k} data-hero={k} onClick={() => { setHero(k); Sound.play('choose'); }} className={`font-pixel text-2xl min-h-[48px] px-6 border-4 ${hero === k ? 'bg-yellow-300 text-amber-950 border-white' : 'bg-slate-900 text-white border-slate-400'}`}>{hero === k ? '✔ ' : ''}{n}</button>)}</div>}
        <button type="button" className={`${BTN} text-3xl mt-4`} disabled={!hero && !CAST} onClick={start} data-start-story>▶ VÀO TRUYỆN</button>
      </div>
    </section>
  );
  const S = SCENES[sc], after = phase === 'after', L = after ? S.after : S.lines, line = L[Math.min(ln, L.length - 1)], q = S.asks && S.asks[qi], who = w => (w === 'hero' ? [`${hero === 'ben' ? '👦' : '👧'} ${heroName}`, '#ffd23f'] : WHO[w]);
  const nextScene = () => { if (S.end) { onFinish(); return; } Sound.play('swoosh'); setSc(sc + 1); setLn(0); setPhase('talk'); setQi(0); setHappy(false); };
  const nextLine = () => { if (ln + 1 < L.length) setLn(ln + 1); else if (S.asks && !after) { setPhase('ask'); Sound.play('clue'); } else nextScene(); };
  const nextQ = () => { setHappy(false); if (qi + 1 < S.asks.length) { setQi(qi + 1); setPhase('ask'); } else if (S.after) { setLn(0); setPhase('after'); } else nextScene(); };
  const saying = phase === 'talk' || after, lastLine = saying && (after || !S.asks) && !(S.after && !after) && ln === L.length - 1, answerer = (q && q.who) || S.suspect || 'leo', speaker = saying ? line.who : phase === 'reply' ? answerer : 'leo', [nm, col] = who(speaker), voice = w => (w === 'hero' ? hero : w);
  const lv = SCENES.slice(0, sc).reduce((a, x) => a + (x.asks || []).length, 0) + qi + (S.asks && (happy || phase === 'reply' || after) ? 1 : 0);   // số mạch đã nối
  return (
    <section className="max-w-4xl mx-auto p-2 sm:p-4" data-story={sc + 1} data-phase={phase}>
      <div className="flex items-center gap-2 bg-black border-4 border-b-0 border-white px-3 py-1"><p className="font-pixel text-xl sm:text-2xl text-yellow-300 flex-1 leading-none">{S.name}</p><p className="flex gap-1" aria-label={`Cảnh ${sc + 1} trên ${SCENES.length}`}>{SCENES.map((_, i) => <span key={i} className={`w-4 h-4 border-2 border-white ${i < sc ? 'bg-emerald-400' : i === sc ? 'bg-yellow-300' : 'bg-slate-800'}`} />)}</p></div>
      <div className="border-4 border-white" data-juice-frame>
        <Stage st={{ key: 'c' + sc, bg: S.bg, hero, shelf: S.shelf, clue: S.clue, gone: S.gone, suspect: S.suspect, cup: S.cup, asking: phase === 'ask', guest: S.guest, train: S.train, plaque: S.plaque, rain: S.rain && !(S.dry && (happy || phase === 'reply')), end: S.end, holo: S.holo, fly: S.fly, art: S.art, gate: q && q.gate, qi, glow: saying && line.glow, lv, happy: happy || after || (S.end && !S.asks && ln > 0), talk: speaker, fire: S.end && lastLine }} imgs={imgs} />
      </div>
      <div className="-mt-1">
        {phase === 'ask' ? <Ask key={sc + '-' + qi} q={q} onOk={r => { if (r === 'good') { setHappy(true); setTimeout(() => setPhase('reply'), 750); } }} />
          : phase === 'reply' ? <Dialog key={'r' + sc + qi} role={voice(answerer)} who={nm} color={col} en={q.okEn} vi={`✅ ${q.okVi}`} onNext={nextQ} xem={xem} />
          : <Dialog key={phase + sc + ln} role={voice(line.who)} who={nm} color={col} en={line.en} vi={line.vi} onDone={() => { if (S.end && lastLine) Sound.play('victory'); }} onNext={nextLine} nextLabel={lastLine ? S.cta : ''} xem={xem} />}
      </div>
      <p className="text-center text-[13px] text-slate-300 mt-2">Nghe hết câu rồi chạm hoặc bấm Enter để đọc tiếp · phím 1, 2, 3 để chọn đáp án · <button type="button" className="underline min-h-[44px] text-slate-100" onClick={() => { Sound.play('click'); setSc(-1); }}>{CAST ? 'Về màn mở đầu' : 'Chọn lại nhân vật'}</button></p>
    </section>
  );
}
