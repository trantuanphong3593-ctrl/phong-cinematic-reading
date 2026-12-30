/* Tranh minh hoạ cho 4 thẻ bài giảng: [ảnh, câu, nghĩa]; null = thẻ tự đặt tranh bên trong */
import p1 from './p1.webp';
import tet from './tet.webp';
import p2 from './p2.webp';
import p3 from './p3.webp';
import p4 from './p4.webp';
export const PICS = [
  null,
  [[p1, "I read books *in* the evening.", "Tôi đọc sách vào buổi tối."], [tet, "We visit our grandparents *at* Tet.", "Chúng tôi thăm ông bà vào dịp Tết."]],
  [[p2, "The books are *in* the bag.", "Sách ở trong cặp."], [p3, "The map is *on* the wall.", "Bản đồ ở trên tường."]],
  [[p4, "*in* the car ↔ *on* the bus", "Xe nhỏ chui vào ngồi: in. Xe lớn đi lại được: on."]]
];
