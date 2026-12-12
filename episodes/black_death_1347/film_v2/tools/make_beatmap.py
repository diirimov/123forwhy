"""Builds the film's music clock from the LOCKED soundtrack THE_BLACK_DEATH_V3_FINAL.wav (never modified).

    python3 tools/make_beatmap.py

Inputs (read-only):  ../music_v3/work/score_BF.json   (every placed note, sections, freezes; written by full_B.py)
                     ../music_v3/stems/BF/*.wav        (envelopes + onset verification)
                     ../music_v3/THE_BLACK_DEATH_V3_FINAL.wav
Outputs: src/beat_map.js (const BM = {...}), ../music_v3/THE_BLACK_DEATH_V3_BEATMAP.json, BEATMAP.md
"""
import json, os
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
MUS = os.path.join(ROOT, "..", "music_v3")
J = json.load(open(os.path.join(MUS, "work", "score_BF.json")))
SR = 48000
DUR = float(J["duration"])
BPM = float(J["bpm"])
BEAT = 60.0 / BPM
BAR = 4 * BEAT
S16 = BEAT / 4
SW = float(J["swing"])
RATE = 120
HOP = SR // RATE
NF = int(DUR * RATE) + 2
NBARS = 50

ev = {}
def add(name, t, **kw):
    if -1e-6 <= t <= DUR + 1e-6:
        ev.setdefault(name, []).append(dict(t=round(float(t), 4), **kw))

by = {}
for e in J["events"]:
    by.setdefault(e["layer"], []).append(e)

def dedupe(lst, gap):
    out = []
    for e in sorted(lst, key=lambda e: e["t"]):
        if not out or e["t"] - out[-1]["t"] > gap:
            out.append(e)
    return out

MAP = {"kick": "kick", "clap": "clap", "impact": "impact", "bass": "bass", "dulcimer": "dulc", "chops": "lute",
       "bell": "bell", "harpbed": "harp", "answer": "ans", "ost": "ost"}
for src, dst in MAP.items():
    lst = dedupe(by.get(src, []), 0.03)
    m = max([e["vel"] for e in lst] or [1]) or 1
    for e in lst:
        kw = dict(s=round(e["vel"] / m, 2))
        if e.get("midi") is not None and dst in ("bass", "dulc", "bell", "ans", "ost", "harp"):
            kw["p"] = int(e["midi"])
        add(dst, e["t"], **kw)

# melody: the recorder (lead) and the fiddle, with pitch and duration
for src, dst in (("recorder", "mel"), ("fiddle", "fid"), ("organum", "org")):
    for e in sorted(by.get(src, []), key=lambda e: e["t"]):
        add(dst, e["t"], p=int(e["midi"]), d=round(e["dur"] or BEAT, 3))
last = -9
for e in ev.get("mel", []):
    if (e["p"] >= 86 or e["d"] >= 3 * S16) and e["t"] - last > 0.3:
        add("ping", e["t"], p=e["p"]); last = e["t"]

def ts(gs):
    pair = np.floor(gs / 2); r = gs - 2 * pair
    frac = r * SW if r <= 1 else SW + (r - 1) * (1 - SW)
    return float((pair + frac) * 2 * S16)

beats = []
for b in range(NBARS):
    for n in range(4):
        t = ts(b * 16 + n * 4)
        add("beat", t, bar=b + 1, n=n + 1)
        beats.append(dict(t=round(t, 4), bar=b + 1, beat=n + 1, downbeat=n == 0))
        if n == 0:
            add("down", t, bar=b + 1)
bars = [round(ts(b * 16), 5) for b in range(NBARS + 1)]

S = J["sections"]
DESC = {"hook": "recorder + fiddle hook, groove from beat 1", "hook + organum": "hook + alto-recorder organum",
        "variation": "fiddle variation, recorder answers", "build": "hook cell climbs Gm-Dm-Bb-A7, stop at bar 20 beat 3",
        "drop": "full band, dulcimer 16ths, riq 16ths", "tension": "2 bars without bass, stop at bar 30 beat 4",
        "bells": "hook + church bells on the downbeats", "lift": "major-side counter-melody (Bb F Gm A7)",
        "build 2": "hook over darbuka rolls, stop at bar 42 beat 4", "climax": "everything, loudest",
        "final hook": "hook + A7 cadence", "final hit": "Dm final hit, ring to 90 s"}
secs = []
for i, s in enumerate(S):
    end = S[i + 1]["time"] if i + 1 < len(S) else DUR
    secs.append(dict(name=s["name"], bar=s["bar"], start=round(s["time"], 4), end=round(end, 4),
                     description=DESC.get(s["name"], "")))
freezes = [dict(t0=f["t0"], t1=f["t1"], bar=f["bar"]) for f in J["freezes"]]

# ranked accents: section starts after a stop / drop / climax are strongest
acc = []
for s in secs:
    st = {"drop": 1.0, "climax": 1.0, "final hit": 1.0, "bells": 0.9, "variation": 0.75, "lift": 0.75,
          "build": 0.6, "build 2": 0.6, "final hook": 0.85, "tension": 0.7, "hook + organum": 0.6, "hook": 1.0}
    acc.append(dict(t=s["start"], kind="section", s=st.get(s["name"], 0.5), label=s["name"]))
for f in freezes:
    acc.append(dict(t=f["t0"], kind="stop", s=0.9, label="stop"))
for e in ev.get("impact", []):
    acc.append(dict(t=e["t"], kind="impact", s=e["s"], label="impact"))
acc.sort(key=lambda a: a["t"])
for a in acc:
    add("acc_" + a["kind"], a["t"], s=a["s"], label=a["label"])
for k in ev:
    ev[k].sort(key=lambda e: e["t"])

STEM_FILES = {"drums": "01_DRUMS", "perc": "02_PERCUSSION", "bass": "03_BASS", "lead": "04_LEAD",
              "counter": "05_COUNTER", "harm": "06_HARMONY", "fx": "07_FX"}
def stem(n):
    return sf.read(os.path.join(MUS, "stems", "BF", f"THE_BLACK_DEATH_V3_FINAL_STEM_{n}.wav"))[0].mean(1)
def env_db(x):
    x = x[:NF * HOP] if len(x) >= NF * HOP else np.pad(x, (0, NF * HOP - len(x)))
    return 20 * np.log10(np.sqrt(np.mean(x.reshape(NF, HOP) ** 2, axis=1) + 1e-12))
ENV = {}
cache = {}
for g, n in list(STEM_FILES.items()) + [("mix", None)]:
    x = sf.read(os.path.join(MUS, "THE_BLACK_DEATH_V3_FINAL.wav"))[0].mean(1) if n is None else stem(n)
    cache[g] = x
    d = env_db(x)
    pk = np.percentile(d, 99.7)
    e = np.clip((d - (pk - 30)) / 30, 0, 1) ** 1.6
    ENV[g] = "".join(chr(48 + int(round(v * 74))) for v in e)

# verification: symbolic kicks against measured low-band onsets of the drums stem
from scipy.signal import butter, sosfilt
def onsets(x, f=None, thr=6, lo_db=-36):
    if f: x = sosfilt(butter(4, f, "low" if f < 300 else "high", fs=SR, output="sos"), x)
    d = env_db(x); r = np.diff(d, prepend=d[0])
    idx = np.where((r > thr) & (d > d.max() + lo_db))[0]
    out = []
    for i in idx:
        if not out or i - out[-1] > 8: out.append(i)
    return np.array(out) / RATE
def match(sym, meas, win=0.03):
    if len(meas) == 0 or not sym: return 0, 0
    errs = [np.min(np.abs(meas - t)) for t in sym]
    ok = [e for e in errs if e < win]
    return len(ok) / len(sym), (np.median(ok) * 1000 if ok else 0)
ver = {}
for nm, g, f in (("kick", "drums", 150), ("bass", "bass", None), ("mel", "lead", None)):
    r, m = match([e["t"] for e in ev.get(nm, [])], onsets(cache[g], f))
    ver[nm] = (len(ev.get(nm, [])), round(r * 100, 1), round(m, 1))

BM = dict(bpm=BPM, beat=round(BEAT, 6), bar=round(BAR, 6), s16=round(S16, 7), swing=SW, duration=DUR, bars=bars,
          sections=secs, freezes=freezes, accents=acc, events=ev, envRate=RATE, env=ENV)
open(os.path.join(ROOT, "src", "beat_map.js"), "w").write(
    "// generated by tools/make_beatmap.py from THE_BLACK_DEATH_V3_FINAL.wav (LOCKED) -- do not edit\n"
    "const BM = " + json.dumps(BM, separators=(",", ":")) + ";\n")
OUT = dict(title="THE BLACK DEATH", file="THE_BLACK_DEATH_V3_FINAL.wav", bpm=BPM, swing=SW, beat_s=BEAT, bar_s=BAR,
           duration_s=DUR, frames_60fps=round(DUR * 60), bars=NBARS, beats=beats, downbeats=bars[:-1],
           sections=secs, freezes=freezes, accents=acc,
           events={k: v for k, v in ev.items() if k not in ("beat", "down")}, verification=ver)
json.dump(OUT, open(os.path.join(MUS, "THE_BLACK_DEATH_V3_BEATMAP.json"), "w"), indent=0)

L = ["# THE BLACK DEATH — film beat map", "",
     f"Clock: **{BPM:g} BPM**, beat {BEAT:.6f} s, bar {BAR:.6f} s, swing {SW} on off-16ths, {DUR:.3f} s "
     f"(= {round(DUR * 60)} frames at 60 fps). Source: `music_v3/THE_BLACK_DEATH_V3_FINAL.wav` (LOCKED).", "",
     "## Sections", "", "| section | bar | start | end | music |", "|---|---|---|---|---|"]
for s in secs: L.append(f"| {s['name']} | {s['bar']} | {s['start']:.3f} | {s['end']:.3f} | {s['description']} |")
L += ["", "## Stops (total stillness / freeze frames)", ""] + [f"- bar {f['bar']}: {f['t0']:.3f}–{f['t1']:.3f} s" for f in freezes]
L += ["", "## Event layers", "", "| layer | n | first times |", "|---|---|---|"]
for k in sorted(ev): L.append(f"| {k} | {len(ev[k])} | {', '.join('%.3f' % e['t'] for e in ev[k][:6])} |")
L += ["", "## Verification (score events vs audio onsets of the stems)", "",
      "| layer | events | matched within 30 ms | median error ms |", "|---|---|---|---|"]
for k, (n, r, m) in ver.items(): L.append(f"| {k} | {n} | {r} % | {m} |")
open(os.path.join(ROOT, "BEATMAP.md"), "w").write("\n".join(L) + "\n")
print("events", {k: len(v) for k, v in ev.items()}); print("verify", ver)
