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
   Bài hát "Something Old, Something New": nhạc 8-bit tự sáng tác; lời là câu vè dân gian nước Anh (phạm vi công cộng) + 2 câu tự viết.
     Có chữ karaoke ở cảnh cuối Intro và khung "Hát theo" dưới bài đọc.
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
# bài hát: dữ liệu + Sound.song
s=s.replace("/* ------------------------- Âm thanh retro + giọng đọc",open('part-song.jsx').read()+"\n/* ------------------------- Âm thanh retro + giọng đọc",1)
i=b.index("    // Giai điệu Auld Lang Syne"); j=b.index("    get singing()",i); j=b.index('\n',j)+1
songapi=b[i:j]
songapi=songapi.replace("    // Giai điệu Auld Lang Syne (dân ca Scotland, lời Robert Burns 1788 — phạm vi công cộng): nhạc 8-bit tự tạo.","    // Bài hát Something Old, Something New: giai điệu tự sáng tác, nhạc 8-bit.")
songapi=songapi.replace("const q = 0.62,","const q = 0.5,")
songapi=songapi.replace("SONG_BASS.forEach((r, k) => [0, 2].forEach(h => { const t = t0 + (1 + k * 4 + h) * q; note('triangle', r, t, q * 1.8, 0.11); note('square', r + 19, t + q, q * 0.5, 0.02); }));",
 "for (let k = 0; k * 4 < beat; k++) { const r = SONG_ROOTS[k % SONG_ROOTS.length]; [0, 2].forEach(h => { const t = t0 + (k * 4 + h) * q; note('triangle', r, t, q * 1.8, 0.11); note('square', r + 16, t + q, q * 0.5, 0.02); }); }")
assert 'SONG_ROOTS' in songapi
s=s.replace("    stopVoice() {",songapi+"    stopVoice() {",1)
s=s.replace("let ac = null, master = null, muted = store.get('rq-muted') === '1', loop = null, noiseBuf = null, voice = null;","let ac = null, master = null, muted = store.get('rq-muted') === '1', loop = null, noiseBuf = null, voice = null, song = null;")
s=s.replace("      if (m) { api.stopLoop(); api.stopVoice(); }","      if (m) { api.stopLoop(); api.stopVoice(); api.songStop(); }")
s=s.replace("    weddingBells:","""    brush: () => { noise(0.08, 5200, 2, 0.08); tone('sine', 1800 + Math.random() * 400, 2600, 0.06, 0.03); },   // cọ sơn móng quẹt nhẹ
    weddingBells:""",1)
# hook karaoke + SongBox
i=b.index("/* ------------------------- Hát theo Auld Lang Syne"); j=b.index("/* ========================= VẼ PIXEL",i)
box=b[i:j].replace("Hát theo Auld Lang Syne","Hát theo Something Old, Something New").replace("🎶 AULD LANG SYNE","🎶 SOMETHING OLD, SOMETHING NEW")
box=box.replace("Bài hát mọi người cùng hát lúc giao thừa (lời Robert Burns, 1788). <i>Auld lang syne</i> là tiếng Scotland, nghĩa là “ngày xưa thân thương”.",
 "Hát câu vè xưa của nước Anh về 4 món đồ may mắn của cô dâu (nhạc 8-bit tự sáng tác).")
box=box.replace("{li === 2 && <p className=\"font-pixel text-base text-red-300 leading-none mb-1\">Điệp khúc</p>}","")
box=box.replace("li === 2 ? 'mt-3 pt-2 border-t-2 border-dashed border-slate-500' : ","")
box=box.replace("bg-red-300 text-red-950","bg-pink-300 text-pink-950")
s=s.replace("/* ========================= VẼ PIXEL",box+"/* ========================= VẼ PIXEL",1)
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
          <SongBox />""",1)
s=s.replace("const PRACTICE_TEXTS = SENTENCES;","const PRACTICE_TEXTS = SENTENCES.slice(1);")
for w in ['JUNGLE','Juice','juice','Green Blast','blender','honey','Auld','SONG_BASS']:
    print(w, len(re.findall(w,s)))
open('src/App.jsx','w').write(s)
