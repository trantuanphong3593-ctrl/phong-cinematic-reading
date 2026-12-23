/* 🖼️ ẢNH: 4 khóa trong DEFAULT_ASSETS. Để '' = canvas tự vẽ tranh pixel. Giáo viên thay ảnh ở nút "Cài đặt ảnh" (tải file hoặc dán link; chỉ dùng trong lần mở trang đó). */
import React, { useEffect, useRef, useState } from 'react';
import LEO from './img/leo.png';
import HERO from './img/hero.png';
import { BG_CLASS, BG_HALL } from './bg.js';
import { Sound } from './sound.js';

export const DEFAULT_ASSETS = {
  classroomBg: BG_CLASS,          // lớp học buổi sáng (16:9)
  hallwayBg: BG_HALL,             // hành lang lúc hoàng hôn (16:9)
  leoDetectiveSprite: LEO,        // Mèo Thám Tử Leo: dải 3 ô (chỉ que, vui mừng, soi kính lúp)
  heroSprite: HERO                // dải 4 ô: Mina đứng, Mina mừng, Ben đứng, Ben mừng
};
export const ASSET_INFO = {
  classroomBg: { name: 'Lớp học buổi sáng', hint: 'Ảnh ngang 16:9 (vd 640x360); 1/3 dưới là sàn trống' },
  hallwayBg: { name: 'Hành lang lúc hoàng hôn', hint: 'Ảnh ngang 16:9; 1/3 dưới là sàn trống' },
  leoDetectiveSprite: { name: 'Mèo Thám Tử Leo', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 3 ô (chỉ que, vui mừng, soi kính lúp)' },
  heroSprite: { name: 'Bạn đồng hành Mina / Ben', hint: 'PNG tách nền: 1 hình đứng, hoặc dải ngang 4 ô (Mina, Mina mừng, Ben, Ben mừng)' }
};
export const LEO_N = 3, HERO_N = 4;
/* Tải ảnh: trả { imgs, errors }. Ảnh lỗi → imgs[key] = null → canvas tự vẽ */
export function useImages(assets) {
  const [st, setSt] = useState({ imgs: {}, errors: {} });
  useEffect(() => {
    let live = true;
    Object.keys(DEFAULT_ASSETS).forEach(key => {
      const src = assets[key]; if (!src) { setSt(s => ({ imgs: { ...s.imgs, [key]: null }, errors: { ...s.errors, [key]: false } })); return; }
      const im = new Image(); im.__def = src === DEFAULT_ASSETS[key];
      im.onload = () => live && setSt(s => ({ imgs: { ...s.imgs, [key]: im }, errors: { ...s.errors, [key]: false } }));
      im.onerror = () => live && setSt(s => ({ imgs: { ...s.imgs, [key]: null }, errors: { ...s.errors, [key]: true } }));
      im.src = src;
    });
    return () => { live = false; };
  }, [assets]);
  return st;
}
/* Số ô trong ảnh sprite: ảnh mặc định = N; ảnh giáo viên: rộng gấp ≥ 1,5 lần cao thì coi là dải N ô, không thì 1 hình */
export const cellsOf = (im, N) => (!im ? 1 : im.__def || im.naturalWidth >= im.naturalHeight * 1.5 ? N : 1);

/* Mèo Leo trong phần giao diện (ngoài canvas) */
export function Leo({ img, pose = 0, h = 144, className = '', flip = false }) {
  const cv = useRef(null);
  useEffect(() => {
    const c = cv.current; if (!c) return; const g = c.getContext('2d');
    if (img) { const n = cellsOf(img, LEO_N), w = img.naturalWidth / n, k = Math.min(n - 1, pose); c.width = Math.round(w); c.height = img.naturalHeight; g.imageSmoothingEnabled = false; g.drawImage(img, k * w, 0, w, img.naturalHeight, 0, 0, c.width, c.height); }
    else { c.width = 48; c.height = 64; g.clearRect(0, 0, 48, 64); drawLeo(g, 24, 64, pose); }
  }, [img, pose]);
  return <canvas ref={cv} aria-hidden="true" className={`pixelated ${className}`} style={{ height: h, width: 'auto', maxWidth: '100%', transform: flip ? 'scaleX(-1)' : 'none' }} />;
}

/* ---------- Tranh pixel dự phòng vẽ bằng khối (gốc = chân nhân vật) ---------- */
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
export function drawLeo(g, x, y, pose = 0) {
  const o = '#f0913a', d = '#c4641c', k = '#2a1a10', c = '#fff3dc', b = '#8a5a34', bd = '#5f3b20';
  R(g, d, x + 11, y - 18, 8, 4); R(g, o, x + 16, y - 26, 4, 10); R(g, c, x + 16, y - 29, 4, 4);          // đuôi
  R(g, o, x - 8, y - 6, 6, 5); R(g, o, x + 2, y - 6, 6, 5); R(g, c, x - 8, y - 2, 6, 2); R(g, c, x + 2, y - 2, 6, 2);
  R(g, bd, x - 12, y - 28, 24, 22); R(g, b, x - 11, y - 27, 22, 20); R(g, '#fff', x - 4, y - 27, 8, 9); R(g, '#2f6fd6', x - 1, y - 26, 3, 12);
  const up = pose === 1; [-1, 1].forEach(s => { R(g, b, x + s * 13 - 2, up ? y - 36 : y - 25, 5, up ? 12 : 13); R(g, c, x + s * 13 - 2, up ? y - 40 : y - 13, 5, 4); });
  R(g, k, x - 15, y - 49, 30, 23); R(g, o, x - 14, y - 48, 28, 21); R(g, c, x - 8, y - 36, 16, 8); R(g, d, x - 14, y - 42, 4, 2); R(g, d, x + 10, y - 42, 4, 2);
  R(g, o, x - 14, y - 54, 7, 7); R(g, o, x + 7, y - 54, 7, 7); R(g, '#f7a8b0', x - 12, y - 52, 3, 4); R(g, '#f7a8b0', x + 9, y - 52, 3, 4);
  if (up) { R(g, k, x - 9, y - 40, 5, 1); R(g, k, x + 4, y - 40, 5, 1); R(g, '#d9435a', x - 3, y - 33, 6, 4); } else { R(g, k, x - 8, y - 42, 4, 5); R(g, k, x + 4, y - 42, 4, 5); R(g, '#fff', x - 7, y - 41, 1, 2); R(g, '#fff', x + 5, y - 41, 1, 2); R(g, k, x - 3, y - 32, 6, 1); }
  R(g, '#d9435a', x - 1, y - 36, 3, 2); R(g, bd, x - 16, y - 52, 32, 3); R(g, b, x - 10, y - 60, 20, 8); R(g, k, x - 10, y - 54, 20, 2);
  if (pose === 0) { g.strokeStyle = bd; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 15, y - 14); g.lineTo(x + 22, y - 40); g.stroke(); }
  if (pose === 2) { g.strokeStyle = '#f4d35e'; g.lineWidth = 2; g.beginPath(); g.arc(x + 8, y - 38, 6, 0, 7); g.stroke(); }
}
export function drawHero(g, x, y, ben, up) {
  const s = '#f6c9a0', h = ben ? '#6b4424' : '#1d1a24', n = '#26356e';
  R(g, '#7a4a28', x - 7, y - 4, 6, 4); R(g, '#7a4a28', x + 1, y - 4, 6, 4);
  if (ben) { R(g, n, x - 7, y - 26, 6, 22); R(g, n, x + 1, y - 26, 6, 22); } else { R(g, s, x - 6, y - 16, 4, 12); R(g, s, x + 2, y - 16, 4, 12); R(g, n, x - 10, y - 28, 20, 13); }
  R(g, '#fff', x - 9, y - 45, 18, 19); R(g, '#d92b3a', x - 4, y - 46, 8, 4); R(g, '#d92b3a', x - 1, y - 42, 3, 7);
  R(g, '#fff', x - 13, y - 44, 4, 8); R(g, s, x - 13, y - 36, 4, 9); if (up) { R(g, '#fff', x + 9, y - 52, 4, 9); R(g, s, x + 9, y - 64, 4, 12); } else { R(g, '#fff', x + 9, y - 44, 4, 8); R(g, s, x + 9, y - 36, 4, 9); }
  R(g, s, x - 10, y - 64, 20, 18); R(g, h, x - 11, y - 70, 22, 9); R(g, h, x - 11, y - 64, 3, 8); R(g, h, x + 8, y - 64, 3, 8); if (!ben) R(g, h, x + 10, y - 66, 6, 14);
  R(g, '#1c1626', x - 6, y - 58, 3, 4); R(g, '#1c1626', x + 3, y - 58, 3, 4); if (ben) { g.strokeStyle = '#3b3550'; g.lineWidth = 1; g.strokeRect(x - 7.5, y - 59.5, 6, 6); g.strokeRect(x + 1.5, y - 59.5, 6, 6); } R(g, '#c2524a', x - 2, y - 50, 5, up ? 3 : 1);
}
export function drawRusty(g, x, y, t, talk) {
  const m = '#9fb4c8', d = '#5f7690', k = '#22303f', bob = Math.round(Math.sin(t / 260));
  R(g, k, x - 15, y - 5, 30, 5); [-11, -3, 5].forEach(i => R(g, '#0f1720', x + i, y - 4, 6, 4)); y += bob;
  R(g, k, x - 14, y - 34, 28, 29); R(g, m, x - 13, y - 33, 26, 27); R(g, d, x - 13, y - 12, 26, 6); R(g, '#e8772e', x - 9, y - 28, 18, 3); R(g, '#c25a1c', x + 6, y - 20, 5, 4); R(g, '#c25a1c', x - 11, y - 16, 3, 3);
  R(g, '#39d98a', x - 6, y - 22, 4, 4); R(g, '#ffd166', x, y - 22, 4, 4);
  R(g, d, x - 3, y - 38, 6, 4); R(g, k, x - 13, y - 58, 26, 20); R(g, m, x - 12, y - 57, 24, 18); R(g, '#0d2233', x - 9, y - 53, 18, 9); const bl = t % 2600 < 120; [-6, 3].forEach(i => R(g, '#6ff0ff', x + i, bl ? y - 49 : y - 51, 4, bl ? 1 : 5));
  R(g, k, x - 5, y - 42, 10, talk && t % 240 < 120 ? 3 : 1); R(g, d, x - 1, y - 64, 2, 6); R(g, t % 900 < 450 ? '#ff5c5c' : '#7a2230', x - 2, y - 67, 4, 4);
  R(g, d, x - 18, y - 30, 4, 15); R(g, d, x + 14, y - 30, 4, 15); R(g, '#b98a55', x + 17, y - 52, 2, 48); for (let i = 0; i < 5; i++) R(g, i % 2 ? '#e9e4d4' : '#cfc8b4', x + 13 + i * 2, y - 7, 2, 7);
}
export function drawTeacher(g, x, y, t, cup) {
  const s = '#f0c096', h = '#2b2430';
  R(g, '#2b1d14', x - 8, y - 4, 7, 4); R(g, '#2b1d14', x + 1, y - 4, 7, 4); R(g, '#3d4258', x - 8, y - 32, 7, 28); R(g, '#3d4258', x + 1, y - 32, 7, 28);
  R(g, '#7fb6e6', x - 11, y - 56, 22, 25); R(g, '#5b93c4', x - 11, y - 34, 22, 3); R(g, '#8c2f39', x - 1, y - 55, 3, 15);
  R(g, '#7fb6e6', x - 15, y - 55, 4, 15); R(g, s, x - 15, y - 40, 4, 8); R(g, '#7fb6e6', x + 11, y - 55, 4, 9); R(g, s, x + 11, y - 60, 4, 6);
  R(g, s, x - 10, y - 75, 20, 19); R(g, h, x - 11, y - 81, 22, 8); R(g, h, x - 11, y - 75, 3, 7); R(g, h, x + 8, y - 75, 3, 7);
  R(g, '#1c1626', x - 6, y - 69, 3, 3); R(g, '#1c1626', x + 3, y - 69, 3, 3); R(g, '#a8483c', x - 4, y - 61, 8, 2);
  if (cup) drawCup(g, x + 14, y - 60, t);
}
export function drawCup(g, x, y, t) {
  const a = '#ffd23f', b = '#c98a12', w = '#fff6c4';
  R(g, b, x - 5, y - 2, 11, 3); R(g, a, x - 1, y - 7, 3, 5); R(g, b, x - 8, y - 17, 17, 6); R(g, a, x - 6, y - 19, 13, 12); R(g, w, x - 4, y - 17, 2, 8); R(g, b, x + 4, y - 17, 3, 9);
  const k = Math.floor(t / 180) % 4; [[-10, -22], [10, -20], [0, -26], [9, -6]].forEach(([dx, dy], i) => { if (i === k) { R(g, '#fff', x + dx, y + dy - 2, 1, 5); R(g, '#fff', x + dx - 2, y + dy, 5, 1); } });
}
/* Nền dự phòng */
export function drawClass(g) {
  R(g, '#f3dfae', 0, 0, 320, 118); R(g, '#e8cd92', 0, 104, 320, 14); R(g, '#b98a55', 0, 116, 320, 3);
  for (let y = 119; y < 180; y += 10) { R(g, (y / 10 | 0) % 2 ? '#c99a63' : '#c2925a', 0, y, 320, 10); R(g, '#a87846', 0, y + 9, 320, 1); for (let x = (y * 7) % 60; x < 320; x += 64) R(g, '#a87846', x, y, 1, 10); }
  [14, 62].forEach(x => { R(g, '#8a5a34', x, 18, 42, 58); R(g, '#8fd3f5', x + 3, 21, 36, 52); R(g, '#d6f1fb', x + 3, 21, 36, 16); R(g, '#7cc36a', x + 3, 60, 36, 13); R(g, '#8a5a34', x + 20, 21, 2, 52); R(g, '#8a5a34', x + 3, 46, 36, 2); });
  R(g, '#7a4a28', 118, 20, 100, 58); R(g, '#1f5a46', 122, 24, 92, 50); R(g, '#2a6d56', 124, 26, 88, 8); R(g, '#e9e4d4', 150, 79, 14, 2); R(g, '#7a4a28', 118, 76, 100, 4);
  R(g, '#e9f5ee', 132, 42, 38, 1); R(g, '#e9f5ee', 132, 50, 60, 1); R(g, '#e9f5ee', 132, 58, 48, 1);
  R(g, '#7a4a28', 244, 66, 60, 5); R(g, '#5f3b20', 248, 71, 4, 8); R(g, '#5f3b20', 296, 71, 4, 8);
  g.globalAlpha = 0.16; g.fillStyle = '#fff6c4'; g.beginPath(); g.moveTo(14, 20); g.lineTo(104, 20); g.lineTo(210, 180); g.lineTo(70, 180); g.fill(); g.globalAlpha = 1;
}
export function drawHall(g) {
  const sky = ['#ff9a5c', '#ff8656', '#f06f5c', '#c95a72']; R(g, '#7d4a63', 0, 0, 320, 180);
  for (let i = 0; i < 5; i++) { const x = 10 + i * 64; R(g, '#4a2a42', x, 16, 46, 70); sky.forEach((c, k) => R(g, c, x + 3, 19 + (3 - k) * 16, 40, 16)); if (i === 3) R(g, '#ffe08a', x + 16, 52, 14, 14); R(g, '#4a2a42', x + 21, 19, 3, 64); }
  R(g, '#5e3650', 0, 96, 320, 22); R(g, '#3e2238', 0, 116, 320, 3);
  for (let y = 119, k = 0; y < 180; y += 12, k++) { R(g, k % 2 ? '#a8644f' : '#9c5a4a', 0, y, 320, 12); R(g, '#7f4540', 0, y + 11, 320, 1); }
  g.globalAlpha = 0.2; g.fillStyle = '#ffb46b'; for (let i = 0; i < 5; i++) { const x = 10 + i * 64; g.beginPath(); g.moveTo(x, 119); g.lineTo(x + 46, 119); g.lineTo(x + 26, 180); g.lineTo(x - 34, 180); g.fill(); } g.globalAlpha = 1;
}

export function AssetModal({ assets, setAssets, errors, onClose }) {
  const [urls, setUrls] = useState({}), [note, setNote] = useState(''), box = useRef(null);
  useEffect(() => { const k = e => e.key === 'Escape' && onClose(); addEventListener('keydown', k); if (box.current) box.current.focus(); return () => removeEventListener('keydown', k); }, [onClose]);
  const put = (key, v) => { setAssets(a => ({ ...a, [key]: v })); setNote(''); Sound.play('pop'); };
  const file = (key, f) => {
    if (!f) return; if (!/^image\/(png|jpe?g)$/.test(f.type)) { setNote('Chỉ nhận ảnh PNG hoặc JPG.'); return; } if (f.size > 5 * 1024 * 1024) { setNote('Ảnh lớn hơn 5 MB, hãy chọn ảnh nhỏ hơn.'); return; }
    const r = new FileReader(); r.onload = () => put(key, String(r.result)); r.onerror = () => setNote('Không đọc được file ảnh.'); r.readAsDataURL(f);
  };
  const url = key => { const u = String(urls[key] || '').trim(); if (!/^https?:\/\/\S+$/i.test(u) && !/^data:image\/(png|jpe?g);base64,/i.test(u)) { setNote('Link ảnh phải bắt đầu bằng http:// hoặc https://'); return; } put(key, u); };
  return (
    <div className="fixed inset-0 z-[60] bg-black/75 flex items-center justify-center p-3" onPointerDown={e => e.target === e.currentTarget && onClose()}>
      <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Cài đặt ảnh" data-assets className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-slate-900 border-4 border-white shadow-[8px_8px_0_#000] p-4 outline-none">
        <div className="flex items-center gap-2"><h2 className="font-pixel text-3xl text-yellow-300 flex-1">🖼️ Cài đặt ảnh</h2><button type="button" onClick={onClose} className="min-w-[44px] min-h-[44px] font-pixel text-2xl bg-rose-600 text-white" aria-label="Đóng">✕</button></div>
        <p className="text-[14px] text-slate-300 mt-1">Chọn ảnh PNG/JPG từ máy hoặc dán link ảnh. Ảnh chỉ dùng trong lần mở trang này; tải lại trang là về ảnh mặc định.</p>
        {note && <p className="mt-2 text-rose-300" role="alert">{note}</p>}
        <div className="grid gap-3 mt-3 sm:grid-cols-2">{Object.keys(DEFAULT_ASSETS).map(key => (
          <div key={key} className="border-4 border-slate-600 p-2" data-asset={key}>
            <p className="font-pixel text-xl text-white leading-none">{ASSET_INFO[key].name}</p><p className="text-[12px] text-slate-300 mt-1">{ASSET_INFO[key].hint}</p>
            <div className="mt-2 h-24 bg-slate-950 flex items-center justify-center overflow-hidden">{assets[key] && !errors[key] ? <img src={assets[key]} alt={ASSET_INFO[key].name} className="max-h-24 max-w-full pixelated" /> : <span className="text-[14px] text-slate-300 text-center">{errors[key] ? '⚠ Không tải được ảnh, đang dùng tranh pixel' : 'Đang dùng tranh pixel tự vẽ'}</span>}</div>
            <label className="mt-2 flex items-center justify-center min-h-[44px] bg-indigo-800 text-white font-pixel text-xl cursor-pointer">📁 Chọn file ảnh<input type="file" accept="image/png,image/jpeg" className="sr-only" onChange={e => file(key, e.target.files && e.target.files[0])} /></label>
            <div className="flex gap-2 mt-2"><input type="url" inputMode="url" aria-label={'Link ảnh ' + ASSET_INFO[key].name} placeholder="Dán link ảnh https://..." value={urls[key] || ''} onChange={e => { const v = e.target.value; setUrls(u => ({ ...u, [key]: v })); }} className="flex-1 min-w-0 min-h-[44px] px-2 text-[16px] bg-slate-950 text-white border-2 border-slate-500" /><button type="button" onClick={() => url(key)} className="min-h-[44px] px-3 font-pixel text-xl bg-slate-700 text-white">Dùng</button></div>
            {assets[key] !== DEFAULT_ASSETS[key] && <button type="button" onClick={() => put(key, DEFAULT_ASSETS[key])} className="mt-2 w-full min-h-[44px] font-pixel text-lg bg-slate-800 text-slate-100">↺ Dùng lại ảnh mặc định</button>}
          </div>))}</div>
        <div className="text-right mt-4"><button type="button" onClick={onClose} className="font-pixel text-2xl min-h-[48px] px-6 bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]">XONG</button></div>
      </div>
    </div>
  );
}
