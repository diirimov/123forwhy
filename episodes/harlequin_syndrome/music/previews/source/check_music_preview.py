#!/usr/bin/env python3
"""check_music_preview.py PREVIEW.wav [FULL.wav] : the permanent rule of CLAUDE.md. A preview (here 15 s) is a plain cut out of a continuous track, at full energy. Exit code 1 if it is not."""
import sys
import numpy as np, soundfile as sf

y, sr = sf.read(sys.argv[1], always_2d=True); bad = []; db = lambda v: 20 * np.log10(max(float(v), 1e-9)); rms = lambda a: np.sqrt(np.mean(a ** 2))
n = len(y)
if n != 15 * sr: bad.append(f"length is {n / sr:.4f} s, not exactly 15")
w = sr // 2; body = np.array([db(rms(y[i:i + w])) for i in range(0, n - w + 1, w // 2)]); ref = np.median(body); last = db(rms(y[-w:]))
print(f"half-second level: median {ref:.1f} dB, quietest {body.min():.1f} dB, last {last:.1f} dB")
if last < ref - 3: bad.append(f"the last half second is {ref - last:.1f} dB under the median: the music dies away before the cut")
s = int(.06 * sr); steps = [db(rms(y[n - (k + 1) * s: n - k * s])) for k in range(12)][::-1]                       # 12 steps of 60 ms up to the cut
if all(b < a + .3 for a, b in zip(steps[5:], steps[6:])) and steps[-1] < steps[5] - 9: bad.append("the level falls steadily into the cut: a ring-out or a fade")
e = np.abs(y).max(1); tail = e[-int(.012 * sr):].max(); before = e[-int(.13 * sr):-int(.03 * sr)].max()
if db(tail) < db(before) - 24: bad.append("the last 12 ms are almost silent: a taper or fade at the cut")
if len(sys.argv) > 2:
    f, sf_ = sf.read(sys.argv[2], always_2d=True)
    if sf_ != sr or len(f) < n + 4 * sr: bad.append("the full track is not at least 4 s longer than the preview")
    else:
        g = float((f[:n] * y).sum() / (f[:n] ** 2).sum()); d = np.abs(y - g * f[:n]).max(); print(f"against the full track: gain {db(g):+.2f} dB, largest difference {d:.2e}")
        if d > 4e-6: bad.append("not a plain cut of the full track")
print("\n".join("FAIL  " + b for b in bad) if bad else "OK: a plain excerpt at full energy"); sys.exit(bool(bad))
