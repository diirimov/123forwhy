# V4 MIX: SLEEP_PARALYSIS_333AM_FINAL.wav + the approved narration (untouched, 0.13 s) + the six spoken whispers and the quiet room sounds of V3, moved to the new beats.
# usage: python3 mix_v4.py OUT.wav [voice dB] [whisper dB]. The music steps back only in the voice band and only while someone speaks.
import numpy as np, soundfile as sf, sys, os
from scipy.signal import butter, sosfiltfilt, resample_poly
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); SR = 48000; n = 60 * SR; NB = 60 / 132
KN = np.array([[0, 0], [15, 15], [16, 15.001], [22, 20], [27, 24], [30, 27], [36, 32], [136, 132]])            # old beat -> new beat, as film/src/sp7_time.js
nt = lambda old_t: np.interp((old_t + .012) * 136 / 60, KN[:, 0], KN[:, 1]) * NB - .012
bf = lambda x, f, k: sosfiltfilt(butter(2, f, k, fs=SR, output='sos'), x, axis=0)
rd = lambda f: (lambda a, s: (a if a.ndim == 1 else a.mean(1), s))(*sf.read(f))
m, sr = sf.read(R + '/music/SLEEP_PARALYSIS_333AM_FINAL.wav'); assert sr == SR and len(m) == n
arg = lambda i, d: float(sys.argv[i]) if len(sys.argv) > i else d
def follow(x, thr, up=.012, dn=.16):
    e = np.sqrt(np.convolve(x ** 2, np.ones(1920) / 1920, 'same'))[::48]; on = np.clip(e / (e.max() * thr + 1e-9), 0, 1); a = np.zeros(len(on)); y = 0.
    for k, q in enumerate(on): y = q + (y - q) * np.exp(-.001 / (up if q > y else dn)); a[k] = y
    return np.interp(np.arange(len(x)), np.arange(len(a)) * 48, a), e
# ---- narration
v, _ = rd(R + '/film/assets/voice/narration_v2.wav'); v = bf(v, 90, 'hp'); x = np.zeros(n); i = int(.13 * SR); x[i:i + len(v)] = v; x = np.tanh(x * 10 ** (arg(2, 1.8) / 20) / .8) * .8
a, env = follow(x, .16)
# ---- whispers: (take, old time of its first sound, side, level trim)
W = np.zeros((n, 2)); H = R + '/music/samples/'; WT = []
for take, t0, sd, g in [('F_dont_move', 10.043, -.55, 0), ('F_its_here', 16.985, .6, 0), ('F_wake_up', 29.235, .35, 1), ('F_dont_move', 32.868, -.4, 0), ('F_wake_up', 46.882, 0, 1), ('F_dont_move', 58.352, .5, 1.8)]:
    y, _ = rd(H + 'whispers_tts/' + take + '.wav'); e = np.sqrt(np.convolve(y ** 2, np.ones(480) / 480, 'same')); on = np.where(e > .1 * e.max())[0]; y = y[max(0, on[0] - 960):on[-1] + 2400]
    y = bf(y, 250, 'hp'); y = y + .5 * bf(y, [2000, 6500], 'bp'); y = np.tanh(2.2 * y / np.abs(y).max()) / 2.2; y[:480] *= np.linspace(0, 1, 480); y[-1200:] *= np.linspace(1, 0, 1200)
    y *= 10 ** ((arg(3, -21) + g) / 20) / np.sqrt(np.sort(y ** 2)[-len(y) // 2:].mean()); at = nt(t0); WT.append((take, at, at + len(y) / SR - .06)); i = int((at - .02) * SR)
    lr = [np.cos((sd + 1) * np.pi / 4) * 1.414, np.sin((sd + 1) * np.pi / 4) * 1.414]; d = [int(max(0, sd) * 26), int(max(0, -sd) * 26)]                     # the far ear hears it a hair later
    for c in (0, 1): z = y[:n - i - d[c]]; W[i + d[c]:i + d[c] + len(z), c] += z * lr[c]
aw, _ = follow(W.mean(1), .2, .02, .12)
lo, hi = bf(m, 170, 'lp'), None; hi = m - lo; vb = bf(hi, [1400, 7000], 'bp')                                    # kick and sub stay: the groove never stops
o = lo * 10 ** (-2.0 * a / 20)[:, None] + hi * 10 ** (-6.0 * a / 20)[:, None] - vb * ((1 - 10 ** (-5.0 / 20)) * aw * (1 - a))[:, None]
# ---- room: as V3, on the new beats
X = np.zeros((n, 2)); F = H + 'foley/'
def put(f, at, db, rate=1.0, pan=0.0, lp=None, hp=60, skip=0.0, fade=.03):
    y, s = rd(f); y = y[int(skip * s):]; y = np.interp(np.arange(0, len(y) - 1, rate * s / SR), np.arange(len(y)), y); y = bf(y, hp, 'hp'); y = bf(y, lp, 'lp') if lp else y; k = int(fade * SR); y[:120] *= np.linspace(0, 1, 120); y[-k:] *= np.linspace(1, 0, k)
    y = y / (np.sqrt(np.sort(y ** 2)[-len(y) // 2:].mean()) + 1e-9) * 10 ** (db / 20); i = int(at * SR); y = y[:n - i]; X[i:i + len(y), 0] += y * np.cos((pan + 1) * np.pi / 4) * 1.414; X[i:i + len(y), 1] += y * np.sin((pan + 1) * np.pi / 4) * 1.414
put(H + 'human/gasp_m.wav', 0, -22, 1.12, 0, skip=.07)
IM = 3 * NB; q = np.arange(int(.5 * SR)) / SR; sub = np.sin(2 * np.pi * np.cumsum(36 + 58 * np.exp(-q / .035)) / SR) * np.exp(-q / .13) * np.minimum(1, q / .002); X[int(IM * SR):int(IM * SR) + len(q)] += .11 * sub[:, None]
for b, f, d, p, r in [(3, 'mattress3', -25, 0, .8), (30.6, 'creak2', -33, -.5, .7), (43.6, 'creak1', -30, .4, .75), (49, 'mattress1', -31, .4, .7), (52, 'mattress4', -32, .4, .7), (57, 'mattress2', -31, -.2, .8), (70.6, 'mattress3', -23, .3, .7),
    (71.6, 'mattress4', -23, -.3, .7), (73.6, 'mattress2', -27, 0, .7), (76.4, 'mattress1', -28, 0, .7), (112, 'mattress2', -23, 0, 1.0)]: put(F + f + '.wav', nt(b * 60 / 136) - (.16 if 'mat' in f else 0), d, r, p, 3600)
o = o + x[:, None] + W + X
pk = np.abs(resample_poly(np.concatenate([o[-SR:], o, o[:SR]]), 4, 1, axis=0)).max(1); e = np.maximum.reduceat(pk, np.arange(0, len(pk), 4)); g = np.minimum(1, 10 ** (-1.35 / 20) / np.maximum(e, 1e-9)); L = 96
g = np.lib.stride_tricks.sliding_window_view(np.pad(g, L, constant_values=1), 2 * L + 1).min(1); w = np.hanning(2 * L + 1); g = np.convolve(np.pad(g, L, mode='edge'), w / w.sum(), 'valid')[SR:SR + n]; o *= g[:, None]
sf.write(sys.argv[1], o, SR, subtype='PCM_24')
dB = lambda q: 10 * np.log10(np.mean(q ** 2) + 1e-12); on = a > .6
bnd = lambda q: bf(q, [300, 4000], 'bp'); wb = lambda q: bf(q, [1400, 7000], 'bp'); bed = o - (x[:, None] + W) * g[:, None]
print('narration %.2f-%.2f s: %.1f dB over the music (300-4k)' % (np.nonzero(on)[0][0] / SR, np.nonzero(on)[0][-1] / SR, dB(bnd(x)[on]) - dB(bnd(bed.mean(1))[on])))
for t_, p, q in WT: s = slice(int(p * SR), int(q * SR)); print('whisper %-12s %.2f-%.2f  vs music: %.1f dB in 1.4-7k, %.1f dB overall' % (t_, p, q, dB(wb(W)[s]) - dB(wb(bed)[s]), dB(W[s]) - dB(bed[s])))
print('room vs music %.1f dB, limiter min %.1f dB, peak %.2f dBTP' % (dB(X) - dB(m), 20 * np.log10(g.min()), 20 * np.log10(np.abs(resample_poly(o, 4, 1, axis=0)).max())))
