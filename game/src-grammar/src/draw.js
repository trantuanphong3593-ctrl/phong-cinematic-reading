/* Tranh pixel vẽ bằng khối, dùng chung mọi chủ điểm */
/* ---------- Tranh pixel dự phòng vẽ bằng khối (gốc = chân nhân vật) ---------- */
export const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
export function drawHero(g, x, y, ben, up) {
  const s = '#f6c9a0', h = ben ? '#6b4424' : '#1d1a24', n = '#26356e';
  R(g, '#7a4a28', x - 7, y - 4, 6, 4); R(g, '#7a4a28', x + 1, y - 4, 6, 4);
  if (ben) { R(g, n, x - 7, y - 26, 6, 22); R(g, n, x + 1, y - 26, 6, 22); } else { R(g, s, x - 6, y - 16, 4, 12); R(g, s, x + 2, y - 16, 4, 12); R(g, n, x - 10, y - 28, 20, 13); }
  R(g, '#fff', x - 9, y - 45, 18, 19); R(g, '#d92b3a', x - 4, y - 46, 8, 4); R(g, '#d92b3a', x - 1, y - 42, 3, 7);
  R(g, '#fff', x - 13, y - 44, 4, 8); R(g, s, x - 13, y - 36, 4, 9); if (up) { R(g, '#fff', x + 9, y - 52, 4, 9); R(g, s, x + 9, y - 64, 4, 12); } else { R(g, '#fff', x + 9, y - 44, 4, 8); R(g, s, x + 9, y - 36, 4, 9); }
  R(g, s, x - 10, y - 64, 20, 18); R(g, h, x - 11, y - 70, 22, 9); R(g, h, x - 11, y - 64, 3, 8); R(g, h, x + 8, y - 64, 3, 8); if (!ben) R(g, h, x + 10, y - 66, 6, 14);
  R(g, '#1c1626', x - 6, y - 58, 3, 4); R(g, '#1c1626', x + 3, y - 58, 3, 4); if (ben) { g.strokeStyle = '#3b3550'; g.lineWidth = 1; g.strokeRect(x - 7.5, y - 59.5, 6, 6); g.strokeRect(x + 1.5, y - 59.5, 6, 6); } R(g, '#c2524a', x - 2, y - 50, 5, up ? 3 : 1);
}

