"""python3 full_qa.py STEMS_DIR : the full track against the approved hook, bar by bar, plus audibility of the room sounds and the loop seam."""
import sys, json, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
from groove import measure
from qa import true_peak, phone, clicks
from sp_v2_full import SEC
N="SLEEP_PARALYSIS_V2_FULL_60S"; x,sr=sf.read(f"../{N}.wav"); h,_=sf.read("../SLEEP_PARALYSIS_V2_THE_SHADOW.wav"); M=pyln.Meter(sr); j=json.load(open(f"../cues/{N}_BEATS.json")); bar=j["bar_s"]
db=lambda v:20*np.log10(np.maximum(v,1e-9)); rms=lambda y:np.sqrt(np.mean(y**2))
print(len(x)/sr,"LUFS",round(M.integrated_loudness(x),2),"TP",round(true_peak(x,sr),2),"clip",(abs(x)>=.9999).sum(),"clicks",clicks(x,sr),"phone",round(M.integrated_loudness(phone(x,sr))-M.integrated_loudness(x),2),"mono",round(M.integrated_loudness(np.stack([x.mean(1)]*2,1))-M.integrated_loudness(x),2))
n=int(14.1*sr); a,b=x[:n].mean(1),h[:n].mean(1); print("vs approved hook, bars 1-8: correlation",round(float(np.corrcoef(a,b)[0,1]),4),"level diff",round(float(db(rms(a))-db(rms(b))),2))
print("LUFS/bar",[round(M.integrated_loudness(x[int(k*bar*sr):int((k+1)*bar*sr)]),1) for k in range(34)])
for a,nm,_ in SEC:
    m=measure(f"../{N}.wav",136,a*bar,3,.53); print(nm.ljust(9),"off_gap",m["off_gap"],"crest",m["crest"],"bands",m["bands"])
S=lambda n:sf.read(f"{sys.argv[1]}/{N}/{n}.wav")[0]; pm=S("premaster"); bp=lambda y,lo,hi:signal.sosfiltfilt(signal.butter(4,[lo,hi],"band",fs=sr,output="sos"),y,axis=0)
for n_ in ("steps","creak","cloth","breath","heart","vox_whisper","vox_ooh","knock","vox_ha"):
    y0=S(n_); lo,hi=((45,200) if n_=="heart" else (700,8000)); y,r=bp(y0,lo,hi),bp(pm-y0,lo,hi); e=np.sqrt(np.convolve(np.max(y**2,1),np.ones(1440)/1440,"same")); pk,_=signal.find_peaks(e,height=e.max()*.3,distance=9000); v=[]
    for i in pk:
        a,b=max(i-1200,0),i+1200; c=int(rms(y[a:b,1])>rms(y[a:b,0])); v.append(db(rms(y[a:b,c]))-db(rms(r[a:b,c])))
    print(f"{n_:12s} vs mix near ear: median {np.median(v):.1f} min {min(v):.1f} max {max(v):.1f} n={len(v)}")
l=np.concatenate([x[-sr:],x[:sr]]); d=abs(np.diff(l.mean(1))); print("loop seam step",round(float(d[sr-300:sr+300].max()),4),"typical max",round(float(np.percentile(d,99.9)),4))
