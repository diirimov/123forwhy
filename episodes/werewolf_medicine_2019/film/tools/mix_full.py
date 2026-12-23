#!/usr/bin/env python3
"""python3 tools/mix_full.py : the locked 67.5 s track + the opening line + a thin layer of effects -> assets/voice/FULL_MIX.wav (loops)
Outside the line's window the music is untouched. Effects are made here from noise and struck modes (no voices), each set against the
music in its own window: beds stay 16 LU or more under it, struck things (a bottle on wood, the stamp) may stand 5-9 dB under it for a moment."""
import os, json, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from pedalboard import Pedalboard, HighpassFilter, LowShelfFilter, PeakFilter, HighShelfFilter, Compressor, Limiter
F = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); SR = 48000; N = 3240000; db = lambda x: 20 * np.log10(np.maximum(x, 1e-9)); lin = lambda d: 10 ** (d / 20)
DUCK, DLOW, VL, T0, END = 6.5, 3.0, -13.2, .08, 4.10
m = sf.read(F + "/../music/full/THE_WEREWOLF_MEDICINE.wav", always_2d=True)[0]; assert len(m) == N, len(m); M = pyln.Meter(SR); pk4 = lambda y: np.abs(signal.resample_poly(y, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1)
# ------------------------------------------------------------------ the line
raw, sr = sf.read(F + "/assets/voice/narration_raw_24k.wav"); assert sr == 24000; v = signal.resample_poly(raw, 2, 1); k = int(.01 * SR); v[:k] *= np.linspace(0, 1, k); v[-k:] *= np.linspace(1, 0, k)
v = Pedalboard([HighpassFilter(85), LowShelfFilter(170, 1.5), PeakFilter(420, -1.5, 1.), PeakFilter(2900, 3., .9), HighShelfFilter(8500, -1.5), Compressor(-26, 3.5, 3, 70), Limiter(-3.5, 80)])(v.astype(np.float32)[None], SR)[0].astype(float); v *= lin(VL - M.integrated_loudness(v)); V = np.zeros(N); i = int(T0 * SR); V[i:i + len(v)] = v; sf.write(F + "/assets/voice/narration.wav", V[:int(4.6 * SR)], SR, subtype="PCM_24")
d = np.zeros(N); s0, s1 = int(.14 * SR), int(END * SR); at_, rl = int(.12 * SR), int(.36 * SR); d[s0:s1] = 1; d[s0 - at_:s0] = .5 - .5 * np.cos(np.linspace(0, np.pi, at_)); d[s1:s1 + rl] = .5 + .5 * np.cos(np.linspace(0, np.pi, rl)); w1 = s1 + rl
pad = SR; q = np.concatenate([m[-pad:], m, m[:pad]]); lo = signal.sosfiltfilt(signal.butter(2, 190, "low", fs=SR, output="sos"), q, axis=0)[pad:pad + N]; bed = m.copy(); bed[:w1] = (lo * lin(-DLOW * d)[:, None] + (m - lo) * lin(-DUCK * d)[:, None])[:w1]
# ------------------------------------------------------------------ effects
WB = 60 / 112; wt = lambda b, s=0: ((lambda g: (g // 2 + (lambda r: r * .59 if r <= 1 else .59 + (r - 1) * .41)(g - 2 * (g // 2))) * WB / 2)(b * 16 + s)); R = np.random.default_rng(7); T = lambda n: np.arange(n) / SR; X = np.zeros((N, 2)); ev = json.loads(open(F + "/src/wm_beats.js").read().split("const EV = ")[1].split(";\n")[0])
nz = lambda n, a, b: signal.sosfilt(signal.butter(2, [a, b], "band", fs=SR, output="sos"), R.standard_normal(n)); nrm = lambda y: y / (np.abs(y).max() + 1e-9)
def modes(L, f, t, a): n = int(L * SR); return nrm(sum(A * np.sin(2 * np.pi * q * T(n) + i) * np.exp(-T(n) / z) for i, (q, z, A) in enumerate(zip(f, t, a))))
glass = lambda k=1.: modes(.34, [1460 * k, 2630 * k, 3980 * k], [.05, .032, .02], [1, .6, .35]); thud = lambda f=120, z=.05: modes(.3, [f, f * 2.3, f * 4.1], [z, z * .5, z * .25], [1, .5, .25])
knock = lambda k=1.: nrm(.9 * np.pad(thud(170 * k, .04), (0, int(.04 * SR))) + .45 * glass(k)[:int(.34 * SR)]); tick = lambda: nrm(nz(int(.03 * SR), 1800, 6000) * np.exp(-T(int(.03 * SR)) / .004)); sw = lambda L, a, b, p=1.: nrm(nz(int(L * SR), a, b) * np.sin(np.pi * np.linspace(0, 1, int(L * SR)) ** p) ** 2)
def put(y, t, under, pan=0.):
    """set y so that its loudest 60 ms sits `under` dB below the music around it"""
    i = int(t * SR); y = y[:N - i]; w = int(.06 * SR); r = lambda z: np.sqrt(uniform_filter1d(z ** 2, w).max()); mu = bed[max(0, i - w):i + max(len(y), 2 * w)].mean(1); g = np.sqrt((mu ** 2).mean()) / (r(y) + 1e-9) * lin(-under); X[i:i + len(y), 0] += y * g * np.sqrt(.5 * (1 - pan)) * 1.414; X[i:i + len(y), 1] += y * g * np.sqrt(.5 * (1 + pan)) * 1.414
for k in range(8): put(glass(.8 + .1 * (k % 3)), wt(3, 0) + k * WB / 2 * .5, 17, -.2)                                 # she shakes the bottle
put(sw(.62, 300, 1500, 1.6), wt(4, 6.2), 15, .2); put(modes(.16, [620, 1130], [.03, .02], [1, .5]), wt(4, 15), 9)       # the syringe, the drop
for k in range(12): put(tick(), wt(6, 0) + .075 * k + (.10 if k > 3 else 0) + (.10 if k > 7 else 0), 11, .3)            # the blind goes up
for s in (9, 11, 12, 14): put(sw(.12, 900, 5200, .6), wt(9, s), 14, .1)                                                # swipes
for k in range(4): put(thud(95, .035), wt(10, 4 * k), 14, -.2 + .4 * (k % 2))                                           # steps in the corridor
for i, t in enumerate(ev["sprout"]): put(sw(.10, 500, 2600, .5), t, 15, -.3 + .2 * (i % 4))                             # hair through the skin
for t in ev["far"][:3]: put(knock(1.5), t, 8)                                                                           # pins
for i, s in enumerate((8, 10, 12)): put(knock(.92 + .05 * i), wt(20, s), 2.5, -.4 + .4 * i)                             # one, two, three bottles
for t in [z for z in ev["riff"] if wt(21) - .01 <= z < wt(21, 7)]: put(sw(.13, 1200, 7000, .5), t, 12, .1)              # the label comes off
put(knock(.6), wt(23, 8), 4); [put(sw(.16, 700, 3600, .7), wt(23, s), 14, p) for s, p in ((10, -.3), (11, .3), (13, -.3), (14, .3))]   # the slap, the smoothing
put(sw(.75, 500, 2600) * (1 + .5 * np.sin(2 * np.pi * T(int(.75 * SR)) / (WB / 2))), wt(24, 0), 15); put(sw(.7, 260, 1400), wt(24, 6), 16)
for k in range(8): t = wt(25, 0) + .12 + k * (wt(25, 10.5) - wt(25, 0)) / 8.4; put(glass(.9 + .07 * (k % 4)), t, 9, -.7 + .2 * k); put(knock(.8 + .06 * (k % 3)), t + .34, 11, -.5 + .16 * k)
put(thud(80, .07), wt(25, 12), 4)
for t in [z for z in ev["riff"] if wt(26) - .01 <= z < wt(27) - .01]: put(sw(.09, 800, 5200, .4), t, 12)               # papers
for k in range(3): put(sw(2.6, 240, 1500, .8), wt(27) + 2.0 * k, 21, -.3 + .3 * k)                                      # the sea
X = signal.sosfiltfilt(signal.butter(2, 90, "high", fs=SR, output="sos"), X, axis=0) * lin(-3 * d)[:, None]; mix = bed + V[:, None] + X
tp = pk4(mix); need = np.minimum(1, lin(-1.32) / np.maximum(tp, 1e-9)); w = int(.004 * SR); g = uniform_filter1d(minimum_filter1d(need, 2 * w + 1, mode="wrap"), w, mode="wrap"); mix *= g[:, None]; sf.write(F + "/assets/voice/FULL_MIX.wav", mix, SR, subtype="PCM_24"); sf.write(F + "/assets/sfx/SFX_FULL.wav", X, SR, subtype="PCM_16")
rm = lambda y: 20 * np.log10(np.sqrt((y ** 2).mean()) + 1e-12); a, b = int(.2 * SR), int(4 * SR); print(f"mix {len(mix)} frames, {M.integrated_loudness(mix):.2f} LUFS, true peak {db(pk4(mix).max()):.2f} dBTP, limiter {db(g.min()):.2f} dB at {g.argmin() / SR:.2f} s; line {rm(V[a:b]) - rm(bed[a:b]):+.1f} dB over the music; loop step {np.abs(mix[0] - mix[-1]).max():.4f}")
for b0 in range(3, 31): i, j = int(wt(b0) * SR), int(wt(b0 + 1) * SR); e = rm(X[i:j]); print(f"b{b0} {e - rm(bed[i:j]):+.0f}", end="  ")
c = m[w1:] - (bed + 0)[w1:]; print("\nmusic after the line untouched:", float(np.abs(c).max()) == 0.0)
