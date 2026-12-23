import numpy as np, soundfile as sf, pyloudnorm as pyln, sys
from scipy.signal import resample_poly, butter, sosfiltfilt
v,sr=sf.read(sys.argv[1]+"/nar_1.1.wav"); v=resample_poly(v,2,1); M=pyln.Meter(48000); v=v*10**((-14-M.integrated_loudness(v))/20)
bp=lambda x:sosfiltfilt(butter(4,[300,4000],"band",fs=48000,output="sos"),x)
for k,bar in (("A",240/130),("B",240/132),("C",240/126)):
    y,_=sf.read(f"{sys.argv[2]}/THE_DEADLY_SMILE_{k}.wav"); m=y.mean(1); o=int(.10*48000); s=np.zeros(len(m)); s[o:o+len(v)]=v; act=np.convolve(np.abs(s),np.ones(2400)/2400,"same")>.15*np.abs(s).max()
    a,b=bp(s)[act],bp(m)[act]; e=o/48000+len(v)/48000; print(k,"narrator 0.10-%.2f s, groove enters %.2f s; speech minus music 300-4k: %.1f dB as is, %.1f dB with the house 5 dB duck; 'smile' at 1.85 s, bar 2 at %.2f s"%(e,2*bar,20*np.log10(np.std(a)/np.std(b)),20*np.log10(np.std(a)/np.std(b))+5,bar))
