"""The shared master of the three previews (kz_master's chain plus one stage): HP 26 Hz -> tone -> glue compressor (1.7:1) ->
4x-oversampled soft clipper that rounds only the tips of the drum hits -> look-ahead true-peak limiter (-2.35 dBTP) ->
loudness iterated to the common target. Identical for the three, so the comparison is fair."""
import numpy as np
import pyloudnorm as pyln
from scipy.signal import resample_poly
from dsp import SR, db, butter, compressor_gain, limiter_gain

CEILING = -2.2          # 1 dB lower than the house -1.2: after 128 kbit AAC the drum tips come back up, and they must stay under 0


def clip(x, knee=.62, top=.98):
    """identity below knee*ceiling, then a smooth bend that reaches `top` only at infinity"""
    c = db(CEILING); u = resample_poly(x, 4, 1, axis=0); a = np.abs(u); k = knee * c; r = top * c - k; y = np.where(a <= k, a, k + r * np.tanh((a - k) / r)); return resample_poly(np.sign(u) * y, 1, 4, axis=0)[: len(x)]


def master(x, n, target, tone=None, fade_out=.2):
    x = butter(x, "high", 26, order=2)
    if tone: x = tone(x)
    meter = pyln.Meter(SR); x = x * db(-18. - meter.integrated_loudness(x[:n])); glue = compressor_gain(np.max(np.abs(x), axis=1), -12., 1.7, .02, .16, knee=8.); pre = 1.
    for _ in range(6):
        d = x * (glue * pre)[:, None]; y = clip(d); lim = limiter_gain(y, ceiling_db=CEILING - .15); out = y * lim[:, None]; pre *= db(target - meter.integrated_loudness(out[:n]))
    hot = np.max(np.abs(d[:n]), 1); shaved = 20 * np.log10(hot.max() / (np.max(np.abs(y[:n])) + 1e-9)); over = float(np.mean(hot > .62 * db(CEILING))); out = out[:n]; fi = np.minimum(np.arange(n) / (.003 * SR), 1); tt = np.arange(n) / SR; fo = np.cos(np.clip((tt - (tt[-1] - fade_out)) / fade_out, 0, 1) * np.pi / 2)
    return out * (fi * fo)[:, None], dict(glue_gr_db=round(-20 * np.log10(glue[:n].min()), 2), clip_max_db=round(float(shaved), 2), clip_time_pct=round(100 * over, 2), limiter_gr_db=round(-20 * np.log10(lim[:n].min()), 2))
