# Bài 50, lớp 8, Unit 6: bài đọc viết mới hoàn toàn theo chủ đề Unit (không chép, không viết lại bài trong SGK/SBT Global Success 8).
# Cùng khuôn với tools/unit7/bai-48/data.py. Khối 8 dùng CLASSES = ['8'].
def tf(q,a,ev,x): return dict(type='tf',q=q,answer='True' if a else 'False',ev=ev,explain=('Đúng. ' if a else 'Sai. ')+x)
def gap(q,o,ev,x): return dict(type='gap',q=q,options=o,answer=o[0],ev=ev,explain=x)
def mc(q,o,ev,x): return dict(type='mc',q=q,options=o,answer=o[0],ev=ev,explain=x)
L={}
L['bai-50']=dict(dir='ger',page='week-in-a-ger',title='A Week in a Ger',h1='A WEEK IN A GER · MONGOLIA',grade_unit='Unit 6: Lifestyles (Reading)',
 hook='Bỏ điện thoại lại, tới thảo nguyên Mông Cổ: giữ nút dựng căn lều tròn, vắt sữa dê lúc 5 giờ sáng và học phép lịch sự của người du mục!',
 role='KHÁCH CỦA THẢO NGUYÊN',emoji='⛺',voice='bf_emma',
 S=['A Week in a Ger',
 'Last summer, I spent a week with a nomadic family in Mongolia.',
 'Their home is a ger, a round white tent with a small wooden door.',
 'It is made of wood and covered with felt, a thick cloth made from sheep’s wool.',
 'The family keeps sheep, goats and horses, so they have to look for fresh grass.',
 'They move to a new place about four times a year.',
 'On my second day, it was time to move.',
 'Everyone helped, and we took the ger down in about an hour.',
 'When we reached the new place, we put it up again before dinner.',
 'Life there was very different from my life in the city.',
 'Every morning, I got up at five o’clock and helped Tuya, the daughter, milk the goats.',
 'There was no Internet, so in the evening the family sang songs and told stories.',
 '“If you visit a ger, don’t step on the doorstep,” Tuya told me.',
 '“If guests come, we always give them a bowl of hot tea,” she added.',
 'I missed my phone at first, but after a few days I forgot about it.',
 'If I have a chance, I will go back next summer.'],
 P=[[1,2,3],[4,5,6,7,8],[9,10,11],[12,13],[14,15]],
 V=[('nomadic','adj.','du mục, nay đây mai đó'),('tent','n.','lều'),('felt','n.','vải nỉ dày làm từ lông thú'),('wool','n.','len, lông cừu'),('reached','V-ed (reach)','đã tới nơi'),
  ('milk the goats','v. phr.','vắt sữa dê'),('doorstep','n.','bậc cửa, ngưỡng cửa'),('guests','n. (guest)','khách'),('missed','V-ed (miss)','đã nhớ, thấy thiếu'),('chance','n.','cơ hội')],
 Q=[tf('The writer spent a week with a family in Mongolia.',1,1,'Tác giả ở **một tuần** (a week) với một gia đình du mục.'),
  tf('The family lives in the same place all year.',0,5,'Họ chuyển chỗ khoảng **bốn lần một năm** (about four times a year).'),
  gap('Felt is made from sheep’s ____.',['wool','milk','grass','wood'],3,'Vải nỉ làm từ **lông cừu** (sheep’s wool).'),
  gap('Tuya’s family gives every guest a bowl of hot ____.',['tea','soup','rice','water'],13,'Khách tới nhà luôn được mời **một bát trà nóng** (hot tea).'),
  mc('Why does the family have to move?',['To find fresh grass for their animals','To be near a big city','To get the Internet','To visit their friends'],4,'Nhà nuôi cừu, dê, ngựa nên phải đi **tìm cỏ non** (look for fresh grass).'),
  mc('What did the family do in the evening?',['They sang songs and told stories.','They watched films.','They milked the goats.','They played games on the phone.'],11,'Không có Internet nên buổi tối cả nhà **hát và kể chuyện**.'),
  tf('A ger has a wooden door.',1,2,'Lều có **một cánh cửa gỗ nhỏ** (a small wooden door).'),
  tf('It took a whole day to take the ger down.',0,7,'Mọi người dỡ lều chỉ trong **khoảng một giờ** (about an hour).'),
  tf('Guests should not step on the doorstep of a ger.',1,12,'Tuya dặn **đừng giẫm lên ngưỡng cửa** (don’t step on the doorstep).'),
  tf('The writer does not want to visit Mongolia again.',0,15,'Nếu có cơ hội, tác giả **sẽ quay lại** vào mùa hè tới.'),
  gap('A ger is a round white ____.',['tent','boat','horse','cloth'],2,'Ger là một **căn lều** (tent) tròn màu trắng.'),
  gap('They put the ger up again ____ dinner.',['before','during','without','between'],8,'Lều được dựng lại **trước** (before) bữa tối.'),
  gap('Life there was very different ____ life in the city.',['from','of','at','in'],9,'Cấu trúc **different from**: khác với.'),
  gap('If the writer ____ a chance, she will go back next summer.',['has','will have','had','having'],15,'Câu điều kiện loại 1: mệnh đề **if** dùng thì hiện tại đơn (has).'),
  mc('What time did the writer get up every morning?',['At five o’clock','At six o’clock','At seven o’clock','At eight o’clock'],10,'Sáng nào tác giả cũng dậy **lúc năm giờ**.'),
  mc('Who is Tuya?',['The daughter of the family','The writer’s sister','An English teacher','A guest from the city'],10,'Tuya là **con gái** (the daughter) của gia đình du mục.'),
  mc('How did the writer feel about her phone after a few days?',['She forgot about it.','She missed it more.','She wanted a new one.','She lost it.'],14,'Lúc đầu thì nhớ, nhưng sau vài ngày tác giả **quên hẳn** nó (I forgot about it).'),
  mc('What is the passage mainly about?',['A week with a nomadic family','How to make cloth from wool','The best food in Mongolia','A horse race in summer'],1,'Cả bài kể về **một tuần sống cùng gia đình du mục**.')],
 subs=dict(
  t1=('The writer','v1','Last summer, I spent a week with a [nomadic] family in Mongolia.','Hè năm ngoái, mình ở một tuần với một gia đình [du mục] ở Mông Cổ.'),
  go=('Lan','n0','Let’s visit a [ger] in Mongolia!','Cùng tới thăm một [căn lều ger] ở Mông Cổ nào!'),
  q1=('Lan','n1','Which one is a ger? Find the [round white tent]!','Đâu là ger? Hãy tìm [căn lều tròn màu trắng]!'),
  w1=('Gợi ý','w1','Not that one! A ger is round and covered with [felt].','Chưa đúng! Ger hình tròn và phủ [vải nỉ].'),
  a1=('The writer','v2','Their home is a ger, a round white [tent] with a small wooden door.','Nhà của họ là ger, một căn [lều] tròn màu trắng có cánh cửa gỗ nhỏ.'),
  q2=('Tuya','n2','We are at the new place. Hold the button to [put up the ger]!','Tới chỗ mới rồi. Nhấn giữ nút để [dựng lều]!'),
  a3=('The writer','v3','When we [reached] the new place, we put it up again before dinner.','Khi [tới] chỗ mới, chúng mình dựng lều lại trước bữa tối.'),
  q3=('Lan','n3','Open the [three cards] about life in a ger!','Mở [ba thẻ] về cuộc sống trong lều nhé!'),
  u0=('1. Morning','v4','Every morning, I got up at five o’clock and helped Tuya, the daughter, [milk the goats].','Sáng nào mình cũng dậy lúc năm giờ và giúp Tuya, con gái chủ nhà, [vắt sữa dê].'),
  u1=('2. Evening','v5','There was no Internet, so in the evening the family sang songs and told stories.','Không có Internet nên buổi tối cả nhà hát và kể chuyện.'),
  u2=('3. Manners','v6','If you visit a ger, don’t step on the [doorstep].','Nếu tới thăm một căn ger, đừng giẫm lên [ngưỡng cửa].'),
  fin=('The writer','v7','If I have a [chance], I will go back next summer.','Nếu có [cơ hội], mình sẽ quay lại vào mùa hè tới.')),
 cfg=dict(sub='⛺ A ger · 🐐 Goats · 🌾 Fresh grass',start='GO TO MONGOLIA 🐎',startS='jingle',ask='⛺ Which one is a ger?',
  opts=[('THE ROUND WHITE TENT',1),('THE TALL BRICK HOUSE',0)],okTag='✅ Wood + felt from sheep’s wool',holdL='HOLD TO PUT UP THE GER 🔨',holdS='pop',endS='cheer',
  stops=[(0,'Wood'),(.5,'Felt'),(1,'Home')],doneTag='⛺ Ready before dinner!',meter='🔨 BUILDING',toSpots='LIFE IN A GER ▶',
  spots=[('1. MORNING','🐐','🐐 5:00 · milk the goats','u0'),('2. EVENING','🎶','🎶 No Internet · songs and stories','u1'),('3. MANNERS','🚪','🚪 Don’t step on the doorstep','u2')],
  card='📖 A WEEK IN A GER',items=[('⛺','A round white tent','khung gỗ, phủ vải nỉ từ lông cừu'),('🐑','Moves 4 times a year','đi tìm cỏ non cho cừu, dê, ngựa'),('🎶','No Internet','buổi tối hát và kể chuyện'),('🍵','Hot tea for guests','khách tới luôn có trà nóng')]))
# Dạng "Điền từ vào câu": các từ KHÔNG được làm đáp án nhiễu vì điền vào câu vẫn nghe hợp lý
NO={
'bai-50':{'nomadic':[],'tent':['doorstep'],'felt':['wool','tent'],'wool':['felt'],'reached':['missed'],'milk the goats':[],'doorstep':['felt','wool','guests','tent'],'guests':[],'missed':['reached'],'chance':['tent']},
}
for _k,_x in L.items():
    _v=[w for w,_,_ in _x['V']]; assert set(NO[_k])==set(_v),_k
    for _w,_n in NO[_k].items(): assert set(_n)<=set(_v)-{_w} and len(_v)-1-len(_n)>=3,(_k,_w)
