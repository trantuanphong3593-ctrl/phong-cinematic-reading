/* ========================= TRANH PIXEL BÀI 37 ========================= */
/* Vẽ một lần vào canvas phụ 320x180 rồi dùng lại */
const CACHE = {};
function cached(key, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const q = c.getContext('2d'); q.imageSmoothingEnabled = false; fn(pen(q)); return (CACHE[key] = c);
}
const BRIDE = { x: 96, by: 176, h: 122 };           // cô dâu đứng bên trái, trước cửa sổ (phòng chuẩn bị)
const BRIDE2 = { x: 104, by: 176, h: 116 };         // cô dâu ở lễ đường, đứng lệch trái để các ô báu vật không che váy
const SLOTS = [176, 212, 248, 284].map(x => ({ x, y: 156 }));   // 4 ô báu vật hàng dưới bên phải
const HAND = { x: 226, y: 10, w: 86, h: 92 };       // khung bàn tay sơn móng (cảnh lễ đường)
const NAILS = [[-0.008, 0.203, 0.072, 0.275], [0.22, 0.05, 0.312, 0.141], [0.428, -0.005, 0.524, 0.082], [0.68, 0.05, 0.772, 0.134], [0.904, 0.374, 1.008, 0.46]];   // hộp 5 móng tay trên ảnh hand.png (tỉ lệ 0..1), trái → phải

/* --- Phòng chuẩn bị cô dâu (dự phòng khi không có ảnh) --- */
function drawRoom(p) {
  const { R, disc } = p;
  R(0, 0, W, 120, '#f8e4e0'); for (let x = 0; x < W; x += 16) R(x, 0, 2, 120, '#f0d4d0');
  R(30, 14, 90, 80, '#cfe8f8'); R(30, 14, 90, 4, '#fff'); R(74, 14, 3, 80, '#fff'); R(30, 52, 90, 3, '#fff');
  R(20, 10, 14, 92, '#fffaf4'); R(116, 10, 14, 92, '#fffaf4');
  R(176, 70, 90, 8, '#e8d0b0'); R(180, 78, 6, 40, '#c8a888'); R(256, 78, 6, 40, '#c8a888');
  disc(221, 46, 20, 22, '#d8b070'); disc(221, 46, 17, 19, '#e8f4fc');
  disc(196, 62, 8, 6, '#f8a0b8'); disc(190, 60, 4, 4, '#fff'); R(196, 62, 2, 8, '#4a8a4a');
  R(0, 120, W, 60, '#c89868'); for (let y = 124; y < 180; y += 8) R(0, y, W, 1, '#b88858');
}
function roomBg(p, I) { if (I.bridalRoomBg) cover(p.g, I.bridalRoomBg, 0, 0, W, H); else p.g.drawImage(cached('room', drawRoom), 0, 0); }
/* --- Lễ đường cưới sân vườn (dự phòng) --- */
function drawGarden(p) {
  const { R, disc } = p;
  p.sky(0, 100, '#7ac0f0', '#e8f6ff');
  R(0, 92, W, 88, '#7ac04a'); for (let y = 96; y < 180; y += 6) for (let x = (y % 12 ? 0 : 5); x < W; x += 10) R(x, y, 2, 2, '#6aac3a');
  R(140, 96, 40, 84, '#f4ecec');
  for (let k = 0; k < 4; k++) { [60, 92, 228, 260].forEach(x => { R(x, 104 + k * 16, 22, 4, '#fff'); R(x + 2, 108 + k * 16, 2, 8, '#ddd'); R(x + 18, 108 + k * 16, 2, 8, '#ddd'); }); }
  R(128, 30, 6, 70, '#fff'); R(186, 30, 6, 70, '#fff'); for (let a = 0; a <= 20; a++) { const t = a / 20 * Math.PI, x = 160 - Math.cos(t) * 29, y = 34 - Math.sin(t) * 22; disc(x, y, 5, 4, a % 3 ? '#f8b8c8' : '#fff'); }
  [20, 300].forEach(x => disc(x, 70, 22, 26, '#3a8a3a'));
}
function gardenBg(p, I) { if (I.weddingGardenBg) cover(p.g, I.weddingGardenBg, 0, 0, W, H); else p.g.drawImage(cached('garden', drawGarden), 0, 0); }
/* --- Cô dâu (dự phòng): váy trắng, khăn voan, bó hoa --- */
function drawBride(g, x, by, h) {
  const s = h / 60, R = (a, b, w, hh, c) => { g.fillStyle = c; g.fillRect(Math.round(x + a * s), Math.round(by + b * s), Math.ceil(w * s), Math.ceil(hh * s)); };
  R(-12, -30, 24, 30, '#fafaff'); R(-10, -34, 20, 6, '#fafaff'); R(-8, -40, 16, 8, '#fafaff');
  R(-4, -30, 8, 4, '#f8b8c8'); R(-5, -32, 3, 3, '#e8507a'); R(2, -32, 3, 3, '#e8507a'); R(-1, -26, 2, 4, '#4a8a4a');
  R(-6, -44, 3, 10, '#f2c8a0'); R(3, -44, 3, 10, '#f2c8a0');
  R(-5, -54, 10, 10, '#f2c8a0'); R(-6, -56, 12, 4, '#6a3a1a'); R(-7, -54, 3, 10, '#6a3a1a'); R(4, -54, 3, 10, '#6a3a1a');
  g.globalAlpha = 0.5; R(-9, -57, 18, 24, '#ffffff'); g.globalAlpha = 1; R(-4, -58, 8, 2, '#f0e0a0');
  R(-3, -50, 2, 2, '#222'); R(1, -50, 2, 2, '#222'); R(-2, -46, 4, 1, '#d85a6a');
}
/* Cô dâu mặc định là tranh vẽ khổ lớn: cảnh mở đầu thấy trọn váy, các cảnh sau đứng gần (phần váy dưới nằm ngoài khung).
   mood: 'happy' / 'wow' → bong bóng cô dâu tí hon cười vẫy tay / ngạc nhiên. Giáo viên thay ảnh riêng thì đứng như cũ (x, by, h). */
function brideS(g, I, x, by, h, t, mood, near) {
  const breathe = reduceMotion ? 0 : Math.sin(t / 700) * (near ? 0.004 : 0.006), im = I.bridePortrait, hop = mood === 'happy' && !reduceMotion ? Math.abs(Math.sin(t / 170)) * 3 : 0;
  if (!im) { drawBride(g, x, by, h); return; }
  if (!isDef(im, 'bridePortrait')) { sprite(g, im, x, by - hop, h, 1, 0, breathe); return; }
  if (near) sprite(g, im, x - 36, 250 - hop, 222, 1, 0, breathe); else sprite(g, im, x - 20, 177, 160, 1, 0, breathe);
  const m = mood && SPR[mood]; if (!near || !m || !m.naturalWidth) return;
  const cx = x + 54, cy = 58, r = 19, k = m.naturalWidth / 136;
  g.save(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, r + 2, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx - r + 1, cy + 6); g.lineTo(cx - r - 9, cy + 13); g.lineTo(cx - r + 9, cy + 15); g.fill();
  g.fillStyle = mood === 'happy' ? '#ffd9e6' : '#d9ecff'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.clip(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(m, 14 * k, 0, 108 * k, 108 * k, cx - r, cy - r + 1 - hop * 0.6, r * 2, r * 2); g.restore(); g.imageSmoothingEnabled = false;
}
/* --- 4 báu vật: ảnh là dải ngang 4 ô bằng nhau (Old, New, Borrowed, Blue); thiếu ảnh thì tự vẽ --- */
function drawItem(g, k, cx, cy, s) {
  const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(cx + a * s), Math.round(cy + b * s), Math.ceil(w * s), Math.ceil(h * s)); };
  if (k === 0) { for (let i = 0; i < 11; i++) { const a = Math.PI * (0.15 + 0.7 * i / 10); R(Math.cos(a) * -8 - 1, Math.sin(a) * 8 - 4, 3, 3, '#fff8ec'); } R(-2, 4, 4, 4, '#e8c050'); }
  else if (k === 1) { R(-9, 0, 9, 4, '#fafaff'); R(-9, -3, 4, 3, '#fafaff'); R(-1, 1, 1, 5, '#ddd'); R(1, 2, 9, 4, '#fafaff'); R(1, -1, 4, 3, '#fafaff'); R(9, 3, 1, 5, '#ddd'); }
  else if (k === 2) { R(-9, -6, 12, 4, '#c870c8'); R(-7, -2, 4, 9, '#c870c8'); R(-3, -2, 3, 7, '#a850a8'); g.strokeStyle = '#e8c050'; g.lineWidth = s; g.beginPath(); g.arc(cx + 6 * s, cy + 2 * s, 3.5 * s, 0, 7); g.stroke(); R(5, -3, 2, 2, '#bfe8ff'); }
  else { R(-3, -8, 6, 4, '#333'); R(-5, -4, 10, 11, '#8ad0f8'); R(-4, -3, 2, 8, '#c8ecff'); }
}
function itemS(g, I, k, cx, cy, size) {
  const im = I.luckyItemsSprite;
  if (im) {
    const cw = im.naturalWidth / 4, ch = im.naturalHeight, r = Math.min(size / cw, size / ch);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(im, k * cw, 0, cw, ch, cx - cw * r / 2, cy - ch * r / 2, cw * r, ch * r); g.imageSmoothingEnabled = false;
  } else drawItem(g, k, cx, cy, size / 22);
}
function sparkles(g, t, x, y, r, n = 6) {
  if (reduceMotion) return;
  for (let k = 0; k < n; k++) {
    const a = t / 500 + k * (6.283 / n), d = r * (0.6 + 0.4 * Math.sin(t / 300 + k)), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, z = 1 + (Math.sin(t / 150 + k * 2) + 1);
    g.fillStyle = k % 2 ? '#fff6c0' : '#ffffff'; g.fillRect(Math.round(px - z / 2), Math.round(py), Math.round(z), 1); g.fillRect(Math.round(px), Math.round(py - z / 2), 1, Math.round(z));
  }
}
/* --- Bàn tay cô dâu sơn móng xanh nhạt (luôn tự vẽ) --- */
function drawHand(g, t, prog) {
  const { x, y, w, h } = HAND;
  g.fillStyle = 'rgba(255,248,250,.92)'; g.fillRect(x, y, w, h); g.fillStyle = '#e8a0b8'; g.fillRect(x, y, w, 2); g.fillRect(x, y + h - 2, w, 2); g.fillRect(x, y, 2, h); g.fillRect(x + w - 2, y, 2, h);
  if (ready('hand') && ready('nails')) {   // ảnh Gemini: bàn tay + lớp móng xanh, sơn lần lượt từng móng (trái → phải)
    const hh = h - 8, hw = SPR.hand.naturalWidth * hh / SPR.hand.naturalHeight, hx0 = x + (w - hw) / 2, hy0 = y + 6;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(SPR.hand, hx0, hy0, hw, hh);
    NAILS.forEach(([a, b, c, d], k) => {
      const q = Math.max(0, Math.min(1, prog * 5 - k)); if (q <= 0) return;
      g.save(); g.beginPath(); g.rect(hx0 + a * hw - 1, hy0 + b * hh - 1, (c - a) * hw + 2, (d - b) * hh + 2); g.clip();
      g.globalAlpha = q; g.drawImage(SPR.nails, hx0, hy0, hw, hh); g.restore();
      if (q < 1) { const nx = hx0 + (a + c) / 2 * hw, ny = hy0 + b * hh; g.fillStyle = '#5ab8e8'; g.fillRect(Math.round(nx) - 1, Math.round(ny) - 7, 2, 7); g.fillStyle = '#3a3a4a'; g.fillRect(Math.round(nx) - 1, Math.round(ny) - 12, 2, 5); }   // cọ sơn
    });
    g.imageSmoothingEnabled = false;
    if (prog >= 1) sparkles(g, t, x + w / 2, y + 20, 26, 8);
    return;
  }
  const sk = '#f2c8a0', sd = '#d8a878', bx = x + 22, byy = y + 40;
  g.fillStyle = sk; g.fillRect(bx, byy, 40, 30); g.fillStyle = sd; g.fillRect(bx, byy + 28, 40, 2);
  const F = [[bx + 1, 26], [bx + 11, 32], [bx + 21, 30], [bx + 31, 24]];   // ngón tay: x, chiều cao
  F.forEach(([fx, fh], k) => {
    g.fillStyle = sk; g.fillRect(fx, byy - fh, 8, fh + 2); g.fillStyle = sd; g.fillRect(fx + 7, byy - fh + 2, 1, fh);
    const q = Math.max(0, Math.min(1, prog * 5 - k)), c = mix('#f4b8c8', '#8ad8f8', q);
    g.fillStyle = c; g.fillRect(fx + 1, byy - fh + 1, 6, 7); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(fx + 2, byy - fh + 2, 1, 3);
    if (q > 0 && q < 1) { g.fillStyle = '#5ab8e8'; g.fillRect(fx + 3, byy - fh - 6, 2, 6); }   // cọ sơn
  });
  g.fillStyle = sk; g.fillRect(bx - 10, byy + 6, 12, 8); const tq = Math.max(0, Math.min(1, prog * 5 - 4));
  g.fillStyle = mix('#f4b8c8', '#8ad8f8', tq); g.fillRect(bx - 10, byy + 7, 5, 6);
  if (prog >= 1) sparkles(g, t, bx + 20, byy - 14, 22, 8);
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  t1: { who: 'Wedding day', v: 'v1', en: 'In America, most [brides] follow an [old saying] from England about what to wear or [carry] on the wedding day: “Something old, something new, something [borrowed], something blue.”', vi: 'Ở Mỹ, hầu hết [cô dâu] làm theo một [câu nói xưa] của nước Anh về những thứ nên mặc hoặc [mang theo] trong ngày cưới: “Một món cũ, một món mới, một món [đi mượn], một món màu xanh.”' },
  go: { who: 'Wedding day', v: 'n0', en: "It's the wedding morning! Let's prepare the bride!", vi: 'Sáng ngày cưới rồi! Cùng chuẩn bị cho cô dâu nào!' },
  q1: { who: 'Something old', v: 'n1', en: 'Why does a bride wear [something old]?', vi: 'Vì sao cô dâu mang [một món đồ cũ]?' },
  w1: { who: 'Gợi ý', v: 'w1', en: 'Not to show off! Something old helps her [remember her family and the past].', vi: 'Không phải để khoe của! Đồ cũ giúp cô dâu [nhớ gia đình và quá khứ].' },
  a1: { who: 'Something old', v: 'v2', en: 'A bride wears something old to remember her family and the past. Some brides wear their mother’s wedding dress or her [jewellery].', vi: 'Cô dâu mang đồ cũ để nhớ gia đình và quá khứ. Một số cô dâu mặc váy cưới của mẹ hoặc đeo [trang sức] của mẹ.' },
  q2: { who: 'Something new', v: 'n2', en: 'What is often the [something new]?', vi: '[Món đồ mới] thường là gì?' },
  w2: { who: 'Gợi ý', v: 'w2', en: 'An old hat is not new! It is often [a pair of new shoes].', vi: 'Chiếc mũ cũ đâu phải đồ mới! Thường là [một đôi giày mới].' },
  a2: { who: 'Something new', v: 'v3', en: 'Something new brings [good luck] and hope for a [happy future] with her husband. It may be the dress, but often it is a pair of new shoes.', vi: 'Đồ mới mang lại [may mắn] và hy vọng về [tương lai hạnh phúc] bên chồng. Có thể là chiếc váy, nhưng thường là một đôi giày mới.' },
  q3: { who: 'Something borrowed', v: 'n3', en: 'Which one is [something borrowed]?', vi: 'Món nào là [đồ đi mượn]?' },
  w3: { who: 'Gợi ý', v: 'w3', en: 'No! Something borrowed comes from a friend — like a friend’s [scarf] or ring.', vi: 'Không phải! Đồ đi mượn là của bạn bè — như [khăn quàng] hay nhẫn của bạn.' },
  a3: { who: 'Something borrowed', v: 'v4', en: 'Something borrowed, such as a friend’s [scarf] or ring, shows that the bride has friends and family who want to help her.', vi: 'Đồ đi mượn, như [khăn quàng] hay nhẫn của bạn, cho thấy cô dâu có bạn bè và gia đình muốn giúp đỡ mình.' },
  hold: { who: 'Something blue', v: 'n4', en: 'Hold the button to paint the bride’s nails [light blue]!', vi: 'Nhấn giữ nút để sơn móng tay cô dâu màu [xanh nhạt]!' },
  a4: { who: 'Something blue', v: 'v5', en: 'Something blue is a [sign of trust] between the [couple]. Today, some brides paint their nails light blue to follow this tradition.', vi: 'Đồ màu xanh là [dấu hiệu của sự tin tưởng] giữa [cặp đôi]. Ngày nay, một số cô dâu sơn móng tay xanh nhạt để theo truyền thống này.' },
  fin: { who: 'Wedding day', v: 'n5', en: 'Now the bride has all [four lucky things]! Let’s watch the song “I Do”!', vi: 'Giờ cô dâu đã có đủ [4 món đồ may mắn]! Cùng xem bài hát “I Do” nào!' }
};
const plainText = s => s.replace(/[[\]]/g, '');
// Các bước chọn: món k, câu hỏi, đáp án đúng, đáp án sai, nhãn mở khoá
const PICK = {
  old: { k: 0, q: 'q1', no: 'w1', yes: 'a1', ok: 'REMEMBER FAMILY & THE PAST', bad: 'SHOW OFF WEALTH', ask: '💍 Why does a bride wear something old?', tag: '💍 Something old: family & the past' },
  new: { k: 1, q: 'q2', no: 'w2', yes: 'a2', ok: 'A PAIR OF NEW SHOES', bad: 'AN OLD HAT', ask: '👠 What is often “something new”?', tag: '🍀 Good luck & hope for a happy future!' },
  borrow: { k: 2, q: 'q3', no: 'w3', yes: 'a3', ok: 'FRIEND’S SCARF OR RING', bad: 'A NEW DRESS FROM A SHOP', ask: '🧣 Which one is “something borrowed”?', tag: '🤝 Friends & family want to help her!' }
};

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', okT: [], wrongT: 0, prog: 0, holding: false, doneT: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [step, setStep] = useState('old');      // old → new → done1 | borrow → blue → done2
  const [locked, setLocked] = useState(false);  // vừa chọn đúng, đang đọc câu trong bài
  const [tags, setTags] = useState([]);         // nhãn đã mở khoá (chỉ số món)
  const [wrong, setWrong] = useState('');
  const [pct, setPct] = useState(0);
  const [mv, setMv] = useState(false);   // khung xem MV YouTube ở cảnh cuối

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const timers = useRef([]);
  const later = (ms, fn) => { timers.current.push(setTimeout(fn, ms)); };
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const say = useCallback(s => { setSub(s); if (started.current && s.v) Sound.voice(s.v, plainText(s.en)); }, []);
  const [sub, setSub] = useState(SUBS.t1);
  const chain = (list, done) => { let t = 0; list.forEach(s => { later(t, () => say(s)); t += (s.v ? (DUR[s.v] || 1800) : 1500) + 300; }); if (done) later(t, done); };
  const go = useCallback(name => { clearLater(); setMv(false); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const g = G.current;
    clearLater();
    if (scene === 'title') chain([SUBS.t1, SUBS.go]);
    if (scene === 'room') { g.okT = []; setTags([]); setStep('old'); setLocked(false); setWrong(''); chain([SUBS.q1]); }
    if (scene === 'garden') { g.prog = 0; g.holding = false; g.doneT = 0; setPct(0); setStep('borrow'); setLocked(false); setWrong(''); setTags(t => t.filter(k => k < 2)); chain([SUBS.q3]); }
    if (scene === 'finish') { saveProgress({ story: 1 }); Sound.play('weddingBells'); chain([SUBS.fin]); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); Sound.stopLoop(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, brush = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (g.scene === 'garden' && g.holding && g.prog < 1) {
        g.prog = Math.min(1, g.prog + dt / 5000);
        brush += dt; if (brush > 260) { brush = 0; Sound.play('brush'); }
        const v = Math.floor(g.prog * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.prog);
        if (g.prog >= 1) { g.holding = false; g.doneT = now; g.okT[3] = now; Sound.play('unlock'); later(350, () => Sound.play('sparkle')); setStep('done2'); setTags(t => [...t, 3]); later(600, () => say(SUBS.a4)); }
      }
      if (g.prog === 0) lastPct = -1;
      const sh = g.wrongT && now - g.wrongT < 400 && !reduceMotion ? Math.round(Math.sin((now - g.wrongT) / 30) * 3) : 0;

      const okAt = Math.max(0, ...g.okT.map(v => v || 0)), mood = g.wrongT > okAt && now - g.wrongT < 1800 ? 'wow' : okAt && now - okAt < 3200 ? 'happy' : '';

      if (g.scene === 'title') {
        roomBg(p, I);
        glow(ctx, 60, 44, 60, '255,250,220', 0.25 + (reduceMotion ? 0 : Math.sin(now / 900) * 0.06));
        glow(ctx, BRIDE.x, BRIDE.by - 70, 56, '255,230,240', 0.35);
        brideS(ctx, I, BRIDE.x, BRIDE.by, BRIDE.h, now);
        sparkles(ctx, now, BRIDE.x, BRIDE.by - 80, 40, 6);
      } else if (g.scene === 'room' || g.scene === 'garden') {
        if (g.scene === 'room') { roomBg(p, I); brideS(ctx, I, BRIDE.x + sh, BRIDE.by, BRIDE.h, now, mood, true); }
        else {
          gardenBg(p, I); if (!reduceMotion) for (let k = 0; k < 10; k++) { const q = ((now / 3000) + k / 10) % 1; ctx.fillStyle = k % 2 ? '#ffd0e0' : '#ffffff'; ctx.fillRect(Math.round((k * 37 + Math.sin(now / 700 + k) * 8) % W), Math.round(q * H), 2, 2); }   // cánh hoa bay
          brideS(ctx, I, BRIDE2.x + sh, BRIDE2.by, BRIDE2.h, now, mood, true);
          if (g.okT[2]) { const a = Math.min(1, (now - g.okT[2]) / 600); itemS(ctx, I, 2, BRIDE2.x + 12, 108 - (1 - a) * 20, 24); }
          drawHand(ctx, now, g.prog);
        }
        // 4 ô báu vật ở đáy tranh
        for (let k = 0; k < 4; k++) {
          const s = SLOTS[k], on = g.okT[k];
          ctx.fillStyle = on ? 'rgba(255,230,120,.92)' : 'rgba(30,20,40,.6)'; ctx.fillRect(s.x - 15, s.y - 15, 30, 30);
          ctx.fillStyle = on ? '#b8860b' : '#888'; ctx.fillRect(s.x - 15, s.y + 13, 30, 2);
          if (on) { const a = Math.min(1, (now - on) / 500); if (a < 1) glow(ctx, s.x, s.y, 30, '255,240,150', 0.8 * (1 - a)); itemS(ctx, I, k, s.x, s.y - (1 - a) * 6, 24); if (now - on < 2500) sparkles(ctx, now, s.x, s.y, 18, 5); }
          else { ctx.globalAlpha = 0.35; itemS(ctx, I, k, s.x, s.y, 20); ctx.globalAlpha = 1; ctx.fillStyle = '#ffd040'; ctx.fillRect(s.x - 3, s.y - 2, 6, 5); ctx.fillRect(s.x - 2, s.y - 5, 1, 3); ctx.fillRect(s.x + 1, s.y - 5, 1, 3); ctx.fillRect(s.x - 2, s.y - 6, 4, 1); }
        }
      } else if (g.scene === 'finish') {
        gardenBg(p, I); ctx.fillStyle = 'rgba(30,10,30,.5)'; ctx.fillRect(0, 0, W, H);
        if (!reduceMotion) for (let k = 0; k < 18; k++) { const q = ((now / 2600) + k / 18) % 1; ctx.fillStyle = ['#ffd0e0', '#ffffff', '#8ad8f8', '#ffd040'][k % 4]; ctx.fillRect(Math.round((k * 41 + Math.sin(now / 600 + k) * 6) % W), Math.round(q * H), 2, 2); }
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
  const pick = ok => {
    touch(); const P = PICK[step]; if (!P || locked) return; clearLater();
    if (!ok) { G.current.wrongT = performance.now(); setWrong(P.bad); Sound.play('wrong'); say(SUBS[P.no]); return; }
    G.current.okT[P.k] = performance.now(); setWrong(''); setLocked(true); setTags(t => [...t, P.k]); Sound.play('correct'); later(250, () => Sound.play('sparkle'));
    const nx = { old: 'new', new: 'done1', borrow: 'blue' }[step];
    chain([SUBS[P.yes]], () => { setLocked(false); setStep(nx); if (nx === 'new') say(SUBS.q2); if (nx === 'blue') say(SUBS.hold); });
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-rose-900 text-white shadow-[inset_-3px_-3px_0_#4a0a2a,inset_3px_3px_0_#c86a8a,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const P = PICK[step];
  const opts = P ? (P.k % 2 ? [[P.bad, false], [P.ok, true]] : [[P.ok, true], [P.bad, false]]) : [];
  const lastTag = tags.length ? tags[tags.length - 1] : -1;
  const TAGS = ['💍 Something old: family & the past', '🍀 Good luck & hope for a happy future!', '🤝 Friends & family want to help her!', '💙 A sign of trust between the couple!'];

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} data-step={step} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: chuẩn bị 4 món đồ may mắn cho cô dâu" />
        {scene === 'title' && <div className="absolute left-[38%] right-[3%] top-[6%] bg-black/60 border-4 border-pink-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-pink-200 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(4.4vw, 34px)' }}>SOMETHING OLD,<br />SOMETHING NEW</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.4vw, 17px)' }} lang="en">Most brides in America follow an old saying from England 💐</p>
        </div>}
        {scene === 'title' && <div className="absolute right-[3%] bottom-[5%] flex flex-wrap justify-end gap-1 max-w-[58%] pointer-events-none font-pixel leading-none" data-facts style={{ fontSize: 'min(2.5vw, 17px)' }} lang="en">
          {['💍 Something old', '👠 Something new', '🧣 Something borrowed', '💙 Something blue'].map(s => <span key={s} className="bg-black/70 text-white border-2 border-white px-2 py-0.5 w-max">{s}</span>)}
        </div>}
        {(scene === 'room' || scene === 'garden') && P && !locked && <p className={`${okTag} left-[3%] top-[4%] bg-white max-w-[66%]`} data-ask style={{ fontSize: 'min(3vw, 21px)' }} lang="en">{P.ask}</p>}
        {(scene === 'room' || scene === 'garden') && lastTag >= 0 && (locked || step === 'done1' || step === 'done2' || (scene === 'garden' && step === 'blue')) && (scene === 'room' ? lastTag < 2 : lastTag >= 2) &&
          <p className={`${okTag} left-[3%] top-[4%] max-w-[66%]`} data-tag={lastTag} style={{ fontSize: 'min(3vw, 21px)' }} lang="en">{TAGS[lastTag]}</p>}
        {scene === 'garden' && (step === 'blue' || step === 'done2') && <p className="absolute font-pixel text-sky-900 bg-sky-100 border-2 border-sky-700 px-1 pointer-events-none leading-none" data-blue={pct} style={{ right: '4%', top: '58%', fontSize: 'min(2.4vw, 17px)' }} lang="en">💅 LIGHT BLUE · {step === 'done2' ? 100 : pct}%</p>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[4%] top-[4%] bg-[#fffaf0] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-2 py-1 pointer-events-none font-pixel" data-board>
            <p className="text-center leading-none text-rose-800" style={{ fontSize: 'min(3.8vw, 28px)' }}>💐 4 LUCKY THINGS FOR THE BRIDE</p>
            <ul className="grid grid-cols-2 gap-x-2 gap-y-[0.6vw] sm:gap-y-1 mt-1" style={{ fontSize: 'min(2.6vw, 18px)' }}>
              {ITEMS.map(it => <li key={it.en} className="leading-tight text-slate-900 border-l-4 border-yellow-400 pl-1">{it.icon} <b lang="en">{it.en}</b>: <span className="text-rose-700" lang="en">{it.mean}</span><br /><span className="text-slate-600">{it.vi}</span></li>)}
            </ul>
          </div>)}
        {scene === 'finish' && mv && <div className="absolute inset-0 bg-black z-10" data-mv>
          <iframe className="absolute inset-0 w-full h-full" src={YT_EMBED + '?autoplay=1&rel=0'} title={YT_TITLE} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        </div>}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-pink-300 leading-none mb-1 flex-1">{sub.who}</p>
          {sub.v && <button type="button" onClick={() => { touch(); Sound.voice(sub.v, plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>}
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-pink-100 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => { Sound.play('weddingBells'); go('room'); })}>PREPARE THE BRIDE 💐</button>}
          {(scene === 'room' || scene === 'garden') && P && !locked && opts.map(([label, ok]) =>
            <button key={label} className={`${plain} ${wrong === label ? 'ring-4 ring-rose-400' : ''}`} data-ok={ok ? 1 : 0} onClick={() => pick(ok)}>{label}</button>)}
          {scene === 'room' && step === 'done1' && <button className={gold} onClick={click(() => go('garden'))}>TO THE WEDDING GARDEN 💒 ▶</button>}
          {scene === 'garden' && step === 'blue' && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để sơn móng tay xanh nhạt">
              <span className="relative">HOLD TO PAINT NAILS LIGHT BLUE 💅 · {pct}%</span>
            </button>)}
          {scene === 'garden' && step === 'done2' && <button className={gold} onClick={click(() => go('finish'))}>FINISH ▶</button>}
          {scene === 'finish' && <button className={plain} data-mv-btn onClick={() => { touch(); clearLater(); Sound.stopVoice(); setMv(m => !m); }}>{mv ? '✕ ĐÓNG VIDEO' : '🎵 XEM MV “I DO” (911)'}</button>}
          {scene === 'finish' && <button className={gold} onClick={click(onLesson)}>VÀO GAME BÀI HỌC ▶</button>}
        </div>
      </section>
    </div>
  );
}

