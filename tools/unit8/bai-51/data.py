# Bài 51, lớp 8, Unit 7: bài đọc viết mới hoàn toàn theo chủ đề Unit (không chép, không viết lại bài trong SGK/SBT Global Success 8).
# Cùng khuôn với tools/unit7/bai-48/data.py. Khối 8 dùng CLASSES = ['8'].
def tf(q,a,ev,x): return dict(type='tf',q=q,answer='True' if a else 'False',ev=ev,explain=('Đúng. ' if a else 'Sai. ')+x)
def gap(q,o,ev,x): return dict(type='gap',q=q,options=o,answer=o[0],ev=ev,explain=x)
def mc(q,o,ev,x): return dict(type='mc',q=q,options=o,answer=o[0],ev=ev,explain=x)
L={}
L['bai-51']=dict(dir='cangio',page='can-gio-forest',title='The Forest That Came Back',h1='CAN GIO · THE FOREST THAT CAME BACK',grade_unit='Unit 7: Environmental protection (Reading)',
 hook='Khu rừng ngập mặn ngay TP.HCM từng gần như biến mất: xắn quần lội bùn, giữ nút trồng cây và xem chim, khỉ trở về!',
 role='TÌNH NGUYỆN VIÊN CẦN GIỜ',emoji='🌱',voice='af_heart',
 S=['The Forest That Came Back',
 'Can Gio is a green area by the sea in Ho Chi Minh City.',
 'It is famous for its mangrove forest, where trees grow in salty water and mud.',
 'During the war, most of the forest was destroyed.',
 'For years, the land was almost empty, and there were very few birds.',
 'In 1978, people in the city began to plant the trees again.',
 'Many of the planters were young people and schoolchildren.',
 'As the trees grew, birds, fish and monkeys returned to the forest.',
 'In 2000, Can Gio became the first biosphere reserve in Viet Nam.',
 'Today, the forest protects the coast from big waves and strong winds.',
 'It also takes in carbon dioxide and gives the city cleaner air.',
 'Last month, our class went there to help.',
 'Before we started, a forest worker showed us how to put a young tree into the ground.',
 'We planted two hundred trees, and we did not stop until the tide came in.',
 'Then we picked up plastic bottles and bags along the river.',
 'My shoes were very dirty, but I felt proud when I looked at the young trees.'],
 P=[[1,2,3,4],[5,6,7,8],[9,10],[11,12,13,14,15]],
 V=[('mangrove','n.','cây đước, cây ngập mặn'),('salty','adj.','mặn'),('mud','n.','bùn'),('destroyed','V3 (destroy)','bị phá huỷ'),('returned','V-ed (return)','đã trở về'),
  ('biosphere reserve','n.','khu dự trữ sinh quyển'),('protects','v. (protect)','bảo vệ'),('coast','n.','bờ biển'),('carbon dioxide','n.','khí CO₂'),('tide','n.','thuỷ triều')],
 Q=[tf('Can Gio is in Ho Chi Minh City.',1,1,'Cần Giờ là vùng xanh ven biển **thuộc TP.HCM**.'),
  tf('Only old people planted the trees again.',0,6,'Nhiều người trồng rừng là **thanh niên và học sinh** (young people and schoolchildren).'),
  gap('People began to plant the forest again in ____.',['1978','1987','2000','1968'],5,'Người dân bắt đầu trồng lại rừng **năm 1978**.'),
  gap('The forest protects the coast from big ____ and strong winds.',['waves','trees','birds','boats'],9,'Rừng che chắn bờ biển khỏi **sóng lớn** (big waves) và gió mạnh.'),
  mc('What happened to the forest during the war?',['Most of it was destroyed.','It became bigger.','It became a park.','Nothing happened to it.'],3,'Trong chiến tranh, **phần lớn khu rừng bị phá huỷ**.'),
  mc('What did the class do after they planted the trees?',['They picked up plastic bottles and bags.','They swam in the river.','They fed the monkeys.','They cleaned their classroom.'],14,'Trồng cây xong, cả lớp **nhặt chai và túi nhựa** dọc bờ sông.'),
  tf('Mangrove trees can grow in salty water.',1,2,'Cây ngập mặn sống được trong **nước mặn và bùn** (salty water and mud).'),
  tf('Animals came back when the trees grew.',1,7,'Cây lớn lên thì **chim, cá và khỉ trở về** (returned).'),
  tf('Can Gio became a biosphere reserve in 1978.',0,8,'Năm 1978 là lúc bắt đầu trồng lại rừng, còn danh hiệu này có **năm 2000**.'),
  tf('The writer was unhappy because her shoes were dirty.',0,15,'Giày rất bẩn nhưng bạn ấy thấy **tự hào** (I felt proud).'),
  gap('The class planted two ____ trees.',['hundred','thousand','million','dozen'],13,'Cả lớp trồng **hai trăm** cây (two hundred trees).'),
  gap('A forest worker showed them what to do ____ they started.',['before','after','until','because'],12,'Bác kiểm lâm hướng dẫn **trước khi** (before) các bạn bắt đầu.'),
  gap('The forest takes in ____ and gives the city cleaner air.',['carbon dioxide','plastic bags','salty water','strong winds'],10,'Cây rừng hút **khí CO₂** (carbon dioxide) nên không khí sạch hơn.'),
  gap('They did not stop ____ the tide came in.',['until','during','so','or'],13,'**not … until**: mãi tới khi. Các bạn làm mãi tới lúc nước lên mới dừng.'),
  mc('What was the land like before people planted the trees again?',['Almost empty, with very few birds','Full of trees and monkeys','Full of houses and factories','Busy with tourists'],4,'Nhiều năm liền đất **gần như trống trơn** và rất ít chim.'),
  mc('What was special about Can Gio in 2000?',['It became the first biosphere reserve in Viet Nam.','It became a new city.','The war ended there.','The class planted trees there.'],8,'Năm 2000, đây là **khu dự trữ sinh quyển đầu tiên** của Việt Nam.'),
  mc('Who showed the class how to plant a young tree?',['A forest worker','Their teacher','A fisherman','An old student'],12,'Người hướng dẫn là **một bác làm nghề rừng** (a forest worker).'),
  mc('What does the title “The Forest That Came Back” mean?',['The forest was lost, but people helped it grow again.','The forest moved to another place.','The class visited the forest twice.','The birds left the forest.'],[3,5,7],'Rừng từng bị phá huỷ, sau đó **con người trồng lại** và muông thú trở về.')],
 subs=dict(
  t1=('Our class','v1','Can Gio is famous for its [mangrove] forest, where trees grow in salty water and mud.','Cần Giờ nổi tiếng với rừng [ngập mặn], nơi cây mọc trong nước mặn và bùn.'),
  go=('Lan','n0','Let’s help the forest in [Can Gio]!','Cùng góp sức cho rừng [Cần Giờ] nhé!'),
  q1=('Lan','n1','Where do [mangrove trees] grow?','[Cây ngập mặn] mọc ở đâu?'),
  w1=('Gợi ý','w1','No, not there! They like [salty water].','Không phải chỗ đó! Chúng sống ở [nước mặn].'),
  a1=('Our class','v2','During the war, most of the forest was [destroyed].','Trong chiến tranh, phần lớn khu rừng bị [phá huỷ].'),
  q2=('Forest worker','n2','The water is low now. Hold the button to [plant the young trees]!','Nước đang ròng. Nhấn giữ nút để [trồng cây non]!'),
  a3=('Our class','v3','We planted two hundred trees, and we did not stop until the [tide] came in.','Chúng mình trồng hai trăm cây và làm mãi tới khi [thuỷ triều] lên.'),
  q3=('Lan','n3','Why is this forest important? Open the [three cards]!','Vì sao khu rừng này quan trọng? Mở [ba thẻ] nhé!'),
  u0=('1. Animals','v4','As the trees grew, birds, fish and monkeys [returned] to the forest.','Khi cây lớn lên, chim, cá và khỉ [trở về] rừng.'),
  u1=('2. The coast','v5','Today, the forest [protects] the coast from big waves and strong winds.','Ngày nay, rừng [bảo vệ] bờ biển khỏi sóng lớn và gió mạnh.'),
  u2=('3. Clean air','v6','It also takes in [carbon dioxide] and gives the city cleaner air.','Rừng còn hút [khí CO₂] và cho thành phố không khí sạch hơn.'),
  fin=('Our class','v7','My shoes were very dirty, but I felt proud when I looked at the young trees.','Giày mình lấm lem, nhưng nhìn hàng cây non mình thấy tự hào.')),
 cfg=dict(sub='🌱 Mangroves · 🐒 Monkeys · 🌊 The coast',start='GO TO CAN GIO 🚌',startS='jingle',ask='🌱 Where do mangrove trees grow?',
  opts=[('IN SALTY WATER AND MUD',1),('ON HIGH, DRY MOUNTAINS',0)],okTag='✅ Salty water + mud',holdL='HOLD TO PLANT A TREE 🌱',holdS='plop',endS='cheer',
  stops=[(0,'Mud'),(.5,'100 trees'),(1,'200 trees')],doneTag='🌊 The tide is coming in!',meter='🌱 PLANTING',toSpots='WHY IS IT IMPORTANT? ▶',
  spots=[('1. ANIMALS','🐒','🐒 Birds, fish and monkeys returned','u0'),('2. THE COAST','🌊','🌊 Protects the coast','u1'),('3. CLEAN AIR','🍃','🍃 Takes in carbon dioxide','u2')],
  card='🌱 THE FOREST THAT CAME BACK',items=[('💔','Destroyed in the war','đất gần như trống, rất ít chim'),('🌱','Planted again from 1978','nhiều người trồng là học sinh'),('🏅','2000: biosphere reserve','khu đầu tiên của Việt Nam'),('🌊','Protects the coast','chắn sóng, chắn gió, lọc không khí')]))
# Dạng "Điền từ vào câu": các từ KHÔNG được làm đáp án nhiễu vì điền vào câu vẫn nghe hợp lý
NO={
'bai-51':{'mangrove':['salty','biosphere reserve'],'salty':[],'mud':['carbon dioxide'],'destroyed':['returned','salty'],'returned':[],'biosphere reserve':['mangrove','coast'],'protects':[],'coast':['mangrove','biosphere reserve','mud'],'carbon dioxide':['mud','tide'],'tide':['mud','carbon dioxide']},
}
for _k,_x in L.items():
    _v=[w for w,_,_ in _x['V']]; assert set(NO[_k])==set(_v),_k
    for _w,_n in NO[_k].items(): assert set(_n)<=set(_v)-{_w} and len(_v)-1-len(_n)>=3,(_k,_w)
