/* ========================= TRANH PIXEL BÀI 38 ========================= */
/* Vẽ một lần vào canvas phụ (độ phân giải thật K lần) rồi dùng lại */
const CACHE = {};
function cached(key, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
  const q = c.getContext('2d'); q.setTransform(K, 0, 0, K, 0, 0); q.imageSmoothingEnabled = false; fn(pen(q)); return (CACHE[key] = c);
}
const bgDraw = (g, key, fn) => g.drawImage(cached(key, fn), 0, 0, W, H);

/* Vị trí trên ảnh mặc định (đo trên ảnh Gemini, khung 320x180); ảnh giáo viên tự cài dùng vị trí của tranh tự vẽ */
// Ảnh Gemini 15/12: đồng hồ treo tường (59, 43) — kim vẽ sẵn trong ảnh được che bằng mặt đồng hồ (cover) rồi vẽ kim chạy; mặt bàn trống bên phải (by 131)
const POS_DEF = { clock: { x: 58.7, y: 42.9, r: 12, cover: '#dfd5c9', coverR: 10.5 }, planner: { x: 258, by: 131, h: 40 }, cup: { x: 275, y: 104 } };   // tách trà trên bàn tròn của ảnh góc thư giãn
const POS_FB = { clock: { x: 64, y: 40, r: 13 }, planner: { x: 236, by: 150, h: 46 }, cup: { x: 210, y: 128 } };
const posDesk = I => (isDef(I.studyDeskBg, 'studyDeskBg') ? POS_DEF : POS_FB);
const posBreak = I => (isDef(I.selfCareBreakBg, 'selfCareBreakBg') ? POS_DEF : POS_FB);

/* --- Góc học tập (dự phòng): tường xanh nhạt, cửa sổ, đồng hồ, bảng kế hoạch, bàn gỗ, đèn bàn, chồng sách --- */
function drawDesk(p) {
  const { R, disc } = p;
  R(0, 0, W, 112, '#d8e8e0'); for (let x = 0; x < W; x += 18) R(x, 0, 1, 112, '#cadcd2');
  R(112, 14, 74, 54, '#8a6a48'); R(115, 17, 68, 48, '#a8d8f8'); R(148, 17, 2, 48, '#8a6a48'); R(115, 40, 68, 2, '#8a6a48');   // cửa sổ
  R(115, 54, 68, 11, '#7ac04a');
  R(200, 16, 96, 60, '#6a4a2a'); R(203, 19, 90, 54, '#f8f2e0');                                                         // bảng kế hoạch
  for (let c = 0; c < 5; c++) { R(206 + c * 17, 22, 15, 6, ['#e85a5a', '#f8b040', '#5ab85a', '#5a8ae8', '#a86ad8'][c]); for (let r = 0; r < 4; r++) R(206 + c * 17, 30 + r * 10, 15, 8, r % 2 ? '#fff' : '#f0e8d0'); }
  [[208, 31, '#ffd84a'], [242, 41, '#9ad8f8'], [259, 51, '#f8a8c8'], [276, 31, '#b8f0a0']].forEach(([x, y, c]) => R(x, y, 11, 6, c));
  disc(64, 40, 15, 15, '#5a3a2a'); disc(64, 40, 13, 13, '#fffaf0');                                                    // đồng hồ treo tường
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; R(64 + Math.cos(a) * 11 - 0.5, 40 + Math.sin(a) * 11 - 0.5, 1, 1, '#333'); }
  R(0, 112, W, 8, '#8a5a32'); R(0, 120, W, 60, '#a86e3e'); for (let x = 0; x < W; x += 40) R(x, 120, 1, 60, '#94602f');  // bàn gỗ
  R(0, 150, W, 30, '#7a4e2a');
  R(30, 84, 4, 28, '#444'); R(22, 80, 22, 6, '#f8c040'); R(26, 110, 14, 3, '#333');                                     // đèn bàn
  [[60, 104, '#e85a5a'], [62, 98, '#5a8ae8'], [58, 92, '#5ab85a']].forEach(([x, y, c]) => { R(x, y, 34, 6, c); R(x + 2, y + 1, 30, 1, '#fff'); });
  R(110, 96, 70, 16, '#333a48'); R(114, 99, 62, 10, '#5a6a80'); R(104, 112, 82, 3, '#2a2f3a');                           // laptop (không logo)
  R(150, 116, 30, 3, '#f8f8f0');
}
/* --- Góc thư giãn (dự phòng): cửa sổ trời chiều, ghế lười, thảm yoga, cây xanh, tách trà --- */
function drawBreak(p) {
  const { R, disc } = p;
  R(0, 0, W, 120, '#f6e6d2'); for (let y = 0; y < 120; y += 12) R(0, y, W, 1, '#efdcc4');
  R(36, 14, 110, 70, '#8a6a48'); R(39, 17, 104, 64, '#fcd8a0'); R(39, 17, 104, 26, '#f8c0a0'); R(90, 17, 2, 64, '#8a6a48');
  disc(118, 62, 10, 10, '#ffe0a0'); R(39, 66, 104, 15, '#9ac078');
  R(0, 120, W, 60, '#c8a07a'); for (let y = 126; y < 180; y += 9) R(0, y, W, 1, '#b8906a');
  R(40, 138, 120, 18, '#6ab8a8'); R(40, 138, 120, 2, '#8ad0c0');                                                       // thảm yoga
  disc(240, 132, 36, 22, '#e8806a'); disc(240, 126, 30, 16, '#f09a82');                                                // ghế lười
  [[290, 84], [20, 96]].forEach(([x, y]) => { R(x - 8, y + 26, 16, 14, '#b86a3a'); for (let k = 0; k < 7; k++) disc(x + Math.sin(k * 1.7) * 9, y + 16 - k * 4, 6, 4, k % 2 ? '#4a9a4a' : '#5ab85a'); });
  R(196, 120, 28, 4, '#8a5a32'); R(202, 112, 12, 9, '#fff'); R(214, 114, 4, 4, '#fff');                                // bàn nhỏ + tách trà
  R(180, 40, 30, 40, '#5a8ae8'); R(183, 43, 24, 34, '#bfe0ff');                                                         // tranh treo
}
function deskBg(p, I) { if (I.studyDeskBg) cover(p.g, I.studyDeskBg, 0, 0, W, H); else bgDraw(p.g, 'desk', drawDesk); }
function breakBg(p, I) { if (I.selfCareBreakBg) cover(p.g, I.selfCareBreakBg, 0, 0, W, H); else bgDraw(p.g, 'break', drawBreak); }

/* Kim giây đồng hồ: nhảy từng giây (tích tắc) */
function clockHands(g, c, t) {
  if (c.cover) { g.fillStyle = c.cover; g.beginPath(); g.arc(c.x, c.y, c.coverR, 0, 7); g.fill(); }
  const s = reduceMotion ? 0 : Math.floor(t / 1000), a = s / 60 * Math.PI * 2 - Math.PI / 2, m = (t / 60000 + 0.3) * Math.PI * 2 - Math.PI / 2;
  g.save(); g.lineCap = 'round';
  g.strokeStyle = '#222'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x + Math.cos(m) * c.r * 0.55, c.y + Math.sin(m) * c.r * 0.55); g.stroke();
  g.lineWidth = 1.1; g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x + Math.cos(m * 12) * c.r * 0.75, c.y + Math.sin(m * 12) * c.r * 0.75); g.stroke();
  g.strokeStyle = '#e63946'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(c.x - Math.cos(a) * c.r * 0.2, c.y - Math.sin(a) * c.r * 0.2); g.lineTo(c.x + Math.cos(a) * c.r * 0.85, c.y + Math.sin(a) * c.r * 0.85); g.stroke();
  g.fillStyle = '#e63946'; g.beginPath(); g.arc(c.x, c.y, 1, 0, 7); g.fill(); g.restore();
}

/* --- Sổ to-do list + đồng hồ cát (dự phòng) --- */
function drawPlanner(g, x, by, h, t) {
  const s = h / 46, R = (a, b, w, hh, c) => { g.fillStyle = c; g.fillRect(x + a * s, by + b * s, w * s, hh * s); };
  R(-30, -40, 44, 38, '#3a5a9a'); R(-28, -38, 40, 34, '#fffaf0'); R(-8, -40, 1, 38, '#3a5a9a');
  for (let i = 0; i < 4; i++) { R(-26, -33 + i * 7, 4, 4, '#fff'); R(-26, -33 + i * 7, 4, 1, '#555'); R(-26, -30 + i * 7, 4, 1, '#555'); R(-20, -32 + i * 7, 10, 2, '#9aa'); R(-6, -32 + i * 7, 14, 2, '#9aa'); }
  for (let i = 0; i < 2; i++) { R(-25, -33 + i * 7, 1, 2, '#2a9a3a'); R(-24, -32 + i * 7, 2, 1, '#2a9a3a'); }
  R(18, -44, 14, 3, '#8a5a2a'); R(18, -5, 14, 3, '#8a5a2a'); R(19, -41, 1, 36, '#8a5a2a'); R(30, -41, 1, 36, '#8a5a2a');   // đồng hồ cát
  const q = reduceMotion ? 0.5 : (t / 6000) % 1;
  R(21, -40, 8, 16, '#cfefff'); R(21, -23, 8, 16, '#cfefff');
  R(21, -40 + 15 * q, 8, 15 * (1 - q), '#f8c860'); R(21, -7 - 15 * q, 8, 15 * q, '#f8c860'); R(24.5, -25, 1, 2, '#f8c860');
}
function plannerS(g, I, x, by, h, t) { if (I.plannerSprite) sprite(g, I.plannerSprite, x, by, h); else drawPlanner(g, x, by, h, t); }
/* --- Khiên chặn thông báo (dự phòng): khiên xanh viền vàng, chuông có gạch chéo --- */
function drawShield(g, cx, by, h) {
  const s = h / 50, P = [[0, -50], [20, -44], [20, -20], [0, 0], [-20, -20], [-20, -44]];
  const path = k => { g.beginPath(); P.forEach(([a, b], i) => { const X = cx + a * s * k, Y = by - 25 * s + (b + 25) * s * k; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
  path(1); g.fillStyle = '#f8c840'; g.fill(); path(0.84); g.fillStyle = '#2a6ad8'; g.fill(); path(0.6); g.fillStyle = '#4a9af8'; g.fill();
  const y0 = by - 25 * s; g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, y0 - 2 * s, 7 * s, Math.PI, 0); g.fill(); g.fillRect(cx - 7 * s, y0 - 2 * s, 14 * s, 6 * s); g.fillRect(cx - 9 * s, y0 + 4 * s, 18 * s, 2 * s); g.fillRect(cx - 2 * s, y0 + 6 * s, 4 * s, 2 * s);
  g.strokeStyle = '#e63946'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(cx - 10 * s, y0 - 10 * s); g.lineTo(cx + 10 * s, y0 + 10 * s); g.stroke();
}
function shieldS(g, I, cx, by, h) { if (I.blockDistractionSprite) sprite(g, I.blockDistractionSprite, cx, by, h); else drawShield(g, cx, by, h); }

/* --- Bong bóng thông báo mạng xã hội (không logo hãng): tim, bình luận, chuông --- */
function notif(g, x, y, k, a = 1) {
  g.save(); g.globalAlpha = a;
  g.fillStyle = '#fff'; g.fillRect(x - 11, y - 7, 22, 14); g.fillRect(x - 12, y - 6, 24, 12); g.fillRect(x - 6, y + 7, 4, 3);
  g.fillStyle = ['#e63946', '#3a86ff', '#f8a000'][k % 3]; g.fillRect(x - 9, y - 4, 8, 8);
  g.fillStyle = '#fff';
  if (k % 3 === 0) { g.fillRect(x - 8, y - 2, 2, 2); g.fillRect(x - 5, y - 2, 2, 2); g.fillRect(x - 8, y, 5, 1); g.fillRect(x - 7, y + 1, 3, 1); }
  else if (k % 3 === 1) { g.fillRect(x - 8, y - 3, 6, 4); g.fillRect(x - 7, y + 1, 1, 2); }
  else { g.fillRect(x - 7, y - 3, 4, 4); g.fillRect(x - 8, y + 1, 6, 1); }
  g.fillStyle = '#c8ccd8'; g.fillRect(x + 1, y - 3, 8, 2); g.fillRect(x + 1, y + 1, 6, 2);
  g.fillStyle = '#e63946'; g.fillRect(x + 8, y - 9, 5, 5); g.restore();
}
function sparkles(g, t, x, y, r, n = 6) {
  if (reduceMotion) return;
  for (let k = 0; k < n; k++) {
    const a = t / 500 + k * (6.283 / n), d = r * (0.6 + 0.4 * Math.sin(t / 300 + k)), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, z = 1 + (Math.sin(t / 150 + k * 2) + 1);
    g.fillStyle = k % 2 ? '#fff6c0' : '#ffffff'; g.fillRect(px - z / 2, py, z, 1); g.fillRect(px, py - z / 2, 1, z);
  }
}
/* Thanh năng lượng hình viên pin */
function battery(g, x, y, w, h, q, t) {
  g.fillStyle = '#0b0b14'; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillRect(x + w + 2, y + h / 2 - 4, 4, 8);
  g.fillStyle = '#fff'; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = '#20202c'; g.fillRect(x, y, w, h);
  const c = q < 0.34 ? '#e63946' : q < 0.67 ? '#f8c840' : '#4ad66a', n = 10, cw = (w - 2) / n;
  for (let i = 0; i < n; i++) if (i < Math.round(q * n)) { g.fillStyle = c; g.fillRect(x + 1 + i * cw + 0.5, y + 1, cw - 1, h - 2); }
  if (q >= 1 && !reduceMotion) { g.fillStyle = `rgba(255,255,255,${0.3 + 0.3 * Math.sin(t / 120)})`; g.fillRect(x, y, w, h); }
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  t1: { who: 'Time Quest', v: 'v1', en: 'We can [manage our time effectively] by following some of these [strategies].', vi: 'Chúng ta có thể [quản lý thời gian hiệu quả] bằng cách làm theo một số [chiến lược] sau.' },
  go: { who: 'Time Quest', v: 'n0', en: 'Become a [Time Management Master]! Learn [5 strategies] to manage your time effectively.', vi: 'Hãy trở thành [Bậc thầy quản lý thời gian]! Học [5 chiến lược] để quản lý thời gian hiệu quả.' },
  q1: { who: 'Strategy 1 · Goals', v: 'n1', en: 'You have many tasks today. How should you [prioritise] them?', vi: 'Hôm nay em có nhiều việc. Em nên [ưu tiên] chúng thế nào?' },
  w1: { who: 'Gợi ý', v: 'w1', en: 'Not the easiest tasks! Do the [most important and urgent] tasks first.', vi: 'Không phải việc dễ nhất! Hãy làm việc [quan trọng và khẩn cấp nhất] trước.' },
  a1: { who: 'Strategy 1 · Goals', v: 'v2', en: 'Firstly, it is important to set clear and [realistic goals] and [prioritise] tasks accordingly. This means that you must identify what is the most important and [urgent] and [allocate] time and resources accordingly.', vi: 'Thứ nhất, cần đặt ra [mục tiêu] rõ ràng, [thực tế] và [ưu tiên] công việc cho phù hợp. Nghĩa là em phải xác định việc gì quan trọng và [khẩn cấp] nhất rồi [phân bổ] thời gian, nguồn lực cho phù hợp.' },
  q2: { who: 'Strategy 2 · Schedule', v: 'n2', en: 'Now create a [schedule] or a [to-do list]!', vi: 'Giờ hãy tạo [lịch trình] hoặc [danh sách việc cần làm]!' },
  a2: { who: 'Strategy 2 · Schedule', v: 'v3', en: 'Next, creating a schedule or to-do list can be helpful in [staying on track] and ensuring that all tasks are completed within the [time allotted].', vi: 'Tiếp theo, lập lịch trình hoặc danh sách việc cần làm giúp em [đi đúng hướng] và bảo đảm mọi việc xong trong [thời gian đã định].' },
  q3: { who: 'Strategy 3 · Say no', v: 'n3', en: 'Ting! Ting! Notifications are coming! [Say no] to social media!', vi: 'Ting! Ting! Thông báo đang tới! Hãy [nói không] với mạng xã hội!' },
  a3: { who: 'Strategy 3 · Say no', v: 'v4', en: 'Thirdly, it is important to learn to say no to [distractions] and time-wasting activities such as checking social media. Instead, you should [focus on the task at hand] and work efficiently to complete it.', vi: 'Thứ ba, cần học cách nói không với [những thứ gây xao nhãng] và hoạt động lãng phí thời gian như lướt mạng xã hội. Thay vào đó, hãy [tập trung vào việc đang làm] và làm việc hiệu quả để hoàn thành nó.' },
  q4: { who: 'Strategy 4 · Self-care', v: 'n4', en: 'Time for a break! Hold the button to [recharge your energy]!', vi: 'Đến giờ nghỉ rồi! Nhấn giữ nút để [nạp lại năng lượng]!' },
  a4: { who: 'Strategy 4 · Self-care', v: 'v5', en: 'Additionally, taking regular breaks and scheduling time for [self-care] activities can help increase [productivity] and [prevent burnout].', vi: 'Ngoài ra, nghỉ giải lao thường xuyên và dành thời gian [chăm sóc bản thân] giúp tăng [năng suất] và [tránh kiệt sức].' },
  a5: { who: 'Strategy 5 · Review', v: 'v6', en: 'Finally, it is essential to regularly [review and adjust] your schedule to ensure that you are making progress towards your goals and accommodating yourself to any working conditions in your life.', vi: 'Cuối cùng, cần thường xuyên [xem lại và điều chỉnh] lịch trình để bảo đảm em đang tiến tới mục tiêu và thích nghi với mọi điều kiện làm việc trong cuộc sống.' },
  fin: { who: 'Time Management Master', v: 'v7', en: 'By following these tips, you can [make the most of your time], be more [productive], and [achieve success] in all aspects of your life.', vi: 'Làm theo những lời khuyên này, em có thể [tận dụng tối đa thời gian], làm việc [năng suất] hơn và [thành công] trong mọi mặt của cuộc sống.' },
  fin2: { who: 'Time Management Master', v: 'n5', en: 'Great! You know the [5 golden strategies]. Let’s go to the lesson game!', vi: 'Tuyệt! Em đã biết [5 chiến lược vàng]. Vào game bài học thôi!' }
};
const plainText = s => s.replace(/[[\]]/g, '');
const STRATS = [
  { n: 1, icon: '🎯', en: 'Goals & Prioritise', vi: 'Mục tiêu rõ ràng, thực tế · ưu tiên việc quan trọng & khẩn cấp', s: [2, 3] },
  { n: 2, icon: '📋', en: 'Schedule / To-do list', vi: 'Lập lịch, danh sách việc · đi đúng hướng, xong đúng hạn', s: [4] },
  { n: 3, icon: '🚫', en: 'Say No to Distractions', vi: 'Tránh mạng xã hội · tập trung vào việc đang làm', s: [5, 6] },
  { n: 4, icon: '☕', en: 'Breaks & Self-care', vi: 'Nghỉ giải lao · tăng năng suất, tránh kiệt sức', s: [7] },
  { n: 5, icon: '🔄', en: 'Review & Adjust', vi: 'Thường xuyên xem lại và điều chỉnh lịch trình', s: [8] }
];
const TASKS = [
  { icon: '📕', en: 'Maths test tomorrow', tag: 'URGENT & IMPORTANT', c: 'bg-rose-200 text-rose-950' },
  { icon: '📝', en: 'English project (Friday)', tag: 'IMPORTANT', c: 'bg-amber-200 text-amber-950' },
  { icon: '🎮', en: 'Play a new game', tag: 'LATER', c: 'bg-slate-200 text-slate-800' }
];
const TODO = [['6:30', 'Revise for the Maths test', '45 min'], ['7:15', 'Short break ☕', '10 min'], ['7:25', 'English project', '40 min'], ['8:05', 'Check the list ✔', '5 min']];

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', prog: 0, holding: false, wrongT: 0, shieldT: 0, todoT: 0, prioT: 0, fullT: 0, fade: 0, next: null, notes: [] });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [step, setStep] = useState('prio');   // plan: prio → todo → done | focus: block → hold → review → done
  const [locked, setLocked] = useState(false);
  const [wrong, setWrong] = useState('');
  const [pct, setPct] = useState(0);
  const [ticks, setTicks] = useState(0);       // số việc đã đánh dấu trong to-do list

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
    if (scene === 'plan') { g.prioT = 0; g.todoT = 0; setStep('prio'); setLocked(false); setWrong(''); setTicks(0); chain([SUBS.q1]); }
    if (scene === 'focus') { g.shieldT = 0; g.prog = 0; g.holding = false; g.fullT = 0; g.notes = []; setPct(0); setStep('block'); setLocked(false); chain([SUBS.q3]); }
    if (scene === 'finish') { saveProgress({ story: 1 }); Sound.play('done'); chain([SUBS.fin, SUBS.fin2]); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, lastSec = -1, lastNote = 0, chg = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current, S = g.scene, st = cv.dataset.step;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      // tiếng đồng hồ tích tắc mỗi giây ở góc học tập
      const sec = Math.floor(now / 1000);
      if (sec !== lastSec) { lastSec = sec; if (started.current && (S === 'title' || (S === 'plan'))) Sound.play('clock', sec % 2); }
      if (S === 'focus' && g.holding && g.prog < 1) {
        g.prog = Math.min(1, g.prog + dt / 4500);
        chg += dt; if (chg > 220) { chg = 0; Sound.play('charge', g.prog); }
        const v = Math.floor(g.prog * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.prog);
        if (g.prog >= 1) {
          g.holding = false; g.fullT = now; Sound.play('full'); setStep('review'); setLocked(true);
          chain([SUBS.a4], () => { Sound.play('unlock'); chain([SUBS.a5], () => { setLocked(false); setStep('done'); }); });
        }
      }
      if (g.prog === 0) lastPct = -1;
      const sh = g.wrongT && now - g.wrongT < 400 && !reduceMotion ? Math.round(Math.sin((now - g.wrongT) / 30) * 3) : 0;

      if (S === 'title' || S === 'plan' || (S === 'focus' && /^block/.test(st || ''))) {
        deskBg(p, I); const P = posDesk(I);
        clockHands(ctx, P.clock, now);
        if (S === 'title') {
          glow(ctx, P.planner.x, P.planner.by - P.planner.h / 2, 46, '255,240,170', 0.35 + (reduceMotion ? 0 : Math.sin(now / 500) * 0.1));
          plannerS(ctx, I, P.planner.x, P.planner.by + (reduceMotion ? 0 : Math.sin(now / 600) * 1.2), P.planner.h, now);
          sparkles(ctx, now, P.planner.x, P.planner.by - P.planner.h / 2, 30, 6);
        } else if (S === 'plan') {
          if (g.todoT) {   // sổ to-do list bay lên giữa tranh
            const a = Math.min(1, (now - g.todoT) / 700), e = 1 - Math.pow(1 - a, 3);
            ctx.fillStyle = `rgba(10,8,20,${0.45 * e})`; ctx.fillRect(0, 0, W, H);
            const x = P.planner.x + (78 - P.planner.x) * e, by = P.planner.by + (150 - P.planner.by) * e, h = P.planner.h + (100 - P.planner.h) * e;
            glow(ctx, x, by - h / 2, h, '255,240,170', 0.3 * e); plannerS(ctx, I, x + sh, by, h, now);
          } else plannerS(ctx, I, P.planner.x + sh, P.planner.by, P.planner.h, now);
          if (g.prioT && !g.todoT) sparkles(ctx, now, 70, 60, 40, 8);
        } else {   // khiên chặn thông báo
          const on = g.shieldT, a = on ? Math.min(1, (now - on) / 500) : 0;
          if (!reduceMotion && now - lastNote > (on ? 650 : 900)) { lastNote = now; g.notes.push({ t: now, k: g.notes.length, y: 30 + Math.random() * 90 }); if (started.current) Sound.play('notif'); }
          g.notes = g.notes.filter(n => now - n.t < 2600);
          const cx = 150, cy = 92;
          if (on) { glow(ctx, cx, cy, 70 * a, '120,190,255', 0.45 * a); ctx.strokeStyle = `rgba(150,210,255,${0.7 * a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 52 * a + (reduceMotion ? 0 : Math.sin(now / 150) * 1.5), 0, 7); ctx.stroke(); ctx.lineWidth = 1; }
          g.notes.forEach(n => {
            const q = (now - n.t) / 2600; let x = W + 16 - q * 260, y = n.y, al = 1;
            if (on && x < cx + 58) { const b = (cx + 58 - x) / 40; x = cx + 58 + b * 30; y = n.y - b * 30; al = Math.max(0, 1 - b); if (b > 0 && b < 0.08 && !n.hit) { n.hit = 1; Sound.play('block'); } }
            if (al > 0) notif(ctx, x, y, n.k, al);
          });
          ctx.save(); ctx.globalAlpha = on ? 1 : 0.35;
          shieldS(ctx, I, cx, cy + 32 + (1 - a) * 10, 64 + a * 16); ctx.restore();
          if (on) sparkles(ctx, now, cx, cy, 46, 8);
        }
      } else if (S === 'focus') {   // góc thư giãn: giữ nút nạp năng lượng
        breakBg(p, I); const P = posBreak(I);
        if (!reduceMotion) for (let k = 0; k < 3; k++) { const q = ((now / 1600) + k / 3) % 1; ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - q)})`; ctx.fillRect(P.cup.x - 3 + k * 3 + Math.sin(now / 300 + k) * 2, P.cup.y - 6 - q * 16, 2, 3); }   // hơi trà
        if (g.holding || g.prog > 0) { glow(ctx, 160, 100, 90, '255,230,150', 0.25 * g.prog); if (!reduceMotion && g.holding) for (let k = 0; k < 8; k++) { const q = ((now / 1200) + k / 8) % 1; ctx.fillStyle = k % 2 ? '#8af8a0' : '#fff6a0'; ctx.fillRect(40 + k * 32 + Math.sin(now / 400 + k) * 4, 170 - q * 120, 2, 2); ctx.fillRect(39 + k * 32 + Math.sin(now / 400 + k) * 4, 171 - q * 120, 4, 0.6); } }
        battery(ctx, 112, 10, 96, 16, g.prog, now);
        if (g.fullT) {   // sổ kế hoạch xoay vòng "review & adjust"
          const a = Math.min(1, (now - g.fullT) / 600);
          ctx.fillStyle = `rgba(10,8,20,${0.35 * a})`; ctx.fillRect(0, 34, W, H - 34);
          const r = 34, cx = 250, cy = 104, sp = reduceMotion ? 0 : now / 500;
          ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r, sp, sp + 2.4); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, r, sp + 3.14, sp + 5.5); ctx.stroke(); ctx.lineWidth = 1;
          [sp + 2.4, sp + 5.5].forEach(e => { const x = cx + Math.cos(e) * r, y = cy + Math.sin(e) * r; ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.moveTo(x + Math.cos(e + 1.57) * 6, y + Math.sin(e + 1.57) * 6); ctx.lineTo(x + Math.cos(e) * 5, y + Math.sin(e) * 5); ctx.lineTo(x - Math.cos(e) * 5, y - Math.sin(e) * 5); ctx.fill(); });
          plannerS(ctx, I, cx, cy + 22 * a, 44 * a, now);
        }
      } else if (S === 'finish') {
        deskBg(p, I); ctx.fillStyle = 'rgba(10,8,20,.55)'; ctx.fillRect(0, 0, W, H);
        if (!reduceMotion) for (let k = 0; k < 16; k++) { const q = ((now / 2600) + k / 16) % 1; ctx.fillStyle = ['#ffe27a', '#ffffff', '#8ad8f8', '#8af8a0'][k % 4]; ctx.fillRect((k * 41 + Math.sin(now / 600 + k) * 6) % W, q * H, 2, 2); }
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
  const pickPrio = ok => {
    touch(); if (locked) return; clearLater();
    if (!ok) { G.current.wrongT = performance.now(); setWrong('EASIEST & FUNNIEST FIRST'); Sound.play('wrong'); say(SUBS.w1); return; }
    G.current.prioT = performance.now(); setWrong(''); setLocked(true); setStep('prioOk'); Sound.play('correct'); later(250, () => Sound.play('sparkle'));
    chain([SUBS.a1], () => { setLocked(false); setStep('todo'); say(SUBS.q2); });
  };
  const makeTodo = () => {
    touch(); clearLater(); Sound.play('click'); G.current.todoT = performance.now(); setLocked(true); setStep('list');
    TODO.forEach((_, i) => later(900 + i * 650, () => { setTicks(i + 1); Sound.play('check'); }));
    later(900 + TODO.length * 650, () => { Sound.play('sparkle'); chain([SUBS.a2], () => { setLocked(false); setStep('done'); }); });
  };
  const block = () => {
    touch(); clearLater(); Sound.play('shield'); G.current.shieldT = performance.now(); setLocked(true); setStep('blocked');
    chain([SUBS.a3], () => { setLocked(false); setStep('blocked-ok'); });
  };
  const toBreak = () => { touch(); clearLater(); Sound.play('swoosh'); const g = G.current; g.fade = reduceMotion ? 0 : 0.0001; setStep('hold'); later(reduceMotion ? 0 : 330, () => say(SUBS.q4)); };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#1e1b4b,inset_3px_3px_0_#818cf8,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const deskStep = scene === 'focus' && (step === 'block' || step === 'blocked' || step === 'blocked-ok');

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} data-step={step} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: hành trình làm chủ thời gian với 5 chiến lược" />
        {scene === 'title' && <div className="absolute left-[18%] right-[32%] top-[40%] bg-black/70 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none" data-title>
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(4.6vw, 36px)' }}>TIME MANAGEMENT<br />MASTER ⏰</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.5vw, 18px)' }} lang="en">5 strategies to manage time effectively</p>
        </div>}
        {scene === 'plan' && step === 'prio' && <div className="absolute left-[3%] top-[4%] w-[46%] flex flex-col gap-1 font-pixel leading-tight" data-tasks style={{ fontSize: 'min(2.6vw, 18px)' }} lang="en">
          <p className="bg-white text-slate-900 border-4 border-black px-2 shadow-[3px_3px_0_#000]" style={{ fontSize: 'min(3vw, 21px)' }}>📌 TODAY’S TASKS</p>
          {[TASKS[2], TASKS[0], TASKS[1]].map(t => <span key={t.en} className="bg-amber-50 text-slate-900 border-2 border-black px-2">{t.icon} {t.en}</span>)}
        </div>}
        {scene === 'plan' && step !== 'prio' && step !== 'list' && step !== 'done' && <div className="absolute left-[3%] top-[4%] w-[52%] flex flex-col gap-1 font-pixel leading-tight pointer-events-none" data-prio style={{ fontSize: 'min(2.6vw, 18px)' }} lang="en">
          <p className={okTag.replace('absolute ', '')} style={{ fontSize: 'min(3vw, 21px)' }}>🎯 PRIORITY LIST</p>
          {TASKS.map((t, i) => <span key={t.en} className={`${t.c} border-2 border-black px-2 animate-[pop_.4s_ease-out_both]`} style={{ animationDelay: i * 0.15 + 's' }}>{i + 1}. {t.icon} {t.en} · <b>{t.tag}</b></span>)}
        </div>}
        {scene === 'plan' && (step === 'list' || step === 'done') && <div className="absolute left-[44%] right-[3%] top-[6%] bg-[#fffaf0] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-2 py-1 font-pixel text-slate-900 leading-tight" data-todo style={{ fontSize: 'min(2.6vw, 18px)' }} lang="en">
          <p className="text-indigo-800" style={{ fontSize: 'min(3.2vw, 23px)' }}>📋 MY TO-DO LIST</p>
          {TODO.map(([t, en, m], i) => <p key={t} className={i < ticks ? 'text-emerald-800' : 'text-slate-500'}>{i < ticks ? '☑' : '☐'} {t} {en} <span className="text-amber-700">· {m}</span></p>)}
          <p className="text-rose-700 mt-0.5">⏳ Time allotted: 1 h 40 min</p>
        </div>}
        {scene === 'plan' && step === 'done' && <p className={`${okTag} left-[3%] bottom-[5%] max-w-[94%]`} data-tag="todo" style={{ fontSize: 'min(3vw, 21px)' }} lang="en">✅ Stay on track & complete tasks within the time allotted!</p>}
        {deskStep && step === 'block' && <p className={`${okTag} left-[3%] top-[4%] bg-rose-200`} style={{ fontSize: 'min(3vw, 21px)' }} lang="en">📱 Ting! Social media is calling...</p>}
        {deskStep && step !== 'block' && <p className={`${okTag} left-[3%] top-[4%] max-w-[94%]`} data-tag="focus" style={{ fontSize: 'min(3vw, 21px)' }} lang="en">🛡️ Focus on the task at hand & work efficiently!</p>}
        {scene === 'focus' && !deskStep && <p className="absolute font-pixel text-white bg-black/70 border-2 border-white px-1 pointer-events-none leading-none" data-energy={step === 'hold' ? pct : 100} style={{ left: '35%', top: '16%', fontSize: 'min(2.4vw, 17px)' }} lang="en">⚡ ENERGY · {step === 'hold' ? pct : 100}%</p>}
        {scene === 'focus' && (step === 'review' || step === 'done') && <p className={`${okTag} left-[3%] top-[26%] max-w-[60%]`} data-tag="burnout" style={{ fontSize: 'min(3vw, 21px)' }} lang="en">💪 Increase productivity & prevent burnout!</p>}
        {scene === 'focus' && step === 'done' && <p className={`${okTag} left-[3%] bottom-[6%] max-w-[64%] bg-sky-200 text-sky-950`} data-tag="review" style={{ fontSize: 'min(3vw, 21px)' }} lang="en">🔄 Regularly review & adjust your schedule!</p>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[4%] top-[4%] bg-[#fffaf0] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-2 py-1 pointer-events-none font-pixel" data-board>
            <p className="text-center leading-none text-indigo-800" style={{ fontSize: 'min(3.8vw, 28px)' }}>⏰ 5 GOLDEN STRATEGIES</p>
            <ul className="grid grid-cols-1 gap-y-[0.4vw] sm:gap-y-0.5 mt-1" style={{ fontSize: 'min(2.6vw, 18px)' }}>
              {STRATS.map(s => <li key={s.n} className="leading-tight text-slate-900 border-l-4 border-yellow-400 pl-1">{s.icon} <b lang="en">{s.n}. {s.en}</b> <span className="text-slate-600">— {s.vi}</span></li>)}
            </ul>
          </div>)}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-sky-300 leading-none mb-1 flex-1">{sub.who}</p>
          {sub.v && <button type="button" onClick={() => { touch(); Sound.voice(sub.v, plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>}
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-sky-100 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => go('plan'))}>START TIME QUEST ⏰</button>}
          {scene === 'plan' && step === 'prio' && !locked && [['MOST IMPORTANT & URGENT FIRST', true], ['EASIEST & FUNNIEST FIRST', false]].map(([label, ok]) =>
            <button key={label} className={`${plain} ${wrong === label ? 'ring-4 ring-rose-400' : ''}`} data-ok={ok ? 1 : 0} onClick={() => pickPrio(ok)}>{label}</button>)}
          {scene === 'plan' && step === 'todo' && <button className={gold} onClick={makeTodo}>CREATE SCHEDULE / TO-DO LIST 📋</button>}
          {scene === 'plan' && step === 'done' && <button className={gold} onClick={click(() => go('focus'))}>NEXT ▶</button>}
          {scene === 'focus' && step === 'block' && <button className={`${plain} bg-rose-800`} onClick={block}>SAY NO TO SOCIAL MEDIA 🚫</button>}
          {scene === 'focus' && step === 'blocked-ok' && <button className={gold} onClick={toBreak}>TAKE A BREAK ☕ ▶</button>}
          {scene === 'focus' && step === 'hold' && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để nghỉ giải lao và nạp năng lượng">
              <span className="relative">HOLD FOR BREAK & SELF-CARE ☕ · {pct}%</span>
            </button>)}
          {scene === 'focus' && step === 'done' && <button className={gold} onClick={click(() => go('finish'))}>FINISH ▶</button>}
          {scene === 'finish' && <button className={gold} onClick={click(onLesson)}>VÀO GAME BÀI HỌC ▶</button>}
        </div>
      </section>
    </div>
  );
}
