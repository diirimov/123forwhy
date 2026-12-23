"""One real woman saying "azul" (blue) and "brilha" (it shines), cut and tuned like a sampler would (Praat PSOLA at 48 kHz: her own vowel and
throat stay, never more than about 5 semitones from her speaking note B3). No voice model. Every chop returns (sound, anchor): the anchor is
the moment the VOWEL starts, and that moment is what lands on the grid."""
import os, functools, numpy as np, soundfile as sf, parselmouth as pm
from parselmouth.praat import call, run
from studio import SR, hp, lp, bp, filt, drive, fade, peak, hz, TAU, _ef, db, rng, tt
DIR = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../samples/voices"))
CUT = {"azul": ("azul_f", .150, .77, .428), "zul": ("azul_f", .335, .77, .428), "ul": ("azul_f", .415, .74, .428), "a": ("azul_f", .155, .283, .165), "brilha": ("brilha_f", .200, .80, .236), "bri": ("brilha_f", .200, .425, .236), "lha": ("brilha_f", .418, .80, .468)}


@functools.lru_cache(maxsize=None)
def chop(name, midi, dur=None, keep=.25, scoop=0., fall=0., form=0.):
    """midi: note of the vowel; dur: seconds from the anchor to the end; scoop/fall: semitones it slides in from / away to"""
    run("random_initializeWithSeedUnsafelyButPredictably (5489)"); f, a, b, k = CUT[name]; y, _ = sf.read(f"{DIR}/{f}.wav"); y = y[int(a * SR):int(b * SR)]; s = pm.Sound(y, SR); k -= a
    m = call(s, "To Manipulation", .005, 120, 420); pt = call(m, "Extract pitch tier"); n = call(pt, "Get number of points"); T = np.array([call(pt, "Get time from index...", i + 1) for i in range(n)]); F = np.array([call(pt, "Get value at index...", i + 1) for i in range(n)])
    r = 1. if dur is None else dur / (len(y) / SR - k); v = T >= k; med = np.median(F[v]) if v.any() else np.median(F); st = np.clip(12 * np.log2(F / med), -3, 3) * keep; u = np.maximum(T - k, 0) * r; end = (len(y) / SR - k) * r
    tgt = hz(midi - form + st - scoop * np.exp(-u / .035) * v - fall * np.clip((u - end * .45) / (end * .55), 0, 1) ** 1.4); call(pt, "Remove points between", 0, s.duration); [call(pt, "Add point", float(t), float(g)) for t, g in zip(T, tgt)]; call([pt, m], "Replace pitch tier")
    if dur is not None: d = call("Create DurationTier", "d", 0, s.duration); call(d, "Add point", max(k - .002, .0005), 1.); call(d, "Add point", k + .002, r); call([d, m], "Replace duration tier")
    x = call(m, "Get resynthesis (overlap-add)").values[0]
    if form: q = 2 ** (form / 12); x = np.interp(np.arange(int(len(x) / q)) * q, np.arange(len(x)), x); k /= q
    return front(x), k


def front(x):
    """studio chain: rumble out, level, presence, air"""
    x = hp(x, 140); x = filt(x, "peak", 420, 1., -2.); e = _ef(np.abs(x), .003, .06); x = x * (np.maximum(e, .04 * e.max()) / e.max()) ** -.4; x = filt(filt(x, "peak", 2800, .9, 3.5), "highshelf", 7000, .7, 4.); s = bp(x, 5000, 11000); es = _ef(np.abs(s), .001, .03); x = x - s * np.clip(1 - .16 * np.abs(x).max() / (es + 1e-9), 0, .75)
    return fade(peak(drive(peak(x), 1.5, .05)), .002, .012)


def crowd(name, midi, n=3, seed=0, **k):
    """the same woman n times: a little apart in time, tuning and size -> stereo"""
    r = rng("crowd", name, seed); L = [(*chop(name, midi, form=float(r.uniform(-.9, .9)) if i else 0., **k), float(r.uniform(0, .014)) if i else 0., (0, -.8, .8, -.45, .45)[i % 5]) for i in range(n)]; K = max(k_ for _, k_, _, _ in L); N = max(len(x) for x, *_ in L) + int(.03 * SR) + int(K * SR); o = np.zeros((N, 2))
    for i, (x, k_, d, p) in enumerate(L): a = int((K - k_ + d) * SR); g = 1. if i == 0 else .55; o[a:a + len(x), 0] += x * g * np.cos((p + 1) * np.pi / 4) * 1.41; o[a:a + len(x), 1] += x * g * np.sin((p + 1) * np.pi / 4) * 1.41
    return o / np.abs(o).max(), K


@functools.lru_cache(maxsize=None)
def halo(vowel, midi, dur, n=5, seed=0, att=.25, rel=.4, bright=6000):
    """a wordless choir of her: overlapping 90 ms grains of one held vowel ("a" from brilha, "u" from azul), each voice with its own drift -> stereo"""
    name, a, b = {"a": ("lha", .055, .150), "u": ("ul", .020, .120)}[vowel]; N = int((dur + rel) * SR); o = np.zeros((N, 2)); G = int(.09 * SR); w = np.hanning(G); H = G // 3
    for i in range(n):
        r = rng("halo", vowel, midi, i, seed); x, _ = chop(name, midi, keep=0., form=float(r.uniform(-.8, .8))); lo = int(a * SR); hi = max(int(b * SR) - G, lo + 200); v = np.zeros(N + G); per = SR / float(hz(midi)); ph = float(r.uniform(0, 6)); det = float(r.uniform(-.09, .09)); pos = 0
        while pos < N:
            c = 2 ** ((det + .11 * np.sin(TAU * 5.1 * pos / SR + ph)) / 12); s = int(r.integers(lo, hi)); g = np.interp(np.arange(G) * c, np.arange(len(x) - s), x[s:]) * w; q = int(round(pos + 0.)); m = min(G, len(v) - q)
            if pos > 0 and m > 400:                      # line the grain up with the wave already there, so the pitch stays whole
                L = int(per) + 1; ref = v[q:q + 400]; cc = [np.dot(ref, g[k:k + 400]) for k in range(L)] if len(g) > L + 400 else [0]; k = int(np.argmax(cc)); g = np.concatenate([g[k:], np.zeros(k)])
            v[q:q + m] += g[:m]; pos += H
        p = (i - (n - 1) / 2) / max((n - 1) / 2, 1) * .85; v = v[:N]; o += np.stack([v * np.cos((p + 1) * np.pi / 4), v * np.sin((p + 1) * np.pi / 4)], 1)
    t = np.arange(N) / SR; e = np.clip(t / att, 0, 1) ** 1.5 * np.where(t < dur, 1, np.cos(np.clip((t - dur) / rel, 0, 1) * np.pi / 2) ** 2); o = lp(hp(o, 250), bright) * e[:, None]; return o / np.abs(o).max()
