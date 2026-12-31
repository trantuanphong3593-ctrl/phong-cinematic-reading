# Bài 58, LỚP 7 · Unit 7: Traffic. Bài đọc "Getting Around in Hong Kong" do thầy Phong đưa (31/12/2026), GIỮ NGUYÊN VĂN từng câu.
def tf(q,a,ev,x): return dict(type='tf',q=q,answer='True' if a else 'False',ev=ev,explain=('Đúng. ' if a else 'Sai. ')+x)
def voc(q,o,ev,x): return dict(type='cloze',q=q,options=o,answer=o[0],ev=ev,explain=x)   # từ vựng & so sánh hơn
def mc(q,o,ev,x): return dict(type='mc',q=q,options=o,answer=o[0],ev=ev,explain=x)
S=['Getting Around in Hong Kong',
 'When you are in Hong Kong, you can go about by taxi, by tram, by bus, or by underground.',
 'I prefer the underground because it is fast, easy and cheap.',
 'There are many trams and buses in Hong Kong, and one cannot drive on the road quickly and without stopping many times.',
 'The underground is therefore usually quicker than taxis or buses.',
 'If you do not know Hong Kong very well, it is very difficult to find the bus you want.',
 'You can take a taxi, but it is more expensive than the underground or a bus.',
 'At the underground you can find good maps that tell you the station names and show you how to get to them, so that it is easy to find your way.']
SVI=['Đi lại ở Hồng Kông',
 'Khi ở Hồng Kông, bạn có thể đi lại bằng taxi, xe điện, xe buýt hoặc tàu điện ngầm.',
 'Tôi thích tàu điện ngầm hơn vì nó nhanh, dễ đi và rẻ.',
 'Ở Hồng Kông có rất nhiều xe điện và xe buýt, nên không ai có thể lái xe nhanh trên đường mà không phải dừng lại nhiều lần.',
 'Vì vậy, tàu điện ngầm thường nhanh hơn taxi hoặc xe buýt.',
 'Nếu bạn không rành Hồng Kông thì rất khó tìm được chuyến xe buýt mình cần.',
 'Bạn có thể đi taxi, nhưng taxi đắt hơn tàu điện ngầm hoặc xe buýt.',
 'Ở ga tàu điện ngầm có những tấm bản đồ rất tốt, cho bạn biết tên các ga và chỉ cách đi tới đó, nên bạn dễ dàng tìm được đường.']
DOC={}
V=[('go about','phr. v.','đi lại, đi đây đi đó'),('tram','n.','xe điện (chạy trên đường ray trong phố)'),('underground','n.','tàu điện ngầm'),('prefer','v.','thích hơn'),
 ('without stopping','prep. phr. (without + V-ing)','mà không dừng lại'),('therefore','adv.','vì vậy, do đó'),('quicker','adj. (so sánh hơn của quick)','nhanh hơn'),('difficult','adj.','khó'),
 ('more expensive','adj. (so sánh hơn của expensive)','đắt hơn'),('station names','n. phr.','tên các nhà ga'),('show you how to get to','v. phr.','chỉ cho bạn cách đi tới'),('find your way','v. phr.','tìm được đường đi')]
# 10 câu đầu: 4 trắc nghiệm + 3 True/False + 3 từ vựng, so sánh hơn (đúng tỉ lệ thầy yêu cầu). Mỗi lượt chơi rút 10 câu theo tỉ lệ này từ 30 câu.
Q=[mc('How can you go about in Hong Kong?',['By taxi, tram, bus or underground.','By bicycle, boat, train or plane.','Only by taxi and by underground.','Only on foot or by motorbike.'],1,'Bài kể bốn cách: **by taxi, by tram, by bus, by underground**.'),
 mc('Why does the writer prefer the underground?',['It is fast, easy and cheap.','It is quiet, clean and new.','It is slow but comfortable.','It is near the writer’s house.'],2,'“Because it is **fast, easy and cheap**.”'),
 mc('Which one is more expensive than the underground or a bus?',['A taxi.','A tram.','A map.','A bike.'],6,'**Taxi** đắt hơn tàu điện ngầm và xe buýt (more expensive).'),
 mc('What can you find at the underground?',['Good maps with station names.','Guides who carry your bags.','Free tickets for all visitors.','Taxis that wait for tourists.'],7,'Ở ga có **good maps**, ghi tên các ga (station names).'),
 tf('The underground is usually quicker than taxis or buses.',1,4,'Tàu điện ngầm thường **quicker than taxis or buses**.'),
 tf('It is easy for new visitors to find the right bus.',0,5,'Người chưa rành Hồng Kông thấy **rất khó** (very difficult) tìm đúng xe buýt.'),
 tf('There are only a few trams and buses in Hong Kong.',0,3,'Ở đó có **rất nhiều** xe điện và xe buýt (many trams and buses).'),
 voc('What does “go about” mean?',['travel around','stay at home','go to sleep','look for a job'],1,'**go about** = travel around: đi lại, đi đây đi đó.'),
 voc('The underground is ____ than a bus.',['quicker','quick','quickest','more quick'],4,'Tính từ ngắn: **quick → quicker than**.'),
 voc('A taxi is ____ than a bus.',['more expensive','expensiver','most expensive','expensive'],6,'Tính từ dài: **more + expensive + than**.'),
 # --- câu thêm để chơi lại không trùng ---
 mc('Why can’t people drive quickly on the road?',['There are many trams and buses.','There are no roads in the city.','All the taxis are old and slow.','All the drivers are new visitors.'],3,'Đường có **nhiều xe điện và xe buýt** nên phải dừng nhiều lần.'),
 mc('What is difficult if you do not know Hong Kong very well?',['Finding the bus you want.','Reading the underground maps.','Buying something nice to eat.','Paying the driver of a taxi.'],5,'Rất khó **tìm được chuyến xe buýt mình cần** (find the bus you want).'),
 mc('What do the maps at the underground tell you?',['The station names.','The bus prices.','The taxi numbers.','The weather today.'],7,'Bản đồ cho biết **tên các ga** (the station names).'),
 mc('Why is it easy to find your way at the underground?',['Because there are good maps.','Because there is only one station.','Because the trains are very slow.','Because a taxi driver helps you.'],7,'Nhờ có **bản đồ tốt** (good maps).'),
 mc('What does “them” in “how to get to them” refer to?',['the stations','the maps','the buses','the taxis'],7,'**them** thay cho các nhà ga vừa nhắc tới (the station names).'),
 mc('You are new to Hong Kong and want to save money. What does the writer think is best?',['The underground.','A taxi.','A rented car.','A private boat.'],[2,6],'Tác giả thích **tàu điện ngầm** vì nhanh, dễ đi và rẻ.'),
 mc('What must a driver in Hong Kong do many times on the road?',['Stop.','Turn back.','Buy a ticket.','Ask the way.'],3,'Không thể lái mà **không dừng lại nhiều lần** (without stopping many times).'),
 mc('What is the text mainly about?',['Ways to travel in Hong Kong.','The history of Hong Kong trams.','How to become a taxi driver.','A famous bus station in the city.'],[1,2],'Cả bài nói về **các cách đi lại ở Hồng Kông**.'),
 tf('The writer likes taxis best.',0,2,'Tác giả thích **tàu điện ngầm** hơn (I prefer the underground).'),
 tf('You can travel by tram in Hong Kong.',1,1,'Có thể đi lại **by tram**.'),
 tf('A bus costs more than a taxi.',0,6,'Ngược lại: **taxi đắt hơn** xe buýt.'),
 tf('The maps show you how to get to the stations.',1,7,'Bản đồ **chỉ cách đi tới** các ga (show you how to get to them).'),
 tf('Drivers in Hong Kong often have to stop on the road.',1,3,'Đường đông nên phải **dừng nhiều lần**.'),
 tf('The writer thinks the underground is expensive.',0,2,'Tác giả nói tàu điện ngầm **rẻ** (cheap).'),
 voc('What does “therefore” mean?',['for this reason','at the same time','a long time ago','on the other hand'],4,'**therefore** = for this reason: vì vậy.'),
 voc('Which word is the opposite of “difficult”?',['easy','quick','cheap','many'],[5,7],'**difficult** (khó) ↔ **easy** (dễ).'),
 voc('The train that runs under the city is called the ____.',['underground','tram','taxi','bus'],1,'**underground**: tàu điện ngầm.'),
 voc('Take this map with you. It helps you ____.',['find your way','go to sleep','cook dinner','stop the bus'],7,'**find your way**: tìm được đường đi.'),
 voc('I ____ trams to buses because I love the view.',['prefer','quicker','without','therefore'],2,'**prefer A to B**: thích A hơn B.'),
 voc('This train goes to the airport ____ at any station.',['without stopping','without stop','without to stop','without stopped'],3,'**without + V-ing**: mà không làm gì.')]
NO={'bai-58':{'go about':['find your way','prefer'],'tram':['underground'],'underground':['tram'],'prefer':['go about'],'without stopping':['therefore'],'therefore':['without stopping'],'quicker':['more expensive','difficult'],'difficult':['quicker','more expensive'],
 'more expensive':['quicker','difficult'],'station names':[],'show you how to get to':['prefer'],'find your way':['go about','prefer']}}
SAY=[('ken','t1','Hello! I’m Ken, your guide in Hong Kong.','Xin chào! Mình là Ken, hướng dẫn viên của bạn ở Hồng Kông.'),
 ('mina','t2','Hi, I’m Mina! How can we get around this big city?','Chào bạn, mình là Mina! Tụi mình đi lại trong thành phố lớn này bằng gì nhỉ?'),
 ('ken','hh','Let’s find out. Follow me!','Cùng tìm hiểu nhé. Đi theo mình nào!'),
 ('ken','q0','Why does the writer like the underground?','Vì sao tác giả thích tàu điện ngầm?'),
 ('ken','w0','Oh no! It isn’t slow, and it isn’t expensive. Try again!','Ôi không! Tàu không chậm, cũng không đắt. Thử lại nhé!'),
 ('ken','a0','Yes! Fast, easy and cheap. Let’s go down to the platform!','Đúng rồi! Nhanh, dễ đi và rẻ. Mình xuống sân ga nào!'),
 ('ken','q1','Which one is more expensive than the underground and a bus?','Phương tiện nào đắt hơn tàu điện ngầm và xe buýt?'),
 ('ken','w1','Careful! The underground is cheap. Try again!','Cẩn thận nhé! Tàu điện ngầm rẻ mà. Thử lại nào!'),
 ('ken','a1','Correct! A taxi costs more. Now, let’s find a map!','Chính xác! Taxi tốn tiền hơn. Giờ mình đi tìm bản đồ nhé!'),
 ('ken','q2','What helps you find your way at the underground?','Ở ga tàu điện ngầm, thứ gì giúp bạn tìm đường?'),
 ('mina','w2','Oh, I don’t want to get lost! Try again!','Ôi, mình không muốn bị lạc đâu! Thử lại nhé!'),
 ('ken','a2','Well done! Now you can get around Hong Kong!','Giỏi lắm! Giờ bạn đi khắp Hồng Kông được rồi!')]
SC=[dict(vi='CẢNH 1 · ĐƯỜNG PHỐ HỒNG KÔNG',head='On the streets of Hong Kong',lines=[1,2,3],opts=[('FAST, EASY AND CHEAP','Nhanh, dễ đi và rẻ',1),('SLOW AND EXPENSIVE','Chậm và đắt',0)]),
 dict(vi='CẢNH 2 · SÂN GA TÀU ĐIỆN NGẦM',head='Speed and cost',lines=[4,5,6],opts=[('TAXI','Xe taxi',1),('UNDERGROUND','Tàu điện ngầm',0)]),
 dict(vi='CẢNH 3 · BẢN ĐỒ NHÀ GA',head='Find your way',lines=[7],opts=[('GOOD MAPS','Những tấm bản đồ tốt',1),('LUCKY GUESSES','Đoán đại cho may',0)])]
import re
assert len(Q)==30 and [sum(q['type']==t for q in Q[:10]) for t in('mc','tf','cloze')]==[4,3,3] and [sum(q['type']==t for q in Q) for t in('mc','tf','cloze')]==[12,9,9]
for q in Q: assert 'options' not in q or len(set(q['options']))==4
assert len(S)==len(SVI); _v=[w for w,_,_ in V]; assert set(NO['bai-58'])==set(_v)
for _w,_no in NO['bai-58'].items(): assert set(_no)<=set(_v)-{_w} and len(_v)-1-len(_no)>=3
for w in _v: assert any(re.search(r'\b'+re.escape(w)+r'\b',s,re.I) for s in S),w
