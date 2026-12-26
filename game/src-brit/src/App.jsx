/* =====================================================================
   POPULAR TRADITIONS IN BRITAIN — Bài 33, Lớp 8 · Unit 5 (Our customs and traditions) · Reading (Workbook)
   Phần 1: Intro canvas 320x180 (4 cảnh): đêm giao thừa London có pháo hoa → giữ nút chạy đua & tung lật bánh kếp (Shrove Tuesday)
     → bấm trang trí cây thông & đặt quà, rồi chọn nơi đám đông đón giao thừa (pháo hoa London Eye, chuông Big Ben, Auld Lang Syne) → bảng 3 truyền thống vàng.
     Giọng AI Kokoro: bài đọc bf_emma, câu hướng dẫn af_heart (tools/gen-brit.py).
   Phần 2: Game bài học "Khám phá lễ hội nước Anh" (Tailwind, 2 cột), nút Nghe cả bài. Phần 3: Luyện tập (Practice.jsx).
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (12/2026, tools/gen-brit-img.py); cây thông đã trang trí và người chạy nam là ảnh riêng (SPR).
     Canvas vẽ gấp đôi (K = 2). Ô ảnh nào giáo viên xoá / tải lỗi thì vẫn dùng tranh pixel tự vẽ. Bánh kếp, pháo hoa, đám đông vẽ bằng code.
   Bài hát Auld Lang Syne (khổ 1 + điệp khúc, lời Burns 1788): nhạc 8-bit tự tạo + chữ karaoke — tự hát sau pháo hoa ở Intro, và khung "Hát theo" dưới bài đọc (Game Bài Học).
   Âm thanh retro tự tạo bằng Web Audio (bước chạy, tung bánh, chuông Giáng sinh, chuông Big Ben, pháo hoa, đúng/sai, nhạc chiến thắng). Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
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
import IMG_RACE from './img/race.webp';
import IMG_ROOM from './img/room.webp';
import IMG_ROOMLIT from './img/roomlit.webp';
import IMG_LONDON from './img/london.webp';
import IMG_RUN0 from './img/runner0.png';
import IMG_RUN1 from './img/runner1.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/race.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  pancakeRaceBg: IMG_RACE,        // phố cổ nước Anh ngày Pancake Day, dải băng về đích bên phải (16:9) — ảnh Gemini 16-bit
  christmasRoomBg: IMG_ROOM,      // phòng khách mùa Giáng sinh, cây thông CHƯA trang trí (game tự đổi sang cây đã trang trí)
  londonNewYearBg: IMG_LONDON,    // đêm giao thừa London: London Eye & Big Ben bên sông Thames (pháo hoa, đám đông vẽ bằng code)
  pancakeRunnerSprite: IMG_RUN0   // nữ chạy đua bánh kếp (tạp dề & khăn), nhìn ngang hướng phải — PNG tách nền
};
/* Ảnh Gemini dùng riêng trong game (không nằm trong modal ảnh) */
const SPR = {};
Object.entries({ roomLit: IMG_ROOMLIT, runner2: IMG_RUN1 })
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  pancakeRaceBg: { name: 'Đường đua Pancake Day', hint: 'Ảnh ngang 16:9 (vd 640x360), con đường ở đáy, vạch đích bên phải' },
  christmasRoomBg: { name: 'Phòng khách Giáng sinh', hint: 'Ảnh ngang 16:9; cây thông ở bên phải (game tự vẽ đèn & quà)' },
  londonNewYearBg: { name: 'Đêm giao thừa London', hint: 'Ảnh ngang 16:9, ban đêm; chừa trời tối phía trên cho pháo hoa' },
  pancakeRunnerSprite: { name: 'Người chạy đua bánh kếp (tách nền)', hint: 'PNG nền trong suốt, nhìn ngang, chạy sang phải, tay cầm chảo' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-33';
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
    store.set('rq-read-' + LESSON_ID, JSON.stringify({ submitted: true, right: s.quiz.right, total: s.quiz.total || 6 }));
  }
  store.set('rq-stars-' + LESSON_ID, JSON.stringify(s));
}
const reduceMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------- Bài hát Auld Lang Syne (khổ 1 + điệp khúc) -------------------------
   Mỗi nốt: [cao độ MIDI, số phách, chỉ số từ trong dòng | null = ngân tiếp]. Giai điệu theo bản phổ biến (giọng Fa trưởng). */
const SONG = [
  [[60, 1, 0], [65, 1.5, 1], [65, .5, 2], [65, 1, 2], [69, 1, 2], [67, 1.5, 3], [65, .5, 4], [67, 1, 4], [69, .5, 5], [67, .5, null], [65, 1.5, 6], [65, .5, 6], [69, 1, 7], [72, 1, 8], [74, 3, 9]],
  [[74, 1, 0], [72, 1.5, 1], [69, .5, 2], [69, 1, 2], [65, 1, 2], [67, 1.5, 3], [65, .5, 4], [67, 1, 4], [69, .5, 5], [67, .5, null], [65, 1.5, 6], [62, .5, 7], [62, 1, 8], [60, 1, 9], [65, 3, 10]],
  [[74, 1, 0], [72, 1.5, 1], [69, .5, null], [69, 1, 2], [65, 1, null], [67, 1.5, 3], [65, .5, 4], [67, 1, 5], [74, 1, 6], [72, 1.5, 7], [69, .5, null], [69, 1, 8], [72, 1, null], [74, 3, 9]],
  [[74, 1, 0], [72, 1.5, 1], [69, .5, 2], [69, 1, 3], [65, 1, 4], [67, 1.5, 5], [65, .5, 5], [67, 1, 6], [69, .5, 7], [67, .5, null], [65, 1.5, 8], [62, .5, null], [62, 1, 9], [60, 1, null], [65, 3, 10]]
];
const SONG_BASS = [53, 48, 53, 46, 53, 48, 50, 53, 53, 48, 53, 46, 53, 48, 50, 53];   // gốc hợp âm mỗi ô nhịp: F C F B♭ · F C Dm F
// Lời (Robert Burns, 1788) — mỗi câu nhạc chia 2 dòng chữ; cut = số từ của dòng đầu.
const LYRICS = [
  { w: ['Should', 'auld', 'acquaintance', 'be', 'forgot,', 'and', 'never', 'brought', 'to', 'mind?'], cut: 5, vi: ['Lẽ nào bạn cũ lại bị lãng quên,', 'chẳng bao giờ còn nhớ đến?'] },
  { w: ['Should', 'auld', 'acquaintance', 'be', 'forgot,', 'and', 'days', "o'", 'auld', 'lang', 'syne?'], cut: 5, vi: ['Lẽ nào bạn cũ lại bị lãng quên,', 'cùng những ngày xưa thân thương?'] },
  { w: ['For', 'auld', 'lang', 'syne,', 'my', 'dear,', 'for', 'auld', 'lang', 'syne,'], cut: 6, vi: ['Vì những ngày xưa ấy, bạn thân ơi,', 'vì những ngày xưa ấy,'] },
  { w: ["We'll", 'take', 'a', 'cup', "o'", 'kindness', 'yet,', 'for', 'auld', 'lang', 'syne.'], cut: 7, vi: ['ta hãy cùng nâng chén tình thân,', 'vì những ngày xưa ấy.'] }
];

/* ------------------------- Âm thanh retro + giọng đọc ------------------------- */
const Sound = (() => {
  let ac = null, master = null, muted = store.get('rq-muted') === '1', loop = null, noiseBuf = null, voice = null, song = null;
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
    flip: () => { noise(0.12, 2600, 1.2, 0.16); tone('triangle', 330, 880, 0.12, 0.14); tone('square', 520, 260, 0.05, 0.06, 0.2); },   // tung bánh kếp
    xmasBells: () => [[659, 0], [659, 0.18], [659, 0.36], [659, 0.66], [659, 0.84], [659, 1.02], [659, 1.32], [784, 1.5], [523, 1.68], [587, 1.86], [659, 2.04]].forEach(([f, d]) => { tone('triangle', f * 2, 0, 0.35, 0.12, d); tone('sine', f * 4, 0, 0.2, 0.04, d); noise(0.05, 7000, 3, 0.05, d); }),   // Jingle Bells
    bigben: () => { tone('sine', 165, 160, 2.6, 0.42); tone('sine', 330, 326, 1.8, 0.16); tone('triangle', 495, 490, 1.2, 0.08); tone('sine', 82, 80, 2.2, 0.2); },   // chuông Big Ben trầm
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
    crackle: () => { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { const d = Math.random() * 0.12; noise(0.025, 1800 + Math.random() * 3000, 2.5, 0.16, d); tone('square', 900 + Math.random() * 900, 0, 0.012, 0.04, d); } }, // lửa trại tí tách
    fireup: () => { noise(0.7, 500, 0.5, 0.3); noise(0.5, 1400, 0.6, 0.15, 0.1); tone('triangle', 180, 420, 0.4, 0.06); },   // lửa bùng lên
    chalk: () => { noise(0.12, 4200, 3, 0.16); noise(0.07, 6500, 4, 0.08, 0.06); } ,
    fanfare: () => { [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36], [784, 0.6], [1047, 0.72]].forEach(([f, d], i) => { tone('square', f, 0, i > 4 ? 0.5 : 0.11, 0.1, d); tone('triangle', f / 2, 0, i > 4 ? 0.5 : 0.11, 0.08, d); }); tone('triangle', 2093, 0, 0.6, 0.05, 0.75); }, // kèn hoàng gia 8-bit nhẹ
    chest: () => { tone('sawtooth', 140, 90, 0.35, 0.06); noise(0.2, 700, 1, 0.12); tone('square', 900, 1800, 0.05, 0.12, 0.3); [1047, 1319, 1568, 2093].forEach((f, i) => tone('triangle', f, 0, 0.25, 0.1, 0.4 + i * 0.07)); } // mở rương kho báu
  };
  const api = {
    play(n, a) { ctx(); fx[n] && fx[n](a); },
    unlock() { ctx(); },
    get muted() { return muted; },
    setMuted(m) {
      muted = m; store.set('rq-muted', m ? '1' : '0');
      if (master) master.gain.setTargetAtTime(m ? 0 : 0.45, ac.currentTime, 0.02);
      if (m) { api.stopLoop(); api.stopVoice(); api.songStop(); }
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
    // Giai điệu Auld Lang Syne (dân ca Scotland, lời Robert Burns 1788 — phạm vi công cộng): nhạc 8-bit tự tạo.
    // onStep(dòng, từ) gọi khi bắt đầu một âm tiết; onStep(-1) khi hết bài / dừng.
    song(onStep) {
      api.songStop(); if (!ctx()) return;
      const bus = ac.createGain(); bus.gain.value = 1; bus.connect(master);
      const q = 0.62, t0 = ac.currentTime + 0.15, hz = m => 440 * Math.pow(2, (m - 69) / 12);
      const note = (type, m, t, d, v) => {
        const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = hz(m);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.setValueAtTime(v * 0.8, t + d * 0.6); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
        o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + 0.02);
      };
      const timers = []; let beat = 0;
      SONG.forEach((ln, li) => ln.forEach(([m, b, w]) => {
        const t = t0 + beat * q; note('square', m, t, b * q * 0.92, 0.075); note('triangle', m + 12, t, b * q * 0.6, 0.025);
        if (w != null && onStep) timers.push(setTimeout(() => onStep(li, w), (t - ac.currentTime) * 1000));
        beat += b;
      }));
      SONG_BASS.forEach((r, k) => [0, 2].forEach(h => { const t = t0 + (1 + k * 4 + h) * q; note('triangle', r, t, q * 1.8, 0.11); note('square', r + 19, t + q, q * 0.5, 0.02); }));
      timers.push(setTimeout(() => { if (song === cur) { song = null; onStep && onStep(-1); } }, (beat * q + 0.4) * 1000));
      const cur = { bus, timers, onStep }; song = cur;
    },
    songStop() {
      if (!song) return; const s = song; song = null; s.timers.forEach(clearTimeout);
      try { s.bus.gain.setTargetAtTime(0, ac.currentTime, 0.03); setTimeout(() => { try { s.bus.disconnect(); } catch (e) { /* bỏ qua */ } }, 300); } catch (e) { /* bỏ qua */ }
      s.onStep && s.onStep(-1);
    },
    get singing() { return !!song; },
    stopVoice() { if (voice) { try { voice.pause(); } catch (e) { /* bỏ qua */ } voice = null; } try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { /* bỏ qua */ } }
  };
  return api;
})();

/* ------------------------- Gửi điểm (giống js/api.js của web) ------------------------- */
const CLASSES = ['8'];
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

/* ------------------------- Hát theo Auld Lang Syne (karaoke) ------------------------- */
function useSong() {
  const [pos, setPos] = useState(null);   // null = đang dừng; { l, w } = câu / từ đang hát
  const play = useCallback(() => { Sound.unlock(); Sound.stopVoice(); setPos({ l: 0, w: -1 }); Sound.song((l, w) => setPos(l < 0 ? null : { l, w })); }, []);
  const stop = useCallback(() => { Sound.songStop(); setPos(null); }, []);
  useEffect(() => () => Sound.songStop(), []);
  return { pos, play, stop };
}
function LyricLine({ li, half, pos, dark }) {
  const L = LYRICS[li], a = half ? L.cut : 0, b = half ? L.w.length : L.cut;
  return <>{L.w.slice(a, b).map((t, k) => { const on = pos && pos.l === li && pos.w === a + k, done = pos && (pos.l > li || (pos.l === li && pos.w > a + k));
    return <React.Fragment key={k}><span className={on ? 'bg-yellow-300 text-amber-950 rounded px-0.5' : done ? (dark ? 'text-yellow-200' : 'text-red-800') : ''}>{t}</span>{' '}</React.Fragment>; })}</>;
}
function SongBox() {
  const { pos, play, stop } = useSong();
  return (
    <div className="mt-4 bg-[#0f1838] text-white border-4 border-slate-900 shadow-[4px_4px_0_#0f172a]" data-song>
      <div className="flex items-center gap-2 px-3 py-1 border-b-4 border-slate-900 bg-red-300 text-red-950">
        <h3 className="font-pixel text-2xl flex-1 leading-none">🎶 AULD LANG SYNE</h3>
        <button type="button" onClick={pos ? stop : play} data-song-btn
          className="font-pixel text-lg min-h-[40px] px-3 bg-yellow-300 text-amber-950 shadow-[0_0_0_2px_#000]">{pos ? '⏹ Dừng' : '▶ Hát theo'}</button>
      </div>
      <div className="px-3 py-2 text-[17px] leading-7">
        <p className="text-xs text-slate-300 mb-1">Bài hát mọi người cùng hát lúc giao thừa (lời Robert Burns, 1788). <i>Auld lang syne</i> là tiếng Scotland, nghĩa là “ngày xưa thân thương”.</p>
        {LYRICS.map((L, li) => <div key={li} className={li === 2 ? 'mt-3 pt-2 border-t-2 border-dashed border-slate-500' : li ? 'mt-2' : ''}>
          {li === 2 && <p className="font-pixel text-base text-red-300 leading-none mb-1">Điệp khúc</p>}
          {[0, 1].map(h => <p key={h} lang="en"><LyricLine li={li} half={h} pos={pos} dark /><span className="block text-[14px] leading-5 text-slate-300" lang="vi">{L.vi[h]}</span></p>)}
        </div>)}
      </div>
    </div>
  );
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
  g.imageSmoothingEnabled = true; g.drawImage(img, cx - w / 2, by - h, w, h); g.imageSmoothingEnabled = false;
}
/* Sprite: đáy giữa tại (x, by), cao h; flip < 0: lật ngang; breathe: thở nhẹ */
function sprite(g, im, x, by, h, flip = 1, rot = 0, breathe = 0) {
  if (!im || !im.complete || !im.naturalWidth) return;
  const w = im.naturalWidth * h / im.naturalHeight, sy = 1 + breathe;
  g.save(); g.translate(x, by); g.rotate(rot); g.scale(flip, 1);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, -w / 2, -h * sy, w, h * sy);
  g.restore(); g.imageSmoothingEnabled = false;
}
/* Người vẽ sẵn dáng sải bước nhìn ngang: thân trên nhún, phần dưới hông lắc nghiêng theo nhịp bước (như walker bài 3) */
function walkerSprite(g, im, x, by, h, t, walking, hip = 0.58, ph0 = 0) {
  if (!im || !im.complete || !im.naturalWidth) return;
  const w = im.naturalWidth * h / im.naturalHeight, W0 = im.naturalWidth, H0 = im.naturalHeight, hs = H0 * hip, hd = h * hip;
  const ph = walking && !reduceMotion ? t / 150 + ph0 : 0, bob = walking ? Math.abs(Math.sin(ph)) * 1.2 : 0, sk = walking ? Math.sin(ph) * 0.14 : 0;
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.save(); g.translate(x, by - h + hd); g.transform(1, 0, sk, 1, 0, 0); g.drawImage(im, 0, hs, W0, H0 - hs, -w / 2, 0, w, h - hd); g.restore();
  g.drawImage(im, 0, 0, W0, hs + 1, x - w / 2, by - h - bob, w, hd + 1);
  g.restore(); g.imageSmoothingEnabled = false;
}
function glow(g, x, y, r, c, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
function softClouds(g, t, ys, a = 0.3) {
  ys.forEach((y, i) => { const x = ((i * 157 + (reduceMotion ? 0 : t / 200)) % 440) - 60; g.save(); g.translate(x, y); g.scale(1, 0.32); glow(g, 0, 0, 34, '255,255,255', a); glow(g, 22, -10, 24, '255,255,255', a * 0.8); g.restore(); });
}

/* ========================= TRANH PIXEL BÀI 33 ========================= */
/* Vẽ một lần vào canvas phụ 320x180 rồi dùng lại */
const CACHE = {};
function cached(key, fn) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const q = c.getContext('2d'); q.imageSmoothingEnabled = false; fn(pen(q)); return (CACHE[key] = c);
}
const ROAD = 176;                    // chân người chạy (đường lát đá ở đáy ảnh phố)
const START_X = 26, FINISH_X = 250;  // vạch xuất phát / dải băng về đích (ảnh phố)
const TREE = { x: 236, top: 20, base: 128 };        // cây thông trong phòng khách
const EYE = { x: 55, y: 66, r: 34 }, BEN = { x: 300, y: 46 };  // London Eye & Big Ben (ảnh đêm)

/* --- Phố Anh ngày Pancake Day (dự phòng khi không có ảnh) --- */
function drawStreet(p) {
  const { R, disc, line } = p;
  p.sky(0, 110, '#7cc4ff', '#dff1ff');
  disc(60, 30, 18, 6, '#ffffff'); disc(250, 22, 22, 6, '#ffffff');
  const HOUSES = ['#f2e6c9', '#e8d8b0', '#f5ecd5', '#ead9b8', '#f2e6c9'];
  HOUSES.forEach((c, i) => {
    const x = i * 66 - 4, w = 62, top = 52 + (i % 2) * 8;
    R(x, top, w, 140 - top, c);
    for (let k = 0; k < 4; k++) R(x + 4 + k * 15, top, 2, 140 - top, '#5a3a22');   // khung gỗ Tudor
    line(x, top + 20, x + w, top + 40, '#5a3a22'); R(x, top + 34, w, 2, '#5a3a22');
    for (let k = 0; k < 3; k++) { R(x + 8 + k * 18, top + 10, 9, 10, '#7fb6d8'); R(x + 8 + k * 18, top + 44, 9, 12, '#7fb6d8'); }
    for (let y = 0; y < 14; y++) R(x + y * 2.2, top - y, w - y * 4.4, 1, '#6b3b2a');                   // mái
  });
  for (let i = 0; i < 16; i++) { const x = i * 21; line(x, 64, x + 21, 64 + (i % 2 ? -4 : 4), '#ffffff'); R(x + 8, 66, 4, 5, ['#e8504a', '#2a6adf', '#f2c230'][i % 3]); } // cờ dây
  R(0, 140, W, 40, '#9a9a9a');
  for (let y = 142; y < 180; y += 5) for (let x = (y % 10 ? 0 : 4); x < W; x += 9) R(x, y, 7, 3, '#b4b4b4');
  R(FINISH_X - 25, 118, 3, 58, '#5a3a22'); R(FINISH_X + 44, 118, 3, 58, '#5a3a22');
  for (let x = FINISH_X - 22; x < FINISH_X + 44; x += 4) R(x, 120, 4, 4, (x / 4) % 2 ? '#ffffff' : '#111111');
}
function raceBg(p, I) {
  if (I.pancakeRaceBg) cover(p.g, I.pancakeRaceBg, 0, 0, W, H);
  else p.g.drawImage(cached('street', drawStreet), 0, 0);
}

/* --- Phòng khách mùa Giáng sinh --- */
function drawRoom(p) {
  const { R, disc } = p;
  R(0, 0, W, 132, '#6b4a3a'); for (let x = 0; x < W; x += 12) R(x, 0, 6, 132, '#5d4033');
  R(0, 132, W, 48, '#7a4b2a'); for (let y = 136; y < 180; y += 8) R(0, y, W, 1, '#5a361d');
  R(20, 50, 70, 82, '#9a4a32'); for (let y = 54; y < 132; y += 6) for (let x = 22 + (y % 12 ? 0 : 5); x < 88; x += 10) R(x, y, 8, 4, '#b25a3e');
  R(16, 46, 78, 6, '#4a2a1a'); R(36, 92, 38, 40, '#1a0e08');
  [42, 56, 70].forEach(x => { R(x - 3, 52, 6, 12, '#d8382e'); R(x - 3, 52, 6, 3, '#fff'); });
  R(140, 30, 50, 48, '#1b2a4a'); R(138, 28, 54, 3, '#e8dcc0'); R(138, 76, 54, 3, '#e8dcc0'); R(164, 30, 2, 48, '#e8dcc0');
  for (let i = 0; i < 18; i++) R(142 + (i * 37) % 46, 32 + (i * 23) % 44, 1, 1, '#ffffff');
  R(110, 98, 30, 34, '#7a2a2a'); R(106, 92, 38, 10, '#8a3232');
  R(TREE.x - 8, TREE.base, 16, 12, '#b8642e');
  for (let k = 0; k < 6; k++) { const y = TREE.top + 8 + k * 17, w = 8 + k * 7; disc(TREE.x, y + 8, w, 9, k % 2 ? '#1f6b34' : '#277a3d'); }
}
function drawLitTree(g, t, gifts = 1) {
  const cols = ['255,90,80', '255,215,90', '120,200,255', '140,255,140'];
  for (let k = 0; k < 22; k++) {
    const r = k / 22, y = TREE.top + 14 + r * 92, w = 6 + r * 34, x = TREE.x + Math.sin(k * 2.4) * w * 0.8;
    const on = reduceMotion ? 1 : 0.55 + 0.45 * Math.sin(t / 240 + k * 1.7);
    glow(g, x, y, 4, cols[k % 4], 0.6 * on); g.fillStyle = `rgb(${cols[k % 4]})`; g.fillRect(Math.round(x), Math.round(y), 2, 2);
  }
  glow(g, TREE.x, TREE.top, 12, '255,220,120', 0.7); g.fillStyle = '#ffd84a';
  [[0, -3], [-3, 0], [3, 0], [0, 3], [0, 0], [-1, -1], [1, 1], [1, -1], [-1, 1]].forEach(([dx, dy]) => g.fillRect(TREE.x + dx - 1, TREE.top + dy - 1, 2, 2));
  if (gifts) [['#e8504a', '#ffd84a', -30], ['#2a6adf', '#ffffff', -14], ['#2fa04a', '#e8504a', 14], ['#f2c230', '#2a6adf', 30]].forEach(([c, rb, dx], i) => {
    const w = 13 + (i % 2) * 3, h = 10 + (i % 2) * 3, x = TREE.x + dx - w / 2, y = TREE.base + 12 - h + 4;
    g.globalAlpha = gifts; g.fillStyle = c; g.fillRect(x, y, w, h); g.fillStyle = rb; g.fillRect(x + w / 2 - 1, y, 2, h); g.fillRect(x, y + h / 2 - 1, w, 2); g.globalAlpha = 1;
  });
}
function roomBg(p, I, t, deco) {      // deco: 0 → 1 (cây đã trang trí)
  const g = p.g, def = isDef(I.christmasRoomBg, 'christmasRoomBg');
  if (I.christmasRoomBg) cover(g, I.christmasRoomBg, 0, 0, W, H); else g.drawImage(cached('room', drawRoom), 0, 0);
  if (deco <= 0) return;
  if (def && ready('roomLit')) { g.globalAlpha = deco; cover(g, SPR.roomLit, 0, 0, W, H); g.globalAlpha = 1; if (deco >= 1 && !reduceMotion) drawTwinkle(g, t); }
  else { g.globalAlpha = deco; drawLitTree(g, t, deco); g.globalAlpha = 1; }
}
function drawTwinkle(g, t) {   // lấp lánh nhẹ trên cây đã trang trí
  for (let k = 0; k < 10; k++) {
    const a = (Math.sin(t / 300 + k * 2.1) + 1) / 2, r = k / 10, x = TREE.x + Math.sin(k * 3.3) * (6 + r * 30), y = TREE.top + 16 + r * 90;
    glow(g, x, y, 5, '255,235,170', 0.5 * a);
  }
}

/* --- Đêm giao thừa London --- */
function drawLondon(p) {
  const { R, disc, line } = p;
  p.sky(0, 130, '#050818', '#1c2350');
  for (let i = 0; i < 40; i++) R(hash(i, 1) * W, hash(i, 2) * 70, 1, 1, '#c8d0ff');
  for (let a = 0; a < 32; a++) { const an = a / 32 * Math.PI * 2; line(EYE.x, EYE.y, EYE.x + Math.cos(an) * EYE.r, EYE.y + Math.sin(an) * EYE.r, '#3a4a7a'); }
  for (let a = 0; a < 120; a++) { const an = a / 120 * Math.PI * 2; R(EYE.x + Math.cos(an) * EYE.r, EYE.y + Math.sin(an) * EYE.r, 2, 2, '#c8d8ff'); }
  for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2; R(EYE.x + Math.cos(an) * EYE.r - 1, EYE.y + Math.sin(an) * EYE.r - 1, 3, 3, '#7ad0ff'); }
  line(EYE.x, EYE.y, EYE.x - 18, 122, '#8a96c0'); line(EYE.x, EYE.y, EYE.x + 18, 122, '#8a96c0');
  R(BEN.x - 8, BEN.y + 14, 16, 96, '#8a7a4a'); R(BEN.x - 10, BEN.y + 12, 20, 22, '#a08a52');
  disc(BEN.x, BEN.y + 22, 6, 6, '#fff3c0'); R(BEN.x, BEN.y + 18, 1, 5, '#222'); R(BEN.x, BEN.y + 22, 4, 1, '#222');
  for (let y = 0; y < 16; y++) R(BEN.x - 8 + y / 2, BEN.y + 12 - y, 16 - y, 1, '#5a5a3a');
  R(BEN.x - 60, BEN.y + 60, 52, 50, '#6a5d3a'); for (let x = BEN.x - 58; x < BEN.x - 10; x += 6) R(x, BEN.y + 66, 3, 8, '#ffd870');
  R(0, 110, W, 22, '#0c1430'); for (let i = 0; i < 30; i++) R(hash(i, 5) * W, 114 + hash(i, 6) * 14, 6, 1, '#3a5a9a');
  R(0, 132, W, 48, '#2a2a34'); R(0, 132, W, 3, '#555566');
  for (let x = 6; x < W; x += 40) { R(x, 104, 2, 30, '#222'); disc(x + 1, 102, 3, 3, '#ffe9a0'); }
}
function londonBg(p, I) {
  if (I.londonNewYearBg) cover(p.g, I.londonNewYearBg, 0, 0, W, H);
  else p.g.drawImage(cached('london', drawLondon), 0, 0);
}
function crowd(g, t, a = 1) {   // bóng đám đông ở bờ sông, giơ tay khi có pháo hoa
  g.globalAlpha = a;
  for (let i = 0; i < 40; i++) {
    const x = i * 8.4 + (i % 3) * 2, h = 15 + hash(i, 9) * 7, by = 182, cheer = !reduceMotion && Math.sin(t / 220 + i) > 0.3;
    g.fillStyle = i % 2 ? '#0b0b16' : '#12121f';
    g.fillRect(x - 3, by - h, 7, h); g.beginPath(); g.arc(x + 0.5, by - h - 2.5, 3, 0, 7); g.fill();
    if (cheer) { g.fillRect(x - 4, by - h - 7, 2, 6); g.fillRect(x + 3, by - h - 7, 2, 6); }
  }
  g.globalAlpha = 1;
}
const FW_COL = ['255,90,90', '255,220,90', '120,220,255', '170,255,140', '255,140,240', '255,255,255'];
function fireworks(g, list, t) {
  list.forEach(f => {
    const age = (t - f.t0) / 1000;
    if (age < 0) return;
    if (age < 0.5) { const y = 150 - (150 - f.y) * (age / 0.5); g.fillStyle = '#ffe9a0'; g.fillRect(Math.round(f.x), Math.round(y), 1, 3); return; }
    const a = age - 0.5; if (a > 1.6) return;
    for (let k = 0; k < 18; k++) {
      const an = k / 18 * Math.PI * 2, d = 30 * (1 - Math.exp(-a * 3)) * f.s, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d + a * a * 8;
      const al = Math.max(0, 1 - a / 1.6);
      glow(g, x, y, 3, FW_COL[f.c], 0.45 * al); g.fillStyle = `rgba(${FW_COL[f.c]},${al})`; g.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
    if (a < 0.25) glow(g, f.x, f.y, 26 * f.s, FW_COL[f.c], 0.5 * (1 - a / 0.25));
  });
}

/* --- Người chạy đua bánh kếp (ảnh hoặc pixel dự phòng) --- */
function drawRunner(p, x, by, t, running, c) {   // tạp dề trắng, khăn quàng màu, tay cầm chảo phía trước
  const { R } = p, ph = running && !reduceMotion ? Math.sin(t / 90) : 0, b = Math.abs(ph) * 2;
  const y = by - 40 - b;
  R(x - 4, y + 30, 3, 10 + ph * 3, '#2a2a3a'); R(x + 2, y + 30, 3, 10 - ph * 3, '#2a2a3a');
  R(x - 5, y + 12, 11, 20, c.shirt); R(x - 4, y + 16, 9, 18, '#f4f4f4'); R(x - 4, y + 16, 9, 1, '#cfcfcf');
  R(x - 5, y + 10, 11, 4, c.scarf); R(x + 3, y + 12, 3, 8, c.scarf);
  R(x - 4, y, 9, 10, '#f0c8a0'); R(x - 4, y - 1, 9, 4, c.hair); R(x + 3, y + 4, 1, 1, '#222');
  R(x + 5, y + 16, 8, 3, c.shirt); R(x + 12, y + 16, 12, 2, '#333'); R(x + 18, y + 14, 12, 4, '#444');
}
const RUN_C = [{ shirt: '#d8382e', scarf: '#2a6adf', hair: '#7a3a1a' }, { shirt: '#2a6adf', scarf: '#e8a030', hair: '#3a2a1a' }];
const PAN = { dx: 0.42, dy: 0.63 };    // vị trí lòng chảo so với sprite (theo chiều cao h)
function runner(p, I, k, x, by, h, t, running) {
  const im = k === 0 ? I.pancakeRunnerSprite : (isDef(I.pancakeRunnerSprite, 'pancakeRunnerSprite') && ready('runner2') ? SPR.runner2 : null);
  if (im) { walkerSprite(p.g, im, x, by, h, t, running, 0.6, k * 1.3); return { x: x + h * PAN.dx, y: by - h * PAN.dy }; }
  drawRunner(p, x - 4, by, t, running, RUN_C[k]); return { x: x + 26 - 4, y: by - 28 };
}
function pancake(g, x, y, ph, flying) {   // ph: pha lật 0..1; bánh bay lên và xoay một vòng
  const up = flying ? Math.sin(ph * Math.PI) * 16 : 0, sy = flying ? Math.cos(ph * Math.PI * 2) : 1;
  g.save(); g.translate(x, y - 2 - up); g.scale(1, Math.max(0.12, Math.abs(sy)));
  g.fillStyle = sy >= 0 ? '#f2c060' : '#d08a30'; g.beginPath(); g.ellipse(0, 0, 7, 3, 0, 0, 7); g.fill();
  g.fillStyle = sy >= 0 ? '#c98a3a' : '#a8601c'; g.fillRect(-3, -1, 2, 1); g.fillRect(2, 0, 2, 1);
  g.restore();
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  t1: { who: 'Popular Traditions in Britain', v: 'v1', en: 'When one thinks of the British, one often imagines people drinking [tea] and eating [fish and chips]. But there are many other traditions that British people have [maintained for centuries].', vi: 'Khi nghĩ về người Anh, ta thường hình dung cảnh mọi người uống [trà] và ăn [cá và khoai tây chiên]. Nhưng còn rất nhiều truyền thống khác người Anh đã [gìn giữ qua nhiều thế kỷ].' },
  go: { who: 'Khám phá', v: 'n0', en: "Let's explore popular traditions in Britain!", vi: 'Cùng khám phá những truyền thống nổi tiếng ở nước Anh nào!' },
  p1: { who: 'Pancake Day', v: 'v2', en: '[Pancake Day] is also called [Shrove Tuesday], and it is a day people make pancakes. They hold a [pancake race].', vi: '[Ngày Bánh Kếp] còn gọi là [Shrove Tuesday], là ngày mọi người làm bánh kếp. Họ tổ chức [cuộc đua bánh kếp].' },
  p2: { who: 'Pancake race', v: 'v3', en: 'Runners wear a traditional [apron and scarf] and carry a pan with a pancake in it. They have to [flip] the pancake as they run. The first person to reach the [finish line] with their pancake is the winner.', vi: 'Người chạy mặc [tạp dề và khăn quàng] truyền thống, cầm chảo có bánh kếp. Họ phải [tung lật] bánh khi chạy. Ai về [vạch đích] đầu tiên mà bánh vẫn còn trong chảo là người thắng.' },
  hold: { who: 'Pancake race', v: 'n1', en: 'Hold the button to run and [flip] the pancake!', vi: 'Nhấn giữ nút để chạy và [tung lật] bánh kếp!' },
  c1: { who: 'Christmas', v: 'v4', en: 'Christmas is on [25th December] but people prepare for it long before the event. [Christmas trees] are everywhere.', vi: 'Giáng sinh là ngày [25 tháng 12] nhưng mọi người chuẩn bị từ rất lâu trước đó. Đâu đâu cũng thấy [cây thông Noel].' },
  c2: { who: 'Christmas', v: 'n2', en: 'Press the button to [decorate] the Christmas tree!', vi: 'Bấm nút để [trang trí] cây thông Noel!' },
  c3: { who: 'Christmas', v: 'v5', en: 'People [decorate] the trees and place gifts under them. They cook [traditional foods], wear their [best clothes], and have [family reunions].', vi: 'Mọi người [trang trí] cây và đặt quà bên dưới. Họ nấu [món ăn truyền thống], mặc [quần áo đẹp nhất] và [đoàn tụ gia đình].' },
  n1: { who: "New Year's Eve", v: 'v6', en: "On New Year's Eve, [crowds gather] at [Trafalgar Square] or [Piccadilly Circus] to wait for the start of the new year.", vi: 'Đêm giao thừa, [đám đông tụ tập] ở [Quảng trường Trafalgar] hoặc [Piccadilly Circus] để chờ đón năm mới.' },
  ask: { who: "New Year's Eve", v: 'n3', en: "Where do [crowds gather] on New Year's Eve? Choose the right place!", vi: 'Đêm giao thừa, [đám đông tụ tập] ở đâu? Chọn đúng địa điểm nhé!' },
  no: { who: 'Gợi ý', v: 'n4', en: 'Not a [school garden]! Think of famous places in London.', vi: 'Không phải [vườn trường]! Hãy nghĩ đến những địa điểm nổi tiếng ở London.' },
  n2: { who: 'Midnight in London', v: 'v7', en: 'At midnight, there is a huge [fireworks celebration] over the [London Eye], followed by [Big Ben] [ringing in] the New Year and people singing [Auld Lang Syne].', vi: 'Đúng nửa đêm có [màn pháo hoa] lớn trên [vòng quay London Eye], tiếp theo là [tháp đồng hồ Big Ben] [ngân vang chào đón] năm mới và mọi người cùng hát [Auld Lang Syne].' },
  hny: { who: 'London', v: 'n5', en: 'Happy New Year from [London]!', vi: 'Chúc mừng năm mới từ [London]!' },
  finish: { who: 'Tổng kết', v: '', en: '3 golden [traditions] of Britain!', vi: '3 [truyền thống] vàng của nước Anh!' }
};
const POINTS = [
  { icon: '🥞', en: 'Pancake Day', vi: 'Shrove Tuesday: đua chạy, mặc tạp dề & khăn, tung lật bánh kếp' },
  { icon: '🎄', en: 'Christmas - 25th Dec', vi: 'trang trí cây thông, đặt quà, món truyền thống, đoàn tụ gia đình' },
  { icon: '🎆', en: 'New Year Countdown', vi: 'Trafalgar Square / Piccadilly Circus, pháo hoa London Eye, Big Ben, Auld Lang Syne' }
];
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', prog: 0, holding: false, deco: 0, decoT: 0, step: 'room', fw: [], fwNext: 0, shake: 0, fade: 0, next: null, flipT: 0, won: 0 });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.t1);
  const [pct, setPct] = useState(0);
  const [won, setWon] = useState(false);
  const [deco, setDeco] = useState(false);
  const [step, setStep] = useState('room');
  const [party, setParty] = useState(false);
  const [wrong, setWrong] = useState(false);
  const song = useSong();

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const timers = useRef([]);
  const later = (ms, fn) => { timers.current.push(setTimeout(fn, ms)); };
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const say = useCallback(s => { if (Nghe.cho(() => say(s))) return; Nghe.moi(started, () => say(s)); setSub(s); if (started.current && s.v) Sound.voice(s.v, plainText(s.en)); }, []);
  const chain = (list, done) => Nghe.chain(list, say, done, id => timers.current.push(id), started, () => { clearLater(); chain(list, done); });   // câu trước đọc hết mới sang câu sau
  const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); clearLater(); Sound.songStop(); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []);

  useEffect(() => {
    const g = G.current;
    clearLater();
    if (scene === 'title') chain([SUBS.t1, SUBS.go]);
    if (scene === 'race') { g.prog = 0; g.holding = false; g.won = 0; setPct(0); setWon(false); chain([SUBS.p1, SUBS.p2, SUBS.hold]); }
    if (scene === 'xmas') { g.deco = 0; g.decoT = 0; g.step = 'room'; g.fw = []; g.party = false; setDeco(false); setStep('room'); setParty(false); setWrong(false); chain([SUBS.c1, SUBS.c2]); }
    if (scene === 'finish') { say(SUBS.finish); saveProgress({ story: 1 }); Sound.play('fanfare'); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); Sound.stopLoop(); Sound.songStop(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = -1, stepT = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      if (g.scene === 'race' && g.holding && g.prog < 1) {
        g.prog = Math.min(1, g.prog + dt / 6500);
        stepT += dt; if (stepT > 240) { stepT = 0; Sound.play('step'); }
        g.flipT += dt; if (g.flipT > 760) { g.flipT = 0; Sound.play('flip'); }
        const v = Math.floor(g.prog * 100); if (v !== lastPct) { lastPct = v; setPct(v); }
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.prog);
        if (g.prog >= 1) { g.holding = false; g.won = now; Sound.play('fanfare'); later(500, () => Sound.play('cheer')); setWon(true); }
      }
      if (g.scene === 'race' && g.prog === 0) lastPct = -1;

      if (g.scene === 'title') {
        londonBg(p, I);
        if (!reduceMotion && now > g.fwNext) { g.fwNext = now + 1400; g.fw.push({ x: 30 + Math.random() * 260, y: 20 + Math.random() * 40, t0: now, c: Math.floor(Math.random() * 6), s: 0.7 + Math.random() * 0.4 }); g.fw = g.fw.filter(f => now - f.t0 < 2200); }
        fireworks(ctx, g.fw, now);
      } else if (g.scene === 'race') {
        raceBg(p, I);
        const pr = g.prog, run = g.holding && pr < 1, x1 = START_X + (FINISH_X - START_X) * pr, x2 = START_X - 6 + (FINISH_X - 30 - START_X) * pr * 0.93;
        const flyPh = (g.flipT / 760), fly = run && !reduceMotion;
        const b = runner(p, I, 1, x2, ROAD - 10, 46, now, run); pancake(ctx, b.x, b.y, (flyPh + 0.4) % 1, fly);
        const a = runner(p, I, 0, x1, ROAD, 52, now, run); pancake(ctx, a.x, a.y, flyPh, fly);
        if (g.won && !reduceMotion) for (let k = 0; k < 24; k++) { const age = ((now - g.won) / 1600 + k / 24) % 1; ctx.fillStyle = ['#e8504a', '#ffd84a', '#2a6adf', '#2fa04a'][k % 4]; ctx.fillRect(FINISH_X - 40 + (k * 37) % 120 + Math.sin(now / 300 + k) * 4, -4 + age * 150, 2, 3); }
      } else if (g.scene === 'xmas') {
        if (g.step === 'room') {
          if (g.decoT) g.deco = reduceMotion ? 1 : Math.min(1, (now - g.decoT) / 1400);
          roomBg(p, I, now, g.deco);
        } else {
          londonBg(p, I);
          if (g.party && !reduceMotion && now > g.fwNext) { g.fwNext = now + 380 + Math.random() * 420; g.fw.push({ x: Math.random() < 0.5 ? EYE.x - 30 + Math.random() * 80 : 120 + Math.random() * 150, y: 12 + Math.random() * 40, t0: now, c: Math.floor(Math.random() * 6), s: 0.8 + Math.random() * 0.5 }); g.fw = g.fw.filter(f => now - f.t0 < 2200); }
          if (g.party && reduceMotion && !g.fw.length) [60, 150, 250].forEach((x, i) => g.fw.push({ x, y: 36, t0: now - 900, c: i, s: 1 }));
          fireworks(ctx, g.fw, now);
          if (g.party) glow(ctx, BEN.x, BEN.y + 20, 16, '255,240,180', 0.3 + 0.2 * Math.sin(now / 400));
          const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
          ctx.save(); ctx.translate(sh, 0); crowd(ctx, now, g.party ? 1 : 0.85); ctx.restore();
        }
      } else if (g.scene === 'finish') {
        londonBg(p, I); ctx.fillStyle = 'rgba(10,8,25,.5)'; ctx.fillRect(0, 0, W, H);
      }
      if (g.fade > 0) {
        g.fade += dt / 320;
        if (g.next && g.fade >= 1) { g.scene = g.next; setScene(g.next); g.next = null; g.fade = 1; g.fw = []; }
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
  const holdDown = e => {
    const g = G.current; if (g.prog >= 1) return; e.preventDefault();
    touch(); g.holding = true; Sound.play('flip');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const decorate = () => {
    touch(); const g = G.current; if (g.decoT) return;
    g.decoT = performance.now(); setDeco(true); clearLater(); Sound.play('xmasBells'); later(700, () => Sound.play('sparkle'));
    chain([SUBS.c3]);
  };
  const toLondon = () => {
    touch(); Sound.play('click'); clearLater(); const g = G.current; g.step = 'london'; g.fw = []; setStep('london');
    chain([SUBS.n1, SUBS.ask]);
  };
  const pickPlace = k => {
    touch(); if (party) return;
    clearLater();
    if (k === 'garden') { G.current.shake = performance.now(); setWrong(true); Sound.play('wrong'); say(SUBS.no); return; }
    const g = G.current; g.party = true; g.fwNext = 0; setParty(true); setWrong(false); Sound.play('correct');
    [500, 2100, 3700, 5300].forEach(ms => later(ms, () => Sound.play('bigben')));
    [300, 900, 1500, 2600, 3300].forEach(ms => later(ms, () => Sound.play(ms % 2 ? 'firework' : 'crackle')));
    later(400, () => chain([SUBS.n2, SUBS.hny], () => song.play()));
  };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';
  const prog = won ? 100 : pct;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * K} height={H * K} data-scene={scene} data-step={step} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: những truyền thống nổi tiếng ở nước Anh" />
        {scene === 'title' && <div className="absolute inset-x-[6%] top-[5%] bg-black/55 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(4.6vw, 36px)' }}>POPULAR TRADITIONS IN BRITAIN</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(2.8vw, 19px)' }}>Những truyền thống nổi tiếng ở nước Anh</p>
        </div>}
        {scene === 'title' && <div className="absolute left-[3%] bottom-[6%] flex flex-col gap-1 pointer-events-none font-pixel leading-none" data-facts style={{ fontSize: 'min(2.7vw, 19px)' }}>
          {['🏰 Maintained for centuries', '☕ Beyond tea and fish & chips'].map(s => <span key={s} className="bg-black/70 text-white border-2 border-white px-2 py-0.5 w-max">{s}</span>)}
        </div>}
        {scene === 'race' && <div className="absolute left-[2%] top-[3%] bg-black/70 border-2 border-white px-2 py-1 pointer-events-none font-pixel leading-tight" data-race={prog} style={{ fontSize: 'min(2.7vw, 19px)' }}>
          <p className="text-yellow-300">🥞 Shrove Tuesday race</p>
          <div className="h-[1.4vw] max-h-3 min-h-[6px] w-[30vw] max-w-[220px] bg-slate-700 mt-1 relative"><div className="absolute inset-y-0 left-0 bg-yellow-300" style={{ width: prog + '%' }} /></div>
        </div>}
        {scene === 'race' && won && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[24%] text-center w-max max-w-[92%]`} data-won style={{ fontSize: 'min(3vw, 21px)' }}>🏆 Winner!<br />(Traditional apron &amp; scarf — Shrove Tuesday)</p>}
        {scene === 'xmas' && step === 'room' && deco && <p className={`${okTag} left-[3%] top-[5%] max-w-[60%]`} data-deco style={{ fontSize: 'min(3vw, 21px)' }}>🎁 Traditional foods, best clothes &amp; family reunions!</p>}
        {scene === 'xmas' && step === 'london' && !party && <p className={`${okTag} left-1/2 -translate-x-1/2 top-[5%] text-center bg-white w-max max-w-[92%]`} style={{ fontSize: 'min(3vw, 21px)' }}>🕛 New Year's Eve:<br />where do crowds gather?</p>}
        {scene === 'xmas' && party && <p className={`${okTag} left-1/2 -translate-x-1/2 bottom-[30%] text-center w-max`} data-party style={{ fontSize: 'min(3.6vw, 26px)' }}>🎆 Auld Lang Syne! 🎶</p>}
        {scene === 'xmas' && party && song.pos && <div className="absolute inset-x-[4%] bottom-[3%] bg-black/75 border-2 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel text-white leading-tight" data-karaoke style={{ fontSize: 'min(3.4vw, 24px)' }} lang="en">
          🎤 <LyricLine li={song.pos.l} half={0} pos={song.pos} dark /><br /><LyricLine li={song.pos.l} half={1} pos={song.pos} dark />
        </div>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[5%] top-[7%] bg-[#fdf6e3] border-4 border-slate-900 shadow-[4px_4px_0_#000] px-3 py-2 pointer-events-none font-pixel flex flex-col" data-board>
            <p className="text-blue-900 leading-none" style={{ fontSize: 'min(4.2vw, 30px)' }}>🇬🇧 <b className="text-red-700">BRITISH TRADITIONS</b> · 3 truyền thống vàng</p>
            <ul className="flex flex-col gap-y-[1.5vw] sm:gap-y-3 mt-2 mb-1" style={{ fontSize: 'min(2.9vw, 20px)' }}>
              {POINTS.map(r => <li key={r.en} className="leading-tight text-slate-900 border-l-4 border-yellow-400 pl-1">{r.icon} <b className="underline decoration-yellow-400 decoration-2 underline-offset-4" lang="en">{r.en}</b><br /><span className="text-slate-600">{r.vi}</span></li>)}
            </ul>
          </div>)}
      </div>
      <section className="bg-black border-t-4 border-white px-4 pt-3 pb-4 min-h-[160px]" aria-live="polite">
        <div className="flex items-start gap-2">
          <p className="font-pixel text-lg text-indigo-300 leading-none mb-1 flex-1">{sub.who}</p>
          {sub.v && <button type="button" onClick={() => { touch(); Sound.voice(sub.v, plainText(sub.en)); }}
            className="font-pixel text-lg min-h-[40px] px-2 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]" aria-label="Nghe lại câu">🔁 Nghe</button>}
        </div>
        <p className="font-pixel text-[26px] leading-tight text-white" lang="en"><Marked text={sub.en} /></p>
        <p className="font-pixel text-[21px] leading-tight text-indigo-200 mt-1"><Marked text={sub.vi} /></p>
        <div className="flex flex-wrap gap-3 justify-end mt-3">
          {scene === 'title' && <button className={gold} onClick={click(() => go('race'))}>EXPLORE TRADITIONS 🇬🇧</button>}
          {scene === 'race' && !won && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để chạy và tung lật bánh kếp">
              <span className="relative">HOLD TO RUN &amp; FLIP PANCAKE 🥞 · {prog}%</span>
            </button>)}
          {scene === 'race' && won && <button className={gold} onClick={click(() => go('xmas'))}>NEXT ▶</button>}
          {scene === 'xmas' && step === 'room' && !deco && <button className={gold} data-deco-btn onClick={decorate}>DECORATE TREE &amp; PLACE GIFTS 🎄</button>}
          {scene === 'xmas' && step === 'room' && deco && <button className={gold} onClick={toLondon}>NEW YEAR'S EVE ▶</button>}
          {scene === 'xmas' && step === 'london' && !party && <>
            <button className={plain} data-p="square" onClick={() => pickPlace('square')}>TRAFALGAR SQUARE / PICCADILLY CIRCUS</button>
            <button className={`${plain} ${wrong ? 'ring-4 ring-rose-400' : ''}`} data-p="garden" onClick={() => pickPlace('garden')}>A SCHOOL GARDEN</button>
          </>}
          {scene === 'xmas' && party && <button className={plain} data-sing onClick={() => { touch(); if (song.pos) song.stop(); else { clearLater(); Sound.stopVoice(); song.play(); } }}>{song.pos ? '⏹ STOP SONG' : '🎶 SING AULD LANG SYNE'}</button>}
          {scene === 'xmas' && party && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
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
      halt(); Sound.songStop();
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


/* ========================= PHẦN 2: KHÁM PHÁ LỄ HỘI NƯỚC ANH ========================= */
// Nguyên văn 4 phần (phần đầu không có tiêu đề nhỏ); tách câu s0..s12 (bằng chứng + đọc cả bài).
const SENTENCES = DECK ? DECK.sentences : [
  'When one thinks of the British, one often imagines people drinking tea and eating fish and chips.',
  'But there are many other traditions that British people have maintained for centuries.',
  'Pancake Day is also called Shrove Tuesday, and it is a day people make pancakes.',
  'They hold a pancake race.',
  'Runners wear a traditional apron and scarf and carry a pan with a pancake in it.',
  'They have to flip the pancake as they run.',
  'The first person to reach the finish line with their pancake is the winner.',
  'Christmas is on 25th December but people prepare for it long before the event.',
  'Christmas trees are everywhere.',
  'People decorate the trees and place gifts under them.',
  'They cook traditional foods, wear their best clothes, and have family reunions.',
  "On New Year's Eve, crowds gather at Trafalgar Square or Piccadilly Circus to wait for the start of the new year.",
  'At midnight, there is a huge fireworks celebration over the London Eye, followed by Big Ben ringing in the New Year and people singing Auld Lang Syne.'
];
const PARAS = [[0, 1], [2, 3, 4, 5, 6], [7, 8, 9, 10], [11, 12]];
const HEADS = ['', '🥞 Pancake Day', '🎄 Christmas', '🎆 New Year Countdown'];
const VOCAB = DECK ? DECK.vocab : {
  'maintained for centuries': { type: 'v. phr.', vi: 'gìn giữ qua nhiều thế kỷ (maintain)' },
  'Shrove Tuesday': { type: 'n.', vi: 'Ngày Thứ Ba Xưng Tội (Ngày Bánh Kếp)' },
  'apron': { type: 'n.', vi: 'tạp dề' },
  'flip': { type: 'v.', vi: 'lật, tung (bánh) lên' },
  'finish line': { type: 'n. phr.', vi: 'vạch đích' },
  'decorate': { type: 'v.', vi: 'trang trí' },
  'family reunions': { type: 'n. phr.', vi: 'những buổi đoàn tụ gia đình' },
  'crowds gather': { type: 'v. phr.', vi: 'đám đông tụ tập' },
  'fireworks celebration': { type: 'n. phr.', vi: 'màn pháo hoa ăn mừng' },
  'ringing in': { type: 'v. phr.', vi: 'ngân vang chào đón (năm mới)' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(maintained for centuries|Shrove Tuesday|apron|flip|finish line|decorate|family reunions|crowds gather|fireworks celebration|ringing in)\b/gi;
const OPT4 = ['Shrove Tuesday', '25th December', 'London Eye', 'Big Ben'];
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'British people have maintained many traditions for centuries.', answer: 'True', ev: 1,
    explain: 'Đúng. Người Anh có nhiều truyền thống khác đã **được gìn giữ qua nhiều thế kỷ** (maintained for centuries).' },
  { type: 'tf', q: 'It is hard to find Christmas trees in Britain at Christmas.', answer: 'False', ev: 8,
    explain: 'Sai. Bài viết: cây thông Noel có **ở khắp nơi** (Christmas trees are everywhere).' },
  { type: 'gap', q: 'Pancake Day is also called ____.', options: OPT4, answer: 'Shrove Tuesday', ev: 2,
    explain: 'Ngày Bánh Kếp còn gọi là **Shrove Tuesday** (Ngày Thứ Ba Xưng Tội).' },
  { type: 'gap', q: 'At midnight, there is a huge fireworks celebration over the ____.', options: OPT4, answer: 'London Eye', ev: 12,
    explain: 'Lúc nửa đêm có **màn pháo hoa** (fireworks celebration) rực rỡ trên **vòng quay London Eye**; sau đó chuông **Big Ben** ngân vang.' },
  { type: 'mc', q: 'What must runners do in the pancake race?', options: ['Wear an apron and scarf, and flip the pancake as they run.', 'Wear a uniform, and eat the pancake as they run.', 'Carry a cake, and walk slowly to the finish line.', 'Throw the pancake to the crowd at the finish line.'], answer: 'Wear an apron and scarf, and flip the pancake as they run.', ev: [4, 5],
    explain: 'Người chạy mặc **tạp dề và khăn** (apron and scarf) truyền thống, cầm chảo và phải **lật bánh** (flip) khi chạy; ai về **vạch đích** (finish line) trước cùng chiếc bánh thì thắng.' },
  { type: 'mc', q: 'Which sentence about Christmas and New Year in Britain is correct?', options: ['People place gifts under Christmas trees, and they sing Auld Lang Syne on New Year\'s Eve.', 'People place gifts under their beds, and they sing Jingle Bells on New Year\'s Eve.', 'People cook only fish and chips, and they sing Auld Lang Syne on New Year\'s Eve.', 'People decorate the trees on 1st January, and nobody sings on New Year\'s Eve.'], answer: 'People place gifts under Christmas trees, and they sing Auld Lang Syne on New Year\'s Eve.', ev: [9, 12],
    explain: 'Dịp Giáng sinh mọi người **trang trí cây thông** (decorate the trees) và đặt quà dưới gốc; đêm Giao thừa mọi người hát bài **Auld Lang Syne**.' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "People make pancakes on Shrove Tuesday.", answer: "True", ev: 2,
    explain: "Đúng. **Shrove Tuesday** chính là Pancake Day, ngày mọi người **làm bánh kếp**." },
  { type: 'tf', q: "British people start preparing for Christmas on 25th December.", answer: "False", ev: 7,
    explain: "Sai. Mọi người chuẩn bị **từ rất lâu trước đó** (long before the event)." },
  { type: 'tf', q: "Families have reunions at Christmas.", answer: "True", ev: 10,
    explain: "Đúng. Dịp Giáng sinh, mọi người **sum họp gia đình** (have family reunions)." },
  { type: 'tf', q: "The last person to reach the finish line wins the pancake race.", answer: "False", ev: 6,
    explain: "Sai. Người **đầu tiên** (the first person) về đích cùng chiếc bánh là người thắng." },
  { type: 'gap', q: "Christmas is on ____.", options: OPT4, answer: "25th December", ev: 7,
    explain: "Giáng sinh vào ngày **25 tháng 12**." },
  { type: 'gap', q: "At midnight, people can hear ____ ringing in the New Year.", options: OPT4, answer: "Big Ben", ev: 12,
    explain: "Tiếng chuông **Big Ben** vang lên báo năm mới." },
  { type: 'gap', q: "Runners carry a ____ with a pancake in it.", options: ["pan", "bag", "box", "cup"], answer: "pan", ev: 4,
    explain: "**Pan** = **chảo**." },
  { type: 'gap', q: "People decorate the trees and place ____ under them.", options: ["gifts", "shoes", "pancakes", "pans"], answer: "gifts", ev: 9,
    explain: "**Gifts** = **quà**." },
  { type: 'mc', q: "Where do crowds gather on New Year's Eve?", options: ["At Trafalgar Square or Piccadilly Circus.", "At a village temple.", "At the finish line of a race.", "On the beach."], answer: "At Trafalgar Square or Piccadilly Circus.", ev: 11,
    explain: "Đám đông tụ tập ở **quảng trường Trafalgar hoặc Piccadilly Circus**." },
  { type: 'mc', q: "What do people often imagine when they think of the British?", options: ["Drinking tea and eating fish and chips.", "Flying kites and swimming.", "Eating noodles and spring rolls.", "Playing drums in the street."], answer: "Drinking tea and eating fish and chips.", ev: 0,
    explain: "Người ta thường nghĩ đến **uống trà và ăn cá chiên khoai tây**." },
  { type: 'mc', q: "Who wins the pancake race?", options: ["The first person to finish with their pancake.", "The person with the biggest pancake.", "The person who eats the most pancakes.", "The runner with the nicest apron."], answer: "The first person to finish with their pancake.", ev: 6,
    explain: "Người thắng là **người đầu tiên về đích cùng chiếc bánh**." },
  { type: 'mc', q: "What do people do at Christmas?", options: ["Wear their best clothes and cook traditional foods.", "Hold a pancake race in the street.", "Watch fireworks over the London Eye.", "Wear a traditional apron and scarf."], answer: "Wear their best clothes and cook traditional foods.", ev: 10,
    explain: "Mọi người **nấu món truyền thống, mặc quần áo đẹp nhất** và sum họp." }
];
const PER = 6;   // số câu mỗi lần chơi
const vocabOf = w => VOCAB[w] || VOCAB[Object.keys(VOCAB).find(k => k.toLowerCase() === String(w).toLowerCase())];   // khoá có chữ hoa (Shrove Tuesday)

// Giải thích tiếng Việt: **từ** → in đậm + gạch chân
function Bold({ text }) {
  return String(text).split(/(\*\*[^*]+\*\*)/).map((p, i) => p.startsWith('**')
    ? <b key={i} className="underline decoration-2 decoration-yellow-300 underline-offset-4">{p.slice(2, -2)}</b>
    : <React.Fragment key={i}>{p}</React.Fragment>);
}
function Words({ text, onWord }) {
  return text.split(VOCAB_RE).map((p, j) => vocabOf(p)
    ? <button key={j} type="button" onClick={e => onWord(p, e.currentTarget)}
        className="underline decoration-[3px] decoration-amber-600 underline-offset-4 font-bold text-inherit hover:text-amber-700 rounded">{p}</button>
    : <React.Fragment key={j}>{p}</React.Fragment>);
}
const READ_ID = i => 's' + i;
function Passage(props) {   // DECK: đề tùy chỉnh → bài đọc chung
  return DECK ? <DeckPassage deck={DECK} marks={props.marks} focus={props.focus} render={t => <Words text={t} onWord={props.onWord} />} /> : <PassageOrig {...props} />;
}
function PassageOrig({ marks, focus, onWord, cur }) {
  const span = (i, k) => i === '\n' ? <br key={'br' + k} /> : <React.Fragment key={i}><span id={'s' + i} className={`rounded px-0.5 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${cur === i ? READING_CLS : ''}`}><Words text={SENTENCES[i]} onWord={onWord} /></span>{' '}</React.Fragment>;
  return (
    <div className="bg-white border-4 border-slate-900 shadow-[4px_4px_0_#0f172a] text-[18px] leading-8 text-slate-900" lang="en" data-paras>
      <h3 className="font-pixel text-2xl px-3 py-1 border-b-4 border-slate-900 bg-red-300 text-red-950">🇬🇧 POPULAR TRADITIONS IN BRITAIN</h3>
      <div className="px-3 py-2">{PARAS.map((ps, k) => <React.Fragment key={k}>{HEADS[k] && <h4 className="font-pixel text-xl text-red-800 mt-3 mb-0.5 leading-none" data-head>{HEADS[k]}</h4>}<p className={k && !HEADS[k] ? 'mt-3' : ''}>{ps.map(span)}</p></React.Fragment>)}</div>
    </div>
  );
}

const NQ = DECK ? QUESTIONS.length : PER;
const starsOf = r => (r >= NQ ? 3 : r >= NQ - 2 ? 2 : r >= Math.ceil(NQ / 3) ? 1 : 0);

function WordPop({ pop, onClose }) {
  useEffect(() => {
    if (!pop) return;
    const h = e => { if (!e.target.closest('[data-pop]') && !e.target.closest('button[type=button]')) onClose(); };
    const k = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('pointerdown', h); document.addEventListener('keydown', k);
    return () => { document.removeEventListener('pointerdown', h); document.removeEventListener('keydown', k); };
  }, [pop, onClose]);
  if (!pop) return null;
  const v = vocabOf(pop.word), w = Math.min(280, window.innerWidth - 16);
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
const deckTemplate = () => makeTemplate({ title: SENTENCES[0], sentences: SENTENCES, questions: QUESTIONS.slice(0, PER), vocab: VOCAB });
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
      const el = document.getElementById('s' + [].concat(Q.ev)[0]), box = scrollRef.current;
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
      !DECK && saveProgress({ quiz: { right, total: NQ }, stars: starsOf(right) });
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
  const stars = starsOf(right);
  const typeName = { tf: 'True / False', gap: 'Điền từ', mc: 'Trắc nghiệm' }[Q.type];

  return (
    <div className="grid gap-4 p-3 sm:p-4 lg:grid-cols-2">
      <section className="bg-amber-50 border-4 border-white shadow-[6px_6px_0_#000] flex flex-col min-h-0">
        <header className="flex items-center justify-between gap-2 px-4 py-2 border-b-4 border-slate-700 bg-sky-900">
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · British Traditions"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
          <SongBox />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🇬🇧 KHÁM PHÁ LỄ HỘI NƯỚC ANH</h2>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-pixel text-xl mt-1" data-hud>
            <span aria-label={'Còn ' + hearts + ' tim'}>{[0, 1, 2].map(i => <span key={i} className={i < hearts ? 'text-rose-400' : 'text-slate-600'}>♥</span>)}</span>
            <span className="text-white">ĐIỂM <b className="text-yellow-300">{score}</b></span>
            <span className={combo > 1 ? 'text-orange-300' : 'text-slate-400'}>COMBO x{combo}</span>
            {Juice.fever() && <span className='text-orange-400 animate-pulse' data-fever>🔥 FEVER x2</span>}
            <span className="text-slate-400 ml-auto">{rm && !rm.done ? <span className="text-orange-300" data-rm-left={rm.queue.length}>🔥 PHỤC THÙ · còn {rm.queue.length} câu</span> : <>Câu {Math.min(idx + 1, NQ)}/{NQ}</>}</span>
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
                <p className="text-sm text-yellow-200 mt-1">Câu chứa đáp án đã được tô vàng trong bài đọc.</p>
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
              <div className="bg-slate-800 p-2"><dt className="text-slate-400">Đúng</dt><dd className="text-3xl text-white">{right}/{NQ}</dd></div>
              <div className="bg-slate-800 p-2"><dt className="text-slate-400">Combo</dt><dd className="text-3xl text-white">x{best}</dd></div>
            </dl>
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã khám phá trọn các lễ hội nước Anh.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
const PRACTICE_TEXTS = SENTENCES;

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
    Sound.play('swoosh'); Sound.stopVoice(); Sound.songStop();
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">BRITISH TRADITIONS</h1>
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
            ? <Arcade lessonId={LESSON_ID} questions={QUESTIONS} vocab={VOCAB} sentences={SENTENCES} Sound={Sound} />
          : mode === 'practice'
            ? <Practice lessonId={LESSON_ID} vocab={VOCAB} texts={PRACTICE_TEXTS} words={WORDS} Sound={Sound} onLesson={() => switchTo('lesson')} />
            : <Lesson onIntro={() => switchTo('intro')} />}
      </main>
      {modal && <AssetModal assets={assets} setAssets={setAssets} errors={errors} onClose={closeModal} />}
    </div>
  );
}

setBook(LESSON_ID, VOCAB, SENTENCES, giveGift);   // 📒 SỔ TỪ
createRoot(document.getElementById('root')).render(<App />);
