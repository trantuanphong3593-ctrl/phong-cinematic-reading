/* 🎮 GAME JUICE dùng chung cho mọi bài:
   - Xu chung (localStorage 'rq-juice-v1', dùng chung giữa các bài), cửa hàng Skin, Gacha trứng 6 thú cưng pixel
   - Fever Mode: đúng 3 câu liên tiếp → x2 điểm & xu, viền khung game đổi màu; sai 1 câu → tắt
   - 3 kỹ năng mỗi lượt chơi: ✂️ 50:50, ❄️ Đóng Băng 8 giây (đồng hồ game Juice.now() đứng yên), 🛡️ Khiên chặn 1 lần sai
   - Chữ bay lên, rung màn hình, pháo giấy pixel, thú cưng nhảy lên + bong bóng thoại khi combo
   Khung game cần gắn thuộc tính data-juice-frame (viền phát sáng, vị trí thú cưng, vị trí chữ bay mặc định). */
import React, { useEffect, useState } from 'react';

const KEY = 'rq-juice-v1';
export const COIN = 10, EGG = 50, DUP_BACK = 20, FREEZE_MS = 8000;
export const SKINS = [
  { id: 'default', name: 'Mặc định', price: 0, tint: null, glow: null, fx: '', desc: 'Màu gốc của nhân vật' },
  { id: 'gold', name: 'Hoàng Kim', price: 150, tint: '#ffcf33', glow: '#fff1a0', fx: 'spark', desc: 'Ánh vàng lấp lánh' },
  { id: 'neon', name: 'Neon Cyber', price: 200, tint: '#19e3ff', glow: '#ff3df2', fx: 'neon', desc: 'Viền neon xanh – hồng' },
  { id: 'dragon', name: 'Lửa Rồng', price: 300, tint: '#ff4a1c', glow: '#ffae2b', fx: 'fire', desc: 'Lửa cháy rực phía sau' },
];
/* Thú cưng pixel 12x12 (tự vẽ). Ký tự → màu theo bảng của từng con, '.' = trong suốt */
export const PETS = [
  { id: 'cat', name: 'Mèo', pal: { o: '#f4a340', d: '#c8721e', w: '#fff', k: '#1b1533', p: '#ff8fab', y: '#ffe0b0' }, map: [
    '.d........d.', '.dd......dd.', '.oooooooooo.', 'oooooooooooo', 'oowkoooowkoo', 'oooooppooooo', 'oooooooooooo', '.oooooooooo.', '..oyyyyyyo..', '..oyyyyyyo.d', '..oo....oodd', '............'],
    say: ['Meo~ Combo x{n}! 🐾', 'Meo meo, giỏi quá!', 'Rừ rừ… đúng hết rồi!'] },
  { id: 'corgi', name: 'Chó Corgi', pal: { o: '#e8913a', w: '#fff', k: '#1b1533', n: '#3a2412', p: '#ff6b81' }, map: [
    'oo........oo', 'ooo......ooo', '.oooooooooo.', '.oookooooko.', '.oowwwwwwoo.', '..owwnnwwo..', '...wwppww...', '.oooooooooo.', 'oowwwwwwwwoo', '.owwwwwwwwo.', '.ww......ww.', '............'],
    say: ['Gâu gâu! Combo x{n}!', 'Gâu! Bạn siêu thật!', 'Vẫy đuôi vì bạn nè!'] },
  { id: 'dragon', name: 'Rồng Con', pal: { g: '#3fbf5a', d: '#1f8a3a', y: '#ffe066', k: '#1b1533', w: '#fff', r: '#ff5a3c' }, map: [
    '..y......y..', '..gg....gg..', '.gggggggggg.', 'ggwkggggwkgg', 'gggggggggggg', 'ggggrrrrgggg', 'd.gyyyyyyg.d', 'dd.gyyyyg.dd', 'ddgggggggggd', '..gg....gg..', '..dd....dd..', '............'],
    say: ['Phì lửa! 🔥 x{n}!', 'Rồng con khen bạn!', 'Grào! Nóng quá trời!'] },
  { id: 'owl', name: 'Cú Mèo', pal: { b: '#8a5a32', l: '#c49a6c', w: '#fff', k: '#1b1533', y: '#ffb703' }, map: [
    'b..........b', 'bb.bbbbbb.bb', '.bbbbbbbbbb.', 'bwwwbbbbwwwb', 'bwkwbbbbwkwb', 'bwwwbyybwwwb', '.bbbbyybbbb.', 'bbllllllllbb', 'bblbllblllbb', '.bllllllllb.', '..yy....yy..', '............'],
    say: ['Hú hú! Thông thái quá!', 'Cú mèo chấm x{n}!', 'Đọc kỹ thế, giỏi ghê!'] },
  { id: 'turtle', name: 'Rùa', pal: { s: '#2a9d8f', d: '#1d6b62', h: '#e9c46a', g: '#8ac926', k: '#1b1533', w: '#fff' }, map: [
    '............', '..ssssss....', '.sdssssds.gg', 'ssssddsssgwk', 'sdssssssdsgg', 'ssssssssss..', 'hhhhhhhhhh..', '.gg....gg...', '.gg....gg...', '............', '............', '............'],
    say: ['Chậm mà chắc! x{n}', 'Rùa con vỗ tay nè!', 'Từ từ… mà đúng hết!'] },
  { id: 'shark', name: 'Cá Mập', pal: { b: '#5c7c99', d: '#3d5a73', w: '#f1f5f9', k: '#1b1533', r: '#e63946' }, map: [
    '.....b......', '....bb......', '...bbbb.....', '.bbbbbbbbb.b', 'bbkbbbbbbbbb', 'bbbbbbbbbbbb', 'wwwwwwwwbbbb', 'wrwrwrwwwbbb', '.wwwwwwwwb.b', '....dd......', '............', '............'],
    say: ['Răng rắc! Đớp combo x{n}!', 'Cá mập cũng phải phục!', 'Bơi nhanh như bạn trả lời!'] },
];
const GENERIC = ['Combo x{n}! Quá đỉnh!', 'Tuyệt vời! Cứ thế nhé!'];
const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Kho dữ liệu ---------- */
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s.coins === 'number') return { coins: 0, skins: ['default'], skin: 'default', pets: [], pet: null, ...s }; } catch (e) { /* bỏ qua */ }
  return { coins: 0, skins: ['default'], skin: 'default', pets: [], pet: null };
}
let st = load();
const subs = new Set();
const emit = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* bỏ qua */ } subs.forEach(f => f()); };
const live = { streak: {}, fever: {}, shield: false, used: {}, frozenUntil: 0, freezeStart: 0, paused: 0 };
const liveSubs = new Set();
const emitLive = () => { liveSubs.forEach(f => f()); syncFever(); };

/* ---------- Lớp hiệu ứng DOM (chữ bay, pháo giấy, thú cưng, banner) ---------- */
let L = null, petCv = null, petWrap = null, bubble = null, feverEl = null, freezeEl = null, lastPtr = { x: 0, y: 0, t: 0 };
function layer() {
  if (L || typeof document === 'undefined') return L;
  const css = document.createElement('style');
  css.textContent = `
#juice-layer{position:fixed;inset:0;pointer-events:none;z-index:70;overflow:hidden;font-family:'VT323',monospace}
.jf{position:fixed;transform:translate(-50%,-50%);font-weight:700;white-space:nowrap;text-shadow:2px 2px 0 #000,-2px -2px 0 #000,2px -2px 0 #000,-2px 2px 0 #000;animation:jfUp 1.1s ease-out forwards}
@keyframes jfUp{0%{opacity:0;transform:translate(-50%,-30%) scale(.6)}15%{opacity:1;transform:translate(-50%,-60%) scale(1.15)}100%{opacity:0;transform:translate(-50%,-260%) scale(1)}}
html.juice-fever [data-juice-frame]{animation:jfFever .9s linear infinite}
@keyframes jfFever{0%{box-shadow:0 0 0 4px #ff3d3d,0 0 22px 6px #ff3d3d}25%{box-shadow:0 0 0 4px #ffd60a,0 0 22px 6px #ffd60a}50%{box-shadow:0 0 0 4px #2bff88,0 0 22px 6px #2bff88}75%{box-shadow:0 0 0 4px #3db7ff,0 0 22px 6px #ff3df2}100%{box-shadow:0 0 0 4px #ff3d3d,0 0 22px 6px #ff3d3d}}
#juice-fever{position:fixed;left:50%;top:64px;transform:translateX(-50%);font-size:26px;line-height:1.1;color:#ffd60a;background:#000c;border:3px solid #ff7b00;padding:0 12px;display:none;animation:jfBlink .5s steps(2) infinite}
@keyframes jfBlink{50%{color:#ff3d3d;border-color:#ffd60a}}
#juice-freeze{position:fixed;left:50%;top:104px;transform:translateX(-50%);font-size:22px;line-height:1.1;color:#e0fbff;background:#0b3a5ccc;border:3px solid #9be7ff;padding:0 12px;display:none}
#juice-pet{position:fixed;width:48px;height:48px;display:none;transition:left .2s,top .2s}
#juice-pet canvas{width:48px;height:48px;image-rendering:pixelated;animation:jpIdle 1.6s ease-in-out infinite}
#juice-pet.hop canvas{animation:jpHop .55s ease-out 2}
@keyframes jpIdle{50%{transform:translateY(-3px)}}
@keyframes jpHop{0%,100%{transform:translateY(0)}40%{transform:translateY(-22px) rotate(-8deg)}70%{transform:translateY(-6px)}}
#juice-bubble{position:absolute;right:40px;bottom:46px;background:#fff;color:#1b1533;border:3px solid #000;padding:2px 8px;font-size:20px;white-space:nowrap;display:none;box-shadow:3px 3px 0 #000}
#juice-bubble:after{content:'';position:absolute;right:-9px;bottom:4px;border:6px solid transparent;border-left-color:#000}
.juice-egg{animation:jeShake .12s linear infinite}
@keyframes jeShake{0%{transform:rotate(-12deg)}50%{transform:rotate(12deg)}100%{transform:rotate(-12deg)}}
.juice-pop{animation:jePop .45s ease-out}
@keyframes jePop{0%{transform:scale(.2)}70%{transform:scale(1.25)}100%{transform:scale(1)}}`;
  document.head.appendChild(css);
  L = document.createElement('div'); L.id = 'juice-layer'; document.body.appendChild(L);
  feverEl = document.createElement('div'); feverEl.id = 'juice-fever'; feverEl.textContent = '🔥 x2 FEVER!'; L.appendChild(feverEl);
  freezeEl = document.createElement('div'); freezeEl.id = 'juice-freeze'; L.appendChild(freezeEl);
  petWrap = document.createElement('div'); petWrap.id = 'juice-pet'; petCv = document.createElement('canvas'); petCv.width = 12; petCv.height = 12;
  bubble = document.createElement('div'); bubble.id = 'juice-bubble'; petWrap.appendChild(bubble); petWrap.appendChild(petCv); L.appendChild(petWrap);
  addEventListener('pointerdown', e => { lastPtr = { x: e.clientX, y: e.clientY, t: performance.now() }; }, true);
  setInterval(placePet, 250); addEventListener('scroll', placePet, { passive: true }); addEventListener('resize', placePet);
  drawPetCanvas(); return L;
}
function frameEl() {
  const all = document.querySelectorAll('[data-juice-frame]');
  for (const el of all) { const r = el.getBoundingClientRect(); if (r.width > 0 && r.height > 0) return el; }
  return null;
}
function spot(at) {
  if (at && typeof at.x === 'number') return at;
  if (performance.now() - lastPtr.t < 1500) return lastPtr;
  const f = frameEl(); if (f) { const r = f.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + Math.min(r.height / 2, innerHeight / 2) }; }
  return { x: innerWidth / 2, y: innerHeight / 2 };
}
/* Toạ độ trong canvas logic (vd 320x180) → toạ độ màn hình */
export function canvasSpot(cv, x, y, w = 320, h = 180) {
  if (!cv) return null; const r = cv.getBoundingClientRect(); return { x: r.left + x * r.width / w, y: r.top + y * r.height / h };
}
export function floatText(text, at, color = '#fff6a0', size = 34) {
  if (!layer()) return; const p = spot(at), el = document.createElement('div');
  el.className = 'jf'; el.textContent = text; el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; el.style.color = color; el.style.fontSize = size + 'px';
  L.appendChild(el); setTimeout(() => el.remove(), 1150);
}
export function shake(amp = 6) {
  if (reduce) return; const el = document.querySelector('main') || frameEl(); if (!el || !el.animate) return;
  el.animate([0, 1, 2, 3, 4, 5].map(i => ({ transform: i === 5 ? 'none' : `translate(${(i % 2 ? -1 : 1) * amp * (1 - i / 5)}px, ${(i % 3 - 1) * amp * 0.5}px)` })), { duration: 320, easing: 'linear' });
}
export function confetti(n = 140) {
  if (!layer()) return; const cv = document.createElement('canvas'); cv.width = innerWidth; cv.height = innerHeight;
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%'; L.appendChild(cv);
  const g = cv.getContext('2d'), cols = ['#ff3d3d', '#ffd60a', '#2bff88', '#3db7ff', '#ff3df2', '#fff'];
  const P = Array.from({ length: reduce ? 40 : n }, () => ({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.5, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 3, s: 6 + Math.floor(Math.random() * 2) * 4, c: cols[Math.floor(Math.random() * cols.length)], f: Math.random() * 6 }));
  const t0 = performance.now();
  const step = now => { const k = now - t0; g.clearRect(0, 0, cv.width, cv.height);
    P.forEach(p => { p.x += p.vx + Math.sin(k / 300 + p.f); p.y += p.vy; g.fillStyle = p.c; g.fillRect(Math.round(p.x / 2) * 2, Math.round(p.y / 2) * 2, p.s, Math.max(2, p.s * Math.abs(Math.cos(k / 200 + p.f)))); });
    if (k < 2800) requestAnimationFrame(step); else cv.remove(); };
  requestAnimationFrame(step);
}
/* Vẽ 1 thú cưng lên canvas bất kỳ (preview trong cửa hàng) */
export function paintPet(cv, id, silhouette = false) {
  const p = PETS.find(o => o.id === id); if (!cv || !p) return; const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
  const s = Math.floor(Math.min(cv.width, cv.height) / 12);
  p.map.forEach((row, y) => [...row].slice(0, 12).forEach((ch, x) => { if (ch === '.' || !p.pal[ch]) return; g.fillStyle = silhouette ? '#2a2a3a' : p.pal[ch]; g.fillRect(x * s, y * s, s, s); }));
}
function drawPetCanvas() { if (!petCv) return; if (st.pet) paintPet(petCv, st.pet); placePet(); }
function placePet() {
  if (!petWrap) return; const fr = frameEl();
  if (fr) { const r = fr.getBoundingClientRect(), hd = document.querySelector('header.sticky, header[class*="sticky"]'), top = Math.max(r.top + r.height * 0.09 + 4, hd ? hd.getBoundingClientRect().bottom + 6 : 6), cx = r.left + r.width / 2;
    feverEl.style.visibility = fr.querySelector('[data-over],[data-end]') ? 'hidden' : 'visible'; feverEl.style.top = top + 'px'; feverEl.style.left = cx + 'px'; freezeEl.style.top = (top + 34) + 'px'; freezeEl.style.left = cx + 'px'; }
  const f = st.pet && fr;
  if (!f) { petWrap.style.display = 'none'; return; }
  const r = f.getBoundingClientRect(), y = Math.min(r.bottom, innerHeight) - 54;
  petWrap.style.display = 'block'; petWrap.style.left = (r.right - 56) + 'px'; petWrap.style.top = Math.max(r.top + 4, y) + 'px';
}
function petHop(text) {
  if (!layer() || !st.pet) return; placePet();
  petWrap.classList.remove('hop'); void petWrap.offsetWidth; petWrap.classList.add('hop');
  if (text) { bubble.textContent = text; bubble.style.display = 'block'; clearTimeout(petHop.t); petHop.t = setTimeout(() => { bubble.style.display = 'none'; }, 2200); }
}
function syncFever() {
  if (typeof document === 'undefined') return; const on = Object.values(live.fever).some(Boolean);
  document.documentElement.classList.toggle('juice-fever', on); if (layer()) { feverEl.style.display = on ? 'block' : 'none'; placePet(); }
}
let freezeTimer = 0;
function tickFreeze() {
  if (!layer()) return; const left = live.frozenUntil - performance.now();
  if (left > 0) { if (freezeEl.style.display !== 'block') placePet(); freezeEl.style.display = 'block'; freezeEl.textContent = `❄️ ĐÓNG BĂNG ${Math.ceil(left / 1000)}s`; freezeTimer = setTimeout(tickFreeze, 200); }
  else { freezeEl.style.display = 'none'; Juice.now(); emitLive(); }
}

/* ---------- API ---------- */
export const Juice = {
  get: () => st,
  addCoins(n) { st = { ...st, coins: Math.max(0, st.coins + n) }; emit(); },
  mult: (who = 'me') => (live.fever[who] ? 2 : 1),
  fever: (who = 'me') => !!live.fever[who],
  streak: (who = 'me') => live.streak[who] || 0,
  /* Trả lời đúng: +10 xu (x2 khi Fever), chữ bay, combo 3 → Fever. Trả về hệ số nhân điểm (1 hoặc 2) */
  correct({ who = 'me', points = 0, at, quiet = false, coins = true } = {}) {
    const m = live.fever[who] ? 2 : 1, n = (live.streak[who] || 0) + 1; live.streak[who] = n;
    if (coins) Juice.addCoins(COIN * m);
    const p = spot(at);
    if (!quiet) floatText(points ? `+${points * m}!` : `+${COIN * m} 🪙`, p, m > 1 ? '#ffb703' : '#fff6a0');
    if (points && coins && !quiet) setTimeout(() => floatText(`+${COIN * m} 🪙`, { x: p.x + 40, y: p.y + 10 }, '#ffe066', 24), 120);
    if (n === 3 && !live.fever[who]) {
      live.fever[who] = true;
      setTimeout(() => floatText('COMBO x3!', { x: p.x, y: p.y - 30 }, '#ff7b00', 40), 180);
      setTimeout(() => floatText('🔥 FEVER MODE!', { x: innerWidth / 2, y: innerHeight * 0.35 }, '#ffd60a', 48), 380);
    } else if (n > 3 && n % 2 === 1 && !quiet) setTimeout(() => floatText(`COMBO x${n}!`, { x: p.x, y: p.y - 30 }, '#ff7b00', 34), 180);
    if (n >= 3) { const pet = PETS.find(o => o.id === st.pet), arr = pet ? pet.say.concat(GENERIC) : GENERIC; petHop(arr[Math.floor(Math.random() * arr.length)].replace('{n}', n)); }
    else petHop('');
    emitLive(); return m;
  },
  /* Trả lời sai: nếu Khiên đang bật → chặn (trả về false = không bị phạt). Ngược lại mất chuỗi, tắt Fever, rung. Trả về true = bị phạt */
  wrong({ who = 'me', at, big = false } = {}) {
    if (who === 'me' && live.shield) { live.shield = false; floatText('🛡️ BLOCKED!', spot(at), '#9be7ff', 38); emitLive(); return false; }
    const had = live.fever[who]; live.streak[who] = 0; live.fever[who] = false;
    if (had) floatText('Hết FEVER…', { x: innerWidth / 2, y: innerHeight * 0.35 }, '#cbd5e1', 30);
    shake(big ? 10 : 6); emitLive(); return true;
  },
  /* Hết giờ / không trả lời: chỉ đứt chuỗi (Khiên không dùng cho hết giờ) */
  miss({ who = 'me' } = {}) { live.streak[who] = 0; live.fever[who] = false; emitLive(); },
  win() { confetti(); petHop('Chiến thắng! 🎉'); },
  boom: big => shake(big ? 12 : 7),
  float: floatText,
  /* Kỹ năng: mỗi lượt chơi mỗi loại 1 lần */
  resetRun(whos = ['me']) { live.used = {}; live.shield = false; whos.forEach(w => { live.streak[w] = 0; live.fever[w] = false; }); clearTimeout(freezeTimer); if (live.frozenUntil) { live.paused += Math.max(0, performance.now() - live.freezeStart); live.frozenUntil = 0; } if (freezeEl) freezeEl.style.display = 'none'; emitLive(); },
  used: k => !!live.used[k],
  shieldOn: () => live.shield,
  use(k) { if (live.used[k]) return false; live.used[k] = true;
    if (k === 'shield') { live.shield = true; floatText('🛡️ KHIÊN BẬT!', null, '#9be7ff', 30); }
    if (k === 'freeze') { Juice.now(); live.freezeStart = performance.now(); live.frozenUntil = live.freezeStart + FREEZE_MS; floatText('❄️ ĐÓNG BĂNG!', null, '#9be7ff', 34); tickFreeze(); }
    if (k === 'fifty') floatText('✂️ 50:50!', null, '#fff6a0', 30);
    emitLive(); return true; },
  frozen: () => performance.now() < live.frozenUntil,
  /* Đồng hồ game: đứng yên khi đang Đóng Băng (thay cho performance.now() trong game) */
  now() {
    const t = performance.now();
    if (live.frozenUntil && t >= live.frozenUntil) { live.paused += live.frozenUntil - live.freezeStart; live.frozenUntil = 0; }
    return t - live.paused - (live.frozenUntil ? t - live.freezeStart : 0);
  },
  /* Chọn các đáp án sai để ẩn (50:50): ẩn 2 nếu có ≥4 lựa chọn, ẩn 1 nếu có 3; câu 2 lựa chọn không dùng được */
  hideFor(n, good) { const bad = [...Array(n).keys()].filter(i => i !== good).sort(() => Math.random() - 0.5); return bad.slice(0, n >= 4 ? 2 : n === 3 ? 1 : 0); },
  /* Cửa hàng */
  buySkin(id) { const s = SKINS.find(o => o.id === id); if (!s || st.skins.includes(id) || st.coins < s.price) return false; st = { ...st, coins: st.coins - s.price, skins: [...st.skins, id], skin: id }; emit(); return true; },
  equipSkin(id) { if (!st.skins.includes(id)) return; st = { ...st, skin: id }; emit(); },
  hatch() { if (st.coins < EGG) return null; const p = PETS[Math.floor(Math.random() * PETS.length)], dup = st.pets.includes(p.id);
    st = { ...st, coins: st.coins - EGG + (dup ? DUP_BACK : 0), pets: dup ? st.pets : [...st.pets, p.id], pet: p.id }; emit(); drawPetCanvas(); return { pet: p, dup }; },
  equipPet(id) { st = { ...st, pet: id }; emit(); drawPetCanvas(); },
};

/* Vẽ nhân vật/xe tăng/phi thuyền theo skin đang trang bị. draw(g) chỉ vẽ đúng hình nhân vật. at = {x,y} (toạ độ logic) để thêm hiệu ứng */
const offs = {};
export function skinDraw(g, draw, at) {
  const sk = SKINS.find(o => o.id === st.skin) || SKINS[0];
  if (!sk.tint) return draw(g);
  const cv = g.canvas, k = cv.width + 'x' + cv.height;
  const off = offs[k] || (offs[k] = Object.assign(document.createElement('canvas'), { width: cv.width, height: cv.height }));
  const o = off.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.clearRect(0, 0, off.width, off.height);
  o.setTransform(g.getTransform()); o.imageSmoothingEnabled = g.imageSmoothingEnabled; const res = draw(o);
  o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-atop'; o.globalAlpha = sk.id === 'neon' ? 0.5 : 0.45; o.fillStyle = sk.tint; o.fillRect(0, 0, off.width, off.height);
  o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1;
  const t = performance.now();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = sk.glow; g.shadowBlur = sk.id === 'neon' ? 10 + 4 * Math.sin(t / 120) : 8;
  if (sk.id === 'neon') g.globalAlpha = 0.85 + 0.15 * Math.sin(t / 70); g.drawImage(off, 0, 0); g.restore();
  if (!at) return res;
  g.save();
  if (sk.fx === 'spark') for (let i = 0; i < 4; i++) { const a = t / 400 + i * 1.57, r = 12 + 3 * Math.sin(t / 200 + i); if (Math.sin(t / 150 + i * 2) > 0.2) { g.fillStyle = '#fff6c0'; g.fillRect(at.x + Math.cos(a) * r - 1, at.y - 10 + Math.sin(a) * r * 0.6 - 1, 2, 2); } }
  if (sk.fx === 'fire') for (let i = 0; i < 6; i++) { const ph = ((t / 500) + i / 6) % 1; g.globalAlpha = 1 - ph; g.fillStyle = ph < 0.4 ? '#ffe066' : '#ff5a1c'; g.fillRect(at.x - 8 + ((i * 5) % 16), at.y - ph * 18, 2, 2); }
  if (sk.fx === 'neon') { g.globalAlpha = 0.5; g.fillStyle = '#ff3df2'; g.fillRect(at.x - 10, at.y - 2 + Math.round(Math.sin(t / 90) * 3), 20, 1); }
  g.restore(); return res;
}

/* ---------- React ---------- */
export function useJuice() {
  const [, f] = useState(0);
  useEffect(() => { const u = () => f(x => x + 1); subs.add(u); liveSubs.add(u); layer(); return () => { subs.delete(u); liveSubs.delete(u); }; }, []);
  return st;
}
const PB = 'font-pixel text-lg min-h-[40px] px-2 border-2 border-black shadow-[0_0_0_2px_#fff] disabled:opacity-40 disabled:cursor-not-allowed';
/* Thanh 3 kỹ năng. fiftyOk=false khi câu chỉ có 2 lựa chọn; freezeOk=false khi phần chơi không tính giờ */
export function PowerBar({ onFifty, fiftyOk = true, freezeOk = true, className = '' }) {
  useJuice(); const frz = Juice.frozen();
  return (
    <div className={`flex flex-wrap gap-2 justify-center ${className}`} data-powers>
      <button type="button" data-power="fifty" className={`${PB} bg-amber-300 text-amber-950`} disabled={Juice.used('fifty') || !fiftyOk}
        title={fiftyOk ? 'Ẩn 2 đáp án sai' : 'Câu này chỉ có 2 lựa chọn'} onClick={() => { if (Juice.used('fifty')) return; onFifty && onFifty(); Juice.use('fifty'); }}>✂️ 50:50</button>
      <button type="button" data-power="freeze" className={`${PB} ${frz ? 'bg-cyan-200' : 'bg-sky-300'} text-sky-950`} disabled={Juice.used('freeze') || !freezeOk}
        title={freezeOk ? 'Dừng đồng hồ / tốc độ rơi 8 giây' : 'Phần này không tính giờ'} onClick={() => Juice.use('freeze')}>❄️ Đóng Băng</button>
      <button type="button" data-power="shield" className={`${PB} ${Juice.shieldOn() ? 'bg-emerald-200 animate-pulse' : 'bg-emerald-400'} text-emerald-950`} disabled={Juice.used('shield')}
        title="Chặn 1 lần trả lời sai" onClick={() => Juice.use('shield')}>🛡️ {Juice.shieldOn() ? 'Khiên BẬT' : 'Khiên'}</button>
    </div>
  );
}
function PetCanvas({ id, size = 48, sil = false, className = '' }) {
  const ref = React.useRef(null);
  useEffect(() => { paintPet(ref.current, id, sil); }, [id, sil]);
  return <canvas ref={ref} width={size} height={size} className={className} style={{ width: size, height: size, imageRendering: 'pixelated' }} />;
}
/* Xem trước skin: phi thuyền pixel nhỏ tô màu skin */
const SHIP = ['....ww....', '...wwww...', '...wkkw...', '..wwwwww..', '.wwwwwwww.', 'wwwwwwwwww', 'ww.wwww.ww', '....ff....'];
function SkinPreview({ sk }) {
  const ref = React.useRef(null);
  useEffect(() => { const g = ref.current.getContext('2d'); g.clearRect(0, 0, 60, 48); const base = sk.tint || '#cbd5e1';
    SHIP.forEach((r, y) => [...r].forEach((c, x) => { if (c === '.') return; g.fillStyle = c === 'k' ? '#1b1533' : c === 'f' ? (sk.id === 'dragon' ? '#ff7b00' : sk.id === 'neon' ? '#ff3df2' : '#ffd166') : base; g.fillRect(5 + x * 5, 4 + y * 5, 5, 5); })); }, [sk]);
  return <canvas ref={ref} width={60} height={48} style={{ width: 60, height: 48, imageRendering: 'pixelated', filter: sk.glow ? `drop-shadow(0 0 6px ${sk.glow})` : 'none' }} />;
}
export function ShopModal({ onClose }) {
  const s = useJuice(); const [tab, setTab] = useState('skin'); const [egg, setEgg] = useState(null);   // null | 'shake' | {pet,dup}
  useEffect(() => { const k = e => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  const hatch = () => { if (s.coins < EGG || egg === 'shake') return; setEgg('shake'); setTimeout(() => { const r = Juice.hatch(); setEgg(r); if (r) confetti(60); }, 1500); };
  const TB = a => `font-pixel text-xl min-h-[44px] px-3 flex-1 ${a ? 'bg-yellow-300 text-amber-950' : 'bg-slate-800 text-slate-300'}`;
  return (
    <div className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-2" role="dialog" aria-modal="true" aria-label="Cửa hàng và Gacha" onClick={e => e.target === e.currentTarget && onClose()} data-shop>
      <div className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto bg-slate-900 border-4 border-white shadow-[8px_8px_0_#000]">
        <div className="flex items-center gap-2 px-3 py-2 bg-indigo-950 border-b-4 border-white">
          <h2 className="font-pixel text-2xl text-yellow-300 flex-1">🛒 CỬA HÀNG & GACHA</h2>
          <span className="font-pixel text-2xl text-yellow-200" data-coins-modal>🪙 {s.coins}</span>
          <button type="button" className="font-pixel text-2xl min-w-[44px] min-h-[44px] bg-rose-600 text-white shadow-[0_0_0_3px_#fff]" onClick={onClose} aria-label="Đóng">✕</button>
        </div>
        <div className="flex shadow-[0_4px_0_#fff]"><button type="button" className={TB(tab === 'skin')} onClick={() => setTab('skin')} data-tab="skin">🎨 Skin</button><button type="button" className={TB(tab === 'gacha')} onClick={() => setTab('gacha')} data-tab="gacha">🥚 Gacha Trứng Bí Ẩn</button></div>
        {tab === 'skin' ? (
          <div className="p-3 grid sm:grid-cols-2 gap-3" data-skins>
            <p className="sm:col-span-2 text-sm text-slate-300">Skin đổi màu & hiệu ứng cho nhân vật của em: xe tăng / võ sĩ ở Đấu Trường, phi thuyền, khẩu pháo, thuyền câu, tháp canh, búa.</p>
            {SKINS.map(sk => { const own = s.skins.includes(sk.id), on = s.skin === sk.id;
              return (
                <div key={sk.id} className={`flex items-center gap-3 border-4 p-2 ${on ? 'border-yellow-300 bg-slate-800' : 'border-slate-600 bg-slate-950'}`} data-skin={sk.id}>
                  <SkinPreview sk={sk} />
                  <div className="flex-1"><p className="font-pixel text-2xl text-white leading-none">{sk.name}</p><p className="text-xs text-slate-400">{sk.desc}</p></div>
                  {on ? <span className="font-pixel text-xl text-yellow-300">✔ ĐANG DÙNG</span>
                    : own ? <button type="button" className="font-pixel text-xl min-h-[44px] px-3 bg-emerald-400 text-emerald-950 shadow-[0_0_0_3px_#000]" onClick={() => Juice.equipSkin(sk.id)}>TRANG BỊ</button>
                      : <button type="button" disabled={s.coins < sk.price} className="font-pixel text-xl min-h-[44px] px-3 bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000] disabled:opacity-40" onClick={() => Juice.buySkin(sk.id)} data-buy={sk.id}>MUA 🪙{sk.price}</button>}
                </div>); })}
          </div>
        ) : (
          <div className="p-3" data-gacha>
            <div className="flex flex-col items-center gap-2 py-2">
              <div className="h-[120px] flex items-center justify-center">
                {egg && egg !== 'shake'
                  ? <div className="juice-pop text-center"><PetCanvas id={egg.pet.id} size={96} /><p className="font-pixel text-2xl text-yellow-300">{egg.pet.name}{egg.dup ? ` · đã có, hoàn ${DUP_BACK} xu` : ' · MỚI!'}</p></div>
                  : <svg width="80" height="100" viewBox="0 0 16 20" className={egg === 'shake' ? 'juice-egg' : ''} style={{ imageRendering: 'pixelated' }} aria-hidden="true">
                    <path d="M6 1h4v1h2v2h1v3h1v8h-1v2h-1v1h-2v1H6v-1H4v-1H3v-2H2V7h1V4h1V2h2z" fill="#fff4d6" stroke="#000" strokeWidth=".6" />
                    <rect x="5" y="7" width="2" height="2" fill="#ff7bac" /><rect x="10" y="10" width="2" height="2" fill="#5ac8fa" /><rect x="6" y="13" width="2" height="2" fill="#ffd60a" /><rect x="9" y="4" width="2" height="2" fill="#7ee081" /></svg>}
              </div>
              <button type="button" className="font-pixel text-2xl min-h-[48px] px-4 bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000] disabled:opacity-40" disabled={s.coins < EGG || egg === 'shake'} onClick={hatch} data-hatch>🥚 ẤP TRỨNG · 🪙{EGG}</button>
              <p className="text-xs text-slate-400">Nở ngẫu nhiên 1 trong 6 thú cưng. Trùng con đã có được hoàn {DUP_BACK} xu.</p>
            </div>
            <p className="font-pixel text-xl text-white mt-2">Bộ sưu tập ({s.pets.length}/6) — chạm để trang bị:</p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-1" data-pets>
              {PETS.map(p => { const own = s.pets.includes(p.id), on = s.pet === p.id;
                return <button key={p.id} type="button" disabled={!own} onClick={() => Juice.equipPet(on ? null : p.id)} data-pet={p.id}
                  className={`flex flex-col items-center p-1 border-4 ${on ? 'border-yellow-300 bg-slate-800' : 'border-slate-600 bg-slate-950'} disabled:opacity-60`}>
                  <PetCanvas id={p.id} size={48} sil={!own} /><span className="font-pixel text-lg text-white leading-none">{own ? p.name : '???'}</span>{on && <span className="text-[11px] text-yellow-300">đang theo</span>}</button>; })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
/* Nút trên header: 🪙 xu + 🛒 Cửa Hàng & Gacha */
export function JuiceHeader({ className = '' }) {
  const s = useJuice(); const [open, setOpen] = useState(false); const close = React.useCallback(() => setOpen(false), []);
  return (<>
    <span className={`font-pixel text-xl min-h-[44px] px-1.5 inline-flex items-center whitespace-nowrap bg-amber-950 text-yellow-300 shadow-[0_0_0_3px_#ffd166] ${className}`} data-coins={s.coins} aria-label={`${s.coins} xu`}>🪙 {s.coins}</span>
    <button type="button" className={`font-pixel text-xl min-h-[44px] min-w-[44px] px-2 inline-flex items-center justify-center whitespace-nowrap bg-fuchsia-700 text-white shadow-[0_0_0_3px_#fff] hover:bg-fuchsia-600 ${className}`} onClick={() => setOpen(true)} data-shop-btn aria-label="Cửa Hàng và Gacha">🛒<span className="hidden 2xl:inline ml-1">Cửa Hàng & Gacha</span></button>
    {open && <ShopModal onClose={close} />}
  </>);
}
