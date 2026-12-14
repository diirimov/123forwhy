"""Builds src/beat_map.js: the film's music clock, from the approved soundtrack (KURU_JUNGLE_DANCE_V3).

    python3 tools/make_beatmap.py ../KURU_JUNGLE_DANCE_V3_SYNC.json STEMDIR src/beat_map.js BEATMAP.md

Inputs: the sync sheet (sections, beats, kicks, laugh onsets, labelled events) and the mix stems rendered by
kuru/v2/render_v2.py (V2_REUSE=1 V2_STEMS=1). The stems are only measured here; the music itself is never touched.

Outputs, all on one clock:
  * events: kick, clap, beat, down, laugh syllables per voice (lf = women, lm = men, lc = crowd), flute note
    onsets, bass hits, percussion accents, and the labelled sync events (impact, stop, final ...)
  * envelopes at 120 Hz (0..1, dB-scaled): every laugh voice, flute, ocarina, bass, kick, percussion, shakers,
    mallets. Mouths, shoulders, cameras and lights read these directly, so a mouth opens with the syllable it sings.
"""
import json, sys, os
import numpy as np, soundfile as sf
from scipy.ndimage import maximum_filter1d, uniform_filter1d

sync, stemdir, dst = sys.argv[1], sys.argv[2], sys.argv[3]
mdout = sys.argv[4] if len(sys.argv) > 4 else None
J = json.load(open(sync))
SR = 48000
DUR = J["duration_s"]
HOP = SR // 120
NF = int(DUR * 120) + 2

GROUPS = {
    "lf": ["lgig", "lhaha", "lhyst"], "lg": ["lgig"], "lh": ["lhaha", "lhyst"], "lm": ["lmale"], "lc": ["lcrowd"],
    "fl": ["flute"], "oc": ["oca"], "bal": ["baldub"], "bass": ["bass", "sub"], "kick": ["kick", "frame"],
    "perc": ["conga", "bongo", "hand", "darbuka", "cajon", "slit", "tom", "clap"], "shk": ["shaker", "lshaker", "hat", "cabasa"],
    "mal": ["mallet", "marimba", "mbira", "kal"], "amb": ["amb_ins", "amb_frog", "amb_bird", "amb_drip"],
}
cache = {}
def stem(n):
    if n not in cache:
        p = os.path.join(stemdir, n + ".wav")
        cache[n] = sf.read(p)[0].mean(1) if os.path.exists(p) else np.zeros(int(DUR * SR))
    return cache[n]

def env_db(x):
    x = x[:NF * HOP] if len(x) >= NF * HOP else np.pad(x, (0, NF * HOP - len(x)))
    r = np.sqrt(np.mean(x.reshape(NF, HOP) ** 2, axis=1) + 1e-12)
    return 20 * np.log10(r)

ENV, RAW = {}, {}
for g, names in GROUPS.items():
    x = sum(stem(n) for n in names)
    d = env_db(x)
    RAW[g] = d
    pk = np.percentile(d, 99.7)
    e = np.clip((d - (pk - 30)) / 30, 0, 1) ** 1.6
    ENV[g] = e

ev = {}
def add(name, t, **kw):
    ev.setdefault(name, []).append(dict(t=round(float(t), 4), **kw))

kicks = J["kicks"]
for t in kicks: add("kick", t)
near_kick = lambda t: any(abs(k - t) < 0.02 for k in kicks)
for b in J["beats"]:
    add("beat", b["t"], bar=b["bar"], n=b["beat"])
    if b["beat"] in (2, 4) and near_kick(b["t"]): add("clap", b["t"])
    if b["downbeat"]: add("down", b["t"])
for e in J["events"]:
    add("lphrase" if e["kind"] == "laugh" else e["kind"], e["t"], s=e.get("strength", 1), label=e.get("label", ""))
    if e["kind"] in ("impact", "final") or (e["kind"] == "stop"): add("crash", e["t"], s=e.get("strength", 1))

# laugh syllables: give every onset to the voice that carries it
for t in J["laughs"]:
    i = int(t * 120)
    w = {g: RAW[g][i:i + 8].max() for g in ("lg", "lh", "lm", "lc")}
    g = max(w, key=w.get)
    voice = "lm" if g == "lm" else ("lc" if g == "lc" else "lf")
    lvl = float(ENV[voice if voice != "lf" else g][i:i + 8].max())
    add("laugh_" + voice, t, s=round(lvl, 2), kind=g)
    add("laugh", t, s=round(lvl, 2), v=voice)

# flute note onsets: rises in the flute envelope (the flute is legato, so use a spectral-flux-like rise on dB)
def onsets(d, thr=6.0, gap=0.09, floor=-60):
    rise = d - np.maximum.accumulate(np.r_[np.full(6, -120), d[:-6]].reshape(-1))  # placeholder, replaced below
    sm = uniform_filter1d(d, 2)
    diff = sm[3:] - sm[:-3]
    out, last = [], -1
    for i in range(1, len(diff) - 1):
        if diff[i] > thr and diff[i] >= diff[i - 1] and diff[i] >= diff[i + 1] and sm[i + 3] > floor and (i - last) / 120 > gap:
            out.append((i + 1) / 120); last = i
    return out

import librosa
fx = stem("flute")
on = librosa.onset.onset_detect(y=fx.astype(np.float32), sr=SR, hop_length=256, backtrack=False, units="time", delta=0.07, wait=8)
fe = ENV["fl"]
for t in on:
    lv = float(fe[int(t * 120):int(t * 120) + 10].max())
    if lv > 0.15: add("flute", t, s=round(lv, 2))
for t in onsets(RAW["bass"], thr=7.0, gap=0.1, floor=np.percentile(RAW["bass"], 99) - 22):
    add("bass", t, s=round(float(ENV["bass"][int(t * 120):int(t * 120) + 6].max()), 2))
for t in onsets(RAW["perc"], thr=6.0, gap=0.07, floor=np.percentile(RAW["perc"], 99) - 18):
    add("perc", t, s=round(float(ENV["perc"][int(t * 120):int(t * 120) + 6].max()), 2))

for k in ev:
    ev[k].sort(key=lambda e: e["t"])
    out = []
    for e in ev[k]:
        if not out or abs(out[-1]["t"] - e["t"]) > 1e-3: out.append(e)
    ev[k] = out

# phrases: where the flute plays (env > thr held), for flowing-camera sections
fl_on = uniform_filter1d((ENV["fl"] > 0.25).astype(float), 30) > 0.3
phr, s0 = [], None
for i, v in enumerate(fl_on):
    if v and s0 is None: s0 = i
    if not v and s0 is not None:
        if (i - s0) / 120 > 0.3: phr.append([round(s0 / 120, 3), round(i / 120, 3)])
        s0 = None
if s0 is not None: phr.append([round(s0 / 120, 3), round(NF / 120, 3)])

enc = {g: "".join(chr(48 + int(round(v * 74))) for v in e) for g, e in ENV.items()}  # chars '0'..'z'
BM = dict(bpm=J["bpm"], beat=J["beat_s"], bar=J["bar_s"], s16=J["beat_s"] / 4, swing=J["swing_16th"], duration=DUR,
          bars=[round(i * J["bar_s"], 5) for i in range(J["bars"] + 3)], freezes=[], sections=J["sections"], events=ev,
          flutePhrases=phr, envRate=120, env=enc)
open(dst, "w").write("// generated by tools/make_beatmap.py from KURU_JUNGLE_DANCE_V3 (sync sheet + stems) -- do not edit\n"
                     "const BM = " + json.dumps(BM, separators=(",", ":")) + ";\n")
print({k: len(v) for k, v in ev.items()})
print("flute phrases", len(phr))

if mdout:
    L = ["# KURU V2 film: beat map (from KURU_JUNGLE_DANCE_V3)", "",
         f"140 BPM, beat {J['beat_s']:.6f} s, bar {J['bar_s']:.6f} s, {DUR} s = {int(round(DUR*60))} frames at 60 fps.", "",
         "## Sections", "", "| Bars | Section | Start | End |", "|---|---|---|---|"]
    for s in J["sections"]:
        L.append(f"| {s['bar_start']}-{s['bar_end']} | {s['name']} | {s['start']:.3f} | {s['end']:.3f} |")
    L += ["", "## Counts", ""] + [f"* `{k}`: {len(v)}" for k, v in ev.items()]
    L += ["", "## Flute phrases (flowing camera)", ""] + [f"* {a:.2f}–{b:.2f} s" for a, b in phr]
    L += ["", "## Laugh syllables (voice, time, frame)", "", "| t (s) | frame | voice | level |", "|---|---|---|---|"]
    for e in ev.get("laugh", []):
        L.append(f"| {e['t']:.3f} | {int(round(e['t']*60))} | {e['v']} | {e['s']} |")
    L += ["", "## Labelled sync events", "", "| t (s) | frame | kind | label |", "|---|---|---|---|"]
    for e in J["events"]:
        if e.get("strength", 1) >= 2: L.append(f"| {e['t']:.3f} | {e['frame60']} | {e['kind']} | {e['label']} |")
    open(mdout, "w").write("\n".join(L) + "\n")
