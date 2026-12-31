# Bài 59 "Pham Tuyen – A Great Musician of Vietnamese Childhood", tưởng nhớ nhạc sĩ Phạm Tuyên (mất sáng 31/12/2026). Bài đọc do thầy Phong đưa, GIỮ NGUYÊN VĂN từng câu.
# Không vẽ chân dung nhạc sĩ, không chép lời hay giai điệu bài hát của ông.
def _p(d,part): return {**d,'part':part} if part else d
def tf(q,a,ev,x,part=None): return _p(dict(type='tf',q=q,answer='True' if a else 'False',ev=ev,explain=('Đúng. ' if a else 'Sai. ')+x),part)
def voc(q,o,ev,x,part=None): return _p(dict(type='cloze',q=q,options=o,answer=o[0],ev=ev,explain=x),part)   # B điền từ, C ngữ pháp
def mc(q,o,ev,x,part=None): return _p(dict(type='mc',q=q,options=o,answer=o[0],ev=ev,explain=x),part)
S=['Pham Tuyen – A Great Musician of Vietnamese Childhood',
 'Pham Tuyen was one of the most famous musicians in Viet Nam.',
 'He was born on January 12, 1930, in Ha Noi.',
 'His family came from Hai Duong Province.',
 'When he was a child, he loved music and learned music theory at school.',
 'During his long career, Pham Tuyen wrote about 700 songs of different styles, including revolutionary songs and children’s songs.',
 'Because he composed around 200 songs for kids, many people warmly call him the ‘musician of childhood.’',
 'His most popular children’s songs are Chiec Den Ong Sao (The Star-Shaped Lantern), Chu Voi Con O Ban Don (The Little Elephant in Ban Don), and Co Va Me.',
 'Vietnamese children still sing Chiec Den Ong Sao every Mid-Autumn Festival.',
 'One of his most famous historical songs is Nhu Co Bac Trong Ngay Dai Thang (As If Uncle Ho Were Present on the Joyous Day of Great Victory).',
 'He wrote it in 1975, and it quickly became a symbol of joy and peace for the whole country.',
 'In 2012, he received the prestigious Ho Chi Minh Prize for Literature and Arts.',
 'Although Pham Tuyen passed away on December 31, 2026, his wonderful melodies will live forever in the hearts of Vietnamese people.']
SVI=['Phạm Tuyên – Người nhạc sĩ lớn của tuổi thơ Việt Nam',
 'Phạm Tuyên là một trong những nhạc sĩ nổi tiếng nhất Việt Nam.',
 'Ông sinh ngày 12 tháng 1 năm 1930 tại Hà Nội.',
 'Gia đình ông quê ở tỉnh Hải Dương.',
 'Khi còn nhỏ, ông yêu âm nhạc và được học nhạc lý ở trường.',
 'Trong sự nghiệp dài của mình, Phạm Tuyên đã viết khoảng 700 ca khúc với nhiều phong cách, trong đó có ca khúc cách mạng và ca khúc thiếu nhi.',
 'Vì ông sáng tác khoảng 200 ca khúc cho thiếu nhi, nhiều người trìu mến gọi ông là “nhạc sĩ của tuổi thơ”.',
 'Những ca khúc thiếu nhi được yêu thích nhất của ông là Chiếc đèn ông sao, Chú voi con ở Bản Đôn và Cô và mẹ.',
 'Thiếu nhi Việt Nam vẫn hát Chiếc đèn ông sao mỗi dịp Tết Trung thu.',
 'Một trong những ca khúc lịch sử nổi tiếng nhất của ông là Như có Bác trong ngày đại thắng.',
 'Ông viết bài hát này năm 1975, và bài hát nhanh chóng trở thành biểu tượng của niềm vui và hòa bình trên cả nước.',
 'Năm 2012, ông được trao Giải thưởng Hồ Chí Minh danh giá về văn học, nghệ thuật.',
 'Dù Phạm Tuyên đã qua đời ngày 31 tháng 12 năm 2026, những giai điệu tuyệt vời của ông sẽ sống mãi trong trái tim người Việt Nam.']
# chữ cho giọng đọc (chữ trên màn hình giữ nguyên)
DOC={2:'He was born on January twelfth, nineteen thirty, in Ha Noi.',5:'During his long career, Pham Tuyen wrote about seven hundred songs of different styles, including revolutionary songs and children’s songs.',
 6:'Because he composed around two hundred songs for kids, many people warmly call him the musician of childhood.',7:'His most popular children’s songs are Chiec Den Ong Sao, the star-shaped lantern, Chu Voi Con O Ban Don, the little elephant in Ban Don, and Co Va Me.',
 9:'One of his most famous historical songs is Nhu Co Bac Trong Ngay Dai Thang, as if Uncle Ho were present on the joyous day of great victory.',10:'He wrote it in nineteen seventy-five, and it quickly became a symbol of joy and peace for the whole country.',
 11:'In twenty twelve, he received the prestigious Ho Chi Minh Prize for Literature and Arts.',12:'Although Pham Tuyen passed away on December thirty-first, twenty twenty-six, his wonderful melodies will live forever in the hearts of Vietnamese people.'}
V=[('musicians','n. (số nhiều của musician)','nhạc sĩ'),('music theory','n. phr.','nhạc lý'),('career','n.','sự nghiệp'),('revolutionary songs','n. phr.','ca khúc cách mạng'),('children’s songs','n. phr.','ca khúc thiếu nhi'),
 ('composed','v. (quá khứ của compose)','đã sáng tác'),('musician of childhood','n. phr.','nhạc sĩ của tuổi thơ'),('star-shaped lantern','n. phr.','đèn ông sao'),('Mid-Autumn Festival','n. phr.','Tết Trung thu'),
 ('historical songs','n. phr.','ca khúc lịch sử'),('symbol of joy and peace','n. phr.','biểu tượng của niềm vui và hòa bình'),('prestigious','adj.','danh giá, uy tín'),('passed away','phr. v. (quá khứ của pass away)','đã qua đời (cách nói trang trọng)'),('melodies','n. (số nhiều của melody)','giai điệu')]
BANK=['musician','composed','festival','prize']   # ngân hàng từ Phần B
b=lambda w:[w]+[x for x in BANK if x!=w]
Q=[mc('When was musician Pham Tuyen born?',['On January 12, 1930.','On January 12, 1975.','On December 31, 1930.','On December 30, 1912.'],2,'Ông sinh **on January 12, 1930**.','A'),
 mc('About how many songs did Pham Tuyen write in total?',['About 700 songs.','About 200 songs.','About 500 songs.','About 70 songs.'],5,'Ông viết **about 700 songs**. 200 là số ca khúc cho thiếu nhi.','A'),
 mc('Why do many people call him the “musician of childhood”?',['Because he wrote around 200 songs for children.','Because he became famous when he was a child.','Because he taught music theory to children.','Because he only wrote songs for children.'],6,'Vì ông sáng tác **khoảng 200 ca khúc cho thiếu nhi**.','A'),
 mc('When do Vietnamese children usually sing Chiec Den Ong Sao?',['Every Mid-Autumn Festival.','Every Lunar New Year.','Every summer holiday.','Every Teachers’ Day.'],8,'Các em hát bài này **every Mid-Autumn Festival**.','A'),
 tf('Pham Tuyen’s family originally came from Hai Duong Province.',1,3,'“His family **came from Hai Duong Province**.”','A'),
 tf('He wrote Nhu Co Bac Trong Ngay Dai Thang in 2012.',0,10,'Ông viết bài này **năm 1975**. Năm 2012 là năm ông nhận Giải thưởng Hồ Chí Minh.','A'),
 tf('People still remember and love his melodies even after he passed away.',1,12,'Giai điệu của ông **will live forever in the hearts of Vietnamese people**.','A'),
 voc('Pham Tuyen was a famous Vietnamese ____.',b('musician'),1,'Sau **a famous Vietnamese** cần danh từ chỉ người: **musician** (nhạc sĩ).','B'),
 voc('He ____ around 200 songs for children.',b('composed'),6,'Sau chủ ngữ **He** cần động từ: **composed** (đã sáng tác).','B'),
 voc('Children carry star-shaped lanterns at this autumn ____.',b('festival'),8,'**festival**: lễ hội. Tết Trung thu là Mid-Autumn Festival.','B'),
 voc('In 2012, he received an important ____ for his music.',b('prize'),11,'**receive a prize**: nhận giải thưởng.','B'),
 voc('Pham Tuyen ____ (write) Nhu Co Bac Trong Ngay Dai Thang in 1975.',['wrote','has written','writes','have written'],10,'Có mốc thời gian đã qua **in 1975** → Past Simple: **wrote**.','C'),
 voc('He ____ (receive) the Ho Chi Minh Prize in 2012.',['received','has received','receives','have received'],11,'Có mốc thời gian đã qua **in 2012** → Past Simple: **received**.','C'),
 voc('Vietnamese children ____ (sing) Chiec Den Ong Sao for many generations.',['have sung','has sung','have sang','sing'],8,'**for many generations**, đến nay vẫn còn hát → Present Perfect: **have sung** (children là số nhiều).','C'),
 voc('His songs ____ (become) a special part of our childhood since we were small.',['have become','has become','became','become'],12,'Có **since** → Present Perfect: **have become** (songs là số nhiều).','C'),
 # --- câu thêm để chơi lại không trùng ---
 mc('Where was Pham Tuyen born?',['In Ha Noi.','In Hai Duong.','In Ban Don.','In Hue.'],2,'Ông sinh **in Ha Noi**. Hải Dương là quê của gia đình ông.'),
 mc('What did he learn at school when he was a child?',['Music theory.','Folk dancing.','Oil painting.','Film making.'],4,'Ông được học **music theory** (nhạc lý) ở trường.'),
 mc('Which song is about a little elephant?',['Chu Voi Con O Ban Don.','Chiec Den Ong Sao.','Co Va Me.','Nhu Co Bac Trong Ngay Dai Thang.'],7,'**Chu Voi Con O Ban Don** = The Little Elephant in Ban Don.'),
 mc('Which prize did he receive in 2012?',['The Ho Chi Minh Prize.','The Nobel Peace Prize.','The Young Singer Prize.','The Best Teacher Prize.'],11,'Ông nhận **the Ho Chi Minh Prize** for Literature and Arts.'),
 mc('What did his famous song of 1975 become?',['A symbol of joy and peace.','A symbol of the full moon.','A song for school exams.','A song for little elephants.'],10,'Bài hát trở thành **a symbol of joy and peace**.'),
 mc('What is the text mainly about?',['The life and songs of a musician.','The history of a mountain village.','How to make a star-shaped lantern.','A music school for young singers.'],[1,5,12],'Cả bài kể về **cuộc đời và ca khúc của một nhạc sĩ**.'),
 tf('Pham Tuyen only wrote songs for children.',0,5,'Ông viết nhiều phong cách, có cả **revolutionary songs**.'),
 tf('He loved music when he was a child.',1,4,'“When he was a child, he **loved music**.”'),
 tf('Co Va Me is one of his popular children’s songs.',1,7,'**Co Va Me** nằm trong ba ca khúc thiếu nhi được yêu thích nhất.'),
 tf('Vietnamese children do not sing Chiec Den Ong Sao any more.',0,8,'Các em **still sing** (vẫn hát) bài này mỗi dịp Trung thu.'),
 tf('He wrote around 200 songs for children.',1,6,'Ông sáng tác **around 200 songs for kids**.'),
 voc('What does “passed away” mean?',['died','moved house','went on holiday','stopped working'],12,'**passed away** là cách nói nhẹ nhàng, trang trọng của **died**.'),
 voc('Her ____ as a singer lasted for forty years.',['career','lantern','festival','melody'],5,'**career**: sự nghiệp.'),
 voc('This song has a beautiful ____. Everyone can hum it.',['melody','career','childhood','theory'],12,'**melody**: giai điệu (số nhiều: melodies).'),
 voc('He ____ (love) music when he was a child.',['loved','has loved','loves','have loved'],4,'**when he was a child** là lúc đã qua → Past Simple: **loved**.')]
_song=['revolutionary songs','children’s songs','historical songs','melodies']
_x=lambda w,*m:[a for a in _song if a!=w]+list(m)
NO={'bai-59':{'musicians':_song,'music theory':_song,'career':['musician of childhood'],'revolutionary songs':_x('revolutionary songs','music theory','musicians'),'children’s songs':_x('children’s songs','music theory','musicians'),'composed':['passed away'],
 'musician of childhood':['symbol of joy and peace','star-shaped lantern'],'star-shaped lantern':['musician of childhood','symbol of joy and peace'],'Mid-Autumn Festival':[],'historical songs':_x('historical songs','musicians'),
 'symbol of joy and peace':['musician of childhood','star-shaped lantern'],'prestigious':[],'passed away':['composed'],'melodies':_x('melodies','musicians','music theory')}}
SAY=[('host','t1','Good evening, everyone. Welcome to our music stage.','Xin chào các em. Chào mừng các em đến với sân khấu âm nhạc.'),
 ('host','t2','Tonight, we remember a great musician, Pham Tuyen.','Tối nay, chúng ta cùng tưởng nhớ một nhạc sĩ lớn, nhạc sĩ Phạm Tuyên.'),
 ('mina','hh','We love his songs. Let’s listen to his story.','Tụi em rất yêu những bài hát của ông. Mình cùng nghe câu chuyện nhé.'),
 ('host','q0','About how many songs did he write?','Ông đã viết khoảng bao nhiêu ca khúc?'),
 ('host','w0','Not quite. Two hundred is the number of his songs for kids. Try again.','Chưa đúng rồi. 200 là số ca khúc ông viết cho thiếu nhi. Em thử lại nhé.'),
 ('host','a0','That’s right! About seven hundred songs. Now, let’s follow the lanterns.','Đúng rồi! Khoảng 700 ca khúc. Giờ mình đi theo ánh đèn lồng nhé.'),
 ('host','q1','Which song do children sing at the Mid-Autumn Festival?','Thiếu nhi thường hát bài nào vào Tết Trung thu?'),
 ('mina','w1','That is a lovely song too, but look at the star lanterns. Try again!','Bài đó cũng rất hay, nhưng bạn nhìn những chiếc đèn ông sao kìa. Thử lại nhé!'),
 ('mina','a1','Yes! Chiec Den Ong Sao! Now, let’s go back to the stage.','Đúng rồi! Chiếc đèn ông sao! Mình trở lại sân khấu nhé.'),
 ('host','q2','When did he receive the Ho Chi Minh Prize?','Ông nhận Giải thưởng Hồ Chí Minh vào năm nào?'),
 ('host','w2','Not quite. In that year, he wrote a famous song. Try again.','Chưa đúng. Năm đó ông viết một ca khúc nổi tiếng. Em thử lại nhé.'),
 ('host','a2','That’s right. His melodies will live forever. Thank you, Mr. Pham Tuyen.','Đúng rồi. Những giai điệu của ông sẽ sống mãi. Cảm ơn nhạc sĩ Phạm Tuyên.')]
SC=[dict(vi='CẢNH 1 · TUỔI THƠ VÀ SỰ NGHIỆP',head='Childhood and career',lines=[1,2,3,4,5],opts=[('ABOUT 700 SONGS','Khoảng 700 ca khúc',1),('ABOUT 200 SONGS','Khoảng 200 ca khúc',0)]),
 dict(vi='CẢNH 2 · NHẠC SĨ CỦA TUỔI THƠ',head='The musician of childhood',lines=[6,7,8],opts=[('CHIEC DEN ONG SAO','Chiếc đèn ông sao',1),('CO VA ME','Cô và mẹ',0)]),
 dict(vi='CẢNH 3 · LÒNG TRI ÂN',head='His music lives on',lines=[9,10,11,12],opts=[('2012','Năm 2012',1),('1975','Năm 1975',0)])]
import re
assert len(Q)==30 and [sum(q['type']==t for q in Q[:10]) for t in('mc','tf','cloze')]==[4,3,3] and [sum(q.get('part')==t for q in Q) for t in 'ABC']==[7,4,4]
for q in Q: assert 'options' not in q or len(set(q['options']))==4
assert len(S)==len(SVI); _v=[w for w,_,_ in V]; assert set(NO['bai-59'])==set(_v)
for _w,_no in NO['bai-59'].items(): assert set(_no)<=set(_v)-{_w} and len(_v)-1-len(_no)>=3,_w
for w in _v: assert any(re.search(r'\b'+re.escape(w)+r'\b',s,re.I) for s in S),w
