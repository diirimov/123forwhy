"""python3 tune.py MODULE ROUNDS "want,..." "avoid,..." : fader search. The song is rendered once; each round tries 12 mixes around the best
one so far; the listeners score them. Balance is kept honest by a penalty for straying from the spectrum of chart records."""
import sys, importlib, json, os
from multiprocessing import Pool
from studio import *
m, rounds, want, avoid = sys.argv[1], int(sys.argv[2]), [x for x in sys.argv[3].split(",") if x], [x for x in sys.argv[4].split(",") if x]; M = importlib.import_module(m); D = M.song(); W = {k: 3. for k in M.P}; W.update(getattr(M, "SPAN", {}))
B = getattr(M, "BOUND", {})
HIT = np.array([0, -2, -6, -9, -12, -15, -18, -22.])


def quick(P):
    x = M.finish(D, P)[: D.N]; x = hp(x, 25); T = getattr(M, "TONE", None); x = T(x) if T else x; import pyloudnorm as pyln; L = pyln.Meter(SR); c = db(-1.7); x = x * db(-9.5 - L.integrated_loudness(x))
    for _ in range(2): y = c * np.tanh(x / c * 1.02); x = x * db(-9. - L.integrated_loudness(y))
    z = y.mean(1); F = np.abs(np.fft.rfft(z)) ** 2; f = np.fft.rfftfreq(len(z), 1 / SR); b = np.array([10 * np.log10(F[(f > q / 2 ** .5) & (f < q * 2 ** .5)].sum() + 1e-9) for q in (63, 125, 250, 500, 1000, 2000, 4000, 8000)]); b -= b.max(); pen = np.maximum(np.abs(b - HIT) - 5, 0).sum() * .35
    return resample_poly(z, 1, 3).astype(np.float32), float(pen), b.round(0).astype(int).tolist()


if __name__ == "__main__":
    with Pool(4) as pool:
        import ears as E
        tx = {**E.TEXT, **E.GENRE}; T = E.text(list(tx.values())); K = list(tx)
        def score(y): y = y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * .12; c = dict(zip(K, 100 * (T @ E.music(y)))); s = np.mean([c["dance!"], c["club"], c["viral"]]) - np.mean([c["bg"], c["game"], c["cine"], c["midi"]]); return s, (np.mean([c[k] for k in want]) if want else 0) - (np.mean([c[k] for k in avoid]) if avoid else 0), c
        r = np.random.default_rng(5); best = dict(M.P); bs = None; sig = 1.
        for k in range(rounds):
            C = ([best] if bs is None else []) + [{q: round(float(v + r.normal(0, sig * W[q] * (r.random() < .6))), 1) for q, v in best.items()} for _ in range(12)]; C = [{q: float(np.clip(v, *B.get(q, (-60, 30)))) for q, v in P.items()} for P in C]
            for P, (y, pen, b) in zip(C, pool.map(quick, C, chunksize=1)):
                s, g, c = score(y); t = s + .5 * g - pen
                if bs is None or t > bs[0]: bs = (t, s, g, pen, b, c); best = P; print(k, "total %.1f score %.1f genre %.1f pen %.1f" % (t, s, g, pen), b, flush=True)
            sig *= .88
    print(json.dumps(best)); c = bs[5]; print({q: round(float(c[q])) for q in sorted(c, key=lambda z: -c[z])[:9]}, "bg", round(float(c["bg"])))
