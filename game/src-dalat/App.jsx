/* =====================================================================
   TOM'S DA LAT ADVENTURE — Bài 25, Lớp 9 · Unit 5 (Our experiences) · Reading (Workbook) · hội thoại Tom – Mi
   Phần 1: Intro canvas 320x180 (4 cảnh): đỉnh Langbiang + xe jeep (mang đặc sản về tặng Mi) → giữ nút lái jeep lên đỉnh, eco-tour, chụp ảnh
     → làng Cù Lần (chọn hoạt động) → đêm cồng chiêng, lửa trại, thịt heo nướng → album 4 ảnh.
     Giọng AI Kokoro: Tom am_puck · Mi bf_emma (giữ như bài 19); câu hướng dẫn af_heart. Da Lat / Langbiang / Cu Lan viết lại cách đọc (tools/viet.py).
   Phần 2: Game bài học "Khám phá chuyến đi Đà Lạt" (Tailwind, 2 cột, khung thoại 2 màu), nút Nghe cả bài. Phần 3: Luyện tập (Practice.jsx).
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (5/12/2026, tools/gen-dalat-img.py); nhân vật Tom, Mi, cả nhà cưỡi ngựa / nhảy múa, người K'Ho, bếp nướng là ảnh riêng (SPR).
     Canvas vẽ gấp đôi (K = 2) cho ảnh nét. Ô ảnh nào giáo viên xoá / tải lỗi thì vẫn dùng tranh pixel tự vẽ làm dự phòng.
   Âm thanh retro tự tạo bằng Web Audio (động cơ jeep, tách chụp ảnh, chiêng trầm, lửa tí tách...). Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
   ===================================================================== */
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Nghe } from './nghe.js';   // nghe hết rồi mới qua
import { BoQua } from './BoQua.jsx';   // nút Bỏ qua cho em đã xem hết 1 lần
import { createRoot } from 'react-dom/client';
import { VOICE, READ, DUR } from './voices.js';
import Practice from './Practice.jsx';
import Arena from './Arena.jsx';
import Sports from './sports/Sports.jsx';   // SPORTS-TAB: tab 4 🏆 Đấu Trường Thể Thao (tools/sports)            // tab 4 ⚔️ Đấu Trường Hành Động (tools/Arena.jsx)
import Arcade from './arcade/Hub.jsx';
import { Juice, JuiceHeader, PowerBar, useJuice } from './juice/Juice.jsx';  // JUICE     // tab 5 🕹️ Khu Vui Chơi 5 Game (tools/arcade)
import { Gate, GateLock, GateToast, useGate } from './gate/Gate.jsx';  // GATE: khóa tab 4 + 5
import { drawQuiz, makeRun, mmss } from './quizbank/quizbank.js';  // NGÂN HÀNG CÂU HỎI + số lần làm
import { loadDeck, makeTemplate, DeckButton, DeckPassage } from './deck/Deck.jsx';  // DECK: đổi đề nhanh cho giáo viên
import { setBook, bookRight, bookWrong } from './sotu/core.js';   // 📒 SỔ TỪ chung cho mọi bài
import { BookButton, giveGift } from './sotu/SoTu.jsx';
import { WORDS } from './words.js';
import IMG_LANGBIANG from './img/langbiang.webp';
import IMG_CULAN from './img/culan.webp';
import IMG_GONG from './img/gong.webp';
import IMG_JEEP from './img/jeep.png';
import IMG_JEEPE from './img/jeepe.png';
import IMG_HORSE_TOM from './img/horse_tom.png';
import IMG_HORSE_DAD from './img/horse_dad.png';
import IMG_HORSE_MOM from './img/horse_mom.png';
import IMG_L0 from './img/local0.png';
import IMG_L1 from './img/local1.png';
import IMG_L2 from './img/local2.png';
import IMG_L3 from './img/local3.png';
import IMG_L4 from './img/local4.png';
import IMG_L5 from './img/local5.png';
import IMG_TOM from './img/tom.png';
import IMG_MI from './img/mi.png';
import IMG_TOMDANCE from './img/tomdance.png';
import IMG_DADDANCE from './img/daddance.png';
import IMG_MOMDANCE from './img/momdance.png';
import IMG_GRILL from './img/grill.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/stage.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  langbiangBg: IMG_LANGBIANG,    // đỉnh Langbiang (16:9) — ảnh Gemini 16-bit 5/12/2026
  cuLanVillageBg: IMG_CULAN,     // làng Cù Lần (16:9)
  gongShowNightBg: IMG_GONG,     // đêm cồng chiêng, lửa trại (16:9)
  jeepSprite: IMG_JEEP           // xe jeep có cả nhà Tom — PNG tách nền, đầu xe quay sang phải
};
/* Nhân vật & đồ vật Gemini dùng riêng trong game (không nằm trong modal ảnh) */
const SPR = {};
Object.entries({ jeepe: IMG_JEEPE, horseTom: IMG_HORSE_TOM, horseDad: IMG_HORSE_DAD, horseMom: IMG_HORSE_MOM, l0: IMG_L0, l1: IMG_L1, l2: IMG_L2, l3: IMG_L3, l4: IMG_L4, l5: IMG_L5,
  tom: IMG_TOM, mi: IMG_MI, tomDance: IMG_TOMDANCE, dadDance: IMG_DADDANCE, momDance: IMG_MOMDANCE, grill: IMG_GRILL })
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  langbiangBg: { name: 'Đỉnh Langbiang', hint: 'Ảnh ngang 16:9 (vd 640x360); núi cao bên phải, đường lên từ góc trái dưới' },
  cuLanVillageBg: { name: 'Làng Cù Lần', hint: 'Ảnh ngang 16:9; có suối ở nửa dưới' },
  gongShowNightBg: { name: 'Đêm cồng chiêng lửa trại', hint: 'Ảnh ngang 16:9; lửa trại ở giữa' },
  jeepSprite: { name: 'Xe jeep (tách nền)', hint: 'PNG nền trong suốt, đầu xe quay sang phải' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-25';
const DECK = loadDeck(LESSON_ID);   // đề tùy chỉnh của giáo viên trên máy này (null = đề gốc)
function saveProgress(part) {
  if (part.story) Gate.mark(LESSON_ID, 'intro');   // GATE
  if (part.quiz) Gate.mark(LESSON_ID, 'game');
  let s = {};
  try { s = JSON.parse(store.get('rq-stars-' + LESSON_ID) || '{}') || {}; } catch (e) { s = {}; }
  if (part.story) s.story = 1;
  if (part.quiz) {
    if (!s.quiz || part.quiz.right >= (s.quiz.right || 0)) s.quiz = part.quiz;
    s.game = Math.max(s.game || 0, part.stars || 0);
    store.set('rq-read-' + LESSON_ID, JSON.stringify({ submitted: true, right: s.quiz.right, total: 6 }));
  }
  store.set('rq-stars-' + LESSON_ID, JSON.stringify(s));
}
const reduceMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------- Âm thanh retro + giọng đọc ------------------------- */
const Sound = (() => {
  let ac = null, master = null, muted = store.get('rq-muted') === '1', loop = null, noiseBuf = null, voice = null;
  const ctx = () => {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return ac; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ac = new AC(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.45; master.connect(ac.destination); return ac;
  };
  const tone = (type, f0, f1, dur, vol, delay = 0) => {
    if (!ctx() || muted) return;
    const t = ac.currentTime + delay, o = ac.createOscillator(), v = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(v); v.connect(master); o.start(t); o.stop(t + dur + 0.02);
  };
  const noise = (dur, freq, q, vol, delay = 0) => {
    if (!ctx() || muted) return;
    if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(f); f.connect(v); v.connect(master); s.start(t); s.stop(t + dur + 0.02);
  };
  const fx = {
    click: () => tone('square', 660, 990, 0.07, 0.16),
    mo: () => { tone('triangle', 1180, 900, 0.07, 0.4); noise(0.02, 3200, 3, 0.25); },          // tiếng gõ mõ
    drum: () => { [0, 0.16, 0.32].forEach((d, i) => { tone('square', i === 2 ? 110 : 140, 50, 0.22, i === 2 ? 0.5 : 0.35, d); noise(0.05, 400, 1, 0.3, d); }); }, // trống hội 8-bit: tùng tùng TÙNG
    row: () => { tone('square', 120, 60, 0.14, 0.32); noise(0.12, 900, 0.8, 0.22, 0.05); },       // nhịp trống chèo thuyền + mái chèo khua nước
    // hợp âm guitar 8-bit nhẹ: C – Am – F – G, gảy rải từng nốt
    strum: (i = 0) => { const CH = [[262, 330, 392, 523], [220, 262, 330, 440], [175, 220, 262, 349], [196, 247, 294, 392]][Math.abs(i) % 4];
      CH.forEach((f, k) => { tone('triangle', f, f * 0.995, 0.9, 0.09, k * 0.045); tone('square', f * 2, 0, 0.05, 0.015, k * 0.045); }); },
    count: () => tone('square', 1200 + Math.random() * 400, 0, 0.03, 0.08),          // tiếng đếm số 8-bit
    unlock: () => { [392, 523, 659, 784, 1047].forEach((f, i) => tone('square', f, 0, 0.09, 0.12, i * 0.05)); noise(0.2, 3000, 1, 0.2, 0.25); tone('triangle', 2093, 0, 0.5, 0.1, 0.3); }, // mở khoá
    bell: () => { tone('triangle', 1568, 0, 0.6, 0.35); tone('sine', 3136, 0, 0.4, 0.12); tone('triangle', 1568, 0, 0.4, 0.15, 0.02); }, // chuông gọi món "ding!"
    canOpen: () => { tone('square', 900, 1800, 0.03, 0.15); noise(0.35, 5000, 0.8, 0.35, 0.03); noise(0.25, 2500, 1, 0.15, 0.08); }, // tách + xì
    kaching: () => { tone('square', 1319, 0, 0.08, 0.14); tone('square', 1976, 0, 0.35, 0.14, 0.09); noise(0.15, 6000, 1, 0.2, 0.09); }, // tính tiền
    step: () => tone('triangle', 220, 160, 0.06, 0.18),                // bước chân khi bưng khay
    shutter: () => { noise(0.04, 4000, 2, 0.5); tone('square', 1800, 900, 0.03, 0.2); noise(0.05, 2500, 2, 0.4, 0.09); tone('sine', 2400, 0, 0.25, 0.05, 0.12); }, // tiếng chụp ảnh tách-tách + đèn flash
    jingle: () => [2093, 2637, 3136].forEach((f, i) => { tone('triangle', f, 0, 0.35, 0.12, i * 0.06); tone('square', f * 2, 0, 0.08, 0.03, i * 0.06); }), // chuông leng keng 8-bit
    firework: () => { tone('square', 300, 1400, 0.35, 0.05); noise(0.6, 600, 0.5, 0.55, 0.35); noise(0.9, 3000, 0.4, 0.18, 0.45); }, // pháo hoa: bay lên rồi nổ lách tách
    quack: () => { tone('square', 620, 380, 0.11, 0.2); tone('square', 600, 360, 0.13, 0.2, 0.15); }, // tiếng vịt kêu
    cheer: () => { noise(0.9, 2200, 0.5, 0.3); noise(0.7, 1200, 0.6, 0.2, 0.1); [660, 880, 990].forEach((f, i) => tone('triangle', f, f * 1.2, 0.2, 0.05, 0.1 + i * 0.12)); }, // reo hò
    splash: () => { noise(0.35, 1300, 0.7, 0.45); tone('sine', 700, 200, 0.2, 0.12); },
    drip: () => tone('sine', 900 + Math.random() * 500, 300, 0.08, 0.14),
    correct: () => [784, 988, 1319].forEach((f, i) => tone('square', f, 0, 0.1, 0.13, i * 0.07)),
    wrong: () => { tone('square', 220, 110, 0.28, 0.16); tone('sawtooth', 150, 90, 0.3, 0.08, 0.04); },
    done: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(i > 4 ? 'triangle' : 'square', f, 0, i === 6 ? 0.45 : 0.12, 0.13, i * 0.1)),
    pop: () => tone('triangle', 900, 1400, 0.06, 0.18),
    boom: () => { noise(0.5, 300, 0.6, 0.5); tone('square', 1200, 300, 0.35, 0.06, 0.05); },
    swoosh: () => noise(0.3, 1800, 0.6, 0.18),
    wave: () => { noise(1.6, 500, 0.4, 0.07); noise(1.1, 1600, 0.5, 0.04, 0.3); },          // sóng biển nhẹ 8-bit
    shopBell: () => { [1568, 2093].forEach((f, i) => { tone('square', f, 0, 0.35, 0.09, i * 0.14); tone('triangle', f * 2, 0, 0.25, 0.04, i * 0.14); }); },   // chuông cửa tiệm
    sizzle: () => { noise(0.3, 5000, 1.5, 0.1); noise(0.2, 3200, 2, 0.08, 0.12); },                                                                 // chiên xèo xèo
    prop: () => { for (let i = 0; i < 8; i++) tone('square', 90 + (i % 2) * 8, 85, 0.07, 0.04, i * 0.07); noise(0.6, 900, 0.6, 0.04); },     // động cơ máy bay cánh quạt nhẹ
    water: () => { noise(1.8, 1800, 0.4, 0.08); noise(1.4, 600, 0.5, 0.06, 0.2); },                                                         // thác nước đổ
    tick: () => tone('square', 1500 + Math.random() * 300, 0, 0.025, 0.06),                                                                // thước đo chạy
    pick: () => { tone('square', 523, 1047, 0.08, 0.14); tone('triangle', 1319, 0, 0.12, 0.1, 0.08); noise(0.06, 2500, 1.5, 0.15, 0.08); },   // nhặt rác bỏ thùng
    loud: () => [0, 0.12, 0.24].forEach(d => { tone('sawtooth', 196, 196, 0.1, 0.06, d); noise(0.08, 300, 1, 0.12, d); }),                     // nhạc ồn ào
    down: () => { tone('square', 660, 330, 0.16, 0.12); tone('triangle', 440, 220, 0.18, 0.06, 0.04); },                                            // hạ âm lượng
    engine: () => { tone('square', 70, 76, 0.28, 0.05); tone('triangle', 140, 150, 0.28, 0.03); },                                                  // xe chạy êm 8-bit
    wind: () => { noise(0.5, 700, 0.5, 0.12); noise(0.4, 2400, 0.8, 0.05, 0.1); tone('sine', 300, 220, 0.3, 0.03); },   // gió sa mạc / lướt xe
    horn: () => { tone('square', 440, 430, 0.12, 0.07); tone('square', 554, 540, 0.12, 0.05); tone('square', 440, 430, 0.14, 0.07, 0.18); tone('square', 554, 540, 0.14, 0.05, 0.18); }, // còi xe bíp bíp nhẹ
    build: () => { tone('square', 140, 260, 0.18, 0.08); noise(0.08, 900, 1, 0.12, 0.05); }, // nhà cao tầng mọc lên
    sparkle: () => { [1319, 1760, 2093, 2637].forEach((f, i) => tone('triangle', f, 0, 0.18, 0.1, i * 0.05)); }, // tim / sao lấp lánh
    schoolBell: () => { for (let i = 0; i < 9; i++) { tone('triangle', 1318, 0, 0.2, 0.2, i * 0.12); tone('square', 2637, 0, 0.05, 0.04, i * 0.12); tone('sine', 1975, 0, 0.15, 0.05, i * 0.12 + 0.02); } }, // chuông trường 8-bit leng keng
    chalk: () => { noise(0.12, 4200, 3, 0.16); noise(0.07, 6500, 4, 0.08, 0.06); } ,
    fanfare: () => { [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36], [784, 0.6], [1047, 0.72]].forEach(([f, d], i) => { tone('square', f, 0, i > 4 ? 0.5 : 0.11, 0.1, d); tone('triangle', f / 2, 0, i > 4 ? 0.5 : 0.11, 0.08, d); }); tone('triangle', 2093, 0, 0.6, 0.05, 0.75); }, // kèn hoàng gia 8-bit nhẹ
    chest: () => { tone('sawtooth', 140, 90, 0.35, 0.06); noise(0.2, 700, 1, 0.12); tone('square', 900, 1800, 0.05, 0.12, 0.3); [1047, 1319, 1568, 2093].forEach((f, i) => tone('triangle', f, 0, 0.25, 0.1, 0.4 + i * 0.07)); } ,
    woodStep: () => { tone('triangle', 200, 120, 0.09, 0.3); noise(0.05, 500, 1.2, 0.18); tone('square', 90, 70, 0.05, 0.08, 0.01); }, // bước chân lên bậc gỗ 8-bit
    gong: () => { tone('sine', 196, 188, 1.8, 0.45); tone('triangle', 392, 380, 1.3, 0.16); tone('square', 98, 96, 0.5, 0.06); noise(0.08, 700, 1, 0.2); }, // chiêng lễ hội 8-bit
    crackle: () => { for (let i = 0; i < 3; i++) noise(0.02 + Math.random() * 0.03, 2500 + Math.random() * 3000, 2, 0.06 + Math.random() * 0.08, Math.random() * 0.2); } // lửa tí tách nhẹ
  };
  const api = {
    play(n, a) { ctx(); fx[n] && fx[n](a); },
    unlock() { ctx(); },
    get muted() { return muted; },
    setMuted(m) {
      muted = m; store.set('rq-muted', m ? '1' : '0');
      if (master) master.gain.setTargetAtTime(m ? 0 : 0.45, ac.currentTime, 0.02);
      if (m) { api.stopLoop(); api.stopVoice(); }
    },
    startLoop() { // tiếng nước khi giữ nút chèo
      if (!ctx() || muted || loop) return;
      if (!noiseBuf) noise(0.01, 500, 1, 0);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
      s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.6; v.gain.value = 0;
      v.gain.setTargetAtTime(0.16, ac.currentTime, 0.08); s.connect(f); f.connect(v); v.connect(master); s.start();
      loop = { s, v };
    },
    stopLoop() { if (!loop) return; const l = loop; loop = null; l.v.gain.setTargetAtTime(0, ac.currentTime, 0.05); l.s.stop(ac.currentTime + 0.4); },
    // Giọng AI (mp3 Kokoro af_heart); lỗi thì đọc bằng giọng của trình duyệt.
    voice(key, text) {
      api.stopVoice(); if (Nghe.cam()) return; if (muted) { Nghe.im(VOICE[key], text); return; }
      const src = VOICE[key];
      const fallback = () => {
        if (!text || !('speechSynthesis' in window)) return;
        try { const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.9; speechSynthesis.speak(u); } catch (e) { /* bỏ qua */ }
      };
      if (!src) { fallback(); return; }
      try { voice = new Audio(src); Nghe.start(voice); voice.volume = 1; const p = voice.play(); if (p && p.catch) p.catch(() => { voice = null; }); } catch (e) { fallback(); }
    },
    stopVoice() { if (voice) { try { voice.pause(); } catch (e) { /* bỏ qua */ } voice = null; } try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { /* bỏ qua */ } }
  };
  return api;
})();

/* ------------------------- Gửi điểm (giống js/api.js của web) ------------------------- */
const CLASSES = ['9/5', '9/12', '9'];
const Send = (() => {
  let apiUrl = null, ready = null, busy = false, timer = null;
  const CHUA_MO = 'Bài không có trong danh sách';   // bài mới, máy chủ chưa mở nhận điểm: giữ lại, gửi sau
  const get = (k, d) => { try { const v = JSON.parse(store.get(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
  const put = (k, v) => store.set(k, JSON.stringify(v));
  const outbox = () => { const o = get('rq-outbox', []); return Array.isArray(o) ? o : []; };
  const config = () => ready || (ready = fetch('../site.json', { cache: 'no-cache' }).then(r => r.json()).then(j => {
    const u = String((j && j.apiUrl) || '').trim();
    return (apiUrl = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u) ? u : '');
  }).catch(() => (apiUrl = '')));
  const newId = () => {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    const b = new Uint8Array(16); for (let i = 0; i < 16; i++) b[i] = Math.random() * 256;
    return Array.from(b, x => ('0' + x.toString(16)).slice(-2)).join('');
  };
  const status = sid => {
    if ((get('rq-sent', {}) || {})[sid]) return { st: 'done' };
    const it = outbox().find(x => x.d.submissionId === sid);
    if (!it) return { st: 'none' };
    return it.err ? { st: 'rejected', err: it.err } : { st: busy ? 'sending' : 'waiting', next: it.next, why: it.why };
  };
  const update = (sid, fn) => { const o = outbox(); o.forEach(x => { if (x.d.submissionId === sid) fn(x); }); put('rq-outbox', o); };
  const markSent = sid => {
    const s = get('rq-sent', {}) || {}; s[sid] = Date.now();
    Object.keys(s).sort((a, b) => s[b] - s[a]).slice(100).forEach(k => delete s[k]);
    put('rq-sent', s); put('rq-outbox', outbox().filter(x => x.d.submissionId !== sid));
  };
  const backoff = n => { const cap = Math.min(300000, 4000 * Math.pow(2, n - 1)); return Math.round(cap / 2 + Math.random() * cap / 2); };
  const schedule = () => {
    clearTimeout(timer); const o = outbox().filter(x => !x.err); if (!o.length) return;
    timer = setTimeout(flush, Math.max(500, Math.min(...o.map(x => x.next)) - Date.now()));
  };
  function flush() {
    if (busy || !apiUrl) return;
    const due = outbox().find(x => !x.err && x.next <= Date.now());
    if (!due) { schedule(); return; }
    busy = true; const sid = due.d.submissionId;
    const ctl = window.AbortController ? new AbortController() : null, to = setTimeout(() => ctl && ctl.abort(), 20000);
    fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(due.d), redirect: 'follow', signal: ctl ? ctl.signal : undefined })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(res => {
        if (res && res.ok === true) markSent(sid);
        else if (res && res.retry) update(sid, x => { x.tries++; x.next = Date.now() + backoff(x.tries); x.why = res.error || 'Máy chủ đang bận'; });
        else if (res && res.error === CHUA_MO) update(sid, x => { x.tries++; x.next = Date.now() + 300000; x.why = 'thầy cô chưa mở nhận điểm bài này'; });
        else update(sid, x => { x.err = (res && res.error) || 'Máy chủ không nhận bài'; });
      })
      .catch(() => update(sid, x => { x.tries++; x.next = Date.now() + backoff(x.tries); x.why = navigator.onLine === false ? 'Máy đang mất mạng' : 'Không kết nối được máy chủ'; }))
      .finally(() => { clearTimeout(to); busy = false; flush(); });
  }
  const submit = d => {
    const o = outbox();
    if (!o.some(x => x.d.submissionId === d.submissionId)) { o.push({ d, tries: 0, next: 0 }); put('rq-outbox', o); }
    if (!outbox().some(x => x.d.submissionId === d.submissionId)) return false;
    flush(); return true;
  };
  const drop = sid => put('rq-outbox', outbox().filter(x => x.d.submissionId !== sid));
  const soon = () => { const o = outbox(); o.forEach(x => { if (x.err === CHUA_MO) delete x.err; if (!x.err) x.next = Date.now() + Math.random() * 3000; }); put('rq-outbox', o); schedule(); };
  if (typeof window !== 'undefined') { config().then(u => { if (u) soon(); }); window.addEventListener('online', soon); }
  return { config, newId, status, submit, drop, who: () => get('rq-who', {}) || {}, setWho: w => put('rq-who', w) };
})();

function SendBox({ score, secs, sid, onNewSid, run }) {
  // Mã lớp 1 chữ số ("6", "7", "8", "9") = "lớp khác": gửi họ và tên thay cho số thứ tự.
  const khac = c => /^\d$/.test(c);
  const [url, setUrl] = useState(null);
  const [lop, setLop] = useState(() => { const w = Send.who(); return CLASSES.includes(w.lop) ? w.lop : ''; });
  const [stt, setStt] = useState(() => { const w = Send.who(); return CLASSES.includes(w.lop) && !w.khac ? String(w.stt || '') : ''; });
  const [ten, setTen] = useState(() => { const w = Send.who(); return CLASSES.includes(w.lop) && w.khac ? String(w.ten || '') : ''; });
  const [msg, setMsg] = useState('');
  const [edit, setEdit] = useState(false);
  const [, tick] = useState(0);
  useEffect(() => { Send.config().then(setUrl); }, []);
  useEffect(() => { const t = setInterval(() => tick(n => n + 1), 1000); return () => clearInterval(t); }, []);
  if (!url || !CLASSES.length) return null;
  const s = Send.status(sid);
  const w = Send.who();
  const me = !edit && w.ten && CLASSES.includes(w.lop) && lop === w.lop && (w.khac ? khac(w.lop) && ten === w.ten : String(w.stt) === stt) ? w : null; // học sinh đã đăng nhập ở menu
  const cleanName = v => {
    const t = String(v || '').normalize('NFC').replace(/\s+/g, ' ').trim().split(' ')
      .map(x => x.charAt(0).toLocaleUpperCase('vi') + x.slice(1).toLocaleLowerCase('vi')).join(' ');
    return /^\p{L}[\p{L}\p{M} .'-]{1,59}$/u.test(t) && t.split(' ').length >= 2 ? t : '';
  };
  const send = () => {
    if (!CLASSES.includes(lop)) { setMsg('Chọn lớp của em.'); return; }
    let who, data;
    if (khac(lop)) {
      const t = cleanName(ten);
      if (!t) { setMsg('Ghi đủ họ và tên (ít nhất 2 chữ), chỉ dùng chữ cái.'); return; }
      who = { lop, ten: t, khac: true }; data = { classCode: lop, studentName: t };
    } else {
      if (!/^\d{1,2}$/.test(stt) || +stt < 1 || +stt > 60) { setMsg('Số thứ tự là số từ 1 đến 60.'); return; }
      const old = Send.who();
      who = !old.khac && old.lop === lop && String(old.stt) === String(stt) ? { ...old, lop, stt } : { lop, stt };
      data = { classCode: lop, studentNo: +stt };
    }
    Sound.play('click'); Send.setWho(who);
    let id = sid;
    if (s.st === 'rejected') { Send.drop(sid); id = Send.newId(); onNewSid(id); }
    const ok = Send.submit({ ...data, lessonId: LESSON_ID, score, seconds: secs, submissionId: id, ...(run ? run.sendAs(who) : {}) });
    setMsg(ok ? '' : 'Máy không lưu được bài (bộ nhớ trình duyệt bị chặn). Hãy báo thầy/cô.');
  };
  let line;
  if (s.st === 'done') line = '✓ Đã nộp điểm cho thầy/cô (máy chủ đã xác nhận).';
  else if (s.st === 'sending') line = 'Đang gửi điểm...';
  else if (s.st === 'waiting') line = `⏳ Chưa gửi được (${s.why || 'lỗi mạng'}). Bài vẫn giữ trên máy, tự gửi lại sau khoảng ${Math.max(1, Math.round((s.next - Date.now()) / 1000))} giây.`;
  else if (s.st === 'rejected') line = `✗ Máy chủ không nhận: ${s.err}. Sửa lại rồi bấm Gửi điểm.`;
  else line = me ? `Điểm lần này: ${score}/10. Bấm Gửi điểm để nộp cho thầy/cô.` : `Điểm lần này: ${score}/10. Chọn lớp, nhập ${khac(lop) ? 'họ và tên' : 'số thứ tự'} rồi bấm Gửi điểm.`;
  const showForm = s.st === 'none' || s.st === 'rejected';
  const label = c => (khac(c) ? `Lớp ${c} khác` : c);
  return (
    <div className={`mt-5 text-left p-3 border-4 ${s.st === 'done' ? 'border-emerald-400 bg-emerald-950/60' : 'border-dashed border-slate-500'}`} data-send>
      <p className="font-pixel text-xl text-yellow-300">📮 Gửi điểm cho thầy/cô</p>
      <p className={`text-[16px] mt-1 ${s.st === 'done' ? 'text-emerald-200 font-semibold' : ''}`} role="status" aria-live="polite">{msg || line}</p>
      {showForm && me && (
        <div className="flex flex-wrap items-center gap-3 mt-3" data-me>
          <p className="text-[18px] flex-1 min-w-[180px]">👤 <b>{me.ten}</b> · {me.khac ? `Lớp ${me.lop} khác` : `Lớp ${me.lop} · STT ${me.stt}`}</p>
          <button type="button" onClick={send} className="font-pixel text-2xl min-h-[48px] px-5 bg-emerald-300 text-emerald-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]">GỬI ĐIỂM</button>
          <button type="button" onClick={() => { setEdit(true); setMsg(''); }} className="text-sm underline text-slate-300 min-h-[44px]">Không phải em?</button>
        </div>)}
      {showForm && !me && (
        <form noValidate className="flex flex-wrap items-end gap-3 mt-3" onSubmit={e => { e.preventDefault(); send(); }}>
          <fieldset className="flex flex-wrap gap-2">
            <legend className="text-sm text-slate-300 mb-1">Lớp</legend>
            {CLASSES.map(c => (
              <button key={c} type="button" aria-pressed={lop === c} onClick={() => { setLop(c); setMsg(''); }}
                className={`font-pixel text-2xl min-h-[48px] min-w-[64px] px-2 border-4 ${lop === c ? 'bg-yellow-300 text-amber-950 border-yellow-200' : 'bg-slate-800 text-white border-slate-500'}`}>{label(c)}</button>))}
          </fieldset>
          {khac(lop) ? (
            <label className="flex flex-col text-sm text-slate-300 flex-1 min-w-[200px]">Họ và tên
              <input type="text" maxLength={60} autoComplete="off" autoCapitalize="words" spellCheck={false} value={ten} onChange={e => { setTen(e.target.value); setMsg(''); }}
                className="mt-1 w-full min-h-[48px] px-3 text-[18px] bg-slate-950 text-white border-4 border-slate-500 focus:border-yellow-300 outline-none" placeholder="Nguyễn Văn An" data-ten />
            </label>
          ) : (
            <label className="flex flex-col text-sm text-slate-300">Số thứ tự
              <input type="number" inputMode="numeric" min="1" max="60" value={stt} onChange={e => { setStt(e.target.value.trim()); setMsg(''); }}
                className="mt-1 w-24 min-h-[48px] px-3 text-[18px] bg-slate-950 text-white border-4 border-slate-500 focus:border-yellow-300 outline-none" placeholder="12" />
            </label>)}
          <button type="submit" className="font-pixel text-2xl min-h-[48px] px-5 bg-emerald-300 text-emerald-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]">GỬI ĐIỂM</button>
        </form>)}
    </div>
  );
}

/* ------------------------- Phụ đề: [từ] tô vàng ------------------------- */
function Marked({ text }) {
  const parts = String(text || '').split(/(\[[^\]]+\])/).filter(Boolean);
  return <>{parts.map((p, i) => p[0] === '['
    ? <span key={i} className="text-yellow-300 font-bold underline decoration-2 decoration-yellow-300 underline-offset-4">{p.slice(1, -1)}</span>
    : <React.Fragment key={i}>{p}</React.Fragment>)}</>;
}

/* ========================= VẼ PIXEL ========================= */
const W = 320, H = 180, FLOOR = 132, K = 2;   // khung logic 320x180, canvas thật gấp K lần
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = hx(a), y = hx(b); return '#' + x.map((v, i) => ('0' + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2)).join(''); };
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };

function pen(g) {
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const P = (x, y, c) => R(x, y, 1, 1, c);
  const disc = (cx, cy, rx, ry, c) => { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.01)))); R(cx - w, cy + y, w * 2 + 1, 1, c); } };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (;;) { P(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  };
  const pats = {};
  const dither = (a, b) => {
    if (pats[a + b]) return pats[a + b];
    const t = document.createElement('canvas'); t.width = t.height = 2; const q = t.getContext('2d');
    q.fillStyle = a; q.fillRect(0, 0, 2, 2); q.fillStyle = b; q.fillRect(0, 0, 1, 1); q.fillRect(1, 1, 1, 1);
    return (pats[a + b] = g.createPattern(t, 'repeat'));
  };
  const sky = (y0, y1, a, b) => {
    const n = 8, h = (y1 - y0) / n;
    for (let i = 0; i < n; i++) {
      const c = mix(a, b, i / (n - 1)), y = y0 + i * h; R(0, y, W, h + 1, c);
      if (i) { g.fillStyle = dither(mix(a, b, (i - 1) / (n - 1)), c); g.fillRect(0, Math.round(y), W, 2); }
    }
  };
  return { g, R, P, disc, line, sky, dither };
}

/* Vẽ ảnh người dùng: phủ kín khung (cover) hoặc đặt theo tâm dưới (contain), giữ nét pixel */
function cover(g, img, x, y, w, h) {
  const r = Math.max(w / img.width, h / img.height), sw = w / r, sh = h / r;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
  g.imageSmoothingEnabled = false;
}
function contain(g, img, cx, by, maxW, maxH) {
  const r = Math.min(maxW / img.width, maxH / img.height), w = img.width * r, h = img.height * r;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(img, cx - w / 2, by - h, w, h);
  g.imageSmoothingEnabled = false;
}
/* Sprite theo chiều cao h (đáy giữa tại x, by); flip < 0: quay sang trái; breathe: thở nhẹ */
function sprite(g, im, x, by, h, flip = 1, rot = 0, breathe = 0) {
  if (!im || !im.complete || !im.naturalWidth) return;
  const w = im.naturalWidth * h / im.naturalHeight, sy = 1 + breathe;
  g.save(); g.translate(x, by); g.rotate(rot); g.scale(flip, 1);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(im, -w / 2, -h * sy, w, h * sy);
  g.restore(); g.imageSmoothingEnabled = false;
}
/* Ánh sáng toả mềm (lửa, nắng) và mây mềm */
function glow(g, x, y, r, c, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
function softClouds(g, t, ys, a = 0.35) {
  ys.forEach((y, i) => {
    const x = ((i * 157 + (reduceMotion ? 0 : t / 180)) % 440) - 60;
    g.save(); g.translate(x, y); g.scale(1, 0.32); glow(g, 0, 0, 34, '255,255,255', a); glow(g, 22, -10, 24, '255,255,255', a * 0.8); g.restore();
  });
}
/* Chim bay (fauna) */
function birds(p, t, n = 3, y0 = 30) {
  if (reduceMotion) return;
  for (let i = 0; i < n; i++) {
    const bx = (i * 97 + t / 40) % 360 - 20, by = y0 + i * 8 + Math.sin(t / 300 + i) * 3, f = Math.sin(t / 120 + i) > 0;
    p.line(bx - 3, by - (f ? 2 : 0), bx, by, '#2a2a3a'); p.line(bx, by, bx + 3, by - (f ? 2 : 0), '#2a2a3a');
  }
}


/* ========================= TRANH PIXEL BÀI 25 ========================= */
function clouds(p, t, ys, speed = 120) {
  const { disc } = p;
  ys.forEach((y, i) => { const cx = ((i * 113 + (reduceMotion ? 0 : t / speed)) % 420) - 50; disc(cx, y, 18, 5, '#ffffff'); disc(cx + 12, y - 4, 11, 5, '#ffffff'); disc(cx - 12, y - 1, 9, 4, '#f0f6ff'); });
}
/* Cây thông Đà Lạt */
function pine(p, x, by, h, c = '#1f5a3a', d = '#174a2f') {
  const { R } = p;
  R(x - 1, by - 4, 2, 4, '#5a3a22');
  for (let r = 0; r < h; r++) { const w = Math.max(1, Math.round((r / h) * h * 0.38)); R(x - w, by - 4 - h + r, w * 2 + 1, 1, r % 3 ? c : d); }
}
/* Đường lên đỉnh Langbiang: k 0 → 1 */
const ROAD = [[14, 168], [66, 154], [112, 146], [146, 128], [184, 112], [214, 94], [236, 76], [252, 58]];
/* Đường đất ngoằn ngoèo trên ảnh Gemini (đo trên ảnh 640x360, chia 2), từ góc trái dưới lên đỉnh bên phải */
const ROAD_IMG = [[32, 176], [80, 167], [128, 158], [177, 151], [203, 141], [205, 139], [197, 135], [177, 131], [164, 129], [177, 125], [204, 121], [227, 117], [236, 113], [229, 109],
  [204, 107], [188, 105], [185, 103], [197, 99], [217, 97], [236, 95], [249, 92], [251, 89], [240, 85], [220, 83], [215, 81], [224, 77], [243, 73], [259, 68], [261, 64], [256, 61],
  [243, 59], [240, 56], [248, 52], [261, 49], [265, 45], [261, 43], [256, 43]].map(([x, y]) => [x, y + 1.5]);
function roadAt(k, R = ROAD) {
  const L = []; let tot = 0;
  for (let i = 1; i < R.length; i++) { const d = Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]); L.push(d); tot += d; }
  let s = Math.max(0, Math.min(1, k)) * tot;
  for (let i = 0; i < L.length; i++) {
    if (s <= L[i] || i === L.length - 1) { const f = Math.min(1, s / L[i]), a = R[i], b = R[i + 1]; return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) }; }
    s -= L[i];
  }
  return { x: R[R.length - 1][0], y: R[R.length - 1][1], ang: 0 };
}
/* Xe jeep đi trên đường ảnh Gemini: nhỏ dần khi lên cao (phối cảnh), quay đầu theo khúc cua */
function jeepOnRoad(p, imgs, k, t, moving) {
  const r = roadAt(k, ROAD_IMG), a = roadAt(k - 0.012, ROAD_IMG), b = roadAt(k + 0.012, ROAD_IMG);
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
  let fx = Math.max(-1, Math.min(1, (dx / d) * 2.2)); if (Math.abs(fx) < 0.18) fx = fx < 0 ? -0.18 : 0.18;   // khúc cua: xe "xoay" qua
  const depth = Math.max(0, Math.min(1, (r.y - 44) / 132)), w = 13 + depth * 41;
  const ang = Math.max(-0.4, Math.min(0.4, Math.atan2(dy, Math.abs(dx) + 0.001))) * 0.7;
  const im = imgs.jeepSprite, bob = moving && !reduceMotion ? Math.abs(Math.sin(t / 70)) * (0.3 + depth * 0.8) : 0;
  const g = p.g;
  g.save(); g.translate(r.x, r.y - bob); g.scale(fx, 1); g.rotate(ang);
  g.save(); g.scale(1, 0.25); glow(g, 0, 0, w * 0.55, '20,30,10', 0.35); g.restore();   // bóng dưới xe
  if (im) contain(g, im, 0, 0, w, w); else { g.scale(w / 44, w / 44); drawJeepFallback(pen(g), 0, 0, t, moving); }
  g.restore();
  return { x: r.x, y: r.y, w, dir: fx < 0 ? -1 : 1 };
}
function drawLangbiangFallback(p, t) {
  const { R, P, disc, line, g } = p;
  p.sky(0, 110, '#5ab0e8', '#d8f0ff'); clouds(p, t, [14, 32, 22, 40], 140);
  for (let x = 0; x < W; x++) { const y = 92 + Math.round(Math.sin(x / 37) * 7 + Math.sin(x / 13) * 2); R(x, y, 1, H - y, '#7fa8c8'); }   // dãy núi xa
  // núi Langbiang: 2 đỉnh (Bà Lang, Biang)
  for (let x = 0; x < W; x++) {
    const a = 40 + Math.abs(x - 252) * 0.62, b = 62 + Math.abs(x - 196) * 0.9, y = Math.round(Math.min(a, b) + Math.sin(x / 9) * 1.5);
    R(x, y, 1, H - y, x % 7 ? '#4f9a4a' : '#468c42');
    if (y < 70) R(x, y, 1, 2, '#6cb85c');
  }
  // rừng thông dưới chân núi
  for (let i = 0; i < 26; i++) { const x = Math.round(hash(i, 3) * W), by = 140 + Math.round(hash(3, i) * 34); if (Math.abs(x - 252) * 0.62 + 40 < by - 20) pine(p, x, by, 12 + Math.round(hash(i, 9) * 8)); }
  // đường đất lên đỉnh
  for (let i = 1; i < ROAD.length; i++) for (let w = -2; w <= 2; w++) line(ROAD[i - 1][0], ROAD[i - 1][1] + w, ROAD[i][0], ROAD[i][1] + w, w === -2 ? '#9a7448' : '#c89a62');
  // hoa (flora) + chim, bướm (fauna)
  for (let i = 0; i < 40; i++) { const x = Math.round(hash(i, 21) * W), y = 120 + Math.round(hash(21, i) * 58); P(x, y, ['#ff7aa2', '#ffd23f', '#ffffff', '#b07aff'][i % 4]); }
  if (!reduceMotion) for (let i = 0; i < 3; i++) { const bx = (i * 97 + t / 40) % 360 - 20, by = 26 + i * 9 + Math.sin(t / 300 + i) * 3, f = Math.sin(t / 120 + i) > 0; line(bx - 3, by - (f ? 2 : 0), bx, by, '#2a2a3a'); line(bx, by, bx + 3, by - (f ? 2 : 0), '#2a2a3a'); }
  R(250, 50, 4, 8, '#ffffff'); R(246, 46, 12, 4, '#e23b3b');   // cột mốc trên đỉnh
  g.globalAlpha = 0.1; R(0, 0, W, H, '#fff3c0'); g.globalAlpha = 1;
}
function langbiang(p, t, imgs) {
  if (imgs.langbiangBg) {
    cover(p.g, imgs.langbiangBg, 0, 0, W, H);
    softClouds(p.g, t, [18, 34, 10], 0.3); birds(p, t, 3, 22);
    glow(p.g, 40, -10, 90, '255,250,220', 0.25);   // nắng sớm
  } else drawLangbiangFallback(p, t);
}

/* Xe jeep vượt địa hình (tâm x, đáy by), có cả nhà Tom ngồi trên xe */
function drawJeepFallback(p, x, by, t, moving) {
  const { R, P, disc } = p, b = moving && !reduceMotion ? Math.round(Math.abs(Math.sin(t / 70))) : 0;
  const y = by - b;
  R(x - 18, y - 16, 36, 9, '#5b7d3a'); R(x - 18, y - 16, 36, 1, '#7ba050'); R(x + 10, y - 14, 10, 6, '#4f6e32');   // thân + mui trước
  R(x - 20, y - 15, 3, 8, '#3a3a3a'); disc(x - 21, y - 11, 4, 4, '#2a2a2a');                                     // bánh dự phòng
  R(x + 6, y - 26, 2, 11, '#2a2a2a'); R(x + 6, y - 26, 8, 2, '#2a2a2a'); R(x + 8, y - 24, 5, 7, '#a8dcf0');       // khung kính
  R(x - 16, y - 27, 22, 2, '#2a2a2a'); R(x - 16, y - 27, 2, 11, '#2a2a2a');                                        // khung mui trần
  // người: Tom tóc vàng, bố, mẹ
  [[x + 2, '#f2c94c'], [x - 6, '#3a2414'], [x - 12, '#1a1a2a']].forEach(([hx, hair], i) => { disc(hx, y - 20, 3, 3, '#f2c9a0'); R(hx - 3, y - 24, 7, 2, hair); R(hx - 3, y - 17, 7, 2, ['#e23b3b', '#2f6fd0', '#f4a300'][i]); });
  R(x + 18, y - 12, 2, 2, '#ffe27a');                                                                              // đèn pha
  [[x - 11, 0], [x + 11, 1]].forEach(([wx, i]) => { disc(wx, y - 4, 5, 5, '#1a1a1a'); disc(wx, y - 4, 2, 2, '#9aa4b0'); if (moving && !reduceMotion) P(wx + Math.round(Math.cos(t / 60 + i) * 3), y - 4 + Math.round(Math.sin(t / 60 + i) * 3), '#d0d6de'); });
}
function jeep(p, imgs, x, by, t, moving, ang = 0, maxW = 52, maxH = 40) {
  const g = p.g;
  g.save(); g.translate(Math.round(x), Math.round(by)); g.rotate(ang);
  if (imgs.jeepSprite) contain(g, imgs.jeepSprite, 0, 0, maxW, maxH); else drawJeepFallback(pen(g), 0, 0, t, moving);
  g.restore();
}
/* Bụi đất sau bánh xe */
function dust(p, x, y, t) {
  if (reduceMotion) return;
  const { g, disc } = p;
  for (let i = 0; i < 4; i++) { const ph = ((t / 400) + i / 4) % 1; g.globalAlpha = 0.5 * (1 - ph); disc(x - 6 - ph * 18, y - 2 - ph * 8, 2 + ph * 4, 2 + ph * 3, '#d8c09a'); }
  g.globalAlpha = 1;
}

/* Ngựa nhỏ có người cưỡi */
function horse(p, x, by, t, coat, rider) {
  const { R, P } = p, s = !reduceMotion && Math.sin(t / 90) > 0;
  R(x - 9, by - 13, 18, 6, coat); R(x + 7, by - 19, 4, 8, coat); R(x + 9, by - 21, 5, 4, coat); P(x + 12, by - 20, '#1a1a1a'); R(x + 6, by - 20, 2, 6, '#3a2414');   // thân, cổ, đầu, bờm
  R(x - 11, by - 12, 3, 5, '#3a2414');                                                                                                                       // đuôi
  [[-7, s], [-4, !s], [4, s], [7, !s]].forEach(([dx, up]) => R(x + dx, by - 7 - (up ? 1 : 0), 2, 7 - (up ? 1 : 0), coat));
  if (rider) { R(x - 2, by - 22, 5, 9, rider); R(x - 2, by - 27, 5, 5, '#f2c9a0'); R(x - 2, by - 28, 5, 2, '#3a2414'); }
}
/* Làng Cù Lần: nhà gỗ, suối, đồi thông */
const STREAM = y => 132 + Math.round(Math.sin(y / 40) * 6);
function drawCuLanFallback(p, t) {
  const { R, P, disc, g } = p;
  p.sky(0, 90, '#7cc4ee', '#e8f6ff'); clouds(p, t, [16, 30], 150);
  for (let x = 0; x < W; x++) { const y = 62 + Math.round(Math.sin(x / 30) * 8 + Math.sin(x / 11) * 3); R(x, y, 1, H - y, '#3f7d45'); }
  for (let i = 0; i < 22; i++) pine(p, Math.round(hash(i, 5) * W), 74 + Math.round(hash(5, i) * 18), 14 + Math.round(hash(i, 6) * 8), '#245e3c', '#1b4a2f');
  R(0, 96, W, 84, '#6aa84f'); for (let x = 0; x < W; x += 5) R(x, 96 + (x % 3), 2, 2, '#5b9a44');
  // nhà gỗ kiểu nhà dài, mái tranh nhọn
  [[60, 112], [130, 106], [250, 110]].forEach(([x, by], i) => {
    R(x - 20, by - 16, 40, 14, '#8a5a32'); for (let k = 0; k < 40; k += 5) R(x - 20 + k, by - 16, 1, 14, '#6b4423');
    for (let r = 0; r < 18; r++) R(x - 6 - r * 1.4, by - 34 + r, 12 + r * 2.8, 1, r % 3 ? '#c8a050' : '#a88438');
    R(x - 4, by - 12, 8, 10, '#3a2414'); R(x - 22, by - 2, 44, 3, '#5a3a1a'); for (let k = -18; k <= 18; k += 9) R(x + k, by + 1, 2, 7, '#5a3a1a');
  });
  // con suối chảy ngang
  for (let x = 0; x < W; x++) { const y = STREAM(x); R(x, y, 1, 12, '#4fa3d8'); R(x, y, 1, 1, '#9ad6f5'); }
  if (!reduceMotion) for (let i = 0; i < 12; i++) { const x = Math.round((i * 31 + t / 30) % W); R(x, STREAM(x) + 3 + (i % 3) * 3, 4, 1, '#d8f0ff'); }
  for (let i = 0; i < 20; i++) disc(Math.round(hash(i, 8) * W), STREAM(Math.round(hash(i, 8) * W)) + 13, 2, 1, '#9a9a8a');   // đá ven suối
  horse(p, 196, 126, t * 0.2, '#8a4a22', null); horse(p, 290, 160, t * 0.2, '#e8e0d0', null);   // ngựa gặm cỏ
  g.globalAlpha = 0.08; R(0, 0, W, H, '#fff3c0'); g.globalAlpha = 1;
}
function cuLan(p, t, imgs) {
  if (!imgs.cuLanVillageBg) { drawCuLanFallback(p, t); return; }
  cover(p.g, imgs.cuLanVillageBg, 0, 0, W, H); softClouds(p.g, t, [16, 30], 0.3);
  if (isDef(imgs.cuLanVillageBg, 'cuLanVillageBg') && !reduceMotion) {   // nước suối lấp lánh (suối ở y 130–148 trên ảnh mặc định)
    const g = p.g;
    for (let i = 0; i < 18; i++) {
      const x = (i * 43 + t / 22) % 340 - 10, y = 132 + (i % 4) * 4 + Math.round(Math.sin(i * 2.1) * 1.5), a = 0.35 + 0.35 * Math.sin(t / 260 + i * 1.7);
      if (a > 0.05) { g.globalAlpha = a; p.R(x, y, 3 + (i % 3), 1, '#ffffff'); }
    }
    g.globalAlpha = 1;
  }
}
/* Cả nhà Tom đi dọc con suối (ảnh mặc định): nửa đầu chu kỳ đi xe jeep, nửa sau cưỡi ngựa — trên lối cỏ y ≈ 166 */
function streamRide(p, t, imgs, k) {
  const g = p.g;
  if (k < 0.5) {
    const x = -40 + (k / 0.5) * 400, bob = reduceMotion ? 0 : Math.abs(Math.sin(t / 70)) * 1.2;
    g.save(); g.translate(x, 171 - bob); g.save(); g.scale(1, 0.22); glow(g, 0, 0, 28, '20,30,10', 0.35); g.restore();
    if (imgs.jeepSprite) contain(g, imgs.jeepSprite, 0, 0, 52, 34); else drawJeepFallback(pen(g), 0, 0, t, true);
    g.restore(); dust(p, x - 24, 171, t);
  } else {
    const x0 = -40 + ((k - 0.5) / 0.5) * 430;
    [['horseTom', 0, 40], ['horseDad', -44, 41], ['horseMom', -84, 35]].forEach(([key, off, h], i) => {
      const x = x0 + off, ph = t / 95 + i * 1.3, bob = reduceMotion ? 0 : Math.abs(Math.sin(ph)) * 1.6, rot = reduceMotion ? 0 : Math.sin(ph) * 0.03;
      g.save(); g.translate(x, 169); g.scale(1, 0.2); glow(g, 0, 0, 18, '20,30,10', 0.35); g.restore();
      if (ready(key)) sprite(g, SPR[key], x, 169 - bob, h, 1, rot);
    });
  }
}

/* Đêm cồng chiêng: lửa trại, nhà dài, người dân múa (dance > 0: đang múa) */
function fire(p, cx, by, t, big) {
  const { R, disc } = p, s = big ? 1.4 : 1;
  R(cx - 14 * s, by - 3, 28 * s, 3, '#5a3a1a'); R(cx - 10 * s, by - 6, 20 * s, 3, '#6b4423');
  const C = ['#e23b3b', '#ff7a1a', '#ffd23f', '#fff3b0'];
  for (let k = 0; k < 4; k++) { const f = reduceMotion ? 0 : Math.sin(t / 90 + k * 1.7) * 2; disc(cx + f * (k % 2 ? 1 : -1), by - 10 * s - k * 3 * s, (10 - k * 2) * s, (8 - k) * s, C[k]); }
  if (!reduceMotion) for (let i = 0; i < 6; i++) { const ph = ((t / 700) + i / 6) % 1; R(cx - 8 + hash(i, 4) * 16 + Math.sin(t / 200 + i) * 3, by - 20 * s - ph * 40, 1, 1, ph < 0.5 ? '#ffd23f' : '#ff7a1a'); }
}
function dancer(p, x, by, t, i, dancing) {
  const { R, disc } = p, j = dancing && !reduceMotion ? Math.round(Math.abs(Math.sin(t / 160 + i)) * 2) : 0, arm = dancing && !reduceMotion && Math.sin(t / 160 + i) > 0;
  const y = by - j;
  R(x - 3, y - 8, 2, 8, '#1a1a2a'); R(x + 1, y - 8, 2, 8, '#1a1a2a');
  R(x - 4, y - 18, 9, 11, '#1a1a2a'); R(x - 4, y - 14, 9, 2, '#e23b3b'); R(x - 4, y - 11, 9, 1, '#ffffff');   // áo thổ cẩm đen sọc đỏ trắng
  R(x - (arm ? 7 : 6), y - (arm ? 22 : 17), 2, arm ? 6 : 7, '#c8865a'); R(x + (arm ? 6 : 5), y - (arm ? 22 : 17), 2, arm ? 6 : 7, '#c8865a');
  disc(x, y - 21, 3, 3, '#c8865a'); R(x - 3, y - 25, 7, 2, '#1a1a1a');
  if (i % 3 === 0) { disc(x + 7, y - 15, 4, 4, '#c9a227'); disc(x + 7, y - 15, 2, 2, '#e8c860'); }   // người cầm chiêng
}
function drawGongNightFallback(p, t, dance) {
  const { R, P, disc, g } = p;
  p.sky(0, 110, '#0b0d2a', '#2a2350');
  for (let i = 0; i < 50; i++) P(hash(i, 2) * W, hash(2, i) * 90, (reduceMotion || (t / 400 + i) % 6 > 1) ? '#ffffff' : '#7a7aa0');
  disc(270, 24, 8, 8, '#fff6d0');
  for (let x = 0; x < W; x++) { const y = 82 + Math.round(Math.sin(x / 28) * 8); R(x, y, 1, H - y, '#141838'); }
  // nhà dài mái nhọn
  R(20, 86, 70, 20, '#3a2414'); for (let r = 0; r < 26; r++) R(55 - 6 - r * 1.6, 60 + r, 12 + r * 3.2, 1, '#4a3420'); R(50, 92, 10, 14, '#ffb347');
  R(0, 112, W, 68, '#2a2418'); for (let x = 0; x < W; x += 7) R(x, 112 + (x % 4), 3, 1, '#3a3020');
  // ánh lửa hắt sáng mặt đất
  g.globalAlpha = 0.25 + (reduceMotion ? 0 : Math.sin(t / 120) * 0.05); disc(160, 150, 90, 26, '#ff9a3a'); g.globalAlpha = 1;
  // người dân đứng/múa quanh lửa
  const n = 8;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (dance ? (reduceMotion ? 0 : t / 2400) : 0), x = 160 + Math.cos(a) * 64, by = 150 + Math.sin(a) * 16;
    if (Math.sin(a) < 0) dancer(p, x, by, t, i, dance);
  }
  fire(p, 160, 156, t, true);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (dance ? (reduceMotion ? 0 : t / 2400) : 0), x = 160 + Math.cos(a) * 64, by = 150 + Math.sin(a) * 16;
    if (Math.sin(a) >= 0) dancer(p, x, by, t, i, dance);
  }
}
/* Bếp nướng thịt heo: vỉ than + xiên thịt */
function grill(p, x, by, t) {
  const { R, g } = p;
  R(x - 16, by - 8, 32, 8, '#3a3a3a'); R(x - 16, by - 8, 32, 2, '#555'); R(x - 14, by, 3, 6, '#2a2a2a'); R(x + 11, by, 3, 6, '#2a2a2a');
  for (let k = 0; k < 6; k++) R(x - 14 + k * 5, by - 7, 3, 2, (reduceMotion || (t / 150 + k) % 3 > 1) ? '#ff7a1a' : '#e23b3b');
  for (let k = 0; k < 4; k++) { R(x - 18, by - 12 - k * 3 + 6, 36, 1, '#c8a050'); for (let m = 0; m < 4; m++) R(x - 12 + m * 7, by - 13 - k * 3 + 6, 5, 3, m % 2 ? '#8a3a1a' : '#b0552a'); }
  if (!reduceMotion) { g.globalAlpha = 0.35; for (let k = 0; k < 3; k++) { const ph = ((t / 1100) + k / 3) % 1; R(x - 6 + k * 6 + Math.sin(t / 300 + k) * 2, by - 16 - ph * 18, 2, 2, '#dddddd'); } g.globalAlpha = 1; }
}
/* Ảnh mặc định: lửa trại ở (162, 134); người K'Ho và cả nhà Tom nhảy vòng quanh lửa */
const DANCERS = ['l0', 'l1', 'tomDance', 'l2', 'l3', 'dadDance', 'l4', 'l5', 'momDance'];
const LINEUP = [[98, 'l0'], [118, 'l1'], [138, 'l2'], [188, 'l3'], [208, 'l4'], [228, 'l5']];
function fireFx(g, t, bg) {
  const f = reduceMotion ? 0 : Math.sin(t / 90) * 0.04 + Math.sin(t / 37) * 0.03;
  glow(g, 162, 126, 70, '255,150,50', 0.28 + f); glow(g, 162, 122, 26, '255,220,140', 0.32 + f);
  if (!reduceMotion) for (let i = 0; i < 10; i++) {   // tàn lửa bay lên
    const ph = ((t / 900) + i / 10) % 1, x = 156 + hash(i, 4) * 12 + Math.sin(t / 220 + i) * 4, y = 118 - ph * 46;
    g.globalAlpha = 1 - ph; g.fillStyle = ph < 0.5 ? '#ffd23f' : '#ff7a1a'; g.fillRect(x, y, 1, 1);
  }
  g.globalAlpha = 1;
}
function gongNightImg(p, t, imgs, dance) {
  const g = p.g, bg = imgs.gongShowNightBg;
  cover(g, bg, 0, 0, W, H);
  softClouds(g, t, [20, 36], 0.12);
  if (!dance) {
    LINEUP.forEach(([x, key], i) => { if (ready(key)) sprite(g, SPR[key], x, 119, 27, x > 162 ? -1 : 1, 0, reduceMotion ? 0 : Math.sin(t / 700 + i) * 0.012); });
    fireFx(g, t, bg);
    return;
  }
  const ring = DANCERS.map((key, i) => {
    const a = (i / DANCERS.length) * Math.PI * 2 + (reduceMotion ? 0 : t / 3200), sn = Math.sin(a);
    return { key, i, sn, x: 162 + Math.cos(a) * 82, by: 136 + sn * 18, h: 28 + (sn + 1) * 6 };
  }).sort((a, b) => a.sn - b.sn);
  const draw = d => {
    const ph = t / 170 + d.i * 0.9, bob = reduceMotion ? 0 : Math.abs(Math.sin(ph)) * 2.2, rot = reduceMotion ? 0 : Math.sin(ph) * 0.07;
    g.save(); g.translate(d.x, d.by); g.scale(1, 0.25); glow(g, 0, 0, d.h * 0.4, '0,0,0', 0.35); g.restore();
    if (ready(d.key)) sprite(g, SPR[d.key], d.x, d.by - bob, d.h, d.sn > 0 ? -1 : 1, rot);
  };
  ring.filter(d => d.sn < 0).forEach(draw);
  // vẽ lại đống lửa từ ảnh nền đè lên người phía sau
  const r = Math.max(W / bg.width, H / bg.height), ox = (bg.width - W / r) / 2, oy = (bg.height - H / r) / 2;
  g.imageSmoothingEnabled = true; g.drawImage(bg, ox + 140 / r * 1, oy + 108 / r, 44 / r, 34 / r, 140, 108, 44, 34); g.imageSmoothingEnabled = false;
  fireFx(g, t, bg);
  ring.filter(d => d.sn >= 0).forEach(draw);
}
function gongNight(p, t, imgs, dance) {
  if (isDef(imgs.gongShowNightBg, 'gongShowNightBg')) {
    gongNightImg(p, t, imgs, dance);
    if (dance) { if (ready('grill')) { sprite(p.g, SPR.grill, 284, 176, 24); grillSmoke(p.g, 284, 154, t); } else grill(p, 262, 170, t); }
    return;
  }
  if (imgs.gongShowNightBg) {
    cover(p.g, imgs.gongShowNightBg, 0, 0, W, H);
    if (dance) { for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + (reduceMotion ? 0 : t / 2400); dancer(p, 160 + Math.cos(a) * 70, 166 + Math.sin(a) * 8, t, i, true); } }
  } else drawGongNightFallback(p, t, dance);
  if (dance) grill(p, 262, 170, t);
}
/* Khói thịt nướng: vệt mềm bay lên */
function grillSmoke(g, x, y, t) {
  if (reduceMotion) return;
  for (let k = 0; k < 4; k++) { const ph = ((t / 1400) + k / 4) % 1; glow(g, x - 4 + k * 3 + Math.sin(t / 400 + k) * 3, y - ph * 26, 4 + ph * 6, '230,230,230', 0.28 * (1 - ph)); }
}
/* Ảnh thu nhỏ một cảnh vào khung polaroid (dùng canvas phụ) */
let _thumb = null;
function polaroid(p, t, fn, x, y, w, h) {
  if (!_thumb) { _thumb = document.createElement('canvas'); _thumb.width = W * K; _thumb.height = H * K; }
  const o = _thumb.getContext('2d'); o.setTransform(K, 0, 0, K, 0, 0); o.imageSmoothingEnabled = false; fn(pen(o), t);
  p.g.save(); p.g.fillStyle = 'rgba(0,0,0,0.35)'; p.g.fillRect(x - 2, y - 2, w + 8, h + 18); p.g.restore();   // bóng ảnh
  p.R(x - 4, y - 4, w + 8, h + 18, '#fffbe8'); p.R(x - 4, y + h + 13, w + 8, 1, '#d8cfb0');
  p.g.imageSmoothingEnabled = true; p.g.drawImage(_thumb, x, y, w, h); p.g.imageSmoothingEnabled = false;
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  hi: { who: 'Tom', v: 'v1', en: "Hi, Mi. I've been back from [Da Lat]. I have some [local specialities] for you.", vi: 'Chào Mi. Mình vừa ở [Đà Lạt] về. Mình có ít [đặc sản địa phương] cho bạn.' },
  thanks: { who: 'Mi', v: 'v2', en: 'Thanks, Tom. I guess you and your family [had a great time] there.', vi: 'Cảm ơn Tom. Mình đoán bạn và gia đình đã [có khoảng thời gian tuyệt vời] ở đó.' },
  visit: { who: 'Tom', v: 'v3', en: 'Yeah, we visited [Langbiang Mountain] and [Cu Lan Village]. We saw a [gong show] in the evening.', vi: 'Ừ, bọn mình đã đến [núi Langbiang] và [làng Cù Lần]. Buổi tối bọn mình xem [biểu diễn cồng chiêng].' },
  ask: { who: 'Mi', v: 'v4', en: 'What did you do on [Langbiang Mountain]?', vi: 'Bạn đã làm gì trên [núi Langbiang]?' },
  hold: { who: 'Lên đỉnh Langbiang', v: 'n1', en: 'Hold the button to [ride the jeep] to the top!', vi: 'Nhấn giữ nút để [đi xe jeep] lên đỉnh!' },
  jeep: { who: 'Tom', v: 'v5', en: 'We [rode a jeep] to the top. It was a [thrilling ride] up there.', vi: 'Bọn mình [đi xe jeep] lên đỉnh. Đó là một [chuyến đi đầy hồi hộp].' },
  eco: { who: 'Tom', v: 'v6', en: 'Then we took an [eco-tour] of Langbiang Mountain. They said that the area is rich in [flora and fauna] with more than [150] plant and animal [species].',
    vi: 'Sau đó bọn mình đi [tour du lịch sinh thái] núi Langbiang. Người ta nói khu vực này có [hệ động thực vật] phong phú với hơn [150] [loài] cây và động vật.' },
  photoAsk: { who: 'Chụp ảnh', v: 'n2', en: 'Take a photo of the [magnificent scenery]!', vi: 'Chụp ảnh [phong cảnh hùng vĩ] nào!' },
  amazing: { who: 'Mi', v: 'v7', en: 'Sounds amazing! What did you do then?', vi: 'Nghe tuyệt quá! Sau đó bạn làm gì?' },
  photo: { who: 'Tom', v: 'v8', en: 'We took pictures of the [magnificent scenery]. It was really [enjoyable]!', vi: 'Bọn mình chụp ảnh [phong cảnh hùng vĩ], thật sự rất [vui]!' },
  explore: { who: 'Mi', v: 'v9', en: 'Then did you explore [Cu Lan Village]?', vi: 'Rồi bạn có khám phá [làng Cù Lần] không?' },
  choose: { who: 'Làng Cù Lần', v: 'n3', en: 'What did Tom do in Cu Lan Village? Choose the right activity!', vi: 'Tom đã làm gì ở làng Cù Lần? Chọn đúng hoạt động nhé!' },
  noski: { who: 'Gợi ý', v: 'n4', en: 'Not [skiing]! Read again.', vi: 'Không phải [trượt tuyết]! Đọc lại nhé.' },
  ride: { who: 'Tom', v: 'v10', en: 'Yes. We had a [brilliant tour] around the village. We also [rode horses] and a jeep [along a stream].', vi: 'Có. Bọn mình có một [chuyến tham quan tuyệt vời] quanh làng. Bọn mình còn [cưỡi ngựa] và đi xe jeep [dọc theo một con suối].' },
  exciting: { who: 'Mi', v: 'v11', en: 'That must have been [exciting], Tom.', vi: 'Chắc hẳn là [hào hứng] lắm, Tom nhỉ.' },
  join: { who: 'Đêm cồng chiêng', v: 'n5', en: 'Press the button to join the [gong show]!', vi: 'Bấm nút để tham gia [đêm cồng chiêng]!' },
  gong: { who: 'Tom', v: 'v12', en: 'It definitely was. In the evening, we saw an interesting [gong show]. We [danced and sang with the locals].', vi: 'Chắc chắn rồi. Buổi tối, bọn mình xem một [buổi diễn cồng chiêng] thú vị. Bọn mình [nhảy múa và hát cùng người dân địa phương].' },
  pork: { who: 'Tom', v: 'v13', en: 'And we tried [grilled pork]. It was a really [memorable] evening.', vi: 'Và bọn mình đã ăn thử [thịt heo nướng]. Đó thật là một buổi tối [đáng nhớ].' },
  pics: { who: 'Tom', v: 'v14', en: "I'll show you some pictures I took there.", vi: 'Mình sẽ cho bạn xem vài tấm ảnh mình chụp ở đó.' },
  cool: { who: 'Mi', v: 'v15', en: 'Cool!', vi: 'Hay quá!' }
};
const ALBUM = [
  { icon: '🚙', en: 'Langbiang Jeep & Eco-tour', vi: 'Xe jeep & du lịch sinh thái' },
  { icon: '🐎', en: 'Cu Lan Village', vi: 'Làng Cù Lần: cưỡi ngựa, suối' },
  { icon: '🥁', en: 'Gong Show', vi: 'Đêm cồng chiêng' },
  { icon: '🍖', en: 'Grilled Pork', vi: 'Thịt heo nướng' }
];
const SLOTS = [[22, 22], [166, 22], [22, 100], [166, 100]], SW = 132, SH = 58;
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', climb: 0, holding: false, photo: 0, step: 'day', ride: 0, dance: 0, shake: 0, fade: 0, next: null });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.hi);
  const [pct, setPct] = useState(0);
  const [eco, setEco] = useState(false);
  const [photo, setPhoto] = useState(false);
  const [photoDone, setPhotoDone] = useState(false);
  const [step, setStep] = useState('day');     // cảnh 3: day (làng Cù Lần) → night (đêm cồng chiêng)
  const [ride, setRide] = useState(false);
  const [wrongSki, setWrongSki] = useState(false);
  const [dance, setDance] = useState(false);
  const [party, setParty] = useState(false);

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const timers = useRef([]);
  const later = (ms, fn) => { timers.current.push(setTimeout(fn, ms)); };
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const say = useCallback(s => { if (Nghe.cho(() => say(s))) return; Nghe.moi(started, () => say(s)); setSub(s); if (started.current && s.v) Sound.voice(s.v, plainText(s.en)); }, []);
  const chain = (list, done) => Nghe.chain(list, say, done, id => timers.current.push(id), started, () => { clearLater(); chain(list, done); });   // câu trước đọc hết mới sang câu sau
  const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); clearLater(); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []);

  useEffect(() => {
    const g = G.current;
    clearLater();
    if (scene === 'title') chain([SUBS.hi, SUBS.thanks]);
    if (scene === 'langbiang') { g.climb = 0; g.holding = false; g.photo = 0; setPct(0); setEco(false); setPhoto(false); setPhotoDone(false); chain([SUBS.visit, SUBS.ask, SUBS.hold]); }
    if (scene === 'village') { g.step = 'day'; g.ride = 0; g.dance = 0; setStep('day'); setRide(false); setWrongSki(false); setDance(false); setParty(false); chain([SUBS.explore, SUBS.choose]); }
    if (scene === 'finish') { chain([SUBS.pics, SUBS.cool]); saveProgress({ story: 1 }); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = 0, eng = 0, gongT = 0, crk = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current, def = isDef(I.langbiangBg, 'langbiangBg');
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (g.scene === 'langbiang' && g.holding && g.climb < 1) {
        g.climb = Math.min(1, g.climb + dt / 5000);
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.climb);
        const pc = Math.floor(g.climb * 100); if (pc !== lastPct) { lastPct = pc; setPct(pc); }
        eng -= dt; if (eng < 0) { eng = 260; Sound.play('engine'); }
        if (g.climb >= 1) {
          g.holding = false; Sound.play('done'); clearLater();
          chain([SUBS.jeep], () => { setEco(true); Sound.play('sparkle'); chain([SUBS.eco, SUBS.photoAsk]); });
        }
      }
      if (g.scene === 'title') {
        langbiang(p, now, I);
        if (def) {
          const j = jeepOnRoad(p, I, 0.035 + (reduceMotion ? 0 : Math.sin(now / 1800) * 0.02), now, true); dust(p, j.x - 22 * j.dir, j.y, now);
          if (ready('tom')) sprite(ctx, SPR.tom, 238, 178, 46, 1, 0, reduceMotion ? 0 : Math.sin(now / 600) * 0.012);
          if (ready('mi')) sprite(ctx, SPR.mi, 276, 178, 45, 1, 0, reduceMotion ? 0 : Math.sin(now / 650 + 1) * 0.012);
        } else { jeep(p, I, 70, 160, now, true); dust(p, 52, 160, now); }
      } else if (g.scene === 'langbiang') {
        langbiang(p, now, I);
        const moving = g.holding && g.climb < 1;
        if (def) { const j = jeepOnRoad(p, I, g.climb, now, moving); if (moving && j.w > 20) dust(p, j.x - j.w * 0.4 * j.dir, j.y, now); }
        else { const r = roadAt(g.climb); jeep(p, I, r.x, r.y + 2, now, moving, r.ang * 0.8, 44, 34); if (moving) dust(p, r.x - 10, r.y + 2, now); }
        if (g.photo) {
          const a = Math.max(0, 1 - (now - g.photo) / 600);
          if (a > 0) { ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
          else { ctx.fillStyle = '#fffbe8'; ctx.fillRect(0, 0, W, 5); ctx.fillRect(0, 0, 5, H); ctx.fillRect(W - 5, 0, 5, H); ctx.fillRect(0, H - 5, W, 5); }
        }
      } else if (g.scene === 'village') {
        if (g.step === 'day') {
          const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
          ctx.save(); ctx.translate(sh, 0);
          cuLan(p, now, I);
          if (g.ride && isDef(I.cuLanVillageBg, 'cuLanVillageBg')) streamRide(p, now, I, ((now - g.ride) / 9000) % 1);
          else if (g.ride) {   // cưỡi ngựa + xe jeep chạy dọc con suối
            const k = ((now - g.ride) / 6000) % 1, x = -30 + k * 380;
            horse(p, x, STREAM(x) + 26, now, '#8a4a22', '#e23b3b'); horse(p, x - 26, STREAM(x - 26) + 28, now, '#e8e0d0', '#2f6fd0');
            jeep(p, I, x - 66, STREAM(x - 66) + 30, now, true, 0, 44, 34); dust(p, x - 80, STREAM(x - 66) + 30, now);
          }
          ctx.restore();
        } else {
          gongNight(p, now, I, !!g.dance);
          if (g.dance) {
            gongT -= dt; if (gongT < 0) { gongT = 1300; Sound.play('gong'); later(650, () => Sound.play('drum')); }
            crk -= dt; if (crk < 0) { crk = 500 + Math.random() * 400; Sound.play('crackle'); }
          }
        }
      } else if (g.scene === 'finish') {
        ctx.fillStyle = '#5a3a22'; ctx.fillRect(0, 0, W, H);
        for (let y = 0; y < H; y += 12) { ctx.fillStyle = '#4e321d'; ctx.fillRect(0, y, W, 1); }
        polaroid(p, now, (q, t) => { langbiang(q, t, I); if (def) jeepOnRoad(q, I, 0.42, t, false); else jeep(q, I, 252, 60, t, false, 0, 44, 34); }, SLOTS[0][0], SLOTS[0][1], SW, SH);
        polaroid(p, now, (q, t) => {
          cuLan(q, t, I);
          if (isDef(I.cuLanVillageBg, 'cuLanVillageBg') && ready('horseTom')) { sprite(q.g, SPR.horseTom, 190, 172, 48); sprite(q.g, SPR.horseDad, 136, 170, 46); sprite(q.g, SPR.horseMom, 92, 168, 40); }
          else { horse(q, 150, 160, t, '#8a4a22', '#e23b3b'); horse(q, 120, 164, t, '#e8e0d0', '#2f6fd0'); }
        }, SLOTS[1][0], SLOTS[1][1], SW, SH);
        polaroid(p, now, (q, t) => gongNight(q, t, I, true), SLOTS[2][0], SLOTS[2][1], SW, SH);
        polaroid(p, now, (q, t) => {
          if (isDef(I.gongShowNightBg, 'gongShowNightBg') && ready('grill')) {
            cover(q.g, I.gongShowNightBg, 0, 0, W, H); q.g.fillStyle = 'rgba(10,8,30,0.35)'; q.g.fillRect(0, 0, W, H); fireFx(q.g, t, I.gongShowNightBg);
            sprite(q.g, SPR.grill, 200, 178, 110); grillSmoke(q.g, 200, 80, t); sprite(q.g, SPR.tomDance, 80, 178, 120);
          } else { q.R(0, 0, W, H, '#2a2418'); fire(q, 70, 170, t, true); q.g.save(); q.g.translate(170, 40); q.g.scale(3, 3); grill(pen(q.g), 16, 36, t); q.g.restore(); }
        }, SLOTS[3][0], SLOTS[3][1], SW, SH);
      }
      if (g.fade > 0) {
        g.fade += dt / 320;
        if (g.next && g.fade >= 1) { g.scene = g.next; setScene(g.next); g.next = null; g.fade = 1; }
        const a = Math.max(0, Math.min(1, g.next ? g.fade : 2 - g.fade));
        ctx.fillStyle = '#07060f';
        for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) if (hash(x >> 3, y >> 3) < a) ctx.fillRect(x, y, 8, 8);
        if (!g.next && g.fade >= 2) g.fade = 0;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const touch = () => { started.current = true; Sound.unlock(); };
  const startTrip = () => { touch(); Sound.play('engine'); later(300, () => Sound.play('engine')); go('langbiang'); };
  const holdDown = e => {
    const g = G.current; if (g.climb >= 1) return; e.preventDefault();
    touch(); g.holding = true; Sound.play('engine');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const snap = () => {
    touch(); if (photo) return;
    clearLater(); G.current.photo = performance.now(); setPhoto(true); Sound.play('shutter'); later(700, () => Sound.play('sparkle'));
    chain([SUBS.amazing, SUBS.photo], () => setPhotoDone(true));
  };
  const pickActivity = k => {
    touch(); if (ride) return;
    clearLater();
    if (k === 'ski') { G.current.shake = performance.now(); setWrongSki(true); Sound.play('wrong'); say(SUBS.noski); return; }
    G.current.ride = performance.now(); setRide(true); setWrongSki(false); Sound.play('correct'); Sound.play('engine');
    chain([SUBS.ride, SUBS.exciting], () => { G.current.step = 'night'; setStep('night'); Sound.play('swoosh'); later(300, () => Sound.play('crackle')); say(SUBS.join); });
  };
  const joinParty = () => {
    touch(); if (dance) return;
    clearLater(); G.current.dance = performance.now(); setDance(true); Sound.play('gong');
    chain([SUBS.gong, SUBS.pork], () => { setParty(true); Sound.play('done'); });
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none whitespace-nowrap';
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const top = pct >= 100;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} data-step={step} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: chuyến đi Đà Lạt của Tom" />
        {scene === 'title' && <div className="absolute inset-x-[14%] top-[5%] bg-black/55 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(5.6vw, 42px)' }}>TOM'S DA LAT ADVENTURE</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.8vw, 19px)' }}>Chuyến phiêu lưu Đà Lạt của Tom · 🎁 local specialities</p>
        </div>}
        {scene === 'langbiang' && <p className={`${tag} left-[2%] top-[3%]`} data-climb style={{ fontSize: 'min(3vw, 20px)' }}>⛰️ LANGBIANG · 🚙 {pct}%</p>}
        {scene === 'langbiang' && top && <p className={`${okTag} left-[3%] top-[12%] text-center`} data-thrill style={{ fontSize: 'min(3.4vw, 24px)' }}>Thrilling ride! 🎢</p>}
        {scene === 'langbiang' && eco && <div className="absolute left-[3%] top-[30%] max-w-[52%] bg-[#ecfdf0] border-4 border-emerald-700 shadow-[4px_4px_0_#000] px-2 py-1 pointer-events-none font-pixel leading-tight" data-eco>
          <p className="text-emerald-800" style={{ fontSize: 'min(3vw, 21px)' }}>🌿 ECO-TOUR</p>
          <p className="text-slate-900" style={{ fontSize: 'min(2.6vw, 18px)' }} lang="en">Rich in <b className="underline decoration-yellow-500 decoration-2 underline-offset-4">flora &amp; fauna</b> (&gt;150 species)</p>
          <p className="text-slate-600" style={{ fontSize: 'min(2.3vw, 16px)' }}>Hệ động thực vật phong phú, hơn 150 loài</p>
        </div>}
        {scene === 'langbiang' && photo && <p className={`${tag} left-[3%] bottom-[6%]`} data-photo style={{ fontSize: 'min(2.8vw, 19px)' }}>📸 Magnificent scenery saved!</p>}
        {scene === 'village' && <p className={`${tag} left-[2%] top-[3%]`} style={{ fontSize: 'min(3vw, 20px)' }}>{step === 'day' ? '🏡 CU LAN VILLAGE' : '🔥 GONG SHOW NIGHT'}</p>}
        {scene === 'village' && step === 'day' && ride && <p className={`${okTag} right-[3%] top-[4%] text-center`} data-ride style={{ fontSize: 'min(2.8vw, 20px)' }}>🐎 Horses &amp; 🚙 jeep<br />along a stream ✓</p>}
        {scene === 'village' && step === 'night' && dance && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[14%] text-center whitespace-nowrap`} data-memorable style={{ fontSize: 'min(3.2vw, 23px)' }}>✨ A really memorable evening! ✨</p>}
        {scene === 'finish' && <>
          <p className="absolute inset-x-0 top-[1%] text-center font-pixel text-yellow-300 pointer-events-none drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(3vw, 21px)' }}>📷 TOM'S DA LAT ALBUM</p>
          {ALBUM.map((a, i) => <p key={a.en} data-album className="absolute font-pixel text-slate-900 text-center pointer-events-none leading-none" style={{ left: SLOTS[i][0] / W * 100 + '%', width: SW / W * 100 + '%', top: (SLOTS[i][1] + SH + 2) / H * 100 + '%', fontSize: 'min(2.3vw, 16px)' }}>
            {a.icon} <b lang="en">{a.en}</b></p>)}
        </>}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className={`font-pixel text-lg leading-none mb-1 flex-1 ${sub.who === 'Tom' ? 'text-sky-300' : sub.who === 'Mi' ? 'text-rose-300' : 'text-indigo-300'}`}>{sub.who}</p>
          {sub.v && <button type="button" onClick={() => { touch(); Sound.voice(sub.v, plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu thoại">🔁 Nghe</button>}
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-indigo-200 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={startTrip}>🚙 START TRIP</button>}
          {scene === 'langbiang' && !top && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để lái xe jeep lên đỉnh">
              <span className="relative">🚙 HOLD TO RIDE JEEP TO THE TOP · {pct}%</span>
            </button>)}
          {scene === 'langbiang' && eco && !photo && <button className={gold} data-snap onClick={snap}>TAKE PHOTO 📸 (Magnificent scenery)</button>}
          {scene === 'langbiang' && photoDone && <button className={gold} onClick={click(() => go('village'))}>NEXT ▶</button>}
          {scene === 'village' && step === 'day' && !ride && <>
            <button className={plain} data-act="ride" onClick={() => pickActivity('ride')}>🐎 RIDE HORSES &amp; JEEP ALONG A STREAM</button>
            <button className={`${plain} ${wrongSki ? 'ring-4 ring-rose-400' : ''}`} data-act="ski" onClick={() => pickActivity('ski')}>⛷️ GO SKIING</button>
          </>}
          {scene === 'village' && step === 'night' && !dance && <button className={gold} data-join onClick={joinParty}>JOIN GONG SHOW &amp; TRY GRILLED PORK 🔥</button>}
          {scene === 'village' && step === 'night' && party && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
          {scene === 'finish' && <button className={gold} onClick={click(onLesson)}>VÀO GAME BÀI HỌC ▶</button>}
        </div>
      </section>
    </div>
  );
}

/* ========================= Cài đặt ảnh (Modal) ========================= */
function AssetModal({ assets, setAssets, errors, onClose }) {
  const [urls, setUrls] = useState({});
  const [note, setNote] = useState('');
  const boxRef = useRef(null);
  useEffect(() => {
    const k = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k); boxRef.current && boxRef.current.focus();
    return () => document.removeEventListener('keydown', k);
  }, [onClose]);
  const fromFile = (key, file) => {
    if (!file) return;
    if (!/^image\/(png|jpe?g)$/.test(file.type)) { setNote('Chỉ nhận ảnh PNG hoặc JPG.'); return; }
    if (file.size > 5 * 1024 * 1024) { setNote('Ảnh lớn hơn 5 MB, hãy chọn ảnh nhỏ hơn.'); return; }
    const r = new FileReader();
    r.onload = () => { setAssets(a => ({ ...a, [key]: String(r.result) })); setNote(''); Sound.play('pop'); };
    r.onerror = () => setNote('Không đọc được file ảnh.');
    r.readAsDataURL(file);
  };
  const fromUrl = key => {
    const u = String(urls[key] || '').trim();
    if (!/^https?:\/\/\S+$/i.test(u) && !/^data:image\/(png|jpe?g);base64,/i.test(u)) { setNote('Link ảnh phải bắt đầu bằng http:// hoặc https://'); return; }
    setAssets(a => ({ ...a, [key]: u })); setNote(''); Sound.play('pop');
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/75 grid place-items-center p-3" onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={boxRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Cài đặt ảnh"
        className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto bg-slate-900 border-4 border-white shadow-[8px_8px_0_#000] p-4 outline-none">
        <div className="flex items-center gap-2">
          <h2 className="font-pixel text-3xl text-yellow-300 flex-1">🖼️ Cài đặt ảnh</h2>
          <button type="button" onClick={onClose} className="min-w-[44px] min-h-[44px] font-pixel text-2xl bg-slate-700" aria-label="Đóng">✕</button>
        </div>
        <p className="text-sm text-slate-300 mt-1">Chọn ảnh PNG/JPG từ máy hoặc dán link ảnh. Ảnh chỉ dùng tạm trong lần mở trang này (tải lại trang là về ảnh mặc định).</p>
        {note && <p className="mt-2 text-rose-300" role="alert">{note}</p>}
        <div className="grid gap-3 mt-3 sm:grid-cols-2">
          {Object.keys(DEFAULT_ASSETS).map(key => (
            <div key={key} className="border-4 border-slate-600 p-2" data-asset={key}>
              <p className="font-pixel text-xl text-white">{ASSET_INFO[key].name}</p>
              <p className="text-xs text-slate-400">{ASSET_INFO[key].hint} · <code>{key}</code></p>
              <div className="mt-2 h-24 bg-slate-950 grid place-items-center overflow-hidden">
                {assets[key] && !errors[key]
                  ? <img src={assets[key]} alt={ASSET_INFO[key].name} className="max-h-24 max-w-full pixelated" />
                  : <span className="text-sm text-slate-400">{errors[key] ? '⚠ Không tải được ảnh — đang dùng tranh pixel' : 'Đang dùng tranh pixel mặc định'}</span>}
              </div>
              <label className="mt-2 flex items-center justify-center min-h-[44px] bg-indigo-800 text-white font-pixel text-xl cursor-pointer">
                📁 Chọn file ảnh
                <input type="file" accept="image/png,image/jpeg" className="sr-only" onChange={e => fromFile(key, e.target.files && e.target.files[0])} />
              </label>
              <div className="flex gap-2 mt-2">
                <input type="url" inputMode="url" placeholder="Dán link ảnh https://..." value={urls[key] || ''} onChange={e => setUrls(u => ({ ...u, [key]: e.target.value }))}
                  className="flex-1 min-w-0 min-h-[44px] px-2 text-[16px] bg-slate-950 text-white border-2 border-slate-500 focus:border-yellow-300 outline-none" />
                <button type="button" onClick={() => fromUrl(key)} className="min-h-[44px] px-3 font-pixel text-xl bg-slate-700 text-white">Dùng</button>
              </div>
              {assets[key] && <button type="button" onClick={() => { setAssets(a => ({ ...a, [key]: DEFAULT_ASSETS[key] })); Sound.play('click'); }}
                className="mt-2 w-full min-h-[40px] font-pixel text-lg bg-slate-800 text-slate-200">↺ Dùng lại ảnh mặc định</button>}
            </div>))}
        </div>
        <div className="flex justify-end mt-4"><button type="button" onClick={onClose} className="font-pixel text-2xl min-h-[48px] px-6 bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]">XONG</button></div>
      </div>
    </div>
  );
}

/* ------------------------- Đọc cả bài: mp3 từng câu, câu đang đọc sáng lên ------------------------- */
function useReader(list) {
  const [cur, setCur] = useState(-1);
  const r = useRef({ a: null });
  const api = useRef(null);
  if (!api.current) {
    const halt = () => { if (r.current.a) { try { r.current.a.pause(); } catch (e) { /* bỏ qua */ } r.current.a = null; } };
    const stop = () => { halt(); setCur(-1); };
    const playAt = i => {
      halt();
      if (i >= list.length || Sound.muted) { setCur(-1); return; }
      Sound.stopVoice();
      const a = new Audio(list[i]); r.current.a = a; setCur(i);
      const next = () => { if (r.current.a === a) playAt(i + 1); };
      a.onended = next; a.onerror = next;
      const p = a.play(); if (p && p.catch) p.catch(() => { if (r.current.a === a) stop(); });
    };
    api.current = { stop, playAt };
  }
  useEffect(() => api.current.stop, []);
  return { cur, playing: cur >= 0, stop: api.current.stop, playAt: api.current.playAt };
}
function ReadBtn({ reader, scrollRef, idOf }) {
  useEffect(() => { // cuộn khung bài đọc theo câu đang đọc
    if (reader.cur < 0) return;
    const el = document.getElementById(idOf(reader.cur)), box = scrollRef.current;
    if (el && box) box.scrollTo({ top: Math.max(0, box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top - 60), behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [reader.cur, scrollRef, idOf]);
  return (
    <button type="button" data-read onClick={() => { Sound.unlock(); if (reader.playing) reader.stop(); else reader.playAt(0); }}
      className="font-pixel text-xl min-h-[44px] px-3 bg-sky-300 text-sky-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff] whitespace-nowrap"
      aria-pressed={reader.playing}>{reader.playing ? '⏹ Dừng đọc' : '▶ Nghe cả bài'}</button>
  );
}
const READING_CLS = 'bg-sky-300/40 outline outline-2 outline-sky-400 rounded';


/* ========================= PHẦN 2: KHÁM PHÁ CHUYẾN ĐI ĐÀ LẠT ========================= */
// Nguyên văn hội thoại; mỗi lượt lời tách câu. Chỉ số câu đếm liên tục s0..s26 (bằng chứng + đọc cả bài).
const DIALOGUE = [
  { who: 'Tom', s: ['Hi, Mi.', "I've been back from Da Lat.", 'I have some local specialities for you.'] },
  { who: 'Mi', s: ['Thanks, Tom.', 'I guess you and your family had a great time there.'] },
  { who: 'Tom', s: ['Yeah, we visited Langbiang Mountain and Cu Lan Village.', 'We saw a gong show in the evening.'] },
  { who: 'Mi', s: ['What did you do on Langbiang Mountain?'] },
  { who: 'Tom', s: ['We rode a jeep to the top.', 'It was a thrilling ride up there.', 'Then we took an eco-tour of Langbiang Mountain.', 'They said that the area is rich in flora and fauna with more than 150 plant and animal species.'] },
  { who: 'Mi', s: ['Sounds amazing!', 'What did you do then?'] },
  { who: 'Tom', s: ['We took pictures of the magnificent scenery. It was really enjoyable!'] },
  { who: 'Mi', s: ['Then did you explore Cu Lan Village?'] },
  { who: 'Tom', s: ['Yes.', 'We had a brilliant tour around the village.', 'We also rode horses and a jeep along a stream.'] },
  { who: 'Mi', s: ['That must have been exciting, Tom.'] },
  { who: 'Tom', s: ['It definitely was.', 'In the evening, we saw an interesting gong show.', 'We danced and sang with the locals.', 'And we tried grilled pork.', 'It was a really memorable evening.', "I'll show you some pictures I took there."] },
  { who: 'Mi', s: ['Cool!'] }
];
const LEFT_SIDE = ['Tom'];
const SPEAKER = {
  Tom: { vi: 'Tom', tag: 'T', bub: 'bg-sky-50', av: 'bg-sky-300 text-sky-950', name: 'text-sky-700' },
  Mi: { vi: 'Mi', tag: 'M', bub: 'bg-rose-50', av: 'bg-rose-300 text-rose-950', name: 'text-rose-700' }
};
const VOCAB = DECK ? DECK.vocab : {
  'local specialities': { type: 'n. phr.', vi: 'đặc sản địa phương' },
  'gong show': { type: 'n. phr.', vi: 'buổi biểu diễn cồng chiêng' },
  'thrilling ride': { type: 'n. phr.', vi: 'chuyến đi đầy hồi hộp, cảm giác mạnh' },
  'eco-tour': { type: 'n.', vi: 'chuyến du lịch sinh thái' },
  'flora and fauna': { type: 'n. phr.', vi: 'hệ thực vật và động vật (hệ động thực vật)' },
  'species': { type: 'n.', vi: 'loài (sinh vật)' },
  'magnificent scenery': { type: 'n. phr.', vi: 'phong cảnh hùng vĩ, tráng lệ' },
  'brilliant tour': { type: 'n. phr.', vi: 'chuyến tham quan tuyệt vời' },
  'grilled pork': { type: 'n. phr.', vi: 'thịt heo (lợn) nướng' },
  'memorable': { type: 'adj.', vi: 'đáng nhớ' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(local specialities|gong show|thrilling ride|eco-tour|flora and fauna|species|magnificent scenery|brilliant tour|grilled pork|memorable)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'Tom and his family visited Langbiang Mountain and Cu Lan Village.', answer: 'True', ev: 5,
    explain: 'Đúng. Tom nói "We visited **Langbiang Mountain** and **Cu Lan Village**" — gia đình Tom đã đến **núi Langbiang** và **làng Cù Lần**.' },
  { type: 'tf', q: 'In the evening, Tom tried grilled fish.', answer: 'False', ev: 23,
    explain: 'Sai. Buổi tối Tom ăn thử **thịt heo nướng** (grilled pork), không phải cá nướng.' },
  { type: 'gap', q: 'The area is rich in flora and fauna with more than ____ plant and animal species.', options: ['50', '105', '150', '1,500'], answer: '150', ev: 11,
    explain: 'Khu vực Langbiang có **hệ động thực vật** (flora and fauna) phong phú với **hơn 150 loài** cây và động vật.' },
  { type: 'gap', q: 'We took pictures of the ____ scenery.', options: ['boring', 'magnificent', 'crowded', 'dark'], answer: 'magnificent', ev: 14,
    explain: 'Tom chụp ảnh **phong cảnh hùng vĩ** (magnificent scenery) trên núi Langbiang.' },
  { type: 'mc', q: 'How did Tom get to the top of Langbiang Mountain?', options: ['By horse', 'On foot', 'By jeep', 'By cable car'], answer: 'By jeep', ev: 8,
    explain: 'Tom nói "We **rode a jeep** to the top" — cả nhà đi **xe jeep** lên đỉnh, đó là một **chuyến đi đầy hồi hộp** (thrilling ride).' },
  { type: 'mc', q: 'What did Tom do in Cu Lan Village?', options: ['He went skiing on the mountain.', 'He rode horses and a jeep along a stream.', 'He swam in a big lake.', 'He climbed a waterfall.'], answer: 'He rode horses and a jeep along a stream.', ev: 18,
    explain: 'Ở làng Cù Lần, Tom có **chuyến tham quan tuyệt vời** (brilliant tour) và **cưỡi ngựa, đi xe jeep dọc theo con suối**.' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "Tom has some local specialities for Mi.", answer: "True", ev: 2,
    explain: "Đúng. Tom có mang **đặc sản địa phương** (local specialities) cho Mi." },
  { type: 'tf', q: "The ride to the top of Langbiang Mountain was boring.", answer: "False", ev: 9,
    explain: "Sai. Chuyến đi lên đỉnh rất **hồi hộp, thú vị** (thrilling)." },
  { type: 'tf', q: "Tom and his family danced and sang with the locals.", answer: "True", ev: 22,
    explain: "Đúng. Họ đã **nhảy múa và ca hát với người dân địa phương** (the locals)." },
  { type: 'tf', q: "Tom and his family saw the gong show in the morning.", answer: "False", ev: 21,
    explain: "Sai. Họ xem cồng chiêng vào **buổi tối** (in the evening)." },
  { type: 'gap', q: "They took an ____ of Langbiang Mountain.", options: ["eco-tour", "exam", "interview", "order"], answer: "eco-tour", ev: 10,
    explain: "**Eco-tour** = **chuyến du lịch sinh thái**." },
  { type: 'gap', q: "They had a ____ tour around Cu Lan Village.", options: ["brilliant", "terrible", "boring", "dangerous"], answer: "brilliant", ev: 17,
    explain: "**Brilliant** = **tuyệt vời**." },
  { type: 'gap', q: "In the evening, they saw an interesting ____ show.", options: ["gong", "fashion", "puppet", "magic"], answer: "gong", ev: 21,
    explain: "**Gong show** = **buổi biểu diễn cồng chiêng**." },
  { type: 'gap', q: "It was a really ____ evening.", options: ["memorable", "lonely", "sad", "ordinary"], answer: "memorable", ev: 24,
    explain: "**Memorable** = **đáng nhớ**." },
  { type: 'mc', q: "What food did Tom try in the evening?", options: ["Grilled pork", "Grilled fish", "Fried chicken", "Seafood soup"], answer: "Grilled pork", ev: 23,
    explain: "Tom ăn thử **thịt heo nướng** (grilled pork)." },
  { type: 'mc', q: "What will Tom show Mi?", options: ["Some pictures he took there", "A video of the gong show", "His new jeep", "A map of Da Lat"], answer: "Some pictures he took there", ev: 25,
    explain: "Tom sẽ cho Mi xem **những bức ảnh** cậu chụp ở đó." },
  { type: 'mc', q: "What is the area of Langbiang Mountain rich in?", options: ["Flora and fauna", "Gold and silver", "Rice and coffee", "Rivers and lakes"], answer: "Flora and fauna", ev: 11,
    explain: "Khu vực này giàu **hệ thực vật và động vật** (flora and fauna)." },
  { type: 'mc', q: "What did Tom do after he got to the top of the mountain?", options: ["He took an eco-tour and pictures.", "He watched a puppet show.", "He went back to the village at once.", "He bought some souvenirs."], answer: "He took an eco-tour and pictures.", ev: [10, 14],
    explain: "Lên tới đỉnh, Tom đi **tham quan sinh thái** rồi **chụp ảnh** phong cảnh." }
];
const PER = 6;   // số câu mỗi lần chơi
// Giải thích tiếng Việt: **từ** → in đậm + gạch chân
function Bold({ text }) {
  return String(text).split(/(\*\*[^*]+\*\*)/).map((p, i) => p.startsWith('**')
    ? <b key={i} className="underline decoration-2 decoration-yellow-300 underline-offset-4">{p.slice(2, -2)}</b>
    : <React.Fragment key={i}>{p}</React.Fragment>);
}

function Words({ text, onWord }) {
  return text.split(VOCAB_RE).map((p, j) => VOCAB[p.toLowerCase()]
    ? <button key={j} type="button" onClick={e => onWord(p, e.currentTarget)}
        className="underline decoration-[3px] decoration-amber-600 underline-offset-4 font-bold text-inherit hover:text-amber-700 rounded">{p}</button>
    : <React.Fragment key={j}>{p}</React.Fragment>);
}
const READ_ID = i => 's' + i;
function Passage(props) {   // DECK: đề tùy chỉnh → bài đọc chung
  return DECK ? <DeckPassage deck={DECK} marks={props.marks} focus={props.focus} render={t => <Words text={t} onWord={props.onWord} />} /> : <PassageOrig {...props} />;
}
function PassageOrig({ marks, focus, onWord, cur }) {
  let n = -1;
  return (
    <div className="flex flex-col gap-3 text-[18px] leading-8 text-slate-900" lang="en">
      {DIALOGUE.map((turn, ti) => {
        if (turn.stage) return <p key={ti} className="text-center italic text-slate-500" data-stage>{turn.stage}</p>;
        const sp = SPEAKER[turn.who], left = LEFT_SIDE.includes(turn.who);
        return (
          <div key={ti} className={`flex items-start gap-2 ${left ? '' : 'flex-row-reverse'}`}>
            <span aria-hidden="true" className={`shrink-0 w-10 h-10 grid place-items-center font-pixel text-xl border-4 border-slate-900 ${sp.av}`}>{sp.tag}</span>
            <div className={`relative max-w-[86%] px-3 py-1 border-4 border-slate-900 shadow-[3px_3px_0_#0f172a] ${sp.bub}`}>
              <p className={`font-pixel text-lg leading-none mt-1 ${sp.name}`}>{turn.who}: <span className="text-slate-500 text-base" lang="vi">({sp.vi})</span></p>
              <p>{turn.s.map(s => { n += 1; const i = n; return (
                <React.Fragment key={i}>
                  <span id={'s' + i} className={`rounded px-0.5 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${cur === i ? READING_CLS : ''}`}><Words text={s} onWord={onWord} /></span>{' '}
                </React.Fragment>); })}</p>
            </div>
          </div>);
      })}
    </div>
  );
}

function WordPop({ pop, onClose }) {
  useEffect(() => {
    if (!pop) return;
    const h = e => { if (!e.target.closest('[data-pop]') && !e.target.closest('button[type=button]')) onClose(); };
    const k = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('pointerdown', h); document.addEventListener('keydown', k);
    return () => { document.removeEventListener('pointerdown', h); document.removeEventListener('keydown', k); };
  }, [pop, onClose]);
  if (!pop) return null;
  const v = VOCAB[pop.word.toLowerCase()], w = Math.min(280, window.innerWidth - 16);
  const left = Math.max(8, Math.min(window.innerWidth - w - 8, pop.x - w / 2));
  const below = pop.y + 120 < window.innerHeight;
  return (
    <div data-pop role="dialog" aria-label={'Nghĩa của ' + pop.word}
      className="fixed z-50 bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000] p-3 text-white"
      style={{ left, width: w, top: below ? pop.y + 8 : undefined, bottom: below ? undefined : window.innerHeight - pop.top + 8 }}>
      <div className="flex items-start gap-2">
        <div className="flex-1">
          <p className="font-pixel text-2xl text-yellow-300 leading-none">{pop.word} <span className="text-slate-400 text-lg">{v.type}</span></p>
          <p className="mt-1 text-[17px]"><b className="underline decoration-2 decoration-yellow-300 underline-offset-4">{v.vi}</b></p>
        </div>
        <button type="button" onClick={onClose} className="min-w-[44px] min-h-[44px] font-pixel text-2xl bg-slate-700 hover:bg-slate-600" aria-label="Đóng">✕</button>
      </div>
    </div>
  );
}

/* Huy hiệu hoàn hảo: danh sách bài đã sửa đúng hết câu sai (localStorage rq-perfect). Trả true nếu là lần đầu ở bài này. */
function perfectAward(id) {
  try { const a = JSON.parse(localStorage.getItem('rq-perfect') || '[]'); if (a.includes(id)) return false; a.push(id); localStorage.setItem('rq-perfect', JSON.stringify(a)); return true; } catch (e) { return false; }
}
/* Mẫu đề cho nút "📋 Copy mẫu": lấy từ chính bài này */
const deckTemplate = () => makeTemplate({ title: document.title.split(' - ')[0], sentences: (typeof PRACTICE_TEXTS !== 'undefined' ? ['', ...PRACTICE_TEXTS] : ['']), questions: QUESTIONS.slice(0, PER), vocab: VOCAB });
function Lesson({ onIntro }) {
  const [QS, setQS] = useState(() => (DECK ? QUESTIONS : drawQuiz(QUESTIONS, PER, LESSON_ID)));   // đề của lần chơi này
  const run = useRef(null); if (!run.current && !DECK) run.current = makeRun(LESSON_ID);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [hearts, setHearts] = useState(3);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [wrongs, setWrongs] = useState([]), [rm, setRm] = useState(null);   // REMATCH: câu sai + vòng phục thù
  const [hide, setHide] = useState([]), [blocked, setBlocked] = useState(false); useJuice(); useEffect(() => { Juice.resetRun(); }, []);
  const [best, setBest] = useState(0);
  const [right, setRight] = useState(0);
  const [marks, setMarks] = useState([]);
  const [focus, setFocus] = useState(-1);
  const [pop, setPop] = useState(null);
  const [over, setOver] = useState(false);
  const scrollRef = useRef(null), qRef = useRef(null), t0 = useRef(Date.now());
  const reader = useReader(READ);
  const [attempt, setAttempt] = useState({ sid: '', secs: 0 });
  const qi = rm && !rm.done ? rm.queue[0] : idx; const Q = QS[qi], done = picked !== null, lastQ = idx === QS.length - 1;

  const openWord = (word, el) => { Sound.play('pop'); const r = el.getBoundingClientRect(); setPop({ word, x: r.left + r.width / 2, y: r.bottom, top: r.top }); };
  const closeWord = useCallback(() => setPop(null), []);
  const choose = opt => {
    if (done || (over && !(rm && !rm.done))) return;
    const ok = opt === Q.answer;
    if (!(rm && !rm.done) && run.current) run.current.answer(Q);
    if (!(rm && !rm.done)) (ok ? bookRight : bookWrong)(Q);   // 📒 SỔ TỪ
    setPicked(opt);
    if (opt !== Q.answer && !(rm && !rm.done)) setWrongs(w => w.includes(qi) ? w : [...w, qi]);
    if (rm && !rm.done) { Sound.play(opt === Q.answer ? 'correct' : 'wrong'); } else if (ok) { const c = combo + 1, mm = Juice.correct({ points: 100 + 50 * (c - 1) }); setCombo(c); setBest(b => Math.max(b, c)); setScore(s => s + (100 + 50 * (c - 1)) * mm); setRight(r => r + 1); Sound.play('correct'); }
    else if (!Juice.wrong()) { setBlocked(true); Sound.play('click'); }
    else { setCombo(0); setHearts(h => h - 1); Sound.play('wrong'); }
    const evs = [].concat(Q.ev); setMarks(m => [...m, ...evs.filter(e => !m.includes(e))]); setFocus(evs[0]);
    requestAnimationFrame(() => {
      const el = document.getElementById('s' + evs[0]), box = scrollRef.current;
      if (el && box) box.scrollTo({ top: Math.max(0, box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top - 40), behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  };
  const next = () => {
    Sound.play('click');
    if (rm && !rm.done) {   // vòng phục thù: đúng → bỏ khỏi hàng; sai → về cuối hàng
      const q2 = picked === Q.answer ? rm.queue.slice(1) : [...rm.queue.slice(1), rm.queue[0]];
      setPicked(null); setHide([]); setBlocked(false); setFocus(-1);
      if (!q2.length) { const first = perfectAward(LESSON_ID); if (first) Juice.addCoins(20); Juice.win(); Sound.play('done'); setRm({ ...rm, queue: [], tries: rm.tries + 1, done: true, bonus: first }); }
      else setRm({ ...rm, queue: q2, tries: rm.tries + 1 });
      return;
    }
    if (hearts <= 0 || lastQ) {
      setOver(true); setFocus(-1); if (hearts > 0) Juice.win(); Sound.play(hearts > 0 ? 'done' : 'wrong');
      !DECK && saveProgress({ quiz: { right, total: 6 }, stars: right >= 6 ? 3 : right >= 4 ? 2 : right >= 2 ? 1 : 0 });
      if (run.current) run.current.finish(Math.round(right / PER * 1000) / 100);
      setAttempt({ sid: Send.newId(), secs: Math.min(10800, Math.round((Date.now() - t0.current) / 1000)) });
      return;
    }
    setIdx(idx + 1); setPicked(null); setHide([]); setBlocked(false); setFocus(-1);
    requestAnimationFrame(() => qRef.current && qRef.current.focus());
  };
  const startRematch = () => { Sound.play('click'); setRm({ queue: wrongs.slice(), total: wrongs.length, tries: 0, done: false }); setPicked(null); setHide([]); setBlocked(false); setFocus(-1); };
  const restart = () => {
    setRm(null); setWrongs([]);
    if (!DECK) { setQS(drawQuiz(QUESTIONS, PER, LESSON_ID)); run.current = makeRun(LESSON_ID); }
    Sound.play('click');
    Juice.resetRun(); setHide([]); setBlocked(false); setIdx(0); setPicked(null); setHearts(3); setScore(0); setCombo(0); setBest(0); setRight(0); setMarks([]); setFocus(-1); setOver(false);
    t0.current = Date.now(); setAttempt({ sid: '', secs: 0 });
  };
  const optCls = opt => {
    const base = 'w-full text-left min-h-[48px] px-4 py-2 text-[18px] border-4 transition-colors ';
    if (!done) return base + 'border-slate-500 bg-slate-800 hover:border-yellow-300 hover:bg-slate-700';
    if (opt === Q.answer) return base + 'border-emerald-400 bg-emerald-900 text-emerald-50';
    if (opt === picked) return base + 'border-rose-400 bg-rose-900 text-rose-50 animate-[shake_.35s]';
    return base + 'border-slate-700 bg-slate-900 text-slate-500';
  };
  const opts = Q.type === 'tf' ? ['True', 'False'] : Q.options;
  const stars = right >= 6 ? 3 : right >= 4 ? 2 : right >= 2 ? 1 : 0;
  const typeName = { tf: 'True / False', gap: 'Điền từ', mc: 'Trắc nghiệm' }[Q.type];

  return (
    <div className="grid gap-4 p-3 sm:p-4 lg:grid-cols-2">
      <section className="bg-amber-50 border-4 border-white shadow-[6px_6px_0_#000] flex flex-col min-h-0">
        <header className="flex items-center justify-between gap-2 px-4 py-2 border-b-4 border-slate-700 bg-sky-900">
          <h2 className="font-pixel text-2xl text-yellow-200">💬 Tom &amp; Mi</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🚙 Khám phá chuyến đi Đà Lạt</h2>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-pixel text-xl mt-1" data-hud>
            <span aria-label={'Còn ' + hearts + ' tim'}>{[0, 1, 2].map(i => <span key={i} className={i < hearts ? 'text-rose-400' : 'text-slate-600'}>♥</span>)}</span>
            <span className="text-white">ĐIỂM <b className="text-yellow-300">{score}</b></span>
            <span className={combo > 1 ? 'text-orange-300' : 'text-slate-400'}>COMBO x{combo}</span>
            {Juice.fever() && <span className='text-orange-400 animate-pulse' data-fever>🔥 FEVER x2</span>}
            <span className="text-slate-400 ml-auto">{rm && !rm.done ? <span className="text-orange-300" data-rm-left={rm.queue.length}>🔥 PHỤC THÙ · còn {rm.queue.length} câu</span> : <>Câu {Math.min(idx + 1, QS.length)}/{QS.length}</>}</span>
          </div>
        </header>
        {!over || (rm && !rm.done) ? (
          <div className="p-4">
            <p className="font-pixel text-lg text-indigo-300">{typeName}</p>
            <h3 ref={qRef} tabIndex={-1} className="text-[20px] leading-snug font-semibold mt-1 mb-4 outline-none" lang="en">
              {Q.type === 'gap'
                ? Q.q.split('____').map((p, i, a) => <React.Fragment key={i}>{p}{i < a.length - 1 && <span className={`inline-block min-w-[90px] border-b-4 text-center mx-1 ${done ? (picked === Q.answer ? 'border-emerald-400 text-emerald-300' : 'border-rose-400 text-rose-300') : 'border-yellow-300'}`}>{done ? Q.answer : ' '}</span>}</React.Fragment>)
                : Q.q}
            </h3>
            <PowerBar className='mb-3' freezeOk={false} fiftyOk={!(rm && !rm.done) && opts.length > 2 && !done && !hide.length} onFifty={() => setHide(Juice.hideFor(opts.length, opts.indexOf(Q.answer)))} />
            <div className={Q.type === 'mc' ? 'grid gap-2' : 'grid grid-cols-2 gap-2'} role="group" aria-label="Các lựa chọn">
              {opts.map((o, i) => (
                <button key={o} type="button" disabled={done || hide.includes(i)} onClick={() => choose(o)} className={`${optCls(o)} ${hide.includes(i) ? 'invisible' : ''}`} lang="en">
                  {Q.type === 'mc' && <span className="font-pixel text-yellow-300 mr-2">{'ABCD'[i]}.</span>}{o}
                </button>))}
            </div>
            {done && (
              <div className={`mt-4 p-3 border-l-8 ${picked === Q.answer ? 'border-emerald-400 bg-emerald-950/60' : 'border-rose-400 bg-rose-950/60'}`} role="status">
                <p className="font-pixel text-2xl">{picked === Q.answer ? (combo > 1 ? `CHÍNH XÁC! COMBO x${combo} 🔥` : 'CHÍNH XÁC! 🎉') : blocked ? '🛡️ KHIÊN ĐÃ CHẶN! Không mất tim, giữ COMBO' : (rm && !rm.done ? 'CHƯA ĐÚNG! Câu này sẽ quay lại cuối hàng 🔁' : 'CHƯA ĐÚNG! −1 ♥')}</p>
                <p className="text-[17px] mt-1"><Bold text={Q.explain} /></p>
                <p className="text-sm text-yellow-200 mt-1">Câu thoại chứa đáp án đã được tô vàng trong hội thoại.</p>
                <div className="flex justify-end mt-3">
                  <button type="button" onClick={next} className="font-pixel text-2xl min-h-[48px] px-5 bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,0_0_0_3px_#000,0_0_0_5px_#fff] active:translate-y-0.5">
                    {rm && !rm.done ? 'TIẾP TỤC ▶' : hearts <= 0 ? 'HẾT TIM · XEM KẾT QUẢ' : lastQ ? 'XEM KẾT QUẢ ▶' : 'CÂU TIẾP ▶'}
                  </button>
                </div>
              </div>)}
          </div>
        ) : (
          <div className="p-5 text-center">
            <p className="font-pixel text-4xl text-yellow-300">{hearts > 0 ? 'HOÀN THÀNH!' : 'HẾT TIM!'}</p>
            <p className="text-5xl mt-2 tracking-widest" aria-label={stars + ' sao'}>{[0, 1, 2].map(i => <span key={i} className={i < stars ? 'text-yellow-300' : 'text-slate-600'}>★</span>)}</p>
            <dl className="grid grid-cols-3 gap-2 mt-4 font-pixel text-xl">
              <div className="bg-slate-800 p-2"><dt className="text-slate-400">Điểm</dt><dd className="text-3xl text-white">{score}</dd></div>
              <div className="bg-slate-800 p-2"><dt className="text-slate-400">Đúng</dt><dd className="text-3xl text-white">{right}/{QS.length}</dd></div>
              <div className="bg-slate-800 p-2"><dt className="text-slate-400">Combo</dt><dd className="text-3xl text-white">x{best}</dd></div>
            </dl>
            <p className="mt-4 text-[17px]">{right === QS.length ? 'Xuất sắc! Em đã hiểu rõ chuyến đi Đà Lạt của Tom.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả hội thoại thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
            {run.current && run.current.sum && <p data-lan={run.current.sum.n} className="mt-3 text-[16px] text-sky-200">{run.current.sum.n > 1 ? <>📊 Lần làm thứ <b>{run.current.sum.n}</b>{' · '}Điểm lần đầu: <b>{run.current.sum.first}/10</b>{' · '}Tổng thời gian: <b>{mmss(run.current.sum.sec)}</b></> : <>📊 Lần làm đầu tiên{' · '}Thời gian: <b>{mmss(run.current.sum.sec)}</b></>}</p>}
            {DECK && <p data-deck-nosend className="mt-3 text-[15px] text-amber-300">📝 Đang dùng đề tùy chỉnh của giáo viên — phần gửi điểm tạm tắt.</p>}
            {attempt.sid && !DECK && <SendBox run={run.current} score={Math.round(right / PER * 1000) / 100} secs={attempt.secs} sid={attempt.sid} onNewSid={id => setAttempt(a => ({ ...a, sid: id }))} />}
            {!rm && wrongs.length > 0 && <button type="button" data-rematch onClick={startRematch} className="mt-5 block w-full font-pixel text-2xl sm:text-3xl leading-tight min-h-[56px] px-4 py-2 bg-orange-500 text-white animate-pulse hover:animate-none shadow-[inset_-4px_-4px_0_#9a3412,0_0_0_3px_#000,0_0_0_6px_#fde047]">🔥 LÀM LẠI {wrongs.length} CÂU SAI ĐỂ NHẬN HUY HIỆU HOÀN HẢO</button>}
            {rm && rm.done && <div data-perfect className="mt-5 border-4 border-yellow-300 bg-amber-950 p-3 shadow-[0_0_0_3px_#000]"><p className="font-pixel text-3xl sm:text-4xl text-yellow-300">🏅 HUY HIỆU HOÀN HẢO!</p><p className="text-[17px] text-amber-50">Em đã sửa đúng cả {rm.total} câu sai{rm.tries > rm.total ? ` (sau ${rm.tries} lượt trả lời)` : ' ngay lần làm lại đầu tiên'}.{rm.bonus ? ' Thưởng lần đầu +20 🪙!' : ''}</p></div>}
            <div className="flex flex-wrap gap-3 justify-center mt-5">
              <button type="button" onClick={restart} className="font-pixel text-2xl min-h-[48px] px-5 bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,0_0_0_3px_#000,0_0_0_5px_#fff]">↺ CHƠI LẠI THỬ THÁCH</button>
              <button type="button" onClick={() => { Sound.play('click'); onIntro(); }} className="font-pixel text-2xl min-h-[48px] px-5 bg-indigo-900 text-white shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]">🎮 CHƠI INTRO</button>
            </div>
          </div>
        )}
      </section>
      <WordPop pop={pop} onClose={closeWord} />
    </div>
  );
}

/* ========================= KHUNG CHÍNH ========================= */
function useImages(assets) {
  const [imgs, setImgs] = useState({});
  const [errors, setErrors] = useState({});
  useEffect(() => {
    let alive = true;
    Object.keys(DEFAULT_ASSETS).forEach(key => {
      const src = assets[key];
      if (!src) { setImgs(m => ({ ...m, [key]: null })); setErrors(e => ({ ...e, [key]: false })); return; }
      const im = new Image(); im.__def = src === DEFAULT_ASSETS[key];
      im.onload = () => { if (alive) { setImgs(m => ({ ...m, [key]: im })); setErrors(e => ({ ...e, [key]: false })); } };
      im.onerror = () => { if (alive) { setImgs(m => ({ ...m, [key]: null })); setErrors(e => ({ ...e, [key]: true })); } };
      im.src = src;
    });
    return () => { alive = false; };
  }, [assets]);
  return [imgs, errors];
}

/* Phần 3 Luyện tập: các câu của bài đọc (lấy câu ví dụ và câu điền từ) */
const PRACTICE_TEXTS = DIALOGUE.flatMap(d => d.s || []);

function App() {
  const [arenaSub, setArenaSub] = useState(() => (location.hash === '#the-thao' ? 'sport' : location.hash === '#dau-truong' ? 'action' : (store.get('rq-arena-sub') || 'action')));
  useEffect(() => { store.set('rq-arena-sub', arenaSub); }, [arenaSub]);
  const [mode, setMode] = useState(() => (location.hash === '#bai-hoc' ? 'lesson' : location.hash === '#luyen-tap' ? 'practice' : location.hash === '#dau-truong' || location.hash === '#the-thao' ? 'arena' : location.hash === '#khu-vui-choi' ? 'arcade' : 'intro'));
  const gate = useGate(LESSON_ID);   // GATE: 3 tab đầu xong mới mở tab 4 + 5
  const [shown, setShown] = useState(true);
  const [muted, setMuted] = useState(Sound.muted);
  const [assets, setAssets] = useState(DEFAULT_ASSETS);
  const [imgs, errors] = useImages(assets);
  const [modal, setModal] = useState(false);
  const nextMode = useRef(null);   // tab đang chuyển tới (bấm nhanh 2 tab vẫn nhận tab sau)
  const switchTo = m => {
    if (m === (nextMode.current || mode)) return;
    nextMode.current = m;
    Sound.play('swoosh'); Sound.stopVoice();
    if (reduceMotion) { nextMode.current = null; setMode(m); return; }
    setShown(false);
    setTimeout(() => { if (nextMode.current !== m) return; nextMode.current = null; setMode(m); setShown(true); window.scrollTo(0, 0); }, 260);
  };
  useEffect(() => { try { history.replaceState(null, '', mode === 'lesson' ? '#bai-hoc' : mode === 'practice' ? '#luyen-tap' : mode === 'arena' ? (arenaSub === 'sport' ? '#the-thao' : '#dau-truong') : mode === 'arcade' ? '#khu-vui-choi' : '#intro'); } catch (e) { /* bỏ qua */ } }, [mode, arenaSub]);
  const tab = active => `font-pixel text-lg sm:text-2xl min-h-[44px] px-2 sm:px-4 ${active ? 'bg-yellow-300 text-amber-950' : 'bg-slate-800 text-slate-300 hover:text-white'}`;
  const icon = 'font-pixel text-xl min-h-[44px] min-w-[44px] px-2 inline-flex items-center justify-center whitespace-nowrap bg-slate-800 text-white shadow-[0_0_0_3px_#fff] hover:bg-slate-700';
  const closeModal = useCallback(() => setModal(false), []);
  return (
    <div className="min-h-[100dvh] bg-[#07060f] text-slate-100 bg-dots">
      <header className="sticky top-0 z-40 flex flex-wrap items-center gap-2 px-3 py-2 bg-black/90 border-b-4 border-white">
        <a href="../index.html" className={icon} aria-label="Về danh sách bài">◀<span className="hidden md:inline ml-1">Danh sách bài</span></a>
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">TOM'S DA LAT ADVENTURE</h1>
        <nav className="flex shadow-[0_0_0_3px_#fff] mr-auto 2xl:mr-0" aria-label="Chọn phần">
          <button type="button" className={tab(mode === 'intro')} aria-pressed={mode === 'intro'} onClick={() => switchTo('intro')}>1. <span className="hidden sm:inline">Game </span>Intro</button>
          <button type="button" className={tab(mode === 'lesson')} aria-pressed={mode === 'lesson'} onClick={() => switchTo('lesson')}>2. <span className="hidden sm:inline">Game </span>Bài Học</button>
          <button type="button" className={tab(mode === 'practice')} aria-pressed={mode === 'practice'} onClick={() => switchTo('practice')}>3. Luyện tập</button>
          <button type="button" className={tab(mode === 'arena')} aria-pressed={mode === 'arena'} onClick={() => switchTo('arena')}>{gate.ok ? '' : '🔒'}4. ⚔️<span className="hidden sm:inline"> Đấu Trường</span></button>
          <button type="button" className={tab(mode === 'arcade')} aria-pressed={mode === 'arcade'} onClick={() => switchTo('arcade')}>{gate.ok ? '' : '🔒'}5. 🕹️<span className="hidden sm:inline"> Khu Vui Chơi</span></button>
        </nav>
        <DeckButton lessonId={LESSON_ID} deck={DECK} template={deckTemplate} />
        <GateToast />
        <a href={'ban-do.html?bai=' + LESSON_ID} className={icon} data-map-btn aria-label="Bản đồ phiêu lưu">🗺️</a>
        <BookButton Sound={Sound} />
        <JuiceHeader />
        <button type="button" className={icon} onClick={() => { Sound.play('click'); setModal(true); }} aria-label="Cài đặt ảnh">🖼️<span className="hidden 2xl:inline ml-1">Cài đặt ảnh</span></button>
        <button type="button" className={icon} aria-pressed={muted} aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          onClick={() => { const m = !muted; Sound.setMuted(m); setMuted(m); if (!m) Sound.play('click'); }}>{muted ? '🔇' : '🔊'}</button>
      </header>
      <main className={`mx-auto max-w-6xl transition-all duration-300 ${shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}>
        {mode === 'intro'
          ? <div className="max-w-4xl mx-auto sm:p-4"><div className="sm:border-4 border-white sm:shadow-[8px_8px_0_#000]"><BoQua id={LESSON_ID} Sound={Sound} onLesson={() => switchTo('lesson')} /><div data-nghe><Intro imgs={imgs} onLesson={() => switchTo('lesson')} /></div></div></div>
          : (mode === 'arena' || mode === 'arcade') && !gate.ok
            ? <GateLock gate={gate} go={switchTo} Sound={Sound} />
          : mode === 'arena'
            ? <>
              <div className="max-w-5xl mx-auto px-2 pt-2 flex gap-2 justify-center" data-arena-switch>
                <button type="button" aria-pressed={arenaSub === 'action'} onClick={() => { Sound.play('click'); setArenaSub('action'); }} data-sub="action" className={`font-pixel text-xl min-h-[44px] px-3 border-4 border-black shadow-[0_0_0_3px_#fff] ${arenaSub === 'action' ? 'bg-yellow-300 text-black' : 'bg-slate-800 text-white'}`}>⚔️ HÀNH ĐỘNG <span className="hidden sm:inline text-lg">(xe tăng · võ sĩ)</span></button>
                <button type="button" aria-pressed={arenaSub === 'sport'} onClick={() => { Sound.play('click'); setArenaSub('sport'); }} data-sub="sport" className={`font-pixel text-xl min-h-[44px] px-3 border-4 border-black shadow-[0_0_0_3px_#fff] ${arenaSub === 'sport' ? 'bg-yellow-300 text-black' : 'bg-slate-800 text-white'}`}>🏆 THỂ THAO <span className="hidden sm:inline text-lg">(⚽ 🏃 🏀)</span></button>
              </div>
              {arenaSub === 'sport' ? <Sports lessonId={LESSON_ID} questions={QUESTIONS} vocab={VOCAB} Sound={Sound} /> : <Arena lessonId={LESSON_ID} questions={QUESTIONS} vocab={VOCAB} bg={imgs[Object.keys(DEFAULT_ASSETS)[0]]} Sound={Sound} />}
            </>
          : mode === 'arcade'
            ? <Arcade lessonId={LESSON_ID} questions={QUESTIONS} vocab={VOCAB} sentences={PRACTICE_TEXTS} evIdx={false} Sound={Sound} />
          : mode === 'practice'
            ? <Practice lessonId={LESSON_ID} vocab={VOCAB} texts={PRACTICE_TEXTS} words={WORDS} Sound={Sound} onLesson={() => switchTo('lesson')} />
            : <Lesson onIntro={() => switchTo('intro')} />}
      </main>
      {modal && <AssetModal assets={assets} setAssets={setAssets} errors={errors} onClose={closeModal} />}
    </div>
  );
}

setBook(LESSON_ID, VOCAB, DECK ? DECK.sentences : PRACTICE_TEXTS, giveGift);   // 📒 SỔ TỪ
createRoot(document.getElementById('root')).render(<App />);


