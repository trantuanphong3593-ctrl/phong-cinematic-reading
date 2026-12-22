# Thú cưng 16 loài: python3 patch-pets16.py <src>
import sys,re
D=sys.argv[1]; p=D+'/juice/Juice.jsx'; s=open(p).read()
def R(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:120]); s=s.replace(a,b)
def cut(a,b,new):
    global s; i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
R("import PETS1_IMG from './img/pets1.png';   // Canva 19/12: mèo, corgi, rùa, cú, rồng con\nimport PETS2_IMG from './img/pets2.png';   // cá mập, cáo lửa, phượng hoàng, kỳ lân\n","import PETS_IMG from './img/pets16.png';   // Canva 19–22/12: 16 loài, mỗi ô 64x80 (tools/juice/gen-pets16.py)\nimport ACC_IMG from './img/petacc.png';   // kính râm, mũ phù thủy, khăn đỏ, cánh thiên thần, bóng, tim (ô 64x44)\nimport { PETS, GROUPS, ACCS } from './pets.js';\n")
R("[PETS1_IMG, PETS2_IMG, EGGS_IMG, ITEMS_IMG]","[PETS_IMG, ACC_IMG, EGGS_IMG, ITEMS_IMG]")
R("tickets: 0, theme","tickets: 0, pet2: null, xp: {}, nick: {}, acc: [], wear: {}, hap: {}, theme")
R("fbbf24', back: 60 } };","fbbf24', back: 60 }, TT: { name: 'Thần thoại', col: '#f472b6', back: 60 } };\nexport const RKEY = ['T', 'H', 'HT', 'TT'];\nexport { PETS, GROUPS, ACCS };")
cut("/* 9 thú cưng (ảnh Canva)","/* 4 loại trứng:","")
for i,r in {'bronze':'70, 24, 5, 1','silver':'50, 30, 15, 5','gold':'20, 45, 27, 8','diamond':'5, 40, 40, 15'}.items():
    s,n=re.subn(r"(id: '%s', lv: [^\n]*?rate: \[)[^\]]*"%i,r"\g<1>"+r,s); assert n==1
R("const petOn = (...ids) => ids.includes(st.pet);","/* Đồng hành đôi: thú chính (pet) + thú phụ (pet2) đều có tác dụng */\nconst team = () => [st.pet, st.pet2].filter(Boolean);\nconst petOn = (...ids) => ids.some(i => i === st.pet || i === st.pet2);\nconst petSum = k => team().reduce((a, id) => { const p = PETS.find(o => o.id === id), v = p && p[k]; return a + (Array.isArray(v) ? v[lvOf(id) - 1] : v || 0); }, 0);")
cut("/* Giá lên cấp:","export const eggRate","/* Lên cấp: Bánh Quy +10 XP (đầy thanh thì tiến hóa), hoặc dùng Sao Tiến Hóa của đúng loài để lên ngay */\nexport const XP_COOKIE = 10, XPNEED = { 1: 30, 2: 60 }, STARNEED = { 1: 1, 2: 2 }, MERGE = 3;\nexport const RARE_RATE = [0, 65, 27, 8];   // Trứng Hiếm (vé điểm danh ngày 7)\n")
# css
R("#juice-pet{position:fixed;width:56px;height:64px;display:none}\n#juice-pet canvas{position:relative;width:56px;height:64px;",".jpet{position:fixed;left:0;top:0;width:64px;height:64px;display:none;will-change:transform}\n.jpet .pb{position:absolute;left:0;top:0;width:64px;height:64px;transform-origin:50% 100%}\n.jpet canvas{position:relative;display:block;width:64px;height:64px;")
R("#juice-pet.hop canvas",".jpet.hop canvas"); R("#juice-pet.lv3:before,.pet-aura:before",".jpet.lv3 .pb:before,.pet-aura:before"); R("#juice-pet.love canvas",".jpet.love canvas")
R("@keyframes jpAura{",".jpet.rb .pb:before,.pet-rb:before{content:'';position:absolute;left:-15%;top:-5%;width:130%;height:115%;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,0) 34%,rgba(255,70,90,.75) 40%,rgba(255,190,50,.75) 46%,rgba(120,240,120,.75) 52%,rgba(70,190,255,.75) 58%,rgba(190,110,255,.7) 64%,rgba(190,110,255,0) 70%);animation:jpAura 2.2s ease-in-out infinite}\n.jpet.fly canvas{animation:jpFly 1.1s ease-in-out infinite}\n@keyframes jpFly{50%{transform:translateY(-7px)}}\n@keyframes jpAura{")
R("#juice-bubble{position:absolute;right:40px;bottom:62px;","#juice-bubble{position:absolute;z-index:2;right:46px;bottom:52px;")
R("#juice-bubble:after{","#juice-bubble.fl{right:auto;left:46px}\n#juice-bubble.fl:after{right:auto;left:-15px;border-left-color:transparent;border-right-color:#000}\n#juice-bubble:after{")
# lớp thú: 2 con
R("petCv = null, petWrap = null,","petCv = null, petWrap = null, petCv2 = null, petWrap2 = null,")
R("petWrap = document.createElement('div'); petWrap.id = 'juice-pet'; petCv = document.createElement('canvas'); petCv.width = 112; petCv.height = 128;","const mkPet = id => { const w = document.createElement('div'), b = document.createElement('div'), c = document.createElement('canvas'); w.id = id; w.className = 'jpet'; b.className = 'pb'; c.width = c.height = 128; b.appendChild(c); w.appendChild(b); return [w, c]; };\n  [petWrap2, petCv2] = mkPet('juice-pet2'); [petWrap, petCv] = mkPet('juice-pet');")
R("petWrap.appendChild(bubble); petWrap.appendChild(petCv); L.appendChild(petWrap);","petWrap.appendChild(bubble); L.appendChild(petWrap2); L.appendChild(petWrap);")
i=s.index("    if (petWrap.style.display !== 'block' ||"); j=s.index("strokePet(); }, true);",i)+len("strokePet(); }, true);")
s=s[:i]+"""    if (document.querySelector('[role=dialog]') || (e.target.closest && e.target.closest('button,a,input'))) return;
    [[petWrap, st.pet], [petWrap2, st.pet2]].some(([w, id]) => { if (!id || w.style.display !== 'block') return false; const r = w.getBoundingClientRect(), k = follow.on ? 0.3 : 0; if (e.clientX < r.left + r.width * k || e.clientX > r.right - r.width * k || e.clientY < r.top + r.height * k || e.clientY > r.bottom) return false; strokePet(w, id); return true; }); }, true);"""+s[j:]
# vẽ thú
cut("/* Vẽ thú cưng theo cấp:","/* Vẽ trứng theo giai đoạn","""/* Vẽ thú cưng trong ô vuông 64x64 (chân ở đáy). Lv1 nhỏ · Lv2 lớn hơn + phụ kiện riêng của loài · Lv3 lớn nhất + vương miện + lấp lánh.
   Phụ kiện mua trong Tủ Phụ Kiện vẽ chồng lên, thay phụ kiện mặc định ở cùng vị trí (đầu / mắt / cổ / lưng). happy: mắt cười + má hồng */
export const LVK = { 1: 0.78, 2: 0.9, 3: 1 };
export const wearOf = id => (st.wear || {})[id] || {};
export function paintPet(cv, id, sil = false, lv = lvOf(id), wear = wearOf(id), happy = false) {
  const p = PETS.find(o => o.id === id); if (!cv || !p) return; const im = SHEETS[0], it = SHEETS[3], ac = SHEETS[1];
  const wait = [im, it, ac].find(o => o && !(o.complete && o.naturalWidth)); if (wait) wait.addEventListener('load', () => paintPet(cv, id, sil, lv, wear, happy), { once: true });
  const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); if (!im.complete || !im.naturalWidth) return;
  const u = cv.width / 64, k = p.k * (sil ? 0.9 : LVK[lv]); g.setTransform(u * k, 0, 0, u * k, cv.width / 2 - 32 * u * k, cv.height - 64 * u * k);   // toạ độ = điểm ảnh trong ô ảnh gốc
  const base = () => { g.imageSmoothingEnabled = false; g.drawImage(im, p.at % 8 * 64, Math.floor(p.at / 8) * 80, 64, 80, 0, -16, 64, 80); };
  if (sil) { base(); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#05040c'; g.setTransform(1, 0, 0, 1, 0, 0); g.fillRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'source-over'; return; }
  const [ex, ex2, ey, er] = p.eye, q = 1 / p.k;   // q: giữ cỡ phụ kiện như nhau giữa các loài
  const put = (sh, i, cw, ch, x, y, w, foot) => { if (!sh.complete || !sh.naturalWidth) return; const h = w * ch / cw; g.imageSmoothingEnabled = true; g.drawImage(sh, i * cw, 0, cw, ch, x - w / 2, foot ? y - h : y - h / 2, w, h); };
  if (wear.back) put(ac, 3, 64, 44, p.wx || p.nx, p.ny - 1 * q, 58 * q);
  base();
  if (happy) { const c = g.getImageData(Math.round((32 * u - 32 * u * k) + (ex + ex2) / 2 * u * k), Math.round(cv.height - 64 * u * k + (ey - er - 2) * u * k), 1, 1).data, fur = c[3] > 200 ? `rgb(${c[0]},${c[1]},${c[2]})` : p.fur;
    [ex, ex2].forEach(x => { g.fillStyle = p.fur || fur; g.beginPath(); g.ellipse(x, ey, er + 1.2, er + 1.4, 0, 0, 6.283); g.fill(); g.fillStyle = '#1b1020'; for (let i = -3; i <= 3; i++) g.fillRect(x + i * er / 3 - 0.6, ey - 1 + Math.abs(i) * 0.75 * er / 4 - 0.4, 1.5, 1.7); });
    g.fillStyle = 'rgba(255,90,130,.6)'; [ex - er * 0.6, ex2 + er * 0.6].forEach(x => g.fillRect(x - 2, ey + er + 1.2, 4, 2)); }
  if (wear.neck) put(ac, 2, 64, 44, p.nx, p.ny + 3 * q, 33 * q); else if (lv >= 2) put(it, ITEM[p.acc], 44, 40, p.nx, p.ny + (p.acc === 'scarf' ? 3 : 0) * q, (p.acc === 'scarf' ? 21 : p.acc === 'bell' ? 15 : 14) * q);
  if (wear.eyes) put(ac, 0, 64, 44, (ex + ex2) / 2, ey, (ex2 - ex + er * 2 + 6) * 64 / 44);
  if (wear.head === 'hat') put(ac, 1, 64, 44, p.hx, p.hy + 4 * q, 36 * q, true); else if (wear.head === 'crown' || lv >= 3) put(it, ITEM.crown, 44, 40, p.hx, p.hy + 1 * q, 17 * q, true);
  if (lv >= 3) { g.fillStyle = '#fff6b0'; [[-22, -34], [22, -30], [-21, -10], [21, -7]].forEach(([a, b]) => { const x = 32 + a * q, y = 62 + b * q; g.fillRect(x - 1.5 * q, y - 0.5 * q, 3 * q, q); g.fillRect(x - 0.5 * q, y - 1.5 * q, q, 3 * q); }); }
}
export const nameOf = id => (st.nick || {})[id] || (PETS.find(p => p.id === id) || {}).name || '';
/* Hạnh phúc 0–100, mỗi ngày không chăm giảm 10 */
export function hapOf(id) { const h = (st.hap || {})[id]; if (!h) return 50; return Math.max(0, h.v - 10 * Math.max(0, Math.round((new Date(ymd()) - new Date(h.d)) / 864e5))); }
const addHap = (id, n) => { st = { ...st, hap: { ...st.hap, [id]: { v: Math.min(100, hapOf(id) + n), d: ymd() } } }; };
""")
cut("function strokePet() {","/* Sang ngày mới","""let strokeT = 0;
function strokePet(w, id) {
  if (performance.now() - strokeT < 1200) return; strokeT = performance.now(); const r = w.getBoundingClientRect(); hearts(r.left + r.width / 2, r.top + 8);
  if (w === petWrap) petHop(LOVE[Math.floor(Math.random() * LOVE.length)]); addHap(id, 5); emit();
  const cv = w === petWrap ? petCv : petCv2; paintPet(cv, id, false, lvOf(id), wearOf(id), true); clearTimeout(cv.__t); cv.__t = setTimeout(drawPetCanvas, 1800);
  w.classList.remove('hop', 'love'); void w.offsetWidth; w.classList.add('love'); setTimeout(() => w.classList.remove('love'), 950);
}
""")
cut("function drawPetCanvas()","function petHop(","""function drawPetCanvas() {
  if (!petCv) return; [[petWrap, petCv, st.pet], [petWrap2, petCv2, st.pet2]].forEach(([w, c, id]) => { if (id) paintPet(c, id); w.classList.toggle('lv3', !!id && lvOf(id) >= 3 && id !== 'clouddragon'); w.classList.toggle('rb', id === 'clouddragon'); });
  petWrap2.classList.toggle('fly', !!st.pet2 && !!(PETS.find(p => p.id === st.pet2) || {}).fly); placePet();
}
/* Vị trí thú: game có nhân vật (phi thuyền, xe tăng, thuyền…) thì thú chính đứng cạnh, thú phụ bay / chạy theo sau; phần khác thì đứng ở góc khung.
   Game báo toạ độ nhân vật qua skinDraw; mỗi khung chỉ đổi transform nên nhẹ */
const follow = { t: 0, cv: null, x: 0, y: 0, dir: -1, r: null, rT: 0, on: false, m: null, s: null };
function followChar(cv, at) { follow.t = performance.now(); follow.cv = cv; follow.x = at.x; follow.y = at.y; follow.dir = at.dx > 0 ? 1 : -1; follow.gap = at.gap || 23; follow.up = at.up || 0; }
function moveFollow() {
  if (!petWrap || !st.pet && !st.pet2) return; const f = follow, now = performance.now(); if (now - f.t > 300 || !f.cv || f.hide) { if (f.on) { f.on = false; placePet(); } return; }
  if (!f.r || now - f.rT > 300) { f.r = f.cv.getBoundingClientRect(); f.rT = now; }
  const k = f.r.width / 320; if (!f.on) { f.on = true; f.m = null; }
  let d = f.dir; if (f.x + d * 40 < 8) d = 1; if (f.x + d * 40 > 312) d = -1;
  const tx = f.x + d * f.gap, ty = f.y + 1 - f.up; f.m = f.m ? { x: f.m.x + (tx - f.m.x) * 0.16, y: f.m.y + (ty - f.m.y) * 0.2 } : { x: tx, y: ty };
  const fly = petWrap2.classList.contains('fly'), sx = Math.max(11, Math.min(309, f.m.x + d * 19)), sy = f.m.y - (fly ? 15 : 0); f.s = f.s ? { x: f.s.x + (sx - f.s.x) * 0.09, y: f.s.y + (sy - f.s.y) * 0.12 } : { x: sx, y: sy };
  const sz = Math.max(34, Math.min(64, 24 * k)) / 64;
  [[petWrap, f.m, sz, st.pet], [petWrap2, f.s, sz * 0.8, st.pet2]].forEach(([w, p, z, id]) => { if (!id) { w.style.display = 'none'; return; } w.style.display = 'block'; w.style.transform = `translate(${(f.r.left + p.x * k - 32).toFixed(1)}px,${(f.r.top + p.y * k - 64).toFixed(1)}px)`; w.firstChild.style.transform = z === 1 ? '' : `scale(${z.toFixed(2)})`; if (w === petWrap && w.children[1]) w.firstChild.style.transform = ''; const b = w.querySelector('.pb'); b.style.transform = `scale(${z.toFixed(2)})`; });
  bubble.classList.toggle('fl', f.r.left + f.m.x * k < innerWidth / 2);
}
function placePet() {
  if (!petWrap) return; const dlg = !!document.querySelector('[role=dialog]'), fr = dlg ? null : frameEl(); feverEl.style.opacity = freezeEl.style.opacity = dlg ? 0 : 1;   // đang mở bảng thì ẩn chữ FEVER và thú
  follow.hide = dlg; if (dlg) { petWrap.style.display = petWrap2.style.display = 'none'; return; }
  if (fr) { const r = fr.getBoundingClientRect(), hd = document.querySelector('header.sticky, header[class*="sticky"]'), top = Math.max(r.top + r.height * 0.09 + 4, hd ? hd.getBoundingClientRect().bottom + 6 : 6), cx = r.left + r.width / 2;
    feverEl.style.visibility = fr.querySelector('[data-over],[data-end]') ? 'hidden' : 'visible'; feverEl.style.top = top + 'px'; feverEl.style.left = cx + 'px'; freezeEl.style.top = (top + 34) + 'px'; freezeEl.style.left = cx + 'px'; }
  if (follow.on && performance.now() - follow.t < 400) return;
  if (!fr) { petWrap.style.display = petWrap2.style.display = 'none'; return; }
  const r = fr.getBoundingClientRect(), y = Math.max(r.top + 4, Math.min(r.bottom, innerHeight) - 70), small = r.width < 500 ? 0.8 : 1;
  [[petWrap, 68, small, st.pet], [petWrap2, 68 + 46 * small, small * 0.72, st.pet2]].forEach(([w, off, z, id]) => { w.style.display = id ? 'block' : 'none'; w.style.transform = `translate(${r.right - off}px,${y}px)`; w.querySelector('.pb').style.transform = `scale(${z})`; });
  bubble.classList.remove('fl');
}
""")
R(" w.firstChild.style.transform = z === 1 ? '' : `scale(${z.toFixed(2)})`; if (w === petWrap && w.children[1]) w.firstChild.style.transform = ''; const b = w.querySelector('.pb'); b.style.transform"," w.querySelector('.pb').style.transform")
R("if (!layer() || !st.pet) return; placePet();","if (!layer() || !st.pet) return; if (!follow.on) placePet();")
R("petWrap.classList.add('hop');","petWrap.classList.add('hop'); if (st.pet2) setTimeout(() => { petWrap2.classList.remove('hop'); void petWrap2.offsetWidth; petWrap2.classList.add('hop'); setTimeout(() => petWrap2.classList.remove('hop'), 1150); }, 140);")
# kỹ năng
R("bonus = me && petOn('cat', 'owl') ? Math.round(COIN * m * 0.15) : 0;","bonus = me ? Math.round(COIN * m * petSum('eco') / 100) : 0;")
cut("    if (me && petOn('fox') && n % 5 === 0)","    if (me && st.egg","")
R("st.egg.prog + m * (petOn('unicorn') ? 2 : 1))","st.egg.prog + m + petSum('warm'))")
R("petOn('dragon', 'phoenix') ? 2 : 3;","petSum('fever') ? 2 : 3;")
R("emitLive(); return false; }\n","emitLive(); return false; }\n    /* Nhóm Bảo hộ: có tỉ lệ tự chặn (không áp dụng khi 2 người đấu nhau) */\n    if (who === 'me' && !live.fair && petSum('guard') && Math.random() * 100 < petSum('guard')) { const g = team().find(id => (PETS.find(p => p.id === id) || {}).guard); floatText(`🛡️ ${nameOf(g)} CHẶN GIÚP!`, spot(at), '#8af0a0', 32); petHop('Để tớ đỡ cho!'); emitLive(); return false; }\n")
R("playing(on) { live.inGame = on; },","playing(on, fair = false) { live.inGame = on; live.fair = on && fair; },   // fair: 2 người đấu nhau → tắt kỹ năng ảnh hưởng thắng thua\n  /* Gấu Trúc Đỏ: +2 giây đồng hồ (mili giây) */\n  clock: () => (live.fair ? 0 : petSum('clock') * 1000),\n  /* Nhóm Chiến đấu: +10% sát thương mỗi con khi đấu với máy */\n  dmg: () => (live.fair ? 1 : 1 + petSum('dmg') / 100),")
R("fall: () => (petOn('turtle', 'shark') ? 0.9 : 1),","fall: () => 1 - petSum('slow') / 100,")
R("skinLayer(g) { SFX.draw(g); },","skinLayer(g) { SFX.draw(g); moveFollow(); },")
R("if (petOn('corgi')) {","if (petOn('corgi') && !live.fair) {")
R("const pool = PETS.filter","const rar_ = rar, pool = PETS.filter"); R("const rar_ = rar, pool","const pool")
R("const rar = (r -= rate[0]) < 0 ? 'T' : (r -= rate[1]) < 0 ? 'H' : 'HT';","let rar = 'T'; for (let i = 0; i < 4; i++) { if ((r -= rate[i]) < 0) { rar = RKEY[i]; break; } }")
R("pet: p.id }; emit(); drawPetCanvas(); return { pet: p, dup };","pet: st.pet || p.id, pet2: st.pet && !st.pet2 && st.pet !== p.id ? p.id : st.pet2 }; emit(); drawPetCanvas(); return { pet: p, dup };")
cut("  /* Lên cấp: by =","  claim(id)","""  /* Cho ăn: 1 Bánh Quy = +10 XP + vui hơn; đầy XP thì tiến hóa. Trả về 'up' nếu vừa lên cấp */
  feed(id) { if (st.cookies < 1 || !st.pets.includes(id)) return false; const lv = lvOf(id), need = XPNEED[lv]; let xp = ((st.xp || {})[id] || 0) + (need ? XP_COOKIE : 0), up = false; if (need && xp >= need) { up = true; xp = 0; }
    st = { ...st, cookies: st.cookies - 1, xp: { ...st.xp, [id]: xp }, lv: up ? { ...st.lv, [id]: lv + 1 } : st.lv }; addHap(id, 15); emit(); drawPetCanvas(); return up ? 'up' : true; },
  care(id, n) { if (!st.pets.includes(id)) return; addHap(id, n); emit(); },
  canStar: id => !!STARNEED[lvOf(id)] && (st.stars[id] || 0) >= STARNEED[lvOf(id)],
  starUp(id) { if (!Juice.canStar(id)) return false; const lv = lvOf(id); st = { ...st, lv: { ...st.lv, [id]: lv + 1 }, xp: { ...st.xp, [id]: 0 }, stars: { ...st.stars, [id]: st.stars[id] - STARNEED[lv] } }; emit(); drawPetCanvas(); return true; },
  rename(id, n) { const v = String(n || '').replace(/[<>]/g, '').trim().slice(0, 12), k = { ...st.nick }; if (v) k[id] = v; else delete k[id]; st = { ...st, nick: k }; emit(); },
  /* Thú chính / thú phụ (null = cho nghỉ). Một con không giữ 2 chỗ */
  equip(id, slot) { if (id && !st.pets.includes(id)) return; const o = slot === 'pet' ? 'pet2' : 'pet'; st = { ...st, [slot]: id, [o]: id && st[o] === id ? st[slot] : st[o] }; emit(); drawPetCanvas(); },
  buyAcc(a) { const A = ACCS.find(o => o.id === a); if (!A || st.acc.includes(a) || st.coins < A.price) return false; st = { ...st, coins: st.coins - A.price, acc: [...st.acc, a] }; emit(); return true; },
  wear(id, a) { const A = ACCS.find(o => o.id === a); if (!A || !st.acc.includes(a) || !st.pets.includes(id)) return; const w = { ...wearOf(id) }; if (w[A.slot] === a) delete w[A.slot]; else w[A.slot] = a; st = { ...st, wear: { ...st.wear, [id]: w } }; emit(); drawPetCanvas(); },
  /* Gộp 3 Sao dư (loài nào cũng được) → 1 Trứng Vàng vào ổ. use = {loài: số sao} */
  merge(use) { const ks = Object.keys(use), n = ks.reduce((a, k) => a + use[k], 0); if (st.egg || n !== MERGE || ks.some(k => (st.stars[k] || 0) < use[k])) return false; const stars = { ...st.stars }; ks.forEach(k => { stars[k] -= use[k]; }); st = { ...st, stars, egg: { id: 'gold', prog: 0, need: WARM } }; emit(); return true; },
""")
cut("  equipPet(id)","\n};","  equipPet(id) { Juice.equip(id, 'pet'); },")
R("if (at && !at.still) SFX.trail","if (at && !at.still && !at.nf) followChar(g.canvas, at); if (at && !at.still) SFX.trail")
# giao diện
cut("export function PetCanvas(","export function EggCanvas(","""export function PetCanvas({ id, size = 48, sil = false, lv, happy = false, aura = true, className = '' }) {
  const ref = React.useRef(null), v = lv || lvOf(id), w = wearOf(id), wk = JSON.stringify(w);
  useEffect(() => { paintPet(ref.current, id, sil, v, w, happy); }, [id, sil, v, wk, happy]); // eslint-disable-line react-hooks/exhaustive-deps
  return <span className={`relative inline-block ${sil || !aura ? '' : id === 'clouddragon' ? 'pet-rb' : v >= 3 ? 'pet-aura' : ''} ${className}`} style={{ width: size, height: size }}><canvas ref={ref} width={size * 2} height={size * 2} style={{ position: 'relative', width: size, height: size }} /></span>;
}
export function AccCanvas({ i, size = 48, sheet = 1, className = '' }) {
  const ref = React.useRef(null); useEffect(() => { paintCell(ref.current, sheet, sheet === 1 ? 6 : 8, i); }, [i, sheet]);
  return <canvas ref={ref} width={size * 2} height={Math.round(size * 1.4)} className={className} style={{ width: size, height: size * 0.7 }} />;
}
""")
R("r === 'HT' ? 'juice-rb text-yellow-200' : ''","r === 'TT' ? 'juice-rb' : ''"); R("borderColor: r === 'HT' ? undefined","borderColor: r === 'TT' ? undefined")
R("RARITY[['T', 'H', 'HT'][i]].col","RARITY[RKEY[i]].col"); R("Thường {rate[0]}% · Hiếm {rate[1]}% · <span className=\"text-yellow-300\">Huyền thoại {rate[2]}%</span>","Thường {rate[0]}% · <span className=\"text-sky-300\">Hiếm {rate[1]}%</span> · <span className=\"text-yellow-300\">Huyền thoại {rate[2]}%</span> · <span className=\"text-pink-300\">Thần thoại {rate[3]}%</span>")
R("fireworks(r.pet.rar === 'HT' ? 8 : r.pet.rar === 'H' ? 6 : 5); if (r.pet.rar === 'HT')","fireworks(r.pet.rar === 'TT' ? 10 : r.pet.rar === 'HT' ? 8 : r.pet.rar === 'H' ? 6 : 5); if (r.pet.rar === 'HT' || r.pet.rar === 'TT')")
R("{s.pets.length}/9","{s.pets.filter(id => PETS.some(p => p.id === id)).length}/{PETS.length}")
R("'MỚI! Đã thêm vào bộ sưu tập và đang theo em.'","s.pet === anim.pet.id || s.pet2 === anim.pet.id ? 'MỚI! Đã vào bộ sưu tập và đang đi theo em.' : 'MỚI! Đã vào bộ sưu tập. Vào 🐾 Phòng Thú Cưng để cho đi theo.'")
R("{s.pet === 'unicorn' ? ' 🦄 Kỳ Lân đang giúp ấp nhanh gấp đôi!' : ''}","{petSum('warm') ? ` 🥚 Thú cưng nhóm Tiến hóa đang giúp thêm +${petSum('warm')} mỗi câu.` : ''}")
R("dễ ra thú <b className=\"text-sky-300\">Hiếm</b> và <b className=\"text-yellow-300\">Huyền thoại</b> hơn.","dễ ra thú <b className=\"text-sky-300\">Hiếm</b>, <b className=\"text-yellow-300\">Huyền thoại</b> và <b className=\"text-pink-300\">Thần thoại</b> hơn.")
s+="\nif (typeof location !== 'undefined' && /[?&]test/.test(location.search)) window.__pets = { Juice, PETS, paintPet };\n"
open(p,'w').write(s)
def ed(f,*rs):
    q=f'{D}/{f}'; t=open(q).read()
    for a,b in rs: assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(q,'w').write(t)
ed('Arena.jsx',("Juice.resetRun(['me', 'p2']); Juice.playing(true); Juice.skinClear();","Juice.playing(true, vs !== 'cpu'); Juice.resetRun(['me', 'p2']); Juice.skinClear();"),
 ("s.ev.id === 'fast' ? FAST : Q_TIME;","s.ev.id === 'fast' ? FAST : Q_TIME + Juice.clock();"),
 ("dmgRef.current(1 - pr.p, (pr.kind === 'missile' ? 40 : 20) * (pr.mul || 1),","dmgRef.current(1 - pr.p, Math.round((pr.kind === 'missile' ? 40 : 20) * (pr.mul || 1) * (pr.p === 0 ? Juice.dmg() : 1)),"),
 ("dmgRef.current(1 - p, 40 * (b.mul || 1), true);","dmgRef.current(1 - p, Math.round(40 * (b.mul || 1) * (p === 0 ? Juice.dmg() : 1)), true);"))
ed('sports/Sports.jsx',("Juice.resetRun(['me', 'p2']); Juice.playing(true);","Juice.playing(true, !cpu); Juice.resetRun(['me', 'p2']);"),("const T = s.sport === 'pen' ? 15000 : s.sport === 'run' ? 10000 : fast ? 7000 : 12000;","const T = (fast ? 0 : Juice.clock()) + (s.sport === 'pen' ? 15000 : s.sport === 'run' ? 10000 : fast ? 7000 : 12000);"))
ed('arcade/Fishing.jsx',("D.time ? Juice.now() + D.time * 1000 : 0; setLeft(D.time);","D.time ? Juice.now() + D.time * 1000 + Juice.clock() : 0; setLeft(D.time);"))
ed('arcade/Whack.jsx',("end: Juice.now() + TIME,","end: Juice.now() + TIME + Juice.clock(),"),("{ x: s.hammer.x + 12, y: s.hammer.y + 14 });","{ x: s.hammer.x + 12, y: s.hammer.y + 14, nf: true });"))
ed('Arena.jsx',("{ x: posX(p) + kb, y: GROUND - 3, dx: p ? 1 : -1 }","{ x: posX(p) + kb, y: GROUND - 3, dx: p ? 1 : -1, gap: s.mode === 'tank' ? 35 : 24, up: -3 }"))
ed('arcade/Fishing.jsx',("{ x: 80, y: by, dx: -1 }","{ x: 80, y: by, dx: -1, gap: 32, up: 14 }"))
for f,n in (('Meteor','captain'),('SkyFighter','pilot')):   # ô thoại vẽ trước phi thuyền để không che phi thuyền
    q=f'{D}/arcade/{f}.jsx'; t=open(q).read(); a=f"drawNpc(g, NPC.{n}, s.npc, s.npcT, now); "; assert t.count(a)==1; t=t.replace(a,''); b="    if (!s.over"; i=t.index("skinDraw(g, gg =>"); j=t.rindex("\n",0,i)+1; t=t[:j]+"    "+a.strip()+"   // vẽ trước phi thuyền\n"+t[j:]; open(q,'w').write(t)
print('pets16 ok')
