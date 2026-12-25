# Hoạt cảnh riêng của từng bài. bg = [tiêu đề + kết thúc, giữ nút, ba thẻ, câu hỏi]
PAIR = '''const person = (g, k, x, by, h, t, flip = 1) => { if (!okImg(SPR[k])) return; shadow(g, x, by, h * 0.2); sprite(g, SPR[k], x, by, h, flip, 0, breathe(t, x)); };
'''
ART={}
ART['bai-42']=dict(assets=[('gateBg','gate','Cổng trường Quốc Học','Ảnh ngang 16:9'),('riverBg','river','Sông Hương','Ảnh ngang 16:9'),('yardBg','yard','Sân trường','Ảnh ngang 16:9')],spr=['lan','nam'],bg=['gateBg','gateBg','yardBg','riverBg'],js=PAIR+'''
function artTitle(g, I, t) { softClouds(g, t, [16, 30], 0.3); person(g, 'nam', 118, 172, 62, t); person(g, 'lan', 204, 172, 60, t); }
/* Lối đi lát đá bên bờ sông để hai bạn đứng */
function quay(g) {
  g.fillStyle = '#6e5a58'; g.fillRect(0, 152, W, 28); g.fillStyle = '#c4a28c'; g.fillRect(0, 154, W, 26); g.fillStyle = '#e6c8a8'; g.fillRect(0, 154, W, 1.5);
  g.fillStyle = '#9a7c6e'; [161, 170].forEach(y => g.fillRect(0, y, W, 0.8)); for (let r = 0; r < 3; r++) for (let x = (r % 2) * 14; x < W; x += 28) g.fillRect(x, [155.5, 161.8, 170.8][r], 0.8, [5.5, 8.2, 9.2][r]);
}
function artAsk(g, I, t) { quay(g); person(g, 'nam', 34, 178, 76, t); person(g, 'lan', 74, 178, 72, t, -1); }
/* Hai bạn đi dọc đường Lê Lợi rồi rẽ vào cổng: càng gần cổng càng nhỏ dần */
function artHold(g, I, t, p, moving) {
  softClouds(g, t, [14, 28], 0.3);
  const q = Math.min(1, p / 0.7), r = Math.max(0, (p - 0.7) / 0.3), x = 26 + 120 * q, by = 175 - 28 * r, h = 60 - 26 * r;
  shadow(g, x + 26, by, h * 0.18); walkerSprite(g, SPR.lan, x + 26 - 6 * r, by, h * 0.97, t, moving, 0.58, 1.4); shadow(g, x, by + 2, h * 0.18); walkerSprite(g, SPR.nam, x + 4 * r, by + 2, h, t, moving);
  if (p >= 1 && !reduceMotion) { const f = (t / 900) % 1; if (f < 0.12) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, W, H); } }
}
function artCards() {}
''')
ART['bai-43']=dict(assets=[('artRoomBg','art','Phòng mỹ thuật','Ảnh ngang 16:9'),('schoolGardenBg','garden','Vườn trường','Ảnh ngang 16:9')],spr=['lan','nam','mi'],bg=['schoolGardenBg','artRoomBg','schoolGardenBg','artRoomBg'],js=PAIR+'''
function artTitle(g, I, t) { softClouds(g, t, [14, 26], 0.25); person(g, 'lan', 100, 175, 66, t); person(g, 'nam', 142, 176, 69, t); person(g, 'minh', 184, 176, 65, t); person(g, 'mi', 226, 175, 66, t); }
function artAsk(g, I, t) { person(g, 'nam', 40, 178, 84, t); person(g, 'minh', 86, 178, 80, t); person(g, 'lan', 276, 178, 80, t); }
/* Nặn đất: cục đất nhún theo tay → quả chuối → quả cam (ảnh thầy gửi) */
function artHold(g, I, t, p, moving) {
  const w = moving && !reduceMotion ? Math.sin(t / 90) : 0, BY = 135;
  const put = (k, x, h, sx = 1, sy = 1) => { if (!okImg(SPR[k])) return; shadow(g, x, BY, h * 0.42); const im = SPR[k], ww = im.width / im.height * h; g.save(); g.translate(x, BY); g.scale(sx, sy); g.drawImage(im, -ww / 2, -h, ww, h); g.restore(); };
  const make = (k, x, fruit, on) => { if (k < 0.8) put('clay', x, 30 - 5 * k, on ? 1 + w * 0.1 + k * 0.12 : 1, on ? 1 - w * 0.1 - k * 0.12 : 1); else { const s = (k - 0.8) / 0.2, hop = p >= 1 && !reduceMotion ? Math.abs(Math.sin(t / 260 + x)) * 0.08 : 0; put(fruit, x, 34, 0.75 + 0.25 * s - hop, 0.6 + 0.4 * s + hop); } };
  make(Math.min(1, p / 0.5), 150, 'banana', p < 0.5); make(Math.max(0, (p - 0.5) / 0.5), 206, 'orange', p >= 0.5);
  person(g, 'minh', 60, 179, 84, t); person(g, 'nam', 266, 179, 84, t, -1);
}
function artCards() {}
''')
ART['bai-44']=dict(assets=[('schoolYardBg','yard','Sân trường','Ảnh ngang 16:9')],spr=['lan','nam'],bg=['schoolYardBg','schoolYardBg','schoolYardBg','schoolYardBg'],js=PAIR+'''
const mic = (g, x, y) => { g.fillStyle = '#222'; g.fillRect(x, y, 2.5, 9); g.fillStyle = '#c8c8d0'; g.beginPath(); g.arc(x + 1.2, y - 1, 3.2, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 0.8; g.stroke(); };
function trio(g, t, by, h) {
  if (okImg(SPR.reporter)) { person(g, 'reporter', 120, by, h, t); person(g, 'writer', 80, by, h * 0.99, t); } else { person(g, 'nam', 74, by, h, t); person(g, 'lan', 126, by, h * 0.97, t, -1); mic(g, 74 + h * 0.24, by - h * 0.74); }
  if (okImg(SPR.hung)) person(g, 'hung', 238, by, h * 1.14, t, -1);
}
function artTitle(g, I, t) { softClouds(g, t, [12, 26], 0.25); trio(g, t, 163, 78); }
function artAsk(g, I, t) { trio(g, t, 163, 84); }
/* Cây non lớn dần trên luống đất; rác biến mất trước */
const TREE = (() => {   // cây pixel 32×42, vẽ sẵn một lần
  const c = document.createElement('canvas'); c.width = 32; c.height = 42; const g = c.getContext('2d'), put = (x, y, k) => { g.fillStyle = k; g.fillRect(x, y, 1, 1); };
  for (let y = 24; y < 42; y++) { const w = y > 39 ? 4 : y > 37 ? 3 : 2; for (let x = 16 - w; x < 16 + w; x++) put(x, y, x === 16 - w ? '#8a5a30' : x > 16 ? '#4e2f16' : '#6a4220'); }
  [[12, 27], [11, 26], [10, 25], [20, 26], [21, 25], [22, 24]].forEach(([x, y]) => { put(x, y, '#5a371a'); put(x, y + 1, '#4e2f16'); });
  const B = [[16, 9, 8.5], [8, 15, 7], [24, 15, 7], [16, 17, 9], [11, 22, 6], [21, 22, 6]];
  for (let y = 0; y < 31; y++) for (let x = 0; x < 32; x++) {
    let v = -9, L = 0; B.forEach(([a, b, r]) => { const d = r + (hash(x * 3 + a, y * 5) - 0.5) * 2.2 - Math.hypot(x - a, y - b); if (d > v) { v = d; L = ((a - x) + (b - y) * 1.5) / r; } });
    if (v < 0) continue; const n = L + (hash(x >> 1, y >> 1) - 0.5) * 1.2; put(x, y, v < 0.9 ? '#1f4a22' : n > 1.1 ? '#a9cf5c' : n > 0.35 ? '#74ae44' : n > -0.5 ? '#4b8a36' : '#2f6a2e');
  }
  return c;
})();
function tree(g, x, by, s, t) { if (s <= 0) return; const sw = reduceMotion ? 0 : Math.sin(t / 700 + x) * 0.012; shadow(g, x, by, 12 * s); g.save(); g.translate(x, by); g.rotate(sw); g.drawImage(TREE, -17 * s, -45 * s, 34 * s, 45 * s); g.restore(); }
const TREES = [25, 76, 129, 190, 244, 296], LITTER = [[60, 142], [112, 154], [160, 139], [214, 153], [262, 143]];
function artHold(g, I, t, p, moving) {
  LITTER.forEach(([x, y], k) => { const a = 1 - Math.max(0, Math.min(1, p / 0.3 * 5 - k)); if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y - (1 - a) * 18); g.rotate(k); g.fillStyle = '#20202a'; g.fillRect(-5, -4, 10, 8); g.fillStyle = k % 2 ? '#e8e8f0' : '#58b0e0'; g.fillRect(-4, -3, 8, 6); g.fillStyle = k % 2 ? '#a8a8b8' : '#d83a3a'; g.fillRect(-4, -1, 8, 2); g.restore(); });
  const q = Math.max(0, (p - 0.3) / 0.7) * 6, x = p < 0.3 ? 46 + p / 0.3 * 216 : 262 - Math.min(1, q / 6) * 214;
  if (p < 1) { shadow(g, x, 161, 11); walkerSprite(g, SPR.nam, x, 161, 58, t, moving, 0, p < 0.3 ? 1 : 1); } else { person(g, 'nam', 144, 161, 58, t); person(g, 'lan', 176, 161, 56, t); }
  TREES.forEach((x, k) => tree(g, x, 172, Math.max(0, Math.min(1, q - (5 - k))), t));
}
function artCards() {}
''')
ART['bai-45']=dict(assets=[('londonBg','landmarks','Big Ben và Toà nhà Quốc hội','Ảnh ngang 16:9'),('thamesBg','thames','Sông Thames','Ảnh ngang 16:9')],spr=['lan','nam'],bg=['londonBg','thamesBg','londonBg','londonBg'],js=PAIR+'''
const LAMPS = [[83, 61], [48, 119], [95, 127], [201, 118], [210, 103], [254, 66], [267, 99], [224, 100]];
const lamps = (g, t) => { if (!reduceMotion) LAMPS.forEach(([x, y], k) => glow(g, x, y, 6 + 3 * Math.sin((t / 900 + k * 0.37) * 6.28), '255,230,140', 0.3)); };
function artTitle(g, I, t) { lamps(g, t); person(g, 'nam', 128, 176, 60, t); person(g, 'lan', 190, 176, 58, t); }
function artAsk(g, I, t) { lamps(g, t); person(g, 'nam', 36, 178, 78, t); person(g, 'lan', 78, 178, 74, t, -1); }
/* Thuyền đua 4 người: thân dài, mái chèo quạt theo nhịp (dùng khi chưa có ảnh) */
function rowBoat(g, x, y, t, moving) {
  const f = moving && !reduceMotion ? t / 260 : 0.6, a = Math.sin(f) * 0.55, lean = Math.sin(f) * 2.4;
  g.fillStyle = 'rgba(10,40,70,.35)'; g.fillRect(x - 60, y + 3, 120, 3);
  [-36, -12, 12, 36].forEach((dx, k) => {
    const px = x + dx;
    g.fillStyle = '#f2c9a4'; g.fillRect(px - 3 + lean, y - 23, 6, 6); g.fillStyle = k % 2 ? '#3a2412' : '#c98a3a'; g.fillRect(px - 3.5 + lean, y - 25, 7, 3.4);
    g.fillStyle = '#ffffff'; g.fillRect(px - 4 + lean * 0.6, y - 17, 8, 7); g.fillStyle = '#e87aa8'; g.fillRect(px - 4 + lean * 0.4, y - 14, 8, 2.4); g.fillStyle = '#1d2a55'; g.fillRect(px - 4, y - 10, 9, 5);
    g.strokeStyle = '#f2c9a4'; g.lineWidth = 2; g.beginPath(); g.moveTo(px + lean * 0.6, y - 15); g.lineTo(px + 6 + a * 6, y - 11); g.stroke();
    g.strokeStyle = '#7a4a1e'; g.lineWidth = 1.6; const ox = px + 6 + a * 6, ex = px - a * 26; g.beginPath(); g.moveTo(ox, y - 12); g.lineTo(ex, y + 9); g.stroke(); g.fillStyle = '#e83a5a'; g.fillRect(ex - 2.5, y + 6, 5, 6);
  });
  g.fillStyle = '#8a4a1e'; g.beginPath(); g.moveTo(x - 66, y - 6); g.lineTo(x + 70, y - 6); g.quadraticCurveTo(x + 58, y + 4, x + 40, y + 4); g.lineTo(x - 48, y + 4); g.quadraticCurveTo(x - 62, y + 3, x - 66, y - 6); g.fill();
  g.fillStyle = '#d89048'; g.fillRect(x - 64, y - 6, 132, 2.4);
}
function artHold(g, I, t, p, moving) {
  softClouds(g, t, [14, 30], 0.3);
  if (!reduceMotion) for (let k = 0; k < 26; k++) { const y = 126 + (k * 37 % 48), x = ((k * 71 + t / 40 * (0.4 + (y - 120) / 60)) % 340) - 10; g.fillStyle = `rgba(255,255,255,${0.14 + 0.12 * Math.sin(t / 300 + k)})`; g.fillRect(x, y, 9 + k % 7, 1); }
  const x = 44 + p * 178, y = 146 + (reduceMotion ? 0 : Math.sin(t / 420) * 0.9);
  g.fillStyle = '#fff'; g.fillRect(296, 108, 2, 44); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#fff'; g.fillRect(298 + i * 4, 108 + j * 4, 4, 4); }   // cờ đích
  if (moving && !reduceMotion) for (let k = 0; k < 8; k++) { g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x - 78 - k * 6 - (t / 30) % 6, y + 1 + (k % 3) * 2, 5, 1.2); }
  if (okImg(SPR.rowers)) { const b = moving && !reduceMotion ? Math.sin(t / 260) : 0; sprite(g, SPR.rowers, x + b * 2, y + 13, 36, 1, b * 0.012); } else rowBoat(g, x, y, t, moving);
}
function artCards(g, I, t) { lamps(g, t); }
''')
