import sys
p=sys.argv[1]; s=open(p).read()
def R(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:120]); s=s.replace(a,b)
R("import EGGS_IMG from './img/eggs.png';","import ITEMS_IMG from './img/items.png';   // Canva 22/12: ổ rơm, bánh quy, sao, vé, vương miện, nơ, khăn, chuông\nimport { makeSkinFx, Lite, PAL as SKIN_PAL } from './skinfx.js';\nimport { PetSanctuary, NestChip, QuestButton, ThemePicker, SkinDemo } from './PetRoom.jsx';\nimport EGGS_IMG from './img/eggs.png';")
# đặc tính mới (giữ đặc tính cũ, cộng thêm)
R("perk: '+3 xu mỗi câu đúng'","perk: '+15% xu thưởng mỗi câu đúng'")
R("perk: '❄️ Đóng Băng kéo dài 12 giây (thay vì 8)'","perk: 'Thiên thạch / máy bay rơi chậm 10% · ❄️ Đóng Băng 12 giây'")
R("perk: '✂️ 50:50 dùng được 2 lần mỗi lượt'","perk: '+15% xu thưởng · ✂️ 50:50 dùng 2 lần mỗi lượt'")
R("perk: 'Sai 1 lần vẫn giữ 🔥 Fever (mỗi lượt 1 lần)'","perk: 'Thiên thạch / máy bay rơi chậm 10% · sai 1 lần vẫn giữ 🔥 Fever'")
R("perk: '🛡️ Khiên dùng được 2 lần mỗi lượt'","perk: '🔥 Fever bật sau 2 câu đúng · 🛡️ Khiên dùng 2 lần mỗi lượt'")
# phụ kiện Lv2 + mỏ neo (điểm ảnh trong ô ảnh gốc): head = chân vương miện, neck = giữa phụ kiện
for i,(acc,hx,hy,nx,ny) in {'cat':('bell',22.5,9,23,27),'corgi':('scarf',21,11,22,29),'turtle':('bow',26,15,27,31),'owl':('bow',21,8,21,29),'dragon':('scarf',18.5,7,17,26),'shark':('bow',27,6,30,33),'fox':('bell',19,14,19,37),'phoenix':('scarf',22,14,22,38),'unicorn':('bell',17,11,18,35)}.items():
    R("{ id: '%s', name: '"%i if i!='dragon' else "{ id: 'dragon', name: 'Rồng","{ id: '%s', acc: '%s', hx: %s, hy: %s, nx: %s, ny: %s, name: '"%(i,acc,hx,hy,nx,ny)+('Rồng' if i=='dragon' else ''))
import re
s=re.sub(r"(id: '(?:bronze|silver|gold|diamond)', lv: [^\n]*?need: )\d+",r"\g<1>10",s)
R("/* 4 loại trứng = 4 mức độ: càng khó càng cần nhiều câu đúng (sai thì trứng lạnh, lùi tiến độ) nhưng tỉ lệ thú hiếm cao hơn */","/* 4 loại trứng: loại nào cũng cần 10 🔥 Điểm Ấm; đắt hơn thì tỉ lệ thú hiếm cao hơn, nhưng trứng Khó / Siêu khó bị lạnh khi trả lời sai */")
R("[PETS1_IMG, PETS2_IMG, EGGS_IMG].map","[PETS1_IMG, PETS2_IMG, EGGS_IMG, ITEMS_IMG].map")
R("const petOn = id => st.pet === id;","""const petOn = (...ids) => ids.includes(st.pet);
export const WARM = 10, COOKIE = 20;
export const ITEM = { nest: 0, cookie: 1, star: 2, ticket: 3, crown: 4, bow: 5, scarf: 6, bell: 7 };
/* Giá lên cấp: Lv1→2 và Lv2→3, trả bằng Bánh Quy HOẶC Sao Tiến Hóa của đúng loài */
export const UPCOST = { 1: { cookies: 3, stars: 1 }, 2: { cookies: 6, stars: 2 } };
export const RARE_RATE = [0, 75, 25];   // Trứng Hiếm (vé điểm danh ngày 7)
export const eggRate = eg => (eg.rare ? RARE_RATE : EGGS.find(e => e.id === eg.id).rate);
/* Hình trứng theo Điểm Ấm: 0 nguyên vẹn (0–3) · 1 nứt nhẹ (4–6) · 2 rung lắc phát sáng (7–9) · 3 sẵn sàng nở (10) */
export const eggStage = eg => { const w = eg.prog / eg.need * WARM; return w >= WARM ? 3 : w >= 7 ? 2 : w >= 4 ? 1 : 0; };
/* 3 nhiệm vụ ngày, làm mới lúc 0 giờ */
export const QUESTS = [
  { id: 'ok', icon: '✅', name: 'Trả lời đúng 5 câu', need: 5, xu: 30, gift: '+30 🪙' },
  { id: 'game', icon: '🕹️', name: 'Chơi 1 mini-game hoặc 1 trận Đấu Trường (đúng ít nhất 1 câu)', need: 1, xu: 30, gift: '+30 🪙' },
  { id: 'fever', icon: '🔥', name: 'Vào Fever Mode 1 lần', need: 1, cookies: 1, gift: '+1 🍪' },
];
export const THEMES = [
  { id: 'dark', name: 'Classic Dark', cols: ['#07060f', '#ffffff', '#fde047'] },
  { id: 'gb', name: 'GameBoy Green', cols: ['#0f2410', '#9bbc0f', '#e0f8d0'] },
  { id: 'sunset', name: 'Sunset Retro', cols: ['#2a0f3a', '#ff9e6d', '#ffd166'] },
];
const ymd = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;""")
R("""{ coins: 0, skins: ['default'], skin: 'default', pets: [], pet: null, egg: null, ...s }; } catch (e) { /* bỏ qua */ }
  return { coins: 0, skins: ['default'], skin: 'default', pets: [], pet: null, egg: null };
}
let st = load();""","""fix({ ...BASE, ...s }); } catch (e) { /* bỏ qua */ }
  return { ...BASE };
}
/* Trứng ấp dở từ bản cũ (5 / 12 / 20 / 30 câu) → quy về thang 10 Điểm Ấm */
function fix(s) { if (s.egg && s.egg.need !== WARM) s.egg = { ...s.egg, prog: Math.min(WARM, Math.floor(s.egg.prog / s.egg.need * WARM)), need: WARM }; return s; }
let st = load();
const root = typeof document === 'undefined' ? null : document.documentElement;
const theme = () => { if (root) root.setAttribute('data-rqt', st.theme || 'dark'); };
theme();""")
R("const KEY = 'rq-juice-v1';","const KEY = 'rq-juice-v1';\nconst BASE = { coins: 0, skins: ['default'], skin: 'default', pets: [], pet: null, egg: null, lv: {}, stars: {}, cookies: 0, tickets: 0, theme: 'dark', day: null, streak: { n: 0, last: '' } };")
R("sharkUsed: false };\nconst liveSubs","sharkUsed: false, inGame: false };\nconst liveSubs")
# css
R("#juice-pet{position:fixed;width:48px;height:48px;display:none;transition:left .2s,top .2s}\n#juice-pet canvas{width:48px;height:48px;","#juice-pet{position:fixed;width:56px;height:64px;display:none}\n#juice-pet canvas{position:relative;width:56px;height:64px;")
R("@keyframes jpIdle{","""#juice-pet.lv3:before,.pet-aura:before{content:'';position:absolute;left:-15%;top:-5%;width:130%;height:115%;border-radius:50%;background:radial-gradient(circle,rgba(255,226,110,.75) 0%,rgba(255,160,60,.35) 45%,rgba(255,160,60,0) 70%);animation:jpAura 1.8s ease-in-out infinite}
@keyframes jpAura{0%,100%{opacity:.45;transform:scale(.92)}50%{opacity:1;transform:scale(1.06)}}
#juice-pet.love canvas{animation:jpLove .3s ease-in-out 3}
@keyframes jpLove{0%,100%{transform:rotate(0)}30%{transform:rotate(-9deg) scale(1.06,.94)}70%{transform:rotate(9deg) scale(1.06,.94)}}
.jheart{position:fixed;font-size:26px;line-height:1;color:#ff5c8a;text-shadow:2px 0 0 #000,-2px 0 0 #000,0 2px 0 #000,0 -2px 0 #000;animation:jHeart 1.1s ease-out forwards}
@keyframes jHeart{0%{opacity:0;transform:translate(-50%,0) scale(.4)}20%{opacity:1;transform:translate(-50%,-14px) scale(1.15)}100%{opacity:0;transform:translate(calc(-50% + var(--dx)),-78px) scale(.9)}}
.egg-s0{animation:jeWob 2.4s ease-in-out infinite;transform-origin:50% 90%}
.egg-s1{animation:jeWob 1.3s ease-in-out infinite;transform-origin:50% 90%}
.egg-s2{animation:jeRock .5s ease-in-out infinite;transform-origin:50% 90%}
.egg-s3{animation:jeShake .22s linear infinite;transform-origin:50% 90%}
@keyframes jeRock{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}
.egg-glow{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:50%;background:radial-gradient(circle,rgba(255,240,150,.95),rgba(255,190,60,.4) 45%,rgba(255,190,60,0) 70%);animation:jpAura 1s ease-in-out infinite}
.warm-pop{animation:jePop .4s ease-out}
#rq-edge{position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:45;display:none}
html[data-rqt=gb] #rq-edge{display:block;box-shadow:inset 0 0 0 4px #306230,inset 0 0 0 7px #9bbc0f}
html[data-rqt=sunset] #rq-edge{display:block;box-shadow:inset 0 0 0 4px #8a2f6b,inset 0 0 0 7px #ff9e6d}
html[data-rqt=gb] #root>div{background-color:#0f2410!important;background-image:radial-gradient(#23461f 1px,transparent 1.5px)!important}
html[data-rqt=sunset] #root>div{background-color:#2a0f3a!important;background-image:linear-gradient(#1c0b33 0,#5b1f57 55%,#a63f55 100%)!important;background-size:100% 100%!important;background-attachment:fixed!important}
html[data-rqt=gb] #root header[class*=sticky]{background:#0a1a0b!important}
html[data-rqt=sunset] #root header[class*=sticky]{background:#240c33!important}
html[data-rqt=gb] #root .border-white,html[data-rqt=gb] #root header[class*=sticky]{border-color:#9bbc0f!important}
html[data-rqt=sunset] #root .border-white,html[data-rqt=sunset] #root header[class*=sticky]{border-color:#ff9e6d!important}
html[data-rqt=gb] #root [class*="shadow-[0_0_0_3px_#fff]"]{box-shadow:0 0 0 3px #9bbc0f!important}
html[data-rqt=sunset] #root [class*="shadow-[0_0_0_3px_#fff]"]{box-shadow:0 0 0 3px #ff9e6d!important}
html[data-rqt=gb] #root .bg-slate-900,html[data-rqt=gb] #root .bg-slate-950,html[data-rqt=gb] #root .bg-indigo-950{background-color:#132d14!important}
html[data-rqt=sunset] #root .bg-slate-900,html[data-rqt=sunset] #root .bg-slate-950,html[data-rqt=sunset] #root .bg-indigo-950{background-color:#33124a!important}
html[data-rqt=gb] #root .bg-slate-800{background-color:#1f4420!important}
html[data-rqt=sunset] #root .bg-slate-800{background-color:#4d1d62!important}
@media (max-width:639px){header[class*=sticky]>nav{order:5}}
@keyframes jpIdle{""")
R("petCv.width = 64; petCv.height = 64;","petCv.width = 112; petCv.height = 128;")
R("addEventListener('pointerdown', e => { lastPtr = { x: e.clientX, y: e.clientY, t: performance.now() }; }, true);","""const edge = document.createElement('div'); edge.id = 'rq-edge'; document.body.appendChild(edge);
  /* Xoa đầu thú cưng: chỉ nghe chạm đúng vị trí con thú, không chặn cú chạm của game / nút đáp án bên dưới */
  addEventListener('pointerdown', e => { lastPtr = { x: e.clientX, y: e.clientY, t: performance.now() };
    if (petWrap.style.display !== 'block' || document.querySelector('[role=dialog]') || (e.target.closest && e.target.closest('button,a,input'))) return;
    const r = petWrap.getBoundingClientRect(); if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) strokePet(); }, true);
  rollDay(); addEventListener('visibilitychange', () => { if (!document.hidden) rollDay(); });""")
# chữ ký vẽ thú
a=s.index("export function paintPet(cv, id"); b=s.index("function drawPetCanvas()")
s=s[:a]+"""const cell1 = (sheet, n, k) => { const im = SHEETS[sheet]; if (!im || !im.complete || !im.naturalWidth) return null; const w = im.naturalWidth / n; return [im, k * w, 0, w, im.naturalHeight]; };
export const lvOf = id => (st.lv || {})[id] || 1;
/* Vẽ thú cưng theo cấp: Lv1 gốc · Lv2 đeo phụ kiện · Lv3 thêm vương miện + tia lấp lánh (hào quang là lớp CSS). Chừa 9 điểm ảnh trên đầu cho vương miện */
export function paintPet(cv, id, sil = false, lv = lvOf(id)) {
  const p = PETS.find(o => o.id === id); if (!cv || !p) return; const c = cell1(p.img[0], p.img[1], p.img[2]), it = SHEETS[3];
  const wait = [SHEETS[p.img[0]], it].find(im => im && !(im.complete && im.naturalWidth)); if (wait) wait.addEventListener('load', () => paintPet(cv, id, sil, lv), { once: true });
  if (!c) return; const g = cv.getContext('2d'), top = 9, cw = c[3], ch = c[4] + top, sc = Math.min(cv.width / cw, cv.height / ch), ox = (cv.width - cw * sc) / 2, oy = cv.height - ch * sc;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(sc, 0, 0, sc, ox, oy + top * sc); g.imageSmoothingEnabled = false; g.drawImage(c[0], c[1], c[2], c[3], c[4], 0, 0, cw, c[4]);
  if (sil) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#05040c'; g.setTransform(1, 0, 0, 1, 0, 0); g.fillRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'source-over'; return; }
  const put = (k, x, y, w, base) => { if (!it.complete || !it.naturalWidth) return; const h = w * 40 / 44; g.imageSmoothingEnabled = true; g.drawImage(it, ITEM[k] * 44, 0, 44, 40, x - w / 2, base ? y - h : y - h / 2, w, h); };
  const big = p.img[0] ? 1.2 : 1;
  if (lv >= 2) put(p.acc, p.nx, p.ny + (p.acc === 'scarf' ? 3 : 0), (p.acc === 'scarf' ? 21 : p.acc === 'bell' ? 15 : 14) * big);
  if (lv >= 3) { put('crown', p.hx, p.hy + 1, 17 * big, true); g.fillStyle = '#fff6b0'; [[0.08, 0.2], [0.93, 0.32], [0.1, 0.72], [0.9, 0.8]].forEach(([a, b]) => { const x = a * cw, y = b * c[4]; g.fillRect(x - 1.5, y - 0.5, 3, 1); g.fillRect(x - 0.5, y - 1.5, 1, 3); }); }
}
/* Vẽ trứng theo giai đoạn: vết nứt vẽ đè, chỉ ăn vào phần vỏ */
const CRACK = [[[22, 13], [18, 19], [24, 24], [20, 30]], [[7, 27], [13, 31], [18, 27], [24, 33], [30, 28], [38, 32]], [[30, 14], [27, 20], [31, 25]], [[14, 36], [18, 41], [15, 46]]];
export function paintEgg(cv, k, stage = 0) {
  const im = SHEETS[2]; if (!cv) return; if (!im.complete || !im.naturalWidth) { im.addEventListener('load', () => paintEgg(cv, k, stage), { once: true }); return; }
  paintCell(cv, 2, 4, k); if (!stage) return; const g = cv.getContext('2d'), cw = im.naturalWidth / 4, ch = im.naturalHeight, sc = Math.min(cv.width / cw, cv.height / ch);
  g.save(); g.translate((cv.width - cw * sc) / 2, cv.height - ch * sc); g.scale(sc, sc); g.globalCompositeOperation = 'source-atop'; g.lineJoin = 'miter';
  CRACK.slice(0, stage === 1 ? 1 : 4).forEach(L0 => { [['#ffffffaa', 3, 0.8], [stage > 1 ? '#fff3a0' : '#1a0d08', 1.8, 0], ...(stage > 1 ? [['#5a2b00', 0.7, 0]] : [])].forEach(([c, w, d]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); L0.forEach(([x, y], i) => (i ? g.lineTo(x + d, y + d) : g.moveTo(x + d, y + d))); g.stroke(); }); });
  g.restore();
}
export function paintItem(cv, name) { paintCell(cv, 3, 8, ITEM[name]); }
/* Pháo hoa điểm ảnh khi trứng nở: canvas nhỏ 1/4 rồi phóng to nên rất nhẹ */
export function fireworks(n = 5) {
  if (!layer()) return; const cv = document.createElement('canvas'); cv.width = Math.ceil(innerWidth / 4); cv.height = Math.ceil(innerHeight / 4); cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;image-rendering:pixelated'; L.appendChild(cv);
  const g = cv.getContext('2d'), cols = ['#ff5c8a', '#ffd60a', '#2bff88', '#3db7ff', '#ff9d1c', '#ffffff'], num = reduce ? 2 : Lite.on ? 3 : n;
  const B = Array.from({ length: num }, (_, i) => ({ t: i * 260, x: cv.width * (0.15 + 0.7 * ((i * 0.37 + Math.random() * 0.2) % 1)), y: cv.height * (0.15 + Math.random() * 0.3), c: cols[i % 6], c2: cols[(i + 3) % 6], r: 14 + Math.random() * 12 })), t0 = performance.now(), end = num * 260 + 1100;
  const step = now => { const k = now - t0; g.clearRect(0, 0, cv.width, cv.height);
    B.forEach(b => { const a = (k - b.t) / 1000; if (a < 0 || a > 1) return; if (a < 0.2) { g.fillStyle = '#fff'; g.fillRect(b.x, cv.height - (cv.height - b.y) * a / 0.2, 1, 4); return; }
      const e = (a - 0.2) / 0.8, r = b.r * (1 - (1 - e) * (1 - e) * (1 - e)); g.globalAlpha = 1 - e * e; for (let i = 0; i < 20; i++) { const w = i * 0.314, q = i % 2 ? r : r * 0.6; g.fillStyle = i % 2 ? b.c : b.c2; g.fillRect(Math.round(b.x + Math.cos(w) * q), Math.round(b.y + Math.sin(w) * q + e * e * 10), e > 0.7 ? 1 : 2, e > 0.7 ? 1 : 2); } g.globalAlpha = 1; });
    if (k < end) requestAnimationFrame(step); else cv.remove(); };
  requestAnimationFrame(step);
}
export function hearts(x, y, n = 5) {
  if (!layer()) return; for (let i = 0; i < n; i++) setTimeout(() => { const h = document.createElement('div'); h.className = 'jheart'; h.textContent = '♥'; h.style.cssText = `left:${x + (Math.random() - 0.5) * 40}px;top:${y}px;--dx:${Math.round((Math.random() - 0.5) * 36)}px;font-size:${20 + Math.random() * 14}px`; L.appendChild(h); setTimeout(() => h.remove(), 1150); }, i * 90);
}
const LOVE = ['Dễ chịu quá! 💕', 'Xoa nữa đi mà!', 'Thích ghê á!', 'Yêu bạn nhất!', 'Hihi, nhột quá!'];
function strokePet() {
  const r = petWrap.getBoundingClientRect(); hearts(r.left + r.width / 2, r.top + 8); petHop(LOVE[Math.floor(Math.random() * LOVE.length)]);
  petWrap.classList.remove('hop', 'love'); void petWrap.offsetWidth; petWrap.classList.add('love'); setTimeout(() => petWrap.classList.remove('love'), 950);
}
/* Sang ngày mới: làm mới 3 nhiệm vụ, tính chuỗi điểm danh; cứ đủ 7 ngày liền tặng 1 vé Trứng Hiếm */
function rollDay() {
  const d = ymd(); let ch = false, gift = false;
  if (!st.day || st.day.d !== d) { st = { ...st, day: { d, ok: 0, game: 0, fever: 0, got: [] } }; ch = true; }
  if (st.streak.last !== d) { const y = new Date(); y.setDate(y.getDate() - 1); const n = st.streak.last === ymd(y) ? st.streak.n + 1 : 1; gift = n % 7 === 0; st = { ...st, streak: { n, last: d }, tickets: st.tickets + (gift ? 1 : 0) }; ch = true; }
  if (ch) emit(); if (gift) setTimeout(() => { floatText('🎟️ 7 NGÀY LIỀN! TẶNG VÉ TRỨNG HIẾM', { x: innerWidth / 2, y: innerHeight * 0.35 }, '#ffd60a', Math.min(38, innerWidth / 13)); fireworks(4); }, 900);
}
function quest(k) {
  rollDay(); const q = QUESTS.find(o => o.id === k), v = st.day[k] || 0; if (v >= q.need) return; st = { ...st, day: { ...st.day, [k]: v + 1 } }; emit();
  if (v + 1 >= q.need) setTimeout(() => floatText('📋 Xong 1 nhiệm vụ! Bấm 📋 nhận quà', { x: innerWidth / 2, y: innerHeight * 0.25 }, '#8af0a0', Math.min(28, innerWidth / 16)), 900);
}
"""+s[b:]
R("function drawPetCanvas() { if (!petCv) return; if (st.pet) paintPet(petCv, st.pet);","function drawPetCanvas() { if (!petCv) return; if (st.pet) paintPet(petCv, st.pet); petWrap.classList.toggle('lv3', !!st.pet && lvOf(st.pet) >= 3);")
R("innerHeight) - 54;","innerHeight) - 70;"); R("(r.right - 56) + 'px'","(r.right - 64) + 'px'")
R("bottom:46px;background:#fff","bottom:62px;background:#fff")
R("  if (!petWrap) return; const fr = frameEl();","  if (!petWrap) return; const dlg = !!document.querySelector('[role=dialog]'), fr = dlg ? null : frameEl(); feverEl.style.opacity = freezeEl.style.opacity = dlg ? 0 : 1;   // đang mở bảng thì ẩn chữ FEVER và thú ở góc")
# correct
R("bonus = me && petOn('cat') ? 3 : 0;","bonus = me && petOn('cat', 'owl') ? Math.round(COIN * m * 0.15) : 0;")
R("prog: Math.min(st.egg.need, st.egg.prog + (petOn('unicorn') ? 2 : 1)) }; st = { ...st, egg: e }; emit();","prog: Math.min(st.egg.need, st.egg.prog + m * (petOn('unicorn') ? 2 : 1)) }; st = { ...st, egg: e }; emit();")
R("const need = me && petOn('dragon') ? 2 : 3;","if (me) { quest('ok'); if (live.inGame) quest('game'); }\n    const need = me && petOn('dragon', 'phoenix') ? 2 : 3;")
R("      live.fever[who] = true;\n","      live.fever[who] = true; if (me) quest('fever');\n")
R("if (who === 'me' && st.egg && EGGS.find","if (who === 'me' && st.egg && !st.egg.rare && EGGS.find")
R("  boom: big => shake","""  /* Đánh dấu đang ở mini-game / Đấu Trường (cho nhiệm vụ ngày) */
  playing(on) { live.inGame = on; },
  /* Rùa / Cá Mập: vật rơi chậm 10% */
  fall: () => (petOn('turtle', 'shark') ? 0.9 : 1),
  /* Skin: vụ nổ khi trúng mục tiêu + vẽ lớp vệt sáng (gọi cuối mỗi khung) */
  hit(x, y) { SFX.hit(st.skin, x, y); },
  skinLayer(g) { SFX.draw(g); },
  skinClear() { SFX.clear(); },
  boom: big => shake""")
R("limit: k =>","rollDay,\n  limit: k =>")
R("if (!e || st.egg || st.coins < e.price) return false;","if (!e || st.egg || st.coins < e.price) return false;   /* mua xong trứng vào Ổ Ấp, chưa nở */")
a=s.index("  hatch() {\n"); b=s.index("  equipPet(id)")
s=s[:a]+"""  /* Vé điểm danh ngày 7 → Trứng Hiếm (lưu dạng trứng Vàng + cờ rare để các bài chưa nâng cấp vẫn đọc được) */
  useTicket() { if (st.egg || st.tickets < 1) return false; st = { ...st, tickets: st.tickets - 1, egg: { id: 'gold', rare: true, prog: 0, need: WARM } }; emit(); return true; },
  hatch() {
    const eg = st.egg; if (!eg || eg.prog < eg.need) return null; const rate = eggRate(eg);
    let r = Math.random() * 100; const rar = (r -= rate[0]) < 0 ? 'T' : (r -= rate[1]) < 0 ? 'H' : 'HT';
    const pool = PETS.filter(p => p.rar === rar), p = pool[Math.floor(Math.random() * pool.length)], dup = st.pets.includes(p.id);
    st = { ...st, egg: null, stars: dup ? { ...st.stars, [p.id]: (st.stars[p.id] || 0) + 1 } : st.stars, pets: dup ? st.pets : [...st.pets, p.id], pet: p.id }; emit(); drawPetCanvas(); return { pet: p, dup };
  },
  buyCookie() { if (st.coins < COOKIE) return false; st = { ...st, coins: st.coins - COOKIE, cookies: st.cookies + 1 }; emit(); return true; },
  /* Lên cấp: by = 'cookies' | 'stars' */
  canUp(id, by) { const c = UPCOST[lvOf(id)]; return !!c && st.pets.includes(id) && (by === 'stars' ? (st.stars[id] || 0) : st.cookies) >= c[by]; },
  upPet(id, by) { if (!Juice.canUp(id, by)) return false; const lv = lvOf(id), c = UPCOST[lv][by];
    st = { ...st, lv: { ...st.lv, [id]: lv + 1 }, cookies: by === 'cookies' ? st.cookies - c : st.cookies, stars: by === 'stars' ? { ...st.stars, [id]: st.stars[id] - c } : st.stars }; emit(); drawPetCanvas(); return true; },
  claim(id) { rollDay(); const q = QUESTS.find(o => o.id === id); if (!q || (st.day[id] || 0) < q.need || st.day.got.includes(id)) return false;
    st = { ...st, coins: st.coins + (q.xu || 0), cookies: st.cookies + (q.cookies || 0), day: { ...st.day, got: [...st.day.got, id] } }; emit(); floatText(q.gift, null, '#ffe066', 34); return true; },
  setTheme(id) { st = { ...st, theme: id }; theme(); emit(); },
"""+s[b:]
R("const offs = {};","const offs = {}, SFX = makeSkinFx();")
R("const sk = SKINS.find(o => o.id === st.skin) || SKINS[0];\n  if (!sk.tint) return draw(g);","const sk = SKINS.find(o => o.id === st.skin) || SKINS[0]; if (at && !at.still) SFX.trail(sk.id, at.x + (at.dx || 0) * 9, at.y, at.dx || 0, at.dx ? 0 : 1);\n  if (!sk.tint) return draw(g);")
# vùng nhỏ quanh nhân vật thay vì cả khung (nhẹ hơn ~8 lần), bỏ shadow khi máy yếu
R("o.clearRect(0, 0, off.width, off.height);\n  o.setTransform(g.getTransform());","const M = g.getTransform(), bx = at ? Math.max(0, Math.floor((at.x - 48) * M.a + M.e)) : 0, by = at ? Math.max(0, Math.floor((at.y - 66) * M.d + M.f)) : 0, bw = at ? Math.min(off.width - bx, Math.ceil(96 * M.a)) : off.width, bh = at ? Math.min(off.height - by, Math.ceil(80 * M.d)) : off.height;\n  if (bw <= 0 || bh <= 0) return draw(g);\n  o.clearRect(bx, by, bw, bh); o.save(); o.beginPath(); o.rect(bx, by, bw, bh); o.clip();\n  o.setTransform(M);")
R("o.fillStyle = sk.tint; o.fillRect(0, 0, off.width, off.height);\n  o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1;","o.fillStyle = sk.tint; o.fillRect(bx, by, bw, bh);\n  o.restore(); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1;")
R("g.shadowColor = sk.glow; g.shadowBlur = sk.id === 'neon' ? 10 + 4 * Math.sin(t / 120) : 8;","if (!Lite.on) { g.shadowColor = sk.glow; g.shadowBlur = sk.id === 'neon' ? 10 + 4 * Math.sin(t / 120) : 8; }")
R("g.drawImage(off, 0, 0); g.restore();","g.drawImage(off, bx, by, bw, bh, bx, by, bw, bh); g.restore();")
# UI
R("function PetCanvas({ id, size = 48, sil = false, className = '' }) {\n  const ref = React.useRef(null);\n  useEffect(() => { paintPet(ref.current, id, sil); }, [id, sil]);\n  return <canvas ref={ref} width={size} height={size} className={className} style={{ width: size, height: size, imageRendering: 'pixelated' }} />;","export function PetCanvas({ id, size = 48, sil = false, lv, className = '' }) {\n  const ref = React.useRef(null), v = lv || lvOf(id);\n  useEffect(() => { paintPet(ref.current, id, sil, v); }, [id, sil, v]);\n  return <span className={`relative inline-block ${v >= 3 && !sil ? 'pet-aura' : ''} ${className}`} style={{ width: size, height: size }}><canvas ref={ref} width={size * 2} height={size * 2} style={{ position: 'relative', width: size, height: size }} /></span>;")
a=s.index("/* Xem trước skin:"); b=s.index("function EggCanvas("); s=s[:a]+s[b:]
R("function EggCanvas({ k, size = 64, className = '' }) {\n  const ref = React.useRef(null);\n  useEffect(() => { paintCell(ref.current, 2, 4, k); }, [k]);\n  return <canvas ref={ref} width={size} height={size} className={className} style={{ width: size, height: size }} />;","export function EggCanvas({ k, size = 64, stage = 0, className = '' }) {\n  const ref = React.useRef(null);\n  useEffect(() => { paintEgg(ref.current, k, stage); }, [k, stage]);\n  return <canvas ref={ref} width={size * 2} height={size * 2} className={className} style={{ width: size, height: size }} />;\n}\nexport function ItemCanvas({ name, size = 32, className = '' }) {\n  const ref = React.useRef(null);\n  useEffect(() => { paintItem(ref.current, name); }, [name]);\n  return <canvas ref={ref} width={size * 2} height={size * 2} className={`inline-block align-middle ${className}`} style={{ width: size, height: size }} />;")
R("const RarBadge =","export const RarBadge =")
R("if (r) confetti(r.pet.rar === 'HT' ? 200 : r.pet.rar === 'H' ? 120 : 60);","if (r) { fireworks(r.pet.rar === 'HT' ? 8 : r.pet.rar === 'H' ? 6 : 5); if (r.pet.rar === 'HT') confetti(Lite.on ? 60 : 140); }")
R("🐾 Thú Cưng ({s.pets.length}/9)","🐾 <span className=\"hidden sm:inline\">Phòng </span>Thú Cưng ({s.pets.length}/9)")
R("🥚 Ấp Trứng{eg ? ` (${eg.prog}/${eg.need})` : ''}","🥚 Ổ Ấp{eg ? ` (${eg.prog}/${eg.need})` : ''}")
R("tab === 'skin')} onClick={() => setTab('skin')} data-tab=\"skin\">🎨 Skin</button>","tab === 'skin')} onClick={() => setTab('skin')} data-tab=\"skin\">🎨 Skin<span className=\"hidden sm:inline\"> & Theme</span></button>")
R("phi thuyền, khẩu pháo, thuyền câu, tháp canh, búa.</p>","phi thuyền, khẩu pháo, thuyền câu, tháp canh, búa. Mỗi skin có <b className=\"text-yellow-200\">vệt sáng đuôi và vụ nổ riêng</b> khi bắn trúng.</p>")
R("<SkinPreview sk={sk} />","<SkinDemo sk={sk} />")
R("                </div>); })}\n          </div>\n        )}\n        {tab === 'gacha'","                </div>); })}\n            <ThemePicker />\n          </div>\n        )}\n        {tab === 'gacha'")
R(": <EggCanvas k={E ? E.img : 0} size={120} className={anim === 'shake' || ready ? 'juice-ready' : 'juice-wob'} />}",": <>{(anim === 'shake' || (eg && eggStage(eg) >= 2)) && <span className=\"egg-glow\" />}<EggCanvas k={E ? E.img : 0} size={120} stage={anim === 'shake' ? 3 : eg ? eggStage(eg) : 0} className={`relative ${anim === 'shake' ? 'egg-s3' : 'egg-s' + (eg ? eggStage(eg) : 0)}`} /></>}")
R("`Đã có con này — hoàn ${anim.back} xu.`","`Đã có con này → +1 ⭐ Sao Tiến Hóa cho ${anim.pet.name}. Vào 🐾 Phòng Thú Cưng để lên cấp.`")
R("{E.name} <span className={`text-base px-1 ${LVC[E.lv]} text-black`}>{E.lv}</span>","{eg.rare ? <>Trứng Hiếm <span className=\"text-base px-1 bg-fuchsia-400 text-black\">VÉ 7 NGÀY</span></> : <>{E.name} <span className={`text-base px-1 ${LVC[E.lv]} text-black`}>{E.lv}</span></>}")
R("{eg.prog}/{eg.need} câu đúng</span>","🔥 {eg.prog}/{eg.need} Điểm Ấm</span>")
R("Trả lời đúng thêm <b className=\"text-yellow-300\">{eg.need - eg.prog}</b> câu ở Game Bài Học, Đấu Trường hay Khu Vui Chơi để trứng nở.{E.cold ?","{['Trứng còn nguyên vẹn. Hãy ủ ấm cho bé nhé!', 'Vỏ trứng bắt đầu nứt nhẹ rồi!', 'Trứng đang rung và phát sáng, sắp nở!'][Math.min(2, eggStage(eg))]} Cần thêm <b className=\"text-yellow-300\">{eg.need - eg.prog}</b> Điểm Ấm: mỗi câu đúng ở bất kỳ phần nào +1, khi 🔥 Fever +2.{E.cold && !eg.rare ?")
R("<RateBar rate={E.rate} />","<RateBar rate={eggRate(eg)} />")
R("Chọn 1 quả trứng để ấp. Trứng càng khó càng phải trả lời đúng nhiều câu, nhưng dễ nở ra thú <b className=\"text-sky-300\">Hiếm</b> và <b className=\"text-yellow-300\">Huyền thoại</b> hơn. Mỗi lúc ấp 1 quả.</p>","""Mua 1 quả, trứng vào <b className="text-yellow-200">Ổ Ấp</b> trên thanh đầu trang. Đủ <b className="text-yellow-200">10 🔥 Điểm Ấm</b> thì nở (đúng 1 câu +1, khi Fever +2). Trứng đắt hơn dễ ra thú <b className="text-sky-300">Hiếm</b> và <b className="text-yellow-300">Huyền thoại</b> hơn. Mỗi lúc ấp 1 quả.</p>
                {s.tickets > 0 && <button type="button" className="w-full mb-2 flex items-center justify-center gap-2 font-pixel text-2xl min-h-[52px] border-4 border-fuchsia-300 bg-fuchsia-900 text-white" onClick={() => Juice.useTicket()} data-use-ticket><ItemCanvas name="ticket" size={40} /> DÙNG VÉ TRỨNG HIẾM ({s.tickets}) · MIỄN PHÍ</button>}""")
R("Cần {e.need} câu đúng{e.cold ? ` · sai −${e.cold}` : ''}","🔥 {e.need} Điểm Ấm{e.cold ? ` · sai −${e.cold}` : ''}")
a=s.index("          <div className=\"p-3\" data-petlist>"); b=s.index("        )}\n      </div>\n    </div>\n  );\n}\n/* Nút trên header",a)
s=s[:a]+"          <PetSanctuary />\n"+s[b:]
a=s.index("    {eg && <button type=\"button\" className={`font-pixel text-xl min-h-[44px] px-1.5 inline-flex"); b=s.index("    <button type=\"button\" className={`font-pixel text-xl min-h-[44px] min-w-[44px] px-2 inline-flex items-center justify-center whitespace-nowrap bg-fuchsia-700",a)
s=s[:a]+"    <NestChip eg={eg} className={className} onClick={() => setOpen('gacha')} />\n    <QuestButton className={className} />\n"+s[b:]
R("const eg = s.egg, ready = eg && eg.prog >= eg.need;\n  return (<>","const eg = s.egg;\n  return (<>")
R("GACHA</h2>","GACHA</h2>\n          <span className=\"font-pixel text-2xl text-amber-200 inline-flex items-center gap-1\" data-cookies={s.cookies}><ItemCanvas name=\"cookie\" size={24} />{s.cookies}</span>")
R("<h2 className=\"font-pixel text-2xl text-yellow-300 flex-1\">🛒 CỬA HÀNG & GACHA</h2>","<h2 className=\"font-pixel text-xl sm:text-2xl text-yellow-300 flex-1 leading-none\">🛒 CỬA HÀNG & GACHA</h2>")
open(p,'w').write(s); print('juice2 ok')
