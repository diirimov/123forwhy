"""Builds src/beat_map.js — the film's music clock — from the APPROVED soundtrack (never modified).

    python3 tools/make_beatmap.py

Inputs (all read-only):
  ../THE_DEAD_QUEENS_DANCE_V2_BEATMAP.json   bars, beats, sections, accents (written by the music render)
  score_events.json                          every sound the score placed, per instrument (tools/score_events.py)
  ../stems_v2/DQD2_*.wav                     the delivered stems, measured for envelopes
  ../THE_DEAD_QUEENS_DANCE_V2.wav            the master, used to verify the symbolic events land on audio onsets

Outputs: src/beat_map.js (const BM = {...}) and BEATMAP.md (human summary + verification).
"""
import json, os
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
DQ = os.path.join(ROOT, "..")
J = json.load(open(os.path.join(DQ, "THE_DEAD_QUEENS_DANCE_V2_BEATMAP.json")))
S = json.load(open(os.path.join(ROOT, "score_events.json")))
SR = 48000
DUR = J["duration_s"]
RATE = 120
HOP = SR // RATE
NF = int(DUR * RATE) + 2
BEAT, BAR = J["beat_s"], J["bar_s"]
S16 = BEAT / 4

ev = {}
def add(name, t, **kw):
    if t < -1e-6 or t > DUR + 1e-6:
        return
    ev.setdefault(name, []).append(dict(t=round(float(t), 4), **kw))

byname = {}
for nm, t, pk, ln in S["events"]:
    byname.setdefault(nm, []).append((t, pk, ln))

def dedupe(lst, gap):
    out = []
    for e in sorted(lst, key=lambda e: e[0]):
        if not out or e[0] - out[-1][0] > gap:
            out.append(e)
    return out

def norm(lst):
    m = max([p for _, p, _ in lst] or [1]) or 1
    return [(t, p / m, l) for t, p, l in lst]

# rhythm section
for t, p, l in norm(dedupe(byname.get("kick", []), 0.05)): add("kick", t, s=round(p, 2), long=l > 0.6)
for t, p, l in norm(dedupe(byname.get("clap", []) + byname.get("crowdclap", []), 0.05)): add("clap", t, s=round(p, 2))
for t, p, l in norm(dedupe(byname.get("tabor", []), 0.03)): add("tabor", t, s=round(p, 2))
for t, p, l in norm(dedupe(byname.get("riq", []), 0.03)): add("riq", t, s=round(p, 2))
for t, p, l in norm(dedupe(byname.get("shaker", []), 0.03)): add("shk", t, s=round(p, 2))
for t, p, l in norm(dedupe(byname.get("stomp", []), 0.05)): add("stomp", t, s=round(p, 2))
for t, p, l in norm(dedupe(byname.get("wood", []), 0.03)): add("wood", t, s=round(p, 2))
for t, p, l in norm(dedupe(byname.get("tom", []), 0.03)): add("tom", t, s=round(p, 2))
for t, p, l in norm(dedupe(byname.get("frame", []), 0.05)): add("frame", t, s=round(p, 2))
for t, p, l in norm(dedupe(byname.get("bell", []), 0.2)): add("bell", t, s=round(p, 2))
for t, p, l in dedupe(byname.get("cym", []), 0.2): add("crash", t, s=1.0 if l > 2 else 0.6)
for t, p, l in dedupe(byname.get("boom", []), 0.2): add("impact", t, s=1.0)
for t, p, l in dedupe(byname.get("fx", []), 0.2): add("riser", t, d=round(l, 3))
for t, p, l in norm(dedupe(byname.get("bass", []), 0.04)): add("bass", t, s=round(p, 2))
for t, p, l in dedupe(byname.get("sub", []), 0.1): add("sub", t, d=round(l, 3))
for t, p, l in dedupe(byname.get("organ", []), 0.2): add("organ", t, d=round(l, 3))
for t, p, l in norm(dedupe(byname.get("lute", []) + byname.get("chop", []), 0.03)): add("lute", t, s=round(p, 2))
for t, p, l in norm(dedupe(byname.get("fiddle2", []), 0.03)): add("fid2", t, s=round(p, 2))

# melody: lead (recorder) and shawm notes with pitch; durations from the next onset
def notes(inst):
    L = sorted([(t, m) for t, m, i in S["lead"] if i == inst])
    out = []
    for k, (t, m) in enumerate(L):
        nx = L[k + 1][0] if k + 1 < len(L) else t + BEAT
        out.append((t, m, min(nx - t, BAR)))
    return out
for t, m, d in notes("recorder"): add("mel", t, p=int(m), d=round(d, 3))
for t, m, d in notes("shawm"): add("reed", t, p=int(m), d=round(d, 3))
mel = ev.get("mel", [])
# "ping": the high, accented melody notes (G5 and above, or long notes) — dancers' arms and hops answer them
last = -9
for e in mel:
    if (e["p"] >= 79 or e["d"] >= 2.5 * S16) and e["t"] - last > 0.35:
        add("ping", e["t"], p=e["p"]); last = e["t"]
# grid
for b in J["beats"]:
    add("beat", b["t"], bar=b["bar"], n=b["beat"])
    if b["downbeat"]: add("down", b["t"], bar=b["bar"])
bars = [round(i * BAR, 5) for i in range(J["bars"] + 3)]
# accents from the music render (labelled)
for a in J["accents"]:
    add("acc_" + a["kind"], a["t"], s=a["strength"], label=a["label"])
    if a["kind"] in ("drop",):
        add("crash", a["t"], s=1.0)

for k in ev:
    ev[k].sort(key=lambda e: e["t"])

# envelopes from the stems (dB-scaled 0..1, 120 Hz)
STEMS = {"kick": ["01_kick"], "drums": ["02_drums"], "perc": ["03_percussion"], "crowd": ["04_crowd"], "bass": ["05_bass"],
         "lute": ["06_lute"], "str": ["07_strings"], "lead": ["08_lead_recorder"], "reed": ["09_shawm"],
         "bells": ["10_bells_organ"], "fx": ["11_fx"]}
def stem(n):
    x, sr = sf.read(os.path.join(DQ, "stems_v2", f"DQD2_{n}.wav"))
    return x.mean(1)
def env_db(x):
    x = x[:NF * HOP] if len(x) >= NF * HOP else np.pad(x, (0, NF * HOP - len(x)))
    return 20 * np.log10(np.sqrt(np.mean(x.reshape(NF, HOP) ** 2, axis=1) + 1e-12))
ENV = {}
for g, names in list(STEMS.items()) + [("mix", None)]:
    x = sf.read(os.path.join(DQ, "THE_DEAD_QUEENS_DANCE_V2.wav"))[0].mean(1) if names is None else sum(stem(n) for n in names)
    d = env_db(x)
    pk = np.percentile(d, 99.7)
    e = np.clip((d - (pk - 30)) / 30, 0, 1) ** 1.6
    ENV[g] = "".join(chr(48 + int(round(v * 74))) for v in e)

# verification: symbolic kicks / claps against measured onsets of the stems
def onsets(x, lo_db=-40):
    d = env_db(x); r = np.diff(d, prepend=d[0])
    idx = np.where((r > 6) & (d > d.max() + lo_db))[0]
    out = []
    for i in idx:
        if not out or i - out[-1] > 8: out.append(i)
    return np.array(out) / RATE
def match(sym, meas, win=0.03):
    if len(meas) == 0: return 0, 0
    errs = [np.min(np.abs(meas - t)) for t in sym]
    ok = [e for e in errs if e < win]
    return len(ok) / max(1, len(sym)), (np.median(ok) * 1000 if ok else 0)
ver = {}
for nm, st in (("kick", "01_kick"), ("clap", "02_drums"), ("stomp", "04_crowd"), ("bell", "10_bells_organ")):
    r, m = match([e["t"] for e in ev.get(nm, [])], onsets(stem(st)))
    ver[nm] = (len(ev.get(nm, [])), round(r * 100, 1), round(m, 1))

secs = [dict(name=s["name"], start=s["start"], end=s["end"], description=s["description"]) for s in J["sections"]]
BM = dict(bpm=J["bpm"], beat=round(BEAT, 6), bar=round(BAR, 6), s16=round(S16, 7), swing=0.52, duration=DUR, bars=bars,
          sections=secs, events=ev, envRate=RATE, env=ENV)
open(os.path.join(ROOT, "src", "beat_map.js"), "w").write(
    "// generated by tools/make_beatmap.py from THE_DEAD_QUEENS_DANCE_V2 (approved, unchanged) -- do not edit\n"
    "const BM = " + json.dumps(BM, separators=(",", ":")) + ";\n")

L = ["# THE DEAD QUEEN'S DANCE — film beat map", "",
     f"Clock: **{J['bpm']} BPM**, beat {BEAT:.6f} s, bar {BAR:.6f} s, swing 0.52 on off-16ths, {DUR:.3f} s = {J['bars']} bars "
     f"(= {round(DUR * 60)} frames at 60 fps). Source: the approved `THE_DEAD_QUEENS_DANCE_V2.wav` (unchanged).", "",
     "## Sections", "", "| section | start | end | music |", "|---|---|---|---|"]
for s in secs: L.append(f"| {s['name']} | {s['start']:.3f} | {s['end']:.3f} | {s['description']} |")
L += ["", "## Event layers (count)", "", "| layer | n | first times |", "|---|---|---|"]
for k in sorted(ev): L.append(f"| {k} | {len(ev[k])} | {', '.join(f'{e['t']:.3f}' for e in ev[k][:6])} |")
L += ["", "## Verification against the audio stems", "", "| layer | events | matched within 30 ms | median error |", "|---|---|---|---|"]
for k, (n, r, m) in ver.items(): L.append(f"| {k} | {n} | {r} % | {m} ms |")
L += ["", "## Labelled accents", "", "| t (s) | frame | kind | label |", "|---|---|---|---|"]
for a in J["accents"]: L.append(f"| {a['t']:.3f} | {round(a['t'] * 60)} | {a['kind']} | {a['label']} |")
open(os.path.join(ROOT, "BEATMAP.md"), "w").write("\n".join(L) + "\n")
print("events:", {k: len(v) for k, v in ev.items()}); print("verify:", ver)
