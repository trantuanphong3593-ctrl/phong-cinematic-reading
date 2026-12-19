/* PHẦN 5 — 🕹️ KHU VUI CHƠI 5 GAME (16-Bit Arcade Hub). Menu 5 thẻ máy thùng; mỗi game là component riêng (gỡ vòng vẽ, phím khi đổi game).
   Dùng chung câu hỏi của bài (QUESTIONS + VOCAB, xáo lại khi hết) và âm thanh Web Audio. Điểm cao lưu localStorage rq-arcade-<bài>-<game>. Không gửi điểm. */
import { React, useMemo, useState, useQuestions, makeSfx, getHi, GOLD, LEVELS } from './common.jsx';
import TowerDefense from './TowerDefense.jsx';
import Fishing from './Fishing.jsx';
import Meteor from './Meteor.jsx';
import SkyFighter from './SkyFighter.jsx';
import Whack from './Whack.jsx';

const GAMES = [
  { id: 'td', C: TowerDefense, icon: '🏰', name: 'THỦ THÀNH 16-BIT', en: 'TOWER DEFENSE', desc: 'Trả lời đúng để kiếm vàng, xây tháp cung / băng / đại bác, giữ thành qua 5 wave quái vật.', col: 'from-emerald-700 to-emerald-950', unit: '' },
  { id: 'fish', C: Fishing, icon: '🎣', name: 'SĂN CÁ KHỔNG LỒ', en: 'FISHING FRENZY', desc: 'Đúng thì quăng cần: cá nhỏ, cá mập, rương báu… hay giày rách! Chơi đơn 10 lượt hoặc Đỏ vs Xanh.', col: 'from-sky-700 to-sky-950', unit: ' kg' },
  { id: 'meteor', C: Meteor, icon: '☄️', name: 'BẮN THIÊN THẠCH', en: 'METEOR SHOOTER', desc: 'Lái phi thuyền, bắn đúng thiên thạch mang đáp án đúng trước khi nó rơi xuống.', col: 'from-indigo-700 to-slate-950', unit: '' },
  { id: 'sky', C: SkyFighter, icon: '✈️', name: 'BẮN MÁY BAY', en: 'SKY FIGHTER', desc: 'Bay né đạn, hạ đúng máy bay địch mang đáp án đúng để tung sóng xung kích.', col: 'from-cyan-700 to-blue-950', unit: '' },
  { id: 'whack', C: Whack, icon: '🔨', name: 'ĐẬP CHUỘT TỪ VỰNG', en: 'WHACK-A-MOLE', desc: '60 giây! Đập thật nhanh chú chuột cầm biển đáp án đúng, đập nhầm mất tim.', col: 'from-amber-700 to-amber-950', unit: '' }
];

export default function Arcade({ lessonId, questions, vocab, Sound }) {
  const [game, setGame] = useState(null), [ver, setVer] = useState(0);
  const [level, setLevel] = useState(() => { try { return Math.min(3, +localStorage.getItem('rq-arcade-level') || 0); } catch (e) { return 0; } });
  const pickLv = k => { sfx('click'); setLevel(k); try { localStorage.setItem('rq-arcade-level', String(k)); } catch (e) { /* bỏ qua */ } };
  const lvId = LEVELS[level].id;
  const nextQ = useQuestions(questions, vocab), sfx = useMemo(() => makeSfx(Sound), [Sound]);
  const back = () => { sfx('click'); setGame(null); setVer(v => v + 1); };
  if (game) { const G = GAMES.find(x => x.id === game).C; return <G key={game + lvId} lessonId={lessonId} nextQ={nextQ} sfx={sfx} onBack={back} level={level} hiId={`${game}-${lvId}`} />; }
  return (
    <section className="max-w-5xl mx-auto p-3" data-arcade="menu" data-v={ver}>
      <h2 className="font-pixel text-4xl sm:text-5xl text-center text-yellow-300 drop-shadow-[3px_3px_0_#c2410c] leading-none">🕹️ KHU VUI CHƠI 5 GAME</h2>
      <p className="text-center text-slate-300 mt-1 text-[15px]">16-Bit Arcade Hub · câu hỏi lấy từ bài học · điểm cao lưu trên máy này</p>
      <div className="flex flex-wrap justify-center items-center gap-2 mt-3" role="group" aria-label="Chọn mức độ">
        <span className="font-pixel text-2xl text-white">MỨC ĐỘ:</span>
        {LEVELS.map((lv, k) => <button key={lv.id} type="button" data-alevel={lv.id} aria-pressed={level === k} onClick={() => pickLv(k)}
          className={`font-pixel text-xl min-h-[44px] px-3 border-4 ${level === k ? 'bg-yellow-300 text-amber-950 border-white' : 'bg-slate-800 text-white border-slate-500'}`}>{lv.icon} {lv.name}</button>)}
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
        {GAMES.map(g => (
          <div key={g.id} data-card={g.id} className={`bg-gradient-to-b ${g.col} border-4 border-white shadow-[6px_6px_0_#000] p-3 flex flex-col`}>
            <div className="border-4 border-black bg-black/40 text-center py-2 text-5xl">{g.icon}</div>
            <p className="font-pixel text-3xl text-yellow-300 leading-none mt-2">{g.name}</p>
            <p className="font-pixel text-lg text-white/70 leading-none">{g.en}</p>
            <p className="text-[14px] text-white/90 mt-1 flex-1">{g.desc}</p>
            <p className="font-pixel text-xl text-white mt-1">🏆 Kỷ lục: <span data-hi={g.id}>{getHi(lessonId, `${g.id}-${lvId}`)}{g.unit}</span> <span className="text-white/60 text-lg">({LEVELS[level].name})</span></p>
            <button type="button" className={`${GOLD} text-2xl mt-2`} data-play={g.id} onClick={() => { sfx('click'); setGame(g.id); }}>▶ CHƠI NGAY</button>
          </div>))}
      </div>
    </section>
  );
}
