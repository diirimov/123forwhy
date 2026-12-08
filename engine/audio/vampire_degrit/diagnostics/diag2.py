import numpy as np, glob, os, sys
from scipy.signal import stft
from scipy.ndimage import median_filter
D=sys.argv[1]; SR=48000
tr={os.path.basename(f)[:-4]:np.load(f).mean(1) for f in glob.glob(D+'/*.npy')}
def spec(x):
    f,t,Z=stft(x,SR,nperseg=2048,noverlap=1536); return f,t,np.abs(Z)
full=sum(tr.values()); f,t,Mf=spec(full)
band=(f>=1500)&(f<=10000)
def grit(M):
    Mb=M[band]; H=median_filter(Mb,size=(1,17)); P=median_filter(Mb,size=(17,1))
    return np.maximum(Mb-np.maximum(H,P),0)
gf=grit(Mf); tot=(Mf[band]**2).sum()
print(f"{'track':10s} {'grit/own HF':>11s} {'HF vs mix dB':>12s} {'grit vs mix grit dB':>19s}")
rows=[]
for k,x in tr.items():
    _,_,M=spec(x); g=grit(M); hf=(M[band]**2).sum()
    rows.append((k,10*np.log10((g**2).sum()/(hf+1e-12)+1e-12),10*np.log10(hf/tot+1e-12),10*np.log10((g**2).sum()/(gf**2).sum()+1e-12)))
for r in sorted(rows,key=lambda r:-r[3]): print(f"{r[0]:10s} {r[1]:11.1f} {r[2]:12.1f} {r[3]:19.1f}")
