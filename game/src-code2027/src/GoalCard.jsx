/* ✍️ THẺ MỤC TIÊU 2027: học sinh tự viết 2 | 0 | 2 | 7 của mình → tấm thẻ pixel để chụp màn hình, lưu ảnh hoặc đổi máy với bạn.
   Nội dung chỉ nằm trên máy đang dùng (localStorage rq-the2027, riêng từng học sinh), không gửi đi đâu. */
import React, { useEffect, useRef, useState } from 'react';
import { gateWho } from './gate/Gate.jsx';
import { Juice, floatText } from './juice/Juice.jsx';

const KEY = 'rq-the2027', COL = ['#d0282e', '#1f63c4', '#1f8a48', '#e07a10'], DIG = ['2', '0', '2', '7'];
const WORDS = ['brave', 'confident', 'kind', 'creative', 'healthy', 'grateful', 'focused', 'curious', 'hopeful', 'calm'];
const HABITS = ['staying up late', 'skipping breakfast', 'playing games for too long', 'being late for school', 'forgetting my homework'];
const EMPTY = { name: '', p1: '', p2: '', habit: '', f1: '', f2: '', words: [], done: false };
const all = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const load = () => ({ ...EMPTY, ...(all()[gateWho().key] || {}) });
const save = d => { try { const o = all(); o[gateWho().key] = d; localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* bỏ qua */ } };
const tidy = s => String(s || '').replace(/\s+/g, ' ').trim().replace(/[.,;!]+$/, '');
/* "I will stop staying up late." → "staying up late" */
const habitOf = s => { const h = tidy(s).replace(/^i\s*(will|’ll|'ll|want to|am going to)\s+/i, '').replace(/^stop\s+/i, ''); return h && !/^I\b/.test(h) ? h[0].toLowerCase() + h.slice(1) : h; };
const list = a => (a.length < 2 ? a.join('') : a.length === 2 ? a.join(' and ') : a.slice(0, -1).join(', ') + ', and ' + a[a.length - 1]);
export const sentences = d => [
  `I want to visit ${tidy(d.p1)} and ${tidy(d.p2)} in 2027.`,
  `I will stop ${habitOf(d.habit)}.`,
  `I want to meet ${tidy(d.f1)} and ${tidy(d.f2)}.`,
  `My seven words for 2027 are ${list(d.words)}.`
];
/* Câu để giới thiệu bạn cùng bàn (đổi máy cho nhau) */
export const partnerLines = d => [
  `My partner wants to visit ${tidy(d.p1)} and ${tidy(d.p2)} in 2027.`,
  `My partner will stop ${habitOf(d.habit).replace(/\bmy\b/gi, 'their')}.`,
  `My partner wants to meet ${tidy(d.f1)} and ${tidy(d.f2)}.`,
  `My partner’s seven words are ${list(d.words)}.`
];
function check(d) {
  const e = {}, h = habitOf(d.habit), first = h.split(' ')[0] || '';
  if (!tidy(d.p1) || !tidy(d.p2)) e.places = 'Em viết đủ 2 nơi muốn đến nhé.';
  if (!h) e.habit = 'Em viết 1 thói quen muốn bỏ nhé.';
  else if (!/ing$/i.test(first)) e.habit = `Sau “stop” dùng V-ing. Em đổi “${first}” sang dạng V-ing nhé (ví dụ: stay → staying).`;
  if (!tidy(d.f1) || !tidy(d.f2)) e.people = 'Em viết đủ 2 người nổi tiếng nhé.';
  if (d.words.length < 7) e.words = `Còn thiếu ${7 - d.words.length} từ nữa là đủ 7.`;
  return e;
}

/* ---- Vẽ thẻ: khung 360 x H, phóng 3 lần cho nét ---- */
const FNT = z => `bold ${z}px VT323, monospace`;
function wrap(g, s, w) { const out = []; let l = ''; s.split(' ').forEach(x => { while (g.measureText(x).width > w) { let k = x.length; while (k > 1 && g.measureText(x.slice(0, k)).width > w) k--; if (l) { out.push(l); l = ''; } out.push(x.slice(0, k)); x = x.slice(k); } const t = l ? l + ' ' + x : x; if (g.measureText(t).width > w) { out.push(l); l = x; } else l = t; }); if (l) out.push(l); return out; }
function star(g, x, y, z, c) { g.fillStyle = c; g.fillRect(x - z / 2, y - z * 1.5, z, z * 3); g.fillRect(x - z * 1.5, y - z / 2, z * 3, z); }
export function drawCard(cv, d, imgs, isDef) {
  const Z = 3, WD = 360, g = cv.getContext('2d'), S = sentences(d), TIT = ['2 PLACES TO VISIT', '1 BAD HABIT TO STOP', '2 FAMOUS PEOPLE TO MEET', '7 POSITIVE WORDS'];
  g.font = FNT(20); const L = S.map(s => wrap(g, s, 258)), hs = L.map(l => Math.max(66, 27 + l.length * 19 + 8)), HT = 92 + hs.reduce((a, b) => a + b + 9, 0) + 108;
  cv.width = WD * Z; cv.height = HT * Z; g.setTransform(Z, 0, 0, Z, 0, 0); g.imageSmoothingEnabled = false; const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  R(0, 0, WD, HT, '#0b0a1e'); R(4, 4, WD - 8, HT - 8, '#ffd24a'); R(8, 8, WD - 16, HT - 16, '#1a1650'); for (let i = 0; i < 70; i++) R(12 + (i * 83) % (WD - 26), 12 + (i * 131) % (HT - 26), i % 5 ? 2 : 3, i % 5 ? 2 : 3, ['#ff6b9d', '#ffd23f', '#3fc98a', '#4aa8ff', '#ffffff'][i % 5] + '66');
  [[30, 32], [330, 32], [48, 58], [312, 58]].forEach(([x, y], i) => star(g, x, y, i < 2 ? 4 : 2.6, '#ffe34a'));
  g.textAlign = 'center'; g.textBaseline = 'top'; g.font = FNT(42); g.fillStyle = '#8c1420'; g.fillText('MY 2027 CODE', 182, 18); g.fillStyle = '#ffe34a'; g.fillText('MY 2027 CODE', 180, 15);
  const nm = tidy(d.name); g.font = FNT(22); g.fillStyle = '#ffffff'; g.fillText(nm ? '★ ' + nm + ' ★' : '★ HAPPY NEW YEAR ★', 180, 58);
  let y = 92; S.forEach((s, i) => {
    R(18, y + 3, WD - 34, hs[i], '#00000066'); R(16, y, WD - 32, hs[i], '#ffffff'); R(18, y + 2, WD - 36, hs[i] - 4, '#fff8e4'); R(18, y + 2, 50, hs[i] - 4, COL[i]);
    g.textAlign = 'center'; g.font = FNT(56); g.textBaseline = 'middle'; g.fillStyle = '#00000044'; g.fillText(DIG[i], 45, y + hs[i] / 2 + 2); g.fillStyle = '#ffffff'; g.fillText(DIG[i], 43, y + hs[i] / 2);
    g.textAlign = 'left'; g.textBaseline = 'top'; g.font = FNT(17); g.fillStyle = COL[i]; g.fillText(TIT[i], 77, y + 6); g.font = FNT(20); g.fillStyle = '#1d2140'; L[i].forEach((l, k) => g.fillText(l, 77, y + 24 + k * 19)); y += hs[i] + 9;
  });
  const by = HT - 16; R(8, by - 6, WD - 16, 14, '#2c2470'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  const one = (im, key, n, k, x, h) => { if (!im) return; if (isDef(im, key)) { const fw = im.naturalWidth / n, w = fw * h / im.naturalHeight; g.drawImage(im, fw * k, 0, fw, im.naturalHeight, x - w / 2, by - h, w, h); } else { const q = Math.min(h / im.naturalHeight, 90 / im.naturalWidth); g.drawImage(im, x - im.naturalWidth * q / 2, by - im.naturalHeight * q, im.naturalWidth * q, im.naturalHeight * q); } };
  one(imgs.mrPhongSprite, 'mrPhongSprite', 3, 0, 62, 92); one(imgs.hieuStudentSprite, 'hieuStudentSprite', 4, 1, 300, 84);
  g.textAlign = 'center'; g.font = FNT(26); g.fillStyle = '#ffe34a'; g.fillText('HAPPY NEW YEAR', 180, by - 74); g.font = FNT(38); DIG.forEach((c, i) => { g.fillStyle = ['#ff7a80', '#7ab8ff', '#6fe09a', '#ffb45a'][i]; g.fillText(c, 135 + i * 30, by - 50); });
}

export function GoalCard({ Sound, imgs, isDef, onPractice }) {
  const [d, setD] = useState(load), [tried, setTried] = useState(false), [own, setOwn] = useState(''), [url, setUrl] = useState('');
  const cv = useRef(null), top = useRef(null), err = check(d), bad = Object.keys(err).length > 0;
  const up = p => setD(o => { const n = { ...o, ...p, done: false }; save(n); return n; });
  useEffect(() => {
    if (!d.done || !cv.current) return; let live = true; const go = () => { if (live && cv.current) drawCard(cv.current, d, imgs, isDef); };
    go(); if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('bold 20px VT323', 'MY 2027'), document.fonts.load('bold 20px VT323', 'ầễộ')]).then(go, go); return () => { live = false; };
  }, [d, imgs]); // eslint-disable-line react-hooks/exhaustive-deps
  const make = () => {
    setTried(true); if (bad) { Sound.play('wrong'); const k = Object.keys(err)[0], el = document.querySelector(`[data-o="${k}"]`); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    Sound.play('lat'); setTimeout(() => Sound.play('fanfare'), 350); const first = !(all()[gateWho().key] || {}).got, n = { ...d, done: true, got: true }; setUrl(''); setD(n); save(n);
    if (first) { Juice.addCookies(2); floatText('✍️ THẺ ĐẦU TIÊN! +2 🍪', { x: innerWidth / 2, y: innerHeight * 0.3 }, '#ffe066', 38); }
    setTimeout(() => { if (top.current) window.scrollTo({ top: Math.max(0, window.scrollY + top.current.getBoundingClientRect().top - (document.querySelector('header') || { offsetHeight: 0 }).offsetHeight - 8), behavior: 'smooth' }); }, 80);
  };
  const add = w => { const x = tidy(w).toLowerCase(); if (!x || d.words.length >= 7 || d.words.includes(x)) return false; Sound.play('pop'); up({ words: [...d.words, x] }); return true; };
  const keep = () => { Sound.play('click'); const u = cv.current.toDataURL('image/png'); setUrl(u); const a = document.createElement('a'); a.href = u; a.download = 'my-2027-code.png'; document.body.appendChild(a); a.click(); a.remove(); };
  const inp = 'w-full min-h-[46px] px-3 bg-white text-slate-900 text-[18px] border-4 border-slate-900 focus:outline-none focus:border-yellow-400', btn = 'font-pixel text-2xl leading-none min-h-[52px] px-5 py-1 active:translate-y-0.5';
  const gold = `${btn} bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]`, dark = `${btn} bg-indigo-900 text-white shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]`;
  /* f(...) là hàm thường, không phải component: gõ chữ không bị mất con trỏ */
  const f = (k, ph, label) => <input type="text" value={d[k]} maxLength={48} placeholder={ph} aria-label={label} lang="en" autoComplete="off" autoCapitalize="off" data-i={k} onChange={e => up({ [k]: e.target.value })} className={inp} />;
  const box = (i, k, en, vi, body) => (
    <section key={i} className="flex border-4 border-white shadow-[5px_5px_0_#000] bg-slate-900" data-o={k}>
      <div className="flex-none w-[64px] sm:w-[104px] flex items-center justify-center font-pixel leading-none text-white text-[76px] sm:text-[128px]" style={{ background: COL[i], textShadow: '4px 4px 0 rgba(0,0,0,.35)' }} aria-hidden="true">{DIG[i]}</div>
      <div className="flex-1 min-w-0 p-3"><h3 className="font-pixel text-[25px] sm:text-[28px] leading-none text-yellow-300" lang="en">{en}</h3><p className="text-[15px] text-slate-300 mt-1 mb-2">{vi}</p>{body}{tried && err[k] && <p className="mt-2 text-[16px] font-semibold text-rose-300" role="alert" data-err={k}>⚠️ {err[k]}</p>}</div>
    </section>);
  if (d.done) return (
    <div ref={top} className="p-3 sm:p-4 max-w-5xl mx-auto grid gap-4 lg:grid-cols-2 items-start" data-card-done>
      <div className="flex flex-col items-center gap-3">
        <canvas ref={cv} className="w-full max-w-[440px] h-auto block shadow-[6px_6px_0_#000]" role="img" aria-label={'Thẻ 2027 của em. ' + sentences(d).join(' ')} data-card />
        <div className="flex flex-wrap gap-3 justify-center"><button type="button" className={gold} onClick={keep} data-save>⬇️ LƯU ẢNH THẺ</button><button type="button" className={dark} onClick={() => { Sound.play('click'); up({}); }} data-edit>✏️ SỬA LẠI</button></div>
        {url && <p className="text-[15px] text-slate-300 text-center">Nếu máy không tự tải ảnh, em chụp màn hình hoặc nhấn giữ vào <a className="underline text-yellow-300" href={url} target="_blank" rel="noreferrer">ảnh này</a> để lưu.</p>}
      </div>
      <section className="bg-slate-900 border-4 border-white shadow-[6px_6px_0_#000] p-4">
        <h2 className="font-pixel text-3xl leading-none text-yellow-300">🗣️ ĐỔI MÁY VÀ GIỚI THIỆU BẠN</h2>
        <p className="text-[16px] text-slate-200 mt-2">Em đổi máy với bạn cùng bàn, rồi nhìn thẻ của bạn và giới thiệu với cả lớp. Mẫu câu cho tấm thẻ này:</p>
        <ul className="mt-3 flex flex-col gap-2" lang="en" data-partner>{partnerLines(d).map((s, i) => <li key={i} className="flex gap-2 text-[18px] leading-snug text-white"><b className="flex-none w-7 h-7 flex items-center justify-center font-pixel text-2xl leading-none text-white" style={{ background: COL[i] }}>{DIG[i]}</b><span>{s}</span></li>)}</ul>
        <p className="text-[15px] text-slate-400 mt-3">Bạn nam thì đổi “My partner” thành He, bạn nữ thì đổi thành She.</p>
        <button type="button" className={`${dark} mt-4`} onClick={() => { Sound.play('click'); onPractice(); }}>LUYỆN TẬP TỪ VỰNG ▶</button>
      </section>
    </div>);
  return (
    <div ref={top} className="p-3 sm:p-4 max-w-4xl mx-auto flex flex-col gap-4" data-card-form>
      <div className="text-center"><h2 className="font-pixel text-[34px] sm:text-[46px] leading-none text-yellow-300">✍️ THẺ MỤC TIÊU 2027 CỦA EM</h2><p className="text-[16px] text-slate-200 mt-2">Em điền bốn chữ số bằng tiếng Anh, giống như Hiếu và các bạn trong bài. Thẻ chỉ lưu trên máy này.</p></div>
      <label className="flex flex-wrap items-center gap-2 text-[16px]"><span className="font-pixel text-2xl leading-none text-sky-200">Tên trên thẻ (không bắt buộc)</span><input type="text" value={d.name} maxLength={24} data-i="name" autoComplete="off" onChange={e => up({ name: e.target.value })} className={`${inp} flex-1 basis-[200px]`} /></label>
      {box(0, 'places', '2 places I want to visit in 2027', '2 nơi em muốn đến trong năm 2027', <div className="grid sm:grid-cols-2 gap-2">{f('p1', 'Da Lat', 'Nơi thứ nhất')}{f('p2', 'Tokyo', 'Nơi thứ hai')}</div>)}
      {box(1, 'habit', '1 bad habit I will stop doing', '1 thói quen xấu em sẽ bỏ: stop + V-ing', <><div className="flex items-center gap-2"><span className="font-pixel text-2xl leading-none text-white whitespace-nowrap" lang="en">I will stop</span>{f('habit', 'staying up late', 'Thói quen muốn bỏ, dạng V-ing')}</div><div className="flex flex-wrap gap-2 mt-2">{HABITS.map(h => <button key={h} type="button" lang="en" onClick={() => { Sound.play('pop'); up({ habit: h }); }} className={`text-[16px] min-h-[44px] px-3 border-2 ${habitOf(d.habit) === h ? 'bg-yellow-300 text-amber-950 border-black' : 'bg-slate-800 text-sky-100 border-slate-500'}`}>{h}</button>)}</div></>)}
      {box(2, 'people', '2 famous people I want to meet', '2 người nổi tiếng em muốn gặp', <div className="grid sm:grid-cols-2 gap-2">{f('f1', 'a famous footballer', 'Người thứ nhất')}{f('f2', 'an author', 'Người thứ hai')}</div>)}
      {box(3, 'words', '7 positive words for my year', '7 từ tích cực cho năm của em: chạm để chọn, chạm lại để bỏ', <>
        <ol className="flex flex-wrap gap-2" data-words={d.words.length}>{[0, 1, 2, 3, 4, 5, 6].map(i => <li key={i}>{d.words[i] ? <button type="button" lang="en" onClick={() => { Sound.play('click'); up({ words: d.words.filter(w => w !== d.words[i]) }); }} aria-label={'Bỏ từ ' + d.words[i]} className="min-h-[44px] px-3 text-[17px] font-semibold bg-orange-500 text-white border-2 border-white">{d.words[i]} ✕</button> : <span className="inline-flex items-center justify-center min-h-[44px] w-[52px] border-2 border-dashed border-slate-500 text-slate-500 font-pixel text-2xl">{i + 1}</span>}</li>)}</ol>
        <p className="font-pixel text-xl leading-none text-emerald-300 mt-3 mb-2">💡 Gợi ý từ vựng</p>
        <div className="flex flex-wrap gap-2">{WORDS.map(w => { const on = d.words.includes(w); return <button key={w} type="button" lang="en" data-w={w} aria-pressed={on} disabled={!on && d.words.length >= 7} onClick={() => { if (on) { Sound.play('click'); up({ words: d.words.filter(x => x !== w) }); } else add(w); }} className={`text-[17px] min-h-[44px] px-3 border-2 disabled:opacity-40 ${on ? 'bg-yellow-300 text-amber-950 border-black' : 'bg-slate-800 text-sky-100 border-slate-500'}`}>{w}</button>; })}</div>
        <form className="flex gap-2 mt-3" onSubmit={e => { e.preventDefault(); if (add(own)) setOwn(''); }}><input type="text" value={own} maxLength={18} placeholder="từ của em…" aria-label="Từ tích cực em tự nghĩ" lang="en" autoCapitalize="off" autoComplete="off" data-i="own" onChange={e => setOwn(e.target.value)} className={`${inp} flex-1 min-w-0`} /><button type="submit" disabled={d.words.length >= 7} className="font-pixel text-2xl leading-none min-h-[46px] px-4 bg-emerald-500 text-black border-4 border-black disabled:opacity-40">+ THÊM</button></form>
      </>)}
      <button type="button" className={`${gold} text-3xl min-h-[64px]`} onClick={make} data-make>✨ TẠO THẺ 2027 CỦA TÔI</button>
    </div>);
}
