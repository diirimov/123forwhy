"""QA for the three MAD HATTERS hook previews (writes ../qa_report.json and prints a table).
Adapted from the Social Anxiety V2 sa2_qa.py: the Mad Hatters file names and lead layers, the reference groove
targets measured on TETANUS / KURU V2 / VAMPIRE V2, and the melodic distance against TETANUS, KURU V2, the
DANCING PLAGUE hook and between the three previews (nothing may be recycled).

Checks: format, integrated loudness, first 2 s, per-section loudness, short-term max, true peak (4x), clipping,
first audible sample, mono fold-down, stereo correlation, phone-speaker proxy, click scan, grit (CLAUDE.md 9),
the house groove meter (with 8th swing), and on the stems: pitch of every lead note against the score.
  python3 mh_qa.py
"""
import os, sys, glob, json
import numpy as np, soundfile as sf, pyloudnorm as pyln

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, ".."))
sys.path.insert(0, HERE)
from groove import measure            # noqa: E402
import grit_check                     # noqa: E402
from qa import true_peak, phone, clicks  # noqa: E402
import sa2_qa                          # noqa: E402

PH = os.path.join(os.environ.get("TMPDIR", "/tmp"), "_mh_phone.wav")
sa2_qa.LEADS = {"V1": [("lead", "clarinet"), ("pizz", "pizz"), ("bass", "bass")],
                "V2": [("lead", "musicbox"), ("answer", "accordion"), ("bass", "bass")],
                "V3": [("lead", "motif"), ("violin_run", "run"), ("bass", "bass")]}
sa2_qa.OUT = OUT
HOOK_LAYER = {"V1": "lead", "V2": "lead", "V3": "lead"}
# reference groove (groove.py, 8 bars after the intro) - the danceability targets
REF = {"TETANUS": dict(off_gap=-2.9, bass_8off=-4.5, bloom=107),
       "KURU_V2": dict(off_gap=-1.8, bass_8off=-4.0, bloom=96),
       "VAMP_V2": dict(off_gap=-5.0, bass_8off=-4.7, bloom=119)}


def analyse(path):
    x, sr = sf.read(path, always_2d=True)
    info = sf.info(path)
    name = os.path.basename(path)[:-4]
    ver = name.split("_")[2]
    meta = json.load(open(os.path.join(OUT, "cues", name + "_BEATS.json")))
    meter = pyln.Meter(sr)
    r = dict(file=name, ver=ver, sr=info.samplerate, subtype=info.subtype, channels=info.channels,
             seconds=round(len(x) / sr, 4))
    r["lufs_integrated"] = round(meter.integrated_loudness(x), 2)
    r["lufs_first_2s"] = round(meter.integrated_loudness(x[: 2 * sr]), 2)
    secs = meta["sections"]
    r["lufs_sections"] = {}
    for k, s in enumerate(secs):
        a = int(s["t"] * sr)
        b = int(secs[k + 1]["t"] * sr) if k + 1 < len(secs) else len(x)
        if b - a > sr // 2:
            r["lufs_sections"][s["name"]] = round(meter.integrated_loudness(x[a:b]), 2)
    st = [meter.integrated_loudness(x[i:i + 3 * sr]) for i in range(0, len(x) - 3 * sr, sr // 2)]
    r["lufs_short_term_max"] = round(max(st), 2)
    r["true_peak_dbtp"] = round(true_peak(x, sr), 2)
    r["clipped_samples"] = int(np.sum(np.abs(x) >= 0.9999))
    r["first_audible_ms"] = round(float(np.argmax(np.max(np.abs(x), axis=1) > 10 ** (-40 / 20))) / sr * 1000, 2)
    r["peak_first_50ms_dbfs"] = round(20 * np.log10(np.max(np.abs(x[: int(0.05 * sr)])) + 1e-9), 1)
    mono = x.mean(axis=1, keepdims=True).repeat(2, axis=1)
    r["mono_foldown_lu"] = round(meter.integrated_loudness(mono) - r["lufs_integrated"], 2)
    r["stereo_corr"] = round(float(np.corrcoef(x[:, 0], x[:, 1])[0, 1]), 3)
    ph = phone(x, sr)
    r["phone_lufs_drop"] = round(meter.integrated_loudness(ph) - r["lufs_integrated"], 2)
    sf.write(PH, ph, sr)
    c, n = clicks(x, sr)
    r["click_candidates"], r["click_times"] = n, c
    gr = grit_check.windows(x.mean(axis=1), sr)
    r["grit_median_db"], r["grit_worst_db"] = round(float(np.median(gr)), 1), round(float(gr.max()), 1)
    sw, sw8 = meta["swing_16th"], meta.get("swing_8th", 0.5)
    g = measure(path, meta["bpm"], 0.0, 8, sw, sw8)
    gp = measure(PH, meta["bpm"], 0.0, 8, sw, sw8)
    r["groove"] = {k: g[k] for k in ("lufs", "off_gap", "bass_gap", "bass_8off", "kick_bloom_ms", "bands",
                                    "side_mid", "side_mid_lo", "crest", "hi16")}
    r["phone_mid16"] = gp["lowmid16"]
    stems = sa2_qa._stems(name)
    if stems:
        r["lead_pitch"] = sa2_qa.lead_pitch(meta, stems, ver)
        if "kick" in stems:
            r["kick_stem_bloom_ms"] = sa2_qa.measure_stem_bloom(stems["kick"], meta)
    return r, meta


if __name__ == "__main__":
    files = sorted(glob.glob(os.path.join(OUT, "MAD_HATTERS_V*.wav")))
    rep, figs = [], {}
    for f in files:
        r, m = analyse(f)
        rep.append(r)
        figs[r["ver"]] = sa2_qa.hook_figure(m, HOOK_LAYER[r["ver"]])
    others = {"TETANUS": sa2_qa.TETANUS, "TETANUS_ANS": sa2_qa.TETANUS_ANS, "KURU_V2": sa2_qa.KURU,
              "DANCING_PLAGUE": sa2_qa.DP}
    dist = {}
    vs = sorted(figs)
    for i, a in enumerate(vs):
        for b in vs[i + 1:]:
            dist[f"{a}-{b}"] = sa2_qa.distance(figs[a], figs[b])
        for o, fo in others.items():
            dist[f"{a}-{o}"] = sa2_qa.distance(figs[a], fo)
    json.dump(dict(files=rep, reference_groove=REF, hook_figures=figs, melodic_distance=dist),
              open(os.path.join(OUT, "qa_report.json"), "w"), indent=1)
    keys = ["seconds", "subtype", "lufs_integrated", "lufs_first_2s", "lufs_short_term_max", "true_peak_dbtp",
            "clipped_samples", "first_audible_ms", "peak_first_50ms_dbfs", "mono_foldown_lu", "stereo_corr",
            "phone_lufs_drop", "click_candidates", "grit_median_db", "grit_worst_db", "kick_stem_bloom_ms"]
    print(f"{'':24s}" + "".join(f"{r['ver']:>14s}" for r in rep))
    for k in keys:
        print(f"{k:24s}" + "".join(f"{str(r.get(k)):>14s}" for r in rep))
    for k in ("off_gap", "bass_gap", "bass_8off", "kick_bloom_ms", "side_mid", "crest"):
        print(f"{'groove.' + k:24s}" + "".join(f"{str(r['groove'][k]):>14s}" for r in rep))
    print("reference:", REF)
    for r in rep:
        print(r["file"])
        print("   sections:", r["lufs_sections"])
        print("   bands:", r["groove"]["bands"])
        print("   hi16:", r["groove"]["hi16"])
        print("   phone_mid16:", r["phone_mid16"])
        print("   lead pitch:", r.get("lead_pitch"))
        print("   clicks at:", r["click_times"])
    print("hook figures:", figs)
    print("melodic distance:", json.dumps(dist))
