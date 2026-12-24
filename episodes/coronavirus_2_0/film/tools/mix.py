"""python3 tools/mix.py : the film's sound = the finished song (../../music/full/CORONAVIRUS_2_0_MUSIC.wav), ducked only under the narrator's one line, + quiet effects made here, on the song's own hits.
Outside the ducked window and the effects the song is sample-identical to its WAV times one fixed gain. No voices are synthesised: every sneeze in the film is an instrument. -> audio/film_mix.wav, audio/mix_report.txt"""
import os, json, subprocess, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
from scipy.ndimage import minimum_filter1d, uniform_filter1d
H = os.path.dirname(os.path.abspath(__file__)); F = H + "/.."; SR = 48000; mus, _ = sf.read(F + "/../music/full/CORONAVIRUS_2_0_MUSIC.wav"); N = round(3976 / 60 * SR); assert 0 <= len(mus) - N < 200; mus = mus[:N]
M = pyln.Meter(SR); db = lambda x: 10 ** (x / 20); B = 60 / 134; T0 = .6716; T = lambda bar, s: (lambda g: (lambda e_, q: T0 + (e_ + (q * .53 if q <= 1 else .53 + (q - 1) * .47)) * B / 2)(g // 2, g - 2 * (g // 2)))((bar - 1) * 16 + s); t = np.arange(N) / SR; r = np.random.default_rng(1978); nz = lambda n: r.standard_normal(n); e = lambda n, d: np.exp(-np.arange(n) / (d * SR))
bp = lambda x, lo=None, hi=None, o=2: sosfilt(butter(o, [lo, hi] if lo and hi else (lo or hi), "band" if lo and hi else "high" if lo else "low", fs=SR, output="sos"), x, axis=0)
lufs = lambda x: M.integrated_loudness(np.pad(x, ((0, max(0, int(.42 * SR) - len(x))), (0, 0))) if x.ndim == 2 else np.pad(x, (0, max(0, int(.42 * SR) - len(x)))))
# ---- the narrator (tools/narrator.py): the take as it came from the model, brought to level; no whisper, no room, no effect
v24, r24 = sf.read(F + "/audio/narration_raw_24k.wav"); J = json.loads(open(F + "/src/cv_narr.js").read().split("NARR = ")[1].strip().rstrip(";")); v = np.pad(resample_poly(v24, SR // r24, 1), (round(J["start"] * SR), 0)); v = np.pad(v, (0, N))[:N]; v *= db(-12.6 - lufs(v[int(J["start"] * SR):int(J["end"] * SR)]))
for _ in range(2): need = np.minimum(1, .50 / (np.abs(v) + 1e-9)); v = v * uniform_filter1d(minimum_filter1d(need, 481), 241)
nar = np.stack([v, v], 1); DUCK = 6.0
duck = np.interp(t, [0, .12, .30, J["end"] - .05, J["end"] + .30, 99], [0, 0, 1, 1, 0, 0]); duck = duck * duck * (3 - 2 * duck); g = db(-DUCK * duck)[:, None]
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
# more small things for this film: a menu, a cart, a roll of paper, a tape
def blip(f=880, d=.10): n = int(d * SR); k = np.arange(n) / SR; return (np.sin(2 * np.pi * f * k) + .25 * np.sin(4 * np.pi * f * k)) * np.minimum(1, k / .002) * np.exp(-k / (d * .28))
def dust(d=1.0, seed=0): n = int(d * SR); q = np.random.default_rng(seed); y = np.zeros(n); [y.__setitem__(slice(i, None), y[i:] + a * bp(q.standard_normal(n - i), 1200, 6000) * e(n - i, .003)) for i, a in zip((q.random(40) ** 1.6 * d * .9 * SR).astype(int), q.random(40))]; return y
def snip(s=1.): return add(.16, (0, .6, bp(nz(int(.03 * SR)), 2500, 9000) * e(int(.03 * SR), .006)), (.045, 1, modal([(3100 * s, 1, .02), (4700 * s, .7, .015), (6900 * s, .3, .01)], .1, .5, 1500, 11000)))
def pan_(s=1.): return modal([(620 * s, 1, .10), (1370 * s, .8, .13), (2240 * s, .5, .09), (3350 * s, .3, .06)], .5, .5, 300, 8000)
def roll_(d=.6, seed=0): n = int(d * SR); u = np.arange(n) / n; q = np.random.default_rng(seed); return bp(q.standard_normal(n), 500, 4200) * (.35 + .65 * np.abs(np.sin(2 * np.pi * (6 * u + 9 * u * u)))) * np.minimum(1, u / .06) * np.minimum(1, (1 - u) / .15)
def fizz(d=.5, seed=0): n = int(d * SR); q = np.random.default_rng(seed); y = np.zeros(n); [y.__setitem__(slice(i, i + len(b)), y[i:i + len(b)] + a * b) for i, a, b in ((int(p * (n - 3000)), .3 + .7 * w, blip(700 + 2600 * z, .05)[:2400]) for p, w, z in q.random((26, 3)))]; return y
#FXLIST
fx *= 1.0; x = mus * g + nar + fx; G = db(-14.0 - M.integrated_loudness(x)); x = x * G; up = resample_poly(x, 4, 1, axis=0); pk = np.abs(up).max(1); hot = pk.reshape(-1, 4).max(1)
lim = np.minimum(1, db(-1.5) / np.maximum(hot, 1e-9)); lim = uniform_filter1d(minimum_filter1d(lim, 385), 193); redu = 20 * np.log10(lim.min()); x = x * lim[:, None]; tp = 20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max()); assert tp <= -1.3, tp
out = np.ones(N, bool); out[:int((J["end"] + .8) * SR)] = False; out &= np.abs(fx).max(1) == 0; out &= lim > .99999; same = np.abs(x[out] - mus[out] * G).max(); sf.write(F + "/audio/film_mix.wav", x, SR, subtype="PCM_24"); sf.write(os.environ.get("CORONA_TMP", "/tmp") + "/fx_only.wav", np.clip(fx * G, -1, 1), SR, subtype="PCM_24")
sp = (t > .32) & (t < 3.2); v2 = bp(nar[sp].mean(1), 300, 4000); m2 = bp((mus * g)[sp].mean(1), 300, 4000)
rep = [f"{N} samples = {N / SR:.3f} s, {M.integrated_loudness(x):.2f} LUFS, true peak {tp:.2f} dBTP, song gain {20 * np.log10(G):+.2f} dB, deepest safety limiting {redu:.2f} dB on {(lim < .99).mean() * 100:.2f} % of the time", f"song untouched where nothing is laid over it ({out.mean() * 100:.0f} % of the film): max deviation {same:.2e}", f"narration {J['start']:.2f}-{J['end']:.2f} s, song ducked {DUCK:.1f} dB there; voice over song 300-4000 Hz: {20 * np.log10(v2.std() / m2.std()):.1f} dB"] + [f"  {a:7.3f}  {b}  {l:+.1f} LU" for a, b, l in sorted(log)]
open(F + "/audio/mix_report.txt", "w").write("\n".join(rep) + "\n"); print("\n".join(rep[:3]))
