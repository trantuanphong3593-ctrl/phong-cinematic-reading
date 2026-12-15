/* ========================= TRANH PIXEL BÀI 39 ========================= */
const CACHE = {};
function cached(key, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
  const q = c.getContext('2d'); q.setTransform(K, 0, 0, K, 0, 0); q.imageSmoothingEnabled = false; fn(pen(q)); return (CACHE[key] = c);
}
const bgDraw = (g, key, fn) => g.drawImage(cached(key, fn), 0, 0, W, H);
const WATER_Y = { def: 123, fb: 122 };   // mép trên mặt sông (ảnh mặc định đo trên ảnh Gemini / tranh tự vẽ)
const waterY = I => (isDef(I.thamesBridgeBg, 'thamesBridgeBg') ? WATER_Y.def : WATER_Y.fb);

/* --- Sông Thames & Tower Bridge (dự phòng) --- */
function drawThames(p) {
  const { R, disc } = p;
  p.sky(0, 110, '#6ab4ec', '#dff2ff');
  for (let i = 0; i < 9; i++) { const x = i * 38 - 6, h = 22 + hash(i, 3) * 26; R(x, 110 - h, 30, h, i % 2 ? '#a8b4c4' : '#98a6b8'); for (let y = 114 - h; y < 106; y += 6) for (let k = 0; k < 3; k++) R(x + 4 + k * 9, y, 4, 3, '#dfe8f0'); }
  R(0, 104, W, 18, '#6a7a5a');
  // Tower of London bên phải
  R(250, 70, 60, 40, '#c8b890'); [250, 268, 290, 302].forEach(x => { R(x, 62, 10, 10, '#c8b890'); R(x, 60, 3, 3, '#c8b890'); R(x + 5, 60, 3, 3, '#c8b890'); }); R(262, 88, 8, 22, '#7a6a50');
  // Tower Bridge giữa: 2 tháp đá + lối đi xanh trên cao + mặt cầu
  [[106, 40], [196, 40]].forEach(([x, top]) => { R(x, top, 22, 84, '#cfc2a0'); R(x + 2, top - 10, 18, 12, '#8a9aa8'); R(x + 9, top - 18, 4, 9, '#8a9aa8'); R(x + 6, top + 14, 4, 8, '#5a6a8a'); R(x + 12, top + 14, 4, 8, '#5a6a8a'); R(x + 6, top + 40, 10, 10, '#5a6a8a'); });
  R(128, 52, 68, 6, '#5aa8d8'); R(128, 56, 68, 2, '#3a7aa8');
  R(40, 98, 66, 5, '#5aa8d8'); R(218, 98, 70, 5, '#5aa8d8'); R(128, 100, 68, 5, '#5aa8d8');
  for (let k = 0; k < 6; k++) { R(44 + k * 10, 82 + Math.abs(3 - k) * 2, 2, 16, '#3a7aa8'); R(222 + k * 10, 82 + Math.abs(2 - k) * 2, 2, 16, '#3a7aa8'); }
  // mặt sông
  p.sky(122, H, '#3a6a8a', '#22486a');
  disc(60, 24, 18, 6, '#ffffff'); disc(76, 22, 12, 5, '#ffffff'); disc(250, 30, 22, 6, '#ffffff');
}
/* --- Big Ben, cung điện & phố ánh đèn lúc chiều tối (dự phòng) --- */
function drawLandmarks(p) {
  const { R, disc } = p;
  p.sky(0, 130, '#2a2a6a', '#f8a060');
  // tháp đồng hồ bên trái
  R(40, 20, 26, 120, '#c8a868'); R(36, 46, 34, 30, '#b8985a'); disc(53, 61, 11, 11, '#fff6d0'); R(52, 54, 2, 7, '#333'); R(53, 60, 6, 2, '#333');
  R(44, 4, 18, 18, '#8a7a4a'); R(50, -4, 6, 10, '#8a7a4a');
  for (let y = 84; y < 140; y += 8) R(44, y, 18, 2, '#a88848');
  // cung điện giữa
  R(100, 84, 130, 56, '#e8dcc0'); R(100, 80, 130, 6, '#c8bc9a'); for (let k = 0; k < 12; k++) { R(106 + k * 10, 92, 5, 9, '#fff2b0'); R(106 + k * 10, 110, 5, 9, '#fff2b0'); } R(158, 120, 14, 20, '#8a6a4a'); R(163, 70, 4, 12, '#555'); R(167, 70, 10, 6, '#c83a3a');
  // phố ánh đèn bên phải
  R(250, 70, 70, 70, '#4a3a5a'); for (let y = 76; y < 130; y += 12) for (let x = 254; x < 316; x += 12) R(x, y, 7, 7, hash(x, y) > 0.4 ? '#ffd860' : '#7a6a8a');
  R(254, 60, 40, 10, '#e83a6a'); R(256, 62, 36, 6, '#ffb0c8');
  R(0, 140, W, 40, '#5a5a6a'); for (let x = 0; x < W; x += 24) R(x, 158, 12, 2, '#e8e8e8');
  [90, 236].forEach(x => { R(x, 104, 2, 36, '#222'); disc(x + 1, 102, 4, 4, '#ffe890'); });
}
// Đèn trong ảnh Gemini Big Ben / cung điện / phố nhà hát (15/12, khung 320x180): mặt đồng hồ, đèn đường, biển đèn nhà hát
const LIGHTS_DEF = [[83, 61], [48, 119], [95, 127], [201, 118], [210, 103], [254, 66], [267, 99], [224, 100]];
const LIGHTS_FB = Array.from({ length: 10 }, (_, k) => [20 + k * 31, 40 + (k % 3) * 18]);
function thamesBg(p, I) { if (I.thamesBridgeBg) cover(p.g, I.thamesBridgeBg, 0, 0, W, H); else bgDraw(p.g, 'thames', drawThames); }
function landBg(p, I) { if (I.londonLandmarksBg) cover(p.g, I.londonLandmarksBg, 0, 0, W, H); else bgDraw(p.g, 'land', drawLandmarks); }
/* Sóng nước động trên mặt sông */
function waves(g, t, y0) {
  if (reduceMotion) return;
  for (let y = y0 + 4; y < H; y += 7) {
    const sp = 12 + (y - y0) * 0.35, off = (t / (900 - (y - y0) * 4)) * sp % 40;
    for (let x = -40 + off + (y % 14) * 2; x < W; x += 40) { g.fillStyle = `rgba(255,255,255,${0.18 + (y - y0) / 300})`; g.fillRect(x, y, 10 + (y - y0) / 6, 1); }
  }
}

/* --- Xe buýt đỏ, taxi đen, tàu (dự phòng); k = 0 bus, 1 taxi, 2 tube --- */
function drawVehicle(g, k, x, by, h) {
  const s = h / 20, R = (a, b, w, hh, c) => { g.fillStyle = c; g.fillRect(x + a * s, by + b * s, w * s, hh * s); };
  if (k === 0) { R(-16, -20, 32, 18, '#d82a2a'); R(-16, -11, 32, 1, '#a81a1a'); for (let i = 0; i < 4; i++) { R(-13 + i * 7, -18, 5, 5, '#bfe4ff'); R(-13 + i * 7, -9, 5, 5, '#bfe4ff'); } R(12, -9, 4, 6, '#ffe890'); }
  else if (k === 1) { R(-13, -10, 26, 7, '#222'); R(-9, -16, 16, 7, '#222'); R(-7, -15, 5, 5, '#bfe4ff'); R(0, -15, 5, 5, '#bfe4ff'); R(-2, -18, 4, 2, '#f8d040'); R(11, -9, 2, 3, '#ffe890'); }
  else { R(-22, -16, 44, 13, '#e8e8f0'); R(-22, -16, 44, 3, '#d82a2a'); R(-22, -6, 44, 2, '#2a4ad8'); for (let i = 0; i < 5; i++) R(-19 + i * 8, -12, 5, 4, '#5a6a8a'); R(-1, -16, 1, 13, '#999'); }
  g.fillStyle = '#111'; const wy = k === 2 ? -3 : -3; [-10, 10].forEach(a => { g.beginPath(); g.arc(x + a * s, by + wy * s, 2.6 * s, 0, 7); g.fill(); });
}
function vehicleS(g, I, k, x, by, h) {
  const im = I.londonTransportSprite;
  if (im) { const cw = im.naturalWidth / 3, ch = im.naturalHeight, r = h / ch; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, k * cw, 0, cw, ch, x - cw * r / 2, by - ch * r, cw * r, ch * r); g.imageSmoothingEnabled = false; }
  else drawVehicle(g, k, x, by, h);
}
/* --- 3 biểu tượng (dự phòng): vương miện, nhà hát, chợ --- */
function drawIcon(g, k, cx, cy, s) {
  const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(cx + a * s, cy + b * s, w * s, h * s); };
  if (k === 0) { R(-9, -2, 18, 8, '#f8c840'); [-9, -3, 3].forEach(a => R(a, -8, 6, 6, '#f8c840')); R(-8, 0, 16, 4, '#c83a3a'); [-6, 0, 6].forEach(a => R(a - 1, -9, 2, 2, '#5ad0f8')); }
  else if (k === 1) { R(-10, -9, 20, 18, '#a81a2a'); R(-10, -9, 6, 18, '#f8c840'); R(4, -9, 6, 18, '#f8c840'); R(-4, -2, 8, 11, '#ffe890'); R(-10, -10, 20, 2, '#7a1020'); }
  else { R(-10, -4, 20, 12, '#8a5a32'); for (let i = 0; i < 5; i++) R(-11 + i * 4.4, -9, 4.4, 5, i % 2 ? '#fff' : '#3aa85a'); R(-6, 0, 4, 4, '#f8a040'); R(0, 0, 4, 4, '#e83a6a'); R(5, 0, 3, 4, '#5ad0f8'); }
}
function iconS(g, I, k, cx, cy, size) {
  const im = I.londonIconsSprite;
  if (im) { const cw = im.naturalWidth / 3, ch = im.naturalHeight, r = Math.min(size / cw, size / ch); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, k * cw, 0, cw, ch, cx - cw * r / 2, cy - ch * r / 2, cw * r, ch * r); g.imageSmoothingEnabled = false; }
  else drawIcon(g, k, cx, cy, size / 22);
}
function sparkles(g, t, x, y, r, n = 6) {
  if (reduceMotion) return;
  for (let k = 0; k < n; k++) {
    const a = t / 500 + k * (6.283 / n), d = r * (0.6 + 0.4 * Math.sin(t / 300 + k)), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, z = 1 + (Math.sin(t / 150 + k * 2) + 1);
    g.fillStyle = k % 2 ? '#fff6c0' : '#ffffff'; g.fillRect(px - z / 2, py, z, 1); g.fillRect(px, py - z / 2, 1, z);
  }
}
/* Bản đồ tuyến đi làm: ngoại ô → the City → Docklands → West End */
const STOPS = [{ q: 0, en: 'Suburbs', c: '#7ac04a' }, { q: 0.4, en: 'the City', c: '#f8c840' }, { q: 0.7, en: 'Docklands', c: '#5ad0f8' }, { q: 1, en: 'West End', c: '#e83a6a' }];
const LINE = { x0: 26, x1: 294, y: 166 };
function commute(g, I, t, prog, moving) {
  const { x0, x1, y } = LINE, X = q => x0 + (x1 - x0) * q;
  g.fillStyle = 'rgba(8,10,24,.72)'; g.fillRect(0, 112, W, H - 112);
  g.fillStyle = '#4a4a5a'; g.fillRect(0, 134, W, 12); g.fillStyle = '#e8e8e8'; for (let x = (reduceMotion ? 0 : -(t / 20) % 24) * (moving ? 1 : 0); x < W; x += 24) g.fillRect(x, 139, 12, 1.5);   // đường phố
  g.fillStyle = '#888'; g.fillRect(x0, y, x1 - x0, 2); g.fillStyle = '#d82a2a'; g.fillRect(x0, y, (x1 - x0) * prog, 2);                                   // tuyến tàu
  STOPS.forEach(s => { const on = prog >= s.q - 0.001; g.fillStyle = '#fff'; g.beginPath(); g.arc(X(s.q), y + 1, 4, 0, 7); g.fill(); g.fillStyle = on ? s.c : '#555'; g.beginPath(); g.arc(X(s.q), y + 1, 2.6, 0, 7); g.fill(); });
  const bob = moving && !reduceMotion ? Math.sin(t / 60) * 0.4 : 0;
  vehicleS(g, I, 0, X(prog) - 34, 146 + bob, 22);   // xe buýt đỏ
  vehicleS(g, I, 1, X(prog) + 8, 146 - bob, 22);     // taxi đen (ảnh dải 3 ô cùng chiều cao → giữ đúng tỉ lệ thật)
  vehicleS(g, I, 2, X(prog), y - 1 + bob, 22);        // tàu the Tube trên tuyến
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  t1: { who: 'London', v: 'v1', en: 'London, the capital city of England and the United Kingdom, is situated on the River Thames, which [meanders] through the city. It is [renowned] for its numerous bridges.', vi: 'London, thủ đô của nước Anh và Vương quốc Anh, nằm bên sông Thames, dòng sông [uốn khúc] qua thành phố. London [nổi tiếng] với rất nhiều cây cầu.' },
  go: { who: 'London', v: 'n0', en: 'Let’s explore London, a [cosmopolitan capital]!', vi: 'Cùng khám phá London, một [thủ đô quốc tế]!' },
  q1: { who: 'The bridges', v: 'n1', en: 'Which is the [oldest bridge] in London?', vi: 'Cây cầu nào [cổ nhất] London?' },
  w1: { who: 'Gợi ý', v: 'w1', en: 'Not Tower Bridge! The oldest one is [London Bridge], rebuilt in stone in [1217].', vi: 'Không phải Tower Bridge! Cầu cổ nhất là [London Bridge], xây lại bằng đá năm [1217].' },
  a1: { who: 'The bridges', v: 'v2', en: 'Among the bridges, the oldest one is London Bridge, which was originally built of [wood] but [reconstructed] in stone in 1217.', vi: 'Trong các cây cầu, cầu cổ nhất là London Bridge, ban đầu làm bằng [gỗ] nhưng được [xây dựng lại] bằng đá năm 1217.' },
  a2: { who: 'The bridges', v: 'v3', en: 'However, the most [unique] bridge is Tower Bridge, which was designed to [blend in with] the nearby Tower of London.', vi: 'Tuy nhiên, cây cầu [độc đáo] nhất là Tower Bridge, được thiết kế để [hoà hợp với] Tháp London gần đó.' },
  q2: { who: 'Transport', v: 'n2', en: 'Many Londoners live in the [suburbs]. Hold the button to [commute] into the city!', vi: 'Nhiều người London sống ở [vùng ngoại ô]. Nhấn giữ nút để [đi làm] vào thành phố!' },
  a3: { who: 'Transport', v: 'v4', en: 'Due to the high cost of housing near the city centre, many people working in London prefer to live in the [suburbs] and [commute] to work by train or bus. London’s transportation system is well-connected, with various modes of transportation available, including the [red London buses], [black taxi cabs], and the London Underground, commonly known as [‘the Tube’]!', vi: 'Vì nhà ở gần trung tâm rất đắt, nhiều người làm việc ở London thích sống ở [ngoại ô] và [đi làm] bằng tàu hoặc xe buýt. Giao thông London kết nối tốt với nhiều phương tiện: [xe buýt đỏ], [taxi đen] và tàu điện ngầm, thường gọi là [“the Tube”]!' },
  a4: { who: 'The City & West End', v: 'v5', en: 'London is a [thriving] commercial and cultural centre with many financial organisations such as the Bank of England and the London Stock Exchange. They are located in the area called [the City]. Docklands, the former port in east London, has been [redeveloped] as a business centre. The [West End] boasts theatres, cinemas, museums, and stores.', vi: 'London là trung tâm thương mại và văn hoá [phát triển mạnh] với nhiều tổ chức tài chính như Ngân hàng Anh và Sở Giao dịch Chứng khoán London, nằm ở khu [the City]. Docklands, cảng cũ ở phía đông London, đã được [tái phát triển] thành trung tâm kinh doanh. Khu [West End] có nhà hát, rạp chiếu phim, bảo tàng và cửa hàng.' },
  q3: { who: 'Cosmopolitan London', v: 'v6', en: 'London is now a [cosmopolitan], [multicultural] city which has attracted people from around the globe.', vi: 'London giờ là một thành phố [mang tính quốc tế], [đa văn hoá], thu hút người từ khắp nơi trên thế giới.' },
  q3b: { who: 'Cosmopolitan London', v: 'n3', en: 'Unlock the [three highlights] of London!', vi: 'Mở khoá [3 điểm nhấn] của London!' },
  u0: { who: '1. Royal & Big Ben', v: 'v7', en: 'People also take their children to visit [Buckingham Palace], where the royal family lives, and the clock tower, from which [Big Ben] tolls the hour.', vi: 'Mọi người còn đưa con đi thăm [Cung điện Buckingham], nơi gia đình hoàng gia sống, và tháp đồng hồ nơi chuông [Big Ben] điểm giờ.' },
  u1: { who: '2. Bright Lights', v: 'v8', en: 'Although some people from other parts of Britain view it as very noisy and dirty, many others visit London only for the [‘bright lights’] — the theatres round [Shaftesbury Avenue] or the shops of [Oxford Street].', vi: 'Dù một số người ở nơi khác của nước Anh thấy London rất ồn ào và bẩn, nhiều người khác đến London chỉ vì [“ánh đèn rực rỡ”] — các nhà hát quanh [Shaftesbury Avenue] hay cửa hàng trên [Oxford Street].' },
  u2: { who: '3. Youth Vibes', v: 'v9', en: 'Young people, on the other hand, are [lured] to the pubs and comedy clubs of [Covent Garden], live music concerts, and the stalls of [Camden market].', vi: 'Còn giới trẻ thì [bị thu hút] tới các quán rượu, câu lạc bộ hài kịch ở [Covent Garden], các buổi nhạc sống và các quầy hàng ở [chợ Camden].' },
  fin: { who: 'London postcard', v: 'n5', en: 'Great! Here is your [London postcard]. Let’s go to the lesson game!', vi: 'Tuyệt! Đây là [bưu thiếp London] của em. Vào game bài học thôi!' }
};
const plainText = s => s.replace(/[[\]]/g, '');
const SPOTS = [
  { label: '1. ROYAL & BIG BEN', icon: '👑', tag: '👑 Buckingham Palace & Big Ben tolls the hour', sub: 'u0' },
  { label: '2. BRIGHT LIGHTS', icon: '🎭', tag: '🎭 Shaftesbury Avenue theatres & Oxford Street shops', sub: 'u1' },
  { label: '3. YOUTH VIBES', icon: '🎤', tag: '🎤 Covent Garden comedy clubs & Camden Market stalls', sub: 'u2' }
];
const SLOT_XY = [[54, 128], [160, 128], [266, 128]];
const POSTCARD = [
  { icon: '🌉', en: 'River Thames & Bridges', vi: 'London Bridge (cổ nhất, xây lại bằng đá 1217) · Tower Bridge (độc đáo nhất)' },
  { icon: '🏦', en: 'The City & West End', vi: 'the City: tài chính · Docklands: cảng cũ → trung tâm kinh doanh · West End: nhà hát, cửa hàng' },
  { icon: '🚌', en: 'Red Bus · Black Cab · The Tube', vi: 'sống ở ngoại ô, đi làm bằng tàu hoặc xe buýt' },
  { icon: '🏰', en: 'Cosmopolitan Landmarks', vi: 'Buckingham Palace, Big Ben, Covent Garden, Camden Market' }
];

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', prog: 0, holding: false, wrongT: 0, okT: 0, fullT: 0, fade: 0, next: null, open: [] });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [step, setStep] = useState('bridge');   // bridges: bridge → bridgeOk → commute → arrived → done | city: spots → done
  const [locked, setLocked] = useState(false);
  const [wrong, setWrong] = useState('');
  const [pct, setPct] = useState(0);
  const [opened, setOpened] = useState([]);
  const [last, setLast] = useState(-1);

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const timers = useRef([]);
  const later = (ms, fn) => { timers.current.push(setTimeout(fn, ms)); };
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const say = useCallback(s => { setSub(s); if (started.current && s.v) Sound.voice(s.v, plainText(s.en)); }, []);
  const [sub, setSub] = useState(SUBS.t1);
  const chain = (list, done) => { let t = 0; list.forEach(s => { later(t, () => say(s)); t += (s.v ? (DUR[s.v] || 1800) : 1500) + 300; }); if (done) later(t, done); };
  const go = useCallback(name => { clearLater(); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const g = G.current;
    clearLater();
    if (scene === 'title') chain([SUBS.t1, SUBS.go]);
    if (scene === 'bridges') { g.okT = 0; g.prog = 0; g.fullT = 0; g.holding = false; setPct(0); setStep('bridge'); setLocked(false); setWrong(''); chain([SUBS.q1]); }
    if (scene === 'city') { g.open = []; setOpened([]); setLast(-1); setStep('spots'); setLocked(true); chain([SUBS.q3, SUBS.q3b], () => setLocked(false)); }
    if (scene === 'finish') { saveProgress({ story: 1 }); Sound.play('done'); later(900, () => Sound.play('bigben')); chain([SUBS.fin]); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, lastT = 0, lastPct = -1, clack = 0;
    const frame = now => {
      const g = G.current, dt = lastT ? Math.min(100, now - lastT) : 16; lastT = now;
      const I = imgsRef.current, S = g.scene, st = cv.dataset.step;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (S === 'bridges' && g.holding && g.prog < 1) {
        g.prog = Math.min(1, g.prog + dt / 5200);
        clack += dt; if (clack > 240) { clack = 0; Sound.play('clack'); }
        const v = Math.floor(g.prog * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.prog);
        if (g.prog >= 1) { g.holding = false; g.fullT = now; Sound.play('tube'); later(500, () => Sound.play('sparkle')); setStep('arrived'); setLocked(true); chain([SUBS.a3, SUBS.a4], () => { setLocked(false); setStep('done'); }); }
      }
      if (g.prog === 0) lastPct = -1;
      const sh = g.wrongT && now - g.wrongT < 400 && !reduceMotion ? Math.round(Math.sin((now - g.wrongT) / 30) * 3) : 0;

      if (S === 'title' || S === 'bridges') {
        ctx.save(); ctx.translate(sh, 0); thamesBg(p, I); ctx.restore();
        waves(ctx, now, waterY(I)); softClouds(ctx, now, [16, 34, 26], 0.35);
        if (S === 'bridges' && g.okT && now - g.okT < 2500) sparkles(ctx, now, 160, 70, 50, 10);
        if (S === 'bridges' && /^(commute|arrived|done)$/.test(st || '')) commute(ctx, I, now, g.prog, g.holding);
      } else if (S === 'city') {
        landBg(p, I);
        const LP = isDef(I.londonLandmarksBg, 'londonLandmarksBg') ? LIGHTS_DEF : LIGHTS_FB;   // ánh đèn lấp lánh đúng chỗ đèn trong ảnh
        if (!reduceMotion) LP.forEach(([x, y], k) => { const q = (now / 900 + k * 0.37) % 1; glow(ctx, x, y, 6 + 3 * Math.sin(q * 6.28), '255,230,140', 0.3); });
        ctx.fillStyle = 'rgba(8,8,24,.45)'; ctx.fillRect(0, 108, W, H - 108);
        SLOT_XY.forEach(([x, y], k) => {
          const on = g.open[k];
          ctx.fillStyle = on ? 'rgba(255,230,120,.95)' : 'rgba(30,24,50,.85)'; ctx.fillRect(x - 22, y - 22, 44, 44);
          ctx.fillStyle = on ? '#b8860b' : '#8a8aa8'; ctx.fillRect(x - 22, y + 20, 44, 2);
          if (on) { const a = Math.min(1, (now - on) / 500); if (a < 1) glow(ctx, x, y, 44, '255,240,150', 0.8 * (1 - a)); iconS(ctx, I, k, x, y - (1 - a) * 6, 36); if (now - on < 2500) sparkles(ctx, now, x, y, 26, 6); }
          else { ctx.globalAlpha = 0.3; iconS(ctx, I, k, x, y, 30); ctx.globalAlpha = 1; ctx.fillStyle = '#ffd040'; ctx.fillRect(x - 4, y - 2, 8, 7); ctx.fillRect(x - 3, y - 7, 1.5, 5); ctx.fillRect(x + 1.5, y - 7, 1.5, 5); ctx.fillRect(x - 3, y - 8, 6, 1.5); }
        });
      } else if (S === 'finish') {
        thamesBg(p, I); waves(ctx, now, waterY(I)); ctx.fillStyle = 'rgba(10,8,20,.45)'; ctx.fillRect(0, 0, W, H);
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
  const pickBridge = ok => {
    touch(); if (locked) return; clearLater();
    if (!ok) { G.current.wrongT = performance.now(); setWrong('TOWER BRIDGE'); Sound.play('wrong'); say(SUBS.w1); return; }
    G.current.okT = performance.now(); setWrong(''); setLocked(true); setStep('bridgeOk'); Sound.play('correct'); later(250, () => Sound.play('sparkle'));
    chain([SUBS.a1, SUBS.a2], () => { setLocked(false); setStep('commute'); Sound.play('tube'); say(SUBS.q2); });
  };
  const unlock = k => {
    touch(); if (locked || opened.includes(k)) return; clearLater();
    G.current.open[k] = performance.now(); Sound.play('unlock'); if (k === 0) later(400, () => Sound.play('bigben'));
    const n = [...opened, k]; setOpened(n); setLast(k); setLocked(true);
    chain([SUBS[SPOTS[k].sub]], () => { setLocked(false); if (n.length === 3) setStep('done'); });
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-red-800 text-white shadow-[inset_-3px_-3px_0_#450a0a,inset_3px_3px_0_#f87171,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const stopOn = q => (step === 'commute' ? pct / 100 : 1) >= q;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} data-step={step} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: khám phá London — cầu, giao thông và thành phố đa văn hoá" />
        {scene === 'title' && <div className="absolute left-[16%] right-[16%] top-[6%] bg-black/65 border-4 border-red-500 px-2 py-1 text-center pointer-events-none font-pixel leading-none" data-title>
          <p className="text-white drop-shadow-[2px_2px_0_#b91c1c]" style={{ fontSize: 'min(4.8vw, 38px)' }}>LONDON</p>
          <p className="text-yellow-300" style={{ fontSize: 'min(3.4vw, 26px)' }}>COSMOPOLITAN CAPITAL</p>
          <p className="text-sky-100 mt-1" style={{ fontSize: 'min(2.4vw, 17px)' }} lang="en">🌉 River Thames · 🚌 Red buses · 🎭 Bright lights</p>
        </div>}
        {scene === 'bridges' && step === 'bridge' && <p className={`${okTag} left-[3%] top-[4%] bg-white`} data-ask style={{ fontSize: 'min(3vw, 21px)' }} lang="en">🌉 Which bridge is the OLDEST? (rebuilt in stone in 1217)</p>}
        {scene === 'bridges' && step === 'bridgeOk' && <div className="absolute left-[3%] right-[3%] top-[4%] flex flex-col gap-1 items-start pointer-events-none" data-tag="bridge">
          <p className={okTag.replace('absolute ', '')} style={{ fontSize: 'min(3vw, 21px)' }} lang="en">✅ London Bridge: oldest — wood → stone (1217)</p>
          <p className={okTag.replace('absolute ', '').replace('bg-yellow-300', 'bg-sky-200 text-sky-950')} style={{ fontSize: 'min(3vw, 21px)' }} lang="en">⭐ Tower Bridge is the most unique — blends in with the Tower of London!</p>
        </div>}
        {scene === 'bridges' && /^(commute|arrived|done)$/.test(step) && <div className="absolute inset-x-0 pointer-events-none font-pixel" style={{ top: '64%' }} data-stops>
          {STOPS.map(s => <span key={s.en} className={`absolute -translate-x-1/2 px-1 border-2 leading-none ${stopOn(s.q) ? 'bg-yellow-300 text-amber-950 border-black' : 'bg-slate-800 text-slate-300 border-slate-500'}`} data-stop={s.en} data-on={stopOn(s.q) ? 1 : 0}
            style={{ left: (LINE.x0 + (LINE.x1 - LINE.x0) * s.q) / W * 100 + '%', fontSize: 'min(2.3vw, 16px)' }} lang="en">{s.en}</span>)}
        </div>}
        {scene === 'bridges' && /^(commute|arrived|done)$/.test(step) && <p className="absolute font-pixel text-white bg-black/70 border-2 border-white px-1 pointer-events-none leading-none" data-trip={step === 'commute' ? pct : 100} style={{ right: '3%', top: '4%', fontSize: 'min(2.4vw, 17px)' }} lang="en">🚇 THE TUBE · {step === 'commute' ? pct : 100}%</p>}
        {scene === 'bridges' && (step === 'arrived' || step === 'done') && <p className={`${okTag} left-[3%] top-[4%] max-w-[70%]`} data-tag="transport" style={{ fontSize: 'min(3vw, 21px)' }} lang="en">🚌 Red buses · 🚕 Black taxi cabs · 🚇 ‘the Tube’</p>}
        {scene === 'city' && last >= 0 && <p className={`${okTag} left-[3%] top-[4%] max-w-[94%]`} data-tag={'spot' + last} style={{ fontSize: 'min(3vw, 21px)' }} lang="en">{SPOTS[last].tag}</p>}
        {scene === 'city' && <div className="absolute inset-x-0 pointer-events-none font-pixel" style={{ top: '86%' }}>
          {SPOTS.map((s, k) => <span key={k} className={`absolute -translate-x-1/2 px-1 leading-none whitespace-nowrap ${opened.includes(k) ? 'bg-yellow-300 text-amber-950' : 'bg-black/70 text-white'}`} style={{ left: SLOT_XY[k][0] / W * 100 + '%', fontSize: 'min(2.2vw, 15px)' }}>{s.label}</span>)}
        </div>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[4%] top-[5%] bg-[#fffaf0] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-2 py-1 pointer-events-none font-pixel" data-board
            style={{ backgroundImage: 'repeating-linear-gradient(45deg,#c8102e 0 8px,#fffaf0 8px 16px,#1d3a8a 16px 24px,#fffaf0 24px 32px)', padding: 6 }}>
            <div className="bg-[#fffaf0] px-2 py-1">
              <p className="text-center leading-none text-red-700" style={{ fontSize: 'min(3.8vw, 28px)' }}>📮 GREETINGS FROM LONDON</p>
              <ul className="grid grid-cols-2 gap-x-2 gap-y-[0.5vw] sm:gap-y-1 mt-1" style={{ fontSize: 'min(2.4vw, 17px)' }}>
                {POSTCARD.map(it => <li key={it.en} className="leading-tight text-slate-900 border-l-4 border-yellow-400 pl-1">{it.icon} <b lang="en">{it.en}</b><br /><span className="text-slate-600">{it.vi}</span></li>)}
              </ul>
            </div>
          </div>)}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-red-300 leading-none mb-1 flex-1">{sub.who}</p>
          {sub.v && <button type="button" onClick={() => { touch(); Sound.voice(sub.v, plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>}
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-red-100 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => { Sound.play('bigben'); go('bridges'); })}>EXPLORE LONDON 🇬🇧</button>}
          {scene === 'bridges' && step === 'bridge' && !locked && [['LONDON BRIDGE (1217)', true], ['TOWER BRIDGE', false]].map(([label, ok]) =>
            <button key={label} className={`${plain} ${wrong === label ? 'ring-4 ring-rose-400' : ''}`} data-ok={ok ? 1 : 0} onClick={() => pickBridge(ok)}>{label}</button>)}
          {scene === 'bridges' && step === 'commute' && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để đi tàu the Tube vào trung tâm">
              <span className="relative">HOLD TO COMMUTE ON THE TUBE 🚇 · {pct}%</span>
            </button>)}
          {scene === 'bridges' && step === 'done' && <button className={gold} onClick={click(() => go('city'))}>TO THE CITY LIGHTS ✨ ▶</button>}
          {scene === 'city' && step === 'spots' && SPOTS.map((s, k) => <button key={k} className={opened.includes(k) ? `${btn} bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]` : plain} disabled={locked || opened.includes(k)} aria-pressed={opened.includes(k)}
            data-spot={k} onClick={() => unlock(k)}>{opened.includes(k) ? '✓' : '🔒'} {s.label}</button>)}
          {scene === 'city' && step === 'done' && <button className={gold} onClick={click(() => go('finish'))}>FINISH ▶</button>}
          {scene === 'finish' && <button className={gold} onClick={click(onLesson)}>VÀO GAME BÀI HỌC ▶</button>}
        </div>
      </section>
    </div>
  );
}
