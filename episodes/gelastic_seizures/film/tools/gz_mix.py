#!/usr/bin/env python3
"""Film mix, 0-15 s preview: the finished soundtrack, ducked only under the one narrator line, plus real recorded laughs that
are not in the track (the boy on the very first frame; the sister and the mother joining in at dinner)."""
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
SR=48000; N=15*SR; M='../music/'; DUCK=12.0; VO=0.52; TARGET=-13.0
db=lambda x:20*np.log10(np.maximum(x,1e-9)); lin=lambda d:10**(d/20); rms=lambda x:np.sqrt(np.mean(x**2))
bp=lambda x,lo,hi:signal.sosfilt(signal.butter(4,[lo,hi],'bp',fs=SR,output='sos'),x)
mus,_=sf.read(M+'full/GELASTIC_SEIZURES_FULL_SOUNDTRACK.wav'); mus=mus[:N]
v,sr=sf.read('assets/voice/narration.wav'); v=v if v.ndim==1 else v.mean(1); v=signal.resample_poly(v,SR,sr)
v=signal.sosfilt(signal.butter(2,85,'hp',fs=SR,output='sos'),v); v=v+0.45*bp(v,2200,5200)          # presence
e=np.sqrt(uniform_filter1d(v**2,int(.02*SR))); r=np.percentile(e[e>e.max()*.1],60); g=np.minimum(1,(np.maximum(e,1e-6)/r)**(-0.45)); v=v*uniform_filter1d(g,int(.01*SR)); v*=lin(-1.8)/np.abs(v).max()
i=int(VO*SR); V=np.zeros(N); V[i:i+len(v)]=v; a,b=i,i+len(v)
k=np.zeros(N); k[max(0,a-int(.05*SR)):b]=1; att=1-np.exp(-1/(.03*SR)); rel=1-np.exp(-1/(.12*SR)); G=np.zeros(N); q=0
for n in range(N): q+=(k[n]-q)*(att if k[n]>q else rel); G[n]=q
# the lead lives in the voice's band: the duck is deeper there than in the kick and bass
lo=signal.sosfiltfilt(signal.butter(2,220,fs=SR,output='sos'),mus,axis=0); hi=mus-lo; bed=lo*lin(-DUCK*.5*G)[:,None]+hi*lin(-DUCK*1.15*G)[:,None]
L=np.zeros((N,2))
def add(x,t,level,pan=0,rate=1.0,wet=.10):
    x=np.interp(np.arange(0,len(x)-1,rate),np.arange(len(x)),x); f=int(.006*SR); x[:f]*=np.linspace(0,1,f); f=int(.05*SR); x[-f:]*=np.linspace(1,0,f); x=x*lin(level)/np.abs(x).max(); s=int(t*SR); x=x[-s:] if s<0 else x; s=max(0,s); x=x[:N-s]
    y=np.zeros((N,2)); y[s:s+len(x)]=x[:,None]*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.2; r=np.random.default_rng(4); ir=r.standard_normal((int(.35*SR),2))*np.exp(-np.arange(int(.35*SR))/(.07*SR))[:,None]; ir/=np.sqrt((ir**2).sum(0)); L[:]+=y+wet*signal.fftconvolve(y,ir,axes=0)[:N]
rd=lambda f:(lambda x:x if x.ndim==1 else x.mean(1))(sf.read(M+f)[0])
st=rd('full/stems/LAUGHTER_STEM.wav'); add(st[int(8.366*SR):int(8.90*SR)],-0.026,-2.5)             # he is already laughing when the film starts
add(rd('samples/LAUGH_02_GIGGLE.wav')[int(.33*SR):],9.43-(.40-.33)/1.08,-1.5,-.35,1.08)                 # sister
add(rd('samples/contagious_giggle.wav')[int(.47*SR):int(1.62*SR)],11.62-.03/.87,-5,.4,.87)               # mother
out=bed+V[:,None]+L*lin(-3*G)[:,None]; mt=pyln.Meter(SR); out*=lin(TARGET-mt.integrated_loudness(out)); n=int(.012*SR); out[-n:]*=np.linspace(1,0,n)[:,None]
up=np.abs(signal.resample_poly(out,4,1,axis=0)).max(1).reshape(-1,4).max(1); need=np.minimum(1,lin(-1.6)/np.maximum(up,1e-9)); w=int(.004*SR); lim=uniform_filter1d(minimum_filter1d(need,2*w+1),w); out*=lim[:,None]
sf.write('assets/PREVIEW_MIX.wav',out,SR,subtype='PCM_24')
print('LUFS %.2f TP %.2f limiter %.2f dB'%(mt.integrated_loudness(out),db(np.abs(signal.resample_poly(out,4,1,axis=0)).max()),db(lim.min())))
m=(bed+L*lin(-3*G)[:,None]).mean(1)
for nm,l,h in(('speech 300-3400',300,3400),('phone 500-8000',500,8000)): print(nm,'voice over the rest %.1f dB'%db(rms(bp(V,l,h)[a:b])/rms(bp(m,l,h)[a:b])))
for nm,t0,t1 in(('sister',9.4,10.6),('mother',11.6,12.8),('first frame',0,.45)): s=slice(int(t0*SR),int(t1*SR)); print(nm,'laugh vs bed 500-6000 Hz %.1f dB'%db(rms(bp(L.mean(1),500,6000)[s])/rms(bp(bed.mean(1),500,6000)[s])))
S=lambda t0,t1:mt.integrated_loudness(out[int(t0*SR):int(t1*SR)]); print('LUFS under voice %.1f, title %.1f, dinner %.1f, last %.1f'%(S(.5,2.8),S(3.53,6.6),S(6.6,13.2),S(13.2,15)))
