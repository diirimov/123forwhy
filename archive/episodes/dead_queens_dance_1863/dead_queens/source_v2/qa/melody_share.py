"""QA: melody tracks (recorder + unison fiddle + flute) vs accompaniment, 0.5-4 kHz, per section; plus each
accompaniment track's share, to see who masks the hook."""
import numpy as np, os, sys, pickle
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import render as R, score as S, engine as E
from engine import SR
T, secs, *_ = pickle.load(open("/tmp/dq_cache/dq2_tracks.pkl", "rb"))
sc = R.sidechain(T)
B = lambda x: E.filt(E.filt(x.mean(1), 'high', 500), 'low', 4000)
Y = {k: B(R.channel(k, tr, sc)) for k, tr in T.items() if np.any(tr.buf)}
MEL = ("recorder", "fiddle", "flute")
for (b0, nm, _), b1 in zip(secs, [b for b, _, _ in secs[1:]] + [36]):
    i0, i1 = int(S.tt(b0) * SR), int(S.tt(b1) * SR)
    e = lambda x: 10 * np.log10(np.mean(x[i0:i1] ** 2) + 1e-20)
    mel = sum(Y[k] for k in MEL if k in Y) + (Y["shawm"] if nm == "waltz" else 0)
    acc = sum(v for k, v in Y.items() if k not in MEL and not (nm == "waltz" and k == "shawm"))
    top = sorted(((e(v), k) for k, v in Y.items() if k not in MEL), reverse=True)[:4]
    print(f"{nm:8s} melody vs acc {e(mel) - e(acc):+5.1f} dB | loudest acc: " + ", ".join(f"{k} {v - e(mel):+.1f}" for v, k in top))
