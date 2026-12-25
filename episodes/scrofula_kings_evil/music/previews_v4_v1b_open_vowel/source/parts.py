"""python3 parts.py SRC OUT.npz: each part alone (dry, stereo -> mono sum and power sum of the sides)"""
import sys; sys.path.insert(0, sys.argv[1])
import numpy as np, choir_b as C, song_v1 as V, samp
from scrof2 import Court
from choirlib import sing_part
o={}
for p in "SATB":
    k=dict(C.MIX[p]); g=k.pop("g"); q=k.pop("p"); D=Court(V.NAME,V.BPM,V.SW,V.LENGTH,V.UP); samp.reset(); sing_part(D,"x",p,{b:getattr(C,p+"_")[r] for b,r in C.ORDER.items() if b<6},g,q,**k); o[p]=D.bus["x"][:15*48000].astype(np.float32)
np.savez(sys.argv[2],**o)
