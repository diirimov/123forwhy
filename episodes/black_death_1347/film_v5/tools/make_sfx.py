"""
THE BLACK DEATH — scene sound effects (V3_SFX). Synthesised, non-vocal, placed on picture actions and the beat map.
Human sounds (coughs) are NEVER synthesised: they are loaded from user-supplied recordings in sfx/user/ if present.
Writes sfx/SFX_STEM.wav and sfx/FILM_MIX_V3_SFX.wav = the locked FILM_MIX_V2.wav + the stem (nothing else changes).
Run from film_v5/:  python3 tools/make_sfx.py [--gain-db -x]
"""
import json, os, re, sys, glob, numpy as np, soundfile as sf
from scipy import signal
SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..')
base, sr0 = sf.read(os.path.join(ROOT, '..', 'film_v2', 'FILM_MIX_V2.wav'), always_2d=True); assert sr0 == SR
N = len(base); OUT = np.zeros((N, 2)); rng = np.random.default_rng(1347)
bm = open(os.path.join(ROOT, 'src', 'beat_map.js')).read()
def evt(name): m = re.search(r'"%s"\s*:\s*\[(.*?)\]\s*[,}]' % name, bm, re.S); return [float(x) for x in re.findall(r'"?t"?\s*:\s*([0-9.]+)|(?<![\w.])([0-9]+\.[0-9]+)(?![\w.])', m.group(1)) and [a or b for a, b in re.findall(r'"?t"?\s*:\s*([0-9.]+)|(?<![\w."])([0-9]+\.[0-9]+)(?![\w."])', m.group(1))]]
BEAT = 60 / 134.0; BAR = 4 * BEAT
def noise(n): return rng.standard_normal(n)
def bp(x, f, q=1.0): s = signal.butter(2, [max(20, f / (1 + 0.5 / q)), min(SR / 2 - 100, f * (1 + 0.5 / q))], 'band', fs=SR, output='sos'); return signal.sosfilt(s, x)
def lp(x, f): return signal.sosfilt(signal.butter(2, f, 'low', fs=SR, output='sos'), x)
def hp(x, f): return signal.sosfilt(signal.butter(2, f, 'high', fs=SR, output='sos'), x)
def env(n, tau, att=0.002): t = np.arange(n) / SR; return np.exp(-t / tau) * (1 - np.exp(-t / att))
def put(x, t, g=1.0, pan=0.0):
    i = int(round(t * SR)); x = np.asarray(x)
    if x.ndim == 1: th = (pan + 1) * np.pi / 4; x = np.stack([x * np.cos(th), x * np.sin(th)], 1) * np.sqrt(2)
    if i >= N or i + len(x) <= 0: return
    if i < 0: x = x[-i:]; i = 0
    m = min(len(x), N - i); OUT[i:i + m] += x[:m] * g
def fade(x, a=0.01, b=0.05): n = len(x); e = np.ones(n); na, nb = int(a * SR), int(b * SR); e[:na] = np.linspace(0, 1, na); e[-nb:] = np.linspace(1, 0, nb); return x * e
# ------------------------------------------------------------ generators (all non-vocal)
def thud(f=70, dur=0.35, g=1.0, body=0.6):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * np.cumsum(f * (1 + 0.7 * np.exp(-t / 0.025))) / SR) * env(n, dur * 0.28) + body * lp(noise(n), 420) * env(n, 0.04)) * g
def soft_thud(g=1.0): return thud(85, 0.28, g, 0.8)
def coin(pitch=1.0, dur=0.5, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for f, a, d in ((2650, 1, 0.16), (3980, 0.7, 0.11), (5420, 0.5, 0.08), (7150, 0.3, 0.05)): y += a * np.sin(2 * np.pi * f * pitch * t + rng.uniform(0, 6)) * np.exp(-t / d)
    return (y * (1 - np.exp(-t / 0.0005)) + 0.25 * hp(noise(n), 3000) * env(n, 0.004)) * g * 0.25
def coin_drop(t0, pitch, g):
    put(coin(pitch, 0.55, g), t0)
    for k, (dt, gg) in enumerate(((0.07, 0.55), (0.12, 0.3), (0.155, 0.16))): put(coin(pitch * (1.04 + 0.03 * k), 0.3, g * gg), t0 + dt)
def glass(pitch=1.0, dur=0.7, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for f, a, d in ((1580, 1, 0.34), (2870, 0.6, 0.22), (4410, 0.4, 0.14), (6100, 0.2, 0.08)): y += a * np.sin(2 * np.pi * f * pitch * t + rng.uniform(0, 6)) * np.exp(-t / d)
    return (y * (1 - np.exp(-t / 0.0008))) * g * 0.22
def cloth(dur=0.35, g=1.0, lo=500, hi=3500):
    n = int(dur * SR); x = bp(noise(n), np.sqrt(lo * hi), 0.6); am = np.abs(lp(noise(n), 18)) * 6 + 0.2
    return fade(x * am / (np.abs(x * am).max() + 1e-9), 0.03, 0.15 * dur) * g * 0.5
def creak(dur=1.0, f0=260, f1=190, g=1.0, rough=0.5):
    n = int(dur * SR); t = np.arange(n) / SR; f = np.linspace(f0, f1, n) * (1 + 0.06 * lp(noise(n), 9) * 4)
    ph = np.cumsum(f) / SR; pulse = np.maximum(0, np.sin(2 * np.pi * ph)) ** 6 * (1 + rough * np.sign(np.sin(2 * np.pi * ph * 0.37 + rng.uniform(0, 6))) * 0.3)
    y = bp(pulse, 700, 1.1) + 0.5 * bp(pulse, 1500, 1.2); y = lp(y, 2600)
    e = np.minimum(1, t / (0.08 * dur + 1e-3)) * np.minimum(1, (dur - t) / (0.25 * dur)) * (0.6 + 0.4 * np.abs(lp(noise(n), 6)) * 5)
    return y * e * g / (np.abs(y).max() + 1e-9) * 0.5
def water(dur=8.0, g=1.0):
    n = int(dur * SR); x = lp(noise(n), 700) * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(0.22 + 0.05 * lp(noise(n), 1) * 4) / SR)) ** 2
    return fade(x / (np.abs(x).max() + 1e-9), 1.0, 1.5) * g * 0.5
def grind(dur=0.4, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; b = bp(noise(n), 900, 0.7) * (0.4 + 0.6 * np.abs(lp(noise(n), 30)) * 5)
    return lp(b, 2500) * np.sin(np.pi * t / dur) ** 1.5 * g * 0.6
def hiss(dur=0.9, g=1.0):
    n = int(dur * SR); return (bp(noise(n), 4800, 0.5) * env(n, dur * 0.3, 0.03) + 0.4 * lp(noise(n), 260) * env(n, 0.25, 0.01)) * g * 0.5
def user(name):
    fs = sorted(glob.glob(os.path.join(ROOT, 'sfx', 'user', name + '*'))); out = []
    for f in fs:
        x, sr = sf.read(f, always_2d=True); x = x.mean(1)
        if sr != SR: x = signal.resample_poly(x, SR, sr)
        x = hp(x, 80); out.append(x / (np.abs(x).max() + 1e-9))
    return out
CUES = []
def cue(t, name, g): CUES.append({'t': round(t, 3), 'name': name, 'gain': g})
# ------------------------------------------------------------ cue sheet (time = on-screen action)
# opening: ship and water under the sailor / cog (0-9 s), quiet
put(water(9.0, 0.45), 0.0); cue(0, 'water bed', 0.1)
for t, d in ((0.5, 1.1), (3.4, 1.4), (6.2, 1.2)): put(creak(d, 230, 180, 0.12, 0.4), t, 2.6, -0.3); cue(t, 'ship creak', 0.12)
# human coughs: the user's own recordings (ElevenLabs, supplied 2026-12-13), placed once each where the picture coughs,
# never sliced or looped on the grid ("не делай из этого бит"), level-matched to what plays underneath
def rec(name, a=0.0, b=None, hpf=110, lpf=None, verb=0.0):
    x, sr = sf.read(os.path.join(ROOT, 'sfx', 'user', name), always_2d=True); x = x.mean(1)
    if sr != SR: x = signal.resample_poly(x, SR, sr)
    x = x[int(a * SR): int(b * SR) if b else None]; x = hp(x, hpf)
    if lpf: x = lp(x, lpf)
    if verb: ir = noise(int(0.45 * SR)) * env(int(0.45 * SR), 0.12, 0.004); x = x + verb * signal.fftconvolve(x, ir)[:len(x)] / np.abs(ir).sum() * 8
    return fade(x / (np.abs(x).max() + 1e-9), 0.005, 0.12)
def rms(x): return np.sqrt((np.asarray(x) ** 2).mean()) + 1e-12
def put_rel(x, t, rel_db, ref=None, pan=0.0):
    a, b = ref or (t, t + len(x) / SR); ref_r = rms(base[int(a * SR):int(b * SR)]); xr = rms(x[np.abs(x) > 0.05 * np.abs(x).max()])
    put(x, t, ref_r / xr * 10 ** (rel_db / 20), pan); return 20 * np.log10(ref_r / xr * 10 ** (rel_db / 20))
coughs = os.listdir(os.path.join(ROOT, 'sfx', 'user'))
if 'cough_sailor_dry.wav' in coughs:   # 0:02 the sailor (fit onsets 0.18 / 0.60 in the file = the picture's 2.239 / 2.687); under the narration,
    x = rec('cough_sailor_dry.wav', 0.0, 1.5, hpf=160)                  # so it sits well below the voice ("death to Europe")
    put_rel(x, 2.239 - 0.18, -11, (2.0, 3.2), -0.15); cue(2.239, 'USER cough sailor (dry)', -11)
if 'cough_sailor_wet.wav' in coughs:   # 0:43 the man in the lane: two fits (43.035, 43.931), the wheeze after
    x = rec('cough_sailor_wet.wav', 0.0, 2.6, hpf=120)
    put_rel(x, 43.035 - 0.02, -8, (43.0, 44.6), -0.25); cue(43.035, 'USER cough lane man (wet)', -8)
if 'cough_woman.wav' in coughs:        # 0:45 a woman coughing further up the lane (distant, off-screen right)
    x = rec('cough_woman.wav', 0.7, 2.6, hpf=200, lpf=3200, verb=0.5)
    put_rel(x, 45.35 - 0.24, -17, (45.1, 47.0), 0.5); cue(45.35, 'USER cough woman (distant)', -17)
for i, t in enumerate((2.239, 2.687)): put(soft_thud(0.10 - 0.02 * i), t + 0.01); put(cloth(0.25, 0.06), t, 0, 0.0)
# F6: the basket slips and lands on the kick 27.313; loaves roll; knees drop; she catches him
put(thud(78, 0.4, 0.11), 27.313); put(cloth(0.3, 0.05), 27.28); cue(27.313, 'basket lands', 0.22)
for dt, gg in ((0.11, 0.1), (0.2, 0.07), (0.31, 0.05)): put(soft_thud(gg), 27.313 + dt, 1, 0.3)
put(soft_thud(0.12), 27.46); put(cloth(0.35, 0.07), 27.44); put(soft_thud(0.10), 27.74); put(cloth(0.4, 0.07), 27.72); cue(27.46, 'knees', 0.16)
put(cloth(0.5, 0.10), 27.78); put(soft_thud(0.09), 27.88); cue(27.8, 'she catches him', 0.11)
# P1: physician's flask, a tick of glass on the swirl
put(glass(1.0, 0.8, 0.30), 46.75, 1, -0.2); put(glass(0.92, 0.6, 0.2), 47.45, 1, -0.2); cue(46.75, 'flask', 0.1)
# P2: the pestle (taps from the music's 'ost' events inside the shot) over a quiet scrape, then the coins
t0 = 48.358
for t in [x for x in evt('ost') if t0 + 0.05 < x < t0 + 1.8]: put(thud(180, 0.12, 0.14, 0.4), t)
for k in range(5): put(grind(0.4, 0.18), t0 + 0.1 + k * 0.42, 1, 0.0)
cue(t0, 'pestle', 0.07)
put(cloth(0.4, 0.08, 800, 5000), t0 + 1.7 * BEAT)   # purse rustle (just before the coins)
tc = t0 + 1.9 * BEAT
for i in range(4): coin_drop(tc + i * 0.09 + 0.42, 1.0 + 0.06 * i, 0.2 - 0.025 * i)
cue(tc + 0.42, 'coins', 0.5)
# L3: the box passes hand to hand (soft paper/cardboard press)
put(cloth(0.2, 0.25, 1500, 6000), 86.62); put(soft_thud(0.10), 86.72); cue(86.65, 'hand-off', 0.08)
# B1: the sexton's rope on each bell (a strained creak, then his weight)
for tb in (53.731, 54.627, 55.522):
    put(creak(0.55, 300, 220, 0.2, 0.7), tb + 0.05, 1.4, 0.2); put(cloth(0.3, 0.07), tb + 0.35); cue(tb + 0.05, 'rope', 0.2)
# E1: the lantern is snuffed on the final hit, a thread of smoke, then the hatch creaks open and the ship answers
put(hiss(1.1, 0.12), 87.761); put(thud(60, 0.5, 0.10), 87.761); cue(87.761, 'lantern snuffed', 0.14)
put(creak(0.9, 200, 150, 0.14, 0.4), 88.75, 0.4, -0.3); put(creak(0.8, 170, 220, 0.11, 0.4), 89.2); cue(89.05, 'hatch', 0.12)
# ------------------------------------------------------------ mix
gain_db = float(sys.argv[sys.argv.index('--gain-db') + 1]) if '--gain-db' in sys.argv else 0.0
stem = OUT * 10 ** (gain_db / 20)
stem = np.stack([hp(stem[:, 0], 70), hp(stem[:, 1], 70)], 1)
mix = base + stem; pk = np.abs(mix).max()
os.makedirs(os.path.join(ROOT, 'sfx'), exist_ok=True)
sf.write(os.path.join(ROOT, 'sfx', 'SFX_STEM.wav'), stem, SR, subtype='PCM_24')
trim = 1.0
if pk > np.abs(base).max() + 0.004: trim = (np.abs(base).max() + 0.004) / pk   # never raise the master peak above the approved mix (a trim is the only allowed change to the music level)
sf.write(os.path.join(ROOT, 'sfx', 'FILM_MIX_V3_SFX.wav'), mix * trim, SR, subtype='PCM_24')
json.dump(CUES, open(os.path.join(ROOT, 'sfx', 'sfx_cues.json'), 'w'), indent=1)
print('cues', len(CUES), 'user files', len(coughs), 'base peak %.3f stem peak %.3f mix peak %.3f trim %.3f' % (np.abs(base).max(), np.abs(stem).max(), pk, trim))
