"""THE MAD HATTERS - the film's music clock, built from the soundtrack ../music/full_v2/MAD_HATTERS_V2_FINAL.wav
(never modified). The score is code, so every event is exact: the composition (mh_full.build) is re-run with
Song.add() wrapped to log every placed sound per track; envelopes come from the stems.

    python3 tools/make_beatmap.py          (needs the stems: cd ../music/full/source && python3 render_full.py)

Outputs: src/beat_map.js (const BM = {...}), BEATMAP.md (summary + onset verification)

BM: bpm, beat, bar, s16, swing (0.5: our swing is on the 8ths -> use MH_T(bar, step) in mh_*.js), swing8, duration,
bars[] (bar starts, 0-based), sections[], freezes[], chords[], events{track: [{t, s, p?, d?}]}, accents[],
envRate, env{mix, drums, bass, lead, pizz, chop, watch} (60 fps 0..1 loudness strings).
"""
import json, os, sys
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
MUS = os.path.normpath(os.path.join(ROOT, "..", "music", "full_v2"))
SRC = os.path.join(MUS, "source")
sys.path.insert(0, SRC)
os.chdir(SRC)
import kz_song  # noqa: E402
import mh_full  # noqa: E402

LOG = []
_add = kz_song.Song.add


def add(self, track, y, t, pan=0.0, gain=1.0):
    a = np.asarray(y)
    LOG.append((track, float(max(t, 0.0)), float(np.max(np.abs(a))) if a.size else 0.0))
    return _add(self, track, y, t, pan=pan, gain=gain)


kz_song.Song.add = add
song = mh_full.build()
META = json.load(open(os.path.join(MUS, "cues", "MAD_HATTERS_V2_FINAL_BEATS.json")))
SR = 48000
DUR = float(META["duration_s"])
BPM = float(META["bpm"])
BEAT = 60.0 / BPM
BAR = 4 * BEAT
S16 = BEAT / 4
RATE = 60
HOP = SR // RATE
NF = int(round(DUR * RATE)) + 2

ev = {}


def put(name, t, **kw):
    if -1e-6 <= t <= DUR + 1e-6:
        ev.setdefault(name, []).append(dict(t=round(float(t), 4), **kw))


# ---- every placed sound, per track (deduped within 25 ms: chords and layered samples count once)
by = {}
for tr, t, pk in LOG:
    by.setdefault(tr, []).append((t, pk))
for tr, lst in by.items():
    lst.sort()
    out = []
    for t, pk in lst:
        if out and t - out[-1][0] < 0.025:
            out[-1] = (out[-1][0], max(out[-1][1], pk))
        else:
            out.append((t, pk))
    m = max(p for _, p in out) or 1
    for t, pk in out:
        put(tr, t, s=round(pk / m, 2))
# ---- melodic layers with pitch and duration (the logged notes)
for layer, notes in META["notes"].items():
    for n in notes:
        put("n_" + layer, n["t"], p=int(n["midi"]), d=round(n["dur"], 3), s=round(n["vel"], 2))
# ---- grid
bars = [round(song.t(b, 0), 5) for b in range(34)]
for b in range(33):
    for n in range(4):
        put("beat", song.t(b, 4 * n), bar=b + 1, n=n + 1)
    put("down", song.t(b, 0), bar=b + 1)
for b in range(33):
    for s in range(0, 16, 2):
        put("eighth", song.t(b, s), bar=b + 1, k=s // 2)
secs = []
S = sorted(META["sections"], key=lambda s: s["t"])
for i, s in enumerate(S):
    end = S[i + 1]["t"] if i + 1 < len(S) else DUR
    secs.append(dict(name=s["name"], bar=int(round(s["t"] / BAR)) + 1, start=round(s["t"], 4), end=round(end, 4),
                     description=s.get("desc", s.get("description", ""))))
freezes = [dict(t0=f["start"], t1=f["end"]) for f in META["stops"]]
acc = [dict(t=round(c["t"], 4), kind=c["kind"], s=c.get("strength", 1), label=c["label"]) for c in META["cues"]
       if c["kind"] not in ("kick",)]
for a in acc:
    put("cue_" + a["kind"].lower(), a["t"], s=a["s"])
for k in ev:
    ev[k].sort(key=lambda e: e["t"])
# ---- envelopes
STEMS = os.path.join(MUS, "stems", "MAD_HATTERS_V2_FINAL")


def rd(n):
    return sf.read(os.path.join(STEMS, n + ".flac"))[0].mean(1)


def env_db(x):
    x = x[:NF * HOP] if len(x) >= NF * HOP else np.pad(x, (0, NF * HOP - len(x)))
    return 20 * np.log10(np.sqrt(np.mean(x.reshape(NF, HOP) ** 2, axis=1) + 1e-12))


GROUPS = {"drums": ["kick", "clap", "snare", "hat", "tamb", "block"], "bass": ["bass", "bass_wood"],
          "lead": ["clarinet", "piano_lead", "pizz_lead"], "pizz": ["pizz", "cello_pizz"], "chop": ["piano_chop"],
          "watch": ["watch"], "scissors": ["scissors"]}
ENV = {}
mix = sf.read(os.path.join(MUS, "MAD_HATTERS_V2_FINAL.wav"))[0].mean(1)
for g, names in list(GROUPS.items()) + [("mix", None)]:
    x = mix if names is None else sum(rd(n) for n in names if os.path.exists(os.path.join(STEMS, n + ".flac")))
    d = env_db(x)
    pk = np.percentile(d, 99.7)
    e = np.clip((d - (pk - 30)) / 30, 0, 1) ** 1.6
    ENV[g] = "".join(chr(48 + int(round(v * 74))) for v in e)
# ---- verification: logged kicks vs low-band onsets of the kick stem, claps vs the clap stem
from scipy.signal import butter, sosfilt  # noqa: E402


def onsets(x, f=None, thr=6, lo_db=-30):
    if f:
        x = sosfilt(butter(4, f, "low" if f < 300 else "high", fs=SR, output="sos"), x)
    r2 = 400
    hop = SR // r2
    n = len(x) // hop
    d = 20 * np.log10(np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12))
    r = np.diff(d, prepend=d[0])
    idx = np.where((r > thr) & (d > d.max() + lo_db))[0]
    out = []
    for i in idx:
        if not out or i - out[-1] > 20:
            out.append(i)
    return np.array(out) / r2


def match(sym, meas, win=0.03):
    errs = [np.min(np.abs(meas - t)) for t in sym]
    ok = [e for e in errs if e < win]
    return len(ok) / max(1, len(sym)), (np.median(ok) * 1000 if ok else 0)


ver = {}
for tr, f in (("kick", 120), ("clap", 1000)):
    m = onsets(rd(tr), f)
    r, ms = match([e["t"] for e in ev.get(tr, [])], m)
    ver[tr] = dict(rate=round(r, 3), median_ms=round(ms, 1), n=len(ev.get(tr, [])))
BM = dict(bpm=BPM, beat=round(BEAT, 6), bar=round(BAR, 6), s16=round(S16, 6), swing=0.5, swing8=META["swing_8th"],
          duration=DUR, bars=bars, sections=secs, freezes=freezes, chords=META["chords"], events=ev, accents=acc,
          final=META["final_hit_s"], envRate=RATE, env=ENV)
open(os.path.join(ROOT, "src", "beat_map.js"), "w").write(
    "// THE MAD HATTERS - music clock (tools/make_beatmap.py; from MAD_HATTERS_V2_FINAL.wav)\n"
    "const BM = " + json.dumps(BM, separators=(",", ":")) + ";\n")
md = ["# THE MAD HATTERS - beat map", "", f"132 BPM, 8th swing {META['swing_8th']}, {DUR} s, 33 bars "
      f"(bar = {BAR:.4f} s). Events per track (exact, from the score code):", ""]
md += [f"- `{k}`: {len(v)}" for k, v in sorted(ev.items())]
md += ["", "Sections:", ""] + [f"- bar {s['bar']:2d} {s['start']:7.3f} s  {s['name']}: {s['description']}" for s in secs]
md += ["", "Freezes: " + ", ".join(f"{f['t0']:.3f}-{f['t1']:.3f}" for f in freezes), "",
       "Verification (logged events vs measured onsets of the stems, 30 ms window): " + json.dumps(ver)]
open(os.path.join(ROOT, "BEATMAP.md"), "w").write("\n".join(md) + "\n")
print(json.dumps(ver), len(ev), "tracks")
