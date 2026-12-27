"""python3 tools/mix.py : the sound of the film = the finished song (60 s), untouched, sample for sample, + very quiet stage sounds made here and placed on the pictures (tools/cues in this file).
The song leads: no effect holds a tone, none is louder than about 13 dB under the music at its moment; where a peak would pass the ceiling the EFFECT steps back, never the music. -> audio/film_mix.wav, audio/mix_report.txt"""
import os, sys, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly
from scipy.ndimage import minimum_filter1d, uniform_filter1d
F = os.path.dirname(os.path.abspath(__file__)) + "/.."; SR = 48000; P = F + "/../LAFAYETTE_V2A_ORIGINAL_GROOVE_EXTENDED.wav"
full, sr_ = sf.read(P); ap, _ = sf.read(F + "/../music/approved/LAFAYETTE_V2_MAGICIANS_DANCE.wav"); N = 60 * SR; mus = full[:N]; assert len(full) == N; assert np.abs(mus[: 15 * SR - 1000] - ap[: 15 * SR - 1000]).max() < 1e-6, "the opening of the song is not the approved one"; B = 60 / 132; bt = lambda n: n * B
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
sys.path.insert(0, F + "/../music/previews/source")
def tap(s=1.): return modal([(520 * s, 1, .018), (1180 * s, .7, .012), (2300 * s, .35, .007), (210 * s, .5, .03)], .16, .4, 150, 8000)             # the gold tip of the cane on the boards
def velvet(d, lo=140, hi=1500, seed=0): n = int(d * SR); q = np.random.default_rng(seed); u = np.arange(n) / n; return bp(q.standard_normal(n), lo, hi) * np.sin(np.pi * u ** .6) ** 1.3 * (.75 + .25 * np.sin(2 * np.pi * 5 * u + seed))
def puff(d=.8): n = int(d * SR); u = np.arange(n) / SR; return bp(nz(n), 90, 1800) * np.minimum(1, u / .012) * np.exp(-u / .20) + .5 * boom(58, d, .3)[:n]
def cards(n=16, d=.5, seed=0): q = np.random.default_rng(seed); return add(d + .1, *[(d * i / n, .5 + .5 * q.random(), bp(nz(900), 1200, 6500) * e(900, .004)) for i in range(n)])
def hands(d, peak, seed=1):                                                       # real claps (CC0), one by one, thinned out
    from laf import applause
    return applause(d, peak, 230, seed).mean(1)
CUES = []
c = lambda t, y, lvl, pan=0., name="": CUES.append((t, y, lvl, pan, name))
# the magician, the fire
c(0.0, fire(1.45, 20, 5), -15, .45, "the curtain burns"); c(.10, cloth(.5, 500, 2600), -19, -.2, "the hat comes down")
c(bt(3) - .14, whoosh(.40, 160, 1800, .5), -14, .1, "into the fire"); c(bt(3), fire(1.40, 34, 9), -13, 0, "the theatre burns"); c(bt(4) + .10, add(.6, (0, 1, knock(.7)), (.03, .7, wood(.7)), (.12, .4, knock(1.2))), -14, .35, "a piece of the valance falls"); c(bt(5) + .06, add(.5, (0, 1, knock(.9)), (.05, .6, wood(1.0))), -17, -.4, "another")
# the two bodies: almost nothing
c(bt(6), add(.4, (0, 1, tick(.5)), (.002, .5, knock(1.4))), -15, -.2, "the first light"); c(bt(7), cloth(.28, 300, 2000), -18, -.2, "a hand slips out"); c(bt(8), add(.4, (0, 1, tick(.5)), (.002, .5, knock(1.4))), -14, .2, "the second light"); c(bt(8) + .02, cloth(.26, 300, 2000), -18, .2, "the other hand")
# the show
c(bt(9) - .02, velvet(.75, 120, 1700, 3), -12, 0, "the curtain bursts open"); c(bt(9) + .30, hands(2.7, 1.7, 1), -17, 0, "applause")
c(bt(10), tap(1.), -16, .1, "the cane"); c(bt(11), whoosh(.42, 500, 3600, .6), -19, 0, "it spins"); c(bt(12), tap(1.05), -16, .1, "the cane"); c(bt(13) - .05, cloth(.4, 350, 2400), -19, 0, "he bows")
# the trick
c(bt(15), whoosh(.45, 380, 2800, .35), -17, 0, "the hat flies"); c(bt(16) - .05, velvet(.42, 200, 2200, 8), -14, 0, "the cape"); c(bt(17), puff(.9), -11, 0, "smoke"); c(bt(17) + .34, add(.5, (0, 1, cloth(.4, 180, 1300)), (.10, .5, pat())), -16, 0, "the empty cape falls"); c(7.93, add(.3, (0, 1, pat()), (.09, .5, pat())), -16, -.3, "the hat lands"); c(bt(19), puff(.45), -17, 0, "he is behind them"); c(bt(19) + .16, cloth(.5, 400, 2600), -20, .1, "they turn round")
# the dance: heels and cane on the beat
for k, (q, y, l, p) in enumerate(((21, tap(.8), -15, -.1), (21.5, wood(1.3), -19, .1), (22, tap(1.05), -13, .1), (22.5, wood(1.15), -19, -.1), (23, tap(.9), -16, 0))): c(bt(q), y, l, p, "heel" if k % 2 else "cane")
c(bt(23) + .10, cards(22, .55, 4), -14, .1, "cards"); c(bt(24) - .05, whoosh(.45, 300, 2600, .5), -18, 0, "cape"); c(bt(25), hands(.62, .5, 1), -19, 0, "applause")
# the clue
c(bt(28), cloth(.16, 700, 3200), -19, -.2, "finger on the brim"); c(bt(31), velvet(.5, 120, 1300, 12), -15, .2, "the curtain behind the stage"); c(bt(32) + .18, velvet(.32, 120, 1500, 13), -14, .1, "it swings back")
# ---------------------------------------------------------------- after 15 s: the pictures of V2 (PLAN_V2.md)
c(14.74, velvet(.62, 120, 1500, 21), -13, 0, "the cape over the lens")
def bars(s=1.): return modal([(410 * s, 1, .10), (690 * s, .8, .08), (1130 * s, .5, .05), (1870 * s, .25, .03)], .45, .25, 160, 6000)
def low(d=.9, seed=0): n = int(d * SR); q = np.random.default_rng(seed); u = np.arange(n) / n; return bp(q.standard_normal(n), 45, 190) * np.sin(np.pi * u ** .5) ** 1.4 * (.7 + .3 * np.sin(2 * np.pi * 23 * u * d))     # the weight of a big animal, no voice
def zap(d=.10, seed=0): n = int(d * SR); q = np.random.default_rng(seed); y = np.zeros(n); [y.__setitem__(slice(i, min(n, i + 260)), y[i:i + 260] + a_ * bp(q.standard_normal(260), 1800, 8000) * e(260, .0012)[:min(n, i + 260) - i]) for i, a_ in zip((q.random(9) * (n - 300)).astype(int), q.random(9))]; return y
def rip(d=.3, seed=0): n = int(d * SR); q = np.random.default_rng(seed); return bp(q.standard_normal(n), 700, 4200) * (.35 + .65 * np.sign(np.sin(2 * np.pi * 61 * np.arange(n) / SR + 3 * q.random()))) * np.sin(np.pi * np.arange(n) / n) ** .7
# the Lion's Bride
[c(bt(b), tap(.95), -18, .1, "his step") for b in (34, 35)]; c(15.95, low(.7, 31), -17, 0, "the lion gets up"); [c(bt(b), low(.35, 32 + int(2 * b)), -18, p, "a paw") for b, p in ((36, -.1), (36.5, .1))]; c(17.10, low(.62, 34), -13, 0, "breath of the lion"); c(bt(40), tap(.8), -17, -.2, "she steps back"); c(bt(40.5), bars(.8), -14, .1, "a paw on the bar"); c(bt(41) - .04, velvet(.85, 130, 1900, 35), -12, 0, "the red silk"); c(bt(43) + .1, hands(1.0, .4, 5), -18, 0, "the house is amazed")
# the first spark
c(bt(45.25), zap(.06, 1), -20, .3, "the lamp flickers"); c(bt(46), zap(.14, 2), -15, .3, "the spark"); c(bt(46.4), zap(.05, 3), -20, .3, "again"); c(bt(48), add(.3, (0, 1, tick(.8)), (.01, .6, cloth(.2, 900, 4000))), -18, 0, "the ember lands"); c(bt(49), add(1., (0, 1, whoosh(.3, 200, 1800, .3)), (.1, .8, fire(.85, 18, 40))), -14, .2, "the first flame"); c(bt(49.5), hands(.7, .3, 6), -20, -.2, "they applaud"); c(bt(53) - .06, whoosh(.55, 120, 1500, .35), -12, 0, "it takes the drapes")
# the fire
c(24.545, fire(2.0, 38, 41), -14, 0, "the scenery burns"); [c(q, rip(.26, 42 + k), -16, p, "a curtain tears off") for k, (q, p) in enumerate(((24.77, -.4), (25.0, .4), (25.23, -.2)))]; c(25.455, creak(.40, 90, 150, 43), -14, .2, "wood cracks above"); c(bt(57), add(1.2, (0, 1, slam()), (.05, .7, fire(1., 40, 44)), (.16, .4, knock(.7)), (.30, .25, knock(.9))), -8, .1, "the scenery crashes down")
[c(26.60 + d, wood(1.1 + .1 * k), -17, p, "a seat flaps") for k, (d, p) in enumerate(((.03, -.5), (.15, .3), (.27, -.1), (.42, .5)))]; c(bt(60), whoosh(.4, 130, 1300, .4), -14, .4, "burning cloth falls"); [c(27.52 + .11 * k, snowstep(50 + k, .16), -18, (-1) ** k * .4, "running feet") for k in range(6)]; c(bt(61), add(.4, (0, 1, knock(.9)), (.05, .6, wood(.8))), -13, 0, "a chair tips over"); c(27.735, pat(), -18, .3, "a hat is kicked"); c(bt(61.5), add(.5, (0, .5, pat()), (.02, .6, clink(1.1)), (.09, .4, clink(1.4)), (.15, .3, clink(1.25))), -16, 0, "a handbag spills"); c(28.18, fire(.95, 26, 45), -17, .4, "fire"); c(bt(63), cloth(.25, 400, 2400), -18, -.2, "their hands part")
# backstage
for k, b in enumerate((64.5, 65, 65.5)): c(bt(b), add(.3, (0, 1, wood(.7)), (.012, .8, bars(1.5)), (.05, .5, knock(1.1))), -13 + (k % 2), .1, "the door handle")
c(bt(67), add(.5, (0, 1, knock(.62)), (.02, .5, bars(1.3))), -10, -.1, "his shoulder"); c(bt(68.5), add(.5, (0, 1, knock(.58)), (.02, .6, bars(1.3)), (.10, .4, peas(6, .2, 9))), -10, -.1, "both together"); [c(bt(b), knock(.85 + .05 * k), -12, p, "a fist") for k, (b, p) in enumerate(((69, -.1), (69.5, .1), (70, -.1), (70.5, .1)))]; c(bt(69), fire(4.2, 18, 47), -20, .4, "the corridor burns"); c(bt(73), add(1., (0, 1, slam()), (.04, .6, fire(.9, 36, 48))), -9, 0, "a beam falls behind him"); c(33.25, whoosh(1.0, 90, 900, .4), -15, 0, "the smoke rolls")
# morning
c(34.05, wind(4.6, 71, .4, .8), -21, 0, "cold wind"); [c(bt(b), add(.3, (0, 1, snowstep(int(70 + 2 * b), .24)), (.05, .5, wood(.8))), -18, p, "steps in the ruin") for b, p in ((76, -.3), (76.6, .3))]; c(bt(77), drip(420, .3), -17, .1, "rubble falls into a puddle"); c(bt(78), creak(.32, 95, 130, 49), -16, .1, "the beam does not move"); c(bt(79), creak(.42, 105, 180, 50), -14, .1, "it rises"); c(bt(80), add(.9, (0, 1, slam()), (.09, .5, peas(12, .45, 85))), -10, .2, "it falls aside"); c(36.75, add(.6, *[(d, a_, pat()) for d, a_ in ((0, .5), (.12, .6), (.22, .7), (.31, .6), (.38, .5))]), -18, .1, "the hat rolls"); c(bt(82), add(.3, (0, 1, pat()), (.05, .4, pat())), -16, 0, "against the boot"); c(38.0, cloth(.3, 300, 1800), -19, 0, "a helmet comes off"); c(38.5, cloth(.3, 300, 1800), -20, .3, "another")
# the room
c(bt(87), tap(.75), -18, -.1, "she steps back"); c(bt(88), cloth(.22, 500, 2600), -19, -.1, "her hand"); c(40.35, cloth(.3, 350, 2000), -20, .1, "the hat comes off"); c(41.25, clink(.95), -18, .1, "the watch opens"); c(41.72, add(.2, (0, 1, clink(.7)), (0, .6, wood(1.5))), -18, .1, "it is laid down"); c(41.98, cloth(.2, 1500, 6000), -20, .1, "paper")
# the lawyer
c(42.36, scrape(.12, 81), -21, .1, "the pen"); c(bt(95), drip(760, .22), -13, .05, "the drop of ink"); c(43.95, creak(.25, 180, 240, 82), -17, .1, "the chair"); c(bt(97), knock(1.2), -18, .1, "the chair"); c(45.10, cloth(.7, 300, 2200), -16, 0, "the sheet")
c(45.909, clink(1.5), -17, .1, "the first ring"); c(46.275, clink(1.7), -17, .1, "the second ring"); c(46.591, add(.8, (0, 1, boom(50, .7, .3)), (0, .4, cloth(.3, 200, 1400))), -13, 0, "none"); c(48.70, cloth(.35, 250, 1600), -18, 0, "he turns"); c(48.98, tap(.8), -16, .1, "his step")
# the second discovery
c(bt(108), add(.4, (0, 1, creak(.22, 120, 260, 92)), (.0, .8, bars(.7))), -12, .2, "a sheet of iron is torn loose"); c(49.318, add(1.0, (0, 1, slam()), (.0, .9, bars(.55)), (.11, .5, bars(.7)), (.12, .4, peas(10, .4, 86))), -10, .2, "it falls"); c(49.545, add(.2, (0, 1, tick(.6)), (0, .6, bars(1.1))), -17, .4, "a pike"); c(50.0, snowstep(90, .18), -16, 0, "he stops"); c(bt(111), add(.4, (0, 1, knock(1.3)), (.03, .7, snowstep(91, .24))), -15, 0, "his knee"); [c(q, cloth(.26, 600, 4200), -18, 0, "ash is brushed away") for q in (50.87, 51.18)]; c(51.59, peas(8, .25, 93), -20, 0, "ash breaks off"); c(51.05, clink(1.6), -20, .1, "the first stone"); c(bt(113), clink(1.8), -18, .1, "the second stone")
# the dressing room, the last bow
c(53.20, cloth(.24, 800, 3600), -19, 0, "the collar"); c(bt(119.5), pat(), -20, 0, "a hand"); c(bt(122), velvet(.4, 140, 1500, 86), -18, .2, "the edge of the curtain"); c(56.45, velvet(.45, 120, 1300, 89), -16, .1, "he lets it fall"); c(56.95, hands(1.7, .6, 7), -18, 0, "applause"); c(58.36, velvet(.42, 130, 1800, 90), -13, 0, "the last cape"); c(bt(129), add(.4, (0, 1, cloth(.35, 180, 1300)), (.02, .5, pat())), -13, .2, "it falls on nothing"); c(59.15, velvet(.75, 110, 1500, 87), -14, 0, "the curtains close"); c(59.62, fire(.38, 26, 88), -15, .4, "the fire is there again")
for q in CUES: put(*q)
up = lambda x: resample_poly(x, 4, 1, axis=0); C = db(-1.95); lim = np.ones(N); m4, f4 = np.abs(up(mus)).max(1).reshape(-1, 4).max(1), np.abs(up(fx)).max(1).reshape(-1, 4).max(1); lim = np.clip((C - m4) / (f4 + 1e-9), 0, 1); lim = uniform_filter1d(minimum_filter1d(lim, 481), 241); fx *= lim[:, None]; y = mus + fx
os.makedirs(F + "/audio", exist_ok=True); sf.write(F + "/audio/film_mix.wav", y, SR, subtype="PCM_24"); sf.write(F + "/audio/fx_only.wav", fx, SR, subtype="PCM_24"); L_ = M.integrated_loudness
rep = ["%-7s %4s  %s" % (a, b, n) for a, b, n in sorted(log)] + ["", "song %.2f LUFS, with effects %.2f LUFS, effects alone %.1f LUFS, true peak %.2f dBFS" % (L_(mus), L_(y), L_(fx), 20 * np.log10(np.abs(up(y)).max()))]
open(F + "/audio/mix_report.txt", "w").write("\n".join(rep) + "\n"); print("\n".join(rep[-1:]))
