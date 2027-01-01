"""python3 words_check.py MIX.wav ... : Whisper base.en (sherpa-onnx release on GitHub) transcribes the opening, full band and phone band.
Set WHISPER_DIR to the unpacked sherpa-onnx-whisper-base.en folder."""
import os, sys, numpy as np, soundfile as sf, sherpa_onnx
from scipy.signal import resample_poly, butter, sosfilt
D=os.environ.get('WHISPER_DIR',os.path.expanduser('~/.cache/sherpa-onnx-whisper-base.en'))+'/'
r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=D+'base.en-encoder.onnx',decoder=D+'base.en-decoder.onnx',tokens=D+'base.en-tokens.txt')
def run(y,sr):
    s=r.create_stream(); s.accept_waveform(16000,resample_poly(y,16000,sr).astype(np.float32)); r.decode_stream(s); return s.result.text
for p in sys.argv[1:]:
    y,sr=sf.read(p); y=y.mean(1) if y.ndim>1 else y; y=y[:int(3.45*sr)]
    ph=sosfilt(butter(4,[350,6000],'band',fs=sr,output='sos'),y)
    print('%-34s full:%s | phone:%s'%(p.split('/')[-1],run(y,sr),run(ph,sr)))
