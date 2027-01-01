/* ✍️ Chữ được gạch chân trong bài Present Perfect: *ngữ pháp* (gạch liền đỏ), _từ vựng, từ khoá_ (gạch chấm xanh). Chỉ thêm dấu, không sửa chữ. */
/* từ khoá (KEYS) và từ ngữ pháp (GRAM) tự gạch trong câu hỏi luyện tập, SAU khi học sinh đã trả lời */
export const KEYS = /\b(just|already|yet|ever|never|since(?: (?:20\d\d|last \w+|yesterday|\w+day|I was \w+|she was \w+|he was \w+))?|for (?:\w+ (?:years|months|weeks|days|hours|minutes)|a long time)|before|so far|recently|lately|yesterday|last \w+|\w+ (?:days?|hours?|weeks?|months?|years?) ago)\b/g, GRAM = null;
export const MARK = [
  'I *have lived* here _for five years_.', 'I *have* _never_ *seen* a _ghost_.', 'I *have lost* my _key_.', 'They *have finished* the _map_.', 'She *has finished* the _map_.', "She *hasn't finished* the _map_.", "*Have* you *finished* the _map_? – Yes, I *have*. / No, I *haven't*.",
  'I *have* _just_ *eaten* lunch.', 'She *has* _already_ *left*.', "They *haven't arrived* _yet_.", '*Have* you _ever_ *been* to Hue?', 'I *have* _never_ *seen* snow.', 'He *has gone* home.',
  '*since* _2018_', '*since* _yesterday_', '*since* _I was five_', '*for* _three years_', '*for* _two hours_', '*for* _a long time_',
  'They *have* _already_ *finished* the map.', "They *haven't finished* the map _yet_.", '*Have* they *finished* the map _yet_?', 'She *has* _already_ *finished* the map.', "She *hasn't finished* the map _yet_.", '*Has* she *finished* the map _yet_?',
  'I *have* _already_ *eaten* lunch.', "I *haven't eaten* lunch _yet_.", '*Have* you *eaten* lunch _yet_?', 'He *has* _already_ *eaten* lunch.', "He *hasn't eaten* lunch _yet_.", '*Has* he *eaten* lunch _yet_?', "Yes, they *have*. / No, they *haven't*.", "Yes, she *has*. / No, she *hasn't*.",
  'Stop! The _Bridge of Time_ is _broken_!', 'Oh no! How can we go from the _past_ to the _present_?', 'We need three _spans_ of good grammar. Let’s _build_!', 'First, I need my _toolbox_. Wait... where is my key?', 'Oh no! I *have lost* my key!', 'Leo, your key is on your _hat_!', 'Oops! Thank you. Now, look at this old _stone sign_.',
  'This bridge *has stood* here *since* _2010_. That is *for* _more than 15 years_!', 'Only one span to go! But the _builder_ needs his map.', "He *hasn't finished* the map _yet_."
];
