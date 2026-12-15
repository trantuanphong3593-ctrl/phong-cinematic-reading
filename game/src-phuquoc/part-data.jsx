/* ========================= PHẦN 2: HƯỚNG DẪN VIÊN ĐẢO NGỌC 16-BIT ========================= */
// Nguyên văn bài đọc, mỗi dòng một câu (câu chứa bằng chứng được tô vàng). Dòng 0 là tiêu đề (Claude đặt, bài gốc không có tiêu đề).
// Đoạn giới thiệu = dòng 1–8; khung "Tips For Travellers" = dòng 9 (tiêu đề khung) và 10–13 (4 gạch đầu dòng); đoạn cuối = dòng 14–15.
const SENTENCES = [
  'Phu Quoc Island',
  'Phu Quoc is a large and beautiful island in Vietnam.',
  'It has clear blue waters, sandy beaches, and green forests.',
  'Many people visit to enjoy nature, relax, or have fun.',
  'The island has many nice hotels and resorts where visitors can stay.',
  'Fresh seafood is very popular, and people can try different local dishes.',
  'There are many things to do, like swimming, diving, or resting on the beach.',
  'The weather is warm, and the island has a peaceful feeling.',
  'Visitors can also learn about the local culture and enjoy the friendly atmosphere.',
  'Tips For Travellers',
  'Respect local customs by dressing modestly when visiting temples and villages.',
  'Be cautious of jellyfish during certain seasons and follow safety guidelines at beaches.',
  'Explore night markets for delicious seafood and unique souvenirs.',
  'The tropical climate can be humid, so drink plenty of water while exploring the island.',
  'This island is full of hidden beauty waiting to be discovered.',
  'Plan your trip today with TripXL and experience the best of Phu Quoc!'
];
const VOCAB = {
  'sandy beaches': { type: 'n. phr.', vi: 'những bãi cát' },
  'fresh seafood': { type: 'n. phr.', vi: 'hải sản tươi' },
  'peaceful': { type: 'adj.', vi: 'yên bình' },
  'friendly atmosphere': { type: 'n. phr.', vi: 'bầu không khí thân thiện' },
  'local customs': { type: 'n. phr.', vi: 'phong tục địa phương' },
  'dressing modestly': { type: 'v. phr.', vi: 'ăn mặc kín đáo, giản dị' },
  'cautious of jellyfish': { type: 'adj. phr.', vi: 'cẩn thận với sứa biển' },
  'safety guidelines': { type: 'n. phr.', vi: 'hướng dẫn an toàn' },
  'unique souvenirs': { type: 'n. phr.', vi: 'quà lưu niệm độc đáo' },
  'humid': { type: 'adj.', vi: 'ẩm ướt, oi ẩm' }
};
const VOCAB_RE = /\b(sandy beaches|fresh seafood|peaceful|friendly atmosphere|local customs|dressing modestly|cautious of jellyfish|safety guidelines|unique souvenirs|humid)\b/gi;
const OPT4 = ['modestly', 'jellyfish', 'night markets', 'humid'];
const QUESTIONS = [
  { type: 'tf', q: 'The weather on Phu Quoc is warm, and visitors can enjoy a friendly atmosphere.', answer: 'True', ev: [7, 8],
    explain: 'Đúng. Thời tiết **ấm áp** (warm), đảo mang cảm giác **yên bình** (peaceful) và du khách được tận hưởng **bầu không khí thân thiện** (friendly atmosphere).' },
  { type: 'tf', q: 'Visitors never need to worry about jellyfish on Phu Quoc’s beaches.', answer: 'False', ev: 11,
    explain: 'Sai. Bài đọc khuyên **cẩn thận với sứa biển** (be cautious of jellyfish) vào **một số mùa** (during certain seasons) và tuân theo **hướng dẫn an toàn** ở bãi biển.' },
  { type: 'gap', q: 'Respect local customs by dressing ____ when visiting temples and villages.', options: OPT4, answer: 'modestly', ev: 10,
    explain: 'Khi đến chùa và làng, hãy tôn trọng **phong tục địa phương** bằng cách **ăn mặc kín đáo** (dressing modestly).' },
  { type: 'gap', q: 'The tropical climate can be ____, so drink plenty of water while exploring the island.', options: OPT4, answer: 'humid', ev: 13,
    explain: 'Khí hậu nhiệt đới có thể **ẩm** (humid), nên du khách cần **uống nhiều nước** (drink plenty of water).' },
  { type: 'mc', q: 'Where can travellers find delicious seafood and unique souvenirs?', options: [
      'At the night markets.',
      'In the temples and villages.',
      'In the green forests.',
      'At the hotels and resorts.'],
    answer: 'At the night markets.', ev: 12,
    explain: 'Bài đọc khuyên khám phá **chợ đêm** (night markets) để thưởng thức hải sản ngon và mua **quà lưu niệm độc đáo** (unique souvenirs).' },
  { type: 'mc', q: 'Why should visitors drink plenty of water while exploring the island?', options: [
      'Because the tropical climate can be humid.',
      'Because the seafood is very salty.',
      'Because the water is clear and blue.',
      'Because they have to swim every day.'],
    answer: 'Because the tropical climate can be humid.', ev: 13,
    explain: 'Vì khí hậu nhiệt đới có thể rất **ẩm** (humid), du khách dễ mất nước nên cần **uống nhiều nước**.' }
];
const vocabOf = w => VOCAB[w] || VOCAB[Object.keys(VOCAB).find(k => k.toLowerCase() === String(w).toLowerCase())];

// Giải thích tiếng Việt: **từ** → in đậm + gạch chân
function Bold({ text }) {
  return String(text).split(/(\*\*[^*]+\*\*)/).map((p, i) => p.startsWith('**')
    ? <b key={i} className="underline decoration-2 decoration-yellow-300 underline-offset-4">{p.slice(2, -2)}</b>
    : <React.Fragment key={i}>{p}</React.Fragment>);
}
function Words({ text, onWord }) {
  return text.split(VOCAB_RE).map((p, j) => vocabOf(p)
    ? <button key={j} type="button" onClick={e => onWord(p, e.currentTarget)}
        className="underline decoration-[3px] decoration-amber-600 underline-offset-4 font-bold text-inherit hover:text-amber-700 rounded">{p}</button>
    : <React.Fragment key={j}>{p}</React.Fragment>);
}
const READ_ID = i => 's' + i;
function Passage({ marks, focus, onWord, cur }) {
  const cls = i => `rounded px-1 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${cur === i ? READING_CLS : ''}`;
  const L = i => <span id={'s' + i} className={cls(i)}><Words text={SENTENCES[i]} onWord={onWord} /></span>;
  return (
    <div className="text-[18px] leading-8 text-slate-900" lang="en" data-paras>
      <h3 className="font-pixel text-3xl text-cyan-800 text-center leading-none mb-2">🏝️ {L(0)}</h3>
      <p data-para="1" className="indent-6">{[1, 2, 3, 4, 5, 6, 7, 8].map(i => <React.Fragment key={i}>{L(i)} </React.Fragment>)}</p>
      <div data-para="2" className="mt-3 bg-cyan-50 border-4 border-cyan-700 shadow-[4px_4px_0_#155e75] px-3 py-2">
        <p className="font-pixel text-2xl text-cyan-800 leading-none mb-1">🧳 {L(9)}</p>
        <ul className="list-none space-y-1">
          {[10, 11, 12, 13].map(i => <li key={i} className="pl-1">• {L(i)}</li>)}
        </ul>
      </div>
      <p data-para="3" className="indent-6 mt-3">{[14, 15].map(i => <React.Fragment key={i}>{L(i)} </React.Fragment>)}</p>
    </div>
  );
}
