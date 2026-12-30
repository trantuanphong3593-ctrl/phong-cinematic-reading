/* ✍️ Chữ được gạch chân trong bài Present Simple: *ngữ pháp* (gạch liền đỏ), _từ vựng, từ khoá_ (gạch chấm xanh). Chỉ thêm dấu, không sửa chữ. */
/* từ khoá (KEYS) và từ ngữ pháp (GRAM) tự gạch trong câu hỏi luyện tập, SAU khi học sinh đã trả lời */
export const KEYS = /\b(always|usually|often|sometimes|rarely|never|every \w+|(?:once|twice|three times) a \w+|on (?:Sun|Mon|Satur|Fri)days)\b/gi, GRAM = null;
export const MARK = [
  "I _always_ *get up* at six o'clock.", 'The sun *rises* in the _east_.', "The train *leaves* at seven o'clock.", 'She _always_ *drinks* milk.', 'She *is* _always_ happy.', "They *aren't* at home.", "*Are* you _tired_? – Yes, I *am*. / No, I*'m not*.",
  'They *play* football.', 'She *plays* football.', "They *don't play* football.", "She *doesn't play* football.", "*Does* he *play* football? – Yes, he *does*. / No, he *doesn't*.",
  'They *play* football _every day_.', "They *don't play* football _every day_.", '*Do* they *play* football _every day_?', 'She *plays* football _every day_.', "She *doesn't play* football _every day_.", '*Does* she *play* football _every day_?',
  'They *are* at home _every evening_.', "They *aren't* at home _every evening_.", '*Are* they at home _every evening_?', 'She *is* at home _every evening_.', "She *isn't* at home _every evening_.", '*Is* she at home _every evening_?',
  "I *get up* at six o'clock.", "I *don't get up* at six o'clock.", "*Do* you *get up* at six o'clock?", "He *gets up* at six o'clock.", "He *doesn't get up* at six o'clock.", "*Does* he *get up* at six o'clock?",
  'I *am* _always_ _on time_.', 'I *am not* _late_.', '*Am* I _late_?', 'He *is* _always_ _on time_.', "He *isn't* _late_.", '*Is* he _late_?',
  "Yes, they *do*. / No, they *don't*.", "Yes, she *does*. / No, she *doesn't*.", "Yes, they *are*. / No, they *aren't*.", "Yes, she *is*. / No, she *isn't*.",
  "Oh no! The big _clock_ *doesn't move*!", 'Now the _whole town_ *is* _late_!', 'This clock *eats* good _grammar_. Help me _feed_ it, please!', 'Good morning! I *bake* _bread_ _every day_!', 'It *smells* so good! And he *likes* the _morning news_.',
  'Every morning, he *bakes* _bread_ and *watches* the _news_.', 'All aboard! Tom, *do* you *want* some milk?', 'No, thank you! I *drink* _orange juice_ _every morning_.', "*Does* Tom *like* milk? No, he *doesn't like* milk.", 'The clock *is* _almost ready_. Find the last _mistake_!', 'My friends *are* _always_ _on time_.'
];
