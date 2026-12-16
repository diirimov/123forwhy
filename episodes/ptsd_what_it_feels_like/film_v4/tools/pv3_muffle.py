#!/usr/bin/env python3
"""PTSD V3: the user's "brief auditory disorientation" after the blast. Between T0 and T1 the mix is crossfaded into a
low-passed (about 380 Hz at the deepest point, 2-pole), slightly quieter copy: the world goes muffled as he lands, then the
music clears again. Outside [T0, T1] the file is untouched (asserted).
  python3 tools/pv3_muffle.py IN.wav OUT.wav [T0 T_deep T_out T1]"""
import sys, numpy as np, soundfile as sf
from scipy import signal
src, out = sys.argv[1], sys.argv[2]
T0, TD, TO, T1 = (float(v) for v in sys.argv[3:7]) if len(sys.argv) > 6 else (10.55, 10.66, 11.08, 11.35)
x, sr = sf.read(src, always_2d=True)
lp = signal.sosfiltfilt(signal.butter(2, 380, 'low', fs=sr, output='sos'), x, axis=0) * 10 ** (-3 / 20)
t = np.arange(len(x)) / sr
w = np.zeros_like(t)
a = (t >= T0) & (t < TD); w[a] = np.sin(0.5 * np.pi * (t[a] - T0) / (TD - T0)) ** 2
w[(t >= TD) & (t < TO)] = 1
b = (t >= TO) & (t < T1); w[b] = np.cos(0.5 * np.pi * (t[b] - TO) / (T1 - TO)) ** 2
y = x * (1 - w[:, None]) + lp * w[:, None]
i0, i1 = int(T0 * sr), int(np.ceil(T1 * sr))
assert np.array_equal(y[:i0], x[:i0]) and np.array_equal(y[i1:], x[i1:])
pk = 20 * np.log10(np.abs(signal.resample_poly(y, 4, 1, axis=0)).max()); assert pk < -1.0, pk
sf.write(out, y, sr, subtype='PCM_24'); print('muffle', T0, TD, TO, T1, 'true peak', round(pk, 2))
