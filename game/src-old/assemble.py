import re, os
s=open('/home/claude/juice/src/App.jsx').read()
b=open('/home/claude/brit/src/App.jsx').read()
def cut(s,a,b,new=''):
    i=s.index(a); j=s.index(b,i); return s[:i]+new+s[j:]
header='''/* =====================================================================
   SOMETHING OLD, SOMETHING NEW — Bài 37, Lớp 8 · Unit 5 (Our customs and traditions) · Reading
   Phần 1: Intro canvas 320x180 (4 cảnh): phòng chuẩn bị cô dâu (tiêu đề) → chọn lý do mang đồ cũ + đồ mới (mở khoá 2 ô báu vật)
     → lễ đường sân vườn: chọn đồ đi mượn + giữ nút sơn móng tay xanh nhạt (bàn tay pixel, lấp lánh) → bảng 4 món đồ + bài hát.
     Giọng AI Kokoro: bài đọc bf_emma, câu hướng dẫn af_heart (tools/gen-old.py).
   Bài hát "I Do" (911): chỉ nhúng video YouTube do giáo viên chọn (không chép lời / giai điệu) — nút xem MV ở cảnh cuối Intro
     và khung "Nghe bài hát" dưới bài đọc (bấm mới tải video).
   Phần 2: Game bài học "Giải mã 4 báu vật ngày cưới" (Tailwind, 2 cột): bài đọc 2 đoạn, 6 câu hỏi. Phần 3: Luyện tập (Practice.jsx).
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (12/2026, tools/gen-old-img.py). Canvas vẽ gấp đôi (K = 2).
     Ô ảnh nào giáo viên xoá / tải lỗi thì vẫn dùng tranh pixel tự vẽ.
   Âm thanh retro tự tạo bằng Web Audio (chuông cưới 8-bit, lấp lánh mở khoá, cọ sơn, bấm nút, đúng/sai, nhạc chiến thắng).
   ===================================================================== */'''
s=header+s[s.index('*/',s.index('=====================================================================\n   JUNGLE'))+2:]
assets='''import IMG_ROOM from './img/room.webp';
import IMG_GARDEN from './img/garden.webp';
import IMG_BRIDE from './img/bride.png';
import IMG_ITEMS from './img/items.png';
import IMG_HAND from './img/hand.png';
import IMG_NAILS from './img/nails.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/bride.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  bridalRoomBg: IMG_ROOM,          // phòng chuẩn bị cô dâu (16:9) — ảnh Gemini 16-bit
  weddingGardenBg: IMG_GARDEN,     // lễ đường cưới sân vườn (16:9)
  bridePortrait: IMG_BRIDE,        // cô dâu đứng toàn thân — PNG tách nền
  luckyItemsSprite: IMG_ITEMS      // dải ngang 4 ô bằng nhau: Old (trang sức của mẹ), New (giày mới), Borrowed (khăn + nhẫn), Blue (sơn móng xanh)
};
const SPR = {};
Object.entries({ hand: IMG_HAND, nails: IMG_NAILS })   // bàn tay cô dâu + lớp móng xanh nhạt (ảnh Gemini)
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  bridalRoomBg: { name: 'Phòng chuẩn bị cô dâu', hint: 'Ảnh ngang 16:9 (vd 640x360); nửa dưới để trống' },
  weddingGardenBg: { name: 'Lễ đường cưới sân vườn', hint: 'Ảnh ngang 16:9; lối đi giữa để trống cho cô dâu' },
  bridePortrait: { name: 'Cô dâu (tách nền)', hint: 'PNG nền trong suốt, đứng toàn thân' },
  luckyItemsSprite: { name: 'Bộ 4 món đồ may mắn', hint: 'PNG dải ngang 4 ô bằng nhau theo thứ tự: Old, New, Borrowed, Blue' }
};
'''
for v,f in [('IMG_BRIDE','bride.png'),('IMG_ITEMS','items.png'),('IMG_ROOM','room.webp'),('IMG_GARDEN','garden.webp')]:
    if not os.path.exists('src/img/'+f):
        assets=assets.replace(f"import {v} from './img/{f}';\n","").replace(v,"''")
s=cut(s,"import IMG_BAR","/* ------------------------- Lưu trên máy",assets+'\n')
s=s.replace("const LESSON_ID = 'bai-35';","const LESSON_ID = 'bai-37';").replace("const CLASSES = ['7/1', '7/3', '7/7', '7'];","const CLASSES = ['8'];")
# video YouTube "I Do" (911) — link do giáo viên cung cấp 13/12/2026
video=r"""/* ------------------------- Bài hát "I Do" (911) qua YouTube -------------------------
   Link do giáo viên cung cấp (13/12/2026). Chỉ nhúng video gốc trên YouTube, không chép lời hay giai điệu vào game. */
const YT_ID = 'pBTp2RWxq-s';
const YT_EMBED = 'https://www.youtube-nocookie.com/embed/' + YT_ID;
const YT_LINK = 'https://www.youtube.com/watch?v=' + YT_ID;
const YT_TITLE = 'YouTube: I Do – 911';
function VideoBox() {
  const [on, setOn] = useState(false);
  return (
    <div className="mt-4 bg-[#1a0f2a] text-white border-4 border-slate-900 shadow-[4px_4px_0_#0f172a]" data-video>
      <div className="flex items-center gap-2 px-3 py-1 border-b-4 border-slate-900 bg-pink-300 text-pink-950">
        <h3 className="font-pixel text-2xl flex-1 leading-none">🎵 BÀI HÁT “I DO” · 911</h3>
      </div>
      <div className="px-3 py-2">
        <p className="text-[15px] text-slate-200 mb-2">Bài hát đám cưới nổi tiếng của nhóm nhạc Anh 911, nhắc tới câu nói xưa <i lang="en">“Something old, something new, something borrowed, something blue”</i>. Bấm để xem video trên YouTube.</p>
        <div className="relative w-full aspect-video bg-black border-2 border-slate-700">
          {on
            ? <iframe className="absolute inset-0 w-full h-full" src={YT_EMBED + '?autoplay=1&rel=0'} title={YT_TITLE} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
            : <button type="button" data-video-play onClick={() => { Sound.stopVoice(); setOn(true); }} className="absolute inset-0 w-full h-full flex flex-col items-center justify-center gap-2 bg-[radial-gradient(circle,#4a1a3a,#0a0510)] hover:brightness-125">
                <span className="w-16 h-12 rounded-xl bg-red-600 flex items-center justify-center text-3xl shadow-[0_0_0_3px_#000]">▶</span>
                <span className="font-pixel text-xl">Xem MV “I Do” – 911</span>
              </button>}
        </div>
        <a href={YT_LINK} target="_blank" rel="noopener noreferrer" data-yt-link className="inline-flex items-center min-h-[44px] mt-2 px-3 font-pixel text-lg bg-rose-600 text-white border-4 border-slate-900">Mở trên YouTube ↗</a>
        <span className="text-xs text-slate-400 ml-2">Video không hiện? Bấm nút này để xem trên YouTube.</span>
      </div>
    </div>
  );
}

"""
s=s.replace("/* ========================= VẼ PIXEL",video+"/* ========================= VẼ PIXEL",1)
s=cut(s,"/* ========================= TRANH PIXEL BÀI 35","/* ========================= Cài đặt ảnh (Modal)",open('part-intro.jsx').read())
s=cut(s,"/* ========================= PHẦN 2","// Giải thích tiếng Việt",open('part-data.jsx').read().rstrip()+'\n\n')
old_p=s[s.index("function Passage("):s.index("const NQ = QUESTIONS.length;")]
new_p='''function Passage({ marks, focus, onWord, cur }) {
  const L = i => <span id={'s' + i} className={`rounded px-1 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${cur === i ? READING_CLS : ''}`}><Words text={SENTENCES[i]} onWord={onWord} /></span>;
  return (
    <div className="text-[18px] leading-8 text-slate-900" lang="en" data-paras>
      <h3 className="font-pixel text-3xl text-rose-800 text-center leading-none mb-2">💐 {L(0)}</h3>
      <p data-para="1" className="indent-6">{L(1)}</p>
      <p data-para="2" className="indent-6 mt-3">{[2, 3, 4, 5, 6, 7, 8].map(i => <React.Fragment key={i}>{L(i)} </React.Fragment>)}</p>
    </div>
  );
}

'''
s=s.replace(old_p,new_p)
s=s.replace("📜 Tờ rơi · Jungle Juice Bar","📜 Bài đọc · Something Old, Something New").replace("🥤 NHÂN VIÊN PHA CHẾ JUNGLE JUICE BAR","💍 GIẢI MÃ 4 BÁU VẬT NGÀY CƯỚI")
s=s.replace("'Xuất sắc! Em đã thành nhân viên pha chế giỏi của Jungle Juice Bar.'","'Xuất sắc! Em đã giải mã đủ 4 báu vật ngày cưới.'")
s=s.replace(">JUNGLE JUICE BAR</h1>",">SOMETHING OLD, SOMETHING NEW</h1>")
s=s.replace("  const typeName = { tf: 'True / False', gap: 'Điền số / giờ', mc: 'Trắc nghiệm' }[Q.type];","  const typeName = { tf: 'True / False', gap: 'Điền từ', mc: 'Trắc nghiệm' }[Q.type];")
s=s.replace("""          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />""","""          <Passage marks={marks} focus={focus} onWord={openWord} cur={reader.cur} />
          <VideoBox />""",1)
s=s.replace("const PRACTICE_TEXTS = SENTENCES;","const PRACTICE_TEXTS = SENTENCES.slice(1);")
for w in ['JUNGLE','Juice','juice','Green Blast','blender','honey','Auld','SONG','LYRICS','useSong']:
    print(w, len(re.findall(w,s)))
open('src/App.jsx','w').write(s)
