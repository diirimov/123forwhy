"""python3 tools/mix.py : the sound of the 15 s preview = the approved song with the narrator from sample 0 to 15.000 s, untouched, + a few very quiet effects of the pictures (about 17 dB and more under the song). No fade, no closing sound. -> audio/film_mix.wav, audio/mix_report.txt"""
import os, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly
F = os.path.dirname(os.path.abspath(__file__)) + "/.."; SR = 48000; mus, sr = sf.read(F + "/../music/full/BIRD_THE_COLLECTOR_67S_WITH_NARRATOR.wav"); assert sr == SR; N = 15 * SR; mus = mus[:N]; M = pyln.Meter(SR); db = lambda x: 10 ** (x / 20); r = np.random.default_rng(1349); nz = lambda n: r.standard_normal(n); e = lambda n, d: np.exp(-np.arange(n) / (d * SR))
bp = lambda x, lo=None, hi=None, o=2: sosfilt(butter(o, [lo, hi] if lo and hi else (lo or hi), "band" if lo and hi else "high" if lo else "low", fs=SR, output="sos"), x, axis=0)
lufs = lambda x: M.integrated_loudness(np.pad(x, ((0, max(0, int(.42 * SR) - len(x))), (0, 0))))
fx = np.zeros((N, 2)); log = []
def put(t0, y, lvl, pan=0., name=""):
    i = int(round(t0 * SR)); y = np.asarray(y)[:max(0, N - i)].copy(); ref = max(lufs(mus[i:i + max(len(y), int(.42 * SR))]), -20); gn = min(db(ref + lvl - lufs(np.stack([y, y], 1))), .10 / (np.abs(y).max() + 1e-9)); a = (pan + 1) * np.pi / 4; q = min(len(y) // 3, 200)
    if i + len(y) < N: y[-q:] *= np.linspace(1, 0, q)
    fx[i:i + len(y)] += np.outer(y * gn, [np.cos(a) * 1.414, np.sin(a) * 1.414]); log.append(f"{t0:6.3f}  {lvl:4d}  {name}")
cloth = lambda d=.35, lo=500, hi=3200: (lambda n: bp(nz(n), lo, hi) * np.sin(np.pi * np.arange(n) / n) ** 1.5)(int(d * SR))
step = lambda: (lambda n: bp(nz(n), 140, 900) * e(n, .020) + .35 * bp(nz(n), 900, 3200) * e(n, .035))(int(.2 * SR))
def crumbs(d, m, seed): n = int((d + .1) * SR); y = np.zeros(n); q = np.random.default_rng(seed); [y.__setitem__(slice(i, i + 900), y[i:i + 900] + a * bp(q.standard_normal(900), 400, 2400) * e(900, .0035)) for i, a in zip((q.random(m) ** 1.3 * d * SR).astype(int), q.random(m) ** 1.6)]; return y
def rustle(d, seed): n = int(d * SR); q = np.random.default_rng(seed); u = np.arange(n) / n; return bp(q.standard_normal(n), 900, 4600) * np.interp(u, np.linspace(0, 1, int(d * 26) + 2), q.random(int(d * 26) + 2) ** 2) * np.sin(np.pi * u) ** .6
def creak(d, f0, f1, seed): n = int(d * SR); q = np.random.default_rng(seed); u = np.arange(n) / n; ph = np.cumsum(f0 + (f1 - f0) * u + 18 * np.interp(u, np.linspace(0, 1, 9), q.standard_normal(9))) / SR; s = np.exp(-((ph % 1) * 7)) * (ph % 1 < .5); return bp(s - s.mean(), 260, 2400) * np.sin(np.pi * u) ** .7
def flame(d): n = int(d * SR); u = np.arange(n) / SR; return bp(nz(n), 120, 700) * (.4 + .6 * np.maximum(0, np.sin(2 * np.pi * 12 * u)) ** 2) * np.sin(np.pi * u / d)
put(0.0, crumbs(.55, 34, 4), -15, -.2, "earth trickles into the grave"); put(.27, rustle(.48, 6), -17, .1, "feathers draw back"); put(1.19, cloth(.16, 1200, 5000), -17, 0, "the feather touches the linen")
for t in (1.763, 2.204): put(t, creak(.20, 420, 520, int(t * 10)), -20, .2, "the lantern on its ring")
for t, d in ((2.60, .30), (2.88, .16), (3.14, .22), (3.32, .20)): put(t, cloth(d, 500, 2600), -13, .1, "linen over stone")
for i in range(4): put(5.289 + i * .4408, step(), -16, (-.5, -.4, -.3, -.2)[i], "his steps in the grass")
put(7.05, step(), -15, -.3, "his step"); put(7.49, step(), -16, -.3, "he stops"); put(9.24, cloth(.30, 600, 2800), -17, -.4, "the sleeve goes up"); put(10.62, creak(.24, 210, 170, 3), -19, -.1, "the glove stops"); put(11.03, flame(.42), -13, 0, "the flame leans away"); put(11.48, cloth(.30, 500, 2400), -16, .4, "the hand sinks"); put(12.45, rustle(.80, 9), -17, 0, "the neck begins to turn"); put(13.44, rustle(.46, 12), -15, .1, "and turns too far")
x = mus + fx; tp = 20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max()); assert tp < -1.2, tp; quiet = np.abs(fx).max(1) == 0; assert np.abs(x[quiet] - mus[quiet]).max() == 0; sf.write(F + "/audio/film_mix.wav", x, SR, subtype="PCM_24"); fr = 20 * np.log10(np.sqrt((fx ** 2).mean()) / np.sqrt((mus ** 2).mean()))
rep = [f"{N} samples, {M.integrated_loudness(x):.2f} LUFS, true peak {tp:.2f} dBTP; song gain 0 dB, no limiting", f"effects sit {-fr:.1f} dB under the song on average; {quiet.mean() * 100:.0f} % of the samples are exactly the approved file", "time    dB to song  effect"] + log; open(F + "/audio/mix_report.txt", "w").write("\n".join(rep) + "\n"); print("\n".join(rep[:2]))
