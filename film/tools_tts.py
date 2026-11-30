import sys, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
k = Kokoro('/home/user/kokoro/kokoro-v1.0.onnx', '/home/user/kokoro/voices-v1.0.bin')
print(sorted(k.get_voices()))
text = "Imagine you fell in love."
for v, sp in [('bm_george',0.9),('am_onyx',0.9),('am_santa',0.9),('bm_fable',0.9),('am_michael',0.9),('bm_lewis',0.9),('am_adam',0.9)]:
    a, sr = k.create(text, voice=v, speed=sp, lang='en-us' if v.startswith('a') else 'en-gb')
    sf.write(f'voice_candidates/{v}.wav', a, sr)
    # pitch estimate via autocorrelation on voiced frames
    x = a.astype(float); f0=[]
    for i in range(0, len(x)-2048, 512):
        fr = x[i:i+2048]*np.hanning(2048)
        if np.sqrt(np.mean(fr**2)) < 0.02: continue
        ac = np.correlate(fr, fr, 'full')[2047:]; lo, hi = int(sr/300), int(sr/60)
        p = lo + np.argmax(ac[lo:hi]); f0.append(sr/p)
    print(v, sr, round(len(a)/sr,2), 's  median f0', round(float(np.median(f0)),1) if f0 else None)
