/* =====================================================================
   GRAMMAR — khung chung cho mọi chủ điểm ngữ pháp (23/12/2026)
   Trang ngữ pháp trong Cinematic Reading (menu ngoài: tab ✏️ Grammar). Mỗi chủ điểm 1 thư mục src/topics/<tên>: data.js (chữ, câu hỏi), look.jsx (ảnh, cảnh), cards.jsx (4 thẻ), stations.jsx (4 trạm), voices.js. build.py đổi @topic theo chủ điểm
   Dùng chung với các bài đọc: ví xu, cửa hàng skin, trứng + thú cưng, Fever, nhiệm vụ ngày (juice/), 2 game của arcade/ và luân lưu của sports/.
   Giọng nhân vật ở Cốt truyện là mp3 thu sẵn, KHÔNG dùng Web Speech API. Mỗi tab là 1 component, chỉ tab đang mở mới chạy (rời tab là gỡ vòng vẽ + phím).
   ===================================================================== */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { TOPIC, BANK, UI } from '@topic/data.js';
import { DEFAULT_ASSETS, AssetModal, useImages } from './assets.jsx';
import { Sound } from './sound.js';
import { getP, setP } from './progress.js';
import { JuiceHeader, Juice } from './juice/Juice.jsx';
import Story from './story/Story.jsx';
import Academy from './academy/Academy.jsx';
import Quiz from './Quiz.jsx';
import Hub from './arcade/Hub.jsx';
import Sports from './sports/Sports.jsx';

const TABS = [['story', '1.', UI.story, 'Cốt Truyện'], ['academy', '2.', '📚', UI.academy || 'Học Viện Ngữ Pháp'], ['quiz', '3.', ...UI.quiz], ['arcade', '4.', '🕹️', 'Khu Vui Chơi']];
const HASH = { story: '#cot-truyen', academy: '#hoc-vien', quiz: '#luyen-tap', arcade: '#khu-vui-choi' };
const NOVOC = {};
function ArcadeTab() {
  const [pen, setPen] = useState(false), qs = useMemo(() => BANK, []);
  if (pen) return <><div className="max-w-4xl mx-auto px-3 pt-3"><button type="button" data-back-hub className="font-pixel text-xl min-h-[44px] px-3 bg-indigo-900 text-white shadow-[0_0_0_3px_#fff]" onClick={() => { Sound.play('click'); setPen(false); }}>⬅️ Đổi Game</button></div><Sports lessonId={TOPIC.id} questions={qs} vocab={NOVOC} Sound={Sound} only="pen" offline /></>;
  const card = (
    <div data-card="pen" className="bg-gradient-to-b from-red-700 to-blue-900 border-4 border-white shadow-[6px_6px_0_#000] p-3 flex flex-col">
      <div className="border-4 border-black bg-black/40 text-center py-2 text-5xl">⚽</div><p className="font-pixel text-3xl text-yellow-300 leading-none mt-2">ĐẤU TRƯỜNG 2 ĐỘI</p><p className="font-pixel text-lg text-white/80 leading-none">PENALTY · TEAM RED vs TEAM BLUE</p>
      <p className="text-[14px] text-white mt-1 flex-1">Đá luân lưu 11m: hai đội thay phiên trả lời. Đúng thì được chọn góc sút Trái, Giữa hoặc Phải. Có thể đấu với máy.</p>
      <button type="button" className="font-pixel text-2xl mt-3 min-h-[48px] bg-yellow-300 text-amber-950 shadow-[inset_-3px_-3px_0_#b88a10,0_0_0_3px_#000,0_0_0_5px_#fff]" data-play="pen" onClick={() => { Sound.play('click'); setPen(true); }}>▶ CHƠI NGAY</button>
    </div>);
  return <Hub lessonId={TOPIC.id} questions={qs} vocab={NOVOC} Sound={Sound} only={['meteor', 'whack']} extra={card} title="🕹️ KHU VUI CHƠI & ĐẤU TRƯỜNG" note={UI.hubNote} />;
}
function App() {
  const [tab, setTab] = useState(() => TABS.map(t => t[0]).find(k => HASH[k] === location.hash) || 'story'), [assets, setAssets] = useState(DEFAULT_ASSETS), [modal, setModal] = useState(false), [muted, setMuted] = useState(Sound.muted), [P, setPr] = useState(() => getP(TOPIC.id));
  const [hero, setHero0] = useState(() => { try { return localStorage.getItem('rq-grammar-hero'); } catch (e) { return null; } }), { imgs, errors } = useImages(assets), close = useCallback(() => setModal(false), []);
  const setHero = h => { setHero0(h); try { localStorage.setItem('rq-grammar-hero', h); } catch (e) { /* bỏ qua */ } };
  const save = part => setPr(setP(TOPIC.id, part));
  const go = k => { if (k === tab) return; Sound.play('swoosh'); setTab(k); window.scrollTo(0, 0); };
  useEffect(() => { try { history.replaceState(null, '', location.pathname + location.search + HASH[tab]); } catch (e) { /* bỏ qua */ } }, [tab]);
  const icon = 'font-pixel text-xl min-h-[44px] min-w-[44px] px-2 inline-flex items-center justify-center whitespace-nowrap bg-slate-800 text-white shadow-[0_0_0_3px_#fff] hover:bg-slate-700';
  return (
    <div className="min-h-screen bg-[#07060f] text-slate-100 bg-dots">
      <header className="sticky top-0 z-40 flex flex-wrap items-center gap-2 px-3 py-2 bg-black border-b-4 border-white">
        <a href="../index.html#grammar" className={icon} aria-label="Về danh sách Grammar">◀<span className="hidden 2xl:inline ml-1">Grammar</span></a>
        <nav className="flex shadow-[0_0_0_3px_#fff] mr-auto" aria-label="Chọn phần">{TABS.map(([k, n, ic, t]) => <button key={k} type="button" aria-pressed={tab === k} data-tab={k} onClick={() => go(k)} aria-label={`${n} ${t}`} className={`font-pixel text-lg xl:text-xl 2xl:text-2xl min-h-[44px] px-2 2xl:px-3 leading-tight ${tab === k ? 'bg-yellow-300 text-amber-950' : 'bg-slate-800 text-slate-200 hover:text-white'}`}>{n} {ic}<span className="hidden md:inline"> {t}</span></button>)}</nav>
        <JuiceHeader />
        <button type="button" className={icon} onClick={() => { Sound.play('click'); setModal(true); }} aria-label="Cài đặt ảnh" data-assets-btn>🖼️<span className="hidden 2xl:inline ml-1">Cài đặt ảnh</span></button>
        <button type="button" className={icon} aria-pressed={muted} aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'} onClick={() => { const m = !muted; Sound.setMuted(m); setMuted(m); if (!m) Sound.play('click'); }}>{muted ? '🔇' : '🔊'}</button>
      </header>
      <p className="md:hidden text-center font-pixel text-xl text-yellow-300 pt-2 leading-none">{TABS.find(t => t[0] === tab)[3].toUpperCase()}</p>
      <main className="mx-auto max-w-6xl pb-8">
        {tab === 'story' ? <Story daXem={P.story || localStorage.getItem('rq-gv') === '1'} imgs={imgs} hero={hero} setHero={setHero} onFinish={() => { save({ story: 1 }); Juice.win(); go('academy'); }} />
          : tab === 'academy' ? <Academy imgs={imgs} P={P} save={save} onPractice={() => go('quiz')} />
          : tab === 'quiz' ? <Quiz imgs={imgs} P={P} save={save} go={go} /> : <ArcadeTab />}
      </main>
      {modal && <AssetModal assets={assets} setAssets={setAssets} errors={errors} onClose={close} />}
    </div>
  );
}
createRoot(document.getElementById('root')).render(<App />);
