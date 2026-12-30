# Bài 54, LỚP 6, Unit 6: Our Tet holiday (thầy xếp lớp 30/12). Bài đọc "Tet in a fishing village" do thầy Phong đưa (30/12/2026), GIỮ NGUYÊN VĂN từng câu.
def tf(q,a,ev,x): return dict(type='tf',q=q,answer='True' if a else 'False',ev=ev,explain=('Đúng. ' if a else 'Sai. ')+x)
def gap(q,o,ev,x): return dict(type='gap',q=q,options=o,answer=o[0],ev=ev,explain=x)
def mc(q,o,ev,x): return dict(type='mc',q=q,options=o,answer=o[0],ev=ev,explain=x)
S=['Tet in a Fishing Village',
 'I come from a fishing village in central Viet Nam.',
 'For me, Tet is the most longed-for festival of the year.',
 'During Tet, most people in my village spend time visiting their relatives and neighbours.',
 'They greet each other and exchange New Year’s wishes.',
 'The most popular wish is “May you have smooth and safe sailings and plentiful catches.”',
 'Spring festivals and other activities begin on the fourth day of the Lunar New Year.',
 'The villagers are very excited about watching and taking part in these celebrations.',
 'Wrestling and boat races are the biggest attractions.',
 'Everybody gets up early to attend the events.',
 'People laugh and cheer on the participants.',
 'I love all the spring celebrations and the warm and joyful atmosphere they create.',
 'Through them, I also learn about our customs and traditions.']
SVI=['Tết ở làng chài',
 'Mình đến từ một làng chài ở miền Trung Việt Nam.',
 'Với mình, Tết là lễ hội được mong chờ nhất trong năm.',
 'Trong dịp Tết, hầu hết mọi người trong làng dành thời gian đi thăm họ hàng và hàng xóm.',
 'Mọi người chào hỏi và chúc Tết lẫn nhau.',
 'Lời chúc phổ biến nhất là “Chúc bạn ra khơi thuận buồm xuôi gió, bình an và đánh bắt được thật nhiều cá.”',
 'Các lễ hội mùa xuân và những hoạt động khác bắt đầu vào mùng Bốn Tết.',
 'Dân làng rất háo hức được xem và tham gia các hoạt động mừng xuân này.',
 'Đấu vật và đua thuyền là hai hoạt động thu hút nhất.',
 'Ai cũng dậy sớm để đến dự hội.',
 'Mọi người cười vang và cổ vũ những người tham gia.',
 'Mình yêu tất cả các lễ hội mùa xuân và không khí ấm áp, vui tươi mà lễ hội mang lại.',
 'Nhờ đó, mình còn biết thêm về phong tục và truyền thống của dân tộc.']
DOC={}   # chữ dùng để đọc (khi khác chữ hiện)
V=[('longed-for','adj.','được mong chờ, mong đợi'),('relatives','n. (relative)','họ hàng, bà con'),('neighbours','n. (neighbour)','hàng xóm'),('exchange','v.','trao cho nhau, trao đổi'),
 ('smooth and safe sailings','n. phr.','những chuyến ra khơi thuận lợi, bình an'),('plentiful catches','n. phr.','những mẻ cá đầy ắp'),
 ('Lunar New Year','n. phr.','Tết Nguyên đán, năm mới âm lịch'),('celebrations','n. (celebration)','hoạt động ăn mừng, lễ mừng'),('taking part in','phr. v. (take part in)','tham gia'),('wrestling','n.','môn đấu vật'),('boat races','n. phr. (boat race)','cuộc đua thuyền'),('attractions','n. (attraction)','điều thu hút, hấp dẫn mọi người'),
 ('attend','v.','đến dự, tham dự'),('cheer on','phr. v.','reo hò cổ vũ'),('participants','n. (participant)','người tham gia'),('joyful atmosphere','n. phr.','không khí vui tươi'),('customs and traditions','n. phr.','phong tục và truyền thống')]
# 10 câu đầu theo đề: 4 trắc nghiệm + 3 True/False + 3 từ vựng. Mỗi lượt chơi rút 10 câu theo tỉ lệ này từ 30 câu.
Q=[mc('Where does the writer come from?',['A fishing village.','A mountain village.','A big coastal city.','A small farming town.'],1,'Bạn ấy đến từ **một làng chài** (a fishing village) ở miền Trung.'),
 mc('What is the most popular wish in the village?',['Safe sailings and many fish.','Good marks and long holidays.','A new house and a new boat.','A big family and good weather.'],5,'“**Smooth and safe sailings and plentiful catches**”: ra khơi bình an, đánh bắt được nhiều cá.'),
 mc('When do the spring festivals begin?',['On the fourth day.','On the first day.','On the third day.','On the tenth day.'],6,'Lễ hội mùa xuân bắt đầu vào **mùng Bốn Tết** (the fourth day).'),
 mc('What are the biggest attractions?',['Wrestling and boat races.','Singing and folk dances.','Fishing and swimming.','Running and football games.'],8,'Thu hút nhất là **đấu vật và đua thuyền** (wrestling and boat races).'),
 tf('The writer longs for Tet more than any other festival.',1,2,'Với bạn ấy, Tết là lễ hội **được mong chờ nhất** (the most longed-for).'),
 tf('The villagers are not interested in the spring celebrations.',0,7,'Dân làng **rất háo hức** (very excited) xem và tham gia.'),
 tf('People get up late on the days of the events.',0,9,'Ai cũng **dậy sớm** (gets up early) để đến dự.'),
 gap('Tet is the most ____ festival: everyone waits for it all year.',['longed-for','frightening','boring','forgotten'],2,'Cả năm ai cũng chờ (waits for it all year) → **longed-for**: được mong chờ.'),
 gap('People laugh and ____ the participants in the boat race.',['cheer on','give up','look after','turn off'],10,'**Cheer on**: reo hò cổ vũ người thi đấu.'),
 gap('Fishermen hope for ____, so they can bring home lots of fish.',['plentiful catches','folk dances','school holidays','heavy storms'],5,'Mang về nhiều cá (lots of fish) → **plentiful catches**: mẻ cá đầy ắp.'),
 # --- câu thêm để chơi lại không trùng ---
 mc('Which part of Viet Nam is the village in?',['The centre.','The north.','The south.','The Mekong Delta.'],1,'“In **central** Viet Nam”: ở **miền Trung**.'),
 mc('What do most villagers do during Tet?',['Visit relatives and neighbours.','Travel to other countries.','Go fishing with their friends.','Clean and repair their boats.'],3,'Mọi người đi **thăm họ hàng và hàng xóm**.'),
 mc('Why does everybody get up early?',['To attend the events.','To catch more fish.','To cook breakfast.','To clean the beach.'],9,'Dậy sớm **để đến dự hội** (to attend the events).'),
 mc('What do people do when they watch the events?',['Laugh and cheer.','Sing and dance.','Cook and eat.','Sit and sleep.'],10,'Mọi người **cười vang và cổ vũ** (laugh and cheer on).'),
 mc('How does the writer describe the atmosphere?',['Warm and joyful.','Cold and quiet.','Dark and scary.','Calm and sad.'],11,'“The **warm and joyful** atmosphere”: không khí ấm áp, vui tươi.'),
 mc('What does the writer learn about from the celebrations?',['Customs and traditions.','Fishing and sailing.','Cooking and sewing.','Songs and dances.'],12,'Bạn ấy biết thêm về **phong tục và truyền thống**.'),
 mc('Who would like the wish “smooth and safe sailings” most?',['Fishermen.','Farmers.','Teachers.','Drivers.'],5,'Ra khơi (sailings) bình an là lời chúc hợp nhất với **ngư dân** (fishermen).'),
 mc('What is the text mainly about?',['Tet in the writer’s village.','How to win a boat race.','A fishing trip to the sea.','A visit to a big city.'],0,'Cả bài kể về **Tết ở làng** của bạn ấy.'),
 tf('The writer comes from a big city in central Viet Nam.',0,1,'Bạn ấy đến từ **một làng chài** (a fishing village), không phải thành phố lớn.'),
 tf('People in the village exchange New Year’s wishes.',1,4,'Mọi người **chúc Tết lẫn nhau** (exchange New Year’s wishes).'),
 tf('During Tet, most villagers stay at home all the time.',0,3,'Họ **đi thăm** họ hàng và hàng xóm (visiting their relatives and neighbours).'),
 tf('Spring festivals begin on the first day of the Lunar New Year.',0,6,'Lễ hội bắt đầu vào **mùng Bốn** (the fourth day).'),
 tf('The villagers watch and also take part in the celebrations.',1,7,'Họ **vừa xem vừa tham gia** (watching and taking part in).'),
 tf('The writer learns about customs and traditions through the celebrations.',1,12,'“**Through them**, I also learn about our customs and traditions.”'),
 gap('Our aunts, uncles and cousins are our ____.',['relatives','neighbours','teachers','participants'],3,'Cô, chú, anh chị em họ là **họ hàng** (relatives).'),
 gap('The people who live next door are our ____.',['neighbours','relatives','fishermen','participants'],3,'Người sống sát bên nhà (next door) là **hàng xóm** (neighbours).'),
 gap('In ____, two people try to throw each other to the ground.',['wrestling','sailing','fishing','cooking'],8,'Hai người tìm cách quật ngã nhau: **đấu vật** (wrestling).'),
 gap('In a ____, the team that rows the fastest wins.',['boat race','wrestling match','fishing trip','village party'],8,'Đội chèo (rows) nhanh nhất thắng: **đua thuyền** (boat race).'),
 gap('The people who take part in an event are its ____.',['participants','relatives','neighbours','attractions'],10,'Take part in → **participants**: người tham gia.'),
 gap('Everybody gets up early to ____ the events.',['attend','forget','cancel','miss'],9,'**Attend**: đến dự.')]
NO={'bai-54':{'longed-for':[],'relatives':['neighbours','participants'],'neighbours':['relatives','participants'],'exchange':['attend','cheer on'],'smooth and safe sailings':['plentiful catches','joyful atmosphere'],'plentiful catches':['smooth and safe sailings','joyful atmosphere'],
 'Lunar New Year':['celebrations','boat races'],'celebrations':['boat races','wrestling','attractions','customs and traditions'],'taking part in':['attend','cheer on'],'wrestling':['celebrations','boat races','participants'],'boat races':['wrestling','celebrations','participants'],'attractions':['celebrations','boat races','participants'],
 'attend':['taking part in','cheer on'],'cheer on':['attend','taking part in'],'participants':['relatives','neighbours','boat races','celebrations'],'joyful atmosphere':['customs and traditions','celebrations','boat races'],'customs and traditions':['celebrations','boat races','wrestling','relatives','neighbours','participants','attractions']}}
SAY=[('leo','t1','Happy New Year! I’m Leo, the Tet traveller.','Chúc mừng năm mới! Anh là Leo, mèo du xuân đây.'),
 ('leo','t2','Choose a friend, and let’s visit a fishing village!','Hãy chọn một người bạn, rồi cùng về thăm làng chài nhé!'),
 ('mina','hm','Hi, I’m Mina! I can’t wait for Tet!','Chào bạn, mình là Mina! Mình mong tới Tết lắm rồi!'),
 ('ben','hb','Hi, I’m Ben! I can’t wait for Tet!','Chào bạn, mình là Ben! Mình mong tới Tết lắm rồi!'),
 ('leo','q0','Which wish is the most popular in the village?','Ở làng chài, lời chúc nào phổ biến nhất?'),
 ('leo','w0','Oh no! Fishermen go out to sea. Try again!','Ôi không! Ngư dân ra khơi đánh cá mà. Thử lại nhé!'),
 ('leo','a0','That’s right! Smooth and safe sailings to you!','Đúng rồi! Chúc em thuận buồm xuôi gió!'),
 ('leo','q1','On which day do the spring festivals begin?','Lễ hội mùa xuân bắt đầu vào ngày nào?'),
 ('leo','w1','Not yet! People visit each other first. Try again!','Chưa đâu! Đầu năm mọi người còn đi thăm nhau. Thử lại nhé!'),
 ('leo','a1','Yes! The fourth day! Let the boat race begin!','Đúng! Mùng Bốn! Đua thuyền thôi nào!'),
 ('leo','q2','What do people do on the festival days?','Vào ngày hội, mọi người làm gì?'),
 ('leo','w2','Oh no! Nobody wants to miss the fun. Try again!','Ôi không! Có ai muốn bỏ lỡ cuộc vui đâu. Thử lại nhé!'),
 ('leo','a2','Perfect! What a warm and joyful Tet!','Tuyệt vời! Một cái Tết thật ấm áp và vui tươi!')]
SC=[dict(vi='CẢNH 1 · TẾT LÀNG CHÀI',head='Tet in my village',lines=[1,2,3,4,5],opts=[('SMOOTH AND SAFE SAILINGS AND PLENTIFUL CATCHES','Ra khơi bình an, cá đầy khoang',1),('HAVE A LONG WINTER HOLIDAY','Có kỳ nghỉ đông thật dài',0)]),
 dict(vi='CẢNH 2 · HỘI ĐUA THUYỀN',head='The spring festivals',lines=[6,7,8],opts=[('THE FOURTH DAY','Mùng Bốn',1),('THE FIRST DAY','Mùng Một',0)]),
 dict(vi='CẢNH 3 · KHÔNG KHÍ NGÀY HỘI',head='The joyful atmosphere',lines=[9,10,11,12],opts=[('GET UP EARLY AND CHEER ON THE PARTICIPANTS','Dậy sớm và cổ vũ người thi đấu',1),('SLEEP LATE AND STAY AT HOME','Ngủ dậy muộn và ở nhà',0)])]
import re
assert len(Q)==30 and [sum(q['type']==t for q in Q[:10]) for t in('mc','tf','gap')]==[4,3,3] and [sum(q['type']==t for q in Q) for t in('mc','tf','gap')]==[12,9,9]
for q in Q: assert 'options' not in q or len(set(q['options']))==4
assert len(S)==len(SVI); _v=[w for w,_,_ in V]; assert set(NO['bai-54'])==set(_v)
for _w,_n in NO['bai-54'].items(): assert set(_n)<=set(_v)-{_w} and len(_v)-1-len(_n)>=3
for w in _v: assert any(re.search(r'\b'+re.escape(w)+r'\b',s,re.I) for s in S),w
