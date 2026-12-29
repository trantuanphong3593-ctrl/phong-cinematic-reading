/* CHỦ ĐIỂM: "It" chỉ khoảng cách + should / shouldn't, Tiếng Anh 7 Unit 7 "Traffic" — toàn bộ nội dung dạy và câu hỏi (thầy sửa chữ ở đây, không cần đụng tới mã game).
   Câu hỏi: { k: nhóm, q, options, answer, explain }. Nhóm: it (It is … from … to …), far (How far), sh (should hay shouldn't), vb (dạng động từ).
   Sửa câu tiếng Anh nào có giọng đọc (SCENES, LEC, MACH, SORT, ORDER, BUGS) thì chạy lại: python3 gen-voice.py road */
export const TOPIC = { id: 'np-distance-should', en: "It for Distance · Should / Shouldn't", vi: 'It Chỉ Khoảng Cách · Should / Shouldn’t', story: 'The Way to the Museum', storyVi: 'Đường Đến Bảo Tàng' };
export const UI = {
  story: '🚦', quiz: ['⚔️', 'Luyện Tập Lên Đường'], win: 'ĐẾN NƠI AN TOÀN!', again: '↺ ĐI LẠI LẦN NỮA', toQuiz: '⚔️ VÀO LUYỆN TẬP LÊN ĐƯỜNG ▶', q: '🚦', ask: '🚦 CÂU HỎI CỦA LEO: chọn đáp án đúng', pick: 'Chọn bạn đồng hành cùng Mèo Cảnh Sát Leo:', hubNote: 'Cùng bộ câu hỏi It + should · điểm cao lưu trên máy này',
  best: 'Không sai câu nào! Em xứng đáng làm đội trưởng giao thông nhí.', ok: 'Em đã đến nơi an toàn! Làm lại các câu sai để lấy huy hiệu nhé!', lose: 'Đừng lo! Xem lại Bài Giảng rồi lên đường tiếp.'
};
const Q = (k, q, options, explain) => ({ gr: 'IT · SHOULD', k, type: 'mc', q, options, answer: options[0], explain });   // đáp án đúng luôn viết ĐẦU TIÊN, game tự xáo
export const BANK = [
  Q('it', '____ is about 2 km from my house to school.', ['It', 'There', 'They', 'He'], 'Nói khoảng cách: chủ ngữ là It.'),
  Q('it', 'It is 500 metres ____ my house to the bus stop.', ['from', 'to', 'at', 'of'], 'from nơi đi + to nơi đến.'),
  Q('it', 'It is about 10 km from here ____ the airport.', ['to', 'from', 'at', 'on'], 'from nơi đi + to nơi đến.'),
  Q('it', 'It ____ far from my school to the park. We can walk there.', ["isn't", "aren't", "doesn't", "don't"], 'It đi với is; đi bộ được nên không xa → isn’t.'),
  Q('it', 'It ____ about three kilometres from the station to the museum.', ['is', 'are', 'has', 'does'], 'It luôn đi với is, dù phía sau là three kilometres.'),
  Q('it', "____ it far from your house to school? – No, it isn't.", ['Is', 'Does', 'Are', 'Do'], 'far là tính từ nên dùng to be: Is it far…?'),
  Q('it', 'Câu nào ĐÚNG?', ['It is 3 km from here to the lake.', 'There is 3 km from here to the lake.', 'It has 3 km from here to the lake.', 'It are 3 km from here to the lake.'], 'It is + khoảng cách + from … to …'),
  Q('it', 'It is ____ 300 metres from the gate to the library, not exactly.', ['about', 'far', 'from', 'at'], 'about = khoảng, dùng khi không nói số chính xác.'),
  Q('it', "It isn't very ____ from my house to the market, only 200 metres.", ['far', 'tall', 'old', 'much'], 'far = xa.'),
  Q('it', 'Dịch: “Từ nhà tớ đến trường khoảng 2 km.”', ['It is about 2 km from my house to school.', 'My house to school is about 2 km from.', 'There are about 2 km my house to school.', 'It has about 2 km from my house to school.'], 'Tiếng Anh bắt đầu bằng It is, không dịch từng chữ.'),
  Q('far', '____ is it from your house to school? – About 2 km.', ['How far', 'How often', 'How old', 'How many'], 'Hỏi khoảng cách: How far.'),
  Q('far', 'How far is ____ from here to the cinema?', ['it', 'there', 'they', 'he'], 'How far is it from … to …?'),
  Q('far', 'How far ____ it from Ha Noi to Da Nang?', ['is', 'are', 'do', 'has'], 'How far is it…?'),
  Q('far', 'How far is it from here to the post office? – ____.', ["It's about 300 metres", "It's about 3 o'clock", 'By bus', 'Every day'], 'Hỏi How far thì trả lời bằng khoảng cách.'),
  Q('far', 'How far is it ____ the school ____ the library?', ['from / to', 'at / to', 'from / at', 'in / on'], 'from nơi đi + to nơi đến.'),
  Q('far', 'How far is it from your house to the market? – ____ only 200 metres.', ["It's", "There's", "They're", "He's"], 'Trả lời cũng bắt đầu bằng It: It’s only 200 metres.'),
  Q('far', 'Muốn hỏi “bao xa”, em dùng:', ['How far', 'How often', 'How much', 'How old'], 'How far = bao xa.'),
  Q('far', 'Câu hỏi nào ĐÚNG?', ['How far is it from here to the zoo?', 'How far it is from here to the zoo?', 'How far is from here to the zoo?', 'How far there is from here to the zoo?'], 'Câu hỏi đảo is lên trước it, và không được bỏ it.'),
  Q('sh', 'You ____ wear a helmet when you ride a motorbike.', ['should', "shouldn't", 'should to', "doesn't"], 'Đội mũ bảo hiểm là việc nên làm → should.'),
  Q('sh', 'You ____ ride your bike on the pavement.', ["shouldn't", 'should', 'should to', "doesn't"], 'Vỉa hè dành cho người đi bộ → shouldn’t.'),
  Q('sh', "It's raining. We ____ ride too fast.", ["shouldn't", 'should', 'should to', "doesn't"], 'Trời mưa đường trơn, không nên chạy nhanh → shouldn’t.'),
  Q('sh', 'You look tired. You ____ go to bed early.', ['should', "shouldn't", 'should to', "aren't"], 'Lời khuyên nên làm → should.'),
  Q('sh', 'Children ____ play football in the street.', ["shouldn't", 'should', 'should to', "doesn't"], 'Đá bóng dưới lòng đường rất nguy hiểm → shouldn’t.'),
  Q('sh', 'We ____ cross the street when the light is red.', ["shouldn't", 'should', 'should to', "aren't"], 'Đèn đỏ thì không nên qua đường → shouldn’t.'),
  Q('sh', 'You ____ look carefully before you cross the road.', ['should', "shouldn't", 'should to', "aren't"], 'Quan sát trước khi qua đường → should.'),
  Q('sh', 'Drivers ____ use their phones while driving.', ["shouldn't", 'should', 'should to', "aren't"], 'Vừa lái xe vừa dùng điện thoại là nguy hiểm → shouldn’t.'),
  Q('sh', 'She has a toothache. She ____ see a dentist.', ['should', "shouldn't", 'should to', "don't"], 'Đau răng thì nên đi nha sĩ → should.'),
  Q('sh', 'There are a lot of cars today. He ____ drive carefully.', ['should', "shouldn't", 'should to', "don't"], 'Đường đông xe thì nên lái cẩn thận → should.'),
  Q('sh', "Should I take an umbrella? – Yes, you ____. It's going to rain.", ['should', "shouldn't", 'do', 'are'], 'Hỏi bằng Should thì trả lời bằng should.'),
  Q('vb', 'You should ____ a helmet.', ['wear', 'to wear', 'wears', 'wearing'], 'Sau should là động từ nguyên mẫu, không có to.'),
  Q('vb', "She shouldn't ____ so fast.", ['drive', 'drives', 'to drive', 'driving'], 'Sau shouldn’t là động từ nguyên mẫu, dù chủ ngữ là she.'),
  Q('vb', 'He ____ go to bed late.', ["shouldn't", "doesn't should", 'not should', "shouldn't to"], 'Phủ định của should là shouldn’t, không mượn doesn’t.'),
  Q('vb', '____ we turn left here? – Yes, we should.', ['Should', 'Do', 'Are', 'Shoulds'], 'Câu hỏi: đưa Should lên đầu.'),
  Q('vb', 'What ____ I do? I am lost.', ['should', 'should to', 'am', 'does'], 'Xin lời khuyên: What should I do?'),
  Q('vb', 'Câu nào ĐÚNG?', ['He should stop at the red light.', 'He shoulds stop at the red light.', 'He should stops at the red light.', 'He should to stop at the red light.'], 'should không thêm -s, động từ phía sau giữ nguyên mẫu.'),
  Q('vb', 'Câu PHỦ ĐỊNH nào đúng?', ["You shouldn't throw rubbish on the road.", "You don't should throw rubbish on the road.", "You shouldn't throwing rubbish on the road.", "You shouldn't to throw rubbish on the road."], 'S + shouldn’t + V nguyên mẫu.'),
  Q('vb', 'Should he wait here? – No, he ____.', ["shouldn't", "doesn't", "isn't", 'not should'], 'Hỏi bằng Should thì trả lời phủ định bằng shouldn’t.'),
  Q('vb', 'We should ____ the road at the zebra crossing.', ['cross', 'crossing', 'to cross', 'crosses'], 'should + V nguyên mẫu: cross.')
];
export const KIND = { it: 'It chỉ khoảng cách', far: 'How far', sh: "Should hay shouldn't", vb: 'Dạng động từ' };
export const QUIZ_MIX = ['it', 'it', 'far', 'far', 'sh', 'sh', 'vb', 'vb'];   // 8 câu của Luyện Tập Lên Đường

/* ---------- 4 cảnh Cốt truyện ---------- who: hero | leo. light: có đèn qua đường */
export const SCENES = [
  { bg: 'lane', name: 'CẢNH 1 · HỎI ĐƯỜNG', lines: [
    { who: 'hero', en: 'Hello, Leo! I want to go to the museum.', vi: 'Chào anh Leo! Em muốn đến bảo tàng.' },
    { who: 'leo', en: 'Good idea! But first, do you know the way?', vi: 'Hay đấy! Nhưng trước hết, em có biết đường không?' },
    { who: 'leo', en: 'Answer my three questions, and we will get there safely!', vi: 'Trả lời đúng ba câu hỏi của anh, mình sẽ đến nơi an toàn!' }], cta: '🚲 LÊN ĐƯỜNG' },
  { bg: 'lane', name: 'CẢNH 2 · BAO XA?', lines: [
    { who: 'hero', en: 'Is it far from here to the museum?', vi: 'Từ đây đến bảo tàng có xa không ạ?' },
    { who: 'leo', en: 'Let me see. Look at the road sign!', vi: 'Để anh xem. Nhìn biển chỉ đường kìa!' }],
    asks: [{ who: 'leo', en: '_______ is it from here to the museum? — _______ is about two kilometres.', options: ['How far / It', 'How far / There', 'How many / It'], answer: 'How far / It', okEn: 'How far is it from here to the museum? It is about two kilometres.', okVi: 'Hỏi khoảng cách: How far is it…? Trả lời cũng bắt đầu bằng It.', badVi: 'Hỏi “bao xa” là How far. Câu trả lời về khoảng cách luôn bắt đầu bằng It.' }] },
  { bg: 'cross', name: 'CẢNH 3 · AN TOÀN TRƯỚC ĐÃ', light: true, lines: [
    { who: 'leo', en: 'Before we go, listen to me carefully!', vi: 'Trước khi đi, nghe anh dặn kỹ này!' },
    { who: 'hero', en: 'OK, Leo! What should I do?', vi: 'Vâng ạ! Em nên làm gì đây?' }],
    asks: [{ who: 'leo', en: 'You _______ wear a helmet. You _______ use your phone on the road.', options: ["should / shouldn't", "shouldn't / should", 'should / should'], answer: "should / shouldn't", okEn: "You should wear a helmet. You shouldn't use your phone on the road.", okVi: 'Việc nên làm → should. Việc không nên làm → shouldn’t. Phía sau là động từ nguyên mẫu.', badVi: 'Đội mũ bảo hiểm là việc nên làm. Dùng điện thoại khi đi đường có nên không?' }] },
  { bg: 'cross', name: 'CẢNH 4 · ĐÈN ĐỎ', light: true, end: true, lines: [
    { who: 'leo', en: 'The light is red. Find the last mistake!', vi: 'Đèn đang đỏ. Tìm lỗi cuối cùng nào!' }],
    asks: [{ ask: '🐞 LỖI CUỐI CÙNG: bấm vào chỗ sai', en: 'We should to stop at the red light.', bug: { s: ['We', 'should', 'to stop', 'at', 'the', 'red', 'light.'], w: 2, tip: 'Chỗ này đúng rồi! Hãy soi động từ đứng ngay sau should.' }, options: ['stop', 'stopping', 'stops'], answer: 'stop', okEn: 'We should stop at the red light.', okVi: 'Sau should là động từ nguyên mẫu, KHÔNG có to: should stop.', badVi: 'Sau should, động từ để nguyên: không to, không -s, không -ing.' }],
    after: [
      { who: 'hero', en: 'The light is green now. We can go!', vi: 'Đèn xanh rồi. Mình đi được rồi!' },
      { who: 'leo', en: 'Well done! It is only two hundred metres from here to the museum!', vi: 'Giỏi lắm! Từ đây đến bảo tàng chỉ còn 200 mét thôi!' }], cta: '📚 VÀO HỌC VIỆN NGỮ PHÁP' }
];

/* ---------- Bước 1: câu ví dụ trong 4 thẻ ---------- [tiếng Anh, tiếng Việt] */
export const LEC = {
  d1: ['It is two kilometres from my house to school.', 'Từ nhà tôi đến trường là 2 km.'], d2: ['It is about three hundred metres from the gate to the library.', 'Từ cổng đến thư viện khoảng 300 mét.'], d3: ["It isn't far from here to the market.", 'Từ đây đến chợ không xa.'],
  q1: ['How far is it from your house to school?', 'Từ nhà bạn đến trường bao xa?'], q2: ["It's about two kilometres.", 'Khoảng 2 km.'], q3: ["Is it far from here to the bus stop? – No, it isn't.", 'Từ đây đến trạm xe buýt có xa không? – Không xa.'],
  s1: ['You should wear a helmet.', 'Bạn nên đội mũ bảo hiểm.'], s2: ["You shouldn't ride on the pavement.", 'Bạn không nên chạy xe trên vỉa hè.'], s3: ["Should I wait here? – Yes, you should. / No, you shouldn't.", 'Tôi có nên chờ ở đây không? – Nên. / Không nên.'],
  u1: ['You look tired. You should go to bed early.', 'Bạn trông mệt quá. Bạn nên đi ngủ sớm. (lời khuyên)'], u2: ['We should go now, or we will be late.', 'Ta nên đi ngay, không thì trễ. (điều nên làm nhất)']
};
export const WRONG = [   // thẻ 4: [câu sai, câu đúng, vì sao]
  ['From my house to school is 2 km.', 'It is two kilometres from my house to school.', 'Đừng dịch từng chữ. Câu phải bắt đầu bằng It is.'], ['There is 3 km from here to the park.', 'It is three kilometres from here to the park.', 'Nói khoảng cách thì dùng It, không dùng There.'],
  ['You should to wear a helmet.', 'You should wear a helmet.', 'Sau should không có to.'], ['She should drives slowly.', 'She should drive slowly.', 'Sau should động từ không thêm -s.']
];
/* ---------- Trạm 1: khóa = d|s (khoảng cách | should) + dấu. b: [khối, nhãn, chữ] ---------- */
const M = (b, vi, e2, ans) => ({ b, vi, e2, ans });
export const MACH = {
  'd+': M([['I', 'chủ ngữ It', 'It is'], ['K', 'khoảng cách', 'about 2 km'], ['F', 'nơi đi', 'from my house'], ['T', 'nơi đến', 'to school.']], 'Từ nhà tôi đến trường khoảng 2 km.', 'It is five kilometres from here to the beach.'),
  'd-': M([['I', 'phủ định', "It isn't"], ['K', 'xa', 'far'], ['F', 'nơi đi', 'from my house'], ['T', 'nơi đến', 'to school.']], 'Từ nhà tôi đến trường không xa.', "It isn't far from the station to the museum."),
  'd?': M([['H', 'bao xa', 'How far'], ['I', 'đảo is', 'is it'], ['F', 'nơi đi', 'from your house'], ['T', 'nơi đến', 'to school?']], 'Từ nhà bạn đến trường bao xa?', 'How far is it from here to the post office?', "It's about two kilometres."),
  's+': M([['S', 'chủ ngữ', 'You'], ['O', 'nên', 'should'], ['V', 'V nguyên mẫu', 'wear'], ['C', '…', 'a helmet.']], 'Bạn nên đội mũ bảo hiểm.', 'She should drive carefully.'),
  's-': M([['S', 'chủ ngữ', 'You'], ['O', 'không nên', "shouldn't"], ['V', 'V nguyên mẫu', 'ride'], ['C', '…', 'too fast.']], 'Bạn không nên chạy xe quá nhanh.', "He shouldn't use his phone on the road."),
  's?': M([['O', 'nên', 'Should'], ['S', 'chủ ngữ', 'we'], ['V', 'V nguyên mẫu', 'cross'], ['C', '…', 'the street here?']], 'Chúng ta có nên qua đường ở đây không?', 'What should we do now?', "Yes, we should. / No, we shouldn't.")
};
export const plain = s => s.replace(/ [\/–] /g, ' '), machText = m => m.b.map(b => b[2]).join(' ');
/* ---------- Trạm 2: [việc, giỏ (y = should | n = shouldn't), dịch, giải thích] ---------- */
export const SORT = [
  ['wear a helmet', 'y', 'đội mũ bảo hiểm', 'Mũ bảo hiểm bảo vệ đầu.'], ['stop at a red light', 'y', 'dừng khi đèn đỏ', 'Đèn đỏ là phải dừng.'], ['use a phone while driving', 'n', 'dùng điện thoại khi lái xe', 'Mất tập trung rất dễ gây tai nạn.'],
  ['use the zebra crossing', 'y', 'đi ở vạch qua đường', 'Vạch kẻ là chỗ qua đường an toàn.'], ['ride too fast', 'n', 'chạy xe quá nhanh', 'Chạy nhanh thì không kịp dừng.'], ['play football in the street', 'n', 'đá bóng dưới lòng đường', 'Lòng đường dành cho xe cộ.'],
  ['fasten your seat belt', 'y', 'thắt dây an toàn', 'Dây an toàn giữ em khi xe phanh gấp.'], ['throw rubbish out of the window', 'n', 'ném rác ra cửa sổ xe', 'Vừa bẩn đường vừa nguy hiểm cho người khác.']
];
export const sortText = v => `You ${v[1] === 'y' ? 'should' : "shouldn't"} ${v[0]}.`;
/* ---------- Trạm 3: xếp mảnh thành câu (mảnh viết đúng thứ tự, game tự xáo) ---------- */
export const ORDER = [
  { p: ['It is', 'about two kilometres', 'from my house', 'to school.'], vi: 'Từ nhà tôi đến trường khoảng 2 km.', tip: 'Khoảng cách: It is + bao xa + from nơi đi + to nơi đến.' },
  { p: ['How far', 'is it', 'from here', 'to the station?'], vi: 'Từ đây đến nhà ga bao xa?', tip: 'Câu hỏi: How far + is it + from … + to …?' },
  { p: ['We', "shouldn't", 'ride', 'on the pavement.'], vi: 'Chúng ta không nên chạy xe trên vỉa hè.', tip: 'Chủ ngữ + shouldn’t + động từ nguyên mẫu.' },
  { p: ['You', 'should', 'look carefully', 'before you cross the road.'], vi: 'Bạn nên nhìn kỹ trước khi qua đường.', tip: 'Chủ ngữ + should + động từ nguyên mẫu.' }
];
export const orderText = o => o.p.join(' ');
/* ---------- Trạm 4: w = vị trí từ sai (đếm từ 0); opts[0] = dạng đúng; tip = gợi ý khi bấm nhầm ---------- */
export const BUGS = [
  { s: ['There', 'is', 'three', 'kilometres', 'from', 'here', 'to', 'the', 'park.'], w: 0, opts: ['It', 'They', 'He'], why: 'Nói khoảng cách thì chủ ngữ là It.', tip: 'Chỗ này đúng rồi. Câu nói khoảng cách phải bắt đầu bằng từ nào?' },
  { s: ['How', 'far', 'is', 'there', 'from', 'here', 'to', 'the', 'zoo?'], w: 3, opts: ['it', 'they', 'he'], why: 'How far is it from … to …?', tip: 'Chỗ này đúng rồi. Sau How far is là từ gì nhỉ?' },
  { s: ['He', "shouldn't", 'rides', 'so', 'fast.'], w: 2, opts: ['ride', 'riding', 'to ride'], why: 'Sau shouldn’t là động từ nguyên mẫu: ride.', tip: 'Chỗ này đúng rồi. Soi động từ đứng sau shouldn’t!' },
  { s: ['You', 'should', 'to look', 'both', 'ways.'], w: 2, opts: ['look', 'looks', 'looking'], why: 'Sau should không có to: should look.', tip: 'Chỗ này đúng rồi. Sau should có to không nhỉ?' }
];
export const bugText = b => b.s.map((w, k) => (k === b.w ? b.opts[0] : w)).join(' ');
export const LEO_READS = [...Object.values(LEC).map(x => plain(x[0])), ...WRONG.map(w => w[1]), ...Object.values(MACH).flatMap(m => [machText(m), m.e2, ...(m.ans ? [plain(m.ans)] : [])]), ...SORT.map(sortText), ...ORDER.map(orderText), ...BUGS.map(bugText)].filter((x, i, a) => a.indexOf(x) === i);
