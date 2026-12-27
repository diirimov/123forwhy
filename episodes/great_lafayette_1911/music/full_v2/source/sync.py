"""python3 sync.py WAV ... : the moments the finished film waits for. Is there an attack in the new song (within 25 ms), and how strong is it against the ordinary beats?"""
import sys, os, numpy as np, soundfile as sf
from diag import bw, SR
P=[("border crashes down",25.909),("second drop, smoke",33.182),("bars 20",40.455),("ring 1",45.909),("ring 2",46.275),("no rings",46.591),("lawyer realises, payoff",47.727),("second search",49.091),("diamond rings",51.364),("light 1",52.273),("light 2",52.50),("the double",53.182),("double behind curtain",55.0),("final bow",56.818),("last bar",58.636),("last beat",59.545)]
for p in sys.argv[1:]:
    y,_=sf.read(p); m=y.mean(1); print(os.path.basename(p)); h=int(.005*SR); F=[]
    for a,b in ((60,250),(300,3000),(3000,12000)):
        x=bw(m,a,b); e=np.sqrt(np.add.reduceat(x**2,np.arange(0,len(x),h))/h); e=np.log10(e+1e-4); F.append(np.clip(e[4:]-e[:-4],0,None))
    f=sum(F); beats=np.array([f[int(i*60/132/.005)-6:int(i*60/132/.005)+4].max() for i in range(10,131)]); q=np.median(beats)
    print("  "+" | ".join("%s %.2f s: %+d ms, %.1fx"%(n,t,round((int(np.argmax(f[max(int(t/.005)-7,0):int(t/.005)+4]))-7+2)*5),f[max(int(t/.005)-7,0):int(t/.005)+4].max()/q) for n,t in P))
