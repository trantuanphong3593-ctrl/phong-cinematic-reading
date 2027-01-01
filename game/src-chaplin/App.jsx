/* =====================================================================
   CHARLIE CHAPLIN — Bài 28, Lớp 7 · Unit 4 (Music and arts) · Reading (Workbook)
   Phần 1: Intro canvas 320x180 (4 cảnh), hiệu ứng phim câm (nhấp nháy, vệt xước, hạt bụi, ám nâu):
     rạp hát cổ điển + Gã lang thang đi qua sân khấu → mở khoá 3 mốc sự nghiệp theo đúng thứ tự trên cuộn phim
     → giữ nút quay máy quay phim (đếm >70 phim, nốt nhạc bay, nhạc ragtime 8-bit) → cúp vàng 1972 + bảng 4 điểm.
     Giọng AI Kokoro: người kể bm_fable, câu hướng dẫn af_heart; các năm viết lại cách đọc (tools/viet.py).
     Gã lang thang vẽ kiểu chung (mũ quả dưa, gậy, giày to), không phải chân dung người thật; cúp vàng kiểu chung, không vẽ tượng Oscar thật.
   Nhạc phim câm (15/12/2026): "Tramp Rag" — piano ragtime 8-bit do Claude tự sáng tác (RAG, Sound.songStart) ở cảnh cuối Intro và khung
     "Nhạc phim câm" dưới bài đọc; YT_ID = video YouTube nhạc phim Chaplin do giáo viên chọn (trống thì ẩn). Không chép giai điệu của Chaplin.
   Phần 2: Game bài học "Giải mã huyền thoại phim câm" (Tailwind, 2 cột), nút Nghe cả bài. Phần 3: Luyện tập (Practice.jsx).
   Ảnh: DEFAULT_ASSETS (4 khoá; 4 ảnh Gemini nhúng sẵn từ src/img). Chưa có ảnh → canvas tự vẽ pixel art. Có ảnh → vẽ ảnh, giữ nét pixel (imageSmoothingEnabled = false).
   Âm thanh retro tự tạo bằng Web Audio (chuông chùa ngũ cung, sóng nước, tiếng dựng chùa...). Không tải gì từ mạng ngoài (trừ link ảnh do người dùng dán).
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

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/den-lang.png') hoặc data URL. */
/* Ảnh mặc định vẽ bằng Gemini (3/12/2026, theo phong cách bài 26), đã thu nhỏ, xoá nền, nhúng sẵn vào file */
import IMG_CINEMA from './img/cinema.webp';
import IMG_STUDIO from './img/studio.webp';
import IMG_TRAMP from './img/tramp.png';
import IMG_TROPHY from './img/trophy.png';
import kh1 from './img/khung1.webp';
import kh2 from './img/khung2.webp';
import kh3 from './img/khung3.webp';
const KHUNG = {};   // tranh phụ nâng cấp 1/1/2027 (Canva); chưa tải xong thì vẽ bằng mã như cũ
if (typeof Image !== 'undefined') Object.entries({ 0: kh1, 1: kh2, 2: kh3 }).forEach(([k, s]) => { const im = new Image(); im.onload = () => { KHUNG[k] = im; }; im.src = s; });
const DEFAULT_ASSETS = {
  silentCinemaBg: IMG_CINEMA,     // rạp phim & sân khấu cổ điển: rèm nhung đỏ, màn chiếu (16:9)
  hollywoodSetBg: IMG_STUDIO,     // phim trường thập niên 1910 (16:9)
  trampSprite: IMG_TRAMP,        // nhân vật Gã lang thang (The Tramp) — PNG tách nền
  oscarAwardSprite: IMG_TROPHY    // cúp vàng giải thưởng & cuộn phim — PNG tách nền
};
const ASSET_INFO = {
  silentCinemaBg: { name: 'Rạp phim & sân khấu cổ điển', hint: 'Ảnh ngang 16:9 (vd 320x180); sàn sân khấu trống ở 1/4 dưới' },
  hollywoodSetBg: { name: 'Phim trường thập niên 1910', hint: 'Ảnh ngang 16:9; có máy quay quay tay, chừa chỗ giữa cho nhân vật' },
  trampSprite: { name: 'Gã lang thang The Tramp (tách nền)', hint: 'PNG nền trong suốt, ảnh đứng, toàn thân' },
  oscarAwardSprite: { name: 'Cúp vàng & cuộn phim (tách nền)', hint: 'PNG nền trong suốt; đáy cúp ở mép dưới ảnh' }
};

/* ------------------------- Lưu trên máy (an toàn) ------------------------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
const LESSON_ID = 'bai-28';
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
    rag: () => { const B = [[131, 0], [196, 0.24], [165, 0.48], [196, 0.72], [147, 0.96], [196, 1.2], [175, 1.44], [196, 1.68]], M = [[659, 0], [784, 0.12], [659, 0.36], [1047, 0.48], [988, 0.72], [880, 0.84], [784, 1.08], [659, 1.32], [698, 1.44], [784, 1.56]];
      B.forEach(([f, d]) => tone('triangle', f, 0, 0.18, 0.12, d)); M.forEach(([f, d]) => { tone('square', f, 0, 0.1, 0.06, d); tone('triangle', f * 2, 0, 0.06, 0.02, d); }); }, // piano ragtime phim câm 8-bit
    projector: () => { for (let i = 0; i < 4; i++) { noise(0.02, 2200, 3, 0.1, i * 0.12); tone('square', 110, 90, 0.02, 0.04, i * 0.12); } }, // máy chiếu phim cạch cạch nhẹ
    clog: () => [0, 0.11, 0.3, 0.41].forEach(d => { tone('triangle', 1100, 600, 0.04, 0.3, d); noise(0.03, 3500, 2, 0.2, d); }), // gõ guốc gỗ
    clapper: () => { noise(0.05, 3000, 1, 0.5); tone('square', 300, 120, 0.06, 0.2); }, // bảng clapper "cạch!"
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
    chuong: () => { [523, 587, 659, 784, 880].forEach((f, i) => tone('sine', f, f, 1.2, 0.05, i * 0.16)); tone('sine', 131, 128, 2.4, 0.22); tone('triangle', 262, 258, 1.6, 0.06); }, // chuông chùa ngũ cung 8-bit
    mrt: () => { tone('square', 988, 988, 0.22, 0.09); tone('square', 784, 784, 0.36, 0.09, 0.24); tone('triangle', 494, 494, 0.5, 0.05, 0.24); }, // chuông tàu điện ngầm 8-bit (ding-dong)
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
    // Nhạc phim câm "Tramp Rag" (RAG ở dưới): lên lịch trước ~0,4 giây; onNote(i) báo nốt giai điệu đang vang để vẽ nốt nhảy
    songStart(onNote) {
      if (!ctx() || muted) return false;
      api.songStop();
      const e = RAG.eighth, bar = 8 * e, total = 16 * bar, sg = ac.createGain(); sg.gain.value = 1; sg.connect(master);   // nhánh riêng: dừng là ngắt
      const key = (f, t, dur, vol) => {           // một phím piano: 2 dây lệch nhẹ + tiếng búa
        [[1, 'triangle'], [1.006, 'square']].forEach(([k, ty], j) => {
          const o = ac.createOscillator(), v = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(f * k, t);
          const g = vol * (j ? 0.22 : 1); v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.008); v.gain.exponentialRampToValueAtTime(0.0008, t + dur);
          o.connect(v); v.connect(sg); o.start(t); o.stop(t + dur + 0.03);
        });
      };
      let t0 = ac.currentTime + 0.08, loopN = 0;
      const notes = []; let pos = 0; RAG.melody.forEach(([m, n], i) => { notes.push({ m, at: pos * e, len: n * e, i }); pos += n; });
      const pending = [];
      const schedule = () => {
        const base = t0 + loopN * total;
        RAG.chords.forEach((c, b) => {
          const [bass, ch] = RAG.shapes[c], bt = base + b * bar;
          key(midiHz(bass[0]), bt, e * 1.8, 0.16); key(midiHz(bass[1]), bt + 4 * e, e * 1.8, 0.14);
          [2, 6].forEach(k => ch.forEach(m => key(midiHz(m), bt + k * e, e * 1.2, 0.045)));
        });
        notes.forEach(n => { if (n.m) { key(midiHz(n.m), base + n.at, Math.max(n.len, e) * 1.25, 0.09); key(midiHz(n.m + 12), base + n.at, n.len * 0.6, 0.012); }
          pending.push(setTimeout(() => onNote && onNote(n.i, n.m), Math.max(0, (base + n.at - ac.currentTime) * 1000))); });
        loopN++;
      };
      schedule();
      const iv = setInterval(() => { if (t0 + loopN * total - ac.currentTime < 1.5) { pending.splice(0, pending.length - 200); schedule(); } }, 400);
      song = { iv, pending, stopAt: () => { clearInterval(iv); pending.forEach(clearTimeout); sg.gain.setTargetAtTime(0, ac.currentTime, 0.03); setTimeout(() => { try { sg.disconnect(); } catch (x) { /* bỏ qua */ } }, 300); } };
      return true;
    },
    songStop() { if (!song) return; song.stopAt(); song = null; },
    get songOn() { return !!song; },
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


/* ------------------------- Nhạc phim câm 8-bit "Tramp Rag" -------------------------
   Giai điệu ragtime do Claude tự sáng tác (không chép nhạc phim của Chaplin): 16 ô nhịp, 2 đoạn A–B, piano "honky-tonk"
   (2 dây lệch tiếng nhẹ) + tay trái oom-pah (bè trầm phách 1, 3 · hợp âm phách 2, 4). Lặp lại cho tới khi bấm dừng. */
const RAG = {
  eighth: 0.17,   // giây một móc đơn
  // [nốt MIDI, số móc đơn] — 0 là lặng; mỗi ô nhịp 8 móc đơn
  melody: [
    [76, 1], [79, 1], [84, 2], [81, 1], [79, 1], [76, 2], [77, 1], [76, 1], [74, 2], [71, 2], [67, 2],
    [72, 1], [76, 1], [79, 1], [84, 1], [83, 2], [81, 2], [79, 6], [0, 2],
    [81, 1], [84, 1], [88, 2], [86, 1], [84, 1], [81, 2], [79, 1], [81, 1], [79, 1], [76, 1], [74, 4],
    [76, 1], [79, 1], [77, 1], [74, 1], [72, 1], [71, 1], [74, 2], [72, 6], [0, 2],
    [77, 1], [81, 1], [84, 2], [82, 1], [81, 1], [77, 2], [79, 1], [81, 1], [79, 2], [76, 2], [72, 2],
    [74, 1], [77, 1], [81, 1], [79, 1], [77, 2], [74, 2], [76, 6], [0, 2],
    [72, 1], [76, 1], [79, 2], [81, 1], [79, 1], [76, 2], [74, 1], [77, 1], [81, 2], [79, 2], [77, 2],
    [76, 1], [79, 1], [84, 1], [83, 1], [81, 1], [79, 1], [74, 2], [72, 4], [84, 2], [0, 2]
  ],
  // hợp âm từng ô nhịp: [bè trầm (nốt gốc, nốt 5), hợp âm]
  chords: ['C', 'G7', 'C', 'C', 'F', 'C', 'G7', 'C', 'F', 'C', 'Dm', 'C', 'C', 'Dm', 'G7', 'C'],
  shapes: { C: [[36, 43], [60, 64, 67]], G7: [[43, 38], [59, 62, 65]], F: [[41, 36], [60, 65, 69]], Dm: [[38, 45], [62, 65, 69]] }
};
const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);

/* ------------------------- Gửi điểm (giống js/api.js của web) ------------------------- */
const CLASSES = ['7/1', '7/3', '7/7', '7'];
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

/* ------------------------- Nhạc phim câm: piano 8-bit tự sáng tác + video YouTube giáo viên chọn -------------------------
   Thời phim câm, rạp có người đệm đàn trực tiếp; Chaplin tự soạn nhạc nền cho hầu hết phim của mình.
   "Tramp Rag" là giai điệu mới do Claude viết theo kiểu ragtime (không chép nhạc của Chaplin).
   YT_ID: chỉ điền ID video giáo viên gửi; để trống thì không hiện phần video. */
const YT_ID = 'BNyh_Ys4vtY';   // link giáo viên gửi 15/12/2026: https://www.youtube.com/watch?v=BNyh_Ys4vtY
const YT_TITLE = 'Xem video nhạc phim Charlie Chaplin';
const PIANO = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84, 86, 88];   // phím trắng C4–E6 để vẽ phím sáng
function useRag() {
  const [on, setOn] = useState(false), [note, setNote] = useState(0);
  const start = () => { Sound.unlock(); Sound.stopVoice(); if (Sound.songStart((i, m) => setNote(m))) setOn(true); };
  const stop = () => { Sound.songStop(); setOn(false); setNote(0); };
  useEffect(() => () => Sound.songStop(), []);
  return { on, note, start, stop, toggle: () => (on ? stop() : start()) };
}
function Keys({ note, on }) {
  return <div className="flex gap-[2px] h-10 items-stretch" aria-hidden="true" data-keys>
    {PIANO.map(m => { const hit = on && (note === m || (!PIANO.includes(note) && note === m + 1)); return <span key={m} className={`flex-1 border-2 border-slate-900 rounded-b ${hit ? 'bg-yellow-300 translate-y-0.5' : 'bg-white'} transition-transform`} />; })}
  </div>;
}
function MusicBox() {
  const rag = useRag(), [vid, setVid] = useState(false);
  return (
    <div className="mt-4 bg-[#1a1208] text-white border-4 border-slate-900 shadow-[4px_4px_0_#0f172a]" data-music>
      <div className="flex items-center gap-2 px-3 py-1 border-b-4 border-slate-900 bg-amber-300 text-amber-950">
        <h3 className="font-pixel text-2xl flex-1 leading-none">🎹 NHẠC PHIM CÂM · <span lang="en">BACKGROUND MUSIC</span></h3>
      </div>
      <div className="px-3 py-2">
        <p className="text-[15px] text-slate-200 mb-2">Thời phim câm, phim không có tiếng: trong rạp có người <b className="underline decoration-yellow-300 decoration-2 underline-offset-4">đệm đàn piano</b> trực tiếp theo từng cảnh. Charlie Chaplin còn tự <b className="underline decoration-yellow-300 decoration-2 underline-offset-4">soạn nhạc nền</b> <span lang="en">(<b>composed background music</b>)</span> cho hầu hết phim của mình. Nghe thử bản <i lang="en">“Tramp Rag”</i> — nhạc ragtime 8-bit kiểu rạp phim câm do web tự sáng tác.</p>
        <Keys note={rag.note} on={rag.on} />
        <button type="button" data-rag onClick={rag.toggle} className={`mt-2 inline-flex items-center min-h-[44px] px-3 font-pixel text-xl border-4 border-slate-900 ${rag.on ? 'bg-rose-600' : 'bg-emerald-600'} text-white`}>
          {rag.on ? '⏹ DỪNG NHẠC' : '▶ NGHE “TRAMP RAG” (8-BIT)'}</button>
        {YT_ID && <div className="mt-3" data-video>
          <p className="text-[15px] text-slate-200 mb-2">🎬 Video nhạc phim Charlie Chaplin trên YouTube (thầy chọn):</p>
          <div className="relative w-full aspect-video bg-black border-2 border-slate-700">
            {vid
              ? <iframe className="absolute inset-0 w-full h-full" src={'https://www.youtube-nocookie.com/embed/' + YT_ID + '?autoplay=1&rel=0'} title={YT_TITLE || 'YouTube'} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
              : <button type="button" data-video-play onClick={() => { rag.stop(); Sound.stopVoice(); setVid(true); }} className="absolute inset-0 w-full h-full flex flex-col items-center justify-center gap-2 bg-[radial-gradient(circle,#3a2a12,#0a0805)] hover:brightness-125">
                  <span className="w-16 h-12 rounded-xl bg-red-600 flex items-center justify-center text-3xl shadow-[0_0_0_3px_#000]">▶</span>
                  <span className="font-pixel text-xl">{YT_TITLE || 'Xem video'}</span>
                </button>}
          </div>
          <a href={'https://www.youtube.com/watch?v=' + YT_ID} target="_blank" rel="noopener noreferrer" data-yt-link className="inline-flex items-center min-h-[44px] mt-2 px-3 font-pixel text-lg bg-rose-600 text-white border-4 border-slate-900">Mở trên YouTube ↗</a>
          <span className="text-xs text-slate-400 ml-2">Video không hiện? Bấm nút này để xem trên YouTube.</span>
        </div>}
      </div>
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
/* KX: khung tranh thật 640x360, toạ độ trong mã vẫn 320x180 (1/1/2027) */
const KX = 2, W = 320, H = 180;
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = hx(a), y = hx(b); return '#' + x.map((v, i) => ('0' + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2)).join(''); };
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };

function pen(g) {
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, Math.round(w * 2) / 2, Math.round(h * 2) / 2); };
  const P = (x, y, c) => R(x, y, 1, 1, c);
  const disc = (cx, cy, rx, ry, c) => { const r2 = ry * ry + 0.01; for (let y = -ry; y <= ry + 0.5; y += 0.5) { const w = Math.round(2 * rx * Math.sqrt(Math.max(0, 1 - (y - 0.25) * (y - 0.25) / r2))) / 2; R(cx - w, cy + y, w * 2 + 1, 0.5, c); } };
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
/* Chuyển động đi bộ cho ảnh nhân vật (tỉ lệ 0–1 theo ảnh): hip = đường hông; legs = [mép trái, khe giữa 2 chân, mép phải] từng nhân vật; cuts = ranh giới thân trên */
function walkSprite(g, img, rig, cx, by, maxW, maxH, t, walking) {
  const r = Math.min(maxW / img.width, maxH / img.height), W0 = img.width, H0 = img.height, w = W0 * r, h = H0 * r;
  const x0 = Math.round(cx - w / 2), y0 = Math.round(by - h), hipS = Math.round(H0 * rig.hip), hipD = hipS * r;
  const piece = (sx, sy, sw, sh, dx, dy) => g.drawImage(img, sx, sy, sw, sh, dx, dy, sw * r, sh * r);
  const go = walking && !reduceMotion;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  rig.legs.forEach(([l, m, rr], i) => {
    const a = go ? Math.sin(t / 130 + i * 1.7) * (rig.swing || 0.26) : 0, lh = H0 - hipS;
    [[l * W0, m * W0, a], [m * W0, rr * W0, -a]].forEach(([s0, s1, ang]) => {
      g.save(); g.translate(x0 + ((s0 + s1) / 2) * r, y0 + hipD); g.rotate(ang); piece(s0, hipS, s1 - s0, lh, -((s1 - s0) / 2) * r, 0); g.restore();
    });
  });
  const edges = [0, ...rig.legs.flatMap(([l, , rr]) => [l, rr]), 1];
  for (let k = 0; k < edges.length; k += 2) { const s0 = edges[k] * W0, s1 = edges[k + 1] * W0; if (s1 - s0 > 1) piece(s0, hipS, s1 - s0, H0 - hipS, x0 + s0 * r, y0 + hipD); }
  for (let i = 0; i < rig.cuts.length - 1; i++) {
    const s0 = rig.cuts[i] * W0, s1 = rig.cuts[i + 1] * W0, b = go ? Math.abs(Math.sin(t / 130 + i * 1.7)) * 1.2 : 0;
    piece(s0, 0, s1 - s0, hipS + 1, x0 + s0 * r, y0 - b);
  }
  g.imageSmoothingEnabled = false;
}

/* ========================= TRANH PIXEL BÀI 28 ========================= */
/* Hiệu ứng phim câm: nhấp nháy sáng tối, vệt xước dọc, hạt bụi, ám màu nâu sepia (amt 0..1) */
function filmFx(p, t, amt = 1) {
  const { R, P, g } = p;
  g.globalAlpha = 0.1 * amt; R(0, 0, W, H, '#704214'); g.globalAlpha = 1;
  if (reduceMotion) return;
  const k = Math.floor(t / 85);
  g.globalAlpha = 0.07 * amt * hash(k, 3); R(0, 0, W, H, '#fff8e0'); g.globalAlpha = 1;
  for (let i = 0; i < 2; i++) if (hash(k, i) > 0.55) { g.globalAlpha = 0.28 * amt; R(Math.floor(hash(k, i + 5) * W), 0, 1, H, '#fff6e0'); g.globalAlpha = 1; }
  for (let i = 0; i < 7; i++) if (hash(i, k) > 0.4) P(hash(k, i + 20) * W, hash(i + 20, k) * H, i % 2 ? '#fff6e0' : '#1a120a');
}
/* Nốt nhạc pixel ♪ */
function note(p, x, y, c = '#ffe27a') { const { R, P } = p; R(x, y, 3, 2, c); R(x + 2, y - 6, 1, 6, c); P(x + 3, y - 6, c); P(x + 4, y - 5, c); }
/* Rạp hát cổ điển: rèm nhung đỏ, khung vàng, màn chiếu, sân khấu gỗ, đèn sàn, hàng ghế khán giả */
function drawCinemaFallback(p, t) {
  const { R, disc, g } = p;
  p.sky(0, H, '#1a0e0a', '#2e1a10');
  // màn chiếu / phông sân khấu
  R(44, 28, 232, 94, '#d9ccb0'); for (let y = 30; y < 122; y += 3) R(44, y, 232, 1, '#cfc2a4');
  const fl = reduceMotion ? 0 : hash(Math.floor(t / 90), 1) * 0.08; g.globalAlpha = fl; R(44, 28, 232, 94, '#ffffff'); g.globalAlpha = 1;
  // khung vàng
  R(16, 8, 288, 8, '#c9a227'); R(16, 8, 288, 2, '#f0d060'); R(16, 15, 288, 1, '#8a6a10');
  R(12, 8, 12, 118, '#b8901e'); R(296, 8, 12, 118, '#b8901e'); R(14, 8, 2, 118, '#f0d060'); R(306, 8, 2, 118, '#8a6a10');
  // rèm nhung đỏ hai bên (buộc túm ngang hông) + diềm rèm phía trên
  for (let y = 16; y < 124; y++) {
    const tie = y < 84 ? (y - 16) / 68 : 1 - (y - 84) / 60, w = Math.round(30 + 22 * (1 - Math.min(1, Math.max(0, tie))) + (y > 84 ? (y - 84) * 0.5 : 0));
    R(24, y, w, 1, '#a82626'); R(296 - w, y, w, 1, '#a82626');
    for (let x = 2; x < w - 1; x += 5) { R(24 + x, y, 2, 1, '#7e1616'); R(296 - x - 2, y, 2, 1, '#7e1616'); R(24 + x + 2, y, 1, 1, '#c83a3a'); R(296 - x - 3, y, 1, 1, '#c83a3a'); }
  }
  R(46, 82, 10, 4, '#e8c040'); R(264, 82, 10, 4, '#e8c040');   // dây vàng buộc rèm
  R(24, 16, 272, 12, '#9a2020'); for (let x = 24; x < 296; x += 12) { disc(x + 6, 28, 6, 3, '#9a2020'); R(x + 5, 30, 2, 2, '#e8c040'); }
  // sân khấu gỗ + đèn sàn
  R(0, 122, W, 58, '#6a4422'); for (let y = 126; y < 180; y += 6) R(0, y, W, 1, '#5a3818'); R(0, 122, W, 3, '#3a2410');
  for (let x = 30; x < W; x += 26) { disc(x, 125, 3, 1, '#ffe8a0'); g.globalAlpha = 0.18; disc(x, 118, 8, 6, '#fff0b0'); g.globalAlpha = 1; }
  // ánh đèn rọi
  g.globalAlpha = 0.06; for (let y = 0; y < 150; y += 1) { const w = 10 + y * 0.42; R(160 - w, y, w * 2, 1, '#fff6d0'); } g.globalAlpha = 1;
  g.globalAlpha = 0.22; disc(160, 160, 64, 12, '#fff6d0'); g.globalAlpha = 1;
  // đầu khán giả hàng ghế đầu
  for (let x = 6; x < W; x += 15) { disc(x, 178, 6, 7, '#120a08'); disc(x, 172, 4, 4, '#120a08'); }
}
function cinema(p, t, imgs) { if (imgs.silentCinemaBg) cover(p.g, imgs.silentCinemaBg, 0, 0, W, H); else drawCinemaFallback(p, t); }

/* Gã lang thang kiểu phim câm (nét chung: mũ quả dưa, gậy, áo chật, quần rộng, giày to) — không phải chân dung thật */
function drawTrampFallback(p, cx, by, t, walking, dir = 1) {
  const { R, P, disc, line, g } = p;
  const go = walking && !reduceMotion, ph = t / 150, up = go ? Math.round(Math.abs(Math.sin(ph))) : 0;
  g.save(); g.translate(cx, 0); g.scale(dir, 1); g.translate(-cx, 0);
  // giày to chĩa ra hai bên (dáng đi "chân vịt")
  const l1 = go && Math.sin(ph) > 0 ? 1 : 0, l2 = go && Math.sin(ph) <= 0 ? 1 : 0;
  R(cx - 13, by - 3 - l1, 10, 3, '#111'); R(cx - 13, by - 3 - l1, 10, 1, '#444');
  R(cx + 3, by - 3 - l2, 10, 3, '#111'); R(cx + 3, by - 3 - l2, 10, 1, '#444');
  const y0 = by - up;
  // quần rộng
  R(cx - 7, y0 - 19, 14, 16, '#3a3a42'); R(cx - 8, y0 - 9, 16, 6, '#3a3a42'); R(cx - 1, y0 - 18, 1, 15, '#26262c'); R(cx - 6, y0 - 12, 1, 6, '#4a4a54'); R(cx + 4, y0 - 14, 1, 8, '#4a4a54');
  // áo khoác chật + gi-lê + cổ áo trắng
  R(cx - 6, y0 - 31, 12, 13, '#1a1a1e'); R(cx - 2, y0 - 30, 4, 9, '#2e2e34'); R(cx - 2, y0 - 31, 4, 2, '#eeeeee'); P(cx, y0 - 29, '#1a1a1e');
  // tay trái buông, tay phải cầm gậy
  R(cx - 8, y0 - 30, 2, 10, '#1a1a1e'); R(cx - 8, y0 - 20, 2, 2, '#f0dcc8');
  R(cx + 6, y0 - 30, 2, 9, '#1a1a1e'); R(cx + 6, y0 - 21, 2, 2, '#f0dcc8');
  const sw = go ? Math.sin(ph * 2) * 4 : 0;
  line(cx + 7, y0 - 20, cx + 10 + sw, by, '#6a4422'); P(cx + 6, y0 - 22, '#6a4422'); P(cx + 5, y0 - 21, '#6a4422'); P(cx + 5, y0 - 20, '#6a4422');
  // đầu, tóc đen hai bên, mắt
  disc(cx, y0 - 37, 5, 5, '#f0dcc8'); R(cx - 5, y0 - 39, 2, 4, '#222'); R(cx + 4, y0 - 39, 2, 4, '#222');
  P(cx - 2, y0 - 38, '#222'); P(cx + 2, y0 - 38, '#222');
  // mũ quả dưa
  disc(cx, y0 - 43, 5, 3, '#111'); R(cx - 7, y0 - 41, 14, 1, '#111'); P(cx - 2, y0 - 45, '#555');
  g.restore();
}
const TRAMP_RIG = { hip: 0.62, legs: [[0, 0.5, 1]], cuts: [0, 1], swing: 0.3 };
function tramp(p, imgs, cx, by, t, walking, dir = 1, maxH = 60) {
  const im = imgs.trampSprite;
  if (im && im.src === IMG_TRAMP) {   // ảnh Gemini mặc định: chân bước + thân nhún; gậy đi theo chân phải
    const g = p.g; g.save(); g.translate(cx, 0); g.scale(dir, 1); g.translate(-cx, 0);
    walkSprite(g, im, TRAMP_RIG, cx, by, maxH * 0.8, maxH, t, walking); g.restore();
  } else if (im) {
    const g = p.g, b = walking && !reduceMotion ? Math.round(Math.abs(Math.sin(t / 150))) : 0, rock = walking && !reduceMotion ? Math.sin(t / 150) * 0.06 : 0;
    g.save(); g.translate(cx, by); g.rotate(rock); g.scale(dir, 1); contain(g, im, 0, -b, maxH * 0.8, maxH); g.restore();
  } else drawTrampFallback(p, cx, by, t, walking, dir);
}

/* Phim trường thập niên 1910: mái kính lấy sáng, phông vẽ phố, đèn lớn, ghế đạo diễn, máy quay quay tay */
function drawStudioFallback(p, t, ang) {
  const { R, P, disc, line, g } = p;
  p.sky(0, 42, '#cfe4ea', '#f2f0dc');
  for (let x = 0; x < W; x += 20) R(x, 0, 2, 42, '#5a5a50'); [12, 26, 40].forEach(y => R(0, y, W, 2, '#5a5a50'));
  R(0, 42, W, 86, '#8a6a4a'); for (let x = 0; x < W; x += 9) R(x, 42, 1, 86, '#7a5a3a');
  // phông vẽ phố cũ
  R(58, 48, 176, 78, '#3a2a18'); R(61, 51, 170, 72, '#dccca8');
  [[66, 70, 26], [96, 60, 30], [130, 74, 22], [156, 64, 28], [188, 72, 38]].forEach(([x, y, w], i) => { R(x, y, w, 123 - y, i % 2 ? '#bfae88' : '#cbbb96'); for (let yy = y + 6; yy < 116; yy += 10) for (let xx = x + 4; xx < x + w - 4; xx += 8) R(xx, yy, 4, 5, '#8a7a5a'); });
  R(61, 112, 170, 11, '#a89a7a'); R(176, 84, 2, 28, '#4a4030'); disc(177, 82, 3, 3, '#4a4030');
  // đèn lớn trên chân
  [[30, 1], [214, -1]].forEach(([x]) => { line(x, 60, x, 150, '#2a2a2a'); line(x, 150, x - 8, 160, '#2a2a2a'); line(x, 150, x + 8, 160, '#2a2a2a'); R(x - 9, 50, 18, 14, '#3a3a3a'); R(x - 7, 52, 14, 10, '#fff6c0'); g.globalAlpha = 0.15; disc(x, 70, 30, 24, '#fff6c0'); g.globalAlpha = 1; });
  // sàn gỗ
  R(0, 128, W, 52, '#7a5a3a'); for (let y = 132; y < H; y += 6) R(0, y, W, 1, '#6a4a2e'); R(0, 128, W, 2, '#4a3220');
  // ghế đạo diễn
  R(18, 150, 2, 20, '#5a3a1e'); R(36, 150, 2, 20, '#5a3a1e'); R(16, 156, 24, 4, '#c8a060'); R(16, 142, 24, 6, '#c8a060'); line(18, 170, 38, 158, '#5a3a1e'); line(38, 170, 18, 158, '#5a3a1e');
  // máy quay quay tay trên chân máy
  const cx = 262;
  line(cx, 142, cx - 14, 176, '#4a3220'); line(cx, 142, cx + 14, 176, '#4a3220'); line(cx, 142, cx, 176, '#4a3220');
  R(cx - 14, 122, 28, 20, '#5a3a1e'); R(cx - 14, 122, 28, 2, '#c9a227'); R(cx - 14, 140, 28, 2, '#c9a227'); R(cx - 20, 128, 6, 8, '#1a1a1a'); R(cx - 22, 129, 2, 6, '#3a3a3a');
  [cx - 7, cx + 7].forEach((x, i) => { disc(x, 114, 7, 7, '#2a2a2a'); disc(x, 114, 2, 2, '#888'); for (let k = 0; k < 3; k++) { const a = ang * (i ? 1 : -1) + k * 2.09; line(x, 114, x + Math.cos(a) * 6, 114 + Math.sin(a) * 6, '#777'); } });
  line(cx + 14, 132, cx + 14 + Math.cos(ang) * 6, 132 + Math.sin(ang) * 6, '#c9a227'); disc(cx + 14 + Math.cos(ang) * 6, 132 + Math.sin(ang) * 6, 1, 1, '#f0d060');
  P(cx + 10, 126, '#ff4040');
}
function studio(p, t, imgs, ang) { if (imgs.hollywoodSetBg) cover(p.g, imgs.hollywoodSetBg, 0, 0, W, H); else drawStudioFallback(p, t, ang); }

/* Cúp vàng + cuộn phim (vẽ kiểu chung, không phải tượng Oscar thật) */
function drawTrophyFallback(p, cx, by, t) {
  const { R, P, disc, g } = p;
  g.globalAlpha = 0.18; disc(cx, by - 40, 34, 34, '#fff0a0'); g.globalAlpha = 1;
  R(cx - 13, by - 9, 26, 9, '#1a1a1a'); R(cx - 13, by - 9, 26, 1, '#444'); R(cx - 7, by - 6, 14, 3, '#c9a227');
  R(cx - 3, by - 26, 6, 17, '#d4a82a'); R(cx - 3, by - 26, 2, 17, '#f0d060'); R(cx - 6, by - 12, 12, 3, '#c9a227');
  for (let k = 0; k < 14; k++) { const w = Math.round(13 - k * 0.55); R(cx - w, by - 40 + k, w * 2, 1, k < 2 ? '#f0d060' : '#e0b030'); R(cx - w, by - 40 + k, 2, 1, '#fff3a0'); }
  R(cx - 17, by - 38, 4, 2, '#e0b030'); R(cx - 17, by - 36, 2, 6, '#e0b030'); R(cx + 13, by - 38, 4, 2, '#e0b030'); R(cx + 15, by - 36, 2, 6, '#e0b030');
  // ngôi sao trên đỉnh
  R(cx - 1, by - 50, 2, 8, '#fff3a0'); R(cx - 4, by - 47, 8, 2, '#fff3a0'); R(cx - 3, by - 45, 2, 2, '#fff3a0'); R(cx + 1, by - 45, 2, 2, '#fff3a0');
  if (!reduceMotion) { const k = (t / 400) % 1, sx = cx - 10 + k * 20; P(sx, by - 34, '#ffffff'); P(sx - 1, by - 33, '#ffffff'); }
}
function drawReel(p, cx, cy, r, t) {
  const { R, disc, line } = p, a = reduceMotion ? 0 : t / 700;
  disc(cx, cy, r, r, '#3a3a3a'); disc(cx, cy, r - 2, r - 2, '#555');
  for (let k = 0; k < 5; k++) { const b = a + k * 1.2566; disc(cx + Math.cos(b) * r * 0.55, cy + Math.sin(b) * r * 0.55, r * 0.2, r * 0.2, '#1a1a1a'); }
  disc(cx, cy, 2, 2, '#c9a227');
  R(cx + r - 2, cy + 2, 30, 8, '#2a2a2a'); for (let x = cx + r; x < cx + r + 28; x += 4) { R(x, cy + 3, 2, 1, '#ddd'); R(x, cy + 8, 2, 1, '#ddd'); }
  line(cx + r + 28, cy + 2, cx + r + 34, cy + 12, '#2a2a2a');
}
function trophy(p, imgs, cx, by, t) { if (imgs.oscarAwardSprite) contain(p.g, imgs.oscarAwardSprite, cx, by, 90, 80); else { drawReel(p, cx - 50, by - 16, 16, t); drawTrophyFallback(p, cx + 14, by, t); } }

/* Dòng thời gian trên cuộn phim: 3 khung (khoá / đã mở) */
const FRAMES = [{ x: 18 }, { x: 118 }, { x: 218 }];
/* Khung phim có tranh nền vẽ sẵn: 1889 Luân Đôn, 1908–1910 sang Mỹ, 1914 lên màn ảnh */
function drawFrameImg(p, i, t, imgs) {
  const { R, P, disc, line, g } = p, x = FRAMES[i].x, y = 56, m = reduceMotion ? 0 : 1;
  g.save(); g.beginPath(); g.rect(x, y, 84, 62); g.clip(); cover(g, KHUNG[i], x, y, 84, 62);
  if (i === 0) {   // em bé nhảy guốc gỗ trên sân khấu nhỏ
    const b = m * Math.floor(t / 160) % 2, cx = x + 30, by = y + 50.5, q = (a, c, w, h, k) => R(cx + a, by + c, w, h, k);
    g.globalAlpha = 0.4; disc(cx, by, 6, 1.5, '#1a0c04'); g.globalAlpha = 1;
    q(-2.5, -7, 2, 5.5 - b, '#2e2a38'); q(0.5, -7, 2, 5.5 - (1 - b), '#2e2a38');                     // chân
    q(-4, -1.5 - b, 4, 1.5, '#c98a44'); q(0.5, -1.5 - (1 - b), 4, 1.5, '#c98a44');                   // guốc gỗ
    q(-3, -14, 6, 7.5, '#3f5f96'); q(-3, -14, 2, 7.5, '#567bb8'); q(-1, -14, 2, 3, '#f3ead8');       // áo
    q(-5, -13.5 - b * 2, 2, 1.5, '#3f5f96'); q(-6.5, -15.5 - b, 1.5, 3, '#efc9a4'); q(3, -13.5 - (1 - b) * 2, 2, 1.5, '#3f5f96'); q(5, -15.5 - (1 - b), 1.5, 3, '#efc9a4');   // tay vung
    q(-2.5, -19, 5, 5, '#f4d3b0'); q(-3, -20.5, 6, 2, '#5f4228'); q(-3.5, -19, 7, 1, '#4a321c'); q(-1.5, -17.2, 1, 1, '#2a1a10'); q(0.8, -17.2, 1, 1, '#2a1a10'); q(-0.8, -15.6, 2, 0.5, '#a8543a');
    if (b) { P(cx - 7, by - 2, '#fff2c4'); P(cx + 6, by - 3, '#fff2c4'); }
  } else if (i === 1) {   // mặt nạ hài – bi của đoàn kịch câm
    const mask = (cx, cy, k, vui) => { disc(cx, cy, 6.5, 7.5, '#3a200c'); disc(cx, cy, 5.5, 6.5, k); R(cx - 3, cy - 2.5, 1.5, 1.5, '#2a160a'); R(cx + 2, cy - 2.5, 1.5, 1.5, '#2a160a'); const u = vui ? 1.5 : -1.5; line(cx - 3, cy + 3 - u / 2, cx, cy + 3 + u, '#2a160a'); line(cx, cy + 3 + u, cx + 3, cy + 3 - u / 2, '#2a160a'); };
    mask(x + 64, y + 13, '#f4e6b8', true); mask(x + 74, y + 17, '#cdbb92', false);
    if (m) for (let k = 0; k < 6; k++) { const a = Math.sin(t / 300 + k * 2); if (a > 0.2) { g.globalAlpha = a * 0.8; R(x + 6 + k * 14, y + 50 + (k % 3) * 4, 3, 0.5, '#ffe2a8'); } } g.globalAlpha = 1;
  } else {   // bóng nhân vật hề trên màn chiếu, chùm sáng nhấp nháy
    if (imgs.trampSprite) { g.globalAlpha = 0.92; contain(g, imgs.trampSprite, x + 36.5 + m * Math.sin(t / 260) * 1.5, y + 37.5, 26, 21); g.globalAlpha = 1; } else drawTrampFallback(p, x + 36, y + 38, t, true, 1);
    g.globalAlpha = m * hash(Math.floor(t / 90), 7) * 0.22; R(x + 14, y + 15, 45, 23, '#2a1a08'); g.globalAlpha = 1;
  }
  g.restore();
}
function drawFrameArt(p, i, t, imgs) {
  if (KHUNG[i]) return drawFrameImg(p, i, t, imgs);
  const { R, P, disc, line, g } = p, x = FRAMES[i].x, y = 56;
  g.save(); g.beginPath(); g.rect(x, y, 84, 62); g.clip();
  if (i === 0) {   // Luân Đôn 1889: tháp đồng hồ + em bé nhảy guốc gỗ trên sân khấu nhỏ
    p.R(x, y, 84, 62, '#e8d8b0'); R(x, y + 44, 84, 18, '#8a6a3a'); for (let k = 0; k < 84; k += 6) R(x + k, y + 46, 1, 16, '#7a5a2a');
    R(x + 8, y + 8, 12, 36, '#6a5a40'); R(x + 6, y + 4, 16, 5, '#5a4a30'); R(x + 12, y - 2, 4, 6, '#5a4a30'); disc(x + 14, y + 16, 4, 4, '#f4ecd0'); P(x + 14, y + 14, '#222'); P(x + 15, y + 16, '#222');
    R(x + 24, y + 22, 10, 22, '#7a6a50'); R(x + 36, y + 28, 12, 16, '#8a7a5a');
    const tap = reduceMotion ? 0 : Math.floor(t / 160) % 2, cx = x + 60, by = y + 46;
    R(cx - 3, by - 16, 6, 8, '#4a6a9a'); disc(cx, by - 19, 3, 3, '#f0dcc8'); R(cx - 3, by - 23, 6, 2, '#5a3a1e');
    R(cx - 3, by - 8, 2, 6 - tap, '#3a3a42'); R(cx + 1, by - 8, 2, 6 - (1 - tap), '#3a3a42');
    R(cx - 5, by - 2 - tap, 4, 2, '#a86a2a'); R(cx + 1, by - 2 - (1 - tap), 4, 2, '#a86a2a');
    if (tap) { P(cx - 7, by - 3, '#fff'); P(cx + 7, by - 4, '#fff'); }
  } else if (i === 1) {   // 1908 đoàn kịch câm (mặt nạ hài – bi) → 1910 tàu thuỷ sang Mỹ
    R(x, y, 84, 40, '#d8e4e8'); R(x, y + 40, 84, 22, '#4a7a9a');
    for (let k = 0; k < 84; k += 10) { const o = reduceMotion ? 0 : Math.round(Math.sin(t / 400 + k) * 2); R(x + k + o, y + 46 + (k % 20 ? 6 : 0), 6, 1, '#8ab8d0'); }
    disc(x + 14, y + 16, 8, 9, '#f4ecd0'); P(x + 11, y + 13, '#222'); P(x + 17, y + 13, '#222'); line(x + 10, y + 19, x + 14, y + 21, '#222'); line(x + 14, y + 21, x + 18, y + 19, '#222');
    disc(x + 26, y + 22, 7, 8, '#c8b890'); P(x + 23, y + 19, '#222'); P(x + 29, y + 19, '#222'); line(x + 22, y + 27, x + 26, y + 25, '#222'); line(x + 26, y + 25, x + 30, y + 27, '#222');
    const sx = x + 44 + (reduceMotion ? 0 : (t / 120) % 10);
    R(sx, y + 34, 30, 7, '#2a2a2a'); R(sx + 2, y + 41, 26, 2, '#8a1a1a'); R(sx + 6, y + 28, 18, 6, '#f0ece0'); R(sx + 12, y + 18, 4, 10, '#b02a2a'); R(sx + 12, y + 18, 4, 2, '#222');
    if (!reduceMotion) for (let k = 0; k < 3; k++) disc(sx + 14 - k * 5, y + 14 - k * 3, 2 + k, 2, '#b8b8b8');
  } else {   // 1914: lần đầu lên màn ảnh — màn chiếu + chùm sáng máy chiếu
    R(x, y, 84, 62, '#1a120c'); R(x + 6, y + 6, 54, 40, '#e8e0c8');
    const f = reduceMotion ? 0 : hash(Math.floor(t / 90), 7) * 0.15; g.globalAlpha = f; R(x + 6, y + 6, 54, 40, '#000'); g.globalAlpha = 1;
    drawTrampFallback(p, x + 33, y + 44, t, true, 1);
    g.globalAlpha = 0.18; for (let k = 0; k < 30; k++) R(x + 54 + k, y + 22 - k * 0.5, 1, 6 + k, '#fff6d0'); g.globalAlpha = 1;
    R(x + 74, y + 30, 10, 8, '#3a3a3a'); disc(x + 76, y + 27, 3, 3, '#2a2a2a'); disc(x + 82, y + 27, 3, 3, '#2a2a2a');
  }
  g.restore();
}
function drawTimeline(p, t, imgs, open, shake) {
  const { R, P, g } = p;
  cinema(p, t, imgs); g.fillStyle = 'rgba(12,8,4,.62)'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(shake, 0);
  R(0, 44, W, 86, '#0e0b08'); const off = reduceMotion ? 0 : Math.floor(t / 60) % 10;
  for (let x = -10 + off; x < W; x += 10) { R(x, 47, 5, 4, '#d8ccb0'); R(x, 123, 5, 4, '#d8ccb0'); }
  FRAMES.forEach(({ x }, i) => {
    if (i < open) drawFrameArt(p, i, t, imgs);
    else {
      R(x, 56, 84, 62, '#2a221a'); for (let k = 0; k < 62; k += 4) R(x, 56 + k, 84, 1, '#241c14');
      R(x + 36, 84, 12, 10, '#c9a227'); R(x + 38, 77, 2, 7, '#c9a227'); R(x + 44, 77, 2, 7, '#c9a227'); R(x + 38, 76, 8, 2, '#c9a227'); P(x + 42, 88, '#2a221a'); P(x + 42, 89, '#2a221a');
    }
    R(x - 1, 55, 86, 1, '#000'); R(x - 1, 118, 86, 1, '#000');
  });
  g.restore();
  filmFx(p, t, 0.6);
}

/* ========================= PHẦN 1: INTRO ========================= */
const SUBS = {
  s1: { who: 'Charlie Chaplin', v: 'v1', en: 'Charlie Chaplin was an [English] [actor], [director], [producer], and [composer]. He is known as the greatest [comic artist] of the screen and one of the most important figures in [motion-picture] history.',
    vi: 'Charlie Chaplin là [diễn viên], [đạo diễn], [nhà sản xuất] và [nhà soạn nhạc] người [Anh]. Ông được biết đến là [nghệ sĩ hài] vĩ đại nhất màn ảnh và là một trong những nhân vật quan trọng nhất của lịch sử [điện ảnh].' },
  ask: { who: 'Dòng thời gian', v: 'n1', en: "Unlock Chaplin's [early career] in the [right order]!", vi: 'Mở khoá [những năm đầu sự nghiệp] của Chaplin theo [đúng thứ tự]!' },
  nope: { who: 'Gợi ý', v: 'n2', en: '[Wrong order]! Follow the timeline from the beginning.', vi: '[Sai thứ tự] rồi! Đi theo dòng thời gian từ đầu nhé.' },
  m1: { who: 'London · 1889', v: 'v2', en: 'Chaplin was born in [London] in [1889]. He learned to perform [onstage] and became a [professional entertainer] at [eight] as a [clog dancer].',
    vi: 'Chaplin sinh ra ở [Luân Đôn] năm [1889]. Ông học biểu diễn [trên sân khấu] và trở thành [nghệ sĩ biểu diễn chuyên nghiệp] lúc [8 tuổi] với vai [vũ công nhảy guốc gỗ].' },
  m2: { who: '1908 → 1910 · USA', v: 'v3', en: 'In [1908] he joined the Fred Karno [Pantomime] Troupe and quickly became [well-known]. In [1910] he began to perform [pantomime] in the [United States].',
    vi: 'Năm [1908] ông gia nhập Đoàn [kịch câm] Fred Karno và nhanh chóng [nổi tiếng]. Năm [1910] ông bắt đầu diễn [kịch câm] ở [Mỹ].' },
  m3: { who: '1914 · On screen', v: 'v4', en: 'He first appeared [on screen] in [1914].', vi: 'Ông lần đầu xuất hiện [trên màn ảnh] năm [1914].' },
  hold: { who: 'Phim trường', v: 'n3', en: 'Hold the button to [crank the camera]!', vi: 'Nhấn giữ nút để [quay máy quay phim]!' },
  s5: { who: 'The Tramp · Gã lang thang', v: 'v5', en: 'He created his [world-famous character], [the Tramp], and he played this [classic role] in more than [70 films] during his career. He also composed [background music] for most of his films.',
    vi: 'Ông tạo ra [nhân vật nổi tiếng thế giới] là [Gã lang thang] (the Tramp) và đóng [vai kinh điển] này trong hơn [70 bộ phim] suốt sự nghiệp. Ông cũng soạn [nhạc nền] cho hầu hết các phim của mình.' },
  s6: { who: '1972 · 1977', v: 'v6', en: 'In [1972] Chaplin received an [Honorary Academy Award] for "making motion pictures the art form of this century". Chaplin died in [1977] at his home in [Switzerland].',
    vi: 'Năm [1972] Chaplin nhận [Giải Oscar danh dự] vì "đã đưa điện ảnh thành loại hình nghệ thuật của thế kỷ này". Ông qua đời năm [1977] tại nhà riêng ở [Thụy Sĩ].' }
};
const MILESTONES = [
  { k: 'm1', label: '1. Age 8: Clog dancer (London, b. 1889)', tag: '1889 · London', sfx: 'clog' },
  { k: 'm2', label: '2. 1908 & 1910: Pantomime Troupe → USA', tag: '1908 → 1910', sfx: 'horn' },
  { k: 'm3', label: '3. 1914: First appeared on screen!', tag: '1914 · 🎬', sfx: 'projector' }
];
const SHOW_ORDER = [1, 2, 0];   // nút hiện xáo trộn để học sinh phải đọc số / năm
const SUMMARY = [
  { icon: '🎭', en: 'Actor · Director · Producer · Composer', vi: 'diễn viên, đạo diễn, nhà sản xuất, nhà soạn nhạc' },
  { icon: '👞', en: 'London 1889 · clog dancer at 8', vi: 'sinh ở Luân Đôn, 8 tuổi nhảy guốc gỗ chuyên nghiệp' },
  { icon: '🎩', en: 'The Tramp · more than 70 films', vi: 'Gã lang thang, tự soạn nhạc nền cho phim' },
  { icon: '🏆', en: '1972 Honorary Academy Award', vi: 'Oscar danh dự; mất năm 1977 ở Thụy Sĩ' }
];
const plainText = s => s.replace(/[[\]]/g, '');

function Intro({ onLesson, imgs }) {
  const cvRef = useRef(null), holdRef = useRef(null);
  const G = useRef({ scene: 'title', shake: 0, crank: 0, holding: false, ang: 0, fade: 0, next: null, open: 0 });
  const imgsRef = useRef(imgs);
  useEffect(() => { imgsRef.current = imgs; }, [imgs]);
  const [scene, setScene] = useState('title');
  const [sub, setSub] = useState(SUBS.s1);
  const [open, setOpen] = useState(0);
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState(-1);
  const [lineDone, setLineDone] = useState(false);
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);

  const started = useRef(false); // trình duyệt chặn tiếng trước lần chạm đầu → chỉ đọc sau khi bấm
  const timers = useRef([]);
  const later = (ms, fn) => { timers.current.push(setTimeout(fn, ms)); };
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const say = useCallback(s => { if (Nghe.cho(() => say(s))) return; Nghe.moi(started, () => say(s)); setSub(s); if (started.current && s.v) Sound.voice(s.v, plainText(s.en)); }, []);
  const chain = (list, fin) => Nghe.chain(list, say, fin, id => timers.current.push(id), started, () => { clearLater(); chain(list, fin); });   // câu trước đọc hết mới sang câu sau
  const rag = useRag();
  const [mv, setMv] = useState(false);   // khung xem video YouTube ở cảnh cuối
  const go = useCallback(name => { if (Nghe.cho(() => go(name))) return; Nghe.nghi(450); clearLater(); rag.stop(); setMv(false); Sound.play('swoosh'); const g = G.current; if (reduceMotion) { g.scene = name; setScene(name); return; } g.next = name; g.fade = 0.0001; }, []);

  useEffect(() => {
    const g = G.current;
    clearLater();
    if (scene === 'title') chain([SUBS.s1]);
    if (scene === 'timeline') { g.open = 0; setOpen(0); setBusy(false); setWrong(-1); setLineDone(false); chain([SUBS.ask]); }
    if (scene === 'crank') { g.crank = 0; g.holding = false; setPct(0); setDone(false); chain([SUBS.hold]); }
    if (scene === 'finish') { chain([SUBS.s6]); saveProgress({ story: 1 }); }
  }, [scene, say]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearLater(); Sound.stopVoice(); }, []);

  useEffect(() => {
    const cv = cvRef.current, ctx = cv.getContext('2d'); ctx.setTransform(KX, 0, 0, KX, 0, 0); ctx.imageSmoothingEnabled = false;
    const p = pen(ctx); let raf, last = 0, lastPct = 0, rag = 0, clack = 0;
    const frame = now => {
      const g = G.current, dt = last ? Math.min(100, now - last) : 16; last = now;
      const I = imgsRef.current;
      ctx.imageSmoothingEnabled = false;
      if (g.scene === 'crank' && g.holding && g.crank < 1) {
        g.crank = Math.min(1, g.crank + dt / 6000); g.ang += dt / 70;
        if (holdRef.current) holdRef.current.style.setProperty('--p', g.crank);
        const pc = Math.floor(g.crank * 100); if (pc !== lastPct) { lastPct = pc; setPct(pc); }
        rag -= dt; if (rag < 0) { rag = 1900; Sound.play('rag'); }
        clack -= dt; if (clack < 0) { clack = 640; Sound.play('projector'); }
        if (g.crank >= 1) { g.holding = false; Sound.play('clapper'); later(400, () => Sound.play('done')); clearLater(); setDone(true); chain([SUBS.s5]); }
      } else { rag = 0; clack = 0; }
      if (g.scene === 'title') {
        cinema(p, now, I);
        const s = reduceMotion ? 0 : now / 3200, x = 160 + Math.sin(s) * (I.silentCinemaBg ? 80 : 96), dir = Math.cos(s) >= 0 ? 1 : -1;
        tramp(p, I, x, I.silentCinemaBg ? 144 : 166, now, true, dir, I.silentCinemaBg ? 66 : 70);
        filmFx(p, now, 1);
      } else if (g.scene === 'timeline') {
        const sh = g.shake && now - g.shake < 400 && !reduceMotion ? Math.round(Math.sin((now - g.shake) / 30) * 3) : 0;
        drawTimeline(p, now, I, g.open, sh);
      } else if (g.scene === 'crank') {
        studio(p, now, I, g.ang);
        const on = g.holding || g.crank >= 1;
        tramp(p, I, I.hollywoodSetBg ? 150 : 128, I.hollywoodSetBg ? 160 : 170, now, on && g.crank < 1, 1, 72);
        if (on && !reduceMotion) for (let i = 0; i < 6; i++) { const k = ((now / 1800) + i / 6) % 1; note(p, 108 + i * 16 + Math.sin(now / 300 + i) * 6, 120 - k * 100, i % 2 ? '#ffe27a' : '#fff6e0'); }
        filmFx(p, now, g.holding ? 0.9 : 0.5);
      } else if (g.scene === 'finish') {
        cinema(p, now, I); ctx.fillStyle = 'rgba(10,6,2,.5)'; ctx.fillRect(0, 0, W, H);
        trophy(p, I, 236, I.oscarAwardSprite ? 166 : 172, now);
        tramp(p, I, 84, I.silentCinemaBg ? 150 : 172, now, false, 1, 64);
        if (!reduceMotion) for (let i = 0; i < 4; i++) { const k = ((now / 2400) + i / 4) % 1; note(p, 120 + i * 30, 160 - k * 60, '#ffe27a'); }
        filmFx(p, now, 0.7);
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
  const action = () => { touch(); Sound.play('clapper'); later(150, () => Sound.play('rag')); go('timeline'); };
  const unlock = i => {
    touch(); if (busy) return;
    const g = G.current;
    if (i !== g.open) { clearLater(); g.shake = performance.now(); setWrong(i); Sound.play('wrong'); say(SUBS.nope); return; }
    clearLater(); setWrong(-1); setBusy(true);
    g.open = i + 1; setOpen(i + 1); Sound.play('unlock'); later(350, () => Sound.play(MILESTONES[i].sfx));
    chain([SUBS[MILESTONES[i].k]], () => { setBusy(false); if (i === 2) setLineDone(true); });
  };
  const holdDown = e => {
    const g = G.current; if (g.crank >= 1) return; e.preventDefault();
    touch(); g.holding = true; Sound.play('projector');
    if (e.pointerId != null && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
  };
  const holdUp = () => { G.current.holding = false; };
  const click = fn => () => { touch(); Sound.play('click'); fn(); };
  const films = Math.min(70, Math.round(pct * 0.7));

  const btn = 'font-pixel text-2xl tracking-wide min-h-[48px] px-5 py-1 select-none active:translate-y-0.5 transition-transform';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const plain = `${btn} bg-indigo-900 text-white shadow-[inset_-3px_-3px_0_#17142b,inset_3px_3px_0_#4a4580,0_0_0_3px_#000,0_0_0_5px_#fff]`;
  const tag = 'absolute font-pixel text-yellow-200 bg-black/60 px-2 pointer-events-none whitespace-nowrap';
  const okTag = 'absolute font-pixel text-amber-950 bg-yellow-300 border-4 border-black px-2 pointer-events-none shadow-[4px_4px_0_#000] leading-tight';

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        <canvas ref={cvRef} width={W * KX} height={H * KX} data-scene={scene} className="w-full h-full block pixelated" role="img" aria-label="Màn chơi pixel: cuộc đời Charlie Chaplin, huyền thoại phim câm" />
        {scene === 'title' && <div className="absolute inset-x-[14%] top-[5%] bg-black/70 border-4 border-yellow-300 px-2 py-1 text-center pointer-events-none font-pixel leading-none">
          <p className="text-yellow-300 drop-shadow-[2px_2px_0_#000]" style={{ fontSize: 'min(5.4vw, 40px)' }}>CHARLIE CHAPLIN</p>
          <p className="text-white mt-1" style={{ fontSize: 'min(3.4vw, 25px)' }}>SILENT CINEMA LEGEND</p>
          <p className="text-yellow-100 mt-1" style={{ fontSize: 'min(2.5vw, 18px)' }}>🎭 Actor · 🎬 Director · 💼 Producer · 🎼 Composer</p>
        </div>}
        {scene === 'timeline' && <p className={`${tag} left-[2%] top-[3%]`} style={{ fontSize: 'min(3vw, 20px)' }}>🎞️ CAREER TIMELINE · {open}/3</p>}
        {scene === 'timeline' && MILESTONES.map((m, i) => i < open && <p key={m.k} className={`${okTag} top-[72%] -translate-x-1/2 whitespace-nowrap`} data-year={i} style={{ left: `${((FRAMES[i].x + 42) / W) * 100}%`, fontSize: 'min(2.4vw, 17px)' }}>{m.tag}</p>)}
        {scene === 'crank' && <p className={`${tag} left-[2%] top-[3%]`} data-films style={{ fontSize: 'min(3vw, 20px)' }}>🎞️ FILMS: {done ? '>70' : films} · {pct}%</p>}
        {scene === 'crank' && done && <div className={`${okTag} inset-x-[6%] top-[4%] text-center`} data-tramp style={{ fontSize: 'min(2.8vw, 20px)' }}>
          <p>🎩 &gt;70 FILMS — THE TRAMP</p><p>🎼 Composed background music for most of his films</p></div>}
        {scene === 'finish' && mv && <div className="absolute inset-0 bg-black z-10" data-mv>
          <iframe className="absolute inset-0 w-full h-full" src={'https://www.youtube-nocookie.com/embed/' + YT_ID + '?autoplay=1&rel=0'} title={YT_TITLE} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        </div>}
        {scene === 'finish' && rag.on && <div className="absolute inset-x-[4%] bottom-[3%] bg-black/70 border-2 border-yellow-300 p-1 pointer-events-none" data-rag-keys><Keys note={rag.note} on={rag.on} /><p className="font-pixel text-yellow-200 text-center leading-none mt-1" style={{ fontSize: 'min(2.4vw, 17px)' }} lang="en">🎹 “Tramp Rag” — silent-film piano (8-bit)</p></div>}
        {scene === 'finish' && (
          <div className="absolute inset-x-[4%] top-[4%] bg-[#fff8e8] border-4 border-[#5a3a1e] shadow-[4px_4px_0_#000] px-3 py-1 pointer-events-none font-pixel" data-board>
            <div className="flex flex-wrap justify-center gap-x-4 text-amber-950" style={{ fontSize: 'min(3.1vw, 23px)' }}>
              <span className="bg-yellow-300 px-1">🏆 1972: Honorary Academy Award</span><span className="bg-amber-200 px-1">📅 1889 (London) – 1977 (Switzerland)</span>
            </div>
            <ul className="grid grid-cols-2 gap-x-[4%] gap-y-1 mt-1" style={{ fontSize: 'min(2.4vw, 17px)' }}>
              {SUMMARY.map(r => <li key={r.en} className="leading-tight text-slate-900 border-l-4 border-yellow-400 pl-1">{r.icon} <b className="underline decoration-yellow-500 decoration-2 underline-offset-4" lang="en">{r.en}</b><br /><span className="text-slate-600">{r.vi}</span></li>)}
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
          {scene === 'title' && <button className={gold} onClick={action}>ACTION! 🎬</button>}
          {scene === 'timeline' && !lineDone && SHOW_ORDER.map(i => (
            <button key={i} className={`${i < open ? 'bg-emerald-700 ' : ''}${plain} ${wrong === i ? 'ring-4 ring-rose-400' : ''} text-xl`} data-milestone={i}
              disabled={i < open} aria-pressed={i < open} onClick={() => unlock(i)}>{i < open ? '✅ ' : '🔒 '}{MILESTONES[i].label}</button>))}
          {scene === 'timeline' && lineDone && <button className={gold} onClick={click(() => go('crank'))}>NEXT ▶</button>}
          {scene === 'crank' && !done && (
            <button ref={holdRef} className={`${plain} relative overflow-hidden flex-1 basis-full min-h-[60px] touch-none hold-btn`} style={{ '--p': 0 }}
              onPointerDown={holdDown} onPointerUp={holdUp} onPointerCancel={holdUp} onLostPointerCapture={holdUp} onContextMenu={e => e.preventDefault()}
              onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) holdDown(e); }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') holdUp(); }} onBlur={holdUp}
              aria-label="Giữ để quay máy quay phim">
              <span className="relative">🎥 HOLD TO CRANK CAMERA · {pct}%</span>
            </button>)}
          {scene === 'crank' && done && <button className={gold} onClick={click(() => go('finish'))}>NEXT ▶</button>}
          {scene === 'finish' && YT_ID && <button className={plain} data-mv-btn onClick={() => { touch(); clearLater(); rag.stop(); Sound.stopVoice(); setMv(m => !m); }}>{mv ? '✕ ĐÓNG VIDEO' : '🎬 XEM VIDEO NHẠC PHIM'}</button>}
          {scene === 'finish' && <button className={plain} data-rag-intro onClick={() => { touch(); clearLater(); setMv(false); rag.toggle(); }}>{rag.on ? '⏹ DỪNG NHẠC' : '🎹 NGHE NHẠC PHIM CÂM'}</button>}
          {scene === 'finish' && <button className={gold} onClick={click(() => { rag.stop(); onLesson(); })}>VÀO GAME BÀI HỌC ▶</button>}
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
        <p className="text-sm text-slate-300 mt-1">Chọn ảnh PNG/JPG từ máy hoặc dán link ảnh. Ảnh chỉ dùng tạm trong lần mở trang này (tải lại trang là về ảnh mặc định). Ô nào chưa có ảnh thì game tự vẽ tranh pixel.</p>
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
              {assets[key] !== DEFAULT_ASSETS[key] && <button type="button" onClick={() => { setAssets(a => ({ ...a, [key]: DEFAULT_ASSETS[key] })); Sound.play('click'); }}
                className="mt-2 w-full min-h-[40px] font-pixel text-lg bg-slate-800 text-slate-200">{DEFAULT_ASSETS[key] ? '↺ Dùng lại ảnh mặc định' : '↺ Dùng lại tranh pixel'}</button>}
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


/* ========================= PHẦN 2: GIẢI MÃ HUYỀN THOẠI PHIM CÂM ========================= */
// Nguyên văn bài đọc (2 đoạn như đề, không đổi chữ); tách câu s0..s10 (bằng chứng + đọc cả bài).
const SENTENCES = DECK ? DECK.sentences : [
  'Charlie Chaplin was an English actor, director, producer, and composer.',
  'He is known as the greatest comic artist of the screen and one of the most important figures in motion-picture history.',
  'Chaplin was born in London in 1889.',
  'He learned to perform onstage and became a professional entertainer at eight as a clog dancer.',
  'In 1908 he joined the Fred Karno Pantomime Troupe and quickly became well-known.',
  'In 1910 he began to perform pantomime in the United States.',
  'He first appeared on screen in 1914.',
  'He created his world-famous character, the Tramp, and he played this classic role in more than 70 films during his career.',
  'He also composed background music for most of his films.',
  'In 1972 Chaplin received an Honorary Academy Award for "making motion pictures the art form of this century".',
  'Chaplin died in 1977 at his home in Switzerland.'
];
const PARAS = [[0, 1], [2, 3, 4, 5, 6, 7, 8, 9, 10]];
const VOCAB = DECK ? DECK.vocab : {
  'composer': { type: 'n.', vi: 'nhà soạn nhạc' },
  'comic artist': { type: 'n. phr.', vi: 'nghệ sĩ hài' },
  'motion-picture': { type: 'adj.', vi: '(thuộc) điện ảnh, phim chiếu bóng' },
  'onstage': { type: 'adv.', vi: 'trên sân khấu' },
  'professional entertainer': { type: 'n. phr.', vi: 'nghệ sĩ biểu diễn chuyên nghiệp' },
  'clog dancer': { type: 'n. phr.', vi: 'vũ công nhảy guốc gỗ (nhảy gõ nhịp bằng guốc)' },
  'pantomime': { type: 'n.', vi: 'kịch câm (diễn bằng cử chỉ, nét mặt, không lời)' },
  'classic role': { type: 'n. phr.', vi: 'vai diễn kinh điển' },
  'background music': { type: 'n. phr.', vi: 'nhạc nền' },
  'Honorary Academy Award': { type: 'n. phr.', vi: 'giải Oscar danh dự (giải thưởng danh dự của Viện Hàn lâm Điện ảnh Mỹ)' }
};
const VOCAB_RE = DECK ? DECK.re : /\b(composer|comic artist|motion-picture|onstage|professional entertainer|clog dancer|Pantomime|pantomime|classic role|background music|Honorary Academy Award)\b/g;
const QUESTIONS = DECK ? DECK.questions : [
  { type: 'tf', q: 'Charlie Chaplin was born in the United States.', answer: 'False', ev: 2,
    explain: 'Sai. Chaplin sinh ra ở **Luân Đôn** (London) năm **1889**. Năm 1910 ông mới sang **Mỹ** để diễn **kịch câm**.' },
  { type: 'tf', q: 'Chaplin composed background music for most of his films.', answer: 'True', ev: 8,
    explain: 'Đúng. Ông cũng **soạn nhạc nền** (composed background music) cho **hầu hết** các phim của mình, vì thế ông còn là **nhà soạn nhạc** (composer).' },
  { type: 'gap', q: 'Chaplin first appeared on screen in ____.', options: ['1889', '1914', '70', '1972'], answer: '1914', ev: 6,
    explain: 'Ông **lần đầu xuất hiện trên màn ảnh** (first appeared on screen) năm **1914**. (1889 là năm sinh, 1972 là năm nhận giải.)' },
  { type: 'gap', q: 'He played the classic role of the Tramp in more than ____ films.', options: ['1889', '1914', '70', '1972'], answer: '70', ev: 7,
    explain: 'Ông đóng **vai kinh điển** (classic role) **Gã lang thang** (the Tramp) trong **hơn 70 bộ phim**.' },
  { type: 'mc', q: 'At the age of eight, Chaplin became a professional entertainer as a…', options: ['film director', 'clog dancer', 'piano player', 'pantomime writer'], answer: 'clog dancer', ev: 3,
    explain: 'Lúc **8 tuổi** (at eight), ông trở thành **nghệ sĩ biểu diễn chuyên nghiệp** với vai **vũ công nhảy guốc gỗ** (clog dancer).' },
  { type: 'mc', q: 'Where did Chaplin die in 1977?', options: ['In London', 'In the United States', 'At his home in Switzerland', 'In a film studio'], answer: 'At his home in Switzerland', ev: 10,
    explain: 'Chaplin qua đời năm **1977** **tại nhà riêng ở Thụy Sĩ** (at his home in Switzerland).' },
  // --- Câu thêm 12/2026 (Claude soạn); 6 câu trên là đề gốc, phải đứng đầu ---
  { type: 'tf', q: "Charlie Chaplin was an English actor and director.", answer: "True", ev: 0,
    explain: "Đúng. Chaplin là **diễn viên, đạo diễn** (actor, director), nhà sản xuất và nhà soạn nhạc người Anh." },
  { type: 'tf', q: "Chaplin became a professional entertainer at the age of eighteen.", answer: "False", ev: 3,
    explain: "Sai. Ông trở thành nghệ sĩ chuyên nghiệp lúc **8 tuổi** (at eight), không phải 18." },
  { type: 'tf', q: "Chaplin received an Honorary Academy Award in 1972.", answer: "True", ev: 9,
    explain: "Đúng. Năm **1972** ông nhận **giải Oscar danh dự** (Honorary Academy Award)." },
  { type: 'tf', q: "Chaplin played the Tramp in only seven films.", answer: "False", ev: 7,
    explain: "Sai. Ông đóng vai the Tramp trong **hơn 70** bộ phim, không phải 7." },
  { type: 'gap', q: "Chaplin was born in ____ in 1889.", options: ["London", "Paris", "Switzerland", "New York"], answer: "London", ev: 2,
    explain: "Chaplin sinh ở **Luân Đôn** (London). Thụy Sĩ là nơi ông mất." },
  { type: 'gap', q: "In 1910 he began to perform pantomime in the ____.", options: ["United States", "Netherlands", "Philippines", "Czech Republic"], answer: "United States", ev: 5,
    explain: "Năm 1910 ông bắt đầu diễn **kịch câm** (pantomime) ở **Mỹ** (the United States)." },
  { type: 'gap', q: "He also composed background ____ for most of his films.", options: ["music", "pictures", "stories", "dances"], answer: "music", ev: 8,
    explain: "**Background music** = **nhạc nền**. Ông soạn nhạc nền cho hầu hết phim của mình." },
  { type: 'gap', q: "Chaplin died in 1977 at his ____ in Switzerland.", options: ["home", "school", "studio", "theatre"], answer: "home", ev: 10,
    explain: "Ông qua đời tại **nhà riêng** (home) ở Thụy Sĩ." },
  { type: 'mc', q: "What is the name of Chaplin's world-famous character?", options: ["The Tramp", "Fred Karno", "The Clog Dancer", "The Composer"], answer: "The Tramp", ev: 7,
    explain: "Nhân vật nổi tiếng thế giới của ông là **the Tramp** (Gã lang thang)." },
  { type: 'mc', q: "What did Chaplin do in 1908?", options: ["He joined the Fred Karno Pantomime Troupe.", "He first appeared on screen in a film.", "He received an Honorary Academy Award.", "He moved to his home in Switzerland."], answer: "He joined the Fred Karno Pantomime Troupe.", ev: 4,
    explain: "Năm **1908** ông gia nhập **đoàn kịch câm Fred Karno**. 1914 mới là năm ông lên màn ảnh." },
  { type: 'mc', q: "What is Chaplin known as?", options: ["The greatest comic artist of the screen", "The best singer of the 20th century", "The first dancer in the United States", "The most famous writer in London"], answer: "The greatest comic artist of the screen", ev: 1,
    explain: "Ông được biết đến là **nghệ sĩ hài vĩ đại nhất của màn ảnh** (the greatest comic artist of the screen)." },
  { type: 'mc', q: "When was Chaplin born?", options: ["In 1889", "In 1908", "In 1914", "In 1977"], answer: "In 1889", ev: 2,
    explain: "Chaplin **sinh** năm **1889**. 1977 là năm ông mất." }
];
const PER = 6;   // số câu mỗi lần chơi
// Giải thích tiếng Việt: **từ** → in đậm + gạch chân
function Bold({ text }) {
  return String(text).split(/(\*\*[^*]+\*\*)/).map((p, i) => p.startsWith('**')
    ? <b key={i} className="underline decoration-2 decoration-yellow-300 underline-offset-4">{p.slice(2, -2)}</b>
    : <React.Fragment key={i}>{p}</React.Fragment>);
}
const vocabOf = w => VOCAB[w] || VOCAB[Object.keys(VOCAB).find(k => k.toLowerCase() === String(w).toLowerCase())];   // khoá có chữ hoa (tên riêng)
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
      <h3 className="font-pixel text-2xl px-3 py-1 border-b-4 border-slate-900 bg-amber-300 text-amber-950">🎩 CHARLIE CHAPLIN</h3>
      <div className="px-3 py-2">{PARAS.map((ps, k) => <p key={k} className={k ? 'mt-3' : ''}>{ps.map(span)}</p>)}</div>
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
          <h2 className="font-pixel text-2xl text-yellow-200">{DECK ? '📜 ' + DECK.title : "📜 Bài đọc · Charlie Chaplin"}</h2>
          {!DECK && <ReadBtn reader={reader} scrollRef={scrollRef} idOf={READ_ID} />}
        </header>
        <div ref={scrollRef} className="overflow-y-auto px-4 py-3 max-h-[40vh] lg:max-h-[calc(100dvh-170px)]">
          <p className="text-xs text-slate-500 mb-2">Chạm từ <b className="underline">in đậm, gạch chân</b> để xem nghĩa.</p>
          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
          <MusicBox />
        </div>
      </section>

      <section data-juice-frame className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000]">
        <header className="px-4 py-2 border-b-4 border-slate-700 bg-indigo-950">
          <h2 className="font-pixel text-2xl text-yellow-300">🎬 Giải mã huyền thoại phim câm</h2>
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
            <p className="mt-4 text-[17px]">{right === NQ ? 'Xuất sắc! Em đã giải mã xong huyền thoại phim câm Charlie Chaplin.' : hearts > 0 ? 'Tốt lắm! Đọc lại cả bài rồi chơi lại. Lần sau câu hỏi sẽ khác.' : 'Đừng lo! Đọc lại cả bài thật kỹ rồi chơi lại nhé. Lần sau câu hỏi sẽ khác.'}</p>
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
      const im = new Image();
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
        <h1 className="font-pixel text-2xl text-yellow-300 mr-auto hidden 2xl:block">CHARLIE CHAPLIN · SILENT CINEMA</h1>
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
