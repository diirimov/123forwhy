#!/usr/bin/env python3
"""Film mix (0-60 s): the LOCKED soundtrack, ducked only under the narration, + a quiet stem of recorded shoe slaps
(CC0 samples already used in the track) under the lead's feet and the newcomer's, + a soft door. Reports voice clarity."""
import numpy as np, soundfile as sf, glob, subprocess, re, sys
from scipy import signal
import pyloudnorm as pyln
SR=48000; N=60*SR
mus,_=sf.read('../music/full/JAKE_LEG_C_FINAL.wav'); mus=mus[:N].copy()
v,_=sf.read('assets/voice/narration.wav'); v=v if v.ndim==1 else v.mean(1)
start=0.08; DUCK=8.5
V=np.zeros(N); i=int(start*SR); V[i:i+len(v)]=v
# automatic ducking: follows the voice (words down, gaps a little up), eased in and out
env=np.sqrt(signal.sosfiltfilt(signal.butter(2,6,fs=SR,output='sos'),V**2).clip(0)); k=np.clip(env/(np.percentile(env[env>1e-3],50)),0,1)
hold=np.zeros(N); a,b=i,i+len(v); hold[a:b]=1; k=np.maximum(k,0.72*hold)
rel=np.exp(-1/(0.16*SR)); att=1-np.exp(-1/(0.03*SR)); g=np.zeros(N); e=0.0
for n in range(N):
    e = e+(k[n]-e)*att if k[n]>e else max(k[n], e*rel); g[n]=e if e>1e-3 else 0.0
duck=10**(-DUCK*g/20)
fx=np.zeros((N,2))
def add(path,t,db,pan=0.0,lp=None,pitch=1.0,hp=90):
    x,sr=sf.read(path); x=x if x.ndim==1 else x.mean(1)
    if sr!=SR: x=signal.resample_poly(x,SR,sr)
    if pitch!=1: x=np.interp(np.arange(0,len(x)-1,pitch),np.arange(len(x)),x)
    x=signal.sosfilt(signal.butter(2,hp,'hp',fs=SR,output='sos'),x)
    if lp: x=signal.sosfilt(signal.butter(2,lp,fs=SR,output='sos'),x)
    x=x/np.abs(x).max()*10**(db/20); on=int(np.argmax(np.abs(x)>0.25*np.abs(x).max())); s=int(t*SR)-on
    for j in range(max(0,s),min(N,s+len(x))): fx[j]+=x[j-s]*np.array([1-pan,1+pan])*0.707
L=sorted(glob.glob('../music/samples/footsteps/cut/**/*slap*.wav',recursive=True)) or sorted(glob.glob('../music/samples/footsteps/cut/**/*.wav',recursive=True))
H=sorted(glob.glob('../music/samples/footsteps/cut/**/*stomp*.wav',recursive=True)) or L
for j,(t,db) in enumerate([(0.46875,-9.5),(1.40625,-9.5),(2.34375,-15),(3.178,-20),(4.21875,-20),(5.15625,-20),(6.09375,-20),(7.03125,-21),(12.65625,-16),(13.36,-20),(14.0625,-14),(14.765625,-13)]): add(L[j%len(L)],t,db,lp=6500 if 12<t<13.5 else None)
add(H[0],13.60,-22,0.15,2500)
B=sorted(glob.glob('../music/samples/bottles/**/*.wav',recursive=True))
if B:
    for t in (23.4375,24.84375): add(B[0],t,-24,0.2,7000)   # the toast
add(H[0],38.8031,-22,-0.15,1800)   # the cup lands ...
# ... and breaks: recorded glass impacts (CC0) high-passed to the dry crack of earthenware, then a few shards settling
G=lambda n:'../music/samples/bottles/cut/impactGlass_'+n+'.wav'
for n,dt,db,pan,lp,pt,hp in (('light_004',0,-13,-0.15,7000,0.9,1100),('medium_004',0.006,-17,-0.1,6000,1.25,700),('light_001',0.018,-17,-0.25,8000,1.45,1600),('light_003',0.085,-21,-0.35,8000,1.7,1800),('light_000',0.16,-23,0.05,8000,1.95,2000),('light_002',0.27,-26,-0.4,8000,2.2,2200)): add(G(n),38.8031+dt,db,pan,lp,pt,hp)
bed=mus*duck[:,None]; out=bed+V[:,None]+fx
# no fades: the track loops into its own first sample
# transparent safety: a look-ahead limiter touching only peaks above -1.25 dBTP
up=np.abs(signal.resample_poly(out,4,1,axis=0)).max(1).reshape(-1,4).max(1); c=10**(-1.25/20); need=np.minimum(1,c/np.maximum(up,1e-9))
from scipy.ndimage import minimum_filter1d,uniform_filter1d
w=int(.004*SR); lim=uniform_filter1d(minimum_filter1d(need,2*w+1),w); out*=lim[:,None]
sf.write('assets/FILM_MIX.wav',out,SR,subtype='PCM_24'); sf.write('assets/SFX_STEM.wav',fx,SR,subtype='PCM_24')
tp=20*np.log10(np.abs(signal.resample_poly(out,4,1,axis=0)).max()); M=pyln.Meter(SR)
far=np.ones(N,bool); far[:int((start+len(v)/SR+1.5)*SR)]=False
print('LUFS %.2f  TP %.2f  limiter max %.2f dB  bed unity after %.2f s: %s'%(M.integrated_loudness(out),tp,20*np.log10(lim.min()),start+len(v)/SR+1.5,bool(np.all(duck[far]>0.9999))))
def band(x,lo,hi): return np.sqrt(np.mean(signal.sosfilt(signal.butter(4,[lo,hi],'bp',fs=SR,output='sos'),x)[a:b]**2))
for nm,lo,hi in(('speech 300-3400',300,3400),('phone speaker 500-8000',500,8000)): print(nm,'voice over (music+sfx): %.1f dB'%(20*np.log10(band(V,lo,hi)/band((bed+fx).mean(1),lo,hi))))

d=np.abs(out-mus).max(1)>2e-7; quiet=(np.abs(fx).max(1)<1e-9)&far&(lim>0.999999); print('samples changed where no voice/foley plays:',int((d&quiet).sum()),'of',int(quiet.sum()))
for t in (0.46875,1.40625): q=slice(int((t-.01)*SR),int((t+.09)*SR)); r=lambda x:20*np.log10(np.sqrt(np.mean(signal.sosfilt(signal.butter(4,[500,6000],'bp',fs=SR,output='sos'),x.mean(1))[q]**2))); print('impact %.3f: +foley %.1f dB vs bed %.1f dB (500-6000 Hz); foley peak at %.1f ms from contact'%(t,r(fx),r(bed),(np.argmax(np.abs(fx[q]).max(1))/SR-.01)*1000))
