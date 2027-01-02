/* 🖼️ ẢNH: 4 khóa trong DEFAULT_ASSETS. Để '' = canvas tự vẽ tranh pixel. Giáo viên thay ảnh ở nút "Cài đặt ảnh" (tải file hoặc dán link; chỉ dùng trong lần mở trang đó). */
import React, { useEffect, useRef, useState } from 'react';
import { DEFAULT_ASSETS, ASSET_INFO, LEO_KEY, drawLeo } from '@topic/look.jsx';
import * as LOOK from '@topic/look.jsx';
import { Sound } from './sound.js';

export { DEFAULT_ASSETS };
export const LEO_N = Object(LOOK).LEO_N || 3, HERO_N = 4;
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
  return { ...st, imgs: { ...st.imgs, leo: st.imgs[LEO_KEY] } };   // imgs.leo: Mèo Leo của chủ điểm này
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
  return <canvas ref={cv} aria-hidden="true" className={`${img && img.naturalHeight > h ? '' : 'pixelated'} ${className}`} style={{ height: h, width: 'auto', maxWidth: '100%', transform: flip ? 'scaleX(-1)' : 'none' }} />;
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
