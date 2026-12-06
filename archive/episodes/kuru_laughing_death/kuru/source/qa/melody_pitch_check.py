import sys, numpy as np, soundfile as sf
sys.path.insert(0,".")
import song as G, arrange as A
SR=48000
x,_=sf.read(sys.argv[1]+"/stems/"+sys.argv[2]+".wav"); m=x.mean(1)
bars=[int(b) for b in sys.argv[3].split(",")]
seqs={2:G.CALL,3:G.RESP,4:G.CALL2,5:G.ANS,30:G.TWIST,10:G.B_THEME[0],11:G.B_THEME[1],12:G.B_THEME[2],13:G.B_THEME[3],16:G.low(G.CALL),17:G.C_EB}
errs=[]
for b in bars:
    out=[]
    for s,l,mm in seqs[b]:
        t=G.ts(G.at(b,s)); i=int((t+0.015)*SR); seg=m[i:i+int(0.07*SR)]
        N=1<<17; S=np.abs(np.fft.rfft(seg*np.hanning(len(seg)),N)); f=np.fft.rfftfreq(N,1/SR)
        f0=440*2**((mm-69)/12); msk=(f>f0*0.84)&(f<f0*1.19)
        pk=f[msk][np.argmax(S[msk])]; est=69+12*np.log2(pk/440)
        out.append(f"{mm}:{est-mm:+.2f}"); errs.append(est-mm)
    print(b," ".join(out))
print("max |err| semitones:", np.max(np.abs(errs)).round(3))
