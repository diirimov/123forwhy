import sys, glob, os, numpy as np, soundfile as sf
SR=48000
d=sys.argv[1]
edges=[20,80,315,1250,5000,20000]
for p in sorted(glob.glob(d+"/stems/*.wav")):
    x,_=sf.read(p); m=x.mean(1)
    # active rms: over 50ms windows above -60
    w=int(0.05*SR); r=np.sqrt(np.mean(m[:len(m)//w*w].reshape(-1,w)**2,1)); act=r[r>1e-3]
    rms=20*np.log10(np.sqrt(np.mean(act**2))+1e-12) if len(act) else -99
    S=np.abs(np.fft.rfft(m))**2; f=np.fft.rfftfreq(len(m),1/SR); tot=S.sum()+1e-20
    b=[10*np.log10(S[(f>=a)&(f<c)].sum()/tot+1e-12) for a,c in zip(edges,edges[1:])]
    print(f"{os.path.basename(p):14s} peak {20*np.log10(np.abs(x).max()+1e-9):6.1f} actRMS {rms:6.1f}  active {len(act)*0.05:5.1f}s  "+" ".join(f"{v:6.1f}" for v in b))
