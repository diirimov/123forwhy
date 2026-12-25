"""python3 tools/mix.py [full] : the sound of the 15 s preview (or of the whole film, 67.000 s) = the approved song with the narrator from sample 0, untouched, + a few very quiet effects of the pictures (about 17 dB and more under the song). No fade, no closing sound. -> audio/film_mix.wav, audio/mix_report.txt"""
import os, sys, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly
F = os.path.dirname(os.path.abspath(__file__)) + "/.."; SR = 48000; mus, sr = sf.read(F + "/../music/full/BIRD_THE_COLLECTOR_67S_WITH_NARRATOR.wav"); assert sr == SR; FULL = 'full' in sys.argv; N = 67 * SR if FULL else 15 * SR; mus = mus[:N]; assert len(mus) == N; M = pyln.Meter(SR); db = lambda x: 10 ** (x / 20); r = np.random.default_rng(1349); nz = lambda n: r.standard_normal(n); e = lambda n, d: np.exp(-np.arange(n) / (d * SR))
bp = lambda x, lo=None, hi=None, o=2: sosfilt(butter(o, [lo, hi] if lo and hi else (lo or hi), "band" if lo and hi else "high" if lo else "low", fs=SR, output="sos"), x, axis=0)
lufs = lambda x: M.integrated_loudness(np.pad(x, ((0, max(0, int(.42 * SR) - len(x))), (0, 0))))
fx = np.zeros((N, 2)); log = []
def put(t0, y, lvl, pan=0., name=""):
    i = int(round(t0 * SR)); y = np.asarray(y)[:max(0, N - i)].copy(); ref = max(lufs(mus[i:i + max(len(y), int(.42 * SR))]), -20); gn = min(db(ref + lvl - lufs(np.stack([y, y], 1))), .10 / (np.abs(y).max() + 1e-9)); a = (pan + 1) * np.pi / 4; q = min(len(y) // 3, 200)
    if i + len(y) < N: y[-q:] *= np.linspace(1, 0, q)
    fx[i:i + len(y)] += np.outer(y * gn, [np.cos(a) * 1.414, np.sin(a) * 1.414]); log.append(f"{t0:6.3f}  {lvl:4d}  {name}")
cloth = lambda d=.35, lo=500, hi=3200: (lambda n: bp(nz(n), lo, hi) * np.sin(np.pi * np.arange(n) / n) ** 1.5)(int(d * SR))
step = lambda: (lambda n: bp(nz(n), 140, 900) * e(n, .020) + .35 * bp(nz(n), 900, 3200) * e(n, .035))(int(.2 * SR))
def crumbs(d, m, seed): n = int((d + .1) * SR); y = np.zeros(n); q = np.random.default_rng(seed); [y.__setitem__(slice(i, i + 900), y[i:i + 900] + a * bp(q.standard_normal(900), 400, 2400) * e(900, .0035)) for i, a in zip((q.random(m) ** 1.3 * d * SR).astype(int), q.random(m) ** 1.6)]; return y
def rustle(d, seed): n = int(d * SR); q = np.random.default_rng(seed); u = np.arange(n) / n; return bp(q.standard_normal(n), 900, 4600) * np.interp(u, np.linspace(0, 1, int(d * 26) + 2), q.random(int(d * 26) + 2) ** 2) * np.sin(np.pi * u) ** .6
def creak(d, f0, f1, seed): n = int(d * SR); q = np.random.default_rng(seed); u = np.arange(n) / n; ph = np.cumsum(f0 + (f1 - f0) * u + 18 * np.interp(u, np.linspace(0, 1, 9), q.standard_normal(9))) / SR; s = np.exp(-((ph % 1) * 7)) * (ph % 1 < .5); return bp(s - s.mean(), 260, 2400) * np.sin(np.pi * u) ** .7
def flame(d): n = int(d * SR); u = np.arange(n) / SR; return bp(nz(n), 120, 700) * (.4 + .6 * np.maximum(0, np.sin(2 * np.pi * 12 * u)) ** 2) * np.sin(np.pi * u / d)
put(0.0, crumbs(.55, 34, 4), -15, -.2, "earth trickles into the grave"); put(.27, rustle(.48, 6), -17, .1, "feathers draw back"); put(1.19, cloth(.16, 1200, 5000), -17, 0, "the feather touches the linen")
for t in (1.763, 2.204): put(t, creak(.20, 420, 520, int(t * 10)), -20, .2, "the lantern on its ring")
for t, d in ((2.60, .30), (2.88, .16), (3.14, .22), (3.32, .20)): put(t, cloth(d, 500, 2600), -13, .1, "linen over stone")
for i in range(4): put(5.289 + i * .4408, step(), -16, (-.5, -.4, -.3, -.2)[i], "his steps in the grass")
put(7.05, step(), -15, -.3, "his step"); put(7.49, step(), -16, -.3, "he stops"); put(9.24, cloth(.30, 600, 2800), -17, -.4, "the sleeve goes up"); put(10.62, creak(.24, 210, 170, 3), -19, -.1, "the glove stops"); put(11.03, flame(.42), -13, 0, "the flame leans away"); put(11.48, cloth(.30, 500, 2400), -16, .4, "the hand sinks"); put(12.45, rustle(.80, 9), -17, 0, "the neck begins to turn"); put(13.44, rustle(.46, 12), -15, .1, "and turns too far")
if FULL:                                                                          # after 0:15; the first fifteen seconds above stay as approved
    def add(n, *L):
        z = np.zeros(int(n * SR))
        for o, a, y in L: i = int(o * SR); y = y[:max(0, len(z) - i)]; z[i:i + len(y)] += a * y
        return z
    def modal(P, d, lo, hi): k = np.arange(int(d * SR)) / SR; return bp(sum(a * np.sin(2 * np.pi * f * k + i) * np.exp(-k / q) for i, (f, a, q) in enumerate(P)) + .25 * bp(nz(len(k)), 1200, 6000) * np.exp(-k / .002), lo, hi)
    clank = lambda s=1.: modal([(620 * s, 1, .05), (1130 * s, .6, .035), (1890 * s, .35, .02), (2900 * s, .15, .01)], .35, 200, 6000)
    tick = lambda s=1.: modal([(1450 * s, 1, .010), (2600 * s, .5, .007)], .08, 500, 7000); knock = lambda s=1.: modal([(112 * s, 1, .07), (205 * s, .8, .05), (390 * s, .4, .03)], .5, 55, 3000)
    def snow(seed, d=.26, lo=420, hi=2800): n = int(d * SR); q = np.random.default_rng(seed); y = np.zeros(n); [y.__setitem__(slice(i, None), y[i:] + a * bp(q.standard_normal(n - i), lo, hi) * e(n - i, .006)) for i, a in zip((q.random(26) ** 1.4 * .6 * d * SR).astype(int), q.random(26))]; return y + .6 * bp(q.standard_normal(n), 110, 420) * e(n, .045)
    def wind(d, seed, i=.3, o=.5): n = int(d * SR); q = np.random.default_rng(seed); s = np.interp(np.arange(n) / n, np.linspace(0, 1, max(4, int(d * 3))), .5 + .5 * q.random(max(4, int(d * 3)))); return (bp(q.standard_normal(n), 180, 700) + .3 * bp(q.standard_normal(n), 700, 1800)) * s * np.minimum(1, np.minimum(np.arange(n) / (i * SR), (n - np.arange(n)) / (o * SR)))
    def whoosh(d, lo, hi, pk=.6): n = int(d * SR); u = np.arange(n) / n; return bp(nz(n), lo, hi) * np.where(u < pk, (u / pk) ** 2.2, ((1 - u) / (1 - pk)) ** 1.6)
    def flutter(d, rate, seed): n = int(d * SR); u = np.arange(n) / SR; q = np.random.default_rng(seed); return bp(q.standard_normal(n), 260, 1500) * np.maximum(0, np.sin(2 * np.pi * rate * u)) ** 3 * np.sin(np.pi * u / d)
    ice = lambda seed: add(.4, (0, 1, tick(.8 + .1 * (seed % 5))), (.012, .6, tick(1.3)), (.03, .5, crumbs(.2, 9, seed)))
    lead = {}
    for i, t in enumerate((16.31, 16.43, 16.53)): put(t, rustle(.22, 20 + i), -14 + i, .1, "it bends down, one step")
    put(17.05, creak(.35, 460, 400, 5), -21, .1, "the lantern trembles"); put(17.66, step(), -14, -.3, "he stumbles back"); put(17.85, rustle(.5, 30), -15, .3, "the great body turns after him"); put(18.05, creak(.18, 380, 620, 6), -17, 0, "the lantern leaves his hand"); put(18.50, clank(.8), -12, -.1, "it hits the earth"); put(18.66, clank(1.1), -18, .1, "and rolls"); put(18.62, flutter(.7, 13, 4), -15, .3, "feathers"); put(18.90, whoosh(.45, 300, 3000, .45), -11, 0, "a storm of them"); put(19.15, flame(.2), -14, 0, "the flame is out")
    put(19.42, wind(1.9, 8), -20, 0, "grey morning"); put(20.72, crumbs(.4, 14, 9), -20, .3, "earth into the pit"); put(21.40, creak(.18, 200, 170, 9), -20, .1, "leather"); put(21.56, rustle(.35, 33), -18, 0, "he lifts the feather")
    put(22.95, flutter(.8, 9, 11), -20, -.6, "torches"); put(23.80, cloth(.25, 400, 2400), -14, -.2, "they take hold of him"); put(24.24, add(.4, (0, 1, step()), (.05, .7, cloth(.3, 400, 2200))), -11, 0, "pulled down")
    for i, t in enumerate((24.91, 25.02, 25.34)): put(t, cloth(.2 + .05 * i, 400, 2300), -14, .1, "her dress over the earth")
    put(25.60, cloth(.2, 600, 2800), -17, 0, "he holds it up"); put(26.02, flutter(.42, 15, 5), -13, 0, "feathers fly up"); put(26.20, whoosh(.26, 900, 5200, .8), -14, 0, "and are pages")
    put(26.47, creak(.34, 180, 260, 12), -17, 0, "the old binding"); put(26.86, knock(.9), -14, 0, "the cover comes down"); put(27.46, rustle(.42, 41), -13, 0, "one page")
    for i, t in enumerate((29.31, 29.43, 29.53)): put(t, tick(1.2 + .1 * i), -16, (-.1, .1, 0)[i], "gold leaf breaks")
    for i in range(6): put(30.02 + i * .1469, tick(.62 + .05 * (i % 3)), -21, (-.4, .4)[i % 2], "little knives")
    put(31.19, cloth(.2, 700, 2600), -19, 0, "they bow"); put(32.22, creak(.25, 190, 230, 14), -18, -.1, "leather lifted from the table")
    for i, t in enumerate((32.84, 32.96, 33.06)): put(t, add(.12, (0, 1, tick(.9)), (.01, .5, clank(1.6))), -14, -.2, "one hole further")
    put(33.50, wind(6.55, 21, .5, .05), -21, 0, "the mountain")
    A = (33.50, 33.94, 34.06, 34.16, 35.26, 35.70, 35.82, 35.92, 37.45, 38.79, 39.23, 39.35, 39.45); E = (34.38, 34.82, 34.94, 35.04, 36.15, 36.59, 36.70, 36.81, 37.91, 38.35, 39.70)
    for i, t in enumerate(A): put(t, snow(50 + i, .34, 260, 1900), -15, .35, "its foot in the snow")
    for i, t in enumerate(E): put(t, snow(80 + i, .22), -17, -.35, "his boot")
    put(40.60, wind(3.3, 22), -21, 0, "over the ice"); put(43.64, ice(3), -19, .1, "under the ice"); put(44.10, snow(95, .5, 500, 3000), -13, 0, "he brushes the snow away"); put(44.95, cloth(.14, 300, 1400), -17, 0, "something moves"); put(45.30, rustle(.36, 44), -15, 0, "a feather")
    for i, t in enumerate((45.842, 46.18, 46.50)): put(t, add(.3, (0, 1, ice(i)), (.02, .6, rustle(.2, 46 + i))), -15, (.4, .1, .3)[i], "a hand in the ice")
    put(46.72, add(.3, (0, 1, creak(.2, 170, 210, 17)), (0, .8, cloth(.2, 400, 2000))), -11, 0, "it holds his finger")
    for i, t in enumerate((49.81, 49.93, 50.03)): put(t, rustle(.2, 60 + i), -17, .2, "its hand goes up")
    for i, t in enumerate((51.57, 51.69, 51.79, 52.23)): put(t, whoosh(.34, 200, 1700, .4), -16, .3, "the wing opens")
    put(53.34, cloth(.5, 600, 2600), -17, 0, "the hat")
    for i, t in enumerate((54.99, 55.10, 55.32, 55.54, 55.76)): put(t, whoosh(.26, 160, 1400, .35), -14, (-.3, .3)[i % 2], "the wing closes")
    put(55.88, clank(.7), -15, -.4, "the lantern falls"); put(55.98, bp(nz(int(.35 * SR)), 1500, 6000) * e(int(.35 * SR), .09), -17, -.4, "and is out")
    for i, t in enumerate((56.421, 56.862, 57.303, 57.743, 58.184, 58.625)): put(t, snow(120 + i, .4, 160, 1500), -11, 0, "a hundred winters")
    n = int(2.60 * SR); q = np.random.default_rng(5); y = .25 * bp(q.standard_normal(n), 900, 4200); [y.__setitem__(slice(i, i + 300), y[i:i + 300] + a * bp(q.standard_normal(300), 1200, 6000)) for i, a in zip((q.random(26) * (n - 400)).astype(int), 2 * q.random(26) ** 2)]; put(59.98, y, -23, 0, "an old recording")
    put(62.57, whoosh(.55, 200, 1900, .35), -9, .2, "a gust"); put(63.15, tick(.7), -15, 0, "the lid")
    for i, t in enumerate((63.91, 64.03, 64.14, 64.58, 65.02)): put(t, add(.4, (0, 1, snow(140 + i, .34, 260, 1900)), (.02, .6, rustle(.3, 70 + i))), -15, (-.6, .6, -.3, .4, 0)[i], "another one sits up")
    for i, t in enumerate((65.57, 65.68, 65.90, 66.12, 66.34, 66.559)): put(t, ice(20 + i), -12, (-.2, .3, -.4, .4, -.1, .2)[i], "the shell cracks")
    put(66.70, rustle(.28, 81), -16, .1, "one feather")
OUT = "film_mix_full" if FULL else "film_mix"
x = mus + fx; tp = 20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max()); assert tp < -1.2, tp; quiet = np.abs(fx).max(1) == 0; assert np.abs(x[quiet] - mus[quiet]).max() == 0; sf.write(F + f"/audio/{OUT}.wav", x, SR, subtype="PCM_24"); fr = 20 * np.log10(np.sqrt((fx ** 2).mean()) / np.sqrt((mus ** 2).mean()))
rep = [f"{N} samples, {M.integrated_loudness(x):.2f} LUFS, true peak {tp:.2f} dBTP; song gain 0 dB, no limiting", f"effects sit {-fr:.1f} dB under the song on average; {quiet.mean() * 100:.0f} % of the samples are exactly the approved file", "time    dB to song  effect"] + log; open(F + f"/audio/{OUT}_report.txt", "w").write("\n".join(rep) + "\n"); print("\n".join(rep[:2]))
