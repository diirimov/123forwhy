#!/usr/bin/env python3
"""Opening mix (0-15 s): the LOCKED soundtrack, ducked only under the narration, + a quiet stem of recorded shoe slaps
(CC0 samples already used in the track) under the lead's feet and the newcomer's, + a soft door. Reports voice clarity."""
import numpy as np, soundfile as sf, glob, subprocess, re, sys
from scipy import signal
import pyloudnorm as pyln
SR=48000; N=15*SR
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
def add(path,t,db,pan=0.0,lp=None):
    x,sr=sf.read(path); x=x if x.ndim==1 else x.mean(1)
    if sr!=SR: x=signal.resample_poly(x,SR,sr)
    x=signal.sosfilt(signal.butter(2,90,'hp',fs=SR,output='sos'),x)
    if lp: x=signal.sosfilt(signal.butter(2,lp,fs=SR,output='sos'),x)
    x=x/np.abs(x).max()*10**(db/20); on=int(np.argmax(np.abs(x)>0.25*np.abs(x).max())); s=int(t*SR)-on
    for j in range(max(0,s),min(N,s+len(x))): fx[j]+=x[j-s]*np.array([1-pan,1+pan])*0.707
L=sorted(glob.glob('../music/samples/footsteps/cut/**/*slap*.wav',recursive=True)) or sorted(glob.glob('../music/samples/footsteps/cut/**/*.wav',recursive=True))
H=sorted(glob.glob('../music/samples/footsteps/cut/**/*stomp*.wav',recursive=True)) or L
for j,(t,db) in enumerate([(0.46875,-13),(1.40625,-14),(2.34375,-16),(3.178,-20),(4.21875,-20),(5.15625,-20),(6.09375,-20),(7.03125,-21),(12.65625,-16),(13.36,-20),(14.0625,-14),(14.765625,-13)]): add(L[j%len(L)],t,db,lp=6500 if 12<t<13.5 else None)
add(H[0],13.60,-22,0.15,2500)
bed=mus*duck[:,None]; out=bed+V[:,None]+fx
f=np.ones(N); m=int(.035*SR); f[-m:]=np.cos(np.linspace(0,np.pi/2,m))**2; out*=f[:,None]
# transparent safety: a look-ahead limiter touching only peaks above -1.6 dBTP
up=np.abs(signal.resample_poly(out,4,1,axis=0)).max(1).reshape(-1,4).max(1); c=10**(-1.7/20); need=np.minimum(1,c/np.maximum(up,1e-9))
from scipy.ndimage import minimum_filter1d,uniform_filter1d
w=int(.004*SR); lim=uniform_filter1d(minimum_filter1d(need,2*w+1),w); out*=lim[:,None]
sf.write('assets/OPENING_MIX.wav',out,SR,subtype='PCM_24'); sf.write('assets/SFX_STEM.wav',fx,SR,subtype='PCM_24')
tp=20*np.log10(np.abs(signal.resample_poly(out,4,1,axis=0)).max()); M=pyln.Meter(SR)
far=np.ones(N,bool); far[:int((start+len(v)/SR+1.5)*SR)]=False
print('LUFS %.2f  TP %.2f  limiter max %.2f dB  bed unity after %.2f s: %s'%(M.integrated_loudness(out),tp,20*np.log10(lim.min()),start+len(v)/SR+1.5,bool(np.all(duck[far]>0.9999))))
def band(x,lo,hi): return np.sqrt(np.mean(signal.sosfilt(signal.butter(4,[lo,hi],'bp',fs=SR,output='sos'),x)[a:b]**2))
for nm,lo,hi in(('speech 300-3400',300,3400),('phone speaker 500-8000',500,8000)): print(nm,'voice over (music+sfx): %.1f dB'%(20*np.log10(band(V,lo,hi)/band((bed+fx).mean(1),lo,hi))))
