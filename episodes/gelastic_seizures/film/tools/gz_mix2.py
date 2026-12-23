#!/usr/bin/env python3
"""Film mix V2, 0-15 s. The approved music (the finished soundtrack without its laugh lane; identical otherwise) and the approved
narration. Laughter is re-performed for the picture: every phrase is a different piece of a recorded laugh, natural pitch, natural
timing, one voice per character, nothing used twice. Writes src/gz_voice.js: each voice's loudness curve, which moves the jaws."""
import numpy as np, soundfile as sf, pyloudnorm as pyln, json
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
SR=48000; N=15*SR; M='../music/'; P=M+'samples/'; DUCK=12.0; VO=0.52; TARGET=-13.0
db=lambda x:20*np.log10(np.maximum(x,1e-9)); lin=lambda d:10**(d/20); rms=lambda x:np.sqrt(np.mean(x**2))
bp=lambda x,lo,hi:signal.sosfilt(signal.butter(4,[lo,hi],'bp',fs=SR,output='sos'),x)
rd=lambda f:(lambda x:x if x.ndim==1 else x.mean(1))(sf.read(f)[0])
F=dict(cg=P+'contagious_giggle.wav',l1=P+'v2/LAUGH_01_JOYFUL.wav',l2=P+'LAUGH_02_GIGGLE.wav',l3=P+'v2/LAUGH_03_SUPPRESSED.wav',l4=P+'v2/LAUGH_04_INTERRUPTED.wav',l5=P+'v2/LAUGH_05_ENERGETIC.wav',l6=P+'v2/LAUGH_06_WARM.wav',gasp=P+'v2/GASP.wav')
# who, file, from, to, (source moment, film moment), peak dB, pan, what it is
LAUGHS=[
 ('boy','cg',.36,.90,(.52,.06),-3,0,'an innocent giggle, already running'),
 ('boy','l3',.05,.62,(.16,1.02),-15,0,'it goes on through his nose'),
 ('boy','l2',.35,1.02,(.74,2.86),-4,0,'it comes back harder, out of time'),
 ('boy','l1',.00,.74,(.08,3.97),-1.5,0,'title: a sharp, joyless burst'),
 ('boy','gasp',.0,.42,(.2,5.36),-13,0,'a caught breath while he holds it in'),
 ('boy','l3',.68,1.66,(.91,5.74),+1,0,'he cannot hold it: it breaks out, then runs dry'),
 ('boy','cg',1.54,2.35,(1.60,8.38),-3.5,0,'dinner: a small giggle from nowhere'),
 ('sister','l4',.00,1.01,(.09,9.32),-3,-.4,'she splutters, then laughs'),
 ('boy','l2',1.02,1.72,(1.09,10.30),-6,0,'he is still going, thinner'),
 ('mother','l6',.58,1.50,(.67,11.26),-2.5,.4,'warm, a little late'),
 ('sister','l5',.50,1.43,(.72,11.92),-7,-.4,'she is off again'),
 ('boy','cg',2.35,3.20,(2.41,12.26),-3,0,'under them, tired, mechanical'),
 ('boy','cg',.90,1.54,(.94,13.25),-3,0,'alone in the hole'),
 ('boy','l1',.76,1.32,(.81,14.32),-2,0,'close: weak, breathless, it will not stop')]
mus,_=sf.read(M+'full/stems/INSTRUMENTAL_NO_LAUGH.wav'); mus=mus[:N]*1.0025
v,sr=sf.read('assets/voice/narration.wav'); v=v if v.ndim==1 else v.mean(1); v=signal.resample_poly(v,SR,sr)
v=signal.sosfilt(signal.butter(2,85,'hp',fs=SR,output='sos'),v); v=v+0.45*bp(v,2200,5200)
e=np.sqrt(uniform_filter1d(v**2,int(.02*SR))); r=np.percentile(e[e>e.max()*.1],60); g=np.minimum(1,(np.maximum(e,1e-6)/r)**(-0.45)); v=v*uniform_filter1d(g,int(.01*SR)); v*=lin(-1.8)/np.abs(v).max()
i=int(VO*SR); V=np.zeros(N); V[i:i+len(v)]=v; a,b=i,i+len(v)
k=np.zeros(N); k[max(0,a-int(.05*SR)):b]=1; G=np.zeros(N); q=0; att=1-np.exp(-1/(.03*SR)); rel=1-np.exp(-1/(.12*SR))
for n in range(N): q+=(k[n]-q)*(att if k[n]>q else rel); G[n]=q
lo=signal.sosfiltfilt(signal.butter(2,220,fs=SR,output='sos'),mus,axis=0); hi=mus-lo; bed=lo*lin(-DUCK*.5*G)[:,None]+hi*lin(-DUCK*1.15*G)[:,None]
rng=np.random.default_rng(4); ir=rng.standard_normal((int(.35*SR),2))*np.exp(-np.arange(int(.35*SR))/(.07*SR))[:,None]; ir/=np.sqrt((ir**2).sum(0))
L=np.zeros((N,2)); env={w:np.zeros(N) for w in('boy','sister','mother')}; used={}
for w,f,x0,x1,(sm,fm),lv,pan,_ in LAUGHS:
    for y0,y1 in used.get(f,[]): assert x1<=y0+.03 or x0>=y1-.03,('reused',f,x0,x1)
    used.setdefault(f,[]).append((x0,x1)); full=rd(F[f]); x=full[int(x0*SR):int(x1*SR)].copy(); x=signal.sosfilt(signal.butter(2,140,'hp',fs=SR,output='sos'),x); t=fm-(sm-x0)
    n=int(.008*SR); x[:n]*=np.linspace(0,1,n); n=int(.07*SR); x[-n:]*=np.cos(np.linspace(0,np.pi/2,n)); x=np.tanh(x/np.abs(x).max()*1.6)/np.tanh(1.6)*lin(lv); s=int(round(t*SR))
    if s<0: x=x[-s:]; s=0
    x=x[:N-s]; y=np.zeros((N,2)); y[s:s+len(x)]=x[:,None]*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.25; L+=y+.09*signal.fftconvolve(y,ir,axes=0)[:N]
    if f!='gasp': env[w][s:s+len(x)]=np.maximum(env[w][s:s+len(x)],np.sqrt(np.maximum(0,uniform_filter1d(x**2,int(.022*SR))))/lin(-14)*(.62+.38*min(1,lin(lv))))
out=bed+V[:,None]+L*lin(-5*G)[:,None]; mt=pyln.Meter(SR); out*=lin(TARGET-mt.integrated_loudness(out)); n=int(.012*SR); out[-n:]*=np.linspace(1,0,n)[:,None]
up=np.abs(signal.resample_poly(out,4,1,axis=0)).max(1).reshape(-1,4).max(1); need=np.minimum(1,lin(-1.6)/np.maximum(up,1e-9)); w_=int(.004*SR); lim=uniform_filter1d(minimum_filter1d(need,2*w_+1),w_); out*=lim[:,None]
sf.write('assets/PREVIEW_MIX_V2.wav',out,SR,subtype='PCM_24')
# jaw curves: 120 per second, 40 ms ahead of the sound (a jaw opens before the voice), attack kept, release softened
J={}
for w,x in env.items():
    c=np.clip(np.concatenate([x[int(.04*SR):],np.zeros(int(.04*SR))]),0,1.15)**.75; c=c[::SR//120]; o=np.zeros(len(c)); q=0
    for i_,z in enumerate(c): q+=(z-q)*(.55 if z>q else .20); o[i_]=q
    J[w]=[round(float(z),3) for z in o]
open('src/gz_voice.js','w').write("// generated by tools/gz_mix2.py: the loudness of each recorded laugh, 120 values a second, 40 ms ahead of the sound\n'use strict';\nconst GV = "+json.dumps(J,separators=(',',':'))+";\n")
print('LUFS %.2f TP %.2f limiter %.2f dB'%(mt.integrated_loudness(out),db(np.abs(signal.resample_poly(out,4,1,axis=0)).max()),db(lim.min())))
m=(bed+L*lin(-5*G)[:,None]).mean(1)
for nm,l,h in(('speech 300-3400',300,3400),('phone 500-8000',500,8000)): print(nm,'voice over the rest %.1f dB'%db(rms(bp(V,l,h)[a:b])/rms(bp(m,l,h)[a:b])))
LL=bp(L.mean(1),400,6000); BB=bp(bed.mean(1),400,6000)
for w,f,x0,x1,(sm,fm),lv,pan,what in LAUGHS: t=max(0,fm-(sm-x0)); s=slice(int(t*SR),int(min(15,t+x1-x0)*SR)); print('%6.2f-%5.2f %-6s %+5.1f dB vs music  %s'%(t,t+x1-x0,w,db(rms(LL[s])/rms(BB[s])),what))
