"""The shared hook master (mix.py's master) for a variable length: HP 26 Hz -> mix EQ -> glue compressor
(threshold -12 dB, 1.7:1, knee 8) -> 4x-oversampled look-ahead true-peak limiter (ceiling -1.35 dBTP) ->
loudness iterated to the common target -> 3 ms fade-in (sample 0 is the downbeat) and a short release.
Identical processing for the three versions, so the comparison is fair."""
import numpy as np
import pyloudnorm as pyln
from dsp import SR, db, butter, compressor_gain, limiter_gain

TARGET_LUFS = -13.0
CEILING = -1.2


def master(x, n, target=TARGET_LUFS, tone=None, fade_out=0.2):
    x = butter(x, "high", 26, order=2)
    if tone:
        x = tone(x)
    meter = pyln.Meter(SR)
    x = x * db(-18.0 - meter.integrated_loudness(x[:n]))
    det = np.max(np.abs(x), axis=1)
    glue = compressor_gain(det, -12.0, 1.7, 0.02, 0.16, knee=8.0)
    pre = 1.0
    for _ in range(7):
        y = x * (glue * pre)[:, None]
        lim = limiter_gain(y, ceiling_db=CEILING - 0.15)
        out = y * lim[:, None]
        L = meter.integrated_loudness(out[:n])
        pre *= db(target - L)
    out = out[:n]
    gr_glue = -20 * np.log10(glue[:n].min())
    gr_lim = -20 * np.log10(lim[:n].min())
    fi = np.minimum(np.arange(n) / (0.003 * SR), 1)
    tt = np.arange(n) / SR
    fo = np.cos(np.clip((tt - (tt[-1] - fade_out)) / fade_out, 0, 1) * np.pi / 2)
    out = out * (fi * fo)[:, None]
    return out, dict(glue_gr_db=round(gr_glue, 2), limiter_gr_db=round(gr_lim, 2))


def dither24(x, seed=7):
    r = np.random.default_rng(seed)
    lsb = 1.0 / (2 ** 23)
    return x + (r.random(x.shape) - r.random(x.shape)) * lsb
