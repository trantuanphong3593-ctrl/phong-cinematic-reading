# Bài 52, lớp 7, Unit 6: bài đọc viết mới hoàn toàn theo chủ đề Unit (không chép, không viết lại bài trong SGK/SBT Global Success 7).
# Cùng khuôn với tools/unit7/bai-48/data.py. Khối 7 dùng CLASSES = ['7/1', '7/3', '7/7', '7'].
def tf(q,a,ev,x): return dict(type='tf',q=q,answer='True' if a else 'False',ev=ev,explain=('Đúng. ' if a else 'Sai. ')+x)
def gap(q,o,ev,x): return dict(type='gap',q=q,options=o,answer=o[0],ev=ev,explain=x)
def mc(q,o,ev,x): return dict(type='mc',q=q,options=o,answer=o[0],ev=ev,explain=x)
L={}
L['bai-52']=dict(dir='island',page='island-school',title='The School on the Island',h1='THE SCHOOL ON THE ISLAND',grade_unit='Unit 6: A visit to a school (Reading)',
 hook='Ngôi trường chỉ có 24 học sinh, thư viện nằm trong chiếc thuyền cũ: lên tàu ra đảo, giữ nút rung chuông và đá bóng trên cát!',
 role='KHÁCH THĂM TRƯỜNG ĐẢO',emoji='🏝️',voice='af_heart',
 S=['The School on the Island',
 'Last Saturday, our class visited a small school on an island.',
 'We left the harbour at seven o’clock and arrived at a quarter past eight.',
 'The school has only twenty-four students and three teachers.',
 'There is no gate, and the playground is next to the beach.',
 'When lessons begin, a student rings an old bell from a ship.',
 'Mr Hai, the head teacher, showed us around.',
 'The classrooms are small, but they are bright and tidy.',
 'The library is in an old fishing boat under a big tree.',
 'There are about five hundred books on its shelves, and students can read there at break time.',
 'Behind the classrooms, the students grow vegetables for lunch.',
 'In the afternoon, we played football on the sand, and the island team won.',
 'Then we gave them a box of new books, and they taught us a song about the sea.',
 'Before we left, a girl called Na gave me a shell.',
 '“Come back in summer,” she said, “and we will read in the boat together.”',
 'Our school in the city is much bigger, but their school is the friendliest one I know.'],
 P=[[1,2],[3,4,5],[6,7,8,9,10],[11,12],[13,14,15]],
 V=[('harbour','n.','bến cảng, bến tàu'),('playground','n.','sân chơi'),('rings','v. (ring)','rung (chuông)'),('head teacher','n.','hiệu trưởng'),('tidy','adj.','gọn gàng, ngăn nắp'),
  ('fishing boat','n.','thuyền đánh cá'),('shelves','n. (shelf)','các kệ sách'),('grow','v.','trồng'),('sand','n.','cát'),('shell','n.','vỏ sò, vỏ ốc')],
 Q=[tf('The class visited the school last Saturday.',1,1,'Cả lớp tới thăm trường vào **thứ Bảy tuần trước** (last Saturday).'),
  tf('The school has a lot of students.',0,3,'Trường **chỉ có hai mươi bốn học sinh** (only twenty-four students).'),
  gap('The library is in an old fishing ____.',['boat','house','bus','net'],8,'Thư viện nằm trong **chiếc thuyền đánh cá cũ** (an old fishing boat).'),
  gap('The class gave the students a box of new ____.',['books','shoes','balls','shells'],12,'Món quà là **một thùng sách mới** (a box of new books).'),
  mc('What happens when lessons begin?',['A student rings a bell.','A teacher plays a song.','The gate opens.','A ship arrives.'],5,'Tới giờ học, **một bạn học sinh rung chuông** (rings an old bell).'),
  mc('Who won the football match?',['The island team','The writer’s team','The teachers','Nobody'],11,'Trận bóng trên cát, **đội trên đảo thắng** (the island team won).'),
  tf('The playground is near the beach.',1,4,'Sân chơi **ở ngay cạnh bãi biển** (next to the beach).'),
  tf('The classrooms are dark and untidy.',0,7,'Lớp học nhỏ nhưng **sáng sủa và gọn gàng** (bright and tidy).'),
  tf('Students can read in the library at break time.',1,9,'Các bạn được đọc sách ở đó **vào giờ ra chơi** (at break time).'),
  tf('The writer’s school is smaller than the island school.',0,15,'Trường của bạn ấy ở thành phố **lớn hơn nhiều** (much bigger).'),
  gap('We left the harbour ____ seven o’clock.',['at','on','in','to'],2,'Trước giờ cụ thể dùng **at**.'),
  gap('We played football ____ the afternoon.',['in','on','at','of'],11,'Buổi trong ngày dùng **in**: in the afternoon.'),
  gap('There are about five hundred books ____ the shelves.',['on','at','to','from'],9,'Sách nằm trên mặt kệ nên dùng **on**.'),
  gap('Mr Hai is the ____ of the school.',['head teacher','student','driver','fisherman'],6,'Thầy Hải là **hiệu trưởng** (the head teacher).'),
  mc('What time did the class arrive at the island?',['8:15','7:00','7:45','8:45'],2,'“A quarter past eight” là **8 giờ 15 phút**.'),
  mc('Where do the students grow vegetables?',['Behind the classrooms','In front of the gate','Next to the harbour','Under a big tree'],10,'Các bạn trồng rau **phía sau lớp học** (behind the classrooms).'),
  mc('What did Na give the writer?',['A shell','A book','A bell','A box'],13,'Na tặng bạn ấy **một chiếc vỏ sò** (a shell).'),
  mc('What does the writer like most about the island school?',['The people are friendly.','It is very big.','It has a beautiful gate.','It is near the city.'],15,'Bạn ấy thấy đây là ngôi trường **thân thiện nhất** (the friendliest one).')],
 subs=dict(
  t1=('The writer','v1','Last Saturday, our class visited a small school on an island.','Thứ Bảy tuần trước, lớp mình tới thăm một ngôi trường nhỏ trên đảo.'),
  go=('The writer','n0','The boat is leaving. Let’s go to the [island]!','Tàu sắp chạy rồi. Ra [đảo] thôi!'),
  q1=('Mr Hai','n1','Can you find our [library]?','Các em tìm được [thư viện] của trường không?'),
  w1=('Gợi ý','w1','Not there! Look under the [big tree].','Không phải chỗ đó! Nhìn dưới [gốc cây to] xem.'),
  a1=('The writer','v2','The library is in an old [fishing boat] under a big tree.','Thư viện nằm trong một chiếc [thuyền đánh cá] cũ dưới gốc cây to.'),
  q2=('Mr Hai','n2','It is time for class. Hold the button to [ring the bell]!','Tới giờ học rồi. Nhấn giữ nút để [rung chuông]!'),
  a3=('The writer','v3','When lessons begin, a student [rings] an old bell from a ship.','Tới giờ học, một bạn học sinh [rung] chiếc chuông cũ lấy từ một con tàu.'),
  q3=('Na','n3','Come and see our school! Open the [three cards].','Vào xem trường mình nhé! Mở [ba thẻ] nào.'),
  u0=('1. The garden','v4','Behind the classrooms, the students [grow] vegetables for lunch.','Phía sau lớp học, các bạn [trồng] rau cho bữa trưa.'),
  u1=('2. The match','v5','In the afternoon, we played football on the [sand], and the island team won.','Buổi chiều, tụi mình đá bóng trên [cát], và đội trên đảo thắng.'),
  u2=('3. The gifts','v6','Then we gave them a box of new books, and they taught us a song about the sea.','Rồi tụi mình tặng các bạn một thùng sách mới, và các bạn dạy tụi mình một bài hát về biển.'),
  fin=('The writer','v7','Our school in the city is much bigger, but their school is the friendliest one I know.','Trường mình ở thành phố lớn hơn nhiều, nhưng trường các bạn là ngôi trường thân thiện nhất mà mình biết.')),
 cfg=dict(sub='⛵ A boat trip · 🔔 A ship’s bell · 📚 A boat library',start='GO TO THE ISLAND ⛵',startS='row',ask='📚 Where is the library?',
  opts=[('IN AN OLD FISHING BOAT',1),('IN A TALL BUILDING',0)],okTag='✅ Five hundred books in a boat!',holdL='HOLD TO RING THE BELL 🔔',holdS='pop',endS='schoolBell',
  stops=[(0,'Ding!'),(.5,'Dong!'),(1,'Class time')],doneTag='🔔 Lessons begin!',meter='🔔 RINGING',toSpots='SEE THE SCHOOL ▶',
  spots=[('1. THE GARDEN','🥬','🥬 Vegetables for lunch','u0'),('2. THE MATCH','⚽','⚽ Football on the sand','u1'),('3. THE GIFTS','🎁','🎁 New books · a song about the sea','u2')],
  card='🏝️ THE SCHOOL ON THE ISLAND',items=[('👧','24 students, 3 teachers','trường nhỏ cạnh bãi biển'),('📚','A library in a boat','khoảng năm trăm cuốn sách'),('🥬','A vegetable garden','rau cho bữa trưa'),('🐚','A shell from Na','món quà nhỏ của người bạn mới')]))
# Dạng "Điền từ vào câu": các từ KHÔNG được làm đáp án nhiễu vì điền vào câu vẫn nghe hợp lý
NO={
'bai-52':{'harbour':['playground'],'playground':['harbour','fishing boat'],'rings':[],'head teacher':[],'tidy':[],'fishing boat':['playground','harbour'],'shelves':['fishing boat'],'grow':[],'sand':['playground'],'shell':['fishing boat']},
}
for _k,_x in L.items():
    _v=[w for w,_,_ in _x['V']]; assert set(NO[_k])==set(_v),_k
    for _w,_n in NO[_k].items(): assert set(_n)<=set(_v)-{_w} and len(_v)-1-len(_n)>=3,(_k,_w)
