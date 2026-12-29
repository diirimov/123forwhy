import os,sys,soundfile as sf,numpy as np
from kokoro_onnx import Kokoro
M=os.path.expanduser('~/.cache/kokoro'); k=Kokoro(M+'/kokoro-v1.0.onnx',M+'/voices-v1.0.bin')
T={'a':"In medieval Europe, some people feared the sun more than the darkness.",'b':"In medieval Europe, some people feared the sun, more than the darkness.",'c':"In medieval Europe some people feared the sun more than the darkness."}
for n,t in T.items():
  for s in (1.0,1.08,1.15):
    a,sr=k.create(t,voice='bm_george',speed=s,lang='en-gb'); i=np.where(np.abs(a)>.012)[0]; a=a[i[0]:i[-1]]
    e=np.convolve(a**2,np.ones(480)/480,'same')**.5; q=e<.012; r=[];st=None
    for j in range(len(q)):
      if q[j] and st is None: st=j
      if not q[j] and st is not None:
        if j-st>.05*sr: r.append((round(st/sr,2),round(j/sr,2)))
        st=None
    print(n,s,round(len(a)/sr,2),r); sf.write(f'{n}_{s}.wav',a,sr)
