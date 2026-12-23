#!/usr/bin/env python3
"""The whole film's mix: the approved 60 s track, the approved line, the effects under the music.   python3 tools/mix_full.py [--sfx-gain -5]
0-15 s use the same voice file, duck, effects and gains as tools/mix_preview.py. No fades at the ends: bar 33 runs into bar 1, so the video loops."""
import os, json, argparse, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
F = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); SR = 48000; N = 60 * SR; db = lambda x: 20 * np.log10(np.maximum(x, 1e-9)); lin = lambda d: 10 ** (d / 20)
A = argparse.ArgumentParser(); A.add_argument("--sfx-gain", type=float, default=-5.); A.add_argument("--out", default=F + "/assets/voice/FULL_MIX.wav"); a = A.parse_args(); DUCK, DLOW, DSFX = 6.5, 2.5, 3.
m = sf.read(F + "/../music/full/BURNING_MEN_V3_FULL_60S.wav", always_2d=True)[0]; assert len(m) == N, len(m)
v = sf.read(F + "/assets/voice/narration.wav")[0]; V = np.zeros(N); V[:len(v)] = v; end = json.loads(open(F + "/src/bm_narr.js").read().split("NARR = ")[1].rstrip(";\n"))["end"]
d = np.zeros(N); s0, s1 = int(.12 * SR), int(end * SR); at_, rl = int(.11 * SR), int(.38 * SR); d[s0:s1] = 1; d[s0 - at_:s0] = .5 - .5 * np.cos(np.linspace(0, np.pi, at_)); d[s1:s1 + rl] = .5 + .5 * np.cos(np.linspace(0, np.pi, rl)); w1 = s1 + rl
pad = SR; q = np.concatenate([m[-pad:], m, m[:pad]]); lo = signal.sosfiltfilt(signal.butter(2, 190, "low", fs=SR, output="sos"), q, axis=0)[pad:pad + N]
bed = m.copy(); bed[:w1] = (lo * lin(-DLOW * d)[:, None] + (m - lo) * lin(-DUCK * d)[:, None])[:w1]; mix = bed + V[:, None]
x = sf.read(F + "/assets/sfx/SFX_FULL.wav", always_2d=True)[0][:N]
# the moments that may be heard: (from, to, dB). The first three are the approved opening's
L = [(.88, 1.10, 8.5), (12.25, 12.45, 9), (14.54, 14.80, 5), (29.08, 29.50, 5), (29.52, 32.0, 3), (36.18, 36.9, 5), (38.62, 39.2, 3), (41.35, 41.75, 9), (41.96, 42.3, 6), (43.2, 43.62, 5), (43.73, 44.09, 7), (44.45, 45.0, 6), (45.67, 46.0, 8), (47.25, 48.6, 8), (49.1, 50.4, 6), (54.85, 55.3, 3), (56.5, 58.1, 3), (59.2, 60, 2)]
ev = np.zeros(N); tt = np.arange(N) / SR
for t0, t1, g in L: ev = np.maximum(ev, np.interp(tt, [t0 - .05, t0, t1, t1 + .2], [0, g, g, 0]))
x = x * lin(ev)[:, None] * lin(a.sfx_gain - DSFX * d)[:, None]; pk4 = lambda y: np.abs(signal.resample_poly(y, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1)
h = int(.012 * SR); room = lin(-1.36) - pk4(mix); qq = np.clip(np.maximum(room, 0) / np.maximum(pk4(x), 1e-9), 0, 1); sg = uniform_filter1d(minimum_filter1d(qq, 2 * h + 1), h); x = x * np.maximum(sg, .25)[:, None]; mix = mix + x
tp = pk4(mix); need = np.minimum(1, lin(-1.32) / np.maximum(tp, 1e-9)); w = int(.004 * SR); g = uniform_filter1d(minimum_filter1d(need, 2 * w + 1, mode="wrap"), w, mode="wrap"); mix *= g[:, None]; sf.write(a.out, mix, SR, subtype="PCM_24")
M = pyln.Meter(SR); rm = lambda y: 20 * np.log10(np.sqrt((y ** 2).mean()) + 1e-12); print(f"mix {M.integrated_loudness(mix):.2f} LUFS, true peak {db(pk4(mix).max()):.2f} dBTP, limiter {db(g.min()):.2f} dB at {g.argmin() / SR:.2f} s, under -1 dB for {1000 * np.mean(g < lin(-1)) * 60:.0f} ms"); D = mix - bed
for t0, t1, k in ((3.3, 14.4, "opening"), (15, 21.8, "dance"), (21.8, 29, "warning"), (29.09, 29.5, "door"), (29.5, 32, "boots"), (32.7, 36.2, "torch"), (36.36, 36.9, "ignition"), (38.6, 41.3, "fire"), (41.36, 41.7, "chain taut"), (42, 42.3, "fall"), (43.24, 43.62, "bow"), (43.64, 44.0, "goblet"), (44.3, 45.0, "table"), (45.68, 45.95, "chain breaks"), (47.27, 48.1, "plunge"), (49.1, 50.4, "gown"), (52.8, 56.3, "aftermath"), (56.5, 59, "memory"), (59.1, 60, "loop")): i, j = int(t0 * SR), int(t1 * SR); print(f"{k:13s} music {rm(bed[i:j]):6.1f} dB   effects {rm(D[i:j]):6.1f} dB   {rm(D[i:j]) - rm(bed[i:j]):+5.1f}")
p = sf.read(F + "/assets/voice/PREVIEW_MIX.wav", always_2d=True)[0]; i, j = int(.6 * SR), int(14.4 * SR); print(f"against the approved preview mix, 0.6-14.4 s: residual {rm(mix[i:j] - p[i:j]) - rm(p[i:j]):.1f} dB; loop step {np.abs(mix[0] - mix[-1]).max():.4f}")
