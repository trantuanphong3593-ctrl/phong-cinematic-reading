/* CHỦ ĐIỂM: PRESENT PERFECT — toàn bộ nội dung dạy và câu hỏi (thầy sửa chữ ở đây, không cần đụng tới mã game).
   Câu hỏi: { k: nhóm, q, options, answer, explain }. Nhóm: hv (have/has + V3), sf (since/for), ad (already/yet/just/ever/never), ps (phân biệt với Past Simple).
   Sửa câu tiếng Anh nào có giọng đọc (SCENES, LEC, SIGNS, V3, MACH, SORT, FILL, BUGS) thì chạy lại: python3 gen-voice.py perfect */
export const TOPIC = { id: 'np-present-perfect', en: 'Present Perfect', vi: 'Thì Hiện Tại Hoàn Thành', story: 'The Bridge of Time', storyVi: 'Cây Cầu Thời Gian' };
export const UI = {
  story: '🌉', quiz: ['⚔️', 'Luyện Tập Nối Cầu'], win: 'CẦU ĐÃ NỐI XONG!', again: '↺ NỐI CẦU LẠI', toQuiz: '⚔️ VÀO LUYỆN TẬP NỐI CẦU ▶', q: '🧱', ask: '🧱 LẮP NHỊP CẦU: chọn dạng đúng', pick: 'Chọn bạn đồng hành cùng Mèo Kỹ Sư Leo:', hubNote: 'Cùng bộ câu hỏi Hiện Tại Hoàn Thành · điểm cao lưu trên máy này',
  best: 'Không sai câu nào! Em xứng đáng làm tổng công trình sư.', ok: 'Cầu nối được rồi! Làm lại các câu sai để lấy huy hiệu nhé!', lose: 'Đừng lo! Xem lại Bài Giảng rồi quay lại nối cầu tiếp.'
};
const Q = (k, q, options, explain) => ({ gr: 'PRESENT PERFECT', k, type: 'mc', q, options, answer: options[0], explain });   // đáp án đúng luôn viết ĐẦU TIÊN, game tự xáo
export const BANK = [
  Q('hv', "I ____ my key. I can't open the door now. (lose)", ['have lost', 'has lost', 'have losed', 'have lose'], 'I → have + V3: lose → lost.'),
  Q('hv', 'She ____ in this town for ten years. (live)', ['has lived', 'have lived', 'has live', 'have live'], 'She → has + V3/ed: lived.'),
  Q('hv', 'They ____ a new bridge. (build)', ['have built', 'has built', 'have builded', 'has build'], 'They → have; build → built (bất quy tắc).'),
  Q('hv', 'My brother ____ to the library. (go)', ['has gone', 'have gone', 'has went', 'has go'], 'My brother → has; V3 của go là gone, không phải went.'),
  Q('hv', 'We ____ this film twice. (see)', ['have seen', 'has seen', 'have saw', 'have see'], 'We → have; see → seen.'),
  Q('hv', 'Ben ____ two letters today. (write)', ['has written', 'have written', 'has wrote', 'has write'], 'Ben → has; write → written.'),
  Q('hv', 'I ____ sushi before. (not eat)', ["haven't eaten", "hasn't eaten", "haven't ate", "don't eaten"], 'Phủ định: haven’t + V3; eat → eaten.'),
  Q('hv', 'Leo ____ all the fish! The plate is empty now. (eat)', ['has eaten', 'have eaten', 'has eated', 'has eat'], 'Leo → has eaten. Kết quả bây giờ: cái đĩa trống trơn!'),
  Q('hv', '____ they finished the map?', ['Have', 'Has', 'Did', 'Do'], 'finished là V3, they → Have.'),
  Q('hv', '____ she done her homework?', ['Has', 'Have', 'Did', 'Does'], 'done là V3, she → Has.'),
  Q('hv', 'Have you cleaned your room? – Yes, I ____.', ['have', 'has', 'did', 'do'], 'Hỏi bằng Have thì trả lời ngắn bằng have.'),
  Q('hv', 'Has he bought the tickets? – No, he ____.', ["hasn't", "haven't", "didn't", "doesn't"], 'Hỏi bằng Has thì trả lời phủ định bằng hasn’t.'),
  Q('hv', 'V3 của “take” là gì?', ['taken', 'took', 'taked', 'takes'], 'take – took – taken.'),
  Q('hv', 'V3 của “be” là gì?', ['been', 'was', 'were', 'being'], 'be – was/were – been.'),
  Q('hv', 'Câu nào ĐÚNG?', ['He has made a cake.', 'He has maked a cake.', 'He have made a cake.', 'He has make a cake.'], 'He → has + made (make – made – made).'),
  Q('sf', 'This bridge has stood here ____ 2010.', ['since', 'for', 'in', 'ago'], '2010 là mốc thời gian → since.'),
  Q('sf', 'We have lived here ____ ten years.', ['for', 'since', 'at', 'ago'], 'ten years là khoảng thời gian → for.'),
  Q('sf', "I haven't seen Tom ____ last Monday.", ['since', 'for', 'ago', 'on'], 'last Monday là mốc thời gian → since.'),
  Q('sf', 'She has played the piano ____ she was five.', ['since', 'for', 'ago', 'during'], 'since + mệnh đề chỉ mốc: since she was five.'),
  Q('sf', 'He has worked here ____ a long time.', ['for', 'since', 'ago', 'at'], 'a long time là khoảng thời gian → for.'),
  Q('sf', 'It has rained ____ two hours.', ['for', 'since', 'ago', 'on'], 'two hours là khoảng thời gian → for.'),
  Q('sf', 'Mina has been ill ____ yesterday.', ['since', 'for', 'ago', 'in'], 'yesterday là mốc thời gian → since.'),
  Q('sf', "Leo has slept ____ nine o'clock.", ['since', 'for', 'ago', 'during'], '9 giờ là mốc thời gian → since. Khò khò…'),
  Q('sf', 'Cụm nào đi với SINCE?', ['last week', 'three weeks', 'a long time', 'two hours'], 'last week là một mốc; các cụm còn lại là khoảng thời gian.'),
  Q('sf', 'Cụm nào đi với FOR?', ['five days', 'Monday', '2020', 'yesterday'], 'five days là khoảng thời gian; các cụm còn lại là mốc.'),
  Q('ad', "He hasn't finished the map ____.", ['yet', 'already', 'just', 'ever'], 'Phủ định, cuối câu → yet (chưa).'),
  Q('ad', 'Have you ____ been to Hue? (đã từng)', ['ever', 'yet', 'since', 'for'], 'Hỏi về trải nghiệm: Have you ever…?'),
  Q('ad', 'I have ____ seen a ghost. (chưa bao giờ)', ['never', 'ever', 'yet', 'since'], 'never = chưa bao giờ, đứng giữa have và V3.'),
  Q('ad', 'Have they arrived ____?', ['yet', 'just', 'ever', 'never'], 'Câu hỏi, đứng cuối câu → yet.'),
  Q('ad', 'She has ____ left. You missed her by one minute!', ['just', 'yet', 'ever', 'since'], 'Mới một phút trước → just (vừa mới).'),
  Q('ad', "Mum has ____ cooked dinner, so let's eat!", ['already', 'yet', 'ever', 'since'], 'Khẳng định, đã xong rồi → already.'),
  Q('ad', 'This is the best film I have ____ seen.', ['ever', 'yet', 'since', 'for'], 'So sánh nhất + ever: hay nhất từng xem.'),
  Q('ad', '“yet” thường đứng ở đâu?', ['Cuối câu', 'Đầu câu', 'Ngay trước chủ ngữ', 'Ngay trước have'], 'yet đứng cuối câu phủ định và câu hỏi.'),
  Q('ad', 'Từ nào nghĩa là “vừa mới”?', ['just', 'yet', 'ever', 'since'], 'just = vừa mới.'),
  Q('ad', 'Câu nào ĐÚNG?', ["I haven't eaten yet.", 'I have eaten yet.', "I yet haven't eaten.", 'I have yet eat.'], 'yet đứng cuối câu phủ định.'),
  Q('ps', 'I ____ Da Lat last year. (visit)', ['visited', 'have visited', 'has visited', 'visit'], 'last year là thời điểm đã qua → Quá khứ đơn: visited.'),
  Q('ps', 'We ____ Da Lat three times so far. (visit)', ['have visited', 'has visited', 'visit', 'are visiting'], 'so far = cho đến bây giờ → Hiện tại hoàn thành.'),
  Q('ps', 'She ____ her leg yesterday. (break)', ['broke', 'has broken', 'have broken', 'breaks'], 'yesterday → Quá khứ đơn: broke.'),
  Q('ps', 'They ____ here since 2015. (live)', ['have lived', 'lived', 'live', 'has lived'], 'since 2015, kéo dài đến nay → have lived.'),
  Q('ps', 'He ____ to school two hours ago. (go)', ['went', 'has gone', 'have gone', 'goes'], 'two hours ago → Quá khứ đơn: went.'),
  Q('ps', 'When ____ you buy this bag?', ['did', 'have', 'has', 'do'], 'Hỏi When về việc đã xong → Quá khứ đơn: did + buy.'),
  Q('ps', 'Cụm nào đi với Quá khứ đơn?', ['last night', 'since last night', 'so far', 'for two years now'], 'last night là thời điểm đã kết thúc.'),
  Q('ps', 'Cụm nào đi với Hiện tại hoàn thành?', ['since 2020', 'in 2020', 'two days ago', 'yesterday'], 'since 2020 = từ 2020 đến bây giờ.'),
  Q('ps', 'I ____ my key yesterday, but I found it this morning. (lose)', ['lost', 'have lost', 'has lost', 'lose'], 'yesterday và đã tìm thấy rồi → Quá khứ đơn: lost.'),
  Q('ps', 'Sửa lỗi: “I have seen him last night.” → I ____ him last night.', ['saw', 'have seen', 'seen', 'see'], 'last night không đi với have + V3 → saw.')
];
export const KIND = { hv: 'Have / Has + V3', sf: 'Since hay For', ad: 'Already / Yet / Just / Ever', ps: 'Hoàn thành hay Quá khứ đơn' };
export const QUIZ_MIX = ['hv', 'hv', 'sf', 'sf', 'ad', 'ad', 'ps', 'ps'];   // 8 câu của Luyện Tập Nối Cầu

/* ---------- 4 cảnh Cốt truyện ---------- who: hero | leo. Mỗi câu đúng lắp thêm 1 nhịp cầu */
export const SCENES = [
  { bg: 'bridge', name: 'CẢNH 1 · BỜ VỰC THỜI GIAN', lines: [
    { who: 'leo', en: 'Stop! The Bridge of Time is broken!', vi: 'Dừng lại! Cây Cầu Thời Gian gãy mất rồi!' },
    { who: 'hero', en: 'Oh no! How can we go from the past to the present?', vi: 'Ôi không! Làm sao mình đi từ quá khứ về hiện tại đây?' },
    { who: 'leo', en: 'We need three spans of good grammar. Let’s build!', vi: 'Ta cần 3 nhịp cầu bằng ngữ pháp chuẩn. Xây thôi!' }], cta: '🔨 BẮT ĐẦU SỬA CẦU' },
  { bg: 'bridge', name: 'CẢNH 2 · NHỊP CẦU 1: HAVE / HAS + V3', lines: [
    { who: 'leo', en: 'First, I need my toolbox. Wait... where is my key?', vi: 'Đầu tiên, ta cần hộp đồ nghề. Khoan… chìa khóa của ta đâu rồi?' }],
    asks: [{ who: 'leo', en: 'Oh no! I _______ (lose) my key!', options: ['have lost', 'has lost', 'have losed'], answer: 'have lost', okEn: 'Oh no! I have lost my key!', okVi: 'I → have + V3 (lose → lost). Mất lúc nào không rõ, nhưng BÂY GIỜ vẫn chưa thấy!', badVi: 'I đi với have, và lose là động từ bất quy tắc: lose – lost – lost.' }] },
  { bg: 'tower', name: 'CẢNH 3 · NHỊP CẦU 2: SINCE HAY FOR', plaque: true, lines: [
    { who: 'hero', en: 'Leo, your key is on your hat!', vi: 'Leo ơi, chìa khóa ở ngay trên mũ của bạn kìa!' },
    { who: 'leo', en: 'Oops! Thank you. Now, look at this old stone sign.', vi: 'Ối! Cảm ơn nhé. Giờ hãy nhìn tấm bia đá cũ này.' }],
    asks: [{ who: 'leo', en: 'This bridge has stood here _______ 2010 — that is _______ more than 15 years!', options: ['since / for', 'for / since', 'since / since'], answer: 'since / for', okEn: 'This bridge has stood here since 2010. That is for more than 15 years!', okVi: 'since + MỐC thời gian (2010), for + KHOẢNG thời gian (more than 15 years).', badVi: '2010 là một mốc trên trục thời gian, còn more than 15 years là một khoảng dài bao lâu.' }] },
  { bg: 'bridge', name: 'CẢNH 4 · NHỊP CẦU CUỐI: ALREADY / YET', end: true, lines: [
    { who: 'hero', en: 'Only one span to go! But the builder needs his map.', vi: 'Chỉ còn một nhịp nữa thôi! Nhưng chú thợ xây cần bản đồ.' }],
    asks: [{ ask: '🐞 VIÊN GẠCH LỖI: bấm vào chỗ sai', en: "He hasn't finished the map already.", bug: { s: ['He', "hasn't", 'finished', 'the', 'map', 'already.'], w: 5, tip: 'Viên gạch này chắc rồi. Hãy soi từ chỉ thời gian ở cuối câu PHỦ ĐỊNH!' }, options: ['yet.', 'just.', 'ever.'], answer: 'yet.', okEn: "He hasn't finished the map yet.", okVi: 'Câu phủ định dùng yet (chưa) ở cuối câu. already (đã rồi) dành cho câu khẳng định.', badVi: 'Từ nào nghĩa là “chưa” và đứng ở cuối câu phủ định nhỉ?' }],
    after: [
      { who: 'hero', en: 'Look! The bridge is shining! We have done it!', vi: 'Nhìn kìa! Cây cầu đang phát sáng! Mình làm được rồi!' },
      { who: 'leo', en: 'Great work! You have just become a bridge builder!', vi: 'Giỏi lắm! Em vừa trở thành kỹ sư cầu đường rồi đó!' }], cta: '📚 VÀO HỌC VIỆN NGỮ PHÁP' }
];

/* ---------- Bước 1: câu ví dụ trong 4 thẻ ---------- [tiếng Anh, tiếng Việt] */
export const LEC = {
  a1: ['I have lived here for five years.', 'Tôi đã sống ở đây được 5 năm. (bây giờ vẫn sống)'], a2: ['I have never seen a ghost.', 'Tôi chưa bao giờ thấy ma. (tính đến bây giờ)'], a3: ['I have lost my key.', 'Tôi làm mất chìa khóa rồi. (bây giờ không mở được cửa)'],
  b1: ['They have finished the map.', 'Họ đã vẽ xong bản đồ.'], b2: ['She has finished the map.', 'Cô ấy đã vẽ xong bản đồ.'], b3: ["She hasn't finished the map.", 'Cô ấy chưa vẽ xong bản đồ.'], b4: ["Have you finished the map? – Yes, I have. / No, I haven't.", 'Bạn đã vẽ xong bản đồ chưa? – Rồi. / Chưa.']
};
export const SF = { since: ['since 2018', 'since yesterday', 'since I was five'], for: ['for three years', 'for two hours', 'for a long time'] };
export const sfSay = k => SF[k].join(', ') + '.';
export const SIGNS = [
  ['just', 'vừa mới', 'giữa have và V3', 'I have just eaten lunch.'], ['already', 'đã… rồi', 'câu khẳng định', 'She has already left.'], ['yet', 'chưa', 'cuối câu phủ định, câu hỏi', "They haven't arrived yet."],
  ['ever', 'đã từng', 'câu hỏi trải nghiệm', 'Have you ever been to Hue?'], ['never', 'chưa bao giờ', 'giữa have và V3', 'I have never seen snow.']
];
export const V3 = [['go', 'went', 'gone', 'đi'], ['see', 'saw', 'seen', 'thấy'], ['do', 'did', 'done', 'làm'], ['eat', 'ate', 'eaten', 'ăn'], ['write', 'wrote', 'written', 'viết'], ['take', 'took', 'taken', 'lấy'], ['make', 'made', 'made', 'làm ra'], ['buy', 'bought', 'bought', 'mua'], ['lose', 'lost', 'lost', 'làm mất'], ['be', 'was/were', 'been', 'thì, là, ở']];
export const v3Say = v => `${v[0]}, ${v[1].replace('/', ', ')}, ${v[2]}.`;
/* ---------- Trạm 1: khóa = p|s (I-You-We-They | He-She-It) + dấu. b: [khối, nhãn, chữ] ---------- */
const M = (b, vi, e2, ans) => ({ b, vi, e2, ans });
export const MACH = {
  'p+': M([['S', 'S', 'They'], ['H', 'have', 'have'], ['T', 'already', 'already'], ['V', 'V3/ed', 'finished'], ['C', '…', 'the map.']], 'Họ đã vẽ xong bản đồ rồi.', 'I have already eaten lunch.'),
  'p-': M([['S', 'S', 'They'], ['H', "haven't", "haven't"], ['V', 'V3/ed', 'finished'], ['C', '…', 'the map'], ['T', 'yet', 'yet.']], 'Họ chưa vẽ xong bản đồ.', "I haven't eaten lunch yet."),
  'p?': M([['H', 'Have', 'Have'], ['S', 'S', 'they'], ['V', 'V3/ed', 'finished'], ['C', '…', 'the map'], ['T', 'yet', 'yet?']], 'Họ đã vẽ xong bản đồ chưa?', 'Have you eaten lunch yet?', "Yes, they have. / No, they haven't."),
  's+': M([['S', 'S', 'She'], ['H', 'has', 'has'], ['T', 'already', 'already'], ['V', 'V3/ed', 'finished'], ['C', '…', 'the map.']], 'Cô ấy đã vẽ xong bản đồ rồi.', 'He has already eaten lunch.'),
  's-': M([['S', 'S', 'She'], ['H', "hasn't", "hasn't"], ['V', 'V3/ed', 'finished'], ['C', '…', 'the map'], ['T', 'yet', 'yet.']], 'Cô ấy chưa vẽ xong bản đồ.', "He hasn't eaten lunch yet."),
  's?': M([['H', 'Has', 'Has'], ['S', 'S', 'she'], ['V', 'V3/ed', 'finished'], ['C', '…', 'the map'], ['T', 'yet', 'yet?']], 'Cô ấy đã vẽ xong bản đồ chưa?', 'Has he eaten lunch yet?', "Yes, she has. / No, she hasn't.")
};
export const plain = s => s.replace(/ [\/–] /g, ' '), machText = m => m.b.map(b => b[2]).join(' ');
/* ---------- Trạm 2: [cụm, giỏ, giải thích] ---------- */
export const SORT = [
  ['2020', 'since', '2020 là một năm cụ thể, một MỐC.'], ['three years', 'for', '3 năm là một KHOẢNG dài bao lâu.'], ['last Monday', 'since', 'Thứ Hai tuần trước là một MỐC.'], ['two hours', 'for', '2 tiếng là một KHOẢNG thời gian.'],
  ['I was a child', 'since', '“khi tôi còn nhỏ” đánh dấu một MỐC.'], ['a long time', 'for', '“một thời gian dài” là một KHOẢNG.'], ['yesterday', 'since', 'Hôm qua là một MỐC.'], ['five days', 'for', '5 ngày là một KHOẢNG thời gian.']
];
/* ---------- Trạm 3: a + [ô trống] + z; cue = nghĩa tiếng Việt của từ cần điền ---------- */
export const WORDS = ['already', 'yet', 'just', 'ever'];
export const FILL = [
  { a: 'The paint is still wet. I have', w: 'just', z: 'painted the door.', cue: 'vừa mới', why: 'Sơn còn ướt nên việc vừa mới xảy ra → just.' },
  { a: "Don't buy milk! Mum has", w: 'already', z: 'bought some.', cue: 'đã… rồi', why: 'Câu khẳng định, việc đã xong rồi → already.' },
  { a: "The bus hasn't come", w: 'yet', z: '.', cue: 'chưa', why: 'Câu phủ định, đứng cuối câu → yet.' },
  { a: 'Have you', w: 'ever', z: 'seen a whale?', cue: 'đã từng', why: 'Câu hỏi về trải nghiệm → ever.' }
];
export const WHY = { already: 'already = đã… rồi, dùng trong câu khẳng định.', yet: 'yet = chưa, đứng cuối câu phủ định hoặc câu hỏi.', just: 'just = vừa mới.', ever: 'ever = đã từng, dùng khi hỏi về trải nghiệm.' };
export const fillText = f => `${f.a} ${f.w}${f.z === '.' ? '.' : ' ' + f.z}`;
/* ---------- Trạm 4: xem academy/BugSteps.jsx ---------- */
export const BUGS = [
  { s: ['She', 'have', 'lived', 'here', 'for', '5', 'years.'], fix: [{ 1: { opts: ['has', 'had been', 'is'], why: 'She đi với has: has + V3/ed.' } }], tip: 'Viên này chắc rồi. She đi với have hay has nhỉ?' },
  { s: ['I', 'have visited', 'Da Lat', 'last year.'], fix: [{ 1: { opts: ['visited', 'has visited', 'visit'], why: 'last year là thời điểm đã qua → Quá khứ đơn: visited.' }, 3: { opts: ['before.', 'yesterday.', 'two days ago.'], why: 'Muốn giữ have visited thì không nêu thời điểm cụ thể: before (trước đây).' } }], tip: 'Viên này chắc rồi. Hai chỗ trong câu đang “cãi nhau” về thời gian!' },
  { s: ['They', "haven't", 'eaten', 'lunch', 'already.'], fix: [{ 4: { opts: ['yet.', 'just.', 'ever.'], why: 'Câu phủ định dùng yet ở cuối câu.' } }], tip: 'Viên này chắc rồi. Câu phủ định thì cuối câu dùng từ nào?' },
  { s: ['He', 'has', 'went', 'to', 'the', 'library.'], fix: [{ 2: { opts: ['gone', 'go', 'goes'], why: 'Sau has là V3: go – went – gone.' } }], tip: 'Viên này chắc rồi. Sau has phải là V3, không phải V2!' }
];
const fixedAll = b => b.fix.reduce((ws, step) => ws.flatMap(w => Object.keys(step).map(k => w.map((x, i) => (i === +k ? step[k].opts[0] : x)))), [b.s]).map(w => w.join(' '));
export const LEO_READS = [...Object.values(LEC).map(x => plain(x[0])), sfSay('since'), sfSay('for'), ...SIGNS.map(s => s[3]), ...V3.map(v3Say), ...Object.values(MACH).flatMap(m => [machText(m), m.e2, ...(m.ans ? [plain(m.ans)] : [])]), ...SORT.map(s => `${s[1]} ${s[0]}.`), ...FILL.map(fillText), ...BUGS.flatMap(fixedAll)].filter((x, i, a) => a.indexOf(x) === i);
