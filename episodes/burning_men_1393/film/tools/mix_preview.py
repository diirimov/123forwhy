#!/usr/bin/env python3
"""Opening narration + 0-15 s preview mix.   python3 tools/mix_preview.py [--sfx assets/sfx/SFX_STEM.wav] [--no-sfx]
Music: the approved hook itself, ../music/hooks/BURNING_MEN_V3_KINGS_LAST_BALL.wav (15.000 s), touched only under the line (a smooth duck: the voice's band
dips, the kick and bass keep dancing) and in the last 40 ms (safety fade). Raw voice: Kokoro bm_george, en-gb, speed 1.05, one take.
Writes assets/voice/narration.wav, assets/voice/PREVIEW_MIX.wav, src/bm_narr.js and prints the checks."""
import os, sys, json, argparse
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from pedalboard import Pedalboard, HighpassFilter, LowShelfFilter, PeakFilter, HighShelfFilter, Compressor, Limiter
F = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); SR = 48000; N = 15 * SR; db = lambda x: 20 * np.log10(np.maximum(x, 1e-9)); lin = lambda d: 10 ** (d / 20)
A = argparse.ArgumentParser(); A.add_argument("--music", default=F + "/../music/hooks/BURNING_MEN_V3_KINGS_LAST_BALL.wav"); A.add_argument("--sfx", default=F + "/assets/sfx/SFX_STEM.wav"); A.add_argument("--no-sfx", action="store_true"); A.add_argument("--out", default=F + "/assets/voice/PREVIEW_MIX.wav")
A.add_argument("--duck", type=float, default=6.5); A.add_argument("--duck-low", type=float, default=2.5); A.add_argument("--duck-sfx", type=float, default=3.); A.add_argument("--sfx-gain", type=float, default=-5.); A.add_argument("--voice-lufs", type=float, default=-12.3); a = A.parse_args()
# ------------------------------------------------------------------ the voice: both sentences from one take, placed on the picture
raw, sr = sf.read(F + "/assets/voice/narration_raw_24k.wav"); assert sr == 24000
CUT = 1.30; S1, S2 = .100, .070                                      # the pause is cut at 1.30 s of the take; sentence 1 shifted by S1, sentence 2 by S2
WORDS = [("Six", .030), ("men", .305), ("danced.", .690), ("Only", 1.400), ("two", 1.730), ("survived.", 1.935)]; END = 2.67
v = np.zeros(int(3.2 * SR)); up = signal.resample_poly(raw, 2, 1); c = int(CUT * SR)
v[int(S1 * SR):int(S1 * SR) + c - int(.05 * SR)] += up[:c - int(.05 * SR)]; i = int((S2 + CUT) * SR); v[i:i + len(up) - c] += up[c:]
v = Pedalboard([HighpassFilter(85), LowShelfFilter(170, 1.5), PeakFilter(420, -1.5, 1.), PeakFilter(2900, 3., .9), HighShelfFilter(8500, -1.5), Compressor(-26, 3.5, 3, 70), Limiter(-3.5, 80)])(v.astype(np.float32)[None], SR)[0].astype(float)
M = pyln.Meter(SR); v *= lin(a.voice_lufs - M.integrated_loudness(v)); V = np.zeros(N); V[:len(v)] = v
at = lambda t: t + (S1 if t < CUT else S2); words = [[w, round(at(t), 3)] for w, t in WORDS]; end = round(at(END), 3)
os.makedirs(F + "/src", exist_ok=True); open(F + "/src/bm_narr.js", "w").write("'use strict';\nconst NARR = " + json.dumps({"words": words, "end": end}) + ";\n"); sf.write(F + "/assets/voice/narration.wav", v, SR, subtype="PCM_24")
# ------------------------------------------------------------------ the duck
m = sf.read(a.music, always_2d=True)[0][:N].copy(); d = np.zeros(N); s0, s1 = int(.12 * SR), int(end * SR); at_, rl = int(.11 * SR), int(.38 * SR)
d[s0:s1] = 1; d[s0 - at_:s0] = .5 - .5 * np.cos(np.linspace(0, np.pi, at_)); d[s1:s1 + rl] = .5 + .5 * np.cos(np.linspace(0, np.pi, rl)); w1 = s1 + rl
pad = SR; q = np.concatenate([m[pad:0:-1], m, m[-2:-pad - 2:-1]]); lo = signal.sosfiltfilt(signal.butter(2, 190, "low", fs=SR, output="sos"), q, axis=0)[pad:pad + N]
bed = m.copy(); bed[:w1] = (lo * lin(-a.duck_low * d)[:, None] + (m - lo) * lin(-a.duck * d)[:, None])[:w1]
mix = bed + V[:, None]; sfx = None
# lifted a little: the chain that snaps taut (0.9), the shackle (12.27), the landing (14.55)
if not a.no_sfx and os.path.exists(a.sfx): sfx = sf.read(a.sfx, always_2d=True)[0][:N]; ev = np.interp(np.arange(len(sfx)) / SR, [0, .84, .88, 1.10, 1.30, 12.20, 12.25, 12.45, 12.65, 14.50, 14.54, 14.80, 15], [0, 0, 8.5, 8.5, 0, 0, 9, 9, 0, 0, 5, 5, 0]); sfx = sfx * lin(ev)[:, None]; sfx = sfx * lin(a.sfx_gain - a.duck_sfx * d[:len(sfx)])[:, None]; h_ = int(.012 * SR); room = lin(-1.36) - np.abs(signal.resample_poly(mix, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1)[:len(sfx)]; pk = np.abs(signal.resample_poly(sfx, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1); q_ = np.clip(np.maximum(room, 0) / np.maximum(pk, 1e-9), 0, 1); sg = uniform_filter1d(minimum_filter1d(q_, 2 * h_ + 1), h_); sfx = sfx * np.maximum(sg, .25)[:, None]; mix[:len(sfx)] += sfx      # the effects make room for the music, never the other way round
# local true-peak safety: exactly 1.0 wherever nothing was added
tp = np.abs(signal.resample_poly(mix, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1); need = np.minimum(1, lin(-1.32) / np.maximum(tp, 1e-9)); w = int(.004 * SR); g = uniform_filter1d(minimum_filter1d(need, 2 * w + 1), w)
if sfx is None: g[w1 + w:] = 1
mix *= g[:, None]; fd = int(.040 * SR); mix[-fd:] *= (.5 + .5 * np.cos(np.linspace(0, np.pi, fd)))[:, None]; k0 = int(.001 * SR); mix[:k0] *= np.linspace(0, 1, k0)[:, None]
sf.write(a.out, mix, SR, subtype="PCM_24")
# ------------------------------------------------------------------ checks
bp = lambda x, l, h: signal.sosfilt(signal.butter(4, [l, h], "band", fs=SR, output="sos"), x); rm = lambda x: np.sqrt(np.mean(x ** 2) + 1e-18); mo = bed.mean(1) + (sfx.mean(1) if sfx is not None else 0)
print("words", words, "end", end); print(f"mix {M.integrated_loudness(mix):.2f} LUFS, true peak {db(np.abs(signal.resample_poly(mix, 4, 1, axis=0)).max()):.2f} dBTP, limiter {db(g.min()):.2f} dB at {g.argmin() / SR:.2f} s (over 1.5 dB for {1000 * np.mean(g < lin(-1.5)) * 15:.0f} ms); SFX {'in' if sfx is not None else 'none'}")
z = slice(w1 + w, N - fd); print("music sample-identical after the duck:", bool(np.abs((mix - m)[z]).max() < 1e-9) if sfx is None else "n/a (SFX added)", f"(duck ends {w1 / SR:.2f} s)")
for l, h in ((300, 3400), (1000, 4000)):
    V1, B1, M1 = bp(V, l, h), bp(mo, l, h), bp(m.mean(1), l, h); T = [t for _, t in words] + [end]
    print(f"voice over bed {l}-{h} Hz: line {db(rm(V1[s0:s1])) - db(rm(B1[s0:s1])):+.1f} dB (without duck {db(rm(V1[s0:s1])) - db(rm(M1[s0:s1])):+.1f}); per word " + " ".join(f"{words[j][0]} {db(rm(V1[int(T[j] * SR):int((T[j + 1] if j != 2 else 1.28) * SR)])) - db(rm(B1[int(T[j] * SR):int((T[j + 1] if j != 2 else 1.28) * SR)])):+.0f}" for j in range(6)))
