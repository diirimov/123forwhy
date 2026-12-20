"""QA for the three KONZO V2 hook previews (writes ../qa_report.json and prints a table). Adapted from the phase 1
kz_qa.py: V2 file names, V2 lead layers, and the melodic distance is also measured against the KURU V2 hook and
the three rejected phase 1 hooks (nothing may be recycled).

Checks: format (48 kHz / 24-bit / stereo / ~20 s), integrated loudness, the loudness of the first 2 s (the hook
must hit at full strength from sample 0) and of each section, short-term max, true peak (4x oversampled),
clipping, the time of the first audible sample, mono fold-down, stereo correlation, low-end mono, the
phone-speaker proxy, the click scan, the grit check (CLAUDE.md section 9), the groove meter on the hook and on the
drop, and on the stems: the pitch of every lead note against the score (median cents) and the per-note level
spread of each melodic layer (a melody must never jump when it crosses a sample zone).
Then the melodic distance between the three main hooks (interval and rhythm n-grams), so no two versions share
a figure.
"""
import os
import sys
import glob
import json
import numpy as np
import soundfile as sf
import pyloudnorm as pyln

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, ".."))
sys.path.insert(0, HERE)
from groove import measure            # noqa: E402
import grit_check                     # noqa: E402
from qa import true_peak, phone, clicks  # noqa: E402

PH = os.path.join(os.environ.get("TMPDIR", "/tmp"), "_kz_phone.wav")
# melodic layers measured on their own stems: (layer in BEATS notes, stem file)
LEADS = {"A": [("marimba", "marimba"), ("balafon", "balafon"), ("kalimba", "kalimba"), ("bass", "bass")],
         "B": [("balafon", "balafon"), ("flute", "flute"), ("nyunga", "nyunga"), ("bass", "bass")],
         "C": [("gtr_lead", "gtr_lead"), ("bal", "bal"), ("mar", "mar"), ("bass", "bass")]}
HOOK_LAYER = {"A": "marimba", "B": "balafon", "C": "gtr_lead"}
DROP = {"A": "everybody", "B": "harvest", "C": "the_street"}
# KURU V2's hook (score_v2.py): D5 . D5 Bb5 . . A5 . G5 A5 F5 (rhythm 2-1-3-2-1-1-4), as (interval, ioi16) pairs
KURU = [(0, 2), (8, 1), (-1, 3), (-2, 2), (2, 1), (-4, 1)]
P1 = os.path.normpath(os.path.join(HERE, "..", "..", "hooks", "cues"))
P1_LAYER = {"KONZO_A_THE_BOUNCE": "organ", "KONZO_B_DANCE_ADDICTION": "lead", "KONZO_C_THE_UNEXPECTED_HIT": "tpt"}


def _stems(name):
    d = os.path.join(OUT, "stems", name)
    if not os.path.isdir(d):
        return {}
    return {f[:-5]: sf.read(os.path.join(d, f), always_2d=True)[0] for f in os.listdir(d) if f.endswith(".flac")}


def lead_pitch(meta, st, ver):
    sr = 48000
    res = {}
    for layer, stem in LEADS[ver]:
        if layer not in meta["notes"] or stem not in st:
            continue
        y = st[stem].mean(axis=1)
        notes = meta["notes"][layer]
        cents, lv = [], []
        for i, n in enumerate(notes):
            # skip notes that overlap another note of the same layer that starts within 60 ms (chords / doubles)
            if any(j != i and abs(m["t"] - n["t"]) < 0.06 and m["midi"] != n["midi"] for j, m in enumerate(notes)):
                busy = True
            else:
                busy = False
            # skip the attack's pitch scoop; low notes need a longer window for the frequency resolution
            a = int((n["t"] + (0.05 if n["midi"] < 60 else 0.03)) * sr)
            L = int(min(0.16 if n["midi"] < 60 else 0.09, max(0.045, n["dur"] - 0.04)) * sr)
            seg = y[a:a + L]
            if len(seg) < L:
                continue
            spec = np.abs(np.fft.rfft(seg * np.hanning(L), 1 << 17))
            fr = np.fft.rfftfreq(1 << 17, 1 / sr)
            f0 = 440 * 2 ** ((n["midi"] - 69) / 12)
            w = (fr > f0 * 2 ** (-70 / 1200)) & (fr < f0 * 2 ** (70 / 1200))
            k = np.argmax(spec * w)
            if not busy or n["midi"] == max(m["midi"] for m in notes if abs(m["t"] - n["t"]) < 0.06):
                cents.append(1200 * np.log2(fr[k] / f0))      # in a chord only the top voice is measured
            pk = np.max(np.abs(y[int(n["t"] * sr): int((n["t"] + 0.07) * sr)]))
            if not busy:
                lv.append(20 * np.log10(pk + 1e-9) - 20 * np.log10(max(n["vel"], 1e-3)))
        if cents:
            c = np.array(cents)
            res[layer] = dict(notes=len(c), median_cents=round(float(np.median(c)), 1),
                              p90_abs_cents=round(float(np.percentile(np.abs(c), 90)), 1),
                              level_sd_db=round(float(np.std(lv)), 2))
    return res


def analyse(path):
    info = sf.info(path)
    x, sr = sf.read(path, always_2d=True)
    name = os.path.basename(path)[:-4]
    ver = name.split("_")[2]
    meta = json.load(open(os.path.join(OUT, "cues", name + "_BEATS.json")))
    meter = pyln.Meter(sr)
    r = dict(file=os.path.basename(path), sr=info.samplerate, subtype=info.subtype, channels=info.channels,
             seconds=round(len(x) / sr, 4))
    r["lufs_integrated"] = round(meter.integrated_loudness(x), 2)
    r["lufs_first_2s"] = round(meter.integrated_loudness(x[: 2 * sr]), 2)
    secs = meta["sections"]
    r["lufs_sections"] = {}
    for k, s in enumerate(secs):
        a = int(s["t"] * sr)
        b = int(secs[k + 1]["t"] * sr) if k + 1 < len(secs) else len(x)
        if b - a > int(0.5 * sr):
            r["lufs_sections"][s["name"]] = round(meter.integrated_loudness(x[a:b]), 2)
    st_ = [meter.integrated_loudness(x[i: i + 3 * sr]) for i in range(0, len(x) - 3 * sr, sr // 2)]
    r["lufs_short_term_max"] = round(max(st_), 2)
    r["true_peak_dbtp"] = round(true_peak(x, sr), 2)
    r["clipped_samples"] = int(np.sum(np.abs(x) >= 0.9999))
    r["first_audible_ms"] = round(float(np.argmax(np.max(np.abs(x), axis=1) > 10 ** (-40 / 20))) / sr * 1000, 2)
    r["peak_in_first_50ms_dbfs"] = round(20 * np.log10(np.max(np.abs(x[: int(0.05 * sr)])) + 1e-9), 1)
    mono = x.mean(axis=1, keepdims=True).repeat(2, axis=1)
    r["mono_foldown_lu"] = round(meter.integrated_loudness(mono) - r["lufs_integrated"], 2)
    r["stereo_correlation"] = round(float(np.corrcoef(x[:, 0], x[:, 1])[0, 1]), 3)
    ph = phone(x, sr)
    r["phone_lufs_drop"] = round(meter.integrated_loudness(ph) - r["lufs_integrated"], 2)
    sf.write(PH, ph, sr)
    c, nclk = clicks(x, sr)
    r["click_candidates"] = nclk
    r["click_times"] = c
    gr = grit_check.windows(x.mean(axis=1), sr)
    r["grit_median_db"], r["grit_worst_db"] = round(float(np.median(gr)), 1), round(float(gr.max()), 1)
    r["grit_worst_at_s"] = int(gr.argmax())
    bpm, sw = meta["bpm"], meta["swing_16th"]
    drop = [s for s in secs if s["name"] == DROP[ver]][0]
    nb_drop = int(round((meta["final_hit_s"] - drop["t"]) / meta["bar_s"]))
    g1 = measure(path, bpm, 0.0, 8, sw)
    g2 = measure(path, bpm, drop["t"], nb_drop, sw)
    gp = measure(PH, bpm, 0.0, 8, sw)
    keys = ("lufs", "off_gap", "bass_gap", "bass_8off", "kick_bloom_ms", "bands", "side_mid", "side_mid_lo",
            "crest", "sub16", "hi16")
    r["groove_bars_1_8"] = {k: g1[k] for k in keys}
    r["groove_drop"] = {k: g2[k] for k in keys}
    r["phone_mid16"] = gp["lowmid16"]
    st = _stems(name)
    if st:
        r["lead_pitch"] = lead_pitch(meta, st, ver)
        if "kick" in st:
            r["kick_stem_bloom_ms"] = measure_stem_bloom(st["kick"], meta)
    return r


def measure_stem_bloom(y, meta):
    from scipy.signal import butter, sosfiltfilt
    sr = 48000
    m = y.mean(axis=1)
    kb = sosfiltfilt(butter(4, [30, 90], "band", fs=sr, output="sos"), m)
    env = np.convolve(np.abs(kb), np.ones(int(0.004 * sr)) / int(0.004 * sr), "same")
    out = []
    for t in meta["kicks"][:-1]:
        a = int(t * sr)
        seg = env[a:a + int(0.4 * sr)]
        pk = np.argmax(seg[: int(0.08 * sr)])
        below = np.where(seg[pk:] < seg[pk] * 10 ** (-12 / 20))[0]
        if len(below):
            out.append(below[0] / sr * 1000)
    return round(float(np.median(out)), 0)


def hook_figure(meta, layer, bars=2):
    """(interval, ioi-in-16ths) sequence of the top line of the first `bars` bars of the hook layer."""
    s16 = meta["beat_s"] / 4
    end = meta["bar_s"] * bars
    ns = [n for n in meta["notes"][layer] if n["t"] < end - 1e-6]
    top = {}
    for n in ns:                                   # top note per onset (chords -> melody)
        k = round(n["t"] / s16)
        top[k] = max(top.get(k, 0), n["midi"])
    ks = sorted(top)
    return [(top[ks[i + 1]] - top[ks[i]], ks[i + 1] - ks[i]) for i in range(len(ks) - 1)]


def distance(fa, fb, n=3):
    """share of interval-rhythm trigrams of the shorter figure that also occur in the other (0 = nothing shared)."""
    def grams(f):
        return {tuple(f[i:i + n]) for i in range(len(f) - n + 1)}
    def igrams(f):
        return {tuple(iv for iv, _ in f[i:i + n]) for i in range(len(f) - n + 1)}
    ga, gb = grams(fa), grams(fb)
    ia, ib = igrams(fa), igrams(fb)
    return dict(shared_interval_rhythm_trigrams=round(len(ga & gb) / max(1, min(len(ga), len(gb))), 2),
                shared_interval_trigrams=round(len(ia & ib) / max(1, min(len(ia), len(ib))), 2))


if __name__ == "__main__":
    files = sorted(glob.glob(os.path.join(OUT, "KONZO_V2_*.wav")))
    rep = [analyse(f) for f in files]
    metas = {os.path.basename(f).split("_")[2]: json.load(open(os.path.join(OUT, "cues",
                                                                         os.path.basename(f)[:-4] + "_BEATS.json")))
             for f in files}
    figs = {v: hook_figure(m, HOOK_LAYER[v]) for v, m in metas.items()}
    if "B" in metas:
        figs["B_flute"] = hook_figure(metas["B"], "flute")
    others = {"KURU_V2": KURU}
    for nm, layer in P1_LAYER.items():
        p = os.path.join(P1, nm + "_BEATS.json")
        if os.path.exists(p):
            others[nm] = hook_figure(json.load(open(p)), layer)
    dist = {f"{a}-{b}": distance(figs[a], figs[b]) for a, b in (("A", "B"), ("A", "C"), ("B", "C"), ("A", "B_flute"),
                                                                 ("C", "B_flute")) if a in figs and b in figs}
    for v in figs:
        for o, fo in others.items():
            dist[f"{v}-{o}"] = distance(figs[v], fo)
    json.dump(dict(files=rep, hook_figures=figs, melodic_distance=dist), open(os.path.join(OUT, "qa_report.json"),
                                                                                 "w"), indent=1)
    keys = ["seconds", "subtype", "lufs_integrated", "lufs_first_2s", "lufs_short_term_max", "true_peak_dbtp",
            "clipped_samples", "first_audible_ms", "peak_in_first_50ms_dbfs", "mono_foldown_lu",
            "stereo_correlation", "phone_lufs_drop", "click_candidates", "grit_median_db", "grit_worst_db",
            "kick_stem_bloom_ms"]
    print(f"{'':26s}" + "".join(f"{r['file'][9:31]:>24s}" for r in rep))
    for k in keys:
        print(f"{k:26s}" + "".join(f"{str(r.get(k)):>24s}" for r in rep))
    for g in ("groove_bars_1_8", "groove_drop"):
        for k in ("lufs", "off_gap", "bass_gap", "bass_8off", "kick_bloom_ms", "side_mid_lo", "crest"):
            print(f"{g[7:] + '.' + k:26s}" + "".join(f"{str(r[g][k]):>24s}" for r in rep))
    for r in rep:
        print(r["file"])
        print("   sections LUFS:", r["lufs_sections"])
        print("   bands 1-8:", r["groove_bars_1_8"]["bands"])
        print("   bands drop:", r["groove_drop"]["bands"])
        print("   lead pitch:", r.get("lead_pitch"))
        print("   clicks at:", r["click_times"])
    print("hook figures:", {k: v for k, v in figs.items()})
    print("melodic distance:", json.dumps(dist))
