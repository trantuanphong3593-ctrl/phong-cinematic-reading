# Bài 55, LỚP 6, Unit 7: Television (thầy xếp lớp 30/12). Áp phích phim hoạt hình "Will the Pig" do thầy Phong đưa (30/12/2026), GIỮ NGUYÊN VĂN từng câu.
def tf(q,a,ev,x): return dict(type='tf',q=q,answer='True' if a else 'False',ev=ev,explain=('Đúng. ' if a else 'Sai. ')+x)
def gap(q,o,ev,x): return dict(type='gap',q=q,options=o,answer=o[0],ev=ev,explain=x)
def mc(q,o,ev,x): return dict(type='mc',q=q,options=o,answer=o[0],ev=ev,explain=x)
S=['GET READY FOR WILL THE PIG',
 'one of the most exciting animated films this summer',
 'Will the Pig tells the inspiring story of a small pig named Will.',
 'He lives on a farm with many other animals.',
 'One day, Will gets a once-in-a-lifetime invitation to join a major sports competition in which only the strongest and fastest animals in the world can take part.',
 'At first, Will’s teammates laugh at him and make fun of him.',
 'They think he is too small and cannot help the team win.',
 'But Will does not give up.',
 'He tries his best to show that even a small animal can be a winner.',
 'Will the Pig will hit the big screen across the USA on 20th March.']
SVI=['Hãy sẵn sàng đón xem CHÚ HEO WILL',
 'một trong những phim hoạt hình hấp dẫn nhất mùa hè này',
 'Chú heo Will kể câu chuyện truyền cảm hứng về một chú heo nhỏ tên Will.',
 'Will sống ở một nông trại cùng nhiều con vật khác.',
 'Một ngày nọ, Will nhận được lời mời có một không hai: tham gia một giải thể thao lớn, nơi chỉ những con vật mạnh nhất và nhanh nhất thế giới mới được dự.',
 'Lúc đầu, các đồng đội cười nhạo và trêu chọc Will.',
 'Họ nghĩ Will quá nhỏ bé và không thể giúp đội chiến thắng.',
 'Nhưng Will không bỏ cuộc.',
 'Will cố gắng hết sức để chứng tỏ rằng một con vật nhỏ bé cũng có thể là người chiến thắng.',
 'Phim Chú heo Will sẽ ra rạp trên khắp nước Mỹ vào ngày 20 tháng Ba.']
DOC={0:'Get ready for: Will the Pig!',1:'One of the most exciting animated films this summer.',9:'Will the Pig will hit the big screen across the U.S.A. on the twentieth of March.'}   # chữ dùng để đọc
V=[('animated films','n. phr. (animated film)','phim hoạt hình'),('inspiring','adj.','truyền cảm hứng'),('once-in-a-lifetime','adj.','cả đời chỉ có một lần, hiếm có'),('invitation','n.','lời mời'),('competition','n.','cuộc thi đấu, giải đấu'),('take part','phr. v.','tham gia'),
 ('teammates','n. (teammate)','đồng đội'),('laugh at','phr. v.','cười nhạo'),('make fun of','phr. v.','trêu chọc, chế giễu'),('give up','phr. v.','bỏ cuộc'),('tries his best','v. phr. (try one’s best)','cố gắng hết sức'),('winner','n.','người chiến thắng'),
 ('hit the big screen','v. phr.','ra rạp, công chiếu ở rạp'),('across the USA','phr.','trên khắp nước Mỹ')]
# 10 câu đầu theo đề: 4 trắc nghiệm + 3 True/False + 3 từ vựng. Mỗi lượt chơi rút 10 câu theo tỉ lệ này từ 30 câu.
Q=[mc('Where does Will live?',['On a farm.','In a big city.','In a zoo.','In a forest.'],3,'Will sống **ở một nông trại** (on a farm) cùng nhiều con vật.'),
 mc('What does Will get one day?',['An invitation to a competition.','A ticket to the cinema.','A letter from his parents.','A new pair of running shoes.'],4,'Will nhận được **lời mời dự giải thể thao** (an invitation to join a sports competition).'),
 mc('Why do Will’s teammates laugh at him?',['They think he is too small.','They think he is too old.','They think he is too slow.','They think he is too lazy.'],6,'Họ nghĩ Will **quá nhỏ bé** (too small) nên không giúp được đội.'),
 mc('When does the film hit the big screen in the USA?',['On 20th March.','On 2nd March.','On 20th May.','On 12th March.'],9,'Phim ra rạp ngày **20 tháng Ba** (20th March).'),
 tf('Will the Pig is an animated film.',1,1,'Đây là **phim hoạt hình** (animated films).'),
 tf('Will gives up when his teammates make fun of him.',0,7,'Will **không bỏ cuộc** (does not give up).'),
 tf('Any animal can take part in the competition.',0,4,'**Chỉ** những con vật mạnh nhất và nhanh nhất thế giới (only the strongest and fastest).'),
 gap('This is a ____ chance: it will never come again.',['once-in-a-lifetime','everyday','boring','terrible'],4,'Không bao giờ có lại (never come again) → **once-in-a-lifetime**: cả đời chỉ một lần.'),
 gap('Don’t ____ your friends. It makes them sad.',['make fun of','look after','take part in','wait for'],5,'Làm bạn buồn (sad) → **make fun of**: trêu chọc.'),
 gap('The film will ____ in March, so we can see it at the cinema then.',['hit the big screen','give up','make fun of us','try its best'],9,'Xem ở rạp (at the cinema) → **hit the big screen**: ra rạp.'),
 # --- câu thêm để chơi lại không trùng ---
 mc('What is the text?',['A film poster.','A farm report.','A sports lesson.','A school notice.'],0,'“**GET READY FOR** Will the Pig”: đây là lời giới thiệu trên **áp phích phim**.'),
 mc('Who is Will?',['A small pig.','A strong horse.','A fast dog.','A young farmer.'],2,'Will là **một chú heo nhỏ** (a small pig).'),
 mc('Who does Will live with?',['Many other animals.','Only his parents.','His sports teacher.','A famous actor.'],3,'Will sống cùng **nhiều con vật khác** (many other animals).'),
 mc('What kind of competition does Will join?',['A sports competition.','A singing competition.','A cooking competition.','A drawing competition.'],4,'Đó là **giải thể thao lớn** (a major sports competition).'),
 mc('Which animals can take part in the competition?',['The strongest and fastest.','The smallest and cutest.','The oldest and tallest.','The youngest and quietest.'],4,'Chỉ **những con mạnh nhất và nhanh nhất** (the strongest and fastest).'),
 mc('What does Will want to show?',['A small animal can win.','A farm is a fun place.','Big animals are lazy.','Sports are dangerous.'],8,'Will muốn chứng tỏ **con vật nhỏ bé cũng có thể chiến thắng**.'),
 mc('What does Will do when others laugh at him?',['He tries his best.','He goes back home.','He laughs at them too.','He leaves the team.'],[7,8],'Will không bỏ cuộc mà **cố gắng hết sức** (tries his best).'),
 mc('What is the main message of the film?',['Never give up.','Eat healthy food.','Protect wild animals.','Always tell the truth.'],[7,8],'Bài học của phim: **đừng bao giờ bỏ cuộc** (never give up).'),
 tf('Will lives alone on a farm.',0,3,'Will sống **cùng nhiều con vật khác** (with many other animals).'),
 tf('The story of Will is inspiring.',1,2,'Bài viết: “the **inspiring** story”, câu chuyện truyền cảm hứng.'),
 tf('Will’s teammates think he can help the team win.',0,6,'Họ nghĩ Will **không thể** giúp đội thắng (cannot help the team win).'),
 tf('At first, Will’s teammates are not nice to him.',1,5,'Lúc đầu họ **cười nhạo và trêu chọc** Will.'),
 tf('Will tries his best in the competition.',1,8,'“He **tries his best**”: Will cố gắng hết sức.'),
 tf('The film comes out in the USA on 2nd March.',0,9,'Phim ra rạp ngày **20 tháng Ba**, không phải ngày 2.'),
 gap('Cartoons are ____ for both children and adults.',['animated films','invitations','teammates','competitions'],1,'Cartoons chính là **phim hoạt hình** (animated films).'),
 gap('We got an ____ to Nam’s birthday party.',['invitation','competition','animation','attraction'],4,'Được mời tới tiệc sinh nhật: **an invitation** (lời mời).'),
 gap('Only strong runners can ____ in this race.',['take part','give up','laugh','sit down'],4,'**Take part** in: tham gia.'),
 gap('Keep trying! Never ____!',['give up','take part','have fun','stand up'],7,'Cứ cố lên (keep trying), đừng **give up** (bỏ cuộc).'),
 gap('The people who play in the same team as you are your ____.',['teammates','winners','actors','farmers'],5,'Người chơi cùng đội là **đồng đội** (teammates).'),
 gap('The person who comes first in a race is the ____.',['winner','teammate','farmer','invitation'],8,'Về nhất là **người chiến thắng** (winner).')]
NO={'bai-55':{'animated films':['invitation','competition'],'inspiring':['once-in-a-lifetime'],'once-in-a-lifetime':['inspiring'],'invitation':['competition'],'competition':['invitation','animated films'],'take part':['laugh at','give up','hit the big screen'],
 'teammates':['animated films'],'laugh at':['make fun of','give up'],'make fun of':['laugh at','give up'],'give up':['take part','laugh at'],'tries his best':[],'winner':['teammates'],'hit the big screen':['take part'],'across the USA':[]}}
SAY=[('leo','t1','Welcome, sports fans! I’m Leo, your commentator.','Chào các fan thể thao! Anh là Leo, bình luận viên đây.'),
 ('leo','t2','Choose a friend, and let’s meet a very brave little pig!','Hãy chọn một người bạn, rồi cùng gặp một chú heo nhỏ rất dũng cảm nhé!'),
 ('mina','hm','Hi, I’m Mina! Go, Will, go!','Chào bạn, mình là Mina! Cố lên Will ơi!'),
 ('ben','hb','Hi, I’m Ben! Go, Will, go!','Chào bạn, mình là Ben! Cố lên Will ơi!'),
 ('leo','q0','First question! Where does Will live?','Câu hỏi đầu tiên! Will sống ở đâu?'),
 ('leo','w0','Foul! Look at the barn and the animals. Try again!','Phạm lỗi! Nhìn chuồng trại và các con vật kìa. Thử lại nhé!'),
 ('leo','a0','Goal! Will lives on a farm. Off to the stadium!','Ghi bàn! Will sống ở nông trại. Tới sân vận động thôi!'),
 ('leo','q1','Will’s teammates laugh at him. What does he do?','Đồng đội cười nhạo Will. Will làm gì?'),
 ('leo','w1','Foul! Will is a brave pig. Try again!','Phạm lỗi! Will là chú heo dũng cảm mà. Thử lại nhé!'),
 ('leo','a1','What a run! He never gives up!','Cú bứt tốc tuyệt vời! Cậu ấy không bao giờ bỏ cuộc!'),
 ('leo','q2','When does the film come out in the USA?','Phim ra rạp ở Mỹ vào ngày nào?'),
 ('leo','w2','Foul! Read the date again. Try again!','Phạm lỗi! Đọc lại ngày chiếu nhé. Thử lại nào!'),
 ('leo','a2','And the winner is you! The twentieth of March!','Và người chiến thắng là em! Ngày 20 tháng Ba!')]
SC=[dict(vi='CẢNH 1 · LỜI MỜI ĐẶC BIỆT',head='The invitation',lines=[0,1,2,3,4],opts=[('ON A FARM','Ở nông trại',1),('IN A BIG CITY','Ở thành phố lớn',0)]),
 dict(vi='CẢNH 2 · KHÔNG BỎ CUỘC',head='Never give up',lines=[5,6,7,8],opts=[('HE DOES NOT GIVE UP AND TRIES HIS BEST','Không bỏ cuộc, cố gắng hết sức',1),('HE GOES BACK HOME','Bỏ về nhà',0)]),
 dict(vi='CẢNH 3 · CÔNG CHIẾU',head='On the big screen',lines=[9],opts=[('20TH MARCH','Ngày 20 tháng Ba',1),('2ND MARCH','Ngày 2 tháng Ba',0)])]
import re
assert len(Q)==30 and [sum(q['type']==t for q in Q[:10]) for t in('mc','tf','gap')]==[4,3,3] and [sum(q['type']==t for q in Q) for t in('mc','tf','gap')]==[12,9,9]
for q in Q: assert 'options' not in q or len(set(q['options']))==4
assert len(S)==len(SVI); _v=[w for w,_,_ in V]; assert set(NO['bai-55'])==set(_v)
for _w,_n in NO['bai-55'].items(): assert set(_n)<=set(_v)-{_w} and len(_v)-1-len(_n)>=3
for w in _v: assert any(re.search(r'\b'+re.escape(w)+r'\b',s,re.I) for s in S),w
