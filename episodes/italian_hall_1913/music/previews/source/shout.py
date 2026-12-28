"""python3 shout.py : the one shout of the piece, "FIRE!" -> ../narration/shout.wav (48 kHz mono).
A Kokoro voice (not the narrator's) says the word; WORLD (vocoder) then turns speech into a yell the way a throat does it: higher and arched pitch, longer vowel, first formant raised (open jaw), far more energy at 1 to 4 kHz, a rough pressed voice, a saturated chest. The raw take is kept."""
import os, sys, numpy as np, soundfile as sf, pyworld as pw
from scipy.signal import resample_poly, butter, sosfilt, sosfiltfilt
O = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../narration")); SR = 48000
def yell(a, sr, top=330., base=235., length=.86, jaw=1.14, tilt=7., rough=.05, vow=1., g=2.6, seed=3):
    a = np.asarray(a, float); r = np.sqrt(np.convolve(a ** 2, np.ones(240) / 240, "same")); on = np.where(r > .03 * r.max())[0]; a = a[max(on[0] - 200, 0):on[-1] + 300]; a = a / np.abs(a).max() * .8; r = np.random.default_rng(seed)
    f0, t = pw.harvest(a, sr, f0_floor=60, f0_ceil=520); sp = pw.cheaptrick(a, f0, t, sr); ap = pw.d4c(a, f0, t, sr); n = len(f0); v = np.where(f0 > 0)[0]; i0 = v[0]                      # i0: end of the 'f', the vowel begins
    vn = n - i0; want = max(int((length - i0 * .005) / .005), 10); u = np.linspace(0, 1, want); src = np.concatenate([np.arange(i0), i0 + (n - 1 - i0) * (u ** vow)]); I = np.clip(np.round(src).astype(int), 0, n - 1); lo = np.floor(src).astype(int); w = (src - lo)[:, None]; hi = np.minimum(lo + 1, n - 1)
    SP = np.exp((1 - w) * np.log(sp[lo] + 1e-16) + w * np.log(sp[hi] + 1e-16)); AP = (1 - w) * ap[lo] + w * ap[hi]; N = len(src); fr = np.arange(SP.shape[1]) * sr / 2 / (SP.shape[1] - 1)
    warp = np.where(fr < 1100, fr / jaw, 1100 / jaw + (fr - 1100) * (3200 - 1100 / jaw) / (3200 - 1100)); warp = np.where(fr > 3200, fr, warp); SP = np.exp(np.array([np.interp(warp, fr, np.log(s + 1e-16)) for s in SP]))
    q = np.zeros(N); q[i0:] = u; gain = tilt * np.clip((np.log2(np.maximum(fr, 60) / 500)), -1.2, 2.6); gain -= np.clip((fr - 5000) / 3000, 0, 1) * 8; voiced = np.zeros(N); voiced[i0:] = 1; SP *= 10 ** (np.outer(voiced, gain) / 10)
    F = np.interp(q, [0, .10, .30, .62, .88, 1], [base * .86, base * 1.12, top, top * .95, base * 1.02, base * .8]); jit = np.convolve(r.standard_normal(N), np.ones(3) / 3, "same"); F = F * (1 + .018 * jit); F[:i0] = 0; F[i0:] = np.where(f0[I][i0:] > 0, F[i0:], F[i0:])
    AP[i0:] = np.clip(AP[i0:] + rough * np.clip(fr / 3000, .2, 1.5), 0, 1)
    y = pw.synthesize(F, np.ascontiguousarray(SP), np.ascontiguousarray(np.clip(AP, 1e-6, 1)), sr); y = resample_poly(y, 2, 1); T = np.arange(len(y)) / SR
    y *= 1 + 2.2 * rough * np.sin(2 * np.pi * np.cumsum(np.interp(T, np.arange(N) * .005, F)) / SR / 2) * (T > i0 * .005)                                      # every second pulse weaker: the rasp of a pressed voice
    e = np.sqrt(np.convolve(y ** 2, np.ones(1440) / 1440, "same")) + 1e-6; y = y * np.clip((np.percentile(e, 85) / e) ** .55, .3, 3.2); y = y / np.abs(y).max(); y = np.tanh(g * y) / np.tanh(g)
    y = sosfilt(butter(2, 170, "high", fs=SR, output="sos"), y); y = sosfilt(butter(1, 9000, "low", fs=SR, output="sos"), y); L = len(y); k = int(.09 * SR); y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; j = int(.004 * SR); y[:j] *= np.linspace(0, 1, j); return y / np.abs(y).max() * .9, i0 * .005
PICK = dict(top=440., base=310., length=.86, jaw=1.10, tilt=11., rough=.09, g=3.4)
if __name__ == "__main__":
    a, sr = sf.read(O + "/shout_raw_24k.wav"); y, on = yell(a, sr, **PICK); sf.write(O + "/shout.wav", y, SR, subtype="PCM_24"); print("%.2f s, vowel begins at %.3f" % (len(y) / SR, on))
