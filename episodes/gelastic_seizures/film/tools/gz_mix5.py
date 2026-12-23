#!/usr/bin/env python3
"""V3 film mix. The approved instrumental (no laugh lane), untouched; the same narrator with the new line; laughter ONLY from the three
supplied recordings (music/samples/elevenlabs), cut into single phrases, natural pitch and speed, no passage used twice, never ducking the music.
Also writes src/gz_voice.js: the jaws follow these very phrases; between them the seizure is silent and the jaw only twitches."""
import numpy as np, soundfile as sf, pyloudnorm as pyln, json, os
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
SR=48000; N=60*SR; M='../music/'; E=M+'samples/elevenlabs/'; DUCK=12.0; VO=0.74; TARGET=-13.0
db=lambda x:20*np.log10(np.maximum(x,1e-9)); lin=lambda d:10**(d/20); rms=lambda x:np.sqrt(np.mean(x**2))
f_=lambda x,k,fc,o=2:signal.sosfilt(signal.butter(o,fc,k,fs=SR,output='sos'),x)
def rd(f): x,sr=sf.read(f); x=x if x.ndim==1 else x.mean(1); return signal.resample_poly(x,SR//300,sr//300) if sr!=SR else x
B,A,F=E+'boy_9yo.wav',E+'boy_strained.wav',E+'family.wav'
# who, file, from, to, film time, level against the music 400-6000 Hz (dB), pan, place, fade in/out s, what
LAUGHS=[
 ('boy',B,13.640,14.385, 0.00, 7.0, 0.00,'near',.004,.12,'opening burst'),
 ('boy',B,1.735,2.350, 5.64, 4.0, 0.00,'room',.01,.06,'at the table: it starts'),
 ('sister',F,2.990,3.780, 6.46, 4.0,-.35,'room',.02,.08,'the sister cracks up'),
 ('mother',F,3.950,4.650, 8.20, 4.0, .35,'room',.03,.08,'the mother joins in'),
 ('boy',B,2.850,3.740,10.90, 4.0, 0.00,'room',.01,.05,'he cannot stop'),
 ('all',F,4.860,5.900, 9.48, 5.0,-.05,'room',.03,.16,'everybody together'),
 ('boy',B,6.790,8.200,12.35, 6.0, 0.00,'near',.01,.08,'and he goes on, alone'),
 ('boy',B,.300,1.120,20.86, 4.0, 0.00,'room',.01,.08,'school'),
 ('boy',B,8.960,9.860,29.70, 0.0,-.25,'far',.02,.10,'night: from the other room'),
 ('boy',B,11.380,11.980,32.42, 1.0,-.15,'hall',.02,.10,'nearer, through the door'),
 ('boy',A,1.265,2.560,49.66, 5.5, 0.00,'hands',.01,.12,'pressed back with both hands')]
HANDS=(50.12,50.52)      # when the palms close over the mouth
mus,_=sf.read(M+'full/stems/INSTRUMENTAL_NO_LAUGH.wav'); mus=mus[:N]*1.0025
v=rd('assets/voice/narration_v3.wav'); v=f_(v,'hp',85); v=v+0.45*f_(v,'bp',[2200,5200],4)
e=np.sqrt(uniform_filter1d(v**2,int(.02*SR))); r=np.percentile(e[e>e.max()*.1],60); g=np.minimum(1,(np.maximum(e,1e-6)/r)**(-0.45)); v=v*uniform_filter1d(g,int(.01*SR)); v*=lin(-1.8)/np.abs(v).max()
i=int(VO*SR); V=np.zeros(N); V[i:i+len(v)]=v; a,b=i,i+len(v)
k=np.zeros(N); k[max(0,a-int(.05*SR)):b]=1; G=np.zeros(N); q=0; att=1-np.exp(-1/(.03*SR)); rel=1-np.exp(-1/(.12*SR))
for n in range(N): q+=(k[n]-q)*(att if k[n]>q else rel); G[n]=q
lo=signal.sosfiltfilt(signal.butter(2,220,fs=SR,output='sos'),mus,axis=0); hi=mus-lo; bed=lo*lin(-DUCK*.5*G)[:,None]+hi*lin(-DUCK*1.15*G)[:,None]
def room(T,seed,lp): r=np.random.default_rng(seed); n=int(T*1.3*SR); x=r.standard_normal((n,2))*np.exp(-np.arange(n)/(T/6.9*SR))[:,None]; x=signal.sosfilt(signal.butter(2,lp,fs=SR,output='sos'),x,axis=0); return x/np.sqrt((x**2).sum(0))
IR=dict(near=(room(.25,4,7000),.05,None),room=(room(.38,5,5500),.13,None),far=(room(.7,6,2600),.3,2300),hall=(room(.6,7,3400),.2,3000),hands=(room(.25,8,5000),.06,None))
L=np.zeros((N,2)); ENV={w:np.zeros(N) for w in('boy','sister','mother')}; rep=[]
for who,f,x0,x1,t,lv,pan,pl,fi,fo,what in LAUGHS:
    x=rd(f)[int(x0*SR):int(x1*SR)].copy(); x=f_(x,'hp',170,2)
    n=int(fi*SR); x[:n]*=np.sin(np.linspace(0,np.pi/2,n)); n=int(fo*SR); x[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**1.5
    lv_=np.sqrt(uniform_filter1d(x**2,int(.03*SR))); lv_/=np.percentile(lv_,75); x*=uniform_filter1d(np.maximum(lv_,.25)**(-.08 if f==F else -.4),int(.02*SR))      # even the syllables a little, so quiet ones are heard and loud ones do not hit the limiter
    e0=np.sqrt(uniform_filter1d(x**2,int(.022*SR))); e0/=e0.max(); sl_=np.sqrt(uniform_filter1d(e0**2,int(.16*SR)))+.04; e0=np.clip(e0*1.6,0,1)**.6*np.clip(.62+.75*(e0/sl_-.85),.12,1); e0=uniform_filter1d(e0,int(.03*SR)); e0/=e0.max()      # the jaw: how loud it is, and a clear beat on every syllable
    s=int(t*SR); ir,wet,lp=IR[pl]; wet*=.5 if f==F else 1; bb=bed.mean(1)[s:s+len(x)]; q=lambda z:rms(f_(z,'bp',[400,6000],4)); x*=lin(lv)*q(bb)/q(x)
    PK=.62; nd=np.minimum(1,PK/np.maximum(np.abs(x),1e-9)); w_=int(.005*SR); x*=uniform_filter1d(minimum_filter1d(nd,2*w_+1),w_)      # its own peaks are held here, so the master limiter never pulls the music down for a laugh
    if pl=='hands':
        m=.95*f_(x,'lp',1400,3)+.5*f_(x,'bp',[380,780]); w=np.clip((np.arange(len(x))/SR+t-HANDS[0])/(HANDS[1]-HANDS[0]),0,1); w=w*w*(3-2*w); x=x*(1-w)+m*w
    if lp: d=q(x); x=f_(f_(x,'lp',lp,2),'hp',260); x*=d/max(q(x),1e-9)*.8
    y=np.zeros((N,2)); y[s:s+len(x),0]=x*np.cos((pan+1)*np.pi/4)*1.414; y[s:s+len(x),1]=x*np.sin((pan+1)*np.pi/4)*1.414; L+=y+wet*signal.fftconvolve(y,ir,axes=0)[:N]
    for w in(('sister','mother','boy') if who=='all' else (who,)):
        d=int(dict(mother=.09,boy=.16).get(w,0)*SR) if who=='all' else 0; ENV[w][s+d:s+d+len(x)]=np.maximum(ENV[w][s+d:s+d+len(x)],e0*(.75 if pl in('hands','far','hall') else 1))
    rep.append((who,t,t+len(x)/SR,lv,what))
out=bed+V[:,None]+L; mt=pyln.Meter(SR); out*=lin(TARGET-mt.integrated_loudness(out))
up=np.abs(signal.resample_poly(out,4,1,axis=0)).max(1).reshape(-1,4).max(1); need=np.minimum(1,lin(-1.7)/np.maximum(up,1e-9)); w_=int(.004*SR); lim=uniform_filter1d(minimum_filter1d(need,2*w_+1),w_); out*=lim[:,None]
T_=np.flatnonzero(lim<lin(-2)); print('limiter over 2 dB at',sorted({round(z/SR,2) for z in T_[::480]})[:30]); sf.write('assets/FULL_MIX_V3.wav',out,SR,subtype='PCM_24')
np.save(os.environ.get('GZ_TMP','/tmp')+'/gz_parts.npy',dict(L=L,bed=bed,V=V),allow_pickle=True)
# ---- jaws, 120 values a second
def spasms(spans,seed,rate=(.15,.44)):
    """silent contractions: uneven gaps, uneven size, quick pull and slow release; some come in pairs, some stick"""
    r=np.random.default_rng(seed); o=np.zeros(7200); t_=np.arange(7200)/120
    for a_,b_,s in spans:
        t=a_+r.uniform(0,.05)
        while t<b_-.06:
            am=s*r.choice([.45,.7,1.0],p=[.35,.4,.25])*r.uniform(.85,1.1); up,hold,dn=r.uniform(.035,.07),r.choice([0,.05,.16],p=[.5,.35,.15]),r.uniform(.09,.22)
            u=t_-t; p=np.where(u<0,0,np.where(u<up,np.sin(np.clip(u/up,0,1)*np.pi/2),np.where(u<up+hold,1,np.exp(-np.maximum(u-up-hold,0)/dn*1.6)))); o=np.maximum(o,am*p); t+=up+hold+(r.uniform(.09,.13) if r.random()<.25 else r.uniform(*rate))
    return o
SIL=dict(boy=[(.95,2.4,.26),(2.75,3.8,.3),(6.4,8.0,.3),(8.2,9.45,.36),(10.4,10.85,.45),(11.75,12.25,.45),(13.95,14.95,.55),(15,16.35,.5),(17.1,18.2,.55),(18.9,19.4,.5),(21.75,21.95,.4),(23.35,24.2,.45),(25.1,26.0,.45),(27.35,28.9,.3),(33.9,34.95,.5),(45,45.6,.4),(46.7,47.6,.5),(48.0,49.0,.5),(49.1,49.55,.4),(51.3,51.95,.5),(52.05,53.6,.6),(56.0,57.0,.4)],sister=[(7.4,8.2,.3),(9.0,9.45,.35),(10.5,11.4,.3)],mother=[(8.95,9.45,.32),(10.5,11.4,.3)])
J={}
for j,w in enumerate(('boy','sister','mother')): c=np.concatenate([ENV[w][int(.035*SR):],np.zeros(int(.035*SR))])[::SR//120]; J[w]=np.maximum(c,spasms(SIL[w],11+j,(.17,.3) if w!='boy' else (.15,.44)))
J['boy'][-14:]=np.maximum(J['boy'][-14:],np.linspace(0,1,14)**1.5*J['boy'][0])      # the last breath before the loop opens the mouth
open('src/gz_voice.js','w').write("// generated by tools/gz_mix5.py: jaw curves, 120 values a second. They follow the recorded laughs; between them only silent spasms\n'use strict';\nconst GV = "+json.dumps({w:[round(float(z),2) for z in x] for w,x in J.items()},separators=(',',':'))+";\n")
el=np.sqrt(np.abs(uniform_filter1d((L**2).mean(1),int(.05*SR)))); em=np.sqrt(uniform_filter1d((bed**2).mean(1),int(.4*SR))); print('LUFS %.2f TP %.2f limiter %.2f dB'%(mt.integrated_loudness(out),db(np.abs(signal.resample_poly(out,4,1,axis=0)).max()),db(lim.min())),'audible laughter %.1f s'%((el>em*lin(-17)).mean()*60))
for q in rep: print('%-7s %.2f-%.2f %+.1f dB  %s'%q)
