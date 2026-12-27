# Bài 47, lớp 9, Unit 7: bài đọc viết mới hoàn toàn theo chủ đề Unit (không chép, không viết lại bài trong SGK/SBT Global Success 9).
# Cùng khuôn với tools/unit6/data.py. Lưu ý khi dựng: khối 9 dùng CLASSES = ['9/5', '9/12', '9'].
def tf(q,a,ev,x): return dict(type='tf',q=q,answer='True' if a else 'False',ev=ev,explain=('Đúng. ' if a else 'Sai. ')+x)
def gap(q,o,ev,x): return dict(type='gap',q=q,options=o,answer=o[0],ev=ev,explain=x)
def mc(q,o,ev,x): return dict(type='mc',q=q,options=o,answer=o[0],ev=ev,explain=x)
L={}
L['bai-47']=dict(dir='uyuni',page='mirror-of-salt',title='Walking on the Sky',h1='SALAR DE UYUNI · WALKING ON THE SKY',grade_unit='Unit 7: Natural wonders of the world (Reading)',
 hook='Mây trên đầu, mây dưới chân: lái xe qua cánh đồng muối lớn nhất thế giới ở Bolivia và đợi mưa biến mặt đất thành gương!',
 role='NHÀ THÁM HIỂM CÁNH ĐỒNG MUỐI',emoji='🪞',voice='bf_emma',
 S=['Walking on the Sky',
 'Imagine walking with clouds above your head and clouds under your feet.',
 'This is what visitors can experience at Salar de Uyuni in Bolivia, South America.',
 'It is the largest salt flat in the world, covering more than 10,000 square kilometres.',
 'It is more than 3,600 metres above sea level, so some visitors feel dizzy when they arrive.',
 'Thousands of years ago, there was a huge lake here.',
 'The water slowly evaporated and left a thick layer of salt behind.',
 'In the dry season, the ground is white and hard, and people can drive across it.',
 'From December to April, however, rain often covers the salt with shallow water.',
 'The place then turns into a giant mirror that reflects the sky.',
 'In the middle of the salt, there is a rocky hill called Incahuasi, where tall cactuses grow.',
 'Pink flamingos also come to the area to breed.',
 'Our guide, Rosa, asked me if I had any sunglasses.',
 'She explained that sunlight on the white salt could hurt my eyes.',
 'Before we left, I asked her whether she ever got bored with the view.',
 '“Never,” she said, “because the sky is different every day.”'],
 P=[[1,2,3,4],[5,6],[7,8,9],[10,11],[12,13,14,15]],
 V=[('salt flat','n.','cánh đồng muối'),('sea level','n.','mực nước biển'),('dizzy','adj.','chóng mặt'),('evaporated','V-ed (evaporate)','đã bốc hơi'),('layer','n.','lớp, tầng'),
  ('shallow','adj.','nông, cạn'),('reflects','v. (reflect)','phản chiếu'),('cactuses','n. (cactus)','cây xương rồng'),('flamingos','n. (flamingo)','chim hồng hạc'),('breed','v.','sinh sản')],
 Q=[tf('Salar de Uyuni is the largest salt flat in the world.',1,3,'Đây là **cánh đồng muối lớn nhất thế giới**, rộng hơn 10.000 km².'),
  tf('People can never drive on the salt.',0,7,'Vào mùa khô, mặt muối cứng và **có thể lái xe qua** (people can drive across it).'),
  gap('Some visitors feel ____ because the place is very high.',['dizzy','hungry','bored','angry'],4,'Nơi này cao hơn 3.600 m nên có người thấy **chóng mặt** (dizzy).'),
  gap('Thousands of years ago, there was a huge ____ here.',['lake','city','forest','road'],5,'Hàng nghìn năm trước, nơi đây là **một hồ nước khổng lồ** (a huge lake).'),
  mc('Why does the salt flat look like a mirror?',['Rain covers the salt with shallow water.','The salt is made of glass.','People clean it every day.','The ground is black in winter.'],[8,9],'Mưa phủ lên muối **một lớp nước nông**, lớp nước này phản chiếu bầu trời.'),
  mc('When is the best time to see the mirror?',['From December to April','In the dry season','Only in July','In August and September'],[8,9],'Mùa mưa **từ tháng Mười hai đến tháng Tư** mới có lớp nước làm gương.'),
  tf('Salar de Uyuni is in South America.',1,2,'Salar de Uyuni nằm ở **Bolivia, Nam Mỹ**.'),
  tf('No plants can grow at Incahuasi.',0,10,'Trên đồi Incahuasi có **xương rồng cao** (tall cactuses) mọc.'),
  tf('Rosa told the writer that the sunlight there could hurt people’s eyes.',1,13,'Rosa giải thích **ánh nắng trên muối trắng có thể hại mắt**.'),
  tf('Rosa is bored with the view.',0,15,'Rosa trả lời **“Never”**, vì bầu trời mỗi ngày một khác.'),
  gap('The water slowly ____ and left a thick layer of salt.',['evaporated','reflected','arrived','covered'],6,'Nước **bốc hơi** (evaporated), để lại lớp muối dày.'),
  gap('I asked her ____ she ever got bored with the view.',['whether','that','what','unless'],14,'Tường thuật câu hỏi Yes/No dùng **whether** hoặc if.'),
  gap('Rosa asked me if I ____ any sunglasses.',['had','have had','will have','having'],12,'“Do you have …?” khi tường thuật lùi thì thành **had**.'),
  gap('There is a rocky hill ____ tall cactuses grow.',['where','which','who','whose'],10,'Thay cho nơi chốn (a rocky hill) dùng **where**.'),
  mc('What is Incahuasi?',['A rocky hill in the middle of the salt','A small town near the lake','A kind of pink bird','The name of the guide'],10,'Incahuasi là **ngọn đồi đá** nằm giữa cánh đồng muối.'),
  mc('Why do flamingos come to the area?',['To breed','To drink salt','To escape from people','To find cactuses'],11,'Hồng hạc tới đây để **sinh sản** (to breed).'),
  mc('What does “it” in “people can drive across it” mean?',['The ground','The lake','The rain','The mirror'],7,'“it” chỉ **mặt đất** (the ground) đã được nhắc ngay trước đó.'),
  mc('Why does the writer say visitors can have clouds “under their feet”?',['The water on the ground reflects the sky.','The salt flat is above the clouds.','They are flying in a plane.','There is a lot of smoke.'],[1,8,9],'Mây “dưới chân” thật ra là **hình phản chiếu** trên lớp nước.')],
 subs=dict(
  t1=('The traveller','v1','Imagine walking with clouds above your head and clouds under your feet.','Hãy tưởng tượng bạn đi giữa mây trên đầu và mây dưới chân.'),
  go=('Rosa','n0','Welcome to [Bolivia]! I am Rosa, your guide.','Chào mừng tới [Bolivia]! Mình là Rosa, hướng dẫn viên của bạn.'),
  q1=('Rosa','n1','The ground here is white. Is it snow or [salt]?','Mặt đất ở đây trắng xoá. Đó là tuyết hay [muối]?'),
  w1=('Gợi ý','w1','It isn’t snow! There was a [huge lake] here long ago.','Không phải tuyết! Ngày xưa ở đây có một [hồ nước khổng lồ].'),
  a1=('The traveller','v2','The water slowly [evaporated] and left a thick layer of salt behind.','Nước từ từ [bốc hơi] và để lại một lớp muối dày.'),
  q2=('Rosa','n2','The ground is dry. Hold the button to [drive across the salt]!','Mặt đất khô rồi. Nhấn giữ nút để [lái xe qua cánh đồng muối]!'),
  a3=('The traveller','v3','It is the largest [salt flat] in the world, covering more than 10,000 square kilometres.','Đây là [cánh đồng muối] lớn nhất thế giới, rộng hơn 10.000 ki-lô-mét vuông.'),
  q3=('Rosa','n3','Look at my [three photos]!','Xem [ba tấm ảnh] của mình này!'),
  u0=('1. The mirror','v4','The place then turns into a giant mirror that [reflects] the sky.','Nơi này khi đó biến thành tấm gương khổng lồ [phản chiếu] bầu trời.'),
  u1=('2. The hill','v5','In the middle of the salt, there is a rocky hill called Incahuasi, where tall [cactuses] grow.','Giữa cánh đồng muối có ngọn đồi đá Incahuasi, nơi [xương rồng] cao mọc.'),
  u2=('3. The birds','v6','Pink [flamingos] also come to the area to breed.','[Hồng hạc] cũng tới vùng này để sinh sản.'),
  fin=('Rosa','v7','Never, because the sky is different every day.','Không bao giờ chán, vì bầu trời mỗi ngày một khác.')),
 cfg=dict(sub='🧂 Salt · 🪞 A giant mirror · 🦩 Flamingos',start='TRAVEL TO BOLIVIA ✈️',startS='jingle',ask='🧂 Why is the ground white?',
  opts=[('IT IS COVERED WITH SALT',1),('IT IS COVERED WITH SNOW',0)],okTag='✅ An old lake left the salt behind',holdL='HOLD TO DRIVE ACROSS THE SALT 🚙',holdS='step',endS='shutter',
  stops=[(0,'Start'),(.5,'10,000 km²'),(1,'Incahuasi')],doneTag='🌵 A hill in a sea of salt!',meter='🚙 DRIVING',toSpots='SEE THE PHOTOS ▶',
  spots=[('1. THE MIRROR','🪞','🪞 December–April · shallow water','u0'),('2. THE HILL','🌵','🌵 Tall cactuses at Incahuasi','u1'),('3. THE BIRDS','🦩','🦩 Flamingos come to breed','u2')],
  card='🪞 WALKING ON THE SKY',items=[('🧂','The largest salt flat','hơn 10.000 km², ở Bolivia'),('⛰️','3,600+ metres high','có người thấy chóng mặt'),('🌧️','Rain makes the mirror','từ tháng Mười hai đến tháng Tư'),('🕶️','Bring sunglasses','nắng trên muối trắng có thể hại mắt')]))
# Dạng "Điền từ vào câu": các từ của bài KHÔNG được làm đáp án nhiễu vì điền vào câu vẫn nghe hợp lý
NO={
'bai-47':{'salt flat':['layer'],'sea level':[],'dizzy':['shallow'],'evaporated':[],'layer':[],'shallow':[],'reflects':[],'cactuses':['flamingos'],'flamingos':['cactuses'],'breed':[]},
}
for _k,_x in L.items():
    _v=[w for w,_,_ in _x['V']]; assert set(NO[_k])==set(_v),_k
    for _w,_n in NO[_k].items(): assert set(_n)<=set(_v)-{_w} and len(_v)-1-len(_n)>=3,(_k,_w)
