# Bài 49, lớp 7, Unit 8: bài đọc viết mới hoàn toàn theo chủ đề Unit (không chép, không viết lại bài trong SGK/SBT Global Success 7).
# Cùng khuôn với tools/unit9/bai-47/data.py. Khối 7 dùng CLASSES = ['7/1', '7/3', '7/7', '7'].
def tf(q,a,ev,x): return dict(type='tf',q=q,answer='True' if a else 'False',ev=ev,explain=('Đúng. ' if a else 'Sai. ')+x)
def gap(q,o,ev,x): return dict(type='gap',q=q,options=o,answer=o[0],ev=ev,explain=x)
def mc(q,o,ev,x): return dict(type='mc',q=q,options=o,answer=o[0],ev=ev,explain=x)
L={}
L['bai-49']=dict(dir='sandwich',page='three-minute-film',title='Our Three-Minute Film',h1='OUR THREE-MINUTE FILM',grade_unit='Unit 8: Films (Reading)',
 hook='Một chiếc điện thoại, một chú chó và một ổ bánh mì mất tích: giữ nút quay phim, tìm thủ phạm và lên nhận giải phim hài nhất!',
 role='ĐẠO DIỄN CÂU LẠC BỘ PHIM',emoji='🎬',voice='am_puck',
 S=['Our Three-Minute Film',
 'Last month, our film club made a short film for the school film festival.',
 'It is called “The Missing Sandwich”, and it is only three minutes long.',
 'It is a comedy about a boy who cannot find his lunch.',
 'He thinks that his best friend ate it, so he becomes a detective for a day.',
 'Although we had only one phone and no money, we had a lot of ideas.',
 'Phuc wrote the story, and I was the director.',
 'Khoa acted as the boy, and his dog, Bong, played the thief.',
 'The first day was tiring because we had to film one scene twelve times.',
 'Khoa laughed every time he looked at the dog!',
 'However, nobody was angry, and we all had fun.',
 'On Friday evening, more than a hundred people watched our film in the school hall.',
 'At the end, the boy finds his sandwich under the dog’s bed.',
 'The audience laughed loudly and clapped for a long time.',
 'We didn’t win first prize, but we won the prize for the funniest film.',
 'Our next film will be a horror film, although I am frightened of the dark!'],
 P=[[1,2,3,4],[5,6,7],[8,9,10],[11,12,13,14],[15]],
 V=[('film festival','n.','liên hoan phim'),('comedy','n.','phim hài'),('detective','n.','thám tử'),('director','n.','đạo diễn'),('acted','V-ed (act)','đã diễn, đóng vai'),
  ('thief','n.','tên trộm'),('scene','n.','cảnh phim'),('audience','n.','khán giả'),('clapped','V-ed (clap)','đã vỗ tay'),('horror film','n.','phim kinh dị')],
 Q=[tf('The film is only three minutes long.',1,2,'Phim chỉ dài **ba phút** (three minutes long).'),
  tf('The film club had a lot of money.',0,5,'Câu lạc bộ **không có tiền** và chỉ có một chiếc điện thoại.'),
  gap('“The Missing Sandwich” is a ____.',['comedy','horror film','cartoon','documentary'],3,'Đây là **phim hài** (a comedy).'),
  gap('They had to film one scene ____ times.',['twelve','two','three','twenty'],8,'Một cảnh phải quay **mười hai lần**.'),
  mc('Why did they have to film the scene so many times?',['Khoa laughed when he looked at the dog.','The phone was broken.','The dog ran away.','The director was angry.'],[8,9],'Cứ nhìn chú chó là **Khoa lại bật cười** nên phải quay lại.'),
  mc('Where does the boy find his sandwich?',['Under the dog’s bed','In his school bag','In his friend’s house','In the school hall'],12,'Cuối phim, cậu bé tìm thấy ổ bánh **dưới giường của chú chó**.'),
  tf('Phuc was the director of the film.',0,6,'Phúc **viết truyện phim**, còn người kể chuyện mới là đạo diễn.'),
  tf('More than a hundred people watched the film.',1,11,'Có **hơn một trăm** người xem phim ở hội trường.'),
  tf('The film won first prize.',0,14,'Phim không được giải nhất mà được **giải phim hài hước nhất**.'),
  tf('Their next film will be a horror film.',1,15,'Phim tiếp theo sẽ là **phim kinh dị** (a horror film).'),
  gap('____ we had no money, we had a lot of ideas.',['Although','Because','However','So'],5,'Hai ý trái ngược trong cùng một câu: dùng **although** (mặc dù).'),
  gap('The first day was tiring. ____, nobody was angry.',['However','Although','Because','So'],10,'Nối hai câu trái ngược, có dấu phẩy phía sau: dùng **however** (tuy nhiên).'),
  gap('The dog played the ____ in the film.',['thief','detective','director','teacher'],7,'Chú chó Bông vào vai **tên trộm** (the thief).'),
  gap('The ____ laughed loudly and clapped for a long time.',['audience','scene','comedy','sandwich'],13,'**Khán giả** (audience) cười lớn và vỗ tay rất lâu.'),
  mc('Who does the boy think ate his lunch?',['His best friend','His teacher','His mother','The director'],4,'Cậu nghi **bạn thân nhất** (his best friend) đã ăn mất.'),
  mc('What did the club use to make the film?',['A phone','A big camera','A computer','A robot'],5,'Cả nhóm chỉ có **một chiếc điện thoại**.'),
  mc('When did people watch the film?',['On Friday evening','On Monday morning','On Saturday afternoon','On Sunday evening'],11,'Buổi chiếu diễn ra vào **tối thứ Sáu**.'),
  mc('How did the audience feel about the film?',['They enjoyed it a lot.','They were bored.','They were frightened.','They were angry.'],13,'Khán giả cười lớn và vỗ tay thật lâu, tức là **rất thích**.')],
 subs=dict(
  t1=('The director','v1','Last month, our film club made a short film for the school [film festival].','Tháng trước, câu lạc bộ phim của mình làm một phim ngắn cho [liên hoan phim] của trường.'),
  go=('The director','n0','Lights, phone, [action]!','Đèn, điện thoại, [diễn]!'),
  q1=('Khoa','n1','My sandwich is missing! What should a [detective] do?','Ổ bánh mì của mình mất rồi! [Thám tử] nên làm gì?'),
  w1=('Gợi ý','w1','Don’t sleep now! Look for something on the [floor].','Đừng ngủ lúc này! Tìm xem có gì trên [sàn nhà] không.'),
  a1=('The director','v2','He thinks that his best friend ate it, so he becomes a [detective] for a day.','Cậu nghĩ bạn thân đã ăn mất, nên làm [thám tử] một ngày.'),
  q2=('The director','n2','Quiet, please! Hold the button to [film the scene]!','Trật tự nào! Nhấn giữ nút để [quay cảnh phim]!'),
  a3=('The director','v3','The first day was tiring because we had to film one [scene] twelve times.','Ngày đầu rất mệt vì phải quay một [cảnh] tới mười hai lần.'),
  q3=('The director','n3','It is Friday evening. Open the [three tickets]!','Tối thứ Sáu rồi. Mở [ba tấm vé] nào!'),
  u0=('1. The actors','v4','Khoa [acted] as the boy, and his dog, Bong, played the thief.','Khoa [đóng vai] cậu bé, còn chú chó Bông vào vai tên trộm.'),
  u1=('2. The ending','v5','At the end, the boy finds his sandwich under the dog’s bed.','Cuối phim, cậu bé tìm thấy ổ bánh mì dưới giường của chú chó.'),
  u2=('3. The audience','v6','The [audience] laughed loudly and clapped for a long time.','[Khán giả] cười lớn và vỗ tay rất lâu.'),
  fin=('The director','v7','We didn’t win first prize, but we won the prize for the funniest film.','Phim không được giải nhất, nhưng được giải phim hài hước nhất.')),
 cfg=dict(sub='🎬 One phone · 🐶 One dog · 🥪 One sandwich',start='START FILMING 🎬',startS='jingle',ask='🔎 What should the detective do?',
  opts=[('FOLLOW THE BREADCRUMBS',1),('GO TO SLEEP',0)],okTag='✅ The breadcrumbs lead to the dog!',holdL='HOLD TO FILM THE SCENE 📱',holdS='pop',endS='shutter',
  stops=[(0,'Take 1'),(.5,'Take 6'),(1,'Take 12')],doneTag='🎬 Cut! Well done!',meter='📱 FILMING',toSpots='GO TO THE FILM FESTIVAL ▶',
  spots=[('1. THE ACTORS','🎭','🎭 Khoa = the boy · Bong = the thief','u0'),('2. THE ENDING','🥪','🥪 Under the dog’s bed','u1'),('3. THE AUDIENCE','👏','👏 100+ people laughed and clapped','u2')],
  card='🎬 OUR THREE-MINUTE FILM',items=[('🎬','The Missing Sandwich','phim hài ngắn ba phút'),('📱','One phone, no money','nhưng có rất nhiều ý tưởng'),('🐶','Twelve takes','Khoa cứ nhìn chú chó là cười'),('🏆','The funniest film','giải phim hài hước nhất')]))
# Dạng "Điền từ vào câu": các từ KHÔNG được làm đáp án nhiễu vì điền vào câu vẫn nghe hợp lý
NO={
'bai-49':{'film festival':['audience'],'comedy':['horror film','scene'],'detective':['thief','director'],'director':['detective','thief'],'acted':[],'thief':['detective','director'],'scene':['comedy','horror film'],'audience':['director','detective','thief'],'clapped':['acted'],'horror film':['comedy']},
}
for _k,_x in L.items():
    _v=[w for w,_,_ in _x['V']]; assert set(NO[_k])==set(_v),_k
    for _w,_n in NO[_k].items(): assert set(_n)<=set(_v)-{_w} and len(_v)-1-len(_n)>=3,(_k,_w)
