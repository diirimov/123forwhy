"""Mix diagnostics for one rendered hook: what each stem contributes, who causes the peaks, groove numbers.

usage: python3 mixcheck.py NAME BPM [SWING]
  NAME  the song name (../<NAME>.wav and ../stems/<NAME>/)
Prints, per stem: RMS and peak relative to the pre-master mix, its share of the loudest 2 % of samples (the peaks
the limiter has to catch), its per-bar RMS spread (sigma, dB) and its octave-band centre. Then the groove meter
(groove.py) on the final WAV for bars 1-8 and the kick bloom measured on the kick stem.
"""
import os
import sys
import json
import numpy as np
import soundfile as sf
from groove import measure, band, db

HERE = os.path.dirname(os.path.abspath(__file__))


def main(name, bpm, swing):
    d = os.path.join(HERE, "..", "stems", name)
    pm, sr = sf.read(os.path.join(d, "premaster.flac"))
    mono = pm.mean(axis=1)
    rms_pm = np.sqrt(np.mean(mono ** 2))
    bar = 4 * 60.0 / bpm
    thr = np.percentile(np.abs(mono), 98)
    hot = np.abs(mono) >= thr
    rows = []
    for f in sorted(os.listdir(d)):
        if not f.endswith(".flac") or f == "premaster.flac":
            continue
        y, _ = sf.read(os.path.join(d, f))
        m = y.mean(axis=1)
        r = np.sqrt(np.mean(m ** 2))
        share = float(np.mean(m[hot] * np.sign(mono[hot])) / (np.mean(np.abs(mono[hot])) + 1e-12))
        bars = []
        for b in range(8):
            seg = m[int(b * bar * sr): int((b + 1) * bar * sr)]
            v = np.sqrt(np.mean(seg ** 2))
            if v > 1e-6:
                bars.append(db(v))
        sig = float(np.std(bars)) if len(bars) > 1 else 0.0
        spec = np.abs(np.fft.rfft(m[: 2 ** 19] if len(m) > 2 ** 19 else m))
        fr = np.fft.rfftfreq(min(len(m), 2 ** 19), 1 / sr)
        cen = float(np.exp(np.sum(np.log(fr[1:] + 1) * spec[1:] ** 2) / (np.sum(spec[1:] ** 2) + 1e-12)))
        rows.append((f[:-5], db(r) - db(rms_pm), db(np.max(np.abs(m))) - db(np.max(np.abs(mono))), share, sig, cen))
    print(f"{'stem':12s} {'rms':>6s} {'peak':>6s} {'hot%':>6s} {'bar_sd':>6s} {'centre':>7s}")
    for nm, r, p, sh, sg, c in sorted(rows, key=lambda z: -z[1]):
        print(f"{nm:12s} {r:6.1f} {p:6.1f} {100 * sh:6.1f} {sg:6.2f} {c:7.0f}")
    wav = os.path.join(HERE, "..", name + ".wav")
    g = measure(wav, bpm, 0.0, 8, swing)
    print(json.dumps({k: g[k] for k in ("lufs", "crest", "off_gap", "bass_gap", "bass_8off", "side_mid",
                                        "side_mid_lo", "bands")}))
    print("sub16", g["sub16"])
    print("hi16 ", g["hi16"])
    k = measure(os.path.join(d, "kick.flac"), bpm, 0.0, 8, swing)
    print("kick stem bloom ms", k["kick_bloom_ms"])
    for a, b in ((0, 2), (2, 4), (4, 6), (6, 8)):
        x, _ = sf.read(wav, start=int(a * bar * sr), stop=int(b * bar * sr))
        import pyloudnorm as pyln
        print(f"bars {a + 1}-{b}: {pyln.Meter(sr).integrated_loudness(x):.2f} LUFS")


if __name__ == "__main__":
    main(sys.argv[1], float(sys.argv[2]), float(sys.argv[3]) if len(sys.argv) > 3 else 0.5)
