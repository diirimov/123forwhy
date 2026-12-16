"""QA for PTSD_V3_FINAL.wav.  python3 qa_full.py TRACKS_DIR   (TRACKS_DIR from render_full.py --tracks)
Writes ../QA_REPORT.json."""
import os, sys, json, subprocess
import numpy as np, soundfile as sf, pyloudnorm as pyln, librosa
from scipy import signal
sys.path.insert(0, "/home/user/123forwhy/engine/audio")
import grit_check as G
import analyse as A
import full as F

HERE = os.path.dirname(os.path.abspath(__file__))
W = os.path.join(HERE, "..", "PTSD_V3_FINAL.wav")
TD = sys.argv[1]
x, sr = sf.read(W)
C = F.C
meter = pyln.Meter(sr)
R = {}
R["format"] = dict(sr=sr, channels=x.shape[1], subtype=sf.info(W).subtype, duration=round(len(x) / sr, 4),
                   nan=bool(np.isnan(x).any()))
R["lufs_integrated"] = round(meter.integrated_loudness(x), 2)
up = signal.resample_poly(x, 4, 1, axis=0)
R["true_peak_dbtp"] = round(float(20 * np.log10(np.abs(up).max())), 2)
ff = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", W, "-af", "ebur128=peak=true", "-f", "null", "-"],
                    capture_output=True, text=True).stderr
summ = ff[ff.rfind("Summary"):]
R["ffmpeg_ebur128"] = " | ".join(l.strip() for l in summ.splitlines() if any(k in l for k in ("I:", "LRA:", "Peak:")))
# per-section loudness and 3 s short-term
R["sections_lufs"] = {}
for n, b0, b1, _ in F.SECTIONS:
    seg = x[int(C.t(b0, 0) * sr):int(min(C.t(b1 + 1, 0), F.DURATION) * sr)]
    R["sections_lufs"][n] = round(meter.integrated_loudness(seg), 2) if len(seg) > 0.45 * sr else None
st = []
for t in np.arange(0, F.DURATION - 3, 1.0):
    st.append(round(meter.integrated_loudness(x[int(t * sr):int((t + 3) * sr)]), 1))
R["short_term_3s_per_second"] = st
# grit
r = G.windows(x.mean(1), sr)
R["grit"] = dict(median_db=round(float(np.median(r)), 1), worst_db=round(float(r.max()), 1), worst_s=int(r.argmax()))
# clicks (HF 2nd difference vs local level), mix
m = x.mean(1)
h = signal.sosfilt(signal.butter(4, 6000, btype="high", fs=sr, output="sos"), m)
spk = np.abs(np.diff(h, 2))
loc = np.convolve(spk, np.ones(2400) / 2400, mode="same")
R["clicks_s"] = np.unique((np.where(spk > 25 * (loc + 1e-5))[0] / sr).round(2)).tolist()
# mono below 120 Hz
lo = signal.sosfilt(signal.butter(4, 120, fs=sr, output="sos"), x, axis=0)
side = (lo[:, 0] - lo[:, 1]) / 2
mid = (lo[:, 0] + lo[:, 1]) / 2
R["low_end_side_to_mid_db"] = round(float(10 * np.log10(np.mean(side ** 2) / np.mean(mid ** 2) + 1e-20)), 1)
# loop seam
R["loop_seam"] = dict(last_sample=[round(float(v), 6) for v in x[-1]], first_sample=[round(float(v), 6) for v in x[0]],
                      last_10ms_peak_dbfs=round(float(20 * np.log10(np.abs(x[-480:]).max() + 1e-12)), 1),
                      first_10ms_peak_dbfs=round(float(20 * np.log10(np.abs(x[:480]).max() + 1e-12)), 1))
# lead pitch vs score
E = F.build()
pit = {}
for trk, keys, fmin in (("lead", ["lead"], 250), ("leadw", ["leadw"], 250), ("vln", ["vln"], 250),
                        ("cm", ["cm"], 150), ("ans", ["ans"], 300)):
    y = sf.read(os.path.join(TD, trk + ".wav"))[0].mean(1).astype(np.float32)
    f0, _, _ = librosa.pyin(y, fmin=fmin, fmax=1800, sr=sr, frame_length=4096, hop_length=480)
    t = np.arange(len(f0)) * 0.01
    errs = []
    for k in keys:
        for e in E[k]:
            if e.get("dur", 0) < 0.2:
                continue
            msk = (t > e["t"] + 0.07) & (t < e["t"] + min(e["dur"], 0.5) - 0.03)
            v = librosa.hz_to_midi(f0[msk])
            v = v[~np.isnan(v)]
            if len(v) > 3:
                errs.append(((100 * (np.median(v) - e["midi"])) + 600) % 1200 - 600)
    errs = np.array(errs)
    pit[trk] = dict(notes=len(errs), median_cents=round(float(np.median(errs)), 1),
                    p90_abs_cents=round(float(np.percentile(np.abs(errs), 90)), 1))
R["pitch_vs_score"] = pit
# onset verification (kick, tapan) on the isolated tracks AND kick on the final mix (<150 Hz onsets)
ver = {}
for trk, key in (("kick", "kick"), ("tapan", "tapan")):
    y = sf.read(os.path.join(TD, trk + ".wav"))[0].mean(1).astype(np.float32)
    on = librosa.onset.onset_detect(y=y, sr=sr, units="time", hop_length=128, backtrack=True, delta=0.05)
    ev = np.array(sorted(set(round(e["t"], 4) for e in E[key])))
    d = np.array([np.min(np.abs(on - t)) for t in ev])
    ver[trk] = dict(events=len(ev), matched_30ms=int((d <= 0.03).sum()), rate=round(float((d <= 0.03).mean()), 3),
                    median_abs_ms=round(float(np.median(d) * 1000), 1))
lowmix = signal.sosfilt(signal.butter(4, 150, fs=sr, output="sos"), m).astype(np.float32)
on = librosa.onset.onset_detect(y=lowmix, sr=sr, units="time", hop_length=128, backtrack=True, delta=0.05)
ev = np.array(sorted(set(round(e["t"], 4) for e in E["kick"])))
d = np.array([np.min(np.abs(on - t)) for t in ev])
ver["kick_in_final_mix"] = dict(events=len(ev), matched_30ms=int((d <= 0.03).sum()), rate=round(float((d <= 0.03).mean()), 3),
                                median_abs_ms=round(float(np.median(d) * 1000), 1))
R["onset_verification"] = ver
# groove fingerprint of the drop and the warm section
for name, b0, nb in (("drop", 12, 8), ("opening", 0, 4), ("warm", 29, 4)):
    a = A.analyse(name, W, F.BPM, C.t(b0, 0), nb, F.SWING)
    q = a["profile16_db"]["sub"]
    R["groove_" + name] = dict(kick_bloom_ms=a["kick_bloom_ms_to_-12dB"],
                               bounce_db=round(np.mean([q[i] for i in (2, 6, 10, 14)]) - np.mean([q[i] for i in (0, 4, 8, 12)]), 1),
                               bass_octave_jumps_per_bar=a["bass_octave_jumps_per_bar"],
                               octaves_2k_4k_8k=[a["octaves_db"][k] for k in (2000, 4000, 8000)],
                               side_to_mid_db=a["side_to_mid_db"])
# stems sum check
S = sum(sf.read(p)[0] for p in [os.path.join(HERE, "..", "stems", f) for f in sorted(os.listdir(os.path.join(HERE, "..", "stems")))])
ref = np.load(os.path.join(TD, "premaster_sum.npy"))
R["stems_sum_vs_premaster_db"] = round(float(20 * np.log10(np.sqrt(np.mean((S - ref) ** 2)) / np.sqrt(np.mean(ref ** 2)))), 1)
json.dump(R, open(os.path.join(HERE, "..", "QA_REPORT.json"), "w"), indent=1)
print(json.dumps({k: v for k, v in R.items() if k != "short_term_3s_per_second"}, indent=1))
print("short-term", st)
