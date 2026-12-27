import json,re,sys,os
from playwright.sync_api import sync_playwright
B='http://localhost:8765/'
TEN=['Nguyễn Văn An','Trần Thị Bình','Lê Minh Châu','Phạm Gia Đạt','Hoàng Thu Hà','Vũ Quốc Khánh','Đặng Ngọc Lan','Bùi Đức Long','Đỗ Khánh Ly','Hồ Tuấn Minh','Ngô Bảo Nam','Dương Yến Nhi','Lý Hoàng Phúc','Phan Mai Quỳnh','Trương Anh Thư','Đinh Hải Yến']
def api(r):
    q=r.request
    if q.method=='POST': return r.fulfill(json={'ok':True})
    m=re.search(r'[?&]tiendo',q.url)
    if m: return r.fulfill(json={'ok':True,'progress':{}})
    if 'lop=' in q.url: return r.fulfill(json={'ok':True,'students':[{'stt':i+1,'ten':t} for i,t in enumerate(TEN)]})
    r.fulfill(json={'ok':True})
def ctx(p,w=1280,h=720,who=True,**k):
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); c=b.new_context(viewport={'width':w,'height':h},**k); c.route('**/script.google.com/**',api)
    if who: c.add_init_script("if(!localStorage['rq-who'])localStorage['rq-who']=JSON.stringify({lop:'7/1',stt:'1',ten:'Nguyễn Văn An'})")
    return b,c
