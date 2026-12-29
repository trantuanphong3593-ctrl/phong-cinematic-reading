/* CHỦ ĐIỂM: PREPOSITIONS at / on / in (thời gian + nơi chốn), Tiếng Anh 7 Unit 6 "A Visit to a School" — toàn bộ nội dung dạy và câu hỏi (thầy sửa chữ ở đây, không cần đụng tới mã game).
   Câu hỏi: { k: nhóm, q, options, answer, explain }. Nhóm: t (thời gian), p (nơi chốn), x (chỗ dễ nhầm), c (chọn cả câu / quy tắc).
   Sửa câu tiếng Anh nào có giọng đọc (SCENES, LEC, MACH, SORT, FILL, BUGS) thì chạy lại: python3 gen-voice.py prep */
export const TOPIC = { id: 'np-prepositions', en: 'Prepositions: at, on, in', vi: 'Giới Từ at / on / in', story: 'The School Tour', storyVi: 'Chuyến Tham Quan Trường' };
export const UI = {
  story: '🏫', quiz: ['⚔️', 'Luyện Tập Đón Khách'], win: 'KHÁCH ĐẾN ĐÚNG GIỜ!', again: '↺ ĐÓN KHÁCH LẠI', toQuiz: '⚔️ VÀO LUYỆN TẬP ĐÓN KHÁCH ▶', q: '💌', ask: '💌 SỬA THIỆP MỜI: chọn giới từ đúng', pick: 'Chọn bạn đồng hành cùng Mèo Hướng Dẫn Viên Leo:', hubNote: 'Cùng bộ câu hỏi at / on / in · điểm cao lưu trên máy này',
  best: 'Không sai câu nào! Em xứng đáng làm hướng dẫn viên của trường.', ok: 'Khách đến đúng giờ, đúng chỗ! Làm lại các câu sai để lấy huy hiệu nhé!', lose: 'Đừng lo! Xem lại Bài Giảng rồi quay lại đón khách tiếp.'
};
const Q = (k, q, options, explain) => ({ gr: 'AT / ON / IN', k, type: 'mc', q, options, answer: options[0], explain });   // đáp án đúng luôn viết ĐẦU TIÊN, game tự xáo
export const BANK = [
  Q('t', "I get up ____ 6 o'clock.", ['at', 'on', 'in', 'of'], 'Giờ trên đồng hồ là một điểm → at.'),
  Q('t', 'My birthday is ____ March.', ['in', 'on', 'at', 'to'], 'Tháng là một khoảng thời gian dài → in.'),
  Q('t', 'We have English ____ Monday and Thursday.', ['on', 'in', 'at', 'to'], 'Thứ trong tuần → on.'),
  Q('t', 'Our school was built ____ 1990.', ['in', 'on', 'at', 'to'], 'Năm → in.'),
  Q('t', "Teachers' Day in Viet Nam is ____ 20th November.", ['on', 'in', 'at', 'to'], 'Có ngày cụ thể → on, dù phía sau có tên tháng.'),
  Q('t', 'It is often hot ____ summer.', ['in', 'on', 'at', 'to'], 'Mùa → in.'),
  Q('t', 'We do morning exercise ____ 7:15.', ['at', 'on', 'in', 'of'], 'Giờ trên đồng hồ → at.'),
  Q('t', 'My family gets together ____ Tet.', ['at', 'on', 'to', 'of'], 'Dịp lễ Tết → at Tet.'),
  Q('t', 'The library opens ____ the morning.', ['in', 'on', 'at', 'to'], 'Buổi trong ngày: in the morning / afternoon / evening.'),
  Q('t', 'School finishes ____ half past four.', ['at', 'on', 'in', 'of'], 'half past four = 4 giờ 30, là giờ → at.'),
  Q('t', 'They went camping ____ 26th March.', ['on', 'in', 'at', 'to'], 'Ngày cụ thể → on.'),
  Q('t', 'The first term ends ____ January.', ['in', 'on', 'at', 'to'], 'Tháng → in.'),
  Q('p', 'There is a big map ____ the wall.', ['on', 'in', 'at', 'to'], 'Bản đồ dán trên bề mặt tường → on.'),
  Q('p', 'My aunt lives ____ Ha Noi.', ['in', 'on', 'at', 'to'], 'Thành phố → in.'),
  Q('p', 'Please wait for me ____ the bus stop.', ['at', 'on', 'to', 'of'], 'Trạm xe buýt là một điểm hẹn → at.'),
  Q('p', 'The pens are ____ my pencil case.', ['in', 'at', 'to', 'of'], 'Bút nằm bên trong hộp bút → in.'),
  Q('p', 'She lives ____ 25 Green Street.', ['at', 'on', 'in', 'to'], 'Có số nhà → at.'),
  Q('p', 'Your book is ____ the table.', ['on', 'in', 'to', 'of'], 'Sách nằm trên mặt bàn → on.'),
  Q('p', 'There are many fish ____ the lake.', ['in', 'on', 'at', 'to'], 'Cá ở trong hồ → in.'),
  Q('p', 'The library is ____ the left.', ['on', 'in', 'at', 'of'], 'Bên trái, bên phải: on the left / on the right.'),
  Q('p', 'Someone is ____ the door. Can you open it?', ['at', 'on', 'in', 'to'], 'Đứng ngay chỗ cửa, một điểm → at the door.'),
  Q('p', 'Our classroom is ____ the second floor.', ['on', 'in', 'at', 'to'], 'Tầng nhà → on the second floor.'),
  Q('p', 'There are forty students ____ my class.', ['in', 'on', 'at', 'to'], 'Học sinh trong lớp → in my class.'),
  Q('p', 'Viet Nam is ____ Southeast Asia.', ['in', 'on', 'at', 'to'], 'Vùng rộng lớn → in.'),
  Q('x', 'We have a test ____ Friday morning.', ['on', 'in', 'at', 'to'], 'Có thứ đi kèm buổi → on Friday morning, không dùng in.'),
  Q('x', 'I often play chess ____ the afternoon.', ['in', 'on', 'at', 'to'], 'Chỉ có buổi → in the afternoon.'),
  Q('x', 'You can see the stars ____ night.', ['at', 'on', 'in', 'to'], 'Ngoại lệ phải nhớ: at night.'),
  Q('x', 'There are five people ____ the car.', ['in', 'on', 'at', 'to'], 'Ô tô, taxi phải chui vào ngồi → in the car.'),
  Q('x', 'There are thirty students ____ the bus.', ['on', 'at', 'to', 'of'], 'Xe buýt, tàu, máy bay đi lại được trong xe → on the bus.'),
  Q('x', 'My house is ____ Green Street.', ['on', 'at', 'to', 'of'], 'Chỉ có tên đường, không có số nhà → on.'),
  Q('x', 'My house is ____ 12 Green Street.', ['at', 'on', 'in', 'to'], 'Có số nhà 12 → at.'),
  Q('x', 'We went to the zoo ____.', ['last week', 'in last week', 'on last week', 'at last week'], 'Trước last, next, this, every KHÔNG dùng at / on / in.'),
  Q('x', 'I have a music class ____.', ['this afternoon', 'in this afternoon', 'on this afternoon', 'at this afternoon'], 'Có this thì bỏ giới từ: this afternoon.'),
  Q('x', 'The school tour is on 5th May. = It is ____ May.', ['in', 'on', 'at', 'to'], 'Chỉ nói tháng, không nói ngày → in May.'),
  Q('c', 'Câu nào ĐÚNG?', ["We meet at 8 o'clock on Sunday.", "We meet on 8 o'clock at Sunday.", "We meet in 8 o'clock on Sunday.", "We meet at 8 o'clock in Sunday."], 'Giờ → at, thứ → on.'),
  Q('c', 'Câu nào ĐÚNG?', ['The clock is on the wall.', 'The clock is in the wall.', 'The clock is at the wall.', 'The clock is to the wall.'], 'Đồng hồ treo trên mặt tường → on the wall.'),
  Q('c', "When is your birthday? – It's ____.", ['in May', 'on May', 'at May', 'to May'], 'Tháng → in May.'),
  Q('c', 'When does the tour start? – ____.', ['At 8 a.m. on Friday', 'On 8 a.m. at Friday', 'In 8 a.m. on Friday', 'At 8 a.m. in Friday'], 'at + giờ, on + thứ.'),
  Q('c', "Where is the library? – It's ____.", ['on the first floor', 'in the first floor', 'at the first floor', 'to the first floor'], 'Tầng nhà → on.'),
  Q('c', 'Giới từ nào đi với NGÀY cụ thể (ví dụ 2nd September)?', ['on', 'in', 'at', 'to'], 'on + ngày: on 2nd September.'),
  Q('c', '“at” đi với từ nào dưới đây?', ["9 o'clock", 'Tuesday', 'July', '2026'], "Giờ trên đồng hồ → at 9 o'clock."),
  Q('c', '“in” đi với từ nào dưới đây?', ['the evening', 'Saturday', '10 a.m.', '1st June'], 'Buổi trong ngày → in the evening.'),
  Q('c', "The visitors arrived ____ 9 o'clock ____ 10th April.", ['at / on', 'on / at', 'in / on', 'at / in'], 'Giờ → at, ngày cụ thể → on.'),
  Q('c', 'My father works ____ Da Nang. He starts work ____ 7 a.m.', ['in / at', 'at / in', 'on / at', 'in / on'], 'Thành phố → in, giờ → at.')
];
export const KIND = { t: 'Thời gian', p: 'Nơi chốn', x: 'Chỗ dễ nhầm', c: 'Chọn câu đúng' };
export const QUIZ_MIX = ['t', 't', 'p', 'p', 'x', 'x', 'c', 'c'];   // 8 câu của Luyện Tập Đón Khách

/* ---------- 4 cảnh Cốt truyện ---------- who: hero | leo */
export const SCENES = [
  { bg: 'yard', name: 'CẢNH 1 · TẤM THIỆP BỊ ƯỚT', lines: [
    { who: 'leo', en: 'Oh no! The rain washed some words off our invitation!', vi: 'Ôi không! Mưa làm trôi mất mấy chữ trên thiệp mời rồi!' },
    { who: 'hero', en: "Now our visitors don't know when and where to come!", vi: 'Giờ khách không biết đến lúc nào và đến chỗ nào!' },
    { who: 'leo', en: 'We need three little words: at, on and in. Help me, please!', vi: 'Ta cần ba chữ nhỏ xíu: at, on và in. Giúp ta với nhé!' }], cta: '💌 BẮT ĐẦU SỬA THIỆP' },
  { bg: 'yard', name: 'CẢNH 2 · KHI NÀO?', lines: [
    { who: 'hero', en: 'When is the school tour?', vi: 'Buổi tham quan trường là khi nào ạ?' },
    { who: 'leo', en: "It's this Friday morning. Let's write the time first!", vi: 'Sáng thứ Sáu này đó. Mình viết thời gian trước nhé!' }],
    asks: [{ who: 'leo', en: "The school tour is _______ Friday. It starts _______ eight o'clock.", options: ['on / at', 'in / at', 'at / on'], answer: 'on / at', okEn: "The school tour is on Friday. It starts at eight o'clock.", okVi: 'Thứ trong tuần thì dùng on: on Friday. Giờ trên đồng hồ là một điểm: at eight o’clock.', badVi: 'Thứ Sáu là một ô trên tờ lịch, còn 8 giờ là một điểm trên đồng hồ. Giới từ nào hợp nhỉ?' }] },
  { bg: 'library', name: 'CẢNH 3 · Ở ĐÂU?', lines: [
    { who: 'leo', en: 'Next, the places! This is our school library.', vi: 'Tiếp theo là nơi chốn! Đây là thư viện của trường.' },
    { who: 'hero', en: 'Look! There is a big map for our visitors.', vi: 'Nhìn kìa! Có một tấm bản đồ lớn cho khách xem.' }],
    asks: [{ who: 'leo', en: 'The visitors are _______ the library. The map is _______ the wall.', options: ['in / on', 'on / in', 'in / at'], answer: 'in / on', okEn: 'The visitors are in the library. The map is on the wall.', okVi: 'Khách ở BÊN TRONG phòng → in the library. Bản đồ dán TRÊN MẶT tường → on the wall.', badVi: 'Khách ở bên trong căn phòng, còn bản đồ thì dán trên mặt tường.' }] },
  { bg: 'yard', name: 'CẢNH 4 · CHỖ HẸN', end: true, lines: [
    { who: 'leo', en: 'The invitation is almost ready. Find the last mistake!', vi: 'Thiệp sắp xong rồi. Tìm lỗi cuối cùng nào!' }],
    asks: [{ ask: '🐞 LỖI CUỐI CÙNG: bấm vào chỗ sai', en: 'Please meet us in the school gate on Friday.', bug: { s: ['Please', 'meet', 'us', 'in', 'the', 'school', 'gate', 'on', 'Friday.'], w: 3, tip: 'Chỗ này đúng rồi! Hãy soi giới từ đứng trước “the school gate”: cổng trường là một điểm hẹn mà.' }, options: ['at', 'on', 'to'], answer: 'at', okEn: 'Please meet us at the school gate on Friday.', okVi: 'Cổng trường là một ĐIỂM hẹn → at the school gate.', badVi: 'Cổng trường là một điểm hẹn, một chấm trên bản đồ. Giới từ nào chỉ một điểm nhỉ?' }],
    after: [
      { who: 'hero', en: 'Hooray! Our invitation is perfect now!', vi: 'Hoan hô! Thiệp mời hoàn hảo rồi!' },
      { who: 'leo', en: 'Great work! Welcome to our school, everyone!', vi: 'Giỏi lắm! Chào mừng mọi người đến trường!' }], cta: '📚 VÀO HỌC VIỆN NGỮ PHÁP' }
];

/* ---------- Bước 1: câu ví dụ trong 4 thẻ ---------- [tiếng Anh, tiếng Việt] */
export const LEC = {
  h1: ["The bell rings at seven o'clock.", 'Chuông reo lúc 7 giờ. (một điểm)'], h2: ['We have English on Monday.', 'Chúng tôi học tiếng Anh vào thứ Hai. (một ngày)'], h3: ['The school year starts in September.', 'Năm học bắt đầu vào tháng Chín. (một khoảng dài)'],
  t1: ['I do my homework at night.', 'Tôi làm bài tập vào ban đêm.'], t2: ['We visit our grandparents at Tet.', 'Chúng tôi thăm ông bà vào dịp Tết.'],
  t3: ["Teachers' Day is on 20th November.", 'Ngày Nhà giáo là ngày 20 tháng 11.'], t4: ['We visited the museum on Friday morning.', 'Chúng tôi thăm bảo tàng vào sáng thứ Sáu.'],
  t5: ['Our school opened in 1990.', 'Trường tôi mở cửa năm 1990.'], t6: ['I read books in the evening.', 'Tôi đọc sách vào buổi tối.'],
  p1: ["Let's meet at the school gate.", 'Mình gặp nhau ở cổng trường nhé.'], p2: ['She lives at 25 Green Street.', 'Cô ấy sống ở số 25 đường Green.'],
  p3: ['The map is on the wall.', 'Bản đồ ở trên tường.'], p4: ['The library is on the left.', 'Thư viện ở bên trái.'],
  p5: ['The books are in the bag.', 'Sách ở trong cặp.'], p6: ['My uncle lives in Da Nang.', 'Chú tôi sống ở Đà Nẵng.'],
  n1: ['We went to the zoo last week.', 'Tuần trước chúng tôi đi sở thú.']
};
export const PAIRS = [   // thẻ 4: cặp dễ nhầm [cụm 1, cụm 2, giải thích]
  ['in the morning', 'on Monday morning', 'Thêm thứ vào trước buổi thì đổi in thành on.'], ['in the evening', 'at night', 'at night là ngoại lệ, học thuộc nhé.'],
  ['in the car', 'on the bus', 'Xe nhỏ chui vào ngồi: in. Xe lớn đi lại được: on.'], ['on Green Street', 'at 25 Green Street', 'Chỉ có tên đường: on. Có số nhà: at.']
];
export const pair = (a, b) => `${a}, ${b}.`;
/* ---------- Trạm 1: khóa = t|p (thời gian | nơi chốn) + at|on|in. b: [khối, nhãn, chữ] ---------- */
const M = (b, vi, use, e2) => ({ b, vi, use, e2 });
export const MACH = {
  tat: M([['S', 'câu', 'The bell rings'], ['P', 'giới từ', 'at'], ['N', 'giờ', "seven o'clock."]], 'Chuông reo lúc 7 giờ.', ['giờ: 7 o’clock, half past six', 'at night, at noon', 'dịp lễ: at Tet, at Christmas'], 'I go to bed at ten p.m.'),
  ton: M([['S', 'câu', 'We have a test'], ['P', 'giới từ', 'on'], ['N', 'thứ, ngày', 'Friday.']], 'Chúng tôi có bài kiểm tra vào thứ Sáu.', ['thứ: Monday, Sunday', 'ngày: 20th November', 'thứ + buổi: Friday morning'], 'My birthday is on 5th May.'),
  tin: M([['S', 'câu', 'We go camping'], ['P', 'giới từ', 'in'], ['N', 'tháng, mùa, năm', 'summer.']], 'Chúng tôi đi cắm trại vào mùa hè.', ['tháng, mùa, năm: May, summer, 2026', 'buổi: the morning, the afternoon, the evening'], 'It rains a lot in July.'),
  pat: M([['S', 'câu', 'The visitors are waiting'], ['P', 'giới từ', 'at'], ['N', 'một điểm', 'the bus stop.']], 'Khách đang chờ ở trạm xe buýt.', ['điểm hẹn: the gate, the bus stop, the door', 'số nhà: 25 Green Street', 'at home, at school, at work'], 'My sister is at school now.'),
  pon: M([['S', 'câu', 'Your book is'], ['P', 'giới từ', 'on'], ['N', 'bề mặt', 'the table.']], 'Sách của bạn ở trên bàn.', ['bề mặt: the wall, the table, the floor', 'tầng, tên đường: the second floor, Green Street', 'on the left, on the bus'], 'Our classroom is on the second floor.'),
  pin: M([['S', 'câu', 'The students are'], ['P', 'giới từ', 'in'], ['N', 'bên trong', 'the library.']], 'Các bạn học sinh ở trong thư viện.', ['bên trong: a room, a bag, a box', 'thành phố, đất nước: Ha Noi, Viet Nam', 'in the car, in the lake'], 'There are forty students in my class.')
};
export const plain = s => s.replace(/ [\/–] /g, ' '), machText = m => m.b.map(b => b[2]).join(' ');
/* ---------- Trạm 2: [trước chỗ trống, sau chỗ trống, giỏ, giải thích] ---------- */
export const SORT = [
  ['', "seven o'clock", 'at', 'Giờ trên đồng hồ là một điểm → at.'], ['', 'night', 'at', 'Ngoại lệ phải nhớ: at night.'], ['wait', 'the school gate', 'at', 'Cổng trường là một điểm hẹn → at.'],
  ['', 'Sunday', 'on', 'Thứ trong tuần → on.'], ['', 'Monday morning', 'on', 'Có thứ đứng trước buổi → on.'], ['a map', 'the wall', 'on', 'Bản đồ dán trên mặt tường → on.'],
  ['', 'May', 'in', 'Tháng → in.'], ['', 'the afternoon', 'in', 'Buổi trong ngày → in.'], ['a city', 'Viet Nam', 'in', 'Đất nước → in.'], ['a pen', 'the bag', 'in', 'Bút nằm bên trong cặp → in.']
];
export const sortText = v => `${v[0] ? v[0] + ' ' : ''}${v[2]} ${v[1]}.`;
/* ---------- Trạm 3: lá thư 6 chỗ trống [trước, đáp án, sau, giải thích, dịch] ---------- */
export const FILL = [
  ['Our school trip is', 'on', 'Saturday.', 'Thứ trong tuần → on.', 'Chuyến đi của trường vào thứ Bảy.'],
  ['The bus leaves', 'at', 'half past six.', 'Giờ trên đồng hồ → at.', 'Xe buýt khởi hành lúc 6 giờ 30.'],
  ['Please wait for us', 'at', 'the bus stop.', 'Trạm xe là một điểm hẹn → at.', 'Hãy chờ chúng tôi ở trạm xe buýt.'],
  ['The museum is', 'in', 'Da Nang.', 'Thành phố → in.', 'Bảo tàng ở Đà Nẵng.'],
  ['There are old photos', 'on', 'the walls.', 'Ảnh treo trên mặt tường → on.', 'Có những tấm ảnh cũ trên tường.'],
  ['We will write about the trip', 'in', 'the evening.', 'Buổi trong ngày → in.', 'Chúng ta sẽ viết về chuyến đi vào buổi tối.']
];
export const fillText = f => `${f[0]} ${f[1]} ${f[2]}`;
/* ---------- Trạm 4: w = vị trí từ sai (đếm từ 0); opts[0] = dạng đúng; tip = gợi ý khi bấm nhầm ---------- */
export const BUGS = [
  { s: ['We', 'have', 'music', 'in', 'Tuesday.'], w: 3, opts: ['on', 'at', 'to'], why: 'Tuesday là thứ trong tuần → on Tuesday.', tip: 'Chỗ này đúng rồi. Soi giới từ đứng trước Tuesday nhé!' },
  { s: ['My', 'birthday', 'is', 'on', 'May.'], w: 3, opts: ['in', 'at', 'to'], why: 'May là tháng, không có ngày cụ thể → in May.', tip: 'Chỗ này đúng rồi. May là tháng hay là ngày nhỉ?' },
  { s: ['The', 'stars', 'are', 'beautiful', 'in', 'night.'], w: 4, opts: ['at', 'on', 'to'], why: 'Ngoại lệ: at night.', tip: 'Chỗ này đúng rồi. Nhớ lại ngoại lệ đi với night!' },
  { s: ['There', 'is', 'a', 'clock', 'in', 'the', 'wall.'], w: 4, opts: ['on', 'at', 'to'], why: 'Đồng hồ treo trên mặt tường → on the wall.', tip: 'Chỗ này đúng rồi. Đồng hồ ở trên mặt tường hay chui vào trong tường?' }
];
export const bugText = b => b.s.map((w, k) => (k === b.w ? b.opts[0] : w)).join(' ');
export const LEO_READS = [...Object.values(LEC).map(x => plain(x[0])), ...PAIRS.map(p => pair(p[0], p[1])), ...Object.values(MACH).flatMap(m => [machText(m), m.e2]), ...SORT.map(sortText), ...FILL.map(fillText), ...BUGS.map(bugText)].filter((x, i, a) => a.indexOf(x) === i);
