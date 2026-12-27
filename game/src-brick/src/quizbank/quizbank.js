/* NGÂN HÀNG CÂU HỎI + THEO DÕI LẦN LÀM (24/12/2026)
   drawQuiz: mỗi lần chơi rút PER câu từ ngân hàng, giữ tỉ lệ dạng câu của PER câu gốc (đứng đầu ngân hàng),
             ưu tiên câu em này CHƯA gặp, tránh 2 câu hỏi cùng một câu dẫn chứng, xáo thứ tự câu và đáp án (True/False giữ nguyên).
   makeRun : đếm số lần làm, điểm lần đầu, tổng thời gian của từng học sinh ở từng bài (localStorage "rq-lan").
             Một lần làm được tính từ lúc trả lời câu đầu tiên → thoát ra tải lại trang để đổi đề vẫn bị đếm. */
const rd = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v && typeof v === 'object' ? v : d; } catch (e) { return d; } };
const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bộ nhớ bị chặn */ } };
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const KEY = 'rq-lan', GUEST = 'khach';
export const whoKey = w => (!w || !w.lop ? GUEST : w.khac ? (w.ten ? w.lop + '|' + String(w.ten).toLocaleLowerCase('vi') : GUEST) : w.stt ? w.lop + '|' + w.stt : GUEST);
const curKey = () => whoKey(rd('rq-who', null));
const blank = () => ({ n: 0, first: null, sec: 0, seen: {} });
const load = (id, key) => { const r = (rd(KEY, {})[key] || {})[id]; return r ? { ...blank(), ...r } : blank(); };
const save = (id, key, r) => { const all = rd(KEY, {}); all[key] = { ...(all[key] || {}), [id]: r }; wr(KEY, all); };
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };

export function drawQuiz(bank, per, id) {
  if (!per || bank.length <= per) return bank.map(mix);
  const seen = load(id, curKey()).seen, times = q => seen[hash(q.q)] || 0;
  const quota = {}; bank.slice(0, per).forEach(q => { quota[kind(q)] = (quota[kind(q)] || 0) + 1; });
  const out = [], evs = new Set(), evOf = q => [].concat(q.ev == null ? [] : q.ev);
  shuffle(Object.keys(quota)).forEach(t => {
    const pool = shuffle(bank.filter(q => kind(q) === t));
    for (let k = 0; k < quota[t] && pool.length; k++) {
      const low = Math.min(...pool.map(times)), fresh = pool.filter(q => times(q) === low);
      const q = fresh.find(x => !evOf(x).some(e => evs.has(e))) || fresh[0];
      pool.splice(pool.indexOf(q), 1); evOf(q).forEach(e => evs.add(e)); out.push(q);
    }
  });
  return shuffle(out).sort((a, b) => (a.round || 0) - (b.round || 0)).map(mix);   // bài có 2 vòng: giữ thứ tự vòng
}
const kind = q => (q.round || 0) + q.type;   // bài 10, 36: tỉ lệ câu tính riêng từng vòng
const mix = q => (q.type !== 'tf' && q.options ? { ...q, options: shuffle(q.options) } : q);

export function makeRun(id) {
  let key = curKey(), began = false, mark = Date.now(), sec = 0, sum = null, score = 0;
  const tick = () => { const s = Math.min(10800, (Date.now() - mark) / 1000); mark = Date.now(); sec = Math.min(10800, sec + s); return s; };
  return {
    /* mỗi câu trả lời: lưu ngay để thoát giữa chừng vẫn tính lần làm và thời gian */
    answer(q) { if (!began) key = curKey(); const r = load(id, key); if (!began) { began = true; r.n++; } r.sec += tick(); const h = hash(q.q); r.seen[h] = (r.seen[h] || 0) + 1; save(id, key, r); },
    finish(sc) { const r = load(id, key); r.sec += tick(); score = sc; if (r.first == null) r.first = sc; save(id, key, r); sum = { n: r.n, first: r.first, sec: r.sec, now: sec }; return sum; },
    /* gửi điểm bằng tên khác lúc làm: khách → nhập cả phần của khách cho em đó; em khác → chỉ tính lượt này */
    sendAs(who) {
      const to = whoKey(who); if (!sum) return {};
      if (to !== key) {
        const a = load(id, key), b = load(id, to), guest = key === GUEST;
        b.n += guest ? a.n : 1; b.sec += guest ? a.sec : sec; if (b.first == null) b.first = guest ? a.first : score;
        if (guest) { Object.keys(a.seen).forEach(h => { b.seen[h] = (b.seen[h] || 0) + a.seen[h]; }); save(id, key, blank()); }
        save(id, to, b); key = to; sum = { ...sum, n: b.n, first: b.first, sec: b.sec };
      }
      return { tries: Math.min(999, Math.max(1, sum.n)), firstScore: sum.first == null ? score : sum.first, totalSeconds: Math.min(999999, Math.round(sum.sec)) };
    },
    get sum() { return sum; }
  };
}
export const mmss = t => { const s = Math.round(t); return s < 60 ? `${s} giây` : `${Math.floor(s / 60)} phút ${s % 60 ? (s % 60) + ' giây' : ''}`.trim(); };
