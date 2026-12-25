"""python3 joins.py NAME=parts.npz ... : the joints between tied notes, every part alone. hole / bump = level in 20 ms steps around the joint against the two notes beside it; dark = how far the ring (1900-4500 Hz) falls at the joint against the notes; speak = how much of the new note is there 40 ms after its step (dB under its full level): the rhythm"""
import sys, numpy as np, choir_b as C, song_v1 as V
from scrof2 import Court, line
SR = 48000; D = Court(V.NAME, V.BPM, V.SW, V.LENGTH, V.UP); N = 2048; w = np.hanning(N)[:, None]; f = np.fft.rfftfreq(N, 1 / SR)
def lv(x, t): a = int(t * SR) - N // 2; P = (np.abs(np.fft.rfft(x[a: a + N] * w, axis=0)) ** 2).sum(1); return 10 * np.log10(P[f > 150].sum() + 1e-9), 10 * np.log10((P[(f > 1900) & (f < 4500)].sum() + 1e-9) / P[(f > 150) & (f < 1900)].sum())
def tone(x, t, m):                                         # energy of one note's first six overtones
    a = int(t * SR) - N // 2; P = (np.abs(np.fft.rfft(x[a: a + N] * w, axis=0)) ** 2).sum(1); return 10 * np.log10(sum(P[abs(f - 440 * 2 ** ((m - 69) / 12) * h) < 26].sum() for h in range(1, 7)) + 1e-9)
for q in sys.argv[1:]:
    name, p = q.split("="); Z = np.load(p); H = []; U = []; K = []; Y = []
    for part in "SATB":
        L = [(D.t(b, s), D.d(b, s, l), m, fl) for b in range(6) for s, l, m, _, fl in line(getattr(C, part + "_")[b])]
        for a, c in zip(L[:-1], L[1:]):
            if c[0] > 14.6 or c[1] < .15 or a[1] < .15: continue
            e = [lv(Z[part], c[0] + u) for u in np.arange(-.06, .081, .02)]; r = [lv(Z[part], t) for t in list(a[0] + a[1] * np.array([.45, .6])) + list(c[0] + c[1] * np.array([.5, .65]))]; ref = np.mean([z[0] for z in r]); full = np.mean([tone(Z[part], c[0] + u, c[2]) for u in (.12, .15, .18)])
            if "n" not in c[3] and c[0] - a[0] - a[1] < .03: H.append(min(z[0] for z in e) - ref); U.append(max(z[0] for z in e) - ref); K.append(min(z[1] for z in e) - np.mean([z[1] for z in r]))
            Y.append(tone(Z[part], c[0] + .04, c[2]) - full)
    print("%-7s %d joints | deepest hole: median %.1f, worst tenth %.1f dB | bump: median %+.1f, worst tenth %+.1f | darkening: median %.1f, worst tenth %.1f, worst %.1f | speak: median %+.1f, slowest tenth %+.1f dB" % (name, len(H), np.median(H), np.percentile(H, 10), np.median(U), np.percentile(U, 90), np.median(K), np.percentile(K, 10), min(K), np.median(Y), np.percentile(Y, 10)))
