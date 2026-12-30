"""Cắt tờ dân làng và đồ vật (raw/folk.jpg, 4 cột 2 hàng)."""
from prep import *
def lam():
    k=key('folk'); X=[0,303,606,909,1211]; o=lambda c,r,w:cat(k,(X[c],340*r,X[c+1],340*(r+1)),w)
    hang([o(0,0,200),o(1,0,230),o(2,0,230)],'folk'); hang([o(3,0,240)],'wres'); hang([o(0,1,170),o(1,1,170),o(2,1,110),o(3,1,170)],'prop')
