"""
FORGOTTEN RELIGIONS v2 — scene sound effects, synthesised and placed on the measured beat map and the on-screen actions.
Writes FORGOTTEN_RELIGIONS_V2_SFX_STEM.wav (48 kHz stereo) and FORGOTTEN_RELIGIONS_V2_FINAL_MIX.wav
(approved V4 soundtrack untouched + narration at 0.15 s with a light duck under the line only + SFX stem),
true peak <= -1.2 dBTP, plus tools/sfx_cues.json. Run from forgotten_religions_v2/.
"""
import json, sys, os, numpy as np, soundfile as sf
from scipy import signal
from scipy.ndimage import uniform_filter1d
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'forgotten_gods_v2', 'source'))
import dsp as D
SR = 48000
BMJ = json.load(open('../forgotten_gods_v4/FORGOTTEN_GODS_V4_EVENTS.json'))
BARS, S16, SWING = BMJ['bars'], BMJ['s16'], BMJ['swing']
SB = lambda b: BARS[b]
def SS(b, s):
    w = int(np.floor(s)); return BARS[b] + s * S16 + ((SWING - 0.5) * 2 * S16 if w % 2 == 1 else 0)
EV = {k: sorted(e['t'] for e in v) for k, v in BMJ['events'].items() if v}
music, _ = sf.read('../forgotten_gods_v4/FORGOTTEN_GODS_V4_FULL.wav', always_2d=True)
N = len(music)
OUT = np.zeros((N, 2))
rng = np.random.default_rng(1)
def noise(n): return rng.standard_normal(n)
def env_exp(n, tau, att=0.002): t = np.arange(n) / SR; return np.exp(-t / tau) * (1 - np.exp(-t / att))
def put(x, t, g=1.0, pan=0.0):
    i = int(round(t * SR))
    if x.ndim == 1:
        th = (pan + 1) * np.pi / 4; x = np.stack([x * np.cos(th), x * np.sin(th)], 1) * np.sqrt(2)
    if i >= N: return
    m = min(len(x), N - i)
    if i < 0: x = x[-i:]; m = min(len(x), N); i = 0
    OUT[i:i + m] += x[:m] * g

# ------------------------------------------------------------------ sound generators
def boom(f0=46, dur=2.2, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f0 * (1 + 1.2 * np.exp(-t / 0.08)); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(n, dur * 0.35)
    body = D.lp(noise(n), 300) * env_exp(n, 0.12) * 0.6 + D.bp(noise(n), 1200, 0.8) * env_exp(n, 0.02) * 0.4
    return np.tanh(1.4 * (s + body)) * g
def gong(f0=110, dur=4.0, g=1.0, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for r, a, d in ((1, 1, 1), (1.47, 0.6, 0.8), (2.09, 0.5, 0.6), (2.76, 0.4, 0.5), (3.6, 0.25 * bright, 0.35), (4.9, 0.15 * bright, 0.25)):
        y += a * np.sin(2 * np.pi * f0 * r * t + rng.uniform(0, 6)) * np.exp(-t / (dur * 0.33 * d)) * (1 + 0.1 * np.sin(2 * np.pi * 3.1 * r * t))
    return y * (1 - np.exp(-t / 0.004)) * g * 0.3
def bell(f0=392, dur=3.0, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for r, a, d in ((0.5, 0.5, 1.2), (1, 1, 1), (1.19, 0.5, 0.7), (1.5, 0.4, 0.6), (2.0, 0.45, 0.5), (2.66, 0.3, 0.35), (3.24, 0.2, 0.25)):
        y += a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t / (dur * 0.3 * d))
    return y * (1 - np.exp(-t / 0.002)) * g * 0.25
def stone_grind(dur=1.0, g=1.0, rough=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    b = np.cumsum(noise(n)); b = b - D.onepole_lp(b, 20); b /= np.abs(b).max() + 1e-9
    am = 0.6 + 0.4 * np.abs(D.onepole_lp(noise(n), 25)) * 4 * rough
    y = (D.bp(b, 260, 0.7) + 0.5 * D.bp(noise(n), 900, 1.2) * 0.3) * am
    e = np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.15)
    return y * e * g * 0.9
def thud(g=1.0, f=70):
    n = int(0.5 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * np.cumsum(f * (1 + 0.6 * np.exp(-t / 0.02))) / SR) * env_exp(n, 0.09) + D.lp(noise(n), 500) * env_exp(n, 0.03) * 0.6) * g
def frame_drum(g=1.0):
    n = int(0.6 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * np.cumsum(95 * (1 + 0.25 * np.exp(-t / 0.03))) / SR) * env_exp(n, 0.16) + D.bp(noise(n), 1800, 1.0) * env_exp(n, 0.012) * 0.7) * g * 0.7
def cymbal(dur=1.4, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for _ in range(40):
        f = rng.uniform(2400, 9500); y += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * rng.uniform(0.2, 1) * np.exp(-t / rng.uniform(0.2, dur * 0.5))
    y = y / 20 + D.hp(noise(n), 4000) * env_exp(n, 0.18) * 0.7
    return y * (1 - np.exp(-t / 0.001)) * g * 0.5
def footsteps_crowd(g=1.0, people=8):
    n = int(0.35 * SR); out = np.zeros((n, 2))
    for k in range(people):
        d = int(abs(rng.normal(0, 0.018)) * SR); m = n - d; t = np.arange(m) / SR
        y = D.lp(noise(m), rng.uniform(250, 500)) * env_exp(m, 0.03) + D.bp(noise(m), 2200, 1.5) * env_exp(m, 0.008) * 0.35
        th = (rng.uniform(-0.8, 0.8) + 1) * np.pi / 4; out[d:, 0] += y * np.cos(th); out[d:, 1] += y * np.sin(th)
    return out / np.sqrt(people) * g * 0.8
def cloth(dur=0.45, g=1.0, up=True):
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur
    fc = 400 * (3000 / 400) ** (u if up else 1 - u)
    return D.tv_lp(noise(n), fc, 1.2) * np.sin(np.pi * u) ** 1.5 * g * 0.6
def fire_bed(dur, g=1.0):
    n = int(dur * SR)
    roar = D.lp(noise(n), 400) * 0.25
    pops = (rng.random(n) < 30 / SR) * rng.uniform(0.3, 1, n); pops = D.bp(pops, 3000, 0.8) * 3
    crack = (rng.random(n) < 6 / SR) * rng.uniform(0.5, 1, n); crack = D.hp(signal.lfilter([1], [1, -0.97], crack), 800) * 0.8
    return (roar + pops + crack) * g
def torch_ignite(g=1.0):
    n = int(0.9 * SR); t = np.arange(n) / SR
    wh = D.tv_lp(noise(n), 300 + 4000 * np.minimum(1, t / 0.15) * np.exp(-t / 0.4), 1.4) * env_exp(n, 0.35, 0.03)
    return (wh + fire_bed(0.9, 0.4)[:n] * np.minimum(1, t / 0.1)) * g * 0.7
def snuff(g=1.0):
    n = int(0.4 * SR); t = np.arange(n) / SR
    return D.tv_lp(noise(n), 2500 * np.exp(-t / 0.08) + 200, 1.0) * env_exp(n, 0.12, 0.01) * g * 0.5
def shimmer(dur=1.5, g=1.0, f0=880, n_par=24, rise=False):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for _ in range(n_par):
        f = f0 * 2 ** rng.uniform(0, 3); ph = rng.uniform(0, 6); st = rng.uniform(0, dur * 0.8)
        e = np.where(t > st, np.exp(-(t - st) / rng.uniform(0.08, 0.5)), 0)
        y += np.sin(2 * np.pi * f * t + ph) * e * rng.uniform(0.3, 1)
    y /= n_par ** 0.5
    if rise: y *= np.minimum(1, t / (dur * 0.7)) ** 2
    return D.hp(y, 1500) * g * 0.35
def swell(dur=2.0, g=1.0, f=(220, 330, 440, 660)):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for fr in f:
        for dt in (-4, 0, 5): y += np.sin(2 * np.pi * fr * 2 ** (dt / 1200) * t + rng.uniform(0, 6))
    e = np.minimum(1, t / (dur * 0.35)) ** 2 * np.exp(-np.maximum(0, t - dur * 0.35) / (dur * 0.3))
    return D.lp(y / (len(f) * 3), 5000) * e * g * 0.5
def dark_whoosh(dur=1.2, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur
    y = D.tv_lp(noise(n), 3000 * (1 - u) ** 2 + 80, 1.5) * np.sin(np.pi * u) ** 1.2
    sub = np.sin(2 * np.pi * np.cumsum(70 * (1 - 0.5 * u)) / SR) * np.sin(np.pi * u) * 0.6
    return (y + sub) * g * 0.6
def collision(g=1.0):
    n = int(1.2 * SR); t = np.arange(n) / SR
    return (boom(55, 1.2, 0.8)[:n] * 0.7 + D.hp(noise(n), 2000) * env_exp(n, 0.05) * 0.5 + shimmer(1.2, 1, 1200, 30)[:n]) * g
def crack(g=1.0):
    n = int(1.6 * SR); y = np.zeros(n)
    for k in range(14):
        st = int(abs(rng.normal(0, 0.12)) * SR); m = int(0.04 * SR)
        if st + m < n: y[st:st + m] += D.hp(noise(m), 1500) * np.exp(-np.arange(m) / (0.004 * SR)) * rng.uniform(0.4, 1)
    t = np.arange(n) / SR
    y += D.lp(noise(n), 200) * env_exp(n, 0.4) * 0.6
    return y * g
def debris(dur=1.8, g=1.0):
    n = int(dur * SR); y = np.zeros(n)
    for k in range(90):
        st = int((rng.uniform(0, 1) ** 1.5) * dur * 0.9 * SR); m = int(0.06 * SR)
        if st + m < n: y[st:st + m] += D.bp(noise(m), rng.uniform(800, 4000), 2) * np.exp(-np.arange(m) / (0.008 * SR)) * rng.uniform(0.2, 1) * (1 - st / n)
    return y * g
def underground_tone(dur, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    y = D.lp(noise(n), 120) * 0.6 + D.bp(noise(n), 300, 3) * 0.15 + np.sin(2 * np.pi * 52 * t) * 0.08
    return y * np.minimum(1, t / 0.8) * np.minimum(1, (dur - t) / 0.6) * g

# tag every generated sound so the cue sheet can be exported
CUES, _TAG = [], {}
def _tagged(fn):
    def w(*a, **k):
        y = fn(*a, **k); _TAG[id(y)] = fn.__name__; return y
    return w
for _n in ('boom gong bell stone_grind thud frame_drum cymbal footsteps_crowd cloth fire_bed torch_ignite snuff shimmer swell '
           'dark_whoosh collision crack debris underground_tone').split():
    globals()[_n] = _tagged(globals()[_n])
_put = put
def put(x, t, g=1.0, pan=0.0):
    nm = _TAG.get(id(x), 'stone_step' if len(x) < 0.1 * SR else 'misc')
    CUES.append({'t': round(float(t), 4), 'sound': nm, 'dur': round(len(x) / SR, 3), 'gain': round(float(g), 3), 'pan': round(float(pan), 2)})
    _put(x, t, g, pan)
BUTTON = EV['button'][0]

def wind(dur, g=1.0, f=500):
    n = int(dur * SR); t = np.arange(n) / SR
    y = D.tv_lp(noise(n), f * (1 + 0.5 * np.sin(2 * np.pi * 0.23 * t) + 0.3 * np.sin(2 * np.pi * 0.61 * t + 1)), 2.0)
    return y * np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.6) * g
def knock(g=1.0):
    n = int(0.18 * SR); return (D.bp(noise(n), 180, 2) * 1.2 + D.bp(noise(n), 700, 3) * 0.5) * env_exp(n, 0.025) * g
def clink(f=2400, g=1.0):
    n = int(0.9 * SR); t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * r * t) * a for r, a in ((1, 1), (2.71, 0.5), (5.2, 0.25))) * env_exp(n, 0.18) * g * 0.4
def whoosh(dur=0.5, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    y = D.tv_lp(noise(n), 300 + 2600 * np.sin(np.pi * t / dur) ** 2, 1.2); return y * np.sin(np.pi * t / dur) ** 2 * g
def street_bed(dur, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    y = D.bp(noise(n), 420, 0.8) * (0.6 + 0.4 * D.onepole_lp(np.abs(noise(n)), 2.0) * 3) + D.hp(noise(n), 3000) * 0.05
    return y * np.minimum(1, t / 0.4) * np.minimum(1, (dur - t) / 0.5) * g
for _n in 'wind knock clink whoosh street_bed'.split(): globals()[_n] = _tagged(globals()[_n])
def inr(t, a, b): return a <= t < b

# ------------------------------------------------------------------ cues (kept sparse: the music leads)
# OPENING — soft whooshes on the two hard cuts, a low bloom under the first frame
put(whoosh(0.45), 1.17 - 0.3, 0.5, -0.3); put(whoosh(0.45), 2.34 - 0.3, 0.5, 0.3)
put(swell(1.2, 1.0), SB(2) - 1.1, 0.35)
# CYBELE — market street, the procession arrives, the dance, the Day of Blood
put(street_bed(SB(4) - SB(2) + 0.3, 1.0), SB(2), 0.55)
for k in EV['kick']:
    if inr(k, SB(2), SS(3, 12)): put(footsteps_crowd(1.0, 1), k, 0.35, 0.1)          # Marcus walking
    if inr(k, SB(4), SB(6)) or inr(k, SB(8), SB(9)): put(footsteps_crowd(1.0, 10), k, 0.45)
put(basket := thud(1.0, 110), SB(4) + 0.32, 0.7, -0.1)                                   # basket hits the stones
for j, dt in enumerate((0.45, 0.62, 0.76, 0.87)): put(thud(0.6, 160 + 20 * j), SB(4) + dt, 0.5 * 0.8 ** j, -0.2 + 0.1 * j)  # bread bounces
for c in EV['clap']:
    if inr(c, SB(4), SB(6)) or inr(c, SB(7), SS(7, 12)) or inr(c, SB(8), SB(10)): put(cymbal(1.0), c, 0.22, rng.uniform(-0.5, 0.5))
put(cloth(0.6, 1.0), SB(6) - 0.4, 0.4)                                                    # crane reveal
put(gong(82, 4.0, 0.7, 0.4), SB(10), 0.42); put(boom(40, 2.4), SB(10), 0.5)               # Day of Blood
for te in EV.get('bellacc', []):
    if inr(te, SB(10), SB(11)): put(cloth(0.4, 1.0, up=False), te, 0.3, rng.uniform(-0.5, 0.5))  # banners unroll
put(cloth(0.7, 1.4), SB(12) - 0.48, 0.7)                                                  # red cloth wipe
# MITHRAS — night street, the knock, the handshake, the stairs, the cave
put(wind(SB(13) - SB(12) + 0.6, 1.0, 380), SB(12), 0.45); put(fire_bed(SB(13) - SB(12), 0.12), SB(12), 0.5, 0.4)
for k in EV['kick']:
    if inr(k, SB(12), SS(12, 12)): put(footsteps_crowd(1.0, 1), k, 0.4, -0.1)
put(knock(1.0), SS(12, 14), 0.8, 0.25); put(knock(0.9), SS(12, 15), 0.7, 0.25)
put(stone_grind(0.7, 1.0, 0.8), SB(13) + 0.15, 0.35, 0.25)                                # door
put(cloth(0.25, 1.0), SB(13) + 1.0, 0.45)                                                 # hands clasp
for k in EV['kick']:
    if inr(k, SB(14), SB(15)): put(thud(0.8, 90), k, 0.5); put(D.hp(noise(int(0.05 * SR)), 2000) * env_exp(int(0.05 * SR), 0.01) * 0.25, k, 0.5)
put(underground_tone(SB(20) - SB(14), 1.0), SB(14), 0.45)
put(fire_bed(SB(20) - SB(15), 0.12), SB(15), 0.45, -0.3)
for j in range(3): put(clink(2300 + 300 * j), SB(16) + 0.02 + 0.07 * j, 0.25, -0.4 + 0.4 * j)   # toast at the crash
put(shimmer(1.8, 1.0, 1500, 30, rise=True), SB(17), 0.35)                                   # seven grades
put(cloth(0.9, 1.0), SB(18) + 0.2, 0.5); put(gong(70, 4.0, 0.6, 0.3), SB(18) + 0.6, 0.35) # the curtain, the relief
for s in (12, 13, 14, 15): put(snuff(1.0), SS(19, s), 0.5, (s - 13.5) / 3)
# MANICHAEISM — the book, the vision, the light in fruit, the journey east
put(swell(2.4, 1.0), SB(20) - 0.2, 0.45); put(shimmer(1.6, 1.0, 900, 40), SB(21), 0.35)
put(dark_whoosh(1.4), SB(22) + 0.4, 0.6); put(underground_tone(SB(23) - SB(22), 0.7), SB(22), 0.35)
put(collision(1.0), SB(23), 0.4); put(shimmer(2.0, 1.2, 1100, 50), SB(23), 0.45)
put(shimmer(1.6, 1.0, 1400, 40, rise=True), SB(24), 0.35)
for j in range(3): put(bell(784 * 2 ** (j / 12 * 5), 2.0), SB(25) + j * 0.47, 0.18, (j - 1) * 0.4)   # the Elect
put(wind(SB(28) - SB(26), 1.0, 600), SB(26), 0.4)
for k in EV['kick']:
    if inr(k, SB(26), SB(27)): put(bell(1175, 0.8), k, 0.12, rng.uniform(-0.4, 0.4))        # camel bells
for s in (12, 13, 14, 15): put(snuff(1.0), SS(27, s), 0.45, (s - 13.5) / 3)                 # temple lamps go out
# ENDING — museum room tone, the crack on the button
put(underground_tone(BUTTON - SB(28) + 0.5, 0.5), SB(28), 0.3)
put(crack(1.0), BUTTON, 0.4); put(debris(1.8, 1.0), BUTTON + 0.08, 0.35); put(boom(40, 2.4, 1.0), BUTTON, 0.55)

# ------------------------------------------------------------------ space, filtering, level
ir = D.make_ir(1.6, predelay=0.02, damp_hi=6000, damp_lo=150, size=1.2, seed=7)
cave = D.make_ir(3.0, predelay=0.04, damp_hi=3500, damp_lo=120, size=2.0, seed=8)
wet = D.convolve_st(OUT, ir)[:N] * 0.22
m0, m1 = int(SB(13) * SR), int(SB(20) * SR)
cw = np.zeros((N, 2)); cw[m0:m1] = OUT[m0:m1]
wet += D.convolve_st(cw, cave)[:N] * 0.4
sfx = D.hp(OUT + wet, 70)
music_lu = D.lufs(music)
sfx *= D.db((music_lu - 12.0) - D.lufs(sfx))
from scipy.ndimage import minimum_filter1d
pks = np.abs(sfx).max(1); gs = np.minimum(1, D.db(-8.0) / np.maximum(pks, 1e-9))
gs = uniform_filter1d(minimum_filter1d(gs, 241), 240); sfx = sfx * gs[:, None]
sf.write('FORGOTTEN_RELIGIONS_V2_SFX_STEM.wav', sfx, SR, subtype='PCM_24')
v, vsr = sf.read('assets/audio/narration.wav')
if v.ndim == 2: v = v.mean(1)
if vsr != SR: v = signal.resample_poly(v, SR, vsr)
v = D.hp(v, 90); v = D.compress(v, thr_db=-24, ratio=3.5, att=0.003, rel=0.1); v = np.tanh(v / np.abs(v).max() * 1.4)   # even out the voice
v = np.stack([v, v], 1)
nar = np.zeros((N, 2)); i0 = int(0.15 * SR); nar[i0:i0 + len(v)] = v[:N - i0]
nar *= D.db((music_lu - 0.5) - D.lufs(nar[i0:i0 + len(v)]))     # the line sits just above the music
duck = np.ones(N); duck[i0:i0 + len(v)] = D.db(-4.5); duck = uniform_filter1d(duck, int(0.12 * SR))
mix = music * duck[:, None] + nar + sfx
up = signal.resample_poly(mix, 4, 1, axis=0); pkk = np.abs(up).max(axis=1).reshape(-1, 4).max(axis=1)[:N]
g = np.minimum(1, D.db(-1.2) / np.maximum(pkk, 1e-9))
g = minimum_filter1d(g, 97); g = uniform_filter1d(g, 48)
mix = mix * g[:, None]
sf.write('FORGOTTEN_RELIGIONS_V2_FINAL_MIX.wav', mix, SR, subtype='PCM_24')
json.dump(sorted(CUES, key=lambda c: c['t']), open('tools/sfx_cues.json', 'w'), indent=0)
gr = -20*np.log10(g); print("GR>1dB secs", round((gr>1).sum()/SR,2), "GR>0.5dB secs", round((gr>0.5).sum()/SR,2), "worst at", round(np.argmin(g)/SR,2))
print(f"music {music_lu:.2f} LUFS | narr {D.lufs(nar[i0:i0+len(v)]):.2f} | sfx {D.lufs(sfx):.2f} LUFS | mix {D.lufs(mix):.2f} LUFS, TP {D.true_peak_db(mix):.2f} dBTP, max GR {20*np.log10(g.min()):.2f} dB, cues {len(CUES)}")
