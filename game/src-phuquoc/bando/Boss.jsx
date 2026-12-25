/* 👑 BOSS UNIT: hỏi lẫn câu của mọi bài trong Unit + câu tới hạn trong 📒 Sổ từ.
   8 máu trùm, 3 tim học sinh. Câu hỏi từng bài: ../lessons/<bài>/quiz.json (tools/quiz.mjs tự trích từ bài). Chỉ tải khi bấm đánh. */
import { khacNghia } from '../src/nhieu.js';
import React, { useEffect, useRef, useState } from 'react';
import { Juice, floatText, shake } from '../src/juice/Juice.jsx';
import { AskCard } from '../src/sotu/SoTu.jsx';
import { setBook, bookRight, bookWrong, dueQuestions, lessonNo } from '../src/sotu/core.js';
import BOOM from '../src/pixelfx/baked/boom.png';
import FIRE from '../src/pixelfx/baked/fireball.png';
import OCTO from './img/boss-octo.png';     // vùng biển (ôn tập)
import TREE from './img/boss-tree.png';     // đồng quê (Unit 4)
import GOLEM from './img/boss-golem.png';   // cao nguyên (Unit 5)
import CLOCK from './img/boss-clock.png';   // thị trấn (Unit 3, 6)
import { TITLES } from '../src/sotu/titles.js';
import { Sound } from './sound.js';

export const HP = 8;
const BOSSES = {   // w, h: cỡ 1 dáng trong ảnh (2 dáng cạnh nhau: đứng yên, trúng đòn)
  octo: { name: 'VUA BẠCH TUỘC', img: OCTO, w: 86, h: 80 },
  tree: { name: 'THẦN CÂY CỔ THỤ', img: TREE, w: 86, h: 79 },
  golem: { name: 'NGƯỜI ĐÁ CAO NGUYÊN', img: GOLEM, w: 89, h: 88 },
  clock: { name: 'QUÁI ĐÁ THÁP ĐỒNG HỒ', img: CLOCK, w: 85, h: 75 }
};
export const bossOf = k => BOSSES[{ R: 'octo', 3: 'clock', 4: 'tree', 5: 'golem', 6: 'clock' }[k] || 'tree'];
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const low = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function BossSprite({ b: BOSS, hit = false, size = 1, lock = false, className = '' }) {
  return <span aria-hidden="true" className={`inline-block pixelated ${className}`} style={{ width: BOSS.w * size, height: BOSS.h * size, backgroundImage: `url(${BOSS.img})`, backgroundSize: `${BOSS.w * 2 * size}px ${BOSS.h * size}px`, backgroundPosition: `${hit ? -BOSS.w * size : 0}px 0`, filter: lock ? 'brightness(0) opacity(.65)' : 'none' }} />;
}
/* Từ dữ liệu bài → danh sách câu hỏi (giống các mini-game) */
function build(d) {
  const out = [], V = d.vocab, ws = Object.keys(V), nm = { L: d.id, V, S: d.sentences };
  d.questions.forEach(q => { const o = q.options && q.options.length ? q.options : ['True', 'False'], opts = q.type === 'tf' ? o : shuffle(o.length > 4 ? [q.answer, ...shuffle(o.filter(x => x !== q.answer)).slice(0, 3)] : o); out.push({ q: q.q.replace(/\*\*/g, ''), opts, ans: q.answer, good: opts.indexOf(q.answer), ev: q.ev, explain: q.explain, evText: [].concat(q.ev).map(i => d.sentences[i]).filter(Boolean).join(' ').replace(/\*\*/g, ''), src: nm }); });
  ws.forEach(w => { const ot = shuffle(ws.filter(x => x !== w && khacNghia(x, w))).slice(0, 3); if (ot.length < 3) return; const vi = V[w].vi, en = Math.random() < 0.5, opts = shuffle(en ? [vi, ...ot.map(x => V[x].vi)] : [w, ...ot]); out.push({ q: en ? `What does “${w}” mean?` : `Từ nào nghĩa là “${vi}”?`, opts, ans: en ? vi : w, good: opts.indexOf(en ? vi : w), word: w, vi, src: nm }); });
  return out;
}
/* Nổ / cầu lửa dựng sẵn, phát 1 lần trên canvas nhỏ */
function play(cv, kind) {
  if (!cv || low) return; const S = kind === 'boom' ? { src: BOOM, w: 55, h: 39, n: 18, c: 4, fps: 24 } : { src: FIRE, w: 36, h: 14, n: 24, c: 4, fps: 40 }, im = new Image();
  im.onload = () => { const g = cv.getContext('2d'); cv.width = S.w; cv.height = S.h; cv.style.opacity = 1; let i = 0; clearInterval(cv._t); cv._t = setInterval(() => { g.clearRect(0, 0, S.w, S.h); if (i >= S.n) { clearInterval(cv._t); cv.style.opacity = 0; return; } g.drawImage(im, i % S.c * S.w, Math.floor(i / S.c) * S.h, S.w, S.h, 0, 0, S.w, S.h); i++; }, 1000 / S.fps); };
  im.src = S.src;
}

export default function Boss({ zone, bg, first, onWin, onClose }) {
  const BOSS = bossOf(zone.k);
  const [st, setSt] = useState('load'), [qs, setQs] = useState([]), [i, setI] = useState(0), [hp, setHp] = useState(HP), [heart, setHeart] = useState(3), [hit, setHit] = useState(false), fx = useRef(null), alive = useRef(true);
  const load = () => {
    setSt('load'); setI(0); setHp(HP); setHeart(3); Juice.resetRun();
    Promise.all(zone.lessons.map(l => fetch(`../lessons/${l.id}/quiz.json`).then(r => (r.ok ? r.json() : null)).catch(() => null))).then(ds => {
      if (!alive.current) return; const got = ds.filter(Boolean); if (!got.length) { setSt('none'); return; }
      const ids = zone.lessons.map(l => l.id), rev = dueQuestions().filter(q => ids.includes(q.L)).slice(0, 4), seen = {}; rev.forEach(q => { seen[q.word || q.q] = 1; });
      /* chia đều: lần lượt mỗi bài 1 câu, xen câu đọc hiểu và từ vựng */
      const piles = shuffle(got).map(d => { const l = shuffle(build(d)), a = l.filter(q => !q.word), w = l.filter(q => q.word), o = []; while (a.length || w.length) { if (a.length) o.push(a.pop()); if (w.length) o.push(w.pop()); } return o; }), turn = []; while (piles.some(x => x.length)) piles.forEach(x => { if (x.length) turn.push(x.shift()); });
      const all = turn.filter(q => { const k = q.word || q.q; if (seen[k]) return false; seen[k] = 1; return true; });   // mỗi từ / câu hỏi 1 lần
      const need = HP + 2; const list = all.slice(0, need - rev.length); rev.forEach(q => list.splice(1 + Math.floor(Math.random() * list.length), 0, q));   /* giữ thứ tự chia đều nên bài nào cũng được hỏi sớm */ setQs(list); setSt('play');
    });
  };
  useEffect(() => { alive.current = true; load(); Juice.playing(true); return () => { alive.current = false; Juice.playing(false); }; }, []);  // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const k = e => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  const q = qs[i];
  const answer = ok => {
    if (q.src) setBook(q.src.L, q.src.V, q.src.S);
    if (ok) { bookRight(q); setHp(h => h - 1); setHit(true); setTimeout(() => alive.current && setHit(false), 700); Sound.play('correct'); setTimeout(() => Sound.play('hit'), 120); play(fx.current, 'boom'); Juice.correct({ at: { x: innerWidth / 2, y: innerHeight * 0.3 } }); }
    else { bookWrong(q); if (Juice.wrong()) setHeart(h => h - 1); Sound.play('wrong'); play(fx.current, 'fire'); }
  };
  const next = () => {
    Sound.play('click');
    if (hp <= 0) { setSt('win'); Sound.play('done'); Juice.win(); onWin(); return; }
    if (heart <= 0 || i + 1 >= qs.length) { setSt('lose'); return; }
    setI(i + 1);
  };
  const B = 'font-pixel text-2xl min-h-[48px] px-4 leading-none shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]';
  return (
    <div className="fixed inset-0 z-[64] bg-black/90 flex items-start sm:items-center justify-center p-2 overflow-y-auto" role="dialog" aria-modal="true" aria-label={'Boss ' + zone.name} data-boss={st} data-hp={hp} data-heart={heart}>
      <div className="w-full max-w-2xl bg-slate-900 border-4 border-white" data-juice-frame>
        <div className="flex items-center gap-2 px-3 py-2 bg-rose-950 border-b-4 border-white">
          <h2 className="font-pixel text-2xl text-yellow-300 flex-1 leading-none">👑 {BOSS.name}<span className="block text-lg text-rose-200">{zone.name}</span></h2>
          <button type="button" className="font-pixel text-2xl min-w-[44px] min-h-[44px] bg-rose-600 text-white shadow-[0_0_0_3px_#fff]" onClick={onClose} aria-label="Thoát trận">✕</button>
        </div>
        <div className="relative h-[150px] sm:h-[200px] overflow-hidden border-b-4 border-white" style={{ backgroundImage: `url(${bg})`, backgroundSize: 'cover', backgroundPosition: 'center', imageRendering: 'pixelated' }}>
          <span className={`absolute left-1/2 bottom-1 ${hit ? 'boss-hit' : 'boss-idle'}`} style={{ marginLeft: -BOSS.w * 0.8 }}><BossSprite b={BOSS} hit={hit || st === 'win'} size={1.6} /></span>
          <canvas ref={fx} width="55" height="39" className="absolute left-1/2 bottom-2 pixelated pointer-events-none" style={{ width: 176, height: 125, marginLeft: -88, opacity: 0 }} />
          <div className="absolute left-2 right-2 top-1 flex items-center gap-2"><div className="flex-1 h-5 border-2 border-white bg-black flex" role="progressbar" aria-valuemin={0} aria-valuemax={HP} aria-valuenow={hp} aria-label="Máu trùm">{Array.from({ length: HP }, (_, k) => <span key={k} className={`flex-1 border-r-2 border-black ${k < hp ? 'bg-rose-500' : 'bg-slate-800'}`} />)}</div>
            <span className="font-pixel text-2xl text-white leading-none" aria-label={`Còn ${heart} tim`}>{'❤️'.repeat(Math.max(0, heart))}{'🖤'.repeat(3 - Math.max(0, heart))}</span></div>
        </div>
        <div className="p-3">
          {st === 'load' && <p className="font-pixel text-2xl text-white text-center py-4">Đang gọi trùm…</p>}
          {st === 'none' && <p className="text-white text-center py-4">Chưa tải được câu hỏi. Kiểm tra mạng rồi thử lại nhé!<br /><button type="button" className={`${B} bg-yellow-300 text-amber-950 mt-3`} onClick={load}>↻ Thử lại</button></p>}
          {st === 'play' && q && <><p className="font-pixel text-xl text-indigo-200 text-center leading-none mb-1">Câu {i + 1}/{qs.length}{q.src ? ` · bài ${lessonNo(q.src.L)} ${TITLES[lessonNo(q.src.L)] || ''}` : ''}</p><AskCard q={q} onAnswer={answer} onNext={next} nextLabel={hp <= 0 ? 'Hạ gục trùm ▶' : 'Đánh tiếp ▶'} /></>}
          {(st === 'win' || st === 'lose') && <div className="text-center py-2" data-boss-end={st}>
            <p className={`font-pixel text-5xl leading-none ${st === 'win' ? 'text-yellow-300' : 'text-rose-300'}`}>{st === 'win' ? '👑 CHIẾN THẮNG!' : 'TRÙM CÒN SỐNG!'}</p>
            <p className="text-white text-[17px] mt-2">{st === 'win' ? (first ? 'Em đã chinh phục vùng này: +50 🪙 và +3 Bánh Quy!' : 'Em lại hạ được trùm. Giỏi lắm!') : `Trùm còn ${hp} máu. Câu em sai đã ghi vào 📒 Sổ từ, ôn lại rồi quay lại nhé!`}</p>
            <div className="flex flex-wrap justify-center gap-4 mt-4"><button type="button" className={`${B} bg-yellow-300 text-amber-950`} onClick={() => { Sound.play('click'); load(); }}>🔁 Đánh lại</button><button type="button" className={`${B} bg-indigo-900 text-white`} onClick={onClose}>🗺️ Về bản đồ</button></div>
          </div>}
        </div>
      </div>
    </div>
  );
}
