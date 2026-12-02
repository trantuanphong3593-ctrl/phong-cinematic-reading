# 07. Gửi điểm về Google Sheet (Prompt 6, 30/11/2026)

## ĐÃ TRIỂN KHAI (30/11/2026, Claude làm trên trình duyệt, giáo viên tự bấm 2 lần cấp quyền)
- Google Sheet: **Điểm luyện đọc** — https://docs.google.com/spreadsheets/d/14TwKn4CDSWFq516aeUu9DU67hOnYtY2stapccgmtm2Y/edit (trang "Diem" có dòng tiêu đề).
- Dự án Apps Script: **Nhận điểm luyện đọc** (gắn với Sheet trên; hàm mẫu myFunction giữ nguyên; thêm hàm capQuyen chỉ tạo dòng tiêu đề).
- Thuộc tính tập lệnh: LOP_HOP_LE = 9/5,9/12,7/1,7/3,7/7; BAI_HOP_LE = bai-01,bai-02,bai-03,bai-04,bai-05 (30/11 15:10 thêm bài 4 + 3 lớp 7; 15:45 thêm bài 5; chỉ thêm, không xoá).
- Bài 4 (game/pho-reading.html) và bài 5 (game/water-puppet.html) có ô gửi điểm riêng: chọn lớp 7/1, 7/3, 7/7 + số thứ tự; điểm thang 10 từ 6 câu (vd 5/6 = 8.33);
  thời gian = từ lúc mở phần bài học đến lúc xong thử thách; dùng chung hàng chờ rq-outbox với web (mở menu cũng tự gửi bài còn chờ).
  Game đọc địa chỉ ở ../site.json (thư mục gốc web).
- Triển khai "Nhận điểm v1": Ứng dụng web, thực thi bằng tài khoản giáo viên, người truy cập: Bất kỳ ai.
- Địa chỉ web app (đã điền vào site.json bản đưa lên GitHub):
  https://script.google.com/macros/s/AKfycbwFZUaDcs-Aw8WNspg6wSq-4wQ2PNLkU8ah1lNig_KpK-27lVPkkb_o4PUvpDYH2OYANw/exec
- Đã thử máy chủ thật (không ghi dòng nào): mở địa chỉ → {"ok":true,"msg":"Máy nhận điểm đang chạy"}; POST text/plain từ trang khác (example.com)
  không lỗi CORS; từ chối đúng: lớp 9/7 (ngoài danh sách), "=HYPERLINK(1)", bài bai-09, trường lạ "name".
- Bản chạy thử trên claude.ai KHÔNG gửi điểm được: trang artifact chặn mọi kết nối ra máy khác. Vì vậy site.json trên bản chạy thử để
  apiUrl trống (ô gửi điểm ẩn). Gửi điểm chỉ chạy khi web nằm trên GitHub Pages (bước 7) — nhớ dùng site.json có địa chỉ ở trên.
- Thêm bài mới (bai-04...) phải thêm id vào BAI_HOP_LE; thêm lớp thì thêm vào LOP_HOP_LE (Cài đặt dự án → Thuộc tính của tập lệnh).

## Web gửi gì
Đúng 6 thứ, không có tên học sinh:

| Trường | Ví dụ | Kiểm tra |
|---|---|---|
| Mã lớp | 9/5 | chữ, số, / . _; tối đa 12 ký tự |
| Số thứ tự | 12 | 1–60 |
| Id bài | bai-01 | chữ thường, số, gạch nối |
| Điểm | 8.75 | thang 10 = số câu đúng / 8 câu đọc hiểu × 10 |
| Thời gian làm | 420 | giây, từ lúc mở phần Bài đọc/Câu hỏi đến lúc nộp; tối đa 3 giờ |
| Mã lượt nộp | (chuỗi ngẫu nhiên) | máy chủ bỏ qua mã trùng |

- Sau khi nộp câu hỏi, dưới dòng "Bạn đúng X/8 câu" có ô **Mã lớp**, **Số thứ tự**, nút **Gửi điểm**. Máy nhớ mã lớp và STT cho bài sau.
- Chỉ hiện "✓ Đã nộp điểm cho thầy/cô" khi máy chủ trả lời đã nhận. Mất mạng: bài giữ trên máy, tự gửi lại
  sau khoảng chờ ngẫu nhiên (khoảng 2–4 giây, rồi dài dần, tối đa khoảng 5 phút); mở lại web hay có mạng lại thì gửi ngay.
- Làm lại bài rồi gửi = một lượt mới, thêm một dòng mới trong bảng.
- Chưa dán địa chỉ vào site.json thì ô gửi điểm không hiện; web chạy như cũ.
- Máy chủ chặn giá trị bắt đầu bằng = + - @ (chống chèn công thức), từ chối trường lạ, dùng LockService để nhiều em nộp cùng lúc không ghi đè nhau.

## Triển khai từng bước
1. Vào Google Drive, tạo một Google Sheet mới (ví dụ "Điểm luyện đọc"). Không chia sẻ sheet này cho học sinh.
2. Trong sheet: **Tiện ích mở rộng → Apps Script**. Xoá hết mã mẫu, dán toàn bộ Code.gs (cuối tài liệu), bấm **Lưu** (biểu tượng đĩa).
3. Ở thanh trên, chọn hàm **thuGhiMotDong** → bấm **Chạy**. Google hỏi quyền: chọn tài khoản →
   nếu thấy "Google chưa xác minh ứng dụng này" thì bấm **Nâng cao → Đi tới (tên dự án)** → **Cho phép**
   (đây là mã của chính thầy, chỉ xin quyền sửa bảng tính này). Quay lại sheet: có trang **Diem** với một dòng mẫu lớp 9/5. Xoá dòng mẫu (giữ dòng tiêu đề).
4. (Nên làm) Bánh răng **Cài đặt dự án → Thuộc tính tập lệnh → Thêm thuộc tính**:
   - `LOP_HOP_LE` = `9/5,9/12` (các lớp thầy dạy; lớp khác bị từ chối)
   - `BAI_HOP_LE` = `bai-01,bai-02,bai-03`
   Để trống thì nhận mọi giá trị đúng định dạng. Thêm bài mới thì nhớ thêm id vào đây.
5. **Triển khai → Tùy chọn triển khai mới** → bánh răng chọn **Ứng dụng web**:
   - Thực thi với tư cách: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
   Bấm **Triển khai**, chép **URL ứng dụng web** (dạng `https://script.google.com/macros/s/.../exec`).
6. Dán URL vào thanh địa chỉ trình duyệt: thấy `{"ok":true,"msg":"Máy nhận điểm đang chạy"}` là được.
7. Mở `site.json` trong thư mục web, điền: `"apiUrl": "https://script.google.com/macros/s/.../exec"`. Lưu, đưa lên GitHub.
8. Thử: mở một bài trên điện thoại, nộp câu hỏi, nhập lớp + STT, bấm Gửi điểm → thấy "✓ Đã nộp"; trong sheet có dòng mới.
   Thử thêm: tắt Wi-Fi rồi gửi → thấy "⏳ Chưa gửi được..."; bật lại → tự chuyển "✓ Đã nộp", sheet chỉ có 1 dòng.

**Sửa Code.gs sau này:** Triển khai → **Quản lý các tùy chọn triển khai** → bút chì → Phiên bản: **Phiên bản mới** → Triển khai.
Cách này giữ nguyên URL. Nếu bấm "Tùy chọn triển khai mới" thì URL đổi, phải sửa lại site.json.

## Lưu ý
- URL web app không phải mật khẩu: ai mở mã nguồn đều thấy. Người lạ có URL chỉ ghi thêm được dòng đúng 6 trường đã kiểm tra,
  không đọc hay sửa được sheet. Muốn hạn chế thêm thì dùng `LOP_HOP_LE`. Mỗi dòng có giờ máy chủ nhận để thầy lọc.
- Tài khoản Google thường chạy tối đa khoảng 30 lần cùng lúc. Cả lớp bấm cùng giây thì vài máy có thể báo "bận" rồi tự gửi lại.
- Mã lớp + STT vẫn là dữ liệu cá nhân của học sinh khi ghép với danh sách lớp. Trước khi dùng thật, hỏi nhà trường về việc
  thông báo/xin đồng ý của phụ huynh theo Luật Bảo vệ dữ liệu cá nhân; chỉ giữ sheet ở Drive của thầy.
- Đã kiểm thử: máy chủ 25/25 tình huống (định dạng, chặn = + - @, trường lạ, trùng mã, danh sách lớp/bài, đang khóa);
  trình duyệt 20/20 (gửi text/plain đúng 6 trường, mất mạng thử lại cùng mã lượt, tắt trang mở lại tự gửi, bị từ chối, không có apiUrl).
  Máy chủ thật: đã thử 30/11 (xem phần ĐÃ TRIỂN KHAI); chưa thử ghi dòng thật.

## File
- MỚI `js/api.js`; MỚI `apps-script/Code.gs` (dán vào Apps Script, không cần đưa lên GitHub nhưng để cũng không sao: không có bí mật).
- SỬA `js/reading.js` (ghi thời điểm bắt đầu, tạo mã lượt nộp khi nộp, gọi Api.attach), `lesson.html` (ô gửi điểm, nạp api.js),
  `index.html` (nạp api.js để gửi bài còn chờ), `css/style.css` (kiểu ô gửi điểm), `site.json` (thêm "apiUrl": "").

## Code.gs (bản đang chạy: có thêm hàm myFunction trống của Google ở đầu, KHÔNG có hàm thuGhiMotDong)
```javascript
/**
 * NHẬN ĐIỂM TỪ WEB LUYỆN ĐỌC → GHI VÀO GOOGLE SHEET
 * Dán file này vào Apps Script gắn với Google Sheet (Tiện ích mở rộng → Apps Script).
 * Không có mật khẩu hay khóa bí mật nào ở đây hay ở GitHub.
 *
 * Web gửi lên (JSON dạng text/plain), đúng 6 trường:
 *   classCode    mã lớp            vd "9/5"
 *   studentNo    số thứ tự         1–60
 *   lessonId     id bài            vd "bai-01"
 *   score        điểm thang 10     0–10, tối đa 2 chữ số thập phân
 *   seconds      thời gian làm     0–10800 giây
 *   submissionId mã lượt nộp       chuỗi ngẫu nhiên 16–64 ký tự
 *
 * Trả về: { ok:true } khi đã ghi (hoặc lượt này đã có rồi),
 *         { ok:false, error } khi dữ liệu sai (web không thử lại),
 *         { ok:false, retry:true, error } khi máy chủ bận (web thử lại sau).
 *
 * Tùy chọn (Cài đặt dự án → Thuộc tính tập lệnh, không nằm trong code):
 *   LOP_HOP_LE  danh sách mã lớp được nhận, cách nhau dấu phẩy, vd "9/5,9/12"
 *   BAI_HOP_LE  danh sách id bài được nhận, vd "bai-01,bai-02,bai-03"
 *   Để trống = nhận mọi giá trị đúng định dạng.
 */

var SHEET_NAME = 'Diem';
var HEADERS = ['Thời điểm nhận', 'Mã lớp', 'Số thứ tự', 'Id bài', 'Điểm (/10)', 'Thời gian làm (giây)', 'Mã lượt nộp'];
var FORMATS = ['yyyy-mm-dd hh:mm:ss', '@', '0', '@', '0.00', '0', '@'];
var MAX_BODY = 1000;

function doPost(e) {
  var data;
  try {
    var body = e && e.postData && e.postData.contents;
    if (!body || body.length > MAX_BODY) return reply_({ ok: false, error: 'Dữ liệu rỗng hoặc quá dài' });
    data = JSON.parse(body);
  } catch (err) {
    return reply_({ ok: false, error: 'Dữ liệu không phải JSON' });
  }

  var check = validate_(data);
  if (check.error) return reply_({ ok: false, error: check.error });
  var row = check.row;

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return reply_({ ok: false, retry: true, error: 'Máy chủ đang bận' });
  try {
    var sheet = getSheet_();
    // Bỏ qua mã lượt nộp trùng (học sinh bấm 2 lần, mạng chập chờn gửi lại...).
    var found = sheet.getRange('G:G').createTextFinder(row.submissionId).matchEntireCell(true).findNext();
    if (found) return reply_({ ok: true, duplicate: true });

    var r = sheet.getLastRow() + 1;
    var range = sheet.getRange(r, 1, 1, HEADERS.length);
    range.setNumberFormats([FORMATS]); // cột chữ để dạng văn bản: "9/5" không bị đổi thành ngày
    range.setValues([[new Date(), row.classCode, row.studentNo, row.lessonId, row.score, row.seconds, row.submissionId]]);
    SpreadsheetApp.flush();
    return reply_({ ok: true });
  } catch (err) {
    return reply_({ ok: false, retry: true, error: 'Lỗi ghi bảng tính' });
  } finally {
    lock.releaseLock();
  }
}

/* Mở địa chỉ web app trên trình duyệt để xem đã chạy chưa. Không trả dữ liệu nào. */
function doGet() {
  return reply_({ ok: true, msg: 'Máy nhận điểm đang chạy' });
}

function validate_(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return { error: 'Sai dạng dữ liệu' };
  var keys = ['classCode', 'studentNo', 'lessonId', 'score', 'seconds', 'submissionId'];
  var extra = Object.keys(d).filter(function (k) { return keys.indexOf(k) < 0; });
  if (extra.length) return { error: 'Có trường lạ: ' + extra.join(', ').slice(0, 60) };

  // Chặn mọi giá trị chữ bắt đầu bằng = + - @ (và tab, xuống dòng) để tránh chèn công thức.
  for (var i = 0; i < keys.length; i++) {
    var v = d[keys[i]];
    if (typeof v === 'string' && /^[=+\-@\t\r\n]/.test(v)) return { error: 'Giá trị không hợp lệ ở ' + keys[i] };
  }

  var classCode = typeof d.classCode === 'string' ? d.classCode.trim().toUpperCase() : '';
  if (!/^[0-9A-Z][0-9A-Z\/._]{0,11}$/.test(classCode)) return { error: 'Mã lớp sai' };

  var studentNo = d.studentNo;
  if (typeof studentNo !== 'number' || studentNo % 1 !== 0 || studentNo < 1 || studentNo > 60) return { error: 'Số thứ tự sai' };

  var lessonId = d.lessonId;
  if (typeof lessonId !== 'string' || !/^[a-z0-9][a-z0-9-]{0,39}$/.test(lessonId)) return { error: 'Id bài sai' };

  var score = d.score;
  if (typeof score !== 'number' || !isFinite(score) || score < 0 || score > 10 ||
      Math.abs(Math.round(score * 100) - score * 100) > 1e-6) return { error: 'Điểm sai' };

  var seconds = d.seconds;
  if (typeof seconds !== 'number' || seconds % 1 !== 0 || seconds < 0 || seconds > 10800) return { error: 'Thời gian sai' };

  var submissionId = d.submissionId;
  if (typeof submissionId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9-]{15,63}$/.test(submissionId)) return { error: 'Mã lượt nộp sai' };

  var props = PropertiesService.getScriptProperties();
  var lop = list_(props.getProperty('LOP_HOP_LE')).map(function (x) { return x.toUpperCase(); });
  if (lop.length && lop.indexOf(classCode) < 0) return { error: 'Mã lớp không có trong danh sách' };
  var bai = list_(props.getProperty('BAI_HOP_LE')).map(function (x) { return x.toLowerCase(); });
  if (bai.length && bai.indexOf(lessonId) < 0) return { error: 'Bài không có trong danh sách' };

  return { row: { classCode: classCode, studentNo: studentNo, lessonId: lessonId,
                  score: score, seconds: seconds, submissionId: submissionId } };
}

function list_(s) {
  return String(s || '').split(',').map(function (x) { return x.trim(); }).filter(String);
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sh;
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* Chạy hàm này 1 lần trong trình soạn thảo để cấp quyền và thử ghi một dòng mẫu. */
function thuGhiMotDong() {
  var res = doPost({ postData: { contents: JSON.stringify({
    classCode: '9/5', studentNo: 1, lessonId: 'bai-01', score: 8.75, seconds: 420,
    submissionId: 'thu-' + Utilities.getUuid() }) } });
  Logger.log(res.getContent());
}

/* Chạy hàm này 1 lần để cấp quyền và tạo trang "Diem" với dòng tiêu đề (không ghi dòng mẫu). */
function capQuyen() {
  getSheet_();
  Logger.log('Đã tạo trang ' + SHEET_NAME);
}
```
