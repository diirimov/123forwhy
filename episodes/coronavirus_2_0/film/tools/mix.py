"""python3 tools/mix.py : the film's sound = the finished song (../../music/full/CORONAVIRUS_2_0_MUSIC.wav), ducked only under the narrator's one line, + quiet effects made here, on the song's own hits.
Outside the ducked window and the effects the song is sample-identical to its WAV times one fixed gain. No voices are synthesised: every sneeze in the film is an instrument. -> audio/film_mix.wav, audio/mix_report.txt"""
import os, json, subprocess, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
from scipy.ndimage import minimum_filter1d, uniform_filter1d
H = os.path.dirname(os.path.abspath(__file__)); F = H + "/.."; SR = 48000; mus, _ = sf.read(F + "/../music/full/CORONAVIRUS_2_0_MUSIC.wav"); N = round(3976 / 60 * SR); assert 0 <= len(mus) - N < 200; _k = np.linspace(0, 1, 480)[:, None]; _e = mus[-480:].copy(); mus = mus[:N].copy(); mus[-480:] = mus[-480:] * (1 - _k) + _e * _k  # the song is 2 ms longer than the last frame: slide its true end under the last 10 ms, so that the loop has no step

M = pyln.Meter(SR); db = lambda x: 10 ** (x / 20); B = 60 / 134; T0 = .6716; T = lambda bar, s: (lambda g: (lambda e_, q: T0 + (e_ + (q * .53 if q <= 1 else .53 + (q - 1) * .47)) * B / 2)(g // 2, g - 2 * (g // 2)))((bar - 1) * 16 + s); t = np.arange(N) / SR; r = np.random.default_rng(1978); nz = lambda n: r.standard_normal(n); e = lambda n, d: np.exp(-np.arange(n) / (d * SR))
bp = lambda x, lo=None, hi=None, o=2: sosfilt(butter(o, [lo, hi] if lo and hi else (lo or hi), "band" if lo and hi else "high" if lo else "low", fs=SR, output="sos"), x, axis=0)
lufs = lambda x: M.integrated_loudness(np.pad(x, ((0, max(0, int(.42 * SR) - len(x))), (0, 0))) if x.ndim == 2 else np.pad(x, (0, max(0, int(.42 * SR) - len(x)))))
# ---- the narrator (tools/narrator.py): the take as it came from the model, brought to level; no whisper, no room, no effect
v24, r24 = sf.read(F + "/audio/narration_raw_24k.wav"); J = json.loads(open(F + "/src/cv_narr.js").read().split("NARR = ")[1].strip().rstrip(";")); v = np.pad(resample_poly(v24, SR // r24, 1), (round(J["start"] * SR), 0)); v = np.pad(v, (0, N))[:N]; v *= db(-11.9 - lufs(v[int(J["start"] * SR):int(J["end"] * SR)]))
for _ in range(2): need = np.minimum(1, .50 / (np.abs(v) + 1e-9)); v = v * uniform_filter1d(minimum_filter1d(need, 481), 241)
nar = np.stack([v, v], 1); DUCK = 7.0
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
# 1 the crate. Everything here stays low and soft: the word "dropped" is on the same instant
put(.30, glass(1.5), -20, 0, "the spoon against the bowl"); put(.80, add(.5, (0, 1, boom(70, .3, .9)), (.02, .6, crunch(3))), -11, 0, "the ceiling gives way"); put(1.000, add(.9, (0, 1, boom(44, .8, .35)), (.01, .5, knock(.7)), (.05, .2, wood(.7))), -6, 0, "the crate lands on the table"); put(1.10, bp(dust(1.1, 2), None, 4200), -20, .1, "plaster comes down"); put(2.36, glass(1.35), -19, 0, "the spoon goes back into the bowl")
put(T(3, 0) - .004, add(1.1, (0, 1, boom(50, .7, .7)), (.0, .8, crunch(5)), (.03, .8, wood(.6)), (.07, .6, wood(.8)), (.12, .4, wood(1.1)), (.16, .5, crunch(6))), -6, 0, "the crate bursts", .30); put(T(3, 3), boom(60, .4, .4), -9, 0, "2.0 is stamped"); put(4.95, add(.6, (0, 1, wood(.9)), (.11, .6, wood(1.1)), (.19, .5, wood(1.3)), (.33, .3, wood(1.0))), -17, .3, "planks land"); put(T(3, 8), add(.4, (0, 1, glass(1.1)), (.05, .5, glass(1.5))), -14, .2, "the crown is back on")
put(T(4, 0) + .02, add(.35, (0, 1, modal([(520, 1, .05), (1240, .5, .06), (2100, .2, .04)], .3, .4, 200)), (.05, .3, wood(1.4))), -9, -.4, "a bowl becomes a helmet"); put(6.60, dust(.5, 8), -20, -.4, "cereal")
# the painters' scenes
# the character select
for s in (0, 3, 6, 8): put(T(5, s), add(.25, (0, 1, wood(1.2)), (.01, .5, blip(660 + 40 * s, .12))), -14, .35, "a stat fills up")
# one headline, zero reading
put(T(6, 3), boom(58, .4, .3), -13, 0, "2.0, says the headline"); put(T(6, 4), whoosh(.42, 300, 3800, .8), -13, 0, "through the telephone"); put(T(6, 8), add(.6, (0, 1, click(230)), (.02, .7, whoosh(.45, 700, 5200, .25))), -8, .1, "shared"); 
for s in (11, 14): put(T(6, s), pop(), -17, -.3, "a heart")
# the block of flats
for i, s in enumerate((0, 3, 6, 8, 10, 11, 12, 13, 14)): put(T(7, s), click(150 + 12 * i), -14, -.5 + .12 * i, "a light goes on")
# the bus stop
put(T(8, 0) + .06, hum(1.4, 100, (1, .4, .3, .2)), -16, .1, "the lamp of the bus stop"); put(T(8, 10), add(.4, (0, 1, cloth(.3, 260, 2200)), (.06, .6, knock(1.1)), (.13, .4, knock(1.2))), -10, 0, "six people step away"); put(T(8, 13), cloth(.16, 400, 3000), -13, 0, "six heads")
# the supermarket
put(T(9, 0), squeak(1150, .42, 3), -15, -.3, "the wheels of the cart"); put(T(9, 0) + .35, roll_(.75, 4), -13, -.1, "it drifts"); put(T(9, 8), add(.6, (0, 1, metal(1.4, .6)), (.05, .4, metal(1.7, .5))), -11, -.3, "the cart stops")
for q in (11, 12, 13): put(T(9, q), glass(1.0 + .06 * (q - 11)), -14, .4, "legendary")
for i in range(4): put(T(10, 4 * i + 2), cloth(.22, 260, 1700), -12, (-1) ** i * .25, "tug of war")
for i in range(8): put(T(11 + i // 4, 4 * (i % 4)), add(.2, (0, 1, boom(74, .2, .3)), (.0, .3, cloth(.08, 400, 2600))), -15, (-1) ** i * .2, "the conga")
put(T(12, 6), add(.4, (0, 1, boom(120, .14, .6)), (.14, .6, boom(130, .12, .6)), (.24, .4, boom(140, .1, .6))), -15, .1, "a roll hops"); put(T(12, 9), roll_(.70, 9), -10, 0, "it unrolls")
# 2020
put(T(13, 0) - .02, add(.4, (0, 1, click(90)), (.04, .5, metal(2.2, .2)), (.0, .4, whoosh(.3, 400, 3000, .1))), -9, 0, "the tape goes in"); put(T(13, 8), blip(440, .2), -15, 0, "somebody stands up"); put(T(13, 14), click(200), -14, .1, "leave the meeting")
for i, (b, s) in enumerate(((14, 0), (14, 3), (14, 6), (14, 8), (14, 10), (14, 12), (14, 14))): put(T(b, s) + (.0, .03, .012, .04, .02, .035, .01)[i], pan_((1, 1.26, .84, 1.5, 1.12, .94, 1.33)[i]), -14, (-.4, .4, .1, -.2, .5, -.5, 0)[i], "pots and pans")
for i, s in enumerate((0, 3, 6, 8)): put(T(15, s), snip(1 + .04 * i), -9, .1, "snip")
put(27.62, cloth(.22, 500, 3200), -13, -.2, "a coat pocket"); put(28.02, cloth(.10, 1800, 7000), -14, 0, "a sweet"); put(28.18, cloth(.14, 900, 5200), -13, 0, "the mask"); put(28.60, add(.2, (0, 1, squeak(900, .06, 5)), (.06, .6, pop())), -13, .1, "the elastic")
put(T(17, 0) - .02, add(.35, (0, 1, click(80)), (.0, .6, boom(60, .3, .4))), -8, 0, "the tape stops")
# the store
for i, (b, a1, a2) in enumerate(((19, 2, 5), (19, 10, 13), (20, 2, 5))): put(T(b, a1), add(.4, (0, 1, knock(1.1)), (.0, .5, wood(1.5))), -9, -.1, "an offer"); put(T(b, a2), add(.4, (0, 1, click(170)), (.02, .8, glass(.9)), (.08, .5, glass(1.2))), -12, .3, "the price gun")
put(T(20, 8), add(.8, (0, 1, creak(.3, 300, 420, 71)), (.12, .8, glass(.8)), (.2, .6, glass(1.0))), -8, 0, "all of 2020")
# the doctor
put(T(25, 0), creak(.26, 240, 330, 63), -14, -.3, "the door"); put(T(25, 8), click(120), -7, .4, "the light switch"); put(44.74, add(.3, (0, 1, cloth(.2, 900, 5200)), (.08, .5, knock(1.2))), -11, 0, "the report on the desk")
for s_, p in ((8, -.1), (13, .4)): put(T(26, s_), wood(1.9), -12, p, "her pen on the board")
put(47.29, knock(1.0), -10, -.4, "one picture"); put(47.58, knock(1.08), -10, .4, "another picture"); put(48.13, wood(.9), -10, 0, "not the same"); put(49.08, add(.3, (0, 1, cloth(.12, 600, 4200)), (.02, .8, boom(90, .2, .5))), -9, 0, "the folder is closed"); put(50.17, cloth(.10, 300, 2000), -13, .1, "her hand stops her shoulder"); put(50.54, add(.5, (0, .5, roll_(.35, 12)), (.02, .7, wood(1.6)), (.10, .5, wood(1.8)), (.17, .4, wood(1.7))), -13, .5, "the blinds go up")
# the street
for b in (29, 30, 31): [put(T(b, s), add(.2, (0, 1, boom(82, .2, .5)), (.012, .5, knock(1.5)), (.02, .4, knock(1.7))), -13, 0, "twelve pairs of shoes") for s in (0, 6)]
for i, s in enumerate((10, 11, 12, 13)): put(T(32, s), blip(988 * (1, 1.122, 1, 1.26)[i], .12), -15, (-.5, .3, -.1, .5)[i], "telephones")
# the dance
put(T(21, 0), add(.8, (0, 1, click(90)), (.0, .5, whoosh(.7, 200, 3000, .1))), -11, 0, "the living room is a dance floor")
for s in (0, 6): put(T(23, s), add(.3, (0, 1, knock(.8)), (.004, .4, cloth(.12, 300, 2200))), -11, -.3, "his feet")
put(T(24, 0) + .05, cloth(.3, 300, 2600), -14, 0, "everybody ducks"); put(T(24, 12), creak(.34, 210, 330, 61), -10, .6, "a door"); 
# uninstall
for s, q in ((3, 0), (6, 1)): put(T(33, s), blip(523 * 2 ** (q * 2 / 12), .09), -12, 0, "down the list")
put(T(33, 8), add(.3, (0, 1, blip(392, .16)), (0, .5, click(160))), -10, 0, "it finds 2020"); put(T(34, 0) + .02, add(.25, (0, 1, blip(330, .12)), (.07, 1, blip(294, .16))), -11, 0, "are you sure"); put(T(34, 6) + .1, blip(660, .07), -16, -.3, "yes, says the cursor"); put(T(34, 8), add(.4, (0, 1, click(120)), (0, .8, boom(70, .3, .3))), -7, -.2, "click")
for i, s in enumerate((0, 3, 6, 8, 11, 14)): put(T(35, s), fizz(.42, 40 + i), -17, .35, "pixels")
put(T(36, 8), add(.5, (0, 1, blip(784, .3)), (.0, .7, blip(1047, .3))), -13, 0, "a hundred percent"); put(T(36, 8) + .32, add(.6, (0, 1, glass(.95)), (.24, .5, glass(1.0)), (.42, .3, glass(1.05))), -8, .35, "the crown lands on the rug"); put(65.95, glass(1.5), -18, 0, "the spoon")
fx *= 1.0; x = mus * g + nar + fx; G = db(-14.0 - M.integrated_loudness(x)); x = x * G; up = resample_poly(x, 4, 1, axis=0); pk = np.abs(up).max(1); hot = pk.reshape(-1, 4).max(1)
lim = np.minimum(1, db(-1.5) / np.maximum(hot, 1e-9)); lim = uniform_filter1d(minimum_filter1d(lim, 385), 193); redu = 20 * np.log10(lim.min()); x = x * lim[:, None]; tp = 20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max()); assert tp <= -1.3, tp
out = np.ones(N, bool); out[:int((J["end"] + .8) * SR)] = False; out &= np.abs(fx).max(1) == 0; out &= lim > .99999; same = np.abs(x[out] - mus[out] * G).max(); sf.write(F + "/audio/film_mix.wav", x, SR, subtype="PCM_24"); sf.write(os.environ.get("CORONA_TMP", "/tmp") + "/fx_only.wav", np.clip(fx * G, -1, 1), SR, subtype="PCM_24")
sp = (t > .32) & (t < 3.2); v2 = bp(nar[sp].mean(1), 300, 4000); m2 = bp((mus * g)[sp].mean(1), 300, 4000)
rep = [f"{N} samples = {N / SR:.3f} s, {M.integrated_loudness(x):.2f} LUFS, true peak {tp:.2f} dBTP, song gain {20 * np.log10(G):+.2f} dB, deepest safety limiting {redu:.2f} dB on {(lim < .99).mean() * 100:.2f} % of the time", f"song untouched where nothing is laid over it ({out.mean() * 100:.0f} % of the film): max deviation {same:.2e}", f"narration {J['start']:.2f}-{J['end']:.2f} s, song ducked {DUCK:.1f} dB there; voice over song 300-4000 Hz: {20 * np.log10(v2.std() / m2.std()):.1f} dB"] + [f"  {a:7.3f}  {b}  {l:+.1f} LU" for a, b, l in sorted(log)]
open(F + "/audio/mix_report.txt", "w").write("\n".join(rep) + "\n"); print("\n".join(rep[:3]))
