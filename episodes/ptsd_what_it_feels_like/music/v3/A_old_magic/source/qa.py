"""QA for the 18 s prototype.
    python3 qa.py STEMS_DIR      (after: python3 song.py --stems STEMS_DIR)
 - NaN / clipping / clicks (sample-to-sample jumps far above the local level) in the master
 - loudness: integrated, true peak, short-term (3 s) per section, per-bar momentary
 - lead pitch: pYIN median of each held recorder / fiddle note vs the score (cents)
 - octave balance of the master
"""
import os
import sys
import json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
import librosa
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
WAV = os.path.normpath(os.path.join(HERE, "..", "..", "PTSD_MUSIC_V3_A_OLD_MAGIC.wav"))
SYNC = os.path.normpath(os.path.join(HERE, "..", "PTSD_MUSIC_V3_A_SYNC.json"))


def main(stems):
    x, sr = sf.read(WAV, always_2d=True)
    info = sf.info(WAV)
    rep = {"file": os.path.basename(WAV), "sr": sr, "subtype": info.subtype, "channels": info.channels,
           "duration_s": round(len(x) / sr, 4)}
    rep["nan"] = bool(np.isnan(x).any())
    rep["sample_peak_dbfs"] = round(float(20 * np.log10(np.abs(x).max())), 2)
    up = signal.resample_poly(x, 4, 1, axis=0)
    rep["true_peak_dbtp"] = round(float(20 * np.log10(np.abs(up).max())), 2)
    m = pyln.Meter(sr)
    rep["lufs_integrated"] = round(float(m.integrated_loudness(x)), 2)
    # clicks: 2nd difference vs a local RMS of the 2nd difference
    d2 = np.abs(np.diff(x.mean(1), 2))
    loc = np.sqrt(np.convolve(d2 ** 2, np.ones(480) / 480, "same")) + 1e-6
    rep["click_candidates(>12x local)"] = int(np.sum(d2 > 12 * loc))
    S = json.load(open(SYNC))
    bar = S["bar_s"]
    per_bar = []
    for b in range(10):
        a, e = int(b * bar * sr), int(min((b + 1) * bar, len(x) / sr) * sr)
        seg = x[a:e]
        if len(seg) > 0.45 * sr:
            per_bar.append(round(float(m.integrated_loudness(seg)), 1))
    rep["lufs_per_bar"] = per_bar
    # octave balance
    mono = x.mean(1)
    F = np.abs(np.fft.rfft(mono * np.hanning(len(mono)))) ** 2
    f = np.fft.rfftfreq(len(mono), 1 / sr)
    rep["octaves_db"] = {c: round(float(10 * np.log10(F[(f >= c / 2 ** .5) & (f < c * 2 ** .5)].sum() / F.sum())), 1)
                         for c in (31, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000)}
    # lead pitch vs score
    for stem in ("recorder", "fiddle"):
        p = os.path.join(stems, stem + ".wav")
        if not os.path.exists(p):
            continue
        y, _ = sf.read(p, always_2d=True)
        y = y.mean(1)
        devs = []
        for nt in S["lead_notes"]:
            if nt["dur"] < 0.2:
                continue
            a = int((nt["t"] + 0.06) * sr)
            e = int((nt["t"] + nt["dur"] * 0.85) * sr)
            seg = y[a:e]
            if len(seg) < 4096 or np.sqrt(np.mean(seg ** 2)) < 1e-4:
                continue
            f0, vf, _ = librosa.pyin(seg, fmin=librosa.midi_to_hz(nt["midi"] - 7),
                                     fmax=librosa.midi_to_hz(nt["midi"] + 7), sr=sr, frame_length=4096)
            f0 = f0[vf] if vf.any() else f0
            if np.all(np.isnan(f0)):
                continue
            c = 1200 * np.log2(np.nanmedian(f0) / librosa.midi_to_hz(nt["midi"]))
            devs.append(c)
        devs = np.array(devs)
        rep[f"{stem}_pitch_cents"] = dict(n=int(len(devs)), median=round(float(np.median(devs)), 1),
                                          max_abs=round(float(np.max(np.abs(devs))), 1))
    print(json.dumps(rep, indent=1))
    return rep


if __name__ == "__main__":
    main(sys.argv[1])
