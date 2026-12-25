"""THE OPEN VOWEL. What makes an 'Aaah' an 'Aaah' and not an 'Mmm' is the balance of its overtones. This file knows how the singers' own open 'ah' is balanced at every pitch (vowel.json, learned from their own recordings) and
  learn()   writes vowel.json (needs the choir library in ~/.cache/hms/lib/choir_s)
  open_(y)  holds a sung note at that balance from its first moment to its last: a slow, smooth equaliser on the real voice, nothing synthetic
  margin(y) measures a note frame by frame: how much nearer it is to 'ah' than to the closed vowels 'oh' and 'oo' (dB; below 0 = closed, 'Mmm')"""
import os, sys, json, glob, re, functools
import numpy as np
SR = 48000; HOP = 960; HERE = os.path.dirname(os.path.abspath(__file__)); GRID = np.geomspace(100, 7000, 60); win = lambda part: 4096 if part in "BT" else 2048; hz = lambda m: 440 * 2 ** ((np.asarray(m, float) - 69) / 12)


def harm(x, f0, W, fmax=6500, hop=HOP):
    """level (dB) of every overtone, a frame every `hop`; f0 = Hz, one value or one per frame"""
    n = max(1, len(x) // hop); x = np.pad(x, (W // 2, W + hop)); w = np.hanning(W); X = np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x, W)[::hop][:n] * w, 8192)) ** 2; df = SR / 8192; f0 = np.broadcast_to(f0, (n,)); K = int(fmax / f0.max()); c = np.concatenate([np.zeros((n, 1)), np.cumsum(X, 1)], 1); o = np.empty((n, K))
    for h in range(1, K + 1): a = np.round((f0 * h * 2 ** (-1 / 12) - 12) / df).astype(int); b = np.round((f0 * h * 2 ** (1 / 12) + 12) / df).astype(int) + 1; o[:, h - 1] = 10 * np.log10(np.take_along_axis(c, b[:, None], 1)[:, 0] - np.take_along_axis(c, a[:, None], 1)[:, 0] + 1e-12)
    return o


def flat(L, w=None): L = np.maximum(L, L.max(-1, keepdims=True) - 50); return L - L.mean(-1, keepdims=True)


@functools.lru_cache(None)
def table(): return {k: np.array(v) for k, v in json.load(open(f"{HERE}/vowel.json")).items()}
RING = ((1500, -60), (2000, -21), (2500, -17), (3000, -11), (3500, -11), (4000, -16), (4500, -22), (6000, -40), (7000, -46))                # the ring that keeps an 'ah' open (Hz, dB against the whole note): what the same singers have on their middle notes and lose on the high ones, where two lone overtones are left: a hum
RING_DB = -6.
def ring(f, f0): return np.interp(np.log(f), np.log([a for a, _ in RING]), [b for _, b in RING], left=-90.) + 10 * np.log10(f0 / 784) + RING_DB                    # low voices have more overtones in the same band: each is softer
def closed(part, dyn): return {int(m) for d, m in table()[f"{part}_closed"] if bool(d) == (dyn == "f")}
def wanted(part, m, f, v="ah"): return np.interp(np.log(f), np.log(GRID), table()[f"{part}_{v}_{int(round(m))}"])


def learn():
    import samp
    H = os.path.expanduser("~/.cache/hms/lib/choir_s"); PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11); out = {}
    for P in "SATB":
        R = {}
        for p in sorted(glob.glob(f"{H}/x{P}/samples/{P}/{P}_*_*_*.wav")):
            g = re.search(r"_([a-z]+)_(f|mf)_([A-G])(s?)(\d)\.wav", p)
            if not g or g[1] not in ("ah", "oh", "oo"): continue
            n = 12 * (int(g[5]) + 1) + PC[g[3]] + bool(g[4]); x = samp.read(p); e = np.sqrt(np.convolve(x ** 2, np.ones(96) / 96, "same")); i = int(np.argmax(e > .35 * e[: int(1.2 * SR)].max())); L = harm(x[i + int(.15 * SR): i + int(1.9 * SR)], hz(n), win(P)); L = 10 * np.log10((10 ** (L / 10)).mean(0)); R[(g[1], g[2], n)] = np.interp(np.log(GRID), np.log(hz(n) * np.arange(1, len(L) + 1)), np.maximum(L - L.max(), -50))
        def mean(v, n, skip=()): return np.mean([E for (w, d, m), E in R.items() if w == v and abs(m - n) <= 4.5 and (w, d, m) not in skip], 0)
        def near(n, skip): o = [(np.exp(-.5 * ((m - n) / 1.3) ** 2) * (1.5 if d == "f" else 1.), E) for (w, d, m), E in R.items() if w == "ah" and (w, d, m) not in skip]; return sum(a * E for a, E in o) / sum(a for a, _ in o)                   # the nearest open recordings: the singers move their lowest formants with the note
        def score(k):                                      # is this 'ah' recording really open? (judged by the others)
            f = hz(k[2]) * np.arange(1, int(6500 / hz(k[2])) + 1); I = lambda E: flat(np.interp(np.log(f), np.log(GRID), E)); D = {v: np.sqrt(((I(R[k]) - I(mean(v, k[2], (k,)))) ** 2).mean()) for v in ("ah", "oh", "oo")}; return min(D["oh"], D["oo"]) - D["ah"]
        closed = [k for k in R if k[0] == "ah" and score(k) < .3]; print(P, "'ah' recordings that are not open:", [(d, m) for _, d, m in closed]); lo, hi = min(k[2] for k in R), max(k[2] for k in R)
        out[f"{P}_closed"] = [[int(d == "f"), m] for _, d, m in closed]
        for n in range(lo - 1, hi + 4):
            q = min(max(n, lo), hi)
            for v in ("ah", "oh", "oo"): out[f"{P}_{v}_{n}"] = [round(float(z), 2) for z in (near(q, closed) if v == "ah" else mean(v, q))]
    json.dump(out, open(f"{HERE}/vowel.json", "w"))


def margin(y, part, m, f0=None):
    L = flat(harm(y, hz(m) if f0 is None else f0, win(part))); f = hz(m) * np.arange(1, L.shape[1] + 1); D = {v: np.sqrt(((L - flat(wanted(part, m, f, v))) ** 2).mean(1)) for v in ("ah", "oh", "oo")}; return np.minimum(D["oh"], D["oo"]) - D["ah"]


def goal(part, m, f): T = wanted(part, m, f); return np.maximum(T - 10 * np.log10((10 ** (T / 10)).sum()), ring(f, f[0]))


def open_(y, part, m, f0, strength=.9, up=18., down=10., smooth=.035, floor=-13.):
    """y: one sung note, f0: its pitch (Hz) for every sample. The overtones are led to the singers' own open 'ah'; what the voices do inside it (vibrato, swell, noise) stays. The loudness of the note is kept"""
    W = win(part); hop = W // 8; n = len(y) // hop + 1; fr = f0[np.minimum(np.arange(n) * hop, len(y) - 1)]; L = harm(np.pad(y, (0, hop)), fr[: (len(y) + hop) // hop], W, hop=hop); n = len(L); fr = fr[:n]; P = 10 ** (L / 10); k = max(1, int(3 * smooth * SR / hop)); g = np.exp(-.5 * (np.arange(-k, k + 1) * hop / SR / smooth) ** 2); g /= g.sum()
    P = np.stack([np.convolve(np.pad(P[:, h], k, "edge"), g, "valid") for h in range(P.shape[1])], 1); L = 10 * np.log10(P + 1e-12); H = np.arange(1, L.shape[1] + 1); T = np.stack([goal(part, m, q * H) for q in fr]); G = T - L; w = 10 ** (np.maximum(T, -30) / 20); G = G - (G * w).sum(1, keepdims=True) / w.sum(1, keepdims=True); G = np.clip(G * strength, -down, up)
    x = np.pad(y, (W, W + hop)); w = np.sqrt(np.hanning(W + 1)[:W]); o = np.zeros(len(x) + W); u = np.zeros(len(x) + W); F = np.fft.rfftfreq(W, 1 / SR)
    for i in range(-W // hop // 2, n + W // hop // 2):
        j = min(max(i, 0), n - 1); a = i * hop + W // 2
        if a < 0 or a + W > len(x): continue
        q = np.interp(np.log(np.maximum(F, 20)), np.log(fr[j] * H), G[j]); q = np.where(F > fr[j] * H[-1], G[j][-1] * np.clip(1 - (F - fr[j] * H[-1]) / 4000, 0, 1), q); o[a: a + W] += np.fft.irfft(np.fft.rfft(x[a: a + W] * w) * 10 ** (q / 20)) * w; u[a: a + W] += w * w
    z = (o / np.maximum(u, 1e-3))[W: W + len(y)]; z = even(z, floor)
    return z * np.sqrt((y ** 2).mean() / ((z ** 2).mean() + 1e-15))


def ratio(z): X = np.abs(np.fft.rfft(z * np.hanning(len(z)))) ** 2; f = np.fft.rfftfreq(len(z), 1 / SR); return 10 * np.log10(X[(f >= 1900) & (f < 4500)].sum() / (X[(f >= 150) & (f < 1900)].sum() + 1e-12) + 1e-9)
def even(z, floor):
    """no note may ring less than `floor` (1900-4500 Hz against what lies below): the last dB for the highest notes"""
    n = len(z); g = float(np.clip(floor - ratio(z), 0, 8))
    if g < .1: return z
    m = 1 << int(np.ceil(np.log2(n + 4096))); f = np.maximum(np.fft.rfftfreq(m, 1 / SR), 20); up = 1 / (1 + (1850 / f) ** 10) / (1 + (f / 5200) ** 8); return np.fft.irfft(np.fft.rfft(z, m) * 10 ** (g * up / 20), m)[:n]


if __name__ == "__main__": learn()
