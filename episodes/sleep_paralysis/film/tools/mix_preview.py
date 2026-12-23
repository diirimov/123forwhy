# opening preview audio: the first 15.000 s of the approved full track, untouched except for a voice-keyed dip under the
# narration (3-10 dB, measured per frame against the voice), a 12 ms fade at the very end, -1 dBTP ceiling.
import numpy as np, soundfile as sf, sys, os
from scipy.signal import butter, sosfiltfilt, resample_poly
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); SR = 48000; T = 15.0; VO = .90
m, sr = sf.read(R + '/music/SLEEP_PARALYSIS_V2_FULL_60S.wav'); assert sr == SR; n = int(T * SR); m = m[:n].copy()
v, sv = sf.read(R + '/film/assets/voice/narration.wav'); assert sv == SR; v = v if v.ndim == 1 else v.mean(1)
v = sosfiltfilt(butter(2, 90, 'hp', fs=SR, output='sos'), v); x = np.zeros(n); i = int(VO * SR); x[i:i + len(v)] = v
gv = 10 ** (float(sys.argv[2] if len(sys.argv) > 2 else 3) / 20); x *= gv; x = np.tanh(x / .8) * .8
env = np.sqrt(np.convolve(x ** 2, np.ones(1920) / 1920, 'same')); on = np.clip(env / (env.max() * .16), 0, 1)
a = np.zeros(n); y = 0; up, dn = np.exp(-1 / (.012 * SR)), np.exp(-1 / (.16 * SR))
for k in range(n): q = on[k]; c = up if q > y else dn; y = q + (y - q) * c; a[k] = y
lo = sosfiltfilt(butter(2, 170, 'lp', fs=SR, output='sos'), m, axis=0); hi = m - lo             # kick and sub keep most of their weight: the groove never stops
o = lo * 10 ** (-3.5 * a / 20)[:, None] + hi * 10 ** (-9.0 * a / 20)[:, None] + x[:, None]
f = int(.012 * SR); o[-f:] *= np.linspace(1, 0, f)[:, None]
pk = np.abs(resample_poly(o, 4, 1, axis=0)); e = np.maximum.reduceat(pk.max(1), np.arange(0, len(pk), 4))[:n]; c = 10 ** (-1.2 / 20); g = np.minimum(1, c / np.maximum(e, 1e-9))
L = 96; from_ = np.lib.stride_tricks.sliding_window_view(np.pad(g, L, constant_values=1), 2 * L + 1).min(1); w = np.hanning(2 * L + 1); g = np.convolve(np.pad(from_, L, mode='edge'), w / w.sum(), 'valid'); o *= g[:, None]
sf.write(sys.argv[1], o, SR, subtype='PCM_24'); d = env > env.max() * .16; db = lambda q: 10 * np.log10(np.mean(q ** 2)); band = lambda q: sosfiltfilt(butter(2, [300, 4000], 'bp', fs=SR, output='sos'), q, axis=0)
print('voice over music, 300-4k, while speaking: %.1f dB' % (db(band(x)[d]) - db(band(o.mean(1) - x * g)[d])), ' peak %.2f' % (20 * np.log10(np.abs(resample_poly(o, 4, 1, axis=0)).max())), 'end of voice %.3f' % (np.nonzero(d)[0][-1] / SR), 'min limiter %.1f' % (20 * np.log10(g.min())))
