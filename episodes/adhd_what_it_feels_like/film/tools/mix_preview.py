import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
SR=48000; N=15*SR
mus,sr=sf.read('/home/user/123forwhy/episodes/adhd_what_it_feels_like/music/full/ADHD_BEAUTIFUL_CHAOS_FINAL.wav'); assert sr==SR
mus=mus[:N+SR].copy()
v,vsr=sf.read('assets/narration_raw_24k.wav'); v=v if v.ndim==1 else v.mean(1)
v=signal.resample_poly(v,2,1)
sos=signal.butter(2,85,'hp',fs=SR,output='sos'); v=signal.sosfilt(sos,v)
# presence shelf (+3 dB above 3 kHz) and gentle compression
b=signal.butter(1,3000,'hp',fs=SR,output='sos'); v=v+0.41*signal.sosfilt(b,v)
env=np.abs(signal.hilbert(v)); env=signal.sosfilt(signal.butter(1,30,'lp',fs=SR,output='sos'),env)
th=10**(-22/20); g=np.where(env>th,(env/th)**(-0.5),1.0); v=v*g
m=pyln.Meter(SR); v=v*10**((-13.0-m.integrated_loudness(np.pad(v,(0,SR))))/20)*1.0
# measure with speech only (no padding dilution)
v=v*10**((-13.5-m.integrated_loudness(v))/20)
L=10**(-4/20); v=np.where(np.abs(v)>L*0.7, np.sign(v)*(L*0.7+L*0.3*np.tanh((np.abs(v)-L*0.7)/(L*0.3))), v)
t0=int(0.0*SR); voice=np.zeros(len(mus)); voice[t0:t0+len(v)]=v
# duck: -6.5 dB under the line, raised-cosine in 30 ms / out 450 ms, ends 2.75 s
duck=np.ones(len(mus)); d=10**(-6.5/20); a=int(0.03*SR); e=int(2.70*SR); r=int(0.45*SR)
duck[:e]=d; duck[e:e+r]=d+(1-d)*(0.5-0.5*np.cos(np.linspace(0,np.pi,r)))
# the film opens on the line, so start ducked (music's own attack is preserved in shape)
trim=10**(-0.6/20)
mix=mus*duck[:,None]+voice[:,None]
mix=mix[:N]
trim=min(1.0,10**(-1.5/20)/np.abs(mix).max()); mix*=trim; print('trim dB',20*np.log10(trim))
# 12 ms fade at the very end for a clean stop
f=int(0.012*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]
pk=np.abs(mix).max(); print('peak dBFS',20*np.log10(pk),'LUFS',m.integrated_loudness(mix),'voice LUFS',m.integrated_loudness(v))
# sample identity outside narration window (after gain trim)
s=int(3.2*SR); e2=N-f; print('max dev outside window', np.abs(mix[s:e2]-mus[s:e2]*trim).max())
sf.write('/tmp/claude-0/s/062598790319/scratchpad/mix15.wav',mix,SR,subtype='PCM_24')
