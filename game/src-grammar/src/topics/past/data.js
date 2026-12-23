/* CHỦ ĐIỂM: PAST SIMPLE — toàn bộ nội dung dạy và câu hỏi (thầy sửa chữ ở đây, không cần đụng tới mã game).
   Câu hỏi: { k: nhóm, q, options, answer, explain }. Nhóm: ed (thêm -ed), v2 (bất quy tắc), be (was/were), neg (didn't), que (Did…?), sig (dấu hiệu). */
export const TOPIC = { id: 'np-past-simple', en: 'Past Simple', vi: 'Thì Quá Khứ Đơn', story: 'The Mystery of Yesterday', storyVi: 'Bí Ẩn Ngày Hôm Qua' };
/* Chữ riêng của chủ điểm trên giao diện */
export const UI = {
  story: '🕵️', quiz: ['⚔️', 'Luyện Tập Phá Án'], win: 'PHÁ ÁN XONG!', again: '↺ PHÁ ÁN LẠI', toQuiz: '⚔️ VÀO LUYỆN TẬP PHÁ ÁN ▶', q: '🕵️', ask: '🔎 MANH MỐI: chọn dạng đúng', pick: 'Chọn bạn đồng hành cùng Mèo Thám Tử Leo:', hubNote: 'Cùng bộ câu hỏi Past Simple · điểm cao lưu trên máy này',
  best: 'Không sai câu nào! Em xứng đáng làm thám tử trưởng.', ok: 'Vụ án đã khép lại. Làm lại các câu sai để lấy huy hiệu nhé!', lose: 'Đừng lo! Xem lại Bài Giảng rồi quay lại phá án tiếp.'
};

const Q = (k, q, options, explain) => ({ gr: 'PAST SIMPLE', k, type: 'mc', q, options, answer: options[0], explain });   // đáp án đúng luôn viết ĐẦU TIÊN, game tự xáo
export const BANK = [
  Q('ed', 'Lisa ____ her bedroom yesterday. (clean)', ['cleaned', 'cleans', 'cleaning', 'cleanned'], 'Có yesterday → quá khứ đơn: clean + ed = cleaned.'),
  Q('ed', 'They ____ football last Sunday. (play)', ['played', 'plaied', 'plays', 'plaid'], 'Trước y là nguyên âm a → giữ y, chỉ thêm -ed: played.'),
  Q('ed', 'We ____ for the test last night. (study)', ['studied', 'studyed', 'studies', 'studed'], 'Phụ âm + y → đổi y thành i rồi thêm -ed: studied.'),
  Q('ed', 'The bus ____ in front of the school two minutes ago. (stop)', ['stopped', 'stoped', 'stops', 'stopt'], 'Một âm tiết, tận cùng nguyên âm + phụ âm → gấp đôi phụ âm: stopped.'),
  Q('ed', 'Tom ____ the film last night. (love)', ['loved', 'loveed', 'loves', 'lovied'], 'Tận cùng -e → chỉ thêm d: loved.'),
  Q('ed', 'Dad ____ the door last night. (lock)', ['locked', 'lockked', 'locks', 'loked'], 'Động từ có quy tắc: lock + ed = locked.'),
  Q('ed', 'The baby ____ all night yesterday. (cry)', ['cried', 'cryed', 'cries', 'cryied'], 'Phụ âm r + y → đổi y thành i: cried.'),
  Q('v2', 'He ____ to school by bike yesterday. (go)', ['went', 'goed', 'goes', 'wented'], 'go là động từ bất quy tắc: go → went, không có “goed”.'),
  Q('v2', 'I ____ a rainbow two days ago. (see)', ['saw', 'seed', 'sees', 'sawed'], 'see → saw. “seed” là hạt giống đó, meo!'),
  Q('v2', 'Mina ____ a photo of the cup last week. (take)', ['took', 'taked', 'takes', 'tooked'], 'take → took (bất quy tắc).'),
  Q('v2', 'We ____ noodles for lunch yesterday. (eat)', ['ate', 'eated', 'eats', 'ated'], 'eat → ate (bất quy tắc).'),
  Q('v2', 'My mum ____ a new bag last Saturday. (buy)', ['bought', 'buyed', 'buys', 'boughted'], 'buy → bought (bất quy tắc).'),
  Q('v2', 'Ben ____ a letter to his teacher last month. (write)', ['wrote', 'writed', 'writes', 'wroted'], 'write → wrote (bất quy tắc).'),
  Q('v2', 'They ____ home late last night. (come)', ['came', 'comed', 'comes', 'camed'], 'come → came (bất quy tắc).'),
  Q('v2', 'She ____ a cake two days ago. (make)', ['made', 'maked', 'makes', 'maded'], 'make → made (bất quy tắc).'),
  Q('v2', 'I ____ my homework last night. (do)', ['did', 'doed', 'does', 'dided'], 'do → did (bất quy tắc).'),
  Q('v2', 'We ____ a great time in Da Lat in 2020. (have)', ['had', 'haved', 'has', 'haded'], 'have → had cho mọi chủ ngữ.'),
  Q('be', 'I ____ at home yesterday.', ['was', 'were', 'am', 'did'], 'I đi với was trong quá khứ.'),
  Q('be', 'You ____ late for class last Monday.', ['were', 'was', 'are', 'did'], 'You luôn đi với were.'),
  Q('be', 'The golden cup ____ on the shelf last week.', ['was', 'were', 'is', 'did'], 'The golden cup là danh từ số ít → was.'),
  Q('be', 'My friends ____ at the park last Sunday.', ['were', 'was', 'are', 'did'], 'My friends là số nhiều → were.'),
  Q('be', 'Leo ____ a little kitten in 2019.', ['was', 'were', 'is', 'did'], 'Leo là số ít, in 2019 là quá khứ → was.'),
  Q('be', '____ you at the party last night?', ['Were', 'Was', 'Did', 'Are'], 'Câu hỏi với to be: đưa were lên trước you.'),
  Q('be', 'They ____ at home yesterday. The house was empty.', ["weren't", "wasn't", "didn't", "don't"], 'They + were + not = weren’t; không có động từ thường nên không dùng didn’t.'),
  Q('be', 'Câu nào ĐÚNG với to be?', ['We were happy yesterday.', 'We was happy yesterday.', 'We did happy yesterday.', 'We are happy yesterday.'], 'We đi với were trong quá khứ.'),
  Q('neg', "She didn't ____ TV last night.", ['watch', 'watched', 'watches', 'watching'], 'Sau didn’t luôn là động từ nguyên mẫu: watch.'),
  Q('neg', "I didn't ____ the cup yesterday!", ['take', 'took', 'taked', 'takes'], 'Có didn’t rồi thì không chia V2: take.'),
  Q('neg', "We didn't ____ to the zoo last week.", ['go', 'went', 'goes', 'goed'], 'didn’t + go, không phải “didn’t went”.'),
  Q('neg', 'Ben ____ lock the door last night.', ["didn't", "doesn't", "wasn't", "weren't"], 'lock là động từ thường, last night là quá khứ → didn’t.'),
  Q('neg', 'Câu PHỦ ĐỊNH nào đúng?', ["She didn't go to school.", "She didn't went to school.", 'She not went to school.', "She didn't goes to school."], 'didn’t đã mang thì quá khứ, nên go giữ nguyên mẫu.'),
  Q('neg', "Sửa lỗi: “He didn't ate breakfast.” → He didn't ____ breakfast.", ['eat', 'ate', 'eated', 'eats'], 'Sau didn’t dùng nguyên mẫu: eat.'),
  Q('que', 'Did you ____ the thief yesterday?', ['see', 'saw', 'seed', 'sees'], 'Có Did ở đầu câu thì động từ về nguyên mẫu: see.'),
  Q('que', 'Did she ____ badminton yesterday?', ['play', 'played', 'plays', 'playing'], 'Did + she + play (nguyên mẫu).'),
  Q('que', '____ they go to the beach last summer?', ['Did', 'Do', 'Were', 'Are'], 'go là động từ thường, last summer là quá khứ → Did.'),
  Q('que', 'Did he buy a new book? – Yes, he ____.', ['did', 'was', 'does', 'bought'], 'Hỏi bằng Did thì trả lời ngắn bằng did.'),
  Q('que', 'Did they win the game? – No, they ____.', ["didn't", "weren't", "don't", "wasn't"], 'Hỏi bằng Did thì trả lời phủ định bằng didn’t.'),
  Q('que', 'Câu HỎI nào đúng?', ['Did he buy a book?', 'Did he bought a book?', 'Did he buys a book?', 'Was he buy a book?'], 'Did + S + V nguyên mẫu.'),
  Q('sig', 'Từ nào là dấu hiệu của thì Quá khứ đơn?', ['yesterday', 'tomorrow', 'now', 'every day'], 'yesterday = hôm qua, việc đã kết thúc.'),
  Q('sig', 'Cụm nào đi với thì Quá khứ đơn?', ['two days ago', 'next week', 'right now', 'usually'], '… ago = cách đây…, luôn chỉ quá khứ.'),
  Q('sig', 'I visited Hue ____.', ['last month', 'next month', 'every month', 'now'], 'visited là quá khứ → last month.'),
  Q('sig', 'We moved to this house ____.', ['in 2020', 'tomorrow', 'at the moment', 'next year'], 'moved là quá khứ → in + năm đã qua.'),
  Q('sig', 'She called me ____.', ['ten minutes ago', 'in ten minutes', 'every night', 'tomorrow'], 'called là quá khứ → ten minutes ago.')
];
export const KIND = { ed: 'V-ed', v2: 'Bất quy tắc', be: 'Was / Were', neg: "Didn't", que: 'Did…?', sig: 'Dấu hiệu' };
/* 8 câu của Luyện tập phá án: đủ mọi nhóm */
export const QUIZ_MIX = ['ed', 'v2', 'v2', 'be', 'be', 'neg', 'que', 'sig'];

/* ---------- 5 cảnh Cốt truyện ---------- {H} = tên bạn đồng hành. who: hero | leo | rusty | teacher */
const ask = (en, options, okEn, okVi, badVi) => ({ en, options, answer: options[0], okEn, okVi, badVi });
export const SCENES = [
  { bg: 'class', name: 'CẢNH 1 · HIỆN TRƯỜNG', shelf: true, lines: [
    { who: 'hero', en: 'Oh no! Our golden cup disappeared!', vi: 'Ôi không! Chiếc cúp vàng của lớp mình biến mất rồi!' },
    { who: 'hero', en: 'The shelf was empty yesterday!', vi: 'Hôm qua cái kệ đã trống trơn!' },
    { who: 'leo', en: 'I am Detective Leo. I smell… a mystery! And fish.', vi: 'Ta là Thám tử Leo. Ta ngửi thấy… mùi bí ẩn! Và mùi cá.' }], cta: '🔍 BẮT ĐẦU ĐIỀU TRA' },
  { bg: 'class', name: 'CẢNH 2 · MANH MỐI 1: V-ED', clue: 'mop', lines: [
    { who: 'leo', en: 'Look! A wet floor and a key. Somebody was here.', vi: 'Nhìn kìa! Sàn nhà ướt và một chiếc chìa khóa. Có ai đó đã ở đây.' }],
    asks: [
      ask('Rusty the robot ____ the room yesterday. (clean)', ['cleaned', 'cleanned', 'clean'], 'Rusty cleaned the room.', 'Rusty đã lau phòng. Động từ thường gặp: chỉ cần thêm -ed!', 'Một phụ âm n là đủ, và phải có -ed vì chuyện xảy ra hôm qua.'),
      ask('Then he ____ the door. (lock)', ['locked', 'lockked', 'locks'], 'Then he locked the door.', 'Rồi cậu ấy khóa cửa. lock + ed = locked, không gấp đôi k.', 'Tận cùng đã có 2 phụ âm c-k thì không gấp đôi, chỉ thêm -ed.')] },
  { bg: 'hall', name: 'CẢNH 3 · MANH MỐI 2: BẤT QUY TẮC', clue: 'steps', lines: [
    { who: 'hero', en: 'Footprints in the hallway! Big ones!', vi: 'Có dấu chân ở hành lang! To đùng luôn!' }],
    asks: [
      ask('Somebody ____ this way two days ago. (go)', ['went', 'goed', 'goes'], 'Somebody went this way.', 'go → went. Nhớ nhé: KHÔNG có “goed”!', '⚠️ Lỗi kinh điển! go là động từ bất quy tắc, không thêm -ed.'),
      ask('My cat cousin ____ a man with a big bag! (see)', ['saw', 'seed', 'sees'], 'My cat cousin saw a man with a big bag!', 'see → saw. Mèo em họ của ta thấy hết rồi!', '⚠️ “seed” là hạt giống đó! see là động từ bất quy tắc.')] },
  { bg: 'hall', name: 'CẢNH 4 · THẨM VẤN', suspect: 'rusty', lines: [
    { who: 'leo', en: 'Rusty! Did you take the golden cup?', vi: 'Rusty! Cậu có lấy chiếc cúp vàng không?' }],
    asks: [
      ask('Rusty nói câu nào cho ĐÚNG?', ["No, I didn't take it!", "No, I didn't took it!", 'No, I not took it!'], "No, I didn't take it! Beep!", 'didn’t + take (nguyên mẫu). Bíp bíp, tôi vô tội!', 'Đã có didn’t thì động từ về nguyên mẫu: take.'),
      ask('Leo: “Where were you two days ago?”', ['I was at home.', 'I were at home.', 'I did at home.'], 'I was at home. At my charging station!', 'I đi với was. Tôi ở nhà… trên trạm sạc pin!', 'Nói về nơi chốn dùng to be, và I đi với was.')] },
  { bg: 'class', name: 'CẢNH 5 · PHÁ ÁN!', suspect: 'teacher', cup: true, lines: [
    { who: 'teacher', en: 'Good morning! I took the cup two days ago.', vi: 'Chào các em! Thầy mang chiếc cúp đi từ 2 ngày trước.' },
    { who: 'teacher', en: 'I polished it for you. Look, it shines!', vi: 'Thầy đánh bóng nó cho các em. Nhìn này, sáng loáng!' },
    { who: 'leo', en: "Case closed! He took it, but he didn't steal it!", vi: 'Phá án! Thầy có lấy, nhưng thầy không ăn trộm!' }], cta: '📚 VÀO HỌC VIỆN NGỮ PHÁP', end: true }
];
export const IRR = [['go', 'went', 'đi'], ['see', 'saw', 'thấy'], ['take', 'took', 'lấy'], ['eat', 'ate', 'ăn'], ['buy', 'bought', 'mua'], ['come', 'came', 'đến'], ['make', 'made', 'làm ra'], ['do', 'did', 'làm'], ['have', 'had', 'có'], ['write', 'wrote', 'viết']];
export const ED = [
  { t: 'Thông thường', r: '+ ed', from: 'watch', to: 'watched', why: 'Hầu hết động từ: chỉ cần thêm -ed.', chk: 'cook', opts: ['cooked', 'cookked', 'cookd'], bad: 'cook tận cùng “ook” (2 nguyên âm + phụ âm) nên không gấp đôi: cooked.' },
  { t: 'Tận cùng -e', r: '+ d', from: 'love', to: 'loved', why: 'Đã có sẵn -e thì chỉ thêm d.', chk: 'hope', opts: ['hoped', 'hopped', 'hopeed'], bad: '“hopped” là quá khứ của hop (nhảy lò cò). hope chỉ thêm d: hoped.' },
  { t: 'Phụ âm + y', r: 'y → i + ed', from: 'study', to: 'studied', why: 'Trước y là phụ âm thì đổi y thành i. (play có a trước y nên vẫn là played)', chk: 'cry', opts: ['cried', 'cryed', 'cryied'], bad: 'Trước y là phụ âm r → đổi y thành i rồi thêm ed: cried.' },
  { t: '1 âm tiết: phụ âm – nguyên âm – phụ âm', r: 'gấp đôi phụ âm cuối + ed', from: 'stop', to: 'stopped', why: 'Từ ngắn 1 âm tiết, tận cùng 1 nguyên âm + 1 phụ âm thì gấp đôi phụ âm cuối.', chk: 'plan', opts: ['planned', 'planed', 'planied'], bad: 'plan tận cùng a + n, 1 âm tiết → gấp đôi n: planned.' }
];
export const SORT = [
  ['play', 'played', 1, 'play có nguyên âm a trước y: chỉ thêm -ed.'], ['go', 'went', 0, 'go đổi hẳn thành went, không có “goed”.'], ['clean', 'cleaned', 1, 'clean chỉ cần thêm -ed.'], ['see', 'saw', 0, 'see đổi thành saw.'],
  ['study', 'studied', 1, 'study vẫn thêm -ed, chỉ đổi y thành i.'], ['take', 'took', 0, 'take đổi thành took.'], ['lock', 'locked', 1, 'lock chỉ cần thêm -ed.'], ['eat', 'ate', 0, 'eat đổi thành ate.']];
/* Trạm 4: w = vị trí từ sai (đếm từ 0); opts[0] = dạng đúng; tip = gợi ý khi bấm nhầm từ khác */
export const BUGS = [
  { s: ['I', "didn't", 'went', 'to', 'school', 'yesterday.'], w: 2, opts: ['go', 'goes', 'goed'], why: 'didn’t đã mang thì quá khứ, nên động từ về nguyên mẫu: go.', tip: 'didn’t đúng rồi. Hãy soi động từ đứng ngay SAU nó!' },
  { s: ['Did', 'she', 'played', 'badminton?'], w: 2, opts: ['play', 'plays', 'playing'], why: 'Câu hỏi đã có Did thì động từ về nguyên mẫu: play.', tip: 'Did đúng rồi. Có Did thì động từ chính phải thế nào nhỉ?' },
  { s: ['We', 'was', 'at', 'the', 'park', 'last', 'Sunday.'], w: 1, opts: ['were', 'did', 'are'], why: 'We đi với were, không đi với was.', tip: 'Nhìn chủ ngữ We rồi soi từ đứng cạnh nó!' },
  { s: ['He', 'buyed', 'a', 'new', 'book.'], w: 1, opts: ['bought', 'buyyed', 'buys'], why: 'buy là động từ bất quy tắc: buy → bought.', tip: 'Tìm động từ chính của câu: nó có nằm trong bảng bất quy tắc không?' }
];
/* Trạm 1: các khối của 6 công thức (v/b = động từ thường / to be; + - ?) */
export const MACH = {
  'v+': { b: [['S', 'S', 'She'], ['V2', 'V2/ed', 'watched'], ['C', '…', 'TV'], ['T', 'yesterday', 'yesterday.']], e2: 'He went to school yesterday.', vi: 'Hôm qua cô ấy đã xem TV.' },
  'v-': { b: [['S', 'S', 'She'], ['dnt', "didn't", "didn't"], ['V', 'V nguyên mẫu', 'watch'], ['C', '…', 'TV'], ['T', 'yesterday', 'yesterday.']], e2: "He didn't go to school yesterday.", vi: 'Hôm qua cô ấy đã không xem TV.' },
  'v?': { b: [['Did', 'Did', 'Did'], ['S', 'S', 'she'], ['V', 'V nguyên mẫu', 'watch'], ['C', '…', 'TV'], ['T', 'yesterday', 'yesterday?']], e2: 'Did he go to school yesterday?', vi: 'Hôm qua cô ấy có xem TV không?' },
  'b+': { b: [['S', 'S', 'She'], ['be', 'was / were', 'was'], ['C', '…', 'at home'], ['T', 'yesterday', 'yesterday.']], e2: 'They were at home yesterday.', vi: 'Hôm qua cô ấy ở nhà.' },
  'b-': { b: [['S', 'S', 'She'], ['be', "wasn't / weren't", "wasn't"], ['C', '…', 'at home'], ['T', 'yesterday', 'yesterday.']], e2: "They weren't at home yesterday.", vi: 'Hôm qua cô ấy không ở nhà.' },
  'b?': { b: [['be', 'Was / Were', 'Was'], ['S', 'S', 'she'], ['C', '…', 'at home'], ['T', 'yesterday', 'yesterday?']], e2: 'Were they at home yesterday?', vi: 'Hôm qua cô ấy có ở nhà không?' }
};
/* ---------- Câu tiếng Anh Leo đọc ở Học Viện (nút 🔊). Sửa chữ ở đây thì chạy lại gen-voice.py ---------- */
export const LEC = {
  time: 'I cleaned my room.', be1: 'I was at home yesterday.', be2: "They weren't at school last Sunday.", be3: "Were you at the park? – Yes, I was. / No, I wasn't.",
  v1: 'She watched TV. / He went to school.', v2: "She didn't watch TV.", v3: "Did she watch TV? – Yes, she did. / No, she didn't."
};
export const SIGNS = [['yesterday', 'hôm qua', 'yesterday.'], ['last night / week / month / year', 'tối qua, tuần / tháng / năm trước', 'last night, last week, last month, last year.'], ['… ago (2 days ago)', 'cách đây… (2 ngày trước)', 'two days ago.'], ['in + năm quá khứ (in 2020)', 'vào năm 2020', 'in twenty twenty.']];
export const plain = s => s.replace(/ [\/–] /g, ' '), pair = (a, b) => `${a}, ${b}.`, machText = M => M.b.map(b => b[2]).join(' '), bugText = b => b.s.map((w, k) => (k === b.w ? b.opts[0] : w)).join(' ');
export const LEO_READS = [...Object.values(LEC).map(plain), ...SIGNS.map(s => s[2]), ...ED.map(e => pair(e.from, e.to)), ...ED.map(e => pair(e.chk, e.opts[0])), ...IRR.map(v => pair(v[0], v[1])), ...SORT.map(v => pair(v[0], v[1])), ...Object.values(MACH).flatMap(M => [machText(M), M.e2]), ...BUGS.map(bugText)].filter((x, i, a) => a.indexOf(x) === i);
