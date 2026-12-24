"""python3 tools/mix.py : the film's sound = the locked song, ducked only under the narrator's one line, + a few quiet real-world sounds on the song's own hits (no voices, no breaths).
Outside the ducked window and the effects the song is sample-identical to the locked WAV times one fixed gain. -> audio/film_mix.wav, audio/mix_report.txt   (from THE DEADLY SMILE tools/mix.py)"""
import os, json, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
from scipy.ndimage import minimum_filter1d, uniform_filter1d
H = os.path.dirname(os.path.abspath(__file__)); F = H + "/.."; SR = 48000; mus, _ = sf.read(F + "/../music/full/THE_PEOPLE_WHO_SAW_TINY_HUMANS.wav"); N = len(mus); M = pyln.Meter(SR); db = lambda x: 10 ** (x / 20); T = lambda bar, s: (bar - 1) * 240 / 124 + (np.floor(s / 2) * 2 + (1.06 if s % 2 else 0)) * 15 / 124
bp = lambda x, lo=None, hi=None, o=2: sosfilt(butter(o, [lo, hi] if lo and hi else (lo or hi), "band" if lo and hi else "high" if lo else "low", fs=SR, output="sos"), x, axis=0)
def pk_eq(x, f, q, g):
    A = 10 ** (g / 40); w = 2 * np.pi * f / SR; a = np.sin(w) / 2 / q; b = np.array([1 + a * A, -2 * np.cos(w), 1 - a * A]); d = np.array([1 + a / A, -2 * np.cos(w), 1 - a / A]); from scipy.signal import lfilter; return lfilter(b / d[0], d / d[0], x)
# ---- the narrator: Kokoro bm_george, en-gb, speed 1.05, one take. Close and quiet, as if at the listener's own ear: warmth at 150 Hz, clear consonants, a very small dark room
START = .10; v, sr = sf.read(F + "/audio/narration_raw_24k.wav"); v = resample_poly(v, SR // 1000, sr // 1000); v = bp(v, 65); v = pk_eq(pk_eq(pk_eq(v, 150, .9, 2.2), 420, 1.1, -1.8), 3100, 1., 2.4); v = v * db(-14.5 - M.integrated_loudness(v))
for _ in range(2): need = np.minimum(1, .40 / (np.abs(v) + 1e-9)); v = v * uniform_filter1d(minimum_filter1d(need, 481), 241)
v = v * db(1.9); r0 = np.random.default_rng(3); k = np.arange(int(.42 * SR)) / SR; ir = np.stack([bp(r0.standard_normal(len(k)) * np.exp(-k / .075), 220, 3800) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); wet = np.stack([fftconvolve(v, ir[:, c]) for c in (0, 1)], 1) * db(-21)
o = int(START * SR); nar = np.zeros((N, 2)); nar[o:o + len(v)] += v[:, None]; nar[o + 500:o + 500 + len(wet)] += wet
end = START + len(v) / SR; t = np.arange(N) / SR; duck = np.interp(t, [0, .05, .15, end - .10, end + .20, 99], [0, 0, 1, 1, 0, 0]); duck = duck * duck * (3 - 2 * duck); g = db(-5.5 * duck)[:, None]
# ---- effects, all made here, all well under the song where they sound; in the two silences they are part of the picture
r = np.random.default_rng(1909); fx = np.zeros((N, 2)); log = []
def put(t0, y, lvl, pan=0., name="", cap=.17):
    i = int(round(t0 * SR)); y = y[:max(0, N - i)]; w = mus[i:i + max(len(y), int(.4 * SR))]; ref = max(M.integrated_loudness(np.pad(w, ((0, max(0, int(.42 * SR) - len(w))), (0, 0)))), -20); yy = np.pad(y, (0, max(0, int(.42 * SR) - len(y)))); L = M.integrated_loudness(np.stack([yy, yy], 1)); gn = min(db(ref + lvl - L), cap / (np.abs(y).max() + 1e-9)); a = (pan + 1) * np.pi / 4; fx[i:i + len(y), 0] += y * gn * np.cos(a) * 1.414; fx[i:i + len(y), 1] += y * gn * np.sin(a) * 1.414; log.append((round(t0, 3), name, lvl))
e = lambda n, d: np.exp(-np.arange(n) / (d * SR)); nz = lambda n: r.standard_normal(n)
def modal(P, d=.6, click=.2, lo=None, hi=9000): n = int(d * SR); k = np.arange(n) / SR; y = sum(a * np.sin(2 * np.pi * f * k + i) * np.exp(-k / q) for i, (f, a, q) in enumerate(P)); return bp(y + click * bp(nz(n), 1500, 7000) * e(n, .002), lo, hi)
china = lambda s=1.: modal([(1960 * s, 1, .10), (3310 * s, .55, .07), (4780 * s, .3, .045), (6120 * s, .15, .03)], .45, .3, 600)
knock = lambda s=1.: modal([(138 * s, 1, .05), (262 * s, .7, .035), (515 * s, .35, .02), (910 * s, .15, .012)], .3, .25, 60, 4200)
glass = lambda s=1.: modal([(1240 * s, 1, .16), (2730 * s, .5, .09), (4410 * s, .25, .05)], .5, .2, 500)
def slam(): n = int(.7 * SR); y = np.sin(2 * np.pi * np.cumsum(58 + 70 * e(n, .02)) / SR) * e(n, .10) + .6 * bp(nz(n), 90, 900) * e(n, .035); z = y.copy(); [z.__setitem__(slice(j, None), z[j:] + b * bp(nz(n - j), 300, 2500) * e(n - j, .012)) for j, b in ((int(.06 * SR), .35), (int(.11 * SR), .2))]; return z
def chair(): n = int(.8 * SR); z = np.zeros(n); [z.__setitem__(slice(j, None), z[j:] + b * np.pad(knock(s), (0, n))[:n - j]) for j, b, s in ((0, .5, 1.5), (int(.20 * SR), 1, .9), (int(.27 * SR), .5, 1.3), (int(.36 * SR), .3, 1.7))]; return z
def slide(d=.4): n = int(d * SR); k = np.arange(n) / n; return bp(nz(n), 160, 1100) * np.sin(np.pi * k) * (.7 + .3 * np.sin(2 * np.pi * 34 * np.arange(n) / SR))
def cloth(d=.35): n = int(d * SR); return bp(nz(n), 500, 3200) * np.sin(np.pi * np.arange(n) / n) ** 1.5
def click(): n = int(.09 * SR); return bp(nz(n), 700, 4500) * e(n, .003) + .7 * np.sin(2 * np.pi * 210 * np.arange(n) / SR) * e(n, .012)
def paper(d=.3): n = int(d * SR); return bp(nz(n), 1800, 7500) * np.sin(np.pi * np.arange(n) / n) ** 2 * (.6 + .4 * np.sin(2 * np.pi * 19 * np.arange(n) / SR))
put(.62, china(.8), -17, .15, "spoon in the cup"); put(1.42, china(.84), -18, .15, "spoon in the cup")
for i, s in enumerate((0, 2, 3, 6)): put(T(5, s), china((1, 1, .94, .97)[i]), -10.5, .1, "spoon on the cup")
for s in (0, 2, 3): put(T(6, s), knock(1. + .04 * s), -9.5, 0, "knuckles on the table")
put(T(7, 0) + .02, chair(), -11, -.2, "the chair falls"); put(T(8, 8), cloth(.25), -16, .1, "her hand"); put(T(10, 0) - .05, slide(.42), -12.5, -.3, "drawer"); put(T(10, 4), china(1.2), -14, .2, "sugar lid"); put(T(10, 12), cloth(.4), -14, .4, "curtain")
put(T(16, 8), slam(), -5, 0, "the door", .30); put(T(17, 0), cloth(.4), -16, 0, "quilt"); put(T(18, 8) - .1, cloth(.45), -13, 0, "quilt"); put(T(20, 0) + .1, glass(.9), -13, -.2, "glass from the night table"); put(T(20, 8), glass(1.1), -13, 0, "nails on glass")
for i, s in enumerate((0, 2, 3)): put(T(23, s), modal([(880 + 60 * i, 1, .06), (2210, .5, .05), (3900, .3, .03)], .3, .5, 300), -11, 0, "her ring on the basin")
put(T(24, 0), click(), -13, -.2, "the doctor's light"); put(T(28, 0) + .05, chair() * .6, -17, .3, "chair")
put(T(32, 0), slam(), -4, 0, "both palms on the table", .30); put(T(33, 1), paper(.35), -15, .1, "she opens her book"); put(T(33, 9), china(.8), -15, .15, "spoon"); put(T(33, 14), china(.84), -16, .15, "spoon"); put(T(34, 12) - .02, cloth(.12), -16, -.5, "a jacket is straightened")
rel = lambda y: np.concatenate([y[:-int(.004 * SR)], y[-int(.004 * SR):] * np.linspace(1, 0, int(.004 * SR))[:, None]])
x = mus * g + nar + rel(fx); G = db(-14.0 - M.integrated_loudness(x)); x = x * G; up = resample_poly(x, 4, 1, axis=0); pk = 20 * np.log10(np.abs(up).max()); print("peak %.2f dBTP at %.3f s" % (pk, np.abs(up).max(1).argmax() / 4 / SR))
assert pk <= -1.2, pk                                                                          # no limiter: the song stays the song
out = np.ones(N, bool); out[:int((end + .65) * SR)] = False; out &= np.abs(fx).max(1) == 0; same = np.abs(x[out] - mus[out] * G).max(); print("song untouched outside the narration and the effects: max deviation", same)
sf.write(F + "/audio/film_mix.wav", x, SR, subtype="PCM_24"); sf.write(F + "/audio/narration.wav", nar[:int((end + .6) * SR)], SR, subtype="PCM_24")
sp = (t > START + .1) & (t < end - .1); v2 = bp(nar[sp].mean(1), 300, 4000); m2 = bp((mus * g)[sp].mean(1), 300, 4000)
rep = [f"{N} samples = {N / SR:.3f} s, {M.integrated_loudness(x):.2f} LUFS, true peak {pk:.2f} dBTP, song gain {20 * np.log10(G):+.2f} dB", f"narration {START:.2f}-{end:.2f} s, music ducked 5.5 dB there; voice over music 300-4000 Hz: {20 * np.log10(v2.std() / m2.std()):.1f} dB; music under the voice {M.integrated_loudness((mus * g * G)[:int(3.4 * SR)]):.1f} LUFS, after it {M.integrated_loudness((mus * G)[int(3.9 * SR):int(7.7 * SR)]):.1f} LUFS"] + [f"  {a:7.3f}  {b}  {l} LU to the song there" for a, b, l in sorted(log)]
open(F + "/audio/mix_report.txt", "w").write("\n".join(rep) + "\n"); print("\n".join(rep[:2]))
