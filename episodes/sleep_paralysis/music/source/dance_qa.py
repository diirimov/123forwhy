"""dance_qa.py FILE BPM [t0] [t1] : what makes a track move, measured"""
import sys, numpy as np, soundfile as sf, librosa, pyloudnorm as pyln
from scipy.signal import butter, sosfiltfilt, resample_poly
def rep(f, bpm, t0=0, t1=None, off=None):
    x, sr = sf.read(f, always_2d=True); x = x[int(t0*sr):int(t1*sr) if t1 else None]; m = x.mean(1); L = pyln.Meter(sr).integrated_loudness(x); pk = 20*np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max()+1e-9); rms = np.sqrt((m**2).mean()); cr = 20*np.log10(np.abs(m).max()/rms)
    bp = lambda a, b: sosfiltfilt(butter(4, [a, b], 'band', fs=sr, output='sos'), m)
    B = [(30, 60), (60, 120), (120, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 4000), (4000, 8000), (8000, 16000)]; e = np.array([10*np.log10((bp(a, b)**2).mean()+1e-12) for a, b in B]); e -= 10*np.log10((m**2).mean())
    six = 60/bpm/4; hop = 256; env = lambda y: librosa.onset.onset_strength(y=y.astype(np.float32), sr=sr, hop_length=hop, n_fft=1024)
    def prof(y, best=None):
        o = env(y); T = np.arange(len(o))*hop/sr
        if best is None: best = max(np.linspace(-six/2, six/2, 33), key=lambda d: np.interp(np.arange(0, T[-1]-1, six*4)+six/2+d, T, o).mean())+six/2
        g = np.array([o[(T > best+k*six-six*.35) & (T < best+k*six+six*.35)].max(initial=0) for k in range(int((T[-1]-1)/six))]); g = g[:len(g)//16*16].reshape(-1, 16); return g, best
    allg, b0 = prof(m); lo, _ = prof(bp(35, 130), b0); hi, _ = prof(bp(3000, 12000), b0); md, _ = prof(bp(250, 2500), b0)
    n = lambda g: (g.mean(0)/g.mean(0).max()*9).round().astype(int); fold = lambda g: g.reshape(-1, 4).mean(0)/g.mean()
    pul = librosa.beat.plp(onset_envelope=env(m), sr=sr, hop_length=hop, tempo_min=bpm-15, tempo_max=bpm+15); v = np.corrcoef(allg)[np.triu_indices(len(allg), 1)].mean() if len(allg) > 1 else 0
    t = np.arange(len(m))/sr; ph = ((t-b0)/(4*six)) % 1; low = bp(30, 160)**2; k_ = low[(ph < .22)].mean(); o_ = low[(ph > .4) & (ph < .9)].mean()
    print(f"\n{f.split('/')[-1]}  LUFS {L:.1f}  peak {pk:.1f}  crest {cr:.1f}  bass-between-kicks {10*np.log10(o_/k_):.1f} dB  bar-to-bar sameness {v:.2f}  onsets/s {len(librosa.onset.onset_detect(y=m.astype(np.float32), sr=sr))/len(m)*sr:.1f}")
    print('  bands ' + ' '.join(f'{b[0]}:{q:.0f}' for b, q in zip(B, e))); print('  low ', *n(lo), '| mid', *n(md), '| hi', *n(hi)); print('  weight of beat / e / & / a :', *fold(allg).round(2), ' syncopation (e+&+a)/beat %.2f' % (fold(allg)[1:].sum()/fold(allg)[0]))
if __name__ == '__main__':
    a = sys.argv; rep(a[1], float(a[2]), *(float(q) for q in a[3:]))
