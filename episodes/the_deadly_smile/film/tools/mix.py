"""python3 tools/mix.py : the film's sound = the locked song, ducked only under the narrator's one line, + a few quiet real-world sounds on the song's own hits.
Outside the ducked window and the effects the song is sample-identical to the locked WAV times one fixed gain. -> audio/film_mix.wav, audio/mix_report.txt"""
import os, json, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly
H = os.path.dirname(os.path.abspath(__file__)); F = H + "/.."; SR = 48000; mus, _ = sf.read(F + "/../music/full/THE_DEADLY_SMILE.wav"); N = len(mus); c = json.load(open(F + "/../music/full/cues/THE_DEADLY_SMILE_BEATS.json")); M = pyln.Meter(SR); db = lambda x: 10 ** (x / 20); T = lambda bar, s: (bar - 1) * 240 / 126 + (np.floor(s / 2) * 2 + (1.12 if s % 2 else 0)) * 15 / 126
bp = lambda x, lo=None, hi=None, o=2: sosfilt(butter(o, [lo, hi] if lo and hi else (lo or hi), "band" if lo and hi else "high" if lo else "low", fs=SR, output="sos"), x, axis=0)
# ---- the narrator: bm_george, 0.10 s
v, sr = sf.read(F + "/audio/narration.wav"); v = resample_poly(v, SR // 1000, sr // 1000); v = bp(v, 70); v = v * db(-14.5 - M.integrated_loudness(v)); o = int(.10 * SR); nar = np.zeros((N, 2)); nar[o:o + len(v)] = v[:, None]
end = .10 + len(v) / SR; t = np.arange(N) / SR; duck = np.interp(t, [0, .06, .16, end - .12, end + .18, 99], [0, 0, 1, 1, 0, 0]); duck = duck * duck * (3 - 2 * duck); g = db(-4.0 * duck)[:, None]
# ---- effects, all made here, all at least 12 LU under the song where they sound
r = np.random.default_rng(1978); fx = np.zeros((N, 2)); log = []
def put(t0, y, lvl, pan=0., name=""):
    i = int(round(t0 * SR)); y = y[:max(0, N - i)]; w = mus[i:i + max(len(y), int(.4 * SR))]; ref = M.integrated_loudness(np.pad(w, ((0, max(0, int(.42 * SR) - len(w))), (0, 0)))) if len(w) else -20; yy = np.pad(y, (0, max(0, int(.42 * SR) - len(y)))); L = M.integrated_loudness(np.stack([yy, yy], 1)); gn = db(ref + lvl - L); a = (pan + 1) * np.pi / 4; fx[i:i + len(y), 0] += y * gn * np.cos(a) * 1.414; fx[i:i + len(y), 1] += y * gn * np.sin(a) * 1.414; log.append((round(t0, 3), name, lvl))
e = lambda n, d: np.exp(-np.arange(n) / (d * SR)); nz = lambda n: r.standard_normal(n)
def flash():  # the capacitor's thump, the tube's soft puff, then glass ticking as it cools
    n = int(.5 * SR); y = bp(nz(n), 900, 6500) * e(n, .018) * .8 + np.sin(2 * np.pi * np.cumsum(70 + 90 * e(n, .02)) / SR) * e(n, .06); [y.__setitem__(slice(k, k + 200), y[k:k + 200] + .10 * np.sin(np.arange(200) * .5) * e(200, .0008)) for k in (int(.17 * SR), int(.26 * SR), int(.41 * SR))]; return y
def shutter(): n = int(.12 * SR); y = np.zeros(n); [y.__setitem__(slice(k, None), y[k:] + a * bp(nz(n - k), 1500, 7000) * e(n - k, .004)) for k, a in ((0, 1), (int(.034 * SR), .7))]; return y
def slosh(d=.9): n = int(d * SR); a = np.interp(np.arange(n) / n, [0, .25, .6, 1], [0, 1, .4, 0]); return bp(nz(n), 260, 1500) * a * (1 + .5 * np.sin(np.arange(n) / SR * 2 * np.pi * 7))
def drip(f=900): n = int(.16 * SR); return np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * (1 - e(n, .03)))) / SR) * e(n, .03)
def switch(): n = int(.09 * SR); return bp(nz(n), 700, 4500) * e(n, .003) + .7 * np.sin(2 * np.pi * 210 * np.arange(n) / SR) * e(n, .012)
def tray(): n = int(1.0 * SR); k = np.arange(n) / SR; y = sum(a * np.sin(2 * np.pi * f * k + p) * np.exp(-k / d) for f, a, d, p in ((312, 1, .16, 0), (571, .8, .12, 1), (893, .55, .10, 2), (1420, .4, .07, 3), (2110, .22, .05, 1))); z = y.copy(); [z.__setitem__(slice(j, None), z[j:] + b * y[:n - j]) for j, b in ((int(.11 * SR), .6), (int(.19 * SR), .4), (int(.25 * SR), .25), (int(.29 * SR), .15))]; return bp(z + .3 * nz(n) * e(n, .01), None, 5200)
def breath(d=.42, up=1): n = int(d * SR); u = np.arange(n) / n; return bp(nz(n), 900, 5200) * np.sin(np.pi * u ** (.6 if up else 1.5)) ** 1.5
def wheels(d): n = int(d * SR); k = np.arange(n) / SR; return bp(nz(n), 90, 700) * (.55 + .45 * np.sin(2 * np.pi * 8.4 * k)) * np.minimum(np.minimum(k / .25, 1), np.maximum((d - k) / .3, 0))
def beep(): n = int(.4 * SR); k = np.arange(n) / SR; return bp(nz(n), 200, 900) * np.sin(np.pi * k / .4) ** 2          # the bellows, not a monitor
for x in (T(3, 0), T(5, 0), T(5, 6), T(5, 12), T(35, 0)): put(x, flash(), -12.5, 0, "flash")
for x in (T(7, 6), T(8, 6)): put(x, shutter(), -14, .1, "shutter")
put(T(3, 2), slosh(1.1), -17, -.2, "developer tray"); put(T(17, 0) + .05, slosh(1.0), -15, .1, "developer tray"); [put(T(18, s), drip(f), -17, .35, "drip") for s, f in ((3, 820), (7, 940), (10, 760), (13, 1010))]
put(T(8, 8) + .24, bp(nz(int(.3 * SR)), 120, 900) * e(int(.3 * SR), .05), -13, 0, "hand on earth"); put(T(23, 6), switch(), -12.5, .2, "light switch"); put(T(23, 14), tray(), -13, -.3, "tray falls"); put(T(24, 0), switch(), -12.5, .2, "light switch"); [put(T(24, s), breath(.30, k % 2), -14.5, 0, "breath through teeth") for k, s in enumerate((12, 14))]
put(T(25, 0), wheels(3.75), -16, 0, "stretcher"); [put(T(b, 8), beep(), -18, -.2, "bellows") for b in (29, 30)]
rel = lambda y: np.concatenate([y[:-int(.004 * SR)], y[-int(.004 * SR):] * np.linspace(1, 0, int(.004 * SR))[:, None]])
x = mus * g + nar + rel(fx); G = db(-14.0 - M.integrated_loudness(x)); x = x * G; up = resample_poly(x, 4, 1, axis=0); pk = 20 * np.log10(np.abs(up).max())
if pk > -1.5:                                                                                   # only the few samples over the ceiling are bent, smoothly
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    c_ = db(-1.6); need = np.minimum(1, c_ / (np.abs(up).max(1).reshape(-1, 4).max(1) + 1e-9)); w = int(.004 * SR); gg = uniform_filter1d(minimum_filter1d(need, 2 * w + 1), w); x = x * gg[:, None]; pk = 20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max())
os.makedirs(F + "/audio", exist_ok=True); sf.write(F + "/audio/film_mix.wav", x, SR, subtype="PCM_24")
sp = (t > .3) & (t < end - .1); v2 = bp(nar[sp].mean(1), 300, 4000); m2 = bp((mus * g)[sp].mean(1), 300, 4000)
rep = [f"{N} samples = {N / SR:.3f} s, {M.integrated_loudness(x):.2f} LUFS, true peak {pk:.2f} dBTP, song gain {20 * np.log10(G):+.2f} dB", f"narration 0.10-{end:.2f} s, music ducked 4 dB there; voice over music 300-4000 Hz: {20 * np.log10(v2.std() / m2.std()):.1f} dB; music under the voice {M.integrated_loudness((mus * g * G)[:int(3.2 * SR)]):.1f} LUFS, after it {M.integrated_loudness((mus * G)[int(3.7 * SR):int(9 * SR)]):.1f} LUFS"] + [f"  {a:7.3f}  {b}  {l} LU under/over the song there" for a, b, l in sorted(log)]
open(F + "/audio/mix_report.txt", "w").write("\n".join(rep) + "\n"); print("\n".join(rep[:2]))
