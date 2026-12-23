import os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
h=os.path.expanduser('~/.cache/kokoro/'); k=Kokoro(h+'kokoro-v1.0.onnx',h+'voices-v1.0.bin')
for s in (1.05,1.1,1.15,1.2):
    a,sr=k.create("In Spain, a medicine made babies grow hair all over their bodies.",voice='bm_george',speed=s,lang='en-gb')
    nz=np.where(np.abs(a)>.01)[0]; a=a[max(0,nz[0]-120):nz[-1]+1200]; sf.write(f'n{s}.wav',a,sr); w=int(.02*sr); e=np.array([np.sqrt(np.mean(a[i:i+w]**2)) for i in range(0,len(a)-w,w)]); print(s,round(len(a)/sr,3),''.join('#' if x>.25*e.max() else '+' if x>.06*e.max() else '.' for x in e))
