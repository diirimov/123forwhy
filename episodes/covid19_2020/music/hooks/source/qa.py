"""QA for the three hook previews (writes ../qa_report.json and prints a table).

Checks: format (48 kHz / 24-bit / stereo / 15.000 s), integrated + per-section loudness, true peak (4x
oversampled), sample clipping, mono fold-down loss, stereo correlation, low-end mono, click scan, the groove
metrics of the study (kick/bass interplay on the 16th grid), and a phone-speaker proxy (HP 300 Hz + LP 8 kHz
+ 2.5 kHz presence): loudness loss and whether the beat survives (16th profile in the phone band).
"""
import os
import sys
import glob
import json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, ".."))
sys.path.insert(0, HERE)
from groove import measure            # noqa: E402


def true_peak(x, sr):
    up = signal.resample_poly(x, 4, 1, axis=0)
    return 20 * np.log10(np.max(np.abs(up)) + 1e-12)


def phone(x, sr):
    sos = signal.butter(4, 300, "high", fs=sr, output="sos")
    y = signal.sosfilt(sos, x, axis=0)
    sos = signal.butter(4, 8000, "low", fs=sr, output="sos")
    y = signal.sosfilt(sos, y, axis=0)
    b, a = signal.iirpeak(2500, 1.2, fs=sr)
    return y + 0.4 * signal.lfilter(b, a, y, axis=0)


def clicks(x, sr):
    m = x.mean(axis=1)
    sos = signal.butter(4, 9000, "high", fs=sr, output="sos")
    h = signal.sosfilt(sos, m)
    env = np.sqrt(np.convolve(h ** 2, np.ones(480) / 480, "same")) + 1e-6
    ratio = np.abs(h) / env
    idx = np.where(ratio > 9.0)[0]
    return [round(i / sr, 4) for i in idx[:: max(1, len(idx) // 10 or 1)]][:10], int(len(idx))


def analyse(path):
    info = sf.info(path)
    x, sr = sf.read(path, always_2d=True)
    meta = json.load(open(os.path.join(OUT, "cues", os.path.basename(path)[:-4] + "_BEATS.json")))
    meter = pyln.Meter(sr)
    t_title, t_final = meta["title_accent_s"], meta["final_hit_s"]
    r = dict(file=os.path.basename(path), sr=info.samplerate, subtype=info.subtype, channels=info.channels,
             seconds=round(len(x) / sr, 4))
    r["lufs_integrated"] = round(meter.integrated_loudness(x), 2)
    r["lufs_narration_bed"] = round(meter.integrated_loudness(x[: int(t_title * sr)]), 2)
    r["lufs_main"] = round(meter.integrated_loudness(x[int(t_title * sr): int(t_final * sr)]), 2)
    st = [meter.integrated_loudness(x[i: i + int(3 * sr)]) for i in range(0, len(x) - int(3 * sr), int(0.5 * sr))]
    r["lufs_short_term_max"] = round(max(st), 2)
    r["true_peak_dbtp"] = round(true_peak(x, sr), 2)
    r["sample_peak_dbfs"] = round(20 * np.log10(np.max(np.abs(x))), 2)
    r["clipped_samples"] = int(np.sum(np.abs(x) >= 0.9999))
    mono = x.mean(axis=1, keepdims=True).repeat(2, axis=1)
    r["mono_foldown_lu"] = round(meter.integrated_loudness(mono) - r["lufs_integrated"], 2)
    r["stereo_correlation"] = round(float(np.corrcoef(x[:, 0], x[:, 1])[0, 1]), 3)
    ph = phone(x, sr)
    r["phone_lufs_drop"] = round(meter.integrated_loudness(ph) - r["lufs_integrated"], 2)
    sf.write("/tmp/_phone.wav", ph, sr)
    g = measure(path, meta["bpm"], t_title, 6, meta["swing_16th"])
    gp = measure("/tmp/_phone.wav", meta["bpm"], t_title, 6, meta["swing_16th"])
    r["groove"] = {k: g[k] for k in ("off_gap", "bass_gap", "kick_bloom_ms", "sub16", "hi16", "bands", "side_mid",
                                    "side_mid_lo", "crest")}
    # in the phone band the beat must still read: 16th profile of 150-600 Hz (kick harmonics, bass, clap body)
    r["phone_mid16"] = gp["lowmid16"]
    c, nclk = clicks(x, sr)
    r["click_candidates"] = nclk
    r["click_times"] = c
    return r


if __name__ == "__main__":
    files = sorted(glob.glob(os.path.join(OUT, "COVID19_HOOK_0*.wav")))
    rep = [analyse(f) for f in files]
    json.dump(rep, open(os.path.join(OUT, "qa_report.json"), "w"), indent=1)
    keys = ["lufs_integrated", "lufs_narration_bed", "lufs_main", "lufs_short_term_max", "true_peak_dbtp",
            "clipped_samples", "mono_foldown_lu", "stereo_correlation", "phone_lufs_drop", "click_candidates"]
    print(f"{'':28s}" + "".join(f"{r['file'][13:30]:>22s}" for r in rep))
    for k in keys:
        print(f"{k:28s}" + "".join(f"{str(r[k]):>22s}" for r in rep))
    for k in ("off_gap", "bass_gap", "kick_bloom_ms", "side_mid_lo", "crest"):
        print(f"{'groove.' + k:28s}" + "".join(f"{str(r['groove'][k]):>22s}" for r in rep))
    for r in rep:
        print(r["file"], "bands", r["groove"]["bands"])
        print(r["file"], "phone 150-600 Hz 16th profile", r["phone_mid16"])
