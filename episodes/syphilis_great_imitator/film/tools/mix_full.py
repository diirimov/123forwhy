"""python3 tools/mix_full.py : the sound of the whole film = the approved song in its 62 s film version (music/full/source/song_62.py), start to end, ducked only under the narrator's one line, + a few very quiet
real-world sounds on the song's own hits (no voices, no breaths). Outside the ducked window and the effects the song is sample-identical to the WAV times one fixed gain, to the
last sample: nothing ends or starts anew at 15 s. -> audio/film_mix_full.wav, audio/mix_full_report.txt   (from tools/mix.py, the mix of the opening)"""
import os, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve, lfilter
from scipy.ndimage import minimum_filter1d, uniform_filter1d
F = os.path.dirname(os.path.abspath(__file__)) + "/.."; SR = 48000; N = 62 * SR; mus = sf.read(F + "/../music/full/SYPHILIS_FILM_SOUNDTRACK_62S.wav")[0][:N]; M = pyln.Meter(SR); db = lambda x: 10 ** (x / 20); T = lambda bar, s: .2239 + (bar - 1) * 240 / 134 + s * 15 / 134
bp = lambda x, lo=None, hi=None, o=2: sosfilt(butter(o, [lo, hi] if lo and hi else (lo or hi), "band" if lo and hi else "high" if lo else "low", fs=SR, output="sos"), x, axis=0)
def pk_eq(x, f, q, g):
    A = 10 ** (g / 40); w = 2 * np.pi * f / SR; a = np.sin(w) / 2 / q; b = np.array([1 + a * A, -2 * np.cos(w), 1 - a * A]); d = np.array([1 + a / A, -2 * np.cos(w), 1 - a / A]); return lfilter(b / d[0], d / d[0], x)
# ---- the narrator: Kokoro bm_george, one take. Warm at 150 Hz, clear consonants, a small room of a ball
START = .10; v, sr = sf.read(F + "/audio/narration_raw_24k.wav"); v = resample_poly(v, SR // 1000, sr // 1000); v = bp(v, 70); v = pk_eq(pk_eq(pk_eq(v, 150, .9, 2.0), 420, 1.1, -2.0), 3000, 1., 3.0); v = v * db(-14.0 - M.integrated_loudness(v))
for _ in range(2): need = np.minimum(1, .42 / (np.abs(v) + 1e-9)); v = v * uniform_filter1d(minimum_filter1d(need, 481), 241)
v = v * db(2.6); r0 = np.random.default_rng(3); k = np.arange(int(.42 * SR)) / SR; ir = np.stack([bp(r0.standard_normal(len(k)) * np.exp(-k / .075), 220, 3800) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); wet = np.stack([fftconvolve(v, ir[:, c]) for c in (0, 1)], 1) * db(-21)
o = int(START * SR); nar = np.zeros((N, 2)); nar[o:o + len(v)] += v[:, None]; nar[o + 500:o + 500 + len(wet)] += wet
end = START + 3.30; t = np.arange(N) / SR                                                         # his last sound is over at 3.40; the drop at 3.806 comes back at full weight
duck = np.interp(t, [0, .03, .14, end, end + .30, 99], [0, 0, 1, 1, 0, 0]); duck = duck * duck * (3 - 2 * duck); g = db(-5.0 * duck)[:, None]
# ---- effects, all made here
r = np.random.default_rng(1880); fx = np.zeros((N, 2)); log = []
def put(t0, y, lvl, pan=0., name="", cap=.16):
    i = int(round(t0 * SR)); y = y[:max(0, N - i)]; w = mus[i:i + max(len(y), int(.42 * SR))]; ref = max(M.integrated_loudness(np.pad(w, ((0, max(0, int(.42 * SR) - len(w))), (0, 0)))), -20); yy = np.pad(y, (0, max(0, int(.42 * SR) - len(y)))); L = M.integrated_loudness(np.stack([yy, yy], 1)); gn = min(db(ref + lvl - L), cap / (np.abs(y).max() + 1e-9)); a = (pan + 1) * np.pi / 4; fx[i:i + len(y), 0] += y * gn * np.cos(a) * 1.414; fx[i:i + len(y), 1] += y * gn * np.sin(a) * 1.414; log.append((round(t0, 3), name, lvl))
e = lambda n, d: np.exp(-np.arange(n) / (d * SR)); nz = lambda n: r.standard_normal(n)
def modal(P, d=.6, click=.2, lo=None, hi=9000): n = int(d * SR); k = np.arange(n) / SR; y = sum(a * np.sin(2 * np.pi * f * k + i) * np.exp(-k / q) for i, (f, a, q) in enumerate(P)); return bp(y + click * bp(nz(n), 1500, 7000) * e(n, .002), lo, hi)
def cloth(d=.35): n = int(d * SR); return bp(nz(n), 500, 3200) * np.sin(np.pi * np.arange(n) / n) ** 1.5
def crack():                                                                                     # the glass gives way: short ticks that crowd together, then thin pieces
    n = int(.55 * SR); z = np.zeros(n); [z.__setitem__(slice(int(q * SR), None), z[int(q * SR):] + b * np.pad(modal([(f, 1, .018), (f * 1.62, .5, .012), (f * 2.4, .25, .007)], .12, .5, 900), (0, n))[:n - int(q * SR)]) for q, b, f in ((0, .5, 2100), (.055, .6, 2700), (.10, .7, 1900), (.135, .8, 3100), (.16, .9, 2300), (.18, 1., 2600), (.206, 1.4, 1700), (.25, .5, 3600), (.31, .4, 4100), (.39, .25, 3300))]; return z
def door():                                                                                      # two heavy leaves meet, the latch falls
    n = int(.7 * SR); y = np.sin(2 * np.pi * np.cumsum(62 + 50 * e(n, .02)) / SR) * e(n, .09) + .5 * bp(nz(n), 90, 800) * e(n, .035); j = int(.05 * SR); y[j:] += .35 * np.pad(modal([(820, 1, .02), (1730, .5, .012), (2900, .3, .008)], .12, .6, 400), (0, n))[:n - j]; return y
put(1.10, cloth(.34), -13, .3, "a gown passes"); put(2.32, cloth(.34), -13, -.3, "a gown passes"); put(2.80, cloth(.30), -14, -.3, "a gown passes"); put(3.60, crack(), -9.5, 0, "the mirror")
put(8.12, cloth(.34), -13, .3, "a gown passes"); put(9.02, cloth(.30), -14, -.3, "a gown passes"); put(10.33, door(), -5.5, 0, "the door closes", .28); put(11.18, cloth(.25), -14, .2, "his sleeve"); put(12.80, cloth(.30), -14, .2, "his sleeve")
def clink(f=2650, d=.5): return modal([(f, 1, .16), (f * 2.31, .5, .09), (f * 3.87, .22, .05)], d, .12, 900)
def shatter():                                                                                   # the glass on the parquet: one bright knock, then pieces that jump and come to rest
    n = int(1.1 * SR); z = np.zeros(n); q = np.random.default_rng(46); z[:int(.09 * SR)] += .7 * bp(nz(int(.09 * SR)), 1400, 8500) * e(int(.09 * SR), .014)
    for i in range(30): a = .002 + .85 * (i / 30) ** 1.9 + .01 * q.random(); f = 1700 + 3300 * q.random(); b = (1 - i / 36) ** 1.5 * (.4 + .6 * q.random()); j = int(a * SR); y = modal([(f, 1, .035), (f * 1.71, .5, .02), (f * 2.63, .3, .012)], .2, .3, 1000) * b; m = min(len(y), n - j); z[j:j + m] += y[:m]
    return bp(z, 700, 9500)
def thud(): n = int(.4 * SR); return np.sin(2 * np.pi * np.cumsum(88 + 60 * e(n, .02)) / SR) * e(n, .06) + .35 * bp(nz(n), 150, 1200) * e(n, .025)
def rings():                                                                                     # curtain rings run along the rod, the heavy cloth after them
    n = int(.6 * SR); z = np.zeros(n); q = np.random.default_rng(30)
    for i in range(14): j = int((.01 + .022 * i + .006 * q.random()) * SR); y = modal([(1900 + 900 * q.random(), 1, .02), (4100, .4, .01)], .08, .2, 900) * (.5 + .5 * q.random()); m = min(len(y), n - j); z[j:j + m] += .5 * y[:m]
    c = cloth(.55); z[:len(c)] += 1.2 * c[:n]; return z
for a in (15.90, 16.79, 17.69): put(a - .14, cloth(.30), -15, .1, "a day passes")
put(21.60, door(), -11, .3, "he goes out", .2); put(21.95, clink(2850), -15, -.4, "a glass at the table"); put(22.42, clink(2380), -16, .4, "a glass at the table"); put(23.42, cloth(.5), -12, 0, "the glove"); put(25.72, cloth(.25), -14, 0, "his hands go down"); put(26.6, cloth(.35), -14, 0, "the sheets"); put(30.68, rings(), -8, -.2, "the curtains", .25)
put(33.20, cloth(.34), -14, .3, "a gown passes"); put(34.55, cloth(.34), -14, -.3, "a gown passes"); put(43.95, clink(2700), -13, .2, "a toast"); put(46.791, shatter(), -5.5, 0, "the wine glass breaks", .35); put(47.40, thud(), -10, .2, "his hand finds the sideboard", .22); put(56.40, modal([(520, 1, .03), (1300, .4, .015)], .15, .3, 200), -14, 0, "his fingertips on the old glass"); put(60.05, clink(3100, .4), -15, .2, "the vial on the tray")
x = mus * g + nar + fx                                                                           # the song's own last hit closes the film; frame 0 follows
G = db(-14.0 - M.integrated_loudness(x)); x = x * G; up = resample_poly(x, 4, 1, axis=0); pk = 20 * np.log10(np.abs(up).max()); print("peak %.2f dBTP at %.3f s" % (pk, np.abs(up).max(1).argmax() / 4 / SR))
assert pk <= -1.2, pk                                                                            # no limiter: the song stays the song
out = np.ones(N, bool); out[:int((end + .65) * SR)] = False; out &= np.abs(fx).max(1) == 0; same = np.abs(x[out] - mus[out] * G).max(); print("song untouched outside the narration and the effects: max deviation", same)
sf.write(F + "/audio/film_mix_full.wav", x, SR, subtype="PCM_24"); sf.write(F + "/audio/narration.wav", nar[:int((end + .6) * SR)], SR, subtype="PCM_24")
sp = (t > START + .1) & (t < end - .1); band = lambda y: bp(y[sp].mean(1), 300, 4000).std(); full = lambda y, a, b: M.integrated_loudness((y * G)[int(a * SR):int(b * SR)])
rep = [f"{N} samples = {N / SR:.3f} s, {M.integrated_loudness(x):.2f} LUFS, true peak {pk:.2f} dBTP, song gain {20 * np.log10(G):+.2f} dB", f"narration {START:.2f}-{end:.2f} s, music ducked 5.0 dB there; voice over music 300-4000 Hz: {20 * np.log10(band(nar) / band(mus * g)):.1f} dB; music under the voice {full(mus * g, .1, 3.4):.1f} LUFS, voice {full(nar, .1, 3.4):.1f} LUFS, music after the drop {full(mus, 3.9, 7.7):.1f} LUFS"] + [f"  {a:7.3f}  {b}  {l} LU to the song there" for a, b, l in sorted(log)]
open(F + "/audio/mix_full_report.txt", "w").write("\n".join(rep) + "\n"); print("\n".join(rep[:2]))
