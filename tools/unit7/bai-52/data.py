# Bài 52, lớp 7, Unit 7: Traffic. Bài đọc "Road Safety" do thầy Phong đưa (29/12/2026), GIỮ NGUYÊN VĂN từng câu.
def tf(q,a,ev,x): return dict(type='tf',q=q,answer='True' if a else 'False',ev=ev,explain=('Đúng. ' if a else 'Sai. ')+x)
def gap(q,o,ev,x): return dict(type='gap',q=q,options=o,answer=o[0],ev=ev,explain=x)
def mc(q,o,ev,x): return dict(type='mc',q=q,options=o,answer=o[0],ev=ev,explain=x)
TITLE='Road Safety'; PER=10
S=['Road Safety',
 'These are some rules about road safety.',
 'It is important to obey these rules when you are a road user.',
 'Pedestrians',
 'Always look carefully when you cross the street.',
 'Use the pavement or footpath.',
 'Walk across the street at the zebra crossing.',
 'Don’t cross the road on a red light.',
 'Cyclists',
 'Always keep both hands on the handlebars.',
 'Wear helmets, and always use the cycle lane.',
 'Give a signal before you turn.',
 'Don’t carry more than one passenger.',
 'Passengers',
 'Fasten your seatbelt when you are in a car.',
 'Wait for buses to fully stop before getting on or off.',
 'Don’t talk to the driver when he / she is driving.',
 'Don’t stick any body parts out of the window of a moving vehicle.']
SVI=['An toàn giao thông',
 'Đây là một số quy tắc về an toàn giao thông.',
 'Khi tham gia giao thông, việc tuân theo các quy tắc này rất quan trọng.',
 'Người đi bộ',
 'Luôn quan sát cẩn thận khi băng qua đường.',
 'Đi trên vỉa hè hoặc lối dành cho người đi bộ.',
 'Băng qua đường ở vạch kẻ dành cho người đi bộ.',
 'Không băng qua đường khi đèn đỏ.',
 'Người đi xe đạp',
 'Luôn giữ cả hai tay trên ghi-đông.',
 'Đội mũ bảo hiểm và luôn đi trong làn dành cho xe đạp.',
 'Ra tín hiệu trước khi rẽ.',
 'Không chở quá một người.',
 'Hành khách',
 'Thắt dây an toàn khi ngồi trong ô tô.',
 'Chờ xe buýt dừng hẳn rồi mới lên hoặc xuống xe.',
 'Không nói chuyện với tài xế khi họ đang lái xe.',
 'Không thò bất cứ bộ phận nào của cơ thể ra ngoài cửa sổ khi xe đang chạy.']
V=[('obey','v.','tuân theo, tuân thủ'),('road user','n.','người tham gia giao thông'),('pavement','n.','vỉa hè'),('footpath','n.','lối đi dành cho người đi bộ'),('zebra crossing','n.','vạch kẻ sang đường cho người đi bộ'),
 ('handlebars','n.','ghi-đông (tay lái) xe đạp'),('helmets','n. (helmet)','mũ bảo hiểm'),('cycle lane','n.','làn đường dành cho xe đạp'),('give a signal','v. phr.','ra tín hiệu, xin đường'),('passenger','n.','hành khách, người được chở'),
 ('fasten your seatbelt','v. phr.','thắt dây an toàn'),('fully stop','v. phr.','dừng hẳn'),('getting on or off','v. phr. (get on / off)','lên hoặc xuống xe'),('stick','v. (stick … out)','thò ra, đưa ra ngoài'),('vehicle','n.','xe cộ, phương tiện giao thông')]
# 10 câu đầu là đề gốc: 4 trắc nghiệm + 3 True/False + 3 từ vựng, tình huống. Mỗi lượt chơi rút 10 câu theo tỉ lệ này từ 30 câu.
Q=[mc('Where should you walk across the street?',['At the zebra crossing.','In the middle of the cycle lane.','Behind a moving bus.','Between the parked cars.'],6,'Bài viết: băng qua đường **ở vạch kẻ cho người đi bộ** (at the zebra crossing).'),
 mc('What should cyclists wear?',['Helmets.','Seatbelts.','Handlebars.','Signals.'],10,'Người đi xe đạp phải đội **mũ bảo hiểm** (helmets).'),
 mc('When can passengers get on or off a bus?',['When it stops fully.','When it turns left.','When it moves slowly.','When the driver is talking.'],15,'Phải chờ xe buýt **dừng hẳn** (fully stop).'),
 mc('What should you do when the light is red?',['Stop and wait.','Run across quickly.','Cross with a friend.','Close your eyes and walk.'],7,'Đèn đỏ thì **không băng qua đường**, em đứng lại chờ.'),
 tf('You can carry two passengers on your bicycle.',0,12,'Không chở **quá một người** (more than one passenger).'),
 tf('You can talk to the driver when he or she is driving.',0,16,'**Đừng nói chuyện với tài xế** khi họ đang lái xe.'),
 tf('You should look carefully when you cross the street.',1,4,'Bài viết: **luôn quan sát cẩn thận** (always look carefully).'),
 gap('Mina walks on the ____, not on the road.',['pavement','handlebars','seatbelt','signal'],5,'Người đi bộ đi trên **vỉa hè** (pavement).'),
 gap('Ben is going to turn left on his bike, so he gives a ____.',['signal','helmet','passenger','seatbelt'],11,'Trước khi rẽ phải **ra tín hiệu** (give a signal).'),
 gap('All road users must ____ the rules.',['obey','carry','wear','cross'],2,'**Obey the rules**: tuân theo quy tắc.'),
 # --- câu thêm để chơi lại không trùng ---
 mc('How many passengers can you carry on your bicycle?',['Only one.','Two.','Three.','Four.'],12,'Không chở quá **một** người.'),
 mc('Where should cyclists keep their hands?',['On the handlebars.','In their pockets.','On their helmets.','Behind their backs.'],9,'Luôn giữ hai tay **trên ghi-đông** (on the handlebars).'),
 mc('Who should obey these rules?',['Road users.','Only bus drivers.','Only cyclists.','Only police officers.'],2,'Quy tắc dành cho **người tham gia giao thông** (road users).'),
 mc('Mina gets into a car. What should she do?',['Fasten her seatbelt.','Talk to the driver.','Put her arm out of the window.','Wear a cycle helmet.'],14,'Ngồi trong ô tô thì **thắt dây an toàn** (fasten your seatbelt).'),
 mc('What are the rules about?',['Road safety.','Learning to drive.','Buying a bicycle.','Bus tickets.'],1,'Câu đầu tiên: các quy tắc về **an toàn giao thông** (road safety).'),
 mc('Ben wants to turn right on his bike. What should he do first?',['Give a signal.','Fasten his seatbelt.','Go faster.','Take off his helmet.'],11,'**Ra tín hiệu trước khi rẽ** (give a signal before you turn).'),
 mc('Where should pedestrians walk?',['On the pavement.','In the cycle lane.','In the middle of the road.','In front of a moving bus.'],5,'Người đi bộ dùng **vỉa hè** hoặc lối đi bộ (pavement or footpath).'),
 mc('When shouldn’t you talk to the driver?',['When he or she is driving.','After the bus stops.','Before you go home.','When you are at school.'],16,'Không nói chuyện với tài xế **khi họ đang lái xe**.'),
 tf('Cyclists should give a signal before they turn.',1,11,'Bài viết: **Give a signal before you turn.**'),
 tf('You can get off a bus when it is still moving.',0,15,'Phải chờ xe **dừng hẳn** rồi mới lên hoặc xuống.'),
 tf('It is important for road users to obey the rules.',1,2,'Bài viết: việc **tuân theo quy tắc rất quan trọng** (important to obey).'),
 tf('You can cross the road on a red light if you run fast.',0,7,'**Không băng qua đường khi đèn đỏ**, dù chạy nhanh.'),
 tf('Cyclists should always use the cycle lane.',1,10,'Người đi xe đạp **luôn đi trong làn xe đạp** (cycle lane).'),
 tf('You can put your arm out of the window of a moving bus.',0,17,'**Không thò tay, đầu ra ngoài** cửa sổ khi xe đang chạy.'),
 gap('Keep both hands on the ____ when you ride a bike.',['handlebars','helmets','pavement','windows'],9,'Giữ hai tay trên **ghi-đông** (handlebars).'),
 gap('Fasten your ____ when you are in a car.',['seatbelt','signal','pavement','passenger'],14,'Trong ô tô phải thắt **dây an toàn** (seatbelt).'),
 gap('Look for a ____ when you want to cross the street.',['zebra crossing','seatbelt','handlebar','passenger'],6,'Muốn sang đường, em tìm **vạch kẻ cho người đi bộ** (zebra crossing).'),
 gap('Wear a ____ to protect your head when you ride a bike.',['helmet','signal','seatbelt','footpath'],10,'**Mũ bảo hiểm** (helmet) bảo vệ đầu khi đi xe đạp.'),
 gap('Don’t carry more than one ____ on your bike.',['passenger','seatbelt','pavement','driver'],12,'Không chở quá một **người** (passenger).'),
 gap('Don’t ____ your head out of the window of a moving bus.',['stick','fasten','obey','wear'],17,'**Stick … out**: thò ra ngoài.')]
# Dạng "Điền từ vào câu": các từ KHÔNG được làm đáp án nhiễu vì điền vào câu vẫn nghe hợp lý
NO={'bai-52':{'obey':[],'road user':['passenger','vehicle'],'pavement':['cycle lane','zebra crossing','handlebars','footpath'],'footpath':['cycle lane','zebra crossing','handlebars','pavement'],'zebra crossing':['pavement','footpath','cycle lane'],
 'handlebars':['vehicle','helmets','pavement'],'helmets':[],'cycle lane':['pavement','footpath','handlebars','zebra crossing'],'give a signal':['fully stop','fasten your seatbelt','obey'],'passenger':['vehicle','road user'],
 'fasten your seatbelt':['give a signal','obey','fully stop'],'fully stop':['give a signal','obey'],'getting on or off':[],'stick':[],'vehicle':['passenger','road user']}}
# Lời thoại (vai, khoá, Anh, Việt). Vai: leo, mina, ben
SAY=[('leo','t1','Hi! I’m Leo, the traffic police cat.','Chào em! Anh là Leo, chú mèo cảnh sát giao thông.'),
 ('leo','t2','Choose a friend, and let’s learn how to stay safe on the road!','Hãy chọn một người bạn, rồi cùng học cách đi đường an toàn nhé!'),
 ('mina','hm','Hi, I’m Mina! Let’s go!','Chào bạn, mình là Mina! Đi thôi!'),
 ('ben','hb','Hi, I’m Ben! Let’s go!','Chào bạn, mình là Ben! Đi thôi!'),
 ('leo','q0','Look! The light is red. What should we do?','Nhìn kìa! Đèn đang đỏ. Mình nên làm gì?'),
 ('leo','w0','Stop! Don’t cross the road on a red light!','Dừng lại! Không băng qua đường khi đèn đỏ!'),
 ('leo','a0','Well done! The light is green now. Let’s walk across!','Giỏi lắm! Đèn xanh rồi. Mình qua đường nhé!'),
 ('leo','q1','We are going to turn left. What is the safe way?','Sắp rẽ trái rồi. Làm thế nào cho an toàn?'),
 ('leo','w1','Oh no! Don’t carry more than one passenger!','Ôi không! Không chở quá một người!'),
 ('leo','a1','Great signal! Now put both hands back on the handlebars.','Xin đường rất tốt! Giờ đặt cả hai tay lại lên ghi-đông nhé.'),
 ('leo','q2','The bus is coming! What should we do?','Xe buýt đang tới! Mình nên làm gì?'),
 ('leo','w2','No! Wait for the bus to fully stop!','Không được! Chờ xe buýt dừng hẳn đã!'),
 ('leo','a2','Perfect! Now you are a safe road user!','Tuyệt vời! Giờ em đã là người tham gia giao thông an toàn!')]
# 3 cảnh: các câu đọc, câu hỏi tình huống [(nhãn Anh, nhãn Việt, đúng?)]
SC=[dict(vi='CẢNH 1 · NGƯỜI ĐI BỘ',head=3,lines=[1,2,4,5,6,7],opts=[('WAIT FOR THE GREEN LIGHT','Chờ đèn xanh ở vạch kẻ đường',1),('RUN ACROSS NOW','Chạy băng qua luôn',0)]),
 dict(vi='CẢNH 2 · NGƯỜI ĐI XE ĐẠP',head=8,lines=[9,10,11,12],opts=[('GIVE A SIGNAL','Đưa tay xin đường, giữ ghi-đông',1),('CARRY TWO FRIENDS','Chở 2 bạn phía sau',0)]),
 dict(vi='CẢNH 3 · HÀNH KHÁCH',head=13,lines=[14,15,16,17],opts=[('WAIT, THEN FASTEN YOUR SEATBELT','Chờ xe dừng hẳn, thắt dây an toàn',1),('JUMP ON THE MOVING BUS','Nhảy lên khi xe còn chạy',0)])]
import re
assert len(Q)==30 and [sum(q['type']==t for q in Q[:10]) for t in('mc','tf','gap')]==[4,3,3] and [sum(q['type']==t for q in Q) for t in('mc','tf','gap')]==[12,9,9]
for q in Q: assert 'options' not in q or len(set(q['options']))==4
_v=[w for w,_,_ in V]; assert set(NO['bai-52'])==set(_v)
for _w,_n in NO['bai-52'].items(): assert set(_n)<=set(_v)-{_w}
for w in _v: assert any(re.search(r'\b'+re.escape(w)+r'\b',s,re.I) for s in S),w
