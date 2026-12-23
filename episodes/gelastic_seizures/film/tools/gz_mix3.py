#!/usr/bin/env python3
"""Film mix of the full 60 s. The approved music (the finished soundtrack without its laugh lane) and the approved narration.
The boy is ONE voice in every scene: one take (uncontrollable_laugh, 480-600 Hz, the only young voice we have), cut only in the gaps
between syllables, natural pitch and tempo. Phrases start and stop at different syllables; none is used twice in the same shape.
Adult-range takes belong to the mother; LAUGH_04/05 to the sister. Writes src/gz_voice.js: each voice's loudness, which moves the jaws."""
import numpy as np, soundfile as sf, pyloudnorm as pyln, json
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
SR=48000; N=60*SR; M='../music/'; P=M+'samples/'; DUCK=12.0; VO=0.52; TARGET=-13.0
db=lambda x:20*np.log10(np.maximum(x,1e-9)); lin=lambda d:10**(d/20); rms=lambda x:np.sqrt(np.mean(x**2))
bp=lambda x,lo,hi:signal.sosfilt(signal.butter(4,[lo,hi],'bp',fs=SR,output='sos'),x)
rd=lambda f:(lambda x:x if x.ndim==1 else x.mean(1))(sf.read(f)[0])
F=dict(boy=P+'uncontrollable_laugh.wav',l1=P+'v2/LAUGH_01_JOYFUL.wav',l4=P+'v2/LAUGH_04_INTERRUPTED.wav',l5=P+'v2/LAUGH_05_ENERGETIC.wav',l6=P+'v2/LAUGH_06_WARM.wav',gasp=P+'v2/GASP.wav')
# who, file, from, to, (source moment, film moment), peak dB, pan, place, what it is
LAUGHS=[
 ('boy','boy',.56,1.17,(.64,.06),-3,0,'','an innocent giggle, already running'),
 ('boy','boy',2.46,3.02,(2.54,1.00),-13,0,'','it goes on under his breath'),
 ('boy','boy',1.16,1.79,(1.24,2.50),-4,0,'','it comes back harder, out of time'),
 ('boy','boy',7.60,8.35,(7.69,3.97),-1.5,0,'','title: a sharp, joyless burst'),
 ('boy','gasp',.0,.42,(.2,5.36),-14,0,'','a caught breath while he holds it in'),
 ('boy','boy',5.54,6.50,(5.61,5.62),0,0,'','he cannot hold it: it breaks out'),
 ('boy','boy',1.78,2.46,(1.86,8.3824),-4,0,'','dinner: a small giggle from nowhere'),
 ('sister','l4',.00,1.01,(.09,9.32),-4,-.4,'','she splutters, then laughs'),
 ('boy','boy',8.36,9.15,(8.43,10.30),-5,0,'','he is still going, thinner'),
 ('mother','l6',.58,1.50,(.67,11.26),-2.5,.4,'','warm, a little late'),
 ('sister','l5',.50,1.43,(.72,11.92),-8,-.4,'','she is off again'),
 ('boy','boy',5.88,6.50,(5.95,12.30),-3,0,'','under them, tired, mechanical'),
 ('boy','boy',7.83,8.36,(7.90,13.2353),-3,0,'','alone in the hole'),
 ('boy','boy',6.17,6.90,(6.24,14.18),-2,0,'','close: weak, breathless, it will not stop'),
 ('boy','boy',7.60,8.92,(7.69,15.0),-2.5,0,'','his hands on the cloth'),
 ('boy','boy',.56,1.40,(.64,17.2059),-3,0,'','his eyes; he keeps laughing'),
 ('boy','boy',5.54,6.02,(5.61,18.9706),-3,0,'','over his mother\'s silence'),
 ('boy','boy',7.60,8.51,(7.69,20.7353),0,0,'room','classroom'),
 ('boy','boy',1.37,2.24,(1.45,23.3824),-2,0,'','breakfast'),
 ('boy','boy',5.54,6.34,(5.61,25.1471),-1,0,'hand','school bus, through his fingers'),
 ('boy','boy',.95,2.98,(1.01,27.3529),-6,0,'','asleep'),
 ('boy','boy',5.54,6.90,(5.61,30.4412),0,-.25,'wall','heard through the wall'),
 ('boy','boy',7.60,8.70,(7.69,32.2059),-1,-.1,'hall','closer, in the hallway'),
 ('boy','boy',5.72,6.90,(5.80,33.9706),0,0,'room','in the room'),
 ('boy','gasp',.0,.42,(.2,35.30),-13,0,'room','it lets go of him: he breathes in'),
 ('boy','boy',8.17,8.72,(8.24,45.0),-3,.1,'head','the focus fires'),
 ('boy','boy',.56,1.80,(.64,46.7647),-3,0,'head','he hears himself'),
 ('boy','boy',7.60,8.16,(7.69,48.9706),-2,0,'','again'),
 ('boy','boy',5.54,6.67,(5.61,50.2941),-1,0,'hand','through his fingers'),
 ('boy','boy',7.60,9.12,(7.69,52.0588),0,0,'head','climax'),
 ('boy','boy',.56,1.38,(.64,56.0294),-4,0,'','it begins again at dinner'),
 ('boy','boy',1.78,2.68,(1.86,59.1176),-4,0,'','the last giggle runs into the first frame')]
mus,_=sf.read(M+'full/stems/INSTRUMENTAL_NO_LAUGH.wav'); mus=mus[:N]*1.0025
v,sr=sf.read('assets/voice/narration.wav'); v=v if v.ndim==1 else v.mean(1); v=signal.resample_poly(v,SR,sr)
v=signal.sosfilt(signal.butter(2,85,'hp',fs=SR,output='sos'),v); v=v+0.45*bp(v,2200,5200)
e=np.sqrt(uniform_filter1d(v**2,int(.02*SR))); r=np.percentile(e[e>e.max()*.1],60); g=np.minimum(1,(np.maximum(e,1e-6)/r)**(-0.45)); v=v*uniform_filter1d(g,int(.01*SR)); v*=lin(-1.8)/np.abs(v).max()
i=int(VO*SR); V=np.zeros(N); V[i:i+len(v)]=v; a,b=i,i+len(v)
k=np.zeros(N); k[max(0,a-int(.05*SR)):b]=1; G=np.zeros(N); q=0; att=1-np.exp(-1/(.03*SR)); rel=1-np.exp(-1/(.12*SR))
for n in range(N): q+=(k[n]-q)*(att if k[n]>q else rel); G[n]=q
lo=signal.sosfiltfilt(signal.butter(2,220,fs=SR,output='sos'),mus,axis=0); hi=mus-lo; bed=lo*lin(-DUCK*.5*G)[:,None]+hi*lin(-DUCK*1.15*G)[:,None]
rng=np.random.default_rng(4); ir=rng.standard_normal((int(.35*SR),2))*np.exp(-np.arange(int(.35*SR))/(.07*SR))[:,None]; ir/=np.sqrt((ir**2).sum(0))
ir2=rng.standard_normal((int(1.1*SR),2))*np.exp(-np.arange(int(1.1*SR))/(.24*SR))[:,None]; ir2/=np.sqrt((ir2**2).sum(0)); LP={'wall':(620,1.9),'hall':(1700,1.25),'hand':(1900,1.15)}; WET={'room':.16,'wall':.35,'hall':.4,'head':.42,'hand':.09}
L=np.zeros((N,2)); env={w:np.zeros(N) for w in('boy','sister','mother')}; used={}
for w,f,x0,x1,(sm,fm),lv,pan,pl,_ in LAUGHS:
    if f!='gasp': assert (x0,x1) not in used.get(f,[]),('reused',f,x0,x1)
    used.setdefault(f,[]).append((x0,x1)); full=rd(F[f]); x=full[int(x0*SR):int(x1*SR)].copy(); x=signal.sosfilt(signal.butter(2,140,'hp',fs=SR,output='sos'),x); t=fm-(sm-x0)
    n=int(.008*SR); x[:n]*=np.linspace(0,1,n); n=int(.07*SR); x[-n:]*=np.cos(np.linspace(0,np.pi/2,n)); x=np.tanh(x/np.abs(x).max()*1.6)/np.tanh(1.6)*lin(lv); s=int(round(t*SR))
    if s<0: x=x[-s:]; s=0
    e0=np.sqrt(np.maximum(0,uniform_filter1d(x**2,int(.022*SR))))
    if pl in LP: x=signal.sosfilt(signal.butter(3,LP[pl][0],'lp',fs=SR,output='sos'),x)*LP[pl][1]
    x=x[:N-s]; e0=e0[:N-s]; y=np.zeros((N,2)); y[s:s+len(x)]=x[:,None]*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.25; L+=y+WET.get(pl,.09)*signal.fftconvolve(y,ir2 if pl in('head','wall','hall') else ir,axes=0)[:N]
    if f!='gasp': env[w][s:s+len(x)]=np.maximum(env[w][s:s+len(x)],e0/lin(-14)*(.62+.38*min(1,lin(lv))))
out=bed+V[:,None]+L*lin(-5*G)[:,None]; mt=pyln.Meter(SR); out*=lin(TARGET-mt.integrated_loudness(out)); 
up=np.abs(signal.resample_poly(out,4,1,axis=0)).max(1).reshape(-1,4).max(1); need=np.minimum(1,lin(-1.7)/np.maximum(up,1e-9)); w_=int(.004*SR); lim=uniform_filter1d(minimum_filter1d(need,2*w_+1),w_); out*=lim[:,None]
sf.write('assets/FULL_MIX.wav',out,SR,subtype='PCM_24')
# jaw curves: 120 per second, 40 ms ahead of the sound (a jaw opens before the voice), attack kept, release softened
J={}
for w,x in env.items():
    c=np.clip(np.concatenate([x[int(.04*SR):],np.zeros(int(.04*SR))]),0,1.15)**.75; c=c[::SR//120]; o=np.zeros(len(c)); q=0
    for i_,z in enumerate(c): q+=(z-q)*(.55 if z>q else .20); o[i_]=q
    J[w]=[round(float(z),2) for z in o]
open('src/gz_voice.js','w').write("// generated by tools/gz_mix2.py: the loudness of each recorded laugh, 120 values a second, 40 ms ahead of the sound\n'use strict';\nconst GV = "+json.dumps(J,separators=(',',':'))+";\n")
print('LUFS %.2f TP %.2f limiter %.2f dB'%(mt.integrated_loudness(out),db(np.abs(signal.resample_poly(out,4,1,axis=0)).max()),db(lim.min())))
m=(bed+L*lin(-5*G)[:,None]).mean(1)
for nm,l,h in(('speech 300-3400',300,3400),('phone 500-8000',500,8000)): print(nm,'voice over the rest %.1f dB'%db(rms(bp(V,l,h)[a:b])/rms(bp(m,l,h)[a:b])))
LL=bp(L.mean(1),400,6000); BB=bp(bed.mean(1),400,6000)
for w,f,x0,x1,(sm,fm),lv,pan,pl,what in LAUGHS: t=max(0,fm-(sm-x0)); s=slice(int(t*SR),int(min(60,t+x1-x0)*SR)); print('%6.2f-%5.2f %-6s %+5.1f dB vs music  %s'%(t,t+x1-x0,w,db(rms(LL[s])/rms(BB[s])),what))
