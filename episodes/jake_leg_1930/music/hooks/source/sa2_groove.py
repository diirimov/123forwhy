"""TETANUS groove comparison: how a demo's groove compares with TETANUS's measured bounce.

usage: python3 sa2_groove.py WAV BPM START_S NBARS [SWING] [--ref TETANUS_WAV REF_START REF_NBARS]

Per 16th position of the bar (averaged over NBARS bars), in dB re the loudest position:
  sub16     30-90 Hz    where the kick lives (should peak on 0/4/8/12)
  low16     100-400 Hz  the 'oom-PAH' band: bass harmonics, pizzicato, the chords' low end
  hi16      2-12 kHz    the top motor (shaker, hats, claps)
and the summary numbers:
  pah       mean low16 on the offbeat 8ths (2,6,10,14) minus mean low16 on the beats (TETANUS master, bars 3-8: -4.4 dB)
  low_e     mean low16 on the 'e' and 'a' 16ths (1,3,5,...) minus the beats (TETANUS -11.5 dB: space between)
  hi_flat   spread (max-min) of hi16: a continuous 16th motor reads small (TETANUS 5.4 dB)
  bands     octave bands re 63 Hz
  lufs, crest, kick_bloom (ms for 30-90 Hz to fall 12 dB after each beat)
"""
import sys
import json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy.signal import butter, sosfiltfilt


def _band(x, lo, hi, sr):
    if lo is None:
        sos = butter(4, hi, "low", fs=sr, output="sos")
    elif hi is None:
        sos = butter(4, lo, "high", fs=sr, output="sos")
    else:
        sos = butter(4, [lo, hi], "band", fs=sr, output="sos")
    return sosfiltfilt(sos, x)


def _db(x):
    return 10 * np.log10(np.maximum(x, 1e-12))


def measure(wav, bpm, start, nbars, swing=0.5):
    x, sr = sf.read(wav, always_2d=True)
    mono = x.mean(axis=1)
    beat = 60.0 / bpm
    s16 = beat / 4

    def t16(k):
        e, r = divmod(k, 2)
        return start + e * 2 * s16 + (r * swing * 2 * s16)

    out = {}
    for name, lo, hi in (("sub16", 30, 90), ("low16", 100, 400), ("hi16", 2000, 12000)):
        b = _band(mono, lo, hi, sr) ** 2
        acc = np.zeros(16)
        for k in range(16 * nbars):
            i0 = int(t16(k) * sr)
            i1 = int(t16(k + 1) * sr)
            acc[k % 16] += b[i0:i1].mean()
        acc = _db(acc / nbars)
        out[name] = np.round(acc - acc.max(), 1).tolist()
    low = np.array(out["low16"])
    out["pah"] = round(float(low[[2, 6, 10, 14]].mean() - low[[0, 4, 8, 12]].mean()), 1)
    out["low_e"] = round(float(low[1::2].mean() - low[[0, 4, 8, 12]].mean()), 1)
    out["hi_flat"] = round(float(np.ptp(out["hi16"])), 1)
    seg = x[int(start * sr): int((start + nbars * 4 * beat) * sr)]
    out["lufs"] = round(pyln.Meter(sr).integrated_loudness(seg), 2)
    out["crest"] = round(float(20 * np.log10(np.abs(seg).max() / np.sqrt((seg ** 2).mean()))), 1)
    sub = np.abs(_band(mono, 30, 90, sr))
    env = np.convolve(sub, np.ones(int(0.003 * sr)) / int(0.003 * sr), "same")
    bl = []
    for k in range(4 * nbars):
        i0 = int((start + k * beat) * sr)
        w = env[i0: i0 + int(0.4 * sr)]
        if len(w) < 10:
            continue
        p = int(np.argmax(w[: int(0.06 * sr)]))
        pk = w[p]
        below = np.where(w[p:] < pk * 10 ** (-12 / 20))[0]
        if len(below):
            bl.append((below[0]) / sr * 1000)
    out["kick_bloom_ms"] = round(float(np.median(bl)), 0) if bl else None
    bands = {}
    for f in (63, 125, 250, 500, 1000, 2000, 4000, 8000):
        bands[f] = _db(np.mean(_band(seg.mean(axis=1), f / np.sqrt(2), min(f * np.sqrt(2), sr / 2 - 100), sr) ** 2))
    out["bands"] = {k: round(v - bands[63], 1) for k, v in bands.items()}
    return out


if __name__ == "__main__":
    a = sys.argv[1:]
    ref = None
    if "--ref" in a:
        i = a.index("--ref")
        ref = a[i + 1: i + 4]
        a = a[:i]
    wav, bpm, start, nbars = a[0], float(a[1]), float(a[2]), int(a[3])
    swing = float(a[4]) if len(a) > 4 else 0.5
    res = {"demo": measure(wav, bpm, start, nbars, swing)}
    if ref:
        res["tetanus"] = measure(ref[0], 136.0, float(ref[1]), int(ref[2]))
    for k, v in res.items():
        print(k)
        for kk, vv in v.items():
            print(f"  {kk:14s} {vv}")
