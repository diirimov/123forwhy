import numpy as np, glob, os, sys
from scipy.signal import stft
from scipy.ndimage import median_filter
D=sys.argv[1]; SR=48000
tr={os.path.basename(f)[:-4]:np.load(f).mean(1) for f in glob.glob(D+'/*.npy')}
full=sum(tr.values())
def feats(x):
    f,t,Z=stft(x,SR,nperseg=2048,noverlap=1536); M=np.abs(Z)
    band=(f>=2500)&(f<=10000); Mb=M[band]
    # harmonic = median along time (sustained tones), percussive = median along freq
    H=median_filter(Mb,size=(1,17)); P=median_filter(Mb,size=(17,1))
    noise=np.maximum(Mb-np.maximum(H,P),0)  # residual: neither tonal nor clean transient -> scrape/grit
    sust=np.minimum(Mb,P)*(P>H)              # broadband sustained noise (sizzle/hiss)
    return (noise**2).sum(0), (sust**2).sum(0), (Mb**2).sum(0)
base=feats(full)
db=lambda a,b:10*np.log10((a.sum()+1e-12)/(b.sum()+1e-12))
print(f"{'variant':28s} {'residual-grit':>13s} {'broadband-noise':>15s} {'HF total':>9s}")
groups=[[k] for k in ['shovel','bats','creak','riser','wind','tamb','impact','knock','heartfx','bells','carillon','ohat','hats','clap','vln','dulc','bass','psal']]
groups+= [['bats','creak'],['shovel','bats','creak','riser','wind'],['shovel','bats','creak','riser','wind','tamb']]
for g in groups:
    if not all(k in tr for k in g): continue
    v=feats(full-sum(tr[k] for k in g))
    print(f"{'-'+'+'.join(g):28s} {db(v[0],base[0]):13.2f} {db(v[1],base[1]):15.2f} {db(v[2],base[2]):9.2f}")
