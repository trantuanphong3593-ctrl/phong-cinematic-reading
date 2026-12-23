/* 🔒 KHÓA TAB 4 + 5 (20/12/2026): học sinh phải hoàn thành 3 tab đầu của bài rồi mới vào ⚔️ Đấu Trường và 🕹️ Khu Vui Chơi.
   - 1. Intro: xem tới cảnh cuối (saveProgress({ story: 1 })).
   - 2. Game Bài Học: chơi tới màn kết quả (saveProgress({ quiz })) — điểm bao nhiêu cũng được.
   - 3. Luyện tập: làm xong ít nhất 1 dạng trắc nghiệm (Chọn nghĩa / Nghe chọn từ / Điền từ).
   Ghi nhớ trên máy theo TỪNG HỌC SINH đăng nhập (rq-who: lớp + số thứ tự, hoặc họ tên với lớp khác; chưa đăng nhập = "khách"):
   localStorage rq-gate-v1 = { "<bài>": { "<lớp|stt>": { intro: 1, game: 1, practice: 1, ok: 1 } } }. Đã mở khóa thì lần sau vào thẳng.
   Bài đã học trước khi có khóa: lần đầu trên máy, tiến độ cũ của máy (rq-stars-<bài>, rq-practice-<bài>) được tính cho học sinh đang dùng.
   Giáo viên (?gv=1) hoặc máy đang dùng đề tùy chỉnh: không khóa.
   ĐỒNG BỘ GOOGLE SHEET (20/12): học sinh đã đăng nhập → mỗi bước xong được gửi lên Apps Script (trang "TienDo"; hàng đợi rq-gate-out,
   mất mạng thì tự gửi lại); mở bài mà máy này chưa mở khóa → hỏi máy chủ (?tiendo=1) để học ở máy khác rồi vẫn vào thẳng tab 4, 5. */
import React, { useEffect, useState } from 'react';

const KEY = 'rq-gate-v1', EVT = 'rq-gate';
const STEPS = [
  { k: 'intro', n: 1, mode: 'intro', label: 'Xem hết Game Intro', hint: 'Đi tới cảnh cuối của phần Intro' },
  { k: 'game', n: 2, mode: 'lesson', label: 'Hoàn thành Game Bài Học', hint: 'Trả lời tới màn kết quả (điểm bao nhiêu cũng được)' },
  { k: 'practice', n: 3, mode: 'practice', label: 'Làm xong 1 dạng Luyện tập', hint: 'Chọn nghĩa, Nghe chọn từ hoặc Điền từ: làm hết 1 lượt' }
];
/* Khung bài 1–3: phần 1 là Truyện, không phải Intro */
export const setGateText = t => STEPS.forEach(s => Object.assign(s, t[s.k] || {}));
const rd = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } };

export function gateWho() {
  const w = rd('rq-who') || {};
  if (!w.lop || !(w.stt || w.ten)) return { key: 'khach', label: 'Khách (chưa đăng nhập)' };
  return w.khac || !w.stt ? { key: `${w.lop}|${String(w.ten).trim().toLowerCase()}`, label: `Lớp ${w.lop} · ${w.ten}` }
    : { key: `${w.lop}|${w.stt}`, label: `Lớp ${w.lop} · số ${w.stt}${w.ten ? ' · ' + w.ten : ''}` };
}
const free = id => {   // giáo viên: ?gv=1 (máy nhớ, ?gv=0 để tắt) hoặc máy đang dùng đề tùy chỉnh
  try {
    const m = /[?&]gv=([01])/.exec(location.search);
    if (m) { if (m[1] === '1') localStorage.setItem('rq-gv', '1'); else localStorage.removeItem('rq-gv'); }
    return localStorage.getItem('rq-gv') === '1' || !!localStorage.getItem('rq-deck-' + id);
  } catch (e) { return false; }
};

/* ---- đồng bộ với Apps Script (cùng địa chỉ apiUrl trong ../site.json như phần gửi điểm) ---- */
let API = null;
const api = () => API || (API = fetch('../site.json', { cache: 'no-cache' }).then(r => r.json()).then(j => {
  const u = String((j && j.apiUrl) || '').trim(); return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u) ? u : '';
}).catch(() => ''));
function whoParams() {
  const w = rd('rq-who') || {};
  if (!w.lop || !(w.stt || w.ten)) return null;
  return w.khac || !w.stt ? { classCode: String(w.lop), studentName: String(w.ten) } : { classCode: String(w.lop), studentNo: Number(w.stt) };
}
const OUT = 'rq-gate-out';
let busy = false, timer = null;
function queue(id) {   // gửi toàn bộ bước đã xong của học sinh đang đăng nhập ở bài id
  const p = whoParams(); if (!p) return;
  const r = ((rd(KEY) || {})[id] || {})[gateWho().key] || {}, steps = STEPS.filter(s => r[s.k]).map(s => s.k);
  if (!steps.length) return;
  const o = rd(OUT) || {}; o[gateWho().key + '#' + id] = { d: { action: 'gate', ...p, lessonId: id, steps }, tries: 0, next: 0 }; wr(OUT, o);
  flush();
}
function flush() {
  if (busy) return; clearTimeout(timer);
  const o = rd(OUT) || {}, k = Object.keys(o).find(x => o[x].next <= Date.now());
  if (!k) { const ks = Object.keys(o); if (ks.length) timer = setTimeout(flush, Math.max(1000, Math.min(...ks.map(x => o[x].next)) - Date.now())); return; }
  busy = true;
  api().then(u => {
    if (!u) { const q = rd(OUT) || {}; delete q[k]; wr(OUT, q); return; }   // web chưa nối máy chủ: chỉ lưu trên máy
    return fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o[k].d), redirect: 'follow' })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(res => { const q = rd(OUT) || {}; if (!q[k]) return;
        if (res && res.retry) { q[k].tries++; q[k].next = Date.now() + Math.min(300000, 5000 * Math.pow(2, q[k].tries)); } else delete q[k];   // ok hoặc bị từ chối hẳn: bỏ khỏi hàng đợi
        wr(OUT, q); });
  }).catch(() => { const q = rd(OUT) || {}; if (q[k]) { q[k].tries++; q[k].next = Date.now() + Math.min(300000, 5000 * Math.pow(2, q[k].tries)); wr(OUT, q); } })
    .finally(() => { busy = false; flush(); });
}
/* Hỏi máy chủ tiến độ của học sinh (mọi bài) rồi gộp vào máy; tối đa 1 lần / 60 giây / học sinh */
function pull() {
  const p = whoParams(); if (!p) return Promise.resolve(false);
  const me = gateWho().key, tk = 'rq-gate-pull:' + me;
  try { if (Date.now() - Number(sessionStorage.getItem(tk) || 0) < 60000) return Promise.resolve(null); sessionStorage.setItem(tk, String(Date.now())); } catch (e) { /* bỏ qua */ }
  return api().then(u => {
    if (!u) return false;
    const q = 'tiendo=1&lop=' + encodeURIComponent(p.classCode) + (p.studentName ? '&ten=' + encodeURIComponent(p.studentName) : '&stt=' + p.studentNo);
    return fetch(u + '?' + q, { redirect: 'follow' }).then(r => r.json()).then(res => {
      if (!res || !res.ok || !res.progress) return null;
      const all = rd(KEY) || {}; let changed = false;
      Object.keys(res.progress).forEach(id => {
        const sv = res.progress[id] || {}, les = all[id] || {}, r = { ...(les[me] || {}) };
        ['intro', 'game', 'practice', 'ok'].forEach(x => { if (sv[x] && !r[x]) { r[x] = 1; changed = true; } });
        les[me] = r; all[id] = les;
      });
      if (changed) { wr(KEY, all); try { window.dispatchEvent(new CustomEvent(EVT, { detail: { pulled: true } })); } catch (e) { /* bỏ qua */ } }
      return res.progress;   // tiến độ máy chủ đang có
    });
  }).catch(() => null);
}

function record(id) {
  const all = rd(KEY) || {}, les = all[id] || {}, me = gateWho().key;
  if (!les[me] && !Object.keys(les).length) {   // tiến độ cũ của máy (trước khi có khóa) → tính cho người dùng đầu tiên
    const st = rd('rq-stars-' + id) || {}, pr = rd('rq-practice-' + id) || {}, r = {};
    if (st.story) r.intro = 1; if (st.quiz) r.game = 1; if (['meaning', 'listen', 'cloze'].some(m => pr[m] != null)) r.practice = 1;
    if (r.intro && r.game && r.practice) r.ok = 1;
    if (Object.keys(r).length) { les[me] = r; all[id] = les; wr(KEY, all); }
  }
  return { all, les, me, r: les[me] || {} };
}

export const Gate = {
  status(id) {
    const { r } = record(id), done = STEPS.filter(s => r[s.k]).length;
    return { ...r, done, total: STEPS.length, ok: !!r.ok || free(id), who: gateWho().label };
  },
  /* Đánh dấu xong 1 bước; trả true nếu vừa MỞ KHÓA */
  mark(id, step) {
    const { all, les, me, r } = record(id);
    if (r[step]) return false;
    const n = { ...r, [step]: 1 }; let opened = false;
    if (!n.ok && STEPS.every(s => n[s.k])) { n.ok = 1; opened = true; }
    les[me] = n; all[id] = les; wr(KEY, all);
    try { window.dispatchEvent(new CustomEvent(EVT, { detail: { id, step, opened } })); } catch (e) { /* bỏ qua */ }
    queue(id);   // gửi lên Google Sheet (nếu đã đăng nhập)
    return opened;
  },
  /* Khi mở bài: lấy tiến độ từ máy chủ (học ở máy khác), rồi gửi lên những bước máy này có mà máy chủ chưa có */
  sync(id) {
    if (!whoParams()) return;
    flush();
    pull().then(sv => {   // chỉ gửi khi máy này có bước mà máy chủ chưa có (vd bài học trước khi có đồng bộ)
      if (!sv) return; const st = Gate.status(id), have = sv[id] || {};
      if (STEPS.some(s => st[s.k] && !have[s.k])) queue(id);
    });
  }
};

try { if (/[?&]test/.test(location.search)) window.__gate = Gate; } catch (e) { /* chỉ cho kiểm thử */ }

export function useGate(id) {
  const [st, setSt] = useState(() => Gate.status(id));
  useEffect(() => { Gate.sync(id); }, [id]);
  useEffect(() => {
    const f = () => setSt(Gate.status(id));
    window.addEventListener(EVT, f); window.addEventListener('storage', f); window.addEventListener('focus', f);
    return () => { window.removeEventListener(EVT, f); window.removeEventListener('storage', f); window.removeEventListener('focus', f); };
  }, [id]);
  return st;
}

/* Màn khóa thay cho tab 4 / 5 */
export function GateLock({ gate, go, Sound }) {
  const pct = Math.round(gate.done / gate.total * 100);
  return (
    <div className="max-w-2xl mx-auto p-3 sm:p-6" data-gate-lock>
      <section className="bg-slate-900 border-4 border-white shadow-[8px_8px_0_#000] p-4 sm:p-6 text-center">
        <p className="text-6xl" aria-hidden="true">🔒</p>
        <h2 className="font-pixel text-3xl sm:text-4xl text-yellow-300 mt-2 leading-none">ĐẤU TRƯỜNG & KHU VUI CHƠI ĐANG KHÓA</h2>
        <p className="text-[17px] text-slate-200 mt-2">Hoàn thành <b>3 phần đầu</b> của bài để mở khóa. Mở rồi thì những lần sau vào thẳng.</p>
        <div className="mt-4 h-5 bg-black border-2 border-white" role="progressbar" aria-valuemin={0} aria-valuemax={gate.total} aria-valuenow={gate.done} aria-label="Tiến độ mở khóa">
          <div className="h-full bg-emerald-400 transition-all" style={{ width: pct + '%' }} />
        </div>
        <p className="font-pixel text-xl text-emerald-300 mt-1">{gate.done}/{gate.total} PHẦN ĐÃ XONG</p>
        <ol className="mt-3 flex flex-col gap-2 text-left">
          {STEPS.map(s => {
            const ok = !!gate[s.k];
            return (
              <li key={s.k} data-gate-step={s.k} data-done={ok ? 1 : 0} className={`flex items-center gap-3 border-4 p-2 ${ok ? 'border-emerald-400 bg-emerald-950' : 'border-slate-500 bg-slate-800'}`}>
                <span className="text-3xl" aria-hidden="true">{ok ? '✅' : '⬜'}</span>
                <span className="flex-1"><b className="font-pixel text-2xl text-white leading-none">{s.n}. {s.label}</b><br /><span className="text-[14px] text-slate-300">{ok ? 'Đã xong' : s.hint}</span></span>
                {!ok && <button type="button" data-gate-go={s.mode} onClick={() => { if (Sound) Sound.play('click'); go(s.mode); }}
                  className="font-pixel text-xl min-h-[44px] px-3 bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000] shrink-0">ĐI TỚI ▶</button>}
              </li>);
          })}
        </ol>
        <p className="text-[13px] text-slate-400 mt-3">Tiến độ của: <b>{gate.who}</b> ({gate.who.startsWith('Khách') ? 'lưu trên máy này' : 'lưu trên máy này và Google Sheet của thầy cô'})</p>
      </section>
    </div>
  );
}

/* Thông báo vừa mở khóa (gắn 1 lần trong App) */
export function GateToast() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let t; const f = e => { if (e.detail && e.detail.opened) { setShow(true); clearTimeout(t); t = setTimeout(() => setShow(false), 5000); } };
    window.addEventListener(EVT, f); return () => { window.removeEventListener(EVT, f); clearTimeout(t); };
  }, []);
  if (!show) return null;
  return (
    <div role="status" data-gate-toast className="fixed z-50 left-1/2 -translate-x-1/2 top-20 bg-yellow-300 text-amber-950 border-4 border-black shadow-[0_0_0_3px_#fff,6px_6px_0_#000] px-4 py-2 text-center animate-bounce">
      <p className="font-pixel text-2xl sm:text-3xl leading-none">🎉 ĐÃ MỞ KHÓA TAB 4 & 5!</p>
      <p className="text-[14px]">⚔️ Đấu Trường và 🕹️ Khu Vui Chơi đã sẵn sàng.</p>
    </div>
  );
}
