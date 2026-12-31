/* 🎧 GÓC ÂM NHẠC: ba bài hát của nhạc sĩ Phạm Tuyên (video YouTube do thầy Phong chọn), nghe ngay trong trang bằng khung phát của YouTube.
   Khung phát chỉ tải khi học sinh bấm nghe, mỗi lúc một bài, nên máy yếu vẫn nhẹ. Trang không chép lời bài hát. Đĩa than / băng cát-xét vẽ bằng CSS nên rất nhẹ. */
import React, { useEffect, useRef, useState } from 'react';
import ICON from './img/icon.png';   // 0 đèn ông sao, 1 voi con, 7 chim bồ câu

const SONGS = [
  { id: 'lNHGsFhmraI', kind: 'disc', name: 'Chiếc Đèn Ông Sao', by: 'Kênh: Nhạc Sĩ Phạm Tuyên Official', en: 'A cheerful song that children sing with star lanterns at the Mid-Autumn Festival.', vi: 'Bài hát vui tươi các em thường hát khi rước đèn ông sao dịp Tết Trung thu.', c: '#d0302c', d: '#ffd24a', pic: 0 },
  { id: 'U-Kwd0b_QG4', kind: 'tape', name: 'Chú Voi Con Ở Bản Đôn', by: 'Nhạc và lời: Phạm Tuyên', en: 'A lovely song about a little elephant in Ban Don, in the Central Highlands.', vi: 'Bài hát đáng yêu về một chú voi con ở Bản Đôn, Tây Nguyên.', c: '#2c7a48', d: '#ffe9a0', pic: 1 },
  { id: 'SpK4hTcVDqE', kind: 'disc', name: 'Như Có Bác Trong Ngày Đại Thắng', by: 'Bản thu lịch sử · 14h ngày 30/04/1975', en: 'A historical song of 1975, a symbol of joy and peace for the whole country.', vi: 'Ca khúc lịch sử năm 1975, biểu tượng của niềm vui và hòa bình trên cả nước.', c: '#a8842c', d: '#fff4cc', pic: 7 }
];
const CSS = `@keyframes mcQuay{to{transform:rotate(360deg)}}
.mc-spin{animation:mcQuay 4s linear infinite;animation-play-state:paused}
.mc-card:hover .mc-spin,.mc-card:focus-within .mc-spin,.mc-card[data-on="1"] .mc-spin{animation-play-state:running}
@media (prefers-reduced-motion:reduce){.mc-spin{animation:none}}`;

const Pic = ({ i, w }) => <span className="block" style={{ width: w, height: w, backgroundImage: `url(${ICON})`, backgroundSize: '800% auto', backgroundPosition: `${(i / 7) * 100}% 50%`, backgroundRepeat: 'no-repeat' }} />;
const Disc = ({ s }) => (
  <div className="relative mx-auto" style={{ width: 214, height: 150 }} aria-hidden="true">
    <div className="absolute left-0 top-0 border-4 border-black" style={{ width: 150, height: 150, background: s.c, boxShadow: `inset 0 0 0 5px ${s.d}` }}><span className="absolute left-[5px] top-[40px]"><Pic i={s.pic} w={62} /></span></div>
    <div className="mc-spin absolute rounded-full border-4 border-black" style={{ width: 138, height: 138, right: 0, top: 6, background: 'repeating-radial-gradient(circle,#15131c 0 3px,#2b2836 3px 6px)' }}>
      <div className="absolute rounded-full" style={{ inset: 43, background: s.c, boxShadow: `inset 0 0 0 4px ${s.d}` }}><span className="absolute left-1/2 top-[5px] -translate-x-1/2 font-pixel text-black leading-none" style={{ fontSize: 13 }}>♪</span><span className="absolute rounded-full bg-black" style={{ width: 8, height: 8, left: '50%', top: '50%', margin: -4 }} /></div>
    </div>
  </div>);
const Tape = ({ s }) => (
  <div className="relative mx-auto border-4 border-black" style={{ width: 196, height: 128, margin: '11px auto', background: s.c, boxShadow: `inset 0 0 0 4px ${s.d}` }} aria-hidden="true">
    <div className="absolute flex items-center justify-center bg-amber-50" style={{ left: 16, right: 16, top: 13, height: 36, borderBottom: `6px solid ${s.d}` }}><Pic i={s.pic} w={34} /></div>
    <div className="absolute flex items-center justify-between bg-slate-950 px-3" style={{ left: 34, right: 34, top: 55, height: 38, border: '3px solid #000' }}>
      {[0, 1].map(i => <span key={i} className="mc-spin block rounded-full bg-white" style={{ width: 28, height: 28, border: '7px dashed #6b6476' }} />)}
    </div>
    <div className="absolute bg-black/50" style={{ left: 50, right: 50, bottom: 4, height: 14 }} />
  </div>);

export function MusicCorner({ Sound, onLesson }) {
  const [on, setOn] = useState('');   // bài đang phát: đĩa của bài đó quay
  const box = useRef(null), cur = SONGS.find(s => s.id === on);
  useEffect(() => {   // đưa khung phát vào tầm mắt, không để đầu trang dính che mất
    if (!on || !box.current) return; const hd = document.querySelector('header'), top = hd && getComputedStyle(hd).position === 'sticky' ? hd.offsetHeight : 0;
    window.scrollTo(0, Math.max(0, window.scrollY + box.current.getBoundingClientRect().top - top - 8));
  }, [on]);
  const play = id => { Sound.stopVoice(); if (id === on) { setOn(''); return; } setOn(id); };
  return (
    <section className="p-3 sm:p-5" data-music>
      <style>{CSS}</style>
      <div className="border-4 border-yellow-300 bg-black/60 px-4 py-3 text-center shadow-[6px_6px_0_#000]">
        <h2 className="font-pixel text-3xl sm:text-4xl leading-none text-yellow-300">🎧 GÓC ÂM NHẠC</h2>
        <p className="mt-2 text-[17px] leading-snug" lang="en">Listen to three songs by Pham Tuyen, the musician of childhood.</p>
        <p className="text-[16px] leading-snug text-sky-200">Nghe ba bài hát của nhạc sĩ Phạm Tuyên ngay tại đây. Em chọn một bài rồi bấm ▶ (cần có mạng).</p>
      </div>
      {cur && <div ref={box} data-player={cur.id} className="mt-5 mx-auto max-w-3xl border-4 border-yellow-300 bg-black shadow-[6px_6px_0_#000]">
        <div className="flex items-center gap-2 px-3 py-2 bg-indigo-950 border-b-4 border-yellow-300"><p className="flex-1 min-w-0 font-pixel text-xl sm:text-2xl leading-tight text-yellow-300">🎵 {cur.name}</p>
          <button type="button" data-stop onClick={() => play(cur.id)} className="font-pixel text-xl min-h-[44px] px-3 bg-slate-800 text-white shadow-[0_0_0_2px_#fff]">■ Dừng</button></div>
        <div className="relative w-full" style={{ paddingTop: '56.25%', minHeight: 200 }}>
          <iframe key={cur.id} className="absolute inset-0 w-full h-full" style={{ border: 0 }} src={`https://www.youtube-nocookie.com/embed/${cur.id}?autoplay=1&playsinline=1&rel=0`} title={'Nghe bài ' + cur.name} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        </div>
        <p className="px-3 py-2 text-[14px] text-slate-300">Bấm nút ▶ trong khung nếu nhạc chưa tự phát. Không nghe được? <a className="underline text-sky-200 inline-block py-1" href={'https://www.youtube.com/watch?v=' + cur.id} target="_blank" rel="noopener noreferrer">Mở trên YouTube ↗</a></p>
      </div>}
      <div className="grid gap-5 mt-5 md:grid-cols-3">
        {SONGS.map((s, i) => (
          <article key={s.id} data-on={on === s.id ? 1 : 0} data-song={s.id} className="mc-card flex flex-col border-4 border-white bg-slate-900 p-4 shadow-[6px_6px_0_#000]">
            {s.kind === 'disc' ? <Disc s={s} /> : <Tape s={s} />}
            <h3 className="mt-3 font-pixel text-2xl leading-tight text-yellow-300">{i + 1}. {s.name}</h3>
            <p className="text-sm text-slate-300">{s.by}</p>
            <p className="mt-2 text-[17px] leading-snug" lang="en">{s.en}</p>
            <p className="mt-1 mb-4 text-[15px] leading-snug text-sky-200">{s.vi}</p>
            <button type="button" data-play={s.id} aria-pressed={on === s.id} onClick={() => play(s.id)} aria-label={(on === s.id ? 'Dừng bài ' : 'Nghe bài ') + s.name} className={`mt-auto font-pixel text-2xl min-h-[52px] px-3 text-center leading-none text-white ${on === s.id ? 'bg-slate-700 shadow-[inset_-3px_-3px_0_#1e293b,inset_3px_3px_0_#94a3b8,0_0_0_3px_#000,0_0_0_5px_#fff]' : 'bg-red-600 shadow-[inset_-3px_-3px_0_#7f1d1d,inset_3px_3px_0_#f87171,0_0_0_3px_#000,0_0_0_5px_#fff]'}`}>{on === s.id ? '■ ĐANG PHÁT · DỪNG' : '▶ NGHE NGAY'}</button>
          </article>))}
      </div>
      <div className="mt-6 pb-2 text-center">
        <button type="button" data-music-next onClick={() => { Sound.play('click'); onLesson(); }} className="font-pixel text-2xl min-h-[52px] px-6 bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,inset_3px_3px_0_#fff2b0,0_0_0_3px_#000,0_0_0_5px_#fff]">⚔️ VÀO LUYỆN TẬP TỔNG HỢP →</button>
        <p className="mt-4 text-[13px] text-slate-400">Tên bài hát trong truyện: giọng đọc tiếng Việt VAIS-1000 (giấy phép CC BY 4.0), ghép qua Piper.</p>
      </div>
    </section>);
}
