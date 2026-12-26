"""python3 tools/mix.py : the film's sound = the approved song with its narrator (../music/full/SCROFULA_ROYAL_TOUCH_FULL.wav), untouched, + very quiet effects made here, placed on the pictures (which are placed on the song).
No voices, no bells, nothing that holds a tone: the song must stay as clean as it was approved. -> audio/film_mix.wav, audio/mix_report.txt"""
import os, sys, hashlib, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly
F = os.path.dirname(os.path.abspath(__file__)) + "/.."; SR = 48000; P = F + "/../music/full/SCROFULA_ROYAL_TOUCH_FULL.wav"; assert hashlib.md5(open(P, "rb").read()).hexdigest() == "684d3fd4020c50b64509fe61380ba0e3", "not the approved song"
mus, sr_ = sf.read(P); N = len(mus); B = 60 / 134; bt = lambda n: n * B; kb = lambda b, s=0: bt(10 + 4 * b) + s * B / 4
M = pyln.Meter(SR); db = lambda x: 10 ** (x / 20); r = np.random.default_rng(1660); nz = lambda n: r.standard_normal(n); e = lambda n, d: np.exp(-np.arange(n) / (d * SR))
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
# the candle room
put(.02, fire(1.15, 7, 3), -22, .4, "the wick"); put(.30, cloth(.34), -20, 0, "he turns"); put(3.25, cloth(.28, 700, 3400), -21, .2, "fingers on the skin"); put(4.02, whoosh(.44, 300, 2400, .8), -13, .2, "a draught"); put(4.43, add(.2, (0, 1, pat())), -12, .3, "the flame goes out")
# the crowd, the royal hand
put(1.21, wind(1.0, 5, .04, .2), -19, 0, "cold air over the square"); put(2.24, cloth(.5, 900, 4200), -18, .3, "lace and velvet")
# the drop: torches catch, feet
put(4.4776, whoosh(.55, 140, 1800, .10), -8, 0, "the torches catch", .22); put(4.50, fire(3.4, 14, 9), -19, 0, "fires")
for i in range(7): put(bt(10 + i), pat(), -14, (-.3, .3)[i % 2], "feet")
for s in (12, 14, 15): put(kb(1, s), add(.3, (0, 1, knock(.8)), (.01, .6, pat())), -12, 0, "three stamps")
put(7.86, whoosh(.24, 260, 2600, .75), -14, 0, "a torch passes the lens")
# the bedroom
put(8.10, cloth(.42), -18, -.2, "the waistcoat"); put(9.2, cloth(.3), -20, .2, "sleeves"); put(10.2, cloth(.26, 700, 3600), -20, 0, "the neck cloth")
put(13.60, wood(.8), -17, .3, "tools in the bag"); put(14.05, creak(.5, 150, 230, 2), -21, .3, "the door"); put(14.55, wind(.6, 8, .05, .3), -21, 0, "morning air")
for i in range(3): put(kb(5, 8 + 2 * i) + .02, hoof(i), -18, .5, "a cart horse")
# it grows
for b in range(4): put(kb(6, 4 * b) + .02, scrape(.24, b), -18, .2, "the plane")
for i in range(4): put(kb(7, 4 * i), pat(), -15, (-.2, .2)[i % 2], "his steps")
put(17.38, whoosh(.3, 260, 2200, .6), -17, 0, "a season passes"); put(17.96, whoosh(.3, 260, 2200, .6), -17, 0, "a season passes"); put(kb(8, 9), add(.3, (0, 1, tick(.9)), (.16, .5, tick(1.2)), (.24, .3, tick(1.4))), -11, .2, "the button jumps off"); put(kb(9, 15) - .04, cloth(.22, 400, 3000), -12, 0, "the cloth over the mirror")
# complications
put(22.5, cloth(1.2, 700, 3200), -21, 0, "linen unwinds"); put(24.9, slosh(.5, 3), -20, .3, "water"); put(25.98, wind(1.7, 11, .2, .3), -21, 0, "a grey morning"); put(27.985, add(.4, (0, 1, knock(1.3)), (.224, .9, knock(1.35))), -12, -.3, "nails"); put(28.7, flutter(.85, 13, 4), -15, 0, "the sheet tears loose")
# the journey, the palace
put(29.56, wind(1.8, 14, .05, .4), -20, 0, "night wind")
for i in range(8): put(bt(66 + i / 1.0) if i < 4 else bt(66 + i), pat(), -17, (-.4, .4)[i % 2], "many feet")
for i in range(6): put(31.5 + i * .224, hoof(i), -19, .4, "coach horses")
put(33.02, rumble(.5), -14, 0, "the bolts"); put(33.134, add(1.6, (0, 1, boom(44, 1.2, .5)), (.02, .5, creak(1.2, 90, 130, 5))), -11, 0, "THE DOORS", .2); put(36.7, wind(.6, 21, .05, .3), -21, 0, "through the doors")
# the royal touch
put(kb(19, 8), add(.4, (0, 1, pat()), (.02, .6, cloth(.3))), -14, 0, "one knee"); put(kb(19, 12), add(.4, (0, 1, pat()), (.02, .6, cloth(.3))), -15, 0, "the other"); put(40.42, cloth(.4, 900, 4200), -18, 0, "his hands"); put(42.35, cloth(.4, 900, 4200), -18, .2, "the ribbon"); put(42.7, clink(1.), -14, .2, "the coin"); put(43.88, clink(1.12), -15, -.1, "the coin swings"); put(44.78, clink(.94), -17, .1, "and turns")
# under the skin
put(45.55, whoosh(.5, 120, 900, .5), -13, 0, "through the skin"); put(47.46, slosh(.5, 7), -21, -.2, "vessels"); put(49.26, slosh(.6, 9), -21, .2, "deeper"); put(52.70, whoosh(.6, 300, 2600, .5), -16, 0, "a clean tide")
# the ending
put(54.7, wind(1.6, 31, .3, .4), -21, 0, "above the palace"); put(58.25, fire(1.6, 7, 13), -21, .4, "the wick again"); put(58.42, clink(1.05), -17, 0, "the coin in his hand"); put(59.36, cloth(.3), -20, 0, "a hand to the neck"); put(59.62, add(.4, (0, 1, cloth(.35)), (.03, .35, clink(1.05))), -20, 0, "the coin under the shirt")
ov = lambda x: resample_poly(x, 4, 1, axis=0)
y = mus + fx; pk = np.abs(ov(y)).max(); CEIL = db(-1.75)
if pk > CEIL:                                                                        # the few places where an effect meets a peak of the song: the effect gives way, never the song
    h = np.abs(ov(y)).max(1).reshape(-1, 4).max(1); bad = h > CEIL; w = np.ones(N)
    for i in np.flatnonzero(bad): a, z = max(0, i - 400), min(N, i + 400); w[a:z] = np.minimum(w[a:z], .15)
    k = np.ones(400) / 400; y = mus + fx * np.convolve(w, k, "same")[:, None]
sf.write(F + "/audio/film_mix.wav", y, SR, subtype="PCM_24"); rep = ["song %.1f LUFS, film %.1f LUFS, effects alone %.1f LUFS, true peak %.2f dB" % (lufs(mus), lufs(y), lufs(fx), 20 * np.log10(np.abs(ov(y)).max()))] + ["%7.3f  %4d dB  %s" % q for q in sorted(log)]; open(F + "/audio/mix_report.txt", "w").write("\n".join(rep)); print(rep[0], len(log), "effects")
