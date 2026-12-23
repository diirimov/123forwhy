"""python3 tools/film_mix.py [DUR]: the film's sound. The locked soundtrack (its shouts a little forward), ducked only under the narrator; sound effects
placed on the frames where things happen, kept under the music by a window-by-window ceiling. -> assets/voice/PREVIEW_MIX.wav, sfx/SFX_EVENTS.md
Sources: the wood, boots, claps and breaths of the soundtrack's own library (real recordings, CC0 / CC BY 4.0), laughs supplied by the user for KURU."""
import sys, os, json, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
H = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); MS = os.path.normpath(f"{H}/../music/full"); sys.path.insert(0, f"{MS}/source")
import jf_inst as F, jl_inst as J
SR = 48000; DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 15.0; N = int(round(DUR * SR)); JB = 60 / 136; rng = np.random.default_rng(1878); S = np.zeros((N + 2 * SR, 2)); LOG = []
stp = lambda bar, s: (bar - 1) * 4 * JB + (s // 2 * 2 + (1.03 if s % 2 else 0)) * JB / 4
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], "band", fs=SR, output="sos"), x, axis=0)
def lp(x, hi, o=2): return signal.sosfilt(signal.butter(o, hi, "low", fs=SR, output="sos"), x, axis=0)
def lvl(x, w=.1): e = np.convolve((x if x.ndim == 1 else x.mean(1)) ** 2, np.ones(int(w * SR)) / int(w * SR), "same"); return np.sqrt(e.max()) + 1e-9
def put(t, x, db, pan=0., what="", ahead=0.):
    if t >= DUR: return
    x = x / lvl(x) * 10 ** (db / 20); y = np.stack([x * np.cos((pan + 1) * np.pi / 4) * 1.41, x * np.sin((pan + 1) * np.pi / 4) * 1.41], 1) if x.ndim == 1 else x; o = int(max(t - ahead, 0) * SR); m = min(len(y), len(S) - o); S[o:o + m] += y[:m]; LOG.append((t, what, db, pan))
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(t / a, 1) * np.exp(-np.maximum(t - a, 0) / d)
def whoosh(d=.28, lo=250, hi=2600): n = int(d * SR); w = rng.normal(0, 1, n) * np.sin(np.linspace(0, np.pi, n)) ** 2; return bp(w, lo, hi)
def cloth(d=.12): n = int(d * SR); return bp(rng.normal(0, 1, n) * env(n, .015, d * .35) * (1 + .6 * np.sin(np.arange(n) / SR * 2 * np.pi * 37)), 900, 6000)
def squelch(): n = int(.22 * SR); return bp(rng.normal(0, 1, n) * env(n, .006, .05), 180, 1400) + .5 * bp(rng.normal(0, 1, n) * env(n, .05, .04), 1200, 3800)
def splash(d=.7, bright=1.): n = int(d * SR); w = rng.normal(0, 1, n) * env(n, .02, d * .28); y = bp(w, 700, 7000 * bright); k = np.zeros(n); [k.__setitem__(slice(i, min(i + 900, n)), k[i:min(i + 900, n)] + np.sin(2 * np.pi * (700 + 1700 * rng.random()) * np.arange(min(900, n - i)) / SR) * np.exp(-np.arange(min(900, n - i)) / 190) * rng.random()) for i in rng.integers(0, n - 1000, 26)]; return y + .10 * k
def land(n=1, k=0): y = F.boots(1., k, n=n); m = squelch(); y = y.copy(); y[:len(m)] += .10 * m[:, None] / lvl(m) * lvl(y); return y
def breath(kind, d, pitch=0.): return F.breath(kind, 1., d, pitch)
def clap1(k): return J.clap(1., idx=k, n=1)
LA = {n: (lambda q: q[0] if q[0].ndim == 1 else q[0].mean(1))(sf.read(f"{H}/assets/sfx/{n}.wav")) for n in ("group_laugh", "uncontrollable_laugh", "contagious_giggle")}
def laugh(n, a, b, far=0): x = LA[n][int(a * SR):int(b * SR)].copy(); f = int(.03 * SR); x[:f] *= np.linspace(0, 1, f); g = min(int(.22 * SR), len(x) // 3); x[-g:] *= np.cos(np.linspace(0, np.pi / 2, g)) ** 2; x = signal.sosfilt(signal.butter(2, 120, "high", fs=SR, output="sos"), x); return lp(x, 2200, 1) if far else x
B = lambda n: n * JB
# ---- 1 the axe, the shout, the jump
put(0.0, F.axe(1., 1), -13, .25, "axe splits the billet"); put(.30, F._w("plank", 2, -3, .2), -25, .1, "half a billet falls"); put(.36, F._w("plank", 1, -5, .2), -25, .45, "the other half falls"); put(.17, cloth(), -31, 0, "shirt"); put(.20, breath("gasp_m", .26), -23, .05, "gasp"); put(.40, whoosh(.32), -29, 0, "leaves the ground"); put(B(2), land(2, 1), -15, 0, "lands"); put(B(2) + .02, cloth(.16), -30, 0, "clothes settle"); put(B(3), F._w("mid", 1, -9, .07), -28, -.45, "the hat comes down")
for t, k, d, l in ((1.25, "puff2", .22, -27), (1.66, "puff4", .24, -28), (1.95, "min1", .16, -31), (2.24, "puff1", .22, -29), (2.62, "min2", .16, -32), (2.82, "puff3", .24, -30)): put(t, breath(k, d), l, .05, "breath")
# ---- 2 CLAP!
C1, C2, C3 = stp(2, 14), stp(3, 12), stp(3, 14)
for k, c in enumerate((C1, C2, C3)): put(c, clap1(k + 2), -14, 0, "his hands clap"); put(c - .10, whoosh(.14, 400, 3000), -32, 0, "sleeves")
put(3.52, laugh("contagious_giggle", .45, 1.35, 1), -27, .55, "a snigger behind him"); put(5.12, laugh("group_laugh", .10, 1.55), -17.5, -.12, "they laugh"); put(B(13), F._w("cajon", 1, 2, .14), -24, .2, "hand on his belly")
# ---- 3 the second jump
put(6.30, breath("puff5", .3), -26, .05, "breathes out"); put(6.655, breath("gasp_m", .22, 1.5), -23, .05, "gasp"); put(6.70, whoosh(.34), -28, 0, "leaves the ground"); put(B(16), land(2, 4), -14, 0, "lands on one hand"); put(B(16) + .03, clap1(7) * .8, -25, -.2, "palm on the mud"); [put(B(16) + .12 + .05 * i, F._w("light", i, 5 + i % 3, .05), -36 - i, -.6 + .24 * i, "chips") for i in range(5)]
put(7.12, laugh("group_laugh", 5.35, 7.35, 1), -23.5, -.35, "they laugh, far away"); [put(t, breath(k, d), l, 0, "he breathes too fast") for t, k, d, l in ((7.46, "puff2", .2, -25), (7.72, "min1", .15, -28), (7.96, "puff6", .2, -25), (8.22, "min2", .15, -28), (8.46, "puff4", .2, -25))]
# ---- 4 the old man
n = int(2.4 * SR); cr = np.zeros(n); r2 = np.random.default_rng(5)
for i in r2.integers(0, n - 800, 46): k = r2.integers(120, 700); cr[i:i + k] += r2.normal(0, 1, k) * np.exp(-np.arange(k) / (k / 5)) * r2.random() ** 2
cr = bp(cr, 900, 7000) + .35 * lp(r2.normal(0, 1, n), 260); put(B(20), cr, -34, .5, "fire"); put(9.36, breath("min2", .2, 3), -35, .1, "a sip"); put(10.235, breath("gasp_m", .2, 3), -24, 0, "gasp"); put(10.29, whoosh(.2), -29, 0, "leaves the ground"); put(B(24), land(1, 7), -16, 0, "lands"); n = int(.7 * SR); put(10.70, bp(rng.normal(0, 1, n) * env(n, .05, .2), 2500, 9000), -34, .5, "coffee on the coals"); put(10.94, F.clang(1., 6, 3, .22), -23, .4, "the mug"); put(10.985, F.clang(1., 9, 4, .16), -29, .45, "the mug"); put(10.62, laugh("contagious_giggle", .52, 1.45), -22, -.5, "the boy laughs")
# ---- 5 the camp
n = int(4.2 * SR); put(B(25), lp(np.random.default_rng(3).normal(0, 1, n), 420) * (1 + .3 * np.sin(np.arange(n) / SR * 1.7)), -40, 0, "wind in the pines")
for i in range(9):
    t = B(25) + i * JB; m = int(.30 * SR); put(t, bp(rng.normal(0, 1, m) * np.sin(np.linspace(0, np.pi, m)) ** .7 * (1 + .8 * np.sign(np.sin(np.arange(m) / SR * 2 * np.pi * 62))), 1100, 5200), -38, .12, "crosscut saw")
for i, t in enumerate(np.arange(np.ceil(11.03 / JB), 31) * JB): put(t, F.boots(1., i + 20, n=1), -30, .1, "his steps")
for t in (11.7, 12.6, 13.3): put(t, F._w("light", int(t * 10), -7, .06), -37, .1, "pails creak")
put(13.73, breath("gasp_m", .22, .7), -24, .05, "gasp"); put(13.765, splash(.62), -20, -.1, "water leaves the pails"); put(B(32), land(3, 9), -14, .02, "two men land"); put(B(32) + .02, splash(.8, .8), -21, .15, "water comes down"); put(14.42, F._w("log", 0, -2, .2), -22, -.4, "a pail"); put(14.546, F._w("log", 1, 0, .2), -23, .5, "the other pail"); put(14.62, F._w("log", 0, 1, .14), -30, -.4, "a pail rolls"); put(14.16, laugh("uncontrollable_laugh", 7.52, 8.75), -19.5, .45, "the shouter laughs"); put(14.45, breath("puff2", .24), -26, .05, "breath")
# ---------------------------------------------------------------- mix
NAME = "JUMPING_FRENCHMEN_V2_FULL_SOUNDTRACK"; m, _ = sf.read(f"{MS}/{NAME}.wav"); m = m[:N].copy(); v, _ = sf.read(f"{MS}/{NAME.replace('SOUNDTRACK', 'VOICES')}.wav"); v = v[:N]; nar, _ = sf.read(f"{H}/assets/voice/narration.wav"); I = json.load(open(f"{H}/assets/voice/narration.json"))
g = np.zeros(N); s0, s1 = int((I["start"] - .02) * SR), int(I["end"] * SR); at, rl = int(.10 * SR), int(.13 * SR); g[s0:s1] = 1; g[s0 - at:s0] = .5 - .5 * np.cos(np.linspace(0, np.pi, at)); g[s1:s1 + rl] = .5 + .5 * np.cos(np.linspace(0, np.pi, rl)); DUCK = 6.0
bed = (m + .38 * v) * (10 ** (-DUCK * g / 20))[:, None]; V = np.zeros(N); i = int(I["start"] * SR); q = min(len(nar), N - i); V[i:i + q] = nar[:q]; fx = S[:N] * (10 ** (-3.0 * g / 20))[:, None]
Mt = pyln.Meter(SR); kw = lambda x: np.stack([Mt._filters["high_shelf"].apply_filter(Mt._filters["high_pass"].apply_filter(x[:, c])) for c in (0, 1)], 1); w = int(.4 * SR); pw = lambda x: 10 * np.log10(uniform_filter1d((kw(x) ** 2).sum(1), w) + 1e-12)
MARGIN = 8.0; over = np.maximum(0, pw(fx) - (pw(bed) - MARGIN)); fx = fx * (10 ** (-uniform_filter1d(over, int(.05 * SR)) / 20))[:, None]
mix = (bed + V[:, None] + fx) * 10 ** (-.8 / 20); up = np.abs(signal.resample_poly(mix, 4, 1, axis=0)).max(1)[:N * 4].reshape(-1, 4).max(1); need = np.minimum(1, 10 ** (-1.5 / 20) / np.maximum(up, 1e-9)); k = int(.004 * SR); lim = uniform_filter1d(minimum_filter1d(need, 2 * k + 1), k); mix *= lim[:, None]
fd = int(.10 * SR); mix[-fd:] *= (.5 + .5 * np.cos(np.linspace(0, np.pi, fd)))[:, None]
sf.write(f"{H}/assets/voice/PREVIEW_MIX.wav", mix, SR, subtype="PCM_24"); os.makedirs(f"{H}/sfx", exist_ok=True); sf.write(f"{H}/sfx/sfx_stem.flac", fx * .8, SR, subtype="PCM_24")
open(f"{H}/sfx/SFX_EVENTS.md", "w").write("# Sound effects\n\n| Time (s) | What | Level (dB, before the ceiling) | Pan |\n|---|---|---|---|\n" + "\n".join(f"| {t:.3f} | {a} | {b:.1f} | {p:+.2f} |" for t, a, b, p in sorted(LOG)) + "\n")
b2 = lambda x, lo, hi: np.sqrt(np.mean(signal.sosfilt(signal.butter(4, [lo, hi], "band", fs=SR, output="sos"), x)[s0:s1] ** 2)); L = Mt.integrated_loudness
print("mix LUFS %.2f, true peak %.2f dBTP, limiter %.2f dB | narration %.1f LUFS, %+.1f dB over the bed in 300-3400 Hz, %+.1f in 1-5 kHz | sfx %.1f LUFS, ceiling took at most %.1f dB" % (L(mix), 20 * np.log10(np.abs(signal.resample_poly(mix, 4, 1, axis=0)).max()), 20 * np.log10(lim.min()), L(np.stack([V, V], 1)), 20 * np.log10(b2(V, 300, 3400) / b2(bed.mean(1), 300, 3400)), 20 * np.log10(b2(V, 1000, 5000) / b2(bed.mean(1), 1000, 5000)), L(fx), over.max())); d = pw(bed) - pw(fx); print("music over sfx, per 0.5 s:", [round(float(d[int(t * SR)]), 1) for t in np.arange(.25, DUR, .5)])
