src=open('/home/claude/net/ghep.py').read(); i=src.index('def cut'); j=src.index('cut(A,(15'); exec(src[:src.index('hall=o(')]); exec(src[i:j])
T=o('1798804414233-cujj5p-4e817561.png'); 
x=np.asarray(T).astype(float); k=np.clip((np.minimum(x[...,0],x[...,2])-x[...,1]-90)/100,0,1)[...,None]; T=Image.fromarray((x*(1-k)+np.array([205,70,225])*k).astype(np.uint8)); cut(T,(18,26,182,182),130,'src-pho/img/tobanh.webp')
