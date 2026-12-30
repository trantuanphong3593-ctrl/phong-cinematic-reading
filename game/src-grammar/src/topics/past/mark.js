/* ✍️ Chữ được gạch chân trong bài Past Simple: *ngữ pháp* (gạch liền đỏ), _từ vựng, từ khoá_ (gạch chấm xanh). Chỉ thêm dấu, không sửa chữ. */
/* từ khoá (KEYS) và từ ngữ pháp (GRAM) tự gạch trong câu hỏi luyện tập, SAU khi học sinh đã trả lời */
export const KEYS = /\b(yesterday|last \w+|\w+ (?:days?|minutes?|hours?|weeks?|years?) ago|in 20\d\d)\b/g, GRAM = null;
export const MARK = [
  'I *cleaned* my _room_.', 'I *was* at home _yesterday_.', "They *weren't* at school _last Sunday_.", "*Were* you at the _park_? – Yes, I *was*. / No, I *wasn't*.",
  'She *watched* TV. / He *went* to school.', "She *didn't watch* TV.", "*Did* she *watch* TV? – Yes, she *did*. / No, she *didn't*.",
  'She *watched* TV _yesterday_.', 'He *went* to school _yesterday_.', "She *didn't watch* TV _yesterday_.", "He *didn't go* to school _yesterday_.", '*Did* she *watch* TV _yesterday_?', '*Did* he *go* to school _yesterday_?',
  'She *was* at home _yesterday_.', 'They *were* at home _yesterday_.', "She *wasn't* at home _yesterday_.", "They *weren't* at home _yesterday_.", '*Was* she at home _yesterday_?', '*Were* they at home _yesterday_?',
  'Oh no! Our _golden cup_ *disappeared*!', 'The _shelf_ *was* _empty_ yesterday!', 'I am Detective Leo. I smell… a _mystery_! And fish.', 'Look! A _wet floor_ and a _key_. Somebody *was* here.',
  'Rusty *cleaned* the room.', 'Then he *locked* the door.', '_Footprints_ in the _hallway_! Big ones!', 'Somebody *went* this way.', 'My cat cousin *saw* a man with a big bag!',
  'Rusty! *Did* you *take* the golden cup?', "No, I *didn't take* it! Beep!", 'I *was* at home. At my _charging station_!', 'Good morning! I *took* the cup _two days ago_.', 'I *polished* it for you. Look, it _shines_!', "Case closed! He *took* it, but he *didn't* _steal_ it!"
];
