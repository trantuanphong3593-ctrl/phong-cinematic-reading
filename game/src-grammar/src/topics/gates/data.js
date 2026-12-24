/* CHỦ ĐIỂM: PAST SIMPLE vs PRESENT PERFECT — toàn bộ nội dung dạy và câu hỏi (thầy sửa chữ ở đây, không cần đụng tới mã game).
   Câu hỏi: { k: nhóm, q, options, answer, explain }. Nhóm: ps (đáp án là Quá khứ đơn), pp (đáp án là Hiện tại hoàn thành), sg (dấu hiệu), cx (ngữ cảnh). Luyện Tập lấy 5 ps + 5 pp; Khu Vui Chơi dùng cả 4 nhóm.
   Với already / yet / just KHÔNG đưa dạng V2 làm đáp án sai, vì tiếng Anh Mỹ vẫn nói "I already finished".
   Sửa câu tiếng Anh nào có giọng đọc (SCENES, LEC, WORDS, MACH, SORT, CTX, BUGS) thì chạy lại: python3 gen-voice.py gates */
export const TOPIC = { id: 'np-past-vs-perfect', en: 'Past Simple vs. Present Perfect', vi: 'Quá Khứ Đơn hay Hiện Tại Hoàn Thành', story: 'Two Gates of Time', storyVi: 'Hai Cánh Cổng Thời Gian' };
export const UI = {
  story: '⏳', academy: 'Học Viện So Sánh', quiz: ['⚔️', 'Luyện Tập Phân Loại'], win: 'PHÂN LOẠI XONG!', again: '↺ PHÂN LOẠI LẠI', toQuiz: '⚔️ VÀO LUYỆN TẬP PHÂN LOẠI ▶', q: '⏳', ask: '🏷️ GẮN THẺ HIỆN VẬT: chọn dạng đúng', pick: 'Chọn bạn đồng hành cùng Mèo Giám Tuyển Leo:', hubNote: 'Cùng bộ câu hỏi phân biệt 2 thì · điểm cao lưu trên máy này',
  best: 'Không sai câu nào! Em xứng đáng giữ chìa khóa bảo tàng.', ok: 'Phân loại tốt lắm! Làm lại các câu sai để lấy huy hiệu nhé!', lose: 'Đừng lo! Xem lại Bài Giảng rồi quay lại phân loại tiếp.'
};
const Q = (k, q, options, explain) => ({ gr: 'PAST hay PERFECT', k, type: 'mc', q, options, answer: options[0], explain });   // đáp án đúng luôn viết ĐẦU TIÊN, game tự xáo
export const BANK = [
  Q('ps', 'I ____ my old teacher yesterday. (meet)', ['met', 'have met', 'has met', 'meet'], '📦 yesterday đã đóng hộp → Quá khứ đơn: met.'),
  Q('ps', 'We ____ to Hue last summer. (go)', ['went', 'have gone', 'has gone', 'go'], '📦 last summer đã qua → Quá khứ đơn: went.'),
  Q('ps', 'She ____ this phone two weeks ago. (buy)', ['bought', 'has bought', 'have bought', 'buys'], '📦 two weeks ago → Quá khứ đơn: bought.'),
  Q('ps', 'They ____ this school in 2015. (build)', ['built', 'have built', 'has built', 'build'], '📦 in + năm đã qua → Quá khứ đơn: built.'),
  Q('ps', 'Ben ____ a bad cold last week. (have)', ['had', 'has had', 'have had', 'has'], '📦 last week → Quá khứ đơn: had.'),
  Q('ps', 'When I was six, I ____ in Can Tho. (live)', ['lived', 'have lived', 'has lived', 'live'], '📦 When I was six là chuyện hồi nhỏ, đã xong → lived.'),
  Q('ps', '____ you ____ the match last night? (watch)', ['Did / watch', 'Have / watched', 'Did / watched', 'Do / watch'], '📦 last night → Did + S + V nguyên mẫu.'),
  Q('ps', 'He ____ his homework last night. (not do)', ["didn't do", "hasn't done", "didn't did", "doesn't do"], '📦 last night → didn’t + V nguyên mẫu: didn’t do.'),
  Q('ps', 'What time ____ the train ____ yesterday? (leave)', ['did / leave', 'has / left', 'did / left', 'does / leave'], '📦 Hỏi giờ cụ thể hôm qua → did + S + leave.'),
  Q('ps', 'Mum ____ a cake an hour ago. (make)', ['made', 'has made', 'have made', 'makes'], '📦 an hour ago: mới một tiếng nhưng vẫn là “ago” → made.'),
  Q('ps', 'Mozart ____ his first music when he was five. (write)', ['wrote', 'has written', 'have written', 'writes'], '📦 when he was five là mốc trong quá khứ → wrote.'),
  Q('ps', 'Leo ____ all the milk five minutes ago. (drink)', ['drank', 'has drunk', 'have drunk', 'drinks'], '📦 five minutes ago → Quá khứ đơn: drank. Ta vô tội, meo!'),
  Q('ps', 'I ____ my bike yesterday, but I repaired it this morning. (break)', ['broke', 'have broken', 'has broken', 'break'], '📦 yesterday, mà cũng sửa xong rồi → broke.'),
  Q('ps', 'The first men ____ on the moon in 1969. (land)', ['landed', 'have landed', 'has landed', 'land'], '📦 in 1969 → Quá khứ đơn: landed.'),
  Q('ps', 'We ____ to school last Monday. It was a holiday. (not go)', ["didn't go", "haven't gone", "didn't went", "don't go"], '📦 last Monday → didn’t + V nguyên mẫu: didn’t go.'),
  Q('ps', 'She ____ us a funny story last Friday. (tell)', ['told', 'has told', 'have told', 'tells'], '📦 last Friday → Quá khứ đơn: told.'),
  Q('pp', 'I ____ Tom since we were in Grade 1. (know)', ['have known', 'knew', 'has known', 'know'], '🌉 since: quen từ lớp 1 đến bây giờ → have known.'),
  Q('pp', 'She ____ here for five years, and she still works here. (work)', ['has worked', 'worked', 'have worked', 'works'], '🌉 still: bây giờ vẫn còn làm → has worked.'),
  Q('pp', 'We ____ three tests so far this month. (take)', ['have taken', 'took', 'has taken', 'take'], '🌉 so far = cho đến bây giờ → have taken.'),
  Q('pp', 'Look! Someone ____ the window. There is glass on the floor. (break)', ['has broken', 'have broken', 'has broke', 'has break'], '🌉 Kết quả còn thấy ngay bây giờ → has + V3: broken.'),
  Q('pp', '____ you ever ____ a lion? (see)', ['Have / seen', 'Has / seen', 'Have / saw', 'Did / seen'], '🌉 ever hỏi về trải nghiệm → Have + S + ever + V3.'),
  Q('pp', 'I ____ never ____ snow in my life. (see)', ['have / seen', 'has / seen', 'have / saw', 'did / seen'], '🌉 never, tính đến bây giờ → have never seen.'),
  Q('pp', 'He ____ his lunch yet. (not finish)', ["hasn't finished", "haven't finished", "hasn't finish", "didn't finished"], '🌉 yet = đến giờ vẫn chưa → hasn’t + V3/ed.'),
  Q('pp', 'They ____ just ____ home. (arrive)', ['have / arrived', 'has / arrived', 'have / arrive', 'are / arrive'], '🌉 just = vừa mới → have just arrived.'),
  Q('pp', 'Mina ____ her room already. It looks great now! (clean)', ['has cleaned', 'have cleaned', 'has clean', 'is clean'], '🌉 already và phòng sạch bây giờ → has cleaned.'),
  Q('pp', 'It ____ sunny since Monday. (be)', ['has been', 'was', 'have been', 'is'], '🌉 since Monday đến nay → has been.'),
  Q('pp', 'My parents ____ married for 20 years. They are very happy together. (be)', ['have been', 'were', 'has been', 'are'], '🌉 20 năm rồi và vẫn đang hạnh phúc → have been.'),
  Q('pp', 'Up to now, Leo ____ ten fish. (catch)', ['has caught', 'caught', 'have caught', 'catches'], '🌉 Up to now = cho đến bây giờ → has caught. Con thứ 11 sắp tới!'),
  Q('pp', 'We ____ each other since last summer. (not see)', ["haven't seen", "didn't see", "hasn't seen", "don't see"], '🌉 since last summer: từ hè năm ngoái ĐẾN NAY → haven’t seen.'),
  Q('pp', 'How long ____ you ____ Mr. Nam? – Since 2020. (know)', ['have / known', 'did / know', 'has / known', 'do / know'], '🌉 Trả lời bằng Since → How long have you known…?'),
  Q('pp', 'This is the best pizza I ____ ever ____. (eat)', ['have / eaten', 'has / eaten', 'have / ate', 'am / eating'], '🌉 So sánh nhất + ever → have ever eaten.'),
  Q('pp', 'She ____ in Da Nang since 2018. (live)', ['has lived', 'lived', 'have lived', 'lives'], '🌉 since 2018, giờ vẫn sống → has lived.'),
  Q('pp', "I ____ my leg, so I can't play football now. (break)", ['have broken', 'has broken', 'have broke', 'am broken'], '🌉 Kết quả bây giờ: không đá bóng được → have broken.'),
  Q('sg', 'Cụm nào đi với Quá khứ đơn?', ['three days ago', 'since Monday', 'so far', 'up to now'], '📦 ago là thời điểm đã đóng hộp.'),
  Q('sg', 'Cụm nào đi với Hiện tại hoàn thành?', ['since 2020', 'in 2020', 'last year', 'two days ago'], '🌉 since 2020 = từ 2020 đến bây giờ.'),
  Q('sg', 'Từ nào KHÔNG đi với have / has + V3?', ['yesterday', 'already', 'never', 'just'], '📦 yesterday là quá khứ đã đóng, chỉ đi với Quá khứ đơn.'),
  Q('sg', 'Từ nào là dấu hiệu của Hiện tại hoàn thành?', ['yet', 'ago', 'last night', 'in 2019'], '🌉 yet = chưa, tính đến bây giờ.'),
  Q('sg', 'I have lived here ____ 2018.', ['since', 'in', 'ago', 'for'], '🌉 have lived + since + mốc thời gian.'),
  Q('sg', 'I lived there ____ 2018, but I live here now.', ['in', 'since', 'ago', 'yet'], '📦 lived + in + năm: chuyện đã xong.'),
  Q('sg', 'We met two weeks ____.', ['ago', 'for', 'since', 'yet'], '📦 met + khoảng thời gian + ago.'),
  Q('sg', "I haven't seen her ____ last year.", ['since', 'in', 'ago', 'for'], '🌉 haven’t seen + since + mốc.'),
  Q('cx', '“I lived in Hue in 2018.” Bây giờ tôi còn sống ở Huế không?', ['Không, chuyện đã qua', 'Có, vẫn đang sống', 'Sắp chuyển đến Huế', 'Chưa từng ở Huế'], '📦 lived + in 2018: chuyện đã đóng hộp.'),
  Q('cx', '“I have lived in Hue since 2018.” Bây giờ tôi còn sống ở Huế không?', ['Có, vẫn đang sống', 'Không, chuyện đã qua', 'Sắp chuyển đến Huế', 'Chưa từng ở Huế'], '🌉 have lived + since: từ 2018 đến tận bây giờ.'),
  Q('cx', '“Tom has lost his key.” Câu này nghĩa là gì?', ['Bây giờ Tom chưa có chìa', 'Tom tìm thấy chìa rồi', 'Tom sẽ mất chìa', 'Tom mất chìa năm ngoái'], '🌉 has lost: kết quả còn đến bây giờ.'),
  Q('cx', 'Câu nào ĐÚNG?', ['I saw him yesterday.', 'I have seen him yesterday.', 'I saw him since yesterday.', 'I have saw him yesterday.'], '📦 yesterday → Quá khứ đơn: saw.'),
  Q('cx', 'Câu nào ĐÚNG?', ['She has lived here since 2020.', 'She lived here since 2020.', 'She has lived here in 2020.', 'She have lived here since 2020.'], '🌉 since 2020 → has lived.'),
  Q('cx', 'Sửa lỗi: “We have gone to Da Lat last summer.” → We ____ to Da Lat last summer.', ['went', 'have been', 'goed', 'go'], '📦 last summer không đi với have + V3 → went.'),
  Q('cx', 'A: “____ you ever ____ to Singapore?” – B: “Yes, I ____ there in 2023.”', ['Have / been / went', 'Did / go / have been', 'Have / gone / have been', 'Have / been / have gone'], '🌉 Hỏi trải nghiệm: Have… been. 📦 Kể thời điểm 2023: went.'),
  Q('cx', 'Thời điểm đã đóng kín (yesterday, last week) thì dùng thì nào?', ['Quá khứ đơn', 'Hiện tại hoàn thành', 'Hiện tại đơn', 'Tương lai đơn'], '📦 Hộp kín = Quá khứ đơn.')
];
export const KIND = { ps: 'Đóng hộp hay nối cầu?', pp: 'Đóng hộp hay nối cầu?', sg: 'Dấu hiệu thời gian', cx: 'Hiểu đúng ngữ cảnh' };   // ps và pp để chung 1 nhãn, kẻo lộ đáp án
export const QUIZ_MIX = ['ps', 'pp', 'ps', 'pp', 'ps', 'pp', 'ps', 'pp', 'ps', 'pp'];   // 10 câu của Luyện Tập Phân Loại

/* ---------- 4 cảnh Cốt truyện ---------- who: hero | leo. glow / gate: box (Hộp Kín) | br (Cây Cầu). art: hiện vật bay vào đúng cổng khi trả lời đúng */
export const SCENES = [
  { bg: 'gates', name: 'CẢNH 1 · CỔNG BẢO TÀNG', lines: [
    { who: 'leo', en: 'Welcome to the Museum of Time! I am Leo, the curator.', vi: 'Chào mừng đến Bảo Tàng Thời Gian! Ta là Leo, giám tuyển ở đây.' },
    { who: 'hero', en: 'Wow, two gates! Which one do I use?', vi: 'Oa, hai cánh cổng! Mình phải dùng cổng nào đây?' },
    { who: 'leo', glow: 'box', en: 'The Past Box is closed. The story is over.', vi: '📦 HỘP KÍN: chuyện đã xong, đóng nắp lại → Past Simple: V2/ed.' },
    { who: 'leo', glow: 'br', en: 'The Present Bridge is open. The past still touches now!', vi: '🌉 CÂY CẦU NỐI: quá khứ còn chạm tới bây giờ → Present Perfect: have/has + V3/ed.' }], cta: '🏷️ BẮT ĐẦU PHÂN LOẠI' },
  { bg: 'hall', name: 'CẢNH 2 · CHIẾC CHÌA KHÓA', art: 'key', lines: [
    { who: 'hero', en: 'Look, a lost key! But why does it have two labels?', vi: 'Nhìn kìa, chìa khóa thất lạc! Mà sao nó có tới hai tấm thẻ?' },
    { who: 'leo', en: 'Same verb, two gates. Read the time words!', vi: 'Cùng một động từ mà hai cổng khác nhau. Đọc kỹ từ chỉ thời gian nhé!' }],
    asks: [
      { who: 'leo', gate: 'box', en: 'I _______ (lose) my key yesterday.', options: ['lost', 'have lost', 'has lost'], answer: 'lost', okEn: 'I lost my key yesterday.', okVi: '📦 yesterday là hôm qua, đã đóng hộp → Quá khứ đơn: lost.', badVi: 'yesterday đã qua hẳn rồi. Cho vào Hộp Kín thì động từ mặc áo gì nhỉ?' },
      { who: 'leo', gate: 'br', en: "Oh no! I _______ (lose) my key! I can't open the door now.", options: ['have lost', 'lost', 'has lost'], answer: 'have lost', okEn: "Oh no! I have lost my key! I can't open the door now.", okVi: '🌉 Bây giờ vẫn chưa mở được cửa, chuyện còn nối tới hiện tại → have lost.', badVi: 'Để ý chữ now! Chuyện mất chìa còn ảnh hưởng tới BÂY GIỜ, và chủ ngữ là I.' }] },
  { bg: 'hall', name: 'CẢNH 3 · TẤM ẢNH ĐÀ LẠT', art: 'photo', lines: [
    { who: 'hero', en: 'Hey, that is my photo! My family loves Da Lat.', vi: 'Ơ, ảnh của mình mà! Cả nhà mình mê Đà Lạt lắm.' },
    { who: 'leo', en: 'A year is a closed box. So far is a bridge to now.', vi: 'Một năm cụ thể là hộp kín. So far (cho đến nay) là cây cầu tới hiện tại.' }],
    asks: [
      { who: 'hero', gate: 'box', en: 'We _______ (visit) Da Lat in 2024.', options: ['visited', 'have visited', 'has visited'], answer: 'visited', okEn: 'We visited Da Lat in 2024.', okVi: '📦 in 2024 là một năm đã qua → Quá khứ đơn: visited.', badVi: 'in 2024 nói rõ thời điểm trong quá khứ. Cổng nào giữ chuyện đã xong?' },
      { who: 'hero', gate: 'br', en: 'We _______ (visit) Da Lat three times so far.', options: ['have visited', 'visited', 'has visited'], answer: 'have visited', okEn: 'We have visited Da Lat three times so far.', okVi: '🌉 Ba lần tính đến bây giờ, có thể còn đi nữa → have visited.', badVi: 'so far = cho đến bây giờ. Chủ ngữ là We nhé!' }] },
  { bg: 'gates', name: 'CẢNH 4 · CÁI BẪY KINH ĐIỂN', art: 'bike', end: true, lines: [
    { who: 'leo', en: 'Careful! The last label is a famous trap.', vi: 'Cẩn thận! Tấm thẻ cuối cùng là một cái bẫy nổi tiếng đấy.' }],
    asks: [{ gate: 'box', ask: '🐞 TẤM THẺ LỖI: bấm vào chỗ sai', en: 'She has bought this bike last week.', bug: { s: ['She', 'has bought', 'this', 'bike', 'last', 'week.'], w: 1, tip: 'Chỗ này đúng rồi. last week là sự thật, giữ nguyên. Vậy động từ có khớp với last week không?' }, options: ['bought', 'have bought', 'buys'], answer: 'bought', okEn: 'She bought this bike last week.', okVi: '📦 last week đã đóng hộp → bỏ has, dùng Quá khứ đơn: bought.', badVi: 'last week là quá khứ đã đóng. Động từ buy ở Quá khứ đơn là gì?' }],
    after: [
      { who: 'hero', glow: 'both', en: 'Both gates are shining! We did it!', vi: 'Cả hai cánh cổng đang tỏa sáng! Mình làm được rồi!' },
      { who: 'leo', glow: 'both', en: 'Well done! You have opened the Two Gates of Time!', vi: 'Giỏi lắm! Em đã mở được Hai Cánh Cổng Thời Gian!' }], cta: '📚 VÀO HỌC VIỆN SO SÁNH' }
];

/* ---------- Bước 1: 4 thẻ so sánh ---------- [tiếng Anh, tiếng Việt] */
export const LEC = {
  a1: ['I lost my key yesterday, but I found it.', 'Hôm qua tôi mất chìa, nhưng tìm thấy rồi. (chuyện đã xong)'], a2: ["I have lost my key. I can't open the door.", 'Tôi mất chìa rồi. (bây giờ vẫn chưa mở được cửa)'],
  p1: ['I finished my work yesterday.', 'Hôm qua tôi đã làm xong việc.'], p2: ["I didn't finish my work yesterday.", 'Hôm qua tôi không làm xong việc.'], p3: ['Did you finish your work yesterday?', 'Hôm qua bạn có làm xong việc không?'],
  h1: ['I have finished my work.', 'Tôi đã làm xong việc rồi.'], h2: ["I haven't finished my work yet.", 'Tôi vẫn chưa làm xong việc.'], h3: ['Have you finished your work yet?', 'Bạn đã làm xong việc chưa?'],
  c1: ['I lived in Hue in 2018.', 'Năm 2018 tôi sống ở Huế. (giờ không sống nữa)'], c2: ['I have lived in Hue since 2018.', 'Tôi sống ở Huế từ 2018. (giờ vẫn sống)'],
  d1: ['She finished her homework one hour ago.', 'Cô ấy làm xong bài một tiếng trước. (nói rõ lúc nào)'], d2: ['She has already finished her homework.', 'Cô ấy làm xong bài rồi. (bây giờ rảnh)'],
  e1: ['We went to Da Lat last summer.', 'Hè năm ngoái chúng tôi đi Đà Lạt. (kể một chuyến đi)'], e2: ['We have been to Da Lat three times so far.', 'Đến nay chúng tôi đã đi Đà Lạt 3 lần. (trải nghiệm)']
};
export const WORDS = {   // [từ, nghĩa]; dòng cuối: câu Leo đọc
  box: [['yesterday', 'hôm qua'], ['last night / week / year', 'tối qua / tuần, năm trước'], ['… ago', 'cách đây…'], ['in 2020', 'vào năm 2020'], ['when I was a child', 'khi tôi còn nhỏ']],
  br: [['just · already', 'vừa mới · đã… rồi'], ['yet', 'chưa'], ['ever · never', 'đã từng · chưa bao giờ'], ['since + mốc', 'từ… đến nay'], ['for + khoảng', 'được… (bao lâu)'], ['so far · recently', 'cho đến nay · gần đây'], ['three times', 'ba lần (tính đến nay)']]
};
export const wordSay = { box: 'yesterday, last night, two days ago, in 2020, when I was a child.', br: 'just, already, yet, ever, never, since Monday, for three years, so far, recently.' };

/* ---------- Trạm 1: khóa = câu (a|b|c) + chế độ (box|br). b: [khối, nhãn, chữ] ---------- */
const M = (b, vi, why) => ({ b, vi, why });
export const MACH_NAME = { a: 'live', b: 'finish', c: 'see (–)' };
export const MACH = {
  'a-box': M([['S', 'S', 'I'], ['V', 'V2/ed', 'lived'], ['C', '…', 'in Hue'], ['T', 'in + năm', 'in 2018.']], 'Năm 2018 tôi sống ở Huế.', 'Chuyện nằm gọn trong năm 2018. Bây giờ tôi không còn sống ở Huế nữa.'),
  'a-br': M([['S', 'S', 'I'], ['H', 'have', 'have'], ['V', 'V3/ed', 'lived'], ['C', '…', 'in Hue'], ['T', 'since', 'since 2018.']], 'Tôi sống ở Huế từ năm 2018 đến nay.', 'Bắt đầu từ 2018 và kéo dài tới tận bây giờ: tôi vẫn đang sống ở Huế.'),
  'b-box': M([['S', 'S', 'She'], ['V', 'V2/ed', 'finished'], ['C', '…', 'her homework'], ['T', 'mốc', 'yesterday.']], 'Hôm qua cô ấy làm xong bài tập.', 'Nói rõ xong LÚC NÀO: hôm qua. Hộp thời gian đã đóng.'),
  'b-br': M([['S', 'S', 'She'], ['H', 'has', 'has'], ['T', 'already', 'already'], ['V', 'V3/ed', 'finished'], ['C', '…', 'her homework.']], 'Cô ấy đã làm xong bài tập rồi.', 'Không nói xong lúc nào, chỉ cần biết BÂY GIỜ bài đã xong, cô ấy được đi chơi.'),
  'c-box': M([['S', 'S', 'They'], ['H', "didn't", "didn't"], ['V', 'V gốc', 'see'], ['C', '…', 'this film'], ['T', 'last…', 'last week.']], 'Tuần trước họ không xem phim này.', 'Chỉ nói về tuần trước. Phủ định dùng didn’t, động từ trở về nguyên mẫu.'),
  'c-br': M([['S', 'S', 'They'], ['H', "haven't", "haven't"], ['V', 'V3/ed', 'seen'], ['C', '…', 'this film'], ['T', 'yet', 'yet.']], 'Họ vẫn chưa xem phim này.', 'Tính đến bây giờ vẫn chưa xem, nhưng cây cầu còn mở: lát nữa có thể đi xem.')
};
export const machText = m => m.b.map(b => b[2]).join(' ');
/* ---------- Trạm 2: [cụm, cổng, giải thích, câu ví dụ Leo đọc] ---------- */
export const SORT = [
  ['yesterday', 'box', 'Hôm qua đã qua hẳn.', 'I saw him yesterday.'], ['since 2020', 'br', 'since kéo từ 2020 đến bây giờ.', 'I have known her since 2020.'], ['3 days ago', 'box', 'ago luôn là thời điểm đã đóng.', 'It rained three days ago.'], ['already', 'br', 'Việc xong rồi, kết quả có ngay bây giờ.', 'I have already eaten.'],
  ['last month', 'box', 'Tháng trước đã kết thúc.', 'They moved last month.'], ['for 5 years', 'br', 'Đã được 5 năm và còn tiếp tới bây giờ.', 'We have lived here for five years.'], ['in 2019', 'box', '2019 là một năm đã qua.', 'He was born in 2019.'], ['yet', 'br', 'Chưa, tính đến bây giờ.', "She hasn't called yet."],
  ['never', 'br', 'Chưa bao giờ, tính đến bây giờ.', 'I have never seen snow.'], ['when I was 6', 'box', 'Hồi 6 tuổi là chuyện ngày xưa.', 'I learned to swim when I was six.']
];
/* ---------- Trạm 3: tình huống; box / br = 2 câu để chọn, ok = câu đúng ---------- */
export const CTX = [
  { ic: '🚪', ctx: 'Ben đang đứng ngoài cửa, lục túi mãi mà không thấy chìa khóa đâu.', box: 'Ben lost his key last year.', br: 'Ben has lost his key.', ok: 'br', why: 'Bây giờ Ben vẫn chưa vào được nhà → còn nối tới hiện tại: has lost.', no: 'Ben đang loay hoay ngay BÂY GIỜ, đâu phải chuyện năm ngoái.' },
  { ic: '👩‍🏫', ctx: 'Cô Lan dạy ở Huế từ 2015 đến 2018. Bây giờ cô dạy ở TP.HCM.', box: 'Ms Lan taught in Hue for three years.', br: 'Ms Lan has taught in Hue for three years.', ok: 'box', why: 'Ba năm đó đã kết thúc → đóng hộp: taught. Có for vẫn dùng Quá khứ đơn nếu chuyện đã hết!', no: 'has taught… for three years nghĩa là bây giờ cô vẫn dạy ở Huế.' },
  { ic: '🏠', ctx: 'Mina chuyển đến khu phố này năm 2020 và đến giờ vẫn ở đây.', box: 'Mina lived here in 2020.', br: 'Mina has lived here since 2020.', ok: 'br', why: 'Từ 2020 và đến giờ vẫn ở → cây cầu: has lived… since.', no: 'lived here in 2020 nghe như Mina đã dọn đi rồi.' },
  { ic: '🏆', ctx: 'Đội bóng này giải tán năm 2019. Trước đó đội đoạt được 10 chiếc cúp.', box: 'The team won ten cups.', br: 'The team has won ten cups.', ok: 'box', why: 'Đội không còn nữa, không thể thắng thêm → đóng hộp: won.', no: 'has won nghĩa là đội vẫn còn thi đấu và có thể thắng thêm.' }
];
/* ---------- Trạm 4: xem academy/BugSteps.jsx ---------- */
export const BUGS = [
  { s: ['I', 'have seen', 'him', 'yesterday.'], fix: [{ 1: { opts: ['saw', 'has seen', 'seen'], why: 'yesterday đã đóng hộp, không đi với have + V3 → saw.' } }], tip: 'Từ chỉ thời gian là sự thật, giữ nguyên nhé. Hãy soi ĐỘNG TỪ!' },
  { s: ['She', 'lived', 'here', 'for', '5', 'years', 'and', 'still', 'lives', 'here.'], fix: [{ 1: { opts: ['has lived', 'have lived', 'was living'], why: 'still lives here: bây giờ vẫn còn ở → has lived.' } }], tip: 'Chỗ này đúng rồi. still lives here nghĩa là bây giờ vẫn ở, vậy động từ ĐẦU TIÊN phải bắc cầu!' },
  { s: ['Did', 'you', 'ever', 'eat', 'sushi?'], fix: [{ 0: { opts: ['Have', 'Has', 'Do'], why: 'Hỏi về trải nghiệm với ever → bắt đầu bằng Have. Còn một chỗ nữa!' } }, { 3: { opts: ['eaten', 'ate', 'eating'], why: 'Have you ever + V3: eat – ate – eaten.' } }], tip: 'Chỗ này đúng rồi. ever hỏi trải nghiệm: Have + S + ever + V3?' },
  { s: ['We', 'have gone', 'to', 'Da Lat', 'last', 'summer.'], fix: [{ 1: { opts: ['went', 'has gone', 'gone'], why: 'last summer đã đóng hộp → Quá khứ đơn: went.' } }], tip: 'Chỗ này đúng rồi. last summer là hè năm ngoái, đã đóng hộp. Động từ nào chưa khớp?' }
];
const fixedAll = b => b.fix.reduce((ws, step) => ws.flatMap(w => Object.keys(step).map(k => w.map((x, i) => (i === +k ? step[k].opts[0] : x)))), [b.s]).map(w => w.join(' '));
export const LEO_READS = [...Object.values(LEC).map(x => x[0]), wordSay.box, wordSay.br, ...Object.values(MACH).map(machText), ...SORT.map(s => s[3]), ...CTX.map(c => c[c.ok]), ...BUGS.flatMap(fixedAll)].filter((x, i, a) => a.indexOf(x) === i);
