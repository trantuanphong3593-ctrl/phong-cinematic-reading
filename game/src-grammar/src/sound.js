import { VOICE, DUR } from '@topic/voices.js';
/* 🔊 Âm thanh 8-bit tự tổng hợp (Web Audio) + giọng nhân vật thu sẵn (mp3 Kokoro, gen-voice.py). Không dùng giọng máy của trình duyệt. Nút tắt tiếng dùng chung rq-muted với các bài đọc. */
let ac = null, out = null, nb = null, muted = false; try { muted = localStorage.getItem('rq-muted') === '1'; } catch (e) { /* bỏ qua */ }
const ctx = () => {
  if (muted) return null; if (ac) { if (ac.state === 'suspended') ac.resume(); return ac; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
  ac = new A(); out = ac.createGain(); out.gain.value = 0.4; out.connect(ac.destination);
  nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return ac;
};
const tone = (type, f0, f1, dur, vol, at = 0) => { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02); };
const noise = (dur, freq, vol, at = 0) => { const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; f.type = 'bandpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.02); };
const FX = {
  blip: (p = 0) => tone('square', 420 + p * 90, 0, 0.03, 0.045),              // gõ chữ thoại RPG
  click: () => tone('square', 660, 990, 0.07, 0.14),
  zap: () => { [0, 0.05, 0.11].forEach((d, i) => { tone('sawtooth', 1200 + i * 500, 180, 0.07, 0.07, d); noise(0.05, 3200, 0.2, d); }); tone('square', 660, 1320, 0.16, 0.1, 0.17); },   // nối mạch điện
  splash: () => { tone('sine', 1500, 420, 0.13, 0.2); noise(0.28, 1400, 0.3, 0.05); tone('sine', 520, 1150, 0.09, 0.16, 0.13); tone('triangle', 1319, 1760, 0.16, 0.08, 0.24); },   // đồng xu rơi xuống nước
  brick: () => { noise(0.07, 420, 0.4); tone('square', 130, 80, 0.09, 0.14); noise(0.05, 900, 0.22, 0.12); tone('triangle', 520, 780, 0.12, 0.12, 0.16); },   // lắp gạch nối cầu
  tock: (b = 0) => { tone('square', b ? 1050 : 1400, 0, 0.018, 0.035); noise(0.02, b ? 1800 : 2600, 0.05); },   // đồng hồ tích tắc nhẹ
  stuck: () => { noise(0.05, 700, 0.12); tone('square', 160, 120, 0.05, 0.05); },   // kim đồng hồ kẹt
  pop: () => tone('triangle', 900, 1400, 0.06, 0.18),
  flip: () => { noise(0.09, 2600, 0.22); tone('triangle', 330, 880, 0.12, 0.14); },   // lật thẻ
  step: () => { [392, 523, 659].forEach((f, i) => tone('square', f, 0, 0.09, 0.1, i * 0.07)); },   // chuyển bước
  slide: () => { tone('square', 180, 360, 0.12, 0.07); noise(0.06, 900, 0.12, 0.08); },   // khối trượt vào máy
  swoosh: () => noise(0.25, 1800, 0.18),
  choose: () => { [523, 784, 1047].forEach((f, i) => tone('triangle', f, 0, 0.14, 0.16, i * 0.08)); },   // chọn nhân vật
  correct: () => [784, 988, 1319].forEach((f, i) => tone('square', f, 0, 0.1, 0.12, i * 0.07)),
  wrong: () => { tone('square', 220, 110, 0.28, 0.14); tone('sawtooth', 150, 90, 0.3, 0.07, 0.04); },
  clue: () => { tone('triangle', 1319, 0, 0.12, 0.14); tone('triangle', 1760, 0, 0.3, 0.12, 0.1); },
  firework: () => { tone('square', 300, 1400, 0.35, 0.05); noise(0.6, 600, 0.4, 0.35); },
  tick: () => tone('square', 1500, 0, 0.03, 0.06),
  coin: () => { tone('square', 988, 0, 0.07, 0.12); tone('square', 1319, 0, 0.25, 0.12, 0.07); },
  done: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(i > 4 ? 'triangle' : 'square', f, 0, i === 6 ? 0.45 : 0.12, 0.13, i * 0.1)),
  victory: () => { const m = [[523, 0], [523, 0.12], [523, 0.24], [659, 0.36], [784, 0.6], [659, 0.78], [784, 0.9], [1047, 1.14]]; m.forEach(([f, d], i) => { tone('square', f, 0, i === 7 ? 0.7 : 0.14, 0.11, d); tone('triangle', f / 2, 0, i === 7 ? 0.7 : 0.14, 0.14, d); }); }
};
/* Giọng nhân vật: 1 thẻ Audio dùng lại (iPhone chỉ cho phép thẻ đã phát sau 1 lần chạm). Đang nói thì hạ tiếng 8-bit xuống. */
let au = null, talk = '', cur = '', wait = 0; const subs = new Set(), tell = () => subs.forEach(f => f());
const SILENT = 'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';   // 0,05 giây im lặng để mở khóa tiếng trên iPhone
const duck = on => { if (out) out.gain.value = muted ? 0 : on ? 0.13 : 0.4; };
const hush = () => { if (wait) return; talk = ''; cur = ''; duck(false); tell(); };
const start = (who, k) => { wait = 0; try { au.src = VOICE[k]; talk = who; duck(true); tell(); const p = au.play(); if (p && p.catch) p.catch(() => { if (au.paused) hush(); }); } catch (e) { hush(); } };
export const Sound = {
  /* đọc câu của 1 vai (delay ms: chờ tiếng "đúng rồi" kêu xong); trả về độ dài (ms), 0 nếu không có giọng hoặc đang tắt tiếng */
  say(who, text, delay = 0) {
    const k = who + '|' + text; Sound.stopVoice(); if (muted || !VOICE[k]) return 0; const first = !au;
    if (first) { au = new Audio(); au.onended = hush; au.onerror = hush; } cur = k;
    if (delay) { if (first) { au.src = SILENT; const p = au.play(); if (p && p.catch) p.catch(() => {}); } wait = setTimeout(() => start(who, k), delay); tell(); } else start(who, k);
    return DUR[k];
  },
  reading(who, text) { return cur === who + '|' + text; }, onTalk(f) { subs.add(f); return () => { subs.delete(f); }; },
  get talking() { return talk; },
  get muted() { return muted; },
  setMuted(m) { muted = m; try { localStorage.setItem('rq-muted', m ? '1' : '0'); } catch (e) { /* bỏ qua */ } if (m) Sound.stopVoice(); if (out) out.gain.value = m ? 0 : 0.4; tell(); },
  play(n, a) { try { if (ctx() && FX[n]) FX[n](a); } catch (e) { /* bỏ qua */ } },
  unlock() { ctx(); }, stopVoice() { clearTimeout(wait); wait = 0; if (au && !au.paused) au.pause(); hush(); }, stopLoop() {}
};
