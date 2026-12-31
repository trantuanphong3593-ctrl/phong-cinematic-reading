/* ========================= TRANH & HOẠT CẢNH "UNLOCKING THE 2027 CODE" ========================= */
const SPR = {};
Object.keys(SPR_SRC).forEach(k => { const im = new Image(); im.src = SPR_SRC[k]; SPR[k] = im; });
const okImg = im => !!(im && im.complete && im.naturalWidth);
const breathe = (t, k = 0) => (reduceMotion ? 0 : Math.sin(t / 480 + k) * 0.012);
function shadow(g, x, y, w) { g.fillStyle = 'rgba(10,10,30,.28)'; g.beginPath(); g.ellipse(x, y, w, w * 0.2, 0, 0, 7); g.fill(); }
function sparkles(g, t, x, y, r, n = 6) {
  if (reduceMotion) return;
  for (let k = 0; k < n; k++) { const a = t / 500 + k * (6.283 / n), d = r * (0.6 + 0.4 * Math.sin(t / 300 + k)), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, z = 2 + Math.sin(t / 150 + k * 2); g.fillStyle = k % 2 ? '#fff6c0' : '#ffffff'; g.fillRect(px - z / 2, py, z, 1); g.fillRect(px, py - z / 2, 1, z); }
}
/* Một khung trong dải ảnh n khung bằng nhau; đáy giữa tại (x, by), cao h */
function frame(g, im, n, i, x, by, h, flip = 1, br = 0, rot = 0) {
  if (!okImg(im)) return; const fw = im.naturalWidth / n, H0 = im.naturalHeight, w = fw * h / H0, sy = 1 + br;
  g.save(); g.translate(x, by); g.rotate(rot); g.scale(flip, 1); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, fw * i, 0, fw, H0, -w / 2, -h * sy, w, h * sy); g.restore(); g.imageSmoothingEnabled = false;
}
/* Mina / Ben là bạn cùng lớp: dải hero 4 khung (Mina thường, Mina vui, Ben thường, Ben vui) */
function mate(g, who, x, by, h, t, o = {}) { shadow(g, x, by, h * 0.24); frame(g, SPR.hero, 4, (who === 'ben' ? 2 : 0) + (o.happy ? 1 : 0), x, by - (o.hop || 0), h, 1, breathe(t, x)); }
/* Hiếu (người kể chuyện): 0 đứng, 1 vui, 2 gãi đầu, 3 cầm tờ giấy. Ảnh thầy cô tự đặt thì vẽ nguyên một hình */
function hieu(g, I, x, by, h, t, pose = 0, hop = 0) {
  const im = I.hieuStudentSprite; if (!im) { person(g, HIEU_PX, x, by, h, hop); return; }
  shadow(g, x, by, h * 0.24); if (isDef(im, 'hieuStudentSprite')) frame(g, im, 4, pose, x, by - hop, h, 1, breathe(t, 3)); else contain(g, im, x, by - hop, h * 1.1, h);
}
/* Thầy Phong (áo sơ mi đỏ, như thầy giáo trong Grammar Past Simple): 0 vẫy tay, 1 ôm cúp, 2 giơ ngón tay; walk = 2 khung bước sang trái (fl = -1: sang phải); teacherWrite: quay lưng viết bảng */
function teacher(g, I, x, by, h, t, pose = 0, walk = false, bad = false, fl = 1) {
  const im = I.mrPhongSprite; if (!im) { person(g, PHONG_PX, x, by, h, 0); return; } const dx = bad && !reduceMotion ? Math.sin(t / 55) * 1.6 : 0;
  if (!isDef(im, 'mrPhongSprite')) { shadow(g, x, by, h * 0.27); contain(g, im, x + dx, by, h * 1.1, h); return; }
  shadow(g, x, by, h * 0.27); if (walk && !reduceMotion && okImg(SPR.walk)) { const f = Math.floor(t / 190) % 2; frame(g, SPR.walk, 2, f, x, by - (f ? 1 : 0), h, fl); } else frame(g, im, 3, pose, x + dx, by, h, 1, breathe(t, 2));
}
/* Thầy quay lưng viết bảng: đầu bút ở (hx, hy) */
function teacherWrite(g, I, hx, hy, by, t) {
  const im = I.mrPhongSprite, h = 78; if (!im || !isDef(im, 'mrPhongSprite') || !okImg(SPR.viet)) { teacher(g, I, hx - 24, by, h, t, 0); return; }
  const x = hx - h * 0.245; shadow(g, x, by, h * 0.25); frame(g, SPR.viet, 1, 0, x, by, h, 1, reduceMotion ? 0 : Math.sin(t / 60) * 0.008);
}
/* Người vẽ bằng ô vuông (khi chưa có ảnh) */
const PHONG_PX = ['..KKKKKK..', '.KKKKKKKK.', '.KSSSSSSK.', '.SGGSSGGS.', '.SSSSSSSS.', '..SSMMSS..', '.RRRRRRRR.', 'RRRRYRRRRR', 'RRRRYRRRRR', 'SRRRRRRRRS', '..BBBBBB..', '..BBBBBB..', '..BB..BB..', '..KK..KK..'];
const HIEU_PX = ['..K.KK.K..', '.KKKKKKKK.', '.KSSSSSSK.', '.SGSSSSGS.', '.SSSSSSSS.', '..SSMMSS..', '..WRRRRW..', '.WWWRRWWW.', '.SWWWWWWS.', '.SWWWWWWS.', '..NNNNNN..', '..NN..NN..', '..NN..NN..', '..WW..WW..'];
function person(g, px, x, by, h, hop) {
  const z = h / 14, C = { K: '#1a1a2a', S: '#f2c49a', G: '#22304a', M: '#c8505a', R: '#b0202c', Y: '#ffd23f', B: '#22242e', W: '#ffffff', N: '#24407a' }; shadow(g, x, by, h * 0.26);
  px.forEach((r, j) => [...r].forEach((c, i) => { if (C[c]) { g.fillStyle = C[c]; g.fillRect(x - 5 * z + i * z, by - h - hop + j * z, z + 0.4, z + 0.4); } }));
}
/* Nền pixel dự phòng khi chưa có ảnh: k = 0 lớp học, 1 bảng trắng phóng to */
function plainBg(g, k) {
  const { R } = pen(g);
  if (k === 1) { R(0, 0, W, H, '#f0dca8'); R(0, 146, W, 34, '#c89a68'); R(10, 14, 300, 112, '#8a94a4'); R(13, 17, 294, 106, '#fbfdff'); R(30, 124, 260, 4, '#6a7484'); R(150, 121, 18, 4, '#d0282e'); R(172, 121, 18, 4, '#1f63c4'); return; }
  R(0, 0, W, 116, '#f6e2ae'); R(0, 116, W, 64, '#d8b88a'); for (let i = 0; i < 5; i++) R(0, 124 + i * 12, W, 1, '#c09e70'); R(87, 49, 145, 58, '#8a94a4'); R(90, 52, 139, 52, '#fbfdff'); R(0, 14, 52, 84, '#8a5a34'); R(4, 18, 20, 76, '#a8dcf4'); R(28, 18, 20, 76, '#a8dcf4');
  R(264, 40, 28, 76, '#7a4424'); R(268, 44, 20, 68, '#94562e'); R(286, 78, 3, 3, '#ffd23f'); for (let i = 0; i < 16; i++) R(i * 20, 4 + (i % 2) * 4, 12, 5, ['#d0282e', '#ffd23f', '#2f8a4a'][i % 3]); R(0, 118, 60, 7, '#c8803c'); R(4, 125, 4, 50, '#4a5264'); R(50, 125, 4, 50, '#4a5264'); R(262, 118, 58, 7, '#c8803c'); R(266, 125, 4, 50, '#4a5264'); R(312, 125, 4, 50, '#4a5264');
}
const BG_KEYS = ['classroom2027Bg', 'whiteboardFocusBg'];
function drawBg(g, I, k, off = 0) {
  const im = I[BG_KEYS[k]]; if (!im) { plainBg(g, k); return; }
  if (!off) { cover(g, im, 0, 0, W, H); return; }
  /* nền trôi vô tận: tấm chẵn để nguyên, tấm lẻ lật ngang nên mép luôn khớp */
  const n = Math.floor(off / W); for (let q = n; q <= n + 1; q++) { const x = q * W - off; if (q % 2) { g.save(); g.translate(x + W, 0); g.scale(-1, 1); cover(g, im, 0, 0, W + 0.5, H); g.restore(); } else cover(g, im, x, 0, W + 0.5, H); }
}
/* Pháo hoa 8-bit: từng chùm ô vuông bay lên rồi nổ */
const FW = [[62, 44, '#ffd23f'], [250, 38, '#ff6b9d'], [156, 30, '#7dffb0'], [104, 66, '#7dc8ff'], [214, 62, '#ff9a4d']];
function fireworks(g, t, t0) {
  g.fillStyle = `rgba(16,10,48,${0.16 * Math.min(1, (t - t0) / 700)})`; g.fillRect(0, 0, W, H);   // tối lại cho pháo hoa nổi
  FW.forEach(([x, y, c], k) => { const q = ((t - t0) / 1600 - k * 0.2); if (q < 0) return; const p = reduceMotion ? 0.62 : q % 1;
    if (p < 0.25) { g.fillStyle = '#ffffff'; g.fillRect(x - 1, 112 - (112 - y) * (p / 0.25), 2.5, 6); return; }
    const e = Math.min(1, (p - 0.25) / 0.75), r = 40 * (1 - (1 - e) * (1 - e) * (1 - e)); g.globalAlpha = Math.max(0, 1 - e * e * e); if (e < 0.35) glow(g, x, y, 34, '255,255,220', 0.5 * (1 - e / 0.35));
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, d = r * (i % 3 === 0 ? 0.45 : i % 2 ? 1 : 0.74), z = 3.6 - e * 1.4; g.fillStyle = i % 3 === 0 ? '#ffffff' : c; g.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d + e * e * 10), z, z); } g.globalAlpha = 1; });
}
/*ART*/

/* ========================= PHẦN 1: READING CINEMATIC ========================= */
const LINES = /*LINES*/;   // [Anh, Việt] theo thứ tự câu trong bài
const SAY = /*SAY*/;
const SCENE = /*SCENE*/;
const KW = /*KW*/;   // từ tô vàng trong phần truyện (không đổi khi thầy cô dùng đề khác)
const KW_RE = /*KWRE*/;
const NAME = { phong: '👨‍🏫 Mr. Phong', hieu: '👦 Hiếu' };
const T2 = /*T2*/;   // lúc giọng đọc tới từng chữ số ở câu 2 (ms)
/* Chữ chạy như game nhập vai: chữ chưa tới lượt vẫn chiếm chỗ (trong suốt) nên dòng không nhảy; từ khoá là nút xem nghĩa */
function Typed({ text, onWord, instant }) {
  const [n, setN] = useState(instant || reduceMotion ? 999 : 0);
  useEffect(() => {
    if (instant || reduceMotion) { setN(999); return; }
    let i = 0; setN(0); const id = setInterval(() => { i += 1; setN(i); if (i % 3 === 1 && text[i] && text[i] !== ' ') Sound.play('blip'); if (i >= text.length) clearInterval(id); }, 30);
    return () => clearInterval(id);
  }, [text, instant]);
  let at = 0;
  return <>{text.split(KW_RE).map((p, i) => { const a = at; at += p.length; const k = Math.max(0, Math.min(p.length, n - a)), v = KW[p.toLowerCase()];
    const in_ = <>{p.slice(0, k)}<span className="opacity-0">{p.slice(k)}</span></>;
    return v ? <button key={i} type="button" data-nghe-ok data-kw={p} onClick={e => onWord(p, v, e.currentTarget)} className={`font-bold text-left underline decoration-2 underline-offset-4 ${k ? 'text-yellow-300 decoration-yellow-300' : 'decoration-transparent'}`} aria-label={p + ': xem nghĩa'}>{in_}</button> : <React.Fragment key={i}>{in_}</React.Fragment>; })}</>;
}

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), imgsRef = useRef(imgs);
  const G = useRef({ scene: -1, step: 'title', ln: -1, lnT: 0, sT: 0, okT: 0, wrongT: 0, who: 'hieu', fade: 0, next: null, off: 0, x: 200 });
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState(-1);        // -1 màn chào, 0..2 ba cảnh
  const [step, setStep] = useState('title');     // title | read | ask | ok | done
  const [who, setWho] = useState('');
  const [wrong, setWrong] = useState(false);
  const [seen, setSeen] = useState([]);          // các câu đã nghe trong cảnh
  const [flip, setFlip] = useState(false);
  const [sub, setSub] = useState({ ...SAY.t1, n: 0 });
  const [pop, setPop] = useState(null);
  const started = useRef(false), timers = useRef([]), cnt = useRef(0);
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const mode = (sc, st) => { const g = G.current; if (g.scene !== sc) { g.sT = performance.now(); g.okT = 0; g.wrongT = 0; g.ln = -1; g.x = 200; } g.scene = sc; g.step = st; setStep(st); };
  const say = useCallback(s => {
    if (Nghe.cho(() => say(s))) return; Nghe.moi(started, () => say(s)); setSub({ ...s, n: ++cnt.current });
    if (s.v === 'r2') T2.forEach(ms => timers.current.push(setTimeout(() => Sound.play('phan'), ms))); if (s.v === 'r13') timers.current.push(setTimeout(() => Sound.play('lat'), 700), setTimeout(() => Sound.play('lat'), 2600));
    if (s.ln != null) { G.current.ln = s.ln; G.current.lnT = performance.now(); setSeen(a => (a.includes(s.ln) ? a : [...a, s.ln])); }
    if (started.current && s.v) Sound.voice(s.v);
  }, []);
  const chain = (list, done) => Nghe.chain(list, say, done, id => timers.current.push(id), started, () => { clearLater(); chain(list, done); });
  const read = k => SCENE[k].lines.map(i => ({ who: 'doc', v: 'r' + i, en: LINES[i][0], vi: LINES[i][1], ln: i }));

  useEffect(() => { chain([SAY.t1, SAY.t2]); return () => { clearLater(); Sound.stopVoice(); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const enter = k => {   // vào cảnh k: đọc từng câu rồi hỏi tình huống
    clearLater(); setScene(k); setSeen([]); setWrong(false); setPop(null); setFlip(Math.random() < 0.5); mode(k, 'read');
    Sound.play(k === 0 ? 'chuong' : k === 1 ? 'magic' : 'lat');
    const r = cvRef.current.getBoundingClientRect(), hd = document.querySelector('header'), top = hd && getComputedStyle(hd).position === 'sticky' ? hd.offsetHeight : 0;
    if (r.top < top - 2) window.scrollTo(0, Math.max(0, window.scrollY + r.top - top - 6));   // điện thoại: kéo tranh vào tầm mắt khi sang cảnh mới
    chain(read(k), () => { mode(k, 'ask'); Sound.play('clap'); say(SAY['q' + k]); });
  };
  const go = k => { if (Nghe.cho(() => go(k))) return; Nghe.nghi(500); clearLater(); Sound.play('swoosh'); if (reduceMotion) { enter(k); return; } const g = G.current; g.fade = 0.0001; g.next = () => enter(k); };
  const touch = () => { started.current = true; Sound.unlock(); };
  const choose = w => { touch(); clearLater(); Sound.play('jingle'); setWho(w); G.current.who = w; chain([SAY.hh], () => go(0)); };
  const pick = ok => {
    touch(); if (G.current.step !== 'ask' || Nghe.busy()) return; clearLater();
    if (!ok) { G.current.wrongT = performance.now(); setWrong(true); Sound.play('wrong'); timers.current.push(setTimeout(() => Sound.play('clap'), 220)); say(SAY['w' + scene]); return; }
    const last = scene === 2; setWrong(false); G.current.okT = performance.now(); mode(scene, 'ok'); Sound.play('correct');
    timers.current.push(setTimeout(() => Sound.play('magic'), 500)); if (last) { timers.current.push(setTimeout(() => Sound.play('fanfare'), 900), setTimeout(() => Sound.play('firework'), 1500)); }
    chain([SAY['a' + scene]], () => { mode(scene, 'done'); if (last) { saveProgress({ story: 1 }); Sound.play('done'); } });
  };
  const word = (w, v, el) => { Sound.play('pop'); const r = el.getBoundingClientRect(); setPop({ word: w, v, x: r.left + r.width / 2, y: r.bottom, top: r.top }); if (!Sound.muted && !Nghe.busy() && WORDS[w.toLowerCase()]) { touch(); const a = new Audio(WORDS[w.toLowerCase()]); Nghe.start(a); const p = a.play(); if (p && p.catch) p.catch(() => {}); } };
  const closePop = useCallback(() => setPop(null), []);
  useEffect(() => {   // phím 1, 2: chọn đáp án
    if (step !== 'ask') return; const f = e => { const b = (e.key === '1' || e.key === '2') && document.querySelector(`[data-pick="${e.key}"]`); if (b) b.click(); };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, [step]);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); let raf, last = 0;
    const loop = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now; const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      const sh = g.wrongT && now - g.wrongT < 450 && !reduceMotion ? Math.round(Math.sin((now - g.wrongT) / 28) * 4) : 0;
      ctx.save(); ctx.translate(sh, 0); if (sh) { ctx.fillStyle = '#07060f'; ctx.fillRect(-6, 0, W + 12, H); }
      (g.scene < 0 ? artTitle : ART[g.scene])(ctx, I, now, g, dt);
      ctx.restore();
      if (g.fade > 0) {
        g.fade += dt / 300; if (g.next && g.fade >= 1) { const f = g.next; g.next = null; g.fade = 1; f(); }
        const q = Math.max(0, Math.min(1, g.next ? g.fade : 2 - g.fade)); ctx.fillStyle = '#07060f';
        for (let y = 0; y < H; y += 10) for (let x = 0; x < W; x += 10) if (hash(x / 10 | 0, y / 10 | 0) < q) ctx.fillRect(x, y, 10, 10);
        if (!g.next && g.fade >= 2) g.fade = 0;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, []);

  const btn = 'font-pixel text-2xl leading-none tracking-wide min-h-[52px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const blue = `${btn} bg-blue-900 text-white shadow-[inset_-3px_-3px_0_#0b1a4a,inset_3px_3px_0_#5b8def,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const S = SCENE[scene], opts = S ? (flip ? S.opts.slice().reverse() : S.opts) : [], bar = { fontSize: 'max(13px, min(2.7vw, 20px))' };
  const rules = S ? S.lines : [];
  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene < 0 ? 'title' : 's' + (scene + 1)} data-step={step} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: UNLOCKING THE 2027 CODE" />
        {scene < 0 && <div className="absolute inset-x-0 flex flex-col items-center text-center pointer-events-none font-pixel leading-none" style={{ top: '5%' }} data-title>
          <p className="text-yellow-300" style={{ fontSize: 'min(6.6vw, 9.8vh, 58px)', whiteSpace: 'nowrap', textShadow: '3px 0 0 #8c1420, -3px 0 0 #8c1420, 0 3px 0 #8c1420, 0 -3px 0 #8c1420, 3px 4px 0 #5a0a14' }} lang="en">UNLOCKING THE 2027 CODE</p>
          <p className="text-white bg-red-700/90 border-2 border-yellow-300 px-3 py-1 mt-[1.6%]" style={{ fontSize: 'max(12px, min(2.6vw, 3.4vh, 21px))', whiteSpace: 'nowrap' }}>Cùng thầy Phong và Hiếu giải mã 2 | 0 | 2 | 7</p>
        </div>}
        {S && <p className="absolute left-[2%] top-[3%] font-pixel bg-black/75 text-yellow-300 border-2 border-yellow-300 px-2 leading-tight pointer-events-none" style={bar} data-tag="scene">{S.vi.split(' · ')[0]}<span className="hidden lg:inline"> · {S.vi.split(' · ')[1]}</span></p>}
        {S && (step === 'read' || step === 'ask') && <p className="absolute right-[2%] top-[3%] font-pixel bg-black/75 text-white border-2 border-white px-2 leading-tight pointer-events-none" style={bar} data-count={rules.filter(i => seen.includes(i)).length}>📋 {rules.filter(i => seen.includes(i)).length}/{rules.length}</p>}
        {S && step === 'done' && <p className="absolute left-1/2 -translate-x-1/2 bottom-[3%] font-pixel bg-yellow-300 text-amber-950 border-4 border-black shadow-[4px_4px_0_#000] px-3 leading-tight pointer-events-none whitespace-nowrap" style={{ fontSize: 'max(15px, min(3.6vw, 28px))' }} data-tag="ok">{scene === 2 ? '🏆 WELL DONE!' : ['🔓 CODE FOUND!', '🔓 DIGITS UNLOCKED!'][scene]}</p>}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[190px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-red-300 leading-none mb-1 flex-1">{NAME[sub.who] || '📖 Bài đọc'}{sub.ln != null && S ? ` · câu ${rules.indexOf(sub.ln) + 1}/${rules.length}` : ''}</p>
          <button type="button" onClick={() => { touch(); Sound.voice(sub.v); }} className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>
        </div>
        <p className="font-pixel text-[27px] leading-tight text-white" lang="en" data-line><Typed key={sub.n} text={sub.en} onWord={word} /></p>
        <p className="font-pixel text-[21px] leading-tight text-sky-100 mt-1">{sub.vi}</p>
        <div className="flex flex-wrap gap-3 justify-end mt-4">
          {step === 'title' && [['hieu', '🔑 VÀO LỚP CÙNG HIẾU ▶']].map(([k, n]) => <button key={k} type="button" data-hero={k} aria-pressed={who === k} className={gold} onClick={() => choose(k)}>{n}</button>)}
          {step === 'ask' && opts.map(([en, vi, ok], i) => <button key={en} type="button" data-ok={!!ok} data-pick={i + 1} className={`${blue} flex-1 basis-[230px] text-left ${wrong && !ok ? 'ring-4 ring-rose-400' : ''}`} onClick={() => pick(ok)}><span lang="en"><span className="text-yellow-300">{i + 1}.</span> {en}</span><span className="block text-lg text-sky-200 mt-1">{vi}</span></button>)}
          {step === 'done' && scene < 2 && <button type="button" className={gold} onClick={() => { touch(); Sound.play('click'); go(scene + 1); }}>CẢNH TIẾP THEO ▶</button>}
          {step === 'done' && scene === 2 && <button type="button" className={gold} data-finish onClick={() => { touch(); Sound.play('click'); onLesson(); }}>VÀO PHẦN LUYỆN TẬP →</button>}
        </div>
        {S && <div className="mt-4 border-2 border-slate-600 bg-slate-900/70 px-3 py-2" data-rules>
          <p className="font-pixel text-lg leading-none text-emerald-300">📋 <span lang="en">{S.head}</span> <span className="text-slate-400">· chạm từ vàng để xem nghĩa</span></p>
          <ol className="mt-1 text-[16px] leading-snug" lang="en">{rules.map((i, k) => <li key={i} className={seen.includes(i) ? 'text-slate-100' : 'text-slate-600'} data-rule={k + 1}>{seen.includes(i) && i !== sub.ln ? <Typed text={LINES[i][0]} onWord={word} instant /> : seen.includes(i) ? <span className="text-emerald-200">{LINES[i][0]}</span> : '• • •'}</li>)}</ol>
        </div>}
      </section>
      <WordPop pop={pop} onClose={closePop} />
    </div>
  );
}

