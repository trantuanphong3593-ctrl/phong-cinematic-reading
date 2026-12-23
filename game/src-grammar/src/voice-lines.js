/* Danh sách mọi câu cần giọng của 1 chủ điểm: [[vai, câu]]. Dùng cho gen-voice.py và build.py (báo câu thiếu giọng) */
export const voiceLines = T => {
  const o = [], add = (w, t) => (w === 'hero' ? ['mina', 'ben'] : [w]).forEach(x => o.push([x, t]));
  T.SCENES.forEach(s => { [...s.lines, ...(s.after || [])].forEach(l => add(l.who, l.en)); (s.asks || []).forEach(q => add(q.who || s.suspect || 'leo', q.okEn)); });
  T.LEO_READS.forEach(t => o.push(['leo', t])); return o;
};
