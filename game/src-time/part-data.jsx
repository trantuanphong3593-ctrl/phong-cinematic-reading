/* ========================= PHẦN 2: BẬC THẦY QUẢN LÝ THỜI GIAN 16-BIT ========================= */
// Nguyên văn bài đọc, mỗi dòng một câu (câu chứa bằng chứng được tô vàng). Dòng 0 là tiêu đề (Claude đặt, bài gốc không có tiêu đề); dòng 1–9 = 1 đoạn.
const SENTENCES = [
  'Time Management',
  'We can manage our time effectively by following some of these strategies.',
  'Firstly, it is important to set clear and realistic goals and prioritise tasks accordingly.',
  'This means that you must identify what is the most important and urgent and allocate time and resources accordingly.',
  'Next, creating a schedule or to-do list can be helpful in staying on track and ensuring that all tasks are completed within the time allotted.',
  'Thirdly, it is important to learn to say no to distractions and time-wasting activities such as checking social media.',
  'Instead, you should focus on the task at hand and work efficiently to complete it.',
  'Additionally, taking regular breaks and scheduling time for self-care activities can help increase productivity and prevent burnout.',
  'Finally, it is essential to regularly review and adjust your schedule to ensure that you are making progress towards your goals and accommodating yourself to any working conditions in your life.',
  'By following these tips, you can make the most of your time, be more productive, and achieve success in all aspects of your life.'
];
const VOCAB = {
  'realistic goals': { type: 'n. phr.', vi: 'mục tiêu thực tế (có thể đạt được)' },
  'prioritise': { type: 'v.', vi: 'ưu tiên, sắp xếp theo thứ tự quan trọng' },
  'urgent': { type: 'adj.', vi: 'khẩn cấp, cần làm ngay' },
  'allocate': { type: 'v.', vi: 'phân bổ, dành (thời gian, nguồn lực) cho' },
  'staying on track': { type: 'v. phr.', vi: 'đi đúng hướng, bám sát kế hoạch' },
  'time allotted': { type: 'n. phr.', vi: 'thời gian được phân bổ / đã định' },
  'distractions': { type: 'n. (số nhiều)', vi: 'những thứ gây xao nhãng' },
  'focus on the task at hand': { type: 'v. phr.', vi: 'tập trung vào việc đang làm' },
  'prevent burnout': { type: 'v. phr.', vi: 'ngăn ngừa tình trạng kiệt sức' },
  'review and adjust': { type: 'v. phr.', vi: 'xem lại và điều chỉnh' }
};
const VOCAB_RE = /\b(realistic goals|prioritise|urgent|allocate|staying on track|time allotted|distractions|focus on the task at hand|prevent burnout|review and adjust)\b/gi;
const OPT4 = ['prioritise', 'distractions', 'burnout', 'adjust'];
const QUESTIONS = [
  { type: 'tf', q: 'Taking regular breaks and time for self-care can help increase productivity and prevent burnout.', answer: 'True', ev: 7,
    explain: 'Đúng. **Nghỉ giải lao thường xuyên** (taking regular breaks) và dành thời gian chăm sóc bản thân giúp **tăng năng suất** và **tránh kiệt sức** (prevent burnout).' },
  { type: 'tf', q: 'After you make a schedule, you should never change it.', answer: 'False', ev: 8,
    explain: 'Sai. Bài đọc nói cần **thường xuyên xem lại và điều chỉnh** (regularly review and adjust) lịch trình để tiến tới mục tiêu và thích nghi với hoàn cảnh.' },
  { type: 'gap', q: 'Set clear and realistic goals and ____ tasks accordingly.', options: OPT4, answer: 'prioritise', ev: 2,
    explain: 'Đặt mục tiêu rõ ràng, thực tế và **ưu tiên** (prioritise) công việc cho phù hợp — làm việc quan trọng, khẩn cấp nhất trước.' },
  { type: 'gap', q: 'Learn to say no to ____ and time-wasting activities such as checking social media.', options: OPT4, answer: 'distractions', ev: 5,
    explain: 'Học cách nói không với **những thứ gây xao nhãng** (distractions) và hoạt động lãng phí thời gian như lướt mạng xã hội.' },
  { type: 'mc', q: 'Which is an example of a time-wasting activity in the passage?', options: [
      'Checking social media.',
      'Creating a to-do list.',
      'Taking regular breaks.',
      'Reviewing your schedule.'],
    answer: 'Checking social media.', ev: 5,
    explain: 'Ví dụ về hoạt động lãng phí thời gian trong bài là **lướt mạng xã hội** (checking social media). Ba lựa chọn còn lại đều là chiến lược quản lý thời gian tốt.' },
  { type: 'mc', q: 'Why is creating a schedule or to-do list helpful?', options: [
      'It helps you stay on track and complete all tasks within the time allotted.',
      'It gives you more time to check social media.',
      'It means you never need to take a break.',
      'It makes every task easy and fun.'],
    answer: 'It helps you stay on track and complete all tasks within the time allotted.', ev: 4,
    explain: 'Lịch trình hay danh sách việc cần làm giúp em **đi đúng hướng** (staying on track) và hoàn thành mọi việc trong **thời gian đã định** (time allotted).' }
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
      <h3 className="font-pixel text-3xl text-indigo-800 text-center leading-none mb-2">⏰ {L(0)}</h3>
      <p data-para="1" className="indent-6">{[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => <React.Fragment key={i}>{L(i)} </React.Fragment>)}</p>
      <div className="mt-4 grid gap-1 text-[15px] leading-snug" data-strats>
        {STRATS.map(s => <p key={s.n} className="bg-white/70 border-l-4 border-indigo-400 px-2 py-0.5"><b>{s.icon} {s.n}. {s.en}</b> <span className="text-slate-600" lang="vi">— {s.vi}</span></p>)}
      </div>
    </div>
  );
}
