"""QA: octave-band balance + crest/punch of a render vs a reference track (loud sections only)."""
import sys, numpy as np, soundfile as sf, pyloudnorm as pyln
SR = 48000
edges = [20, 40, 80, 160, 315, 630, 1250, 2500, 5000, 10000, 20000]
def stats(p, t0=0, t1=None):
    x, sr = sf.read(p); x = x[int(t0*sr):int(t1*sr) if t1 else None]
    m = x.mean(1); N = 1 << 15; acc = 0
    for i in range(0, len(m) - N, N // 2):
        acc = acc + np.abs(np.fft.rfft(m[i:i+N] * np.hanning(N))) ** 2
    f = np.fft.rfftfreq(N, 1/sr); tot = acc.sum()
    b = [10*np.log10(acc[(f>=a)&(f<c)].sum()/tot) for a, c in zip(edges, edges[1:])]
    lu = pyln.Meter(sr).integrated_loudness(x)
    w = int(0.4*sr); st = [20*np.log10(np.sqrt(np.mean(m[i:i+w]**2))+1e-9) for i in range(0, len(m)-w, w)]
    crest = 20*np.log10(np.abs(m).max()/np.sqrt(np.mean(m**2)))
    side = 10*np.log10(np.mean(((x[:,0]-x[:,1])/2)**2)/np.mean(((x[:,0]+x[:,1])/2)**2))
    return b, lu, crest, side
print("                    " + " ".join(f"{e:>6d}" for e in edges[:-1]) + "   LUFS  crest  side")
for arg in sys.argv[1:]:
    p, *r = arg.split("@"); t0, t1 = (float(v) for v in r[0].split(",")) if r else (0, None)
    b, lu, cr, sd = stats(p, t0, t1)
    print(f"{p.split('/')[-1][:14]:14s}{t0:5.0f}s " + " ".join(f"{v:6.1f}" for v in b) + f" {lu:6.1f} {cr:6.1f} {sd:5.1f}")
