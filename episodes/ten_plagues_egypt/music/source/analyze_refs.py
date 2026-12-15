import sys, numpy as np, soundfile as sf, pyloudnorm as pyln, librosa
from scipy.signal import butter, sosfiltfilt

def bands_db(x, SR):
    # octave bands relative to total
    out = {}
    X = np.abs(np.fft.rfft(x * np.hanning(len(x))))**2
    f = np.fft.rfftfreq(len(x), 1/SR)
    tot = X.sum()
    for fc in [31.5, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000]:
        lo, hi = fc/np.sqrt(2), fc*np.sqrt(2)
        out[fc] = 10*np.log10(X[(f>=lo)&(f<hi)].sum()/tot + 1e-12)
    return out

def st_loud(x, SR, meter, t0, t1):
    seg = x[int(t0*SR):int(t1*SR)]
    try: return meter.integrated_loudness(seg)
    except Exception: return float('nan')

for p in sys.argv[1:]:
    x, SR = sf.read(p, always_2d=True)
    name = p.split('/')[-1]
    if 'DP' in name: x = x[:int(66*SR)]
    m = x.mean(1)
    meter = pyln.Meter(SR)
    I = meter.integrated_loudness(x)
    side = (x[:,0]-x[:,1])/2; mid = (x[:,0]+x[:,1])/2
    sw = 10*np.log10((side**2).mean()/((mid**2).mean()+1e-12))
    print(f"== {name}  dur {len(m)/SR:.2f}s  I {I:.1f} LUFS  side/mid {sw:.1f} dB")
    # loudness per 4 s window
    ws = [st_loud(x, SR, meter, t, t+4) for t in range(0, int(len(m)/SR)-3, 4)]
    print("  4s windows LUFS:", ' '.join(f"{v:.1f}" for v in ws))
    # first seconds: momentary RMS dBFS per 0.5 s
    rm = [20*np.log10(np.sqrt((m[int(t*SR):int((t+0.5)*SR)]**2).mean())+1e-9) for t in np.arange(0, 6, 0.5)]
    print("  RMS 0-6s per 0.5s:", ' '.join(f"{v:.0f}" for v in rm))
    b = bands_db(m[int(8*SR):int(60*SR)] if len(m) > 60*SR else m, SR)
    print("  bands:", ' '.join(f"{int(k)}:{v:.1f}" for k, v in b.items()))
    # onset density / tempo
    y = librosa.resample(m.astype(np.float32), orig_sr=SR, target_sr=22050)
    oenv = librosa.onset.onset_strength(y=y, sr=22050)
    tempo = librosa.feature.tempo(onset_envelope=oenv, sr=22050)[0]
    on = librosa.onset.onset_detect(onset_envelope=oenv, sr=22050, units='time')
    print(f"  librosa tempo {tempo:.1f}  onsets/s {len(on)/(len(y)/22050):.2f}  first onsets {np.round(on[:6],3)}")
    # spectral centroid
    cen = librosa.feature.spectral_centroid(y=y, sr=22050).mean()
    print(f"  centroid {cen:.0f} Hz")
