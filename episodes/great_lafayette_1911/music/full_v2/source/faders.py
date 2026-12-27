"""python3 faders.py DIR NAME bus:dB+bus:dB ... : moves faders in a sketch of try.py and asks the listener again (mean of the second drop and the payoff)"""
import sys, warnings; warnings.filterwarnings("ignore"); import os; sys.path.insert(0,os.path.normpath(os.path.dirname(os.path.abspath(__file__))+"/../../full/source")); import numpy as np, ears
TX=dict(ears.TEXT); TE=ears.text(list(TX.values())); Z=np.load(f"{sys.argv[1]}/try_{sys.argv[2]}.npz"); X={k:Z[k] for k in Z.files}; full=sum(X.values())
for v in ["as is"]+sys.argv[3:]:
    y=full.copy()
    if v!="as is":
        for e in v.split("+"): n,g=e.split(":"); y=y+X[n]*(10**(float(g)/20)-1)
    r=[]
    for t in (33.18,45.):
        z=y[int((t-25)*16000):int((t-10)*16000)]; z=np.tanh(z/np.sqrt(np.mean(z**2))*.12*1.6)/1.6; c=dict(zip(TX,100*(TE@ears.music((z/np.sqrt(np.mean(z**2))*.12).astype(np.float32))))); r.append((np.mean([c["dance!"],c["club"],c["viral"]])-np.mean([c["bg"],c["game"],c["cine"],c["midi"]]),c["dance!"]))
    print("%-26s %+.1f %+.1f  mean %+.2f  dance %.0f %.0f"%(v,r[0][0],r[1][0],(r[0][0]+r[1][0])/2,r[0][1],r[1][1]),flush=True)
