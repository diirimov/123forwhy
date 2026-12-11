import sys, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
d=sys.argv[1]+"/stems"; sr=48000
sos=butter(4,6000,btype="high",fs=sr,output="sos")
for f in sorted(os.listdir(d)):
    x=sf.read(os.path.join(d,f))[0].mean(1)
    h=sosfilt(sos,x); spk=np.abs(np.diff(h,2)); loc=np.convolve(spk,np.ones(2400)/2400,mode="same")
    c=np.where(spk>25*(loc+1e-5))[0]; ts=np.unique((c/sr).round(2))
    print(f, len(ts), ts[:20].tolist())
