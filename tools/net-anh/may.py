from PIL import Image; import numpy as np
S=Image.open('/tmp/claude-tool-results/9aca5492-75a6-5e0a-94e0-fe196a7c0e82/mcp-Canva-blob-1798805232074-fqo92m-e6bbc391.png').convert('RGB').crop((460,166,572,268)); x=np.asarray(S).astype(float)
bg=np.median(x[:4].reshape(-1,3),0); d=np.abs(x-bg).sum(2); a=np.clip((d-50)/50,0,1); L=x.mean(2); L=(L-np.percentile(L[a>.9],4))/(np.percentile(L[a>.9],85)-np.percentile(L[a>.9],4)); L=L.clip(0,1)[...,None]
c=np.array([178,205,236])*(1-L)+np.array([255,255,255])*L; im=Image.fromarray(np.dstack([c,a*255*.9]).astype(np.uint8),'RGBA'); im=im.crop(im.getchannel('A').getbbox()).resize((150,76),Image.LANCZOS)
im.save('/home/claude/phong-cinematic-reading/game/nen/may.webp',quality=88,method=6); u=Image.new('RGB',(320,160),'#1b58b8'); u.paste(im,(60,40),im); u.save('/tmp/may.png')
