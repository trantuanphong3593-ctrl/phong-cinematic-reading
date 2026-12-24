/* CHỦ ĐIỂM: WISH CLAUSES — toàn bộ nội dung dạy và câu hỏi (thầy sửa chữ ở đây, không cần đụng tới mã game).
   Câu hỏi: { k: nhóm, q, options, answer, explain }. Nhóm: pr (ước hiện tại), fu (ước tương lai), pa (ước quá khứ), tr (biến đổi câu thực tế → wish).
   Sửa câu tiếng Anh nào có giọng đọc (SCENES, LEC, MACH, SORT, TURN, BUGS) thì chạy lại: python3 gen-voice.py wish */
export const TOPIC = { id: 'np-wish', en: 'Wish Clauses', vi: 'Câu Ước với Wish', story: 'The Wishing Fountain', storyVi: 'Đài Phun Nước Điều Ước' };
export const UI = {
  story: '⛲', quiz: ['⚔️', 'Luyện Tập Điều Ước'], win: 'ĐIỀU ƯỚC THÀNH THẬT!', again: '↺ ƯỚC LẠI LẦN NỮA', toQuiz: '⚔️ VÀO LUYỆN TẬP ĐIỀU ƯỚC ▶', q: '🪙', ask: '🪙 THẢ XU ƯỚC: chọn dạng đúng', pick: 'Chọn bạn đồng hành cùng Mèo Thần Đèn Leo:', hubNote: 'Cùng bộ câu hỏi Câu Ước với Wish · điểm cao lưu trên máy này',
  best: 'Không sai câu nào! Em xứng đáng làm học trò của Thần Đèn.', ok: 'Đài phun nước chạy rồi! Làm lại các câu sai để lấy huy hiệu nhé!', lose: 'Đừng lo! Xem lại Bài Giảng rồi quay lại thả xu ước tiếp.'
};
const Q = (k, q, options, explain) => ({ gr: 'WISH CLAUSES', k, type: 'mc', q, options, answer: options[0], explain });   // đáp án đúng luôn viết ĐẦU TIÊN, game tự xáo
export const BANK = [
  Q('pr', 'I wish I ____ taller. (be)', ['were', 'am', 'will be', 'have been'], 'Ước ở hiện tại: am lùi 1 thì → were (was cũng gặp, nhưng làm bài nên chọn were).'),
  Q('pr', 'She wishes she ____ a cat. (have)', ['had', 'has', 'have', 'will have'], 'Bây giờ cô ấy không có mèo → lùi về V2: had.'),
  Q('pr', 'I wish I ____ how to swim. (know)', ['knew', 'know', 'known', 'will know'], 'Hiện tại mình không biết bơi → V2: know → knew.'),
  Q('pr', 'Ben wishes he ____ in a big house. (live)', ['lived', 'lives', 'live', 'will live'], 'Trái với hiện tại → V2/ed: lived.'),
  Q('pr', 'I wish I ____ so much homework now. (not have)', ["didn't have", "don't have", "haven't", "won't have"], 'Ước phủ định ở hiện tại: didn’t + V nguyên mẫu.'),
  Q('pr', 'Leo wishes every day ____ Sunday. (be)', ['were', 'is', 'will be', 'be'], 'To be sau wish ở hiện tại → were. Để ngủ nướng, meo!'),
  Q('pr', "It's very hot. We wish we ____ at the beach now. (be)", ['were', 'are', 'will be', 'be'], 'now → ước ở hiện tại → were.'),
  Q('pr', 'My brother ____ he were a superhero. (wish)', ['wishes', 'wish', 'wishing', 'is wish'], 'My brother = he → wishes.'),
  Q('pr', 'Mina wishes she ____ glasses. (not need)', ["didn't need", "doesn't need", "don't need", "won't need"], 'doesn’t need lùi 1 thì thành didn’t need.'),
  Q('pr', 'They wish they ____ a bigger classroom. (have)', ['had', 'have', 'has', 'will have'], 'Lớp hiện giờ nhỏ → V2: had.'),
  Q('pr', 'I wish cats ____ speak English.', ['could', 'can', 'will', 'are'], 'Ước có khả năng làm gì: can → could + V. Khỏi ước, có ta nói đây rồi!'),
  Q('pr', 'I wish I ____ speak English fluently now.', ['could', 'can', 'will', 'would'], 'Bây giờ chưa nói được → could + V. Ước cho chính mình thì không dùng would.'),
  Q('pr', 'I wish I ____ a brother or a sister. (have)', ['had', 'have', 'has', 'will have'], 'Bây giờ không có anh chị em → V2: had.'),
  Q('pr', 'Tom wishes he ____ near the school. (live)', ['lived', 'lives', 'live', 'is living'], 'Hiện tại Tom ở xa trường → V2/ed: lived.'),
  Q('pr', 'She wishes her brother ____ more careful. (be)', ['were', 'is', 'will be', 'be'], 'Hiện tại em ấy chưa cẩn thận → to be dùng were.'),
  Q('pr', 'We wish we ____ to get up early every day. (not have)', ["didn't have", "don't have", "won't have", "haven't"], 'every day là thói quen hiện tại → didn’t + V nguyên mẫu.'),
  Q('pr', 'Câu ước ở HIỆN TẠI có công thức nào?', ['S + wish(es) + S + V2/ed', 'S + wish(es) + S + V(s/es)', 'S + wish(es) + S + will + V', 'S + wish(es) + S + had + V3/ed'], 'Trái với sự thật bây giờ → lùi về V2/ed, to be dùng were.'),
  Q('pr', 'Ước ở hiện tại, to be nên dùng dạng nào cho mọi chủ ngữ?', ['were', 'is', 'are', 'be'], 'Dùng were cho mọi chủ ngữ là an toàn nhất. was với I / he / she / it cũng gặp trong sách và khi nói.'),
  Q('pr', 'Câu nào ĐÚNG?', ['I wish I were rich.', 'I wish I am rich.', 'I wish I will be rich.', 'I wish I be rich.'], 'am lùi 1 thì → were.'),
  Q('pr', 'Câu nào ĐÚNG?', ['He wishes he had a bike.', 'He wish he had a bike.', 'He wishes he has a bike.', 'He wishes he have a bike.'], 'He → wishes, và has lùi 1 thì → had.'),
  Q('fu', 'I wish it ____ raining soon. (stop)', ['would stop', 'will stop', 'stops', 'stop'], 'soon → mong thay đổi sắp tới → would + V.'),
  Q('fu', 'I wish you ____ to my party next Sunday. (come)', ['would come', 'will come', 'come', 'had come'], 'next Sunday → ước ở tương lai → would come.'),
  Q('fu', 'I wish I ____ travel to Japan next year.', ['could', 'can', 'will', 'may'], 'Ước cho chính mình thì dùng could, không dùng would.'),
  Q('fu', 'Mum wishes my brother ____ his room tomorrow. (tidy)', ['would tidy', 'will tidy', 'tidies', 'tidy'], 'tomorrow → would + V nguyên mẫu.'),
  Q('fu', 'I wish the bus ____ soon. (arrive)', ['would arrive', 'will arrive', 'arrives', 'arrive'], 'will arrive lùi 1 thì → would arrive.'),
  Q('fu', 'I wish Mum ____ me go to the party on Sunday. (let)', ['would let', 'will let', 'lets', 'has let'], 'Mong mẹ đổi ý → would + V nguyên mẫu: would let.'),
  Q('fu', 'She wishes she ____ go camping with us next week.', ['could', 'can', 'will', 'may'], 'can lùi 1 thì → could + V nguyên mẫu.'),
  Q('fu', 'I wish he ____ me tonight. (call)', ['would call', 'will call', 'calls', 'call'], 'Mong anh ấy sẽ gọi → would call.'),
  Q('fu', 'Leo wishes someone ____ him a fish tomorrow. (bring)', ['would bring', 'will bring', 'brings', 'bring'], 'tomorrow → would bring. Nhớ mang cá cho ta nha!'),
  Q('fu', 'Sau would / could dùng dạng động từ nào?', ['V nguyên mẫu', 'V2/ed', 'V3/ed', 'V-ing'], 'would / could + V nguyên mẫu: would stop, could fly.'),
  Q('fu', 'Câu nào ĐÚNG?', ['I wish it would snow tomorrow.', 'I wish it will snow tomorrow.', 'I wish it would snows tomorrow.', 'I wish it would snowed tomorrow.'], 'would + V nguyên mẫu: would snow.'),
  Q('fu', 'Câu nào ĐÚNG?', ['I wish I could visit you next week.', 'I wish I can visit you next week.', 'I wish I will visit you next week.', 'I wish I could visited you next week.'], 'Ước cho chính mình: could + V nguyên mẫu.'),
  Q('pa', 'I wish I ____ harder last year. (study)', ['had studied', 'studied', 'have studied', 'study'], 'last year → ước ở quá khứ → had + V3/ed.'),
  Q('pa', 'She wishes she ____ her key yesterday. (not lose)', ["hadn't lost", "didn't lose", "hasn't lost", "doesn't lose"], 'yesterday → hadn’t + V3: lose – lost – lost.'),
  Q('pa', 'We wish we ____ the match last night. (see)', ['had seen', 'saw', 'have seen', 'had saw'], 'last night → had + V3: see – saw – seen.'),
  Q('pa', 'Ben wishes he ____ to bed earlier last night. (go)', ['had gone', 'went', 'had went', 'has gone'], 'last night → had gone (go – went – gone).'),
  Q('pa', 'Leo wishes he ____ ten fish last night. (not eat)', ["hadn't eaten", "didn't eat", "hadn't ate", "hasn't eaten"], 'last night → hadn’t + V3: eaten. Ôi cái bụng của ta…'),
  Q('pa', 'They wish they ____ an umbrella yesterday. (bring)', ['had brought', 'brought', 'have brought', 'had bring'], 'yesterday → had brought.'),
  Q('pa', 'I wish it ____ last Sunday. (not rain)', ["hadn't rained", "didn't rain", "hasn't rained", "wouldn't rain"], 'last Sunday → hadn’t + V3/ed: rained.'),
  Q('pa', 'I wish I ____ my homework yesterday. (do)', ['had done', 'did', 'had did', 'have done'], 'yesterday → had + V3: do – did – done.'),
  Q('pa', 'Mina wishes she ____ the bus yesterday morning. (not miss)', ["hadn't missed", "didn't miss", "hasn't missed", "doesn't miss"], 'Chuyện đã qua → hadn’t missed.'),
  Q('pa', 'Nuối tiếc chuyện đã qua thì sau wish dùng dạng nào?', ['had + V3/ed', 'V2/ed', 'would + V', 'have + V3/ed'], 'Quá khứ đơn lùi thêm 1 thì → had + V3/ed.'),
  Q('pa', 'Câu nào ĐÚNG?', ['I wish I had met him yesterday.', 'I wish I met him yesterday.', 'I wish I have met him yesterday.', 'I wish I had meet him yesterday.'], 'yesterday → had + V3: had met.'),
  Q('tr', "“I don't have a computer.” → I wish I ____ a computer.", ['had', 'have', "didn't have", 'will have'], 'Thực tế phủ định → ước khẳng định: don’t have → had.'),
  Q('tr', "“I'm not good at maths.” → I wish I ____ good at maths.", ['were', "weren't", 'am', 'will be'], 'am not → ước khẳng định: were.'),
  Q('tr', '“It is cold today.” → I wish it ____ cold today.', ["weren't", 'were', "isn't", "won't be"], 'Thực tế khẳng định → ước phủ định: weren’t.'),
  Q('tr', '“It is raining now.” → I wish it ____ now.', ["weren't raining", 'were raining', "isn't raining", "won't rain"], 'Chuyện đang diễn ra: is raining → weren’t raining.'),
  Q('tr', '“I ate too much last night.” → I wish I ____ so much last night.', ["hadn't eaten", 'had eaten', "didn't eat", 'ate'], 'ate (đã qua) → ước phủ định: hadn’t eaten.'),
  Q('tr', "“I didn't bring my coat yesterday.” → I wish I ____ my coat yesterday.", ['had brought', "hadn't brought", 'brought', 'bring'], 'didn’t bring → ước khẳng định: had brought.'),
  Q('tr', "“He won't help me tomorrow.” → I wish he ____ me tomorrow.", ['would help', "wouldn't help", 'will help', 'helps'], 'won’t help → ước khẳng định: would help.'),
  Q('tr', "“I can't come to your party tomorrow.” → I wish I ____ to your party tomorrow.", ['could come', "couldn't come", 'can come', 'had come'], 'can’t come → ước khẳng định: could come.'),
  Q('tr', "“She doesn't live near here.” → I wish she ____ near here.", ['lived', "didn't live", 'lives', 'live'], 'doesn’t live → ước khẳng định: lived.'),
  Q('tr', '“We lost the match yesterday.” → We wish we ____ the match yesterday.', ["hadn't lost", 'had lost', "didn't lose", 'lost'], 'lost (đã qua) → ước phủ định: hadn’t lost.'),
  Q('tr', '“I wish I had a dog.” cho biết điều gì?', ['Bây giờ tôi không có chó.', 'Bây giờ tôi có một chú chó.', 'Hôm qua tôi có một chú chó.', 'Ngày mai tôi sẽ mua chó.'], 'had sau wish là ước ở hiện tại → thực tế: không có.'),
  Q('tr', '“I wish I had studied harder.” cho biết điều gì?', ['Trước đây tôi đã không học chăm.', 'Trước đây tôi đã học rất chăm.', 'Bây giờ tôi đang học chăm.', 'Ngày mai tôi sẽ học chăm.'], 'had + V3 → nuối tiếc chuyện đã qua: đã không học chăm.')
];
export const KIND = { pr: 'Ước ở Hiện tại', fu: 'Ước ở Tương lai', pa: 'Ước ở Quá khứ', tr: 'Biến đổi câu' };
export const QUIZ_MIX = ['pr', 'pr', 'pr', 'fu', 'pa', 'pa', 'tr', 'tr'];   // 8 câu của Luyện Tập Điều Ước, ước hiện tại là dạng chính

/* ---------- 4 cảnh Cốt truyện ---------- who: hero | leo. Mỗi câu đúng thả 1 đồng xu, nước phun cao dần. rain: đang mưa (dry: đáp đúng thì tạnh) */
export const SCENES = [
  { bg: 'fountain', name: 'CẢNH 1 · KHU VƯỜN CỔ TÍCH', lines: [
    { who: 'leo', en: 'Welcome to my Wishing Fountain! Oh no, it is stuck!', vi: 'Chào mừng đến Đài Phun Nước Điều Ước của ta! Ôi không, nó bị kẹt rồi!' },
    { who: 'hero', en: 'Where is all the water, Leo?', vi: 'Nước đâu hết rồi hả Leo?' },
    { who: 'leo', en: 'People forgot the golden rule. After wish, step back one tense!', vi: 'Mọi người quên mất quy tắc vàng: sau wish phải lùi một thì!' }], cta: '🪙 BẮT ĐẦU THẢ XU ƯỚC' },
  { bg: 'fountain', name: 'CẢNH 2 · ĐIỀU ƯỚC HIỆN TẠI', rain: true, lines: [
    { who: 'hero', en: 'Rain again? I packed my swimsuit for nothing!', vi: 'Lại mưa nữa hả? Mình mang đồ bơi theo để làm gì đây!' }],
    asks: [{ who: 'hero', en: 'It is raining. I wish I _______ (be) at the beach right now!', options: ['were', 'am', 'will be'], answer: 'were', okEn: 'It is raining. I wish I were at the beach right now!', okVi: 'right now → ước ở hiện tại: lùi về V2/ed, am → were.', badVi: 'Sau wish phải lùi 1 thì. am lùi về quá khứ thì thành gì nhỉ? (to be dùng chung 1 dạng)' }] },
  { bg: 'garden', name: 'CẢNH 3 · ĐIỀU ƯỚC TƯƠNG LAI', rain: true, dry: true, lines: [
    { who: 'leo', en: 'The beach? Look at my wet fur! I hate water!', vi: 'Bãi biển á? Nhìn bộ lông ướt nhẹp của ta này! Ta ghét nước!' }],
    asks: [{ who: 'leo', en: 'I wish the rain _______ (stop) soon.', options: ['would stop', 'will stop', 'stops'], answer: 'would stop', okEn: 'I wish the rain would stop soon.', okVi: 'soon → mong thay đổi trong tương lai: would / could + V nguyên mẫu. Tạnh thật rồi kìa!', badVi: 'Mong chuyện sắp tới thay đổi. will lùi 1 thì thì thành từ nào nhỉ?' }] },
  { bg: 'fountain', name: 'CẢNH 4 · ĐIỀU ƯỚC QUÁ KHỨ', end: true, lines: [
    { who: 'hero', en: 'The last coin! I want to use it for yesterday.', vi: 'Đồng xu cuối cùng! Mình muốn dùng nó cho chuyện hôm qua.' }],
    asks: [{ who: 'hero', en: "I didn't do my homework yesterday. I wish I _______ (do) it.", options: ['had done', 'did', 'have done'], answer: 'had done', okEn: "I didn't do my homework yesterday. I wish I had done it.", okVi: 'yesterday → nuối tiếc chuyện đã qua: had + V3/ed (do – did – done).', badVi: 'Chuyện hôm qua đã ở quá khứ rồi, muốn lùi thêm 1 thì nữa thì dùng had + V3.' }],
    after: [
      { who: 'hero', en: 'Wow! The fountain is alive again!', vi: 'Oa! Đài phun nước sống lại rồi!' },
      { who: 'leo', en: 'Great wishes! But sorry, I cannot do your homework!', vi: 'Ước hay lắm! Nhưng xin lỗi nha, ta không làm bài tập giùm được đâu!' }], cta: '📚 VÀO HỌC VIỆN NGỮ PHÁP' }
];

/* ---------- Bước 1: câu ví dụ trong 4 thẻ ---------- [tiếng Anh, tiếng Việt] */
export const LEC = {
  a1: ['I wish I had a dog.', 'Ước gì tôi có một chú chó. (thực tế: tôi không có)'], a2: ['She wishes she had a dog.', 'Cô ấy ước mình có một chú chó.'],
  b1: ['I wish I had a robot.', 'Ước gì tôi có một chú rô-bốt.'], b2: ["He wishes he didn't have a test today.", 'Cậu ấy ước hôm nay không có bài kiểm tra.'], b3: ['I wish I were taller.', 'Ước gì tôi cao hơn.'], b4: ['I wish I could speak English like you.', 'Ước gì tôi nói được tiếng Anh như bạn. (bây giờ tôi chưa nói được)'],
  c1: ['I wish it would stop raining.', 'Tôi ước trời sẽ tạnh mưa.'], c2: ['She wishes she could come tomorrow.', 'Cô ấy ước ngày mai có thể đến.'], c3: ["I wish you wouldn't leave tomorrow.", 'Ước gì ngày mai bạn sẽ không rời đi.'],
  d1: ['I wish I had studied harder yesterday.', 'Ước gì hôm qua tôi đã học chăm hơn.'], d2: ["She wishes she hadn't eaten so much last night.", 'Cô ấy ước tối qua mình đã không ăn nhiều đến thế.']
};
export const BACK = [['V / V-s(es)', 'V2/ed', 'have → had'], ['am / is / are', 'were', 'am → were'], ['am / is / are + V-ing', 'were + V-ing', 'is raining → were raining'], ['can', 'could', 'can fly → could fly'], ['will', 'would', 'will stop → would stop'], ['V2/ed', 'had + V3/ed', 'did → had done']];   // bậc thang "lùi 1 thì"
export const SIGNS = [['🌞', 'Hiện tại', 'now, today, right now', 'V2/ed · were · could + V'], ['🚀', 'Tương lai', 'soon, tomorrow, next week', 'would + V · could + V'], ['⏪', 'Quá khứ', 'yesterday, last night, last year', 'had + V3/ed']];
/* ---------- Trạm 1: khóa = pr|fu|pa + dấu. b: [khối, nhãn, chữ] ---------- */
const M = (b, vi, e2) => ({ b, vi, e2 });
export const MACH = {
  'pr+': M([['S', 'S', 'She'], ['W', 'wishes', 'wishes'], ['P', 'S', 'she'], ['V', 'V2/ed', 'had'], ['C', '…', 'a cat.']], 'Cô ấy ước mình có một chú mèo.', 'I wish I could speak English like you.'),
  'pr-': M([['S', 'S', 'She'], ['W', 'wishes', 'wishes'], ['P', 'S', 'she'], ['H', "didn't", "didn't"], ['V', 'V', 'have'], ['C', '…', 'a cold.']], 'Cô ấy ước mình không bị cảm.', "I wish it weren't so hot."),
  'fu+': M([['S', 'S', 'I'], ['W', 'wish', 'wish'], ['P', 'S', 'it'], ['H', 'would', 'would'], ['V', 'V', 'stop'], ['C', '…', 'raining.']], 'Tôi ước trời sẽ tạnh mưa.', 'She wishes she could come tomorrow.'),
  'fu-': M([['S', 'S', 'I'], ['W', 'wish', 'wish'], ['P', 'S', 'you'], ['H', "wouldn't", "wouldn't"], ['V', 'V', 'leave'], ['C', '…', 'tomorrow.']], 'Tôi ước ngày mai bạn sẽ không rời đi.', "I wish they wouldn't make so much noise."),
  'pa+': M([['S', 'S', 'I'], ['W', 'wish', 'wish'], ['P', 'S', 'I'], ['H', 'had', 'had'], ['V', 'V3/ed', 'studied'], ['C', '…', 'harder.']], 'Ước gì trước đây tôi đã học chăm hơn.', 'He wishes he had gone home early last night.'),
  'pa-': M([['S', 'S', 'I'], ['W', 'wish', 'wish'], ['P', 'S', 'I'], ['H', "hadn't", "hadn't"], ['V', 'V3/ed', 'missed'], ['C', '…', 'the bus.']], 'Ước gì lúc đó tôi đã không lỡ xe buýt.', "She wishes she hadn't lost her key yesterday.")
};
export const machText = m => m.b.map(b => b[2]).join(' ');
/* ---------- Trạm 2: { s: câu thực tế, r: { giỏ đúng: câu ước }, why } ---------- Câu có 2 giỏ đúng thì bấm giỏ nào cũng được */
export const SORT = [
  { s: "I'm short.", r: { pr: 'I wish I were taller.' }, why: 'Chuyện bây giờ → V2/ed: am → were.' },
  { s: "It didn't rain yesterday.", r: { pa: 'I wish it had rained yesterday.' }, why: 'yesterday → chuyện đã qua → had + V3/ed.' },
  { s: "He won't come tomorrow.", r: { fu: 'I wish he would come tomorrow.' }, why: 'tomorrow → chuyện sắp tới → would + V.' },
  { s: "She doesn't have a bike.", r: { pr: 'She wishes she had a bike.' }, why: 'Bây giờ không có → V2: had.' },
  { s: 'I missed the bus last night.', r: { pa: "I wish I hadn't missed the bus last night." }, why: 'last night → chuyện đã qua → hadn’t + V3/ed.' },
  { s: 'They make noise every day.', r: { pr: "I wish they didn't make noise every day.", fu: "I wish they wouldn't make noise every day." }, why: 'Câu này có 2 cách đúng: didn’t make (trái với hiện tại) hoặc wouldn’t make (mong họ thay đổi thói quen).' }
];
/* ---------- Trạm 3: f = câu thực tế, p = thực tế phủ định?, o = [vế đúng, sai, sai], no = giải thích từng câu sai ---------- */
export const TURN = [
  { f: "I don't have a dog.", vi: 'Tôi không có chó.', p: 1, o: ['I wish I had a dog.', "I wish I didn't have a dog.", 'I wish I have a dog.'], no: ['Thế thì nghĩa là đang có chó mà không muốn có!', 'have chưa lùi 1 thì.'], why: 'don’t have → had.' },
  { f: 'It is cold today.', vi: 'Hôm nay trời lạnh.', p: 0, o: ["I wish it weren't cold today.", 'I wish it were cold today.', "I wish it isn't cold today."], no: ['Trời đang lạnh rồi, ước lạnh nữa làm gì!', 'isn’t chưa lùi 1 thì.'], why: 'is → weren’t.' },
  { f: 'I stayed up late last night.', vi: 'Tối qua tôi thức khuya.', p: 0, o: ["I wish I hadn't stayed up late last night.", 'I wish I had stayed up late last night.', "I wish I didn't stay up late last night."], no: ['Đã thức khuya rồi, phải ước điều ngược lại chứ!', 'last night đã qua → cần had + V3/ed.'], why: 'stayed → hadn’t stayed.' },
  { f: "Ben won't join our team.", vi: 'Ben sẽ không vào đội mình.', p: 1, o: ['I wish Ben would join our team.', "I wish Ben wouldn't join our team.", 'I wish Ben will join our team.'], no: ['Ben đã không vào rồi, phải ước điều ngược lại chứ!', 'will chưa lùi 1 thì.'], why: 'won’t join → would join.' }
];
/* ---------- Trạm 4: xem academy/BugFixer.jsx ---------- */
export const BUGS = [
  { s: ['I', 'wish', 'I', 'am', 'rich.'], w: 3, opts: ['were', 'will be', 'been'], why: 'Ước ở hiện tại: am lùi 1 thì → were.', tip: 'Chỗ này đúng rồi. Động từ nào sau wish chưa chịu lùi 1 thì?' },
  { s: ['She', 'wish', 'she', 'had', 'a', 'cat.'], w: 1, opts: ['wishes', 'wishing', 'to wish'], why: 'She là số ít → wishes.', tip: 'Chỗ này đúng rồi. Nhìn lại chủ ngữ She và động từ ngay sau nó!' },
  { s: ['He', 'wishes', 'he', 'studied', 'harder', 'yesterday.'], w: 3, opts: ['had studied', 'has studied', 'studies'], why: 'yesterday → nuối tiếc quá khứ → had + V3/ed: had studied.', tip: 'Chỗ này đúng rồi. Có yesterday thì động từ phải lùi về đâu?' },
  { s: ['I', 'wish', 'it', 'will', 'snow', 'tomorrow.'], w: 3, opts: ['would', 'can', 'is'], why: 'tomorrow → will lùi 1 thì → would snow.', tip: 'Chỗ này đúng rồi. Ước ở tương lai không dùng từ nào nhỉ?' }
];
const fixed = b => b.s.map((w, k) => (k === b.w ? b.opts[0] : w)).join(' ');
export const LEO_READS = [...Object.values(LEC).map(x => x[0]), ...Object.values(MACH).flatMap(m => [machText(m), m.e2]), ...SORT.flatMap(s => Object.values(s.r)), ...TURN.map(t => t.o[0]), ...BUGS.map(fixed)].filter((x, i, a) => a.indexOf(x) === i);
