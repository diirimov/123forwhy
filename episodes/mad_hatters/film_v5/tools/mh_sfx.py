"""
THE MAD HATTERS — scene sound effects for the whole film (0 - 60 s; V3 adds 16.4 - 60 s). Synthesised and non-vocal (no breaths, no
voices), placed on picture actions and the beat map, high-passed at 90 Hz and kept well under the music.
Writes sfx/SFX_STEM.wav and sfx/FILM_MIX_SFX.wav = FILM_MIX.wav (approved music + narration) + the stem.
Run from film/:  python3 tools/mh_sfx.py [--gain-db X]
"""
import os, re, sys, json, numpy as np, soundfile as sf
from scipy import signal
SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..')
base, sr0 = sf.read(os.path.join(ROOT, 'FILM_MIX.wav'), always_2d=True); assert sr0 == SR
N = len(base); OUT = np.zeros((N, 2)); rng = np.random.default_rng(1868)
GAIN = float(sys.argv[sys.argv.index('--gain-db') + 1]) if '--gain-db' in sys.argv else 0.0
bm = open(os.path.join(ROOT, 'src', 'beat_map.js')).read(); BM = json.loads(bm[bm.index('{'):bm.rindex('}') + 1])
def ev(k): return [e['t'] if isinstance(e, dict) else e for e in BM['events'][k]]
BEAT, BAR = BM['beat'], BM['bar']
def noise(n): return rng.standard_normal(n)
def bp(x, lo, hi): return signal.sosfilt(signal.butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f): return signal.sosfilt(signal.butter(2, f, 'low', fs=SR, output='sos'), x)
def hp(x, f): return signal.sosfilt(signal.butter(2, f, 'high', fs=SR, output='sos'), x)
def env(n, tau, att=0.001): t = np.arange(n) / SR; return np.exp(-t / tau) * (1 - np.exp(-t / att))
def put(x, t, g=1.0, pan=0.0):
    i = int(round(t * SR)); x = np.asarray(x, float)
    if x.ndim == 1: th = (pan + 1) * np.pi / 4; x = np.stack([x * np.cos(th), x * np.sin(th)], 1) * np.sqrt(2)
    if i >= N: return
    m = min(len(x), N - i); OUT[i:i + m] += x[:m] * g
def tink(pitch=1.0, dur=0.25, g=1.0):   # porcelain: a few inharmonic but soft partials, fast decay, no harsh top
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for f, a, d in ((2210, 1, 0.07), (3390, 0.55, 0.05), (4720, 0.3, 0.035), (1480, 0.35, 0.09)): y += a * np.sin(2 * np.pi * f * pitch * t + rng.uniform(0, 6)) * np.exp(-t / d)
    y = y * (1 - np.exp(-t / 0.0004)) + 0.15 * bp(noise(n), 2500, 7000) * env(n, 0.003)
    return lp(y, 8000) * g * 0.22
def shatter(g=1.0):
    n = int(0.9 * SR); y = np.zeros(n)
    burst = bp(noise(n), 1800, 7500) * env(n, 0.05, 0.0005); y += burst * 0.5
    y += lp(noise(n), 300) * env(n, 0.03, 0.0005) * 0.9   # the body of the impact
    for k in range(26):   # shards
        i = int(rng.uniform(0, 0.55) ** 1.6 * SR); s_ = tink(rng.uniform(0.8, 1.7), 0.18, rng.uniform(0.25, 0.8) * (1 - i / n))
        m = min(len(s_), n - i); y[i:i + m] += s_[:m]
    return y * g
def splash(g=1.0, dur=0.45):
    n = int(dur * SR); return bp(noise(n), 400, 3500) * env(n, dur * 0.25, 0.01) * g * 0.4
def swish(g=1.0, dur=0.18, lo=700, hi=4500):
    n = int(dur * SR); t = np.linspace(0, 1, n); return bp(noise(n), lo, hi) * np.sin(np.pi * t) ** 2 * g * 0.35
def clop(g=1.0):
    n = int(0.12 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 520 * t) * env(n, 0.012) * 0.6 + bp(noise(n), 600, 2600) * env(n, 0.01) + lp(noise(n), 250) * env(n, 0.02)) * g * 0.35
def hiss(dur, g=1.0, lo=2500, hi=7500, a=0.3, r=0.4):
    n = int(dur * SR); t = np.arange(n) / SR; e = np.minimum(1, t / a) * np.minimum(1, (dur - t) / r)
    return bp(noise(n), lo, hi) * np.clip(e, 0, 1) * g * 0.12
def thump(g=1.0, f=95):
    n = int(0.3 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * np.cumsum(f * (1 + 0.5 * np.exp(-t / 0.02))) / SR) * env(n, 0.06) + 0.4 * lp(noise(n), 600) * env(n, 0.015)) * g * 0.5
def ring(g=1.0, dur=2.2):   # MERCURY: a cold, soft glassy shimmer (sine partials, slow beating), no metal grind
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for f, a in ((1046.5, 1), (1568, 0.5), (2093, 0.35), (1052.5, 0.6)): y += a * np.sin(2 * np.pi * f * t) * np.exp(-t / 0.7)
    return y * (1 - np.exp(-t / 0.004)) * g * 0.05
def belts(dur, g=1.0):   # the line shafts: a low mechanical whirr with a slow flutter
    n = int(dur * SR); t = np.arange(n) / SR
    return bp(noise(n), 150, 900) * (0.7 + 0.3 * np.sin(2 * np.pi * 7.3 * t)) * np.minimum(1, np.minimum(t, dur - t) / 0.15) * g * 0.05

# ---- A1/A2: the cup on the saucer: clinks on the watch ticks while the hand trembles, rattles on the spasms
for t in ev('watch'):
    if 0.30 < t < 3.18: put(tink(rng.uniform(1.0, 1.12), 0.2, 0.28 + 0.25 * (t > 1.8)), t + 0.005, pan=0.1)
for t0 in (2.727, 3.18):
    for k in range(5): put(tink(rng.uniform(0.95, 1.2), 0.16, 0.55 * (1 - k / 6)), t0 + k * 0.034, pan=0.1)
put(splash(0.25, 0.3), 3.245, pan=-0.1)                    # V2: the tea pours over the lip
put(swish(0.5, 0.35, 400, 2500), 3.30)                    # the fall
put(shatter(1.0), 3.636, pan=0.0)                          # the shatter on the title slam
put(splash(0.6, 0.5), 3.65)
# ---- A4: the street: hooves (a 4-beat walk on the eighths), a soft wheel rumble
for t in ev('eighth'):
    if 4.6 < t < 6.3: put(clop(rng.uniform(0.45, 0.7)), t + 0.01, pan=0.35)
n = int(1.8 * SR); put(lp(noise(n), 180) * np.minimum(1, np.arange(n) / SR / 0.3) * np.minimum(1, (1.8 - np.arange(n) / SR) / 0.2) * 0.05, 4.55, pan=0.3)
# ---- B1: the ribbon pulled tight on the eighths; B2: the felt hat lands on her head
for t in ev('eighth'):
    if 6.36 < t < 6.8: put(swish(0.45, 0.1, 1500, 6000), t - 0.02, pan=-0.1)
put(thump(0.35, 160), 7.30, pan=0.15)
# ---- B3/B4: the spin (a skirt whoosh) and the hug (a soft cloth press)
# V2: the jump (a skirt whoosh on take-off), soft little landings, then the hug
put(swish(0.4, 0.4, 500, 3000), 8.34, pan=0.2)
for tl, g in ((8.636, 0.3), (8.94, 0.2), (9.09, 0.2)): put(thump(g, 140), tl, pan=0.2)
put(swish(0.35, 0.3, 300, 1800), 9.20, pan=0.1)
# ---- B5-B8: the factory: belts, steam, the brush
put(belts(5.5, 1.0), 10.91); put(hiss(5.4, 0.7, a=0.6, r=0.8), 10.95, pan=-0.2)
put(splash(0.35, 0.3), 12.82); put(tink(0.6, 0.25, 0.18), 12.83)
put(swish(0.5, 0.22, 900, 5000), 13.17, pan=0.2); put(swish(0.5, 0.22, 900, 5000), 13.41, pan=0.2)
put(hiss(0.9, 1.2, 1800, 6000, 0.5, 0.3), 13.64)
put(ring(1.0), 14.546); put(thump(0.4, 60), 14.546)

# ==== V3: 16.4 - 60 s =========================================================================================
# ---- C1: the factory years go by (belts, steam); C2-C5: the body - soft glassy mercury shimmers, never voices
put(belts(1.7, 0.9), 16.56); put(hiss(1.5, 0.5, a=0.3, r=0.5), 16.6, pan=-0.2)
put(swish(0.35, 0.5, 300, 2000), 17.9)
for t0, g in ((18.30, 0.35), (20.05, 0.3), (21.9, 0.35), (23.7, 0.3)): put(ring(g, 1.4), t0)
for t in ev('clap'):
    if 23.6 < t < 25.4: put(tink(0.75, 0.12, 0.12), t + 0.01, pan=0.2)          # the neuron misfires
# ---- D1: the needle misses the eye twice; D2: the shears slip and fall; D3: the clock ticks at night
for t0 in (25.98, 26.76): put(tink(1.7, 0.09, 0.16), t0, pan=0.15)
put(swish(0.3, 0.25, 600, 3000), 28.2, pan=0.3); put(thump(0.4, 180), 28.48, pan=0.3); put(tink(0.55, 0.3, 0.3), 28.49, pan=0.3)
for t in ev('beat'):
    if 29.09 < t < 30.9: put(clop(0.32), t + 0.005, pan=-0.15)
# ---- E1: the cup rattles when he snaps; E2: the hat falls; E4: the slam and the tools jumping
for k in range(6): put(tink(rng.uniform(0.95, 1.15), 0.14, 0.4 * (1 - k / 7)), 33.18 + k * 0.03, pan=0.3)
put(swish(0.3, 0.3, 400, 2200), 34.8); put(thump(0.35, 120), 35.2)
put(thump(1.0, 70), 36.38); put(thump(0.5, 140), 36.385)
for k, dt in enumerate((0.05, 0.11, 0.19, 0.3)): put(tink(rng.uniform(0.5, 0.8), 0.12, 0.25 * (1 - k / 5)), 36.38 + dt, pan=rng.uniform(-0.4, 0.4))
# ---- F: the street - a soft wheel rumble and distant hooves; F5 the cart passing the workshops
n = int(7.2 * SR); tt = np.arange(n) / SR; put(lp(noise(n), 200) * np.minimum(1, tt / 0.4) * np.minimum(1, (7.2 - tt) / 0.4) * 0.04, 40.0, pan=0.2)
for t in ev('eighth'):
    if 43.7 < t < 45.4 and rng.random() < 0.7: put(clop(rng.uniform(0.25, 0.4)), t + 0.01, pan=-0.4)
n = int(1.8 * SR); tt = np.arange(n) / SR; put(lp(noise(n), 260) * np.sin(np.pi * tt / 1.8) * 0.07, 45.46, pan=0.0)
# ---- G: years later - the spoon in the bowl, the spill, the help; the match cut tink
for k, td in enumerate((48.0, 48.08, 48.17, 48.25, 48.33)): put(splash(0.06, 0.08), td + 0.2, pan=-0.1)   # drips back into the bowl
put(tink(1.25, 0.2, 0.32), 48.67, pan=-0.05); put(tink(1.4, 0.12, 0.14), 48.73, pan=-0.05); put(splash(0.2, 0.3), 48.67, pan=-0.05)   # v5: the drop at 48.45 lands at 48.67   # the spoon clatters into the bowl
# v5: the spoon lies still in the bowl in G2 (no rim chatter)
put(tink(1.3, 0.15, 0.16), 51.25, pan=0.15); put(splash(0.08, 0.15), 51.36, pan=0.1); put(swish(0.2, 0.4, 300, 1500), 51.55)   # v5: she picks the spoon up, dips, carries
# ---- H1: the newspaper spins in and slaps down on the crash; H2 the hats fly; H3 the watch ticks into the loop
put(swish(0.45, 0.85, 900, 6000), 53.7); put(thump(0.6, 110), 54.545); put(swish(0.5, 0.08, 1500, 7000), 54.545)
put(swish(0.35, 0.3, 700, 4000), 56.55, pan=-0.6)                 # the cap thrown up
for k in range(2): put(clop(0.22), 56.555 + k * 0.419, pan=0.0)   # one man claps
for t in ev('beat'):
    if 57.3 < t < 60.0: put(tink(1.5, 0.06, 0.1 * (1 - (t - 57.3) / 3)), t, pan=0.3)

OUT = np.stack([hp(OUT[:, 0], 90), hp(OUT[:, 1], 90)], 1) * 10 ** (GAIN / 20)
os.makedirs(os.path.join(ROOT, 'sfx'), exist_ok=True)
sf.write(os.path.join(ROOT, 'sfx', 'SFX_STEM.wav'), OUT.astype(np.float32), SR, subtype='PCM_24')
mix = base + OUT; pk = np.max(np.abs(mix)); print('stem peak dBFS %.1f, mix peak %.3f' % (20 * np.log10(np.max(np.abs(OUT)) + 1e-9), pk))
sf.write(os.path.join(ROOT, 'sfx', 'FILM_MIX_SFX.wav'), mix, SR, subtype='PCM_24')
