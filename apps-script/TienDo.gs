/**
 * TIẾN ĐỘ MỞ KHÓA TAB 4 + 5 (20/12/2026) — file thứ 2 trong cùng dự án Apps Script với Code.gs
 * (trong trình soạn thảo: dấu + cạnh "Tệp" → Tập lệnh → đặt tên TienDo → dán toàn bộ file này).
 * Dùng chung roster_, list_, khoi_, reply_ của Code.gs. Code.gs chỉ cần 2 dòng chuyển hướng:
 *   doPost: if (data && data.action === 'gate') return gatePost_(data);
 *   doGet : if (e && e.parameter && e.parameter.tiendo) return gateGet_(e.parameter);
 */
/* ===================== TIẾN ĐỘ MỞ KHÓA TAB 4 + 5 ===================== */
var GATE_SHEET = 'TienDo';
var GATE_HEADERS = ['Cập nhật lúc', 'Mã lớp', 'Số thứ tự', 'Họ tên (lớp khác)', 'Id bài', 'Intro', 'Game Bài Học', 'Luyện tập', 'Đã mở khóa tab 4-5'];
var GATE_FORMATS = ['yyyy-mm-dd hh:mm:ss', '@', '0', '@', '@', '0', '0', '0', '0'];
var GATE_STEPS = ['intro', 'game', 'practice'];

/* Kiểm tra người học (dùng chung cho đọc / ghi tiến độ). Trả { lop, stt, ten, key } hoặc { error }. */
function gateWho_(lop, stt, ten) {
  lop = String(lop == null ? '' : lop).trim().toUpperCase();
  if (!/^[0-9A-Z][0-9A-Z\/._]{0,11}$/.test(lop)) return { error: 'Mã lớp sai' };
  var dsLop = list_(PropertiesService.getScriptProperties().getProperty('LOP_HOP_LE')).map(function (x) { return x.toUpperCase(); });
  if (dsLop.length && dsLop.indexOf(lop) < 0) return { error: 'Mã lớp không có trong danh sách' };
  var hs = roster_(lop);
  if (ten != null && String(ten).trim() !== '') {
    if (hs.length) return { error: 'Lớp này đăng nhập bằng số thứ tự' };
    ten = String(ten).replace(/\s+/g, ' ').trim();
    if (/^[=+\-@\t\r\n]/.test(ten) || !/^\p{L}[\p{L}\p{M} .'-]{1,59}$/u.test(ten) || ten.split(' ').length < 2) return { error: 'Họ và tên sai' };
    return { lop: lop, stt: '', ten: ten, key: lop + '|' + ten.toLowerCase() };
  }
  stt = Number(stt);
  if (stt % 1 !== 0 || stt < 1 || stt > 60) return { error: 'Số thứ tự sai' };
  if (hs.length && !hs.some(function (x) { return x.stt === stt; })) return { error: 'Số thứ tự không có trong danh sách lớp' };
  return { lop: lop, stt: stt, ten: '', key: lop + '|' + stt };
}

function gateSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(GATE_SHEET);
  if (!sh) sh = ss.insertSheet(GATE_SHEET);
  if (sh.getLastRow() === 0) { sh.appendRow(GATE_HEADERS); sh.setFrozenRows(1); sh.getRange(1, 1, 1, GATE_HEADERS.length).setFontWeight('bold'); }
  return sh;
}

/* Toàn bộ tiến độ của 1 học sinh: { "bai-40": { intro:1, game:1, practice:1, ok:1, row: 5 } } (nhớ tạm 6 giờ) */
function gateRead_(who, noCache) {
  var cache = CacheService.getScriptCache(), ck = 'td:' + who.key;
  if (!noCache) { var hit = cache.get(ck); if (hit) return JSON.parse(hit); }
  var sh = gateSheet_(), out = {};
  if (sh.getLastRow() > 1) {
    sh.getRange(2, 1, sh.getLastRow() - 1, GATE_HEADERS.length).getDisplayValues().forEach(function (r, i) {
      var k = String(r[1]).trim().toUpperCase() + '|' + (String(r[3]).trim() ? String(r[3]).trim().toLowerCase() : String(Number(r[2])));
      if (k !== who.key) return;
      out[String(r[4]).trim()] = { intro: r[5] === '1' ? 1 : 0, game: r[6] === '1' ? 1 : 0, practice: r[7] === '1' ? 1 : 0, ok: r[8] === '1' ? 1 : 0, row: i + 2 };
    });
  }
  try { cache.put(ck, JSON.stringify(out), 21600); } catch (err) { /* bỏ qua */ }
  return out;
}

function gateGet_(p) {
  var who = gateWho_(p.lop, p.stt, p.ten);
  if (who.error) return reply_({ ok: false, error: who.error });
  var all = gateRead_(who), progress = {};
  Object.keys(all).forEach(function (b) { var x = all[b]; progress[b] = { intro: x.intro, game: x.game, practice: x.practice, ok: x.ok }; });
  return reply_({ ok: true, progress: progress });
}

function gatePost_(d) {
  var keys = ['action', 'classCode', 'studentNo', 'studentName', 'lessonId', 'steps'];
  var extra = Object.keys(d).filter(function (k) { return keys.indexOf(k) < 0; });
  if (extra.length) return reply_({ ok: false, error: 'Có trường lạ: ' + extra.join(', ').slice(0, 60) });
  if (d.studentName !== undefined && d.studentNo !== undefined) return reply_({ ok: false, error: 'Chỉ gửi họ tên hoặc số thứ tự' });
  var who = gateWho_(d.classCode, d.studentNo, d.studentName);
  if (who.error) return reply_({ ok: false, error: who.error });
  var lessonId = d.lessonId;
  if (typeof lessonId !== 'string' || !/^[a-z0-9][a-z0-9-]{0,39}$/.test(lessonId)) return reply_({ ok: false, error: 'Id bài sai' });
  var props = PropertiesService.getScriptProperties();
  var bai = list_(props.getProperty('BAI_HOP_LE')).map(function (x) { return x.toLowerCase(); });
  if (bai.length && bai.indexOf(lessonId) < 0) return reply_({ ok: false, error: 'Bài không có trong danh sách' });
  var khoiBai = khoi_(props.getProperty('BAI_KHOI'))[lessonId], khoiLop = (/^(\d)/.exec(who.lop) || [])[1];
  if (khoiBai && khoiLop && khoiBai !== khoiLop) return reply_({ ok: false, error: 'Bài này dành cho lớp ' + khoiBai });
  if (!Array.isArray(d.steps) || !d.steps.length || d.steps.some(function (x) { return GATE_STEPS.indexOf(x) < 0; })) return reply_({ ok: false, error: 'Bước sai' });

  // Đã có đủ các bước này rồi (theo bộ nhớ đệm) → trả lời ngay, không khóa bảng tính
  var c = gateRead_(who)[lessonId];
  if (c && d.steps.every(function (x) { return c[x] === 1; })) return reply_({ ok: true, steps: { intro: c.intro, game: c.game, practice: c.practice, ok: c.ok } });

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return reply_({ ok: false, retry: true, error: 'Máy chủ đang bận' });
  try {
    var sh = gateSheet_(), all = gateRead_(who, true), cur = all[lessonId] || { intro: 0, game: 0, practice: 0, ok: 0 };
    var nx = { intro: cur.intro, game: cur.game, practice: cur.practice };
    d.steps.forEach(function (x) { nx[x] = 1; });
    nx.ok = cur.ok || (nx.intro && nx.game && nx.practice) ? 1 : 0;
    var same = cur.row && nx.intro === cur.intro && nx.game === cur.game && nx.practice === cur.practice && nx.ok === cur.ok;
    if (!same) {
      var r = cur.row || sh.getLastRow() + 1;
      if (r > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 500); // hết dòng trống thì tự thêm
      var range = sh.getRange(r, 1, 1, GATE_HEADERS.length);
      range.setNumberFormats([GATE_FORMATS]);
      range.setValues([[new Date(), who.lop, who.stt, who.ten, lessonId, nx.intro, nx.game, nx.practice, nx.ok]]);
      SpreadsheetApp.flush();
      nx.row = r; all[lessonId] = nx;
      try { CacheService.getScriptCache().put('td:' + who.key, JSON.stringify(all), 21600); } catch (err) { /* bỏ qua */ }
    }
    return reply_({ ok: true, steps: { intro: nx.intro, game: nx.game, practice: nx.practice, ok: nx.ok } });
  } catch (err) {
    return reply_({ ok: false, retry: true, error: 'Lỗi ghi bảng tính' });
  } finally {
    lock.releaseLock();
  }
}

/* Chạy 1 lần trong trình soạn thảo: tạo trang "TienDo" (chỉ dòng tiêu đề) và thử đọc tiến độ lớp 7/1 số 1 — không ghi dòng nào. */
function thuTienDo() {
  gateSheet_();
  Logger.log(gateGet_({ lop: '7/1', stt: 1 }).getContent());
}
