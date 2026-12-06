import numpy as np, glob, os, sys, soundfile as sf
from scipy.signal import stft
from scipy.ndimage import median_filter
SR=48000
def grit(x, lo=1500, hi=10000):
    f,t,Z=stft(x,SR,nperseg=2048,noverlap=1536); M=np.abs(Z); b=(f>=lo)&(f<=hi); Mb=M[b]
    H=median_filter(Mb,size=(1,17)); P=median_filter(Mb,size=(17,1))
    R=np.maximum(Mb-np.maximum(H,P),0)
    return (R**2).sum(0), (Mb**2).sum(0), (M[(f>=60)&(f<1500)]**2).sum(0), t
if __name__!="__main__": raise SystemExit
A=sys.argv[1]; B=sys.argv[2]
def load(d): return {os.path.basename(f)[:-4]:np.load(f).mean(1) for f in glob.glob(d+'/*.npy')}
a=load(A); b=load(B)
ra=grit(sum(a.values())); rb=grit(sum(b.values()))
print("PRE-MASTER MIX: grit(1.5-10k residual) %+.1f dB | HF total %+.1f dB | body 60-1500 %+.1f dB" % tuple(10*np.log10(rb[i].sum()/ra[i].sum()) for i in range(3)))
# grit-to-body ratio over time windows
print("grit relative to musical body, worst 1 s windows (dB):")
for nm,r in (("V2",ra),("CLEAN",rb)):
    k=int(1/((2048-1536)/SR)); n=len(r[0])//k
    q=10*np.log10(r[0][:n*k].reshape(n,k).sum(1)/(r[2][:n*k].reshape(n,k).sum(1)+1e-12)+1e-12)
    print(f"  {nm:6s} median {np.median(q):6.1f}  p95 {np.percentile(q,95):6.1f}  max {q.max():6.1f} at {q.argmax()}s")
print(f"{'track':9s} {'grit V2':>8s} {'grit CLEAN':>10s} {'change':>7s}")
for k in sorted(a, key=lambda k:-grit(a[k])[0].sum()):
    ga=grit(a[k])[0].sum(); gb=grit(b[k])[0].sum() if k in b else 0
    tot=ra[0].sum()
    print(f"{k:9s} {10*np.log10(ga/tot+1e-12):8.1f} {10*np.log10(gb/tot+1e-12) if gb>0 else -999:10.1f} {('muted' if gb==0 else '%+.1f'%(10*np.log10(gb/ga))):>7s}")
