"""
FORGOTTEN RELIGIONS — scene sound effects, synthesised and placed on the measured beat map and the on-screen actions.
writes FORGOTTEN_GODS_SFX_STEM.wav (48 kHz stereo) and FORGOTTEN_GODS_FINAL_VIDEO_MIX.wav
(V2 soundtrack untouched + narration at 0.10 s with a light duck under the line only + SFX stem), true peak <= -1.2 dBTP.
"""
import json, sys, os, numpy as np, soundfile as sf
from scipy import signal
from scipy.ndimage import uniform_filter1d
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'forgotten_gods_v2', 'source'))
import dsp as D
SR = 48000
BM = json.load(open('tools/bm/beat_map.json'))
BARS, S16 = BM['bars'], BM['s16']
SB = lambda b: BARS[b]
SS = lambda b, s: BARS[b] + s * S16
EV = {k: sorted(v if isinstance(v[0], (int, float)) else [e['t'] for e in v]) for k, v in BM['events'].items() if v}
music, _ = sf.read('assets/audio/FORGOTTEN_GODS_V2_FINAL.wav', always_2d=True)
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
# ------------------------------------------------------------------ cue sheet (time -> sound), tied to the edit
ft = EV['final_hit'][0]
# OPENING
put(boom(44, 2.4, 1.0), 0.0, 0.9); put(stone_grind(0.9, 1.0), 0.02, 0.35, -0.2); put(gong(98, 4, 1.0, 0.6), 0.0, 0.5)
for s in (8, 10, 11, 13, 14, 15): put(torch_ignite(0.5), SS(0, s), 0.35, (s - 11) / 6)
put(bell(330, 3.0), SB(1), 0.55, 0.15)
put(cloth(0.5, 1.0), SS(1, 13), 0.5); put(cloth(0.35, 1.2), SB(2) - 0.35, 0.6)
# CYBELE
put(fire_bed(SB(12) - SB(2), 0.18), SB(2), 0.5, -0.3)
put(fire_bed(SB(12) - SB(2), 0.18), SB(2) + 0.3, 0.5, 0.3)
for k in EV['kick']:
    if SB(2) <= k < SB(4) or SB(5) + 0.9 <= k < SS(7, 12) or SB(8) <= k < SB(9): put(footsteps_crowd(1.0, 10), k, 0.55)
    if SB(3) <= k < SB(4) or SB(8) <= k < SB(9) or SB(11) <= k < SB(12): put(frame_drum(1.0), k, 0.5, rng.uniform(-0.4, 0.4))
    if SB(14) <= k < SB(15): put(thud(0.8, 90), k, 0.6); put(D.hp(noise(int(0.05 * SR)), 2000) * env_exp(int(0.05 * SR), 0.01) * 0.3, k, 0.6)   # stone steps
    if SB(12) <= k < SB(13): put(footsteps_crowd(1.0, 1), k, 0.7, 0.2)   # Gaius on gravel
for c in EV['clap']:
    if SB(5) <= c < SS(7, 12) or SB(8) <= c < SB(9): put(cymbal(1.2), c, 0.32, rng.uniform(-0.5, 0.5))
for e in EV['echo']:
    if SB(6) <= e < SS(7, 12) or SB(8) <= e < SB(10): put(cloth(0.4), e, 0.35, rng.uniform(-0.6, 0.6))
put(boom(52, 1.8), SB(8), 0.55); put(cymbal(2.0), SB(8), 0.5)
put(cloth(0.8, 1.0, up=False), SB(10), 0.7); put(boom(40, 2.6), SB(10), 0.6); put(gong(70, 4, 0.6, 0.4), SB(10), 0.4)
put(cloth(0.7, 1.4), SS(11, 10), 0.8)
# MITHRAS
put(underground_tone(SB(20) - SB(14), 1.0), SB(14), 0.5)
for i, s in enumerate((0, 2, 3, 5, 6)): put(stone_grind(0.16, 1.2, 1.4), SS(13, s), 0.8, -0.1)
put(thud(1.0, 55), SS(13, 7), 0.7)
for s in (0, 8, 10, 11, 13, 14): put(torch_ignite(1.0), SB(15) + 0.02 if s == 0 else SS(15, s), 0.5, rng.uniform(-0.6, 0.6))
for i, te in enumerate([SB(16), SB(16) + 0.4615, SB(16) + 0.923, SB(16) + 1.385, SB(16) + 1.615, SB(16) + 1.846, SB(16) + 2.077]):
    put(gong(220 * 2 ** (i / 7), 2.5, 0.5, 0.9), te, 0.35, (i % 2) * 0.6 - 0.3)
put(shimmer(1.8, 1.0, 1500, 30, rise=True), SS(17, 4.5), 0.5)
put(gong(82, 4, 0.7, 0.3), SB(18), 0.45)
for s in range(1, 7): put(snuff(1.0), SS(19, s), 0.6, (s - 3.5) / 4)
# MANICHAEISM
put(swell(2.4, 1.0), SB(20) - 0.25, 0.7); put(shimmer(2.0, 1.2, 900, 40), SB(20), 0.6)
put(shimmer(SB(22) - SB(20), 0.5, 1800, 60), SB(20), 0.5)
put(dark_whoosh(1.4), SB(22) - 0.3, 0.8)
TRIP = [SS(23, 12) + j * (BARS[1] / 4 * 2 / 6) for j in range(6)]
for j, te in enumerate(TRIP): put(collision(1.0 if j % 2 == 0 else 0.6), te, 0.38, (j % 2) * 0.8 - 0.4)
put(shimmer(2.0, 1.4, 1100, 50), SB(24), 0.7); put(boom(50, 1.6), SB(24), 0.5)
for te in EV.get('throw', []):
    if SB(25) <= te < SB(26): put(bell(784, 2.0), te, 0.25, 0.3)
put(shimmer(1.9, 1.0, 1400, 40, rise=True), SB(26), 0.5)
for s in (0, 2, 3, 5, 6, 8, 10, 11, 13): put(bell(1568, 0.6), SS(27, s), 0.12, rng.uniform(-0.6, 0.6))
# ENDING
for s in (0, 4, 8, 12): put(dark_whoosh(0.6, 0.6), SS(28, s), 0.45)
for s in (0, 4, 8, 12): put(bell(523, 1.8), SS(29, s), 0.22, (s - 6) / 8)
put(underground_tone(ft - SB(30) + 0.5, 0.6), SB(30), 0.4)
put(crack(1.0), ft, 0.45); put(debris(1.8, 1.0), ft + 0.08, 0.4); put(boom(40, 2.8, 1.0), ft, 0.7); put(gong(65, 3.5, 0.8, 0.5), ft, 0.5)

# ------------------------------------------------------------------ space, filtering, level
ir = D.make_ir(1.8, predelay=0.02, damp_hi=6000, damp_lo=150, size=1.2, seed=7)
cave = D.make_ir(3.2, predelay=0.04, damp_hi=3500, damp_lo=120, size=2.0, seed=8)
wet = D.convolve_st(OUT, ir) * 0.25
m0, m1 = int(SB(13) * SR), int(SB(20) * SR)
cw = np.zeros((N, 2)); cw[m0:m1] = OUT[m0:m1]
wet += D.convolve_st(cw, cave) * 0.45
sfx = D.hp(OUT + wet, 70)
music_lu = D.lufs(music)
sfx *= D.db((music_lu - 12.0) - D.lufs(sfx))          # SFX sit ~13 LU under the music: present, never dominant
from scipy.ndimage import minimum_filter1d
pks = np.abs(sfx).max(1); gs = np.minimum(1, D.db(-8.0) / np.maximum(pks, 1e-9))
gs = uniform_filter1d(minimum_filter1d(gs, 241), 240); sfx = sfx * gs[:, None]   # stem ceiling -8 dBFS, so transients never poke over the music
sf.write('FORGOTTEN_GODS_SFX_STEM.wav', sfx, SR, subtype='PCM_24')
# narration at 0.10 s, music ducked 3.5 dB only under the line
v, _ = sf.read('assets/audio/narration.wav'); v = v if v.ndim == 2 else np.stack([v, v], 1)
nar = np.zeros((N, 2)); i0 = int(0.10 * SR); nar[i0:i0 + len(v)] = v[:N - i0]
duck = np.ones(N); duck[i0:i0 + len(v)] = D.db(-3.5); duck = uniform_filter1d(duck, int(0.12 * SR))
mix = music * duck[:, None] + nar * D.db(-1.0) + sfx
# safety limiter (true peak)
up = signal.resample_poly(mix, 4, 1, axis=0); pkk = np.abs(up).max(axis=1).reshape(-1, 4).max(axis=1)[:N]
g = np.minimum(1, D.db(-1.2) / np.maximum(pkk, 1e-9)); g = uniform_filter1d(np.minimum.accumulate(g[::-1])[::-1] * 0 + g, 1)
from scipy.ndimage import minimum_filter1d
g = minimum_filter1d(g, 97); g = uniform_filter1d(g, 48)
mix = mix * g[:, None]
sf.write('FORGOTTEN_GODS_FINAL_VIDEO_MIX.wav', mix, SR, subtype='PCM_24')
json.dump(sorted(CUES, key=lambda c: c['t']), open('tools/bm/sfx_cues.json', 'w'), indent=0)
print(f"music {music_lu:.2f} LUFS | sfx {D.lufs(sfx):.2f} LUFS | mix {D.lufs(mix):.2f} LUFS, TP {D.true_peak_db(mix):.2f} dBTP, max GR {20*np.log10(g.min()):.2f} dB")
