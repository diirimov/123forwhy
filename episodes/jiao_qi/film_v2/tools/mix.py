"""python3 tools/mix.py : the film's sound = the full song (../music/full/JIAO_QI_FULL_V1.wav), untouched, + very quiet physical sounds made here, placed on the pictures. Its first 15 seconds are the sound of the approved opening, sample for sample (audio/opening_mix.wav).
No voices, no breathing, no heartbeat, nothing that holds a tone: the song leads. -> audio/film_mix.wav, audio/mix_report.txt"""
import os, sys, hashlib, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly
F = os.path.dirname(os.path.abspath(__file__)) + "/.."; SR = 48000; P = F + "/../music/full/JIAO_QI_FULL_V1.wav"; assert hashlib.md5(open(P, "rb").read()).hexdigest() == "da4cd06a75f24c38883f2174c8c3afef", "not the finished song"
mus, sr_ = sf.read(P); N = len(mus); B = 60 / 134; bt = lambda n: n * B; kb = lambda b, s=0: bt(12 + 4 * b) + s * B / 4
M = pyln.Meter(SR); db = lambda x: 10 ** (x / 20); r = np.random.default_rng(6100); nz = lambda n: r.standard_normal(n); e = lambda n, d: np.exp(-np.arange(n) / (d * SR))
bp = lambda x, lo=None, hi=None, o=2: sosfilt(butter(o, [lo, hi] if lo and hi else (lo or hi), "band" if lo and hi else "high" if lo else "low", fs=SR, output="sos"), x, axis=0)
lufs = lambda x: M.integrated_loudness(np.pad(x, ((0, max(0, int(.42 * SR) - len(x))), (0, 0))) if x.ndim == 2 else np.pad(x, (0, max(0, int(.42 * SR) - len(x)))))
fx = np.zeros((N, 2)); log = []
def put(t0, y, lvl, pan=0., name="", cap=.14):                                    # lvl: loudness against the song at that moment
    i = int(round(t0 * SR)); y = np.asarray(y)[:max(0, N - i)]
    if not len(y): return
    ref = max(lufs(mus[i:i + max(len(y), int(.42 * SR))]), -24); L = lufs(np.stack([y, y], 1)); gn = min(db(ref + lvl - L), cap / (np.abs(y).max() + 1e-9)); a = (pan + 1) * np.pi / 4; y = y.copy(); q = min(len(y) // 3, 200); y[-q:] *= np.linspace(1, 0, q); fx[i:i + len(y), 0] += y * gn * np.cos(a) * 1.414; fx[i:i + len(y), 1] += y * gn * np.sin(a) * 1.414; log.append((round(t0, 3), lvl, name))
def modal(P, d=.6, click=.2, lo=None, hi=9000): n = int(d * SR); k = np.arange(n) / SR; y = sum(a * np.sin(2 * np.pi * f * k + i) * np.exp(-k / q) for i, (f, a, q) in enumerate(P)); return bp(y + click * bp(nz(n), 1500, 7000) * e(n, .002), lo, hi)
def add(n, *L):
    z = np.zeros(int(n * SR))
    for o, a, y in L: i = int(o * SR); y = y[:max(0, len(z) - i)]; z[i:i + len(y)] += a * y
    return z
knock = lambda s=1.: modal([(112 * s, 1, .07), (205 * s, .8, .05), (390 * s, .4, .03), (760 * s, .18, .014), (1500 * s, .08, .006)], .5, .35, 55, 4600)
wood = lambda s=1.: modal([(290 * s, 1, .03), (640 * s, .5, .018), (1130 * s, .25, .01)], .2, .35, 120, 6000)
tick = lambda s=1.: modal([(1450 * s, 1, .010), (2600 * s, .6, .007), (4100 * s, .3, .004)], .08, .3, 500, 9000)
pat = lambda: (lambda n: bp(nz(n), 160, 1500) * e(n, .014))(int(.12 * SR))
cloth = lambda d=.35, lo=500, hi=3200: (lambda n: bp(nz(n), lo, hi) * np.sin(np.pi * np.arange(n) / n) ** 1.5)(int(d * SR))
def boom(f=46, d=.9, n_=.5): n = int(d * SR); return np.sin(2 * np.pi * np.cumsum(f + 62 * e(n, .025)) / SR) * e(n, d * .28) + n_ * bp(nz(n), 80, 700) * e(n, .05)
def slam(): return add(.9, (0, 1, boom(54, .8, .7)), (.012, .7, knock(.8)), (.07, .3, knock(1.2)), (.13, .18, knock(1.5)))
def creak(d=.5, f0=170, f1=260, seed=0): n = int(d * SR); q = np.random.default_rng(seed); u = np.arange(n) / n; f = f0 + (f1 - f0) * u + 26 * np.interp(u, np.linspace(0, 1, 9), q.standard_normal(9)); ph = np.cumsum(f) / SR; s = (np.sign(np.sin(2 * np.pi * ph)) * .5 + .5) * np.exp(-((ph % 1) * 7)); return bp(s - s.mean() + .02 * nz(n), 240, 2600) * np.sin(np.pi * u) ** .7
def whoosh(d=.4, lo=250, hi=2600, pk=.6): n = int(d * SR); u = np.arange(n) / n; return bp(nz(n), lo, hi) * np.where(u < pk, (u / pk) ** 2.2, ((1 - u) / (1 - pk)) ** 1.6)
def wind(d, seed=1, i=.15, o=.3): n = int(d * SR); q = np.random.default_rng(seed); s = np.interp(np.arange(n) / n, np.linspace(0, 1, max(4, int(d * 3))), .5 + .5 * q.random(max(4, int(d * 3)))); return (bp(q.standard_normal(n), 180, 700) + .30 * bp(q.standard_normal(n), 700, 1900)) * s * np.minimum(1, np.minimum(np.arange(n) / (i * SR), (n - np.arange(n)) / (o * SR)))
def fire(d, rate=16, seed=2):                                                      # dry crackles over a low breath
    n = int(d * SR); q = np.random.default_rng(seed); y = .10 * bp(q.standard_normal(n), 90, 420)
    for i, f, a in zip((q.random(int(rate * d)) * (n - 900)).astype(int), q.uniform(900, 4200, int(rate * d)), q.random(int(rate * d)) ** 2.2): m = 800; y[i:i + m] += 1.5 * a * bp(q.standard_normal(m), max(300, f * .6), f * 1.4) * np.exp(-np.arange(m) / (.003 * SR))
    return y
def snowstep(seed=0, d=.24): n = int(d * SR); q = np.random.default_rng(seed); y = np.zeros(n); [y.__setitem__(slice(i, None), y[i:] + a * bp(q.standard_normal(n - i), 500, 3000) * e(n - i, .006)) for i, a in zip((q.random(26) ** 1.4 * .15 * SR).astype(int), q.random(26))]; return y + .5 * bp(q.standard_normal(n), 120, 420) * e(n, .04)
def scrape(d=.3, seed=0): n = int(d * SR); q = np.random.default_rng(seed); u = np.arange(n) / n; return (bp(q.standard_normal(n), 420, 1900) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 34 * u * d * (1 + .4 * u)))) + .6 * bp(q.standard_normal(n), 250, 900)) * np.sin(np.pi * u ** .7) ** 1.2
def peas(m=9, d=.4, seed=0): q = np.random.default_rng(seed); return add(d + .2, *[(d * x ** 1.3, .3 + .7 * q.random(), wood(2.0 + 1.4 * q.random())) for x in q.random(m)])
def flutter(d=.6, rate=11, seed=0): n = int(d * SR); u = np.arange(n) / SR; q = np.random.default_rng(seed); return bp(q.standard_normal(n), 260, 1500) * np.maximum(0, np.sin(2 * np.pi * rate * u)) ** 3 * np.sin(np.pi * u / d)
def drip(f=620, d=.22): n = int(d * SR); k = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + 1.1 * (1 - np.exp(-k / .018)))) / SR; return np.sin(ph) * np.exp(-k / .030) * np.minimum(1, k / .002) + .35 * bp(nz(n), 900, 5000) * e(n, .004)
def slosh(d=.6, seed=0): n = int(d * SR); u = np.arange(n) / n; q = np.random.default_rng(seed); return bp(q.standard_normal(n), 220, 1300) * (np.sin(np.pi * u) ** 1.4) * (.6 + .4 * np.sin(2 * np.pi * 7 * u))
def rumble(d=.6): n = int(d * SR); u = np.arange(n) / n; return bp(nz(n), 45, 240) * u ** 1.3 * np.minimum(1, (1 - u) / .03)
def gate(): return add(1.3, (0, 1, boom(47, 1.1, .8)), (.006, .9, knock(.62)), (.010, .5, wood(.55)), (.115, .30, knock(.75)), (.19, .14, knock(.9)))
clink = lambda s=1.: modal([(3150 * s, 1, .05), (5230 * s, .7, .035), (7400 * s, .4, .02), (2100 * s, .25, .02)], .25, .15, 1500, 12000)
def hoof(seed=0): return add(.2, (0, 1, wood(.55 + .1 * (seed % 3))), (.02, .4, knock(1.5)))
def ware(s=1.): return modal([(1720 * s, 1, .016), (2650 * s, .8, .012), (3900 * s, .6, .009), (5600 * s, .35, .006)], .12, .5, 700, 9000)          # fired clay: hard, short, no ring
def mud(d=.34, seed=0): n = int(d * SR); q = np.random.default_rng(seed); u = np.arange(n) / n; return bp(q.standard_normal(n), 120, 900) * np.sin(np.pi * u) ** 1.2 + .6 * add(d, *[(d * (.15 + .6 * x), .4 + .5 * q.random(), drip(240 + 260 * q.random(), .10)) for x in q.random(3)])[:n]
# he loses control
put(15.30, cloth(.18, 900, 4200), -20, 0, "the scratching stops"); put(bt(35) + .06, add(.4, (0, 1, pat()), (.03, .7, pat())), -16, 0, "hands on the bed frame"); put(bt(36), creak(.42, 120, 170, 4), -20, .1, "the wood takes the weight"); put(bt(37) + .05, cloth(.5, 400, 2600), -18, 0, "the robe falls"); [put(bt(38.5) + .112 * i, cloth(.08, 500, 2600), -21, .1 * (-1) ** i, "legs shake") for i in range(10)]
put(bt(40.5), add(.8, (0, 1, boom(52, .5, .6)), (.004, .9, knock(.66)), (.05, .7, cloth(.35))), -9, 0, "he hits the boards"); put(bt(41), add(.4, (0, 1, knock(.9)), (.02, .7, pat())), -13, .1, "shoulder and arm"); put(bt(41.5), ware(.9), -17, .3, "the bowl tips"); put(bt(42.5), add(.7, (0, 1, ware(1.)), (.012, .8, ware(1.35)), (.05, .5, ware(1.7)), (.11, .4, ware(1.2)), (.19, .25, ware(1.9)), (.30, .15, ware(1.5))), -9, .15, "the bowl breaks"); put(bt(42.5) + .03, slosh(.3, 5), -17, .1, "it spills")
# the fields
put(19.72, wind(6.2, 41, .3, .5), -23, 0, "morning wind"); [put(bt(b), mud(.26, b), -18, (-.15, .15)[b % 2], "steps in the mud") for b in (44, 45, 46, 48)]; put(bt(49) + .1, add(.5, (0, 1, creak(.25, 200, 260, 6)), (.2, .9, peas(9, .35, 3))), -16, .2, "the basket goes"); put(bt(50), add(.8, (0, 1, mud(.5, 61)), (0, .6, boom(48, .4, .5)), (.05, .8, slosh(.6, 11))), -10, 0, "he falls into the mud"); put(bt(53), mud(.4, 62), -13, -.1, "the legs slide away"); put(bt(54), mud(.4, 63), -13, .1, "and again"); [put(bt(b), mud(.34, 70 + b), -15, (-.2, .2)[b % 2], "he drags himself") for b in (55, 56, 57)]
# the physician's room, the tissue
put(26.0, fire(4.4, 9, 21), -24, .5, "charcoal"); [put(bt(58 + i), add(.3, (0, 1, wood(.55)), (.02, .5, scrape(.2, 80 + i))), -22, .5, "the mortar") for i in range(4)]; put(26.35, cloth(.45, 400, 2400), -19, -.1, "he lifts the heavy leg"); put(bt(60), add(.3, (0, 1, pat()), (.01, .6, cloth(.25))), -17, -.1, "and sets it on his knee"); put(bt(62.5), cloth(.16, 700, 3000), -20, 0, "a finger presses"); put(bt(65), slosh(.5, 21), -18, 0, "into the tissue"); [put(bt(b), slosh(.36, 90 + b), -21, (-.3, .3)[b % 2], "fluid") for b in (66, 67)]; put(bt(70.76), add(.4, (0, .8, ware(.8)), (.03, .7, slosh(.3, 8))), -17, -.3, "the cup slips, the tea spills")
# the fingers, the heart: the drums of the song do the work
put(32.3, wind(2.8, 51, .4, .6), -24, 0, "night"); put(bt(73.5), cloth(.2), -20, 0, "he looks down"); put(bt(84), cloth(.35, 400, 2600), -17, 0, "hands on his belly"); put(39.18, whoosh(.34, 140, 1500, .75), -15, 0, "through the ribs"); put(bt(92), cloth(.3, 400, 2800), -16, 0, "hands on his chest"); put(bt(100), add(.4, (0, 1, creak(.3, 130, 180, 8)), (0, .7, cloth(.3))), -18, .2, "he holds on to the bed")
# the lamp
put(46.6, fire(5.2, 6, 31), -24, .4, "the lamp"); put(bt(105), cloth(.4), -20, -.1, "a sleeve"); put(bt(114), add(.5, (0, .7, cloth(.35, 500, 2600)), (.22, .8, pat())), -15, 0, "the hand falls"); put(bt(114.8), flutter(.5, 13, 9), -18, .4, "the flame shivers")
# the book, the body, the grain
put(51.98, cloth(.55, 1200, 6000), -15, -.1, "paper unrolls"); put(bt(118), cloth(.3, 1500, 7000), -19, .2, "paper"); put(53.60, whoosh(.45, 200, 2400, .5), -15, 0, "the ink lifts off"); put(bt(128) + .04, peas(12, .5, 9), -19, 0, "rice"); [put(bt(b), add(.5, (0, 1, knock(.8)), (.01, .7, peas(8, .3, b))), -14, 0, "the pestle falls") for b in (129, 130)]; put(59.05, whoosh(.5, 140, 1400, .7), -17, 0, "down through the leg"); put(59.72, drip(560), -20, -.2, "wet stone")
ov = lambda x: resample_poly(x, 4, 1, axis=0)
y = mus + fx; pk = np.abs(ov(y)).max(); CEIL = db(-1.75)
if pk > CEIL:                                                                        # the few places where an effect meets a peak of the song: the effect gives way, never the song
    h = np.abs(ov(y)).max(1).reshape(-1, 4).max(1); bad = h > CEIL; w = np.ones(N)
    for i in np.flatnonzero(bad): a, z = max(0, i - 400), min(N, i + 400); w[a:z] = np.minimum(w[a:z], .15)
    k = np.ones(400) / 400; y = mus + fx * np.convolve(w, k, "same")[:, None]
op, _ = sf.read(F + "/audio/opening_mix.wav"); k = len(op); w = np.linspace(0, 1, 480)[:, None]; tail = y[k - 480:k].copy(); y[:k] = op; y[k - 480:k] = op[-480:] * (1 - w) + tail * w
sf.write(F + "/audio/film_mix.wav", y, SR, subtype="PCM_24"); rep = ["song %.1f LUFS, film %.1f LUFS, effects alone %.1f LUFS, true peak %.2f dB" % (lufs(mus), lufs(y), lufs(fx), 20 * np.log10(np.abs(ov(y)).max()))] + ["%7.3f  %4d dB  %s" % q for q in sorted(log)]; open(F + "/audio/mix_report.txt", "w").write("\n".join(rep)); print(rep[0], len(log), "effects")
