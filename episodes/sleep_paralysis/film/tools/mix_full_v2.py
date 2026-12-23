# FULL FILM V2: the approved track with ~40% fewer whispers (SLEEP_PARALYSIS_V2_FULL_60S_R2.wav), unaltered here except a voice-keyed dip under the two narration lines (first ~2 s).
# On top: one short gasp and ten quiet, non-vocal room sounds. No added breaths, laughs or growls: the track already has its own.
# No fade at 60.000 s, so the file loops as the approved track does. Third argument writes a layers-only stem.
import numpy as np, soundfile as sf, sys, os
from scipy.signal import butter, sosfiltfilt, resample_poly
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); SR = 48000; T = 60.0; VO = .13
m, sr = sf.read(R + '/music/SLEEP_PARALYSIS_V2_FULL_60S_R2.wav'); assert sr == SR; n = int(T * SR); m = m[:n].copy()
v, sv = sf.read(R + '/film/assets/voice/narration_v2.wav'); assert sv == SR; v = v if v.ndim == 1 else v.mean(1)
v = sosfiltfilt(butter(2, 90, 'hp', fs=SR, output='sos'), v); x = np.zeros(n); i = int(VO * SR); x[i:i + len(v)] = v
gv = 10 ** (float(sys.argv[2] if len(sys.argv) > 2 else 3) / 20); x *= gv; x = np.tanh(x / .8) * .8
env = np.sqrt(np.convolve(x ** 2, np.ones(1920) / 1920, 'same')); on = np.clip(env / (env.max() * .16), 0, 1)
a = np.zeros(n); y = 0; up, dn = np.exp(-1 / (.012 * SR)), np.exp(-1 / (.16 * SR))
for k in range(n): q = on[k]; c = up if q > y else dn; y = q + (y - q) * c; a[k] = y
lo = sosfiltfilt(butter(2, 170, 'lp', fs=SR, output='sos'), m, axis=0); hi = m - lo             # kick and sub keep most of their weight: the groove never stops
o = lo * 10 ** (-3.5 * a / 20)[:, None] + hi * 10 ** (-9.0 * a / 20)[:, None] + x[:, None]
# --- picture-locked layers for this preview only; the approved track itself is untouched. Real recordings, a little slowed.
H = R + '/music/samples/human/'; F = R + '/music/samples/foley/'; X = np.zeros((n, 2))
def put(f, at, db, rate=1.0, pan=0.0, lp=None, hp=60, skip=0.0, fade=.03):
    a, s = sf.read(f); a = a if a.ndim == 1 else a.mean(1); a = a[int(skip * s):]; a = np.interp(np.arange(0, len(a) - 1, rate * s / SR), np.arange(len(a)), a); a = sosfiltfilt(butter(2, hp, 'hp', fs=SR, output='sos'), a)
    if lp: a = sosfiltfilt(butter(2, lp, 'lp', fs=SR, output='sos'), a)
    k = int(fade * SR); a[:120] *= np.linspace(0, 1, 120); a[-k:] *= np.linspace(1, 0, k); a = a / (np.sqrt(np.sort(a ** 2)[-len(a) // 2:].mean()) + 1e-9) * 10 ** (db / 20); i = int(at * SR); a = a[:n - i]; X[i:i + len(a), 0] += a * np.cos((pan + 1) * np.pi / 4) * 1.414; X[i:i + len(a), 1] += a * np.sin((pan + 1) * np.pi / 4) * 1.414
put(H + 'gasp_m.wav', 0, -22, 1.12, 0, skip=.07)                  # the one gasp (V2: -15)
IM = 1.3235; q = np.arange(int(.5 * SR)) / SR; sub = np.sin(2 * np.pi * np.cumsum(36 + 58 * np.exp(-q / .035)) / SR) * np.exp(-q / .13) * np.minimum(1, q / .002); X[int(IM * SR):int(IM * SR) + len(q)] += .11 * sub[:, None]      # body in the pillow (V2: .27)
B = 60 / 136
for b, f, d, p, r in [(3, 'mattress3', -25, 0, .8),                     # hands in the pillow
    (30.6, 'creak2', -33, -.5, .7),                                       # a board in the far corner, as it is found
    (43.6, 'creak1', -30, .4, .75),                                       # the door closes by itself
    (49, 'mattress1', -31, .4, .7), (52, 'mattress4', -32, .4, .7),       # the bed takes a weight on her side
    (57, 'mattress2', -31, -.2, .8),                                      # his fingers pull at the sheet
    (70.6, 'mattress3', -23, .3, .7), (71.6, 'mattress4', -23, -.3, .7),  # the mattress gives, twice, under nothing
    (73.6, 'mattress2', -27, 0, .7), (76.4, 'mattress1', -28, 0, .7),     # the quilt is pressed down on his chest
    (112, 'mattress2', -23, 0, 1.0)]:                                     # he sits up
    put(F + f + '.wav', b * B - (.16 if 'mat' in f else 0), d, r, p, 3600)
o = o + X
pk = np.abs(resample_poly(o, 4, 1, axis=0)); e = np.maximum.reduceat(pk.max(1), np.arange(0, len(pk), 4))[:n]; c = 10 ** (-1.2 / 20); g = np.minimum(1, c / np.maximum(e, 1e-9))
L = 96; from_ = np.lib.stride_tricks.sliding_window_view(np.pad(g, L, constant_values=1), 2 * L + 1).min(1); w = np.hanning(2 * L + 1); g = np.convolve(np.pad(from_, L, mode='edge'), w / w.sum(), 'valid'); o *= g[:, None]
sf.write(sys.argv[1], o, SR, subtype='PCM_24'); d = env > env.max() * .16; db = lambda q: 10 * np.log10(np.mean(q ** 2)); band = lambda q: sosfiltfilt(butter(2, [300, 4000], 'bp', fs=SR, output='sos'), q, axis=0)
print('voice over music, 300-4k, while speaking: %.1f dB' % (db(band(x)[d]) - db(band(o.mean(1) - x * g)[d])), ' peak %.2f' % (20 * np.log10(np.abs(resample_poly(o, 4, 1, axis=0)).max())), 'end of voice %.3f' % (np.nonzero(d)[0][-1] / SR), 'min limiter %.1f' % (20 * np.log10(g.min())))

if len(sys.argv) > 3: sf.write(sys.argv[3], X * g[:, None], SR, subtype='PCM_24')
