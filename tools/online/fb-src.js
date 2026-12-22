/* Lớp kết nối Firebase Realtime Database cho phòng chơi online (đóng gói thành js/online-fb.js bằng build-fb.sh).
   Chỉ tải khi học sinh bấm 🌐 CHƠI ONLINE. Đăng nhập ẩn danh theo từng tab (browserSessionPersistence). */
import { initializeApp } from 'firebase/app';
import { initializeAuth, browserSessionPersistence, inMemoryPersistence, signInAnonymously } from 'firebase/auth';
import { getDatabase, ref, get, set, push, remove, onValue, onChildAdded, onDisconnect, serverTimestamp } from 'firebase/database';

let db = null, uid = null, ready = null;
const R = (code, p = '') => ref(db, 'rooms/' + code + (p ? '/' + p : ''));
window.RQNet = {
  connect(cfg) {
    if (!ready) ready = (async () => {
      const app = initializeApp(cfg), auth = initializeAuth(app, { persistence: [browserSessionPersistence, inMemoryPersistence] });
      uid = (await signInAnonymously(auth)).user.uid; db = getDatabase(app); return uid;
    })().catch(e => { ready = null; throw e; });
    return ready;
  },
  /* tạo phòng: false nếu mã đang có người dùng */
  async create(code, name, lesson, area) {
    try { await set(R(code), { host: { uid, name }, t: serverTimestamp(), lesson, area }); } catch (e) { if (/PERMISSION/i.test(e.code || e.message)) return false; throw e; }
    await onDisconnect(R(code)).remove(); return true;
  },
  async info(code) { const h = (await get(R(code))).val(); return h ? { lesson: h.lesson, area: h.area, t: h.t, full: !!h.guest, host: h.host && h.host.name } : null; },
  async join(code, name) { await set(R(code, 'guest'), { uid, name }); await onDisconnect(R(code, 'guest')).remove(); },
  watch(code, who, cb) { return onValue(R(code, who + '/name'), s => cb(s.val()), () => cb(null)); },
  send(code, box, str) { return set(push(R(code, box)), str); },
  listen(code, box, cb) { return onChildAdded(R(code, box), s => cb(s.val())); },
  async leave(code, role) {
    const r = role === 'host' ? R(code) : R(code, 'guest');
    try { await onDisconnect(r).cancel(); await remove(r); } catch (e) { /* phòng đã đóng */ }
  }
};
