# Bài 56, LỚP 6, Unit 6: Our Tet holiday (tạm xếp, chờ thầy duyệt). Bài đọc "New Year's Eve & Tet Customs" do thầy Phong đưa (30/12/2026), GIỮ NGUYÊN VĂN từng câu.
def tf(q,a,ev,x): return dict(type='tf',q=q,answer='True' if a else 'False',ev=ev,explain=('Đúng. ' if a else 'Sai. ')+x)
def gap(q,o,ev,x): return dict(type='gap',q=q,options=o,answer=o[0],ev=ev,explain=x)
def mc(q,o,ev,x): return dict(type='mc',q=q,options=o,answer=o[0],ev=ev,explain=x)
S=['New Year’s Eve & Tet Customs',
 'I often go to Times Square with my parents to welcome the New Year.',
 'When the clock strikes midnight, colourful fireworks light up the sky.',
 'Everybody cheers and sings.',
 'On New Year’s Day, we dress beautifully and go to our grandparents’ houses.',
 'We wish them Happy New Year and they give us lucky money.',
 'Then we go out and have a day full of fun.',
 'I learn some customs about Tet from my parents.',
 'People give rice to wish for enough food and buy salt to wish for good luck.',
 'Dogs are lucky animals but cats are not.',
 'A cat’s cry sounds like “poor” in Vietnamese.']
SVI=['Đêm giao thừa và phong tục Tết',
 'Mình thường cùng bố mẹ đến Quảng trường Thời Đại để đón năm mới.',
 'Khi đồng hồ điểm nửa đêm, pháo hoa rực rỡ sắc màu thắp sáng bầu trời.',
 'Mọi người reo hò và ca hát.',
 'Vào ngày đầu năm mới, chúng mình ăn mặc thật đẹp và đến nhà ông bà.',
 'Chúng mình chúc ông bà năm mới vui vẻ, và ông bà lì xì cho chúng mình.',
 'Sau đó chúng mình đi chơi và có một ngày thật vui.',
 'Mình học được một số phong tục ngày Tết từ bố mẹ.',
 'Người ta tặng gạo để cầu mong đủ ăn và mua muối để cầu mong may mắn.',
 'Chó là con vật may mắn, còn mèo thì không.',
 'Tiếng mèo kêu nghe giống chữ “nghèo” trong tiếng Việt.']
DOC={}   # chữ dùng để đọc (khi khác chữ hiện)
V=[('welcome','v.','chào đón'),('strikes midnight','v. phr. (strike midnight)','(đồng hồ) điểm nửa đêm'),('fireworks','n. (firework)','pháo hoa'),('light up','phr. v.','thắp sáng, làm sáng rực'),('cheers','v. (cheer)','reo hò'),
 ('dress beautifully','v. phr.','ăn mặc đẹp'),('grandparents','n. (grandparent)','ông bà'),('wish','v.','chúc; cầu mong'),('lucky money','n. phr.','tiền lì xì'),('full of fun','adj. phr.','đầy niềm vui'),
 ('customs','n. (custom)','phong tục'),('enough food','n. phr.','đủ thức ăn'),('buy salt','v. phr.','mua muối'),('good luck','n. phr.','may mắn'),('lucky animals','n. phr. (lucky animal)','con vật may mắn'),('sounds like','v. phr. (sound like)','nghe giống như')]
# 10 câu đầu theo đề: 4 trắc nghiệm + 3 True/False + 3 từ vựng. Mỗi lượt chơi rút 10 câu theo tỉ lệ này từ 30 câu.
Q=[mc('Who does the writer often go to Times Square with?',['Their parents.','Their teachers.','Their classmates.','Their cousins.'],1,'“With **my parents**”: đi cùng bố mẹ.'),
 mc('What happens when the clock strikes midnight?',['Fireworks light up the sky.','Everybody goes to sleep.','The shops start to open.','People go home quietly.'],2,'Nửa đêm, **pháo hoa thắp sáng bầu trời** (fireworks light up the sky).'),
 mc('What do the grandparents give the children?',['Lucky money.','New clothes.','A bag of salt.','A small dog.'],5,'Ông bà **lì xì** (lucky money) cho các cháu.'),
 mc('Why do people buy salt at Tet?',['To wish for good luck.','To cook more food.','To give it to the dogs.','To clean the house.'],8,'Mua muối để **cầu mong may mắn** (to wish for good luck).'),
 tf('Everybody cheers and sings at midnight in Times Square.',1,3,'Mọi người **reo hò và ca hát** (cheers and sings).'),
 tf('On New Year’s Day, the writer stays at home all day.',0,4,'Bạn ấy **đến nhà ông bà** (go to our grandparents’ houses) rồi đi chơi.'),
 tf('Cats are lucky animals at Tet.',0,9,'“Dogs are lucky animals but **cats are not**.”'),
 gap('Colourful ____ light up the sky at midnight.',['fireworks','houses','customs','animals'],2,'Thắp sáng bầu trời lúc nửa đêm: **pháo hoa** (fireworks).'),
 gap('Children wish their grandparents Happy New Year and get ____.',['lucky money','some salt','a clock','homework'],5,'Chúc Tết ông bà thì được **lì xì** (lucky money).'),
 gap('People give rice to wish for ____.',['enough food','a new house','good weather','more homework'],8,'Tặng gạo (rice) để cầu mong **đủ ăn** (enough food).'),
 # --- câu thêm để chơi lại không trùng ---
 mc('Why does the writer go to Times Square?',['To welcome the New Year.','To buy some new clothes.','To visit the grandparents.','To learn about animals.'],1,'Đến đó **để đón năm mới** (to welcome the New Year).'),
 mc('What do people in Times Square do at midnight?',['They cheer and sing.','They cook and eat.','They read and write.','They run and swim.'],3,'“Everybody **cheers and sings**”: reo hò và ca hát.'),
 mc('Where does the writer go on New Year’s Day?',['To the grandparents’ houses.','To the school library.','To the clothes shops.','To the teacher’s house.'],4,'Ngày đầu năm, bạn ấy đến **nhà ông bà**.'),
 mc('What does the writer do after visiting the grandparents?',['Goes out and has fun.','Goes home and sleeps.','Goes to school and studies.','Goes to buy rice and salt.'],6,'“Then we **go out and have a day full of fun**.”'),
 mc('Who tells the writer about Tet customs?',['The writer’s parents.','The writer’s teacher.','The writer’s friends.','The writer’s cousins.'],7,'Bạn ấy học phong tục **từ bố mẹ** (from my parents).'),
 mc('Why do people give rice at Tet?',['To wish for enough food.','To wish for good weather.','To thank their teachers.','To feed their animals.'],8,'Tặng gạo để **cầu mong đủ ăn** (to wish for enough food).'),
 mc('Which animals are lucky, according to the text?',['Dogs.','Cats.','Birds.','Fish.'],9,'“**Dogs** are lucky animals”: chó là con vật may mắn.'),
 mc('Why are cats not lucky animals?',['Their cry sounds like “poor”.','They don’t like eating rice.','They are afraid of fireworks.','They sleep all day long.'],10,'Tiếng mèo kêu “meo” nghe giống chữ **“nghèo”** (poor).'),
 tf('The writer goes to Times Square alone.',0,1,'Bạn ấy đi **cùng bố mẹ** (with my parents).'),
 tf('The fireworks have only one colour.',0,2,'Pháo hoa **nhiều màu sắc** (colourful fireworks).'),
 tf('On New Year’s Day, the family wear beautiful clothes.',1,4,'Cả nhà **ăn mặc đẹp** (dress beautifully).'),
 tf('The writer wishes the grandparents Happy New Year.',1,5,'“We **wish them Happy New Year**”: chúc ông bà năm mới vui vẻ.'),
 tf('People give rice to wish for good weather.',0,8,'Tặng gạo để cầu mong **đủ ăn** (enough food), không phải thời tiết đẹp.'),
 tf('A cat’s cry sounds like “poor” in Vietnamese.',1,10,'“Meo” nghe giống **“nghèo”**.'),
 gap('Midnight is ____ o’clock at night.',['twelve','six','nine','ten'],2,'**Midnight**: nửa đêm, 12 giờ đêm.'),
 gap('Our mother’s parents and father’s parents are our ____.',['grandparents','neighbours','teachers','cousins'],4,'Bố mẹ của bố và của mẹ là **ông bà** (grandparents).'),
 gap('Giving lucky money at Tet is one of our ____.',['customs','fireworks','animals','clocks'],7,'Lì xì ngày Tết là một **phong tục** (custom).'),
 gap('“Sun” ____ “son” when you say it.',['sounds like','lights up','looks after','goes out'],10,'Hai từ đọc giống nhau → **sounds like**: nghe giống như.'),
 gap('We played games and laughed a lot. It was a day full of ____.',['fun','salt','rice','rain'],6,'Chơi và cười thật nhiều → a day full of **fun**: một ngày đầy niềm vui.'),
 gap('“____!” we say to a friend before a test.',['Good luck','Good night','Goodbye','Welcome'],8,'Chúc bạn trước giờ kiểm tra: **Good luck** (chúc may mắn).')]
NO={'bai-56':{'welcome':['wish','cheers'],'strikes midnight':[],'fireworks':['lucky money'],'light up':['cheers'],'cheers':['welcome','light up','wish'],'dress beautifully':[],'grandparents':[],'wish':['welcome','cheers'],
 'lucky money':['good luck','fireworks','enough food','full of fun'],'full of fun':['good luck'],'customs':['lucky animals','fireworks','lucky money','grandparents'],'enough food':['good luck','lucky money'],'buy salt':[],'good luck':['lucky money','enough food','full of fun'],'lucky animals':['customs','grandparents'],'sounds like':[]}}
SAY=[('leo','t1','Happy New Year! I’m Leo, the Tet traveller.','Chúc mừng năm mới! Anh là Leo, mèo du xuân đây.'),
 ('leo','t2','Choose a friend, and let’s welcome the New Year!','Hãy chọn một người bạn, rồi cùng đón năm mới nhé!'),
 ('mina','hm','Hi, I’m Mina! Let’s watch the fireworks!','Chào bạn, mình là Mina! Đi xem pháo hoa thôi!'),
 ('ben','hb','Hi, I’m Ben! Let’s watch the fireworks!','Chào bạn, mình là Ben! Đi xem pháo hoa thôi!'),
 ('leo','q0','What happens at midnight?','Điều gì xảy ra lúc nửa đêm?'),
 ('leo','w0','Oh no! Nobody sleeps on New Year’s Eve. Try again!','Ôi không! Đêm giao thừa có ai ngủ đâu. Thử lại nhé!'),
 ('leo','a0','That’s right! Look at the beautiful fireworks!','Đúng rồi! Nhìn pháo hoa đẹp chưa kìa!'),
 ('leo','q1','What do the grandparents give the children?','Ông bà tặng gì cho các cháu?'),
 ('leo','w1','Oh no! Salt is for good luck, not for this. Try again!','Ôi không! Muối là để cầu may mắn, không phải quà này. Thử lại nhé!'),
 ('leo','a1','Yes! Lucky money for everyone!','Đúng rồi! Ai cũng được lì xì!'),
 ('leo','q2','Why are cats not lucky animals?','Vì sao mèo không phải là con vật may mắn?'),
 ('leo','w2','Oh no! The text says nothing about that. Try again!','Ôi không! Bài đọc đâu có nói vậy. Thử lại nhé!'),
 ('leo','a2','Correct! But I am a very lucky cat. Happy New Year!','Chính xác! Nhưng anh là một chú mèo rất may mắn đấy. Chúc mừng năm mới!')]
SC=[dict(vi='CẢNH 1 · ĐÊM GIAO THỪA',head='New Year’s Eve in Times Square',lines=[1,2,3],opts=[('COLOURFUL FIREWORKS LIGHT UP THE SKY','Pháo hoa rực rỡ thắp sáng bầu trời',1),('EVERYBODY GOES TO SLEEP','Mọi người đi ngủ',0)]),
 dict(vi='CẢNH 2 · MÙNG 1 TẾT',head='At our grandparents’ houses',lines=[4,5,6],opts=[('LUCKY MONEY','Tiền lì xì',1),('SALT','Muối',0)]),
 dict(vi='CẢNH 3 · PHONG TỤC TẾT',head='Tet customs',lines=[7,8,9,10],opts=[('A CAT’S CRY SOUNDS LIKE “POOR”','Tiếng mèo kêu nghe giống chữ “nghèo”',1),('CATS DON’T LIKE RICE','Mèo không thích cơm',0)])]
import re
assert len(Q)==30 and [sum(q['type']==t for q in Q[:10]) for t in('mc','tf','gap')]==[4,3,3] and [sum(q['type']==t for q in Q) for t in('mc','tf','gap')]==[12,9,9]
for q in Q: assert 'options' not in q or len(set(q['options']))==4
assert len(S)==len(SVI); _v=[w for w,_,_ in V]; assert set(NO['bai-56'])==set(_v)
for _w,_n in NO['bai-56'].items(): assert set(_n)<=set(_v)-{_w} and len(_v)-1-len(_n)>=3
for w in _v: assert any(re.search(r'\b'+re.escape(w)+r'\b',s,re.I) for s in S),w
