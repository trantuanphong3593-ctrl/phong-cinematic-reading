# Bài 57, LỚP 8 & 9: hoạt động khởi động năm mới 2027. Bài đọc "Unlocking the 2027 Code" do thầy Phong đưa (31/12/2026), GIỮ NGUYÊN VĂN từng câu.
def tf(q,a,ev,x): return dict(type='tf',q=q,answer='True' if a else 'False',ev=ev,explain=('Đúng. ' if a else 'Sai. ')+x)
def voc(q,o,ev,x): return dict(type='cloze',q=q,options=o,answer=o[0],ev=ev,explain=x)   # từ vựng & ngữ pháp
def mc(q,o,ev,x): return dict(type='mc',q=q,options=o,answer=o[0],ev=ev,explain=x)
S=['Unlocking the 2027 Code',
 'On the first English lesson of the new year, Mr. Phong didn’t tell us to open our textbooks.',
 'Instead, he smiled, walked straight to the whiteboard, and wrote four huge numbers: 2 | 0 | 2 | 7.',
 'At first, the whole class looked confused—we thought it was a secret maths test!',
 'However, it turned out to be the coolest warm-up activity we had ever done.',
 'Each digit stood for a simple challenge.',
 'The first 2 meant two places we wanted to visit in 2027.',
 'I wrote Da Lat and Tokyo because I love cool weather and anime.',
 'Next, 0 represented one bad habit we promised to stop doing.',
 'Honestly, I decided to bring my habit of staying up late scrolling on my phone down to zero.',
 'The second 2 asked for two famous people we would love to meet.',
 'My deskmate immediately wrote a famous footballer and a rapper, while I picked an author and a film director.',
 'Finally, 7 was for seven positive words to describe our year, such as brave, creative, healthy, and hopeful.',
 'After ten minutes, Mr. Phong asked us to swap papers with our partner and introduce one interesting goal from our friend to the class.',
 'It only needed a whiteboard and a marker, yet everyone left the room smiling and ready for 2027.']
SVI=['Giải mã con số 2027',
 'Vào tiết tiếng Anh đầu tiên của năm mới, thầy Phong không bảo chúng mình mở sách giáo khoa.',
 'Thay vào đó, thầy mỉm cười, đi thẳng tới bảng trắng và viết bốn chữ số thật to: 2 | 0 | 2 | 7.',
 'Lúc đầu cả lớp trông rất bối rối, tụi mình tưởng đó là một bài kiểm tra toán bí mật!',
 'Nhưng hoá ra đó lại là hoạt động khởi động hay nhất mà tụi mình từng làm.',
 'Mỗi chữ số tượng trưng cho một thử thách đơn giản.',
 'Số 2 đầu tiên là hai nơi tụi mình muốn đến trong năm 2027.',
 'Mình viết Đà Lạt và Tokyo vì mình thích thời tiết mát mẻ và phim hoạt hình Nhật Bản.',
 'Tiếp theo, số 0 tượng trưng cho một thói quen xấu mà tụi mình hứa sẽ bỏ.',
 'Thật lòng thì mình quyết định đưa thói quen thức khuya lướt điện thoại về con số 0.',
 'Số 2 thứ hai hỏi về hai người nổi tiếng mà tụi mình rất muốn gặp.',
 'Bạn cùng bàn của mình viết ngay một cầu thủ bóng đá và một rapper nổi tiếng, còn mình chọn một nhà văn và một đạo diễn phim.',
 'Cuối cùng, số 7 là bảy từ tích cực để miêu tả năm của tụi mình, như dũng cảm, sáng tạo, khoẻ mạnh và tràn đầy hi vọng.',
 'Sau mười phút, thầy Phong bảo tụi mình đổi bài với bạn bên cạnh và giới thiệu trước lớp một mục tiêu thú vị của bạn.',
 'Chỉ cần một tấm bảng trắng và một cây bút lông, vậy mà ai rời lớp cũng mỉm cười và sẵn sàng cho năm 2027.']
_n=lambda s:s.replace('2027','twenty twenty-seven').replace('Mr.','Mister')
DOC={0:'Unlocking the twenty twenty-seven code',1:_n(S[1]),2:'Instead, he smiled, walked straight to the whiteboard, and wrote four huge numbers: two, zero, two, seven.',
 3:'At first, the whole class looked confused. We thought it was a secret maths test!',6:'The first two meant two places we wanted to visit in twenty twenty-seven.',8:'Next, zero represented one bad habit we promised to stop doing.',
 10:'The second two asked for two famous people we would love to meet.',12:'Finally, seven was for seven positive words to describe our year, such as brave, creative, healthy, and hopeful.',13:_n(S[13]),14:_n(S[14])}
V=[('instead','adv.','thay vào đó'),('confused','adj.','bối rối'),('turned out to be','phr. v. (turn out to be)','hoá ra là'),('warm-up activity','n. phr.','hoạt động khởi động'),
 ('digit','n.','chữ số'),('stood for','phr. v. (stand for)','tượng trưng cho, là viết tắt của'),('represented','v. (represent)','đại diện cho, thể hiện'),('stop doing','v. phr. (stop + V-ing)','ngừng làm, bỏ hẳn việc gì'),
 ('scrolling','v. (scroll)','lướt (điện thoại)'),('deskmate','n.','bạn cùng bàn'),('positive','adj.','tích cực'),
 ('swap papers','v. phr.','đổi bài cho nhau'),('partner','n.','bạn cùng cặp'),('introduce','v.','giới thiệu'),('goal','n.','mục tiêu'),('marker','n.','bút lông viết bảng')]
# 10 câu đầu là đề gốc của thầy: 4 trắc nghiệm + 3 True/False + 3 từ vựng, ngữ pháp. Mỗi lượt chơi rút 10 câu theo tỉ lệ này từ 30 câu.
Q=[mc('What did Mr. Phong do at the start of the first English lesson?',['He wrote four big numbers on the whiteboard.','He told the class to open their textbooks.','He gave the students a secret maths test.','He asked the students to swap their books.'],2,'Thầy **viết bốn chữ số thật to lên bảng trắng** (wrote four huge numbers).'),
 mc('What did the number “0” represent in the activity?',['One bad habit students wanted to stop doing.','The number of exams students would take.','One place that nobody wanted to visit.','The score of students who had no goals.'],8,'Số 0 là **một thói quen xấu** mà các bạn hứa sẽ bỏ.'),
 mc('Why did Hieu choose Da Lat and Tokyo?',['Because he loves cool weather and anime.','Because his deskmate lives in those cities.','Because he has visited both places before.','Because he wants to meet a footballer there.'],7,'“Because I love **cool weather and anime**.”'),
 mc('What did the students do after writing down their answers?',['They swapped papers and introduced a partner’s goal.','They opened their textbooks and did some exercises.','They took photos of the board and went home early.','They gave their papers to Mr. Phong for a mark.'],13,'Các bạn **đổi bài** (swap papers) rồi **giới thiệu một mục tiêu** của bạn mình.'),
 tf('At first, some students thought the four numbers were a secret maths test.',1,3,'Cả lớp tưởng là **bài kiểm tra toán bí mật** (a secret maths test).'),
 tf('Hieu’s deskmate wanted to meet an author and a film director.',0,11,'Bạn cùng bàn chọn **cầu thủ bóng đá và rapper**; Hiếu mới chọn nhà văn và đạo diễn phim.'),
 tf('The teacher needed a lot of expensive equipment to run this activity.',0,14,'Chỉ cần **một bảng trắng và một cây bút lông** (a whiteboard and a marker).'),
 voc('What does “stood for” mean?',['represented','stopped','stayed','started'],5,'**stand for** = represent / mean: tượng trưng cho.'),
 voc('Which phrase uses “stop + V-ing” correctly, as in the text?',['stop staying up late','stop to staying up late','stop stay up late','stop stayed up late'],8,'Bỏ một thói quen: **stop + V-ing** (stop doing → stop staying up late).'),
 voc('What does “turned out to be” mean?',['became in the end','looked very easy','went outside','came back late'],4,'**turn out to be**: hoá ra là, cuối cùng lại là (thường gây bất ngờ).'),
 # --- câu thêm để chơi lại không trùng ---
 mc('What did the students think about the activity in the end?',['It was the coolest warm-up they had ever done.','It was too difficult for the whole class.','It was the longest maths test of the year.','It was less interesting than their textbooks.'],4,'“The **coolest warm-up activity** we had ever done”.'),
 mc('What did the first “2” stand for?',['Two places to visit in 2027.','Two books to read in 2027.','Two friends to help in 2027.','Two songs to learn in 2027.'],6,'Số 2 đầu tiên: **hai nơi muốn đến** (two places).'),
 mc('Which bad habit did Hieu want to give up?',['Staying up late scrolling on his phone.','Coming to school late in the morning.','Eating too many sweets after dinner.','Forgetting to do his English homework.'],9,'Hiếu muốn bỏ thói quen **thức khuya lướt điện thoại**.'),
 mc('Who did Hieu want to meet?',['An author and a film director.','A footballer and a rapper.','A doctor and a scientist.','A singer and a maths teacher.'],11,'“I picked **an author and a film director**.”'),
 mc('What was the number 7 for?',['Seven positive words about the year.','Seven days of holiday at home.','Seven new classmates to talk to.','Seven rules of the classroom.'],12,'Số 7: **bảy từ tích cực** để miêu tả năm mới.'),
 mc('How long did the students write before they swapped papers?',['Ten minutes.','Two minutes.','Seven minutes.','Twenty minutes.'],13,'“After **ten minutes**, Mr. Phong asked us to swap papers”.'),
 mc('How did the students feel when they left the room?',['Happy and ready for the new year.','Tired and worried about the test.','Sad and angry with their partners.','Bored and hungry after the lesson.'],14,'Ai cũng **mỉm cười và sẵn sàng** cho năm 2027.'),
 mc('What is the text mainly about?',['A fun new year activity in an English lesson.','A difficult maths test at the end of the year.','A class trip to two famous cities.','A meeting with a famous film director.'],[4,5],'Cả bài kể về **một hoạt động khởi động đầu năm** trong tiết tiếng Anh.'),
 tf('Mr. Phong asked the class to open their textbooks first.',0,1,'Thầy **không** bảo cả lớp mở sách (didn’t tell us to open our textbooks).'),
 tf('Each digit in “2027” had its own meaning.',1,5,'**Mỗi chữ số** tượng trưng cho một thử thách.'),
 tf('Hieu loves hot weather.',0,7,'Hiếu thích **thời tiết mát mẻ** (cool weather).'),
 tf('Hieu often stayed up late because of his phone.',1,9,'Bạn ấy có thói quen **thức khuya lướt điện thoại**.'),
 tf('Students introduced one of their own goals to the class.',0,13,'Các bạn giới thiệu mục tiêu **của bạn mình** (from our friend), không phải của mình.'),
 tf('“Creative” is one of the positive words in the text.',1,12,'Các từ trong bài: brave, **creative**, healthy, hopeful.'),
 voc('He wasn’t angry. ____, he smiled at us.',['Instead','Because','Although','Until'],2,'**Instead**: thay vào đó.'),
 voc('The question was hard, so everyone looked ____.',['confused','creative','healthy','brave'],3,'Câu hỏi khó nên ai cũng **bối rối** (confused).'),
 voc('My ____ sits next to me in class.',['deskmate','marker','digit','goal'],11,'**deskmate**: bạn cùng bàn.'),
 voc('My brother promised to stop ____ junk food.',['eating','to eat','eat','eaten'],8,'**stop + V-ing**: ngừng hẳn một thói quen → stop eating.'),
 voc('“Kind”, “brave” and “hopeful” are ____ words.',['positive','secret','confused','late'],12,'Tử tế, dũng cảm, hi vọng: những từ **tích cực** (positive).'),
 voc('My ____ this year is to read ten English books.',['goal','digit','habit','marker'],13,'**goal**: mục tiêu.')]
NO={'bai-57':{'instead':[],'confused':['positive'],'turned out to be':['stood for','represented'],'warm-up activity':['goal'],'digit':['goal','partner'],'stood for':['represented','turned out to be'],'represented':['stood for','turned out to be'],'stop doing':['introduce'],
 'scrolling':[],'deskmate':['partner'],'positive':['confused'],'swap papers':['introduce'],'partner':['deskmate'],'introduce':['swap papers'],'goal':['digit','warm-up activity','partner'],'marker':[]}}
SAY=[('phong','t1','Good morning, class! Happy New Year!','Chào buổi sáng cả lớp! Chúc mừng năm mới!'),
 ('hieu','t2','Hi, I’m Hieu! Come in and unlock the 2027 code with us!','Chào bạn, mình là Hiếu! Vào lớp giải mã con số 2027 cùng tụi mình nhé!'),
 ('hieu','hh','Shh! The lesson is starting.','Suỵt! Tiết học bắt đầu rồi.'),
 ('phong','q0','What did the class think the four numbers were?','Lúc đầu cả lớp tưởng bốn chữ số đó là gì?'),
 ('phong','w0','Not quite! Nobody talked about homework. Try again!','Chưa đúng! Có ai nhắc tới bài tập về nhà đâu. Thử lại nhé!'),
 ('phong','a0','That’s right! But don’t worry, it’s not a test!','Đúng rồi! Nhưng đừng lo, không phải kiểm tra đâu!'),
 ('phong','q1','What did the number zero mean?','Số 0 có ý nghĩa gì?'),
 ('phong','w1','Nice dream, but no! We still have exams. Try again!','Ước mơ đẹp đấy, nhưng không phải! Vẫn còn thi mà. Thử lại nhé!'),
 ('phong','a1','Exactly! Bring your bad habit down to zero!','Chính xác! Đưa thói quen xấu về số 0 nào!'),
 ('phong','q2','What did the students do after writing?','Viết xong, các bạn làm gì?'),
 ('phong','w2','No textbooks today! Try again!','Hôm nay không mở sách đâu! Thử lại nhé!'),
 ('phong','a2','Great job! Your 2027 is unlocked. Happy New Year!','Làm tốt lắm! Con số 2027 đã được giải mã. Chúc mừng năm mới!')]
SC=[dict(vi='CẢNH 1 · MẬT MÃ TRÊN BẢNG',head='The secret code',lines=[1,2,3,4],opts=[('A SECRET MATHS TEST','Bài kiểm tra toán bí mật',1),('A HOMEWORK DEADLINE','Hạn nộp bài tập về nhà',0)]),
 dict(vi='CẢNH 2 · GIẢI MÃ 4 CHỮ SỐ',head='Four digits, four challenges',lines=[5,6,7,8,9,10,11,12],opts=[('ONE BAD HABIT TO STOP DOING','Một thói quen xấu cần bỏ',1),('ZERO EXAMS IN 2027','Năm 2027 không có bài thi nào',0)]),
 dict(vi='CẢNH 3 · ĐỔI BÀI & CHIA SẺ',head='Swap and share',lines=[13,14],opts=[('SWAP PAPERS & SHARE A FRIEND’S GOAL','Đổi bài và chia sẻ mục tiêu của bạn',1),('OPEN THE TEXTBOOKS & DO A TEST','Mở sách giáo khoa và làm kiểm tra',0)])]
import re
assert len(Q)==30 and [sum(q['type']==t for q in Q[:10]) for t in('mc','tf','cloze')]==[4,3,3] and [sum(q['type']==t for q in Q) for t in('mc','tf','cloze')]==[12,9,9]
for q in Q: assert 'options' not in q or len(set(q['options']))==4
assert len(S)==len(SVI); _v=[w for w,_,_ in V]; assert set(NO['bai-57'])==set(_v)
for _w,_no in NO['bai-57'].items(): assert set(_no)<=set(_v)-{_w} and len(_v)-1-len(_no)>=3
for w in _v: assert any(re.search(r'\b'+re.escape(w)+r'\b',s,re.I) for s in S),w
