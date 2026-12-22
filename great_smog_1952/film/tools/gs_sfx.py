#!/usr/bin/env python3
"""THE GREAT SMOG · quiet effects stem for the 15 s opening, laid over the narration mix (the music itself is untouched).
Cough: a real recording (Coswara, CC BY 4.0), never synthesised. Everything else is non-vocal synthesis.
  python3 tools/gs_sfx.py --cough COUGH.wav --mix assets/narr/FILM_MIX.wav --out assets/narr/FILM_MIX_SFX.wav --stem assets/narr/SFX_STEM.wav"""
import argparse, json, numpy as np, soundfile as sf
from scipy import signal
ap = argparse.ArgumentParser()
for a in ('cough', 'mix', 'out', 'stem'): ap.add_argument('--' + a, required=True)
ap.add_argument('--gain', type=float, default=-1.0, help='overall trim, dB'); A = ap.parse_args(); SR = 48000; mix, sr = sf.read(A.mix, always_2d=True); assert sr == SR
N = len(mix); O = np.zeros((N, 2)); rng = np.random.default_rng(1952); db = lambda d: 10 ** (d / 20)
B = 60 / 134; T = lambda bar, beat: ((bar - 1) * 4 + beat - 1) * B
f_ = lambda x, f, k: signal.sosfilt(signal.butter(2, f, k, fs=SR, output='sos'), x)
nz = lambda d: rng.standard_normal(int(d * SR))
def peak(x, d): return x / (np.abs(x).max() + 1e-9) * db(d)
def fade(x, a, b): e = np.ones(len(x)); na, nb = int(a * SR), int(b * SR); e[:na] = np.linspace(0, 1, na); e[-nb:] = np.linspace(1, 0, nb); return x * e
def put(x, t, pan=0.0):
    i = int(round(t * SR)); x = x[:N - i]; th = (pan + 1) * np.pi / 4; O[i:i + len(x)] += np.stack([x * np.cos(th), x * np.sin(th)], 1) * 2 ** .5
# the cough (source 1.08 s -> film 0.00), the last one drops under the first word
c, s0 = sf.read(A.cough, always_2d=True); assert s0 == SR; c = c.mean(1)[int(1.08 * SR):int(2.52 * SR)]; c = peak(f_(c, 110, 'hp'), -7)
t = np.arange(len(c)) / SR; c *= np.interp(t, [0, .66, .78, 1.44], [1, 1, .28, .2]); put(fade(c, .004, .12), 0.0, 0.05)
# the bus: a low diesel idle that recedes with the pull-back
d = T(4, 4) + .3 - T(2, 4); t = np.arange(int(d * SR)) / SR; ph = 2 * np.pi * (31 + .5 * np.sin(2 * np.pi * .7 * t)).cumsum() / SR
e = sum(np.sin(ph * k + k) / k ** .7 for k in range(1, 9)) * (1 + .3 * np.sin(ph / 2)) + .5 * f_(nz(d)[:len(t)], [90, 420], 'bandpass')
put(fade(peak(e, -20) * np.interp(t, [0, d], [1, .35]), .1, .5), T(2, 4), -.15)
# a distant tower bell, once, on the bar-4 downbeat
t = np.arange(int(3.2 * SR)) / SR; b = sum(a * np.sin(2 * np.pi * 208 * r * t) * np.exp(-t / q) for r, a, q in ((.5, .7, 1.6), (1, 1, 1.1), (1.19, .5, .8), (1.5, .3, .6), (2, .45, .5), (2.66, .2, .3)))
put(fade(f_(peak(b, -25), 1500, 'lp'), .006, .8), T(4, 1), .35)
# the cold: thin wind, shoes on the frosty crossing
w = nz(1.7); w = f_(w, [420, 1300], 'bandpass') * (1 + .5 * np.sin(np.arange(len(w)) / SR * 5)); put(fade(peak(w, -27), .3, .45), T(4, 4), .1)
for k in range(5): x = f_(nz(.07), [900, 4200], 'bandpass') * np.exp(-np.arange(int(.07 * SR)) / SR / .014); put(peak(x, -27 - 2 * (k % 2)), T(4, 4) + .12 + k * .27, (-1) ** k * .3)
# the fire: a soft bed and random crackles
a0, a1 = T(5, 3), T(8, 1); r = f_(nz(a1 - a0), [70, 380], 'bandpass'); put(fade(peak(r, -28), .1, .3), a0, .1)
for q in np.sort(rng.uniform(a0, a1 - .05, 46)): L = rng.uniform(.004, .016); x = f_(nz(.05), [1400, 7500], 'bandpass') * np.exp(-np.arange(int(.05 * SR)) / SR / L); put(peak(x, rng.uniform(-34, -22)), q, rng.uniform(-.4, .4))
def lump(tt, g): f = rng.uniform(420, 1100); n = np.arange(int(.12 * SR)) / SR; x = (np.sin(2 * np.pi * f * n) + .6 * np.sin(2 * np.pi * f * 2.37 * n)) * np.exp(-n / .012) + .8 * f_(nz(.12), [500, 4500], 'bandpass') * np.exp(-n / .018); put(peak(x, g), tt, rng.uniform(-.35, .35))
for k in range(9): lump(T(6, 2) + .62 + k * .036, rng.uniform(-27, -21))
for k in range(17): lump(T(7, 1) + .2 + k * .03, rng.uniform(-23, -16))
d = .9; t = np.arange(int(d * SR)) / SR; x = f_(nz(d), [140, 900], 'bandpass') * np.minimum(1, t / .1) * np.exp(-t / .28); put(peak(x, -19), T(7, 1) + .28)
# up the flue and out: a rising breath of air, then high wind over the roofs
d = .75; t = np.arange(int(d * SR)) / SR; put(fade(peak(f_(nz(d), [260, 1500], 'bandpass') * (t / d) ** 2, -21), .02, .08), T(8, 1) - .6)
w = nz(2.6); w = f_(w, [240, 850], 'bandpass') * (1 + .4 * np.sin(np.arange(len(w)) / SR * 3)); put(fade(peak(w, -26), .1, .5), T(8, 1), 0)
mix = mix * db(A.gain); O *= db(A.gain); out = mix + O; tp = 20 * np.log10(np.abs(signal.resample_poly(out, 4, 1, axis=0)).max()); k = int(15.6 * SR)
rep = dict(true_peak_dbtp=round(float(tp), 2), trimmed_music_identical_after_15_6s=bool(np.array_equal(out[k:], mix[k:])), stem_minus_mix_db=round(float(20 * np.log10(O[:15 * SR].std() / mix[:15 * SR].std())), 1)); print(json.dumps(rep)); assert tp < -1, 'true peak'
sf.write(A.out, out, SR, subtype='PCM_24'); sf.write(A.stem, O[:16 * SR], SR, subtype='PCM_24'); json.dump(rep, open(A.out[:-4] + '_report.json', 'w'), indent=1)
