/* ========================= PHẦN 2: CHUYÊN GIA PHỐI MÀU 16-BIT ========================= */
// Nguyên văn bài đọc, mỗi dòng một câu (câu chứa bằng chứng được tô vàng). Dòng 0 là tiêu đề (Claude đặt, bài gốc không có tiêu đề).
// Đoạn mở đầu = dòng 1–2; 4 phần có tiêu đề nhỏ: phòng ăn 3 (tiêu đề) + 4–5, phòng ngủ 6 + 7–8, phòng học 9 + 10–11, phòng khách 12 + 13–14.
const SENTENCES = [
  'Colours for a Comfortable Home',
  'The colours you paint the rooms in your house can make you more comfortable.',
  'The following colours can help you to eat, sleep, study and relax in your own home.',
  'The dining room',
  'The colour orange can make you feel hungrier at mealtime.',
  'It also encourages more interesting talk between family members.',
  'The bedroom',
  'The perfect colour for your bedroom is blue.',
  'It is a very relaxing colour, and can make you feel happier and more positive when you wake up in the morning.',
  'The study',
  'Yellow is a good colour for this room: it makes you feel happier and helps you to think.',
  'It also makes dark spaces a little brighter.',
  'The living room',
  'The perfect colour for your living room is pink.',
  'Don’t use such colours as red, purple, and black because they don’t help you to relax.'
];
const VOCAB = {
  'comfortable': { type: 'adj.', vi: 'thoải mái, dễ chịu' },
  'mealtime': { type: 'n.', vi: 'giờ ăn, bữa ăn' },
  'encourages': { type: 'v.', vi: 'khuyến khích, thúc đẩy' },
  'relaxing': { type: 'adj.', vi: 'thư giãn, làm dễ chịu' },
  'positive': { type: 'adj.', vi: 'tích cực, lạc quan' },
  'wake up': { type: 'v. phr.', vi: 'thức dậy' },
  'study': { type: 'n. / v.', vi: 'phòng học (n.); học (v.)' },
  'dark spaces': { type: 'n. phr.', vi: 'những chỗ tối' },
  'brighter': { type: 'adj.', vi: 'sáng hơn' },
  'relax': { type: 'v.', vi: 'thư giãn, nghỉ ngơi' }
};
const VOCAB_RE = /\b(comfortable|mealtime|encourages|relaxing|positive|wake up|study|dark spaces|brighter|relax)\b/gi;
const OPT4 = ['orange', 'blue', 'yellow', 'pink'];
const QUESTIONS = [
  { type: 'tf', q: 'Orange in the dining room can make you feel hungrier and encourages more interesting family talk.', answer: 'True', ev: [4, 5],
    explain: 'Đúng. Màu **cam** (orange) làm em thấy **đói hơn vào giờ ăn** (hungrier at mealtime) và **khuyến khích** (encourages) gia đình trò chuyện thú vị hơn.' },
  { type: 'tf', q: 'Red, purple and black are good colours for the living room because they help you to relax.', answer: 'False', ev: 14,
    explain: 'Sai. Bài đọc khuyên **không dùng** đỏ, tím và đen vì chúng **không giúp em thư giãn** (don’t help you to relax). Phòng khách nên sơn màu **hồng**.' },
  { type: 'gap', q: 'The perfect colour for your bedroom is ____.', options: OPT4, answer: 'blue', ev: 7,
    explain: 'Màu hoàn hảo cho **phòng ngủ** (bedroom) là **xanh dương** (blue) — một màu rất **thư giãn** (relaxing).' },
  { type: 'gap', q: 'The perfect colour for your living room is ____.', options: OPT4, answer: 'pink', ev: 13,
    explain: 'Màu hoàn hảo cho **phòng khách** (living room) là **hồng** (pink).' },
  { type: 'mc', q: 'How can blue make you feel when you wake up in the morning?', options: [
      'Happier and more positive.',
      'Hungrier and more tired.',
      'Sleepy and sad.',
      'Angry and worried.'],
    answer: 'Happier and more positive.', ev: 8,
    explain: 'Màu xanh dương giúp em thấy **vui hơn** (happier) và **tích cực hơn** (more positive) khi **thức dậy** (wake up) vào buổi sáng.' },
  { type: 'mc', q: 'What are the three benefits of yellow in the study?', options: [
      'It makes you happier, helps you to think and makes dark spaces brighter.',
      'It makes you hungrier, more relaxed and sleepy.',
      'It helps you to sleep, eat and talk more.',
      'It makes the room darker, quieter and colder.'],
    answer: 'It makes you happier, helps you to think and makes dark spaces brighter.', ev: [10, 11],
    explain: 'Màu **vàng** ở **phòng học** (study) giúp em **vui hơn**, giúp em **suy nghĩ** (helps you to think) và làm **những chỗ tối** (dark spaces) **sáng hơn** (brighter).' }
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
        className="underline decoration-[3px] decoration-orange-500 underline-offset-4 font-bold text-inherit hover:text-orange-700 rounded">{p}</button>
    : <React.Fragment key={j}>{p}</React.Fragment>);
}
const READ_ID = i => 's' + i;
const ROOMS_P = [[3, [4, 5], '🍽️', 'border-orange-500 bg-orange-50 text-orange-800'], [6, [7, 8], '🛏️', 'border-sky-500 bg-sky-50 text-sky-800'],
  [9, [10, 11], '📚', 'border-yellow-500 bg-yellow-50 text-yellow-800'], [12, [13, 14], '🛋️', 'border-pink-500 bg-pink-50 text-pink-800']];
function Passage({ marks, focus, onWord, cur }) {
  const cls = i => `rounded px-1 transition-colors duration-500 ${marks.includes(i) ? 'bg-yellow-300' : ''} ${focus === i ? 'ring-4 ring-yellow-400 animate-pulse' : ''} ${cur === i ? READING_CLS : ''}`;
  const L = i => <span id={'s' + i} className={cls(i)}><Words text={SENTENCES[i]} onWord={onWord} /></span>;
  return (
    <div className="text-[18px] leading-8 text-slate-900" lang="en" data-paras>
      <h3 className="font-pixel text-3xl text-orange-700 text-center leading-none mb-2">🎨 {L(0)}</h3>
      <p data-para="1" className="indent-6">{[1, 2].map(i => <React.Fragment key={i}>{L(i)} </React.Fragment>)}</p>
      {ROOMS_P.map(([h, ss, icon, c], k) => (
        <div key={h} data-para={k + 2} className={`mt-3 border-l-8 ${c.split(' ').slice(0, 2).join(' ')} px-3 py-1`}>
          <p className={`font-pixel text-2xl leading-none mb-1 ${c.split(' ')[2]}`}>{icon} {L(h)}</p>
          <p>{ss.map(i => <React.Fragment key={i}>{L(i)} </React.Fragment>)}</p>
        </div>))}
    </div>
  );
}
