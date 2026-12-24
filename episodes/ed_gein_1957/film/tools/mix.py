"""python3 tools/mix.py : the film's sound = the supplied track, ducked only under the narrator's one line, + quiet effects made here, on the track's own hits.
The track is changed in two places, both because the picture asks for it: bar 9 is heard through the boards of the sealed room (a low-pass that closes on the last hammer blow and opens again with bar 10), and the band stops dead after the three hits of bar 23 (one 16th after step 12) until bar 24; its reverberation hangs in the silence. Everywhere else it is sample-identical to the decoded MP3 times one fixed gain. -> audio/film_mix.wav, audio/mix_report.txt"""
import os, json, subprocess, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly, fftconvolve
from scipy.ndimage import minimum_filter1d, uniform_filter1d
H = os.path.dirname(os.path.abspath(__file__)); F = H + "/.."; SR = 48000; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", F + "/../music/Clockwork_Dolls_132_original.mp3", "-c:a", "pcm_f32le", "/tmp/_mx.wav"], check=True); mus, _ = sf.read("/tmp/_mx.wav"); os.remove("/tmp/_mx.wav"); N = 60 * SR; mus = mus[:N]; assert len(mus) == N
M = pyln.Meter(SR); db = lambda x: 10 ** (x / 20); T = lambda bar, s: (bar - 1) * 240 / 132 + s * 15 / 132; t = np.arange(N) / SR; r = np.random.default_rng(1957); nz = lambda n: r.standard_normal(n); e = lambda n, d: np.exp(-np.arange(n) / (d * SR))
bp = lambda x, lo=None, hi=None, o=2: sosfilt(butter(o, [lo, hi] if lo and hi else (lo or hi), "band" if lo and hi else "high" if lo else "low", fs=SR, output="sos"), x, axis=0)
lufs = lambda x: M.integrated_loudness(np.pad(x, ((0, max(0, int(.42 * SR) - len(x))), (0, 0))) if x.ndim == 2 else np.pad(x, (0, max(0, int(.42 * SR) - len(x)))))
# ---- the two changes to the song
raw = mus.copy()
def ramp(a, b): return np.clip((t - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((t - a) / (b - a), 0, 1))
wet = ramp(T(8, 14), T(9, 0) + .05) * (1 - ramp(T(9, 12), T(10, 0) - .01))                                          # 0 open .. 1 shut in
L1 = sosfiltfilt(butter(2, 2400, "low", fs=SR, output="sos"), mus, axis=0); L2 = sosfiltfilt(butter(3, 420, "low", fs=SR, output="sos"), mus, axis=0)
w1 = np.clip(wet * 2, 0, 1)[:, None]; w2 = np.clip(wet * 2 - 1, 0, 1)[:, None]; mus = (mus * (1 - w1) + L1 * w1) * (1 - w2) + L2 * w2 * db(2.0)
kk = np.arange(int(1.1 * SR)) / SR; hall = np.stack([bp(nz(len(kk)) * np.exp(-kk / .26), 160, 5200) for _ in (0, 1)], 1); hall /= np.sqrt((hall ** 2).sum(0))
S0, S1 = T(23, 13), T(24, 0); gate = 1 - ramp(S0 - .006, S0 + .012) * (1 - ramp(S1 - .003, S1 - .0005)); a0, a1 = int((S0 - .45) * SR), int(S0 * SR); tl = np.stack([fftconvolve(raw[a0:a1, c], hall[:, c]) for c in (0, 1)], 1) * db(-13.5); tail_ = np.zeros_like(mus); tail_[a0:a0 + len(tl)] = tl[:len(mus) - a0]; tail_ *= (ramp(S0 - .02, S0 + .02) * (1 - ramp(S1 - .06, S1 - .005)))[:, None]; mus = mus * gate[:, None] + tail_
changed = (wet > 0) | (gate < 1) | (np.abs(tail_).max(1) > 0)
# ---- the narrator (tools/narrator.py), close, with a very small dark room behind him
v, _ = sf.read(F + "/audio/narration_dry.wav"); J = json.load(open(F + "/audio/narration.json")); v = np.pad(v, (0, N - len(v)))[:N]; v *= db(-13.2 - lufs(v[int(.45 * SR):int(4.7 * SR)]))
for _ in range(2): need = np.minimum(1, .46 / (np.abs(v) + 1e-9)); v = v * uniform_filter1d(minimum_filter1d(need, 481), 241)
k = np.arange(int(.5 * SR)) / SR; ir = np.stack([bp(nz(len(k)) * np.exp(-k / .085), 200, 3400) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); wet = np.stack([fftconvolve(v, ir[:, c])[:N] for c in (0, 1)], 1) * db(-19); nar = v[:, None] + np.roll(wet, 700, 0)
duck = np.interp(t, [0, .30, .48, J["end"] - .10, J["end"] + .25, 99], [0, 0, 1, 1, 0, 0]); duck = duck * duck * (3 - 2 * duck); g = db(-4.5 * duck)[:, None]
# ---- effects
fx = np.zeros((N, 2)); log = []
def put(t0, y, lvl, pan=0., name="", cap=.20):                                    # lvl: loudness against the song at that moment (never against less than -21 LUFS)
    i = int(round(t0 * SR)); y = np.asarray(y)[:max(0, N - i)]; w = mus[i:i + max(len(y), int(.42 * SR))]; ref = max(lufs(w), -21); L = lufs(np.stack([y, y], 1)); gn = min(db(ref + lvl - L), cap / (np.abs(y).max() + 1e-9)); a = (pan + 1) * np.pi / 4; y = y.copy(); q = min(len(y) // 3, 200); y[-q:] *= np.linspace(1, 0, q); fx[i:i + len(y), 0] += y * gn * np.cos(a) * 1.414; fx[i:i + len(y), 1] += y * gn * np.sin(a) * 1.414; log.append((round(t0, 3), name, lvl))
def modal(P, d=.6, click=.2, lo=None, hi=9000): n = int(d * SR); k = np.arange(n) / SR; y = sum(a * np.sin(2 * np.pi * f * k + i) * np.exp(-k / q) for i, (f, a, q) in enumerate(P)); return bp(y + click * bp(nz(n), 1500, 7000) * e(n, .002), lo, hi)
def add(n, *L): z = np.zeros(int(n * SR)); [z.__setitem__(slice(int(o * SR), int(o * SR) + len(y[:max(0, len(z) - int(o * SR))])), z[int(o * SR):int(o * SR) + len(y)] + a * y[:max(0, len(z) - int(o * SR))]) for o, a, y in L]; return z
knock = lambda s=1.: modal([(112 * s, 1, .07), (205 * s, .8, .05), (390 * s, .4, .03), (760 * s, .18, .014), (1500 * s, .08, .006)], .5, .35, 55, 4600)
wood = lambda s=1.: modal([(290 * s, 1, .03), (640 * s, .5, .018), (1130 * s, .25, .01)], .2, .35, 120, 6000)
glass = lambda s=1.: modal([(1340 * s, 1, .13), (2890 * s, .5, .08), (4560 * s, .25, .05)], .4, .25, 500)
metal = lambda s=1., d=.9: modal([(182 * s, 1, .16), (417 * s, .8, .22), (873 * s, .55, .20), (1490 * s, .4, .14), (2570 * s, .25, .09)], d, .7, 70, 7000)
cloth = lambda d=.35, lo=500, hi=3200: (lambda n: bp(nz(n), lo, hi) * np.sin(np.pi * np.arange(n) / n) ** 1.5)(int(d * SR))
click = lambda f=210: (lambda n: bp(nz(n), 900, 5200) * e(n, .0025) + .6 * np.sin(2 * np.pi * f * np.arange(n) / SR) * e(n, .010))(int(.08 * SR))
def boom(f=46, d=.9, n_=.5): n = int(d * SR); return np.sin(2 * np.pi * np.cumsum(f + 62 * e(n, .025)) / SR) * e(n, d * .28) + n_ * bp(nz(n), 80, 700) * e(n, .05)
def slam(): return add(.9, (0, 1, boom(54, .8, .7)), (.012, .7, knock(.8)), (.07, .3, knock(1.2)), (.12, .16, knock(1.5)))
def creak(d=.5, f0=170, f1=260, seed=0): n = int(d * SR); q = np.random.default_rng(seed); u = np.arange(n) / n; f = f0 + (f1 - f0) * u + 26 * np.interp(u, np.linspace(0, 1, 9), q.standard_normal(9)); ph = np.cumsum(f) / SR; s = (np.sign(np.sin(2 * np.pi * ph)) * .5 + .5) * np.exp(-((ph % 1) * 7)); return bp(s - s.mean() + .02 * nz(n), 240, 3400) * np.sin(np.pi * u) ** .7
def whoosh(d=.4, lo=250, hi=2600, pk=.6): n = int(d * SR); u = np.arange(n) / n; return bp(nz(n), lo, hi) * np.where(u < pk, (u / pk) ** 2.2, ((1 - u) / (1 - pk)) ** 1.6)
def hum(d, f=120, a=(1, .5, .3, .2)): n = int(d * SR); k = np.arange(n) / SR; return sum(q * np.sin(2 * np.pi * f * (i + 1) * k + i) for i, q in enumerate(a)) * (1 + .2 * np.sin(2 * np.pi * 7.3 * k)) * np.minimum(1, np.minimum(k / .05, (d - k) / .08))
def wind(d, seed=1): n = int(d * SR); q = np.random.default_rng(seed); s = np.interp(np.arange(n) / n, np.linspace(0, 1, max(4, int(d * 3))), .5 + .5 * q.random(max(4, int(d * 3)))); return (bp(q.standard_normal(n), 180, 700) + .35 * bp(q.standard_normal(n), 700, 1900)) * s * np.minimum(1, np.minimum(np.arange(n) / (.15 * SR), (n - np.arange(n)) / (.15 * SR)))
def pop(): n = int(.16 * SR); return bp(nz(n), 300, 9000) * e(n, .006) + .8 * np.sin(2 * np.pi * np.cumsum(260 + 500 * e(n, .004)) / SR) * e(n, .02)
def squeak(f=700, d=.14, seed=0): n = int(d * SR); q = np.random.default_rng(seed); u = np.arange(n) / n; ph = np.cumsum(f * (1 + .5 * np.sin(np.pi * u)) * (1 + .03 * np.interp(u, np.linspace(0, 1, 14), q.standard_normal(14)))) / SR; return bp(np.sin(2 * np.pi * ph) + .5 * np.sin(4 * np.pi * ph) + .3 * nz(n), 500, 5200) * np.sin(np.pi * u)
def crunch(seed=0): n = int(.16 * SR); q = np.random.default_rng(seed); y = np.zeros(n); [y.__setitem__(slice(i, None), y[i:] + a * bp(q.standard_normal(n - i), 900, 5200) * e(n - i, .004)) for i, a in zip((q.random(16) * .09 * SR).astype(int), q.random(16))]; return y
# more tools: hammer, crows, paper, engine, typewriter, projector, fire
def hammer(s=1.): return add(.5, (0, 1, modal([(168 * s, 1, .05), (412 * s, .8, .035), (960 * s, .5, .016), (2300 * s, .35, .012), (3900 * s, .22, .02)], .35, .9, 70, 9000)), (.01, .35, boom(70, .2, .3)))
def caw(seed=0): n = int(.26 * SR); q = np.random.default_rng(seed); u = np.arange(n) / n; f = 620 * (1 + .22 * np.sin(np.pi * u)) * (1 + .05 * q.standard_normal()); ph = np.cumsum(f) / SR; s = np.tanh(3 * np.sin(2 * np.pi * ph) * (1 + .6 * bp(q.standard_normal(n), None, 90) * 8)); return bp(s + .4 * q.standard_normal(n), 700, 4200) * np.sin(np.pi * u) ** .6
def wings(d=1.1, seed=0):
    n = int(d * SR); q = np.random.default_rng(seed); y = np.zeros(n)
    for b in range(9):
        k = q.random() * .06
        while k < d - .09: i = int(k * SR); m = int(.075 * SR); y[i:i + m] += bp(q.standard_normal(m), 260, 2400) * np.hanning(m) * (1 - k / d) * (.5 + q.random()); k += .085 + .05 * q.random()
    return y
def key(seed=0): q = 1 + .06 * np.random.default_rng(seed).standard_normal(); return add(.12, (0, 1, modal([(1900 * q, 1, .008), (3300 * q, .7, .006), (640 * q, .7, .012)], .1, .9, 300, 9000)), (.028, .35, click(260)))
def bell(f=2100, d=.8): return modal([(f, 1, d * .4), (f * 2.41, .4, d * .22), (f * 3.9, .2, d * .1)], d, .15, 600, 12000)
def pages(d=.35, seed=0): n = int(d * SR); q = np.random.default_rng(seed); return bp(q.standard_normal(n), 1400, 8000) * np.abs(np.interp(np.arange(n) / n, np.linspace(0, 1, 9), q.standard_normal(9))) * np.sin(np.pi * np.arange(n) / n)
def fire(d, seed=0):
    n = int(d * SR); q = np.random.default_rng(seed); y = bp(q.standard_normal(n), 60, 420) * 1.2 + .25 * bp(q.standard_normal(n), 420, 2600)
    for _ in range(int(d * 34)): i = int(q.random() * (n - 2000)); m = int((.002 + .012 * q.random()) * SR); y[i:i + m] += 2.6 * q.random() ** 2 * bp(q.standard_normal(m + 40), 900, 9000)[:m] * e(m, .003)
    return y * np.minimum(1, np.minimum(np.arange(n) / (.08 * SR), (n - np.arange(n)) / (.12 * SR)))
def shutter(): return add(.6, (0, 1, click(900)), (.004, .9, pop()), (.02, .5, bp(nz(int(.5 * SR)), 3000, 11000) * e(int(.5 * SR), .10)))
def projector(d): n = int(d * SR); y = np.zeros(n); c = click(300)[:int(.03 * SR)]; [y.__setitem__(slice(i, i + len(c)), y[i:i + len(c)] + c[:n - i]) for i in range(0, n - len(c), SR // 24)]; return y + .15 * hum(d, 48)
def crowd(d, seed=0): n = int(d * SR); q = np.random.default_rng(seed); y = np.zeros(n); [y.__iadd__(bp(q.standard_normal(n), f * .8, f * 1.25) * np.interp(np.arange(n) / n, np.linspace(0, 1, 14), q.random(14))) for f in (260, 380, 520, 700, 940, 1300)]; return y * np.sin(np.pi * np.arange(n) / n) ** .5
def men_laugh(d=1.5, seed=0):
    n = int(d * SR); q = np.random.default_rng(seed); y = np.zeros(n)
    for v in range(4):
        f0 = [104, 128, 92, 148][v]; k = .03 * v
        while k < d - .2:
            m = int(.15 * SR); u = np.arange(m) / m; ph = np.cumsum(f0 * (1.25 - .3 * u) * (1 + .02 * q.standard_normal())) / SR; g_ = (2 * (ph % 1) - 1) * np.exp(-u * 3.2) * np.sin(np.pi * np.minimum(1, u * 4)) ; w = sum(bp(g_, a * .85, a * 1.15) * b for a, b in ((690, 1), (1120, .7), (2500, .25))) + .10 * bp(q.standard_normal(m), 900, 4000) * np.exp(-u * 4); i = int(k * SR); y[i:i + m] += w[:n - i] * (.7 + .5 * q.random()); k += .185 + .03 * q.random() + .01 * v
    return y * np.interp(np.arange(n) / n, [0, .05, .6, 1], [.6, 1, .9, .3])
def car(d, f=38): return hum(d, f, (1, .8, .6, .4, .25))
# 1 the window
put(.02, wind(5.2, 3), -15, 0, "night wind on the glass"); put(1.36, creak(.34, 160, 220, 4), -15, -.2, "the wire of the lamp"); put(2.27, whoosh(.5, 200, 1400, .15), -10, 0, "the flame leaps: the first shadow", .16); put(2.73, whoosh(.45, 120, 900, .15), -11, .1, "the second"); put(3.18, wings(.4, 5), -14, .3, "the third"); put(4.55, whoosh(.22, 500, 5200, .35), -4, 0, "he blows out the lamp"); put(4.985, add(.4, (0, 1, glass(.36)), (.0, .9, knock(.9))), +2, .25, "a hand on the glass", .30); put(5.02, squeak(330, .36, 9), -9, .25, "skin on glass"); put(5.22, whoosh(.235, 160, 1600, .98), -6, 0, "breath before the drop")
# 2 the farm
put(T(4, 0) - .004, boom(44, 1.1, .5), -7, 0, "the drop", .30); put(T(4, 0), wings(1.3, 2), -8, 0, "crows go up"); [put(T(4, s) + .03, caw(s), -13, p, "a crow") for s, p in ((1, -.5), (5, .4), (9, .1))]
# 3 the town
put(T(5, 4), bell(1650, .5), -15, -.4, "a shop door"); put(T(5, 8), car(.9, 44), -15, .4, "a car goes by"); put(T(6, 4), add(.4, (0, 1, glass(1.3)), (.06, .5, glass(1.5))), -14, .2, "forks and plates"); put(T(6, 12), glass(1.1), -13, 0, "he still laughs"); put(T(7, 6), add(.4, (0, 1, knock(1.1)), (.05, .6, click(400))), -9, -.2, "the door falls to")
for i, s in enumerate((8, 10, 12)): put(T(7, s), pages(.22, i), -12, (-.3, .3, 0)[i], "a page")
# 4 the boards
for i, s in enumerate((0, 4, 8, 12)): put(T(8, s) - .004, hammer(1. - .05 * i), -1.5, (-.15, .15, -.1, 0)[i], "the hammer", .34)
put(T(9, 0), creak(.8, 70, 95, 21), -4, .2, "the rocking chair"); put(T(9, 7), creak(.5, 90, 62, 22), -5, .2, "it stops"); put(T(9, 11.6), creak(.3, 180, 250, 23), -5, -.1, "somebody behind the boards")
put(T(10, 0), pages(.4, 7), -11, 0, "the newspaper"); [put(T(10, s) - .02, cloth(.12, 1800, 7000), -10, .1, "his fingernail") for s in (4, 8)]; put(T(10, 12), wood(1.7), -7, 0, "it stops at a name")
# 5 the graves
put(T(11, 0), car(.82, 41) * np.linspace(.6, 1, int(.82 * SR)), -12, 0, "his car"); put(T(11, 7), click(150), -8, 0, "lights out"); put(T(11, 8), add(.8, (0, 1, metal(.62, .8)), (.02, .5, creak(.4, 210, 300, 31))), -4, -.3, "the gate", .30); put(T(11, 10), add(.4, (0, 1, metal(1.7, .3)), (0, .6, wood(.8))), -5, .2, "the lantern", .30); put(T(11, 12), add(.4, (0, 1, crunch(3)), (0, .9, metal(1.25, .3)), (.0, .8, boom(66, .25, .5))), -2, 0, "the spade", .34)
for i, s in enumerate((0, 4, 8, 12)): put(T(12, s) - .01, add(.35, (0, 1, crunch(10 + i)), (0, .5, metal(1.3, .25)), (.16, .5, cloth(.18, 300, 2200))), -5, .15, "digging")
put(T(12, 0), wind(1.8, 9), -14, 0, "wind over the field")
for i, s in enumerate((2, 4, 6, 8, 10, 12, 13, 14, 15)): put(T(13, s), add(.28, (0, 1, glass(1.0 - .045 * i)), (.03, .5, crunch(40 + i))), -9, (-1) ** i * .35, "a jar falls")
put(T(14, 0), wind(1.0, 12), -14, 0, "morning"); [put(T(14, s), boom(84, .16, .4), -11, 0, "she pats the stone") for s in (6, 8)]; put(T(14, 8.5), whoosh(.62, 60, 420, .7), -6, 0, "down through the earth"); put(T(14, 12), boom(48, .8, .5), -6, 0, "the lid", .30)
# 6 the tavern
put(T(15, 0), crowd(1.8, 3), -15, 0, "low voices"); [put(T(15, s), add(.25, (0, 1, creak(.2, 130 + 30 * i, 170 + 30 * i, 50 + i)), (0, .5, wood(1. + .2 * i))), -8, (-.4, .4, 0)[i], "a stool turns") for i, s in enumerate((8, 10, 12))]; put(T(16, 4), glass(1.6), -14, -.2, "a cup"); put(T(17, 0) - .003, add(.3, (0, 1, knock(.8)), (.01, .6, glass(.9))), -4, 0, "a hand on the bar", .30); put(T(17, 0) + .02, men_laugh(1.62, 2), -5, 0, "they laugh")
# 7 the shop
put(T(18, 0), bell(1980, .9), -9, -.4, "the bell over the shop door"); put(T(18, 4), cloth(.6, 2400, 8000), -13, .1, "her pencil"); put(T(18, 12) - .03, pages(.16, 11), -5, .1, "she tears off the slip"); put(T(19, 0), bell(1980, 1.6), -9, -.4, "the bell still moves"); put(T(19, 0), hum(1.75, 120), -17, .1, "the bulb"); put(T(19, 3), wood(2.4), -12, .2, "her pencil rolls"); [put(T(19, s), boom(52 - 4 * i, .4, .4), -7, 0, "nearer") for i, s in enumerate((8, 10, 12))]; put(T(19, 13.5), creak(.24, 320, 400, 60), -5, .1, "the bulb on its cord"); put(T(20, 0), pages(.3, 14), -9, 0, "the receipt"); put(T(20, 12), cloth(.5, 250, 1500), -10, 0, "he breathes in")
# 8 the search
put(T(21, 0), car(1.0, 36), -11, 0, "two cars"); put(T(21, 6), add(.35, (0, 1, knock(1.)), (.12, .7, knock(1.1))), -10, .3, "car doors"); [put(T(21, s), crunch(70 + s), -12, .2 * (-1) ** s, "steps in the snow") for s in (3, 5, 7, 9, 11)]; put(T(21, 8), creak(.6, 90, 180, 71), -6, .1, "the shed door"); [put(T(22, s), click(320 + 30 * s), -10, (-1) ** s * .3, "the beam jumps") for s in (0, 4, 8, 12)]; put(T(22, 2), creak(.4, 80, 110, 74), -10, -.3, "the floor"); put(T(22, 10), wood(2.6), -11, .4, "something small falls over")
put(T(23, 0), cloth(.7, 240, 1400), -11, 0, "he breathes"); [put(T(23, s), boom(50, .5, .3), -6, 0, "a heart") for s in (8, 10, 12)]; put(T(23, 13) + .06, add(.5, (0, 1, metal(1.5, .3)), (0, .8, wood(.7)), (.16, .5, wood(.9)), (.24, .25, metal(1.7, .2))), +1, .2, "the flashlight falls", .30); put(T(23, 14), cloth(.24, 500, 3600), -2, 0, "one breath in the silence")
for i, s in enumerate((0, 6, 12)): put(T(24, s) - .004, shutter(), -4, (-.3, .2, 0)[i], "a flashbulb", .30)
put(T(25, 0), add(1.0, (0, 1, creak(.9, 60, 120, 80)), (0, .6, metal(.7, .4))), -5, 0, "a crowbar, the lid"); put(T(25, 4), wind(1.3, 17), -13, 0, "frost and wind"); put(T(25, 8), boom(40, .8, .3), -8, 0, "nothing in it")
# 9 the public
[put(T(26, s) - .004, shutter(), -6, p, "a flashbulb", .28) for s, p in ((0, -.3), (4, .3), (8, 0))]; put(T(27, 0), crowd(1.0, 8), -12, 0, "the crowd"); [put(T(27, s) - .004, shutter(), -4, p, "a flashbulb", .30) for s, p in ((8, -.3), (10, .3), (12, 0))]
put(T(28, 0) - .003, add(1.85, (0, 1, fire(1.84, 5)), (0, .8, boom(42, 1., .6))), -6, 0, "the house burns", .32); put(T(28, 4), add(.5, (0, 1, glass(.6)), (.05, .8, glass(.75)), (.09, .6, glass(1.1))), -6, -.2, "a window bursts"); put(T(28, 8), slam(), -7, .2, "the porch"); put(T(28, 12), add(.8, (0, 1, slam()), (.05, .8, fire(.7, 9))), -4, 0, "the roof", .32)
# 10 the films
for i, s in enumerate((0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11)): put(T(29, s) - .006, key(i), -9, (-1) ** i * .2, "a typewriter")
put(T(29, 4), add(.7, (0, 1, bell(2350, .6)), (.05, .5, cloth(.25, 900, 5000))), -9, .3, "its bell and carriage"); put(T(29, 8), add(.9, (0, 1, boom(38, .9, .8)), (0, .5, wind(.9, 24))), -7, 0, "the house on the hill"); put(T(30, 4), creak(.55, 95, 170, 90), -7, 0, "the door"); put(T(30, 8), add(.85, (0, 1, hum(.8, 55, (1, .9, .8, .7, .6, .5)) * (1 + .7 * np.sign(np.sin(2 * np.pi * 27 * np.arange(int(.8 * SR)) / SR)))), (0, .3, bp(nz(int(.8 * SR)), 300, 2400))), -13, 0, "an engine, far away"); [put(T(31, s) - .02, wings(.30, 60 + s), -8, p, "a moth") for s, p in ((8, -.3), (10, .3), (12, 0))]; put(T(32, 0), projector(1.8), -14, 0, "the projector"); put(T(32, 4), crowd(.7, 21), -9, 0, "the audience jumps"); put(T(33, 0) - .003, add(1.2, (0, 1, boom(40, 1., .6)), (.02, .6, bp(nz(int(.9 * SR)), 1200, 9000) * e(int(.9 * SR), .22))), -6, 0, "the film burns", .32); put(T(33, 2), wind(1.45, 33), -9, 0, "the same night")
fx *= 1.0; x = mus * g + nar + fx; G = db(-14.0 - M.integrated_loudness(x)); x = x * G; up = resample_poly(x, 4, 1, axis=0); pk = np.abs(up).max(1); hot = pk.reshape(-1, 4).max(1)
lim = np.minimum(1, db(-1.5) / np.maximum(hot, 1e-9)); lim = uniform_filter1d(minimum_filter1d(lim, 385), 193); redu = 20 * np.log10(lim.min()); x = x * lim[:, None]; tp = 20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max()); assert tp <= -1.3, tp
out = np.ones(N, bool); out[:int((J["end"] + .8) * SR)] = False; out &= np.abs(fx).max(1) == 0; out &= (lim > .99999) & ~changed; same = np.abs(x[out] - raw[out] * G).max(); sf.write(F + "/audio/film_mix.wav", x, SR, subtype="PCM_24")
sp = (t > .50) & (t < 4.60); v2 = bp(nar[sp].mean(1), 300, 4000); m2 = bp((mus * g)[sp].mean(1), 300, 4000)
rep = [f"{N} samples = {N / SR:.3f} s, {M.integrated_loudness(x):.2f} LUFS, true peak {tp:.2f} dBTP, song gain {20 * np.log10(G):+.2f} dB, deepest safety limiting {redu:.2f} dB on {(lim < .99).mean() * 100:.2f} % of the time", f"song untouched where nothing is laid over it ({out.mean() * 100:.0f} % of the film): max deviation {same:.2e}", f"narration {J['start']:.2f}-{J['end']:.2f} s, song ducked 4.5 dB there; voice over song 300-4000 Hz: {20 * np.log10(v2.std() / m2.std()):.1f} dB"] + [f"  {a:7.3f}  {b}  {l:+.1f} LU" for a, b, l in sorted(log)]
open(F + "/audio/mix_report.txt", "w").write("\n".join(rep) + "\n"); print("\n".join(rep[:3]))
