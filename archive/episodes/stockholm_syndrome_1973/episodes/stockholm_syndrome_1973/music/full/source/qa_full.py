"""QA for the full CRIMINAL DISCO soundtrack (writes ../qa_full_report.json and prints a table).

Checks: format, integrated / per-section / short-term loudness, LRA, true peak (4x), clipping, mono fold-down,
correlation, phone-speaker proxy, click scan, the loop seam (continuity of level and waveform across 60 -> 0 s), the
groove metrics of the hook study per section (off_gap, bass_gap, bands, crest), and identity with the approved
preview: bars 1-8 of the full track against STOCKHOLM_01_CRIMINAL_DISCO.wav (gain-matched residual and envelope
correlation).
"""
import os
import sys
import json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, ".."))
sys.path.insert(0, HERE)
from groove import measure            # noqa: E402
from qa import true_peak, phone, clicks  # noqa: E402

WAV = os.path.join(OUT, "STOCKHOLM_CRIMINAL_DISCO_FINAL.wav")
HOOK = os.path.normpath(os.path.join(OUT, "..", "hooks", "STOCKHOLM_01_CRIMINAL_DISCO.wav"))


def lra(x, sr, meter):
    st = []
    for i in range(0, len(x) - 3 * sr, sr // 10):
        v = meter.integrated_loudness(x[i:i + 3 * sr])
        if v > -70:
            st.append(v)
    st = np.array(st)
    g = st[st > meter.integrated_loudness(x) - 20]
    return float(np.percentile(g, 95) - np.percentile(g, 10)), st


def env(x, sr, hop=0.01):
    h = int(hop * sr)
    m = x.mean(axis=1)
    return np.array([np.sqrt(np.mean(m[i:i + h] ** 2)) for i in range(0, len(m) - h, h)])


def main():
    x, sr = sf.read(WAV, always_2d=True)
    info = sf.info(WAV)
    meta = json.load(open(os.path.join(OUT, "STOCKHOLM_CRIMINAL_DISCO_SYNC.json")))
    meter = pyln.Meter(sr)
    r = dict(file=os.path.basename(WAV), sr=info.samplerate, subtype=info.subtype, channels=info.channels,
             seconds=round(len(x) / sr, 4), frames60=round(len(x) / sr * 60, 3))
    r["lufs_integrated"] = round(meter.integrated_loudness(x), 2)
    L, st = lra(x, sr, meter)
    r["lra_lu"] = round(L, 2)
    r["lufs_short_term_max"] = round(float(st.max()), 2)
    r["true_peak_dbtp"] = round(true_peak(x, sr), 2)
    r["sample_peak_dbfs"] = round(20 * np.log10(np.max(np.abs(x))), 2)
    r["clipped_samples"] = int(np.sum(np.abs(x) >= 0.9999))
    mono = x.mean(axis=1, keepdims=True).repeat(2, axis=1)
    r["mono_foldown_lu"] = round(meter.integrated_loudness(mono) - r["lufs_integrated"], 2)
    r["stereo_correlation"] = round(float(np.corrcoef(x[:, 0], x[:, 1])[0, 1]), 3)
    ph = phone(x, sr)
    r["phone_lufs_drop"] = round(meter.integrated_loudness(ph) - r["lufs_integrated"], 2)
    c, n = clicks(x, sr)
    r["click_candidates"], r["click_times"] = n, c
    # sections
    secs = meta["sections"]
    out = []
    for k, s in enumerate(secs):
        t0 = s["t"]
        t1 = secs[k + 1]["t"] if k + 1 < len(secs) else meta["duration_s"]
        seg = x[int(t0 * sr): int(t1 * sr)]
        lv = meter.integrated_loudness(seg) if len(seg) > 0.5 * sr else float("nan")
        out.append(dict(name=s["name"], t0=t0, t1=round(t1, 3), lufs=round(lv, 2)))
    r["sections"] = out
    # groove per window (4 bars from a downbeat)
    tmp = "/tmp/_qa_full.wav"
    sf.write(tmp, x, sr, subtype="FLOAT")
    g = {}
    for name, bar0, nb in (("opening b3-6", 2, 4), ("trapped b9-12", 8, 3), ("night b13-16", 12, 3),
                           ("trust b17-20", 16, 4), ("twist b21-24", 20, 4), ("climax b26-29", 25, 4),
                           ("ending b30-31", 29, 1)):
        m = measure(tmp, meta["bpm"], bar0 * meta["bar_s"], nb, meta["swing_16th"])
        g[name] = {k: m[k] for k in ("off_gap", "bass_gap", "crest", "bands")}
    r["groove"] = g
    # loop seam: level just before vs just after, and the waveform step at the seam
    a = x[-int(0.05 * sr):]
    b = x[: int(0.05 * sr)]
    r["seam"] = dict(rms_end_db=round(20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-12), 1),
                     rms_start_db=round(20 * np.log10(np.sqrt(np.mean(b ** 2)) + 1e-12), 1),
                     step=round(float(np.max(np.abs(x[0] - x[-1]))), 5))
    ring = np.concatenate([x[-int(0.5 * sr):], x[: int(0.5 * sr)]])
    _, nring = clicks(ring, sr)
    r["seam"]["click_candidates_across_seam"] = nring
    # identity with the approved preview (bars 1-8, before the preview's own final hit)
    h, hsr = sf.read(HOOK, always_2d=True)
    n8 = int(meta["bar_s"] * 8 * sr) - int(0.05 * sr)
    i0 = int(0.02 * sr)
    xa, ha = x[i0:n8], h[i0:n8]
    gain = float(np.sum(xa * ha) / np.sum(ha * ha))
    res = xa - gain * ha
    r["vs_preview"] = dict(gain_db=round(20 * np.log10(gain), 2),
                           residual_db=round(10 * np.log10(np.sum(res ** 2) / np.sum(xa ** 2)), 1),
                           envelope_corr=round(float(np.corrcoef(env(xa, sr), env(ha, sr))[0, 1]), 4),
                           lufs_full=round(meter.integrated_loudness(xa), 2),
                           lufs_preview=round(meter.integrated_loudness(ha), 2))
    json.dump(r, open(os.path.join(OUT, "qa_full_report.json"), "w"), indent=1)
    for k in ("seconds", "frames60", "lufs_integrated", "lra_lu", "lufs_short_term_max", "true_peak_dbtp",
              "sample_peak_dbfs", "clipped_samples", "mono_foldown_lu", "stereo_correlation", "phone_lufs_drop",
              "click_candidates", "click_times", "seam", "vs_preview"):
        print(f"{k:24s} {r[k]}")
    for s in out:
        print(f"  {s['name']:22s} {s['t0']:7.3f}-{s['t1']:7.3f}  {s['lufs']:7.2f} LUFS")
    for k, v in g.items():
        print(f"  {k:16s} off_gap {v['off_gap']:6.2f}  bass_gap {v['bass_gap']:6.2f}  crest {v['crest']:5.1f}  "
              f"bands {v['bands']}")


if __name__ == "__main__":
    main()
