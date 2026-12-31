/* CHỦ ĐIỂM: Wh-Questions, "Detective Leo's Case Files" — toàn bộ nội dung dạy và câu hỏi (thầy sửa chữ ở đây, không cần đụng tới mã game).
   Câu hỏi: { k: nhóm, q, options, answer, explain }. 10 nhóm, mỗi lượt Phá Án lấy mỗi nhóm 1 câu.
   Sửa câu tiếng Anh nào có giọng đọc (SCENES, LEC, WRONG, MACH, SORT, MATCH, BUGS) thì chạy lại: python3 gen-voice.py wh */
export const TOPIC = { id: 'np-wh-questions', en: 'Wh-Questions', vi: 'Câu Hỏi Có Từ Để Hỏi', story: "Detective Leo's Case Files", storyVi: 'Hồ Sơ Thám Tử Mèo Leo' };
export const UI = {
  story: '🔎', quiz: ['⚔️', 'Luyện Tập Phá Án'], win: 'PHÁ ÁN THÀNH CÔNG!', again: '↺ MỞ HỒ SƠ MỚI', toQuiz: '⚔️ VÀO LUYỆN TẬP PHÁ ÁN ▶', q: '🔎', ask: '🔎 CÂU HỎI PHÁ ÁN: chọn đáp án đúng', pick: 'Chọn bạn đồng hành cùng Thám Tử Leo:', hubNote: 'Cùng bộ câu hỏi Wh-questions · điểm cao lưu trên máy này',
  best: 'Không sai câu nào! Ta phong em làm Thám Tử Trưởng.', ok: 'Vụ án đã sáng tỏ! Làm lại các câu sai để lấy huy hiệu nhé!', lose: 'Đừng lo, thám tử nào cũng có lúc bí. Xem lại Bài Giảng rồi điều tra tiếp!'
};
const Q = (k, q, options, explain) => ({ gr: 'WH-QUESTIONS', k, type: 'mc', q, options, answer: options[0], explain });   // đáp án đúng luôn viết ĐẦU TIÊN, game tự xáo
export const BANK = [
  Q('who', '____ is that boy? – He is my brother.', ['Who', 'What', 'When', 'Where'], 'Hỏi về người → Who.'),
  Q('who', '____ is your English teacher? – Mr. Nam.', ['Who', 'Where', 'Why', 'When'], 'Câu trả lời là tên người → Who.'),
  Q('who', '____ did you meet at the party? – I met Lan.', ['Who', 'When', 'Why', 'Where'], 'Lan là người → Who.'),
  Q('who', '____ is making that noise? – My little sister.', ['Who', 'When', 'Where', 'Why'], 'Hỏi ai đang làm ồn → Who.'),
  Q('who', '____ do you sit next to in class? – Minh.', ['Who', 'What', 'When', 'Why'], 'Minh là người → Who.'),
  Q('what', '____ is in your bag? – Some books and a pen.', ['What', 'Who', 'When', 'Why'], 'Sách và bút là đồ vật → What.'),
  Q('what', '____ do you usually have for breakfast? – Bread and milk.', ['What', 'Where', 'Who', 'Why'], 'Hỏi món ăn → What.'),
  Q('what', "____ is your father's job? – He is a doctor.", ['What', 'Where', 'When', 'Who'], 'Hỏi nghề nghiệp (một việc) → What.'),
  Q('what', '____ did she buy yesterday? – A new dress.', ['What', 'Who', 'When', 'Where'], 'Chiếc váy là đồ vật → What.'),
  Q('what', '____ are you doing? – I am drawing a cat.', ['What', 'Where', 'Who', 'When'], 'Hỏi việc đang làm → What.'),
  Q('where', '____ do you live? – In Thu Duc.', ['Where', 'When', 'Who', 'What'], 'Thu Duc là nơi chốn → Where.'),
  Q('where', "____ is my schoolbag? – It's under the table.", ['Where', 'When', 'Who', 'Why'], 'under the table là vị trí → Where.'),
  Q('where', '____ did they go last summer? – To Da Lat.', ['Where', 'When', 'Who', 'Why'], 'Da Lat là nơi chốn → Where.'),
  Q('where', '____ does your uncle work? – In a hospital.', ['Where', 'When', 'Who', 'Which'], 'in a hospital là nơi chốn → Where.'),
  Q('where', '____ can I buy some stamps? – At the post office.', ['Where', 'Who', 'What', 'Which'], 'at the post office là nơi chốn → Where.'),
  Q('when', '____ is your birthday? – In May.', ['When', 'Where', 'Who', 'Why'], 'In May là thời gian → When.'),
  Q('when', '____ does the film start? – At seven thirty.', ['When', 'Where', 'Who', 'What'], 'seven thirty là thời gian → When.'),
  Q('when', '____ did you visit your grandparents? – Last Sunday.', ['When', 'Where', 'Who', 'Which'], 'Last Sunday là thời gian → When.'),
  Q('when', "____ is Teachers' Day in Viet Nam? – On November 20th.", ['When', 'Where', 'Who', 'Why'], 'Ngày tháng là thời gian → When.'),
  Q('when', '____ do we have English? – On Monday and Friday.', ['When', 'Where', 'Who', 'Which'], 'Thứ trong tuần là thời gian → When.'),
  Q('why', '____ are you late? – Because I missed the bus.', ['Why', 'When', 'Where', 'Who'], 'Trả lời bằng Because… → Why.'),
  Q('why', '____ is she crying? – Because she lost her cat.', ['Why', 'Where', 'When', 'Who'], 'Because nêu lý do → Why.'),
  Q('why', '____ do you like English? – Because it is fun.', ['Why', 'When', 'Where', 'Which'], 'Because nêu lý do → Why.'),
  Q('why', 'Why did he stay at home? – ____ he was ill.', ['Because', 'So', 'But', 'Or'], 'Hỏi Why thì trả lời bằng Because.'),
  Q('why', "____ didn't you call me? – Because my phone was broken.", ['Why', 'Who', 'Where', 'Which'], 'Because nêu lý do → Why.'),
  Q('which', '____ do you prefer, tea or milk?', ['Which', 'Who', 'When', 'Where'], 'Chọn 1 trong 2 thứ đã nêu → Which.'),
  Q('which', '____ bag is yours, the red one or the blue one?', ['Which', 'Who', 'Where', 'Why'], 'Chọn trong 2 chiếc cặp → Which.'),
  Q('which', '____ is bigger, a cat or an elephant?', ['Which', 'Who', 'When', 'Why'], 'Chọn 1 trong 2 con → Which.'),
  Q('which', '____ season do you like best: spring, summer, autumn or winter?', ['Which', 'Who', 'When', 'Where'], 'Có danh sách để chọn → Which.'),
  Q('which', '____ way is shorter, this way or that way?', ['Which', 'Who', 'When', 'Why'], 'Chọn 1 trong 2 đường → Which.'),
  Q('often', '____ do you brush your teeth? – Twice a day.', ['How often', 'How many', 'How old', 'How much'], 'Twice a day là số lần lặp lại → How often.'),
  Q('often', '____ does he play football? – Every Saturday.', ['How often', 'How old', 'How many', 'How much'], 'Every Saturday cho biết tần suất → How often.'),
  Q('often', '____ do you go to the library? – Once a week.', ['How often', 'How much', 'How old', 'How many'], 'Once a week là tần suất → How often.'),
  Q('often', '____ does the lesson last? – Forty-five minutes.', ['How long', 'How often', 'How old', 'How many'], 'Forty-five minutes là khoảng thời gian → How long.'),
  Q('often', '____ is your brother? – He is twelve.', ['How old', 'How long', 'How many', 'How often'], 'Hỏi tuổi → How old.'),
  Q('often', '____ do you go to school? – By bike.', ['How', 'How long', 'How old', 'How many'], 'By bike là cách đi → How.'),
  Q('many', '____ students are there in your class? – Forty.', ['How many', 'How much', 'How old', 'How long'], 'students đếm được, số nhiều → How many.'),
  Q('many', '____ books did you read last month? – Three.', ['How many', 'How much', 'How often', 'How old'], 'books đếm được → How many.'),
  Q('many', '____ apples do we need? – Five.', ['How many', 'How much', 'How long', 'How old'], 'apples đếm được → How many.'),
  Q('many', 'How many ____ are there in the box?', ['pens', 'pen', 'water', 'milk'], 'How many + danh từ đếm được SỐ NHIỀU → pens.'),
  Q('many', 'How many ____ do you have?', ['brothers', 'brother', 'money', 'time'], 'How many + danh từ đếm được SỐ NHIỀU → brothers.'),
  Q('much', '____ water do you drink every day? – Two litres.', ['How much', 'How many', 'How old', 'How often'], 'water không đếm được → How much.'),
  Q('much', '____ is this T-shirt? – 100,000 dong.', ['How much', 'How many', 'How long', 'How often'], 'Hỏi giá tiền → How much.'),
  Q('much', '____ milk is there in the bottle? – Only a little.', ['How much', 'How many', 'How often', 'How old'], 'milk không đếm được → How much.'),
  Q('much', '____ money do you have? – Twenty thousand dong.', ['How much', 'How many', 'How old', 'How long'], 'money không đếm được → How much.'),
  Q('much', '____ sugar do you want in your tea? – One spoon, please.', ['How much', 'How many', 'How old', 'How long'], 'sugar không đếm được → How much.'),
  Q('order', 'Câu hỏi nào ĐÚNG trật tự từ?', ['Where do you live?', 'Where you live?', 'Where you do live?', 'Where live you?'], 'Wh-word + do + S + V nguyên mẫu.'),
  Q('order', 'What time ____ up?', ['does she get', 'she gets', 'does she gets', 'she does get'], 'Wh-word + does + S + V nguyên mẫu (get, không phải gets).'),
  Q('order', 'Where ____ yesterday?', ['did you go', 'you went', 'did you went', 'you did go'], 'Quá khứ: Wh-word + did + S + V nguyên mẫu (go).'),
  Q('order', 'Why ____ sad?', ['are you', 'you are', 'do you', 'you do'], 'sad là tính từ nên dùng to be, đặt are TRƯỚC you.'),
  Q('order', 'Câu hỏi nào ĐÚNG?', ['What does he like?', 'What does he likes?', 'What he likes?', 'What do he like?'], 'Có does rồi thì động từ về nguyên mẫu: like.'),
  Q('order', 'Where ____ last night?', ['were you', 'you were', 'did you', 'was you'], 'to be quá khứ: were đứng trước you.')
];
export const KIND = { who: 'Hỏi về người', what: 'Hỏi về vật, việc', where: 'Hỏi nơi chốn', when: 'Hỏi thời gian', why: 'Hỏi lý do', which: 'Hỏi lựa chọn', often: 'Câu hỏi với How', many: 'Hỏi số lượng', much: 'Hỏi lượng, hỏi giá', order: 'Trật tự từ' };
export const QUIZ_MIX = ['who', 'what', 'where', 'when', 'why', 'which', 'often', 'many', 'much', 'order'];   // 10 câu của Luyện Tập Phá Án

/* ---------- 4 cảnh Cốt truyện ---------- who: hero | leo | pip (chuột Pip). clue: steps (dấu chân), clock (đồng hồ + cửa) */
export const SCENES = [
  { bg: 'office', name: 'CẢNH 1 · VĂN PHÒNG THÁM TỬ', gone: true, lines: [
    { who: 'hero', en: 'Detective Leo! Our golden cup is gone!', vi: 'Thám tử Leo ơi! Cúp Vàng của trường biến mất rồi!' },
    { who: 'leo', en: "Don't worry! I have four paws and a lot of questions!", vi: 'Đừng lo! Ta có bốn cái chân và rất nhiều câu hỏi!' },
    { who: 'leo', en: "Good detectives ask good questions. Let's open the case file!", vi: 'Thám tử giỏi là người biết đặt câu hỏi. Mở hồ sơ thôi!' }], cta: '🔎 BẮT ĐẦU ĐIỀU TRA' },
  { bg: 'hall', name: 'CẢNH 2 · DẤU CHÂN HÀNH LANG', clue: 'steps', lines: [
    { who: 'hero', en: 'Look! There are tiny footprints on the floor!', vi: 'Nhìn kìa! Có dấu chân bé xíu trên sàn!' },
    { who: 'leo', en: 'Interesting! We need two questions here.', vi: 'Thú vị đấy! Chỗ này ta cần hai câu hỏi.' }],
    asks: [{ who: 'leo', en: '_______ took the trophy? — And _______ did they hide it?', options: ['Who / Where', 'Where / Who', 'When / Why'], answer: 'Who / Where', okEn: 'Who took the trophy? And where did they hide it?', okVi: 'Who hỏi về người. Where hỏi về nơi chốn.', badVi: 'Ô đầu hỏi AI đã lấy cúp, ô sau hỏi giấu Ở ĐÂU. Từ nào hỏi người, từ nào hỏi nơi chốn?' }],
    after: [{ who: 'hero', en: 'Such tiny feet! It is a mouse!', vi: 'Chân nhỏ xíu thế này! Là một chú chuột!' }] },
  { bg: 'hall', name: 'CẢNH 3 · ĐỒNG HỒ VÀ CÁNH CỬA', clue: 'clock', lines: [
    { who: 'leo', en: 'The clock stopped at six. And look, the door is open!', vi: 'Đồng hồ dừng lúc 6 giờ. Mà nhìn kìa, cửa đang mở!' },
    { who: 'hero', en: "That's strange! Let's ask two more questions.", vi: 'Lạ thật! Mình hỏi thêm hai câu nữa đi.' }],
    asks: [{ who: 'leo', en: '_______ did it happen? — And _______ is the door open?', options: ['When / Why', 'Why / When', 'Who / Which'], answer: 'When / Why', okEn: 'When did it happen? And why is the door open?', okVi: 'When hỏi thời gian. Why hỏi lý do, trả lời bằng Because…', badVi: 'Ô đầu hỏi việc xảy ra LÚC NÀO, ô sau hỏi TẠI SAO cửa mở.' }],
    after: [{ who: 'leo', en: 'It happened at six. The door is open because the cup is too big for a little mouse!', vi: 'Chuyện xảy ra lúc 6 giờ. Cửa mở toang vì cái cúp quá to so với chú chuột nhỏ!' }] },
  { bg: 'office', name: 'CẢNH 4 · CHỐT ÁN', suspect: 'pip', end: true, lines: [
    { who: 'leo', en: 'Hello, little mouse! I have one last question for you.', vi: 'Chào chú chuột nhỏ! Ta còn một câu hỏi cuối cho cậu.' }],
    asks: [{ who: 'leo', ask: '🐞 CÂU HỎI BỊ LỖI: bấm vào chỗ sai', en: 'Where you do live?', bug: { s: ['Where', 'you do', 'live?'], w: 1, tip: 'Chỗ này đúng rồi! Hãy soi thứ tự của you và do.' }, options: ['do you', 'you does', 'are you'], answer: 'do you', okEn: 'Where do you live?', okVi: 'Trợ động từ do đứng TRƯỚC chủ ngữ you: Where do you live?', badVi: 'live là động từ thường nên cần do, và do phải đứng TRƯỚC you.' }],
    after: [
      { who: 'pip', en: 'I live in the golden cup! It is my new house!', vi: 'Tớ sống trong Cúp Vàng! Nhà mới của tớ đấy!' },
      { who: 'hero', en: 'We found our golden cup! And a new friend!', vi: 'Tìm thấy Cúp Vàng rồi! Lại có thêm bạn mới!' },
      { who: 'leo', en: 'Case closed! Good questions always find good answers!', vi: 'Phá án! Hỏi đúng thì sẽ tìm ra câu trả lời đúng!' }], cta: '📚 VÀO HỌC VIỆN NGỮ PHÁP' }
];

/* ---------- Bước 1: câu ví dụ trong 4 thẻ ---------- [tiếng Anh, tiếng Việt] */
export const LEC = {
  who: ['Who is your best friend? – Nam.', 'Bạn thân của bạn là ai? – Nam.'], what: ['What is this? – A magnifying glass.', 'Đây là cái gì? – Một chiếc kính lúp.'], where: ['Where is the library? – On the second floor.', 'Thư viện ở đâu? – Ở tầng hai.'],
  when: ['When is your birthday? – In May.', 'Sinh nhật bạn khi nào? – Tháng Năm.'], why: ['Why are you late? – Because it is raining.', 'Tại sao bạn đến trễ? – Vì trời mưa.'], which: ['Which do you prefer, tea or milk? – Milk.', 'Bạn thích cái nào hơn, trà hay sữa? – Sữa.'],
  how: ['How do you go to school? – By bike.', 'Bạn đi học bằng gì? – Bằng xe đạp.'], many: ['How many books do you have? – Ten.', 'Bạn có bao nhiêu quyển sách? – Mười.'], much: ['How much water do you drink? – Two litres.', 'Bạn uống bao nhiêu nước? – Hai lít.'], price: ['How much is this pen? – Ten thousand dong.', 'Cây bút này bao nhiêu tiền? – Mười nghìn đồng.'],
  often: ['How often do you play chess? – Twice a week.', 'Bạn chơi cờ bao lâu một lần? – Hai lần một tuần.'], long: ['How long is the film? – Two hours.', 'Bộ phim dài bao lâu? – Hai tiếng.'], old: ['How old are you? – I am twelve.', 'Bạn bao nhiêu tuổi? – Tớ mười hai tuổi.'],
  b1: ['Where is Leo?', 'Leo ở đâu?'], b2: ['Where were you yesterday?', 'Hôm qua bạn ở đâu?'], v1: ['What time do you get up?', 'Mấy giờ bạn thức dậy?'], v2: ['Where does she live?', 'Cô ấy sống ở đâu?'], v3: ['When did they arrive?', 'Họ đến khi nào?'], s1: ['Who took the cup?', 'Ai đã lấy chiếc cúp?'],
  y1: ['Where do you live? – I live in Ha Noi.', 'Bạn sống ở đâu? – Tớ sống ở Hà Nội.']
};
export const WRONG = [   // thẻ 4: [câu sai, câu đúng, vì sao]
  ['Where you live?', 'Where do you live?', 'Thiếu trợ động từ do trước chủ ngữ.'], ['Where Leo is?', 'Where is Leo?', 'is phải đứng TRƯỚC chủ ngữ Leo.'],
  ['What does she likes?', 'What does she like?', 'Có does rồi thì động từ về nguyên mẫu, bỏ -s.'], ['How much books do you have?', 'How many books do you have?', 'books đếm được nên dùng How many.']
];
/* ---------- Trạm 1: khóa = v|b (động từ thường | to be) + h|q (hiện tại | quá khứ). b: [khối, nhãn, chữ] ---------- */
const M = (b, vi, e2, ans) => ({ b, vi, e2, ans });
export const MACH = {
  vh: M([['W', 'Wh-word', 'Where'], ['A', 'trợ động từ', 'do'], ['S', 'S', 'you'], ['V', 'V nguyên mẫu', 'live?']], 'Bạn sống ở đâu?', 'What does she like?', 'I live in Ha Noi.'),
  vq: M([['W', 'Wh-word', 'Where'], ['A', 'trợ động từ', 'did'], ['S', 'S', 'you'], ['V', 'V nguyên mẫu', 'go?']], 'Bạn đã đi đâu?', 'When did they arrive?', 'I went to the park.'),
  bh: M([['W', 'Wh-word', 'Where'], ['B', 'to be', 'is'], ['S', 'S', 'Leo?']], 'Leo ở đâu?', 'Why are you sad?', 'He is in his office.'),
  bq: M([['W', 'Wh-word', 'Where'], ['B', 'to be', 'were'], ['S', 'S', 'you'], ['C', 'thời gian', 'yesterday?']], 'Hôm qua bạn ở đâu?', 'Who was your teacher last year?', 'I was at home.')
};
export const plain = s => s.replace(/ [\/–] /g, ' '), machText = m => m.b.map(b => b[2]).join(' ');
/* ---------- Trạm 2: nối manh mối (câu trả lời) với từ để hỏi: [manh mối, từ để hỏi, câu hỏi đầy đủ, dịch, giải thích] ---------- */
export const MATCH = [
  ["Because it's raining", 'Why', 'Why are you staying at home?', 'Vì trời đang mưa', 'Because… nêu lý do nên câu hỏi là Why.'], ['At 7 a.m.', 'When', 'When do you go to school?', 'Lúc 7 giờ sáng', '7 a.m. là thời gian nên câu hỏi là When.'], ['My best friend Nam', 'Who', 'Who is that boy?', 'Bạn thân của tớ, Nam', 'Nam là người nên câu hỏi là Who.'],
  ['In the library', 'Where', 'Where are you now?', 'Ở thư viện', 'Thư viện là nơi chốn nên câu hỏi là Where.'], ['Twice a week', 'How often', 'How often do you play chess?', 'Hai lần một tuần', 'Twice a week là số lần lặp lại nên câu hỏi là How often.'], ['Three books', 'How many', 'How many books do you have?', 'Ba quyển sách', 'Three là số lượng đếm được nên câu hỏi là How many.']
];
/* ---------- Trạm 3: [danh từ, giỏ (m = How many | u = How much), dịch, câu đầy đủ, giải thích] ---------- */
export const SORT = [
  ['water', 'u', 'nước', 'How much water do you drink?', 'Nước không đếm được từng cái.'], ['apples', 'm', 'những quả táo', 'How many apples do you want?', 'Đếm được: một quả, hai quả…'], ['money', 'u', 'tiền', 'How much money do you need?', 'Tiếng Anh coi money là không đếm được.'],
  ['students', 'm', 'học sinh', 'How many students are there?', 'Đếm được: một bạn, hai bạn…'], ['books', 'm', 'những quyển sách', 'How many books do you have?', 'Đếm được: một quyển, hai quyển…'], ['milk', 'u', 'sữa', 'How much milk is there?', 'Sữa là chất lỏng, không đếm được.']
];
export const sortText = v => v[3];
/* ---------- Trạm 4: w = vị trí từ sai (đếm từ 0); opts[0] = dạng đúng; tip = gợi ý khi bấm nhầm ---------- */
export const BUGS = [
  { s: ['Where', 'you', 'live?'], w: 1, opts: ['do you', 'are you', 'does you'], why: 'live là động từ thường nên cần do đứng trước you.', tip: 'Chỗ này đúng rồi. Trước chủ ngữ còn thiếu một trợ động từ đó!' },
  { s: ['What', 'does', 'she', 'plays?'], w: 3, opts: ['play?', 'playing?', 'played?'], why: 'Có does rồi thì động từ về nguyên mẫu: play.', tip: 'Chỗ này đúng rồi. Soi động từ ở cuối câu, does đã giữ chữ s rồi mà!' },
  { s: ['How', 'much', 'students', 'are', 'there?'], w: 1, opts: ['many', 'old', 'long'], why: 'students đếm được nên dùng How many.', tip: 'Chỗ này đúng rồi. students đếm được hay không đếm được?' },
  { s: ['Who', 'is', 'your', 'birthday?'], w: 0, opts: ['When', 'Which', 'Why'], why: 'Sinh nhật là thời gian nên hỏi bằng When.', tip: 'Chỗ này đúng rồi. Sinh nhật là một người hay một ngày nhỉ?' }
];
export const bugText = b => b.s.map((w, k) => (k === b.w ? b.opts[0] : w)).join(' ');
export const LEO_READS = [...Object.values(LEC).map(x => plain(x[0])), ...WRONG.map(w => w[1]), ...Object.values(MACH).flatMap(m => [machText(m), m.e2, ...(m.ans ? [plain(m.ans)] : [])]), ...MATCH.map(m => m[2]), ...SORT.map(sortText), ...BUGS.map(bugText)].filter((x, i, a) => a.indexOf(x) === i);
