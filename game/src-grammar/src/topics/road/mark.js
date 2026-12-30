/* ✍️ Chữ được gạch chân trong bài It + should: *ngữ pháp* (gạch liền đỏ), _từ vựng, từ khoá_ (gạch chấm xanh). Chỉ thêm dấu, không sửa chữ. */
/* từ khoá (KEYS) và từ ngữ pháp (GRAM) tự gạch trong câu hỏi luyện tập, SAU khi học sinh đã trả lời */
export const KEYS = /\b(far|about)\b/g, GRAM = /\b(from|to(?= (?:school|the|my|your|Da Nang)))\b/g;
export const MARK = [
  '*It is* two _kilometres_ *from* my house *to* school.', '*It is* _about_ three hundred _metres_ *from* the gate *to* the library.', "*It isn't* _far_ *from* here *to* the market.", '*How far is it* *from* your house *to* school?', "*It's* _about_ two _kilometres_.", "*Is it far* *from* here *to* the bus stop? – No, *it isn't*.",
  'You *should wear* a _helmet_.', "You *shouldn't ride* on the _pavement_.", "*Should* I *wait* here? – Yes, you *should*. / No, you *shouldn't*.", 'You look tired. You *should go* to bed early.', 'We *should go* now, or we will be _late_.',
  '*It is* three _kilometres_ *from* here *to* the park.', 'She *should drive* _slowly_.', '*How far is it* *from* here *to* the zoo?',
  '*It is* _about_ 2 km *from* my house *to* school.', "*It isn't* _far_ *from* my house *to* school.", 'You *should wear* a _helmet_.', "You *shouldn't ride* too _fast_.", '*Should* we *cross* the _street_ here?',
  '*It is* five _kilometres_ *from* here *to* the beach.', "*It isn't* _far_ *from* the _station_ *to* the _museum_.", '*How far is it* *from* here *to* the _post office_?', 'She *should drive* _carefully_.', "He *shouldn't use* his phone on the road.", 'What *should* we *do* now?', "Yes, we *should*. / No, we *shouldn't*.",
  'Hello, Leo! I want to go to the _museum_.', 'Good idea! But first, do you know the _way_?', 'Answer my three questions, and we will get there _safely_!', '*Is it far* *from* here *to* the museum?', 'Let me see. Look at the _road sign_!', '*How far is it* *from* here *to* the museum? *It is* _about_ two kilometres.', 'Before we go, listen to me _carefully_!', 'OK, Leo! What *should* I *do*?', "You *should wear* a _helmet_. You *shouldn't use* your phone on the road.", 'The _light_ is red. Find the last _mistake_!', 'We *should stop* at the _red light_.'
];
