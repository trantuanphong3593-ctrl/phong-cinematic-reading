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
 *   studentName  họ và tên         CHỈ cho "lớp khác" (mã lớp chưa có danh sách, vd "7"): gửi họ tên THAY cho studentNo
 *   tries, firstScore, totalSeconds   (24/12/2026, không bắt buộc) số lần làm 1–999 · điểm lần đầu 0–10 · tổng thời gian mọi lần làm (giây)
 *
 * Trả về: { ok:true } khi đã ghi (hoặc lượt này đã có rồi),
 *         { ok:false, error } khi dữ liệu sai (web không thử lại),
 *         { ok:false, retry:true, error } khi máy chủ bận (web thử lại sau).
 *
 * Tùy chọn (Cài đặt dự án → Thuộc tính tập lệnh, không nằm trong code):
 *   LOP_HOP_LE  danh sách mã lớp được nhận, cách nhau dấu phẩy, vd "9/5,9/12"
 *   BAI_HOP_LE  danh sách id bài được nhận, vd "bai-01,bai-02,bai-03"
 *   BAI_KHOI    bài thuộc khối nào, vd "bai-01:9,bai-04:7". Lớp chỉ được nộp bài đúng khối
 *               (khối của lớp = chữ số đầu của mã lớp: "7/3" → 7, "8" → 8). Bài không có trong BAI_KHOI thì không xét khối.
 *   Để trống = nhận mọi giá trị đúng định dạng.
 *
 * TIẾN ĐỘ MỞ KHÓA TAB 4 + 5 (20/12/2026) — trang "TienDo", mỗi học sinh × mỗi bài 1 dòng:
 *   POST { action:"gate", classCode, studentNo | studentName, lessonId, steps:["intro","game","practice"] }
 *        → gộp với tiến độ đã có (đã xong thì không bỏ), trả { ok:true, steps:{intro,game,practice,ok} }.
 *   GET  ?tiendo=1&lop=7/1&stt=5  (lớp khác: &ten=Họ Tên) → { ok:true, progress:{ "bai-40":{intro:1,game:1,practice:1,ok:1}, ... } }
 *   Cùng kiểm tra như nộp điểm: lớp / bài hợp lệ, đúng khối, STT có trong danh sách lớp.
 */

var SHEET_NAME = 'Diem';
var HEADERS = ['Thời điểm nhận', 'Mã lớp', 'Số thứ tự', 'Id bài', 'Điểm (/10)', 'Thời gian làm (giây)', 'Mã lượt nộp', 'Họ tên (lớp khác)', 'Số lần làm', 'Điểm lần đầu', 'Tổng thời gian (giây)'];
var FORMATS = ['yyyy-mm-dd hh:mm:ss', '@', '0', '@', '0.00', '0', '@', '@', '0', '0.00', '0'];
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

  if (data && data.action === 'gate') return gatePost_(data);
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
    if (r > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 500); // hết dòng trống thì tự thêm, không báo lỗi
    var range = sheet.getRange(r, 1, 1, HEADERS.length);
    range.setNumberFormats([FORMATS]); // cột chữ để dạng văn bản: "9/5" không bị đổi thành ngày
    range.setValues([[new Date(), row.classCode, row.studentNo, row.lessonId, row.score, row.seconds, row.submissionId, row.studentName, row.tries, row.firstScore, row.totalSeconds]]);
    SpreadsheetApp.flush();
    return reply_({ ok: true });
  } catch (err) {
    return reply_({ ok: false, retry: true, error: 'Lỗi ghi bảng tính' });
  } finally {
    lock.releaseLock();
  }
}

/* Mở địa chỉ web app trên trình duyệt: báo máy đang chạy.
 * Có ?lop=9/5: trả danh sách (STT, họ tên) của đúng lớp đó cho trang đăng nhập của web (học sinh chọn lớp rồi bấm vào tên). */
function doGet(e) {
  var lop = e && e.parameter && e.parameter.lop;
  if (e && e.parameter && e.parameter.tiendo) return gateGet_(e.parameter);
  if (lop == null) return reply_({ ok: true, msg: 'Máy nhận điểm đang chạy' });
  lop = String(lop).trim().toUpperCase();
  if (!/^[0-9A-Z][0-9A-Z\/._]{0,11}$/.test(lop)) return reply_({ ok: false, error: 'Mã lớp sai' });
  var dsLop = list_(PropertiesService.getScriptProperties().getProperty('LOP_HOP_LE')).map(function (x) { return x.toUpperCase(); });
  if (dsLop.length && dsLop.indexOf(lop) < 0) return reply_({ ok: false, error: 'Mã lớp không có trong danh sách' });
  return reply_({ ok: true, lop: lop, students: roster_(lop) });
}

var ROSTER_SHEET = 'DanhSach';
/* Danh sách một lớp ở trang "DanhSach" (cột A Lớp, B STT, C Họ tên). Nhớ tạm 5 phút cho nhanh.
 * Sửa danh sách trong Sheet thì sau tối đa 5 phút web thấy bản mới. */
function roster_(lop) {
  var cache = CacheService.getScriptCache(), key = 'ds:' + lop;
  var hit = cache.get(key);
  if (hit) return JSON.parse(hit);
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ROSTER_SHEET);
  var out = [];
  if (sh && sh.getLastRow() > 1) {
    sh.getRange(2, 1, sh.getLastRow() - 1, 3).getDisplayValues().forEach(function (r) {
      var c = String(r[0]).trim().toUpperCase(), n = Number(r[1]), t = String(r[2]).trim();
      if (c === lop && n % 1 === 0 && n >= 1 && n <= 60 && t) out.push({ stt: n, ten: t });
    });
  }
  out.sort(function (a, b) { return a.stt - b.stt; });
  try { cache.put(key, JSON.stringify(out), 300); } catch (err) { /* bỏ qua */ }
  return out;
}

function validate_(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return { error: 'Sai dạng dữ liệu' };
  var keys = ['classCode', 'studentNo', 'lessonId', 'score', 'seconds', 'submissionId', 'studentName', 'tries', 'firstScore', 'totalSeconds'];
  var extra = Object.keys(d).filter(function (k) { return keys.indexOf(k) < 0; });
  if (extra.length) return { error: 'Có trường lạ: ' + extra.join(', ').slice(0, 60) };

  // Chặn mọi giá trị chữ bắt đầu bằng = + - @ (và tab, xuống dòng) để tránh chèn công thức.
  for (var i = 0; i < keys.length; i++) {
    var v = d[keys[i]];
    if (typeof v === 'string' && /^[=+\-@\t\r\n]/.test(v)) return { error: 'Giá trị không hợp lệ ở ' + keys[i] };
  }

  var classCode = typeof d.classCode === 'string' ? d.classCode.trim().toUpperCase() : '';
  if (!/^[0-9A-Z][0-9A-Z\/._]{0,11}$/.test(classCode)) return { error: 'Mã lớp sai' };

  // "Lớp khác" gửi họ tên thay cho số thứ tự.
  var studentName = '', studentNo = d.studentNo;
  if (d.studentName !== undefined) {
    if (studentNo !== undefined) return { error: 'Chỉ gửi họ tên hoặc số thứ tự' };
    studentName = typeof d.studentName === 'string' ? d.studentName.replace(/\s+/g, ' ').trim() : '';
    if (!/^\p{L}[\p{L}\p{M} .'-]{1,59}$/u.test(studentName) || studentName.split(' ').length < 2) return { error: 'Họ và tên sai (ghi đủ họ và tên, chỉ có chữ)' };
    studentNo = '';
  } else if (typeof studentNo !== 'number' || studentNo % 1 !== 0 || studentNo < 1 || studentNo > 60) return { error: 'Số thứ tự sai' };

  var lessonId = d.lessonId;
  if (typeof lessonId !== 'string' || !/^[a-z0-9][a-z0-9-]{0,39}$/.test(lessonId)) return { error: 'Id bài sai' };

  var score = d.score;
  if (typeof score !== 'number' || !isFinite(score) || score < 0 || score > 10 ||
      Math.abs(Math.round(score * 100) - score * 100) > 1e-6) return { error: 'Điểm sai' };

  var seconds = d.seconds;
  if (typeof seconds !== 'number' || seconds % 1 !== 0 || seconds < 0 || seconds > 10800) return { error: 'Thời gian sai' };

  var submissionId = d.submissionId;
  if (typeof submissionId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9-]{15,63}$/.test(submissionId)) return { error: 'Mã lượt nộp sai' };

  // 3 trường thêm (bản web cũ không gửi thì để trống).
  var tries = d.tries === undefined ? '' : d.tries, firstScore = d.firstScore === undefined ? '' : d.firstScore, totalSeconds = d.totalSeconds === undefined ? '' : d.totalSeconds;
  if (tries !== '' && (typeof tries !== 'number' || tries % 1 !== 0 || tries < 1 || tries > 999)) return { error: 'Số lần làm sai' };
  if (firstScore !== '' && (typeof firstScore !== 'number' || !isFinite(firstScore) || firstScore < 0 || firstScore > 10 || Math.abs(Math.round(firstScore * 100) - firstScore * 100) > 1e-6)) return { error: 'Điểm lần đầu sai' };
  if (totalSeconds !== '' && (typeof totalSeconds !== 'number' || totalSeconds % 1 !== 0 || totalSeconds < 0 || totalSeconds > 999999)) return { error: 'Tổng thời gian sai' };

  var props = PropertiesService.getScriptProperties();
  var lop = list_(props.getProperty('LOP_HOP_LE')).map(function (x) { return x.toUpperCase(); });
  if (lop.length && lop.indexOf(classCode) < 0) return { error: 'Mã lớp không có trong danh sách' };
  var bai = list_(props.getProperty('BAI_HOP_LE')).map(function (x) { return x.toLowerCase(); });
  if (bai.length && bai.indexOf(lessonId) < 0) return { error: 'Bài không có trong danh sách' };

  // Lớp nào làm bài khối đó: bài lớp 9 không nhận điểm của lớp 7.
  var khoiBai = khoi_(props.getProperty('BAI_KHOI'))[lessonId], khoiLop = (/^(\d)/.exec(classCode) || [])[1];
  if (khoiBai && khoiLop && khoiBai !== khoiLop) return { error: 'Bài này dành cho lớp ' + khoiBai + ', em học lớp ' + khoiLop };

  // Lớp đã có danh sách ở trang "DanhSach": số thứ tự phải có trong danh sách lớp.
  var hs = roster_(classCode);
  if (hs.length && studentName) return { error: 'Lớp này đăng nhập bằng số thứ tự' };
  if (hs.length && !hs.some(function (x) { return x.stt === studentNo; })) return { error: 'Số thứ tự không có trong danh sách lớp' };

  return { row: { classCode: classCode, studentNo: studentNo, lessonId: lessonId,
                  score: score, seconds: seconds, submissionId: submissionId, studentName: studentName,
                  tries: tries, firstScore: firstScore, totalSeconds: totalSeconds } };
}

/* "bai-01:9,bai-04:7" → { 'bai-01': '9', 'bai-04': '7' } */
function khoi_(s) {
  var m = {};
  list_(s).forEach(function (x) { var p = x.split(':'); if (p.length === 2 && /^\d$/.test(p[1].trim())) m[p[0].trim().toLowerCase()] = p[1].trim(); });
  return m;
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
  } else if (sh.getLastColumn() < HEADERS.length) {   // trang Diem cũ ít cột hơn: thêm tiêu đề các cột mới, không đụng dữ liệu cũ
    var c0 = sh.getLastColumn();
    sh.getRange(1, c0 + 1, 1, HEADERS.length - c0).setValues([HEADERS.slice(c0)]).setFontWeight('bold');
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

