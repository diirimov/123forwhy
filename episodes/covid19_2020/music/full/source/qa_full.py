"""QA for the full LOCKDOWN GROOVE soundtrack (writes ../qa_report.json and prints a table).

Same checks as the hook QA (format, loudness, true peak, clipping, mono, stereo, phone proxy, clicks, groove
metrics of the Kuru/Tetanus/DP study) plus: per-section loudness and groove, the house grit check, and the
identity of the opening with the approved preview (residual after a gain match, bars 1-6).
usage: python3 qa_full.py [--stems DIR]
"""
import os
import sys
import json
import subprocess
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, ".."))
ROOT = os.path.normpath(os.path.join(HERE, "../../../../.."))
sys.path.insert(0, HERE)
from groove import measure            # noqa: E402

WAV = os.path.join(OUT, "COVID19_LOCKDOWN_GROOVE_FINAL.wav")
PREVIEW = os.path.join(OUT, "..", "hooks", "COVID19_HOOK_01_LOCKDOWN_GROOVE.wav")


def true_peak(x):
    return 20 * np.log10(np.max(np.abs(signal.resample_poly(x, 4, 1, axis=0))) + 1e-12)


def phone(x, sr):
    y = signal.sosfilt(signal.butter(4, 300, "high", fs=sr, output="sos"), x, axis=0)
    y = signal.sosfilt(signal.butter(4, 8000, "low", fs=sr, output="sos"), y, axis=0)
    b, a = signal.iirpeak(2500, 1.2, fs=sr)
    return y + 0.4 * signal.lfilter(b, a, y, axis=0)


def clicks(x, sr):
    h = signal.sosfilt(signal.butter(4, 9000, "high", fs=sr, output="sos"), x.mean(axis=1))
    env = np.sqrt(np.convolve(h ** 2, np.ones(480) / 480, "same")) + 1e-6
    idx = np.where(np.abs(h) / env > 9.0)[0]
    return [round(i / sr, 4) for i in idx[:: max(1, len(idx) // 10 or 1)]][:10], int(len(idx))


def main():
    x, sr = sf.read(WAV, always_2d=True)
    info = sf.info(WAV)
    meta = json.load(open(os.path.join(OUT, "COVID19_LOCKDOWN_GROOVE_SYNC.json")))
    meter = pyln.Meter(sr)
    r = dict(file=os.path.basename(WAV), sr=info.samplerate, subtype=info.subtype, channels=info.channels,
             seconds=round(len(x) / sr, 4))
    r["lufs_integrated"] = round(meter.integrated_loudness(x), 2)
    st = [meter.integrated_loudness(x[i: i + 3 * sr]) for i in range(0, len(x) - 3 * sr, sr // 2)]
    r["lufs_short_term_max"] = round(max(st), 2)
    r["lra_proxy_lu"] = round(float(np.percentile(st, 95) - np.percentile(st, 10)), 2)
    r["true_peak_dbtp"] = round(true_peak(x), 2)
    r["clipped_samples"] = int(np.sum(np.abs(x) >= 0.9999))
    mono = x.mean(axis=1, keepdims=True).repeat(2, axis=1)
    r["mono_foldown_lu"] = round(meter.integrated_loudness(mono) - r["lufs_integrated"], 2)
    r["stereo_correlation"] = round(float(np.corrcoef(x[:, 0], x[:, 1])[0, 1]), 3)
    ph = phone(x, sr)
    r["phone_lufs_drop"] = round(meter.integrated_loudness(ph) - r["lufs_integrated"], 2)
    tmp = "/tmp/_covid_phone.wav"
    sf.write(tmp, ph, sr)
    secs = meta["sections"]
    rows = []
    for k, s in enumerate(secs):
        t0 = s["t"]
        t1 = secs[k + 1]["t"] if k + 1 < len(secs) else meta["duration_s"]
        nb = int(round((t1 - t0) / meta["bar_s"]))
        row = dict(section=s["name"], bar=s["bar"], t0=t0, t1=round(t1, 3),
                   lufs=round(meter.integrated_loudness(x[int(t0 * sr): int(t1 * sr)]), 2))
        if nb >= 2:
            g = measure(WAV, meta["bpm"], t0, nb, meta["swing_16th"])
            gp = measure(tmp, meta["bpm"], t0, nb, meta["swing_16th"])
            row.update(off_gap=g["off_gap"], bass_gap=g["bass_gap"], kick_bloom_ms=g["kick_bloom_ms"],
                       crest=g["crest"], bands={k_: g["bands"][k_] for k_ in ("63", "125", "250", "1000", "2000",
                                                                          "4000", "8000")},
                       phone_mid16_min=min(gp["lowmid16"]))
        rows.append(row)
    r["sections"] = rows
    c, n = clicks(x, sr)
    r["click_candidates"], r["click_times"] = n, c
    # identity of the approved opening (bars 1-6) after a gain match
    a, _ = sf.read(PREVIEW, always_2d=True)
    n6 = int(meta["bars"][6]["t"] * sr) - int(0.05 * sr)
    p, q = a[:n6], x[:n6]
    gm = np.sum(p * q) / np.sum(q * q)
    res = p - gm * q
    r["opening_vs_preview"] = dict(bars="1-6", gain_db=round(20 * np.log10(gm), 2),
                                   residual_db=round(10 * np.log10(np.sum(res ** 2) / np.sum(p ** 2)), 1))
    grit = subprocess.run([sys.executable, os.path.join(ROOT, "engine/audio/grit_check.py"), WAV],
                          capture_output=True, text=True).stdout.strip().splitlines()
    r["grit"] = grit[-1] if grit else "n/a"
    json.dump(r, open(os.path.join(OUT, "qa_report.json"), "w"), indent=1)
    print(json.dumps({k: v for k, v in r.items() if k != "sections"}, indent=1))
    print(f"{'section':18s} {'bar':>3s} {'t0':>6s} {'LUFS':>6s} {'offgap':>6s} {'bassgp':>6s} {'bloom':>5s} "
          f"{'125':>5s} {'250':>5s} {'1k':>5s} {'2k':>5s} {'4k':>5s} {'ph_min':>6s}")
    for w in rows:
        b = w.get("bands", {})
        print(f"{w['section']:18s} {w['bar']:3d} {w['t0']:6.2f} {w['lufs']:6.2f} {w.get('off_gap', 0):6.1f} "
              f"{w.get('bass_gap', 0):6.1f} {w.get('kick_bloom_ms', 0):5.0f} {b.get('125', 0):5.1f} "
              f"{b.get('250', 0):5.1f} {b.get('1000', 0):5.1f} {b.get('2000', 0):5.1f} {b.get('4000', 0):5.1f} "
              f"{w.get('phone_mid16_min', 0):6.1f}")


if __name__ == "__main__":
    main()
