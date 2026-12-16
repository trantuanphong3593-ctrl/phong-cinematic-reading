/* ========================= TRANH PIXEL BÀI 41 ========================= */
const CACHE = {};
function cached(key, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
  const q = c.getContext('2d'); q.setTransform(K, 0, 0, K, 0, 0); q.imageSmoothingEnabled = false; fn(pen(q)); return (CACHE[key] = c);
}
/* Bản xám (tường chưa sơn) của ảnh nền: tính 1 lần bằng getImageData */
const GREY = new WeakMap();
function greyOf(src) {
  if (GREY.has(src)) return GREY.get(src);
  const c = document.createElement('canvas'); c.width = W * K; c.height = H * K; const q = c.getContext('2d');
  q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high';
  const sw = src.naturalWidth || src.width, sh = src.naturalHeight || src.height, r = Math.max(c.width / sw, c.height / sh);
  q.drawImage(src, (sw - c.width / r) / 2, (sh - c.height / r) / 2, c.width / r, c.height / r, 0, 0, c.width, c.height);
  try {
    const d = q.getImageData(0, 0, c.width, c.height), a = d.data;
    for (let i = 0; i < a.length; i += 4) { const y = (a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11) * 0.78 + 18; a[i] = y; a[i + 1] = y; a[i + 2] = y + 6; }
    q.putImageData(d, 0, 0);
  } catch (e) { q.fillStyle = 'rgba(90,90,100,.75)'; q.fillRect(0, 0, c.width, c.height); }   // ảnh từ link khác miền: phủ xám
  GREY.set(src, c); return c;
}
/* --- Phòng ăn cam | phòng ngủ xanh (dự phòng) --- */
function drawRooms1(p) {
  const { R, disc } = p;
  R(0, 0, 160, 146, '#f08a3a'); for (let y = 6; y < 146; y += 12) R(0, y, 160, 1, '#e07a2a');
  R(160, 0, 160, 146, '#8cc8f0'); for (let x = 166; x < W; x += 12) R(x, 0, 1, 146, '#7ab8e2');
  R(157, 0, 6, 146, '#5a3a22'); R(0, 146, W, 34, '#a8703a'); for (let x = 0; x < W; x += 20) R(x, 146, 1, 34, '#8a5a2a');
  R(54, 14, 2, 20, '#3a2a1a'); disc(55, 38, 12, 6, '#ffe08a');                               // đèn treo
  R(30, 92, 100, 8, '#8a4a22'); R(36, 100, 6, 46, '#6a3a1a'); R(118, 100, 6, 46, '#6a3a1a');   // bàn ăn
  [48, 80, 112].forEach(x => { disc(x, 89, 9, 3, '#fff'); disc(x, 87, 5, 2, ['#e8402a', '#5ab84a', '#f8c040'][x % 3]); });
  R(10, 70, 8, 76, '#7a4a22'); R(142, 70, 8, 76, '#7a4a22');                                   // ghế
  R(200, 22, 70, 50, '#fff6d0'); R(202, 24, 66, 46, '#bfe6ff'); R(234, 24, 2, 46, '#fff6d0'); disc(250, 40, 8, 8, '#ffe07a');   // cửa sổ nắng sớm
  R(180, 104, 120, 30, '#f8f8ff'); R(180, 96, 34, 14, '#ffffff'); R(176, 92, 6, 54, '#5a3a22'); R(300, 112, 6, 34, '#5a3a22'); R(200, 110, 100, 24, '#4a7ad8');   // giường
}
/* --- Phòng học vàng | phòng khách hồng (dự phòng) --- */
function drawRooms2(p) {
  const { R, disc } = p;
  R(0, 0, 160, 146, '#f8d84a'); for (let y = 6; y < 146; y += 12) R(0, y, 160, 1, '#e8c83a');
  R(160, 0, 160, 146, '#f6a8c8'); for (let x = 166; x < W; x += 12) R(x, 0, 1, 146, '#e898b8');
  R(157, 0, 6, 146, '#5a3a22'); R(0, 146, W, 34, '#a8703a'); for (let x = 0; x < W; x += 20) R(x, 146, 1, 34, '#8a5a2a');
  R(14, 20, 50, 70, '#8a5a32'); for (let y = 0; y < 3; y++) for (let k = 0; k < 6; k++) R(18 + k * 7, 26 + y * 22, 5, 16, ['#e8402a', '#3a7ad8', '#5ab84a', '#f8a020'][(k + y) % 4]);   // kệ sách
  R(80, 98, 70, 6, '#8a5a32'); R(84, 104, 5, 42, '#6a3a1a'); R(142, 104, 5, 42, '#6a3a1a'); R(110, 84, 2, 14, '#333'); disc(116, 82, 7, 3, '#f8e060');   // bàn học + đèn
  R(96, 90, 12, 8, '#fff'); R(120, 92, 14, 6, '#3a7ad8');
  R(190, 104, 110, 30, '#e86a9a'); R(186, 90, 12, 44, '#d85a8a'); R(292, 90, 12, 44, '#d85a8a'); R(196, 92, 94, 16, '#f08ab0');   // sofa
  R(220, 30, 50, 36, '#fff'); R(223, 33, 44, 30, '#9ad0a0'); disc(245, 52, 10, 6, '#5aa85a');   // tranh treo
  R(296, 60, 8, 86, '#5a9a4a'); disc(300, 56, 12, 14, '#4aa84a');   // cây
}
function bgSrc(I, n) { return n === 1 ? (I.diningBedroomBg || cached('r1', drawRooms1)) : (I.studyLivingBg || cached('r2', drawRooms2)); }
/* Vẽ nền 2 phòng; rev[k] = phần tường đã sơn (0 → 1, quét từ trái sang phải); dark = độ tối phòng học */
function rooms(g, I, n, rev, t, dark = 0) {
  const src = bgSrc(I, n);
  if (src.naturalWidth) cover(g, src, 0, 0, W, H); else g.drawImage(src, 0, 0, W, H);
  const gr = greyOf(src);
  [0, 1].forEach(k => {
    const r = rev[k]; if (r >= 1) return; const x0 = k * 160;
    for (let y = 0; y < H; y += 6) {   // mép cọ lởm chởm
      const e = r <= 0 ? x0 : Math.min(x0 + 160, x0 + r * 168 - 6 + hash(y, k + 3) * 10 + (reduceMotion ? 0 : Math.sin(t / 90 + y) * 1.5));
      if (e < x0 + 160) g.drawImage(gr, Math.max(x0, e) * K, y * K, (x0 + 160 - Math.max(x0, e)) * K, 6 * K, Math.max(x0, e), y, x0 + 160 - Math.max(x0, e), 6);
    }
  });
  if (dark > 0) { g.fillStyle = `rgba(10,10,30,${0.55 * dark})`; g.fillRect(0, 0, 160, H); }
}
/* --- Thùng sơn: dải 4 ô (cam, xanh, vàng, hồng) --- */
const CAN_C = ['#f08a24', '#2f80e0', '#f8d020', '#f06aa8'];
function cellS(g, im, n, k, cx, by, h) {
  const cw = im.naturalWidth / n, ch = im.naturalHeight, r = h / ch;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, k * cw, 0, cw, ch, cx - cw * r / 2, by - ch * r, cw * r, ch * r); g.imageSmoothingEnabled = false;
}
function drawCan(g, k, cx, by, h) {
  const s = h / 30, R = (a, b, w, hh, c) => { g.fillStyle = c; g.fillRect(cx + a * s, by + b * s, w * s, hh * s); };
  R(-11, -22, 22, 22, '#9aa4b0'); R(-11, -22, 4, 22, '#c8d0da'); R(7, -22, 4, 22, '#6a7480'); R(-12, -25, 24, 4, '#5a6470');
  R(-10, -24, 20, 3, CAN_C[k]); R(-2, -21, 4, 6, CAN_C[k]); R(6, -21, 3, 9, CAN_C[k]); R(-6, -14, 12, 8, '#fff'); R(-4, -12, 8, 4, CAN_C[k]);
}
function canS(g, I, k, cx, by, h) { if (I.paintCansSprite) cellS(g, I.paintCansSprite, 4, k, cx, by, h); else drawCan(g, k, cx, by, h); }
/* --- Họa sĩ (dự phòng): áo yếm trắng, mũ đỏ, cầm cọ --- */
function drawPainter(g, cx, by, h, t) {
  const s = h / 60, R = (a, b, w, hh, c) => { g.fillStyle = c; g.fillRect(cx + a * s, by + b * s, w * s, hh * s); }, wv = reduceMotion ? 0 : Math.round(Math.sin(t / 200) * 2);
  R(-6, -8, 5, 8, '#6a3a1a'); R(1, -8, 5, 8, '#6a3a1a'); R(-7, -30, 14, 22, '#f8f8f8'); R(-9, -38, 18, 10, '#8a8a92'); R(-5, -26, 3, 3, '#2f80e0'); R(2, -18, 3, 3, '#f06aa8');
  R(-7, -52, 14, 14, '#f6d1a8'); R(-8, -55, 16, 5, '#d62828'); R(-3, -46, 2, 2, '#1b1533'); R(2, -46, 2, 2, '#1b1533'); R(-1, -42, 3, 1, '#b5523a');
  R(9, -50 + wv, 3, 14, '#f6d1a8'); R(10, -62 + wv, 2, 12, '#8a5a32'); R(8, -66 + wv, 6, 5, '#2f80e0');
}
function painterS(g, I, cx, by, h, t, bounce = true) {
  const b = bounce && !reduceMotion ? Math.abs(Math.sin(t / 260)) * -2 : 0;
  if (I.roomDesignerSprite) { const im = I.roomDesignerSprite, r = h / im.naturalHeight; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, cx - im.naturalWidth * r / 2, by - h + b, im.naturalWidth * r, h); g.imageSmoothingEnabled = false; }
  else drawPainter(g, cx, by + b, h, t);
}
function sparkles(g, t, x, y, r, n = 6) {
  if (reduceMotion) return;
  for (let k = 0; k < n; k++) {
    const a = t / 500 + k * (6.283 / n), d = r * (0.6 + 0.4 * Math.sin(t / 300 + k)), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, z = 1 + (Math.sin(t / 150 + k * 2) + 1);
    g.fillStyle = k % 2 ? '#fff6c0' : '#ffffff'; g.fillRect(px - z / 2, py, z, 1); g.fillRect(px, py - z / 2, 1, z);
  }
}
function frameRoom(g, k, t) {   // khung vàng nhấp nháy quanh phòng đang chọn
  const a = 0.55 + 0.35 * Math.sin(t / 220); g.strokeStyle = `rgba(255,226,90,${a})`; g.lineWidth = 2; g.strokeRect(k * 160 + 2, 2, 156, H - 4);
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  t1: { who: 'Cozy Room Colours', v: 'v1', en: 'The colours you paint the rooms in your house can make you more [comfortable]. The following colours can help you to [eat, sleep, study and relax] in your own home.', vi: 'Màu sơn các phòng trong nhà có thể giúp em thấy [thoải mái] hơn. Những màu sau giúp em [ăn, ngủ, học và thư giãn] ngay trong nhà mình.' },
  go: { who: 'Room Designer', v: 'n0', en: 'Let’s design [cozy rooms]! Pick up your [paintbrush]!', vi: 'Cùng thiết kế những [căn phòng ấm cúng]! Cầm [cọ sơn] lên nào!' },
  d1: { who: 'The dining room', v: 'n1', en: 'The [dining room]. Which colour makes you feel [hungrier at mealtime]?', vi: '[Phòng ăn]. Màu nào làm em thấy [đói hơn vào giờ ăn]?' },
  dw: { who: 'Gợi ý', v: 'w1', en: 'Not black! [Orange] makes you feel hungrier at mealtime.', vi: 'Không phải màu đen! Màu [cam] làm em thấy đói hơn vào giờ ăn.' },
  d2: { who: 'The dining room · Orange', v: 'v2', en: 'The colour [orange] can make you feel [hungrier] at [mealtime]. It also [encourages] more interesting talk between family members.', vi: 'Màu [cam] có thể làm em thấy [đói hơn] vào [giờ ăn]. Nó còn [khuyến khích] các thành viên trong gia đình trò chuyện thú vị hơn.' },
  b1: { who: 'The bedroom', v: 'n2', en: 'The [bedroom]. Which colour is perfect for [relaxing]?', vi: '[Phòng ngủ]. Màu nào hoàn hảo để [thư giãn]?' },
  bw: { who: 'Gợi ý', v: 'w2', en: 'Not red! [Blue] is a very relaxing colour.', vi: 'Không phải màu đỏ! [Xanh dương] là màu rất thư giãn.' },
  b2: { who: 'The bedroom · Blue', v: 'v3', en: 'The perfect colour for your bedroom is [blue]. It is a very [relaxing] colour, and can make you feel happier and more [positive] when you [wake up] in the morning.', vi: 'Màu hoàn hảo cho phòng ngủ là [xanh dương]. Đó là màu rất [thư giãn], giúp em vui hơn và [tích cực] hơn khi [thức dậy] vào buổi sáng.' },
  s1: { who: 'The study', v: 'n3', en: 'The [study] is too dark. Hold the button to paint it [yellow]!', vi: '[Phòng học] tối quá. Nhấn giữ nút để sơn màu [vàng]!' },
  s2: { who: 'The study · Yellow', v: 'v4', en: '[Yellow] is a good colour for this room: it makes you feel happier and [helps you to think]. It also makes [dark spaces] a little [brighter].', vi: 'Màu [vàng] rất hợp với phòng này: nó làm em vui hơn và [giúp em suy nghĩ]. Nó còn làm [những chỗ tối] [sáng hơn] một chút.' },
  l1: { who: 'The living room', v: 'n4', en: 'The [living room]. Which colour helps you to [relax]?', vi: '[Phòng khách]. Màu nào giúp em [thư giãn]?' },
  lw: { who: 'Gợi ý', v: 'w3', en: 'Avoid [red, purple and black]! They don’t help you to relax.', vi: 'Tránh màu [đỏ, tím và đen]! Chúng không giúp em thư giãn.' },
  l2: { who: 'The living room · Pink', v: 'v5', en: 'The perfect colour for your living room is [pink]. Don’t use such colours as [red, purple, and black] because they don’t help you to [relax].', vi: 'Màu hoàn hảo cho phòng khách là [hồng]. Đừng dùng những màu như [đỏ, tím và đen] vì chúng không giúp em [thư giãn].' },
  fin: { who: 'Colour chart', v: 'n5', en: 'Great! [Four rooms, four perfect colours]. Let’s go to the lesson game!', vi: 'Tuyệt! [Bốn phòng, bốn màu hoàn hảo]. Vào game bài học thôi!' }
};
const plainText = s => s.replace(/[[\]]/g, '');
// Mỗi phòng: cảnh, nửa (0 trái / 1 phải), màu đúng / sai, câu hỏi / gợi ý / bài đọc, nhãn
const ROOMS = [
  { scene: 'rooms1', half: 0, can: 0, ok: 'ORANGE 🟠', bad: 'BLACK ⚫', badC: '#151515', ask: 'd1', wrong: 'dw', sub: 'd2', tag: '🍽️ Feel hungrier at mealtime & encourages interesting family talk!' },
  { scene: 'rooms1', half: 1, can: 1, ok: 'BLUE 🔵', bad: 'RED 🔴', badC: '#d62828', ask: 'b1', wrong: 'bw', sub: 'b2', tag: '🛏️ Relaxing! Happier & more positive when you wake up!' },
  { scene: 'rooms2', half: 0, can: 2, hold: true, ask: 's1', sub: 's2', tag: '☀️ Makes dark spaces brighter, happier & helps you to think!' },
  { scene: 'rooms2', half: 1, can: 3, ok: 'PINK 🌸', bad: 'RED / PURPLE / BLACK', badC: '#5a1a5a', ask: 'l1', wrong: 'lw', sub: 'l2', tag: '🛋️ Avoid red, purple & black — they don’t help you to relax!' }
];
const CHART = [
  { icon: '🍽️', room: 'Dining room', c: 'Orange', vi: 'cam · đói hơn, trò chuyện vui hơn', bg: '#f08a24' },
  { icon: '🛏️', room: 'Bedroom', c: 'Blue', vi: 'xanh dương · thư giãn, tích cực khi thức dậy', bg: '#2f80e0' },
  { icon: '📚', room: 'Study', c: 'Yellow', vi: 'vàng · vui hơn, giúp suy nghĩ, sáng hơn', bg: '#f8d020' },
  { icon: '🛋️', room: 'Living room', c: 'Pink', vi: 'hồng · thư giãn (tránh đỏ, tím, đen)', bg: '#f06aa8' }
];

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', room: 0, rev: [0, 0, 0, 0], paintT: 0, prog: 0, holding: false, wrongT: 0, wrongC: '', okT: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [room, setRoom] = useState(0);          // phòng đang làm (0–3)
  const [step, setStep] = useState('ask');      // ask → paint → done (phòng cuối của cảnh)
  const [tags, setTags] = useState([]);
  const [wrong, setWrong] = useState('');
  const [pct, setPct] = useState(0);

  const started = useRef(false);
  const timers = useRef([]);
  const later = (ms, fn) => { timers.current.push(setTimeout(fn, ms)); };
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const [sub, setSub] = useState(SUBS.t1);
  const say = useCallback(s => { setSub(s); if (started.current && s.v) Sound.voice(s.v, plainText(s.en)); }, []);
  const chain = (list, done) => { let t = 0; list.forEach(s => { later(t, () => say(s)); t += (s.v ? (DUR[s.v] || 1800) : 1500) + 300; }); if (done) later(t, done); };
  const go = useCallback(name => { clearLater(); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const g = G.current;
    clearLater(); setWrong('');
    if (scene === 'title') chain([SUBS.t1, SUBS.go]);
    if (scene === 'rooms1') { g.rev = [0, 0, 0, 0]; g.room = 0; setRoom(0); setStep('ask'); setTags([]); chain([SUBS.d1]); }
    if (scene === 'rooms2') { g.rev = [1, 1, 0, 0]; g.room = 2; g.prog = 0; g.holding = false; setPct(0); setRoom(2); setStep('ask'); setTags([]); chain([SUBS.s1]); }
    if (scene === 'finish') { saveProgress({ story: 1 }); Sound.play('done'); chain([SUBS.fin]); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  const finishRoom = k => {   // sơn xong phòng k: lấp lánh, nhãn, đọc câu trong bài, rồi sang phòng sau
    const g = G.current; g.okT = performance.now(); Sound.play('sparkle'); setTags(t => [...t, k]);
    chain([SUBS[ROOMS[k].sub]], () => {
      if (k === 1 || k === 3) { setStep('done'); return; }
      g.room = k + 1; setRoom(k + 1); setStep('ask'); say(SUBS[ROOMS[k + 1].ask]);
    });
  };

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, lastT = 0, lastPct = -1, br = 0;
    const frame = now => {
      const g = G.current, dt = lastT ? Math.min(100, now - lastT) : 16; lastT = now;
      const I = imgsRef.current, S = g.scene;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      // sơn tự động sau khi chọn đúng màu (phòng ăn, ngủ, khách)
      if (g.paintT) {
        const k = g.room; g.rev[k] = Math.min(1, (now - g.paintT) / 1700);
        br += dt; if (br > 230) { br = 0; Sound.play('brush'); }
        if (g.rev[k] >= 1) { g.paintT = 0; finishRef.current(k); }
      }
      // giữ nút sơn vàng phòng học
      if (S === 'rooms2' && g.room === 2 && g.holding && g.prog < 1) {
        g.prog = Math.min(1, g.prog + dt / 4200); g.rev[2] = g.prog;
        br += dt; if (br > 230) { br = 0; Sound.play('brush'); }
        const v = Math.floor(g.prog * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.prog);
        if (g.prog >= 1) { g.holding = false; setStep('paint'); finishRef.current(2); }
      }
      const sh = g.wrongT && now - g.wrongT < 400 && !reduceMotion ? Math.round(Math.sin((now - g.wrongT) / 30) * 3) : 0;
      if (S === 'title') {
        rooms(ctx, I, 1, [1, 1], now);
        ctx.fillStyle = 'rgba(10,8,20,.25)'; ctx.fillRect(0, 0, W, H);
        painterS(ctx, I, 62, 176, 92, now);
        [0, 1, 2, 3].forEach(k => canS(ctx, I, k, 196 + k * 30, 176, 26));
        sparkles(ctx, now, 62, 100, 34, 6);
      } else if (S === 'rooms1' || S === 'rooms2') {
        const n = S === 'rooms1' ? 1 : 2, base = n === 1 ? 0 : 2;
        ctx.save(); ctx.translate(sh, 0);
        rooms(ctx, I, n, [g.rev[base], g.rev[base + 1]], now, n === 2 ? 1 - g.rev[2] : 0);
        ctx.restore();
        const k = g.room, R = ROOMS[k], half = R.half;
        if (g.wrongT && now - g.wrongT < 700) { ctx.globalAlpha = 0.5 * (1 - (now - g.wrongT) / 700); ctx.fillStyle = g.wrongC; ctx.fillRect(half * 160, 0, 160, H); ctx.globalAlpha = 1; }
        if (!(k === 1 && g.rev[1] >= 1) && !(k === 3 && g.rev[3] >= 1)) frameRoom(ctx, half, now);
        const painting = g.paintT || (k === 2 && g.holding);
        const px = half * 160 + (painting || g.rev[k] > 0 ? Math.min(150, Math.max(12, g.rev[k] * 160)) : 40);
        painterS(ctx, I, px, 178, 70, now, !!painting);
        canS(ctx, I, R.can, half * 160 + (half ? 30 : 130), 178, 28);
        if (g.okT && now - g.okT < 1800) sparkles(ctx, now, half * 160 + 80, 80, 50, 10);
      } else if (S === 'finish') {
        rooms(ctx, I, 2, [1, 1], now); ctx.fillStyle = 'rgba(10,8,20,.45)'; ctx.fillRect(0, 0, W, H);
      }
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
  const finishRef = useRef(finishRoom); finishRef.current = finishRoom;

  const touch = () => { started.current = true; Sound.unlock(); };
  const holdDown = e => {
    const g = G.current; if (g.prog >= 1) return; e.preventDefault();
    touch(); g.holding = true;
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const pick = ok => {
    touch(); if (step !== 'ask') return; clearLater(); const R = ROOMS[room], g = G.current;
    if (!ok) { g.wrongT = performance.now(); g.wrongC = R.badC; setWrong(R.bad); Sound.play('wrong'); say(SUBS[R.wrong]); return; }
    setWrong(''); setStep('paint'); Sound.play('correct'); g.paintT = performance.now();
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-800 text-white shadow-[inset_-3px_-3px_0_#1e1b4b,inset_3px_3px_0_#a5b4fc,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tagS = 'font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const R = ROOMS[room], inRooms = scene === 'rooms1' || scene === 'rooms2';
  const opts = R && !R.hold ? [[R.ok, true], [R.bad, false]].sort((a, b) => (room % 2 ? (a[1] ? 1 : -1) : (a[1] ? -1 : 1))) : [];

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} data-room={room} data-step={step} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: sơn màu cho phòng ăn, phòng ngủ, phòng học và phòng khách" />
        {scene === 'title' && <div className="absolute left-[30%] right-[3%] top-[6%] bg-black/65 border-4 border-orange-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none" data-title>
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#c2410c]" style={{ fontSize: 'min(4.2vw, 32px)' }}>COZY ROOM COLOUR DESIGNER</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.4vw, 17px)' }} lang="en">🎨 Colours help you eat, sleep, study & relax</p>
        </div>}
        {inRooms && <div className="absolute left-[2%] right-[2%] top-[3%] flex flex-col gap-1 items-start pointer-events-none" data-tags>
          <p className={`${tagS} bg-white`} style={{ fontSize: 'min(2.8vw, 20px)' }} lang="en">🎨 {['The dining room', 'The bedroom', 'The study', 'The living room'][room]} · {room + 1}/4</p>
          {tags.map(i => <p key={i} className={tagS} data-tag={'room' + i} style={{ fontSize: 'min(2.4vw, 17px)' }} lang="en">✅ {ROOMS[i].tag}</p>)}
        </div>}
        {scene === 'rooms2' && room === 2 && step === 'ask' && <p className="absolute font-pixel text-white bg-black/70 border-2 border-white px-1 pointer-events-none leading-none" data-paint={pct} style={{ right: '3%', bottom: '4%', fontSize: 'min(2.4vw, 17px)' }} lang="en">☀️ YELLOW · {pct}%</p>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[5%] top-[6%] border-4 border-slate-900 shadow-[4px_4px_0_#000] pointer-events-none font-pixel bg-[#fffaf0] px-2 py-1" data-board>
            <p className="text-center leading-none text-orange-700" style={{ fontSize: 'min(3.2vw, 24px)' }} lang="en">🎨 4 ROOMS · 4 PERFECT COLOURS</p>
            <ul className="grid grid-cols-2 gap-x-2 gap-y-[0.6vw] sm:gap-y-1 mt-1" style={{ fontSize: 'min(2.4vw, 17px)' }}>
              {CHART.map(it => <li key={it.room} className="leading-tight text-slate-900 flex gap-1 items-start" data-chart={it.c}>
                <span className="inline-block border-2 border-black shrink-0" style={{ background: it.bg, width: '1.3em', height: '1.3em' }} />
                <span>{it.icon} <b lang="en">{it.room}: {it.c}</b><br /><span className="text-slate-600">{it.vi}</span></span></li>)}
            </ul>
          </div>)}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-orange-300 leading-none mb-1 flex-1">{sub.who}</p>
          {sub.v && <button type="button" onClick={() => { touch(); Sound.voice(sub.v, plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>}
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-orange-100 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => go('rooms1'))}>PICK UP PAINTBRUSH 🎨</button>}
          {inRooms && step === 'ask' && R.hold && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để sơn vàng phòng học">
              <span className="relative">HOLD TO PAINT YELLOW ☀️ · {pct}%</span>
            </button>)}
          {inRooms && step === 'ask' && !R.hold && opts.map(([label, ok]) =>
            <button key={label} className={`${plain} ${wrong === label ? 'ring-4 ring-rose-400' : ''}`} data-ok={ok ? 1 : 0} onClick={() => pick(ok)}>{label}</button>)}
          {scene === 'rooms1' && step === 'done' && <button className={gold} onClick={click(() => go('rooms2'))}>NEXT ROOMS ▶</button>}
          {scene === 'rooms2' && step === 'done' && <button className={gold} onClick={click(() => go('finish'))}>FINISH ▶</button>}
          {scene === 'finish' && <button className={gold} onClick={click(onLesson)}>VÀO GAME BÀI HỌC ▶</button>}
        </div>
      </section>
    </div>
  );
}
