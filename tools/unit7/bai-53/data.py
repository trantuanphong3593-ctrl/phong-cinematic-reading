# Bài 53, lớp 7, Unit 7: bài đọc viết mới hoàn toàn theo chủ đề Unit (không chép, không viết lại bài trong SGK/SBT Global Success 7).
# Cùng khuôn với tools/unit7/bai-48/data.py. Khối 7 dùng CLASSES = ['7/1', '7/3', '7/7', '7'].
def tf(q,a,ev,x): return dict(type='tf',q=q,answer='True' if a else 'False',ev=ev,explain=('Đúng. ' if a else 'Sai. ')+x)
def gap(q,o,ev,x): return dict(type='gap',q=q,options=o,answer=o[0],ev=ev,explain=x)
def mc(q,o,ev,x): return dict(type='mc',q=q,options=o,answer=o[0],ev=ev,explain=x)
L={}
L['bai-53']=dict(dir='safety',page='road-safety-day',title='Officer for a Day',h1='ROAD SAFETY DAY · OFFICER FOR A DAY',grade_unit='Unit 7: Traffic (Reading)',
 hook='Cầm còi làm cảnh sát giao thông một ngày: bắt lỗi người đi bộ, người đi xe đạp và cả chiếc xe buýt bằng giấy trong sân trường!',
 role='CẢNH SÁT GIAO THÔNG NHÍ',emoji='🚦',voice='am_puck',
 S=['Officer for a Day',
 'Last Friday was Road Safety Day at our school.',
 'A police officer, Mr Dung, made a small town in our playground, with streets and traffic lights.',
 'He gave me a whistle and said, “Today you are the boss of this town!”',
 'First, Vy ran into the street without looking.',
 'I blew my whistle, and she went back to the pavement.',
 'This time, she looked left and right, waited for the green light and used the zebra crossing.',
 'Next, Tam rode past with one hand on his bike and two friends behind him.',
 '“That’s too dangerous!” I shouted.',
 'One friend got off, and Tam put on his helmet and used both hands.',
 'Before he turned left, he put out his arm to tell the other riders.',
 'Then came a big paper bus, and four boys were carrying it.',
 'Two students tried to get on before it stopped, and one girl put her arm out of the window.',
 'I blew my whistle again, and everybody laughed.',
 'Finally, Mr Dung showed us how to fasten a seatbelt in his car.',
 'Our town was only a game, but its rules can save our lives on real streets.'],
 P=[[1,2,3],[4,5,6],[7,8,9,10],[11,12,13],[14,15]],
 V=[('officer','n.','sĩ quan, cảnh sát'),('traffic lights','n. (số nhiều)','đèn giao thông'),('whistle','n.','cái còi'),('pavement','n.','vỉa hè'),('zebra crossing','n.','vạch sang đường cho người đi bộ'),
  ('dangerous','adj.','nguy hiểm'),('helmet','n.','mũ bảo hiểm'),('fasten','v.','thắt, cài (dây)'),('seatbelt','n.','dây an toàn'),('rules','n. (rule)','quy tắc, luật')],
 Q=[tf('Mr Dung is a police officer.',1,2,'Chú Dũng là **cảnh sát** (a police officer).'),
  tf('Vy looked carefully the first time she crossed the street.',0,4,'Lần đầu, Vy chạy ra đường **mà không nhìn** (without looking).'),
  gap('Vy waited for the ____ light before she crossed the street.',['green','red','yellow','blue'],6,'Lần thứ hai, Vy đợi **đèn xanh** rồi mới qua đường.'),
  gap('Tam put on his ____ and used both hands.',['helmet','seatbelt','whistle','bus'],9,'Đi xe đạp phải đội **mũ bảo hiểm** (helmet).'),
  mc('What was wrong when Tam rode past?',['He was carrying two friends.','He was too slow.','He was on the pavement.','He was using both hands.'],7,'Tâm chở **hai bạn phía sau** và chỉ cầm lái một tay.'),
  mc('Why did Tam put out his arm before he turned left?',['To tell the other riders','To say hello to his friends','To stop the bus','To take the whistle'],10,'Giơ tay ra là **để báo cho người khác biết** mình sắp rẽ.'),
  tf('The bus was made of paper.',1,11,'Đó là **chiếc xe buýt bằng giấy** do bốn bạn nam khiêng.'),
  tf('Everybody was angry when the writer blew the whistle again.',0,13,'Mọi người **đều cười** (everybody laughed).'),
  tf('The students learnt how to fasten a seatbelt.',1,14,'Chú Dũng **chỉ cách thắt dây an toàn** trên xe của chú.'),
  tf('The writer thinks road rules are only for games.',0,15,'Thị trấn là trò chơi, nhưng quy tắc **có thể cứu mạng người ngoài đường thật**.'),
  gap('Vy ran into the street without ____.',['looking','look','looks','to look'],4,'Sau giới từ **without** dùng V-ing.'),
  gap('We should cross the street at the zebra ____.',['crossing','light','street','belt'],6,'**zebra crossing**: vạch sang đường cho người đi bộ.'),
  gap('You ____ get on a bus before it stops.',['shouldn’t','should','must','can'],12,'Lên xe khi xe chưa dừng rất nguy hiểm: **shouldn’t**.'),
  gap('We should ____ our seatbelts when we are in a car.',['fasten','carry','blow','ride'],14,'**fasten a seatbelt**: thắt dây an toàn.'),
  mc('Where was the small town?',['In the school playground','In the city centre','At the police station','In Mr Dung’s car'],2,'Chú Dũng dựng thị trấn nhỏ **trong sân trường** (in our playground).'),
  mc('What did Mr Dung give the writer?',['A whistle','A helmet','A seatbelt','A paper bus'],3,'Chú đưa bạn ấy **một chiếc còi** (a whistle).'),
  mc('What did the girl on the paper bus do wrong?',['She put her arm out of the window.','She talked to the driver.','She sat on the floor.','She ran into the street.'],12,'Bạn ấy **thò tay ra ngoài cửa sổ** (put her arm out of the window).'),
  mc('What is the main idea of the story?',['Students learn road safety through a game.','A police officer buys a new car.','Tam wins a bike race.','Vy learns to drive a bus.'],[1,15],'Cả bài kể về cách học sinh **học an toàn giao thông qua trò chơi**.')],
 subs=dict(
  t1=('The writer','v1','Last Friday was Road Safety Day at our school.','Thứ Sáu tuần trước là Ngày An toàn giao thông ở trường mình.'),
  go=('Mr Dung','n0','Take this [whistle]. Today you are the boss of this town!','Cầm lấy [chiếc còi] này. Hôm nay cháu làm chủ thị trấn!'),
  q1=('Mr Dung','n1','Vy wants to cross the street. [Where] should she go?','Vy muốn qua đường. Bạn ấy nên đi [chỗ nào]?'),
  w1=('Gợi ý','w1','Stop! That is not safe. Look for the [white lines].','Dừng lại! Chỗ đó không an toàn. Tìm [các vạch trắng] xem.'),
  a1=('The writer','v2','Vy looked left and right, waited for the green light and used the [zebra crossing].','Vy nhìn trái, nhìn phải, đợi đèn xanh rồi đi trên [vạch sang đường].'),
  q2=('Mr Dung','n2','The light is green for Tam. Hold the button to [ride safely]!','Đèn xanh cho Tâm rồi. Nhấn giữ nút để [đạp xe an toàn]!'),
  a3=('The writer','v3','Before he turned left, he put out his arm to tell the other riders.','Trước khi rẽ trái, bạn ấy giơ tay ra để báo cho những người đi xe khác.'),
  q3=('Mr Dung','n3','Who needs your help? Open the [three cards]!','Ai cần cháu giúp? Mở [ba thẻ] nào!'),
  u0=('1. On foot','v4','I blew my whistle, and she went back to the [pavement].','Mình thổi còi, và bạn ấy quay lại [vỉa hè].'),
  u1=('2. On a bike','v5','One friend got off, and Tam put on his [helmet] and used both hands.','Một bạn xuống xe, còn Tâm đội [mũ bảo hiểm] và cầm lái bằng hai tay.'),
  u2=('3. In a car','v6','Finally, Mr Dung showed us how to [fasten] a seatbelt in his car.','Cuối cùng, chú Dũng chỉ tụi mình cách [thắt] dây an toàn trên xe của chú.'),
  fin=('The writer','v7','Our town was only a game, but its [rules] can save our lives on real streets.','Thị trấn chỉ là trò chơi, nhưng [quy tắc] của nó có thể cứu mạng tụi mình ngoài đường thật.')),
 cfg=dict(sub='🚦 Traffic lights · 🚲 A bike · 🚌 A paper bus',start='TAKE THE WHISTLE 🚦',startS='jingle',ask='🚶 Where should Vy cross the street?',
  opts=[('AT THE ZEBRA CROSSING',1),('BETWEEN TWO CARS',0)],okTag='✅ Look left, look right, green light!',holdL='HOLD TO RIDE SAFELY 🚲',holdS='step',endS='cheer',
  stops=[(0,'Helmet on'),(.5,'Both hands'),(1,'Arm out · turn left')],doneTag='🚲 A safe rider!',meter='🚲 RIDING',toSpots='CHECK THE TOWN ▶',
  spots=[('1. ON FOOT','🚶','🚶 Go back to the pavement!','u0'),('2. ON A BIKE','🚲','🚲 Helmet on, both hands','u1'),('3. IN A CAR','🚗','🚗 Fasten your seatbelt','u2')],
  card='🚦 OFFICER FOR A DAY',items=[('🚶','Vy: on foot','nhìn hai bên, đợi đèn xanh, đi đúng vạch'),('🚲','Tam: on a bike','đội mũ, hai tay cầm lái, giơ tay khi rẽ'),('🚌','The paper bus','đợi xe dừng, không thò tay ra ngoài'),('🚗','Mr Dung’s car','thắt dây an toàn')]))
# Dạng "Điền từ vào câu": các từ KHÔNG được làm đáp án nhiễu vì điền vào câu vẫn nghe hợp lý
NO={
'bai-53':{'officer':[],'traffic lights':['rules'],'whistle':['helmet'],'pavement':['zebra crossing','traffic lights'],'zebra crossing':['pavement','whistle'],'dangerous':[],'helmet':['whistle'],'fasten':[],'seatbelt':['helmet','whistle'],'rules':['traffic lights','officer']},
}
for _k,_x in L.items():
    _v=[w for w,_,_ in _x['V']]; assert set(NO[_k])==set(_v),_k
    for _w,_n in NO[_k].items(): assert set(_n)<=set(_v)-{_w} and len(_v)-1-len(_n)>=3,(_k,_w)
