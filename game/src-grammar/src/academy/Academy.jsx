/* 2. 📚 HỌC VIỆN NGỮ PHÁP: dạy lý thuyết trước (Bước 1), thực hành sau (Bước 2) */
import React, { useState } from 'react';
import Lecture from './Lecture.jsx';
import { Station1, Station2, Station3, Station4 } from './Stations.jsx';
import { Juice, floatText } from '../juice/Juice.jsx';
import { Sound } from '../sound.js';
const ST = [[Station1, '⚙️', 'Máy lắp ghép'], [Station2, '🧺', 'Phân loại'], [Station3, '🃏', 'Thẻ đuôi -ed'], [Station4, '🐞', 'Bắt lỗi']];
export default function Academy({ imgs, P, save, onPractice }) {
  const [step, setStep] = useState(1), [s, setS] = useState(0), C = ST[s][0], done = P.st || [];
  const go = k => { if (k === step) return; Sound.play('step'); setStep(k); window.scrollTo(0, 0); };
  const finish = i => { const at = { x: innerWidth / 2, y: innerHeight * 0.35 }; Juice.win(); if (!done.includes(i)) { save({ st: [...done, i] }); Juice.addCoins(5); Sound.play('done'); setTimeout(() => { floatText('+5 🪙 XONG TRẠM ' + (i + 1) + '!', at, '#ffe066', 40); Sound.play('coin'); }, 300); } else { Sound.play('done'); floatText('XONG TRẠM ' + (i + 1) + '!', at, '#8af0a0', 38); } };
  const bar = on => `flex-1 font-pixel text-xl sm:text-3xl leading-tight min-h-[56px] px-2 sm:px-4 border-4 ${on ? 'bg-yellow-300 text-amber-950 border-white' : 'bg-slate-800 text-white border-slate-500'}`;
  return (
    <section className="max-w-5xl mx-auto p-3 sm:p-4" data-academy={step} data-juice-frame-off>
      <div className="flex items-center gap-2 mb-4" role="group" aria-label="Chuyển bước"><button type="button" aria-pressed={step === 1} data-step="1" className={bar(step === 1)} onClick={() => go(1)}>Bước 1: 📖 Bài Giảng <span className="hidden sm:inline">Cơ Bản</span></button><span className="font-pixel text-4xl text-white" aria-hidden="true">→</span><button type="button" aria-pressed={step === 2} data-step="2" className={bar(step === 2)} onClick={() => go(2)}>Bước 2: 🎮 4 Trạm <span className="hidden sm:inline">Tương Tác</span></button></div>
      {step === 1 ? <Lecture imgs={imgs} onDone={() => go(2)} /> : <>
        <div className="grid grid-cols-4 gap-1 sm:gap-2 mb-4" role="group" aria-label="Chọn trạm">{ST.map(([, ic, t], i) => <button key={t} type="button" aria-pressed={s === i} data-st={i + 1} data-done={done.includes(i) ? 1 : 0} onClick={() => { if (i !== s) { setS(i); Sound.play('flip'); } }} className={`border-4 px-1 py-1 min-h-[64px] font-pixel leading-none ${s === i ? 'bg-sky-300 text-sky-950 border-white' : 'bg-slate-800 text-white border-slate-500'}`}><span className="block text-2xl">{ic}{done.includes(i) ? '✅' : ''}</span><span className="block text-lg sm:text-2xl">{t}</span></button>)}</div>
        <C key={s} imgs={imgs} onDone={() => finish(s)} />
        {done.length === 4 ? <div className="text-center mt-6 border-4 border-yellow-300 bg-amber-950 p-3"><p className="font-pixel text-3xl text-yellow-300 leading-none">🎓 TỐT NGHIỆP HỌC VIỆN!</p><button type="button" onClick={onPractice} data-to-quiz className="mt-3 font-pixel text-2xl sm:text-3xl min-h-[52px] px-5 bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]">⚔️ VÀO LUYỆN TẬP PHÁ ÁN ▶</button></div>
          : <p className="text-center text-[15px] text-slate-300 mt-5">Đã xong {done.length}/4 trạm · mỗi trạm thưởng +5 xu lần đầu hoàn thành</p>}
      </>}
    </section>
  );
}
