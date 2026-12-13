/* ========================= PHẦN 2: GIẢI MÃ 4 BÁU VẬT NGÀY CƯỚI ========================= */
// Nguyên văn bài đọc, mỗi dòng một câu (dòng chứa bằng chứng được tô vàng). Dòng 0 là tiêu đề; đoạn 1 = dòng 1; đoạn 2 = dòng 2–8.
const SENTENCES = [
  'SOMETHING OLD, SOMETHING NEW',
  'In America, most brides follow an old saying from England about what to wear or carry on the wedding day: “Something old, something new, something borrowed, something blue.”',
  'A bride wears something old to remember her family and the past.',
  'Some brides wear their mother’s wedding dress or her jewellery.',
  'Something new brings good luck and hope for a happy future with her husband.',
  'It may be the dress, but often it is a pair of new shoes.',
  'Something borrowed, such as a friend’s scarf or ring, shows that the bride has friends and family who want to help her.',
  'Something blue is a sign of trust between the couple.',
  'Today, some brides paint their nails light blue to follow this tradition.'
];
// 4 món đồ may mắn: tên, ý nghĩa, ví dụ, câu bằng chứng
const ITEMS = [
  { en: 'Something old', mean: 'Past / Family', vi: 'nhớ gia đình và quá khứ', ex: 'mother’s dress, jewellery', icon: '💍', s: [2, 3] },
  { en: 'Something new', mean: 'Good luck / Future', vi: 'may mắn, hy vọng tương lai hạnh phúc', ex: 'a pair of new shoes', icon: '👠', s: [4, 5] },
  { en: 'Something borrowed', mean: 'Help / Support', vi: 'bạn bè, gia đình muốn giúp đỡ cô dâu', ex: 'a friend’s scarf or ring', icon: '🧣', s: [6] },
  { en: 'Something blue', mean: 'Trust', vi: 'niềm tin giữa cô dâu và chú rể', ex: 'light blue nails', icon: '💅', s: [7, 8] }
];
const VOCAB = {
  'brides': { type: 'n. (số nhiều)', vi: 'các cô dâu' },
  'old saying': { type: 'n. phr.', vi: 'câu nói xưa, câu tục ngữ' },
  'carry': { type: 'v.', vi: 'mang theo, cầm theo' },
  'jewellery': { type: 'n.', vi: 'đồ trang sức' },
  'good luck': { type: 'n. phr.', vi: 'sự may mắn' },
  'happy future': { type: 'n. phr.', vi: 'tương lai hạnh phúc' },
  'borrowed': { type: 'adj. / V-ed', vi: 'được mượn, đi mượn' },
  'scarf': { type: 'n.', vi: 'khăn quàng' },
  'sign of trust': { type: 'n. phr.', vi: 'dấu hiệu của sự tin tưởng' },
  'couple': { type: 'n.', vi: 'cặp đôi (cô dâu và chú rể)' }
};
const VOCAB_RE = /\b(brides|old saying|carry|jewellery|good luck|happy future|borrowed|scarf|sign of trust|couple)\b/gi;
const OPT4 = ['jewellery', 'shoes', 'borrowed', 'trust'];
const QUESTIONS = [
  { type: 'tf', q: 'The saying “Something old, something new, something borrowed, something blue” comes from England.', answer: 'True', ev: 1,
    explain: 'Đúng. Các cô dâu ở Mỹ làm theo một **câu nói xưa** (old saying) **from England** — có nguồn gốc từ nước Anh.' },
  { type: 'tf', q: 'Today, some brides paint their nails red to follow the “something blue” tradition.', answer: 'False', ev: 8,
    explain: 'Sai. Ngày nay một số cô dâu sơn móng tay màu **xanh nhạt** (light blue), không phải màu đỏ.' },
  { type: 'gap', q: 'Some brides wear their mother’s wedding dress or her ____ as “something old”.', options: OPT4, answer: 'jewellery', ev: 3,
    explain: '“Something old” có thể là váy cưới của mẹ hoặc **đồ trang sức** (jewellery) của mẹ.' },
  { type: 'gap', q: '“Something new” may be the dress, but it is often a pair of new ____.', options: OPT4, answer: 'shoes', ev: 5,
    explain: '**It may be the dress, but often it is a pair of new shoes** — món đồ mới thường là **một đôi giày mới**.' },
  { type: 'mc', q: 'What do “something old” and “something new” mean?', options: [
      'Old: remembering her family and the past; New: good luck and hope for a happy future.',
      'Old: showing that she is rich; New: a new house for the couple.',
      'Old: a sign of trust; New: help from her friends.',
      'Old: good luck; New: remembering her family.'],
    answer: 'Old: remembering her family and the past; New: good luck and hope for a happy future.', ev: [2, 4],
    explain: 'Đồ cũ giúp cô dâu **nhớ gia đình và quá khứ**; đồ mới mang lại **may mắn** (good luck) và hy vọng về **tương lai hạnh phúc** (happy future).' },
  { type: 'mc', q: 'What do “something borrowed” and “something blue” show?', options: [
      'Borrowed: friends and family want to help her; Blue: trust between the couple.',
      'Borrowed: she has no money; Blue: she likes the sea.',
      'Borrowed: good luck; Blue: remembering the past.',
      'Borrowed: a new future; Blue: her mother’s dress.'],
    answer: 'Borrowed: friends and family want to help her; Blue: trust between the couple.', ev: [6, 7],
    explain: 'Đồ **đi mượn** (borrowed), như **khăn quàng** (scarf) hay nhẫn của bạn, cho thấy bạn bè và gia đình muốn giúp cô dâu; màu xanh là **dấu hiệu của sự tin tưởng** (sign of trust) giữa **cặp đôi** (couple).' }
];
const vocabOf = w => VOCAB[w] || VOCAB[Object.keys(VOCAB).find(k => k.toLowerCase() === String(w).toLowerCase())];
