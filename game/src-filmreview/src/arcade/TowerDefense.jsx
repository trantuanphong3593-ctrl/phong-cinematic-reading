/* 🏰 THỦ THÀNH 16-BIT — đường ngoằn ngoèo, 6 ô thủ (+4 ô khóa), 6 loại tháp, 10 wave; trả lời câu hỏi để kiếm vàng.
   - Chạm vào tháp đã xây để CHỌN: nâng cấp (tối đa Lv3) hoặc 🗑️ hủy tháp (hoàn 50% vàng đã bỏ ra).
   - Ô khóa 🔒: mở bằng 🪙 xu chung, hoặc tự mở khi lên CẤP TRẢ LỜI (mỗi 5 câu đúng lên 1 cấp).
   - Quái: slime, dơi, goblin, orc, bộ xương (sống lại 1 lần), bóng ma (lúc ẩn lúc hiện), nhện (chết đẻ nhện con), golem đá (giáp dày).
   - Boss: wave 5 VUA ORC, wave 10 RỒNG LỬA — có khiên, phải đúng 3 câu liên tiếp mới phá được. */
import { veNen } from '../nen.js';   // nền vẽ sẵn 1/1/2027
import { React, FXL, FX, blit, Juice, runReset, wrongQ, noteMiss, skinDraw, canvasSpot, useRef, useState, useEffect, CW, rnd, SPR, cell, pixText, useLoop, toCanvas, burst, drawParts, Frame, QBox, GameOver, GOLD, DARK, getHi, saveHi, byLv, drawNpc, NPC } from './common.jsx';

const PATH = [[-10, 38], [80, 38], [80, 118], [168, 118], [168, 46], [250, 46], [250, 112], [292, 112]];
const SLOTS = [[40, 70], [120, 88], [122, 150], [205, 84], [210, 18], [212, 148], /* ô khóa */ [124, 52], [40, 152], [282, 80], [292, 30]];
const BASE_SLOTS = 6, SLOT_XU = 100, LV_EVERY = 5, NW = 10;
const TOWERS = [
  { id: 'arrow', name: 'Tháp Cung', icon: '🏹', cost: 50, range: 56, rate: 520, dmg: 7, cell: 0, note: 'bắn nhanh' },
  { id: 'ice', name: 'Tháp Băng', icon: '❄️', cost: 80, range: 50, rate: 1000, dmg: 3, cell: 1, note: 'làm chậm' },
  { id: 'fire', name: 'Tháp Lửa', icon: '🔥', cost: 100, range: 46, rate: 750, dmg: 3, img: ['towers2', 3, 0], spr: 'tFire', note: 'thiêu cháy 3 giây' },
  { id: 'cannon', name: 'Đại Bác', icon: '💣', cost: 120, range: 62, rate: 1600, dmg: 20, cell: 2, note: 'nổ diện rộng' },
  { id: 'bolt', name: 'Tháp Sét', icon: '⚡', cost: 140, range: 58, rate: 1250, dmg: 9, img: ['towers2', 3, 1], spr: 'tBolt', note: 'giật 3 quái, xuyên giáp' },
  { id: 'magic', name: 'Tháp Phép', icon: '🔮', cost: 160, range: 82, rate: 1450, dmg: 26, img: ['towers2', 3, 2], spr: 'tMagic', note: 'tầm xa, bắn trúng bóng ma, xuyên giáp' }
];
const UP = [null, { k: 1, r: 0 }, { k: 1.5, r: 8 }, { k: 2.2, r: 14 }];   // hệ số sát thương & tầm theo cấp tháp
const upCost = t => Math.round(t.cost * (t.lv === 1 ? 0.75 : 1));
const SEG = PATH.slice(1).map((p, i) => { const a = PATH[i], dx = p[0] - a[0], dy = p[1] - a[1]; return { a, dx, dy, len: Math.hypot(dx, dy) }; });
const TOTAL = SEG.reduce((s, x) => s + x.len, 0);
const at = d => { for (const s of SEG) { if (d <= s.len) return [s.a[0] + s.dx * d / s.len, s.a[1] + s.dy * d / s.len]; d -= s.len; } return PATH[PATH.length - 1]; };
const WAVES = Array.from({ length: NW }, (_, k) => { const n = k + 1; return { count: 5 + n * 2, hp: 14 + n * 11, speed: 16 + n * 2, gap: Math.max(560, 1250 - n * 70), boss: n === 5 ? 'orc' : n === NW ? 'dragon' : null }; });
/* Mức độ: vàng ban đầu, máu quái ×, tốc độ ×, sát thương vào thành × */
const DIFF = [{ gold: 160, hp: 0.7, sp: 0.85, dmg: 0.7 }, { gold: 100, hp: 1, sp: 1, dmg: 1 }, { gold: 80, hp: 1.35, sp: 1.12, dmg: 1.2 }, { gold: 60, hp: 1.75, sp: 1.25, dmg: 1.5 }];
/* Quái: img = ô trong ảnh Canva cũ; spr = sprite pixel vẽ bằng mã bên dưới. from = wave bắt đầu xuất hiện */
const KINDS = {
  slime: { hp: 1, sp: 1, h: 13, img: ['td', 5, 3], from: 1, w: 3 },
  bat: { hp: 0.5, sp: 1.8, h: 12, fly: true, img: ['extra', 5, 0], from: 2, w: 2 },
  goblin: { hp: 0.6, sp: 1.55, h: 17, img: ['mobs2', 4, 0], spr: 'goblin', from: 2, w: 2 },
  orc: { hp: 2.6, sp: 0.6, h: 17, img: ['extra', 5, 1], from: 3, w: 1 },
  skel: { hp: 1.1, sp: 1, h: 17, img: ['mobs2', 4, 1], spr: 'skel', from: 4, w: 2, revive: true },
  ghost: { hp: 0.9, sp: 1.15, h: 17, img: ['mobs2', 4, 2], spr: 'ghost', fly: true, phase: true, from: 6, w: 2 },
  spider: { hp: 1.2, sp: 1.1, h: 15, img: ['mobs2', 4, 3], spr: 'spider', from: 7, w: 2, split: true },
  golem: { hp: 4, sp: 0.45, h: 23, img: ['boss2', 2, 0], spr: 'golem', armor: 0.5, from: 8, w: 1 },
  mini: { hp: 0.3, sp: 1.9, h: 9, img: ['mobs2', 4, 3], spr: 'spider' },
  dragon: { hp: 1, sp: 0.5, h: 42, img: ['boss2', 2, 1], spr: 'dragon', fly: true }
};
const INTRO = { 2: 'Dơi bay và Goblin chạy rất nhanh!', 3: 'Orc giáp rất trâu, dùng Đại Bác!', 4: 'Bộ xương sống lại 1 lần đấy!', 5: 'Vua Orc tới! Chuẩn bị phá khiên!', 6: 'Bóng ma lúc ẩn lúc hiện — Tháp Phép bắn trúng cả khi ẩn!', 7: 'Nhện chết sẽ đẻ ra nhện con!', 8: 'Golem đá giáp dày — dùng Sét hoặc Phép!', 9: 'Sắp tới trùm cuối, xây thêm tháp!', 10: 'RỒNG LỬA — trùm cuối! Giữ vững thành!' };

/* ---- Sprite pixel tự vẽ (quái mới + 3 tháp mới) ---- */
const MAPS = {
  goblin: [{ g: '#6abe30', d: '#3f7a1d', k: '#111', e: '#ff3030', r: '#8b4513', y: '#c0c0c0', w: '#fff' }, ['g..gggggg..g', 'gggggggggggg', '.ggekggekgg.', '.gggggggggg.', '..gg.ww.gg..', '...gggggg...', '..rrrrrrrr.y', '.grrrrrrrrgy', '.g.rrrrrr..y', '...rr..rr...', '...dd..dd...', '..ddd..ddd..']],
  skel: [{ w: '#ececec', s: '#a8a8a8', k: '#111' }, ['...wwwwww...', '..wwwwwwww..', '..wkkwwkkw..', '..wwwwwwww..', '...wkwkww...', '....wwww....', '..s.wwww.s..', '.s..wkkw..s.', '....wwww....', '....w..w....', '....w..w....', '...ww..ww...']],
  ghost: [{ w: '#e0f2fe', b: '#7dd3fc', k: '#1e3a8a' }, ['....wwww....', '..wwwwwwww..', '.wwwwwwwwww.', '.wwkkwwkkww.', '.wwkkwwkkww.', 'wwwwwwwwwwww', 'wwwwwkkwwwww', 'wwwwwwwwwwww', 'wwwwwwwwwwww', 'bwwbwwwbwwwb', '.b..bw..bw..', '............']],
  spider: [{ k: '#2b2b3a', p: '#7c3aed', r: '#ff3030' }, ['............', 'k..........k', '.k..kkkk..k.', '..kkkkkkkk..', 'kkkkrkkrkkkk', '..kkkkkkkk..', '.kkppkkppkk.', 'k.kkkkkkkk.k', '..k.kkkk.k..', '.k........k.', 'k..........k', '............']],
  golem: [{ s: '#8a8a8a', d: '#5a5a5a', l: '#b5b5b5', c: '#ff9d00', m: '#4caf50' }, ['...llllll...', '..lsssssssl.', '..sscsscsss.', '..ssssssss..', 'llsddddddsll', 'lsssssssssss', 'ssmsssssmsss', 'ss.ssssss.ss', 'dd.ssssss.dd', '...ss..ss...', '..dss..ssd..', '..ddd..ddd..']],
  dragon: [{ r: '#d62828', o: '#f77f00', y: '#fcbf49', k: '#111', w: '#fff' }, ['..r..........r..', '.rr..........rr.', 'rrr...rrrr...rrr', 'rrrr.rrrrrr.rrrr', 'rrrrrrwkrrwkrrrr', '.rrrrrrrrrrrrrr.', '..rrrryyyyrrrr..', '...rryyyyyyrr...', '..ooryyyyyyroo..', '.oo.ryyyyyyr.oo.', '....rryyyyrr....', '....rr.rr.rr....', '...rr..rr..rr...', '..yy...yy...yy..']],
  tBolt: [{ s: '#9ca3af', d: '#4b5563', y: '#facc15', p: '#6366f1', w: '#e0e7ff' }, ['.....yy.....', '....yyy.....', '...yyyyyy...', '.....yyy....', '.....yy.....', '..pppppppp..', '..pwpppppp..', '...pppppp...', '...dssssd...', '...sssdss...', '...ssdsss...', '...sssssd...', '..dssssssd..', '..ssdsssss..', '.dddddddddd.']],
  tFire: [{ o: '#f77f00', y: '#ffd166', k: '#333', r: '#a63d2a', d: '#6b2418' }, ['.....o......', '....oyo.o...', '...oyyyoo...', '..ooyyyyoo..', '..kkkkkkkk..', '...kkkkkk...', '...rrrrrr...', '...rrrdrr...', '...drrrrr...', '...rrrrdr...', '...rdrrrr...', '..rrrrrrrr..', '..rrdrrrrr..', '..rrrrrdrr..', '.dddddddddd.']],
  tMagic: [{ w: '#fff', c: '#22d3ee', p: '#7c3aed', s: '#d1d5db', k: '#1e1b4b', d: '#6b7280' }, ['.....ww.....', '....wccw....', '....wccw....', '.....ww.....', '.....pp.....', '....pppp....', '...pppppp...', '..pppppppp..', '...ssssss...', '...skkkss...', '...skkkss...', '...ssssss...', '..ssssdsss..', '..sdssssss..', '.dddddddddd.']]
};
const PIX = {};
if (typeof document !== 'undefined') Object.keys(MAPS).forEach(k => {
  const [pal, rows] = MAPS[k], w = rows[0].length, h = rows.length, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } })); PIX[k] = c;
});
/* Vẽ sprite pixel: tâm dưới (cx, by), cao h */
function pix(g, k, cx, by, h, opt = {}) {
  const c = PIX[k]; if (!c) return false; const w = c.width * h / c.height;
  g.save(); g.imageSmoothingEnabled = false; if (opt.alpha != null) g.globalAlpha = opt.alpha; g.translate(cx, by); if (opt.flipX) g.scale(-1, 1);
  g.drawImage(c, -w / 2, -h, w, h); g.restore(); return true;
}

export default function TowerDefense({ lessonId, nextQ, sfx, onBack, level = 0, hiId = 'td' }) {
  const D = byLv(level, DIFF);
  const cvRef = useRef(null);
  const fresh = () => ({ npc: '', npcT: 0, gold: D.gold, castle: 100, wave: 0, spawning: 0, nextSpawn: 0, mobs: [], towers: Array(SLOTS.length).fill(null), open: SLOTS.map((_, k) => k < BASE_SLOTS),
    shots: [], bolts: [], parts: [], kills: 0, over: false, win: false, combo: 0, waveOn: false, shake: 0, msg: '', msgT: 0, right: 0, alv: 1 });
  const G = useRef(fresh());
  if (typeof window !== 'undefined' && /[?&]test\b/.test(location.search)) window.__test = G;   // chỉ dùng khi kiểm thử tự động
  const [hud, setHud] = useState({ gold: D.gold, castle: 100, wave: 0, waveOn: false, over: false, win: false, score: 0, best: false, alv: 1, right: 0 });
  const [sel, setSel] = useState('arrow'), [pickSlot, setPickSlot] = useState(-1), [, force] = useState(0);
  const [q, setQ] = useState(null), [picked, setPicked] = useState(-1);
  const [hi, setHi] = useState(() => getHi(lessonId, hiId));
  const sync = () => { const s = G.current; setHud(h => ({ ...h, gold: s.gold, castle: s.castle, wave: s.wave, waveOn: s.waveOn, over: s.over, win: s.win, alv: s.alv, right: s.right, score: s.kills * 10 + s.castle * 5 + (s.win ? 500 : 0) })); };
  const say = m => { G.current.msg = m; G.current.msgT = Juice.now(); };
  const talk = t => { G.current.npc = t; G.current.npcT = Juice.now(); };   // hiệp sĩ chỉ huy nói
  useEffect(() => { talk('Hiệp sĩ: Trả lời đúng để kiếm vàng, xây tháp rồi bấm ▶ WAVE nhé!'); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const end = win => {
    const s = G.current; if (s.over) return; s.over = true; s.win = win; sfx(win ? 'win' : 'lose');
    const score = s.kills * 10 + s.castle * 5 + (win ? 500 : 0), best = saveHi(lessonId, hiId, score); if (best) setHi(score);
    setHud(h => ({ ...h, over: true, win, score, best })); setQ(null); setPickSlot(-1);
  };
  const startWave = () => { const s = G.current; if (s.waveOn || s.over || s.wave >= NW) return; s.wave++; s.waveOn = true; s.spawning = WAVES[s.wave - 1].count; s.nextSpawn = Juice.now() + 400; sfx('wave'); say(`WAVE ${s.wave}/${NW}!`); talk(INTRO[s.wave] || `Wave ${s.wave}! Giữ vững thành!`); sync(); };
  const earn = () => { if (G.current.over) return; sfx('click'); setPickSlot(-1); setPicked(-1); setQ(nextQ()); };
  /* Mở ô khóa kế tiếp (khi lên cấp trả lời) */
  const unlockNext = why => { const s = G.current, k = s.open.findIndex(o => !o); if (k < 0) return false; s.open[k] = true; burst(s.parts, SLOTS[k][0], SLOTS[k][1], 18, ['#ffd166', '#fff']); say(`🔓 ${why}: MỞ Ô THỦ MỚI!`); return true; };
  const pick = i => {
    const s = G.current; if (!q || picked >= 0) return; setPicked(i);
    if (i === q.good) { s.combo++; const mm = Juice.correct({ points: 50 + (s.combo >= 2 ? 20 : 0) }), g = (50 + (s.combo >= 2 ? 20 : 0)) * mm; s.gold += g; sfx('coin'); say(`+${g} VÀNG${s.combo >= 2 ? ' · COMBO!' : ''}`); talk(s.combo >= 3 ? 'Xuất sắc! Chuỗi đúng liên tiếp!' : 'Tốt lắm! Kho vàng đầy thêm.');
      s.right++; if (s.right % LV_EVERY === 0) { s.alv++; sfx('build'); const opened = unlockNext(`LÊN CẤP ${s.alv}`); if (!opened) { s.gold += 50; say(`⭐ LÊN CẤP ${s.alv}! +50 VÀNG`); } Juice.float(`⭐ CẤP TRẢ LỜI ${s.alv}!`, null, '#ffd166', 32); talk(opened ? 'Lên cấp! Một ô thủ mới đã mở!' : 'Lên cấp! Thưởng thêm vàng!'); }
      const b = s.mobs.find(m => m.boss && m.shield > 0); if (b) { b.shield--; const [bx, by] = at(b.d); burst(s.parts, bx, by - 14, 18, ['#7dd3fc', '#fff', '#a78bfa'], 2); sfx('ice'); if (b.shield) { say(`🛡️ KHIÊN BOSS -1 · còn ${b.shield}`); } else { say('💥 KHIÊN BOSS ĐÃ VỠ!'); FXL.add(FX.CRIT, { x: bx, y: by - 14 }); talk('Khiên vỡ rồi! Các tháp, bắn hết sức!'); Juice.boom(true); sfx('boom'); Juice.float('💥 KHIÊN VỠ!', canvasSpot(cvRef.current, bx, by - 20), '#7dd3fc', 36); } } }
    else if (!wrongQ(q)) { sfx('click'); say('🛡️ KHIÊN CHẶN! Giữ COMBO'); }
    else { s.combo = 0; sfx('wrong'); const b = s.mobs.find(m => m.boss && m.shield > 0 && m.shield < m.shMax); if (b) { b.shield = b.shMax; say('SAI! KHIÊN BOSS HỒI ĐẦY'); talk('Ối, khiên hồi lại rồi! Đúng liên tiếp nhé!'); } else { say('SAI RỒI! 0 VÀNG'); talk('Chưa đúng rồi, đọc lại bài nhé!'); } }
    sync(); setTimeout(() => { setQ(null); setPicked(-1); }, i === q.good ? 500 : 1300);
  };
  const tap = e => {
    const s = G.current; if (s.over) return; const p = toCanvas(cvRef.current, e);
    const k = SLOTS.findIndex(([x, y]) => Math.hypot(p.x - x, p.y - y) < 16); if (k < 0) { setPickSlot(-1); return; }
    if (!s.open[k] || s.towers[k]) { sfx('click'); setPickSlot(k); return; }   // chọn ô khóa / tháp đã xây
    setPickSlot(-1);
    const T = TOWERS.find(t => t.id === sel); if (s.gold < T.cost) { sfx('wrong'); say(`Cần ${T.cost} vàng — bấm ⚡ KIẾM VÀNG`); return; }
    s.gold -= T.cost; FXL.add(FX.BURST, { x: SLOTS[k][0], y: SLOTS[k][1] + 4 }); s.towers[k] = { ...T, x: SLOTS[k][0], y: SLOTS[k][1], cd: 0, lv: 1, spent: T.cost }; sfx('build'); burst(s.parts, SLOTS[k][0], SLOTS[k][1] - 6, 12, ['#ddd', '#a8703a']); sync();
  };
  const upgrade = k => { const s = G.current, t = s.towers[k]; if (!t || t.lv >= 3) return; const c = upCost(t); if (s.gold < c) { sfx('wrong'); say(`Cần ${c} vàng để nâng cấp`); return; }
    s.gold -= c; t.spent += c; t.lv++; sfx('build'); burst(s.parts, t.x, t.y - 16, 16, ['#ffd166', '#fff', '#7df9ff']); say(`⬆️ ${t.name.toUpperCase()} LV${t.lv}!`); sync(); force(x => x + 1); };
  const sell = k => { const s = G.current, t = s.towers[k]; if (!t) return; const back = Math.floor(t.spent / 2); s.gold += back; s.towers[k] = null; sfx('boom'); burst(s.parts, t.x, t.y - 8, 18, ['#a8703a', '#ddd', '#888']); say(`🗑️ ĐÃ HỦY THÁP · +${back} VÀNG`); setPickSlot(-1); sync(); };
  const buySlot = k => { const s = G.current; if (s.open[k] || Juice.get().coins < SLOT_XU) return; Juice.addCoins(-SLOT_XU); s.open[k] = true; sfx('coin'); burst(s.parts, SLOTS[k][0], SLOTS[k][1], 18, ['#ffd166', '#fff']); say('🔓 ĐÃ MỞ Ô THỦ BẰNG XU!'); setPickSlot(-1); sync(); };
  const again = () => { runReset(); G.current = fresh(); setQ(null); setPicked(-1); setPickSlot(-1); sync(); setHud(h => ({ ...h, over: false, win: false, best: false })); };
  useEffect(() => { sync(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const hit = (m, dmg, kind, now) => {
    if (m.shield > 0) return false;
    if (KINDS[m.kind].armor && kind !== 'magic' && kind !== 'bolt') dmg *= KINDS[m.kind].armor;
    m.hp -= dmg; m.hitT = now; return true;
  };
  const faded = (m, now) => KINDS[m.kind].phase && Math.floor((now + m.ph) / 1400) % 2 === 1;

  useLoop(cvRef, (g, now, dt) => {
    const s = G.current;
    // nền cỏ + đường đất
    const coNen = veNen(g, 'thuthanh', 0, 0, CW, 180); if (!coNen) {
    g.fillStyle = '#4a9a3a'; g.fillRect(0, 0, CW, 180);
    for (let i = 0; i < 70; i++) { g.fillStyle = i % 2 ? '#5aae46' : '#3e8a32'; g.fillRect((i * 47) % CW, (i * 31) % 180, 2, 2); }
    g.strokeStyle = '#b08a58'; g.lineWidth = 16; g.lineJoin = 'round'; g.beginPath(); PATH.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    g.strokeStyle = '#c8a26a'; g.lineWidth = 10; g.stroke(); }
    cell(g, SPR.td, 5, 4, 300, 132, 40) || (g.fillStyle = '#888', g.fillRect(286, 96, 28, 36));
    // ô thủ: trống (viền vàng nhấp nháy) / khóa (ổ khóa)
    SLOTS.forEach(([x, y], k) => {
      if (s.towers[k]) return;
      if (!s.open[k]) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x - 11, y - 5, 22, 10); g.fillStyle = '#ffd166'; g.fillRect(x - 3, y - 4, 6, 5); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x - 2, y - 3, 4, 2); g.strokeStyle = '#ffd166'; g.lineWidth = 1; g.beginPath(); g.arc(x, y - 4, 2.5, Math.PI, 0); g.stroke(); return; }
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 11, y - 5, 22, 10); g.strokeStyle = `rgba(255,236,150,${0.5 + 0.3 * Math.sin(now / 300 + k)})`; g.lineWidth = 1; g.strokeRect(x - 11.5, y - 5.5, 23, 11);
    });
    if (pickSlot >= 0) { const [x, y] = SLOTS[pickSlot], t = s.towers[pickSlot]; g.strokeStyle = '#7df9ff'; g.lineWidth = 1.5; g.strokeRect(x - 13, y - 7, 26, 14);
      if (t) { g.fillStyle = 'rgba(125,249,255,.12)'; g.beginPath(); g.arc(t.x, t.y, t.range + UP[t.lv].r, 0, 7); g.fill(); g.strokeStyle = 'rgba(125,249,255,.6)'; g.stroke(); } }
    // sinh quái
    if (s.waveOn && s.spawning > 0 && now >= s.nextSpawn && !s.over) {
      const W = WAVES[s.wave - 1], boss = W.boss && s.spawning === 1;
      let kind = boss ? W.boss : null;
      if (!kind) { const pool = Object.keys(KINDS).filter(k => KINDS[k].from && KINDS[k].from <= s.wave), tot = pool.reduce((a, k) => a + KINDS[k].w, 0); let r = Math.random() * tot; kind = pool.find(k => (r -= KINDS[k].w) < 0) || 'slime'; }
      const K = KINDS[kind], hp = W.hp * K.hp * D.hp * (boss ? (kind === 'dragon' ? 9 : 4) : 1), sh = boss ? (kind === 'dragon' ? 4 : 3) : 0;
      s.mobs.push({ kind, d: 0, hp, max: hp, sp: W.speed * K.sp * D.sp * (boss ? 0.6 : 1), slowT: 0, burnT: 0, boss: !!boss, hitT: 0, shield: sh, shMax: sh, ph: rnd(0, 1400) });
      if (boss) { sfx('wave'); const nm = kind === 'dragon' ? 'RỒNG LỬA' : 'VUA ORC'; say(`👑 ${nm} XUẤT HIỆN!`); talk(`${nm} có KHIÊN ${sh} lớp! Bấm ⚡ và trả lời đúng liên tiếp để phá khiên!`); Juice.boom(true); }
      s.spawning--; s.nextSpawn = now + W.gap;
    }
    // quái di chuyển + cháy
    s.mobs.forEach(m => { const slow = now < m.slowT ? 0.5 : 1; m.d += m.sp * slow * dt / 1000; if (now < m.burnT && !(m.shield > 0)) { m.hp -= m.burnD * dt / 1000; if (Math.random() < 0.15) { const [x, y] = at(m.d); burst(s.parts, x + rnd(-3, 3), y - 6, 1, ['#ff7a1a', '#ffd166'], 0.4); } } });
    for (let i = s.mobs.length - 1; i >= 0; i--) {
      const m = s.mobs[i];
      if (m.d >= TOTAL) { FXL.add(FX.THUD, { x: 296, y: 128 }); s.mobs.splice(i, 1); s.castle = Math.max(0, s.castle - Math.round((m.boss ? 30 : m.kind === 'orc' || m.kind === 'golem' ? 15 : m.kind === 'mini' ? 4 : 10) * D.dmg)); s.shake = now; sfx('hurt'); if (now - s.npcT > 2600) talk('Thành bị tấn công! Xây thêm tháp!'); burst(s.parts, 296, 110, 14, ['#ff4d4d', '#ddd']); sync(); if (s.castle <= 0) end(false); continue; }
      if (m.hp <= 0) {
        const [x, y] = at(m.d), K = KINDS[m.kind];
        if (K.revive && !m.revived) { m.revived = true; m.hp = m.max * 0.5; burst(s.parts, x, y - 6, 12, ['#ececec', '#a8a8a8']); if (now - s.msgT > 1400) say('💀 BỘ XƯƠNG SỐNG LẠI!'); continue; }
        FXL.add(m.boss ? FX.PLASMA : FX.POOF, { x, y: y + (m.boss ? 10 : 2) }); if (m.boss) FXL.add(FX.COINS, { x, y: y + 2 }); s.mobs.splice(i, 1); s.kills++; s.gold += m.boss ? (m.kind === 'dragon' ? 120 : 40) : m.kind === 'golem' ? 12 : m.kind === 'mini' ? 2 : 5;
        burst(s.parts, x, y - 6, m.boss ? 40 : 14, m.kind === 'dragon' ? ['#d62828', '#f77f00', '#fcbf49', '#fff'] : ['#7ee05a', '#d8ff9a', '#fff'], m.boss ? 2.5 : 1.6);
        if (K.split) for (const dd of [-5, 5]) s.mobs.push({ kind: 'mini', d: Math.max(0, m.d + dd), hp: m.max * 0.25, max: m.max * 0.25, sp: m.sp * 1.6, slowT: 0, burnT: 0, boss: false, hitT: 0, shield: 0, shMax: 0, ph: 0 });
        if (m.boss) { Juice.boom(true); Juice.float(m.kind === 'dragon' ? '🐉 HẠ RỒNG LỬA!' : '👑 HẠ VUA ORC!', canvasSpot(cvRef.current, x, y - 20), '#ffd166', 38); sfx('boom'); }
        sync();
      }
    }
    if (s.waveOn && s.spawning === 0 && !s.mobs.length && !s.over) { s.waveOn = false; sfx('coin'); s.gold += 30; say(s.wave >= NW ? 'THÀNH AN TOÀN!' : `QUA WAVE ${s.wave}! +30 VÀNG`); talk(s.wave >= NW ? 'Chiến thắng! Thành đã an toàn!' : 'Hay lắm! Chuẩn bị wave tiếp theo.'); sync(); if (s.wave >= NW) end(true); }
    // tháp bắn
    s.towers.forEach(t => {
      if (!t) return; t.cd -= dt; if (t.cd > 0) return;
      const R = t.range + UP[t.lv].r, dm = t.dmg * UP[t.lv].k;
      let best = null; s.mobs.forEach(m => { if (faded(m, now) && t.id !== 'magic') return; const [x, y] = at(m.d); if (Math.hypot(x - t.x, y - t.y) <= R && (!best || m.d > best.d)) best = m; });
      if (!best) return; t.cd = t.rate; const [x, y] = at(best.d);
      if (t.id === 'bolt') {   // sét: đánh ngay quái đầu + 2 quái gần nó
        const [bx, by] = [x, y - 6], chain = [best, ...s.mobs.filter(m => m !== best && !faded(m, now)).map(m => { const [mx, my] = at(m.d); return { m, d: Math.hypot(mx - bx, my - by) }; }).filter(o => o.d < 42).sort((a, b) => a.d - b.d).slice(0, 2).map(o => o.m)];
        let px = t.x, py = t.y - 26; chain.forEach(m => { const [mx, my] = at(m.d);   // tia sét dựng sẵn nối từng quái + tia chạm
          if (!FXL.sprite('chain', { x: px, y: py, angle: Math.atan2(my - 6 - py, mx - px), len: Math.hypot(mx - px, my - 6 - py) }).name) s.bolts.push({ x1: px, y1: py, x2: mx, y2: my - 6, t0: now });
          FXL.sprite('zap', { x: mx, y: my - 4, scale: 0.6 }); px = mx; py = my - 6; hit(m, dm, 'bolt', now); }); sfx('laser'); return;
      }
      s.shots.push({ kind: t.id, x: t.x, y: t.y - 16, tx: x, ty: y - 6, m: best, t0: now, dur: t.id === 'cannon' ? 420 : t.id === 'magic' ? 300 : 220, dmg: dm, lv: t.lv });
      sfx(t.id === 'cannon' ? 'cannon' : t.id === 'ice' ? 'ice' : 'arrow');
    });
    for (let i = s.shots.length - 1; i >= 0; i--) {
      const b = s.shots[i], k = Math.min(1, (now - b.t0) / b.dur), x = b.x + (b.tx - b.x) * k, y = b.y + (b.ty - b.y) * k - (b.kind === 'cannon' ? Math.sin(k * Math.PI) * 18 : 0);
      const ang = Math.atan2(b.ty - b.y, b.tx - b.x), st = (now - b.t0) / 1000;   // đạn dựng sẵn: giáo băng / cầu lửa / plasma
      const drew = b.kind === 'ice' ? blit(g, 'iceLance', x, y, { angle: ang, t: st, scale: 0.75 }) : b.kind === 'fire' ? blit(g, 'fireball', x, y, { angle: ang, t: st, scale: 0.6 }) : b.kind === 'magic' ? blit(g, 'plasmaShot', x, y, { angle: ang, t: st, scale: 0.8 }) : false;
      if (!drew) { g.fillStyle = b.kind === 'ice' ? '#9be7ff' : b.kind === 'cannon' ? '#222' : b.kind === 'fire' ? '#ff7a1a' : b.kind === 'magic' ? '#c084fc' : '#f5deb3';
        const sz = b.kind === 'cannon' || b.kind === 'magic' ? 4 : 3; g.fillRect(x - sz / 2, y - sz / 2, sz, sz); if (b.kind === 'magic') { g.fillStyle = 'rgba(192,132,252,.35)'; g.fillRect(x - 4, y - 4, 8, 8); } }
      if (k >= 1) {
        s.shots.splice(i, 1);
        if (b.kind === 'cannon') { FXL.sprite('boom', { x: b.tx, y: b.ty + 8 }); Juice.hit(b.tx, b.ty); s.mobs.forEach(m => { const [mx, my] = at(m.d); if (Math.hypot(mx - b.tx, my - b.ty) < 24) hit(m, b.dmg, 'cannon', now); }); burst(s.parts, b.tx, b.ty, 20, ['#ffd166', '#ff7a1a', '#555']); sfx('boom'); }
        else if (b.m.shield > 0) { burst(s.parts, b.tx, b.ty, 4, ['#7dd3fc', '#fff'], 0.8); }
        else { hit(b.m, b.dmg, b.kind, now);
          if (b.kind === 'arrow') FXL.sprite('hitSpark', { x: b.tx, y: b.ty, angle: Math.atan2(b.ty - b.y, b.tx - b.x) });
          if (b.kind === 'ice') FXL.sprite('snowBurst', { x: b.tx, y: b.ty + 4, scale: 0.7 });
          if (b.kind === 'fire' && !b.m.burning) { const mm = b.m; mm.burning = true;   // lốc lửa nhỏ bám theo quái đang cháy
            FXL.sprite('burn', { loop: true, follow: () => { if (!s.mobs.includes(mm) || Juice.now() > mm.burnT) { mm.burning = false; return null; } const [mx, my] = at(mm.d); return { x: mx, y: my + 2 }; } }); }
          if (b.kind === 'ice') { b.m.slowT = now + 2000; burst(s.parts, b.tx, b.ty, 6, ['#9be7ff', '#fff'], 0.8); }
          if (b.kind === 'fire') { b.m.burnT = now + 3000; b.m.burnD = 2.5 * UP[b.lv].k; burst(s.parts, b.tx, b.ty, 6, ['#ff7a1a', '#ffd166'], 0.8); }
          if (b.kind === 'magic') burst(s.parts, b.tx, b.ty, 10, ['#c084fc', '#fff', '#22d3ee'], 1.2); }
      }
    }
    // tia sét
    for (let i = s.bolts.length - 1; i >= 0; i--) { const b = s.bolts[i], a = 1 - (now - b.t0) / 180; if (a <= 0) { s.bolts.splice(i, 1); continue; }
      g.strokeStyle = `rgba(250,204,21,${a})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(b.x1, b.y1); for (let j = 1; j < 5; j++) g.lineTo(b.x1 + (b.x2 - b.x1) * j / 5 + rnd(-3, 3), b.y1 + (b.y2 - b.y1) * j / 5 + rnd(-3, 3)); g.lineTo(b.x2, b.y2); g.stroke(); }
    // vẽ tháp + quái (xếp theo y)
    const items = [];
    s.towers.forEach(t => t && items.push({ y: t.y, f: () => {
      skinDraw(g, gg => (t.img ? cell(gg, SPR[t.img[0]], t.img[1], t.img[2], t.x, t.y + 4, 42) || pix(gg, t.spr, t.x, t.y + 4, 30) : cell(gg, SPR.td, 5, t.cell, t.x, t.y + 4, 30)) || (gg.fillStyle = '#777', gg.fillRect(t.x - 7, t.y - 22, 14, 26)), { x: t.x, y: t.y + 4, still: true });
      if (t.lv > 1) pixText(g, '★'.repeat(t.lv - 1), t.x, t.y + 8, 9, '#ffd166');
    } }));
    s.mobs.forEach(m => { const [x, y] = at(m.d); items.push({ y, f: () => {
      const K = KINDS[m.kind], h = m.boss && m.kind === 'orc' ? 32 : K.h, bob = K.fly ? 6 + Math.sin(now / 90 + m.d) * 3 : Math.abs(Math.sin(now / 120 + m.d)) * 1.5;
      const al = faded(m, now) ? 0.3 : now - m.hitT < 80 ? 0.5 : 1, flip = x > 170 && m.kind !== 'slime';
      if (K.fly) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 4, y + 1, 8, 2); }
      const fx = K.img && K.img[0] !== 'td' && K.img[0] !== 'extra' ? x > 170 : m.kind === 'orc' && x > 170;
      const drawn = cell(g, SPR[K.img[0]], K.img[1], K.img[2], x, y + 3 - bob, h, { alpha: al, flipX: fx }) || (K.spr && pix(g, K.spr, x, y + 3 - bob, h, { alpha: al, flipX: flip }));
      if (!drawn) { g.fillStyle = m.kind === 'bat' ? '#a070d0' : m.kind === 'orc' ? '#4a7a3a' : '#7ee05a'; g.fillRect(x - 6, y - 8 - bob, 12, 10); }
      if (now < m.slowT) { g.fillStyle = 'rgba(155,231,255,.45)'; g.fillRect(x - h / 2, y - h, h, h); }
      if (now < m.burnT && !m.burning) { g.fillStyle = `rgba(255,122,26,${0.25 + 0.15 * Math.sin(now / 60)})`; g.fillRect(x - h / 3, y - h, h / 1.5, h); }
      if (m.boss) { const cy = y - h - 7 - bob; g.fillStyle = '#ffd166'; g.fillRect(x - 6, cy - 3, 12, 3); g.fillRect(x - 6, cy - 6, 2, 3); g.fillRect(x - 1, cy - 7, 2, 4); g.fillRect(x + 4, cy - 6, 2, 3); g.fillStyle = '#ff3d3d'; g.fillRect(x - 1, cy - 2, 2, 1); }
      if (m.shield > 0) { const r = h * 0.75 + Math.sin(now / 150) * 1.5; g.strokeStyle = `rgba(125,211,252,${0.6 + 0.3 * Math.sin(now / 120)})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y - h / 2, r, 0, 7); g.stroke(); g.fillStyle = 'rgba(125,211,252,.15)'; g.fill(); pixText(g, `🛡️${m.shield}`, x + r + 6, y - h, 10, '#bff3ff'); }
      if (KINDS[m.kind].armor) { g.fillStyle = '#9ca3af'; g.fillRect(x + h / 2 - 2, y - h - 1, 3, 3); }
      g.fillStyle = '#000'; g.fillRect(x - 8, y - h - 4, 16, 3); g.fillStyle = '#ff4d4d'; g.fillRect(x - 8, y - h - 4, 16 * Math.max(0, m.hp) / m.max, 3);
    } }); });
    items.sort((a, b) => a.y - b.y).forEach(it => it.f());
    drawParts(g, s.parts, now);
    // HUD trên canvas
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, CW, 13);
    pixText(g, `🏰 ${s.castle} HP`, 6, 7, 12, s.castle > 30 ? '#fff' : '#ff6b6b', '#000', 'left');
    pixText(g, `💰 ${s.gold}`, 82, 7, 12, '#ffd166', '#000', 'left');
    pixText(g, `WAVE ${s.wave}/${NW}`, 140, 7, 12, '#fff', '#000', 'left');
    pixText(g, `⭐ CẤP ${s.alv}`, 205, 7, 12, '#c4b5fd', '#000', 'left');
    pixText(g, `👾 ${s.mobs.length + s.spawning}`, 268, 7, 12, '#c4f0a0', '#000', 'left');
    if (now - s.msgT < 1400 && s.msg) pixText(g, s.msg, CW / 2, 90, 20, '#ffd166');
    if (now - s.shake < 200) { g.fillStyle = 'rgba(255,0,0,.18)'; g.fillRect(0, 0, CW, 180); }
    drawNpc(g, NPC.knight, s.npc, s.npcT, now);
  });

  const s = G.current, pt = pickSlot >= 0 ? s.towers[pickSlot] : null, lockPick = pickSlot >= 0 && !s.open[pickSlot];
  const coins = Juice.get().coins, toLv = LV_EVERY - (hud.right % LV_EVERY);
  return (
    <Frame q={q} title="🏰 THỦ THÀNH 16-BIT" onBack={onBack} score={hud.score} hi={hi} cvRef={cvRef} onPointer={tap}
      overlay={hud.over && <GameOver score={hud.score} best={hud.best} win={hud.win} onAgain={again} onBack={onBack} />}>
      {q ? <QBox q={q} onPick={pick} disabled={picked >= 0} reveal={picked >= 0} picked={picked} />
        : pt ? (
          <div className="flex flex-wrap gap-2 items-center justify-center" data-tpanel={pt.id}>
            <p className="w-full text-center font-pixel text-2xl text-yellow-300 leading-none">{pt.icon} {pt.name} · Lv{pt.lv}{pt.lv < 3 ? '' : ' (TỐI ĐA)'} <span className="text-white/70 text-lg">· sát thương ×{UP[pt.lv].k} · {pt.note}</span></p>
            {pt.lv < 3 && <button type="button" className={`${GOLD} text-xl`} onClick={() => upgrade(pickSlot)} disabled={hud.gold < upCost(pt)} data-upgrade>⬆️ NÂNG CẤP Lv{pt.lv + 1} · {upCost(pt)}💰</button>}
            <button type="button" className={`${BTN2} bg-rose-700 text-white border-rose-300`} onClick={() => sell(pickSlot)} data-sell>🗑️ HỦY THÁP · +{Math.floor(pt.spent / 2)}💰</button>
            <button type="button" className={`${DARK} text-xl`} onClick={() => setPickSlot(-1)} data-unpick>✖ BỎ CHỌN</button>
          </div>
        ) : lockPick ? (
          <div className="flex flex-wrap gap-2 items-center justify-center" data-lockpanel>
            <p className="w-full text-center font-pixel text-2xl text-yellow-300 leading-none">🔒 Ô THỦ ĐANG KHÓA</p>
            <button type="button" className={`${GOLD} text-xl`} onClick={() => buySlot(pickSlot)} disabled={coins < SLOT_XU} data-buyslot>🔓 MỞ NGAY · 🪙{SLOT_XU} xu (em có {coins})</button>
            <button type="button" className={`${DARK} text-xl`} onClick={() => setPickSlot(-1)}>✖ ĐÓNG</button>
            <p className="w-full text-center text-[13px] text-slate-300">Hoặc trả lời đúng thêm <b className="text-yellow-200">{toLv}</b> câu để lên <b>CẤP TRẢ LỜI {hud.alv + 1}</b> — mỗi lần lên cấp tự mở 1 ô khóa.</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2 items-center justify-center">
            <button type="button" className={`${GOLD} text-xl`} onClick={earn} disabled={hud.over} data-earn>⚡ KIẾM VÀNG (TRẢ LỜI CÂU HỎI)</button>
            <button type="button" className={`${DARK} text-xl`} onClick={startWave} disabled={hud.waveOn || hud.over || hud.wave >= NW} data-wave>▶ WAVE {Math.min(NW, hud.wave + 1)}/{NW}</button>
            <div className="w-full flex flex-wrap gap-1 justify-center">
              {TOWERS.map(t => <button key={t.id} type="button" data-tower={t.id} aria-pressed={sel === t.id} onClick={() => { sfx('click'); setSel(t.id); }}
                className={`${BTN2} ${sel === t.id ? 'bg-yellow-300 text-amber-950 border-white' : 'bg-slate-800 text-white border-slate-500'} ${hud.gold < t.cost ? 'opacity-60' : ''}`} aria-label={`${t.name} ${t.cost} vàng`}>{t.icon}<span className="hidden sm:inline"> {t.name} ·</span> {t.cost}💰</button>)}
            </div>
            <p className="w-full text-center text-[13px] text-slate-300">
              {TOWERS.find(t => t.id === sel).icon} <b>{TOWERS.find(t => t.id === sel).name}</b>: {TOWERS.find(t => t.id === sel).note}. Chạm ô vàng để xây · chạm tháp để <b>nâng cấp / hủy</b> · chạm 🔒 để mở ô.
              {' '}⭐ Cấp trả lời {hud.alv}: đúng thêm {toLv} câu để lên cấp. Giữ thành qua {NW} wave!
            </p>
          </div>)}
    </Frame>
  );
}
const BTN2 = 'font-pixel text-xl min-h-[44px] px-2 border-2';
