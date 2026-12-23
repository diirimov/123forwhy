"""Master for THE BORROWED EYES: louder than the earlier previews (-9.5 LUFS, brief: -10...-8), so the level is made in three
small steps instead of one hard limiter: glue compression that does not hear the kick (side-chain high-passed at 110 Hz),
a 4x-oversampled soft clipper that rounds only the drum tips, and the house true-peak limiter for the last dB or two.
loop=True renders a seamless loop: the bar 9 tail is folded onto bar 1 and every stage runs on three copies."""
import numpy as np
import pyloudnorm as pyln
from scipy import signal
from dsp import SR, butter, compressor_gain, db, limiter_gain

TARGET, CEILING = -9.5, -1.3


def clip(x, ceil_db=-1.0, knee_db=4.5):
    """Linear below the knee, tanh above it, 4x oversampled."""
    c, k = db(ceil_db), db(ceil_db - knee_db)
    u = signal.resample_poly(x, 4, 1, axis=0)
    a = np.abs(u)
    u = np.where(a <= k, u, np.sign(u) * (k + (c - k) * np.tanh((a - k) / (c - k))))
    return signal.resample_poly(u, 1, 4, axis=0)[: len(x)]


def master(x, n, tone=None, target=TARGET, fade_out=.12, loop=False, width=1.35):
    if loop:
        y = x[:n].copy()
        tail = x[n: 2 * n]
        y[: len(tail)] += tail
        x = np.concatenate([y, y, y])
    a, b = (n, 2 * n) if loop else (0, n)
    x = butter(x, "high", 28, order=2)
    if tone:
        x = tone(x)
    mid, side = x.mean(1), (x[:, 0] - x[:, 1]) / 2
    side = side + (width - 1) * butter(side, "high", 300, order=2)        # the sides open above 300 Hz; the low end stays mono
    x = np.stack([mid + side, mid - side], axis=1)
    meter = pyln.Meter(SR)
    x = x * db(-15.0 - meter.integrated_loudness(x[a:b]))
    det = np.max(np.abs(butter(x, "high", 110, order=2)), axis=1)
    glue = compressor_gain(det, -11.0, 1.8, .018, .14, knee=8.0)
    x = x * glue[:, None]
    pre = 1.0
    for _ in range(9):
        c = clip(x * pre)
        lim = limiter_gain(c, ceiling_db=CEILING - .1, lookahead=.003, release=.05)
        out = c * lim[:, None]
        pre *= db(target - meter.integrated_loudness(out[a:b]))
    d = np.abs(x[a:b] * pre)
    info = dict(glue_gr_db=round(-20 * np.log10(glue[a:b].min()), 2), limiter_gr_db=round(-20 * np.log10(lim[a:b].min()), 2),
                clip_over_db=round(20 * np.log10(d.max()) + 1.0, 2), clipped_pct=round(100 * float(np.mean(d.max(axis=1) > db(-1.0))), 2))
    out = out[a:b].copy()
    if not loop:
        t = np.arange(n) / SR
        out *= (np.minimum(t / .002, 1) * np.cos(np.clip((t - (t[-1] - fade_out)) / fade_out, 0, 1) * np.pi / 2))[:, None]
    return out, info


def dither24(x, seed=7):
    r = np.random.default_rng(seed)
    return x + (r.random(x.shape) - r.random(x.shape)) / 2 ** 23
