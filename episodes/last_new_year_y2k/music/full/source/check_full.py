import os, sys, numpy as np, soundfile as sf, pyloudnorm as pyln, sherpa_onnx
from scipy.signal import resample_poly, butter, sosfiltfilt
OUT=os.path.dirname(os.path.abspath(__file__))+'/..'; R=os.path.expanduser('~/.cache/hms/ref/sherpa-onnx-whisper-base.en')
r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=R+'/base.en-encoder.onnx',decoder=R+'/base.en-decoder.onnx',tokens=R+'/base.en-tokens.txt')
y,sr=sf.read(OUT+'/Y2K_FULL_SOUNDTRACK_V2.wav'); m=y.mean(1)
def h(x):
    s=r.create_stream(); s.accept_waveform(16000,np.concatenate([np.zeros(8000),resample_poly(x,1,3),np.zeros(8000)]).astype(np.float32)); r.decode_stream(s); return s.result.text
print('opening :',h(m[:int(3.55*sr)])); print('count, in the mix:',h(m[int(39.9*sr):int(44.25*sr)]))
for q in range(5):
    t=40+q*.88889; print(5-q, h(m[int((t-.08)*sr):int((t+.62)*sr)]),end=' ; ')
print()
c,_=sf.read(OUT+'/stems/count.flac'); print('count, alone:',h(c.mean(1)[int(39.9*sr):int(44.25*sr)]))
M=pyln.Meter(sr); print('mono loss %.2f LU'%(M.integrated_loudness(y)-M.integrated_loudness(np.stack([m,m],1))))
a=np.abs(y); print('peak %.2f dBFS, samples at ceiling %d'%(20*np.log10(a.max()),(a>.999*a.max()).sum()))
for k in range(0,60,4):
    q=y[k*sr:(k+4)*sr]; print(k,round(M.integrated_loudness(q),1),'crest %.1f'%(20*np.log10(np.abs(q).max()/np.sqrt((q**2).mean()))),end=' | ')
print()
