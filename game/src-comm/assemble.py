import re
s=open('/home/claude/juice/src/App.jsx').read()
def cut(s,a,b,new=''):
    i=s.index(a); j=s.index(b,i); return s[:i]+new+s[j:]
header='''/* =====================================================================
   BRIGHT FUTURE COMMUNITY FAIR — Bài 36, Lớp 7 · Unit 3 (Community service) · Reading
   Phần 1: Intro canvas 320x180 (4 cảnh): sân trường ngày hội có mây trôi + 2 bạn tình nguyện → ghép 3 dự án (Tutoring, Postcard-to-Help,
     Visit-to-Read) với đúng đối tượng, băng rôn gian hàng hiện biểu tượng → giữ nút "đổi giấy lấy cây & thu hoạch" ở vườn trường
     (Paper-Plant-Exchange + Garden-to-Give) → huy hiệu USEFUL & PROUD + bảng 5 dự án.
     Giọng AI Kokoro: bài đọc bf_isabella, câu hướng dẫn af_heart (tools/gen-comm.py).
   Phần 2: Game bài học "Điều phối viên cộng đồng 16-bit" (Tailwind, 2 cột): bài đọc + 5 thẻ dự án, 2 vòng (ghép nhanh 5 dự án, 4 câu đọc hiểu).
     Phần 3: Luyện tập (Practice.jsx).
   Ảnh: DEFAULT_ASSETS (4 khoá) gắn sẵn ảnh Gemini 16-bit (12/2026, tools/gen-comm-img.py); bạn nữ ôm giấy / bạn nam xách giỏ rau là ảnh riêng (SPR).
     Canvas vẽ gấp đôi (K = 2). Ô ảnh nào giáo viên xoá / tải lỗi thì vẫn dùng tranh pixel tự vẽ.
   Âm thanh retro tự tạo bằng Web Audio (chuông trường 8-bit, đồng xu gây quỹ, cây lớn lên, lật giấy, bấm nút, đúng/sai, nhạc chiến thắng).
   ===================================================================== */'''
s=header+s[s.index('*/',s.index('=====================================================================\n   JUNGLE'))+2:]
assets='''import IMG_FAIR from './img/fair.webp';
import IMG_GARDEN from './img/garden.webp';
import IMG_PAIR from './img/pair.png';
import IMG_ICONS from './img/icons.png';
import IMG_GIRL from './img/girl.png';
import IMG_BOY from './img/boy.png';

/* ------------------------- Ảnh dùng trong game -------------------------
   Để trống = dùng tranh pixel tự vẽ. Có thể điền sẵn đường dẫn ảnh (vd 'img/pair.png') hoặc data URL. */
const DEFAULT_ASSETS = {
  fairCourtyardBg: IMG_FAIR,          // sân trường ngày hội cộng đồng: 5 gian hàng băng rôn trống, cờ dây (16:9) — ảnh Gemini 16-bit
  greenGardenBg: IMG_GARDEN,          // vườn rau trường + bàn đổi giấy lấy cây (16:9)
  studentVolunteerSprite: IMG_PAIR,   // 2 bạn tình nguyện (nữ + nam) — PNG tách nền
  fiveProjectsSprite: IMG_ICONS       // dải ngang 5 ô bằng nhau: Tutoring, Postcard-to-Help, Visit-to-Read, Garden-to-Give, Paper-Plant-Exchange
};
/* Ảnh Gemini dùng riêng trong game (không nằm trong modal ảnh) */
const SPR = {};
Object.entries({ girl: IMG_GIRL, boy: IMG_BOY })
  .forEach(([k, src]) => { if (typeof Image === 'undefined') return; const im = new Image(); im.src = src; SPR[k] = im; });
const ready = k => SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0;
const isDef = (im, key) => !!(im && im.__def && DEFAULT_ASSETS[key]);
const ASSET_INFO = {
  fairCourtyardBg: { name: 'Sân trường ngày hội cộng đồng', hint: 'Ảnh ngang 16:9 (vd 640x360); nửa dưới để trống cho nhân vật' },
  greenGardenBg: { name: 'Vườn rau & trạm đổi giấy lấy cây', hint: 'Ảnh ngang 16:9; bàn đổi giấy bên trái, luống rau bên phải' },
  studentVolunteerSprite: { name: 'Học sinh tình nguyện (tách nền)', hint: 'PNG nền trong suốt, đứng toàn thân' },
  fiveProjectsSprite: { name: 'Bộ biểu tượng 5 dự án', hint: 'PNG dải ngang 5 ô bằng nhau theo thứ tự: Tutoring, Postcard-to-Help, Visit-to-Read, Garden-to-Give, Paper-Plant-Exchange' }
};
'''
import os
for v,f in [('IMG_PAIR','pair.png'),('IMG_ICONS','icons.png'),('IMG_GIRL','girl.png'),('IMG_BOY','boy.png')]:
    if not os.path.exists('src/img/'+f):   # ảnh chưa có → dùng tranh pixel tự vẽ
        assets=assets.replace(f"import {v} from './img/{f}';\n","").replace(f"{v}", "''")
s=cut(s,"import IMG_BAR","/* ------------------------- Lưu trên máy",assets+'\n')
s=s.replace("const LESSON_ID = 'bai-35';","const LESSON_ID = 'bai-36';")
s=s.replace("    weddingBells:","""    coin: () => [0, 0.09, 0.18].forEach((d, i) => { tone('square', 988 + i * 330, 0, 0.07, 0.11, d); tone('square', 1976 + i * 330, 0, 0.18, 0.08, d + 0.05); }),   // đồng xu gây quỹ leng keng
    grow: () => { tone('triangle', 330 + Math.random() * 60, 990, 0.22, 0.1); tone('sine', 1320, 1760, 0.12, 0.04, 0.12); },   // cây lớn lên "tuýt" đi lên
    page: () => { noise(0.09, 3500, 1.2, 0.12); tone('triangle', 700, 1100, 0.05, 0.04); },   // lật / thả giấy
    weddingBells:""",1)
s=cut(s,"/* ========================= TRANH PIXEL BÀI 35","/* ========================= Cài đặt ảnh (Modal)",open('part-intro.jsx').read())
s=cut(s,"/* ========================= PHẦN 2","// Giải thích tiếng Việt" if "// Giải thích tiếng Việt" in s else "function Bold(",open('part-data.jsx').read().rstrip()+'\n\n')
old_p=s[s.index("function Passage("):s.index("const NQ = QUESTIONS.length;")]
new_p='''function Passage({ marks, focus, onWord, cur }) {
  const cls = i => `rounded px-1 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${cur === i ? READING_CLS : ''}`;
  const L = i => <span id={'s' + i} className={cls(i)}><Words text={SENTENCES[i]} onWord={onWord} /></span>;
  return (
    <div className="text-[18px] leading-8 text-slate-900" lang="en" data-paras>
      <p>{L(0)} {L(1)}</p>
      <p className="mt-2 font-semibold">{L(2)}</p>
      <ul className="mt-2 grid gap-2" data-projects>
        {PROJECTS.map(pj => {
          const [name, desc] = SENTENCES[pj.s].split(': ');
          return (
            <li key={pj.name} className={`border-4 ${pj.cls} rounded px-2 py-1 shadow-[3px_3px_0_#0f172a]`} data-card={pj.name}>
              <span id={'s' + pj.s} className={cls(pj.s)}>
                <b className={`font-pixel text-2xl leading-none ${pj.head}`}>{pj.icon} {name}:</b> <Words text={desc} onWord={onWord} />
              </span>
              {pj.s === 7 && <> {L(8)}</>}
            </li>);
        })}
      </ul>
      <p className="mt-3">{L(9)} {L(10)}</p>
    </div>
  );
}

'''
s=s.replace(old_p,new_p)
s=s.replace("  const typeName = { tf: 'True / False', gap: 'Điền số / giờ', mc: 'Trắc nghiệm' }[Q.type];",
"""  const typeName = { proj: 'Vòng 1 · Ghép nhanh 5 dự án', tf: 'Vòng 2 · True / False', mc: 'Vòng 2 · Trắc nghiệm' }[Q.type];
  const newRound = Q.round === 2 && idx === QUESTIONS.findIndex(q => q.round === 2);""",1)
s=s.replace("""            <p className="font-pixel text-lg text-indigo-300">{typeName}</p>""","""            {idx === 0 && <p className="font-pixel text-2xl text-amber-950 bg-yellow-300 border-4 border-black px-2 mb-3 w-max shadow-[4px_4px_0_#000]" data-round1>🤝 VÒNG 1 · GHÉP NHANH 5 DỰ ÁN</p>}
            {newRound && <p className="font-pixel text-2xl text-amber-950 bg-yellow-300 border-4 border-black px-2 mb-3 w-max shadow-[4px_4px_0_#000]" data-round2>🎯 VÒNG 2 · ĐỌC HIỂU</p>}
            <p className="font-pixel text-lg text-indigo-300">{typeName}</p>""",1)
s=s.replace("""              {Q.type === 'gap' || Q.type === 'cloze'""","""              {Q.type === 'proj' ? <><span className="block text-[16px] font-normal text-slate-300 mb-1">Mô tả này là dự án nào? · <i lang="en">Which project is it?</i></span>“{Q.q}”</>
                : Q.type === 'gap' || Q.type === 'cloze'""",1)
s=s.replace("""                  {(Q.type === 'mc' || Q.type === 'cloze') && <span className="font-pixel text-yellow-300 mr-2">{'ABCD'[i]}.</span>}{o}""",
"""                  {(Q.type === 'mc' || Q.type === 'cloze') && <span className="font-pixel text-yellow-300 mr-2">{'ABCD'[i]}.</span>}{Q.type === 'proj' && <span className="mr-2">{PROJECTS[i].icon}</span>}{o}""",1)
s=s.replace("<div className={Q.type === 'mc' ? 'grid gap-2' : 'grid grid-cols-2 gap-2'}","<div className={Q.type === 'mc' || Q.type === 'proj' ? 'grid gap-2' : 'grid grid-cols-2 gap-2'}",1)
s=s.replace("📜 Tờ rơi · Jungle Juice Bar","📜 Bài đọc · Bright Future School").replace("🥤 NHÂN VIÊN PHA CHẾ JUNGLE JUICE BAR","🤝 ĐIỀU PHỐI VIÊN CỘNG ĐỒNG 16-BIT")
s=s.replace("'Xuất sắc! Em đã thành nhân viên pha chế giỏi của Jungle Juice Bar.'","'Xuất sắc! Em đã thành điều phối viên cộng đồng giỏi của trường Bright Future.'")
s=s.replace(">JUNGLE JUICE BAR</h1>",">BRIGHT FUTURE FAIR</h1>")
s=s.replace("total: s.quiz.total || 6","total: s.quiz.total || 9")
s=s.replace("const PRACTICE_TEXTS = SENTENCES;","const PRACTICE_TEXTS = SENTENCES.map(t => (t.includes(': ') ? t.split(': ')[1] : t));   // bỏ tên dự án khỏi câu luyện tập")
for w in ['JUNGLE','Juice','juice','Green Blast','blender','honey','READ,']:
    print(w, len(re.findall(w,s)))
open('src/App.jsx','w').write(s)
