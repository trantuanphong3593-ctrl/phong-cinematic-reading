/* CHỦ ĐIỂM: PRESENT SIMPLE — toàn bộ nội dung dạy và câu hỏi (thầy sửa chữ ở đây, không cần đụng tới mã game).
   Câu hỏi: { k: nhóm, q, options, answer, explain }. Nhóm: be (am/is/are), v (V / V-s/es), do (do/does), ad (trạng từ tần suất, dấu hiệu).
   Sửa câu tiếng Anh nào có giọng đọc (SCENES, LEC, ES, MACH, SORT, PLACE, BUGS) thì chạy lại: python3 gen-voice.py present */
export const TOPIC = { id: 'np-present-simple', en: 'Present Simple', vi: 'Thì Hiện Tại Đơn', story: 'The Clockwork Town', storyVi: 'Một Ngày Ở Thị Trấn Đồng Hồ' };
export const UI = {
  story: '🕰️', quiz: ['⚔️', 'Luyện Tập Sửa Đồng Hồ'], win: 'ĐỒNG HỒ CHẠY RỒI!', again: '↺ SỬA ĐỒNG HỒ LẠI', toQuiz: '⚔️ VÀO LUYỆN TẬP SỬA ĐỒNG HỒ ▶', q: '⏰', ask: '🔧 SỬA LỊCH TRÌNH: chọn dạng đúng', pick: 'Chọn bạn đồng hành cùng Mèo Trưởng Ga Leo:', hubNote: 'Cùng bộ câu hỏi Hiện Tại Đơn · điểm cao lưu trên máy này',
  best: 'Không sai câu nào! Em xứng đáng làm trưởng ga danh dự.', ok: 'Đồng hồ chạy lại rồi! Làm lại các câu sai để lấy huy hiệu nhé!', lose: 'Đừng lo! Xem lại Bài Giảng rồi quay lại sửa đồng hồ tiếp.'
};
const Q = (k, q, options, explain) => ({ gr: 'PRESENT SIMPLE', k, type: 'mc', q, options, answer: options[0], explain });   // đáp án đúng luôn viết ĐẦU TIÊN, game tự xáo
export const BANK = [
  Q('be', 'She ____ always happy.', ['is', 'are', 'am', 'does'], 'She đi với is.'),
  Q('be', 'They ____ at home on Sundays. (not be)', ["aren't", "isn't", "don't", "doesn't"], 'They đi với are, phủ định: aren’t.'),
  Q('be', 'I ____ a student at this school.', ['am', 'is', 'are', 'do'], 'I chỉ đi với am.'),
  Q('be', 'My friends ____ always on time.', ['are', 'is', 'am', 'do'], 'My friends là số nhiều → are.'),
  Q('be', 'The town clock ____ very old.', ['is', 'are', 'am', 'does'], 'The town clock là số ít → is.'),
  Q('be', '____ your brother good at maths?', ['Is', 'Are', 'Does', 'Do'], 'good là tính từ nên dùng to be; your brother là số ít → Is.'),
  Q('be', '____ you tired after school?', ['Are', 'Is', 'Do', 'Does'], 'tired là tính từ nên dùng to be; you → Are.'),
  Q('be', 'Mina and Ben ____ in class 7A.', ['are', 'is', 'am', 'does'], 'Hai người là số nhiều → are.'),
  Q('be', 'It ____ cold here in summer. (not be)', ["isn't", "aren't", "doesn't", "don't"], 'It đi với is, phủ định: isn’t.'),
  Q('be', 'Are you a teacher? – No, I ____.', ["'m not", "aren't", "don't", "isn't"], 'Trả lời với I: No, I’m not.'),
  Q('be', 'Câu nào ĐÚNG?', ['We are never late for school.', 'We is never late for school.', 'We do never late for school.', 'We am never late for school.'], 'We đi với are, trạng từ never đứng sau to be.'),
  Q('v', 'My brother ____ to school by bus. (go)', ['goes', 'go', 'gos', 'going'], 'My brother = he; go tận cùng o → thêm -es: goes.'),
  Q('v', 'Uncle Chris ____ bread every morning. (bake)', ['bakes', 'bake', 'bakies', 'baking'], 'Uncle Chris = he → bakes.'),
  Q('v', 'She ____ TV after dinner. (watch)', ['watches', 'watch', 'watchs', 'watchies'], 'watch tận cùng ch → thêm -es: watches.'),
  Q('v', 'They ____ football every Sunday. (play)', ['play', 'plays', 'playes', 'playing'], 'They → động từ giữ nguyên: play.'),
  Q('v', 'Ben ____ English every evening. (study)', ['studies', 'studys', 'study', 'studyes'], 'Phụ âm d + y → đổi y thành ies: studies.'),
  Q('v', 'The bird ____ over the clock tower every day. (fly)', ['flies', 'flys', 'fly', 'flyes'], 'Phụ âm l + y → đổi y thành ies: flies.'),
  Q('v', 'He ____ his hands before meals. (wash)', ['washes', 'wash', 'washs', 'washies'], 'wash tận cùng sh → thêm -es: washes.'),
  Q('v', 'The cat ____ a long tail. (have)', ['has', 'haves', 'have', 'having'], 'Ngoại lệ: have → has với he / she / it.'),
  Q('v', 'We ____ our homework in the evening. (do)', ['do', 'does', 'dos', 'doing'], 'We → động từ giữ nguyên: do.'),
  Q('v', 'The sun ____ in the east. (rise)', ['rises', 'rise', 'risies', 'rising'], 'Sự thật hiển nhiên; The sun = it → rises.'),
  Q('v', "My parents ____ up at five o'clock. (get)", ['get', 'gets', 'getes', 'getting'], 'My parents = they → get.'),
  Q('v', 'Leo often ____ fish for lunch. (eat)', ['eats', 'eat', 'eates', 'eating'], 'Leo = he → eats. Meo, ngày nào ta cũng ăn!'),
  Q('v', 'The train ____ at 7 a.m. every day. (leave)', ['leaves', 'leave', 'leavies', 'leaving'], 'Lịch trình tàu; The train = it → leaves.'),
  Q('do', 'She ____ like coffee.', ["doesn't", "don't", "isn't", "aren't"], 'like là động từ thường, She → doesn’t.'),
  Q('do', '____ he play football?', ['Does', 'Do', 'Is', 'Are'], 'play là động từ thường, he → Does.'),
  Q('do', 'Does Tom ____ milk?', ['like', 'likes', 'liking', 'to like'], 'Có Does thì động từ bỏ -s: like.'),
  Q('do', 'They ____ go to school on Sundays.', ["don't", "doesn't", "aren't", "isn't"], 'They + động từ thường → don’t.'),
  Q('do', '____ you live near here?', ['Do', 'Does', 'Are', 'Is'], 'live là động từ thường, you → Do.'),
  Q('do', "He doesn't ____ up late.", ['get', 'gets', 'getting', 'getes'], 'Có doesn’t thì động từ về nguyên mẫu: get.'),
  Q('do', 'Do they work here? – Yes, they ____.', ['do', 'does', 'are', 'work'], 'Hỏi bằng Do thì trả lời ngắn bằng do.'),
  Q('do', 'Does she speak French? – No, she ____.', ["doesn't", "don't", "isn't", 'speaks'], 'Hỏi bằng Does thì trả lời phủ định bằng doesn’t.'),
  Q('do', 'What time ____ the shop open?', ['does', 'do', 'is', 'are'], 'the shop = it, open ở đây là động từ → does.'),
  Q('do', 'Where ____ your parents work?', ['do', 'does', 'are', 'is'], 'your parents = they → do.'),
  Q('do', 'Câu PHỦ ĐỊNH nào đúng?', ["He doesn't play tennis.", "He doesn't plays tennis.", "He don't play tennis.", 'He not plays tennis.'], 'He + doesn’t + V nguyên mẫu.'),
  Q('ad', 'Câu nào đặt always ĐÚNG chỗ?', ['She always drinks milk.', 'She drinks always milk.', 'Always she drinks milk.', 'She always is drinks milk.'], 'Trạng từ tần suất đứng TRƯỚC động từ thường.'),
  Q('ad', 'Câu nào đặt usually ĐÚNG chỗ?', ['He is usually at home.', 'He is at usually home.', 'Is usually he at home.', 'He at home is usually.'], 'Trạng từ tần suất đứng SAU to be.'),
  Q('ad', 'Câu nào ĐÚNG?', ['They never eat fast food.', 'They eat never fast food.', 'Never they eat fast food.', "They don't never eat fast food."], 'never đứng trước eat, và never đã có nghĩa “không”.'),
  Q('ad', 'My dad ____ late for work.', ['is never', 'does never', 'are never', 'never be'], 'My dad → is, never đứng sau to be.'),
  Q('ad', 'Ben ____ to music at night. (often / listen)', ['often listens', 'often listen', 'listen often', 'is often listens'], 'often đứng trước động từ thường, Ben → listens.'),
  Q('ad', 'I brush my teeth ____.', ['every day', 'yesterday', 'last night', 'two days ago'], 'every day là dấu hiệu của thì Hiện tại đơn.'),
  Q('ad', 'He goes swimming ____.', ['twice a week', 'two weeks ago', 'last week', 'yesterday'], 'goes là hiện tại đơn → twice a week.'),
  Q('ad', '____ do you play chess? – Once a week.', ['How often', 'How much', 'How old', 'How far'], 'Hỏi mức độ thường xuyên: How often.'),
  Q('ad', 'Từ nào nghĩa là “không bao giờ”?', ['never', 'always', 'often', 'usually'], 'never = 0%, không bao giờ.'),
  Q('ad', 'Từ nào nghĩa là “hiếm khi”?', ['rarely', 'usually', 'always', 'often'], 'rarely = hiếm khi, khoảng 10%.')
];
export const KIND = { be: 'Am / Is / Are', v: 'V hay V-s/es', do: 'Do / Does', ad: 'Trạng từ tần suất' };
export const QUIZ_MIX = ['be', 'be', 'v', 'v', 'do', 'do', 'ad', 'ad'];   // 8 câu của Luyện Tập Sửa Đồng Hồ

/* ---------- 4 cảnh Cốt truyện ---------- who: hero | leo | chris | tom. hour: giờ hiện trên đồng hồ */
export const SCENES = [
  { bg: 'town', name: 'CẢNH 1 · QUẢNG TRƯỜNG ĐỒNG HỒ', lines: [
    { who: 'leo', en: "Oh no! The big clock doesn't move!", vi: 'Ôi không! Chiếc đồng hồ lớn không chạy nữa!' },
    { who: 'hero', en: 'Now the whole town is late!', vi: 'Giờ cả thị trấn đều trễ giờ hết rồi!' },
    { who: 'leo', en: 'This clock eats good grammar. Help me feed it, please!', vi: 'Đồng hồ này “ăn” ngữ pháp đúng để chạy. Giúp ta cho nó ăn nhé!' }], cta: '🔧 BẮT ĐẦU SỬA LỊCH TRÌNH' },
  { bg: 'street', name: 'CẢNH 2 · 6:00 TIỆM BÁNH BÁC CHRIS', guest: 'chris', lines: [
    { who: 'chris', en: 'Good morning! I bake bread every day!', vi: 'Chào buổi sáng! Ngày nào bác cũng nướng bánh mì!' },
    { who: 'hero', en: 'It smells so good! And he likes the morning news.', vi: 'Thơm quá đi! Bác ấy còn thích xem tin tức buổi sáng nữa.' }],
    asks: [{ who: 'leo', en: 'Every morning, he _______ (bake) bread and _______ (watch) the news.', options: ['bakes / watches', 'bake / watch', 'bakes / watchs'], answer: 'bakes / watches', okEn: 'Every morning, he bakes bread and watches the news.', okVi: 'He / She / It thì động từ thêm -s hoặc -es: bake → bakes, watch tận cùng ch → watches.', badVi: 'Chủ ngữ là he nên động từ phải thêm -s / -es. Nhớ: watch tận cùng ch thì thêm -es.' }] },
  { bg: 'street', name: 'CẢNH 3 · 7:00 GA TÀU', guest: 'tom', train: true, lines: [
    { who: 'leo', en: 'All aboard! Tom, do you want some milk?', vi: 'Mời lên tàu! Tom ơi, cháu uống sữa không?' },
    { who: 'tom', en: 'No, thank you! I drink orange juice every morning.', vi: 'Dạ không, cảm ơn chú! Sáng nào cháu cũng uống nước cam.' }],
    asks: [{ who: 'leo', en: '_______ Tom like milk? — No, he _______ like milk.', options: ["Does / doesn't", "Do / don't", "Does / don't"], answer: "Does / doesn't", okEn: "Does Tom like milk? No, he doesn't like milk.", okVi: '⚠️ Có does / doesn’t rồi thì động từ BỎ -s/-es: like, không phải likes!', badVi: 'Tom = he, nên câu hỏi dùng Does, câu phủ định dùng doesn’t.' }] },
  { bg: 'town', name: 'CẢNH 4 · CHỐT GIỜ', end: true, lines: [
    { who: 'leo', en: 'The clock is almost ready. Find the last mistake!', vi: 'Đồng hồ sắp chạy rồi. Tìm lỗi cuối cùng nào!' }],
    asks: [{ ask: '🐞 LỖI CUỐI CÙNG: bấm vào chỗ sai', en: 'My friends is always on time.', bug: { s: ['My', 'friends', 'is', 'always', 'on', 'time.'], w: 2, tip: 'Chỗ này giữ nguyên nhé! Hãy soi xem to be có hợp với “friends” (nhiều bạn) không?' }, options: ['are', 'am', 'be'], answer: 'are', okEn: 'My friends are always on time.', okVi: 'My friends là số nhiều (= they) nên đi với are.', badVi: 'friends là nhiều bạn, giống như they. They đi với to be nào nhỉ?' }],
    after: [
      { who: 'hero', en: 'Tick tock! The clock works again!', vi: 'Tích tắc! Đồng hồ chạy lại rồi!' },
      { who: 'leo', en: 'Great job! A good student never stops learning!', vi: 'Giỏi lắm! Học sinh giỏi thì không bao giờ ngừng học!' }], cta: '📚 VÀO HỌC VIỆN NGỮ PHÁP' }
];

/* ---------- Bước 1: câu ví dụ trong 4 thẻ ---------- [tiếng Anh, tiếng Việt] */
export const LEC = {
  a1: ["I always get up at six o'clock.", 'Tôi luôn thức dậy lúc 6 giờ. (thói quen)'], a2: ['The sun rises in the east.', 'Mặt trời mọc ở hướng đông. (sự thật hiển nhiên)'], a3: ["The train leaves at seven o'clock.", 'Tàu khởi hành lúc 7 giờ. (lịch trình)'],
  p1: ['She always drinks milk.', 'Cô ấy luôn uống sữa.'], p2: ['She is always happy.', 'Cô ấy luôn vui vẻ.'],
  b2: ["They aren't at home.", 'Họ không ở nhà.'], b3: ["Are you tired? – Yes, I am. / No, I'm not.", 'Bạn có mệt không? – Có. / Không.'],
  c1: ['They play football.', 'Họ chơi bóng đá.'], c2: ['She plays football.', 'Cô ấy chơi bóng đá.'], c3: ["They don't play football.", 'Họ không chơi bóng đá.'], c4: ["She doesn't play football.", 'Cô ấy không chơi bóng đá.'], c5: ['Does he play football? – Yes, he does. / No, he doesn\'t.', 'Cậu ấy có chơi bóng đá không? – Có. / Không.']
};
export const FREQ = [['always', 100, 'luôn luôn'], ['usually', 80, 'thường xuyên'], ['often', 60, 'thường'], ['sometimes', 40, 'thỉnh thoảng'], ['rarely', 10, 'hiếm khi'], ['never', 0, 'không bao giờ']];
export const FREQ_SAY = 'always, usually, often, sometimes, rarely, never.', SIGN_SAY = 'every day, every week, every month, once a week, twice a week.';
/* quy tắc thêm -s / -es: [tên, cách làm, các cặp động từ] */
export const ES = [
  ['Thông thường', '+ s', [['play', 'plays'], ['read', 'reads']], 'bg-sky-200'], ['Tận cùng o, s, sh, ch, x, z', '+ es', [['go', 'goes'], ['watch', 'watches'], ['wash', 'washes']], 'bg-amber-200'],
  ['Phụ âm + y', 'y → ies', [['study', 'studies'], ['fly', 'flies']], 'bg-lime-200'], ['Ngoại lệ', 'học thuộc', [['have', 'has']], 'bg-rose-200']
];
/* ---------- Trạm 1: khóa = v|b (động từ thường | to be) + p|s (I-You-We-They | He-She-It) + dấu. b: [khối, nhãn, chữ] ---------- */
const M = (b, vi, e2, ans) => ({ b, vi, e2, ans });
export const MACH = {
  'vp+': M([['S', 'S', 'They'], ['V', 'V', 'play'], ['C', '…', 'football'], ['T', 'dấu hiệu', 'every day.']], 'Họ chơi bóng đá mỗi ngày.', "I get up at six o'clock."),
  'vp-': M([['S', 'S', 'They'], ['N', "don't", "don't"], ['V', 'V', 'play'], ['C', '…', 'football'], ['T', 'dấu hiệu', 'every day.']], 'Họ không chơi bóng đá mỗi ngày.', "I don't get up at six o'clock."),
  'vp?': M([['D', 'Do', 'Do'], ['S', 'S', 'they'], ['V', 'V', 'play'], ['C', '…', 'football'], ['T', 'dấu hiệu', 'every day?']], 'Họ có chơi bóng đá mỗi ngày không?', "Do you get up at six o'clock?", "Yes, they do. / No, they don't."),
  'vs+': M([['S', 'S', 'She'], ['V', 'V(s/es)', 'plays'], ['C', '…', 'football'], ['T', 'dấu hiệu', 'every day.']], 'Cô ấy chơi bóng đá mỗi ngày.', "He gets up at six o'clock."),
  'vs-': M([['S', 'S', 'She'], ['N', "doesn't", "doesn't"], ['V', 'V', 'play'], ['C', '…', 'football'], ['T', 'dấu hiệu', 'every day.']], 'Cô ấy không chơi bóng đá mỗi ngày.', "He doesn't get up at six o'clock."),
  'vs?': M([['D', 'Does', 'Does'], ['S', 'S', 'she'], ['V', 'V', 'play'], ['C', '…', 'football'], ['T', 'dấu hiệu', 'every day?']], 'Cô ấy có chơi bóng đá mỗi ngày không?', "Does he get up at six o'clock?", "Yes, she does. / No, she doesn't."),
  'bp+': M([['S', 'S', 'They'], ['B', 'are', 'are'], ['C', '…', 'at home'], ['T', 'dấu hiệu', 'every evening.']], 'Tối nào họ cũng ở nhà.', 'I am always on time.'),
  'bp-': M([['S', 'S', 'They'], ['B', "aren't", "aren't"], ['C', '…', 'at home'], ['T', 'dấu hiệu', 'every evening.']], 'Không phải tối nào họ cũng ở nhà.', 'I am not late.'),
  'bp?': M([['B', 'Are', 'Are'], ['S', 'S', 'they'], ['C', '…', 'at home'], ['T', 'dấu hiệu', 'every evening?']], 'Tối nào họ cũng ở nhà phải không?', 'Am I late?', "Yes, they are. / No, they aren't."),
  'bs+': M([['S', 'S', 'She'], ['B', 'is', 'is'], ['C', '…', 'at home'], ['T', 'dấu hiệu', 'every evening.']], 'Tối nào cô ấy cũng ở nhà.', 'He is always on time.'),
  'bs-': M([['S', 'S', 'She'], ['B', "isn't", "isn't"], ['C', '…', 'at home'], ['T', 'dấu hiệu', 'every evening.']], 'Không phải tối nào cô ấy cũng ở nhà.', "He isn't late."),
  'bs?': M([['B', 'Is', 'Is'], ['S', 'S', 'she'], ['C', '…', 'at home'], ['T', 'dấu hiệu', 'every evening?']], 'Tối nào cô ấy cũng ở nhà phải không?', 'Is he late?', "Yes, she is. / No, she isn't.")
};
export const plain = s => s.replace(/ [\/–] /g, ' '), pair = (a, b) => `${a}, ${b}.`, machText = m => m.b.map(b => b[2]).join(' ');
/* ---------- Trạm 2: [động từ, dạng he/she/it, giỏ (s | es | ies), giải thích] ---------- */
export const SORT = [
  ['play', 'plays', 's', 'play có nguyên âm a trước y nên chỉ thêm -s.'], ['watch', 'watches', 'es', 'watch tận cùng ch → thêm -es.'], ['study', 'studies', 'ies', 'Trước y là phụ âm d → đổi y thành ies.'], ['read', 'reads', 's', 'read là động từ thông thường: thêm -s.'],
  ['go', 'goes', 'es', 'go tận cùng o → thêm -es.'], ['wash', 'washes', 'es', 'wash tận cùng sh → thêm -es.'], ['fly', 'flies', 'ies', 'Trước y là phụ âm l → đổi y thành ies.'], ['cook', 'cooks', 's', 'cook là động từ thông thường: thêm -s.']
];
/* ---------- Trạm 3: a = đầu câu, m = động từ ở giữa 2 ô trống, z = cuối câu; ok: 0 = ô trước, 1 = ô sau ---------- */
export const PLACE = [
  { w: 'always', a: 'She', m: 'drinks', z: 'milk in the morning.', ok: 0, vi: 'Cô ấy luôn uống sữa vào buổi sáng.', why: 'drinks là động từ thường → always đứng TRƯỚC.', no: 'drinks là động từ thường. Trạng từ tần suất phải đứng trước nó!' },
  { w: 'usually', a: 'He', m: 'is', z: 'at home on Sundays.', ok: 1, vi: 'Cậu ấy thường ở nhà vào Chủ nhật.', why: 'is là to be → usually đứng SAU.', no: 'is là to be. Trạng từ tần suất phải đứng sau nó!' },
  { w: 'never', a: 'They', m: 'eat', z: 'fast food.', ok: 0, vi: 'Họ không bao giờ ăn đồ ăn nhanh.', why: 'eat là động từ thường → never đứng TRƯỚC.', no: 'eat là động từ thường. Trạng từ tần suất phải đứng trước nó!' },
  { w: 'often', a: 'We', m: 'are', z: 'busy on Mondays.', ok: 1, vi: 'Chúng tôi thường bận vào thứ Hai.', why: 'are là to be → often đứng SAU.', no: 'are là to be. Trạng từ tần suất phải đứng sau nó!' }
];
export const placeText = p => [p.a, ...(p.ok ? [p.m, p.w] : [p.w, p.m]), p.z].join(' ');
/* ---------- Trạm 4: w = vị trí từ sai (đếm từ 0); opts[0] = dạng đúng; tip = gợi ý khi bấm nhầm ---------- */
export const BUGS = [
  { s: ['She', "don't", 'like', 'coffee.'], w: 1, opts: ["doesn't", "isn't", "aren't"], why: 'She đi với doesn’t, không đi với don’t.', tip: 'Giữ nguyên chỗ này nhé! She thì dùng don’t hay doesn’t nhỉ?' },
  { s: ['Does', 'he', 'plays', 'football?'], w: 2, opts: ['play', 'playing', 'playes'], why: 'Có Does rồi thì động từ bỏ -s: play.', tip: 'Chỗ này đúng rồi. Does đã “lấy” mất -s, vậy động từ chính phải thế nào?' },
  { s: ['My', 'brother', 'go', 'to', 'school', 'by', 'bus.'], w: 2, opts: ['goes', 'gos', 'going'], why: 'My brother = he, go tận cùng o → goes.', tip: 'Chỗ này đúng rồi. My brother = he, hãy soi động từ đứng cạnh nó!' },
  { s: ['Are', 'you', 'often', 'late?', 'No,', 'we', "isn't."], w: 6, opts: ["aren't.", "don't.", "am not."], why: 'We đi với are → No, we aren’t.', tip: 'Chỗ này đúng rồi. Soi câu trả lời: we đi với to be nào?' }
];
export const bugText = b => b.s.map((w, k) => (k === b.w ? b.opts[0] : w)).join(' ');
export const LEO_READS = [...Object.values(LEC).map(x => plain(x[0])), FREQ_SAY, SIGN_SAY, ...ES.flatMap(e => e[2].map(p => pair(...p))), ...Object.values(MACH).flatMap(m => [machText(m), m.e2, ...(m.ans ? [plain(m.ans)] : [])]), ...SORT.map(v => pair(v[0], v[1])), ...PLACE.map(placeText), ...BUGS.map(bugText)].filter((x, i, a) => a.indexOf(x) === i);
