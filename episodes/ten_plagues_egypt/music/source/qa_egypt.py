"""Objective QA for the Egypt tracks (I can't listen, so everything is measured).

python3 qa_egypt.py TRACK.wav [--beatmap X_BEATMAP.json] [--stems DIR] [--png OUT.png] [--refs DIR]

Reports: integrated / short-term loudness per section, true peak (ffmpeg ebur128, 4x), LRA, intro-vs-body,
first-onset time, octave-band balance against the reference masters (Kuru V2, Tetanus, Sweat, DP), side/mid,
mono fold-down, grit (engine/audio/grit_check.py method), click scan per stem, and a spectrogram PNG.
"""
import argparse, json, os, re, subprocess, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
FCS = [31.5, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000]


def bands(m, SR):
    X = np.abs(np.fft.rfft(m * np.hanning(len(m)))) ** 2
    f = np.fft.rfftfreq(len(m), 1 / SR)
    tot = X.sum()
    return np.array([10 * np.log10(X[(f >= c / 2 ** .5) & (f < c * 2 ** .5)].sum() / tot + 1e-12) for c in FCS])


def ebur(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null",
                        "-"], capture_output=True, text=True).stderr
    tail = r[r.rfind("Summary"):]
    g = lambda k: float(re.search(k + r":\s+(-?[\d.]+)", tail).group(1))
    return dict(I=g("I"), LRA=g("LRA"), TP=g("Peak"))


def lufs(meter, x):
    try:
        return meter.integrated_loudness(x)
    except Exception:
        return float("nan")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("wav")
    ap.add_argument("--beatmap")
    ap.add_argument("--stems")
    ap.add_argument("--png")
    ap.add_argument("--refs", default="/tmp/claude-0/s/829720691513/scratchpad/refs")
    a = ap.parse_args()
    x, SR = sf.read(a.wav, always_2d=True)
    info = sf.info(a.wav)
    m = x.mean(1)
    meter = pyln.Meter(SR)
    E = ebur(a.wav)
    print(f"== {os.path.basename(a.wav)}  {info.samplerate} Hz {info.subtype} {info.channels}ch  "
          f"{len(m) / SR:.3f} s")
    print(f"  ebur128: I {E['I']:.1f} LUFS  LRA {E['LRA']:.1f} LU  true peak {E['TP']:.2f} dBTP")
    mono = lufs(meter, np.stack([m, m], 1))
    print(f"  mono fold-down {mono - E['I']:+.2f} LU;  side/mid "
          f"{10 * np.log10(((x[:, 0] - x[:, 1]) ** 2).mean() / ((x[:, 0] + x[:, 1]) ** 2).mean()):.1f} dB")
    # start
    thr = 10 ** (-40 / 20)
    on = np.argmax(np.abs(m) > thr) / SR
    print(f"  first sample above -40 dBFS at {on * 1000:.1f} ms")
    rms = [20 * np.log10(np.sqrt((m[int(t * SR):int((t + .5) * SR)] ** 2).mean()) + 1e-9) for t in np.arange(0, 6, .5)]
    print("  RMS dBFS 0-6 s per 0.5 s:", " ".join(f"{v:.0f}" for v in rms))
    w4 = [lufs(meter, x[int(t * SR):int((t + 4) * SR)]) for t in range(0, int(len(m) / SR) - 3, 4)]
    print("  4 s windows LUFS:", " ".join(f"{v:.1f}" for v in w4))
    if a.beatmap:
        bm = json.load(open(a.beatmap))
        secs = bm["sections"]
        print("  sections (LUFS):")
        for i, s in enumerate(secs):
            t0, t1 = s["t0"], s["t1"]
            print(f"    {t0:6.2f}-{t1:6.2f}  {lufs(meter, x[int(t0 * SR):int(t1 * SR)]):6.1f}  {s['name']}")
    b = bands(m[int(4 * SR):int(62 * SR)], SR)
    refs = {}
    if os.path.isdir(a.refs):
        for f in sorted(os.listdir(a.refs)):
            if f.endswith(".wav") and "MUSIC_ONLY" not in f and "V3" not in f:
                y, sr2 = sf.read(os.path.join(a.refs, f), always_2d=True)
                y = y.mean(1)[int(4 * sr2):int(62 * sr2)]
                refs[f[:-4]] = bands(y, sr2)
    hdr = "  band      " + " ".join(f"{int(c):>6}" for c in FCS)
    print(hdr)
    print("  this      " + " ".join(f"{v:6.1f}" for v in b))
    if refs:
        R = np.array(list(refs.values()))
        print("  ref mean  " + " ".join(f"{v:6.1f}" for v in R.mean(0)))
        print("  ref min   " + " ".join(f"{v:6.1f}" for v in R.min(0)))
        print("  ref max   " + " ".join(f"{v:6.1f}" for v in R.max(0)))
        d = b - R.mean(0)
        print("  vs mean   " + " ".join(f"{v:+6.1f}" for v in d))
    # grit
    r = subprocess.run([sys.executable, os.path.join(HERE, "grit_check.py"), a.wav], capture_output=True, text=True)
    print("  grit:", r.stdout.strip().splitlines()[-1] if r.stdout.strip() else r.stderr[-300:])
    # clicks on the master (6 kHz HP second difference spikes)
    sos = butter(4, 6000, btype="high", fs=SR, output="sos")
    h = sosfilt(sos, m)
    spk = np.abs(np.diff(h, 2))
    loc = np.convolve(spk, np.ones(2400) / 2400, mode="same")
    c = np.where(spk > np.maximum(25 * (loc + 1e-5), 10 ** (-60 / 20)))[0]
    ts = np.unique((c / SR).round(2))
    print(f"  click scan (master): {len(ts)} {ts[:12].tolist()}")
    if a.stems and os.path.isdir(a.stems):
        for f in sorted(os.listdir(a.stems)):
            if not f.endswith(".wav"):
                continue
            y = sf.read(os.path.join(a.stems, f))[0]
            y = y.mean(1) if y.ndim > 1 else y
            h = sosfilt(sos, y)
            spk = np.abs(np.diff(h, 2))
            loc = np.convolve(spk, np.ones(2400) / 2400, mode="same")
            c = np.where(spk > np.maximum(25 * (loc + 1e-5), 10 ** (-60 / 20)))[0]
            ts = np.unique((c / SR).round(2))
            rr = subprocess.run([sys.executable, os.path.join(HERE, "grit_check.py"), os.path.join(a.stems, f)],
                                capture_output=True, text=True).stdout.strip().splitlines()
            lv = lufs(meter, sf.read(os.path.join(a.stems, f), always_2d=True)[0])
            print(f"   stem {f:22s} {lv:6.1f} LUFS  clicks {len(ts):3d}  grit {rr[-1] if rr else '?'}")
    if a.png:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
        import librosa, librosa.display
        y = m.astype(np.float32)
        S = librosa.amplitude_to_db(np.abs(librosa.stft(y, n_fft=4096, hop_length=1024)), ref=np.max)
        fig, ax = plt.subplots(2, 1, figsize=(22, 10), gridspec_kw=dict(height_ratios=[3, 1]))
        librosa.display.specshow(S, sr=SR, hop_length=1024, x_axis="time", y_axis="log", ax=ax[0], vmin=-90)
        ax[0].set_ylim(30, 20000)
        tt = np.arange(0, len(m) / SR - .5, .1)
        st = [lufs(meter, x[int(t * SR):int((t + .5) * SR)]) for t in tt]
        ax[1].plot(tt, st)
        ax[1].set_ylim(-35, -5)
        ax[1].set_xlim(0, len(m) / SR)
        ax[1].grid(alpha=.3)
        if a.beatmap:
            for s in bm["sections"]:
                for k in ax:
                    k.axvline(s["t0"], color="w" if k is ax[0] else "k", lw=.8, alpha=.6)
        plt.tight_layout()
        plt.savefig(a.png, dpi=70)
        print("  png", a.png)


if __name__ == "__main__":
    main()
