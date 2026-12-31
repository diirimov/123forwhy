import sys,numpy as np,soundfile as sf,sherpa_onnx,pyloudnorm as pyln,os
from scipy.signal import resample_poly,butter,sosfiltfilt
R='/root/.cache/hms/ref/sherpa-onnx-whisper-base.en'
r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=R+'/base.en-encoder.onnx',decoder=R+'/base.en-decoder.onnx',tokens=R+'/base.en-tokens.txt')
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../audio/')
y,sr=sf.read(sys.argv[1] if len(sys.argv)>1 else A+'FILM_MIX.wav'); c=y[:int(3.55*sr)].mean(1)
def h(x):
    s=r.create_stream(); s.accept_waveform(16000,np.concatenate([np.zeros(8000),resample_poly(x,1,3),np.zeros(8000)]).astype(np.float32)); r.decode_stream(s); return s.result.text
print('full :',h(c)); print('phone:',h(sosfiltfilt(butter(3,[300,3800],'band',fs=sr,output='sos'),c))); print(len(y)/sr,sr)
