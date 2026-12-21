"""Groove meter: measures the physical "bounce" of a dance track on a known beat grid.

usage: python3 groove_meter.py NAME WAV BPM START_S NBARS [SWING]

Per 8-bar window it reports
  lufs        integrated loudness of the window
  kick_bloom  ms for the 30-90 Hz envelope after each beat to fall 12 dB below its peak
  sub16       mean 30-150 Hz RMS (dB) per 16th position, relative to the beat-1 16th
  off_gap     (mean RMS of 16ths 2,6,10,14 + 3,7,11,15 in the 40-250 Hz band) minus (RMS on the beat)
              in the 40-250 Hz band, i.e. how loud the bass between the kicks is vs the kick
  bass_gap    the same but measured in 80-250 Hz (bass harmonics, kick mostly absent)
  hi16        2-12 kHz RMS per 16th (dB re max): where the top-end accents sit
  bands       octave-band levels re loudest band
  side_mid    side/mid energy ratio dB (whole spectrum) and below 150 Hz
  crest       peak-to-RMS (dB) of the window
"""
import sys, json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy.signal import butter, sosfiltfilt


def band(x, lo, hi, sr):
    if lo is None:
        sos = butter(4, hi, "low", fs=sr, output="sos")
    elif hi is None:
        sos = butter(4, lo, "high", fs=sr, output="sos")
    else:
        sos = butter(4, [lo, hi], "band", fs=sr, output="sos")
    return sosfiltfilt(sos, x)


def db(x):
    return 20 * np.log10(np.maximum(x, 1e-12))


def measure(wav, bpm, start, nbars, swing=0.5, swing8=0.5):
    y, sr = sf.read(wav, always_2d=True)
    beat = 60.0 / bpm
    bar = 4 * beat
    i0, i1 = int(start * sr), int((start + nbars * bar) * sr)
    w = y[i0:i1]
    mono = w.mean(axis=1)
    side = (w[:, 0] - w[:, 1]) / 2
    out = {}
    meter = pyln.Meter(sr)
    out["lufs"] = round(meter.integrated_loudness(w), 2)
    out["crest"] = round(db(np.max(np.abs(mono))) - db(np.sqrt(np.mean(mono ** 2))), 2)

    def t16(k):  # k-th 16th from start, with swing on odd 16ths
        if swing8 != 0.5:   # MAD HATTERS: 8th-note swing (the '&' at swing8 of the beat; 16ths spread inside)
            b, r = divmod(k, 4)
            u = r / 4.0
            u2 = u * (swing8 / 0.5) if u <= 0.5 else swing8 + (u - 0.5) * ((1 - swing8) / 0.5)
            return (b + u2) * beat
        b, r = divmod(k, 2)
        return b * (beat / 2) + (0 if r == 0 else swing * (beat / 2))

    s16 = beat / 4
    sub = band(mono, 30, 150, sr)
    low = band(mono, 40, 250, sr)
    bas = band(mono, 80, 250, sr)
    hi = band(mono, 2000, 12000, sr)
    kb = band(mono, 30, 90, sr)
    lm = band(mono, 150, 600, sr)
    prof = {k: np.zeros(16) for k in ("sub", "low", "bas", "hi", "lm")}
    for k in range(nbars * 16):
        a = int(t16(k) * sr)
        b = a + int(s16 * 0.9 * sr)
        for nm, sig in (("sub", sub), ("low", low), ("bas", bas), ("hi", hi), ("lm", lm)):
            prof[nm][k % 16] += np.mean(sig[a:b] ** 2)
    for nm in prof:
        prof[nm] = db(np.sqrt(prof[nm] / nbars))
    out["sub16"] = [round(v - prof["sub"][0], 1) for v in prof["sub"]]
    out["hi16"] = [round(v - prof["hi"].max(), 1) for v in prof["hi"]]
    out["lowmid16"] = [round(v - prof["lm"].max(), 1) for v in prof["lm"]]
    on = [0, 4, 8, 12]
    off = [2, 6, 10, 14, 3, 7, 11, 15]
    p = lambda arr, idx: db(np.sqrt(np.mean([10 ** (arr[i] / 10) for i in idx])))
    out["off_gap"] = round(p(prof["low"], off) - p(prof["low"], on), 1)
    out["bass_gap"] = round(p(prof["bas"], off) - p(prof["bas"], on), 1)
    out["bass_8off"] = round(p(prof["bas"], [2, 6, 10, 14]) - p(prof["bas"], on), 1)
    # kick bloom
    env = np.abs(kb)
    sm = int(0.004 * sr)
    env = np.convolve(env, np.ones(sm) / sm, "same")
    blooms = []
    for k in range(nbars * 4):
        a = int(k * beat * sr)
        seg = env[a:a + int(beat * 0.95 * sr)]
        if len(seg) < 10:
            continue
        pk = np.argmax(seg[: int(0.06 * sr)])
        pv = seg[pk]
        below = np.where(seg[pk:] < pv * 10 ** (-12 / 20))[0]
        blooms.append((below[0] if len(below) else len(seg) - pk) / sr * 1000)
    out["kick_bloom_ms"] = round(float(np.median(blooms)), 0)
    # octave bands
    edges = [31, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000]
    lv = []
    for c in edges:
        lo, hi_ = c / np.sqrt(2), min(c * np.sqrt(2), sr / 2 - 100)
        lv.append(db(np.sqrt(np.mean(band(mono, lo, hi_, sr) ** 2))))
    mx = max(lv)
    out["bands"] = {str(c): round(l - mx, 1) for c, l in zip(edges, lv)}
    out["side_mid"] = round(db(np.sqrt(np.mean(side ** 2))) - db(np.sqrt(np.mean(mono ** 2))), 1)
    out["side_mid_lo"] = round(db(np.sqrt(np.mean(band(side, None, 150, sr) ** 2))) -
                               db(np.sqrt(np.mean(band(mono, None, 150, sr) ** 2))), 1)
    return out


if __name__ == "__main__":
    name, wav, bpm, start, nbars = sys.argv[1:6]
    swing = float(sys.argv[6]) if len(sys.argv) > 6 else 0.5
    swing8 = float(sys.argv[7]) if len(sys.argv) > 7 else 0.5
    r = measure(wav, float(bpm), float(start), int(nbars), swing, swing8)
    r["name"] = name
    print(json.dumps(r))
