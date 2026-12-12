/* ========================= TRANH PIXEL BÀI 36 ========================= */
/* Vẽ một lần vào canvas phụ 320x180 rồi dùng lại */
const CACHE = {};
function cached(key, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const q = c.getContext('2d'); q.imageSmoothingEnabled = false; fn(pen(q)); return (CACHE[key] = c);
}
// Băng rôn trống của 5 gian hàng trong ảnh sân trường (khung logic 320x180) — game ghi biểu tượng dự án lên đó
const BOOTHS = [{ x: 30, y: 78, w: 40 }, { x: 109, y: 98, w: 32 }, { x: 155, y: 98, w: 28 }, { x: 258, y: 98, w: 30 }, { x: 297, y: 97, w: 32 }];
const PAIR = { x: 162, by: 174, h: 84 };          // 2 bạn tình nguyện đứng giữa sân
const EXCH = { x: 66, y: 104 };                    // bàn đổi giấy (ảnh vườn) — giấy bay tới đây
const POTS = [[42, 105], [58, 106], [86, 106], [100, 105]];   // chậu cây đổi được, đặt trên bàn
const BEDS = [[198, 118], [216, 116], [236, 118], [228, 136], [246, 138], [288, 150], [304, 146]];   // rau trong luống (ảnh vườn) — thu hoạch bay vào giỏ
const GIRL = { x: 118, by: 178, h: 76 }, BOY = { x: 176, by: 178, h: 76 };   // 2 bạn ở cảnh vườn

/* --- Sân trường ngày hội (dự phòng khi không có ảnh) --- */
function drawFair(p) {
  const { R, disc, line } = p;
  p.sky(0, 70, '#5aa8e8', '#d8f0ff');
  R(0, 40, W, 70, '#f0c860'); R(0, 40, W, 6, '#c8503a'); R(0, 34, W, 6, '#a83a2a');
  for (let x = 8; x < W; x += 22) { R(x, 52, 12, 16, '#5a8aa8'); R(x, 78, 12, 18, '#5a8aa8'); R(x - 2, 72, 16, 2, '#e8d8b0'); }
  R(0, 106, W, 74, '#e0c8a0'); for (let y = 110; y < 180; y += 9) for (let x = (y % 18 ? 0 : 9); x < W; x += 18) R(x, y, 16, 1, '#c8b088');
  for (let i = 0; i < 16; i++) { const x = i * 20 + 4, y = 20 + Math.abs(8 - i) * 1.2; line(x, y, x + 20, y, '#7a5a3a'); R(x + 4, y + 1, 6, 6, ['#e8504a', '#ffd040', '#4ab84a', '#4a8ae8'][i % 4]); }
  BOOTHS.forEach((b, i) => { const c = ['#e8504a', '#3a6ad8', '#3aa85a', '#e8a830', '#3aa85a'][i]; R(b.x - b.w / 2 - 2, b.y - 8, b.w + 4, 6, c); R(b.x - b.w / 2, b.y - 2, b.w, 9, '#fffef2'); R(b.x - b.w / 2, b.y + 12, b.w, 12, c); R(b.x - b.w / 2 - 1, b.y + 7, 2, 18, '#8a6a4a'); R(b.x + b.w / 2 - 1, b.y + 7, 2, 18, '#8a6a4a'); });
  disc(60, 46, 34, 26, '#3a8a3a'); disc(44, 40, 18, 14, '#4aa84a'); R(56, 60, 8, 50, '#7a4a2a'); disc(60, 112, 20, 4, '#b8b0a0');
}
function fairBg(p, I) { if (I.fairCourtyardBg) cover(p.g, I.fairCourtyardBg, 0, 0, W, H); else p.g.drawImage(cached('fair', drawFair), 0, 0); }
/* --- Vườn rau + trạm đổi giấy lấy cây (dự phòng) --- */
function drawGarden(p) {
  const { R, disc } = p;
  p.sky(0, 80, '#5aa8e8', '#e0f4ff');
  R(0, 50, W, 40, '#f0c860'); R(0, 46, W, 5, '#c8503a'); for (let x = 10; x < W; x += 26) R(x, 60, 12, 16, '#5a8aa8');
  R(0, 88, W, 92, '#7ac04a'); for (let y = 92; y < 180; y += 6) for (let x = (y % 12 ? 0 : 5); x < W; x += 10) R(x, y, 2, 2, '#6aac3a');
  R(140, 150, 180, 30, '#b8905a'); R(0, 160, 140, 20, '#b8905a');
  [[176, 118], [176, 138]].forEach(([x, y]) => R(x - 6, y, 136, 12, '#7a4a2a'));
  R(30, 100, 80, 6, '#9a6a3a'); R(34, 106, 4, 16, '#7a4a2a'); R(102, 106, 4, 16, '#7a4a2a');
  [[40, 94], [52, 92], [64, 95]].forEach(([x, y]) => { R(x, y, 10, 6, '#f4f0e8'); R(x, y + 2, 10, 1, '#c8c0b0'); });
  R(84, 88, 18, 12, '#3a8ad8'); R(86, 90, 14, 2, '#8ac8f8');
  R(262, 70, 50, 34, '#cfe8f0'); R(262, 70, 50, 3, '#8ab0c0'); for (let x = 268; x < 312; x += 10) R(x, 72, 1, 32, '#8ab0c0');
  disc(16, 70, 20, 22, '#3a8a3a');
}
function gardenBg(p, I) { if (I.greenGardenBg) cover(p.g, I.greenGardenBg, 0, 0, W, H); else p.g.drawImage(cached('garden', drawGarden), 0, 0); }
/* --- 2 bạn tình nguyện (dự phòng): bạn nữ + bạn nam, áo trắng, đeo băng tình nguyện xanh --- */
function drawKid(g, x, by, s, girl, wave) {
  const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x + a * s), Math.round(by + b * s), Math.ceil(w * s), Math.ceil(h * s)); };
  R(-5, -10, 4, 10, '#2a3a6a'); R(1, -10, 4, 10, '#2a3a6a'); R(-6, -1, 5, 2, '#222'); R(1, -1, 5, 2, '#222');
  if (girl) R(-7, -20, 14, 10, '#2a3a6a');
  R(-7, -36, 14, 17, '#fafaf4'); R(-7, -30, 14, 4, '#3ab86a');   // áo trắng + băng tình nguyện
  R(-10, -35, 3, wave ? 3 : 12, '#f2c8a0'); if (wave) R(-12, -44, 3, 10, '#f2c8a0'); R(7, -35, 3, 12, '#f2c8a0');
  R(-5, -47, 10, 11, '#f2c8a0'); R(-6, -49, 12, 4, '#2a1a10'); if (girl) { R(-7, -47, 3, 12, '#2a1a10'); R(4, -47, 3, 12, '#2a1a10'); }
  R(-3, -43, 2, 2, '#222'); R(2, -43, 2, 2, '#222'); R(-2, -39, 4, 1, '#c85a5a');
}
function pairS(g, I, x, by, h, t, wave = false) {
  const breathe = reduceMotion ? 0 : Math.sin(t / 600) * 0.008;
  if (I.studentVolunteerSprite) sprite(g, I.studentVolunteerSprite, x, by, h, 1, 0, breathe);
  else { const s = h / 50; drawKid(g, x - 9 * s, by, s, true, wave); drawKid(g, x + 9 * s, by, s, false, false); }
}
/* --- 5 biểu tượng dự án: ảnh là dải ngang 5 ô bằng nhau (Tutoring, Postcard, Visit, Garden, Paper); thiếu ảnh thì tự vẽ --- */
function drawIcon(g, k, cx, cy, s) {
  const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(cx + a * s), Math.round(cy + b * s), Math.ceil(w * s), Math.ceil(h * s)); };
  if (k === 0) { R(-8, -5, 8, 11, '#fff'); R(0, -5, 8, 11, '#f0f0e0'); R(-1, -5, 2, 11, '#3a6ad8'); R(-6, -2, 5, 1, '#888'); R(2, -2, 5, 1, '#888'); R(4, -9, 2, 9, '#ffd040'); }
  else if (k === 1) { R(-8, -5, 16, 11, '#fff4e0'); R(-7, -4, 6, 5, '#e8504a'); R(2, -3, 5, 1, '#888'); R(2, 0, 5, 1, '#888'); R(-6, 4, 4, 4, '#ffd040'); R(-1, 5, 4, 4, '#ffd040'); }
  else if (k === 2) { R(-8, -4, 16, 10, '#7a4ad8'); R(-7, -3, 14, 8, '#fff'); R(-4, -8, 3, 3, '#333'); R(1, -8, 3, 3, '#333'); R(-1, -7, 2, 1, '#333'); R(-2, 0, 4, 3, '#e84a7a'); }
  else if (k === 3) { R(-8, -1, 16, 8, '#a8703a'); R(-6, -6, 3, 6, '#ff8a20'); R(-1, -8, 5, 7, '#4ab84a'); R(4, -5, 4, 4, '#e8504a'); }
  else { R(-9, -2, 7, 8, '#f4f0e8'); R(-9, 0, 7, 1, '#bbb'); R(-1, 1, 3, 2, '#3ab86a'); R(2, 0, 1, 4, '#3ab86a'); R(4, 1, 6, 6, '#b8603a'); R(5, -5, 4, 6, '#4ab84a'); }
}
function iconS(g, I, k, cx, cy, size) {
  const im = I.fiveProjectsSprite;
  if (im) {
    const cw = im.naturalWidth / 5, ch = im.naturalHeight, r = Math.min(size / cw, size / ch);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(im, k * cw, 0, cw, ch, cx - cw * r / 2, cy - ch * r / 2, cw * r, ch * r); g.imageSmoothingEnabled = false;
  } else drawIcon(g, k, cx, cy, size / 22);
}
function coins(g, t0, now, x, y) {   // đồng xu bay lên khi gây quỹ
  if (reduceMotion) return;
  for (let k = 0; k < 12; k++) {
    const a = ((now - t0) / 1400 + k / 12) % 1, px = x + Math.cos(k * 2.3) * (10 + a * 30), py = y - a * 46 + Math.sin(k) * 6;
    g.globalAlpha = 1 - a; g.fillStyle = '#ffd040'; g.fillRect(Math.round(px), Math.round(py), 3, 3); g.fillStyle = '#fff2a0'; g.fillRect(Math.round(px), Math.round(py), 1, 1); g.globalAlpha = 1;
  }
}
function sprout(g, x, y, a, k) {   // cây rau lớn dần theo a (0..1)
  if (a <= 0) return;
  const h = Math.max(1, Math.round(12 * a)), c = ['#3a9a3a', '#4ab84a', '#2f8a3a'][k % 3];
  g.fillStyle = '#2a6a2a'; g.fillRect(x, y - h, 1, h);
  g.fillStyle = c; const L = Math.round(2 + 4 * a);
  g.fillRect(x - L, y - h + 1, L, 2); g.fillRect(x + 1, y - h + 3, L, 2); if (a > 0.5) g.fillRect(x - 2, y - h - 2, 5, 3);
  if (a >= 1) { g.fillStyle = ['#ff8a20', '#e8504a', '#7ac83a'][k % 3]; g.fillRect(x - 2, y - 3, 5, 3); }
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  t1: { who: 'Bright Future school', v: 'v1', en: 'Bright Future school has many [community activities] for students. The school believes that a good way for students to [develop themselves] is through [community service].', vi: 'Trường Bright Future có nhiều [hoạt động cộng đồng] cho học sinh. Nhà trường tin rằng một cách tốt để học sinh [phát triển bản thân] là qua [hoạt động phục vụ cộng đồng].' },
  go: { who: 'Bright Future school', v: 'n0', en: "Welcome to the Bright Future Community Fair! Let's start the fair!", vi: 'Chào mừng đến Ngày hội Cộng đồng Bright Future! Cùng bắt đầu ngày hội nào!' },
  all: { who: 'Ngày hội', v: 'v2', en: '[All students] can join any of these different projects.', vi: '[Tất cả học sinh] đều có thể tham gia bất kỳ dự án nào trong số các dự án khác nhau này.' },
  q1: { who: 'Tutoring', v: 'n1', en: 'Tutoring: Upper grade students [tutor] ... who? Choose the right answer!', vi: 'Dạy kèm: học sinh lớp trên [dạy kèm] ... ai? Chọn đáp án đúng nhé!' },
  w1: { who: 'Gợi ý', v: 'w1', en: 'Not teachers! Upper grade students tutor [lower grade students].', vi: 'Không phải thầy cô! Học sinh lớp trên dạy kèm [học sinh lớp dưới].' },
  a1: { who: 'Tutoring', v: 'v3', en: 'Tutoring: Upper grade students [tutor] lower grade students.', vi: 'Dạy kèm: học sinh lớp trên [dạy kèm] học sinh lớp dưới.' },
  q2: { who: 'Postcard-to-Help', v: 'n2', en: 'Postcard-to-Help: Students make and sell postcards to [raise money] for ... whom?', vi: 'Bưu thiếp giúp đỡ: học sinh làm và bán bưu thiếp để [gây quỹ] cho ... ai?' },
  w2: { who: 'Gợi ý', v: 'w2', en: 'Not tourists! The money is for [local children].', vi: 'Không phải khách du lịch! Tiền gây quỹ dành cho [trẻ em địa phương].' },
  a2: { who: 'Postcard-to-Help', v: 'v4', en: 'Postcard-to-Help: Students make and sell postcards to [raise money] for local children.', vi: 'Bưu thiếp giúp đỡ: học sinh làm và bán bưu thiếp để [gây quỹ] cho trẻ em địa phương.' },
  q3: { who: 'Visit-to-Read', v: 'n3', en: 'Visit-to-Read: Students read books to ... whom?', vi: 'Thăm và đọc sách: học sinh đọc sách cho ... ai?' },
  w3: { who: 'Gợi ý', v: 'w3', en: 'Not office workers! Students read books to [the elderly] at a [nursing home].', vi: 'Không phải nhân viên văn phòng! Học sinh đọc sách cho [người cao tuổi] ở [viện dưỡng lão].' },
  a3: { who: 'Visit-to-Read', v: 'v5', en: 'Visit-to-Read: Students visit a [nursing home] [monthly] and read books to [the elderly].', vi: 'Thăm và đọc sách: học sinh [hằng tháng] đến [viện dưỡng lão] và đọc sách cho [người cao tuổi].' },
  ok: { who: 'Ngày hội', v: 'n4', en: "Great job! Now let's start the green campaign!", vi: 'Làm tốt lắm! Giờ cùng bắt đầu chiến dịch xanh nào!' },
  gg: { who: 'Garden-to-Give', v: 'v6', en: 'Garden-to-Give: Students grow vegetables and [donate] them to local schools.', vi: 'Vườn rau sẻ chia: học sinh trồng rau và [tặng] cho các trường học địa phương.' },
  pp: { who: 'Paper-Plant-Exchange', v: 'v7', en: 'Paper-Plant-Exchange: Students collect paper and [exchange] it for plants. They then [look after] the plants in their school garden.', vi: 'Đổi giấy lấy cây: học sinh gom giấy và [đổi] lấy cây. Sau đó các em [chăm sóc] cây trong vườn trường.' },
  hold: { who: 'Chiến dịch xanh', v: 'n5', en: 'Hold the button to [exchange] paper for plants and harvest the vegetables!', vi: 'Nhấn giữ nút để [đổi] giấy lấy cây và thu hoạch rau!' },
  gdone: { who: 'Chiến dịch xanh', v: 'n6', en: 'Well done! The plants grow in the school garden, and the vegetables go to local schools.', vi: 'Giỏi lắm! Cây lớn lên trong vườn trường, còn rau được [tặng] cho các trường địa phương.' },
  fin: { who: 'Bright Future school', v: 'v8', en: 'Students learn that they can help people and the world around them when they do [community service]. They feel [useful and proud] because they do good things.', vi: 'Học sinh hiểu rằng các em có thể giúp mọi người và thế giới xung quanh khi làm [hoạt động cộng đồng]. Các em thấy [có ích và tự hào] vì đã làm việc tốt.' }
};
const plainText = s => s.replace(/[[\]]/g, '');
// 3 bước ghép đối tượng ở cảnh 2: dự án k, đáp án đúng, đáp án sai
const MATCH = [
  { k: 0, q: 'q1', no: 'w1', yes: 'a1', ask: '📚 Tutoring: Upper grade students tutor ...', ok: 'LOWER GRADE STUDENTS', bad: 'TEACHERS' },
  { k: 1, q: 'q2', no: 'w2', yes: 'a2', ask: '💌 Postcard-to-Help: raise money for ...', ok: 'LOCAL CHILDREN (Raise money)', bad: 'TOURISTS' },
  { k: 2, q: 'q3', no: 'w3', yes: 'a3', ask: '📖 Visit-to-Read: read books to ...', ok: 'THE ELDERLY AT A NURSING HOME (Monthly)', bad: 'OFFICE WORKERS' }
];

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', mstep: 0, okT: [], wrongT: 0, prog: 0, holding: false, doneT: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.t1);
  const [mstep, setMstep] = useState(0);       // 0..3 (3 = xong 3 dự án)
  const [locked, setLocked] = useState(false); // vừa chọn đúng, đang đọc câu trong bài
  const [wrong, setWrong] = useState('');
  const [pct, setPct] = useState(0);
  const [gdone, setGdone] = useState(false);

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const timers = useRef([]);
  const later = (ms, fn) => { timers.current.push(setTimeout(fn, ms)); };
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const say = useCallback(s => { setSub(s); if (started.current && s.v) Sound.voice(s.v, plainText(s.en)); }, []);
  const chain = (list, done) => { let t = 0; list.forEach(s => { later(t, () => say(s)); t += (s.v ? (DUR[s.v] || 1800) : 1500) + 300; }); if (done) later(t, done); };
  const go = useCallback(name => { clearLater(); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []);

  useEffect(() => {
    const g = G.current;
    clearLater();
    if (scene === 'title') chain([SUBS.t1, SUBS.go]);
    if (scene === 'match') { g.mstep = 0; g.okT = []; setMstep(0); setLocked(false); setWrong(''); chain([SUBS.all, SUBS.q1]); }
    if (scene === 'green') { g.prog = 0; g.holding = false; g.doneT = 0; setPct(0); setGdone(false); chain([SUBS.pp, SUBS.gg, SUBS.hold]); }
    if (scene === 'finish') { say(SUBS.fin); saveProgress({ story: 1 }); Sound.play('fanfare'); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); Sound.stopLoop(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, grow = 0, nPaper = 0, nVeg = 0;
    const papers = [], veg = [];
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (g.scene === 'green' && g.holding && g.prog < 1) {
        g.prog = Math.min(1, g.prog + dt / 7000);
        while (nPaper < 6 && g.prog >= nPaper * 0.05) { papers.push({ t0: now, k: nPaper }); nPaper++; Sound.play('page'); }
        grow += dt; if (grow > 480 && g.prog > 0.3 && g.prog < 0.65) { grow = 0; Sound.play('grow'); }
        while (nVeg < BEDS.length && g.prog >= 0.62 + nVeg * 0.05) { veg.push({ t0: now, k: nVeg }); nVeg++; Sound.play('pick'); }
        const v = Math.floor(g.prog * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.prog);
        if (g.prog >= 1) { g.holding = false; g.doneT = now; Sound.play('sparkle'); later(400, () => Sound.play('fanfare')); setGdone(true); later(900, () => say(SUBS.gdone)); }
      }
      if (g.prog === 0) { lastPct = -1; nPaper = 0; nVeg = 0; papers.length = 0; veg.length = 0; }

      if (g.scene === 'title') {
        fairBg(p, I); softClouds(ctx, now, [12, 26, 18], 0.35);
        glow(ctx, PAIR.x, PAIR.by - 40, 50, '255,240,170', 0.25);
        pairS(ctx, I, PAIR.x, PAIR.by, PAIR.h, now, true);
      } else if (g.scene === 'match') {
        fairBg(p, I); softClouds(ctx, now, [12, 26], 0.3);
        BOOTHS.forEach((b, k) => {   // băng rôn gian hàng: dự án đã ghép thì hiện biểu tượng
          const on = g.okT[k], cur = k === g.mstep && g.mstep < 3;
          if (cur && !reduceMotion) glow(ctx, b.x, b.y + 4, 22 + Math.sin(now / 200) * 3, '255,240,120', 0.55);
          if (on) { const a = Math.min(1, (now - on) / 400); iconS(ctx, I, k, b.x, b.y + 3 - (1 - a) * 8, 16 + (1 - a) * 8); }
        });
        const t1 = g.okT[1]; if (t1 && now - t1 < 2600) coins(ctx, t1, now, BOOTHS[1].x, BOOTHS[1].y);
        const sh = g.wrongT && now - g.wrongT < 400 && !reduceMotion ? Math.round(Math.sin((now - g.wrongT) / 30) * 3) : 0;
        pairS(ctx, I, PAIR.x + sh, PAIR.by, PAIR.h, now);
        // 5 biểu tượng dự án hàng dưới (3 dự án đầu ghép ở cảnh này, 2 dự án xanh ở cảnh sau)
        for (let k = 0; k < 5; k++) {
          const x = 32 + k * 64, y = 160, cur = k === g.mstep && g.mstep < 3;
          ctx.fillStyle = cur ? 'rgba(255,230,90,.9)' : g.okT[k] ? 'rgba(60,180,90,.85)' : 'rgba(0,0,0,.5)'; ctx.fillRect(x - 13, y - 13, 26, 26);
          ctx.globalAlpha = k > 2 && !g.okT[k] ? 0.5 : 1; iconS(ctx, I, k, x, y + (cur && !reduceMotion ? Math.sin(now / 250) : 0), 22); ctx.globalAlpha = 1;
        }
      } else if (g.scene === 'green') {
        gardenBg(p, I);
        const a = g.doneT ? 1 : g.prog, sep = ready('girl') && ready('boy');
        POTS.forEach(([x, y], k) => {   // giấy đổi thành chậu cây trên bàn, cây lớn dần (chăm sóc)
          const q = Math.max(0, Math.min(1, (a - 0.3 - k * 0.05) / 0.3)); if (q <= 0) return;
          if (q < 1) glow(ctx, x, y - 8, 10, '200,255,150', 0.6 * (1 - q));
          ctx.save(); ctx.translate(x, y); ctx.scale(1.6, 1.6); ctx.translate(-x, -y);
          ctx.fillStyle = '#b8603a'; ctx.fillRect(x - 4, y - 5, 8, 6); ctx.fillStyle = '#8a4a2a'; ctx.fillRect(x - 5, y - 6, 10, 2); sprout(ctx, x, y - 6, q, k); ctx.restore();
        });
        if (a > 0.6 && a < 1 && !reduceMotion) BEDS.forEach(([x, y], k) => glow(ctx, x, y, 8 + Math.sin(now / 180 + k) * 2, '255,250,170', 0.45));   // rau chín lấp lánh
        if (sep) {
          sprite(ctx, SPR.girl, GIRL.x, GIRL.by, GIRL.h, 1, 0, reduceMotion ? 0 : Math.sin(now / 600) * 0.008);
          sprite(ctx, SPR.boy, BOY.x, BOY.by, BOY.h, 1, 0, reduceMotion ? 0 : Math.sin(now / 650 + 1) * 0.008);
        } else pairS(ctx, I, (GIRL.x + BOY.x) / 2, GIRL.by, PAIR.h, now, !!g.doneT);
        papers.forEach(f => {   // giấy cũ bay từ tay bạn nữ tới bàn đổi
          const q = Math.min(1, (now - f.t0) / 700); if (q >= 1) return;
          const x0 = GIRL.x, y0 = GIRL.by - 44, x = x0 + (EXCH.x - x0) * q, y = y0 + (EXCH.y - y0) * q - Math.sin(q * Math.PI) * 24;
          ctx.save(); ctx.translate(x, y); ctx.rotate(q * 6 + f.k); ctx.fillStyle = '#f8f6ee'; ctx.fillRect(-4, -3, 8, 6); ctx.fillStyle = '#b8b0a0'; ctx.fillRect(-3, -1, 6, 1); ctx.restore();
        });
        veg.forEach(f => {   // rau thu hoạch bay vào giỏ của bạn nam
          const q = Math.min(1, (now - f.t0) / 800); if (q >= 1) return;
          const [x0, y0] = BEDS[f.k], x1 = BOY.x + 6, y1 = BOY.by - 30, x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q - Math.sin(q * Math.PI) * 22;
          ctx.fillStyle = ['#7ac83a', '#ff8a20', '#e8504a'][f.k % 3]; ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 4); ctx.fillStyle = '#3a8a3a'; ctx.fillRect(Math.round(x), Math.round(y) - 4, 1, 2);
        });
        if (g.doneT) {   // xong: trái tim bay lên trên giỏ rau (tặng trường bạn) + lấp lánh quanh chậu cây
          for (let k = 0; k < 5; k++) { const q = ((now - g.doneT) / 1600 + k / 5) % 1; ctx.globalAlpha = 1 - q; ctx.fillStyle = '#ff5a7a'; const x = BOY.x + 6 + Math.sin(k * 2 + q * 6) * 6, y = BOY.by - 40 - q * 34; ctx.fillRect(Math.round(x) - 2, Math.round(y), 2, 2); ctx.fillRect(Math.round(x) + 1, Math.round(y), 2, 2); ctx.fillRect(Math.round(x) - 1, Math.round(y) + 2, 3, 1); ctx.globalAlpha = 1; }
          POTS.forEach(([x, y], k) => { const r = 1 + (Math.sin(now / 300 + k) + 1) * 1.5; ctx.fillStyle = 'rgba(255,255,220,.9)'; ctx.fillRect(Math.round(x + 4), Math.round(y - 20), r, 1); });
        }
      } else if (g.scene === 'finish') {
        fairBg(p, I); softClouds(ctx, now, [12, 26], 0.3); ctx.fillStyle = 'rgba(10,10,30,.5)'; ctx.fillRect(0, 0, W, H);
        if (!reduceMotion) for (let k = 0; k < 16; k++) { const q = ((now / 2400) + k / 16) % 1; ctx.fillStyle = ['#ffd040', '#e8504a', '#4ab84a', '#4a8ae8'][k % 4]; ctx.fillRect(Math.round((k * 41) % W), Math.round(q * H), 2, 3); }   // hoa giấy rơi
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

  const touch = () => { started.current = true; Sound.unlock(); };
  const holdDown = e => {
    const g = G.current; if (g.prog >= 1) return; e.preventDefault();
    touch(); g.holding = true;
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const pickMatch = ok => {
    touch(); const g = G.current, m = MATCH[g.mstep]; if (!m || locked) return; clearLater();
    if (!ok) { g.wrongT = performance.now(); setWrong(m.bad); Sound.play('wrong'); say(SUBS[m.no]); return; }
    g.okT[m.k] = performance.now(); setWrong(''); setLocked(true); Sound.play('correct');
    if (m.k === 0) later(250, () => Sound.play('schoolBell')); if (m.k === 1) later(250, () => Sound.play('coin')); if (m.k === 2) later(250, () => Sound.play('sparkle'));
    const nx = g.mstep + 1;
    chain([SUBS[m.yes]], () => { g.mstep = nx; setMstep(nx); setLocked(false); if (nx < 3) say(SUBS[MATCH[nx].q]); else say(SUBS.ok); });
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-sky-900 text-white shadow-[inset_-3px_-3px_0_#062a4a,inset_3px_3px_0_#3a7ab8,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const prog = gdone ? 100 : pct, M = MATCH[mstep];
  const opts = M ? (M.k % 2 ? [[M.bad, false], [M.ok, true]] : [[M.ok, true], [M.bad, false]]) : [];
  const steps = [['📄 Collect paper', 0.25], ['♻️ Exchange it for plants', 0.4], ['🌱 Look after them in the school garden', 0.6], ['🥕 Grow vegetables', 0.8], ['🎁 Donate them to local schools', 1]];

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} data-step={mstep} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: ngày hội cộng đồng trường Bright Future" />
        {scene === 'title' && <div className="absolute left-[4%] right-[4%] top-[6%] bg-black/60 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(4.6vw, 36px)' }}>BRIGHT FUTURE COMMUNITY FAIR</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.6vw, 18px)' }} lang="en">Develop themselves through community service 🤝</p>
        </div>}
        {scene === 'match' && mstep < 3 && !locked && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[4%] text-center bg-white w-max max-w-[92%]`} data-ask style={{ fontSize: 'min(3vw, 21px)' }} lang="en">{M.ask}</p>}
        {scene === 'match' && locked && M && <div className={`${okTag} left-1/2 -translate-x-1/2 top-[4%] text-center w-max max-w-[92%]`} data-ok style={{ fontSize: 'min(3vw, 21px)' }}>
          ✅ <span lang="en">{PROJECTS[M.k].name}</span><br /><span className="text-amber-900" style={{ fontSize: 'min(2.5vw, 17px)' }}>{PROJECTS[M.k].vi}</span></div>}
        {scene === 'match' && mstep >= 3 && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[4%] text-center w-max max-w-[92%]`} data-matched style={{ fontSize: 'min(3vw, 21px)' }}>🎉 3 projects ready! Next: the green campaign 🌿</p>}
        {scene === 'green' && <div className="absolute right-[2%] top-[3%] bg-black/75 border-2 border-white px-2 py-1 pointer-events-none font-pixel leading-tight" data-green={prog} style={{ fontSize: 'min(2.5vw, 17px)' }} lang="en">
          <p className="text-lime-300">🌿 GREEN CAMPAIGN · {prog}%</p>
          <p className="text-emerald-200">♻️ Paper-Plant-Exchange</p>
          {steps.slice(0, 3).map(([s, at]) => <p key={s} className={prog >= at * 100 ? 'text-white' : 'text-slate-500'} data-st={prog >= at * 100 ? 1 : 0}>{prog >= at * 100 ? '✅' : '⬜'} {s}</p>)}
          <p className="text-orange-200 mt-0.5">🥕 Garden-to-Give</p>
          {steps.slice(3).map(([s, at]) => <p key={s} className={prog >= at * 100 ? 'text-white' : 'text-slate-500'} data-st={prog >= at * 100 ? 1 : 0}>{prog >= at * 100 ? '✅' : '⬜'} {s}</p>)}
        </div>}
        {scene === 'green' && gdone && <p className={`${okTag} left-[3%] top-[5%] max-w-[50%]`} data-gdone style={{ fontSize: 'min(3vw, 21px)' }}>🌱 Plants in the school garden!<br />🎁 Vegetables for local schools!</p>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[4%] top-[4%] bottom-[4%] bg-[#fffbe8] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-2 py-1 pointer-events-none font-pixel flex flex-col" data-board>
            <p className="text-center leading-none" style={{ fontSize: 'min(4vw, 29px)' }}><span className="inline-block bg-yellow-300 border-4 border-black px-2 text-amber-950 shadow-[3px_3px_0_#000]" data-badge>🏅 USEFUL &amp; PROUD — DOING GOOD THINGS!</span></p>
            <ul className="grid gap-y-[0.6vw] sm:gap-y-1 mt-[1.2vw] sm:mt-2" style={{ fontSize: 'min(2.8vw, 20px)' }}>
              {PROJECTS.map(pj => <li key={pj.name} className="leading-tight text-slate-900 border-l-4 border-emerald-500 pl-1">{pj.icon} <b lang="en">{pj.name}</b>: <span lang="en">{SENTENCES[pj.s].split(': ')[1]}</span><br /><span className="text-slate-600">{pj.vi}</span></li>)}
            </ul>
          </div>)}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-lime-300 leading-none mb-1 flex-1">{sub.who}</p>
          {sub.v && <button type="button" onClick={() => { touch(); Sound.voice(sub.v, plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>}
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-lime-100 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => { Sound.play('schoolBell'); go('match'); })}>START FAIR 🏫</button>}
          {scene === 'match' && mstep < 3 && !locked && opts.map(([label, ok]) =>
            <button key={label} className={`${plain} ${wrong === label ? 'ring-4 ring-rose-400' : ''}`} data-ok={ok ? 1 : 0} onClick={() => pickMatch(ok)}>{label}</button>)}
          {scene === 'match' && mstep >= 3 && <button className={gold} onClick={click(() => go('green'))}>GREEN CAMPAIGN 🌿 ▶</button>}
          {scene === 'green' && !gdone && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để đổi giấy lấy cây và thu hoạch rau">
              <span className="relative">HOLD TO EXCHANGE &amp; HARVEST 🌿 · {prog}%</span>
            </button>)}
          {scene === 'green' && gdone && <button className={gold} onClick={click(() => go('finish'))}>FINISH ▶</button>}
          {scene === 'finish' && <button className={gold} onClick={click(onLesson)}>VÀO GAME BÀI HỌC ▶</button>}
        </div>
      </section>
    </div>
  );
}

