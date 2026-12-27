"""python3 try.py DIR NAME key=value ... : a quick sketch of B (bars 12-30) with other choices, on a stored copy of the approved bars; the listener's score for the second drop and the payoff. Not the final sound: no master"""
import sys, os, pickle, warnings; warnings.filterwarnings("ignore"); os.environ["LAF_PACK"]="/nonexistent"
import v2_rev as m; from laf import *; import time
D,name=sys.argv[1:3]; ver="b"; P=f"{D}/base.pkl"; m.KICKS[:]=m.KICKS; m.F.BARS,m.F.KICKS=12,m.KICKS; t0=time.time()
for a in sys.argv[3:]:
    k,v=a.split("=")
    if k=="ver": ver=v
    else: m.OPT[k]=int(v) if v.isdigit() else v
if not os.path.exists(P): S.reset(); B=m.F.play(); pickle.dump((B.n,{k:v.astype(np.float32) for k,v in B.items()}),open(P+f".{os.getpid()}","wb"),4); os.replace(P+f".{os.getpid()}",P); print("base",round(time.time()-t0),"s",flush=True)
def base():
    n,d=pickle.load(open(P,"rb")); B=Bus(n)
    for k in list(d): B[k]=d.pop(k).astype(float)
    return B
m.BASE=base; S.reset(); C=m.C; B=m.play(ver); print("play",round(time.time()-t0),"s",flush=True); O=desk(B,C,m.spec(ver),m.KICKS,slice(int(C.drop*SR),15*SR)); a=int(25*SR); x={k:resample_poly(v[a:60*SR].mean(1),1,3).astype(np.float32) for k,v in O.items() if not k.startswith("i_")}; np.savez(f"{D}/try_{name}.npz",**x); print(name,"done",round(time.time()-t0),"s",flush=True)
