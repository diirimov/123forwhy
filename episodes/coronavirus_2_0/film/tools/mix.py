"""python3 tools/mix.py : the film's sound = the supplied track, ducked only under the narrator's one line, + quiet effects made here, on the track's own hits.
Outside the ducked window and the effects the track is sample-identical to the decoded MP3 times one fixed gain. -> audio/film_mix.wav, audio/mix_report.txt"""
import os, json, subprocess, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
from scipy.ndimage import minimum_filter1d, uniform_filter1d
H = os.path.dirname(os.path.abspath(__file__)); F = H + "/.."; SR = 48000; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", F + "/../music/Rearview_136_original.mp3", "-c:a", "pcm_f32le", "/tmp/_mx.wav"], check=True); mus, _ = sf.read("/tmp/_mx.wav"); os.remove("/tmp/_mx.wav"); N = 60 * SR; mus = mus[:N]; assert len(mus) == N
M = pyln.Meter(SR); db = lambda x: 10 ** (x / 20); T = lambda bar, s: (bar - 1) * 240 / 136 + s * 15 / 136; t = np.arange(N) / SR; r = np.random.default_rng(1978); nz = lambda n: r.standard_normal(n); e = lambda n, d: np.exp(-np.arange(n) / (d * SR))
bp = lambda x, lo=None, hi=None, o=2: sosfilt(butter(o, [lo, hi] if lo and hi else (lo or hi), "band" if lo and hi else "high" if lo else "low", fs=SR, output="sos"), x, axis=0)
lufs = lambda x: M.integrated_loudness(np.pad(x, ((0, max(0, int(.42 * SR) - len(x))), (0, 0))) if x.ndim == 2 else np.pad(x, (0, max(0, int(.42 * SR) - len(x)))))
# ---- the narrator (tools/narrator.py), close, with a very small dark room behind him
v, _ = sf.read(F + "/audio/narration_dry.wav"); J = json.load(open(F + "/audio/narration.json")); v = np.pad(v, (0, N - len(v)))[:N]; v *= db(-13.2 - lufs(v[int(.3 * SR):int(3.8 * SR)]))
for _ in range(2): need = np.minimum(1, .46 / (np.abs(v) + 1e-9)); v = v * uniform_filter1d(minimum_filter1d(need, 481), 241)
k = np.arange(int(.5 * SR)) / SR; ir = np.stack([bp(nz(len(k)) * np.exp(-k / .085), 200, 3400) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); wet = np.stack([fftconvolve(v, ir[:, c])[:N] for c in (0, 1)], 1) * db(-19); nar = v[:, None] + np.roll(wet, 700, 0)
duck = np.interp(t, [0, .16, .30, J["end"] - .05, J["end"] + .30, 99], [0, 0, 1, 1, 0, 0]); duck = duck * duck * (3 - 2 * duck); g = db(-4.5 * duck)[:, None]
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
# 1 the porch
put(.02, wind(4.6, 3), -15, 0, "night air on the porch"); put(1.70, creak(.42, 150, 210, 4), -13, -.2, "a porch board, he leans in")
for q in (4.08, 4.40, 4.63): put(q - .01, click(140), -10, .1, "the bulb")
put(4.60, whoosh(.70, 140, 900, .97), -9, 0, "drawn breath before the door"); put(T(4, 0) - .004, slam(), -5, 0, "the door", .34)
# 2 the good neighbour
put(T(5, 2), add(.4, (0, 1, glass(1.)), (.05, .5, glass(1.16))), -15, .3, "glasses"); put(T(6, 0), add(.3, (0, 1, cloth(.12, 300, 2500)), (.01, .8, boom(80, .25, .2))), -9, 0, "the handshake"); put(T(6, 6), cloth(.16, 300, 2200), -12, 0, "again"); put(T(6, 10), creak(.26, 120, 170, 8), -13, 0, "the grip tightens"); put(T(7, 2), add(.35, (0, 1, boom(74, .3, .4)), (0, .5, cloth(.16))), -9, .1, "a hand on a shoulder"); put(T(7, 6), wood(1.4), -14, .2, "keys")
put(T(8, 0) - .003, pop(), -4, 0, "a balloon bursts", .34)
for i, s in enumerate((0, 6, 10, 14)): put(T(8, s) + .06, squeak(620 + 90 * i, .15, i), -14, -.1, "balloon rubber")
put(T(11, 0), cloth(.30, 1600, 7000), -13, -.3, "the brush, left corner"); put(T(11, 6), cloth(.30, 1600, 7000), -13, .3, "the brush, right corner")
# 3 December
put(T(12, 0), hum(1.7, 120), -15, 0, "neon"); put(T(12, 6), add(.7, (0, 1, glass(.8)), (.09, .7, glass(.68))), -14, .2, "the shop bell")
for i, s in enumerate((8, 11, 14)): put(T(12, s), crunch(i), -13, .1, "steps in snow")
for i, s in enumerate((0, 8)): put(T(13, s), cloth(.42, 260, 1500), -14, -.3 + .6 * i, "wipers")
put(T(13, 0), hum(1.75, 41, (1, .8, .5, .3)), -13, 0, "the engine"); put(T(14, 0), hum(1.5, 52, (1, .8, .5, .3)) * np.linspace(1, .02, int(1.5 * SR)), -14, .1, "the car goes away"); put(T(14, 14), wood(3.2), -12, -.2, "a clock"); put(T(15, 0), wind(1.75, 9), -13, 0, "wind over snow")
# 4 his house
put(T(17, 2), add(.3, (0, 1, glass(.42)), (0, .8, wood(.9))), -7, .35, "knuckles on the car window"); put(T(17, 6), add(.3, (0, 1, glass(.43)), (0, .8, wood(.92))), -7, .35, "again"); put(T(17, 10), squeak(240, .36, 6), -14, .35, "the window goes down"); put(T(18, 6), glass(1.5), -13, 0, "a fork is put down"); put(T(18, 10), glass(1.35), -14, .3, "another one stops")
put(T(19, 0), add(1.8, (0, 1, boom(40, .9, .9)), (.08, .5, whoosh(1.2, 90, 600, .3))), -8, 0, "the furnace starts", .3); put(T(19, 2), wind(1.45, 5), -12, 0, "warm air in the duct"); put(33.13, creak(.30, 95, 130, 12), -8, .1, "the floor under his shoes")
# 5 under the floor
put(T(20, 0), metal(.9, 1.1), -9, 0, "through the grille"); put(T(20, 1), whoosh(.7, 120, 1400, .4), -10, 0, "down"); put(T(21, 2), creak(.62, 110, 240, 20), -9, .1, "the hatch"); put(T(21, 6), knock(.7), -9, .1, "it falls open"); put(T(21, 14), click(300), -9, 0, "a torch")
for i in range(8): put(T(22, 0) + i * 60 / 136, wood(.8 + .03 * i), -10, (-1) ** i * .25, "a stake")
for i in range(8): put(T(24, 2 * i), glass(1.7 + .05 * i), -17, -.6 + .17 * i, "a light")
for s in (0, 4, 6): put(T(26, s), cloth(.24, 1800, 6500), -12, .1, "the pen")
for s in (8, 10, 11, 12, 13, 14, 15): put(T(26, s), cloth(.09, 1800, 6500), -13, .1, "the pen")
# 6 the lamp and the cloth
for i, (b, s) in enumerate(((27, 4), (27, 12), (28, 4), (28, 12))): put(T(b, s) - .1, creak(.30, 330, 420, 30 + i), -15, (-1) ** i * .4, "the lamp on its cord")
for b, s0, s1 in ((29, 1.5, 6), (29, 7.5, 11.5), (30, 0, 4.5), (30, 6, 10)): put(T(b, s0), cloth((s1 - s0) * 15 / 136, 400, 4200), -9, 0, "the cloth")
for s in (13, 14.2, 15.2): put(T(30, s), glass(1.9), -12, 0, "a bulb dies")
# 7 the end
put(T(31, 0), whoosh(.62, 200, 1500, .9), -10, -.2, "the cell door runs"); put(T(31, 6), add(1.2, (0, 1, metal(.7, 1.1)), (0, .9, slam())), -4, 0, "and shuts", .34); put(T(31, 10), add(.9, (0, 1, metal(.82, .9)), (0, .6, slam())), -7, .2, "the second"); put(T(31, 14), add(.6, (0, 1, metal(.6, .6)), (0, .6, slam())), -7, -.2, "the third"); put(T(32, 0), wind(1.75, 14), -11, 0, "wind on the empty lot"); put(T(32, 10), cloth(.4), -13, .4, "a curtain is drawn")
for s in (0, 4): put(T(33, s) - .06, whoosh(.36, 260, 2200), -14, 0, "a door goes by")
for s in range(8, 16): put(T(33, s) - .05, whoosh(.16, 400, 3200), -14, (-1) ** s * .3, "doors")
put(T(34, 0), click(110), -8, 0, "the light in the hall"); put(58.70, creak(.42, 120, 170, 41), -7, .1, "a board outside"); put(58.45, wind(1.5, 20), -13, 0, "the dark hall")
for i, q in enumerate((59.28, 59.50, 59.72)): put(q, add(.28, (0, 1, knock(.92 + .03 * i)), (.004, .35, boom(70, .24, .1)), (.03, .10, metal(3.1, .2))), 5.5, 0, "knock", .36)
fx *= 1.0; x = mus * g + nar + fx; G = db(-14.0 - M.integrated_loudness(x)); x = x * G; up = resample_poly(x, 4, 1, axis=0); pk = np.abs(up).max(1); hot = pk.reshape(-1, 4).max(1)
lim = np.minimum(1, db(-1.5) / np.maximum(hot, 1e-9)); lim = uniform_filter1d(minimum_filter1d(lim, 385), 193); redu = 20 * np.log10(lim.min()); x = x * lim[:, None]; tp = 20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max()); assert tp <= -1.3, tp
out = np.ones(N, bool); out[:int((J["end"] + .8) * SR)] = False; out &= np.abs(fx).max(1) == 0; out &= lim > .99999; same = np.abs(x[out] - mus[out] * G).max(); sf.write(F + "/audio/film_mix.wav", x, SR, subtype="PCM_24")
sp = (t > .32) & (t < 3.72); v2 = bp(nar[sp].mean(1), 300, 4000); m2 = bp((mus * g)[sp].mean(1), 300, 4000)
rep = [f"{N} samples = {N / SR:.3f} s, {M.integrated_loudness(x):.2f} LUFS, true peak {tp:.2f} dBTP, song gain {20 * np.log10(G):+.2f} dB, deepest safety limiting {redu:.2f} dB on {(lim < .99).mean() * 100:.2f} % of the time", f"song untouched where nothing is laid over it ({out.mean() * 100:.0f} % of the film): max deviation {same:.2e}", f"narration {J['start']:.2f}-{J['end']:.2f} s, song ducked 4.5 dB there; voice over song 300-4000 Hz: {20 * np.log10(v2.std() / m2.std()):.1f} dB"] + [f"  {a:7.3f}  {b}  {l:+.1f} LU" for a, b, l in sorted(log)]
open(F + "/audio/mix_report.txt", "w").write("\n".join(rep) + "\n"); print("\n".join(rep[:3]))
