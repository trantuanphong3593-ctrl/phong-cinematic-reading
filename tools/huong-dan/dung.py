import pickle,json,base64,subprocess,os,sys,cv2,numpy as np,soundfile as sf
from kb import K
SR=44100; FPS=30; V=os.environ.get('GIONG','voice'); DUR=json.load(open(V+'/dur.json')); GAP=.5
def vo(sc,i): x,sr=sf.read(f'{V}/{sc}-{i}.wav',dtype='float32'); assert sr==SR; return x
def dec(d): return cv2.cvtColor(cv2.imdecode(np.frombuffer(base64.b64decode(d),np.uint8),1),cv2.COLOR_BGR2RGB)
rd=lambda f:cv2.cvtColor(cv2.imread(f),cv2.COLOR_BGR2RGB)
def scene(sc,lb,L):
    if sc in('c0','c14'):
        t=.5 if sc=='c0' else .4; M=[]
        for i in range(len(L)): M.append(t); t+=DUR[f'{sc}-{i}']+(.5 if sc=='c0' else .25)
        T=t+(.4 if sc=='c0' else 5); 
        if sc=='c0': F=[(0,'img/c0.png')]
        else: F=[(0,'img/c14-0.png'),(M[0]+1.6,'img/c14-1.png'),(M[0]+3.5,'img/c14-2.png'),(M[1]+.2,'img/c14-3.png'),(M[1]+1.6,'img/c14-4.png'),(M[2],'img/c14-9.png')]
        get=lambda d:rd(d)
    else:
        P=pickle.load(open(f'vid/{sc}.pkl','rb')); F,M0,T0=P['F'],P['M'],P['T']; get=dec
        # co giãn hình theo độ dài giọng: mỗi câu một đoạn, nhanh tối đa 1,25 lần
        A0=[0]+M0+[T0]; L0=[A0[k+1]-A0[k] for k in range(len(A0)-1)]; L1=[L0[0]]+[max(DUR[f'{sc}-{k}']+(.42 if k<len(M0)-1 else .6),L0[k+1]/1.25) for k in range(len(M0))]
        A1=list(np.cumsum([0]+L1)); M=A1[1:-1]; T=A1[-1]; F=[(float(np.interp(t,A0,A1)),d) for t,d in F]; print('  tốc độ hình',[round(a/b,2) for a,b in zip(L0[1:],L1[1:])])
    N=round(T*FPS); out=f'vid/{sc}.mp4'; tmp=f'vid/_{sc}.mp4'
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-g','60','-video_track_timescale','15360',tmp],stdin=subprocess.PIPE)
    fr=np.zeros((1080,1920,3),np.uint8); fr[:]=(8,6,24); S=[rd(f'img/s-{sc}-{i}.png') for i in range(len(L))]; j=-1; si=-1
    for n in range(N):
        t=n/FPS; k=j
        while k+1<len(F) and (F[k+1][0]<=t or k<0): k+=1
        if k!=j: j=k; fr[16:961,120:1800]=get(F[j][1])
        q=max([i for i,m in enumerate(M) if m<=t+.02] or [0])
        if q!=si: si=q; fr[961:1080]=S[q]
        f=fr
        a=min(1,(n+1)/6,(N-n)/6)
        if a<1: f=fr.copy(); f[:961]=cv2.convertScaleAbs(fr[:961],alpha=a)
        p.stdin.write(f.tobytes())
    p.stdin.close(); assert p.wait()==0; os.replace(tmp,out)
    A=np.zeros(round(N/FPS*SR),np.float32)
    for i,m in enumerate(M): x=vo(sc,i); s=round(m*SR)+int(.05*SR); x=x[:len(A)-s]; A[s:s+len(x)]+=x
    np.save(f'vid/{sc}.npy',A); json.dump([M,N/FPS],open(f'vid/{sc}.json','w')); print(sc,N,flush=True)
def music(T):
    # nhạc nền chiptune nhẹ tự viết: hợp âm C–Am–F–G, rải nốt
    n=int(T*SR); y=np.zeros(n+SR*2,np.float32); bpm=100; e=60/bpm/2; Hz=lambda m:440*2**((m-69)/12); CH=[(48,(60,64,67,72)),(45,(57,60,64,69)),(41,(57,60,65,69)),(43,(59,62,67,71))]; pt=[0,1,2,3,2,1,2,1]
    def tone(f,d,v,tri=True): t=np.arange(int(d*SR))/SR; w=2*np.abs(2*((t*f)%1)-1)-1 if tri else np.sin(2*np.pi*f*t); return (w*np.exp(-t*2.6)*np.minimum(1,t/.008)*v).astype(np.float32)
    i=0
    while i*e<T:
        b,c=CH[(i//8)%4]; s=int(i*e*SR); x=tone(Hz(c[pt[i%8]]),1.1,.5); y[s:s+len(x)]+=x[:len(y)-s]
        if i%8 in(0,4): x=tone(Hz(b),1.6,.8,False); y[s:s+len(x)]+=x[:len(y)-s]
        i+=1
    y=y[:n]; f=np.minimum(1,np.minimum(np.arange(n)/SR/1.5,(n-np.arange(n))/SR/3)); return y/np.abs(y).max()*f
if __name__=='__main__':
    only=sys.argv[1:]
    for sc,lb,L in K:
        if not only or sc in only: scene(sc,lb,L)
    open('vid/list.txt','w').write(''.join(f"file '{k[0]}.mp4'\n" for k in K))
    A=np.concatenate([np.load(f'vid/{k[0]}.npy') for k in K]); sf.write('vid/loi.wav',A,SR); sf.write('vid/nhac.wav',music(len(A)/SR),SR)
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-i','vid/list.txt','-i','vid/loi.wav','-i','vid/nhac.wav','-filter_complex','[1]loudnorm=I=-17:TP=-2:LRA=9,aresample=44100[v];[2]volume=0.045[m];[v][m]amix=inputs=2:normalize=0,alimiter=limit=0.9[a]','-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart','vid/_full.mp4'],check=True); os.replace('vid/_full.mp4','Huong dan hoc sinh - Video.mp4')
    # phụ đề srt
    t0=0; o=[]; n=0; ts=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,t*1000%1000)
    for sc,_,L in K:
        M,D=json.load(open(f'vid/{sc}.json'))
        for i,(c,_) in enumerate(L): n+=1; e=min(M[i+1] if i+1<len(M) else D,M[i]+DUR[f'{sc}-{i}']+.4); o.append(f'{n}\n{ts(t0+M[i])} --> {ts(t0+e)}\n{c}\n')
        t0+=D
    open('phu-de.srt','w').write('\n'.join(o)); print('tổng',t0)
