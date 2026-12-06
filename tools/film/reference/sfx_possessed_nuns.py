"""Synthesised, beat-map-synced sound effects for V2, mixed under the untouched music (+ narration)."""
import json, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
SR = 48000
BM = json.loads(open('src/beat_map.js').read()[len('const BM = '):].rstrip().rstrip(';'))
bars, s16 = BM['bars'], BM['s16']
ST = lambda b, s: bars[b] + s * s16
ev = lambda n: sorted(e if isinstance(e, float) else e['t'] for e in BM['events'][n])
mix_in, _ = sf.read('/tmp/claude-0/-home-user-123forwhy/9fc258c2-00f0-5395-9305-98f18d51efc0/scratchpad/final_mix.wav', always_2d=True)  # music + narration (V1 mix, music untouched)
N = len(mix_in); fx = np.zeros((N, 2)); rng = np.random.default_rng(5)
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo / (SR / 2), min(hi / (SR / 2), 0.99)], 'bandpass', output='sos'), x)
def put(x, t, g=1.0, pan=0.0):
    i = int(t * SR); n = min(len(x), N - i)
    if n <= 0 or i < 0: return
    a = (pan + 1) * np.pi / 4; fx[i:i + n, 0] += x[:n] * g * np.cos(a); fx[i:i + n, 1] += x[:n] * g * np.sin(a)
def env(n, att, dec): t = np.arange(n) / SR; return np.minimum(1, t / max(att, 1e-4)) * np.exp(-t / dec)
def noise(sec): return rng.normal(0, 1, int(sec * SR))
def click(f, dec=0.01, sec=0.05):
    t = np.arange(int(sec * SR)) / SR; return np.sin(2 * np.pi * f * t) * np.exp(-t / dec) + bp(noise(sec), 2000, 9000) * np.exp(-t / 0.002) * 0.5
def bead(): return click(rng.uniform(2200, 3800), 0.006, 0.03) * 0.6
def footstep(heavy=0.5):
    n = noise(0.14); x = bp(n, 120, 1800) * env(len(n), 0.002, 0.03) + bp(n, 2500, 7000) * env(len(n), 0.001, 0.01) * 0.4
    return x * (0.5 + heavy)
def whoosh(sec=0.45, lo=300, hi=2500):
    n = noise(sec); t = np.arange(len(n)) / SR; e = np.sin(np.pi * t / sec) ** 2
    return bp(n, lo, hi) * e * 0.6
def thud(f=70, sec=0.6, bright=1.0):
    t = np.arange(int(sec * SR)) / SR; x = np.sin(2 * np.pi * (f + 60 * np.exp(-t / 0.03)) * t) * np.exp(-t / 0.18)
    x += bp(noise(sec), 200, 3000) * np.exp(-t / 0.03) * 0.6 * bright
    return np.tanh(1.5 * x) * 0.8
def metal(f0=320, sec=1.2):
    t = np.arange(int(sec * SR)) / SR; x = np.zeros_like(t)
    for r, a in ((1, 1), (2.76, 0.6), (5.4, 0.4), (8.9, 0.25)): x += a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t / (0.5 / r ** 0.5))
    return x * 0.3 + bp(noise(sec), 1000, 8000) * np.exp(-t / 0.01) * 0.4
def chain(sec=0.4):
    x = np.zeros(int(sec * SR))
    for k in range(9): i = int(rng.uniform(0, sec * 0.8) * SR); c = click(rng.uniform(3000, 6500), 0.004, 0.03); x[i:i + len(c)] += c[:len(x) - i] * rng.uniform(0.3, 0.8)
    return x
# ---------------------------------------------------------------- placement
put(whoosh(0.4, 400, 3000), ST(0, 8) - 0.2, 0.35, -0.2)                     # Claire's arch: robe whoosh
put(np.concatenate([bead() * rng.uniform(.4, .8) for _ in range(1)]), bars[1] + 0.03, 0.4)    # rosary slips
for k in range(14): put(bead(), ST(1, 4) + k * 0.018 + rng.uniform(0, 0.012), 0.55 * np.exp(-k * 0.15), rng.uniform(-0.4, 0.4))  # beads hit the floor
put(whoosh(0.35, 500, 4000), ST(1, 12) + 0.02, 0.3, 0.2)                    # heads turn
put(whoosh(0.5, 200, 2000), bars[2] - 0.12, 0.35)                           # impact swell
for t in [x for x in ev('kick') if bars[6] <= x < bars[7]]: put(footstep(0.3), t, 0.35, rng.uniform(-.3, .3))       # procession
put(thud(60, 0.8), bars[10] - 0.005, 0.6); put(metal(180, 0.8), bars[10], 0.12)                                       # doors slam
for t in [x for x in ev('kick') if bars[10] <= x < bars[11]]: put(footstep(0.6), t, 0.3)                              # exorcists stride
put(whoosh(0.3, 600, 4000), ST(10, 8) - 0.15, 0.3)                          # crucifix raised
put(thud(110, 0.35, 1.4), bars[11], 0.45)                                   # book slams open
put(bp(noise(0.5), 2000, 9000) * env(int(0.5 * SR), 0.01, 0.12) * 0.5, ST(11, 8), 0.4, 0.3)  # holy water
for t in [x for x in ev('kick') if bars[14] <= x < bars[15]]:
    for j in range(3): put(footstep(0.2), t + rng.uniform(-0.03, 0.06), 0.18, rng.uniform(-.7, .7))                   # the town walking
put(whoosh(0.4, 300, 2500), bars[17] + 8 * s16, 0.3)                       # the nuns turn to point
put(thud(55, 0.9, 0.6), bars[21] - 0.005, 0.65)                             # pact slammed down
put(thud(160, 0.25, 1.6), ST(22, 0), 0.5)                                   # gavel
put(metal(140, 1.4), ST(22, 8), 0.35); put(chain(0.5), ST(22, 11), 0.35)    # cell door clang, chains
for t in [x for x in ev('kick') if bars[23] <= x < bars[24]]: put(footstep(0.6), t, 0.3); put(chain(0.25), t + 0.02, 0.15)
# fire: crackle bed from ignition to the white-out
f0, f1 = ST(25, 8), bars[29]; n = int((f1 - f0) * SR)
crk = bp(noise(f1 - f0), 400, 2500) * 0.05
for k in range(int((f1 - f0) * 28)):
    i = int(rng.uniform(0, n - 2000)); c = click(rng.uniform(800, 3000), 0.003, 0.03); crk[i:i + len(c)] += c * rng.uniform(0.1, 0.6)
shape = np.minimum(1, np.arange(n) / (0.8 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.3 * SR))
put(crk * shape, f0, 0.5)
put(whoosh(0.6, 200, 1500), ST(25, 8) - 0.1, 0.5)                           # pyre ignites
put(whoosh(0.4, 300, 3000), bars[33] - 0.25, 0.35)                          # they rise
put(whoosh(0.3, 500, 4000), bars[35] - 0.08, 0.45)                          # all turn at once
put(whoosh(0.6, 200, 2000) * 0.8, bars[36] - 0.05, 0.4)                     # candles snuffed
# church ambience bed (convent scenes): very low filtered air + low hum
amb = bp(noise(N / SR), 80, 600) * 0.012 + bp(noise(N / SR), 2000, 6000) * 0.002
fx[:, 0] += amb[:N]; fx[:, 1] += np.roll(amb, 2400)[:N]
# keep effects out of the low end that carries the groove
fx = signal.sosfilt(signal.butter(2, 90 / (SR / 2), 'highpass', output='sos'), fx, axis=0)
fx *= 10 ** (-4 / 20)
out = mix_in + fx
for _ in range(3):
    up = signal.resample_poly(out, 4, 1, axis=0); pk = np.abs(up).max(1).reshape(-1, 4).max(1)[:N]
    need = np.minimum(1, 0.87 / np.maximum(pk, 1e-9)); g = minimum_filter1d(need, 241); g = uniform_filter1d(g, 241); g = np.minimum(g, minimum_filter1d(need, 121)); out *= g[:, None]
m = pyln.Meter(SR)
print('music+narr LUFS', round(m.integrated_loudness(mix_in), 2), 'final LUFS', round(m.integrated_loudness(out), 2), 'fx LUFS', round(m.integrated_loudness(fx), 2),
      'TP', round(20 * np.log10(np.abs(signal.resample_poly(out, 4, 1, axis=0)).max()), 2))
sf.write('/tmp/claude-0/-home-user-123forwhy/9fc258c2-00f0-5395-9305-98f18d51efc0/scratchpad/v2_audio.wav', out, SR, subtype='PCM_24')
sf.write('assets/sfx/sfx_stem.wav', fx.astype(np.float32), SR, subtype='PCM_24')
