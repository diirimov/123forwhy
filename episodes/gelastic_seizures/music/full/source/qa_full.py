"""QA of the 60 s track (needs GS_STEMS)."""
import full_score as F, glob, json, os, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
from groove import measure
import grit_check
SR=48000; O=os.path.join(F.HERE,"..")
p=f"{O}/GELASTIC_SEIZURES_FULL_SOUNDTRACK.wav"; x,_=sf.read(p); i=sf.info(p); c=json.load(open(f"{O}/BEATMAP.json"))
L=pyln.Meter(SR).integrated_loudness; print(i.samplerate,i.subtype,len(x)/SR,"LUFS %.2f TP %.2f"%(L(x),20*np.log10(np.abs(signal.resample_poly(x,4,1,axis=0)).max())))
m=x.mean(1,keepdims=True).repeat(2,1); print("mono loss %.2f"%(L(m)-L(x)))
bar=60/34; se=c["sections"]+[dict(t=60,name="")]
gr=grit_check.windows(x.mean(1),SR)
for a,b in zip(se,se[1:]):
    y=x[int(a["t"]*SR):int(b["t"]*SR)]; print("%-20s %.2f LUFS %.1f grit %.1f"%(a["name"],a["t"],L(y),np.median(gr[int(a["t"]):int(b["t"])])))
print("4-bar LUFS",[round(float(L(x[int(k*bar*SR):int((k+2)*bar*SR)])),1) for k in range(0,34,2)])
print("grit median %.1f worst %.1f @%d"%(np.median(gr),gr.max(),gr.argmax()))
for k in (0,8,12,17,22,26,30):
    g=measure(p,136,k*bar,3,.53); print("bar",k,{q:g[q] for q in("off_gap","crest","side_mid")})
v,_=sf.read(f"{O}/../hooks/01_THE_LAUGHING_GROOVE.wav"); n=int(14.0*SR); g=np.sum(x[:n]*v[:n])/np.sum(v[:n]**2)
print("opening vs approved: corr %.4f gain %.2f dB"%(np.corrcoef(x[:n,0],v[:n,0])[0,1],20*np.log10(g)))
z=np.concatenate([x[-480:],x[:480]]); d=np.abs(np.diff(z,axis=0)).max(1); print("seam step %.4f, typical max step near %.4f"%(d[479],np.sort(d)[-10]))
st={os.path.basename(f)[:-4]:np.load(f) for f in glob.glob(os.environ["GS_STEMS"]+"/full/*.npy")}
bp=lambda y,lo,hi:signal.sosfiltfilt(signal.butter(4,[lo,hi],"band",fs=SR,output="sos"),y.mean(1))
rms=lambda y,t,d=.09:10*np.log10(np.mean(y[int(t*SR):int((t+d)*SR)]**2)+1e-12)
lg=bp(sum(y for k,y in st.items() if k.startswith("laugh")),300,5000); mu=bp(sum(y for k,y in st.items() if not k.startswith("laugh")),300,5000)
for l in sorted(c["laughs"],key=lambda l:l["t_start"]): print(" laugh %.2f %-9s"%(l["t_start"],l["track"]),[round(float(rms(lg,t)-rms(mu,t)),1) for t in l["syllables"]])
le=bp(sum(st[k] for k in("lead","lead_hi","night")),400,4000); re=bp(sum(y for k,y in st.items() if k not in("lead","lead_hi","night") and "laugh" not in k),400,4000)
for a,b in zip(se,se[1:]):
    q=[rms(le,n["t"])-rms(re,n["t"]) for n in c["notes"]["lead"] if a["t"]<=n["t"]<b["t"] and n["t"]<59.8]; print("lead over rest %-20s median %.1f p10 %.1f"%(a["name"],np.median(q),np.percentile(q,10)))
hf=signal.sosfilt(signal.butter(4,9000,"high",fs=SR,output="sos"),x.mean(1)); en=np.sqrt(np.convolve(hf**2,np.ones(480)/480,"same"))+1e-6
print("clicks",int((np.abs(hf)/en>9).sum()),"nan",bool(np.isnan(x).any()),"clip",int((np.abs(x)>.9999).sum()))
