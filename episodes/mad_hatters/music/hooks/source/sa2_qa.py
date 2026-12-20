"""QA for the three SOCIAL ANXIETY V2 demos (writes ../qa_report.json and prints a table). Adapted from KONZO V2's
kz2_qa.py: the V2 file names and lead layers, the TETANUS groove comparison (sa2_groove.py) when the TETANUS
master is available (env TETANUS_WAV), and the melodic distance against TETANUS, KURU V2, the DANCING PLAGUE hook,
the four rejected Social Anxiety melodies (phase 1 hooks A, B and C and the full track's B loop) and between the
three demos (nothing may be recycled).

Checks: format (48 kHz / 24-bit / stereo / 15.000 s), integrated loudness, the loudness of the first 2 s and of
each section, short-term max, true peak (4x oversampled), clipping, first audible sample, mono fold-down, stereo
correlation, phone-speaker proxy, click scan, grit (CLAUDE.md section 9), the house groove meter, and on the stems:
the pitch of every lead note against the score and the per-note level spread of each melodic layer.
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

PH = os.path.join(os.environ.get("TMPDIR", "/tmp"), "_sa2_phone.wav")
# melodic layers measured on their own stems: (layer in BEATS notes, stem file)
LEADS = {"1": [("lead", "fiddle"), ("fiddle2", "fiddle2"), ("bass", "bass")],
         "2": [("lead", "trumpet"), ("tiptoe", "tiptoe"), ("bass", "bass")],
         "3": [("lead", "clarinet"), ("giggle", "giggle"), ("bass", "bass")]}
HOOK_LAYER = {"1": "lead", "2": "lead", "3": "lead"}
DROP = {"1": "HOOK+", "2": "HOOK+", "3": "HOOK+"}
TETANUS_WAV = os.environ.get("TETANUS_WAV")
# reference hooks as (interval, ioi16) sequences over two bars
KURU = [(0, 2), (8, 1), (-1, 3), (-2, 2), (2, 1), (-4, 1)]


def _fig(notes):
    """notes: [(step16, midi)] -> [(interval, ioi16)]"""
    return [(notes[i + 1][1] - notes[i][1], notes[i + 1][0] - notes[i][0]) for i in range(len(notes) - 1)]


# TETANUS score.py CALL_A + CALL_B (E5 E5 E5 B5 A5 G5 | F#5 G5 F#5 D#5 E5)
TETANUS = _fig([(0, 76), (3, 76), (6, 76), (8, 83), (12, 81), (14, 79), (16, 78), (18, 79), (20, 78), (22, 75),
                (24, 76)])
TETANUS_ANS = _fig([(0, 76), (3, 76), (6, 76), (8, 88), (12, 87), (14, 84), (16, 83), (18, 81), (20, 79), (22, 78),
                    (24, 76)])
# DANCING PLAGUE EP01 hook (TRANSCRIPTION.md): D5 C5 A4 G4 A4 D4 F4 | G4 F4 E4 C4 D4
DP = _fig([(0, 74), (3, 72), (4, 69), (6, 67), (8, 69), (12, 62), (14, 65), (16, 67), (19, 65), (20, 64), (22, 60),
           (24, 62)])
# the rejected Social Anxiety full track B: the pluck LOOP (steps 0 3 6 8 10 11 13: Eb5 Bb5 Gb5 F5 Gb5 F5 Db5)
SA_B_LOOP = _fig([(0, 75), (3, 82), (6, 78), (8, 77), (10, 78), (11, 77), (13, 73)])
P1 = os.environ.get("SA_P1_CUES", "")       # folder with the phase 1 BEATS.json (branch claude/upbeat-bell-m2ttp9)
P1_LAYER = {"SOCIAL_ANXIETY_A_EVERYONE_IS_WATCHING": "violin", "SOCIAL_ANXIETY_B_OVERTHINKING": "pluck",
            "SOCIAL_ANXIETY_C_FAKE_A_SMILE": "whistle"}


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
    ver = name.split("_")[3]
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
    if TETANUS_WAV and os.path.exists(TETANUS_WAV):
        import sa2_groove
        sw8 = meta.get("swing_8th", 0.5)
        r["tetanus_compare"] = sa2_groove.measure(path, bpm, 0.0, 7, sw if sw8 == 0.5 else 0.5)
        r["tetanus_compare"]["bands"] = {int(k): float(v) for k, v in r["tetanus_compare"]["bands"].items()}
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
    files = sorted(glob.glob(os.path.join(OUT, "SOCIAL_ANXIETY_V2_*.wav")))
    rep = [analyse(f) for f in files]
    metas = {os.path.basename(f).split("_")[3]: json.load(open(os.path.join(OUT, "cues",
                                                                         os.path.basename(f)[:-4] + "_BEATS.json")))
             for f in files}
    figs = {v: hook_figure(m, HOOK_LAYER[v]) for v, m in metas.items()}
    others = {"TETANUS": TETANUS, "TETANUS_ANS": TETANUS_ANS, "KURU_V2": KURU, "DANCING_PLAGUE": DP,
              "SA_FULL_B_LOOP": SA_B_LOOP}
    if TETANUS_WAV and os.path.exists(TETANUS_WAV):
        import sa2_groove
        tet = sa2_groove.measure(TETANUS_WAV, 136.0, 3.5294, 6)
        tet["bands"] = {int(k): float(v) for k, v in tet["bands"].items()}
    else:
        tet = None
    for nm, layer in P1_LAYER.items():
        p = os.path.join(P1, nm + "_BEATS.json")
        if P1 and os.path.exists(p):
            others[nm] = hook_figure(json.load(open(p)), layer)
    dist = {f"{a}-{b}": distance(figs[a], figs[b]) for a, b in (("1", "2"), ("1", "3"), ("2", "3"))
            if a in figs and b in figs}
    for v in figs:
        for o, fo in others.items():
            dist[f"{v}-{o}"] = distance(figs[v], fo)
    json.dump(dict(files=rep, tetanus_reference=tet, hook_figures=figs, melodic_distance=dist), open(os.path.join(OUT, "qa_report.json"),
                                                                                 "w"), indent=1)
    keys = ["seconds", "subtype", "lufs_integrated", "lufs_first_2s", "lufs_short_term_max", "true_peak_dbtp",
            "clipped_samples", "first_audible_ms", "peak_in_first_50ms_dbfs", "mono_foldown_lu",
            "stereo_correlation", "phone_lufs_drop", "click_candidates", "grit_median_db", "grit_worst_db",
            "kick_stem_bloom_ms"]
    print(f"{'':26s}" + "".join(f"{r['file'][18:40]:>24s}" for r in rep))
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
        if "tetanus_compare" in r:
            tc = r["tetanus_compare"]
            print("   vs TETANUS: pah", tc["pah"], "low_e", tc["low_e"], "hi_flat", tc["hi_flat"], "bands", tc["bands"])
    if tet:
        print("TETANUS groove (bars 3-8): pah", tet["pah"], "low_e", tet["low_e"], "hi_flat", tet["hi_flat"], "bands",
              tet["bands"])
    print("hook figures:", {k: v for k, v in figs.items()})
    print("melodic distance:", json.dumps(dist))
