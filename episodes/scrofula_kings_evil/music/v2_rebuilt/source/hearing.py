"""python3 hearing.py buses.npz [buses2.npz] : what is HEARD of the choir and of every layer inside the mix (excitation in 1-ERB bands with spread of masking, partial loudness after Moore and Glasberg, much simplified).
 vowel ring  = share of the audible choir that lies at 1.5-5 kHz, where 'Aaah' differs from a hum
 heard vowel = the audible remainder of the choir, named by a classifier trained on the singers' own 'ah' against 'oh'/'oo' (soft takes, used nowhere in the music)
 held        = level of what sounds on between the strokes, 200-520 Hz: everything there that is not the choir fuses with it into an 'Mmmm'"""
import sys, os, glob, re
import numpy as np
SR = 48000; W = 4096; HAN = np.hanning(W)[:, None]; F = np.fft.rfftfreq(W, 1 / SR); erb = lambda f: 21.4 * np.log10(1 + .00437 * f); CF = np.arange(3.5, 34., .5); FC = (10 ** (CF / 21.4) - 1) / .00437; D_ = erb(F)[None] - CF[:, None]; H = 10 ** (np.where(D_ > 0, -27 * np.maximum(D_ - .3, 0), -12 * np.maximum(-D_ - .3, 0)) / 10); H[:, F < 40] = 0
TS = np.arange(4.56, 14.86, .04); LO, HI = (FC > 180) & (FC < 1000), (FC > 1500) & (FC < 5000); Q = 2e2; near = lambda c: abs(TS - c) < .14
def exc(x, mono=False, ts=TS):
    if mono: x = np.repeat(x.mean(1)[:, None], 2, 1)
    return np.array([H @ (np.abs(np.fft.rfft(x[int(t * SR) - W // 2: int(t * SR) + W // 2] * HAN, axis=0)) ** 2).sum(1) for t in ts])
def partial(e, r, al=.25, k=.5): return np.maximum((e + r + Q) ** al - (r * (1 + k) + Q) ** al, 0)
def ring(p): return 100 * p[:, HI].sum(1) / (p[:, HI].sum(1) + p[:, LO].sum(1) + 1e-9)
IDX = [np.abs(CF - b).argmin() for b in np.arange(6, 31, 1.)]
def feat(E): L = 10 * np.log10(E[:, IDX] + 1e-3); L = np.maximum(L, L.max(1, keepdims=True) - 40); return L - L.mean(1, keepdims=True)
def net():
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), "vowelnet.npz")                # learned once; delete it to learn again (needs the choir library)
    if not os.path.exists(f):
        import samp
        T = {}
        for p in glob.glob(os.path.expanduser("~/.cache/hms/lib/choir_s/x?/samples/?/?_*_p_*.wav")):
            g = re.search(r"/(.)_([a-z]+)_p_([A-G])(s?)(\d)", p)
            if g[2] in ("ah", "oh", "oo"): x = samp.read(p)[int(.4 * SR): int(1.5 * SR)]; T.setdefault((g[1], g[3] + g[4] + g[5]), {})[g[2]] = x / np.sqrt((x ** 2).mean())
        ks = {q: sorted(k for k in T if k[0] == q and len(T[k]) == 3) for q in "SATB"}
        def ch(v, n, seed): r = np.random.default_rng(seed); return np.concatenate([feat(exc(np.repeat((400 * sum(g * T[ks[q][r.integers(len(ks[q]))]][v][:SR] for q, g in zip("SATB", r.uniform(.1, 1.2, 4))))[:, None], 2, 1), ts=(.2, .5, .8))) for _ in range(n)])
        A, C = ch("ah", 220, 1), np.concatenate([ch("oh", 110, 2), ch("oo", 110, 3)]); X = np.concatenate([A, C]); y = np.r_[np.ones(len(A)), np.zeros(len(C))]; mu, sd = X.mean(0), X.std(0) + 1e-6; q = np.c_[(X - mu) / sd, np.ones(len(X))]; w = np.zeros(q.shape[1])
        for _ in range(3000): w -= .4 * (q.T @ (1 / (1 + np.exp(-q @ w)) - y) / len(y) + 3e-3 * w)
        np.savez(f, mu=mu, sd=sd, W=w)
    z = np.load(f); return z["mu"], z["sd"], z["W"]
def vowel(E): mu, sd, w = net(); return np.c_[(feat(E) - mu) / sd, np.ones(len(E))] @ w
def held(x, band=(200, 520)):
    from scipy.signal import butter, sosfiltfilt
    e = (sosfiltfilt(butter(4, band, "band", fs=SR, output="sos"), x, axis=0) ** 2).mean(1); e = np.convolve(e, np.ones(1920) / 1920, "same")[::480]; a = int(5.0 * 100); b = np.array([np.percentile(e[a + i: a + i + 45], 25) for i in range(0, 950, 45)]); return 10 * np.log10(b.mean() + 1e-15)
def report(name, Z):
    C = sum(Z[k] for k in Z if "choir" in k.lower() and k != "gain"); R = sum(v for k, v in Z.items() if "choir" not in k.lower())
    for mono in (False, True):
        c, r = exc(C, mono), exc(R, mono); p = partial(c, r); q = ring(p); a = partial(c, 0 * r); v = vowel(p ** 4); s = p.sum(1) > np.percentile(p.sum(1), 95) * .1; bad = TS[s & (v < 0)]
        print("%-8s %-6s vowel ring heard %.0f %% (alone %.0f), at 5.5 s %.0f, at 9.1 s %.0f, weakest tenth %.0f | choir audible %.0f %% of its loudness alone, its ring %.0f %% | heard vowel 'ah' %.0f %%, score %.1f%s" % (name, "mono" if mono else "stereo", np.median(q), np.median(ring(a)), np.median(q[near(5.55)]), np.median(q[near(9.15)]), np.percentile(q, 10), 100 * p.sum() / a.sum(), 100 * p[:, HI].sum() / a[:, HI].sum(), 100 * (v[s] > 0).mean(), np.median(v[s]), "" if not len(bad) else ", hum at " + " ".join("%.1f" % t for t in bad[np.r_[True, np.diff(bad) > .09]])))
    for n, b in (("humming range 200-520 Hz", (200, 520)), ("520-950 Hz", (520, 950))): print("         held between the strokes, %s: everything else %+.0f dB against the choir (%s)" % (n, held(R, b) - held(C, b), " ".join("%s %+.0f" % q for q in sorted(((k, held(v, b) - held(C, b)) for k, v in Z.items() if "choir" not in k.lower() and not k.startswith("i_")), key=lambda q: -q[1])[:4])))
    tot = C + R; o = []
    for k, x in Z.items():
        if "choir" in k.lower() or k.startswith("i_"): continue
        e = exc(x); 
        if e.sum() < 1: continue
        o.append((k, 100 * partial(e, exc(tot - x)).sum() / partial(e, 0 * e).sum()))
    print("         audible share of each layer:", " ".join("%s %.0f" % q for q in o))
def load(p):
    z = np.load(p); return {k: z[k].astype(float) * (float(z["gain"]) if "gain" in z.files else .41) * (32000 if False else 1) for k in z.files if k != "gain"}
def scale(Z): s = sum(Z.values()); g = 25. / np.sqrt((s[int(4.5 * SR):] ** 2).mean()) * .1; return {k: v * g for k, v in Z.items()}                       # both mixes at the same playback level
if __name__ == "__main__":
    for p in sys.argv[1:]: report(os.path.basename(os.path.dirname(p)) or p, scale(load(p)))
