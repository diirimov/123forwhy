# needs the stems of render_333.py --stems DIR
import json,glob,os,sys,numpy as np,soundfile as sf
from scipy.signal import butter,sosfiltfilt
R='/home/user/123forwhy/episodes/sleep_paralysis/music/'; f=sys.argv[1] if len(sys.argv)>1 else R+'SLEEP_PARALYSIS_333AM_FINAL.wav'
x,sr=sf.read(f); m=x.mean(1); d=json.load(open(R+'cues/SLEEP_PARALYSIS_333AM_FINAL_BEATS.json')); bar=60/33
dB=lambda q:10*np.log10((q**2).mean()+1e-12); bp=lambda y,a,b:sosfiltfilt(butter(4,[a,b],'band',fs=sr,output='sos'),y)
pv,_=sf.read(R+'dance/SLEEP_PARALYSIS_D3_333_AM.wav'); pv=pv.mean(1)
B=[(30,60),(60,120),(120,250),(250,500),(500,1000),(1000,2000),(2000,4000),(4000,8000),(8000,16000)]
print('full   ',[round(dB(bp(m,*b))-dB(m)) for b in B]); print('preview',[round(dB(bp(pv,*b))-dB(pv)) for b in B])
S=[(q['name'],q['bar']-1) for q in d['sections']]+[('',33)]
st={os.path.basename(g)[:-4]:sf.read(g)[0].mean(1) for g in glob.glob('/tmp/claude-0/s/867732710507/scratchpad/new/fs/*/*.wav')}
hk=sum(bp(st[k],500,5000) for k in('lead','dbl','harm','clock','sparkle') if k in st); al=bp(st['premaster'],500,5000)
for (n,a),(_,b) in zip(S,S[1:]):
    s=slice(int(a*bar*sr),int(b*bar*sr)); y=m[s]; print(f'{n:8s} bars {a+1}-{b} rms {dB(y):.1f} low {dB(bp(m,35,130)[s]):.1f} mid {dB(bp(m,300,4000)[s]):.1f} high {dB(bp(m,5000,14000)[s]):.1f} | box vs rest {dB(hk[s])-dB((al-hk)[s]):.1f} | bass vs kick {dB(st["bass"][s])-dB(st["kick"][s]):.1f}')
r=np.array([dB(m[i:i+4800]) for i in range(0,len(m),4800)]); print('quietest 100ms: %.1f at %.1fs'%(r.min(),r.argmin()/10),' below -20:',[round(i/10,1) for i in np.where(r<-20)[0]])
j=np.concatenate([x[-2400:],x[:2400]]); print('loop seam step %.4f, typical step %.4f'%(np.abs(x[0]-x[-1]).max(),np.percentile(np.abs(np.diff(x,axis=0)),99)),'last 50ms %.1f dB'%dB(x[-2400:].mean(1)),len(x)/sr)
