"""python3 tools/mix.py : the film's sound = the approved V1 with its narrator (../music/previews/JIAO_QI_V1_FORBIDDEN_DYNASTY.wav), untouched, + a few very quiet physical sounds made here, placed on the pictures.
No voices, nothing that holds a tone, nothing louder than about 15 dB under the song. -> audio/film_mix.wav, audio/mix_report.txt"""
import os, sys, hashlib, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly
F = os.path.dirname(os.path.abspath(__file__)) + "/.."; SR = 48000; P = F + "/../music/previews/JIAO_QI_V1_FORBIDDEN_DYNASTY.wav"; assert hashlib.md5(open(P, "rb").read()).hexdigest() == "f15d81028f3ceaf0674b52deac2ac6c5", "not the approved song"
mus, sr_ = sf.read(P); N = len(mus); B = 60 / 134; bt = lambda n: n * B; kb = lambda b, s=0: bt(12 + 4 * b) + s * B / 4
M = pyln.Meter(SR); db = lambda x: 10 ** (x / 20); r = np.random.default_rng(610); nz = lambda n: r.standard_normal(n); e = lambda n, d: np.exp(-np.arange(n) / (d * SR))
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
# the leg, the face
put(.285, add(.25, (0, 1, pat()), (.01, .5, cloth(.18, 900, 4200))), -15, -.2, "the toes clench"); put(.66, cloth(.3, 700, 3600), -21, 0, "he starts")
# the street
put(1.36, wind(1.2, 5, .05, .3), -22, 0, "night air"); [put(1.62 + .31 * i, pat(), -21, (-.5, .4, -.3, .5, -.4, .3)[i], "feet of the others") for i in range(6)]
put(3.0, add(.3, (0, 1, pat()), (.004, .5, knock(1.2))), -15, 0, "his step"); put(3.16, cloth(.35), -17, .1, "the knee gives way"); put(3.36, wood(.7), -18, .3, "he catches the post")
# the drop
put(5.55, add(.6, (0, 1, knock(.72)), (.006, .7, pat()), (.03, .5, cloth(.3))), -13, 0, "knees on the stone"); put(5.70, add(.4, (0, 1, pat()), (.016, .8, pat()), (.02, .4, cloth(.3))), -13, .1, "his hands"); put(5.98, wood(1.1), -17, .5, "a lantern falls"); put(6.12, add(.6, (0, .7, wood(1.4)), (.16, .5, wood(1.5)), (.30, .35, wood(1.6))), -20, .5, "and rolls"); put(6.30, cloth(.35), -18, 0, "he tries to rise"); put(7.20, cloth(.4, 300, 1800), -18, 0, "wet stone under his fingers"); put(7.62, scrape(.28, 3), -20, -.1, "the leg drags")
# the room
put(8.30, cloth(.3, 700, 3600), -19, .1, "the straps"); put(8.93, cloth(.25), -18, .1, "the sandal comes off"); put(9.14, add(.25, (0, 1, pat()), (.004, .4, wood(.7))), -16, .3, "it is put down"); put(9.52, cloth(.14, 900, 4200), -21, 0, "fingers press"); put(9.93, cloth(.16, 900, 4200), -20, 0, "and again")
[put(10.36 + .224 * i, cloth(.17, 600, 2800), -18 + .5 * i, .1 * (-1) ** i, "he rubs the leg") for i in range(5)]; put(11.78, whoosh(.32, 160, 1500, .92), -14, 0, "toward the skin")
# under the skin, back to him
put(12.09, slosh(.5, 7), -19, 0, "through the skin"); [put(kb(b, s), tick(1.4 + .1 * (s % 5)), -25, .5 * (-1) ** s, "small legs") for b in (3, 4) for s in range(16) if 12.3 < kb(b, s) < 13.85 and s % 2]
[put(13.93 + .149 * i, cloth(.11, 1400, 6000), -17, .15 * (-1) ** i, "he scratches") for i in range(7)]
ov = lambda x: resample_poly(x, 4, 1, axis=0)
y = mus + fx; pk = np.abs(ov(y)).max(); CEIL = db(-1.75)
if pk > CEIL:                                                                        # the few places where an effect meets a peak of the song: the effect gives way, never the song
    h = np.abs(ov(y)).max(1).reshape(-1, 4).max(1); bad = h > CEIL; w = np.ones(N)
    for i in np.flatnonzero(bad): a, z = max(0, i - 400), min(N, i + 400); w[a:z] = np.minimum(w[a:z], .15)
    k = np.ones(400) / 400; y = mus + fx * np.convolve(w, k, "same")[:, None]
sf.write(F + "/audio/film_mix.wav", y, SR, subtype="PCM_24"); rep = ["song %.1f LUFS, film %.1f LUFS, effects alone %.1f LUFS, true peak %.2f dB" % (lufs(mus), lufs(y), lufs(fx), 20 * np.log10(np.abs(ov(y)).max()))] + ["%7.3f  %4d dB  %s" % q for q in sorted(log)]; open(F + "/audio/mix_report.txt", "w").write("\n".join(rep)); print(rep[0], len(log), "effects")
