"""python3 tools/mix.py [seconds=15] : the film's sound = the approved song from sample 0, ducked only under the narrator's one line, + quiet effects made here, placed on the pictures (which are placed on the song).
Outside the duck and the effects the track is sample-identical to that WAV times one fixed gain (GAIN), which stays the same for the full film. No fade, no closing sound at the cut. -> audio/film_mix.wav, audio/mix_report.txt"""
import os, sys, json, hashlib, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
from scipy.ndimage import minimum_filter1d, uniform_filter1d
F = os.path.dirname(os.path.abspath(__file__)) + "/.."; SR = 48000; P = F + "/../music/LEPROSY_V1_THE_CURSED_DANCE.wav"; assert hashlib.md5(open(P, "rb").read()).hexdigest() == "5490557f08ac105288986bf46480b046", "not the approved song"
full, sr_ = sf.read(P); LEN = float(sys.argv[1]) if len(sys.argv) > 1 else 15.0; N = int(round(LEN * SR)); mus = full[:N]; GAIN = 0.0; B = 60 / 134; bt = lambda n: n * B
M = pyln.Meter(SR); db = lambda x: 10 ** (x / 20); t = np.arange(N) / SR; r = np.random.default_rng(1350); nz = lambda n: r.standard_normal(n); e = lambda n, d: np.exp(-np.arange(n) / (d * SR))
bp = lambda x, lo=None, hi=None, o=2: sosfilt(butter(o, [lo, hi] if lo and hi else (lo or hi), "band" if lo and hi else "high" if lo else "low", fs=SR, output="sos"), x, axis=0)
lufs = lambda x: M.integrated_loudness(np.pad(x, ((0, max(0, int(.42 * SR) - len(x))), (0, 0))) if x.ndim == 2 else np.pad(x, (0, max(0, int(.42 * SR) - len(x)))))
# ---- the narrator, close, with a little of the room behind him
v, _ = sf.read(F + "/audio/narration_dry.wav"); J = json.load(open(F + "/audio/narration.json")); v = np.pad(v, (0, max(0, N - len(v))))[:N]; v *= db(-13.0 - lufs(v[int(.02 * SR):int(4.4 * SR)]))
for _ in range(2): need = np.minimum(1, .60 / (np.abs(v) + 1e-9)); v = v * uniform_filter1d(minimum_filter1d(need, 481), 241)
k = np.arange(int(.4 * SR)) / SR; ir = np.stack([bp(nz(len(k)) * np.exp(-k / .06), 200, 3400) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); wet = np.stack([fftconvolve(v, ir[:, c])[:N] for c in (0, 1)], 1) * db(-21); nar = v[:, None] + np.roll(wet, 600, 0)
duck = np.interp(t, [0, J["end"] - .02, J["end"] + .26, 99], [1, 1, 0, 0]); duck = duck * duck * (3 - 2 * duck); g = db(-5.5 * duck)[:, None]
# ---- effects
fx = np.zeros((N, 2)); log = []
def put(t0, y, lvl, pan=0., name="", cap=.18):                                    # lvl: loudness against the song at that moment
    i = int(round(t0 * SR)); y = np.asarray(y)[:max(0, N - i)]
    if not len(y): return
    w = (mus * g)[i:i + max(len(y), int(.42 * SR))]; ref = max(lufs(w), -21); L = lufs(np.stack([y, y], 1)); gn = min(db(ref + lvl - L), cap / (np.abs(y).max() + 1e-9)); a = (pan + 1) * np.pi / 4; y = y.copy(); cut = i + len(y) >= N; q = min(len(y) // 3, 200)
    if not cut: y[-q:] *= np.linspace(1, 0, q)                                       # what is still sounding at the end of the excerpt is simply cut there, like the song
    fx[i:i + len(y), 0] += y * gn * np.cos(a) * 1.414; fx[i:i + len(y), 1] += y * gn * np.sin(a) * 1.414; log.append((round(t0, 3), lvl, name))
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
# 1 the water
put(0, slosh(.55, 3), -17, 0, "the water settles"); put(.336 - .002, add(.4, (0, 1, drip()), (.09, .30, drip(840, .16))), -6, -.1, "a drop"); put(.36, slosh(.8, 5), -16, -.1, "rings"); put(.86, cloth(.34), -16, .3, "his hand comes up")
# 2 the room
put(1.343, fire(2.45, 9, 11), -20, .5, "the hearth"); put(1.76, cloth(.30, 900, 3600), -19, .2, "fingertips over the skin"); put(2.40, cloth(.34), -16, .1, "he turns")
# 3 the family
put(2.80, add(.3, (0, 1, pat()), (.02, .5, cloth(.24))), -13, -.3, "his step"); put(3.10, cloth(.30, 500, 3400), -11, .2, "she pulls the child behind her"); put(3.582 - .004, add(.5, (0, 1, knock(1.05)), (.05, .5, wood(1.1)), (.16, .4, wood(1.3)), (.24, .25, wood(1.45))), -8, .35, "backs against the table, a cup falls")
# 4 the gate
put(3.83, rumble(.645), -9, 0, "the leaves swing"); put(4.10, whoosh(.40, 160, 1300, .93), -13, 0, "air through the gap"); put(4.4776 - .004, gate(), -2, 0, "the gate shuts", .34); put(4.49, wind(.95, 5, .02, .6), -12, -.2, "dust and air pushed out"); put(4.60, add(.5, (0, 1, knock(.7)), (.07, .35, knock(.95))), -9, .15, "the bar falls")
# 5-6 outside, the title
put(4.75, wind(2.5, 8, .3, .5), -17, 0, "wind along the wall"); put(5.3731 - .004, add(1.2, (0, 1, boom(43, 1.1, .5))), -8, 0, "the title", .30); put(5.40, flutter(.95, 11, 3), -14, -.4, "the crows go up"); put(5.62, flutter(.8, 9, 7), -18, .5, "and past us")
for i, q in enumerate((6.045, 6.269, 6.493, 6.716)): put(q, add(.12, (0, .5, tick(1.3 + .12 * i)), (.03, .3, tick(1.7))), -21, (-.4, .3, -.1, .5)[i], "gold leaf comes off")
# 7 the gate opens on the year before
put(7.1642 - .004, add(.5, (0, 1, knock(.7)), (.02, .5, boom(60, .4, .4))), -10, 0, "the gate flies open"); put(7.18, whoosh(.46, 220, 2600, .85), -10, 0, "in through the arch")
# 8-9 the market: feet, wood, wings; no voices
put(7.70, flutter(.55, 12, 9), -16, .4, "pigeons")
for i in range(6): put(17 * B + i * B, add(.14, (0, 1, pat()), (.004, .4, wood(.7))), -14, (-.2, .25)[i % 2], "the dancers' feet")
for q, w in ((7.93, 1.3), (8.37, 1.1), (8.72, 1.5)): put(q, wood(w), -19, .5, "a crate, a cup, a scale")
put(9.98, cloth(.30), -17, 0, "the bow comes down")
# 10-12 the patch, under the skin, in the nerve
for q in (10.52, 10.746): put(q, pat(), -13, 0, "a finger presses")
put(10.86, whoosh(.62, 120, 1500, .62), -9, 0, "through the skin")
for q, l in ((11.419, -20), (11.643, -20), (12.091, -21)): put(q - .03, whoosh(.30, 700, 3000, .35), l, .3, "a signal runs up")
put(11.866, add(.4, (0, 1, boom(58, .35, .25))), -12, 0, "this one stops"); put(12.25, whoosh(.5, 140, 1100, .6), -13, 0, "into the nerve")
for i, q in enumerate((12.873, 13.209, 13.433, 13.657, 13.880)): put(q, add(.4, (0, 1, boom(56 - 2 * i, .32, .3)), (0, .35, cloth(.14, 900, 4200))), -14, (-.4, .3, -.1, .4, 0)[i], "a sheath gives, a light goes out")
# 13 the wax
put(14.328, fire(.672, 5, 21), -21, -.4, "the candle"); put(14.66 - .003, add(.16, (0, 1, pat()), (0, .7, tick(.8))), -9, .1, "hot wax on his hand")
FULL = LEN > 15.01; TAG = "_full" if FULL else ""
if FULL: exec(open(F + "/tools/mix_full.py").read())
G = db(GAIN); x = (mus * g + nar + fx) * G; up = resample_poly(x, 4, 1, axis=0); pk = np.abs(up).max(1); hot = pk.reshape(-1, 4).max(1)
lim = np.minimum(1, db(-1.9) / np.maximum(hot, 1e-9)); lim = uniform_filter1d(minimum_filter1d(lim, 385), 193); redu = 20 * np.log10(lim.min()); x = x * lim[:, None]; tp = 20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max()); assert tp <= -1.6, tp
out = np.abs(g[:, 0] - 1) < 1e-12; out &= t > J["end"] + .5; out &= np.abs(fx).max(1) == 0; out &= lim > .99999; free = (t > J['end'] + .26) & (lim > .99999); same = np.abs(x[free] / G - nar[free] - fx[free] - mus[free]).max(); sf.write(F + f"/audio/film_mix{TAG}.wav", x, SR, subtype="PCM_24")
sp = (t > .05) & (t < J["end"]); v2 = bp(nar[sp].mean(1), 300, 4000); m2 = bp((mus * g + fx)[sp].mean(1), 300, 4000); wv = int(.05 * SR); ev, em = (np.sqrt(np.convolve(q ** 2, np.ones(wv) / wv, "same")) for q in (v2, m2)); on = ev > .15 * ev.max(); snr = 20 * np.log10(ev[on] / em[on]); fr = 20 * np.log10(np.sqrt((fx ** 2).mean()) / np.sqrt(((mus * g) ** 2).mean()))
tail = 20 * np.log10(np.sqrt((x[-int(.5 * SR):] ** 2).mean()) / np.sqrt(((mus * G)[-int(.5 * SR):] ** 2).mean()))
rep = [f"{N} samples = {N / SR:.3f} s, {M.integrated_loudness(x):.2f} LUFS, true peak {tp:.2f} dBTP, song gain {GAIN:+.2f} dB, deepest safety limiting {redu:.2f} dB on {(lim < .99).mean() * 100:.2f} % of the time", f"from {J['end'] + .26:.2f} s to the end the song under the voice's echo and the effects is the approved WAV at that one gain: largest deviation {same:.1e}; before that only the duck", f"narration {J['start']:.2f}-{J['end']:.2f} s, song ducked {-20 * np.log10(g.min()):.1f} dB there; voice against song in the speech band 300-4000 Hz while he speaks: median {np.median(snr):+.1f} dB, weakest tenth {np.percentile(snr, 10):+.1f} dB", f"effects {fr:.1f} dB under the song; the last half second is {tail:+.2f} dB against the song alone (no fade, no closing sound)"] + [f"{a:7.3f}  {b:+d} dB  {c}" for a, b, c in sorted(log)]
open(F + f"/audio/mix_report{TAG}.txt", "w").write("\n".join(rep) + "\n"); print("\n".join(rep[:4]))
