const fs=require('fs'),D=require('docx');const {Paragraph:P,TextRun:T,Table,TableRow:TR,TableCell:TC,ImageRun,AlignmentType:A,HeadingLevel:H,WidthType:W,ShadingType:S,BorderStyle:B,VerticalAlign:V}=D;
const NAVY='1E1A4B',PINK='D6247A',MINT='DDF5EA',YEL='FFF1C9',GR='5B5B6E',WW=9638; // bề rộng chữ (dxa)
const size=f=>{const b=fs.readFileSync(f);return [b.readUInt32BE(16),b.readUInt32BE(20)]};
const runs=(s,o={})=>s.split(/(\*\*.+?\*\*)/).filter(Boolean).map(x=>x.startsWith('**')?new T({text:x.slice(2,-2),bold:true,...o}):new T({text:x,...o}));
const p=(s,o={})=>new P({children:runs(s),spacing:{after:120,line:300},...o});
const im=(f,w,alt)=>{const [a,b]=size(`img/${f}.png`);return new ImageRun({type:'png',data:fs.readFileSync(`img/${f}.png`),transformation:{width:w,height:Math.round(w*b/a)},altText:{title:alt,description:alt,name:f}})};
let nf=0;const fig=(f,w,cap)=>[new P({alignment:A.CENTER,keepNext:true,spacing:{before:80,after:50},children:[im(f,w,cap)]}),new P({alignment:A.CENTER,spacing:{after:180},children:[new T({text:`Hình ${++nf}. ${cap}`,italics:true,size:21,color:GR})]})];
const h1=s=>new P({heading:H.HEADING_1,children:[new T(s)]}),h2=s=>new P({heading:H.HEADING_2,children:[new T(s)]});
let ins=0;const steps=a=>{ins++;return a.map((s,i)=>new P({numbering:{reference:'so',level:0,instance:ins},children:runs(s),spacing:{after:80,line:300}}))};
const li=a=>a.map(s=>new P({numbering:{reference:'cham',level:0},children:runs(s),spacing:{after:70,line:290}}));
const nb={style:B.NONE,size:0,color:'FFFFFF'},line={style:B.SINGLE,size:4,color:'C9C7DD'};
const cell=(ch,w,o={})=>new TC({width:{size:w,type:W.DXA},verticalAlign:V.CENTER,margins:{top:80,bottom:80,left:130,right:130},...o,children:ch});
const box=(ti,ls,fill=YEL)=>[new Table({width:{size:WW,type:W.DXA},columnWidths:[WW],borders:{top:nb,bottom:nb,left:nb,right:nb,insideHorizontal:nb,insideVertical:nb},rows:[new TR({cantSplit:true,children:[cell([new P({spacing:{after:50},children:[new T({text:ti,bold:true,color:NAVY})]}),...ls.map(s=>new P({children:runs(s),spacing:{after:50,line:290}}))],WW,{shading:{type:S.CLEAR,fill},margins:{top:140,bottom:110,left:220,right:220}})]})]}),new P({spacing:{after:120},children:[]})];
const tb=(hd,cw,rows)=>[new Table({width:{size:WW,type:W.DXA},columnWidths:cw,borders:{top:line,bottom:line,left:line,right:line,insideHorizontal:line,insideVertical:line},rows:[new TR({tableHeader:true,cantSplit:true,children:hd.map((s,i)=>cell([new P({children:[new T({text:s,bold:true,color:'FFFFFF'})]})],cw[i],{shading:{type:S.CLEAR,fill:NAVY}}))}),...rows.map(r=>new TR({cantSplit:true,children:r.map((x,i)=>cell([x.img?new P({alignment:A.CENTER,children:[im(x.img,x.w,x.alt)]}):new P({children:runs(x),spacing:{line:280}})],cw[i]))}))]}),new P({spacing:{after:140},children:[]})];
const URL='https://trantuanphong3593-ctrl.github.io/phong-cinematic-reading/';
const link=new D.ExternalHyperlink({link:URL,children:[new T({text:URL,style:'Hyperlink',size:22})]});
const big=(n,t,d)=>new TR({cantSplit:true,children:[cell([new P({alignment:A.CENTER,children:[new T({text:String(n),bold:true,size:40,color:'FFFFFF'})]})],800,{shading:{type:S.CLEAR,fill:PINK}}),cell([new P({spacing:{after:20},children:[new T({text:t,bold:true,size:25,color:NAVY})]}),new P({children:runs(d)})],WW-800,{shading:{type:S.CLEAR,fill:n%2?'F4F3FB':'FFFFFF'}})]});
const body=[
 new P({spacing:{before:0,after:20},children:[new T({text:'Cinematic Reading by Mr.Phong Tran',bold:true,size:25,color:PINK})]}),
 new P({heading:H.TITLE,children:[new T('Hướng dẫn học sinh sử dụng web')]}),
 new Table({width:{size:WW,type:W.DXA},columnWidths:[WW-2500,2500],borders:{top:nb,bottom:nb,left:nb,right:nb,insideHorizontal:nb,insideVertical:nb},rows:[new TR({children:[cell([p('Trên web này, em đọc tiếng Anh bằng cách xem truyện, trả lời câu hỏi, luyện từ vựng rồi chơi game với chính những câu vừa học.'),p('Em mở web bằng điện thoại, máy tính bảng hoặc máy tính đều được, không cần cài đặt. Quét mã bên cạnh, hoặc gõ địa chỉ:',{spacing:{after:60}}),new P({children:[link]})],WW-2500,{margins:{left:0,right:200}}),cell([new P({alignment:A.CENTER,children:[im('qr',145,'Mã QR mở trang web')]})],2500)]})]}),
 new P({heading:H.HEADING_2,spacing:{before:200,after:120},children:[new T('Tóm tắt trong 6 bước')]}),
 new Table({width:{size:WW,type:W.DXA},columnWidths:[800,WW-800],borders:{top:nb,bottom:nb,left:nb,right:nb,insideVertical:nb,insideHorizontal:{style:B.SINGLE,size:12,color:'FFFFFF'}},rows:[
  big(1,'Đăng nhập','Bấm lớp của em, bấm đúng tên của em, rồi bấm **Đúng, em đây**.'),
  big(2,'Chọn bài','Bấm vào bài thầy cô giao trong tab **Reading** hoặc **Grammar**.'),
  big(3,'Xem truyện mở đầu','Nghe hết câu, nút sáng lên thì bấm tiếp.'),
  big(4,'Làm Game Bài Học','Đọc bài trước, trả lời sau. Mỗi câu sai mất một trái tim.'),
  big(5,'Gửi điểm','Bấm **GỬI ĐIỂM** và chờ dòng **Đã nộp điểm cho thầy/cô**.'),
  big(6,'Luyện tập rồi chơi','Làm một dạng luyện tập để mở khóa Đấu Trường và Khu Vui Chơi.')]}),
 new P({spacing:{after:160},children:[]}),
 ...box('Bốn điều cần nhớ',['1. Bấm đúng tên của mình.','2. Đọc bài trước khi trả lời.','3. Làm xong thì gửi điểm.','4. Ôn Sổ từ mỗi ngày.'],MINT),
 new P({spacing:{before:160},children:runs('Các phần sau giải thích kỹ từng bước. Tên học sinh trong hình là tên mẫu.',{color:GR})}),

 new P({heading:H.HEADING_1,pageBreakBefore:true,children:[new T('1. Đăng nhập')]}),
 h2('Lớp em có trong danh sách'),
 ...steps(['Mở web, em thấy câu hỏi **Em học lớp nào?** Bấm vào lớp của em.','Danh sách lớp hiện ra. Bấm vào **đúng tên của em**.','Máy hỏi lại “Em là …?”. Đúng thì bấm **Đúng, em đây**. Bấm nhầm thì chọn **Không, chọn lại**.']),
 ...fig('a1',400,'Bấm vào lớp của em'), ...fig('a2',470,'Bấm vào tên của em trong danh sách'),
 h2('Lớp em không có trong danh sách'),
 ...steps(['Bấm **Lớp 6 khác**, **Lớp 7 khác**, **Lớp 8 khác** hoặc **Lớp 9 khác**, đúng khối của em.','Gõ đầy đủ họ và tên, có dấu. Ví dụ: Nguyễn Văn An.','Bấm **Vào học**, xem lại tên rồi bấm **Đúng, em đây**.']),
 ...fig('a5',470,'Học sinh lớp khác tự gõ họ và tên'),
 ...box('Dùng chung máy với bạn hoặc anh chị em?',['Trước khi học, em nhìn dòng **Xin chào …** ở đầu trang. Không phải tên em thì bấm **Đổi người**. Nếu quên, điểm của em sẽ ghi vào tên người khác.']),

 h1('2. Chọn bài học'),
 p('Sau khi đăng nhập, em chỉ thấy các bài dành cho khối lớp của mình.',{keepNext:true}),
 ...fig('a4',480,'Trang chọn bài'),
 ...tb(['Số','Nút','Dùng để làm gì'],[800,2700,6138],[['1','**Đổi người**','Đăng nhập bằng tên khác.'],['2','**Reading**','Các bài đọc hiểu.'],['3','**Grammar**','Các chủ điểm ngữ pháp.'],['4','**Bản đồ phiêu lưu**','Xem em đã hoàn thành bao nhiêu bài.'],['5','**Thẻ bài học**','Bấm vào để bắt đầu. Trên thẻ có số bài và tên Unit.']]),

 h1('3. Năm phần của một bài đọc'),
 p('Mỗi bài có năm phần, xếp trên thanh đầu trang. Em làm lần lượt từ trái sang phải. Ở bài 1, 2, 3 của lớp 9, phần 1 có tên là **Truyện & Đọc sách**; các phần sau giống những bài khác.',{keepNext:true}),
 ...fig('b1',480,'Năm phần của một bài (phần 4 và 5 đang khóa)'),
 ...box('Khi nào phần 4 và phần 5 mở khóa?',['Khi em xong đủ ba việc:','1. Xem hết Game Intro, tới cảnh cuối.','2. Làm Game Bài Học tới màn kết quả. Điểm bao nhiêu cũng được.','3. Làm hết một lượt của một dạng luyện tập: Chọn nghĩa, Nghe chọn từ hoặc Điền từ.','Mở rồi thì những lần sau em vào thẳng.'],MINT),
 h2('Phần 1. Game Intro'),
 p('Em xem truyện ngắn có tranh, có giọng đọc và phụ đề Anh – Việt. Nhiều cảnh cần em bấm hoặc giữ nút, em làm theo chữ trên màn hình.',{keepNext:true}),
 ...fig('b2',390,'Nút bị mờ khi máy đang đọc'),
 ...li(['**Nút bị mờ (số 2)** nghĩa là máy đang đọc. Em nghe hết câu, nút sáng lên thì bấm được.','**Nút Nghe (số 1)** để nghe lại câu vừa rồi, bấm bao nhiêu lần cũng được.']),
 p('Sau khi em xem hết truyện một lần, lần sau mở lại sẽ có thêm hai nút: **Bỏ qua câu** để sang câu kế, và **Vào bài học** để đi thẳng tới phần 2.',{keepNext:true}),
 ...fig('b3',390,'Hai nút dành cho em đã xem hết truyện'),
 h2('Phần 2. Game Bài Học'),
 p('Đây là phần lấy điểm. Bài đọc nằm bên trái, câu hỏi nằm bên phải. Trên điện thoại, bài đọc ở trên và câu hỏi ở dưới, em kéo màn hình để xem.',{keepNext:true}),
 ...fig('c1',470,'Bài đọc và câu hỏi'),
 ...tb(['Số','Nút','Dùng để làm gì'],[800,2700,6138],[['1','**Nghe cả bài**','Nghe đọc mẫu toàn bài.'],['2','**Từ in đậm, gạch chân**','Bấm vào để xem nghĩa tiếng Việt.'],['3','**Trái tim**','Em có 3 trái tim. Sai một câu mất một trái tim, hết tim là hết lượt.'],['4','**50:50**','Bỏ bớt hai đáp án sai. Mỗi lượt dùng một lần, không dùng được cho câu True / False.'],['5','**Khiên**','Bật trước khi trả lời. Nếu câu đó sai, em không bị mất tim. Mỗi lượt dùng một lần.']]),
 p('Trả lời xong, máy báo đúng hay sai và giải thích ngắn. **Câu chứa đáp án được tô vàng** trong bài đọc. Em đọc lại câu đó trước khi bấm **Câu tiếp**.',{keepNext:true}),
 ...fig('c2',470,'Câu chứa đáp án được tô vàng, kèm lời giải thích'),
 p('Đúng 3 câu liền thì vào **Fever**: điểm trong game và xu được nhân đôi cho tới khi em trả lời sai.'),
 h2('Gửi điểm cho thầy cô'),
 ...steps(['Làm xong, em thấy ô **Gửi điểm cho thầy/cô**. Xem lại tên, lớp trong ô có đúng là em không.','Bấm **GỬI ĐIỂM** (số 1).','Chờ tới khi hiện dòng **Đã nộp điểm cho thầy/cô**. Lúc đó thầy cô mới nhận được.']),
 new Table({width:{size:WW,type:W.DXA},columnWidths:[4819,4819],borders:{top:nb,bottom:nb,left:nb,right:nb,insideHorizontal:nb,insideVertical:nb},rows:[new TR({cantSplit:true,children:[['c3','Trước khi gửi'],['c4','Đã gửi xong']].map(([f,c])=>cell([new P({alignment:A.CENTER,children:[im(f,275,c)]}),new P({alignment:A.CENTER,spacing:{before:50},children:[new T({text:`Hình ${++nf}. ${c}`,italics:true,size:21,color:GR})]})],4819))})]}),
 new P({spacing:{after:80},children:[]}),
 ...li(['Điểm gửi đi tính trên thang 10, theo số câu đúng. Đúng 5 trong 6 câu là 8,33 điểm.','Muốn làm lại, em đọc lại bài rồi bấm **Chơi lại thử thách** (số 2). Câu hỏi lần sau sẽ khác. Làm xong em nhớ gửi điểm lần nữa.','Thầy cô xem được cả số lần làm, điểm lần đầu và thời gian làm bài. Vì vậy em nên đọc kỹ ngay từ lần đầu.','Nút **Làm lại câu sai để nhận huy hiệu hoàn hảo** giúp em sửa câu sai. Nút này không làm đổi điểm đã có.','Mất mạng lúc gửi thì em đừng lo: máy giữ điểm lại và tự gửi khi có mạng. Lần sau em chỉ cần mở web trên đúng máy đó.']),
 h2('Phần 3. Luyện tập'),
 p('Phần này giúp em nhớ từ vựng của bài và không tính điểm. Có bốn dạng:',{keepNext:true}),
 ...fig('d1',400,'Bốn dạng luyện tập'),
 ...li(['**Thẻ từ vựng (1):** chạm vào thẻ để lật xem nghĩa, nghe đọc, đánh dấu từ đã thuộc.','**Chọn nghĩa đúng (2):** nhìn từ tiếng Anh, chọn nghĩa tiếng Việt.','**Nghe và chọn từ (3):** nghe giọng đọc, chọn từ vừa nghe.','**Điền từ vào câu (4):** chọn từ đúng cho chỗ trống.']),
 p('Để mở khóa phần 4 và 5, em làm hết một lượt của dạng 2, 3 hoặc 4. Chỉ xem thẻ từ vựng thì chưa đủ.'),
 h2('Phần 4. Đấu Trường'),
 p('Có hai khu: **Hành Động** (bắn xe tăng, võ sĩ) và **Thể Thao** (đá luân lưu, chạy đua, bóng rổ). Trả lời đúng và nhanh hơn thì em được tấn công hoặc ghi điểm.',{keepNext:true}),
 ...fig('e1',400,'Ba cách chơi trong Đấu Trường'),
 ...li(['**2 người / 2 đội (1):** hai bạn ngồi chung một máy. Trên máy tính, đội đỏ dùng phím 1 2 3 4, đội xanh dùng phím 7 8 9 0. Trên màn hình cảm ứng thì chạm vào đáp án của đội mình.','**Đấu với máy (2):** em chơi một mình, chọn mức từ Dễ tới Siêu khó.','**Online 2 máy (3):** mỗi bạn dùng một máy.']),
 p('**Cách chơi online hai máy:**',{keepNext:true}),
 ...steps(['Hai bạn cùng mở **một bài đọc**, cùng vào phần 4 và cùng một khu (Hành Động hoặc Thể Thao).','Bấm **ONLINE 2 MÁY**. Một bạn bấm **TẠO PHÒNG** và đọc mã phòng cho bạn kia.','Bạn kia gõ mã vào ô **Mã phòng** rồi bấm **VÀO**.','Bạn tạo phòng chọn trò chơi và bắt đầu.']),
 h2('Phần 5. Khu Vui Chơi'),
 p('Có năm trò: Thủ Thành, Săn Cá Khổng Lồ, Bắn Thiên Thạch, Bắn Máy Bay và Đập Chuột Từ Vựng. Em chọn mức độ trước, rồi bấm **CHƠI NGAY**. Câu hỏi lấy từ bài em vừa đọc.',{keepNext:true}),
 ...fig('e4',400,'Khu Vui Chơi với năm trò và bốn mức độ'),

 h1('4. Thanh nút ở đầu trang'),
 ...tb(['Nút','Tên','Dùng để làm gì'],[1500,2300,5838],[
  [{img:'ic/map',w:38,alt:'Nút bản đồ'},'**Bản đồ**','Xem các bài đã xong và đánh Boss.'],[{img:'ic/sotu',w:38,alt:'Nút sổ từ'},'**Sổ từ**','Ôn lại câu và từ em từng làm sai. Số đỏ là số câu cần ôn hôm nay.'],[{img:'ic/xu',w:56,alt:'Số xu'},'**Xu**','Số xu em đang có.'],[{img:'ic/oap',w:62,alt:'Nút ổ ấp'},'**Ổ Ấp**','Xem trứng thú cưng đang ấp.'],[{img:'ic/nv',w:38,alt:'Nút nhiệm vụ'},'**Nhiệm vụ ngày**','Ba nhiệm vụ nhỏ mỗi ngày để nhận quà.'],[{img:'ic/shop',w:38,alt:'Nút cửa hàng'},'**Cửa Hàng**','Mua trứng, đổi màu nhân vật, vào Phòng Thú Cưng.'],[{img:'ic/anh',w:38,alt:'Nút cài đặt ảnh'},'**Cài đặt ảnh**','Đổi ảnh nền trong lúc học. Tải lại trang là về ảnh cũ. Em không cần dùng nút này.'],[{img:'ic/loa',w:38,alt:'Nút âm thanh'},'**Âm thanh**','Tắt hoặc bật tiếng.'],[{img:'ic/giong',w:38,alt:'Nút âm lượng giọng đọc'},'**Âm lượng giọng đọc**','Tăng giảm riêng giọng đọc. Loa nhỏ hoặc phòng ồn thì kéo lên trên 100%.']]),

 h1('5. Sổ từ, Bản đồ và Boss'),
 h2('Sổ từ'),
 p('Câu nào em làm sai, máy tự ghi vào Sổ từ. Hôm sau máy hỏi lại. Em trả lời đúng thì 7 ngày sau máy hỏi lần nữa, đúng tiếp thì câu đó được tính là **đã thuộc**. Mỗi ngày em bấm **ÔN NGAY** một lần là đủ.',{keepNext:true}),
 ...fig('f1',400,'Sổ từ có 3 câu cần ôn hôm nay'),
 h2('Bản đồ phiêu lưu'),
 p('Mỗi bài có 3 ngôi sao, ứng với ba phần đầu của bài. Đủ 3 sao thì bài sáng lên. Khi mọi bài trong một Unit đều sáng, nút **ĐÁNH BOSS** của Unit đó mở ra.',{keepNext:true}),
 ...fig('f5',400,'Bản đồ: Unit 3 đã sáng hết nên được đánh Boss'),

 h1('6. Xu, trứng và thú cưng'),
 ...li(['Mỗi câu đúng khi làm bài hoặc chơi game được 10 xu, trong Fever được 20 xu. Phần Luyện tập không cho xu.','Vào **Cửa Hàng**, chọn **Ổ Ấp** để mua trứng. Trứng cần 10 Điểm Ấm mới nở, mỗi câu đúng được 1 điểm.','Thú cưng ở trong **Phòng Thú Cưng**. Em cho ăn, xoa đầu và chơi với thú ở đó.','Mỗi ngày làm xong nhiệm vụ, em bấm **NHẬN** để lấy quà. Vào học đủ 7 ngày liền được một vé Trứng Hiếm.']),
 ...fig('f3',400,'Bốn loại trứng trong Cửa Hàng'),
 p('Xu và thú cưng chỉ để vui, không ảnh hưởng tới điểm học. Xu, thú cưng và Sổ từ được lưu **trên máy em đang dùng**, nên em học cố định một máy thì tốt hơn.'),

 h1('7. Phần Grammar'),
 p('Mỗi chủ điểm ngữ pháp có bốn bước. Em chọn một bạn đồng hành rồi đi lần lượt:',{keepNext:true}),
 ...fig('h1',470,'Bốn bước của một chủ điểm ngữ pháp'),
 ...li(['**Bước 1. Cốt truyện:** xem truyện và gặp mẫu câu mới.','**Bước 2. Học viện:** đọc thẻ bài giảng, rồi làm các trạm tương tác.','**Bước 3. Luyện tập:** trả lời câu hỏi, có tính giờ. Ở đây dùng được cả nút **Đóng Băng** để dừng đồng hồ 8 giây.','**Bước 4. Khu Vui Chơi:** chơi game với câu hỏi ngữ pháp.']),
 p('Phần Grammar để tự học, không có nút gửi điểm.'),

 h1('8. Học trên điện thoại cho tiện'),
 p('Em có thể đưa web ra màn hình chính, lần sau bấm một cái là vào:'),
 ...li(['**Điện thoại Android (Chrome):** bấm dấu ba chấm ở góc trên, chọn **Thêm vào màn hình chính**.','**iPhone (Safari):** bấm nút Chia sẻ, chọn **Thêm vào MH chính**.']),
 p('Khi chơi game, em xoay ngang điện thoại để nhìn rõ hơn.'),

 h1('9. Gặp trục trặc thì làm gì?'),
 ...tb(['Em gặp','Em thử'],[3700,5938],[
  ['Không hiện danh sách lớp','Kiểm tra mạng rồi bấm **Thử lại**.'],
  ['Bấm nút mà không đi tiếp','Máy đang đọc. Em chờ nút sáng lên.'],
  ['Không nghe thấy gì','Xem nút âm thanh có bị tắt không, tăng âm lượng máy, rồi chạm vào màn hình một lần.'],
  ['Giọng đọc nhỏ','Bấm nút **Âm lượng giọng đọc**, kéo lên trên 100%.'],
  ['Phần 4, phần 5 vẫn khóa','Bấm vào phần đó để xem còn thiếu việc nào, rồi bấm **ĐI TỚI**.'],
  ['Đã gửi mà chưa thấy “Đã nộp điểm”','Có thể mạng yếu. Em mở lại web trên đúng máy đó khi có mạng, máy tự gửi.'],
  ['Tên trong ô gửi điểm không phải em','Bấm **Không phải em?** trước khi gửi, hoặc về trang chọn bài bấm **Đổi người**.'],
  ['Trang bị trắng hoặc đứng','Tải lại trang. Vẫn không được thì chụp màn hình gửi thầy cô.']]),

 h1('10. Gợi ý cách học mỗi tuần'),
 ...tb(['Buổi','Em làm','Khoảng'],[1700,6338,1600],[
  ['Buổi 1','Xem truyện, đọc bài, làm Game Bài Học, gửi điểm.','20 phút'],
  ['Buổi 2','Luyện tập từ vựng, rồi chơi một trò ở Khu Vui Chơi.','15 phút'],
  ['Buổi 3','Đọc lại bài, làm lại với câu hỏi mới, gửi điểm.','15 phút'],
  ['Mỗi ngày','Bấm **ÔN NGAY** trong Sổ từ.','3 phút']]),
];
body[body.length-1]=new P({spacing:{before:0,after:0,line:20,lineRule:'exact'},children:[new T({text:'',size:2})]});
const hs=(size,b,a,c=NAVY)=>({run:{font:'Arial',size,bold:true,color:c},paragraph:{spacing:{before:b,after:a},keepNext:true}});
const doc=new D.Document({title:'Hướng dẫn học sinh sử dụng web Cinematic Reading',creator:'Trần Tuấn Phong',styles:{paragraphStyles:[{id:'chan',name:'Chan trang',basedOn:'Normal',run:{size:19,color:GR}}],default:{document:{run:{font:'Arial',size:24,language:{value:'vi-VN'}}},title:hs(50,0,140),heading1:hs(34,360,140),heading2:hs(27,240,100,PINK)}},
 numbering:{config:[{reference:'so',levels:[{level:0,format:D.LevelFormat.DECIMAL,text:'%1.',alignment:A.LEFT,style:{run:{bold:true,color:PINK},paragraph:{indent:{left:480,hanging:480}}}}]},{reference:'cham',levels:[{level:0,format:D.LevelFormat.BULLET,text:'•',alignment:A.LEFT,style:{run:{color:PINK},paragraph:{indent:{left:400,hanging:280}}}}]}]},
 sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1134,bottom:1134,left:1134,right:1134}}},footers:{default:new D.Footer({children:[new P({style:'chan',alignment:A.CENTER,children:[new T({children:['Cinematic Reading by Mr.Phong Tran · Trang ',D.PageNumber.CURRENT],size:19,color:GR})]})]})},children:body}]});
D.Packer.toBuffer(doc).then(b=>fs.writeFileSync('Huong dan hoc sinh - Word.docx',b));
