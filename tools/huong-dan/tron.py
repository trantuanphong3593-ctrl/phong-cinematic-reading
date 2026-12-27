# trộn sắc thái giọng: ghi voice2.bin với vài giọng pha
import numpy as np
D='sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'; b=open(D+'voice.bin','rb').read(); h=b[:48]; a=np.frombuffer(b[48:],'<f4').copy(); T=a[:128000].reshape(10,12800); P=a[128000:].reshape(10,128)
MIX={0:{1:1},1:{1:.7,4:.3},2:{1:.5,4:.5},3:{1:.6,2:.4},4:{4:1},5:{5:1},6:{5:.6,8:.4},7:{5:.6,9:.4},8:{8:1},9:{2:1}}
t=np.stack([sum(w*T[k] for k,w in MIX[i].items()) for i in range(10)]); p=np.stack([sum(w*P[k] for k,w in MIX[i].items()) for i in range(10)])
open(D+'voice2.bin','wb').write(h+t.astype('<f4').tobytes()+p.astype('<f4').tobytes())
