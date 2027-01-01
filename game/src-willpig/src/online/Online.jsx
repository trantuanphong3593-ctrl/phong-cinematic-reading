/* 🌐 CHƠI ONLINE 2 MÁY (22/12/2026) — dùng chung cho Đấu Trường Hành Động (Arena.jsx) và Thể Thao (Sports.jsx).
   Máy TẠO PHÒNG (host, đội ĐỎ) chạy trận thật và phát từng "lệnh" (câu hỏi, ai trả lời, cú sút…) vào rooms/<mã>/ops.
   Máy VÀO PHÒNG (guest, đội XANH) gửi lựa chọn của mình vào rooms/<mã>/inp và phát lại đúng các lệnh nhận được.
   Công bằng: host đo độ trễ mạng (ping) rồi hoãn câu trả lời của chính mình đúng bằng độ trễ đó.
   Riêng tư: chỉ gửi "lớp · số thứ tự" (lớp khác: lớp · tên gọi), không gửi họ tên đầy đủ, không gửi điểm. Phòng tự xoá khi chủ phòng thoát.
   Luật bảo mật: firebase/database.rules.json. Cấu hình: site.json → "firebase". */
import React, { useCallback, useEffect, useRef, useState } from 'react';

const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from({ length: 4 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join('');
let loading = null;
function loadNet() {   // tải Firebase khi cần
  if (window.RQNet) return Promise.resolve(window.RQNet);
  if (!loading) loading = new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = '../js/online-fb.js?v=1'; s.onload = () => (window.RQNet ? ok(window.RQNet) : no(new Error('load'))); s.onerror = () => { loading = null; no(new Error('load')); };
    document.head.appendChild(s);
  });
  return loading;
}
async function connect() {
  const [net, site] = await Promise.all([loadNet(), fetch('../site.json', { cache: 'no-cache' }).then(r => r.json())]);
  if (!site.firebase) throw new Error('config');
  await Promise.race([net.connect(site.firebase), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 15000))]);
  return net;
}
export function myName() {
  let w = {}; try { w = JSON.parse(localStorage.getItem('rq-who') || '{}') || {}; } catch (e) { /* khách */ }
  if (w.lop && w.stt && !w.khac) return `${w.lop} · SỐ ${w.stt}`.slice(0, 20);
  if (w.lop && w.ten) return `LỚP ${w.lop} · ${String(w.ten).trim().split(/\s+/).pop().toUpperCase()}`.slice(0, 20);
  return 'KHÁCH';
}

const OFF = { st: 'off', role: null, code: '', me: '', opp: '', err: '' };
/* st: off | busy | wait (chủ phòng chờ bạn) | ready (đủ 2 máy) */
export function useOnline(area, lessonId) {
  const [s, setS] = useState(OFF);
  const c = useRef({ net: null, code: '', role: null, un: [], rtt: 0, h: null, live: false, seq: 0 }).current;
  const end = useCallback((err = '') => {   // rời phòng / phòng đóng
    c.un.forEach(f => { try { f(); } catch (e) { /* bỏ qua */ } }); c.un = [];
    if (c.net && c.code) c.net.leave(c.code, c.role);
    c.code = ''; c.role = null; c.live = false; c.rtt = 0; c.seq++; setS({ ...OFF, err });
  }, [c]);
  useEffect(() => { const f = () => c.code && c.net && c.net.leave(c.code, c.role); return () => { c.un.forEach(u => u()); f(); c.code = ''; c.seq++; }; }, [c]);
  const send = useCallback(o => {
    if (!c.live) return; c.net.send(c.code, c.role === 'host' ? 'ops' : 'inp', JSON.stringify(o)).catch(() => { if (c.live) end('Mất kết nối với phòng. Kiểm tra mạng rồi tạo phòng mới nhé.'); });
  }, [c, end]);
  const recv = useCallback(str => {
    let o; try { o = JSON.parse(str); } catch (e) { return; }
    if (!o || typeof o !== 'object') return;
    if (o.k === 'ping') { send({ k: 'pong', t: o.t }); return; }
    if (o.k === 'pong') { const d = performance.now() - o.t; if (d >= 0 && d < 5000) c.rtt = c.rtt ? c.rtt * 0.6 + d * 0.4 : d; return; }
    if (c.h) c.h(o);
  }, [c, send]);
  const fail = useCallback(e => end(/config/.test(e.message) ? 'Web chưa bật chơi online.' : 'Không kết nối được máy chủ online. Kiểm tra mạng rồi thử lại.'), [end]);
  const create = useCallback(async () => {
    const me = myName(), q = ++c.seq; setS({ ...OFF, st: 'busy', me });
    try {
      const net = await connect(); if (q !== c.seq) return; c.net = net; let code = '';
      for (let i = 0; i < 6 && !code; i++) { const k = newCode(); if (await net.create(k, me, lessonId, area)) code = k; }
      if (!code) throw new Error('code'); if (q !== c.seq) { net.leave(code, 'host'); return; }
      c.code = code; c.role = 'host'; setS({ ...OFF, st: 'wait', role: 'host', code, me });
      let had = false;
      c.un.push(net.watch(code, 'guest', n => {
        if (n) { had = true; c.live = true; setS(v => ({ ...v, st: 'ready', opp: n, err: '' })); for (let i = 0; i < 3; i++) setTimeout(() => send({ k: 'ping', t: performance.now() }), 300 + i * 500); }
        else if (had) { had = false; c.live = false; c.rtt = 0; setS(v => ({ ...v, st: 'wait', opp: '', err: 'Bạn chơi đã rời phòng. Mã phòng vẫn dùng được.' })); if (c.h) c.h({ k: 'gone' }); }
      }));
      c.un.push(net.watch(code, 'host', n => { if (!n && c.code === code) { if (c.h) c.h({ k: 'gone' }); end('Mất kết nối nên phòng đã đóng. Hãy tạo phòng mới.'); } }));
      c.un.push(net.listen(code, 'inp', recv));
      const iv = setInterval(() => send({ k: 'ping', t: performance.now() }), 8000); c.un.push(() => clearInterval(iv));
    } catch (e) { if (q === c.seq) fail(e); }
  }, [c, area, lessonId, send, recv, end, fail]);
  const join = useCallback(async raw => {
    const code = String(raw || '').toUpperCase().replace(/[^A-Z2-9]/g, ''), me = myName(), q = ++c.seq;
    if (code.length !== 4) { setS({ ...OFF, err: 'Mã phòng có 4 ký tự.' }); return; }
    setS({ ...OFF, st: 'busy', me });
    try {
      const net = await connect(); if (q !== c.seq) return; c.net = net; const r = await net.info(code); if (q !== c.seq) return;
      const bad = !r || Date.now() - r.t > 10800000 ? 'Không tìm thấy phòng ' + code + '. Kiểm tra lại mã.' : r.full ? 'Phòng này đã đủ 2 người.'
        : r.lesson !== lessonId ? `Phòng này ở bài ${+r.lesson.slice(4)}. Hãy mở đúng bài đó rồi nhập mã.`
        : r.area !== area ? `Phòng này ở mục ${r.area === 'sport' ? '🏆 THỂ THAO' : '⚔️ HÀNH ĐỘNG'}. Bấm sang mục đó rồi nhập mã.` : '';
      if (bad) { setS({ ...OFF, err: bad }); return; }
      try { await net.join(code, me); } catch (e) { setS({ ...OFF, err: 'Không vào được phòng (có thể đã đủ người).' }); return; }
      if (q !== c.seq) { net.leave(code, 'guest'); return; }
      c.code = code; c.role = 'guest'; c.live = true; setS({ ...OFF, st: 'ready', role: 'guest', code, me, opp: r.host });
      c.un.push(net.watch(code, 'host', n => { if (!n && c.code === code) { if (c.h) c.h({ k: 'gone' }); end('Chủ phòng đã thoát, phòng đã đóng.'); } }));
      c.un.push(net.listen(code, 'ops', recv));
    } catch (e) { if (q === c.seq) fail(e); }
  }, [c, area, lessonId, recv, end, fail]);
  return { ...s, ready: s.st === 'ready', host: s.role === 'host', guest: s.role === 'guest', create, join, leave: () => end(''), send,
    names: s.role === 'guest' ? [s.opp, s.me] : [s.me || myName(), s.opp || '…'], delay: () => Math.min(600, c.rtt), onMsg: f => { c.h = f; } };
}

const B = 'font-pixel text-2xl min-h-[48px] px-4 border-4 border-black shadow-[0_0_0_3px_#fff] disabled:opacity-40';
export function OnlineLobby({ net, sfx, what }) {
  const [code, setCode] = useState('');
  return (
    <div className="mt-3 border-4 border-emerald-400 bg-emerald-950 p-3 text-white" data-online={net.st} data-role={net.role || ''}>
      <p className="font-pixel text-2xl text-emerald-300 text-center leading-none">🌐 CHƠI ONLINE · MỖI BẠN 1 MÁY</p>
      {net.err && <p className="mt-2 p-2 border-l-8 border-rose-400 bg-rose-950 text-[15px]" role="alert" data-online-err>{net.err}</p>}
      {net.st === 'off' && <div className="grid sm:grid-cols-2 gap-3 mt-3">
        <div className="border-2 border-rose-400 p-3 text-center"><p className="text-[14px] mb-2">Tạo phòng rồi đọc mã cho bạn. Em là đội <b className="text-rose-300">🔴 ĐỎ</b>.</p>
          <button type="button" data-create className={`${B} bg-yellow-300 text-black w-full`} onClick={() => { sfx('click'); net.create(); }}>➕ TẠO PHÒNG</button></div>
        <form className="border-2 border-sky-400 p-3 text-center" onSubmit={e => { e.preventDefault(); sfx('click'); net.join(code); }}><p className="text-[14px] mb-2">Có mã của bạn? Em là đội <b className="text-sky-300">🔵 XANH</b>.</p>
          <div className="flex gap-2"><input data-code value={code} onChange={e => setCode(e.target.value.toUpperCase().replace(/[^A-Z2-9]/g, '').slice(0, 4))} placeholder="MÃ PHÒNG" aria-label="Mã phòng" autoCapitalize="characters" autoComplete="off" spellCheck={false} size={1}
            className="min-w-0 flex-1 font-pixel text-3xl text-center tracking-[0.2em] bg-black border-2 border-white min-h-[48px]" />
            <button type="submit" data-join disabled={code.length !== 4} className={`${B} bg-sky-500 text-black`}>VÀO</button></div></form>
      </div>}
      {net.st === 'busy' && <p className="font-pixel text-2xl text-center mt-3 animate-pulse">Đang kết nối…</p>}
      {net.st === 'wait' && <div className="text-center mt-2"><p className="text-[15px]">Đọc mã này cho bạn. Bạn mở <b>đúng bài này</b>, tab 4, chọn 🌐 ONLINE rồi nhập mã:</p>
        <p className="font-pixel text-7xl text-yellow-300 tracking-[0.2em] leading-none my-2" data-room>{net.code}</p><p className="font-pixel text-xl animate-pulse">⏳ Đang chờ bạn vào phòng…</p></div>}
      {net.ready && <div className="text-center mt-2" data-ready><p className="font-pixel text-3xl leading-none"><span className="text-rose-300">🔴 {net.names[0]}</span> <span className="text-yellow-300">VS</span> <span className="text-sky-300">{net.names[1]} 🔵</span></p>
        <p className="font-pixel text-xl mt-2 text-emerald-300">{net.host ? `✅ Đủ 2 máy! ${what}` : '✅ Đã vào phòng! Chờ chủ phòng bắt đầu trận…'}</p></div>}
      {net.st !== 'off' && <div className="text-center mt-3"><button type="button" data-leave className={`${B} text-xl bg-slate-700 text-white`} onClick={() => { sfx('click'); net.leave(); }}>🚪 RỜI PHÒNG</button></div>}
    </div>
  );
}
/* Ô trạng thái của đối thủ khi chơi online (không hiện các lựa chọn của bạn) */
export function OppBox({ name, blue, text }) {
  return <div className={`border-2 p-2 flex items-center gap-2 flex-wrap ${blue ? 'border-sky-400' : 'border-rose-400'}`} data-opp><span className={`font-pixel text-lg leading-none ${blue ? 'text-sky-300' : 'text-rose-300'}`}>{blue ? '🔵' : '🔴'} {name}</span><span className="font-pixel text-lg text-slate-300 leading-none">{text}</span></div>;
}
