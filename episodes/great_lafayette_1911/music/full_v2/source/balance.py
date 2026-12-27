"""python3 balance.py DIR a|b : from the stems (render_rev.py --tmp DIR): how far the tune stands over the band, and how loud each part is, in the first drop and in the revised sections"""
import sys, numpy as np; from scipy.signal import butter, sosfiltfilt
import pyloudnorm as pyln
D,v=sys.argv[1:3]; SR=48000; M=pyln.Meter(SR); T=lambda b:int((9+4*b)*60/132*SR); Z=np.load(f"{D}/{v}.npz"); g=20*np.log10(float(Z["gain"])); sos=butter(4,[350,4500],"band",fs=SR,output="sos"); q=lambda x:10*np.log10(np.mean(x**2)+1e-12)
K=[k for k in Z.files if k.startswith("b_") and not k.startswith("b_i_")]; TU=("b_lead","b_answer","b_horn","b_qhorn","b_saw"); S=[(0,4),(4,8),(12,16),(16,20),(20,24),(24,28)]; tune={s:0. for s in S}; rest={s:0. for s in S}; L={}
for k in K:
    x=Z[k]
    for s in S:
        p=x[T(s[0]):T(s[1])].astype(float); l=M.integrated_loudness(p); L.setdefault(k,[]).append(l+g if np.isfinite(l) else None); (tune if k in TU else rest)[s]=(tune if k in TU else rest)[s]+p.mean(1)
    del x
print("tune over the band 350-4500 Hz:"," ".join("%d-%d:%+.1f"%(*s,q(sosfiltfilt(sos,tune[s]))-q(sosfiltfilt(sos,rest[s]))) for s in S))
for k in K: print("%-8s"%k[2:]," ".join("%6s"%("%.1f"%x if x is not None else "-") for x in L[k]))
