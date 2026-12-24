"""python3 tools/mix.py : the film's sound = the full song (music/full), ducked only under the narrator's one line, + quiet effects made here, placed on the track's own hits.
Outside the ducked window and the effects the track is sample-identical to that WAV times one fixed gain. -> audio/film_mix.wav, audio/mix_report.txt"""
import os, json, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
from scipy.ndimage import minimum_filter1d, uniform_filter1d
H = os.path.dirname(os.path.abspath(__file__)); F = H + "/.."; SR = 48000; mus, sr_ = sf.read(F + "/../music/full/JACK_THE_RIPPER_FULL_THE_DEVILS_VIOLIN.wav"); N = 60 * SR; assert sr_ == SR and len(mus) == N
M = pyln.Meter(SR); db = lambda x: 10 ** (x / 20); t = np.arange(N) / SR; r = np.random.default_rng(1888); nz = lambda n: r.standard_normal(n); e = lambda n, d: np.exp(-np.arange(n) / (d * SR))
bp = lambda x, lo=None, hi=None, o=2: sosfilt(butter(o, [lo, hi] if lo and hi else (lo or hi), "band" if lo and hi else "high" if lo else "low", fs=SR, output="sos"), x, axis=0)
lufs = lambda x: M.integrated_loudness(np.pad(x, ((0, max(0, int(.42 * SR) - len(x))), (0, 0))) if x.ndim == 2 else np.pad(x, (0, max(0, int(.42 * SR) - len(x)))))
# ---- the narrator, close, with a little of the street behind him
v, _ = sf.read(F + "/audio/narration_dry.wav"); J = json.load(open(F + "/audio/narration.json")); v = np.pad(v, (0, max(0, N - len(v))))[:N]; v *= db(-11.4 - lufs(v[int(.02 * SR):int(3.6 * SR)]))
for _ in range(2): need = np.minimum(1, .56 / (np.abs(v) + 1e-9)); v = v * uniform_filter1d(minimum_filter1d(need, 481), 241)
k = np.arange(int(.5 * SR)) / SR; ir = np.stack([bp(nz(len(k)) * np.exp(-k / .085), 200, 3400) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); wet = np.stack([fftconvolve(v, ir[:, c])[:N] for c in (0, 1)], 1) * db(-20); nar = v[:, None] + np.roll(wet, 700, 0)
duck = np.interp(t, [0, J["end"] - .06, J["end"] + .02, 99], [1, 1, 0, 0]); duck = duck * duck * (3 - 2 * duck); g = db(-5.5 * duck)[:, None]                  # back at full level when the title falls (3.582)
# ---- effects
fx = np.zeros((N, 2)); log = []
def put(t0, y, lvl, pan=0., name="", cap=.20):                                    # lvl: loudness against the song at that moment (never against less than -21 LUFS)
    i = int(round(t0 * SR)); y = np.asarray(y)[:max(0, N - i)]; w = (mus * g)[i:i + max(len(y), int(.42 * SR))]; ref = max(lufs(w), -21); L = lufs(np.stack([y, y], 1)); gn = min(db(ref + lvl - L), cap / (np.abs(y).max() + 1e-9)); a = (pan + 1) * np.pi / 4; y = y.copy(); q = min(len(y) // 3, 200); y[-q:] *= np.linspace(1, 0, q); fx[i:i + len(y), 0] += y * gn * np.cos(a) * 1.414; fx[i:i + len(y), 1] += y * gn * np.sin(a) * 1.414; log.append((round(t0, 3), lvl, name))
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
# what this street needs
def rain(d, seed=1):                                                               # drops, not hiss: many short clicks of different pitch over a very thin bed
    n = int(d * SR); q = np.random.default_rng(seed); y = .16 * bp(q.standard_normal(n), 1800, 7500)
    for i, f, a in zip((q.random(int(130 * d)) * (n - 1400)).astype(int), q.uniform(1300, 5200, int(130 * d)), q.random(int(130 * d)) ** 2.5): k = np.arange(1300); y[i:i + 1300] += 1.6 * a * np.sin(2 * np.pi * f * k / SR) * np.exp(-k / (.0035 * SR))
    f = np.minimum(1, np.minimum(np.arange(n) / (.12 * SR), (n - np.arange(n)) / (.12 * SR))); return y * f
def heel(s=1., wet=.5, seed=0): q = np.random.default_rng(seed); n = int(.26 * SR); return add(.3, (0, 1, modal([(170 * s, .8, .022), (430 * s, 1, .012), (980 * s, .5, .007), (2100 * s, .25, .004)], .2, .5, 90, 6500)), (.012, wet, bp(q.standard_normal(n), 900, 6500) * e(n, .035)), (.055, .45, modal([(240 * s, .7, .014), (620 * s, .5, .008)], .12, .4, 120, 5000)))
def splash(d=.34, seed=0): n = int(d * SR); q = np.random.default_rng(seed); y = bp(q.standard_normal(n), 700, 6000) * np.exp(-np.arange(n) / (.05 * SR)); [y.__setitem__(slice(i, i + 900), y[i:i + 900] + .8 * a * np.sin(2 * np.pi * f * np.arange(900) / SR * (1 + np.arange(900) / 2600)) * np.exp(-np.arange(900) / 220)) for i, f, a in zip((q.random(14) * (n - 1000)).astype(int), q.uniform(700, 2600, 14), q.random(14))]; return y
def breath_(d=.4, seed=0): n = int(d * SR); q = np.random.default_rng(seed); u = np.arange(n) / n; return bp(q.standard_normal(n), 900, 4200) * np.sin(np.pi * u ** .6) ** 2
def hoof(s=1.): return modal([(330 * s, 1, .016), (720 * s, .7, .010), (1450 * s, .3, .005)], .14, .3, 180, 3200)
def ring(f=1900, d=1.1): return modal([(f, 1, d * .3), (f * 1.51, .7, d * .24), (f * 2.37, .5, d * .16), (f * 3.6, .25, d * .1)], d, .5, 900, 12000)
def machine(d, rate, seed=3):                                                      # the press: a heavy bed plate, a pawl, paper
    y = np.zeros(int(d * SR)); i = 0
    while i / rate < d - .02:
        for o, a, s in ((0, 1, modal([(74, 1, .05), (148, .8, .04), (390, .4, .02), (930, .25, .012)], .24, .6, 45, 4200)), (.5, .5, modal([(230, .8, .02), (610, .7, .014), (1650, .3, .006)], .14, .6, 150, 6500)), (.75, .35, cloth(.07, 1500, 7000))): j = int((i + o) / rate * SR); s = s[:max(0, len(y) - j)]; y[j:j + len(s)] += a * s
        i += 1
    n = len(y); return (y + .10 * bp(nz(n), 90, 500)) * np.minimum(1, np.minimum(np.arange(n) / (.02 * SR), (n - np.arange(n)) / (.05 * SR)))
def paper(d=.28, seed=0): n = int(d * SR); q = np.random.default_rng(seed); u = np.arange(n) / n; return bp(q.standard_normal(n), 1400, 9000) * (.35 + .65 * np.interp(u, np.linspace(0, 1, 16), q.random(16))) * np.exp(-3.2 * u)
B = 60 / 134
# 1 she hurries
put(0, rain(5.9, 4), -21, 0, "light rain"); put(.10, breath_(.42, 1), -15, .1, "her breath"); put(.80, breath_(.46, 2), -13, .1, "her breath, sharper")
for i in range(3): put(i * B, heel(1.12, .3, i), -15, -.05, "her heels")
# 2 the boots
for i in range(2): put(1.343 + i * B, add(.4, (0, 1, heel(1.12, .5, 10 + i)), (.01, .8, splash(.34, i))), -7, .25, "her boot in the wet")
for i, q in enumerate((1.587, 2.035)): put(q, add(.4, (0, 1, heel(.66, .4, 20 + i)), (0, .6, boom(62, .2, .2))), -7, -.35, "his boot")
# 3 she turns
put(2.24, cloth(.30, 500, 3600), -13, 0, "the shawl"); put(2.49, breath_(.34, 5), -11, .1, "she breathes in")
# 4 the shape under the lamp
for i in range(9): put(3.20 + i * B / 2 + (.055 if i % 2 else 0), hoof(1 + .05 * (i % 3)), -21, -.5, "a horse far off")
put(3.582 - .004, add(1.1, (0, 1, boom(44, 1., .6)), (0, .5, knock(.6))), -7, 0, "the title", .30); put(4.365, add(.7, (0, .8, whoosh(.16, 2500, 11000, .7)), (.03, .7, ring(2300, .55))), -13, .1, "the blade"); [put(q, add(.5, (0, 1, heel(.60, .4, 31 + n)), (0, .8, boom(56, .3, .2))), -8, .1, "his steps", .28) for n, q in enumerate((3.590, 4.478, 5.373))]
# 5 Buck's Row
for i, q in enumerate((5.821, 6.269, 6.716)): put(q, heel(.80, .35, 40 + i), -9, 0, "the carman's boots")
put(6.86, breath_(.30, 8), -14, 0, "his breath stops"); put(7.735, breath_(.34, 18), -12, 0, "the carman, horror"); put(5.85, wind(1.9, 6), -17, 0, "dawn wind")
put(6.90, cloth(.12, 500, 3800), -12, 0, "his rear foot scuffs"); put(7.11, heel(.84, .3, 47), -12, 0, "half a step nearer")
# 6-9 the lantern
for i, q in enumerate((8.05, 8.41, 8.80, 9.90, 10.30)): put(q, add(.4, (0, 1, squeak(520 + 60 * (i % 2), .13, i)), (.03, .5, modal([(880, 1, .05), (1730, .6, .04)], .25, .3, 300))), -16, (-1) ** i * .2, "the lantern's handle")
for i, q in enumerate((8.06, 8.508)): put(q, heel(.74, .35, 50 + i), -11, -.1, "the constable's boots")
put(9.14, add(.6, (0, 1, cloth(.34, 300, 2600)), (.28, .9, knock(.9))), -10, 0, "he kneels"); put(10.475, breath_(.30, 9), -13, 0, "he lets the breath go")
# 10-12 the press and the paper
put(10.746, machine(1.03, 4.4667 / 2 * 2), -8, 0, "the press", .24)
for q in (10.746 + B, 11.35): put(q, paper(.22, int(q * 10)), -13, .3, "papers fly out")
put(11.755, add(.5, (0, 1, paper(.3, 3)), (0, .9, knock(1.3))), -7, 0, "the paper lands", .26); put(12.09, paper(.34, 6), -11, 0, "it trembles"); put(12.60, breath_(.34, 12), -12, 0, "the clerk")
# 13 the lock
put(13.142, slam(), -6, 0, "the door", .30); put(13.325, add(.25, (0, 1, metal(2.1, .16)), (.07, .8, click(260))), -9, .15, "the key"); put(13.545, add(.3, (0, .7, squeak(300, .05, 3)), (.04, 1, metal(1.3, .24)), (.04, .8, knock(1.6))), -7, .15, "the bolt", .26)
# 14 he runs
for i, q in enumerate((13.881, 13.993, 14.104, 14.216)): put(q, add(.3, (0, 1, heel(.78, .6, 60 + i)), (0, .5, splash(.25, 9 + i))), -9, (-1) ** i * .15, "running")
put(13.79, rain(.56, 8), -18, 0, "rain")
# 15 the window: no closing hit here, the song simply goes on (CLAUDE.md)
put(14.45, whoosh(.60, 110, 800, .5), -14, 0, "the shape passes")
# --- 15-60 s: times from the painters' reports
exec(open(H + "/mix_part2.py").read())
fx *= 1.0; x = mus * g + nar + fx; G = db(-14.0 - M.integrated_loudness(x)); x = x * G; up = resample_poly(x, 4, 1, axis=0); pk = np.abs(up).max(1); hot = pk.reshape(-1, 4).max(1)
lim = np.minimum(1, db(-1.5) / np.maximum(hot, 1e-9)); lim = uniform_filter1d(minimum_filter1d(lim, 385), 193); redu = 20 * np.log10(lim.min()); x = x * lim[:, None]; tp = 20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max()); assert tp <= -1.3, tp
out = np.ones(N, bool); out[:int((J["end"] + .8) * SR)] = False; out &= np.abs(fx).max(1) == 0; out &= lim > .99999; same = np.abs(x[out] - mus[out] * G).max() if out.any() else 0; sf.write(F + "/audio/film_mix.wav", x, SR, subtype="PCM_24")
sp = (t > .05) & (t < 3.5); v2 = bp(nar[sp].mean(1), 300, 4000); m2 = bp((mus * g)[sp].mean(1), 300, 4000); wv = int(.05 * SR); ev, em = (np.sqrt(np.convolve(q ** 2, np.ones(wv) / wv, "same")) for q in (v2, m2)); on = ev > .15 * ev.max(); snr = 20 * np.log10(ev[on] / em[on]); fr = 20 * np.log10(np.sqrt((fx ** 2).mean()) / np.sqrt(((mus * g) ** 2).mean()))
rep = [f"{N} samples = {N / SR:.3f} s, {M.integrated_loudness(x):.2f} LUFS, true peak {tp:.2f} dBTP, song gain {20 * np.log10(G):+.2f} dB, deepest safety limiting {redu:.2f} dB on {(lim < .99).mean() * 100:.2f} % of the time", f"song untouched where nothing is laid over it ({out.mean() * 100:.0f} % of the preview): max deviation {same:.2e}", f"narration {J['start']:.2f}-{J['end']:.2f} s, song ducked {-20 * np.log10(g.min()):.1f} dB there; voice against song in the speech band 300-4000 Hz while he speaks: median {np.median(snr):+.1f} dB, weakest tenth {np.percentile(snr, 10):+.1f} dB", f"effects as a whole {fr:+.1f} dB against the song", ""] + [f"{a:7.3f} s  {b:+5.1f} dB  {c}" for a, b, c in sorted(log)]
open(F + "/audio/mix_report.txt", "w").write("\n".join(rep) + "\n"); print("\n".join(rep[:4]))
