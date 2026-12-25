"""python3 tools/mix.py : the sound of the film -> audio/film_mix.wav, audio/mix_report.txt
1. The approved song from sample 0 with the approved narrator line on it, made exactly like B_COUNTDOWN_TO_ZERO_WITH_NARRATOR.wav (same take, same places, same duck, same gain -1.5 dB). Checked here against that file.
2. The bird: it says its numbers with two mouths on one pitch (music/demos_abc/source/birdvoice.py, unchanged; the new words are spoken once and kept in audio/bird_raw_24k.npz). While it speaks the speech band of the song steps back 7 dB.
3. Quiet effects on the pictures. No other voices, no screams. The four silent beats of the song stay silent.
Where nobody speaks and nothing happens the film is the song again, sample for sample, times one fixed gain."""
import os, sys, json, numpy as np, soundfile as sf, pyloudnorm as pyln
F = os.path.dirname(os.path.abspath(__file__)) + "/.."; D = F + "/../music/demos_abc/source"; sys.path[:0] = [D, F + "/../music/full"]
import narrate as NA, birdvoice as BV
from studio import nn, hz
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly, fftconvolve, firwin
from scipy.ndimage import minimum_filter1d, uniform_filter1d
SR = 48000; GAIN = -1.5; M = pyln.Meter(SR); db = lambda x: 10 ** (np.asarray(x) / 20); BPM = 39 * 240 / 67; J = 60 / BPM; bt = lambda n: n * J; st = lambda b, s: (b - 1) * 4 * J + s * J / 4
mus, _ = sf.read(F + "/../music/full/BIRD_FULL_SOUNDTRACK_67S.wav"); N = len(mus); t = np.arange(N) / SR; assert N == 67 * SR
r = np.random.default_rng(1327); nz = lambda n: r.standard_normal(n); e = lambda n, d: np.exp(-np.arange(n) / (d * SR))
bp = lambda x, lo=None, hi=None, o=2: sosfilt(butter(o, [lo, hi] if lo and hi else (lo or hi), "band" if lo and hi else "high" if lo else "low", fs=SR, output="sos"), x, axis=0)
lufs = lambda x: M.integrated_loudness(np.pad(x, ((0, max(0, int(.42 * SR) - len(x))), (0, 0))) if x.ndim == 2 else np.pad(x, (0, max(0, int(.42 * SR) - len(x)))))
split = lambda x, a, b: np.stack([fftconvolve(np.pad(x[:, c], 1200), firwin(2401, [a, b], pass_zero=False, fs=SR), "valid") for c in (0, 1)], 1)
# ---- 1. the narrator, as in the approved file
v, end, ps = NA.place(NA.dry(), BPM, 11.5); v = np.pad(v, (0, N - len(v))); v *= db(-10.6 - M.integrated_loudness(v[: int(end * SR)]))
for _ in range(2): v = v * uniform_filter1d(minimum_filter1d(np.minimum(1, .60 / (np.abs(v) + 1e-9)), 481), 241)
q = np.random.default_rng(1327); k = np.arange(int(.4 * SR)) / SR; ir = np.stack([bp(q.standard_normal(len(k)) * np.exp(-k / .06), 200, 3400) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); nar = v[:, None] + np.roll(np.stack([fftconvolve(v, ir[:, c])[:N] for c in (0, 1)], 1) * db(-21), 600, 0); nar[int((end + .5) * SR):] = 0
d = np.interp(t, [0, end - .02, end + .23, 99], [1, 1, 0, 0]); d = d * d * (3 - 2 * d); band = split(mus, 250, 5000); song = np.where(d[:, None] > 0, band * db(-6.5 * d)[:, None] + (mus - band) * db(-3. * d)[:, None], mus)
ok, _ = sf.read(F + "/../music/demos_abc/B_COUNTDOWN_TO_ZERO_WITH_NARRATOR.wav"); base = song + nar
# ---- 2. the bird
SAY = [(bt(21), "three hundred and twelve", "B2", 1.30, 0), (bt(36), "three hundred and thirteen", "C3", 1.40, 0), (bt(44), "three hundred and twelve", "B2", 1.12, 0), (bt(64), "three hundred and eleven", "B2", 1.40, .8), (bt(68), "three hundred and four", "A2", 1.05, 0), (bt(72), "two hundred and eighty one", "G2", 1.20, 0), (bt(80), "two hundred and forty", "B2", 1.0, 0), (bt(88), "one hundred and seventy", "B2", 1.05, 0), (bt(96), "ninety", "C3", .62, 0), (bt(100), "forty", "B2", .62, 0), (bt(104), "fourteen", "B2", .72, 0), (bt(106), "thirteen", "B2", .72, 0), (bt(108), "twelve", "C3", .70, 0), (bt(110), "eleven", "C3", .70, 0)]
SAY += [(bt(112 + i), w, "B2", .41, .6) for i, w in enumerate("ten nine eight seven".split())] + [(st(30, 2 * i), w, n, .225, 1.2) for i, (w, n) in enumerate(zip("six five four three two one".split(), "B2 A2 G#2 F2 E2 D#2".split()))]
SAY += [(bt(138) - .02, "eight billion", "B2", .80, 1.4), (bt(140), "three hundred and twelve", "B2", 1.30, .6), (bt(145), "three hundred and eleven", "A2", .95, 0), (bt(148), "three hundred and ten", "B2", 1.18, .6)] + [(st(39, 2 * i), w, n, .225, 1.2) for i, (w, n) in enumerate(zip("nine eight seven six five four".split(), "B2 A2 G#2 F2 E2 D#2".split()))]
TXT = {"eight billion": ("Eight, billion.", .75), "three hundred and thirteen": ("Three hundred and thirteen.", .70)}      # these two are only understood when said a little slower
def raw():
    p = F + "/audio/bird_raw_24k.npz"; W = sorted({s[1] for s in SAY}); os.makedirs(F + "/audio", exist_ok=True)
    if not os.path.exists(p) or any("d_" + w not in np.load(p) for w in W):
        from kokoro_onnx import Kokoro
        K = Kokoro(BV.K + "/kokoro-v1.0.onnx", BV.K + "/voices-v1.0.bin"); deep = (.6 * K.get_voice_style("bm_lewis") + .4 * K.get_voice_style("am_onyx")).astype(np.float32); old = BV.takes(); o = {}
        for w in W:
            if "d_" + w in old: o["d_" + w], o["b_" + w] = old["d_" + w], old["b_" + w]
            else: o["d_" + w] = K.create(TXT.get(w, (w.capitalize() + ".",))[0], voice=deep, speed=TXT.get(w, (0, .80))[1], lang="en-gb")[0].astype(np.float32); o["b_" + w] = K.create(TXT.get(w, (w.capitalize() + ".",))[0], voice="af_nicole", speed=TXT.get(w, (0, .80))[1] + .15, lang="en-us")[0].astype(np.float32)
        np.savez_compressed(p, **o)
    return np.load(p)
json.dump([[round(a, 3), w, du] for a, w, n, du, lv in SAY], open(F + "/audio/voice_cues.json", "w")); RAW = raw(); bird = np.zeros((N + 2 * SR, 2)); act = np.zeros(N + 2 * SR)
for i, (t0, w, n, du, lv) in enumerate(SAY):
    o, lead = BV.number(RAW, w, nn(n), du, i); L = lufs(o[int(max(0, lead - .02) * SR): int((lead + max(du, .4)) * SR)]); o = o * db(-10.8 + lv - L)
    if du < .3: c = int((lead + 2.1 * J / 4) * SR); o = o[:c]; f = int(.02 * SR); o[-f:] *= np.linspace(1, 0, f)[:, None]
    j = int((t0 - lead) * SR); bird[j:j + len(o)] += o; act[j:j + int((lead + du) * SR)] = 1
bird = bird[:N]; act = np.convolve(act[:N], np.hanning(4800) / np.hanning(4800).sum(), "same"); q = np.random.default_rng(7); k = np.arange(int(1.6 * SR)) / SR; ir = np.stack([bp(q.standard_normal(len(k)) * np.exp(-k / .32), 180, 3200) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); bird = bird + np.stack([fftconvolve(bird[:, a], ir[:, a])[:N] for a in (0, 1)], 1) * db(-13)
hush = np.ones(N)                                                                  # the four beats of nothing: whatever still rings is gone 60 ms into them
for b in (4, 16, 30, 39): a, z = st(b, 12), st(b, 16); hush *= np.interp(t, [a + .01, a + .07, z - .004, z], [1, 0, 0, 1]) if b != 39 else np.interp(t, [a + .01, a + .07, 99], [1, 0, 0])
bird *= hush[:, None]
for _ in range(2): bird *= uniform_filter1d(minimum_filter1d(np.minimum(1, .55 / (np.abs(bird).max(1) + 1e-9)), 481), 241)[:, None]
b7 = split(song, 250, 4500); song = song - b7 * (1 - db(-7. * act))[:, None]
# ---- 3. effects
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
R5 = lambda b: [st(b, s) for s in (0, 5, 9, 12, 14)]; R6 = lambda b: [st(b, 2 * i) for i in range(6)]; R8 = lambda b: [st(b, 2 * i) for i in range(8)]
air = lambda d=1.0, seed=0: wind(d, seed, .12, .5)
def clack(s=1.): return add(.30, (0, 1, modal([(210 * s, 1, .030), (470 * s, .6, .020), (980 * s, .3, .010)], .25, .4, 110, 5200)), (.016, .4, wood(.8 * s)))    # horn on horn
def gone(): n = int(.30 * SR); u = np.arange(n) / n; return bp(nz(n), 500, 3600) * (1 - u) ** 2.4 * np.minimum(1, u / .03)                    # one of them goes out: a pinched wick
def shutter(): return add(.2, (0, 1, tick(1.0)), (.055, .8, tick(.8)), (.0, .3, wood(2.2)))
def key(): return add(.35, (0, 1, tick(.7)), (.09, .8, knock(1.7)))
# the drop: snow off every roof, birds; then its numbers
put(bt(16), boom(38, 1.4, .3), -13, 0, "drop 1: the snow falls off the roofs"); put(bt(16) + .05, whoosh(1.1, 200, 1800, .12), -17, .1, "powder"); put(bt(16) + .30, flutter(1.1, 10, 3), -21, -.4, "crows"); put(bt(17.5), flutter(.9, 12, 5), -23, .4, "crows")
for a, dd in ((bt(21), 1.7), (bt(36), .85), (bt(44), .85), (bt(64), 1.7), (bt(140), 1.7), (bt(148), 1.7)): put(a - .06, clack(.8), -17, -.1, "its beak parts"); put(a, air(dd, int(a * 10)), -21, -.2, "its breath")
for q_ in (R5(7)): put(q_, add(.14, (0, 1, wood(1.9)), (.004, .6, scrape(.10, int(q_ * 9)))), -14, .1, "a notch")
for q_ in (st(8, 0), st(8, 4), st(8, 8)): put(q_, scrape(.16, int(q_ * 7)), -21, .2, "the quill")
for q_ in (st(10, 8), st(10, 14)): put(q_, cloth(.3), -23, .1, "they turn")
for i in range(2): put(bt(40) + i * 2 * J, add(.7, (0, 1, scrape(.26, i)), (.30, .8, boom(70, .3, .9))), -14, .4, "earth on the grave")
put(st(12, 12), add(.6, (0, 1, boom(70, .3, .9))), -17, .3, "and again")
put(bt(48), fire(6.6, 14, 21), -22, 0, "their candles"); put(bt(48) + .3, cloth(.5, 300, 1800), -23, 0, "they bow")
for q_ in (st(15, 5), st(15, 9)): put(q_, creak(.32, 210, 160, int(q_ * 3)), -20, .5, "the shutter")
put(st(15, 12), slam(), -11, .5, "shut"); put(st(15, 14), key(), -13, .5, "the bolt")
for i, q_ in enumerate(R6(16)): put(q_, whoosh(.26, 260, 2400, .25), -19, (-.4, .4)[i % 2], "a day, a night")
put(bt(64), boom(40, 1.2, .3), -13, 0, "it starts to count down"); put(bt(64), wind(3.4, 7, .3, .6), -20, 0, "the storm gets up")
for q_ in R5(19): put(q_, gone(), -17, .1, "a name leaves the page")
for q_ in R8(20): put(q_, add(.14, (0, 1, pat()), (0, .4, cloth(.1))), -14, .0, "her hand: one, two, three")
put(bt(80), wind(3.6, 9, .3, .4), -21, .2, "wind in the street")
for i in range(8): put(st(21, 2 * i) + .02, snowstep(i, .22), -20, -.4 + .1 * i, "the priest walks along them")
for i in range(20): put(bt(88) + .18 + i * .066, tick(1.7 - .035 * i), -16, .5 - .05 * i, "a notch closes")
for q_ in R8(24): put(q_ + .05, gone(), -14, .2, "one of them is not in the eye any more")
put(bt(96), creak(.8, 120, 210, 4), -18, -.3, "the bell frame"); put(bt(97) + .1, creak(.7, 210, 130, 5), -19, .3, "the bell frame")
for i in range(24): put(bt(98) + i * J / 4 * 1.0 + .012 * ((i * 7) % 5), snowstep(30 + i, .17), -15 + 2 * (i % 4 == 0), -.6 + 1.2 * ((i * 5) % 9) / 8, "they run")
put(bt(98), wind(2.7, 11, .2, .3), -19, 0, "against the wind"); put(bt(104), wind(1.8, 12, .2, .4), -17, -.2, "the ridge")
for i in range(8): put(bt(104) + i * J / 2, snowstep(60 + i, .22), -20, -.5 + .1 * i, "six of them in the snow")
for i in range(4): put(R5(28)[i], cloth(.14, 400, 2000), -19, -.4 + .25 * i, "a hand takes a hand")
for q_ in R6(30): put(q_ + .05, gone(), -12, 0, "out")
put(bt(120), boom(33, 2.2, .35), -14, 0, "drop 2: nothing is there"); put(bt(120), whoosh(1.7, 160, 1700, .06), -12, 0, "the white"); put(bt(121), wind(5.4, 14, .8, 1.0), -18, 0, "wind over the empty valley")
for i, q_ in enumerate(R5(33) + R8(34)): put(q_, add(.12, (0, 1, tick(.62)), (0, .6, wood(1.2))), -13, (-.25, .25)[i % 2], "another age")
put(bt(136), shutter(), -9, 0, "2027: a phone takes the picture"); put(bt(136) + .1, wind(3.2, 16, .5, .5), -20, 0, "the mountain")
put(bt(144.5), gone(), -9, -.5, "the hiker"); put(bt(144.5) + .05, cloth(.2, 300, 1500), -18, -.5, "snow settles in the prints")
put(bt(147), tick(.55), -9, 0, "a light goes off")
put(st(38, 5), creak(1.0, 60, 88, 8), -17, 0, "it turns its head"); put(st(38, 5), flutter(1.1, 7, 9), -20, 0, "feathers")
fx *= hush[:, None]
# ---- together
y = (song + nar + bird + fx) * db(GAIN); up = resample_poly(y, 4, 1, axis=0); hot = np.abs(up).max(1).reshape(-1, 4).max(1); lim = uniform_filter1d(minimum_filter1d(np.minimum(1, db(-2.0) / np.maximum(hot, 1e-9)), 385), 193); y = y * lim[:, None]
sf.write(F + "/audio/film_mix.wav", y, SR, subtype="PCM_24"); sf.write(F + "/audio/voices_dry.wav", (nar + bird) * db(GAIN), SR, subtype="PCM_16")
b_ = base * db(GAIN); up = resample_poly(b_, 4, 1, axis=0); h2 = np.abs(up).max(1).reshape(-1, 4).max(1); l2 = uniform_filter1d(minimum_filter1d(np.minimum(1, db(-1.9) / np.maximum(h2, 1e-9)), 385), 193); dv = b_ * l2[:, None]; n = int(14.9 * SR); m = np.abs(dv[:n] - ok[:n]).max()
rest = (act < 1e-6) & (d < 1e-6) & (np.abs(nar).max(1) < 1e-9) & (np.abs(fx).max(1) < 1e-9) & (np.abs(bird).max(1) < 1e-9) & (lim > .99999); rep = [f"{N / SR:.3f} s, {M.integrated_loudness(y):.2f} LUFS, true peak {20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max()):.2f} dB, limiter at most {20 * np.log10(lim.min()):.1f} dB", f"narrator {0.05:.2f}-{end:.2f} s; song + narrator against the approved file, first 14.9 s: largest difference {20 * np.log10(m + 1e-12):.0f} dB", f"song untouched in {rest.mean() * 100:.0f} % of the film, largest deviation there {np.abs(y[rest] / db(GAIN) - mus[rest]).max() if rest.any() else 0:.1e}", f"silent beats: " + ", ".join(f"{20 * np.log10(np.abs(y[int((st(b, 12) + .15) * SR):int((st(b, 16) - .02) * SR)]).max() + 1e-9):.0f} dB" for b in (4, 16, 30, 39))]
b3 = sosfiltfilt(butter(4, [300, 4000], "band", fs=SR, output="sos"), np.stack([bird.mean(1), (song + fx).mean(1)], 1), axis=0); ee = np.sqrt(np.stack([np.convolve(b3[:, c] ** 2, np.ones(2400) / 2400, "same") for c in (0, 1)], 1))
rep.append("the bird over the song in the speech band, dB: " + ", ".join(f"{w.split()[-1]} {np.median(20 * np.log10(ee[a:b, 0][(on := ee[a:b, 0] > .2 * ee[a:b, 0].max())] / ee[a:b, 1][on])):+.0f}" for t0, w, n_, du, lv in SAY for a, b in [(int(t0 * SR), int((t0 + du) * SR))]))
print("\n".join(rep)); open(F + "/audio/mix_report.txt", "w").write("\n".join(rep) + "\n\neffects: time, level against the song, what\n" + "\n".join("%7.3f %4d  %s" % l for l in sorted(log)) + "\n")
