/* ========================= TRANH & HOẠT CẢNH UNIT 6 ========================= */
function sparkles(g, t, x, y, r, n = 6) {
  if (reduceMotion) return;
  for (let k = 0; k < n; k++) {
    const a = t / 500 + k * (6.283 / n), d = r * (0.6 + 0.4 * Math.sin(t / 300 + k)), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, z = 1 + (Math.sin(t / 150 + k * 2) + 1);
    g.fillStyle = k % 2 ? '#fff6c0' : '#ffffff'; g.fillRect(px - z / 2, py, z, 1); g.fillRect(px, py - z / 2, 1, z);
  }
}
function shadow(g, x, y, w) { g.fillStyle = 'rgba(10,10,30,.28)'; g.beginPath(); g.ellipse(x, y, w, w * 0.22, 0, 0, 7); g.fill(); }
const breathe = (t, k = 0) => (reduceMotion ? 0 : Math.sin(t / 480 + k) * 0.012);
const SPR = {};
Object.keys(SPR_SRC).forEach(k => { const im = new Image(); im.src = SPR_SRC[k]; SPR[k] = im; });
const okImg = im => !!(im && im.complete && im.naturalWidth);
function drawBg(g, I, key) { if (I[key]) cover(g, I[key], 0, 0, W, H); else { g.fillStyle = '#7ab8e8'; g.fillRect(0, 0, W, 110); g.fillStyle = '#7aa860'; g.fillRect(0, 110, W, 70); } }
/*ART*/

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = /*SUBS*/;
const plainText = s => s.replace(/[[\]]/g, '');
const CFG = /*CFG*/;
const SLOT_X = [17, 50, 83];   // % chiều ngang của 3 thẻ

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', prog: 0, holding: false, wrongT: 0, okT: 0, fullT: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [step, setStep] = useState('ask');   // visit: ask → askOk → hold → arrived → done | cards: open → done
  const [locked, setLocked] = useState(false);
  const [wrong, setWrong] = useState('');
  const [pct, setPct] = useState(0);
  const [opened, setOpened] = useState([]);
  const [last, setLast] = useState(-1);
  const [flip, setFlip] = useState(false);   // xáo vị trí 2 lựa chọn

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const timers = useRef([]);
  const later = (ms, fn) => { timers.current.push(setTimeout(fn, ms)); };
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const [sub, setSub] = useState(SUBS.t1);
  const say = useCallback(s => { if (Nghe.cho(() => say(s))) return; Nghe.moi(started, () => say(s)); setSub(s); if (started.current && s.v) Sound.voice(s.v); }, []);
  const chain = (list, done) => Nghe.chain(list, say, done, id => timers.current.push(id), started, () => { clearLater(); chain(list, done); });   // câu trước đọc hết mới sang câu sau
  const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); clearLater(); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const g = G.current;
    clearLater();
    if (scene === 'title') chain([SUBS.t1, SUBS.go]);
    if (scene === 'visit') { g.okT = 0; g.prog = 0; g.fullT = 0; g.holding = false; setPct(0); setStep('ask'); setLocked(false); setWrong(''); setFlip(Math.random() < 0.5); chain([SUBS.q1]); }
    if (scene === 'cards') { setOpened([]); setLast(-1); setStep('open'); setLocked(false); chain([SUBS.q3]); }
    if (scene === 'finish') { saveProgress({ story: 1 }); Sound.play('done'); chain([SUBS.fin]); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); let raf, lastT = 0, lastPct = -1, tick = 0;
    const frame = now => {
      const g = G.current, dt = lastT ? Math.min(100, now - lastT) : 16; lastT = now;
      const I = imgsRef.current, S = g.scene, st = cv.dataset.step;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (S === 'visit' && g.holding && g.prog < 1) {
        g.prog = Math.min(1, g.prog + dt / 5200);
        tick += dt; if (tick > 300) { tick = 0; Sound.play(CFG.holdS); }
        const v = Math.floor(g.prog * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.prog);
        if (g.prog >= 1) { g.holding = false; g.fullT = now; Sound.play(CFG.endS); later(400, () => Sound.play('sparkle')); setStep('arrived'); chain([SUBS.a3], () => setStep('done')); }
      }
      if (g.prog === 0) lastPct = -1;
      const sh = g.wrongT && now - g.wrongT < 400 && !reduceMotion ? Math.round(Math.sin((now - g.wrongT) / 30) * 3) : 0;
      ctx.save(); ctx.translate(sh, 0);
      const hold = S === 'visit' && /^(hold|arrived|done)$/.test(st || '');
      drawBg(ctx, I, S === 'title' || S === 'finish' ? CFG.bg[0] : S === 'cards' ? CFG.bg[2] : hold ? CFG.bg[1] : CFG.bg[3]);
      if (S === 'title') artTitle(ctx, I, now);
      if (S === 'visit' && !hold) { artAsk(ctx, I, now, st); if (g.okT && now - g.okT < 2500) sparkles(ctx, now, 160, 80, 50, 10); }
      if (hold) { artHold(ctx, I, now, g.prog, g.holding); if (g.fullT && now - g.fullT < 3000) sparkles(ctx, now, 160, 90, 60, 12); }
      if (S === 'cards') { ctx.fillStyle = 'rgba(8,8,24,.42)'; ctx.fillRect(0, 0, W, H); artCards(ctx, I, now); }
      if (S === 'finish') { ctx.fillStyle = 'rgba(10,8,20,.45)'; ctx.fillRect(0, 0, W, H); }
      ctx.restore();
      if (g.fade > 0) {
        g.fade += dt / 320;
        if (g.next && g.fade >= 1) { g.scene = g.next; setScene(g.next); g.next = null; g.fade = 1; }
        const q = Math.max(0, Math.min(1, g.next ? g.fade : 2 - g.fade));
        ctx.fillStyle = '#07060f';
        for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) if (hash(x >> 3, y >> 3) < q) ctx.fillRect(x, y, 8, 8);
        if (!g.next && g.fade >= 2) g.fade = 0;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const touch = () => { started.current = true; Sound.unlock(); };
  const holdDown = e => {
    const g = G.current; if (g.prog >= 1) return; e.preventDefault();
    touch(); g.holding = true;
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const pick = (ok, label) => {
    touch(); if (locked) return; clearLater();
    if (!ok) { G.current.wrongT = performance.now(); setWrong(label); Sound.play('wrong'); say(SUBS.w1); return; }
    G.current.okT = performance.now(); setWrong(''); setLocked(true); setStep('askOk'); Sound.play('correct'); later(250, () => Sound.play('sparkle'));
    chain([SUBS.a1], () => { setLocked(false); setStep('hold'); say(SUBS.q2); });
  };
  const unlock = k => {
    touch(); if (locked || opened.includes(k)) return; clearLater();
    Sound.play('unlock'); const n = [...opened, k]; setOpened(n); setLast(k); setLocked(true);
    chain([SUBS[CFG.spots[k][3]]], () => { setLocked(false); if (n.length === 3) setStep('done'); });
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-red-800 text-white shadow-[inset_-3px_-3px_0_#450a0a,inset_3px_3px_0_#f87171,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-amber-950 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const big = { fontSize: 'max(13.5px, min(3vw, 21px))' }, opts = flip ? CFG.opts.slice().reverse() : CFG.opts, inHold = /^(hold|arrived|done)$/.test(step), q = step === 'hold' ? pct / 100 : 1;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} data-step={step} className="w-full h-full block pixelated" role="img" aria-label={'Màn chơi pixel: ' + CFG.h1} />
        {scene === 'title' && <div className="absolute left-[10%] right-[10%] top-[5%] bg-black/70 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none" data-title>
          <p className="text-white drop-shadow-[2px_2px_0_#b91c1c]" style={{ fontSize: 'min(4.4vw, 34px)' }} lang="en">{CFG.h1}</p>
          <p className="text-sky-100 mt-1" style={{ fontSize: 'max(12px, min(2.5vw, 18px))' }} lang="en">{CFG.sub}</p>
        </div>}
        {scene === 'visit' && step === 'ask' && <p className={`${tag} left-[3%] top-[4%] bg-white max-w-[94%]`} data-ask style={big} lang="en">{CFG.ask}</p>}
        {scene === 'visit' && step === 'askOk' && <p className={`${tag} left-[3%] top-[4%] bg-yellow-300 max-w-[94%]`} data-tag="ask" style={big} lang="en">{CFG.okTag}</p>}
        {scene === 'visit' && inHold && <div className="absolute inset-x-[4%] bottom-[3%] pointer-events-none font-pixel" data-stops>
          <div className="relative h-[8px] bg-slate-900 border-2 border-white mx-[8%]"><div className="absolute inset-y-0 left-0 bg-yellow-300" style={{ width: q * 100 + '%' }} /></div>
          <div className="flex justify-between mt-1">{CFG.stops.map(s => <span key={s[1]} className={`px-1 border-2 leading-none whitespace-nowrap ${q >= s[0] ? 'bg-yellow-300 text-amber-950 border-black' : 'bg-slate-800 text-slate-300 border-slate-500'}`} data-stop={s[1]} data-on={q >= s[0] ? 1 : 0} style={{ fontSize: 'max(11.5px, min(2.6vw, 17px))' }} lang="en">{s[1]}</span>)}</div>
        </div>}
        {scene === 'visit' && step === 'hold' && <p className="absolute font-pixel text-white bg-black/70 border-2 border-white px-1 pointer-events-none leading-none" data-trip={Math.round(q * 100)} style={{ right: '3%', top: '4%', fontSize: 'max(11.5px, min(2.6vw, 17px))' }} lang="en">{CFG.meter} · {Math.round(q * 100)}%</p>}
        {scene === 'visit' && (step === 'arrived' || step === 'done') && <p className={`${tag} left-[3%] top-[4%] max-w-[66%] bg-yellow-300`} data-tag="hold" style={big} lang="en">{CFG.doneTag}</p>}
        {scene === 'cards' && last >= 0 && <p className={`${tag} left-[3%] top-[4%] max-w-[94%] bg-yellow-300`} data-tag={'spot' + last} style={big} lang="en">{CFG.spots[last][2]}</p>}
        {scene === 'cards' && CFG.spots.map((s, k) => { const on = opened.includes(k); return (
          <div key={k} className={`absolute -translate-x-1/2 w-[29%] text-center font-pixel border-4 pointer-events-none leading-none py-[1.6%] ${on ? 'bg-yellow-300 text-amber-950 border-black shadow-[0_0_0_3px_#fff]' : 'bg-slate-900/85 text-slate-300 border-slate-500'}`} style={{ left: SLOT_X[k] + '%', top: '52%' }} data-card={k} data-on={on ? 1 : 0}>
            <p style={{ fontSize: 'min(8vw, 60px)', lineHeight: 1.05 }}>{on ? s[1] : '🔒'}</p>
            <p className="mt-1" style={{ fontSize: 'max(12px, min(2.6vw, 18px))' }} lang="en">{s[0]}</p>
          </div>); })}
        {scene === 'finish' && (
          <div className="absolute inset-x-[4%] top-[5%] bg-[#fffaf0] border-4 border-slate-900 shadow-[4px_4px_0_#000] pointer-events-none font-pixel" data-board style={{ backgroundImage: 'repeating-linear-gradient(45deg,#c8102e 0 8px,#fffaf0 8px 16px,#1d3a8a 16px 24px,#fffaf0 24px 32px)', padding: 6 }}>
            <div className="bg-[#fffaf0] px-2 py-1">
              <p className="text-center leading-none text-red-700" style={{ fontSize: 'min(3.8vw, 28px)' }} lang="en">{CFG.card}</p>
              <ul className="grid grid-cols-2 gap-x-2 gap-y-[0.5vw] sm:gap-y-1 mt-1" style={{ fontSize: 'max(12px, min(2.6vw, 18px))' }}>
                {CFG.items.map(it => <li key={it[1]} className="leading-tight text-slate-900 border-l-4 border-yellow-400 pl-1">{it[0]} <b lang="en">{it[1]}</b><br /><span className="text-slate-600">{it[2]}</span></li>)}
              </ul>
            </div>
          </div>)}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-red-300 leading-none mb-1 flex-1">{sub.who}</p>
          <button type="button" onClick={() => { touch(); Sound.voice(sub.v); }} className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-red-100 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => { Sound.play(CFG.startS); go('visit'); })}>{CFG.start}</button>}
          {scene === 'visit' && step === 'ask' && opts.map(([label, ok]) =>
            <button key={label} className={`${plain} ${wrong === label ? 'ring-4 ring-rose-400' : ''}`} data-ok={!!ok} onClick={() => pick(ok, label)}>{label}</button>)}
          {scene === 'visit' && step === 'hold' && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp} aria-label={'Nhấn giữ: ' + CFG.holdL}>
              <span className="relative">{CFG.holdL} · {pct}%</span>
            </button>)}
          {scene === 'visit' && step === 'done' && <button className={gold} onClick={click(() => go('cards'))}>{CFG.toSpots}</button>}
          {scene === 'cards' && step === 'open' && CFG.spots.map((s, k) => <button key={k} className={opened.includes(k) ? `${btn} bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]` : plain} disabled={locked || opened.includes(k)} aria-pressed={opened.includes(k)}
            data-spot={k} onClick={() => unlock(k)}>{opened.includes(k) ? '✓' : '🔒'} {s[0]}</button>)}
          {scene === 'cards' && step === 'done' && <button className={gold} onClick={click(() => go('finish'))}>FINISH ▶</button>}
          {scene === 'finish' && <button className={gold} onClick={click(onLesson)}>VÀO GAME BÀI HỌC ▶</button>}
        </div>
      </section>
    </div>
  );
}

