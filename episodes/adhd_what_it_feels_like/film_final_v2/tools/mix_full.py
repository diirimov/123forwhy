# Full-film mix: the LOCKED soundtrack + the approved opening narration. Identical processing to tools/mix_preview.py
# (voice chain, -6.5 dB duck under the line until 2.70 s, 450 ms release); one global gain trim so the peak is -1.5 dBFS.
import numpy as np, soundfile as sf, pyloudnorm as pyln, os
from scipy import signal
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE); SR=48000
mus,sr=sf.read(os.path.join(ROOT,'..','music','full','ADHD_BEAUTIFUL_CHAOS_FINAL.wav')); assert sr==SR; N=len(mus)
v,vsr=sf.read(os.path.join(ROOT,'assets','narration_raw_24k.wav')); v=v if v.ndim==1 else v.mean(1)
v=signal.resample_poly(v,2,1)
v=signal.sosfilt(signal.butter(2,85,'hp',fs=SR,output='sos'),v)
v=v+0.41*signal.sosfilt(signal.butter(1,3000,'hp',fs=SR,output='sos'),v)
env=np.abs(signal.hilbert(v)); env=signal.sosfilt(signal.butter(1,30,'lp',fs=SR,output='sos'),env)
th=10**(-22/20); g=np.where(env>th,(env/th)**(-0.5),1.0); v=v*g
m=pyln.Meter(SR); v=v*10**((-13.0-m.integrated_loudness(np.pad(v,(0,SR))))/20)
v=v*10**((-13.5-m.integrated_loudness(v))/20)
L=10**(-4/20); v=np.where(np.abs(v)>L*0.7, np.sign(v)*(L*0.7+L*0.3*np.tanh((np.abs(v)-L*0.7)/(L*0.3))), v)
voice=np.zeros(N); voice[:len(v)]=v
duck=np.ones(N); d=10**(-6.5/20); e=int(2.70*SR); r=int(0.45*SR)
duck[:e]=d; duck[e:e+r]=d+(1-d)*(0.5-0.5*np.cos(np.linspace(0,np.pi,r)))
mix=mus*duck[:,None]+voice[:,None]
trim=min(1.0,10**(-1.5/20)/np.abs(mix).max()); mix*=trim
print('len s',N/SR,'trim dB',20*np.log10(trim),'peak',20*np.log10(np.abs(mix).max()),'LUFS',m.integrated_loudness(mix))
s=int(3.2*SR); print('max dev from soundtrack*trim after 3.2 s',np.abs(mix[s:]-mus[s:]*trim).max())
prev,_=sf.read(os.path.join(ROOT,'assets','ADHD_OPENING_PREVIEW_MIX_15S.wav')); n=int(14.9*SR); a=mix[:n]; b=prev[:n]; gain=np.sqrt((a**2).sum()/(b**2).sum()); print('vs approved preview mix: gain dB',20*np.log10(gain),'residual dB',10*np.log10(((a-b*gain)**2).sum()/(a**2).sum()))
sf.write(os.path.join(ROOT,'assets','ADHD_FINAL_MIX_62S.wav'),mix,SR,subtype='PCM_24')
