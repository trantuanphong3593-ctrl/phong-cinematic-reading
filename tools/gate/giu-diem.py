"""Bài mới chưa có trong BAI_HOP_LE của Apps Script: GIỮ điểm trên máy và tự gửi lại, không bỏ (26/12/2026).  python3 giu-diem.py <App.jsx> ..."""
import sys
for f in sys.argv[1:]:
    s=open(f,encoding='utf8').read()
    if 'CHUA_MO' in s: continue
    def r(a,b):
        global s; assert s.count(a)==1,(f,s.count(a),a[:60]); s=s.replace(a,b)
    r("  let apiUrl = null, ready = null, busy = false, timer = null;\n","  let apiUrl = null, ready = null, busy = false, timer = null;\n  const CHUA_MO = 'Bài không có trong danh sách';   // bài mới, máy chủ chưa mở nhận điểm: giữ lại, gửi sau\n")
    r("        else update(sid, x => { x.err = (res","        else if (res && res.error === CHUA_MO) update(sid, x => { x.tries++; x.next = Date.now() + 300000; x.why = 'thầy cô chưa mở nhận điểm bài này'; });\n        else update(sid, x => { x.err = (res")
    r("const soon = () => { const o = outbox(); o.forEach(x => { if (!x.err)","const soon = () => { const o = outbox(); o.forEach(x => { if (x.err === CHUA_MO) delete x.err; if (!x.err)")
    open(f,'w',encoding='utf8').write(s); print('ok',f)
