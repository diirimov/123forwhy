"""python3 tools/mix.py [seconds=60] : V2. The film's sound = the approved song from sample 0 + the narrator's one line + quiet effects placed on the pictures (which are placed on the song).
While he speaks only the speech band of the song (250-5000 Hz) steps back clearly; kick, bass and the highest band keep driving, so that the drop at 4.41 s, inside his sentence, still hits. The band is split off by subtraction: where nothing is ducked the sum is the approved WAV again, sample for sample, times one fixed gain (GAIN) for the whole film. No fade, no added ending. -> audio/film_mix.wav, audio/mix_report.txt"""
import os, sys, json, hashlib, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
from scipy.ndimage import minimum_filter1d, uniform_filter1d
F = os.path.dirname(os.path.abspath(__file__)) + "/.."; SR = 48000; P = F + "/../music/SCURVY_V1_MEDIEVAL_RAVE.wav"; assert hashlib.md5(open(P, "rb").read()).hexdigest() == "01eb41ea1db18071ae9cd737bf0f9048", "not the approved song"
full, sr_ = sf.read(P); LEN = float(sys.argv[1]) if len(sys.argv) > 1 else 60.0; N = int(round(LEN * SR)); mus = full[:N]; GAIN = -1.5; B = 60 / 136; bt = lambda n: n * B
M = pyln.Meter(SR); db = lambda x: 10 ** (x / 20); t = np.arange(N) / SR; r = np.random.default_rng(1350); nz = lambda n: r.standard_normal(n); e = lambda n, d: np.exp(-np.arange(n) / (d * SR))
bp = lambda x, lo=None, hi=None, o=2: sosfilt(butter(o, [lo, hi] if lo and hi else (lo or hi), "band" if lo and hi else "high" if lo else "low", fs=SR, output="sos"), x, axis=0)
lufs = lambda x: M.integrated_loudness(np.pad(x, ((0, max(0, int(.42 * SR) - len(x))), (0, 0))) if x.ndim == 2 else np.pad(x, (0, max(0, int(.42 * SR) - len(x)))))
# ---- the narrator, close, with a little of the dark room behind him
v, _ = sf.read(F + "/audio/narration_dry.wav"); J = json.load(open(F + "/audio/narration.json")); v = np.pad(v, (0, max(0, N - len(v))))[:N]; v *= db(-10.8 - lufs(v[int(.02 * SR):int((J["end"] + .05) * SR)]))
v = v * db(np.interp(t, [0, .22, .34, 4.36, 4.48, 99], [2.0, 2.0, 0, 0, 1.6, 1.6]))          # "In the" and everything over the drop a little closer
for _ in range(2): need = np.minimum(1, .60 / (np.abs(v) + 1e-9)); v = v * uniform_filter1d(minimum_filter1d(need, 481), 241)
k = np.arange(int(.4 * SR)) / SR; ir = np.stack([bp(nz(len(k)) * np.exp(-k / .06), 200, 3400) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); wet = np.stack([fftconvolve(v, ir[:, c])[:N] for c in (0, 1)], 1) * db(-21); nar = v[:, None] + np.roll(wet, 600, 0)
DROP = 4.4118; duck = np.interp(t, [0, J["end"] - .02, J["end"] + .24, 99], [1, 1, 0, 0]); duck = duck * duck * (3 - 2 * duck); after = np.interp(t, [0, DROP - .10, DROP + .02, 99], [0, 0, 1, 1])
from scipy.signal import firwin
h_ = firwin(2 * 1200 + 1, [250, 5000], pass_zero=False, fs=SR); band = np.stack([fftconvolve(np.pad(mus[:, c], 1200), h_, "valid") for c in (0, 1)], 1); rest = mus - band
gb = db(-(6.5 + 5.0 * after) * duck)[:, None]; gr = db(-(3.0 - 1.0 * after) * duck)[:, None]; song = np.where(duck[:, None] > 0, band * gb + rest * gr, mus); g = np.minimum(gb, gr)      # speech band, everything else
# ---- effects
fx = np.zeros((N, 2)); log = []
def put(t0, y, lvl, pan=0., name="", cap=.18):                                    # lvl: loudness against the song at that moment
    i = int(round(t0 * SR)); y = np.asarray(y)[:max(0, N - i)]
    if not len(y): return
    w = song[i:i + max(len(y), int(.42 * SR))]; ref = max(lufs(w), -21); L = lufs(np.stack([y, y], 1)); gn = min(db(ref + lvl - L), cap / (np.abs(y).max() + 1e-9)); a = (pan + 1) * np.pi / 4; y = y.copy(); cut = i + len(y) >= N; q = min(len(y) // 3, 200)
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
# 1-3 the tooth
put(0, fire(5.5, 5, 11), -22, -.5, "the candle")
def gasp(d=.2, lo=700, hi=3200, pk=.7): n = int(d * SR); u = np.arange(n) / n; return bp(nz(n), lo, hi) * np.where(u < pk, (u / pk) ** 1.6, ((1 - u) / (1 - pk)) ** 1.2)          # breath: only air, no voice
for q, d in ((.16, .16), (.42, .13), (1.30, .10)): put(q, gasp(d), -25, 0, "uneven breath")
put(.27, tick(1.4), -19, .1, "his tongue at the tooth"); put(.62, tick(1.6), -20, .1, "again"); put(1.05, cloth(.26), -19, .3, "the hand comes up"); put(1.324, pat(), -17, .1, "fingers on the lip")
put(1.765, add(.12, (0, 1, pat()), (0, .5, tick(1.1))), -15, .1, "it gives under the finger")
for q, l in ((1.985, -14), (2.096, -14), (2.206, -16), (2.316, -16), (2.426, -15), (2.537, -14)): put(q, add(.10, (0, 1, tick(1.25 - .25 * (q - 1.98))), (0, .3, wood(2.4))), l, .1, "it leans by itself")
put(2.647, add(.18, (0, 1, wood(1.7)), (.004, .7, tick(.8))), -8, .1, "it lets go")
put(3.088, add(.16, (0, 1, pat()), (0, .7, tick(.75))), -7, 0, "it lands in his palm"); put(3.17, tick(.9), -14, 0, "bounces"); put(3.22, tick(1.05), -17, 0, "lies still"); put(3.42, gasp(.20), -21, 0, "he breathes in")
# 4 the scar
for q in (4.02, 4.15, 4.36): put(q, boom(46, .22, .1), -19, 0, "his pulse")
put(4.412, add(.3, (0, 1, cloth(.16, 300, 1800)), (0, .5, pat())), -13, .1, "the fist closes"); put(4.50, cloth(.35, 200, 900), -20, 0, "the skin tightens")
for i, q in enumerate((4.853, 5.074, 5.184, 5.294)): put(q, add(.16, (0, 1, cloth(.08, 900, 4200)), (0, .6, tick(.62 + .05 * i))), -11, .05, "the scar gives")
# 6 the shutters
put(5.60, add(.16, (0, 1, wood(.8)), (.05, .8, wood(.9)), (.10, .9, wood(.8))), -13, .5, "the shutters rattle"); put(5.735 - .004, slam(), -6, .5, "they burst open", .28); put(5.73, wind(1.75, 5, .04, .8), -8, .2, "the gust"); put(6.00, whoosh(.16, 300, 1900, .25), -13, -.5, "the candle is out"); put(5.98, whoosh(.55, 200, 2400, .5), -9, 0, "out of the window")
# 7 the town and its name
put(6.60, wind(2.2, 8, .3, .3), -18, 0, "high air"); put(7.0588 - .004, add(1.1, (0, 1, boom(44, 1., .6)), (0, .5, knock(.6))), -7, 0, "the title", .30); put(7.12, flutter(.9, 10, 3), -17, -.4, "crows go up")
for q, l in ((7.50, -18), (7.941, -16), (8.16, -15), (8.27, -13)): put(q, creak(.13, 190, 240, int(q * 100)), l, .35, "the loose letter")
put(8.3824, add(.16, (0, 1, wood(1.2)), (0, .6, tick(.7))), -8, .35, "it is out"); put(8.40, whoosh(.2, 200, 1500, .9), -13, .3, "it falls"); put(8.60, add(.4, (0, 1, snowstep(4, .3)), (0, .8, boom(70, .25, .3))), -8, .2, "into the snow")
exec(open(F + "/tools/mix_town.py").read()) if os.path.exists(F + "/tools/mix_town.py") else None
if LEN > 15: exec(open(F + "/tools/mix_rest.py").read())
G = db(GAIN); x = (song + nar + fx) * G; up = resample_poly(x, 4, 1, axis=0); pk = np.abs(up).max(1); hot = pk.reshape(-1, 4).max(1)
lim = np.minimum(1, db(-1.9) / np.maximum(hot, 1e-9)); lim = uniform_filter1d(minimum_filter1d(lim, 385), 193); redu = 20 * np.log10(lim.min()); x = x * lim[:, None]; tp = 20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max()); assert tp <= -1.6, tp
out = np.abs(g[:, 0] - 1) < 1e-12; out &= t > J["end"] + .5; out &= np.abs(fx).max(1) == 0; out &= lim > .99999; free = (t > J['end'] + .26) & (lim > .99999); same = np.abs(x[free] / G - nar[free] - fx[free] - mus[free]).max(); sf.write(F + "/audio/film_mix.wav", x, SR, subtype="PCM_24")
sp = (t > .05) & (t < J["end"]); v2 = bp(nar[sp].mean(1), 300, 4000); m2 = bp((song + fx)[sp].mean(1), 300, 4000); wv = int(.05 * SR); ev, em = (np.sqrt(np.convolve(q ** 2, np.ones(wv) / wv, "same")) for q in (v2, m2)); on = ev > .15 * ev.max(); snr = 20 * np.log10(ev[on] / em[on]); fr = 20 * np.log10(np.sqrt((fx ** 2).mean()) / np.sqrt((song ** 2).mean()))
tail = 20 * np.log10(np.sqrt((x[-int(.5 * SR):] ** 2).mean()) / np.sqrt(((mus * G)[-int(.5 * SR):] ** 2).mean()))
rep = [f"{N} samples = {N / SR:.3f} s, {M.integrated_loudness(x):.2f} LUFS, true peak {tp:.2f} dBTP, song gain {GAIN:+.2f} dB, deepest safety limiting {redu:.2f} dB on {(lim < .99).mean() * 100:.2f} % of the time", f"from {J['end'] + .26:.2f} s to the end the song under the effects is the approved WAV at that one gain: largest deviation {same:.1e}", f"narration {J['start']:.2f}-{J['end']:.2f} s, speech band of the song {-20 * np.log10(gb[int(2 * SR), 0]):.1f} dB back (after the drop {-20 * np.log10(gb.min()):.1f}), everything else {-20 * np.log10(gr[int(2 * SR), 0]):.1f} ({-20 * np.log10(gr[int(5 * SR), 0]):.1f}); voice against song in the speech band 300-4000 Hz while he speaks: median {np.median(snr):+.1f} dB, weakest tenth {np.percentile(snr, 10):+.1f} dB", f"effects {fr:.1f} dB under the song; the last half second is {tail:+.2f} dB against the song alone (no fade, no closing sound)"] + [f"{a:7.3f}  {b:+.0f} dB  {c}" for a, b, c in sorted(log)]
aft = t[sp][on] > DROP; rep[2] += f"; after the drop median {np.median(snr[aft]):+.1f} dB, weakest tenth {np.percentile(snr[aft], 10):+.1f} dB"
open(F + "/audio/mix_report.txt", "w").write("\n".join(rep) + "\n"); print("\n".join(rep[:4]))
