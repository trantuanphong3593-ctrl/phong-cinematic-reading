# Bài 48, lớp 7, Unit 7: bài đọc viết mới hoàn toàn theo chủ đề Unit (không chép, không viết lại bài trong SGK/SBT Global Success 7).
# Cùng khuôn với tools/unit9/bai-47/data.py. Khối 7 dùng CLASSES = ['7/1', '7/3', '7/7', '7'].
def tf(q,a,ev,x): return dict(type='tf',q=q,answer='True' if a else 'False',ev=ev,explain=('Đúng. ' if a else 'Sai. ')+x)
def gap(q,o,ev,x): return dict(type='gap',q=q,options=o,answer=o[0],ev=ev,explain=x)
def mc(q,o,ev,x): return dict(type='mc',q=q,options=o,answer=o[0],ev=ev,explain=x)
L={}
L['bai-48']=dict(dir='walkbus',page='walking-bus',title='The Walking Bus',h1='THE WALKING BUS',grade_unit='Unit 7: Traffic (Reading)',
 hook='Chiếc xe buýt không bánh, không máy, không tài xế: đội mũ vàng, giữ nút đi bộ tới trường và qua ngã tư thật an toàn!',
 role='HÀNH KHÁCH XE BUÝT ĐI BỘ',emoji='🚸',voice='af_heart',
 S=['The Walking Bus',
 'There is a special bus in my neighbourhood.',
 'It has no wheels, no engine and no driver.',
 'It is a “walking bus”: a group of students who walk to school together.',
 'Every morning at half past six, we meet in front of the bakery.',
 'It is about one kilometre from there to our school.',
 'Mrs Thu, my friend’s mother, walks at the front, and Mr Binh walks at the back.',
 'We all wear yellow caps, so drivers can see us easily.',
 'On the way, we stop at three places, and more students join us.',
 'Our bus has some rules.',
 'We should walk on the pavement and hold hands with the younger children.',
 'We shouldn’t run, push or look at our phones.',
 'At the big crossroads, we wait for the green light and use the zebra crossing.',
 'In the past, many parents drove their children to school, and there were often traffic jams at the gate.',
 'Now the street is quieter, and the air is cleaner.',
 'Last year I was often late, but now I am always on time because my friends are waiting for me!'],
 P=[[1,2,3],[4,5,6,7,8],[9,10,11,12],[13,14,15]],
 V=[('neighbourhood','n.','khu phố, vùng lân cận'),('wheels','n. (wheel)','bánh xe'),('engine','n.','động cơ'),('caps','n. (cap)','mũ lưỡi trai'),('join','v.','tham gia, nhập vào'),
  ('pavement','n.','vỉa hè'),('push','v.','xô đẩy'),('crossroads','n.','ngã tư'),('zebra crossing','n.','vạch sang đường cho người đi bộ'),('traffic jams','n. (traffic jam)','kẹt xe')],
 Q=[tf('The walking bus is a group of students.',1,3,'“Xe buýt đi bộ” là **một nhóm học sinh** cùng đi bộ tới trường.'),
  tf('The students meet at the school gate at half past six.',0,4,'Các bạn gặp nhau **trước tiệm bánh** (in front of the bakery).'),
  gap('It is about one ____ from the bakery to the school.',['kilometre','metre','hour','minute'],5,'Quãng đường dài khoảng **một ki-lô-mét**. Nói khoảng cách dùng **It is about … from … to …**'),
  gap('They wear yellow ____, so drivers can see them easily.',['caps','shoes','bags','gloves'],7,'Các bạn đội **mũ vàng** (yellow caps) cho dễ thấy.'),
  mc('Who walks at the back of the group?',['Mr Binh','Mrs Thu','The writer','A bus driver'],6,'Cô Thu đi đầu, còn **chú Bình đi cuối** (at the back).'),
  mc('What do they do at the big crossroads?',['They wait for the green light.','They run across the street.','They call their parents.','They look at their phones.'],12,'Tới ngã tư, cả nhóm **chờ đèn xanh** rồi đi trên vạch sang đường.'),
  tf('The walking bus has an engine.',0,2,'Nó **không có bánh, không máy, không tài xế**.'),
  tf('More students join the group on the way.',1,8,'Dọc đường nhóm dừng ở ba chỗ và **có thêm bạn nhập vào**.'),
  tf('The street is noisier than before.',0,14,'Bây giờ con đường **yên tĩnh hơn** (quieter).'),
  tf('The writer is always on time now.',1,15,'Năm ngoái hay trễ, còn bây giờ bạn ấy **luôn đúng giờ** (on time).'),
  gap('We ____ look at our phones when we walk.',['shouldn’t','should','can','must'],11,'Khuyên không nên làm gì dùng **shouldn’t**.'),
  gap('We meet ____ half past six every morning.',['at','on','in','of'],4,'Trước giờ cụ thể dùng **at**.'),
  gap('We should walk on the ____.',['pavement','engine','wheels','traffic'],10,'Người đi bộ nên đi trên **vỉa hè** (pavement).'),
  gap('There were often ____ at the gate because many parents drove their children to school.',['traffic jams','yellow caps','green lights','school buses'],13,'Nhiều phụ huynh lái xe đưa con đi học nên cổng trường hay **kẹt xe** (traffic jams).'),
  mc('How many places does the group stop at on the way?',['Three','One','Six','Two'],8,'Nhóm dừng ở **ba** chỗ (three places).'),
  mc('Who do the students hold hands with?',['The younger children','The drivers','Their teachers','Their parents'],10,'Các bạn nắm tay **các em nhỏ hơn** (the younger children).'),
  mc('Why is the writer never late now?',['Her friends are waiting for her.','Her mother drives her to school.','School starts later.','She lives next to the school.'],15,'Vì **có bạn đang chờ** nên bạn ấy luôn đi đúng giờ.'),
  mc('What is good about the walking bus?',['The street is quieter and the air is cleaner.','Students can sleep on the way.','It is faster than a car.','Students do not need any rules.'],14,'Ít xe hơn nên **đường yên tĩnh hơn, không khí sạch hơn**.')],
 subs=dict(
  t1=('The writer','v1','There is a special bus in my [neighbourhood].','Ở [khu phố] mình có một chiếc xe buýt đặc biệt.'),
  go=('The writer','n0','Put on your [yellow cap] and come with us!','Đội [mũ vàng] vào và đi cùng tụi mình nào!'),
  q1=('The writer','n1','Which one is our [walking bus]?','Đâu là [xe buýt đi bộ] của tụi mình?'),
  w1=('Gợi ý','w1','Not that one! Our bus has no [wheels].','Không phải xe đó! Xe của tụi mình không có [bánh].'),
  a1=('The writer','v2','It is a “walking bus”: a group of students who walk to school together.','Đó là “xe buýt đi bộ”: một nhóm học sinh cùng đi bộ tới trường.'),
  q2=('Mrs Thu','n2','The light is green. Hold the button to [walk to school]!','Đèn xanh rồi. Nhấn giữ nút để [đi bộ tới trường]!'),
  a3=('The writer','v3','At the big [crossroads], we wait for the green light and use the zebra crossing.','Ở [ngã tư] lớn, tụi mình chờ đèn xanh và đi trên vạch sang đường.'),
  q3=('Mrs Thu','n3','Do you know our bus? Open the [three cards]!','Em đã hiểu về xe buýt này chưa? Mở [ba thẻ] nhé!'),
  u0=('1. The stops','v4','On the way, we stop at three places, and more students [join] us.','Dọc đường, tụi mình dừng ở ba chỗ, và có thêm bạn [nhập vào].'),
  u1=('2. The rules','v5','We should walk on the [pavement] and hold hands with the younger children.','Tụi mình nên đi trên [vỉa hè] và nắm tay các em nhỏ hơn.'),
  u2=('3. The street','v6','Now the street is quieter, and the air is cleaner.','Bây giờ con đường yên tĩnh hơn, và không khí sạch hơn.'),
  fin=('The writer','v7','Last year I was often late, but now I am always on time because my friends are waiting for me!','Năm ngoái mình hay trễ, còn giờ mình luôn đúng giờ vì có bạn đang chờ!')),
 cfg=dict(sub='🚸 Yellow caps · 🚦 Green light · 🏫 School',start='JOIN THE WALKING BUS 🚸',startS='jingle',ask='🚌 Which one is the walking bus?',
  opts=[('STUDENTS IN YELLOW CAPS',1),('A BIG BUS WITH WHEELS',0)],okTag='✅ No wheels, no engine, no driver!',holdL='HOLD TO WALK TO SCHOOL 🚶',holdS='step',endS='schoolBell',
  stops=[(0,'6:30 · Bakery'),(.5,'Crossroads'),(1,'School')],doneTag='🏫 On time for school!',meter='🚶 WALKING',toSpots='ABOUT OUR BUS ▶',
  spots=[('1. THE STOPS','👋','👋 Three stops · more friends','u0'),('2. THE RULES','🤝','🤝 Pavement · hold hands · no phones','u1'),('3. THE STREET','🍃','🍃 Quieter street · cleaner air','u2')],
  card='🚸 THE WALKING BUS',items=[('🕡','6:30 at the bakery','cách trường khoảng một ki-lô-mét'),('🧢','Yellow caps','để tài xế dễ nhìn thấy'),('🚦','Green light + zebra crossing','qua ngã tư an toàn'),('🍃','No traffic jams','đường yên hơn, không khí sạch hơn')]))
# Dạng "Điền từ vào câu": các từ KHÔNG được làm đáp án nhiễu vì điền vào câu vẫn nghe hợp lý
NO={
'bai-48':{'neighbourhood':['pavement'],'wheels':['traffic jams','caps'],'engine':['pavement'],'caps':[],'join':['push'],'pavement':['zebra crossing'],'push':['join'],'crossroads':['zebra crossing'],'zebra crossing':['pavement','crossroads'],'traffic jams':[]},
}
for _k,_x in L.items():
    _v=[w for w,_,_ in _x['V']]; assert set(NO[_k])==set(_v),_k
    for _w,_n in NO[_k].items(): assert set(_n)<=set(_v)-{_w} and len(_v)-1-len(_n)>=3,(_k,_w)
