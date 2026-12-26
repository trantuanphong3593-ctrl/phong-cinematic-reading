/* =====================================================================
   GỬI ĐIỂM VỀ GOOGLE SHEET (qua Apps Script web app).
   Chỉ gửi 6 thứ: mã lớp, số thứ tự, id bài, điểm, thời gian làm (giây),
   mã lượt nộp ngẫu nhiên. "Lớp khác" (mã lớp 1 chữ số, vd "9") gửi họ và tên thay cho số thứ tự. Không có mật khẩu hay khóa bí mật.
   Địa chỉ web app đặt ở site.json -> "apiUrl". Để trống thì ô gửi điểm bị ẩn.

   Cách chạy:
   - Bài cần gửi được cất vào hàng chờ trong máy (localStorage "rq-outbox")
     TRƯỚC khi gửi, nên mất mạng hay tắt trang cũng không mất.
   - Gửi JSON dạng text/plain (không bị chặn CORS khi gọi từ GitHub Pages).
   - Lỗi mạng: thử lại sau khoảng chờ ngẫu nhiên, mỗi lần dài hơn (tối đa ~5 phút).
   - Chỉ báo "Đã nộp" khi máy chủ trả về { ok: true }.
   Gọi từ reading.js:  Api.attach({ lessonId, score, secs, sid })
   ===================================================================== */
(function () {
  'use strict';
  var OUTBOX = 'rq-outbox', SENT = 'rq-sent', WHO = 'rq-who';
  var TIMEOUT = 20000, BASE = 4000, MAXWAIT = 300000;
  var apiUrl = null, cfgReady = null, timer = null, busy = false, current = null;

  function $(id) { return document.getElementById(id); }
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }

  /* ---------- Cấu hình: đọc apiUrl trong site.json ---------- */
  function config() {
    if (!cfgReady) {
      cfgReady = fetch('site.json', { cache: 'no-cache' })
        .then(function (r) { return r.json(); })
        .then(function (s) {
          var u = String((s && s.apiUrl) || '').trim();
          apiUrl = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u) ? u : '';
          return apiUrl;
        })
        .catch(function () { apiUrl = ''; return ''; });
    }
    return cfgReady;
  }

  /* ---------- Mã lượt nộp ngẫu nhiên ---------- */
  function newId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(b);
    else for (var i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
    return Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
  }

  /* ---------- Kiểm tra dữ liệu (máy chủ kiểm tra lại lần nữa) ---------- */
  function cleanClass(s) { return String(s || '').trim().toUpperCase().replace(/\s+/g, ''); }
  function isOther(lop) { return /^\d$/.test(lop); }   // "lớp khác": nhập họ tên
  /* TV đời cũ không hiểu \p{L}: dựng bằng RegExp, lỗi thì dùng bảng chữ Latin + tiếng Việt */
  var NAME_RE = (function () { try { return new RegExp("^\\p{L}[\\p{L}\\p{M} .'-]{1,59}$", 'u'); }
    catch (e) { return /^[A-Za-z\u00C0-\u024F\u1E00-\u1EFF][A-Za-z\u00C0-\u024F\u1E00-\u1EFF\u0300-\u036F .'-]{1,59}$/; } })();
  function cleanName(v) {
    var t = String(v || '').normalize('NFC').replace(/\s+/g, ' ').trim().split(' ').map(function (x) {
      return x.charAt(0).toLocaleUpperCase('vi') + x.slice(1).toLocaleLowerCase('vi'); }).join(' ');
    return NAME_RE.test(t) && t.split(' ').length >= 2 ? t : '';
  }
  function checkWho(lop, stt, ten) {
    if (!lop) return 'Nhập mã lớp (ví dụ 9/5).';
    if (/^[=+\-@]/.test(lop)) return 'Mã lớp không được bắt đầu bằng = + - @.';
    if (!/^[0-9A-Z][0-9A-Z\/._]{0,11}$/.test(lop)) return 'Mã lớp chỉ gồm chữ, số và dấu / . _ (tối đa 12 ký tự).';
    if (isOther(lop)) return ten ? '' : 'Ghi đủ họ và tên (ít nhất 2 chữ), chỉ dùng chữ cái.';
    if (!/^\d{1,2}$/.test(String(stt)) || +stt < 1 || +stt > 60) return 'Số thứ tự là số từ 1 đến 60.';
    return '';
  }
  function toggleName() {   // mã lớp 1 chữ số: hiện ô họ tên, ẩn ô số thứ tự
    var o = isOther(cleanClass($('sbClass').value));
    $('sbNameWrap').hidden = !o; $('sbNo').parentNode.hidden = o;
  }

  /* ---------- Hàng chờ ---------- */
  function outbox() { var o = get(OUTBOX, []); return Array.isArray(o) ? o : []; }
  function sentMap() { var s = get(SENT, {}); return s && typeof s === 'object' ? s : {}; }
  function status(sid) {
    if (sentMap()[sid]) return 'done';
    var it = outbox().filter(function (x) { return x.d.submissionId === sid; })[0];
    if (!it) return 'none';
    return it.err ? 'rejected' : 'waiting';
  }
  function markSent(sid) {
    var s = sentMap();
    s[sid] = Date.now();
    var keys = Object.keys(s).sort(function (a, b) { return s[b] - s[a]; });
    keys.slice(100).forEach(function (k) { delete s[k]; }); // chỉ nhớ 100 lượt gần nhất
    put(SENT, s);
    put(OUTBOX, outbox().filter(function (x) { return x.d.submissionId !== sid; }));
  }
  function enqueue(d) {
    var o = outbox();
    if (!o.some(function (x) { return x.d.submissionId === d.submissionId; })) {
      o.push({ d: d, tries: 0, next: 0 });
      if (!put(OUTBOX, o)) return false;
    }
    return true;
  }
  function update(sid, fn) {
    var o = outbox();
    o.forEach(function (x) { if (x.d.submissionId === sid) fn(x); });
    put(OUTBOX, o);
  }

  // Khoảng chờ ngẫu nhiên: lần 1 ~2–4 giây, lần 2 ~4–8 giây ... tối đa ~2,5–5 phút.
  function backoff(tries) {
    var cap = Math.min(MAXWAIT, BASE * Math.pow(2, tries - 1));
    return Math.round(cap / 2 + Math.random() * cap / 2);
  }

  function post(d) {
    var ctl = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT);
    return fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(d),
      redirect: 'follow',
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      clearTimeout(t);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }, function (e) { clearTimeout(t); throw e; });
  }

  var CHUA_MO = 'Bài không có trong danh sách';   // bài mới, máy chủ chưa mở nhận điểm: giữ lại, gửi sau
  /* Gửi lần lượt các bài trong hàng chờ đã đến giờ thử. */
  function flush() {
    if (busy || !apiUrl) return;
    clearTimeout(timer);
    var now = Date.now();
    var due = outbox().filter(function (x) { return !x.err && x.next <= now; })[0];
    if (!due) { schedule(); return; }
    busy = true;
    var sid = due.d.submissionId;
    emit(sid);
    post(due.d).then(function (res) {
      if (res && res.ok === true) markSent(sid);
      else if (res && res.retry) fail(sid, res.error || 'Máy chủ đang bận');
      else if (res && res.error === CHUA_MO) update(sid, function (x) { x.tries++; x.next = Date.now() + 300000; x.why = 'thầy cô chưa mở nhận điểm bài này'; });
      else update(sid, function (x) { x.err = (res && res.error) || 'Máy chủ không nhận bài'; });
    }).catch(function () {
      fail(sid, navigator.onLine === false ? 'Máy đang mất mạng' : 'Không kết nối được máy chủ');
    }).then(function () {
      busy = false;
      emit(sid);
      flush();
    });
  }
  function fail(sid, why) {
    update(sid, function (x) { x.tries++; x.next = Date.now() + backoff(x.tries); x.why = why; });
  }
  function schedule() {
    var o = outbox().filter(function (x) { return !x.err; });
    if (!o.length) return;
    var soon = Math.min.apply(null, o.map(function (x) { return x.next; }));
    timer = setTimeout(flush, Math.max(500, soon - Date.now()));
  }

  /* ---------- Giao diện: ô gửi điểm dưới kết quả ---------- */
  function emit(sid) { if (current && current.sid === sid) render(); }

  function render() {
    var box = $('sendBox');
    if (!box || !current) return;
    var st = status(current.sid);
    var who = get(WHO, {}) || {};
    var form = $('sbForm'), msg = $('sbMsg');
    box.hidden = false;
    box.classList.toggle('is-done', st === 'done');
    form.hidden = st !== 'none' && st !== 'rejected';
    if (!form.hidden) {
      if (!$('sbClass').value) $('sbClass').value = who.lop || '';
      if (!$('sbNo').value) $('sbNo').value = who.stt || '';
      if (!$('sbName').value && who.khac) $('sbName').value = who.ten || '';
      toggleName();
    }
    var it = outbox().filter(function (x) { return x.d.submissionId === current.sid; })[0];
    if (st === 'done') {
      msg.textContent = '✓ Đã nộp điểm cho thầy/cô (máy chủ đã xác nhận).';
    } else if (st === 'waiting') {
      if (busy) msg.textContent = 'Đang gửi điểm...';
      else {
        var secs = Math.max(1, Math.round((it.next - Date.now()) / 1000));
        msg.textContent = '⏳ Chưa gửi được (' + (it.why || 'lỗi mạng') + '). Bài vẫn giữ trên máy, tự gửi lại sau khoảng ' + secs + ' giây. Đừng xoá dữ liệu trình duyệt.';
      }
    } else if (st === 'rejected') {
      msg.textContent = '✗ Máy chủ không nhận: ' + it.err + '. Sửa lại rồi bấm Gửi điểm.';
    } else {
      msg.textContent = 'Điểm lần này: ' + current.score + '/10. ' + (who.ten ? 'Em là ' + who.ten + (who.khac ? ' (lớp ' + who.lop + ' khác)' : ' (lớp ' + who.lop + ', STT ' + who.stt + ')') + ': bấm Gửi điểm.' : 'Nhập mã lớp và số thứ tự rồi bấm Gửi điểm (học sinh lớp khác: ghi mã lớp 9 rồi nhập họ tên).');
    }
  }

  function send() {
    if (!current) return;
    var lop = cleanClass($('sbClass').value), stt = String($('sbNo').value).trim(), ten = cleanName($('sbName').value);
    var bad = checkWho(lop, stt, ten);
    if (bad) { $('sbMsg').textContent = bad; return; }
    var old = get(WHO, {}) || {};   // giữ họ tên đã đăng nhập ở menu nếu vẫn là em đó
    if (isOther(lop)) put(WHO, { lop: lop, ten: ten, khac: true });
    else put(WHO, old.ten && !old.khac && old.lop === lop && String(old.stt) === stt ? { lop: lop, stt: stt, ten: old.ten } : { lop: lop, stt: stt });
    // Bài từng bị máy chủ từ chối: bỏ khỏi hàng chờ, gửi lại với mã lượt nộp mới.
    if (status(current.sid) === 'rejected') {
      put(OUTBOX, outbox().filter(function (x) { return x.d.submissionId !== current.sid; }));
      current.sid = newId();
      if (current.onNewId) current.onNewId(current.sid);
    }
    var d = isOther(lop)
      ? { classCode: lop, studentName: ten, lessonId: current.lessonId, score: current.score, seconds: current.secs, submissionId: current.sid }
      : { classCode: lop, studentNo: +stt, lessonId: current.lessonId, score: current.score, seconds: current.secs, submissionId: current.sid };
    if (!enqueue(d)) { $('sbMsg').textContent = 'Máy không lưu được bài (bộ nhớ trình duyệt bị chặn). Hãy báo thầy/cô.'; return; }
    render();
    flush();
  }

  /* reading.js gọi sau khi chấm bài. opts: { lessonId, score (0–10), secs, sid, onNewId } */
  function attach(opts) {
    current = opts;
    config().then(function (u) {
      var box = $('sendBox');
      if (!box) return;
      if (!u) { box.hidden = true; return; }
      render();
      flush();
    });
  }
  function detach() { current = null; if ($('sendBox')) $('sendBox').hidden = true; }

  document.addEventListener('DOMContentLoaded', function () {
    if ($('sbSend')) $('sbSend').addEventListener('click', send);
    if ($('sbForm')) $('sbForm').addEventListener('submit', function (e) { e.preventDefault(); send(); });
    if ($('sbClass')) $('sbClass').addEventListener('input', toggleName);
  });
  // Có bài còn trong hàng chờ: tự gửi khi mở trang, khi có mạng lại, khi quay lại tab.
  // Cả lớp mở trang hay có mạng lại cùng lúc: mỗi máy chờ ngẫu nhiên 0–3 giây để không dồn một lúc.
  function soon() {
    var o = outbox(); o.forEach(function (x) { if (x.err === CHUA_MO) delete x.err; if (!x.err) x.next = Date.now() + Math.random() * 3000; }); put(OUTBOX, o);
    clearTimeout(timer); schedule();
  }
  config().then(function (u) { if (u) soon(); });
  window.addEventListener('online', soon);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) flush(); });
  setInterval(function () { if (current && status(current.sid) === 'waiting' && !busy) render(); }, 1000);

  window.Api = { attach: attach, detach: detach, newId: newId, status: status, flush: flush };
})();
