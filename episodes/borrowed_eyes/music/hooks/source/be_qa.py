"""Measure one render: python3 be_qa.py ../BORROWED_EYES_V1_*.wav <stems dir>/<name>. Numbers only; ears decide."""
import json
import os
import sys
import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy import signal
import groove as G

HOOK = {"1": ("claw", "zither", "pizz"), "2": ("stare", "piano", "spic"), "3": ("mar", "box", "kal", "clar", "hollow")}
TUNE = {"1": {"claw": "hook", "zither": "hook", "cat": "cat", "sub": "bass"}, "2": {"stare": "hook", "piano": "hook", "sub": "bass"},
        "3": {"mar": "call", "clar": "copy", "hollow": "copy", "sub": "bass"}}


def db(v):
    return 20 * np.log10(v + 1e-12)


def band(x, lo, hi, sr=48000):
    return np.sqrt(np.mean(signal.sosfiltfilt(signal.butter(3, [lo, hi], "band", fs=sr, output="sos"), x) ** 2))


def main(wav, stems):
    x, sr = sf.read(wav)
    nm = os.path.basename(wav)
    k = nm.split("_V")[1][0]
    meta = json.load(open(os.path.join(os.path.dirname(wav) or ".", "cues", nm.replace(".wav", "_BEATS.json"))))
    bar, M = meta["bar_s"], pyln.Meter(sr)
    tp = db(np.max(np.abs(signal.resample_poly(x, 4, 1, axis=0))))
    g = G.measure(wav, meta["bpm"], 0, 8, meta["swing_16th"])
    print(f"{nm}  {len(x)} smp {sr} Hz  LUFS {M.integrated_loudness(x):.2f}  TP {tp:.2f}  crest {g['crest']}  off_gap {g['off_gap']}  bass_gap {g['bass_gap']}  bloom {g['kick_bloom_ms']}  S/M {g['side_mid']}")
    print("bands", " ".join(f"{a}:{b}" for a, b in g["bands"].items()))
    m = x.mean(1)
    st = [M.integrated_loudness(x[int(b * bar * sr):int((b + 1) * bar * sr)]) for b in range(int(len(x) / sr / bar))]
    print("bars LUFS", " ".join(f"{v:.1f}" for v in st), "| first 60 ms RMS", round(db(np.sqrt(np.mean(x[:2880] ** 2))), 1), "| last 50 ms", round(db(np.abs(x[-2400:]).max()), 1))
    lp = signal.sosfiltfilt(signal.butter(2, [220, 9000], "band", fs=sr, output="sos"), m)
    print("mono loss LU", round(M.integrated_loudness(x) - M.integrated_loudness(np.stack([m, m], 1)), 2), "| phone (220-9k mono) LUFS", round(M.integrated_loudness(np.stack([lp, lp], 1)), 2),
          "| corr", round(float(np.corrcoef(x[:, 0], x[:, 1])[0, 1]), 2))
    if not stems:
        return
    S = {f[:-4]: sf.read(os.path.join(stems, f))[0][: len(x)] for f in sorted(os.listdir(stems)) if f.endswith(".wav")}
    pre = S.pop("premaster")
    L0 = M.integrated_loudness(pre)
    pm = pre.mean(1)
    hk = sum(S[n] for n in HOOK[k] if n in S).mean(1)
    rows = sorted(((M.integrated_loudness(y) - L0, n, db(np.abs(y).max()) - db(np.abs(pre).max()), db(band(y.mean(1), 220, 4000)) - db(band(pm, 220, 4000))) for n, y in S.items() if np.abs(y).max() > 1e-5), reverse=True)
    print("stem: LU rel mix / peak rel / phone-band rel")
    print("  ".join(f"{n} {a:.1f}/{p:.0f}/{q:.0f}" for a, n, p, q in rows))
    print("hook vs rest dB", {f"{lo}-{hi}": round(db(band(hk, lo, hi)) - db(band(pm - hk, lo, hi)), 1) for lo, hi in ((300, 700), (700, 1500), (1500, 3500), (3500, 8000))})
    for n, layer in TUNE[k].items():
        if n not in S or layer not in meta["notes"]:
            continue
        y, cs = S[n].mean(1), []
        for e in meta["notes"][layer]:
            a = int((e["t"] + .035) * sr)
            seg = y[a:a + int(max(.07, min(.16, e["dur"])) * sr)]
            if np.abs(seg).max() < 1e-4 or len(seg) < 2000:
                continue
            sp = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), 1 << 17))
            fr = np.fft.rfftfreq(1 << 17, 1 / sr)
            f0 = 440 * 2 ** ((e["midi"] - 69) / 12)
            w = (fr > f0 * 2 ** (-90 / 1200)) & (fr < f0 * 2 ** (90 / 1200))
            cs.append(1200 * np.log2(fr[np.argmax(sp * w)] / f0))
        if cs:
            print("tune", n, "median", round(float(np.median(cs)), 1), "p90", round(float(np.percentile(np.abs(cs), 90)), 1), "n", len(cs))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
