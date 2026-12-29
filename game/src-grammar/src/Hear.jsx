/* 🔊 Nút nghe câu / từ tiếng Anh bằng giọng Leo (mp3 thu sẵn). Bấm lần nữa thì dừng. Có children thì cả ô là nút. */
import React, { useEffect, useState } from 'react';
import { Sound } from './sound.js';
export default function Hear({ text, className = '', children }) {
  const [, up] = useState(0), on = Sound.reading('leo', text);
  useEffect(() => Sound.onTalk(() => up(n => n + 1)), []);
  useEffect(() => () => { if (Sound.reading('leo', text)) Sound.stopVoice(); }, [text]);
  const ic = Sound.muted ? '🔇' : '🔊', tap = () => (on ? Sound.stopVoice() : Sound.say('leo', text));
  return <button type="button" onClick={tap} data-hear={text} data-on={on ? 1 : 0} aria-label={`Nghe: ${text}`} title={Sound.muted ? 'Đang tắt âm thanh' : 'Nghe'} className={children ? `${className} ${on ? 'ring-4 ring-amber-500' : 'hover:brightness-95'}` : `shrink-0 w-11 h-11 inline-flex items-center justify-center border-4 border-slate-900 text-slate-900 text-[20px] leading-none ${on ? 'bg-amber-400 animate-pulse' : 'bg-white hover:bg-amber-200'} ${className}`}>{children ? <>{children}<span className="block text-[13px] leading-none mt-1" aria-hidden="true">{ic}</span></> : ic}</button>;
}
