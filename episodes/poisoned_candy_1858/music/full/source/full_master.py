"""python3 full_master.py : cuts the whole render to 60.000 s, puts the approved first 15 s back sample for sample, protects it against AAC overshoot, writes the delivery WAV.
The approved preview (../groove_v3/POISONED_CANDY_V3A_BOUNCY_CARNIVAL.wav) is copied unchanged up to 14.90 s; a 60 ms crossfade on a spot without attack joins the new render, whose level and delay are measured against it."""
import os, sys
os.environ.setdefault("CANDY_PACK", "/nonexistent")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf, pyloudnorm as pyln
import render as R
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(HERE + "/.."); SR = 48000; N = 60 * SR
old, _ = sf.read(OUT + "/../groove_v3/POISONED_CANDY_V3A_BOUNCY_CARNIVAL.wav"); new, _ = sf.read(OUT + "/continuous/POISONED_CANDY_V3A_FULL_CONTINUOUS.wav")
print("render", len(new) / SR, "s; approved", len(old) / SR)
a, b = int(4 * SR), int(14.8 * SR); best = max((float((old[a:b, 0] * new[a + d:b + d, 0]).sum()), d) for d in range(-4, 5)); d = best[1]
x, y = old[a:b], new[a + d:b + d]; g = float((x * y).sum() / (y * y).sum()); print("delay %d samples, gain %.2f dB, correlation %.4f" % (d, 20 * np.log10(g), np.corrcoef(x.mean(1), y.mean(1))[0, 1]))
if len(new) < N: new = np.vstack([new, np.zeros((N - len(new), 2))])
new = new[:N] * g
f0, f1 = int(14.90 * SR), int(14.96 * SR); w = np.zeros(N); w[f1:] = 1; w[f0:f1] = .5 - .5 * np.cos(np.pi * np.arange(f1 - f0) / (f1 - f0)); full = np.zeros((N, 2)); full[:len(old)] = old
c = float(np.corrcoef(old[f0:f1].mean(1), new[f0:f1].mean(1))[0, 1]); print("correlation at the join %.3f" % c)
cos = np.sqrt(np.clip((1 - w) ** 2 + w ** 2 + 2 * c * w * (1 - w), .5, 1)); full = (full * (1 - w)[:, None] + new * w[:, None]) / cos[:, None]
tail = full[f0:].copy(); tail, before = R.codec_safe(tail, ceiling=-1.6); full[f1:] = tail[f1 - f0:]
assert np.array_equal(full[:f0], old[:f0]); m = pyln.Meter(SR); print("loudness %.2f LUFS (first 15 s %.2f, rest %.2f), sample peak %.2f dB, AAC peak of the new part before %.2f" % (m.integrated_loudness(full), m.integrated_loudness(old), m.integrated_loudness(full[15 * SR:]), 20 * np.log10(np.abs(full).max()), before))
sf.write(OUT + "/POISONED_CANDY_V3A_FULL_MASTER.wav", full, SR, subtype="PCM_24"); print("written", len(full), "samples")
