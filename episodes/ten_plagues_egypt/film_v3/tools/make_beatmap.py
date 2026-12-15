"""Builds the film's music clock from the LOCKED soundtrack EGYPT_A_PHARAOHS_CURSE.wav (read only, never modified).

    python3 tools/make_beatmap.py [--stems DIR]

The score is code, so the events come from the composition itself: ../music/source/score_a.py is re-run (build()
only, no audio) and every placed note / hit is logged per layer. The WAV is then analysed independently (band onset
detection, loudness) to verify the symbolic events against the actual audio and to measure 60 fps envelopes.

Outputs: src/beat_map.js (const BM = {...}), BEATMAP.md (verification report).
Stems (optional, for per-layer envelopes) are the render.py stems: A_DRUMS.wav, A_OUD.wav, A_NEY.wav, ...
"""
import argparse, hashlib, json, os, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
MUS = os.path.normpath(os.path.join(ROOT, "..", "music"))
WAV = os.path.join(MUS, "EGYPT_A_PHARAOHS_CURSE.wav")
LOCK_SHA = "76b987c3f566d62b0fbb88253497e781270527743303ebd7fb91c484c684a48d"
sys.path.insert(0, os.path.join(MUS, "source"))
import score_a  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("--stems", default=os.environ.get("EGYPT_STEMS", ""))
A = ap.parse_args()

sha = hashlib.sha256(open(WAV, "rb").read()).hexdigest()
assert sha == LOCK_SHA, "the locked soundtrack changed: " + sha

song = score_a.build()
G = song.G
BPM, BEAT = G.bpm, 60.0 / G.bpm
BAR, S16 = 4 * BEAT, BEAT / 4
x, SR = sf.read(WAV, always_2d=True)
DUR = len(x) / SR
mono = x.mean(1)
NB = int(round(song.total / BAR + 0.5))

# ------------------------------------------------------------------ symbolic events (from the score)
ev = {}
def add(name, e, **kw):
    t = float(e["t"])
    if -1e-6 <= t <= DUR:
        d = dict(t=round(t, 4))
        if "v" in e: d["v"] = round(float(e["v"]), 3)
        if "m" in e: d["p"] = int(e["m"])
        if "dur" in e: d["d"] = round(float(e["dur"]), 4)
        d.update(kw)
        ev.setdefault(name, []).append(d)

def dedupe(lst, gap=0.03):
    out = []
    for e in sorted(lst, key=lambda e: e["t"]):
        if not out or e["t"] - out[-1]["t"] > gap:
            out.append(e)
    return out

for layer in ["kick", "clap", "boom", "duff", "sagat", "tabl", "hat", "shaker", "riq"]:
    for e in song.ev.get(layer, []):
        add(layer, e)
for e in song.ev.get("darb", []):
    st = e.get("stroke", "")
    add("doum" if st == "doum" else "tek", e, s=st)
for layer, name in [("oud", "oud"), ("ney", "ney"), ("qanun", "qanun"), ("bass", "bass"), ("strings", "str"), ("gliss", "gliss")]:
    for e in song.ev.get(layer, []):
        add(name, e)
for k in list(ev):
    ev[k] = dedupe(ev[k], 0.012 if k in ("oud", "qanun", "ney", "riq", "tek", "hat", "shaker") else 0.03)
ev["hook"] = [dict(t=h["t"], p=h["m"], d=h["dur"]) for h in sorted(song.hook_notes, key=lambda h: h["t"])]
ev["hook"] = dedupe(ev["hook"], 0.012)
# impacts: boom + duff on section downbeats (the visual "hits")
ev["impact"] = dedupe([dict(t=e["t"], v=e.get("v", 1)) for e in ev.get("boom", [])], 0.1)

# ------------------------------------------------------------------ grid
bars = [round(G.t(b, 0), 4) for b in range(NB + 1) if G.t(b, 0) <= DUR + 1e-6]
beats = []
for b in range(NB + 1):
    for q in range(4):
        t = G.t(b, q * 4)
        if t <= DUR + 1e-6:
            beats.append(round(t, 4))
sections = [dict(bar=s[0] + 1 if isinstance(s, tuple) else s["bar"], name=s[1], desc=s[2]) for s in song.sections] if song.sections and isinstance(song.sections[0], tuple) else []
J = json.load(open(os.path.join(MUS, "EGYPT_A_PHARAOHS_CURSE_BEATMAP.json")))
sections = [dict(t0=s["t0"], t1=s["t1"], bar=s["bar"], name=s["name"]) for s in J["sections"]]
accents = [dict(t=a["t"], bar=a["bar"], s=a["strength"], label=a["label"]) for a in J["accents"]]
plague = [dict(t=p["t"], bar=p["bar"], label=p["label"]) for p in J["plague_reveal_slots"]]

# ------------------------------------------------------------------ audio analysis
RATE = 60
HOP = SR // RATE
NF = int(np.ceil(DUR * RATE)) + 1

def env(sig):
    n = len(sig)
    out = np.zeros(NF)
    for i in range(NF):
        a, b = max(0, i * HOP - HOP), min(n, i * HOP + HOP)
        if b > a:
            out[i] = np.sqrt(np.mean(sig[a:b] ** 2) + 1e-12)
    db = 20 * np.log10(out + 1e-9)
    ref = np.percentile(db, 99)
    return np.clip((db - (ref - 36)) / 36, 0, 1)

def band(sig, lo, hi):
    if lo <= 0:
        sos = butter(4, hi, "lowpass", fs=SR, output="sos")
    elif hi >= SR / 2:
        sos = butter(4, lo, "highpass", fs=SR, output="sos")
    else:
        sos = butter(4, [lo, hi], "bandpass", fs=SR, output="sos")
    return sosfiltfilt(sos, sig)

envs = {"mix": env(mono), "low": env(band(mono, 0, 140)), "mid": env(band(mono, 300, 2500)), "high": env(band(mono, 5000, SR / 2))}
if A.stems and os.path.isdir(A.stems):
    for name, f in [("drums", "A_DRUMS.wav"), ("perc", "A_PERCUSSION.wav"), ("oud", "A_OUD.wav"), ("ney", "A_NEY.wav"),
                    ("qanun", "A_QANUN.wav"), ("bass", "A_BASS.wav"), ("strings", "A_STRINGS.wav")]:
        p = os.path.join(A.stems, f)
        if os.path.exists(p):
            s, _ = sf.read(p, always_2d=True)
            envs[name] = env(s.mean(1))

# onset verification: a spectral-flux onset detector per band, matched to the symbolic events
def flux_env(sig, hop=64):
    n = len(sig) // hop
    fr = sig[: n * hop].reshape(n, hop)
    le = np.log(np.sqrt((fr ** 2).mean(1) + 1e-12) + 1e-6)
    return np.maximum(0, np.diff(le, prepend=le[0])), hop

def match(sym, fl, tol=0.03, k=4.0):
    """a symbolic event is confirmed when the band's onset strength peaks within +-tol of it and that peak stands
    k times above the median strength of the 200 ms before it (a local, level-independent test)"""
    f, hop = fl
    hits, errs = 0, []
    for t in sym:
        i0, i1 = int((t - tol) * SR / hop), int((t + tol) * SR / hop) + 1
        b0 = max(0, int((t - 0.2) * SR / hop))
        if i0 <= 0 or i1 >= len(f):
            continue
        j = i0 + int(np.argmax(f[i0:i1]))
        base = np.median(f[b0:i0]) if i0 > b0 + 4 else np.median(f)
        if f[j] > k * max(base, 1e-4):
            hits += 1
            errs.append(j * hop / SR - t)
    return hits, len(sym), (float(np.median(errs)) * 1000 if errs else 0.0)

src = mono
if A.stems and os.path.exists(os.path.join(A.stems, "A_DRUMS.wav")):
    src_d, _ = sf.read(os.path.join(A.stems, "A_DRUMS.wav"), always_2d=True)
    src_d = src_d.mean(1)
else:
    src_d = mono
low_on = flux_env(band(src_d, 30, 120))
mid_on = flux_env(band(src_d, 1200, 6000))
rep = []
for name, sym, det in [("kick", [e["t"] for e in ev.get("kick", [])], low_on),
                       ("clap", [e["t"] for e in ev.get("clap", [])], mid_on),
                       ("impact (boom)", [e["t"] for e in ev.get("impact", [])], low_on)]:
    h, n, med = match(sym, det)
    rep.append((name, h, n, med))
# the hook on the mix (oud attack), in the intro where it is exposed
oud_on = flux_env(band(mono, 600, 3000))
hook_intro = [e["t"] for e in ev["hook"] if e["t"] < 3.5]
h, n, med = match(hook_intro, oud_on)
rep.append(("hook notes, bars 1-2 (mix 0.6-3 kHz)", h, n, med))

# loudness per bar (integrated RMS, dB) for the storyboard
bar_db = []
for i, t0 in enumerate(bars[:-1]):
    a, b = int(t0 * SR), int(bars[i + 1] * SR)
    bar_db.append(round(float(20 * np.log10(np.sqrt(np.mean(mono[a:b] ** 2)) + 1e-9)), 2))

# ------------------------------------------------------------------ write
BM = dict(bpm=BPM, beat=round(BEAT, 6), bar=round(BAR, 6), s16=round(S16, 6), swing=G.swing if hasattr(G, "swing") else 0.0,
          duration=round(DUR, 4), frames=int(round(DUR * 60)), bars=bars, beats=beats, sections=sections, accents=accents,
          plague=plague, freezes=[], events=ev, barDb=bar_db,
          env={k: [round(float(v), 3) for v in a] for k, a in envs.items()}, envRate=RATE)
os.makedirs(os.path.join(ROOT, "src"), exist_ok=True)
with open(os.path.join(ROOT, "src", "beat_map.js"), "w") as f:
    f.write("// generated by tools/make_beatmap.py from the LOCKED EGYPT_A_PHARAOHS_CURSE.wav + score_a.py. Do not edit.\n")
    f.write("'use strict';\nconst BM = " + json.dumps(BM, separators=(",", ":")) + ";\n")

L = ["# Beat map: EGYPT_A_PHARAOHS_CURSE.wav (locked)", "",
     f"* sha256 `{sha}` (asserted before every run)",
     f"* {BPM:g} BPM, beat {BEAT:.4f} s, bar {BAR:.4f} s, 16th {S16:.4f} s, swing {BM['swing']}, duration {DUR:.4f} s = {BM['frames']} frames at 60 fps",
     f"* {len(bars)} bar lines, {len(beats)} beats; events per layer: " + ", ".join(f"{k} {len(v)}" for k, v in sorted(ev.items())),
     "", "## Verification against the audio (onsets detected in the WAV / drum stem, matched within 30 ms)", "",
     "| layer | matched | of | median offset |", "|---|---|---|---|"]
for name, h, n, med in rep:
    L.append(f"| {name} | {h} | {n} ({100 * h / max(1, n):.0f} %) | {med:+.1f} ms |")
L += ["", "## Sections", "", "| bar | t0 | t1 | name |", "|---|---|---|---|"]
for s in sections:
    L.append(f"| {s['bar']} | {s['t0']:.3f} | {s['t1']:.3f} | {s['name']} |")
L += ["", "## Accents (picture hits)", "", "| t | bar | strength | label |", "|---|---|---|---|"]
for a in accents:
    L.append(f"| {a['t']:.3f} | {a['bar']} | {a['s']} | {a['label']} |")
L += ["", "## Loudness per bar (dB RMS)", "", " ".join(f"{i + 1}:{v}" for i, v in enumerate(bar_db)), ""]
open(os.path.join(ROOT, "BEATMAP.md"), "w").write("\n".join(L))
print("\n".join(L[:12 + len(rep)]))
print("beat_map.js", os.path.getsize(os.path.join(ROOT, "src", "beat_map.js")), "bytes")
