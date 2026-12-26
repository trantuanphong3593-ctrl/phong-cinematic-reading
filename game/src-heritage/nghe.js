/* 🔊 NGHE HẾT RỒI MỚI QUA (25/12/2026) — dùng chung cho mọi bài (tools/nghe/nghe.js, đừng sửa bản chép trong src/).
   Trong vùng [data-nghe] (Intro, truyện, thẻ từ): khi giọng đang đọc, hoặc còn câu chờ đọc, mọi nút bị khoá (mờ đi);
   đọc xong nút sáng lại. Nút "Nghe lại" và nút có [data-nghe-ok] luôn bấm được.
   Hai câu không bao giờ đè nhau: câu sau xếp hàng chờ câu trước đọc hết (không còn hẹn giờ theo độ dài ước lượng).
   Tắt tiếng: khoá đúng bằng thời gian đọc của câu để học sinh kịp đọc chữ. */
let au = null, t0 = 0, until = 0, imTo = 0, chainAt = -1e9, pend = null, q = [], flush = false, zone = null, say0 = 0, box = null, dang = null, cam = false;
const now = () => performance.now();
const tat = () => { try { return localStorage.getItem('rq-muted') === '1'; } catch (e) { return false; } };
const est = s => { const w = String((s && s.en) || s || '').replace(/[[\]*]/g, '').trim().split(/\s+/).length; return Math.min(9000, 700 + w * 330); };   // thời gian đọc thầm
const rate = a => a.playbackRate || 1;
/* Giọng đang phát? Quá hạn (máy không có loa, tiếng bị kẹt) thì tự nhả khoá để không treo bài */
const playing = () => !!au && !au.paused && !au.ended && now() - t0 < (isFinite(au.duration) && au.duration ? au.duration * 1000 / rate(au) : 12000) + 2500;
const talking = () => playing() || now() < imTo;
const busy = () => talking() || now() < until || now() - chainAt < 400 || q.length > 0;

function css() {
  if (document.getElementById('nghe-css')) return;
  const s = document.createElement('style'); s.id = 'nghe-css';
  s.textContent = '[data-nghe-ban] button:not([aria-label^="Nghe"]):not([data-nghe-ok]),[data-nghe-ban] a:not([data-nghe-ok]){opacity:.42;filter:grayscale(.6);cursor:wait}'
    + '#nghe-nhac{position:fixed;left:50%;top:36%;transform:translateX(-50%);z-index:99;max-width:92vw;background:#0c2a4a;color:#fff;border:4px solid #ffd23f;padding:8px 14px;font:700 17px/1.35 system-ui,sans-serif;text-align:center;box-shadow:0 4px 0 #000;pointer-events:none}';
  document.head.appendChild(s);
}
function nhac(t) {
  if (!box) { box = document.createElement('div'); box.id = 'nghe-nhac'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
  box.textContent = t; box.hidden = false; box.style.display = ''; say0 = now();
}
function tick() {
  const z = document.querySelector('[data-nghe]');
  if (z !== zone) { zone = z; if (!z) { q = []; pend = null; until = imTo = 0; chainAt = -1e9; } }
  if (!z) { if (box) box.style.display = 'none'; return; }
  if (q.length && !talking() && now() >= until) { const f = q.shift(); flush = true; try { f(); } finally { flush = false; } }
  const b = !pend && busy();
  document.querySelectorAll('[data-nghe]').forEach(e => { if (b !== e.hasAttribute('data-nghe-ban')) { if (b) e.setAttribute('data-nghe-ban', ''); else e.removeAttribute('data-nghe-ban'); } });
  if (box && box.style.display !== 'none' && (now() - say0 > 2600 || (!b && now() - say0 > 900))) box.style.display = 'none';
}
/* Chặn từ ngoài cùng, trước khi nút nhận được cú bấm */
function chan(e) {
  const el = e.target; if (!el || !el.closest || !el.closest('[data-nghe]')) return;
  const b = el.closest('button,a,canvas,[role=button],[role=switch],[data-tap],.sent'); if (!b) return;
  if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
  if (b.closest('[data-nghe-ok]')) return;
  if (pend) {   // lần chạm đầu tiên: trình duyệt giờ mới cho phát tiếng → đọc câu mở đầu trước
    e.stopImmediatePropagation(); if (e.type !== 'click') return;
    e.preventDefault(); const f = pend; pend = null; until = 0; chainAt = -1e9; f(); tick(); nhac('🔊 Nghe câu mở đầu nhé! Nút sáng lại là bấm được.'); return;
  }
  if (/^Nghe/.test(b.getAttribute('aria-label') || '')) return;
  if (!busy()) return;
  e.stopImmediatePropagation(); if (e.type === 'click' || (e.type === 'keydown' && b.tagName !== 'CANVAS')) e.preventDefault();
  if (e.type === 'click' || e.type === 'keydown' || b.tagName === 'CANVAS' || /hold/.test(b.className)) nhac(tat() ? '📖 Đọc hết câu này rồi bấm tiếp nhé!' : '🔊 Nghe hết câu này rồi bấm tiếp nhé!');
}

export const Nghe = {
  est, playing: talking, busy, nhac,
  /* a: Audio vừa được phát */
  start(a) {
    au = a; t0 = now(); imTo = 0;
    const end = () => { if (au === a) { au = null; until = Math.max(until, now() + 280); tick(); } };
    a.addEventListener('ended', end); a.addEventListener('error', end); a.addEventListener('pause', () => { if (!a.ended && au === a) { au = null; tick(); } });
    tick();
  },
  /* đang tắt tiếng: khoá bằng độ dài của câu */
  im(src, text) {
    au = null; const t = now(); imTo = t + (text ? est(text) : 1500); if (!src) return;
    try { const a = new Audio(); a.preload = 'metadata'; a.onloadedmetadata = () => { if (isFinite(a.duration) && imTo > t) imTo = t + a.duration * 1000; }; a.src = src; } catch (e) { /* bỏ qua */ }
  },
  cam() { return cam; },   // đang bỏ qua: Sound.voice không đọc câu này
  /* ⏩ Bỏ qua câu đang đọc và các câu còn chờ. Chỉ gọi từ nút dành cho học sinh ĐÃ xem hết một lần (BoQua.jsx) */
  boQua() {
    if (pend) { const f = pend; pend = null; until = 0; chainAt = -1e9; f(); }
    if (au && !au.paused) { const a = au; au = null; a.pause(); } au = null; imTo = 0;
    for (let k = 0; q.length && k < 20; k++) { const f = q.shift(); flush = cam = true; try { f(); } finally { flush = cam = false; } }
    if (dang && now() - chainAt < 400) dang();
    if (box) box.style.display = 'none'; tick();
  },
  nghi(ms) { until = Math.max(until, now() + ms); tick(); },   // khoá thêm một lúc (đang chuyển cảnh, thời gian đọc thầm)
  /* Có giọng đang đọc → xếp hàng, trả về true */
  cho(fn) { if (flush || (!talking() && !q.length)) return false; q.push(fn); return true; },
  xoa() { q = []; pend = null; until = imTo = 0; chainAt = -1e9; tick(); },
  sau(fn) { if (!Nghe.cho(fn)) fn(); },
  /* chưa có lần chạm nào nên chưa phát được tiếng: lần chạm đầu sẽ đọc lại từ đầu */
  moi(started, fn) { if (!started.current && !tat()) pend = () => { started.current = true; fn(); }; },
  /* Đọc lần lượt các câu: câu trước đọc HẾT mới sang câu sau; hết danh sách thì gọi done */
  chain(list, say, done, keep, started, redo) {
    let i = 0, at = 0, min = 0, xong = false;
    dang = () => {   // bỏ qua: hiện ngay câu cuối (không đọc) rồi làm tiếp việc sau chuỗi câu
      if (xong) return; xong = true; dang = null; chainAt = -1e9;
      if (i < list.length) { cam = true; try { say(list[list.length - 1]); } finally { cam = false; } }
      if (done) done();
    };
    const step = () => {
      if (xong) return;
      chainAt = now();
      if (talking() || q.length || now() < until || now() - at < min) { keep(setTimeout(step, 70)); return; }
      if (i < list.length) {
        const s = list[i++]; at = now(); say(s); min = talking() ? 300 : est(s);
        if (started && !started.current && !tat()) pend = () => { started.current = true; redo(); };
        keep(setTimeout(step, 70)); return;
      }
      xong = true; dang = null; chainAt = -1e9; if (done) done(); tick();
    };
    step();
  },
};
if (typeof window !== 'undefined' && !window.__nghe) {
  window.__nghe = Nghe;
  /* Bấm rất nhanh: giờ bấm có thể trễ hơn giờ của khung hình vài phần nghìn giây → bán kính âm → canvas báo lỗi và ĐỨNG HÌNH luôn (gặp ở bài 38). Kẹp về 0 cho mọi bài. */
  const C = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype, d0 = r => (r > 0 ? r : 0);
  if (C) {
    const { arc, ellipse, createRadialGradient } = C;
    C.arc = function (x, y, r, a, b, c) { return arc.call(this, x, y, d0(r), a, b, !!c); };
    if (ellipse) C.ellipse = function (x, y, p, q, k, a, b, c) { return ellipse.call(this, x, y, d0(p), d0(q), k, a, b, !!c); };
    C.createRadialGradient = function (x, y, r, u, v, q) { return createRadialGradient.call(this, x, y, d0(r), u, v, d0(q)); };
  }
  ['pointerdown', 'mousedown', 'click', 'keydown'].forEach(t => window.addEventListener(t, chan, true));
  const go = () => { css(); setInterval(tick, 90); };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
}
