import sys, glob, os, numpy as np, soundfile as sf, pyloudnorm as pyln
SR=48000
def bands(x):
    m=x.mean(1) if x.ndim==2 else x
    N=1<<16; hop=N//2; acc=0
    for i in range(0,len(m)-N,hop):
        acc=acc+np.abs(np.fft.rfft(m[i:i+N]*np.hanning(N)))**2
    f=np.fft.rfftfreq(N,1/SR); tot=acc.sum()
    edges=[20,40,80,160,315,630,1250,2500,5000,10000,20000]
    return [10*np.log10(acc[(f>=a)&(f<b)].sum()/tot) for a,b in zip(edges,edges[1:])]
def report(path, loud_only=True):
    x,sr=sf.read(path); assert sr==SR, sr
    meter=pyln.Meter(SR)
    lu=meter.integrated_loudness(x)
    b=bands(x)
    print(f"{os.path.basename(path)[:28]:28s} {len(x)/SR:6.1f}s LUFS {lu:6.2f} | "+" ".join(f"{v:6.1f}" for v in b))
print(" "*29+"            bands:  20-40  40-80  80-160 160-315 315-630 .6-1.2k 1.2-2.5k 2.5-5k 5-10k 10-20k")
for p in sys.argv[1:]: report(p)
