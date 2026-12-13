/* ========================= PHẦN 2: CHUYÊN GIA KHÁM PHÁ LONDON 16-BIT ========================= */
// Nguyên văn bài đọc, mỗi dòng một câu (câu chứa bằng chứng được tô vàng). Dòng 0 là tiêu đề (Claude đặt, bài gốc không có tiêu đề).
// Đoạn 1 = dòng 1–4; đoạn 2 = dòng 5–10; đoạn 3 = dòng 11–14.
const SENTENCES = [
  'London',
  'London, the capital city of England and the United Kingdom, is situated on the River Thames, which meanders through the city.',
  'It is renowned for its numerous bridges.',
  'Among the bridges, the oldest one is London Bridge, which was originally built of wood but reconstructed in stone in 1217.',
  'However, the most unique bridge is Tower Bridge, which was designed to blend in with the nearby Tower of London.',
  'London is a thriving commercial and cultural centre with many significant financial organisations such as the Bank of England and the London Stock Exchange.',
  'They are located in the area called the City.',
  'Docklands, the former port in east London, has been redeveloped as a business centre.',
  'The West End boasts theatres, cinemas, museums, and stores.',
  'Due to the high cost of housing near the city centre, many people working in London prefer to live in the suburbs and commute to work by train or bus.',
  'London’s transportation system is well-connected, with various modes of transportation available, including the red London buses, black taxi cabs, and the London Underground, commonly known as ‘the Tube’!',
  'London is now a cosmopolitan, multicultural city which has attracted people from around the globe.',
  'Although some people from other parts of Britain view it as very noisy and dirty, many others visit London only for the ‘bright lights’ - the theatres round Shaftesbury Avenue or the shops of Oxford Street.',
  'People also take their children to visit Buckingham Palace, where the royal family lives, and the clock tower, from which Big Ben tolls the hour.',
  'Young people, on the other hand, are lured to the pubs and comedy clubs of Covent Garden, live music concerts, and the stalls of Camden market.'
];
const PARAS = [[1, 2, 3, 4], [5, 6, 7, 8, 9, 10], [11, 12, 13, 14]];
const VOCAB = {
  'meanders': { type: 'v. (meander)', vi: 'uốn khúc, chảy quanh co' },
  'renowned': { type: 'adj.', vi: 'nổi tiếng, có tiếng' },
  'reconstructed': { type: 'V-ed (reconstruct)', vi: 'được xây dựng lại' },
  'thriving': { type: 'adj.', vi: 'phát triển mạnh, thịnh vượng' },
  'redeveloped': { type: 'V-ed (redevelop)', vi: 'được tái phát triển, quy hoạch lại' },
  'suburbs': { type: 'n. (số nhiều)', vi: 'vùng ngoại ô' },
  'commute': { type: 'v.', vi: 'đi lại hằng ngày (từ nhà đến nơi làm việc)' },
  'cosmopolitan': { type: 'adj.', vi: 'mang tính quốc tế, có người từ khắp nơi' },
  'multicultural': { type: 'adj.', vi: 'đa văn hoá' },
  'lured': { type: 'V-ed (lure)', vi: 'bị thu hút, bị lôi cuốn' }
};
const VOCAB_RE = /\b(meanders|renowned|reconstructed|thriving|redeveloped|suburbs|commute|cosmopolitan|multicultural|lured)\b/gi;
const OPT4 = ['1217', 'the City', 'the Tube', 'Buckingham Palace'];
const QUESTIONS = [
  { type: 'tf', q: 'London Bridge was originally built of stone.', answer: 'False', ev: 3,
    explain: 'Sai. London Bridge ban đầu làm bằng **gỗ** (wood), rồi mới được **xây dựng lại** (reconstructed) bằng đá năm 1217.' },
  { type: 'tf', q: 'Many people working in London live in the suburbs because housing near the city centre is expensive.', answer: 'True', ev: 9,
    explain: 'Đúng. Vì nhà ở gần trung tâm rất đắt, nhiều người thích sống ở **vùng ngoại ô** (suburbs) và **đi làm** (commute) bằng tàu hoặc xe buýt.' },
  { type: 'gap', q: 'London Bridge was reconstructed in stone in ____.', options: OPT4, answer: '1217', ev: 3,
    explain: 'Cây cầu cổ nhất London được **xây lại bằng đá năm 1217**.' },
  { type: 'gap', q: 'The Bank of England and the London Stock Exchange are located in the area called ____.', options: OPT4, answer: 'the City', ev: [5, 6],
    explain: 'Các tổ chức tài chính lớn như Ngân hàng Anh và Sở Giao dịch Chứng khoán nằm ở khu **the City**.' },
  { type: 'mc', q: 'What was Docklands in the past?', options: [
      'A port in east London.',
      'A royal palace.',
      'A shopping street in the West End.',
      'A market for young people.'],
    answer: 'A port in east London.', ev: 7,
    explain: 'Docklands là **cảng cũ ở phía đông London** (the former port in east London), nay đã được **tái phát triển** (redeveloped) thành trung tâm kinh doanh.' },
  { type: 'mc', q: 'Which places are young people lured to?', options: [
      'The pubs and comedy clubs of Covent Garden and the stalls of Camden market.',
      'Buckingham Palace and the clock tower of Big Ben.',
      'The Bank of England and the London Stock Exchange.',
      'The quiet suburbs outside London.'],
    answer: 'The pubs and comedy clubs of Covent Garden and the stalls of Camden market.', ev: 14,
    explain: 'Giới trẻ **bị thu hút** (lured) tới các quán rượu, câu lạc bộ hài kịch ở **Covent Garden**, các buổi nhạc sống và quầy hàng ở **chợ Camden**.' }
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
  const L = i => <span id={'s' + i} className={`rounded px-1 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${cur === i ? READING_CLS : ''}`}><Words text={SENTENCES[i]} onWord={onWord} /></span>;
  return (
    <div className="text-[18px] leading-8 text-slate-900" lang="en" data-paras>
      <h3 className="font-pixel text-3xl text-red-800 text-center leading-none mb-2">🇬🇧 {L(0)}</h3>
      {PARAS.map((ps, k) => <p key={k} data-para={k + 1} className={`indent-6 ${k ? 'mt-3' : ''}`}>{ps.map(i => <React.Fragment key={i}>{L(i)} </React.Fragment>)}</p>)}
    </div>
  );
}
