/* CHỦ ĐIỂM: Reported Speech, Yes/No Questions (Lớp 9, Unit 7 Natural Wonders), "Wonders Field Report" — toàn bộ nội dung dạy và câu hỏi (thầy sửa chữ ở đây, không cần đụng tới mã game).
   Câu hỏi: { k: nhóm, q, options, answer, explain }. 10 nhóm, mỗi lượt Luyện Tập lấy mỗi nhóm 1 câu.
   Sửa câu tiếng Anh nào có giọng đọc (SCENES, LEC, WRONG, MACH, MATCH, ORDER, BUGS) thì chạy lại: python3 gen-voice.py report */
export const TOPIC = { id: 'np-reported-yesno', en: 'Reported Speech: Yes/No Questions', vi: 'Câu Tường Thuật Dạng Câu Hỏi Yes/No', story: 'Wonders Field Report', storyVi: 'Phóng Viên Nhí Ở Vịnh Kỳ Quan' };
export const UI = {
  face: '🎤', guide: 'Nhi', stageAlt: 'Tranh cảnh ba bạn Nhi, Băng, Phúc đi làm bản tin kỳ quan', time: 40,
  story: '🏞️', quiz: ['⚔️', 'Luyện Tập Chuyển Câu'], win: 'BẢN TIN HOÀN HẢO!', again: '↺ LÀM BẢN TIN MỚI', toQuiz: '⚔️ VÀO LUYỆN TẬP CHUYỂN CÂU ▶', q: '📝', ask: '📝 VIẾT BẢN TIN: chọn câu tường thuật đúng', pick: 'Nhi, Băng và Phúc đi làm bản tin về các kỳ quan. Em giúp Nhi thuật lại câu hỏi của các bạn nhé!', hubNote: 'Cùng bộ câu hỏi Reported Speech · điểm cao lưu trên máy này',
  best: 'Không sai câu nào! Em xứng đáng làm phóng viên chính của đội.', ok: 'Bản tin lên sóng rồi! Làm lại các câu sai để lấy huy hiệu nhé!', lose: 'Không sao, phóng viên nào cũng có lúc phải viết lại. Xem lại Bài Giảng rồi thử tiếp!'
};
const Q = (k, q, options, explain) => ({ gr: 'REPORTED SPEECH', k, type: 'mc', q, options, answer: options[0], explain });   // đáp án đúng luôn viết ĐẦU TIÊN, game tự xáo
export const BANK = [
  /* --- 4 nhóm trắc nghiệm --- */
  Q('verb', 'Bang ____ me if I liked the waterfall.', ['asked', 'said', 'told', 'spoke'], 'Thuật lại câu hỏi Yes/No: asked + O + if. Không dùng said, told với if.'),
  Q('verb', 'Phuc ____ to know if the cave was open.', ['wanted', 'asked', 'said', 'told'], 'Cụm wanted to know + if / whether = muốn biết liệu.'),
  Q('verb', 'Nhi asked me ____ I was tired.', ['whether', 'that', 'what', 'do'], 'Câu hỏi Yes/No thì nối bằng if hoặc whether.'),
  Q('verb', 'Phuc asked ____ the boat was late.', ['if', 'that', 'to', 'did'], 'Câu hỏi Yes/No thì nối bằng if hoặc whether.'),
  Q('verb', 'They ____ us whether we needed a map.', ['asked', 'said', 'spoke', 'talked'], 'Có whether đi sau nên dùng asked + O.'),
  Q('be', '“Is the water clean?” → Bang asked if the water ____ clean.', ['was', 'were', 'be', 'are'], 'is lùi thì thành was.'),
  Q('be', '“Are the islands far?” → Phuc asked if the islands ____ far.', ['were', 'was', 'be', 'is'], 'are lùi thì thành were vì islands số nhiều.'),
  Q('be', '“Are you waiting for the boat?” → Nhi asked me if I ____ for the boat.', ['was waiting', 'were waiting', 'are waiting', 'waiting'], 'are + V-ing lùi thì; chủ ngữ I nên dùng was waiting.'),
  Q('be', '“Am I late?” → Phuc asked if he ____ late.', ['was', 'were', 'am', 'are'], 'am lùi thì thành was; I đổi thành he.'),
  Q('be', '“Is it raining?” → Bang asked if it ____.', ['was raining', 'were raining', 'raining', 'rain'], 'is + V-ing lùi thì thành was raining.'),
  Q('do', '“Do you like caves?” → Bang asked me if I ____ caves.', ['liked', 'liking', 'do liked', 'likes'], 'Bỏ do, động từ like lùi thì thành liked.'),
  Q('do', '“Does it rain a lot?” → Phuc asked if it ____ a lot.', ['rained', 'raining', 'did rains', 'do rain'], 'Bỏ does, động từ rain lùi thì thành rained.'),
  Q('do', '“Do you need a map?” → Nhi asked us if we ____ a map.', ['needed', 'needing', 'did needed', 'needs'], 'Bỏ do, động từ need lùi thì thành needed.'),
  Q('do', '“Does Nhi speak French?” → Phuc asked if Nhi ____ French.', ['spoke', 'speaking', 'speak', 'did spoke'], 'Bỏ does, động từ speak lùi thì thành spoke.'),
  Q('do', '“Do you know the way?” → Bang asked me if I ____ the way.', ['knew', 'known', 'knowing', 'did knew'], 'Bỏ do, động từ know lùi thì thành knew.'),
  Q('modal', '“Will it be sunny?” → Phuc asked if it ____ sunny.', ['would be', 'will being', 'would', 'be'], 'will lùi thì thành would, sau đó là động từ nguyên mẫu: would be.'),
  Q('modal', '“Can you swim?” → Nhi asked me if I ____.', ['could swim', 'could swam', 'can swimming', 'could to swim'], 'can lùi thì thành could, sau đó là động từ nguyên mẫu: could swim.'),
  Q('modal', '“Can we camp near the lake?” → They asked whether they ____ near the lake.', ['could camp', 'could camped', 'could camping', 'can to camp'], 'can lùi thì thành could, sau đó là động từ nguyên mẫu: could camp.'),
  Q('modal', '“Will the boat leave soon?” → Nhi asked whether the boat ____ soon.', ['would leave', 'would left', 'would leaves', 'will leaving'], 'will lùi thì thành would, sau đó là động từ nguyên mẫu: would leave.'),
  Q('modal', '“Have you seen this film?” → Bang asked me if I ____ that film.', ['had seen', 'had saw', 'has seen', 'have saw'], 'have + V3 lùi thì thành had + V3: had seen.'),
  /* --- 4 nhóm viết lại câu --- */
  Q('rbe', '“Is the cave open?” → Phuc asked if ____.', ['the cave was open', 'was the cave open', 'is the cave open', 'the cave were open'], 'Sau if là S + V, is đổi thành was: the cave was open.'),
  Q('rbe', '“Are you tired?” → Nhi asked me if ____.', ['I was tired', 'was I tired', 'are you tired', 'you was tired'], 'you đổi thành I, are lùi thì: I was tired.'),
  Q('rbe', '“Is the waterfall high?” → Bang asked whether ____.', ['the waterfall was high', 'was the waterfall high', 'is the waterfall high', 'the waterfall high was'], 'Sau whether là S + V: the waterfall was high.'),
  Q('rbe', '“Are the boats ready?” → Phuc asked if ____.', ['the boats were ready', 'were the boats ready', 'are the boats ready', 'the boats was ready'], 'boats số nhiều nên are lùi thành were: the boats were ready.'),
  Q('rbe', '“Is Nhi writing a report?” → Bang asked if ____.', ['Nhi was writing a report', 'was Nhi writing a report', 'is Nhi writing a report', 'Nhi was write a report'], 'Sau if là S + V, is writing lùi thì: Nhi was writing a report.'),
  Q('rdo', '“Do you love nature?” → Bang asked me if ____.', ['I loved nature', 'did I love nature', 'do I love nature', 'I did loved nature'], 'Bỏ do, you đổi thành I, love lùi thì: I loved nature.'),
  Q('rdo', '“Does the tour start early?” → Phuc asked if ____.', ['the tour started early', 'did the tour start early', 'does the tour start early', 'the tour did started early'], 'Bỏ does, start lùi thì: the tour started early.'),
  Q('rdo', '“Do you have a camera?” → Nhi asked Phuc if ____.', ['he had a camera', 'did he have a camera', 'does he have a camera', 'he did had a camera'], 'you ở đây là Phúc nên đổi thành he: he had a camera.'),
  Q('rdo', '“Do they live near the bay?” → Nhi asked whether ____.', ['they lived near the bay', 'did they live near the bay', 'do they live near the bay', 'they did lived near the bay'], 'Bỏ do, live lùi thì: they lived near the bay.'),
  Q('rdo', '“Does Phuc like climbing?” → Bang asked if ____.', ['Phuc liked climbing', 'did Phuc like climbing', 'does Phuc like climbing', 'Phuc did liked climbing'], 'Bỏ does, like lùi thì: Phuc liked climbing.'),
  Q('rmod', '“Will you join us?” → They asked me if ____.', ['I would join them', 'would I join them', 'will I join them', 'I would joined them'], 'you đổi thành I, us đổi thành them, will đổi thành would: I would join them.'),
  Q('rmod', '“Can I use your map?” → Phuc asked me if ____.', ['he could use my map', 'could he use my map', 'can he use my map', 'he could used my map'], 'I đổi thành he, your đổi thành my, can đổi thành could: he could use my map.'),
  Q('rmod', '“Will tourists protect the bay?” → Nhi asked if ____.', ['tourists would protect the bay', 'would tourists protect the bay', 'will tourists protect the bay', 'tourists would protected the bay'], 'Sau if là S + V, will đổi thành would: tourists would protect the bay.'),
  Q('rmod', '“Can visitors touch the rocks?” → Bang asked whether ____.', ['visitors could touch the rocks', 'could visitors touch the rocks', 'can visitors touch the rocks', 'visitors could touched the rocks'], 'Sau whether là S + V, can đổi thành could: visitors could touch the rocks.'),
  Q('rmod', '“Will pollution harm the fish?” → Phuc asked if ____.', ['pollution would harm the fish', 'would pollution harm the fish', 'will pollution harm the fish', 'pollution would harmed the fish'], 'Sau if là S + V, will đổi thành would: pollution would harm the fish.'),
  Q('rtime', '“Do you live here?” → Bang asked me if I lived ____.', ['there', 'then', 'that', 'their'], 'here đổi thành there.'),
  Q('rtime', '“Is this island safe?” → Nhi asked if ____ island was safe.', ['that', 'there', 'then', 'here'], 'this đổi thành that.'),
  Q('rtime', '“Are you busy now?” → Phuc asked me if I was busy ____.', ['then', 'there', 'that', 'them'], 'now đổi thành then.'),
  Q('rtime', '“Is the museum open today?” → Bang asked if the museum was open ____.', ['that day', 'this then', 'those day', 'the day ago'], 'today đổi thành that day.'),
  Q('rtime', '“Will you leave tomorrow?” → Nhi asked me if I would leave ____.', ['the next day', 'yesterday', 'the day ago', 'that next'], 'tomorrow đổi thành the next day.'),
  Q('rtime', '“Will you come back next week?” → Phuc asked me if I would come back ____.', ['the following week', 'the week ago', 'following the week', 'last week'], 'next week đổi thành the following week.'),
  /* --- 2 nhóm sửa lỗi --- */
  Q('fix1', 'Sửa lỗi: “Bang asked if was the boat ready.”', ['was the boat → the boat was', 'asked → said', 'if → that', 'ready → readily'], 'Sau if là S + V: the boat was ready.'),
  Q('fix1', 'Sửa lỗi: “Phuc asked me if did I like the cave.”', ['did I like → I liked', 'asked → said', 'if → that', 'me → my'], 'Bỏ did sau if, động từ lùi thì: I liked.'),
  Q('fix1', 'Sửa lỗi: “Nhi asked whether could we take photos.”', ['could we → we could', 'asked → said', 'whether → that', 'take → took'], 'Sau whether là S + V: we could take photos.'),
  Q('fix1', 'Sửa lỗi: “They asked if would it rain.”', ['would it → it would', 'asked → told', 'if → that', 'rain → rained'], 'Sau if là S + V: it would rain.'),
  Q('fix1', 'Sửa lỗi: “Phuc asked if does Bang live near the bay.”', ['does Bang live → Bang lived', 'asked → said', 'if → that', 'near → nearly'], 'Bỏ does sau if, động từ lùi thì: Bang lived.'),
  Q('fix2', 'Sửa lỗi: “Bang said me whether I was ready.”', ['said → asked', 'whether → that', 'was → were', 'me → my'], 'Có whether nên dùng asked + O, không dùng said.'),
  Q('fix2', 'Sửa lỗi: “Phuc asked if it would rained.”', ['rained → rain', 'would → did', 'asked → told', 'if → that'], 'Sau would là động từ nguyên mẫu: rain.'),
  Q('fix2', 'Sửa lỗi: “They asked us if we was tired.”', ['was → were', 'asked → said', 'if → that', 'us → our'], 'Chủ ngữ we đi với were.'),
  Q('fix2', '“Are you busy now?” Sửa lỗi: “Nhi asked me if I was busy now.”', ['now → then', 'was → were', 'asked → said', 'if → that'], 'Trong câu tường thuật, now đổi thành then.'),
  Q('fix2', '“Do you like this beach?” Sửa lỗi: “Bang asked me if I liked this beach.”', ['this → that', 'liked → like', 'asked → said', 'if → that'], 'Trong câu tường thuật, this đổi thành that.')
];
export const KIND = { verb: 'Động từ tường thuật', be: 'Lùi thì: to be', do: 'Lùi thì: do / does', modal: 'Lùi thì: will, can, have', rbe: 'Viết lại câu: to be', rdo: 'Viết lại câu: do / does', rmod: 'Viết lại câu: will, can', rtime: 'Đổi từ chỉ thời gian, nơi chốn', fix1: 'Sửa lỗi trật tự từ', fix2: 'Sửa lỗi dùng từ' };
export const QUIZ_MIX = ['verb', 'be', 'do', 'modal', 'rbe', 'rdo', 'rmod', 'rtime', 'fix1', 'fix2'];   // 4 trắc nghiệm, 4 viết lại, 2 sửa lỗi

/* ---------- 4 cảnh Cốt truyện ---------- who: leo = Nhi (người dẫn bài) | bang | phuc */
export const SCENES = [
  { bg: 'bay', name: 'CẢNH 1 · VỊNH KỲ QUAN', lines: [
    { who: 'leo', en: "Hello! I'm Nhi. Welcome to our Wonders Field Report!", vi: 'Xin chào! Mình là Nhi. Chào mừng đến với bản tin Kỳ Quan!' },
    { who: 'bang', en: 'Is Ha Long Bay rich in biodiversity?', vi: 'Vịnh Hạ Long có đa dạng sinh học phong phú không?' },
    { who: 'leo', en: "Yes, it is! Now let's put your question in my report.", vi: 'Có chứ! Giờ mình đưa câu hỏi của bạn vào bản tin nhé.' }],
    asks: [{ who: 'leo', en: 'Băng hỏi Nhi: “Is Ha Long Bay rich in biodiversity?”', options: ['Bang asked if Ha Long Bay was rich in biodiversity.', 'Bang asked if was Ha Long Bay rich in biodiversity.', 'Bang told if Ha Long Bay was rich in biodiversity.'], answer: 'Bang asked if Ha Long Bay was rich in biodiversity.', okEn: 'Bang asked if Ha Long Bay was rich in biodiversity.', okVi: 'Sau if là trật tự S + V: Ha Long Bay + was.', badVi: 'Sau asked if, chủ ngữ phải đứng TRƯỚC động từ. Và if đi với asked, không đi với told.' }] },
  { bg: 'mountain', name: 'CẢNH 2 · NÚI FANSIPAN', lines: [
    { who: 'phuc', en: 'Wow! The clouds are under our feet!', vi: 'Ôi! Mây ở ngay dưới chân mình này!' },
    { who: 'phuc', en: 'Do you plan to climb Mount Fansipan this summer?', vi: 'Bạn có dự định leo núi Fansipan mùa hè này không?' },
    { who: 'leo', en: 'Yes, I do! Let me write down your question first.', vi: 'Có chứ! Để mình ghi lại câu hỏi của bạn đã.' }],
    asks: [{ who: 'leo', en: 'Phúc hỏi Nhi: “Do you plan to climb Mount Fansipan this summer?”', options: ['Phuc asked if I planned to climb Mount Fansipan that summer.', 'Phuc asked if did I plan to climb Mount Fansipan that summer.', 'Phuc asked do I plan to climb Mount Fansipan this summer.'], answer: 'Phuc asked if I planned to climb Mount Fansipan that summer.', okEn: 'Phuc asked if I planned to climb Mount Fansipan that summer.', okVi: 'Bỏ do, plan lùi thì thành planned, you đổi thành I, this đổi thành that.', badVi: 'Sau if không còn do / does / did. Động từ tự lùi thì: plan thành planned.' }] },
  { bg: 'cave', name: 'CẢNH 3 · HANG ĐỘNG', lines: [
    { who: 'bang', en: 'Look at these rocks! This cave is a real wonder!', vi: 'Nhìn những khối đá này đi! Hang này đúng là kỳ quan!' },
    { who: 'phuc', en: 'Can I take a photo inside the cave?', vi: 'Tớ chụp một tấm ảnh trong hang được không?' },
    { who: 'bang', en: "Of course! But please don't touch the rocks.", vi: 'Được chứ! Nhưng đừng chạm vào đá nhé.' }],
    asks: [{ who: 'leo', en: 'Phúc hỏi Băng: “Can I take a photo inside the cave?”', options: ['Phuc asked Bang whether he could take a photo inside the cave.', 'Phuc asked Bang whether could he take a photo inside the cave.', 'Phuc asked Bang whether he could took a photo inside the cave.'], answer: 'Phuc asked Bang whether he could take a photo inside the cave.', okEn: 'Phuc asked Bang whether he could take a photo inside the cave.', okVi: 'can lùi thì thành could, I (Phúc) đổi thành he. Sau could là động từ nguyên mẫu.', badVi: 'Sau whether là S + V: he rồi mới tới could. Sau could thì động từ để nguyên mẫu.' }] },
  { bg: 'bay', name: 'CẢNH 4 · CHỐT BẢN TIN', end: true, lines: [
    { who: 'bang', en: 'Will pollution endanger the wildlife here?', vi: 'Ô nhiễm có gây nguy hiểm cho động vật hoang dã ở đây không?' },
    { who: 'leo', en: 'It may. People need to know! But wait, my last sentence has two mistakes.', vi: 'Có thể đấy. Mọi người cần được biết! Nhưng khoan, câu cuối của mình có hai lỗi.' }],
    asks: [
      { who: 'leo', ask: '🐞 SỬA BẢN TIN, lỗi 1: bấm vào chỗ sai trật tự từ', en: 'Bang asked if would pollution endanger the wildlife here.', bug: { s: ['Bang', 'asked if', 'would pollution', 'endanger', 'the wildlife', 'here.'], w: 2, tip: 'Lỗi đầu tiên nằm ngay sau if. Chủ ngữ phải đứng trước động từ.' }, options: ['pollution would', 'does pollution', 'will pollution'], answer: 'pollution would', okEn: 'Bang asked if pollution would endanger the wildlife here.', okVi: 'Xong lỗi 1: sau if là S + V. Còn một lỗi nữa ở cuối câu!', badVi: 'Cần chủ ngữ pollution đứng trước, rồi tới would.' },
      { who: 'leo', ask: '🐞 SỬA BẢN TIN, lỗi 2: bấm vào từ chỉ nơi chốn chưa đổi', en: 'Bang asked if pollution would endanger the wildlife here.', bug: { s: ['Bang', 'asked if', 'pollution would', 'endanger', 'the wildlife', 'here.'], w: 5, tip: 'Chỗ này đúng rồi. Hãy tìm từ chỉ nơi chốn.' }, options: ['there.', 'their.', 'that.'], answer: 'there.', okEn: 'Bang asked if pollution would endanger the wildlife there.', okVi: 'here đổi thành there. Bản tin sạch lỗi rồi!', badVi: 'Từ cần tìm nghĩa là “ở đó”, đọc giống their nhưng viết khác.' }],
    after: [
      { who: 'phuc', en: 'Our report is ready! We are on air!', vi: 'Bản tin xong rồi! Chúng ta lên sóng!' },
      { who: 'leo', en: "Thank you for watching! Let's protect our natural wonders!", vi: 'Cảm ơn các bạn đã theo dõi! Hãy cùng bảo vệ các kỳ quan thiên nhiên!' }], cta: '📚 VÀO HỌC VIỆN NGỮ PHÁP' }
];

/* ---------- Bước 1: câu ví dụ trong 4 thẻ ---------- [câu hỏi trực tiếp, câu tường thuật, nghĩa] */
export const LEC = {
  f1: ['Do you like Ha Long Bay?', 'Bang asked me if I liked Ha Long Bay.', 'Băng hỏi tớ có thích Vịnh Hạ Long không.'], f2: ['Is the cave dark?', 'Phuc asked whether the cave was dark.', 'Phúc hỏi hang động có tối không.'], f3: ['Are you ready?', 'Nhi wanted to know if we were ready.', 'Nhi muốn biết chúng tớ đã sẵn sàng chưa.'],
  r1: ['Is the cave open?', 'They asked if the cave was open.', 'Họ hỏi hang động có mở cửa không.'], r2: ['Does it snow there?', 'Phuc asked if it snowed there.', 'Phúc hỏi ở đó có tuyết rơi không.'], r3: ['Do you love your hometown?', 'Nhi asked me if I loved my hometown.', 'Nhi hỏi tớ có yêu quê mình không.'], r4: ['Are we late?', 'They asked if they were late.', 'Họ hỏi họ có bị trễ không.'],
  be: ['Is the water clean?', 'She asked if the water was clean.', 'Cô ấy hỏi nước có sạch không.'], v: ['Does it rain a lot?', 'He asked if it rained a lot.', 'Cậu ấy hỏi trời có mưa nhiều không.'], ing: ['Are you waiting for the boat?', 'Bang asked if I was waiting for the boat.', 'Băng hỏi tớ có đang chờ thuyền không.'], will: ['Will it be sunny?', 'Phuc asked if it would be sunny.', 'Phúc hỏi trời sẽ nắng không.'],
  can: ['Can you swim?', 'Nhi asked if I could swim.', 'Nhi hỏi tớ biết bơi không.'], have: ['Have you visited the cave?', 'Bang asked if I had visited the cave.', 'Băng hỏi tớ đã từng thăm hang động chưa.'], did: ['Did you see the waterfall?', 'Phuc asked if I had seen the waterfall.', 'Phúc hỏi tớ đã thấy thác nước chưa.'],
  here: ['Do you live here?', 'She asked if I lived there.', 'Cô ấy hỏi tớ có sống ở đó không.'], this: ['Is this beach safe?', 'He asked if that beach was safe.', 'Cậu ấy hỏi bãi biển đó có an toàn không.'], now: ['Are you busy now?', 'She asked if I was busy then.', 'Cô ấy hỏi lúc đó tớ có bận không.'], today: ['Is the museum open today?', 'He asked if the museum was open that day.', 'Cậu ấy hỏi hôm đó bảo tàng có mở cửa không.'],
  tom: ['Will you leave tomorrow?', 'She asked if I would leave the next day.', 'Cô ấy hỏi ngày hôm sau tớ có đi không.'], week: ['Will you come back next week?', 'He asked if I would come back the following week.', 'Cậu ấy hỏi tuần sau đó tớ có quay lại không.']
};
export const WRONG = [['Phuc said me if the cave was dark.', 'Phuc asked me if the cave was dark.', 'if / whether đi với asked, không đi với said hay told.']];
/* ---------- Trạm 1: khóa = b|d|w|c (thì của câu gốc) + i|h (if | whether). b: [khối, nhãn, chữ]. d = câu hỏi trực tiếp ---------- */
const M = (d, who, S, V, A, al, vi, e2) => cn => ({ d, b: [['R', 'động từ tường thuật', who + ' asked'], ['I', 'từ nối', cn], ['S', 'S', S], ['V', 'V lùi thì', V], ['A', al, A]], vi, e2: e2.replace('~', cn) });
const SET = {
  b: M('Are you in the cave now?', 'Bang', 'I', 'was in the cave', 'then.', 'thời gian', 'Băng hỏi lúc đó tớ có ở trong hang không.', 'She asked ~ the bay was beautiful.'),
  d: M('Do you swim here?', 'Phuc', 'I', 'swam', 'there.', 'nơi chốn', 'Phúc hỏi tớ có bơi ở đó không.', 'He asked ~ we needed a map.'),
  w: M('Will you come back tomorrow?', 'Nhi', 'I', 'would come back', 'the next day.', 'thời gian', 'Nhi hỏi ngày hôm sau tớ có quay lại không.', 'They asked ~ it would rain.'),
  c: M('Can you climb today?', 'Bang', 'I', 'could climb', 'that day.', 'thời gian', 'Băng hỏi hôm đó tớ có leo núi được không.', 'She asked ~ we could help her.')
};
export const MACH = {}; Object.keys(SET).forEach(k => { MACH[k + 'i'] = SET[k]('if'); MACH[k + 'h'] = SET[k]('whether'); });
export const machText = m => m.b.map(b => b[2]).join(' ');
/* ---------- Trạm 2: [từ gốc, từ sau khi đổi, câu tường thuật, nghĩa từ gốc, giải thích, câu trực tiếp] ---------- */
const P = (a, b, L, vi, why) => [a, b, L[1], vi, why, L[0]];
export const MATCH = [
  P('am / is', 'was', LEC.be, 'thì, là, ở', 'am / is lùi thì thành was.'), P('will', 'would', LEC.will, 'sẽ', 'will lùi thì thành would.'), P('can', 'could', LEC.can, 'có thể', 'can lùi thì thành could.'), P('here', 'there', LEC.here, 'ở đây', 'here (ở đây) thành there (ở đó).'),
  P('this', 'that', LEC.this, 'này', 'this (này) thành that (đó).'), P('next week', 'the following week', LEC.week, 'tuần tới', 'next week thành the following week (tuần sau đó).'), P('today', 'that day', LEC.today, 'hôm nay', 'today (hôm nay) thành that day (hôm đó).'), P('now', 'then', LEC.now, 'bây giờ', 'now (bây giờ) thành then (lúc đó).')
];
/* ---------- Trạm 3: a = phần cho sẵn, p = các mảnh sau if / whether theo đúng thứ tự, d = câu hỏi trực tiếp ---------- */
export const ORDER = [
  { d: 'Is the cave dark?', a: 'Phuc asked if', p: ['the cave', 'was', 'dark.'], vi: 'Phúc hỏi hang động có tối không.', tip: 'Chủ ngữ the cave đứng trước was.' },
  { d: 'Do you want a map?', a: 'Bang asked me whether', p: ['I', 'wanted', 'a map.'], vi: 'Băng hỏi tớ có muốn một tấm bản đồ không.', tip: 'Không có do / did; động từ lùi thì: wanted.' },
  { d: 'Can we take photos here?', a: 'They asked if', p: ['they', 'could', 'take photos', 'there.'], vi: 'Họ hỏi họ có được chụp ảnh ở đó không.', tip: 'Thứ tự: S + could + V nguyên mẫu.' },
  { d: 'Will the boat leave tomorrow?', a: 'Nhi asked whether', p: ['the boat', 'would', 'leave', 'the next day.'], vi: 'Nhi hỏi ngày hôm sau thuyền có rời bến không.', tip: 'Thứ tự: S + would + V nguyên mẫu + thời gian.' }
];
export const orderText = o => o.a + ' ' + o.p.join(' ');
/* ---------- Trạm 4: w = vị trí chỗ sai (đếm từ 0); opts[0] = dạng đúng; tip = gợi ý khi bấm nhầm ---------- */
export const BUGS = [
  { s: ['Nhi', 'asked', 'me', 'if', 'do I like', 'Ha Long Bay.'], w: 4, opts: ['I liked', 'did I like', 'I do liked'], why: 'Sau if bỏ do, dùng S + V lùi thì: I liked.', tip: 'Chỗ này đúng rồi. Hãy soi phần ngay sau if, có trợ động từ nào còn sót không?' },
  { s: ['Phuc', 'said', 'me', 'if', 'the weather', 'was', 'good.'], w: 1, opts: ['asked', 'told', 'spoke'], why: 'if / whether đi với asked, không đi với said hay told.', tip: 'Chỗ này đúng rồi. Hãy soi động từ tường thuật ở đầu câu.' },
  { s: ['They', 'asked', 'if', 'is the cave', 'open.'], w: 3, opts: ['the cave was', 'was the cave', 'does the cave'], why: 'Sau if là S + V, và is lùi thì thành was.', tip: 'Chỗ này đúng rồi. Hãy soi trật tự từ sau if.' },
  { s: ['Bang', 'asked', 'whether', 'pollution', 'would', 'endanger', 'the wildlife', 'here.'], w: 7, opts: ['there.', 'their.', 'that.'], why: 'Trong câu tường thuật, here đổi thành there.', tip: 'Chỗ này đúng rồi. Hãy tìm từ chỉ nơi chốn chưa đổi.' }
];
export const bugText = b => b.s.map((w, k) => (k === b.w ? b.opts[0] : w)).join(' ');
export const LEO_READS = [...Object.values(LEC).map(x => x[1]), ...WRONG.map(w => w[1]), ...Object.values(MACH).flatMap(m => [machText(m), m.e2]), ...MATCH.map(m => m[2]), ...ORDER.map(orderText), ...BUGS.map(bugText)].filter((x, i, a) => a.indexOf(x) === i);
