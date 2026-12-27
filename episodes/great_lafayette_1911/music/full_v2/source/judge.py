"""python3 judge.py DIR NAME ... : the listener's scores of sketches made by try.py"""
import sys, warnings; warnings.filterwarnings("ignore"); import os; sys.path.insert(0,os.path.normpath(os.path.dirname(os.path.abspath(__file__))+"/../../full/source")); import numpy as np, ears
TX={**ears.TEXT,"es":ears.GENRE["electro swing"]}; TE=ears.text(list(TX.values()))
for n in sys.argv[2:]:
    Z=np.load(f"{sys.argv[1]}/try_{n}.npz"); y=sum(Z[k] for k in Z.files); o=[]
    for t in (33.18,45.):
        z=y[int((t-25)*16000):int((t-10)*16000)]; z=np.tanh(z/np.sqrt(np.mean(z**2))*.12*1.6)/1.6; c=dict(zip(TX,100*(TE@ears.music((z/np.sqrt(np.mean(z**2))*.12).astype(np.float32))))); o.append("%4.1f s: score %+.1f game %.0f midi %.0f swing %.0f"%(t,np.mean([c["dance!"],c["club"],c["viral"]])-np.mean([c["bg"],c["game"],c["cine"],c["midi"]]),c["game"],c["midi"],c["es"]))
    print("%-10s"%n," | ".join(o),flush=True)
