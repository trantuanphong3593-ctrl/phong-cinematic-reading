/* TỰ SINH từ tools/nghe/nghe.js (tools/nghe/build-js.sh) */
(() => {
  // tools/nghe/nghe.js
  var au = null;
  var t0 = 0;
  var until = 0;
  var imTo = 0;
  var chainAt = -1e9;
  var pend = null;
  var q = [];
  var flush = false;
  var zone = null;
  var say0 = 0;
  var box = null;
  var dang = null;
  var cam = false;
  var now = () => performance.now();
  var tat = () => {
    try {
      return localStorage.getItem("rq-muted") === "1";
    } catch (e) {
      return false;
    }
  };
  var est = (s) => {
    const w = String(s && s.en || s || "").replace(/[[\]*]/g, "").trim().split(/\s+/).length;
    return Math.min(9e3, 700 + w * 330);
  };
  var rate = (a) => a.playbackRate || 1;
  var playing = () => !!au && !au.paused && !au.ended && now() - t0 < (isFinite(au.duration) && au.duration ? au.duration * 1e3 / rate(au) : 12e3) + 2500;
  var talking = () => playing() || now() < imTo;
  var busy = () => talking() || now() < until || now() - chainAt < 400 || q.length > 0;
  function css() {
    if (document.getElementById("nghe-css")) return;
    const s = document.createElement("style");
    s.id = "nghe-css";
    s.textContent = '[data-nghe-ban] button:not([aria-label^="Nghe"]):not([data-nghe-ok]),[data-nghe-ban] a:not([data-nghe-ok]){opacity:.42;filter:grayscale(.6);cursor:wait}#nghe-nhac{position:fixed;left:50%;top:36%;transform:translateX(-50%);z-index:99;max-width:92vw;background:#0c2a4a;color:#fff;border:4px solid #ffd23f;padding:8px 14px;font:700 17px/1.35 system-ui,sans-serif;text-align:center;box-shadow:0 4px 0 #000;pointer-events:none}';
    document.head.appendChild(s);
  }
  function nhac(t) {
    if (!box) {
      box = document.createElement("div");
      box.id = "nghe-nhac";
      box.setAttribute("role", "status");
      document.body.appendChild(box);
    }
    box.textContent = t;
    box.hidden = false;
    box.style.display = "";
    say0 = now();
  }
  function tick() {
    const z = document.querySelector("[data-nghe]");
    if (z !== zone) {
      zone = z;
      if (!z) {
        q = [];
        pend = null;
        until = imTo = 0;
        chainAt = -1e9;
      }
    }
    if (!z) {
      if (box) box.style.display = "none";
      return;
    }
    if (q.length && !talking() && now() >= until) {
      const f = q.shift();
      flush = true;
      try {
        f();
      } finally {
        flush = false;
      }
    }
    const b = !pend && busy();
    document.querySelectorAll("[data-nghe]").forEach((e) => {
      if (b !== e.hasAttribute("data-nghe-ban")) {
        if (b) e.setAttribute("data-nghe-ban", "");
        else e.removeAttribute("data-nghe-ban");
      }
    });
    if (box && box.style.display !== "none" && (now() - say0 > 2600 || !b && now() - say0 > 900)) box.style.display = "none";
  }
  function chan(e) {
    const el = e.target;
    if (!el || !el.closest || !el.closest("[data-nghe]")) return;
    const b = el.closest("button,a,canvas,[role=button],[role=switch],[data-tap],.sent");
    if (!b) return;
    if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
    if (b.closest("[data-nghe-ok]")) return;
    if (pend) {
      e.stopImmediatePropagation();
      if (e.type !== "click") return;
      e.preventDefault();
      const f = pend;
      pend = null;
      until = 0;
      chainAt = -1e9;
      f();
      tick();
      nhac("\u{1F50A} Nghe c\xE2u m\u1EDF \u0111\u1EA7u nh\xE9! N\xFAt s\xE1ng l\u1EA1i l\xE0 b\u1EA5m \u0111\u01B0\u1EE3c.");
      return;
    }
    if (/^Nghe/.test(b.getAttribute("aria-label") || "")) return;
    if (!busy()) return;
    e.stopImmediatePropagation();
    if (e.type === "click" || e.type === "keydown" && b.tagName !== "CANVAS") e.preventDefault();
    if (e.type === "click" || e.type === "keydown" || b.tagName === "CANVAS" || /hold/.test(b.className)) nhac(tat() ? "\u{1F4D6} \u0110\u1ECDc h\u1EBFt c\xE2u n\xE0y r\u1ED3i b\u1EA5m ti\u1EBFp nh\xE9!" : "\u{1F50A} Nghe h\u1EBFt c\xE2u n\xE0y r\u1ED3i b\u1EA5m ti\u1EBFp nh\xE9!");
  }
  var Nghe = {
    est,
    playing: talking,
    busy,
    nhac,
    /* a: Audio vừa được phát */
    start(a) {
      au = a;
      t0 = now();
      imTo = 0;
      const end = () => {
        if (au === a) {
          au = null;
          until = Math.max(until, now() + 280);
          tick();
        }
      };
      a.addEventListener("ended", end);
      a.addEventListener("error", end);
      a.addEventListener("pause", () => {
        if (!a.ended && au === a) {
          au = null;
          tick();
        }
      });
      tick();
    },
    /* đang tắt tiếng: khoá bằng độ dài của câu */
    im(src, text) {
      au = null;
      const t = now();
      imTo = t + (text ? est(text) : 1500);
      if (!src) return;
      try {
        const a = new Audio();
        a.preload = "metadata";
        a.onloadedmetadata = () => {
          if (isFinite(a.duration) && imTo > t) imTo = t + a.duration * 1e3;
        };
        a.src = src;
      } catch (e) {
      }
    },
    cam() {
      return cam;
    },
    // đang bỏ qua: Sound.voice không đọc câu này
    /* ⏩ Bỏ qua câu đang đọc và các câu còn chờ. Chỉ gọi từ nút dành cho học sinh ĐÃ xem hết một lần (BoQua.jsx) */
    boQua() {
      if (pend) {
        const f = pend;
        pend = null;
        until = 0;
        chainAt = -1e9;
        f();
      }
      if (au && !au.paused) {
        const a = au;
        au = null;
        a.pause();
      }
      au = null;
      imTo = 0;
      for (let k = 0; q.length && k < 20; k++) {
        const f = q.shift();
        flush = cam = true;
        try {
          f();
        } finally {
          flush = cam = false;
        }
      }
      if (dang && now() - chainAt < 400) dang();
      if (box) box.style.display = "none";
      tick();
    },
    nghi(ms) {
      until = Math.max(until, now() + ms);
      tick();
    },
    // khoá thêm một lúc (đang chuyển cảnh, thời gian đọc thầm)
    /* Có giọng đang đọc → xếp hàng, trả về true */
    cho(fn) {
      if (flush || !talking() && !q.length) return false;
      q.push(fn);
      return true;
    },
    xoa() {
      q = [];
      pend = null;
      until = imTo = 0;
      chainAt = -1e9;
      tick();
    },
    sau(fn) {
      if (!Nghe.cho(fn)) fn();
    },
    /* chưa có lần chạm nào nên chưa phát được tiếng: lần chạm đầu sẽ đọc lại từ đầu */
    moi(started, fn) {
      if (!started.current && !tat()) pend = () => {
        started.current = true;
        fn();
      };
    },
    /* Đọc lần lượt các câu: câu trước đọc HẾT mới sang câu sau; hết danh sách thì gọi done */
    chain(list, say, done, keep, started, redo) {
      let i = 0, at = 0, min = 0, xong = false;
      dang = () => {
        if (xong) return;
        xong = true;
        dang = null;
        chainAt = -1e9;
        if (i < list.length) {
          cam = true;
          try {
            say(list[list.length - 1]);
          } finally {
            cam = false;
          }
        }
        if (done) done();
      };
      const step = () => {
        if (xong) return;
        chainAt = now();
        if (talking() || q.length || now() < until || now() - at < min) {
          keep(setTimeout(step, 70));
          return;
        }
        if (i < list.length) {
          const s = list[i++];
          at = now();
          say(s);
          min = talking() ? 300 : est(s);
          if (started && !started.current && !tat()) pend = () => {
            started.current = true;
            redo();
          };
          keep(setTimeout(step, 70));
          return;
        }
        xong = true;
        dang = null;
        chainAt = -1e9;
        if (done) done();
        tick();
      };
      step();
    }
  };
  if (typeof window !== "undefined" && !window.__nghe) {
    window.__nghe = window.Nghe = Nghe;
    const C = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype, d0 = (r) => r > 0 ? r : 0;
    if (C) {
      const { arc, ellipse, createRadialGradient } = C;
      C.arc = function(x, y, r, a, b, c) {
        return arc.call(this, x, y, d0(r), a, b, !!c);
      };
      if (ellipse) C.ellipse = function(x, y, p, q2, k, a, b, c) {
        return ellipse.call(this, x, y, d0(p), d0(q2), k, a, b, !!c);
      };
      C.createRadialGradient = function(x, y, r, u, v, q2) {
        return createRadialGradient.call(this, x, y, d0(r), u, v, d0(q2));
      };
    }
    ["pointerdown", "mousedown", "click", "keydown"].forEach((t) => window.addEventListener(t, chan, true));
    const go = () => {
      css();
      setInterval(tick, 90);
    };
    if (document.body) go();
    else document.addEventListener("DOMContentLoaded", go);
  }
})();
