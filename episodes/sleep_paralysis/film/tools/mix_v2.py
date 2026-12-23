# opening preview audio: the first 15.000 s of the approved full track, untouched except for a voice-keyed dip under the
# narration (3-10 dB, measured per frame against the voice), a 12 ms fade at the very end, -1 dBTP ceiling.
import numpy as np, soundfile as sf, sys, os
from scipy.signal import butter, sosfiltfilt, resample_poly
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); SR = 48000; T = 15.0; VO = .13
m, sr = sf.read(R + '/music/SLEEP_PARALYSIS_V2_FULL_60S.wav'); assert sr == SR; n = int(T * SR); m = m[:n].copy()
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
put(H + 'gasp_m.wav', 0, -15, 1.12, 0, skip=.07)                                                 # the inhale that opens the film
IM = 1.3235; q = np.arange(int(.5 * SR)) / SR; sub = np.sin(2 * np.pi * np.cumsum(36 + 58 * np.exp(-q / .035)) / SR) * np.exp(-q / .13) * np.minimum(1, q / .002); X[int(IM * SR):int(IM * SR) + len(q)] += .27 * sub[:, None]      # body
put(F + 'mattress3.wav', IM - .15, -17, .8, 0, 2600); put(F + 'mattress4.wav', IM + .06, -20, .95, -.5, 3000, skip=.1); put(H + 'ha4.wav', IM - .03, -18, .5, 0, 3800)    # both hands in the pillow, and a mouth opening right there
for at, f, r, d, p in [(1.62, 'fout2', .72, -21, .35), (2.52, 'fin2', .7, -23, .3), (3.35, 'fout1', .7, -20, -.35), (4.02, 'fin3', .72, -24, -.3)]: put(H + f + '.wav', at, d, r, p, 5200, 120)      # its breath, at the ear
for at, f, r, d in [(4.55, 'puff2', 1, -25), (5.4, 'puff5', 1.05, -25), (6.2, 'puff3', 1, -24), (7.3, 'fin1', 1.1, -21), (7.95, 'puff1', .9, -22), (8.3, 'fout3', 1.15, -20), (9.05, 'puff4', 1, -22)]: put(H + f + '.wav', at, d, r, 0, 6500, 150)   # air, and no voice
B = 60 / 136
for b, f, d, p in [(27, 'mattress1', -17, -.4), (27.5, 'mattress2', -17, .4), (27.6, 'creak_low', -23, 0), (29, 'mattress3', -16, -.4), (30, 'mattress4', -16, .4), (30.2, 'creak1', -24, .2), (31, 'mattress3', -15, -.3)]: put(F + f + '.wav', b * B - (.16 if 'mat' in f else 0), d, .85, p, 4000)
put(H + 'fout4.wav', 14.22, -18, .72, 0, 5200, 120)
o = o + X
f = int(.012 * SR); o[-f:] *= np.linspace(1, 0, f)[:, None]
pk = np.abs(resample_poly(o, 4, 1, axis=0)); e = np.maximum.reduceat(pk.max(1), np.arange(0, len(pk), 4))[:n]; c = 10 ** (-1.2 / 20); g = np.minimum(1, c / np.maximum(e, 1e-9))
L = 96; from_ = np.lib.stride_tricks.sliding_window_view(np.pad(g, L, constant_values=1), 2 * L + 1).min(1); w = np.hanning(2 * L + 1); g = np.convolve(np.pad(from_, L, mode='edge'), w / w.sum(), 'valid'); o *= g[:, None]
sf.write(sys.argv[1], o, SR, subtype='PCM_24'); d = env > env.max() * .16; db = lambda q: 10 * np.log10(np.mean(q ** 2)); band = lambda q: sosfiltfilt(butter(2, [300, 4000], 'bp', fs=SR, output='sos'), q, axis=0)
print('voice over music, 300-4k, while speaking: %.1f dB' % (db(band(x)[d]) - db(band(o.mean(1) - x * g)[d])), ' peak %.2f' % (20 * np.log10(np.abs(resample_poly(o, 4, 1, axis=0)).max())), 'end of voice %.3f' % (np.nonzero(d)[0][-1] / SR), 'min limiter %.1f' % (20 * np.log10(g.min())))

for a_, b_ in [(0, .45), (1.32, 1.6), (2.3, 4.4), (7, 9.5), (11.9, 14)]: s_ = slice(int(a_ * SR), int(b_ * SR)); print('layers vs all %.2f-%.2f: %.1f dB' % (a_, b_, db(X[s_]) - db(o[s_])))
