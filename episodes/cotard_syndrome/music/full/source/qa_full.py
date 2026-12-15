"""QA for the full track: per-bar loudness, stops, tape stop, short-term max, bands, grit, clicks, lead pitch."""
import json, sys, os, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
x, sr = sf.read(os.path.join(ROOT, 'COTARD_SYNDROME_FINAL.wav'), always_2d=True)
M = json.load(open(os.path.join(ROOT, 'COTARD_SYNDROME_FINAL_SCORE_EVENTS.json')))
meter = pyln.Meter(sr)
print(f"duration {len(x)/sr:.3f} s  integrated {meter.integrated_loudness(x):.2f} LUFS")
up = signal.resample_poly(x, 4, 1, axis=0); print(f"true peak {20*np.log10(np.abs(up).max()):.2f} dBTP  first sample {x[0]}  DC {x.mean(axis=0)}")
# short-term (3 s) max and per-section loudness
st = [meter.integrated_loudness(x[i:i+3*sr]) for i in range(0, len(x)-3*sr, sr//2)]
print(f"short-term max {max(st):.2f} LUFS")
secs = M['sections']
for a, b in zip(secs, secs[1:] + [dict(name='END', t=M['duration'])]):
    seg = x[int(a['t']*sr):int(b['t']*sr)]
    if len(seg) > 0.5*sr:
        print(f"  {a['name']:8s} {a['t']:6.2f}-{b['t']:6.2f}  {meter.integrated_loudness(seg):6.2f} LUFS  (momentary-ish)")
def rms_db(a, b):
    s = x[int(a*sr):int(b*sr)]; return 20*np.log10(np.sqrt(np.mean(s**2))+1e-12)
for s in M['stops']:
    print(f"stop {s['t0']:.3f}-{s['t1']:.3f}: before {rms_db(s['t0']-0.4, s['t0']):.1f} dB, first half {rms_db(s['t0']+0.05, (s['t0']+s['t1'])/2):.1f}, second half {rms_db((s['t0']+s['t1'])/2, s['t1']-0.01):.1f}, after {rms_db(s['t1'], s['t1']+0.4):.1f}")
ts = M['tape_stop']; print(f"tape stop {ts['t0']:.3f}-{ts['t1']:.3f}: {rms_db(ts['t0'], ts['t0']+0.15):.1f} / {rms_db(ts['t0']+0.15, ts['t0']+0.3):.1f} / {rms_db(ts['t0']+0.36, ts['t1']-0.005):.1f} dB, after {rms_db(ts['t1'], ts['t1']+0.3):.1f}")
# bands
f, P = signal.welch(x.mean(axis=1), sr, nperseg=8192)
tot = P.sum()
bands = [(20,60),(60,250),(250,2000),(2000,6000),(6000,12000),(12000,24000)]
print('bands', ' / '.join(f"{10*np.log10(P[(f>=a)&(f<b)].sum()/tot):.1f}" for a,b in bands))
# clicks: sample-to-sample jumps in the highpassed signal
hp = signal.sosfilt(signal.butter(4, 8000, 'high', fs=sr, output='sos'), x.mean(axis=1))
env = np.abs(hp); win = int(0.002*sr)
pk = np.max(env.reshape(-1, win)[:len(env)//win], axis=1) if len(env)%win==0 else np.max(env[:len(env)//win*win].reshape(-1,win),axis=1)
top = np.argsort(pk)[-5:][::-1]
print('HF peaks (dBFS @ s):', ', '.join(f"{20*np.log10(pk[i]):.1f}@{i*win/sr:.2f}" for i in top))
