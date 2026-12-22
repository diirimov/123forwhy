#!/usr/bin/env python3
"""THE GREAT SMOG · the full film mix (60 s): the APPROVED soundtrack, one narration line, a quiet effects stem.
The music is never edited: it is dipped ONLY while a word is being spoken (it comes back in the pause and straight after
the last word); outside the hook it is the approved WAV times one constant trim (asserted). Coughs are real recordings
(Coswara, CC BY 4.0), never synthesised; every other effect is non-vocal synthesis.
  python3 tools/gs_mix.py --music SOUNDTRACK.wav --voice narration.wav --coughs DIR(Coswara/20200604) --out DIR"""
import argparse, glob, json, os, numpy as np, soundfile as sf
from scipy import signal
ap = argparse.ArgumentParser()
for a in ('music', 'voice', 'coughs', 'out'): ap.add_argument('--' + a, required=True)
ap.add_argument('--duck', type=float, default=7); ap.add_argument('--voice-rms', type=float, default=-12); ap.add_argument('--gain', type=float, default=-1.7)
A = ap.parse_args(); SR = 48000; os.makedirs(A.out, exist_ok=True); db = lambda d: 10 ** (d / 20)
mus, sr = sf.read(A.music, always_2d=True); assert sr == SR; N = len(mus); rng = np.random.default_rng(1952)
f_ = lambda x, f, k: signal.sosfilt(signal.butter(2, f, k, fs=SR, output='sos'), x)
B = 60 / 134; T = lambda bar, beat: ((bar - 1) * 4 + beat - 1) * B
# ---- the voice: house chain (HP, presence, compression), then level
v, vs = sf.read(A.voice, always_2d=True); assert vs == SR; v = v.mean(1)
def peq(x, f, g, q): a = 10 ** (g / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q); b = np.array([1 + al * a, -2 * np.cos(w), 1 - al * a]); c = np.array([1 + al / a, -2 * np.cos(w), 1 - al / a]); return signal.lfilter(b / c[0], c / c[0], x)
v = f_(v, 85, 'hp'); v = peq(v, 190, 2.0, 1.0); v = peq(v, 3000, 3.5, 0.9); v = peq(v, 7500, -2.0, 1.0)
def env(x, at, rl):
    e, o, ka, kr = 0.0, np.empty(len(x)), np.exp(-1 / (at * SR)), np.exp(-1 / (rl * SR))
    for i, s in enumerate(np.abs(x)): k = ka if s > e else kr; e = k * e + (1 - k) * s; o[i] = e
    return o
lv = 20 * np.log10(np.maximum(env(v, .004, .08), 1e-9)); v *= db(np.minimum(0, (-24 - lv) * (1 - 1 / 3.5))); v = v / np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)) * db(A.voice_rms); v = np.tanh(v / db(-3)) * db(-3)
talk = signal.filtfilt(np.ones(960) / 960, 1, np.abs(v)) > .035; idx = np.where(talk)[0]; act = np.zeros(N)
i0 = idx[0]; prev = idx[0]; spans = []
for i in idx[1:]:
    if i - prev > .1 * SR: spans.append((i0, prev)); i0 = i
    prev = i
spans.append((i0, prev)); 
for a, b in spans: act[a:b] = 1
k = np.hanning(int(.09 * SR)); k /= k.sum(); act = np.clip(np.convolve(act, k, 'same'), 0, 1); duck = db(-A.duck * act); end = np.where(act > 0)[0][-1]
# ---- effects
O = np.zeros((N, 2)); nz = lambda d: rng.standard_normal(int(d * SR)); tt = lambda d: np.arange(int(d * SR)) / SR
peak = lambda x, d: x / (np.abs(x).max() + 1e-9) * db(d)
def fade(x, a, b): e = np.ones(len(x)); na, nb = int(a * SR), int(b * SR); e[:na] = np.linspace(0, 1, na); e[-nb:] = np.linspace(1, 0, nb); return x * e
def put(x, t, pan=0.0): i = int(round(t * SR)); x = x[:N - i]; th = (pan + 1) * np.pi / 4; O[i:i + len(x)] += np.stack([x * np.cos(th), x * np.sin(th)], 1) * 2 ** .5
def cough(who, t, src, d, g, pan=0, lp=None, room=0, kind='cough-heavy'):
    x, s = sf.read(glob.glob(f'{A.coughs}/{who}*/{kind}.wav')[0], always_2d=True); x = x.mean(1); x = signal.resample_poly(x, SR, s) if s != SR else x; x = f_(x[int(src * SR):int((src + d) * SR)], 110, 'hp')
    if lp: x = f_(x, lp, 'lp')
    if room: ir = nz(.7) * np.exp(-tt(.7) / .16); ir[0] = 0; w = signal.fftconvolve(x, ir / np.sqrt((ir ** 2).sum()) * room); w[:len(x)] += x; x = w
    put(fade(peak(x, g), .004, .1), t, pan)
def wind(t0, d, g, lo, hi, pan=0, rate=4, a=.2, b=.5, rise=0): x = f_(nz(d), [lo, hi], 'bandpass') * (1 + .5 * np.sin(tt(d) * rate)) * ((tt(d) / d) ** rise if rise else 1); put(fade(peak(x, g), a, b), t0, pan)
def bus(t0, d, g, g1=0, pan=0, f=31): t = tt(d); ph = 2 * np.pi * (f + .5 * np.sin(2 * np.pi * .7 * t)).cumsum() / SR; e = sum(np.sin(ph * k + k) / k ** .7 for k in range(1, 9)) * (1 + .3 * np.sin(ph / 2)) + .5 * f_(nz(d), [90, 420], 'bandpass'); put(fade(peak(e, g) * db(np.interp(t, [0, d], [0, g1])), .08, .35), t0, pan)
def bell(t0, g, pan=.2, lp=1500): t = tt(3.2); put(fade(f_(peak(sum(a * np.sin(2 * np.pi * 208 * r * t) * np.exp(-t / q) for r, a, q in ((.5, .7, 1.6), (1, 1, 1.1), (1.19, .5, .8), (1.5, .3, .6), (2, .45, .5), (2.66, .2, .3))), g), lp, 'lp'), .006, .8), t0, pan)
def step(t0, g, pan=0, hi=4200, lo=900): put(peak(f_(nz(.08), [lo, hi], 'bandpass') * np.exp(-tt(.08) / .014) + .7 * f_(nz(.08), [90, 300], 'bandpass') * np.exp(-tt(.08) / .02), g), t0, pan)
def lump(t0, g): f = rng.uniform(420, 1100); n = tt(.12); put(peak((np.sin(2 * np.pi * f * n) + .6 * np.sin(2 * np.pi * f * 2.37 * n)) * np.exp(-n / .012) + .8 * f_(nz(.12), [500, 4500], 'bandpass') * np.exp(-n / .018), g), t0, rng.uniform(-.35, .35))
def fire(t0, t1, g, n):
    put(fade(peak(f_(nz(t1 - t0), [70, 380], 'bandpass'), g), .1, .3), t0, .1)
    for q in rng.uniform(t0, t1 - .06, n): put(peak(f_(nz(.05), [1400, 7500], 'bandpass') * np.exp(-tt(.05) / rng.uniform(.004, .016)), g + rng.uniform(-6, 5)), q, rng.uniform(-.4, .4))
def thud(t0, g, f=70): n = tt(.3); put(peak(np.sin(2 * np.pi * f * n * np.exp(-n * 2)) * np.exp(-n / .06) + .5 * f_(nz(.3), [200, 1800], 'bandpass') * np.exp(-n / .02), g), t0)
# hook: ONE cough, the bus drawing away
cough('Ikw', .06, 1.10, .5, -9); bus(T(1, 4), 2.3, -21, -9)
# cold, coal, roofs
wind(T(3, 1), 1.5, -27, 420, 1300, .1); [step(T(3, 1) + .12 + q * .27, -28 - 2 * (q % 2), (-1) ** q * .3) for q in range(5)]
fire(T(3, 4), T(6, 3), -28, 52); [lump(T(4, 4) + .62 + q * .036, rng.uniform(-27, -21)) for q in range(9)]; [lump(T(5, 3) + .2 + q * .03, rng.uniform(-23, -16)) for q in range(17)]
x = f_(nz(.9), [140, 900], 'bandpass') * np.minimum(1, tt(.9) / .1) * np.exp(-tt(.9) / .28); put(peak(x, -19), T(5, 3) + .28); wind(T(6, 3) - .6, .62, -21, 260, 1500, a=.02, b=.06, rise=2); wind(T(6, 3), 2.7, -26, 240, 850, rate=3, a=.1)
bell(T(7, 1), -26, .3); wind(T(8, 1), 2.3, -27, 180, 600, rate=2); wind(T(9, 2), 1.4, -26, 500, 1600, rate=3)
# goodbye, poison, blind
fire(T(10, 1), T(11, 1), -36, 14); bus(T(11, 1), 2.6, -28, -8, .4); bell(T(11, 1), -27, -.2, 900); wind(T(11, 1), 3.4, -26, 120, 420, rate=1.4, rise=.6)
[step(T(13, 1) + q, -23, 0, 2200, 300) for q in (.62, .98)]; [step(T(14, 4) - .32 + q * .22, -22 + q * 2, .1, 2600, 300) for q in range(3)]; wind(T(14, 4) + .3, .5, -24, 300, 2400, a=.02, b=.3)
bus(T(16, 1), 7.1, -24, 3, .1, 24); [step(T(16, 1) + .2 + q * .61, -25 + min(5, q), (-1) ** q * .12, 2600, 300) for q in range(8)]; cough('RP28', T(19, 2), 1.45, .6, -27, .5, 1600, .8)
x = f_(nz(.9), [500, 1700], 'bandpass') * np.sin(np.pi * tt(.9) / .9) ** 2; put(peak(x, -28), T(18, 3))
# home
[step(T(20, 1) + q, -24, .1, 2600, 200) for q in (.08, .4)]; thud(T(20, 1) + .64, -13); cough('Ikw', T(20, 1) + .95, 3.02, .42, -16, .1, None, .25); x = f_(nz(.62), [300, 2200], 'bandpass') * (tt(.62) / .62); put(peak(x, -25), T(20, 4) + .1); thud(T(20, 4) + .76, -15, 95)
wind(T(21, 3), 1.4, -25, 700, 2600, rate=2, rise=.5); cough('awro', T(22, 2) + .18, 1.30, .36, -17, .15, None, .25); cough('awro', T(22, 2) + .54, 2.52, .34, -18, .15, None, .25)
# inside: a breath made of air noise only, then muffled blood and air
wind(T(23, 1), .95, -17, 500, 2600, rate=.1, a=.1, b=.08, rise=1.4); [thud(T(23, 3) + q * B * 2, -21, 48) for q in range(10)]; [wind(T(23, 3) + q * .72, .7, -25, 160, 520, rate=.1, a=.3, b=.35) for q in range(6)]
# the ward: feet, far coughs (men and women, real), a trolley
[step(T(26, 1) + .1 + q * .21, -26, .6 * np.sin(q), 3200, 700) for q in range(14)]; cough('4FJN', T(26, 1) + .35, .46, .4, -21, -.5, 2400, .9); cough('LyC', T(26, 3) + .3, 1.26, .45, -23, .5, 2200, .9); cough('RP28', T(27, 2) + .2, 2.80, .6, -24, .6, 1800, .9); cough('C7Q', T(28, 1), 1.46, .3, -26, -.6, 1800, .9); [wind(T(27, 1) + .25 + q * .7, .62, -25, 900, 3000, rate=.1, a=.25, b=.3) for q in range(2)]
# the wind, paper, birds of the air left out; the city's bell; the last wind
wind(T(28, 3) - .3, 4.6, -17, 220, 1500, rate=2.3, a=.4, b=1.2); [put(peak(f_(nz(.11), [1200, 6000], 'bandpass') * np.hanning(int(.11 * SR)), rng.uniform(-26, -20)), T(28, 3) + q, rng.uniform(-.4, .4)) for q in (.1, .22, .33, .5, .74, 1.0, 1.2, 1.38, 1.47, 1.55)]
bell(T(30, 1), -20, .1, 2400); bus(T(30, 4), 1.6, -24, -8); wind(T(31, 3), 5.3, -25, 260, 900, rate=1.3, a=.4, b=.5); bell(T(33, 1), -25, .3, 1300)
O[-int(.05 * SR):] *= np.linspace(1, 0, int(.05 * SR))[:, None]
g = db(A.gain); bed = mus * g; out = (mus * duck[:, None] + O) * g; out[:len(v)] += v[:, None] * g
tp = 20 * np.log10(np.abs(signal.resample_poly(out, 4, 1, axis=0)).max()); import pyloudnorm as pyln; M = pyln.Meter(SR)
def band(lo, hi): s = signal.butter(4, [lo, hi], 'band', fs=SR, output='sos'); q = np.concatenate([np.arange(a, b) for a, b in spans]); return round(float(20 * np.log10(signal.sosfilt(s, v)[q].std() / signal.sosfilt(s, (mus * duck[:, None]).mean(1))[q].std())), 1)
rep = dict(words=[(round(a / SR, 3), round(b / SR, 3)) for a, b in spans], music_back_to_full_s=round(end / SR, 3), duck_db=A.duck, trim_db=A.gain, music_untouched_after_hook=bool(np.allclose((out - O * g)[end + 1 + (len(v) if len(v) > end else 0):], bed[end + 1 + (len(v) if len(v) > end else 0):], atol=1e-12)), voice_over_music_db={'300-4000': band(300, 4000), '1000-4000': band(1000, 4000)}, sfx_under_music_db=round(float(20 * np.log10(O.std() / mus.std())), 1), lufs=round(M.integrated_loudness(out), 2), true_peak_dbtp=round(float(tp), 2), seconds=round(N / SR, 3)); print(json.dumps(rep, indent=1)); json.dump(rep, open(A.out + '/mix_report.json', 'w'), indent=1)
assert tp < -1 and rep['music_untouched_after_hook']; sf.write(A.out + '/FILM_MIX_FULL.wav', out, SR, subtype='PCM_24'); sf.write(A.out + '/SFX_STEM.wav', O * g, SR, subtype='PCM_16')
