/* =====================================================================
   ÂM THANH RETRO cho phần truyện: tự tổng hợp bằng Web Audio API
   (không dùng file). Hiệu ứng ngắn + nhạc nền chiptune nhẹ, nhỏ hơn giọng đọc.
   Dùng: RetroSound.unlock() sau một lần chạm; RetroSound.play('success');
         RetroSound.music('camp' | 'city' | 'school' | 'stage' | 'end' | null).
   ===================================================================== */
window.RetroSound = (function () {
  let ac = null, master = null, sfxBus = null, musicBus = null, muted = false, musicTimer = null, theme = null, step = 0, nextT = 0;
  function ensure() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ac = new AC();
      master = ac.createGain(); master.gain.value = muted ? 0 : 0.6; master.connect(ac.destination);
      sfxBus = ac.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(master);
      musicBus = ac.createGain(); musicBus.gain.value = 0.07; musicBus.connect(master);
    }
    if (ac.state === 'suspended') ac.resume();
    return true;
  }
  // Một nốt: sóng vuông/tam giác, đường bao âm lượng nhanh kiểu máy 16-bit.
  function tone(freq, dur, opt) {
    if (!ac) return;
    opt = opt || {};
    const t0 = (opt.at || ac.currentTime), o = ac.createOscillator(), g = ac.createGain();
    o.type = opt.type || 'square';
    o.frequency.setValueAtTime(freq, t0);
    if (opt.slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * opt.slide), t0 + dur);
    const v = opt.vol == null ? 0.25 : opt.vol;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(opt.bus || sfxBus); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(dur, opt) {
    if (!ac) return;
    opt = opt || {};
    const t0 = opt.at || ac.currentTime, n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf; f.type = opt.filter || 'bandpass'; f.frequency.value = opt.freq || 1800; f.Q.value = 0.8;
    g.gain.setValueAtTime(opt.vol || 0.2, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(opt.bus || sfxBus); s.start(t0);
  }
  const N = n => 440 * Math.pow(2, (n - 69) / 12);       // số nốt MIDI -> Hz
  const sfx = {
    blip()    { tone(880 + Math.random() * 120, 0.035, { vol: 0.07 }); },
    select()  { tone(N(76), 0.06, { vol: 0.18 }); tone(N(83), 0.08, { vol: 0.18, at: ac && ac.currentTime + 0.06 }); },
    advance() { tone(N(72), 0.05, { vol: 0.12, type: 'triangle' }); },
    start()   { [72, 76, 79, 84].forEach((n, i) => tone(N(n), 0.12, { vol: 0.2, at: ac.currentTime + i * 0.08 })); },
    success() { [72, 76, 79, 84, 88].forEach((n, i) => tone(N(n), 0.14, { vol: 0.2, at: ac.currentTime + i * 0.07 })); tone(N(96), 0.3, { vol: 0.12, type: 'triangle', at: ac.currentTime + 0.35 }); },
    wrong()   { tone(N(52), 0.16, { vol: 0.22, slide: 0.7 }); tone(N(47), 0.22, { vol: 0.22, slide: 0.7, at: ac.currentTime + 0.14 }); },
    alarm()   { for (let i = 0; i < 6; i++) tone(i % 2 ? 1568 : 1319, 0.05, { vol: 0.1, at: ac.currentTime + i * 0.055 }); },
    tick(p)   { tone(300 + p * 500, 0.03, { vol: 0.08, type: 'triangle' }); },
    paper()   { noise(0.18, { freq: 3200, vol: 0.18 }); noise(0.12, { freq: 5200, vol: 0.12, at: ac.currentTime + 0.15 }); },
    whoosh()  { noise(0.35, { freq: 900, filter: 'lowpass', vol: 0.12 }); },
    pop()     { tone(N(84), 0.05, { vol: 0.15, slide: 1.6 }); },
    hello()   { [79, 84].forEach((n, i) => tone(N(n), 0.1, { vol: 0.16, type: 'triangle', at: ac.currentTime + i * 0.1 })); }
  };
  // Nhạc nền chiptune: trại lính (hành khúc) và New York (vui tươi). Bộ đếm nhịp có "nhìn trước" cho đều.
  const THEMES = {
    // Bài 1: sân trường buổi tối (nhẹ, hơi hồi hộp) và sân khấu (vui).
    school: { bpm: 96, lead: [64, 0, 67, 0, 69, 0, 67, 64, 62, 0, 64, 0, 60, 0, 0, 0, 64, 0, 67, 0, 72, 0, 71, 69, 67, 0, 69, 0, 67, 0, 0, 0],
              bass: [45, 0, 52, 0, 45, 0, 52, 0, 41, 0, 48, 0, 41, 0, 48, 0, 43, 0, 50, 0, 43, 0, 50, 0, 40, 0, 47, 0, 45, 0, 45, 0] },
    stage:  { bpm: 120, lead: [72, 0, 72, 74, 76, 0, 72, 0, 77, 76, 74, 0, 72, 0, 0, 0, 76, 0, 76, 77, 79, 0, 76, 0, 81, 79, 77, 76, 74, 0, 0, 0],
              bass: [48, 0, 55, 0, 48, 0, 55, 0, 53, 0, 60, 0, 53, 0, 55, 0, 48, 0, 55, 0, 45, 0, 52, 0, 41, 0, 43, 0, 48, 0, 43, 0] },
    camp: { bpm: 112, lead: [67, 0, 67, 72, 0, 71, 69, 0, 67, 0, 64, 67, 0, 65, 64, 0, 62, 0, 62, 67, 0, 65, 64, 0, 62, 0, 60, 64, 0, 62, 60, 0],
            bass: [48, 48, 55, 55, 48, 48, 55, 55, 53, 53, 60, 60, 53, 53, 55, 55, 43, 43, 50, 50, 43, 43, 50, 50, 48, 48, 55, 55, 43, 43, 48, 48] },
    city: { bpm: 128, lead: [72, 76, 79, 76, 81, 0, 79, 76, 74, 77, 81, 77, 79, 0, 76, 0, 72, 76, 79, 84, 83, 0, 79, 76, 77, 76, 74, 71, 72, 0, 0, 0],
            bass: [48, 0, 55, 0, 45, 0, 52, 0, 41, 0, 48, 0, 43, 0, 50, 0, 48, 0, 55, 0, 45, 0, 52, 0, 41, 0, 43, 0, 48, 0, 48, 0] },
    end:  { bpm: 96,  lead: [72, 0, 76, 0, 79, 0, 84, 0, 83, 0, 79, 0, 76, 0, 79, 0, 77, 0, 81, 0, 84, 0, 81, 0, 79, 0, 76, 0, 72, 0, 0, 0],
            bass: [48, 48, 48, 48, 52, 52, 52, 52, 53, 53, 53, 53, 55, 55, 55, 55, 53, 53, 53, 53, 57, 57, 57, 57, 55, 55, 55, 55, 48, 48, 48, 48] }
  };
  function schedule() {
    if (!ac || !theme) return;
    const T = THEMES[theme], dt = 60 / T.bpm / 2;
    while (nextT < ac.currentTime + 0.25) {
      const i = step % T.lead.length, l = T.lead[i], b = T.bass[i];
      if (l) tone(N(l), dt * 0.9, { vol: 0.18, bus: musicBus, at: nextT });
      if (b) tone(N(b), dt * 0.95, { vol: 0.22, type: 'triangle', bus: musicBus, at: nextT });
      if (theme !== 'end' && i % 4 === 2) noise(0.04, { freq: 7000, filter: 'highpass', vol: 0.05, bus: musicBus, at: nextT });
      nextT += dt; step++;
    }
  }
  return {
    unlock() { return ensure(); },
    play(name, arg) { if (ac && !muted && sfx[name]) sfx[name](arg); },
    music(name) {
      if (!ac || theme === name) return;
      theme = name; step = 0; nextT = ac.currentTime + 0.05;
      clearInterval(musicTimer);
      if (name) musicTimer = setInterval(schedule, 60);
    },
    setMuted(m) { muted = m; if (master) master.gain.setTargetAtTime(m ? 0 : 0.6, ac.currentTime, 0.02); },
    get muted() { return muted; }
  };
})();
