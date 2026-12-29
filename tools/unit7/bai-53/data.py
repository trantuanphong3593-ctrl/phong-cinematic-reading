# Bài 53, lớp 7, Unit 8: Films. Bài đọc "Film review" (Posted by Mark) do thầy Phong đưa (29/12/2026), GIỮ NGUYÊN VĂN từng câu.
def tf(q,a,ev,x): return dict(type='tf',q=q,answer='True' if a else 'False',ev=ev,explain=('Đúng. ' if a else 'Sai. ')+x)
def gap(q,o,ev,x): return dict(type='gap',q=q,options=o,answer=o[0],ev=ev,explain=x)
def mc(q,o,ev,x): return dict(type='mc',q=q,options=o,answer=o[0],ev=ev,explain=x)
S=['Film Review: Harry Potter and the Sorcerer’s Stone',
 'Mon, Apr 20th',
 'Harry Potter and the Sorcerer’s Stone is a fantasy.',
 'Its director is Chris Columbus.',
 'It is the first of the Harry Potter film series.',
 'Daniel Radcliffe is one of the stars in the film.',
 'The film tells the story of Harry Potter.',
 'He’s a powerful wizard.',
 'He is a student at a school for wizards and learns about himself, his family, and the bad things happening around him.',
 'The film received a lot of good reviews.',
 'People say it’s a must-see for teens.',
 'I agree because the story is gripping and the acting is excellent.',
 'The music is also amazing.',
 'Although Harry Potter and the Sorcerer’s Stone is a little frightening at times, it is very interesting and full of action.',
 'Go and see it if you can.',
 'Posted by Mark at 5.30 p.m.']
SVI=['Bình luận phim: Harry Potter và Hòn đá Phù thủy',
 'Thứ Hai, ngày 20 tháng Tư',
 'Harry Potter và Hòn đá Phù thủy là một bộ phim giả tưởng.',
 'Đạo diễn phim là Chris Columbus.',
 'Đây là phim đầu tiên trong loạt phim Harry Potter.',
 'Daniel Radcliffe là một trong các diễn viên chính của phim.',
 'Phim kể về câu chuyện của Harry Potter.',
 'Cậu là một phù thủy tài giỏi, nhiều quyền năng.',
 'Cậu học ở một ngôi trường dành cho phù thủy và dần biết về chính mình, về gia đình và những chuyện xấu đang xảy ra quanh cậu.',
 'Bộ phim nhận được rất nhiều lời khen.',
 'Mọi người nói đây là phim mà tuổi teen nên xem.',
 'Mình đồng ý vì câu chuyện rất cuốn hút và diễn xuất thì xuất sắc.',
 'Âm nhạc cũng rất tuyệt.',
 'Tuy đôi lúc hơi đáng sợ, phim vẫn rất thú vị và nhiều pha hành động.',
 'Hãy đi xem nếu bạn có thể.',
 'Mark đăng lúc 5 giờ 30 chiều.']
DOC={0:'Film Review. Harry Potter, and the Sorcerer’s Stone.',1:'Monday, April twentieth.',15:'Posted by Mark, at five thirty p.m.'}   # chữ dùng để đọc
V=[('fantasy','n.','phim giả tưởng, kỳ ảo'),('director','n.','đạo diễn'),('film series','n.','loạt phim nhiều phần'),('stars','n. (star)','ngôi sao, diễn viên chính'),
 ('powerful','adj.','mạnh mẽ, nhiều quyền năng'),('wizard','n.','phù thủy (nam)'),('learns about','v. phr. (learn about)','tìm hiểu, biết về'),('bad things','n. phr.','những chuyện xấu, điều không hay'),
 ('reviews','n. (review)','bài bình luận, đánh giá'),('must-see','n.','phim rất đáng xem, nên xem'),('gripping','adj.','hấp dẫn, cuốn hút'),('excellent','adj.','xuất sắc'),('frightening','adj.','đáng sợ'),('full of action','adj. phr.','nhiều cảnh hành động')]
# 10 câu đầu là đề gốc: 4 trắc nghiệm + 3 True/False + 3 từ vựng. Mỗi lượt chơi rút 10 câu theo tỉ lệ này từ 30 câu.
Q=[mc('What kind of film is it?',['A fantasy.','A comedy.','A cartoon.','A documentary.'],2,'Câu đầu bài: phim là **một phim giả tưởng** (a fantasy).'),
 mc('Who is Chris Columbus?',['The director.','The main actor.','The writer of the review.','A student in the film.'],3,'“Its **director** is Chris Columbus”: ông là **đạo diễn**.'),
 mc('What does Harry learn about at school?',['Himself and his family.','Famous film directors.','Music and acting.','How to write reviews.'],8,'Harry biết về **chính mình, gia đình** và những chuyện xấu quanh cậu.'),
 mc('Why does Mark agree that teens should see the film?',['The story is gripping.','The tickets are cheap.','The film is very short.','He met the director.'],11,'Mark đồng ý **vì câu chuyện cuốn hút** và diễn xuất xuất sắc.'),
 tf('It is the first film of the Harry Potter film series.',1,4,'Đây là phim **đầu tiên** (the first) trong loạt phim.'),
 tf('The film received a lot of bad reviews.',0,9,'Phim nhận được nhiều **lời khen** (good reviews).'),
 tf('Mark thinks the music is boring.',0,12,'Mark thấy âm nhạc **rất tuyệt** (amazing).'),
 gap('Daniel Radcliffe is one of the ____ in the film.',['stars','reviews','teens','stories'],5,'Anh là một trong **các diễn viên chính** (stars).'),
 gap('The film is a little ____ at times, so some children may feel afraid.',['frightening','boring','funny','short'],13,'Làm người xem sợ (afraid) → **frightening**: đáng sợ.'),
 gap('The story is so ____ that you can’t stop watching.',['gripping','boring','slow','long'],11,'**Gripping**: hấp dẫn, không rời mắt được.'),
 # --- câu thêm để chơi lại không trùng ---
 mc('What is the text?',['A film review.','A school timetable.','A letter to a director.','A page from a cookbook.'],0,'Đây là bài **bình luận phim** (film review) do Mark đăng.'),
 mc('Who is Harry Potter in the film?',['A powerful wizard.','A film director.','A music teacher.','A cinema owner.'],7,'Harry là **một phù thủy nhiều quyền năng** (a powerful wizard).'),
 mc('Who is the film a must-see for?',['Teens.','Babies.','Doctors.','Drivers.'],10,'Mọi người nói phim rất đáng xem với **tuổi teen** (teens).'),
 mc('What does Mark say about the acting?',['It is excellent.','It is boring.','It is too slow.','It is terrible.'],11,'“The acting is **excellent**”: diễn xuất xuất sắc.'),
 mc('What time did Mark post the review?',['At 5.30 p.m.','At 5.30 a.m.','At 3.50 p.m.','At 8.20 p.m.'],15,'Cuối bài: đăng lúc **5.30 p.m.** (5 giờ 30 chiều).'),
 mc('What does Mark think of the film?',['Interesting and full of action.','Boring and too long.','Funny but too short.','Too frightening for teens.'],13,'Mark thấy phim **rất thú vị và nhiều hành động**.'),
 mc('What does Mark tell readers to do?',['Go and see the film.','Read the book first.','Meet the actors.','Make a new film.'],14,'“**Go and see it** if you can.”'),
 mc('Where does Harry study?',['At a school for wizards.','At a film school.','At a music school.','At a school for directors.'],8,'Harry học ở **trường dành cho phù thủy** (a school for wizards).'),
 tf('Harry is a student at a school for wizards.',1,8,'Harry là **học sinh trường phù thủy**.'),
 tf('Daniel Radcliffe is the director of the film.',0,5,'Daniel Radcliffe là **diễn viên**; đạo diễn là Chris Columbus.'),
 tf('Mark thinks the story is gripping.',1,11,'Mark khen câu chuyện **cuốn hút** (gripping).'),
 tf('Mark says the film is full of action.',1,13,'Bài viết: very interesting and **full of action**.'),
 tf('Mark says the film is never frightening.',0,13,'Mark nói phim **đôi lúc hơi đáng sợ** (a little frightening at times).'),
 tf('Mark tells readers not to see the film.',0,14,'Mark khuyên mọi người **đi xem** (go and see it).'),
 gap('Chris Columbus is the ____ of the film.',['director','star','wizard','review'],3,'Người chỉ đạo làm phim là **đạo diễn** (director).'),
 gap('Many people liked the film, so it received good ____.',['reviews','wizards','directors','schools'],9,'**Good reviews**: những lời khen, đánh giá tốt.'),
 gap('A film about magic and wizards is a ____.',['fantasy','documentary','review','director'],2,'Phim có phép thuật là phim **giả tưởng** (fantasy).'),
 gap('This film is a ____ for teens, so go and see it!',['must-see','director','wizard','school'],10,'**Must-see**: phim rất đáng xem.'),
 gap('____ the film is a little frightening, it is very interesting.',['Although','Because','So','But'],13,'Hai ý trái ngược nhau trong một câu: dùng **Although** (mặc dù).'),
 gap('The music in the film is ____, and Mark loves it.',['amazing','boring','terrible','awful'],12,'Mark khen nhạc phim **amazing** (tuyệt vời).')]
NO={'bai-53':{'fantasy':['must-see','wizard','film series','director'],'director':['stars','wizard'],'film series':['reviews','stars','fantasy'],'stars':['bad things','reviews','wizard'],'powerful':['frightening','excellent','gripping'],'wizard':['director','fantasy'],
 'learns about':[],'bad things':['reviews','fantasy','stars'],'reviews':['stars','film series','bad things'],'must-see':['fantasy','film series','wizard'],'gripping':['frightening','full of action','powerful','excellent'],'excellent':['powerful','gripping','frightening','full of action'],
 'frightening':['gripping','excellent','powerful','full of action'],'full of action':['gripping','excellent','powerful','frightening','must-see']}}
SAY=[('leo','t1','Hi! I’m Leo, the film director.','Chào em! Anh là Leo, đạo diễn phim đây.'),
 ('leo','t2','Choose a friend, and let’s read a film review together!','Hãy chọn một người bạn, rồi cùng đọc bài bình luận phim nhé!'),
 ('mina','hm','Hi, I’m Mina! I love films!','Chào bạn, mình là Mina! Mình mê phim lắm!'),
 ('ben','hb','Hi, I’m Ben! I love films!','Chào bạn, mình là Ben! Mình mê phim lắm!'),
 ('leo','q0','Quiet on set! Who is Chris Columbus?','Cả đoàn trật tự! Chris Columbus là ai?'),
 ('leo','w0','Cut! Daniel Radcliffe is one of the stars. Try again!','Cắt! Daniel Radcliffe mới là diễn viên chính. Thử lại nhé!'),
 ('leo','a0','That’s right! He is the director, just like me!','Đúng rồi! Ông ấy là đạo diễn, giống như anh vậy!'),
 ('leo','q1','Who is Harry Potter in this film?','Trong phim này, Harry Potter là ai?'),
 ('leo','w1','Cut! Harry goes to a school for wizards. Try again!','Cắt! Harry học ở trường phù thủy mà. Thử lại nhé!'),
 ('leo','a1','Yes! He is a powerful wizard and a student.','Đúng! Cậu ấy là phù thủy nhiều quyền năng và là học sinh.'),
 ('leo','q2','What does Mark think of the film?','Mark nghĩ gì về bộ phim?'),
 ('leo','w2','Cut! Mark likes this film a lot. Try again!','Cắt! Mark rất thích phim này mà. Thử lại nhé!'),
 ('leo','a2','Perfect! It is interesting and full of action. That’s a wrap!','Tuyệt! Phim thú vị và nhiều hành động. Đóng máy thôi!')]
SC=[dict(vi='CẢNH 1 · THÔNG TIN PHIM',head='The film',lines=[1,2,3,4,5],opts=[('THE DIRECTOR','Đạo diễn',1),('THE MAIN ACTOR','Diễn viên chính',0)]),
 dict(vi='CẢNH 2 · NỘI DUNG PHIM',head='The story',lines=[6,7,8],opts=[('A POWERFUL WIZARD AND A STUDENT','Phù thủy quyền năng, là học sinh',1),('A FILM DIRECTOR','Đạo diễn phim',0)]),
 dict(vi='CẢNH 3 · ĐÁNH GIÁ CỦA MARK',head='Mark’s review',lines=[9,10,11,12,13,14,15],opts=[('INTERESTING AND FULL OF ACTION','Thú vị và nhiều hành động',1),('BORING AND TOO SLOW','Chán và quá chậm',0)])]
import re
assert len(Q)==30 and [sum(q['type']==t for q in Q[:10]) for t in('mc','tf','gap')]==[4,3,3] and [sum(q['type']==t for q in Q) for t in('mc','tf','gap')]==[12,9,9]
for q in Q: assert 'options' not in q or len(set(q['options']))==4
assert len(S)==len(SVI); _v=[w for w,_,_ in V]; assert set(NO['bai-53'])==set(_v)
for _w,_n in NO['bai-53'].items(): assert set(_n)<=set(_v)-{_w} and len(_v)-1-len(_n)>=3
for w in _v: assert any(re.search(r'\b'+re.escape(w)+r'\b',s,re.I) for s in S),w
