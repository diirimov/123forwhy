"""Cuts the real recordings used in the hooks out of their source clips and measures their pitch once.

    python3 prep_samples.py <folder with the ESC-50 clips as 5 s WAV> <folder with vox_cc0/*.wav>

Writes cats_cc0/*.wav, voice_cc0/*.wav (48 kHz, mono, 24-bit) and pitch.json (F0 every 5 ms, WORLD Harvest), so the
render itself needs neither the source clips nor pyworld. Sources and licences: README.md in this folder."""
import json, os, sys
import numpy as np
import pyworld as pw
import soundfile as sf
from scipy.signal import resample_poly, butter, sosfiltfilt

SR = 48000
CATS = dict(   # name: (ESC-50 clip, start s, end s, high-pass Hz)
    tuba_a=("2-110010-A-5", 0.0, .56, 260), tuba_b=("2-110011-A-5", 0.0, 1.04, 260), phil=("5-256452-A-5", 0.0, .83, 260),
    five_1=("5-214759-A-5", 0.0, .78, 260), five_2=("5-214759-A-5", 4.2, 4.92, 260), five_3=("5-214759-B-5", .1, .84, 260),
    five_4=("5-214759-B-5", 2.4, 3.2, 260), low=("4-120160-A-5", 0.0, .9, 160), ami=("5-177614-A-5", .40, .78, 240),
    chuff_a=("4-133047-B-5", 1.70, 1.86, 160), chuff_b=("4-133047-B-5", 1.84, 2.05, 160))
VOX = dict(ah_1=("chop1", 0.0, .36), ah_2=("chop1", .42, .84), ah_3=("chop1", .85, 1.37), ah_4=("chop1", 1.39, 1.55), ah_5=("chop1", 1.6, 1.9),
           ooh=("ooh1", 0.02, 1.13))
RANGE = dict(low=(200, 520), chuff_a=(150, 700), chuff_b=(150, 700))


def track(y, lo, hi):
    f0, _ = pw.harvest(np.ascontiguousarray(y), SR, f0_floor=lo, f0_ceil=hi, frame_period=5)
    ok = f0 > 0
    if ok.sum() < 4:
        return None
    med = np.median(f0[ok])
    ok &= np.abs(12 * np.log2(np.maximum(f0, 1) / med)) < 5          # octave slips and unvoiced edges
    i = np.arange(len(f0))
    f = np.interp(i, i[ok], f0[ok])
    k = np.hanning(7); k /= k.sum()                                   # 35 ms smoothing
    return np.convolve(np.pad(f, 3, "edge"), k, "valid")


def main(esc, vox):
    here = os.path.dirname(os.path.abspath(__file__))
    out = {}
    for d, table in (("cats_cc0", CATS), ("voice_cc0", VOX)):
        os.makedirs(os.path.join(here, d), exist_ok=True)
        for name, (f, a, b, *hp) in table.items():
            y, sr = sf.read(os.path.join(esc if d == "cats_cc0" else vox, f + ".wav"))
            y = y if y.ndim == 1 else y.mean(1)
            y = resample_poly(y[int(a * sr):int(b * sr)], 160, 147) if sr == 44100 else y[int(a * sr):int(b * sr)]
            y = sosfiltfilt(butter(2, hp[0] if hp else 90, "high", fs=SR, output="sos"), y)
            n = int(.004 * SR)
            y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n)
            y = y / np.max(np.abs(y)) * .9
            f0 = track(y, *RANGE.get(name, (380, 1000) if d == "cats_cc0" else (150, 600)))
            sf.write(os.path.join(here, d, name + ".wav"), y, SR, subtype="PCM_24")
            out[name] = dict(file=f"{d}/{name}.wav", source=f, start=a, end=b, f0=None if f0 is None else [round(float(v), 1) for v in f0])
            print(name, round(len(y) / SR, 2), None if f0 is None else (round(float(np.median(f0))), round(float(f0.min())), round(float(f0.max()))))
    json.dump(out, open(os.path.join(here, "pitch.json"), "w"))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
