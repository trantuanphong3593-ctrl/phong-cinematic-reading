/* 🎮 GAME JUICE dùng chung cho mọi bài:
   - Xu chung (localStorage 'rq-juice-v1', dùng chung giữa các bài), cửa hàng Skin, Gacha trứng 6 thú cưng pixel
   - Fever Mode: đúng 3 câu liên tiếp → x2 điểm & xu, viền khung game đổi màu; sai 1 câu → tắt
   - 3 kỹ năng mỗi lượt chơi: ✂️ 50:50, ❄️ Đóng Băng 8 giây (đồng hồ game Juice.now() đứng yên), 🛡️ Khiên chặn 1 lần sai
   - Chữ bay lên, rung màn hình, pháo giấy pixel, thú cưng nhảy lên + bong bóng thoại khi combo
   Khung game cần gắn thuộc tính data-juice-frame (viền phát sáng, vị trí thú cưng, vị trí chữ bay mặc định). */
import React, { useEffect, useState } from 'react';

const KEY = 'rq-juice-v1';
const BASE = { coins: 0, skins: ['default'], skin: 'default', pets: [], pet: null, egg: null, lv: {}, stars: {}, cookies: 0, tickets: 0, pet2: null, xp: {}, nick: {}, acc: [], wear: {}, hap: {}, theme: 'dark', day: null, streak: { n: 0, last: '' } };
import PETS_IMG from './img/pets16.png';   // Canva 19–22/12: 16 loài, mỗi ô 64x80 (tools/juice/gen-pets16.py)
import ACC_IMG from './img/petacc.png';   // kính râm, mũ phù thủy, khăn đỏ, cánh thiên thần, bóng, tim (ô 64x44)
import { PETS, GROUPS, ACCS } from './pets.js';
import ITEMS_IMG from './img/items.png';   // Canva 22/12: ổ rơm, bánh quy, sao, vé, vương miện, nơ, khăn, chuông
import { makeSkinFx, Lite, PAL as SKIN_PAL } from './skinfx.js';
import { PetSanctuary, NestChip, QuestButton, ThemePicker, SkinDemo } from './PetRoom.jsx';
import EGGS_IMG from './img/eggs.png';     // trứng đồng, bạc, vàng, kim cương
export const COIN = 10, FREEZE_MS = 8000, EGG = 50, DUP_BACK = 20;   // EGG / DUP_BACK: giữ tên cũ cho mã khác
export const SKINS = [
  { id: 'default', name: 'Mặc định', price: 0, tint: null, glow: null, fx: '', desc: 'Màu gốc của nhân vật' },
  { id: 'gold', name: 'Hoàng Kim', price: 150, tint: '#ffcf33', glow: '#fff1a0', fx: 'spark', desc: 'Ánh vàng lấp lánh' },
  { id: 'neon', name: 'Neon Cyber', price: 200, tint: '#19e3ff', glow: '#ff3df2', fx: 'neon', desc: 'Viền neon xanh – hồng' },
  { id: 'dragon', name: 'Lửa Rồng', price: 300, tint: '#ff4a1c', glow: '#ffae2b', fx: 'fire', desc: 'Lửa cháy rực phía sau' },
];
/* Độ hiếm: T = Thường, H = Hiếm, HT = Huyền thoại. Trùng con đã có → hoàn xu theo độ hiếm */
export const RARITY = { T: { name: 'Thường', col: '#cbd5e1', back: 10 }, H: { name: 'Hiếm', col: '#38bdf8', back: 25 }, HT: { name: 'Huyền thoại', col: '#fbbf24', back: 60 }, TT: { name: 'Thần thoại', col: '#f472b6', back: 60 } };
export const RKEY = ['T', 'H', 'HT', 'TT'];
export { PETS, GROUPS, ACCS };
/* 4 loại trứng: loại nào cũng cần 10 🔥 Điểm Ấm; đắt hơn thì tỉ lệ thú hiếm cao hơn, nhưng trứng Khó / Siêu khó bị lạnh khi trả lời sai */
export const EGGS = [
  { id: 'bronze', lv: 'Dễ', name: 'Trứng Đồng', price: 20, need: 10, cold: 0, rate: [70, 24, 5, 1], col: '#22c55e', img: 0 },
  { id: 'silver', lv: 'Trung bình', name: 'Trứng Bạc', price: 50, need: 10, cold: 0, rate: [50, 30, 15, 5], col: '#38bdf8', img: 1 },
  { id: 'gold', lv: 'Khó', name: 'Trứng Vàng', price: 90, need: 10, cold: 1, rate: [20, 45, 27, 8], col: '#f97316', img: 2 },
  { id: 'diamond', lv: 'Siêu khó', name: 'Trứng Kim Cương', price: 150, need: 10, cold: 2, rate: [5, 40, 40, 15], col: '#f43f5e', img: 3 },
];
const SHEETS = typeof Image === 'undefined' ? [] : [PETS_IMG, ACC_IMG, EGGS_IMG, ITEMS_IMG].map(src => { const im = new Image(); im.src = src; return im; });
/* Đồng hành đôi: thú chính (pet) + thú phụ (pet2) đều có tác dụng */
const team = () => [st.pet, st.pet2].filter(Boolean);
const petOn = (...ids) => ids.some(i => i === st.pet || i === st.pet2);
const petSum = k => team().reduce((a, id) => { const p = PETS.find(o => o.id === id), v = p && p[k]; return a + (Array.isArray(v) ? v[lvOf(id) - 1] : v || 0); }, 0);
export const WARM = 10, COOKIE = 20;
export const ITEM = { nest: 0, cookie: 1, star: 2, ticket: 3, crown: 4, bow: 5, scarf: 6, bell: 7 };
/* Lên cấp: Bánh Quy +10 XP (đầy thanh thì tiến hóa), hoặc dùng Sao Tiến Hóa của đúng loài để lên ngay */
export const XP_COOKIE = 10, XPNEED = { 1: 30, 2: 60 }, STARNEED = { 1: 1, 2: 2 }, MERGE = 3;
export const RARE_RATE = [0, 65, 27, 8];   // Trứng Hiếm (vé điểm danh ngày 7)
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
  { id: 'dark', name: 'Cổ điển', cols: ['#07060f', '#ffffff', '#fde047'] },
  { id: 'gold', name: 'Hoàng Kim', cols: ['#2a1c04', '#ffcf33', '#fff1a0'] },
  { id: 'trungthu', name: 'Trung Thu', cols: ['#0e1240', '#ffb03a', '#ff6a5a'] },
  { id: 'rung', name: 'Rừng Xanh', cols: ['#0c2e1c', '#8fd66a', '#ffe98a'] },
  { id: 'gb', name: 'GameBoy Green', cols: ['#0f2410', '#9bbc0f', '#e0f8d0'] },
  { id: 'sunset', name: 'Sunset Retro', cols: ['#2a0f3a', '#ff9e6d', '#ffd166'] },
];
const ymd = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const GENERIC = ['Combo x{n}! Quá đỉnh!', 'Tuyệt vời! Cứ thế nhé!'];
const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Kho dữ liệu ---------- */
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s.coins === 'number') return fix({ ...BASE, ...s }); } catch (e) { /* bỏ qua */ }
  return { ...BASE };
}
/* Trứng ấp dở từ bản cũ (5 / 12 / 20 / 30 câu) → quy về thang 10 Điểm Ấm */
function fix(s) { if (s.egg && s.egg.need !== WARM) s.egg = { ...s.egg, prog: Math.min(WARM, Math.floor(s.egg.prog / s.egg.need * WARM)), need: WARM }; return s; }
let st = load();
const root = typeof document === 'undefined' ? null : document.documentElement;
const theme = () => { if (root) root.setAttribute('data-rqt', st.theme || 'dark'); };
theme();
const subs = new Set();
const emit = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* bỏ qua */ } subs.forEach(f => f()); };
const live = { streak: {}, fever: {}, shield: 0, used: {}, frozenUntil: 0, freezeStart: 0, paused: 0, sharkUsed: false, inGame: false };
const liveSubs = new Set();
const emitLive = () => { liveSubs.forEach(f => f()); syncFever(); };

/* ---------- Lớp hiệu ứng DOM (chữ bay, pháo giấy, thú cưng, banner) ---------- */
let L = null, petCv = null, petWrap = null, petCv2 = null, petWrap2 = null, bubble = null, feverEl = null, freezeEl = null, lastPtr = { x: 0, y: 0, t: 0 };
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
.jpet{position:fixed;left:0;top:0;width:64px;height:64px;display:none;will-change:transform}
.jpet .pb{position:absolute;left:0;top:0;width:64px;height:64px;transform-origin:50% 100%}
.jpet canvas{position:relative;display:block;width:64px;height:64px;image-rendering:pixelated;animation:jpIdle 1.6s ease-in-out infinite}
.jpet.hop canvas{animation:jpHop .55s ease-out 2}
.jpet.lv3 .pb:before,.pet-aura:before{content:'';position:absolute;left:-15%;top:-5%;width:130%;height:115%;border-radius:50%;background:radial-gradient(circle,rgba(255,226,110,.75) 0%,rgba(255,160,60,.35) 45%,rgba(255,160,60,0) 70%);animation:jpAura 1.8s ease-in-out infinite}
.jpet.rb .pb:before,.pet-rb:before{content:'';position:absolute;left:-15%;top:-5%;width:130%;height:115%;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,0) 34%,rgba(255,70,90,.75) 40%,rgba(255,190,50,.75) 46%,rgba(120,240,120,.75) 52%,rgba(70,190,255,.75) 58%,rgba(190,110,255,.7) 64%,rgba(190,110,255,0) 70%);animation:jpAura 2.2s ease-in-out infinite}
.jpet.fly canvas{animation:jpFly 1.1s ease-in-out infinite}
@keyframes jpFly{50%{transform:translateY(-7px)}}
@keyframes jpAura{0%,100%{opacity:.45;transform:scale(.92)}50%{opacity:1;transform:scale(1.06)}}
.jpet.love canvas{animation:jpLove .3s ease-in-out 3}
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
html[data-rqt=gold] #rq-edge{display:block;box-shadow:inset 0 0 0 4px #553c10,inset 0 0 0 7px #ffcf33}
html[data-rqt=gold] #root>div{background-color:#2a1c04!important;background-image:radial-gradient(#5a4210 1px,transparent 1.5px)!important}
html[data-rqt=gold] #root header[class*=sticky]{background:#1c1202!important}
html[data-rqt=gold] #root .border-white,html[data-rqt=gold] #root header[class*=sticky]{border-color:#ffcf33!important}
html[data-rqt=gold] #root [class*="shadow-[0_0_0_3px_#fff]"]{box-shadow:0 0 0 3px #ffcf33!important}
html[data-rqt=gold] #root .bg-slate-900,html[data-rqt=gold] #root .bg-slate-950,html[data-rqt=gold] #root .bg-indigo-950{background-color:#3a2808!important}
html[data-rqt=gold] #root .bg-slate-800{background-color:#553c10!important}
html[data-rqt=trungthu] #rq-edge{display:block;box-shadow:inset 0 0 0 4px #2b2f78,inset 0 0 0 7px #ffb03a}
html[data-rqt=trungthu] #root>div{background-color:#0e1240!important;background-image:radial-gradient(circle at 20px 20px,rgba(255,196,90,.32) 1.5px,transparent 2.5px),radial-gradient(circle at 60px 54px,rgba(255,110,90,.26) 1.5px,transparent 2.5px)!important}
html[data-rqt=trungthu] #root header[class*=sticky]{background:#090c2e!important}
html[data-rqt=trungthu] #root .border-white,html[data-rqt=trungthu] #root header[class*=sticky]{border-color:#ffb03a!important}
html[data-rqt=trungthu] #root [class*="shadow-[0_0_0_3px_#fff]"]{box-shadow:0 0 0 3px #ffb03a!important}
html[data-rqt=trungthu] #root .bg-slate-900,html[data-rqt=trungthu] #root .bg-slate-950,html[data-rqt=trungthu] #root .bg-indigo-950{background-color:#1a1f5c!important}
html[data-rqt=trungthu] #root .bg-slate-800{background-color:#2b2f78!important}
html[data-rqt=rung] #rq-edge{display:block;box-shadow:inset 0 0 0 4px #1e5c38,inset 0 0 0 7px #8fd66a}
html[data-rqt=rung] #root>div{background-color:#0c2e1c!important;background-image:repeating-linear-gradient(45deg,rgba(143,214,106,.09) 0 3px,transparent 3px 16px)!important}
html[data-rqt=rung] #root header[class*=sticky]{background:#082214!important}
html[data-rqt=rung] #root .border-white,html[data-rqt=rung] #root header[class*=sticky]{border-color:#8fd66a!important}
html[data-rqt=rung] #root [class*="shadow-[0_0_0_3px_#fff]"]{box-shadow:0 0 0 3px #8fd66a!important}
html[data-rqt=rung] #root .bg-slate-900,html[data-rqt=rung] #root .bg-slate-950,html[data-rqt=rung] #root .bg-indigo-950{background-color:#14452a!important}
html[data-rqt=rung] #root .bg-slate-800{background-color:#1e5c38!important}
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
header[class*=sticky]{background:#000}
@media (max-width:639px){header[class*=sticky]>nav{order:5}}
@keyframes jpIdle{50%{transform:translateY(-3px)}}
@keyframes jpHop{0%,100%{transform:translateY(0)}40%{transform:translateY(-22px) rotate(-8deg)}70%{transform:translateY(-6px)}}
#juice-bubble{position:absolute;z-index:2;right:46px;bottom:52px;background:#fff;color:#1b1533;border:3px solid #000;padding:2px 8px;font-size:20px;white-space:nowrap;display:none;box-shadow:3px 3px 0 #000}
#juice-bubble.fl{right:auto;left:46px}
#juice-bubble.fl:after{right:auto;left:-15px;border-left-color:transparent;border-right-color:#000}
#juice-bubble:after{content:'';position:absolute;right:-9px;bottom:4px;border:6px solid transparent;border-left-color:#000}
.juice-egg{animation:jeShake .12s linear infinite}
@keyframes jeShake{0%{transform:rotate(-12deg)}50%{transform:rotate(12deg)}100%{transform:rotate(-12deg)}}
.juice-pop{animation:jePop .45s ease-out}
.juice-wob{animation:jeWob 1.6s ease-in-out infinite;transform-origin:50% 90%}
@keyframes jeWob{0%,100%{transform:rotate(0)}20%{transform:rotate(-5deg)}40%{transform:rotate(4deg)}60%{transform:rotate(-2deg)}}
.juice-ready{animation:jeShake .25s linear infinite;filter:drop-shadow(0 0 10px #fff6a0) drop-shadow(0 0 20px #ffd166)}
.juice-rays{position:absolute;inset:-40%;border-radius:50%;animation:jeSpin 4s linear infinite;opacity:.55}
@keyframes jeSpin{to{transform:rotate(360deg)}}
.juice-rb{border-image:linear-gradient(90deg,#ff3d3d,#ffd60a,#2bff88,#3db7ff,#ff3df2) 1;animation:jeHue 3s linear infinite}
@keyframes jeHue{to{filter:hue-rotate(360deg)}}
.juice-flash{animation:jeFlash .5s ease-out forwards}
@keyframes jeFlash{0%{opacity:1}100%{opacity:0}}
@keyframes jePop{0%{transform:scale(.2)}70%{transform:scale(1.25)}100%{transform:scale(1)}}`;
  document.head.appendChild(css);
  L = document.createElement('div'); L.id = 'juice-layer'; document.body.appendChild(L);
  feverEl = document.createElement('div'); feverEl.id = 'juice-fever'; feverEl.textContent = '🔥 x2 FEVER!'; L.appendChild(feverEl);
  freezeEl = document.createElement('div'); freezeEl.id = 'juice-freeze'; L.appendChild(freezeEl);
  const mkPet = id => { const w = document.createElement('div'), b = document.createElement('div'), c = document.createElement('canvas'); w.id = id; w.className = 'jpet'; b.className = 'pb'; c.width = c.height = 128; b.appendChild(c); w.appendChild(b); return [w, c]; };
  [petWrap2, petCv2] = mkPet('juice-pet2'); [petWrap, petCv] = mkPet('juice-pet');
  bubble = document.createElement('div'); bubble.id = 'juice-bubble'; petWrap.appendChild(bubble); L.appendChild(petWrap2); L.appendChild(petWrap);
  const edge = document.createElement('div'); edge.id = 'rq-edge'; document.body.appendChild(edge);
  /* Xoa đầu thú cưng: chỉ nghe chạm đúng vị trí con thú, không chặn cú chạm của game / nút đáp án bên dưới */
  addEventListener('pointerdown', e => { lastPtr = { x: e.clientX, y: e.clientY, t: performance.now() };
    if (document.querySelector('[role=dialog]') || (e.target.closest && e.target.closest('button,a,input'))) return;
    [[petWrap, st.pet], [petWrap2, st.pet2]].some(([w, id]) => { if (!id || w.style.display !== 'block') return false; const r = w.getBoundingClientRect(), k = follow.on ? 0.3 : 0; if (e.clientX < r.left + r.width * k || e.clientX > r.right - r.width * k || e.clientY < r.top + r.height * k || e.clientY > r.bottom) return false; strokePet(w, id); return true; }); }, true);
  rollDay(); addEventListener('visibilitychange', () => { if (!document.hidden) rollDay(); });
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
/* Vẽ 1 ô trong tờ ảnh (thú cưng / trứng) vừa khung canvas, canh đáy. sil = bóng đen (chưa sở hữu) */
export function paintCell(cv, sheet, n, k, sil = false) {
  const im = SHEETS[sheet]; if (!cv || !im) return; const g = cv.getContext('2d');
  if (!im.complete || !im.naturalWidth) { im.addEventListener('load', () => paintCell(cv, sheet, n, k, sil), { once: true }); return; }
  const cw = im.naturalWidth / n, ch = im.naturalHeight, sc = Math.min(cv.width / cw, cv.height / ch), w = cw * sc, h = ch * sc;
  g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false; g.drawImage(im, k * cw, 0, cw, ch, (cv.width - w) / 2, cv.height - h, w, h);
  if (sil) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1e1b3a'; g.fillRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'source-over'; }
}
const cell1 = (sheet, n, k) => { const im = SHEETS[sheet]; if (!im || !im.complete || !im.naturalWidth) return null; const w = im.naturalWidth / n; return [im, k * w, 0, w, im.naturalHeight]; };
export const lvOf = id => (st.lv || {})[id] || 1;
/* Vẽ thú cưng trong ô vuông 64x64 (chân ở đáy). Lv1 nhỏ · Lv2 lớn hơn + phụ kiện riêng của loài · Lv3 lớn nhất + vương miện + lấp lánh.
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
let strokeT = 0;
function strokePet(w, id) {
  if (performance.now() - strokeT < 1200) return; strokeT = performance.now(); const r = w.getBoundingClientRect(); hearts(r.left + r.width / 2, r.top + 8);
  if (w === petWrap) petHop(LOVE[Math.floor(Math.random() * LOVE.length)]); addHap(id, 5); emit();
  const cv = w === petWrap ? petCv : petCv2; paintPet(cv, id, false, lvOf(id), wearOf(id), true); clearTimeout(cv.__t); cv.__t = setTimeout(drawPetCanvas, 1800);
  w.classList.remove('hop', 'love'); void w.offsetWidth; w.classList.add('love'); setTimeout(() => w.classList.remove('love'), 950);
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
function drawPetCanvas() {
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
  [[petWrap, f.m, sz, st.pet], [petWrap2, f.s, sz * 0.8, st.pet2]].forEach(([w, p, z, id]) => { if (!id) { w.style.display = 'none'; return; } w.style.display = 'block'; w.style.transform = `translate(${(f.r.left + p.x * k - 32).toFixed(1)}px,${(f.r.top + p.y * k - 64).toFixed(1)}px)`; w.querySelector('.pb').style.transform = `scale(${z.toFixed(2)})`; });
  bubble.classList.toggle('fl', f.r.left + f.m.x * k < innerWidth / 2);
}
function placePet() {
  if (!petWrap) return; const dlg = !!document.querySelector('[role=dialog]'), fr = dlg ? null : frameEl(); feverEl.style.opacity = freezeEl.style.opacity = dlg || !fr ? 0 : 1;   // đang mở bảng thì ẩn chữ FEVER và thú
  follow.hide = dlg; if (dlg) { petWrap.style.display = petWrap2.style.display = 'none'; return; }
  if (fr) { const r = fr.getBoundingClientRect(), hd = document.querySelector('header.sticky, header[class*="sticky"]'), top = Math.max(r.top + r.height * 0.09 + 4, hd ? hd.getBoundingClientRect().bottom + 6 : 6), cx = r.left + r.width / 2;
    feverEl.style.visibility = fr.querySelector('[data-over],[data-end]') ? 'hidden' : 'visible'; feverEl.style.top = top + 'px'; feverEl.style.left = cx + 'px'; freezeEl.style.top = (top + 34) + 'px'; freezeEl.style.left = cx + 'px'; }
  if (follow.on && performance.now() - follow.t < 400) return;
  if (!fr) { petWrap.style.display = petWrap2.style.display = 'none'; return; }
  const r = fr.getBoundingClientRect(), y = Math.max(r.top + 4, Math.min(r.bottom, innerHeight) - 70), small = r.width < 500 ? 0.8 : 1;
  [[petWrap, 68, small, st.pet], [petWrap2, 68 + 46 * small, small * 0.72, st.pet2]].forEach(([w, off, z, id]) => { w.style.display = id ? 'block' : 'none'; w.style.transform = `translate(${r.right - off}px,${y}px)`; w.querySelector('.pb').style.transform = `scale(${z})`; });
  bubble.classList.remove('fl');
}
function petHop(text) {
  if (!layer() || !st.pet) return; if (!follow.on) placePet();
  petWrap.classList.remove('hop'); void petWrap.offsetWidth; petWrap.classList.add('hop'); if (st.pet2) setTimeout(() => { petWrap2.classList.remove('hop'); void petWrap2.offsetWidth; petWrap2.classList.add('hop'); setTimeout(() => petWrap2.classList.remove('hop'), 1150); }, 140);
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
  addCookies(n) { st = { ...st, cookies: st.cookies + n }; emit(); },   // 📒 Sổ từ / Boss Unit tặng Bánh Quy
  onRight(f) { live.onRight = f; },   // Khu Vui Chơi báo câu vừa đúng cho 📒 Sổ từ
  addCoins(n) { st = { ...st, coins: Math.max(0, st.coins + n) }; emit(); },
  mult: (who = 'me') => (live.fever[who] ? 2 : 1),
  fever: (who = 'me') => !!live.fever[who],
  streak: (who = 'me') => live.streak[who] || 0,
  /* Trả lời đúng: +10 xu (x2 khi Fever), chữ bay, combo 3 → Fever. Trả về hệ số nhân điểm (1 hoặc 2) */
  correct({ who = 'me', points = 0, at, quiet = false, coins = true } = {}) {
    const m = live.fever[who] ? 2 : 1, n = (live.streak[who] || 0) + 1; live.streak[who] = n;
    const me = who === 'me'; if (me && live.onRight) live.onRight();
    const bonus = me ? Math.round(COIN * m * petSum('eco') / 100) : 0;
    if (coins) Juice.addCoins(COIN * m + bonus);
    if (me && st.egg && st.egg.prog < st.egg.need) { const e = { ...st.egg, prog: Math.min(st.egg.need, st.egg.prog + m + petSum('warm')) }; st = { ...st, egg: e }; emit(); if (e.prog >= e.need) setTimeout(() => floatText('🐣 TRỨNG ĐÃ SẴN SÀNG NỞ!', { x: innerWidth / 2, y: innerHeight * 0.3 }, '#fff6a0', 34), 700); }
    const p = spot(at);
    if (!quiet) floatText(points ? `+${points * m}!` : `+${COIN * m + bonus} 🪙`, p, m > 1 ? '#ffb703' : '#fff6a0');
    if (points && coins && !quiet) setTimeout(() => floatText(`+${COIN * m + bonus} 🪙`, { x: p.x + 40, y: p.y + 10 }, '#ffe066', 24), 120);
    if (me) { quest('ok'); if (live.inGame) quest('game'); }
    const need = me && petSum('fever') ? 2 : 3;
    if (n >= need && !live.fever[who]) {
      live.fever[who] = true; if (me) quest('fever');
      setTimeout(() => floatText(`COMBO x${n}!`, { x: p.x, y: p.y - 30 }, '#ff7b00', 40), 180);
      setTimeout(() => floatText('🔥 FEVER MODE!', { x: innerWidth / 2, y: innerHeight * 0.35 }, '#ffd60a', 48), 380);
    } else if (n > 3 && n % 2 === 1 && !quiet) setTimeout(() => floatText(`COMBO x${n}!`, { x: p.x, y: p.y - 30 }, '#ff7b00', 34), 180);
    if (n >= need) { const pet = PETS.find(o => o.id === st.pet), arr = pet ? pet.say.concat(GENERIC) : GENERIC; petHop(arr[Math.floor(Math.random() * arr.length)].replace('{n}', n)); }
    else petHop('');
    emitLive(); return m;
  },
  /* Trả lời sai: nếu Khiên đang bật → chặn (trả về false = không bị phạt). Ngược lại mất chuỗi, tắt Fever, rung. Trả về true = bị phạt */
  wrong({ who = 'me', at, big = false } = {}) {
    if (who === 'me' && live.shield > 0) { live.shield--; floatText('🛡️ BLOCKED!', spot(at), '#9be7ff', 38); emitLive(); return false; }
    /* Nhóm Bảo hộ: có tỉ lệ tự chặn (không áp dụng khi 2 người đấu nhau) */
    if (who === 'me' && !live.fair && petSum('guard') && Math.random() * 100 < petSum('guard')) { const g = team().find(id => (PETS.find(p => p.id === id) || {}).guard); floatText(`🛡️ ${nameOf(g)} CHẶN GIÚP!`, spot(at), '#8af0a0', 32); petHop('Để tớ đỡ cho!'); emitLive(); return false; }
    if (who === 'me' && st.egg && !st.egg.rare && EGGS.find(e => e.id === st.egg.id).cold && st.egg.prog < st.egg.need && st.egg.prog > 0) { const c = EGGS.find(e => e.id === st.egg.id).cold; st = { ...st, egg: { ...st.egg, prog: Math.max(0, st.egg.prog - c) } }; emit(); setTimeout(() => floatText(`🥶 Trứng bị lạnh −${c}`, null, '#9be7ff', 26), 300); }
    if (who === 'me' && live.fever[who] && petOn('shark') && !live.sharkUsed) { live.sharkUsed = true; floatText('🦈 Cá Mập giữ FEVER!', { x: innerWidth / 2, y: innerHeight * 0.35 }, '#7dd3fc', 30); shake(6); emitLive(); return true; }
    const had = live.fever[who]; live.streak[who] = 0; live.fever[who] = false;
    if (had) floatText('Hết FEVER…', { x: innerWidth / 2, y: innerHeight * 0.35 }, '#cbd5e1', 30);
    shake(big ? 10 : 6); emitLive(); return true;
  },
  /* Hết giờ / không trả lời: chỉ đứt chuỗi (Khiên không dùng cho hết giờ) */
  miss({ who = 'me' } = {}) { live.streak[who] = 0; live.fever[who] = false; emitLive(); },
  win() { confetti(); petHop('Chiến thắng! 🎉'); },
  /* Đánh dấu đang ở mini-game / Đấu Trường (cho nhiệm vụ ngày) */
  playing(on, fair = false) { live.inGame = on; live.fair = on && fair; },   // fair: 2 người đấu nhau → tắt kỹ năng ảnh hưởng thắng thua
  /* Gấu Trúc Đỏ: +2 giây đồng hồ (mili giây) */
  clock: () => (live.fair ? 0 : petSum('clock') * 1000),
  /* Nhóm Chiến đấu: +10% sát thương mỗi con khi đấu với máy */
  dmg: () => (live.fair ? 1 : 1 + petSum('dmg') / 100),
  /* Rùa / Cá Mập: vật rơi chậm 10% */
  fall: () => 1 - petSum('slow') / 100,
  /* Skin: vụ nổ khi trúng mục tiêu + vẽ lớp vệt sáng (gọi cuối mỗi khung) */
  hit(x, y) { SFX.hit(st.skin, x, y); },
  skinLayer(g) { SFX.draw(g); moveFollow(); },
  skinClear() { SFX.clear(); },
  boom: big => shake(big ? 12 : 7),
  float: floatText,
  /* Kỹ năng: mỗi lượt chơi mỗi loại 1 lần */
  resetRun(whos = ['me']) { live.used = {}; live.shield = 0; live.sharkUsed = false; if (petOn('corgi') && !live.fair) { live.shield = 1; setTimeout(() => floatText('🐶 Corgi tặng 1 Khiên!', null, '#9be7ff', 26), 400); } whos.forEach(w => { live.streak[w] = 0; live.fever[w] = false; }); clearTimeout(freezeTimer); if (live.frozenUntil) { live.paused += Math.max(0, performance.now() - live.freezeStart); live.frozenUntil = 0; } if (freezeEl) freezeEl.style.display = 'none'; emitLive(); },
  /* Số lần mỗi kỹ năng mỗi lượt: 1 (Cú: 50:50 ×2, Phượng Hoàng: Khiên ×2) */
  rollDay,
  limit: k => ((k === 'fifty' && petOn('owl')) || (k === 'shield' && petOn('phoenix')) ? 2 : 1),
  left: k => Juice.limit(k) - (live.used[k] || 0),
  used: k => Juice.left(k) <= 0,
  shieldOn: () => live.shield > 0,
  use(k) { if (Juice.used(k)) return false; live.used[k] = (live.used[k] || 0) + 1;
    if (k === 'shield') { live.shield++; floatText('🛡️ KHIÊN BẬT!', null, '#9be7ff', 30); }
    if (k === 'freeze') { Juice.now(); live.freezeStart = performance.now(); live.frozenUntil = live.freezeStart + (petOn('turtle') ? 12000 : FREEZE_MS); floatText('❄️ ĐÓNG BĂNG!', null, '#9be7ff', 34); tickFreeze(); }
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
  /* Ấp trứng: mua 1 trứng (mỗi lúc 1 quả), trả lời đúng ở bất kỳ phần chơi nào để tăng tiến độ, đủ thì nở */
  buyEgg(id) { const e = EGGS.find(o => o.id === id); if (!e || st.egg || st.coins < e.price) return false;   /* mua xong trứng vào Ổ Ấp, chưa nở */ st = { ...st, coins: st.coins - e.price, egg: { id, prog: 0, need: e.need } }; emit(); return true; },
  /* Vé điểm danh ngày 7 → Trứng Hiếm (lưu dạng trứng Vàng + cờ rare để các bài chưa nâng cấp vẫn đọc được) */
  useTicket() { if (st.egg || st.tickets < 1) return false; st = { ...st, tickets: st.tickets - 1, egg: { id: 'gold', rare: true, prog: 0, need: WARM } }; emit(); return true; },
  hatch() {
    const eg = st.egg; if (!eg || eg.prog < eg.need) return null; const rate = eggRate(eg);
    let r = Math.random() * 100; let rar = 'T'; for (let i = 0; i < 4; i++) { if ((r -= rate[i]) < 0) { rar = RKEY[i]; break; } }
    const pool = PETS.filter(p => p.rar === rar), p = pool[Math.floor(Math.random() * pool.length)], dup = st.pets.includes(p.id);
    st = { ...st, egg: null, stars: dup ? { ...st.stars, [p.id]: (st.stars[p.id] || 0) + 1 } : st.stars, pets: dup ? st.pets : [...st.pets, p.id], pet: st.pet || p.id, pet2: st.pet && !st.pet2 && st.pet !== p.id ? p.id : st.pet2 }; emit(); drawPetCanvas(); return { pet: p, dup };
  },
  buyCookie() { if (st.coins < COOKIE) return false; st = { ...st, coins: st.coins - COOKIE, cookies: st.cookies + 1 }; emit(); return true; },
  /* Cho ăn: 1 Bánh Quy = +10 XP + vui hơn; đầy XP thì tiến hóa. Trả về 'up' nếu vừa lên cấp */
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
  claim(id) { rollDay(); const q = QUESTS.find(o => o.id === id); if (!q || (st.day[id] || 0) < q.need || st.day.got.includes(id)) return false;
    st = { ...st, coins: st.coins + (q.xu || 0), cookies: st.cookies + (q.cookies || 0), day: { ...st.day, got: [...st.day.got, id] } }; emit(); floatText(q.gift, null, '#ffe066', 34); return true; },
  setTheme(id) { st = { ...st, theme: id }; theme(); emit(); },
  equipPet(id) { Juice.equip(id, 'pet'); },
};

/* Vẽ nhân vật/xe tăng/phi thuyền theo skin đang trang bị. draw(g) chỉ vẽ đúng hình nhân vật. at = {x,y} (toạ độ logic) để thêm hiệu ứng */
const offs = {}, SFX = makeSkinFx();
export function skinDraw(g, draw, at) {
  const sk = SKINS.find(o => o.id === st.skin) || SKINS[0]; if (at && !at.still && !at.nf) followChar(g.canvas, at); if (at && !at.still) SFX.trail(sk.id, at.x + (at.dx || 0) * 9, at.y, at.dx || 0, at.dx ? 0 : 1);
  if (!sk.tint) return draw(g);
  const cv = g.canvas, k = cv.width + 'x' + cv.height;
  const off = offs[k] || (offs[k] = Object.assign(document.createElement('canvas'), { width: cv.width, height: cv.height }));
  const o = off.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; const M = g.getTransform(), bx = at ? Math.max(0, Math.floor((at.x - 48) * M.a + M.e)) : 0, by = at ? Math.max(0, Math.floor((at.y - 66) * M.d + M.f)) : 0, bw = at ? Math.min(off.width - bx, Math.ceil(96 * M.a)) : off.width, bh = at ? Math.min(off.height - by, Math.ceil(80 * M.d)) : off.height;
  if (bw <= 0 || bh <= 0) return draw(g);
  o.clearRect(bx, by, bw, bh); o.save(); o.beginPath(); o.rect(bx, by, bw, bh); o.clip();
  o.setTransform(M); o.imageSmoothingEnabled = g.imageSmoothingEnabled; const res = draw(o);
  o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-atop'; o.globalAlpha = sk.id === 'neon' ? 0.5 : 0.45; o.fillStyle = sk.tint; o.fillRect(bx, by, bw, bh);
  o.restore(); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1;
  const t = performance.now();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (!Lite.on) { g.shadowColor = sk.glow; g.shadowBlur = sk.id === 'neon' ? 10 + 4 * Math.sin(t / 120) : 8; }
  if (sk.id === 'neon') g.globalAlpha = 0.85 + 0.15 * Math.sin(t / 70); g.drawImage(off, bx, by, bw, bh, bx, by, bw, bh); g.restore();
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
        title={fiftyOk ? 'Ẩn 2 đáp án sai' : 'Câu này chỉ có 2 lựa chọn'} onClick={() => { if (Juice.used('fifty')) return; onFifty && onFifty(); Juice.use('fifty'); }}>✂️ 50:50{Juice.limit('fifty') > 1 ? ` ×${Juice.left('fifty')}` : ''}</button>
      <button type="button" data-power="freeze" className={`${PB} ${frz ? 'bg-cyan-200' : 'bg-sky-300'} text-sky-950`} disabled={Juice.used('freeze') || !freezeOk}
        title={freezeOk ? 'Dừng đồng hồ / tốc độ rơi 8 giây' : 'Phần này không tính giờ'} onClick={() => Juice.use('freeze')}>❄️ Đóng Băng</button>
      <button type="button" data-power="shield" className={`${PB} ${Juice.shieldOn() ? 'bg-emerald-200 animate-pulse' : 'bg-emerald-400'} text-emerald-950`} disabled={Juice.used('shield')}
        title="Chặn 1 lần trả lời sai" onClick={() => Juice.use('shield')}>🛡️ {Juice.shieldOn() ? `Khiên BẬT${live.shield > 1 ? ' ×' + live.shield : ''}` : 'Khiên'}{Juice.limit('shield') > 1 && !Juice.shieldOn() ? ` ×${Juice.left('shield')}` : ''}</button>
    </div>
  );
}
export function PetCanvas({ id, size = 48, sil = false, lv, happy = false, aura = true, className = '' }) {
  const ref = React.useRef(null), v = lv || lvOf(id), w = wearOf(id), wk = JSON.stringify(w);
  useEffect(() => { paintPet(ref.current, id, sil, v, w, happy); }, [id, sil, v, wk, happy]); // eslint-disable-line react-hooks/exhaustive-deps
  return <span className={`relative inline-block ${sil || !aura ? '' : id === 'clouddragon' ? 'pet-rb' : v >= 3 ? 'pet-aura' : ''} ${className}`} style={{ width: size, height: size }}><canvas ref={ref} width={size * 2} height={size * 2} style={{ position: 'relative', width: size, height: size }} /></span>;
}
export function AccCanvas({ i, size = 48, sheet = 1, className = '' }) {
  const ref = React.useRef(null); useEffect(() => { paintCell(ref.current, sheet, sheet === 1 ? 6 : 8, i); }, [i, sheet]);
  return <canvas ref={ref} width={size * 2} height={Math.round(size * 1.4)} className={className} style={{ width: size, height: size * 0.7 }} />;
}
export function EggCanvas({ k, size = 64, stage = 0, className = '' }) {
  const ref = React.useRef(null);
  useEffect(() => { paintEgg(ref.current, k, stage); }, [k, stage]);
  return <canvas ref={ref} width={size * 2} height={size * 2} className={className} style={{ width: size, height: size }} />;
}
export function ItemCanvas({ name, size = 32, className = '' }) {
  const ref = React.useRef(null);
  useEffect(() => { paintItem(ref.current, name); }, [name]);
  return <canvas ref={ref} width={size * 2} height={size * 2} className={`inline-block align-middle ${className}`} style={{ width: size, height: size }} />;
}
export const RarBadge = ({ r }) => <span className={`font-pixel text-base leading-none px-1 border-2 ${r === 'TT' ? 'juice-rb' : ''}`} style={{ color: RARITY[r].col, borderColor: r === 'TT' ? undefined : RARITY[r].col }}>{RARITY[r].name}</span>;
function RateBar({ rate }) {
  return (
    <div className="w-full">
      <div className="flex h-3 w-full border-2 border-black">{rate.map((v, i) => <div key={i} style={{ width: v + '%', background: RARITY[RKEY[i]].col }} />)}</div>
      <p className="text-[11px] text-slate-300 leading-tight mt-0.5">Thường {rate[0]}% · <span className="text-sky-300">Hiếm {rate[1]}%</span> · <span className="text-yellow-300">Huyền thoại {rate[2]}%</span> · <span className="text-pink-300">Thần thoại {rate[3]}%</span></p>
    </div>
  );
}
export function ShopModal({ onClose, start = 'skin' }) {
  const s = useJuice(); const [tab, setTab] = useState(start); const [anim, setAnim] = useState(null);   // null | 'shake' | {pet,dup,back}
  useEffect(() => { const k = e => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  const eg = s.egg, E = eg && EGGS.find(o => o.id === eg.id), ready = eg && eg.prog >= eg.need;
  const hatch = () => { if (!ready || anim === 'shake') return; setAnim('shake'); setTimeout(() => { const r = Juice.hatch(); setAnim(r); if (r) { fireworks(r.pet.rar === 'TT' ? 10 : r.pet.rar === 'HT' ? 8 : r.pet.rar === 'H' ? 6 : 5); if (r.pet.rar === 'HT' || r.pet.rar === 'TT') confetti(Lite.on ? 60 : 140); } }, 1600); };
  const TB = a => `font-pixel text-xl min-h-[44px] px-2 flex-1 ${a ? 'bg-yellow-300 text-amber-950' : 'bg-slate-800 text-slate-300'}`;
  const LVC = { 'Dễ': 'bg-green-500', 'Trung bình': 'bg-sky-500', 'Khó': 'bg-orange-500', 'Siêu khó': 'bg-rose-500' };
  return (
    <div className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-2" role="dialog" aria-modal="true" aria-label="Cửa hàng và Gacha" onClick={e => e.target === e.currentTarget && onClose()} data-shop>
      <div className="w-full max-w-3xl max-h-[92dvh] overflow-y-auto bg-gradient-to-b from-indigo-950 via-slate-900 to-slate-950 border-4 border-white shadow-[8px_8px_0_#000]">
        <div className="sticky top-0 z-10 flex items-center gap-2 px-3 py-2 bg-indigo-950 border-b-4 border-white">
          <h2 className="font-pixel text-xl sm:text-2xl text-yellow-300 flex-1 leading-none">🛒 CỬA HÀNG & GACHA</h2>
          <span className="font-pixel text-2xl text-amber-200 inline-flex items-center gap-1" data-cookies={s.cookies}><ItemCanvas name="cookie" size={24} />{s.cookies}</span>
          <span className="font-pixel text-2xl text-yellow-200" data-coins-modal>🪙 {s.coins}</span>
          <button type="button" className="font-pixel text-2xl min-w-[44px] min-h-[44px] bg-rose-600 text-white shadow-[0_0_0_3px_#fff]" onClick={onClose} aria-label="Đóng">✕</button>
        </div>
        <div className="flex shadow-[0_4px_0_#fff]">
          <button type="button" className={TB(tab === 'skin')} onClick={() => setTab('skin')} data-tab="skin">🎨 Skin<span className="hidden sm:inline"> & Theme</span></button>
          <button type="button" className={TB(tab === 'gacha')} onClick={() => setTab('gacha')} data-tab="gacha">🥚 Ổ Ấp{eg ? ` (${eg.prog}/${eg.need})` : ''}</button>
          <button type="button" className={TB(tab === 'pets')} onClick={() => setTab('pets')} data-tab="pets">🐾 <span className="hidden sm:inline">Phòng </span>Thú Cưng ({s.pets.filter(id => PETS.some(p => p.id === id)).length}/{PETS.length})</button>
        </div>
        {tab === 'skin' && (
          <div className="p-3 grid sm:grid-cols-2 gap-3" data-skins>
            <p className="sm:col-span-2 text-sm text-slate-300">Skin đổi màu & hiệu ứng cho nhân vật của em: xe tăng / võ sĩ ở Đấu Trường, phi thuyền, khẩu pháo, thuyền câu, tháp canh, búa. Mỗi skin có <b className="text-yellow-200">vệt sáng đuôi và vụ nổ riêng</b> khi bắn trúng.</p>
            {SKINS.map(sk => { const own = s.skins.includes(sk.id), on = s.skin === sk.id;
              return (
                <div key={sk.id} className={`flex items-center gap-3 border-4 p-2 ${on ? 'border-yellow-300 bg-slate-800' : 'border-slate-600 bg-slate-950'}`} data-skin={sk.id}>
                  <SkinDemo sk={sk} />
                  <div className="flex-1"><p className="font-pixel text-2xl text-white leading-none">{sk.name}</p><p className="text-xs text-slate-400">{sk.desc}</p></div>
                  {on ? <span className="font-pixel text-xl text-yellow-300">✔ ĐANG DÙNG</span>
                    : own ? <button type="button" className="font-pixel text-xl min-h-[44px] px-3 bg-emerald-400 text-emerald-950 shadow-[0_0_0_3px_#000]" onClick={() => Juice.equipSkin(sk.id)}>TRANG BỊ</button>
                      : <button type="button" disabled={s.coins < sk.price} className="font-pixel text-xl min-h-[44px] px-3 bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000] disabled:opacity-40" onClick={() => Juice.buySkin(sk.id)} data-buy={sk.id}>MUA 🪙{sk.price}</button>}
                </div>); })}
            <ThemePicker />
          </div>
        )}
        {tab === 'gacha' && (
          <div className="p-3" data-gacha>
            {(eg || anim) ? (
              <div className="relative overflow-hidden flex flex-col items-center gap-2 py-3 border-4 border-indigo-400 bg-indigo-950/60" data-incubator>
                {anim && anim !== 'shake' && <div className="juice-rays" style={{ background: `repeating-conic-gradient(${RARITY[anim.pet.rar].col} 0 10deg, transparent 10deg 20deg)` }} />}
                {anim && anim !== 'shake' && <div className="absolute inset-0 bg-white juice-flash pointer-events-none" />}
                <div className="relative h-[140px] flex items-center justify-center">
                  {anim && anim !== 'shake'
                    ? <div className="juice-pop text-center" data-hatched={anim.pet.id}><PetCanvas id={anim.pet.id} size={120} /></div>
                    : <>{(anim === 'shake' || (eg && eggStage(eg) >= 2)) && <span className="egg-glow" />}<EggCanvas k={E ? E.img : 0} size={120} stage={anim === 'shake' ? 3 : eg ? eggStage(eg) : 0} className={`relative ${anim === 'shake' ? 'egg-s3' : 'egg-s' + (eg ? eggStage(eg) : 0)}`} /></>}
                </div>
                {anim && anim !== 'shake' ? (
                  <div className="relative text-center px-2">
                    <p className="font-pixel text-3xl text-white leading-none">{anim.pet.name} <RarBadge r={anim.pet.rar} /></p>
                    <p className="text-[15px] text-yellow-200 mt-1">✨ {anim.pet.perk}</p>
                    <p className="text-[13px] text-slate-300">{anim.dup ? `Đã có con này → +1 ⭐ Sao Tiến Hóa cho ${anim.pet.name}. Vào 🐾 Phòng Thú Cưng để lên cấp.` : s.pet === anim.pet.id || s.pet2 === anim.pet.id ? 'MỚI! Đã vào bộ sưu tập và đang đi theo em.' : 'MỚI! Đã vào bộ sưu tập. Vào 🐾 Phòng Thú Cưng để cho đi theo.'}</p>
                    <button type="button" className="font-pixel text-xl min-h-[44px] px-4 mt-2 bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000]" onClick={() => setAnim(null)} data-hatch-ok>TUYỆT VỜI! ▶</button>
                  </div>
                ) : E && (
                  <div className="relative w-full max-w-md px-2 text-center">
                    <p className="font-pixel text-2xl text-white leading-none">{eg.rare ? <>Trứng Hiếm <span className="text-base px-1 bg-fuchsia-400 text-black">VÉ 7 NGÀY</span></> : <>{E.name} <span className={`text-base px-1 ${LVC[E.lv]} text-black`}>{E.lv}</span></>}</p>
                    <div className="h-5 w-full border-2 border-white bg-slate-900 mt-2 relative" data-egg-prog={eg.prog}>
                      <div className="h-full bg-gradient-to-r from-green-400 via-yellow-300 to-pink-400 transition-all" style={{ width: (100 * eg.prog / eg.need) + '%' }} />
                      <span className="absolute inset-0 flex items-center justify-center font-pixel text-lg text-white [text-shadow:1px_1px_0_#000]">🔥 {eg.prog}/{eg.need} Điểm Ấm</span>
                    </div>
                    {ready
                      ? <button type="button" className="font-pixel text-3xl min-h-[52px] px-5 mt-3 bg-gradient-to-r from-yellow-300 to-pink-400 text-black shadow-[0_0_0_3px_#000] animate-pulse disabled:opacity-60" onClick={hatch} disabled={anim === 'shake'} data-hatch>🐣 NỞ TRỨNG!</button>
                      : <p className="text-[14px] text-slate-200 mt-2">{['Trứng còn nguyên vẹn. Hãy ủ ấm cho bé nhé!', 'Vỏ trứng bắt đầu nứt nhẹ rồi!', 'Trứng đang rung và phát sáng, sắp nở!'][Math.min(2, eggStage(eg))]} Cần thêm <b className="text-yellow-300">{eg.need - eg.prog}</b> Điểm Ấm: mỗi câu đúng ở bất kỳ phần nào +1, khi 🔥 Fever +2.{E.cold && !eg.rare ? <span className="text-sky-300"> Trứng {E.lv.toLowerCase()}: mỗi câu sai trứng lạnh đi −{E.cold}.</span> : ''}{petSum('warm') ? ` 🥚 Thú cưng nhóm Tiến hóa đang giúp thêm +${petSum('warm')} mỗi câu.` : ''}</p>}
                    <RateBar rate={eggRate(eg)} />
                  </div>
                )}
              </div>
            ) : (
              <>
                <p className="text-sm text-slate-300 mb-2">Mua 1 quả, trứng vào <b className="text-yellow-200">Ổ Ấp</b> trên thanh đầu trang. Đủ <b className="text-yellow-200">10 🔥 Điểm Ấm</b> thì nở (đúng 1 câu +1, khi Fever +2). Trứng đắt hơn dễ ra thú <b className="text-sky-300">Hiếm</b>, <b className="text-yellow-300">Huyền thoại</b> và <b className="text-pink-300">Thần thoại</b> hơn. Mỗi lúc ấp 1 quả.</p>
                {s.tickets > 0 && <button type="button" className="w-full mb-2 flex items-center justify-center gap-2 font-pixel text-2xl min-h-[52px] border-4 border-fuchsia-300 bg-fuchsia-900 text-white" onClick={() => Juice.useTicket()} data-use-ticket><ItemCanvas name="ticket" size={40} /> DÙNG VÉ TRỨNG HIẾM ({s.tickets}) · MIỄN PHÍ</button>}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" data-eggs>
                  {EGGS.map(e => (
                    <div key={e.id} className="flex flex-col items-center gap-1 border-4 p-2 bg-slate-950" style={{ borderColor: e.col }} data-egg={e.id}>
                      <span className={`font-pixel text-lg leading-none px-2 ${LVC[e.lv]} text-black`}>{e.lv.toUpperCase()}</span>
                      <EggCanvas k={e.img} size={72} className="juice-wob" />
                      <p className="font-pixel text-xl text-white leading-none text-center">{e.name}</p>
                      <p className="text-[12px] text-slate-300 text-center leading-tight">🔥 {e.need} Điểm Ấm{e.cold ? ` · sai −${e.cold}` : ''}</p>
                      <RateBar rate={e.rate} />
                      <button type="button" disabled={s.coins < e.price} className="font-pixel text-xl min-h-[44px] w-full bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000] disabled:opacity-40" onClick={() => Juice.buyEgg(e.id)} data-buy-egg={e.id}>ẤP · 🪙{e.price}</button>
                    </div>))}
                </div>
              </>
            )}
          </div>
        )}
        {tab === 'pets' && (
          <PetSanctuary />
        )}
      </div>
    </div>
  );
}
/* Nút trên header: 🪙 xu + 🥚 tiến độ ấp trứng + 🛒 Cửa Hàng & Gacha */
/* Điện thoại: thanh trên cùng có 3 hàng, khi cuộn chỉ giữ lại hàng 5 tab để màn chơi rộng hơn */
function usePinTabs() {
  useEffect(() => {
    const h = document.querySelector('header[class*=sticky]'), n = h && [...h.children].find(x => x.tagName === 'NAV'); if (!n) return undefined;
    const f = () => { h.style.top = innerWidth < 640 ? -Math.max(0, n.offsetTop - 6) + 'px' : ''; };
    f(); addEventListener('resize', f); const o = window.ResizeObserver ? new ResizeObserver(f) : null; if (o) o.observe(h);
    return () => { removeEventListener('resize', f); if (o) o.disconnect(); };
  }, []);
}
/* Vào trận: cuộn cho khung chơi nằm ngay dưới thanh trên cùng */
export function seeFrame() {
  requestAnimationFrame(() => {
    const e0 = document.querySelector('[data-juice-frame]'), e = e0 && (e0.closest('[data-game]') || e0); if (!e) return;
    const h = document.querySelector('header[class*=sticky]'), pin = h ? h.offsetHeight + (parseFloat(h.style.top) || 0) : 0;
    window.scrollTo(0, Math.max(0, e.getBoundingClientRect().top + window.pageYOffset - pin - 6));
  });
}
export function JuiceHeader({ className = '' }) {
  usePinTabs();
  const s = useJuice(); const [open, setOpen] = useState(null); const close = React.useCallback(() => setOpen(null), []);
  const eg = s.egg;
  return (<>
    <span className={`font-pixel text-xl min-h-[44px] px-1.5 inline-flex items-center whitespace-nowrap bg-amber-950 text-yellow-300 shadow-[0_0_0_3px_#ffd166] ${className}`} data-coins={s.coins} aria-label={`${s.coins} xu`}>🪙 {s.coins}</span>
    <NestChip eg={eg} className={className} onClick={() => setOpen('gacha')} />
    <QuestButton className={className} />
    <button type="button" className={`font-pixel text-xl min-h-[44px] min-w-[44px] px-2 inline-flex items-center justify-center whitespace-nowrap bg-fuchsia-700 text-white shadow-[0_0_0_3px_#fff] hover:bg-fuchsia-600 ${className}`} onClick={() => setOpen('skin')} data-shop-btn aria-label="Cửa Hàng và Gacha">🛒<span className="hidden 2xl:inline ml-1">Cửa Hàng & Gacha</span></button>
    {open && <ShopModal onClose={close} start={open} />}
  </>);
}

if (typeof location !== 'undefined' && /[?&]test/.test(location.search)) window.__pets = { Juice, PETS, paintPet };
