/* Âm thanh 8-bit nhỏ cho trang bản đồ (Web Audio), dùng chung công tắc tắt tiếng rq-muted với các bài */
let ac = null, muted = false; try { muted = localStorage.getItem('rq-muted') === '1'; } catch (e) { /* bỏ qua */ }
const T = { click: [[520, 0, 0.05]], correct: [[660, 0, 0.08], [990, 0.08, 0.14]], wrong: [[220, 0, 0.12], [160, 0.12, 0.2]], hit: [[180, 0, 0.06], [90, 0.05, 0.16]], done: [[523, 0, 0.1], [659, 0.1, 0.1], [784, 0.2, 0.1], [1046, 0.3, 0.28]], light: [[784, 0, 0.08], [1175, 0.08, 0.2]] };
export const Sound = {
  get muted() { return muted; },
  setMuted(m) { muted = m; try { localStorage.setItem('rq-muted', m ? '1' : '0'); } catch (e) { /* bỏ qua */ } },
  play(k) {
    if (muted || !T[k]) return;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      T[k].forEach(([f, t, d]) => { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.07, s); g.gain.exponentialRampToValueAtTime(0.001, s + d); o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + d); }); } catch (e) { /* bỏ qua */ }
  }
};
