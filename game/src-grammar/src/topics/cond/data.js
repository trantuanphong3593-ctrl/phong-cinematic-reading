/* CHỦ ĐIỂM: CONDITIONAL SENTENCES (Loại 1, Loại 2, Unless) — toàn bộ nội dung dạy và câu hỏi (thầy sửa chữ ở đây, không cần đụng tới mã game).
   Câu hỏi: { k: nhóm, q, options, answer, explain }. Nhóm: t1 (Loại 1), t2 (Loại 2), un (Unless), mx (dấu phẩy, nhận biết loại).
   Sửa câu tiếng Anh nào có giọng đọc (SCENES, LEC, MACH, SORT, PAIRS, BUGS) thì chạy lại: python3 gen-voice.py cond */
export const TOPIC = { id: 'np-conditionals', en: 'Conditional Sentences', vi: 'Câu Điều Kiện Loại 1 & 2', story: 'The IF-Machine', storyVi: 'Cỗ Máy Dự Đoán Tương Lai' };
export const UI = {
  story: '🧪', quiz: ['⚔️', 'Luyện Tập Sửa Máy'], win: 'SỬA MÁY XONG!', again: '↺ SỬA MÁY LẠI', toQuiz: '⚔️ VÀO LUYỆN TẬP SỬA MÁY ▶', q: '🔧', ask: '⚡ NỐI MẠCH: chọn dạng đúng', pick: 'Chọn bạn đồng hành cùng Mèo Khoa Học Leo:', hubNote: 'Cùng bộ câu hỏi Câu Điều Kiện · điểm cao lưu trên máy này',
  best: 'Không sai câu nào! Em xứng đáng làm kỹ sư trưởng của IF-Machine.', ok: 'Máy chạy lại rồi! Làm lại các câu sai để lấy huy hiệu nhé!', lose: 'Đừng lo! Xem lại Bài Giảng rồi quay lại sửa máy tiếp.'
};
const Q = (k, q, options, explain) => ({ gr: 'CONDITIONALS', k, type: 'mc', q, options, answer: options[0], explain });   // đáp án đúng luôn viết ĐẦU TIÊN, game tự xáo
export const BANK = [
  Q('t1', 'If it ____ tomorrow, we will stay at home. (rain)', ['rains', 'will rain', 'rained', 'would rain'], 'Loại 1: vế If dùng hiện tại đơn → it rains, không có will.'),
  Q('t1', 'If she ____ hard, she will pass the exam. (study)', ['studies', 'will study', 'study', 'would study'], 'Vế If dùng hiện tại đơn, she → studies.'),
  Q('t1', 'If you ____ now, you will catch the bus. (run)', ['run', 'will run', 'ran', 'would run'], 'Vế If của Loại 1 dùng hiện tại đơn: you run.'),
  Q('t1', 'If Ben ____ his homework early, he will play games with us. (finish)', ['finishes', 'finish', 'will finish', 'finished'], 'Ben là số ít → finishes, và vế If không có will.'),
  Q('t1', 'If we ____ the bus, we will be late for school. (miss)', ['miss', 'will miss', 'would miss', 'missed'], 'Vế kết quả có will → vế If dùng hiện tại đơn: miss.'),
  Q('t1', 'If you eat too much ice cream tonight, you ____ a stomach ache. (have)', ['will have', 'would have', 'had', 'having'], 'Vế If ở hiện tại đơn → vế kết quả: will + have.'),
  Q('t1', 'If it is sunny this Sunday, we ____ to the beach. (go)', ['will go', 'would go', 'went', 'going'], 'Chuyện có thể xảy ra → Loại 1: will go.'),
  Q('t1', 'If I see Mina tomorrow, I ____ her the news. (tell)', ['will tell', 'would tell', 'told', 'telling'], 'If I see (hiện tại đơn) → I will tell.'),
  Q('t1', 'If you practise every day, you ____ win the contest next month.', ['can', 'were', 'did', 'have'], 'Vế kết quả Loại 1: will / can / may + động từ nguyên mẫu.'),
  Q('t1', 'We will have a picnic if the weather ____ nice this weekend. (be)', ['is', 'will be', 'were', 'would be'], 'If đứng sau vẫn dùng hiện tại đơn: is.'),
  Q('t1', 'Leo will be happy if you ____ him a fish tomorrow. (give)', ['give', 'will give', 'gave', 'would give'], 'will be ở vế kết quả → vế If: you give.'),
  Q('t1', 'My mum will be angry if I ____ home late tonight. (come)', ['come', 'will come', 'came', 'would come'], 'Sau if không dùng will: if I come.'),
  Q('t1', "If he doesn't sleep now, he ____ tired tomorrow. (be)", ['will be', 'would be', 'was', 'were'], 'doesn’t sleep là hiện tại đơn → kết quả: will be.'),
  Q('t2', 'If I ____ a bird, I would fly to the moon. (be)', ['were', 'am', 'will be', 'would be'], 'Loại 2 giả định: to be dùng were cho mọi chủ ngữ.'),
  Q('t2', 'If I ____ you, I would study harder. (be)', ['were', 'am', 'will be', 'would be'], 'If I were you: tôi không thể là bạn → Loại 2.'),
  Q('t2', 'If she ____ a magic wand, she would help everyone. (have)', ['had', 'has', 'will have', 'would have'], 'Không có đũa thần thật → Loại 2: had.'),
  Q('t2', 'If we ____ on Mars, we would wear spacesuits every day. (live)', ['lived', 'live', 'will live', 'would live'], 'Mình không sống trên Sao Hỏa → Loại 2: lived.'),
  Q('t2', 'If he ____ taller, he would play basketball. (be)', ['were', 'is', 'will be', 'would be'], 'would play ở vế kết quả → vế If: were.'),
  Q('t2', 'If cats ____ English, Leo would be a teacher. (speak)', ['spoke', 'speak', 'will speak', 'speaked'], 'Loại 2 dùng V2: speak → spoke. Tiếc là chỉ có ta nói được, meo!'),
  Q('t2', 'If I were a fish, I ____ in the sea all day. (swim)', ['would swim', 'will swim', 'swam', 'swim'], 'If I were… → would + động từ nguyên mẫu: would swim.'),
  Q('t2', 'If I had one million dollars, I ____ a big house. (buy)', ['would buy', 'will buy', 'bought', 'buy'], 'had là V2 giả định → would buy.'),
  Q('t2', 'If dinosaurs were alive today, people ____ very scared. (be)', ['would be', 'will be', 'were', 'are'], 'Khủng long không còn sống → Loại 2: would be.'),
  Q('t2', 'If Mina had wings, she ____ fly to school.', ['could', 'can', 'will', 'may'], 'Loại 2: would / could + động từ nguyên mẫu.'),
  Q('t2', 'I would travel around the world if I ____ rich. (be)', ['were', 'am', 'will be', 'would be'], 'If đứng sau vẫn dùng were trong Loại 2.'),
  Q('t2', 'What would you do if you ____ a ghost? (see)', ['saw', 'see', 'will see', 'would see'], 'would you do → vế If dùng V2: saw.'),
  Q('t2', 'If today were Sunday, we ____ at school. (not be)', ["wouldn't be", "won't be", "weren't", "aren't"], 'Hôm nay không phải Chủ nhật → Loại 2: wouldn’t be.'),
  Q('un', '____ you hurry, you will be late.', ['Unless', 'If', 'Because', 'So'], 'Trừ khi em nhanh lên, em sẽ trễ: Unless = If … not.'),
  Q('un', 'Unless it ____, we will play football tomorrow. (rain)', ['rains', "doesn't rain", 'will rain', "won't rain"], 'Unless đã mang nghĩa “không” → động từ khẳng định: rains.'),
  Q('un', 'Unless you ____, you will miss the bus. (run)', ['run', "don't run", 'will run', 'ran'], 'Sau Unless không dùng don’t, cũng không dùng will: run.'),
  Q('un', '“Unless you study, you will fail.” = If you ____, you will fail.', ["don't study", 'study', "won't study", "didn't study"], 'Unless you study = If you don’t study.'),
  Q('un', "“If you don't water the plant, it will die.” = ____ you water the plant, it will die.", ['Unless', 'If', 'When', 'So'], 'If … not = Unless + động từ khẳng định.'),
  Q('un', "Leo won't share his fish ____ you say “please”.", ['unless', 'because', 'so', 'but'], 'Leo sẽ không chia cá, trừ khi em nói “please”.'),
  Q('un', 'Unless she ____ an umbrella, she will get wet. (take)', ['takes', "doesn't take", 'will take', 'take'], 'she → takes; sau Unless dùng khẳng định.'),
  Q('un', "I can't see the board unless I ____ my glasses. (wear)", ['wear', "don't wear", 'will wear', 'wore'], 'can’t là hiện tại → unless I wear.'),
  Q('un', 'Câu nào ĐÚNG?', ['Unless you hurry, you will be late.', "Unless you don't hurry, you will be late.", 'Unless you will hurry, you will be late.', 'Unless you hurried, you will be late.'], 'Unless + hiện tại đơn khẳng định: Unless you hurry.'),
  Q('un', 'Unless có nghĩa là gì?', ['If … not', 'If … and', 'because', 'when'], 'Unless = If … not (trừ khi, nếu không).'),
  Q('mx', 'Câu nào đặt dấu phẩy ĐÚNG?', ['If it rains, we will stay at home.', 'If it rains we will, stay at home.', 'We will stay at home, if it rains.', 'If, it rains we will stay at home.'], 'If đứng trước: dấu phẩy nằm cuối vế If.'),
  Q('mx', 'Câu nào ĐÚNG khi if đứng sau?', ['I will help you if you ask me.', 'I will help you, if you ask me.', 'I will help you if you will ask me.', 'I would help you if you ask me.'], 'If đứng sau: không dấu phẩy, và vế if không có will.'),
  Q('mx', '“If I were an astronaut, I would live on the moon.” là câu gì?', ['Loại 2: giả định', 'Loại 1: có thể xảy ra', 'Thì quá khứ đơn', 'Thì tương lai đơn'], 'were + would → Loại 2, chuyện không có thật ở hiện tại.'),
  Q('mx', '“If we recycle more, we will help the Earth.” là câu gì?', ['Loại 1: có thể xảy ra', 'Loại 2: giả định', 'Thì quá khứ đơn', 'Câu bị động'], 'recycle + will → Loại 1, chuyện có thể xảy ra.'),
  Q('mx', 'Sửa lỗi: “If I will have time, I will call you.” → If I ____ time, I will call you.', ['have', 'had', 'will have', 'would have'], 'KHÔNG dùng will trong vế If: If I have time.')
];
export const KIND = { t1: 'Loại 1', t2: 'Loại 2', un: 'Unless', mx: 'Dấu phẩy & nhận biết' };
export const QUIZ_MIX = ['t1', 't1', 't1', 't2', 't2', 't2', 'un', 'un'];   // 8 câu của Luyện Tập Sửa Máy

/* ---------- 4 cảnh Cốt truyện ---------- who: hero | leo | machine. holo: màn chiếu; after: lời thoại sau khi nối mạch */
export const SCENES = [
  { bg: 'lab', name: 'CẢNH 1 · PHÒNG THÍ NGHIỆM', lines: [
    { who: 'machine', en: 'Beep! Error! My IF circuits are jammed!', vi: 'Bíp! Lỗi rồi! Mạch IF của tôi bị kẹt!' },
    { who: 'hero', en: 'Professor Leo! The IF-Machine is broken!', vi: 'Giáo sư Leo ơi! Cỗ máy IF-Machine hỏng rồi!' },
    { who: 'leo', en: 'Oops! I spilled my milk on it. Help me fix it, please!', vi: 'Ối! Ta lỡ làm đổ sữa lên máy. Giúp ta sửa với!' }], cta: '🔧 BẮT ĐẦU SỬA MÁY' },
  { bg: 'lab', name: 'CẢNH 2 · MẠCH LOẠI 1: CÓ THẬT', holo: 'rain', lines: [
    { who: 'leo', en: 'Circuit one is for real things. Look at those dark clouds!', vi: 'Mạch số 1 dành cho chuyện có thật. Nhìn đám mây đen kìa!' }],
    asks: [{ en: 'If it rains tomorrow, we _______ (stay) at home.', options: ['will stay', 'would stay', 'stayed'], answer: 'will stay', okEn: 'If it rains tomorrow, we will stay at home.', okVi: 'Loại 1: chuyện CÓ THỂ xảy ra. If + hiện tại đơn, kết quả: will + động từ nguyên mẫu.', badVi: 'Ngày mai mưa là chuyện có thể xảy ra, nên vế kết quả dùng will + động từ nguyên mẫu.' }] },
  { bg: 'park', name: 'CẢNH 3 · MẠCH LOẠI 2: GIẢ ĐỊNH', fly: true, lines: [
    { who: 'leo', en: 'Circuit two is for dreams. Welcome to Dream Park!', vi: 'Mạch số 2 dành cho ước mơ. Chào mừng đến Công viên Giấc Mơ!' },
    { who: 'hero', en: 'Wow! The moon is so big! But I am not a bird.', vi: 'Oa! Mặt trăng to quá! Nhưng mình đâu phải là chim.' }],
    asks: [{ who: 'hero', en: 'If I were a bird, I _______ (fly) to the moon!', options: ['would fly', 'will fly', 'flew'], answer: 'would fly', okEn: 'If I were a bird, I would fly to the moon!', okVi: 'Loại 2: chuyện GIẢ ĐỊNH, không có thật. To be dùng WERE cho mọi chủ ngữ, kết quả: would + động từ nguyên mẫu.', badVi: 'Mình không phải là chim, đây là chuyện giả định. Vế If có were thì vế kết quả dùng would.' }] },
  { bg: 'lab', name: 'CẢNH 4 · CHỐT MẠCH CUỐI', end: true, lines: [
    { who: 'machine', en: 'Beep! One last error! Please find the bug!', vi: 'Bíp! Còn một lỗi cuối cùng! Hãy tìm con bọ!' }],
    asks: [{ ask: '🐞 LỖI KINH ĐIỂN: bấm vào chỗ sai', en: 'If she will study hard, she will pass.', bug: { s: ['If', 'she', 'will study', 'hard,', 'she', 'will', 'pass.'], w: 2, tip: 'Chỗ này đúng rồi. Hãy soi động từ nằm trong vế If!' }, options: ['studies', 'study', 'studied'], answer: 'studies', okEn: 'If she studies hard, she will pass.', okVi: 'Vế If KHÔNG có will. Loại 1 dùng hiện tại đơn, she → studies.', badVi: 'Vế kết quả có will pass → Loại 1, vế If dùng hiện tại đơn và nhớ chủ ngữ she.' }],
    after: [
      { who: 'machine', en: 'Beep! All circuits are green! I can see the future!', vi: 'Bíp! Mọi mạch đã xanh! Tôi nhìn thấy tương lai rồi!' },
      { who: 'leo', en: 'If you study with me, you will be a grammar hero!', vi: 'Nếu em học cùng ta, em sẽ trở thành siêu nhân ngữ pháp!' }], cta: '📚 VÀO HỌC VIỆN NGỮ PHÁP' }
];

/* ---------- Bước 1: câu ví dụ trong 4 thẻ bài giảng ---------- [tiếng Anh, tiếng Việt] */
export const LEC = {
  a1: ['If it rains, we will stay at home.', 'Nếu trời mưa, chúng ta sẽ ở nhà.'], a2: ['We will stay at home if it rains.', 'Chúng ta sẽ ở nhà nếu trời mưa.'],
  b2: ['If you study hard, you can pass the test.', 'Nếu em học chăm, em có thể đậu bài kiểm tra.'], b3: ['If we hurry, we may catch the bus.', 'Nếu mình nhanh lên, có thể mình sẽ kịp xe buýt.'],
  c1: ['If I were you, I would study harder.', 'Nếu tôi là bạn, tôi sẽ học chăm hơn.'], c2: ['If she had wings, she could fly.', 'Nếu cô ấy có cánh, cô ấy có thể bay. (Thật ra cô ấy không có cánh.)'],
  d1: ['Unless you hurry, you will be late.', 'Trừ khi em nhanh lên, em sẽ trễ.'], d2: ["If you don't hurry, you will be late.", 'Nếu em không nhanh lên, em sẽ trễ.']
};
/* ---------- Trạm 1: khóa = loại (1|2) + vị trí If (f = trước, l = sau). b = chữ trên từng khối ---------- */
export const MACH = {
  '1f': { b: { If: 'If', S1: 'it', V1: 'rains', S2: 'we', M: 'will', V: 'stay', C: 'at home.' }, vi: 'Nếu trời mưa, chúng ta sẽ ở nhà.', e2: 'If you study hard, you can pass the test.' },
  '1l': { b: { S2: 'We', M: 'will', V: 'stay', C: 'at home', If: 'if', S1: 'it', V1: 'rains.' }, vi: 'Chúng ta sẽ ở nhà nếu trời mưa.', e2: 'You can pass the test if you study hard.' },
  '2f': { b: { If: 'If', S1: 'I', V1: 'were you', S2: 'I', M: 'would', V: 'study', C: 'harder.' }, vi: 'Nếu tôi là bạn, tôi sẽ học chăm hơn.', e2: 'If she had wings, she could fly.' },
  '2l': { b: { S2: 'I', M: 'would', V: 'study', C: 'harder', If: 'if', S1: 'I', V1: 'were you.' }, vi: 'Tôi sẽ học chăm hơn nếu tôi là bạn.', e2: 'She could fly if she had wings.' }
};
const IFC = ['If', 'S1', 'V1'], MAIN = ['S2', 'M', 'V', 'C'], say = (M, a) => a.map(k => M.b[k]).join(' ');
export const machText = k => (k[1] === 'f' ? say(MACH[k], IFC) + ', ' + say(MACH[k], MAIN) : say(MACH[k], MAIN) + ' ' + say(MACH[k], IFC));
/* ---------- Trạm 2: [câu, loại, giải thích] ---------- */
export const SORT = [
  ['If I finish my homework, I will play games.', 1, 'finish + will: làm xong bài là chuyện có thể xảy ra.'],
  ['If I were a cat, I would sleep all day.', 2, 'were + would: em không phải là mèo, đây là giả định.'],
  ['If it is sunny tomorrow, we will go to the beach.', 1, 'is + will: ngày mai nắng là chuyện có thể xảy ra.'],
  ['If I had a time machine, I would meet a dinosaur.', 2, 'had + would: làm gì có cỗ máy thời gian!'],
  ["If you don't hurry, you will miss the bus.", 1, 'don’t hurry + will: chuyện dễ xảy ra lắm nhé!'],
  ['If fish had legs, they would run on the beach.', 2, 'had + would: cá không có chân, đây là giả định.']
];
/* ---------- Trạm 3: [vế If, vế kết quả, loại, giải thích] ---------- */
export const PAIRS = [
  ['If it rains tomorrow,', 'we will stay at home.', 1, 'Loại 1: rains → will stay.'],
  ['If I were a bird,', 'I would fly to the moon.', 2, 'Loại 2: were → would fly.'],
  ['If you study hard,', 'you will pass the exam.', 1, 'Loại 1: study → will pass.'],
  ['If she had a robot,', 'it would clean her room.', 2, 'Loại 2: had → would clean.']
];
/* ---------- Trạm 4: fix = các bước sửa; mỗi bước { vị trí từ sai (đếm từ 0): { opts (đầu tiên là đúng), why } }. Bước có 2 vị trí = sửa chỗ nào cũng được ---------- */
export const BUGS = [
  { s: ['If', 'it', 'will rain,', 'I', 'stay', 'home.'], fix: [{ 2: { opts: ['rains,', 'would rain,', 'rained,'], why: 'Vế If không có will: If it rains. Nhưng máy vẫn báo đỏ, còn 1 chỗ nữa!' } }, { 4: { opts: ['will stay', 'would stay', 'stayed'], why: 'will phải nằm ở vế kết quả: If it rains, I will stay home.' } }], tip: 'Chỗ này đúng rồi. will có được đứng trong vế If không nhỉ?' },
  { s: ['If', 'I', 'am', 'a', 'bird,', 'I', 'would', 'fly.'], fix: [{ 2: { opts: ['were', 'will be', 'would be'], why: 'Em không phải là chim → giả định Loại 2, to be dùng were.' } }], tip: 'Có would fly là Loại 2 rồi. Soi động từ to be trong vế If!' },
  { s: ['She', 'would', 'pass', 'if', 'she', 'studies', 'harder.'], fix: [{ 5: { opts: ['studied', 'will study', 'study'], why: 'would pass đi với V2: studied (Loại 2).' }, 1: { opts: ['will', 'could', 'did'], why: 'studies đi với will: She will pass if she studies harder (Loại 1).' } }], tip: 'Hai động từ này không cùng một loại. Tìm chỗ làm chúng “lệch pha”!' },
  { s: ['Unless', 'you', "don't hurry,", 'you', 'will', 'be', 'late.'], fix: [{ 2: { opts: ['hurry,', "won't hurry,", 'will hurry,'], why: 'Unless đã có nghĩa “không”, nên bỏ don’t: Unless you hurry.' }, 0: { opts: ['If', 'When', 'So'], why: 'Có don’t thì dùng If: If you don’t hurry, you will be late.' } }], tip: 'Unless = If … not. Vậy trong câu đang có mấy chữ “không”?' }
];
/* mọi câu đúng có thể ghép ra ở Trạm 4 */
const fixedAll = b => b.fix.reduce((ws, step) => ws.flatMap(w => Object.keys(step).map(k => w.map((x, i) => (i === +k ? step[k].opts[0] : x)))), [b.s]).map(w => w.join(' '));
export const LEO_READS = [...Object.values(LEC).map(x => x[0]), ...Object.keys(MACH).flatMap(k => [machText(k), MACH[k].e2]), ...SORT.map(x => x[0]), ...PAIRS.map(x => x[0] + ' ' + x[1]), ...BUGS.flatMap(fixedAll)].filter((x, i, a) => a.indexOf(x) === i);
