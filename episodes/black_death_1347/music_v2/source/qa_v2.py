"""
QA for THE BLACK DEATH master against the channel's approved references.

    python3 qa_bd.py [MUSIC_DIR] [--refs DIR_OR_WAVS...] [--png OUT.png]

Reports: length / LUFS / true peak / LRA proxy; short-term loudness per 2 bars; octave-band balance of the loud
sections vs the references (Dancing Plague, Kuru V3, Tetanus, Possessed Nuns, Vampire V1 clean); low-band crest;
mono fold-down; phone-speaker proxy; grit (house test); stem-sum check; optional mel spectrogram.
"""
import glob
import json
import os
import sys

import numpy as np
import pyloudnorm as pyln
import scipy.signal as ss
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import grit_check as G  # noqa: E402

D = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else os.path.join(HERE, ".."))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
REFS = {
    "Dancing Plague": f"{ROOT}/archive/episodes/dancing_plague_1518/dancing_plague_1518/DANCING_PLAGUE_1518_EXTENDED.wav",
    "Kuru V3": f"{ROOT}/archive/episodes/kuru_laughing_death/kuru/KURU_JUNGLE_DANCE_V3.wav",
    "Black Death V1": f"{ROOT}/episodes/black_death_1347/music/THE_BLACK_DEATH_FINAL.wav",
    "Possessed Nuns": f"{ROOT}/archive/episodes/possessed_nuns_1632/soundtrack/THE_POSSESSED_NUNS_FINAL.wav",
    "Vampire V1 clean": f"{ROOT}/archive/episodes/vampire_epidemic_1732/vampire_epidemic/VAMPIRE_EPIDEMIC_V1_CLEAN.wav",
    "Tetanus": os.environ.get("TETANUS_WAV", ""),
}
BANDS = [(30, 60), (60, 120), (120, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 4000), (4000, 8000),
         (8000, 14000)]
BPM = 136.0; BAR = 240 / BPM


def bal(sig, fs):
    f, P = ss.welch(sig, fs, nperseg=8192)
    tot = P[(f >= 30) & (f < 14000)].sum()
    return np.array([10 * np.log10(P[(f >= a) & (f < b)].sum() / tot) for a, b in BANDS])


def loud_part(x, sr, meter, top=0.5):
    """the loudest `top` fraction of 3 s windows (the drops), concatenated"""
    w = 3 * sr
    segs = [x[i:i + w] for i in range(0, len(x) - w, w)]
    lv = [meter.integrated_loudness(s) if np.abs(s).max() > 0 else -99 for s in segs]
    idx = np.argsort(lv)[::-1][: max(1, int(len(segs) * top))]
    return np.concatenate([segs[i] for i in sorted(idx)])


def main():
    wav = os.path.join(D, "THE_BLACK_DEATH_V2_FINAL.wav")
    x, sr = sf.read(wav)
    meter = pyln.Meter(sr)
    up = ss.resample_poly(x, 4, 1, axis=0)
    st = []
    for b in range(0, 51, 2):
        seg = x[int(b * BAR * sr):int(min(51, b + 2) * BAR * sr)]
        st.append((b + 1, meter.integrated_loudness(seg)))
    print(f"file {len(x) / sr:.3f} s, {sr} Hz, {x.shape[1]} ch | LUFS {meter.integrated_loudness(x):.2f} | "
          f"true peak {20 * np.log10(np.abs(up).max()):.2f} dBTP")
    print("loudness per 2 bars: " + "  ".join(f"{b}:{v:.1f}" for b, v in st))
    lp = loud_part(x.mean(1), sr, meter)
    me = bal(lp, sr)
    print("\nband        " + " ".join(f"{a}-{b}".rjust(9) for a, b in BANDS))
    print("BLACK DEATH " + " ".join(f"{v:9.1f}" for v in me))
    acc = []
    for name, p in REFS.items():
        if not p or not os.path.exists(p):
            continue
        r, rs = sf.read(p)
        rb = bal(loud_part(r.mean(1), rs, pyln.Meter(rs)), rs)
        acc.append(rb)
        print(f"{name[:11]:11s} " + " ".join(f"{v:9.1f}" for v in rb) +
              f"   | LUFS {pyln.Meter(rs).integrated_loudness(r):.1f}")
    if acc:
        avg = np.mean(acc, 0)
        print("diff vs avg " + " ".join(f"{v:9.1f}" for v in me - avg))
    mono = x.mean(1)
    print(f"\nmono fold-down: {meter.integrated_loudness(np.stack([mono, mono], 1)) - meter.integrated_loudness(x):+.2f} LU")
    sos = ss.butter(4, 300, "high", fs=sr, output="sos")
    ph = ss.sosfilt(sos, mono)
    ph = ss.sosfilt(ss.butter(2, 6000, "low", fs=sr, output="sos"), ph)
    print(f"phone proxy (300 Hz-6 kHz): {pyln.Meter(sr).integrated_loudness(np.stack([ph, ph], 1)):.1f} LUFS")
    r = G.windows(mono, sr)
    print(f"grit: median {np.median(r):.1f} dB, worst {r.max():.1f} dB @ {int(np.argmax(r))} s "
          f"(clean group <= -22; DP -28.0)")
    stems = sorted(glob.glob(os.path.join(D, "stems", "*.wav")))
    if stems:
        tot = sum(sf.read(s)[0] for s in stems)
        err = np.abs(tot - x).max()
        print(f"stems: {len(stems)}; |sum(stems) - final| max = {20 * np.log10(err + 1e-12):.1f} dBFS (dither + rounding)")
        print("stem grit (median / worst):")
        for s in stems:
            y = sf.read(s)[0].mean(1)
            if np.abs(y).max() < 1e-4:
                continue
            rr = G.windows(y, sr)
            print(f"   {os.path.basename(s):34s} {np.median(rr):6.1f} {rr.max():6.1f}  "
                  f"LUFS {meter.integrated_loudness(np.stack([y, y], 1)) - 3:.1f}")
    if "--png" in sys.argv:
        import librosa, librosa.display, matplotlib
        matplotlib.use("Agg"); import matplotlib.pyplot as plt
        out = sys.argv[sys.argv.index("--png") + 1]
        t0 = float(os.environ.get("T0", 0)); t1 = float(os.environ.get("T1", 90))
        m = mono[int(t0 * sr):int(t1 * sr)]
        S = librosa.feature.melspectrogram(y=m, sr=sr, n_fft=4096, hop_length=512, n_mels=180, fmax=14000)
        fig, ax = plt.subplots(figsize=(22, 7))
        librosa.display.specshow(librosa.power_to_db(S, ref=np.max), sr=sr, hop_length=512, x_axis="time",
                                 y_axis="mel", fmax=14000, ax=ax, vmin=-75)
        for b in range(52):
            tb = b * BAR - t0
            if 0 <= tb <= t1 - t0:
                ax.axvline(tb, color="w", lw=0.4, alpha=0.5)
                ax.text(tb, 9000, str(b + 1), color="w", fontsize=7)
        plt.tight_layout(); plt.savefig(out, dpi=60)
        print("spectrogram ->", out)


if __name__ == "__main__":
    main()
