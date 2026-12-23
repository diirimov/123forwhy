#!/usr/bin/env python3
"""V2 film mix. The approved instrumental (rendered without any laugh lane), the approved narration, and only THREE short moments of one
real child (music/samples/child, see CREDITS.md): natural pitch and tempo, no passage used twice, the music never ducks for them.
Also writes src/gz_voice.js: at the three moments the jaw follows the recording; everywhere else the seizure is silent, so the jaw makes
small irregular contractions instead of laughing out loud."""
import numpy as np, soundfile as sf, pyloudnorm as pyln, json, os
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
SR=48000; N=60*SR; M='../music/'; C=M+'samples/child/child_laughing_obxjohn_'; DUCK=12.0; VO=0.52; TARGET=-13.0
db=lambda x:20*np.log10(np.maximum(x,1e-9)); lin=lambda d:10**(d/20); rms=lambda x:np.sqrt(np.mean(x**2))
f_=lambda x,k,fc,o=2:signal.sosfilt(signal.butter(o,fc,k,fs=SR,output='sos'),x)
def rd(f): x,sr=sf.read(f); x=x if x.ndim==1 else x.mean(1); return signal.resample_poly(x,SR//300,sr//300) if sr!=SR else x
# file, from, to, film time of the first sample, level against the music in 400-6000 Hz (dB), place
LAUGHS=[('A',.095,.585,0.0,2.5,'','a brief involuntary chuckle before the narration'),
        ('B',1.79,2.75,28.02,-7.5,'sleep','asleep, very quiet, dying away'),
        ('B',3.27,4.17,51.04,-2.0,'hand','muffled behind his hands')]
mus,_=sf.read(M+'full/stems/INSTRUMENTAL_NO_LAUGH.wav'); mus=mus[:N]*1.0025
v=rd('assets/voice/narration.wav'); v=f_(v,'hp',85); v=v+0.45*f_(v,'bp',[2200,5200],4)
e=np.sqrt(uniform_filter1d(v**2,int(.02*SR))); r=np.percentile(e[e>e.max()*.1],60); g=np.minimum(1,(np.maximum(e,1e-6)/r)**(-0.45)); v=v*uniform_filter1d(g,int(.01*SR)); v*=lin(-1.8)/np.abs(v).max()
i=int(VO*SR); V=np.zeros(N); V[i:i+len(v)]=v; a,b=i,i+len(v)
k=np.zeros(N); k[max(0,a-int(.05*SR)):b]=1; G=np.zeros(N); q=0; att=1-np.exp(-1/(.03*SR)); rel=1-np.exp(-1/(.12*SR))
for n in range(N): q+=(k[n]-q)*(att if k[n]>q else rel); G[n]=q
lo=signal.sosfiltfilt(signal.butter(2,220,fs=SR,output='sos'),mus,axis=0); hi=mus-lo; bed=lo*lin(-DUCK*.5*G)[:,None]+hi*lin(-DUCK*1.15*G)[:,None]
rng=np.random.default_rng(4); n_=int(.3*SR); ir=rng.standard_normal((n_,2))*np.exp(-np.arange(n_)/(.055*SR))[:,None]; ir/=np.sqrt((ir**2).sum(0))
L=np.zeros((N,2)); env=np.zeros(N); T=[]
for f,x0,x1,t,lv,pl,what in LAUGHS:
    x=rd(C+f+'.wav')[int(x0*SR):int(x1*SR)].copy(); x=f_(x,'hp',210,4)
    e=np.sqrt(uniform_filter1d(x**2,int(.03*SR))); x*=np.minimum(1,(e/(e.max()*.02))**.8)                # room hum between syllables goes down, softly
    n=int(.012*SR); x[:n]*=np.linspace(0,1,n); n=int(.11*SR); x[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**1.5
    e0=np.sqrt(uniform_filter1d(x**2,int(.022*SR))); e0/=e0.max()
    if pl=='sleep': x=f_(x,'lp',3600)
    if pl=='hand': x=.8*f_(x,'lp',1400,3)+.4*f_(x,'bp',[380,780])                                         # two palms: the top goes, the hollow stays
    s=int(t*SR); x=x[:N-s]; bb=bed.mean(1)[s:s+len(x)]; q=lambda z:rms(f_(z,'bp',[250 if pl=='hand' else 400,6000],4)); x*=lin(lv)*q(bb)/q(x)
    y=np.zeros((N,2)); y[s:s+len(x)]=x[:,None]; L+=y+{'':.07,'sleep':.16,'hand':.08}[pl]*signal.fftconvolve(y,ir,axes=0)[:N]; env[s:s+len(x)]=e0*(1.0 if pl=='' else .62); T.append((t,t+len(x)/SR,what,lv))
out=bed+V[:,None]+L; mt=pyln.Meter(SR); out*=lin(TARGET-mt.integrated_loudness(out))
up=np.abs(signal.resample_poly(out,4,1,axis=0)).max(1).reshape(-1,4).max(1); need=np.minimum(1,lin(-1.7)/np.maximum(up,1e-9)); w_=int(.004*SR); lim=uniform_filter1d(minimum_filter1d(need,2*w_+1),w_); out*=lim[:,None]
sf.write('assets/FULL_MIX_V2.wav',out,SR,subtype='PCM_24')
np.save(os.environ.get('GZ_TMP','/tmp')+'/gz_parts.npy',dict(L=L,bed=bed,V=V),allow_pickle=True)
# ---- jaws, 120 values a second
c=np.concatenate([env[int(.04*SR):],np.zeros(int(.04*SR))])[::SR//120]; F=len(c)
def spasms(spans,seed,rate=(.15,.44)):
    """irregular contractions: uneven gaps, uneven size, quick pull and slow release; some come in pairs, some stick"""
    r=np.random.default_rng(seed); o=np.zeros(F); t_=np.arange(F)/120
    for a_,b_,s in spans:
        t=a_+r.uniform(0,.05)
        while t<b_-.06:
            am=s*r.choice([.45,.7,1.0],p=[.35,.4,.25])*r.uniform(.85,1.1); up,hold,dn=r.uniform(.035,.07),r.choice([0,.05,.16],p=[.5,.35,.15]),r.uniform(.09,.22)
            u=t_-t; p=np.where(u<0,0,np.where(u<up,np.sin(np.clip(u/up,0,1)*np.pi/2),np.where(u<up+hold,1,np.exp(-np.maximum(u-up-hold,0)/dn*1.6)))); o=np.maximum(o,am*p); t+=up+hold+(r.uniform(.09,.13) if r.random()<.25 else r.uniform(*rate))
    return o
boy=np.maximum(c,spasms([(.95,1.6,.3),(2.45,3.3,.5),(3.95,4.66,.75),(5.6,6.5,.7),(8.38,9.1,.4),(10.25,11.0,.38),(12.25,12.95,.4),(13.23,13.85,.5),(14.15,14.95,.62),(15,16.35,.5),(17.1,18.2,.55),(18.9,19.4,.5),(20.7,21.6,.6),(23.35,24.2,.55),(25.1,26.0,.5),(27.35,27.95,.3),(33.9,34.95,.55),(45,45.6,.4),(46.7,47.6,.5),(48.0,49.0,.5),(49.1,50.2,.45),(50.3,50.95,.5),(52.05,53.6,.82),(56.0,57.0,.5),(59.1,59.7,.3)],11))
J=dict(boy=boy,sister=spasms([(9.3,10.35,.55),(11.9,12.8,.4)],5,(.17,.26)),mother=spasms([(11.25,12.25,.5)],8,(.18,.28)))
open('src/gz_voice.js','w').write("// generated by tools/gz_mix4.py: jaw curves, 120 values a second. Three moments follow the recording, the rest are silent spasms\n'use strict';\nconst GV = "+json.dumps({w:[round(float(z),2) for z in x] for w,x in J.items()},separators=(',',':'))+";\n")
print('LUFS %.2f TP %.2f limiter %.2f dB'%(mt.integrated_loudness(out),db(np.abs(signal.resample_poly(out,4,1,axis=0)).max()),db(lim.min())))
for q in T: print('%.2f-%.2f  %+.1f dB  %s'%(q[0],q[1],q[3],q[2]))
