/* ========================= PHẦN 2: ĐIỀU PHỐI VIÊN CỘNG ĐỒNG 16-BIT ========================= */
// Nguyên văn bài đọc, mỗi dòng một câu (dòng chứa bằng chứng được tô vàng). Dòng 3–7 là 5 dự án "Tên: mô tả".
const SENTENCES = [
  'Bright Future school has many community activities for students.',
  'The school believes that a good way for students to develop themselves is through community service.',
  'All students can join any of these different projects:',
  'Tutoring: Upper grade students tutor lower grade students.',
  'Postcard-to-Help: Students make and sell postcards to raise money for local children.',
  'Visit-to-Read: Students visit a nursing home monthly and read books to the elderly.',
  'Garden-to-Give: Students grow vegetables and donate them to local schools.',
  'Paper-Plant-Exchange: Students collect paper and exchange it for plants.',
  'They then look after the plants in their school garden.',
  'Students learn that they can help people and the world around them when they do community service.',
  'They feel useful and proud because they do good things.'
];
// 5 dự án: tên, biểu tượng, màu thẻ, câu trong bài, nghĩa tiếng Việt
const PROJECTS = [
  { name: 'Tutoring', icon: '📚', s: 3, cls: 'border-sky-600 bg-sky-50', head: 'text-sky-800', vi: 'Học sinh lớp trên dạy kèm học sinh lớp dưới' },
  { name: 'Postcard-to-Help', icon: '💌', s: 4, cls: 'border-rose-500 bg-rose-50', head: 'text-rose-700', vi: 'Làm và bán bưu thiếp để gây quỹ cho trẻ em địa phương' },
  { name: 'Visit-to-Read', icon: '📖', s: 5, cls: 'border-violet-500 bg-violet-50', head: 'text-violet-800', vi: 'Hằng tháng đến viện dưỡng lão đọc sách cho người cao tuổi' },
  { name: 'Garden-to-Give', icon: '🥕', s: 6, cls: 'border-orange-500 bg-orange-50', head: 'text-orange-700', vi: 'Trồng rau và tặng cho các trường học địa phương' },
  { name: 'Paper-Plant-Exchange', icon: '♻️', s: 7, cls: 'border-emerald-600 bg-emerald-50', head: 'text-emerald-800', vi: 'Gom giấy đổi lấy cây, rồi chăm cây trong vườn trường' }
];
const VOCAB = {
  'community activities': { type: 'n. phr.', vi: 'các hoạt động cộng đồng' },
  'develop themselves': { type: 'v. phr.', vi: 'phát triển bản thân' },
  'community service': { type: 'n. phr.', vi: 'hoạt động phục vụ cộng đồng (tình nguyện)' },
  'tutor': { type: 'v.', vi: 'dạy kèm, phụ đạo' },
  'raise money': { type: 'v. phr.', vi: 'gây quỹ, quyên góp tiền' },
  'nursing home': { type: 'n. phr.', vi: 'viện dưỡng lão' },
  'monthly': { type: 'adv.', vi: 'hằng tháng' },
  'the elderly': { type: 'n. phr.', vi: 'người cao tuổi' },
  'donate': { type: 'v.', vi: 'quyên góp, tặng' },
  'exchange': { type: 'v.', vi: 'đổi, trao đổi' }
};
const VOCAB_RE = /\b(community activities|develop themselves|community service|tutor|raise money|nursing home|monthly|the elderly|donate|exchange)\b/gi;
const PNAMES = PROJECTS.map(p => p.name);
const QUESTIONS = [
  // Vòng 1 · Ghép nhanh 5 dự án: đọc mô tả, chọn đúng tên dự án
  { round: 1, type: 'proj', q: 'Grow vegetables and donate them to local schools.', options: PNAMES, answer: 'Garden-to-Give', ev: 6,
    explain: '**Garden-to-Give**: học sinh trồng rau rồi **quyên góp** (donate) cho các trường học địa phương.' },
  { round: 1, type: 'proj', q: 'Upper grade students tutor lower grade students.', options: PNAMES, answer: 'Tutoring', ev: 3,
    explain: '**Tutoring**: học sinh lớp trên **dạy kèm** (tutor) học sinh lớp dưới.' },
  { round: 1, type: 'proj', q: 'Collect paper and exchange it for plants.', options: PNAMES, answer: 'Paper-Plant-Exchange', ev: [7, 8],
    explain: '**Paper-Plant-Exchange**: gom giấy rồi **đổi** (exchange) lấy cây, sau đó chăm cây trong vườn trường.' },
  { round: 1, type: 'proj', q: 'Make and sell postcards to raise money for local children.', options: PNAMES, answer: 'Postcard-to-Help', ev: 4,
    explain: '**Postcard-to-Help**: làm và bán bưu thiếp để **gây quỹ** (raise money) cho trẻ em địa phương.' },
  { round: 1, type: 'proj', q: 'Visit a nursing home monthly and read books to the elderly.', options: PNAMES, answer: 'Visit-to-Read', ev: 5,
    explain: '**Visit-to-Read**: **hằng tháng** (monthly) đến **viện dưỡng lão** (nursing home) đọc sách cho **người cao tuổi** (the elderly).' },
  // Vòng 2 · 4 câu đọc hiểu
  { round: 2, type: 'tf', q: 'Only upper grade students can join the community projects.', answer: 'False', ev: 2,
    explain: 'Sai. Bài viết: **All students can join** any of these different projects — **tất cả học sinh** đều được tham gia bất kỳ dự án nào. (Học sinh lớp trên chỉ là người dạy kèm trong dự án Tutoring.)' },
  { round: 2, type: 'tf', q: 'In the Visit-to-Read project, students go to the nursing home every month.', answer: 'True', ev: 5,
    explain: 'Đúng. **monthly** = **hằng tháng** (every month): học sinh đến **viện dưỡng lão** mỗi tháng một lần.' },
  { round: 2, type: 'mc', q: 'Where do students look after the plants from the Paper-Plant-Exchange?', options: ['In their school garden.', 'At the nursing home.', 'At local schools.', 'In their classroom.'], answer: 'In their school garden.', ev: 8,
    explain: '**They then look after the plants in their school garden** — đổi giấy lấy cây xong, học sinh **chăm sóc cây trong vườn trường**. (Rau của Garden-to-Give mới được tặng cho các trường địa phương.)' },
  { round: 2, type: 'mc', q: 'How do students feel when they do community service?', options: ['Useful and proud.', 'Tired and bored.', 'Shy and worried.', 'Sad and lonely.'], answer: 'Useful and proud.', ev: 10,
    explain: '**They feel useful and proud because they do good things** — học sinh thấy mình **có ích và tự hào** vì đã làm việc tốt.' }
];
const vocabOf = w => VOCAB[w] || VOCAB[Object.keys(VOCAB).find(k => k.toLowerCase() === String(w).toLowerCase())];
