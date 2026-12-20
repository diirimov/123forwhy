"""QA for the three WHAT SOCIAL ANXIETY FEELS LIKE hook previews (writes ../qa_report.json, prints a table).
(The GUINEA WORM hook QA with the leads of this episode; the 'voices' check measures A's distant giggles, the
user's recording, against the music at each GIGGLE cue.)

Checks: format (48 kHz / 24-bit / stereo / full length), integrated + per-section loudness, true peak (4x
oversampled), sample clipping, mono fold-down loss, stereo correlation, low-end mono, click scan, the groove
metrics of the study (kick/bass interplay on the 16th grid), and a phone-speaker proxy (HP 300 Hz + LP 8 kHz
+ 2.5 kHz presence): loudness loss and whether the beat survives (16th profile in the phone band).
GUINEA WORM additions: the voices vs the music (from the stems: 300 Hz-5 kHz level of the `vox*` stems against
all other stems at each VOX cue), the lead pitch against the score (median cents error of every melody note,
measured on the lead's own stem), the level consistency of each lead stem (per-note peak spread, so a melody
never jumps when it crosses a sample zone) and the grit check (CLAUDE.md §9).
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
PH = os.path.join(os.environ.get("TMPDIR", "/tmp"), "_sa_phone.wav")
sys.path.insert(0, HERE)
from groove import measure            # noqa: E402
import grit_check                     # noqa: E402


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
    r["lufs_intro"] = round(meter.integrated_loudness(x[: int(t_title * sr)]), 2)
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
    sf.write(PH, ph, sr)
    sw = meta["swing_16th"] if meta.get("swing_8th", 0.5) == 0.5 else 0.5
    g = measure(path, meta["bpm"], t_title, 6, sw)
    gp = measure(PH, meta["bpm"], t_title, 6, sw)
    r["groove"] = {k: g[k] for k in ("off_gap", "bass_gap", "kick_bloom_ms", "sub16", "hi16", "bands", "side_mid",
                                    "side_mid_lo", "crest")}
    # in the phone band the beat must still read: 16th profile of 150-600 Hz (kick harmonics, bass, clap body)
    r["phone_mid16"] = gp["lowmid16"]
    c, nclk = clicks(x, sr)
    r["click_candidates"] = nclk
    r["click_times"] = c
    gr = grit_check.windows(x.mean(axis=1), sr)
    r["grit_median_db"], r["grit_worst_db"] = round(float(np.median(gr)), 1), round(float(gr.max()), 1)
    r["grit_worst_at_s"] = int(gr.argmax())
    has_stems = os.path.isdir(os.path.join(OUT, "stems", meta["file"][:-4])) or os.path.isfile(os.path.join(OUT, "stems", "premaster.flac"))
    r["voices"] = voice_vs_music(meta) if has_stems else []
    r["lead_pitch"] = lead_pitch(meta) if has_stems else {}
    return r


def _band(y, sr, lo=300, hi=5000):
    sos = signal.butter(4, [lo, hi], "band", fs=sr, output="sos")
    return signal.sosfiltfilt(sos, y.mean(axis=1) if y.ndim > 1 else y)


LEADS = {"A": [("violin", "violin"), ("cello", "cello"), ("viola", "viola")],
         "B": [("pluck", "pluck"), ("lead", "lead"), ("pluck_hi", "pluck_hi")],
         "C": [("whistle", "whistle"), ("clarinet", "clarinet"), ("glock", "glock")]}


def _stems(meta):
    d = os.path.join(OUT, "stems", meta["file"][:-4])
    if not os.path.isdir(d):              # the full song keeps its stems directly in stems/
        d = os.path.join(OUT, "stems")
    return {f[:-5]: sf.read(os.path.join(d, f), always_2d=True)[0] for f in os.listdir(d) if f.endswith(".flac")
            and f != "premaster.flac"}


def voice_vs_music(meta):
    """voice stems vs everything else, 300 Hz-5 kHz, from 30 ms before to 220 ms after each VOX cue."""
    st = _stems(meta)
    voice = sum(v for k, v in st.items() if k.startswith("vox") or k == "fx_voice")
    music = sum(v for k, v in st.items() if not (k.startswith("vox") or k == "fx_voice"))
    sr = 48000
    vb, mb = _band(voice, sr), _band(music, sr)
    out = []
    for c in meta["cues"]:
        if c["kind"] not in ("VOX", "GIGGLE"):
            continue
        a, b = int((c["t"] - 0.03) * sr), int((c["t"] + 0.22) * sr)
        v = 10 * np.log10(np.mean(vb[a:b] ** 2) + 1e-14)
        m = 10 * np.log10(np.mean(mb[a:b] ** 2) + 1e-14)
        out.append(dict(t=c["t"], label=c["label"], voice_over_music_db=round(v - m, 1)))
    return out


def lead_pitch(meta):
    """Every note of the lead layers, measured on its stem: the spectral peak within +-70 cents of the written
    pitch (25-110 ms after the onset, Hann, zero-padded), as cents off; and the per-note peak level spread."""
    st = _stems(meta)
    sr = 48000
    res = {}
    for layer, stem in LEADS[meta["file"][len("SOCIAL_ANXIETY_")]]:
        if layer not in meta["notes"] or stem not in st:
            continue
        y = st[stem].mean(axis=1)
        cents, lv = [], []
        spans = [(i["start"] - 0.06, i["end"]) for i in meta.get("interruptions", [])]
        for n in meta["notes"][layer]:
            if any(lo <= n["t"] < hi for lo, hi in spans):
                continue                      # silenced on purpose (B's dropout and gated stutter)
            a = int((n["t"] + 0.025) * sr)
            L = int(min(0.085, max(0.04, n["dur"] - 0.03)) * sr)
            seg = y[a:a + L]
            if len(seg) < L or int((n["t"] + 0.06) * sr) > len(y):
                continue
            spec = np.abs(np.fft.rfft(seg * np.hanning(L), 1 << 17))
            fr = np.fft.rfftfreq(1 << 17, 1 / sr)
            f0 = 440 * 2 ** ((n["midi"] - 69) / 12)
            w = (fr > f0 * 2 ** (-70 / 1200)) & (fr < f0 * 2 ** (70 / 1200))
            k = np.argmax(spec * w)
            cents.append(1200 * np.log2(fr[k] / f0))
            lv.append(20 * np.log10(np.max(np.abs(y[int(n["t"] * sr): int((n["t"] + 0.06) * sr)])) + 1e-9)
                      - 20 * np.log10(max(n["vel"], 1e-3)))
        if cents:
            c = np.array(cents)
            res[layer] = dict(notes=len(c), median_cents=round(float(np.median(c)), 1),
                              p90_abs_cents=round(float(np.percentile(np.abs(c), 90)), 1),
                              level_sd_db=round(float(np.std(lv)), 2))
    return res


if __name__ == "__main__":
    files = sorted(glob.glob(os.path.join(OUT, "SOCIAL_ANXIETY_*.wav")))
    rep = [analyse(f) for f in files]
    json.dump(rep, open(os.path.join(OUT, "qa_report.json"), "w"), indent=1)
    keys = ["lufs_integrated", "lufs_intro", "lufs_main", "lufs_short_term_max", "true_peak_dbtp",
            "clipped_samples", "mono_foldown_lu", "stereo_correlation", "phone_lufs_drop", "click_candidates", "grit_median_db", "grit_worst_db"]
    print(f"{'':28s}" + "".join(f"{r['file'][15:35]:>22s}" for r in rep))
    for k in keys:
        print(f"{k:28s}" + "".join(f"{str(r[k]):>22s}" for r in rep))
    for k in ("off_gap", "bass_gap", "kick_bloom_ms", "side_mid_lo", "crest"):
        print(f"{'groove.' + k:28s}" + "".join(f"{str(r['groove'][k]):>22s}" for r in rep))
    for r in rep:
        print(r["file"], "bands", r["groove"]["bands"])
        print(r["file"], "phone 150-600 Hz 16th profile", r["phone_mid16"])
        print("   lead pitch:", r["lead_pitch"])
        print("   voices over music (dB):", [(v["t"], v["voice_over_music_db"]) for v in r["voices"]])
