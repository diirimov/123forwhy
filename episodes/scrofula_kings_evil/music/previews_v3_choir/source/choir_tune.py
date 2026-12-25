"""python3 choir_tune.py a b : is the choir in tune and clean? Every part is sung alone (no desk, no hall): where its partials stand against the written note, and clicks at the joints between notes"""
import sys, importlib, warnings; warnings.filterwarnings("ignore")
import numpy as np, song_v1 as V, samp
from scrof2 import Court, line
from choirlib import sing_part
from scipy.signal import butter, sosfilt
SR = 48000; GRID = np.arange(-100, 101, 3)


def comb(x, m):
    """where the partials of the note really stand (cents from the written note): the strongest place of a six-tooth comb"""
    N = 1 << 17; X = np.abs(np.fft.rfft(x * np.hanning(len(x)), N)) ** 2; s = np.zeros(len(GRID)); df = SR / N
    for h in range(1, 7): f0 = 440 * 2 ** ((m - 69) / 12) * h; i0, i1 = int(f0 * 2 ** (-.13) / df), int(f0 * 2 ** .13 / df) + 1; ce = 1200 * np.log2(np.arange(i0, i1) * df / f0); w = np.exp(-.5 * ((ce[None] - GRID[:, None]) / 20) ** 2); s += np.sqrt((X[i0:i1] * w).sum(1) / w.sum(1))
    return float(GRID[int(s.argmax())])


for v in sys.argv[1:]:
    C = importlib.import_module("choir_" + v); o = []; jumps = []
    for p in "SATB":
        D = Court(V.NAME, V.BPM, V.SW, V.LENGTH, V.UP); samp.reset(); k = dict(C.MIX[p]); g = k.pop("g"); q = k.pop("p"); B = getattr(C, p + "_"); sing_part(D, "x", p, B, 1., q, **k); x = D.bus["x"].mean(1)
        for b, tx in B.items():
            for st, l, m, _, _ in line(tx):
                if l < 1.5: continue
                i, j = int((D.t(b, st) + .09) * SR), int((D.t(b, st + l) - .02) * SR); s = x[i:j]; o.append((comb(s, m), p, b + 1, st, m))
        h = np.abs(sosfilt(butter(4, 9000, "high", fs=SR, output="sos"), x)); e = np.sqrt(np.convolve(h ** 2, np.ones(4800) / 4800, "same")) + 1e-6; jumps += [p for i in np.where((h / e > 16) & (h > 10 ** (-40 / 20) * np.abs(x).max()))[0][:1]]
    c = np.array([a[0] for a in o]); print("V1%s: %d notes, median %+.0f cents, 90 %% within %.0f cents, worst: %s | clicks: %s" % (v.upper(), len(c), np.median(c), np.percentile(np.abs(c), 90), ", ".join("%s bar %d step %g %+.0f" % (a[1], a[2], a[3], a[0]) for a in sorted(o, key=lambda z: -abs(z[0]))[:4]), jumps or "none"))
