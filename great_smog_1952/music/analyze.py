"""Mix QC: loudness, true peak, clipping, band balance, phone-speaker check,
loudness over time, kick-grid timing and spectrogram/waveform plots.

usage: python3 analyze.py output/*.wav
"""
import sys, os, json
import numpy as np
import soundfile as sf
from scipy import signal
import pyloudnorm as pyln
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from engine.dsp import eq, true_peak_db, SR

BANDS = [("sub 20-60", 20, 60), ("bass 60-150", 60, 150), ("lowmid 150-400", 150, 400),
         ("mid 400-2k", 400, 2000), ("presence 2-5k", 2000, 5000), ("air 5-16k", 5000, 16000)]


def band_db(x, lo, hi):
    f, p = signal.welch(x.mean(axis=1), SR, nperseg=8192)
    sel = (f >= lo) & (f < hi)
    return 10 * np.log10(np.sum(p[sel]) + 1e-20)


def short_term(x, win=1.0, hop=0.5):
    meter = pyln.Meter(SR, block_size=0.4)
    out = []
    for s in np.arange(0, len(x) / SR - win + 1e-6, hop):
        seg = x[int(s * SR): int((s + win) * SR)]
        out.append((round(float(s), 1), round(float(meter.integrated_loudness(seg)), 1)))
    return out


def kick_timing(x, bpm):
    """onsets from log-energy flux in the 35-140 Hz band, compared with the 16th grid"""
    lo = eq(x.mean(axis=1), [("hp", 35, 0.707, 0, 2), ("lp", 140, 0.707, 0, 2)])
    hop = int(0.002 * SR)
    fr = lo[: len(lo) // hop * hop].reshape(-1, hop)
    e = 10 * np.log10(np.mean(fr ** 2, axis=1) + 1e-12)
    flux = np.maximum(np.diff(e, prepend=e[0]), 0)
    flux = np.convolve(flux, np.ones(4), mode="same")
    peaks, _ = signal.find_peaks(flux, height=np.percentile(flux, 99) * 0.35, distance=int(60 / bpm * 0.45 / 0.002))
    t = peaks * 0.002
    spb = 60 / bpm
    grid = np.round(t / (spb / 4)) * (spb / 4)
    return t, (t - grid) * 1000


def analyse(path, bpm=None):
    x, sr = sf.read(path, always_2d=True)
    assert sr == SR
    meter = pyln.Meter(SR)
    res = {"file": os.path.basename(path), "sr": sr, "channels": x.shape[1], "dur_s": round(len(x) / SR, 3),
           "lufs_i": round(meter.integrated_loudness(x), 2), "true_peak_dbtp": round(true_peak_db(x), 2),
           "sample_peak_dbfs": round(20 * np.log10(np.max(np.abs(x))), 2),
           "clipped_samples": int(np.sum(np.abs(x) >= 0.9999)),
           "crest_db": round(20 * np.log10(np.max(np.abs(x)) / np.sqrt(np.mean(x ** 2))), 2),
           "lra_lu": round(meter.loudness_range(x) if hasattr(meter, "loudness_range") else float("nan"), 2),
           "side_to_mid_db": round(10 * np.log10(np.mean((x[:, 0] - x[:, 1]) ** 2) / np.mean((x[:, 0] + x[:, 1]) ** 2)), 1),
           "corr_LR": round(float(np.corrcoef(x[:, 0], x[:, 1])[0, 1]), 3)}
    tot = band_db(x, 20, 16000)
    res["bands_rel_db"] = {n: round(band_db(x, lo, hi) - tot, 1) for n, lo, hi in BANDS}
    phone = eq(x, [("hp", 280, 0.707, 0, 3), ("lp", 9000, 0.707, 0, 2), ("peak", 1500, 0.7, 3)])
    res["phone_lufs_drop_db"] = round(meter.integrated_loudness(x) - meter.integrated_loudness(phone), 1)
    st = short_term(x)
    res["first_second_lufs"] = st[0][1]
    res["short_term_lufs_1s"] = [v for _, v in st]
    if bpm:
        # beat-locked check: spectral-flux onset peak (kick transient) nearest each expected beat
        f_, t_, Z = signal.stft(x.mean(axis=1), SR, nperseg=1024, noverlap=1024 - 48)
        mag = np.log1p(np.abs(Z) * 100)
        flux = np.sum(np.maximum(np.diff(mag, axis=1), 0), axis=0)
        ft = t_[1:]
        offs, strength = [], []
        for bt in np.arange(0, len(x) / SR - 0.6, 60 / bpm):
            sel = (ft > bt - 0.02) & (ft < bt + 0.03)
            k = np.argmax(flux[sel])
            offs.append((ft[sel][k] - bt) * 1000); strength.append(flux[sel][k])
        offs = np.array(offs); strength = 20 * np.log10(np.array(strength))
        res["beats_checked"] = len(offs)
        res["beat_onset_offset_ms"] = {"mean": round(float(offs.mean()), 2), "std": round(float(offs.std()), 2),
                                       "max_abs": int(np.max(np.abs(offs)))}
        res["beat_strength_spread_db"] = round(float(np.std(strength)), 2)
        # phone kick audibility: kick onsets still detectable after phone filter (150-400 Hz harmonics)
        pk = eq(phone.mean(axis=1), [("lp", 400, 0.707, 0, 2)])
        env = signal.savgol_filter(np.abs(signal.hilbert(pk)), 241, 2)
        beat_idx = (np.arange(0, len(x) / SR, 60 / bpm) * SR).astype(int)
        on = np.array([env[i:i + int(0.03 * SR)].max() for i in beat_idx if i + 2000 < len(env)])
        off = np.array([env[i + int(0.25 * 60 / bpm * SR): i + int(0.3 * 60 / bpm * SR)].mean() for i in beat_idx if i + 4000 < len(env)])
        res["phone_low_pulse_ratio_db"] = round(float(20 * np.log10(np.mean(on[:len(off)]) / np.mean(off))), 1)
    return res, x


def plot(path, x, out_png):
    fig, ax = plt.subplots(3, 1, figsize=(14, 10))
    m = x.mean(axis=1)
    t = np.arange(len(m)) / SR
    ax[0].plot(t, x[:, 0], lw=0.3)
    ax[0].plot(t, -x[:, 1], lw=0.3)
    ax[0].set_xlim(0, t[-1]); ax[0].set_title(os.path.basename(path) + " waveform (L up / R down)")
    f, tt, S = signal.spectrogram(m, SR, nperseg=4096, noverlap=3072)
    ax[1].pcolormesh(tt, f, 10 * np.log10(S + 1e-12), shading="auto", vmin=-120, vmax=-30, cmap="magma")
    ax[1].set_yscale("symlog", linthresh=200); ax[1].set_ylim(20, 16000); ax[1].set_title("spectrogram")
    f2, p = signal.welch(m, SR, nperseg=16384)
    ax[2].semilogx(f2[1:], 10 * np.log10(p[1:]));  ax[2].set_xlim(20, 20000); ax[2].grid(True, which="both", alpha=.3)
    ax[2].set_title("long-term spectrum")
    plt.tight_layout(); plt.savefig(out_png, dpi=70); plt.close()


if __name__ == "__main__":
    bpms = {"01": 132, "02": 134, "03": 130}
    allres = []
    for p in sys.argv[1:]:
        b = bpms.get(os.path.basename(p)[:2])
        r, x = analyse(p, b)
        allres.append(r)
        print(json.dumps(r, indent=1))
        os.makedirs("analysis", exist_ok=True)
        plot(p, x, os.path.join("analysis", os.path.basename(p).replace(".wav", ".png")))
    json.dump(allres, open("analysis/qc_report.json", "w"), indent=1)
