# Bài 53, lớp 9, Unit 6: bài đọc viết mới hoàn toàn theo chủ đề Unit (không chép, không viết lại bài trong SGK/SBT Global Success 9).
# Cùng khuôn với tools/unit6/data.py. Lưu ý khi dựng: khối 9 dùng CLASSES = ['9/5', '9/12', '9'].
def tf(q,a,ev,x): return dict(type='tf',q=q,answer='True' if a else 'False',ev=ev,explain=('Đúng. ' if a else 'Sai. ')+x)
def gap(q,o,ev,x): return dict(type='gap',q=q,options=o,answer=o[0],ev=ev,explain=x)
def mc(q,o,ev,x): return dict(type='mc',q=q,options=o,answer=o[0],ev=ev,explain=x)
L={}
L['bai-53']=dict(dir='brick',page='brick-in-the-queue',title='A Brick in the Queue',h1='A BRICK IN THE QUEUE · HA NOI, 1980s',grade_unit='Unit 6: Vietnamese lifestyle: then and now (Reading)',
 hook='Vì sao bà giữ một viên gạch trong phòng khách? Về Hà Nội thời bao cấp: giữ nút xếp hàng mua gạo và đừng để mất sổ gạo!',
 role='NGƯỜI GIỮ KÝ ỨC CỦA BÀ',emoji='🧱',voice='af_heart',
 S=['A Brick in the Queue',
 'There is an old brick on the shelf in my grandmother’s living room in Ha Noi.',
 'When I asked her why she kept it, she smiled and started to tell me a story.',
 'In the early 1980s, families could not buy as much food as they wanted.',
 'Each family had a small ration book, which showed how much rice they could buy every month.',
 'There were also stamps for things like meat, sugar and cloth.',
 'People had to queue for hours outside the state shops, sometimes before sunrise.',
 'If someone had to leave, they put a brick in the queue to keep their place.',
 'My grandmother wrote her name on her brick so that nobody could take it.',
 '“Losing a brick was bad, but losing your ration book was a disaster,” she said.',
 'After 1986, the country began to change, and the stamps slowly disappeared.',
 'These days, my mother orders food on her phone, and it usually arrives within thirty minutes.',
 'Last week, she complained because our noodles were ten minutes late.',
 'Grandma laughed and put the brick on the dinner table.',
 'Since then, none of us has complained about waiting.',
 'I would not like to live in those days, but I enjoy listening to her stories about them.'],
 P=[[1,2],[3,4,5,6],[7,8,9],[10,11,12,13,14],[15]],
 V=[('shelf','n.','cái kệ'),('ration book','n.','sổ gạo, sổ mua lương thực'),('stamps','n. (stamp)','tem phiếu'),('state shops','n. (số nhiều)','cửa hàng mậu dịch, cửa hàng nhà nước'),('sunrise','n.','lúc mặt trời mọc'),
  ('keep their place','v. phr.','giữ chỗ (trong hàng)'),('disaster','n.','thảm hoạ, tai hoạ'),('disappeared','V-ed (disappear)','đã biến mất'),('orders','v. (order)','đặt (món, hàng)'),('complained','V-ed (complain)','đã than phiền')],
 Q=[tf('The writer’s grandmother keeps an old brick in her living room.',1,1,'Viên gạch cũ nằm **trên kệ trong phòng khách** của bà.'),
  tf('In the early 1980s, families could buy as much food as they wanted.',0,3,'Thời đó các gia đình **không thể mua thoải mái** (could not buy as much food as they wanted).'),
  gap('A ration book showed how much ____ a family could buy every month.',['rice','water','medicine','furniture'],4,'Sổ ghi lượng **gạo** (rice) mỗi nhà được mua hằng tháng.'),
  gap('People put a brick in the queue to keep their ____.',['place','money','food','story'],7,'Ai phải đi đâu thì đặt viên gạch để **giữ chỗ** (keep their place).'),
  mc('Why did the grandmother write her name on the brick?',['So that nobody could take it','So that she could sell it','Because the shop asked her to','Because she liked writing'],8,'Bà ghi tên để **không ai lấy mất** (so that nobody could take it).'),
  mc('Why did Grandma put the brick on the dinner table?',['To remind the family that waiting was much harder in the past','To show them where to put the noodles','To make the table stronger','To throw it away after dinner'],[12,13,14],'Mẹ phàn nàn vì mì tới trễ mười phút, bà đem viên gạch ra để **nhắc rằng ngày xưa phải chờ lâu hơn nhiều**.'),
  tf('People sometimes started to queue before the sun came up.',1,6,'Có khi phải xếp hàng **từ trước lúc mặt trời mọc** (before sunrise).'),
  tf('Grandma thought losing a brick was worse than losing a ration book.',0,9,'Mất gạch thì tệ, nhưng mất sổ gạo mới là **tai hoạ** (a disaster).'),
  tf('The noodles arrived ten minutes late.',1,12,'Mì tới **trễ mười phút** nên mẹ than phiền.'),
  tf('The writer wishes to live in the 1980s.',0,15,'Bạn ấy **không muốn sống** vào thời đó, chỉ thích nghe bà kể chuyện.'),
  gap('Each family had a ration book, ____ showed how much rice they could buy.',['which','who','where','whose'],4,'Thay cho vật (ration book) và làm chủ ngữ, dùng **which**.'),
  gap('The stamps slowly ____ after 1986.',['disappeared','arrived','increased','complained'],10,'Sau năm 1986, tem phiếu dần **biến mất** (disappeared).'),
  gap('The writer enjoys ____ to her grandmother’s stories.',['listening','to listen','listen','listened'],15,'Cấu trúc **enjoy + V-ing**.'),
  gap('None of them has complained about waiting ____ then.',['since','for','until','before'],14,'**since then**: kể từ đó, đi với thì hiện tại hoàn thành.'),
  mc('What were the stamps used for?',['Buying meat, sugar and cloth','Sending letters abroad','Travelling by bus','Paying for school'],5,'Tem phiếu dùng để mua **thịt, đường, vải**.'),
  mc('How does the writer’s mother usually get food these days?',['She orders it on her phone.','She queues at a state shop.','She grows it in the garden.','She uses a ration book.'],11,'Ngày nay mẹ **đặt đồ ăn qua điện thoại**.'),
  mc('What does “them” in the last sentence mean?',['Those days','The noodles','The bricks','Her parents'],15,'“them” chỉ **những ngày tháng đó** (those days).'),
  mc('What is the best title for the passage?',['An Old Brick and a Lesson about Waiting','How to Build a Brick House','The Best Noodles in Ha Noi','A New Phone for Grandma'],[1,14],'Cả bài xoay quanh **viên gạch cũ** và bài học về **sự chờ đợi**.')],
 subs=dict(
  t1=('The writer','v1','There is an old brick on the [shelf] in my grandmother’s living room in Ha Noi.','Có một viên gạch cũ trên [kệ] trong phòng khách nhà bà mình ở Hà Nội.'),
  go=('Grandma','n0','Come with me to Ha Noi in the [1980s]!','Theo bà về Hà Nội những năm [1980] nhé!'),
  q1=('Grandma','n1','I must leave the queue for a minute. What can [keep my place]?','Bà phải rời hàng một lát. Cái gì có thể [giữ chỗ] cho bà?'),
  w1=('Gợi ý','w1','No phones in those days! Look for something [heavy and simple].','Thời đó làm gì có điện thoại! Tìm thứ gì [nặng và đơn giản] xem.'),
  a1=('The writer','v2','If someone had to leave, they put a brick in the queue to [keep their place].','Nếu ai phải đi đâu, họ đặt một viên gạch vào hàng để [giữ chỗ].'),
  q2=('Grandma','n2','The shop is open. Hold the button to [move up the queue]!','Cửa hàng mở rồi. Nhấn giữ nút để [nhích dần lên]!'),
  a3=('The writer','v3','People had to queue for hours outside the [state shops], sometimes before sunrise.','Người ta phải xếp hàng nhiều giờ trước [cửa hàng mậu dịch], có khi từ trước lúc mặt trời mọc.'),
  q3=('Grandma','n3','Open my [three memories]!','Mở [ba kỉ niệm] của bà nào!'),
  u0=('1. The ration book','v4','Each family had a small [ration book], which showed how much rice they could buy every month.','Mỗi nhà có một [sổ gạo] nhỏ, ghi lượng gạo được mua hằng tháng.'),
  u1=('2. The change','v5','After 1986, the country began to change, and the stamps slowly [disappeared].','Sau năm 1986, đất nước bắt đầu đổi mới, và tem phiếu dần [biến mất].'),
  u2=('3. Today','v6','These days, my mother [orders] food on her phone, and it usually arrives within thirty minutes.','Ngày nay, mẹ mình [đặt] đồ ăn qua điện thoại, thường ba mươi phút là tới.'),
  fin=('The writer','v7','Since then, none of us has [complained] about waiting.','Từ đó, cả nhà không ai [than phiền] chuyện chờ đợi nữa.')),
 cfg=dict(sub='🧱 A brick · 🍚 Rice · 📖 A ration book',start='GO BACK IN TIME ⏳',startS='jingle',ask='🧱 What can keep Grandma’s place?',
  opts=[('A BRICK WITH HER NAME',1),('A MOBILE PHONE',0)],okTag='✅ Nobody will take this brick!',holdL='HOLD TO MOVE UP THE QUEUE 🚶',holdS='step',endS='cheer',
  stops=[(0,'Before sunrise'),(.5,'Still waiting'),(1,'The shop')],doneTag='🍚 Rice for the family!',meter='🚶 QUEUING',toSpots='GRANDMA’S MEMORIES ▶',
  spots=[('1. THE RATION BOOK','📖','📖 How much rice every month','u0'),('2. THE CHANGE','🌅','🌅 After 1986 · no more stamps','u1'),('3. TODAY','📱','📱 Food in thirty minutes','u2')],
  card='🧱 A BRICK IN THE QUEUE',items=[('📖','Ration book + stamps','mua gạo, thịt, đường, vải có hạn'),('🧱','A brick in the queue','để giữ chỗ khi phải rời hàng'),('🌅','After 1986','tem phiếu dần biến mất'),('😄','Ten minutes late?','bà đem viên gạch ra bàn ăn')]))
# Dạng "Điền từ vào câu": các từ của bài KHÔNG được làm đáp án nhiễu vì điền vào câu vẫn nghe hợp lý
NO={
'bai-53':{'shelf':[],'ration book':['shelf'],'stamps':['state shops'],'state shops':['stamps'],'sunrise':['disaster'],'keep their place':[],'disaster':[],'disappeared':['complained'],'orders':[],'complained':['disappeared']},
}
for _k,_x in L.items():
    _v=[w for w,_,_ in _x['V']]; assert set(NO[_k])==set(_v),_k
    for _w,_n in NO[_k].items(): assert set(_n)<=set(_v)-{_w} and len(_v)-1-len(_n)>=3,(_k,_w)
