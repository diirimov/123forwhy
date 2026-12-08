"""Builds src/beat_map.js — the film's music clock — from the APPROVED Hantavirus soundtrack (never modified).

    python3 tools/make_beatmap_hv.py

The soundtrack is code (../music/source/compose.py, a frozen copy of the approved generator). This script imports
it read-only, wraps every instrument generator so that each Bus.put() is logged with its instrument, its arguments
(pitch, velocity, length) and its exact time, and re-runs the arrangement (build()). Nothing is written to the
music folder. The per-bus audio built by that run gives the per-layer loudness envelopes; the approved master WAV
gives the mix envelope and is used to verify that the symbolic kicks / claps land on measured onsets.

Outputs: src/beat_map.js (const BM = {...}), score_events.json and BEATMAP.md.
"""
import importlib.util, json, os, sys
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
FILM = os.path.join(HERE, "..")
EP = os.path.join(FILM, "..")
SRC = os.path.join(EP, "music", "source", "compose.py")
WAV = os.path.join(EP, "music", "HANTAVIRUS_DROWNING_ON_DRY_LAND.wav")

spec = importlib.util.spec_from_file_location("hv_compose", SRC)
C = importlib.util.module_from_spec(spec)
spec.loader.exec_module(C)

LOG, LAST = [], {}
INSTR = ["pluck_note", "guitar_note", "glass_note", "bass_note", "pad_chord", "stab_chord", "kick", "snare", "clap", "hat",
         "shaker", "rattle", "tick", "woodblock", "tom", "frame_drum", "impact", "dust_crash", "whip", "reverse_whoosh"]
for name in INSTR:
    fn = getattr(C, name)
    def wrap(*a, _fn=fn, _name=name, **k):
        r = _fn(*a, **k)
        sig = r[0] if isinstance(r, tuple) else r
        LAST[id(sig)] = (_name, a, k)
        return r
    setattr(C, name, wrap)
_put = C.Bus.put
def put(self, sig, t, gain=1.0, pan=0.0):
    info = LAST.get(id(sig))
    if info:
        LOG.append(dict(bus=self.name, inst=info[0], args=[x if isinstance(x, (int, float, str, bool)) else (list(x) if isinstance(x, (list, tuple)) else None) for x in info[1]],
                        kw={k: v for k, v in info[2].items() if isinstance(v, (int, float, str, bool))}, t=float(t), gain=float(gain), pan=float(pan)))
    return _put(self, sig, t, gain, pan)
C.Bus.put = put

print("re-running the approved arrangement (read-only) …", flush=True)
buses, kicks, cues = C.build()
SR, BEAT, BAR, S16 = C.SR, C.BEAT, C.BAR, C.STEP
mix, _ = sf.read(WAV)
DUR = len(mix) / SR
json.dump(dict(events=LOG, cues=cues), open(os.path.join(EP, "music", "score_events.json"), "w"))

ev = {}
def add(name, t, **kw):
    if -1e-6 <= t <= DUR + 1e-6:
        ev.setdefault(name, []).append(dict(t=round(float(t), 4), **kw))
def of(inst, bus=None):
    return [e for e in LOG if e["inst"] == inst and (bus is None or e["bus"] == bus)]
def dedupe(lst, gap):
    out = []
    for e in sorted(lst, key=lambda e: e["t"]):
        if not out or e["t"] - out[-1]["t"] > gap:
            out.append(e)
    return out
def vel(e, i=0, d=1.0):
    a = e["args"]
    return float(a[i]) if len(a) > i and isinstance(a[i], (int, float)) and not isinstance(a[i], bool) else d

# ------------------------------------------------------------------ rhythm
for e in dedupe(of("kick"), 0.05): add("kick", e["t"], s=round(vel(e), 2))
for e in dedupe(of("clap"), 0.05): add("clap", e["t"], s=round(vel(e), 2))
for e in dedupe(of("snare"), 0.02): add("snare", e["t"], s=round(vel(e), 2))
hats = dedupe(of("hat"), 0.02)
for e in hats:
    add("hat", e["t"], s=round(vel(e, 1), 2), open=bool(e["args"][0]) if e["args"] else False)
    if e["args"] and e["args"][0]: add("ohat", e["t"])
for e in dedupe(of("shaker"), 0.02): add("shk", e["t"], s=round(vel(e), 2))
for e in dedupe(of("tick"), 0.02): add("tick", e["t"], hi=bool(e["args"][0]) if e["args"] else True, s=round(vel(e, 1), 2))
for e in dedupe(of("woodblock"), 0.02): add("wood", e["t"], s=round(vel(e), 2))
for e in dedupe(of("tom"), 0.02): add("tom", e["t"], f=round(vel(e, 0, 100)), s=round(vel(e, 1), 2))
for e in dedupe(of("frame_drum"), 0.02): add("frame", e["t"], s=round(vel(e), 2))
for e in dedupe(of("impact"), 0.2): add("impact", e["t"], s=round(vel(e), 2))
for e in dedupe(of("dust_crash"), 0.2): add("crash", e["t"], s=round(vel(e), 2))
for e in dedupe(of("whip"), 0.2): add("whip", e["t"])
for e in dedupe(of("rattle"), 0.05): add("rattle", e["t"], d=round(vel(e, 0, BEAT), 3), s=round(vel(e, 1), 2))
for e in dedupe(of("reverse_whoosh"), 0.05): d = vel(e, 0, BEAT); add("riser", e["t"], d=round(d, 3), end=round(e["t"] + d, 4))
ev["whip"] = [dict(t=round(C.T(b), 4)) for b in (0, 16, 24, 28, 36)]   # the whips are placed before these downbeats by their pre-roll (compose.py)

# ------------------------------------------------------------------ pitched
def notes(inst, bus, name, dedup=0.004):
    L = sorted(of(inst, bus), key=lambda e: e["t"])
    out = []
    for e in L:
        if out and abs(e["t"] - out[-1]["t"]) < dedup:
            continue                       # doubled voices (detune, octave sparkle, thirds) count once
        out.append(e)
    for k, e in enumerate(out):
        m = float(e["args"][0]); hold = float(e["args"][1]) if len(e["args"]) > 1 else BEAT
        add(name, e["t"], p=round(m, 2), d=round(hold, 3), v=round(vel(e, 2), 2))
notes("pluck_note", "pluck", "hook")
notes("guitar_note", "guitar", "gtr")
notes("glass_note", "glass", "glass")
notes("bass_note", "bass", "bass")
for e in dedupe(of("pad_chord"), 0.05): add("pad", e["t"], d=round(vel(e, 1, BAR), 3))
for e in dedupe(of("stab_chord"), 0.05): add("stab", e["t"], s=round(vel(e, 1), 2))
# "ping": strong hook notes (downbeat-aligned or the top of the phrase) — arms, heads and light flares answer them
hook = ev.get("hook", [])
last = -9
for e in hook:
    if e["v"] >= 0.95 or e["p"] >= 81:
        if e["t"] - last > 0.2:
            add("ping", e["t"], p=e["p"]); last = e["t"]
# hook contour 0..1 for arm heights (D5 = 74 .. D6 = 88)
for e in hook: e["c"] = round(min(1, max(0, (e["p"] - 69) / 19)), 3)

# ------------------------------------------------------------------ grid, sections, accents
nb = C.NBARS
for i in range(nb * 4 + 1):
    t = i * BEAT
    add("beat", t, bar=i // 4, n=i % 4)
    if i % 4 == 0: add("down", t, bar=i // 4)
bars = [round(i * BAR, 5) for i in range(nb + 4)]
DESC = {
    "HOOK INTRO": "Hook from sample 0 on the doubled pluck (D5), whip + impact + sand crash, tick-tock; kick from bar 1, clap from bar 3; tom fill 6.62 s",
    "GROOVE A": "Four-on-the-floor, clap+snare on 2/4, open hats, shaker 16ths, desert twang guitar melody (A then B), bouncing bass; frame drums from bar 9",
    "DUST DEVIL (tension)": "Phrygian Dm-Eb-Dm-A: tremolo-picked pluck 32nds, baritone twang doubles the hook, toms, 16th ticks; ONE-BEAT STOP at 27.79 s",
    "DROP 1": "Impact + whip + crash: full hook with octave sparkle, driving 8th bass, stabs, glass counter-melody from bar 21; tom fill 34.85, rattle+snare roll 41.47",
    "DRY LAND (switch-up)": "Call and response: guitar calls, pluck answers; woodblock backbeat, tribal toms; snare lift 16ths->32nds from 48.53 s",
    "FINAL DROP": "Biggest section: hook with diatonic thirds + octave, guitar doubled, glass line, claps on the 'a'; tom fill 56.03, rattle+roll 62.65",
    "FINAL HIT": "D minor strum, sub drop, guitar slide; tail to 64.78 s",
}
secs = []
for n, a, b, _ in C.SECTIONS:
    secs.append(dict(name=n, start=round(C.T(a), 4), end=round(C.T(b + 1) if b < nb else DUR, 4), bars=[a, b], description=DESC.get(n, "")))
freezes = [dict(t=round(C.T(15, 12), 4), end=round(C.T(16), 4), label="one-beat stop before DROP 1")]
accents = []
for t, what in sorted(cues):
    kind = "impact" if "IMPACT" in what else "whip" if "WHIP" in what else "fill" if "TOM FILL" in what else "rattle" if "RATTLE" in what else \
        "roll" if "SNARE ROLL" in what or "LIFT" in what else "stop" if "STOP" in what else "final" if "FINAL HIT" in what else "section" if "SECTION" in what else "phrase"
    accents.append(dict(t=round(t, 4), kind=kind, label=what))
for k in ev: ev[k].sort(key=lambda e: e["t"])

# ------------------------------------------------------------------ envelopes (120 Hz, 0..1 dB-scaled)
RATE = 120; HOP = SR // RATE; NF = int(DUR * RATE) + 2
def env_db(x):
    x = x.mean(0) if x.ndim == 2 and x.shape[0] == 2 else (x.mean(1) if x.ndim == 2 else x)
    x = x[:NF * HOP] if len(x) >= NF * HOP else np.pad(x, (0, NF * HOP - len(x)))
    return 20 * np.log10(np.sqrt(np.mean(x.reshape(NF, HOP) ** 2, axis=1) + 1e-12))
def enc(d):
    pk = np.percentile(d, 99.7); e = np.clip((d - (pk - 30)) / 30, 0, 1) ** 1.6
    return "".join(chr(48 + int(round(v * 74))) for v in e)
ENV = {"mix": enc(env_db(mix.T))}
for k, b in buses.items():
    ENV[{"plk": "pluck", "gtr": "guitar"}.get(k, k)] = enc(env_db(b.x))

# ------------------------------------------------------------------ verification against the approved master
def onsets(x, band):
    from scipy.signal import butter, sosfiltfilt
    sos = butter(4, band, btype="band", fs=SR, output="sos")
    y = sosfiltfilt(sos, x.mean(1))
    d = env_db(y); r = np.diff(d, prepend=d[0])
    idx = np.where((r > 5) & (d > d.max() - 38))[0]
    out = []
    for i in idx:
        if not out or i - out[-1] > 8: out.append(i)
    return np.array(out) / RATE
def match(sym, meas, win=0.03):
    if not len(meas) or not sym: return 0, 0
    errs = [np.min(np.abs(meas - t)) for t in sym]; ok = [e for e in errs if e < win]
    return len(ok) / len(sym), (np.median(ok) * 1000 if ok else 0)
ver = {}
for nm, band in (("kick", (35, 120)), ("clap", (1200, 4000)), ("tom", (70, 200)), ("impact", (30, 90))):
    r, m = match([e["t"] for e in ev.get(nm, [])], onsets(mix, band))
    ver[nm] = (len(ev.get(nm, [])), round(r * 100, 1), round(m, 1))

BM = dict(bpm=C.BPM, beat=round(BEAT, 7), bar=round(BAR, 7), s16=round(S16, 7), swing=0.5 + C.SWING / 2, duration=round(DUR, 4), bars=bars,
          sections=secs, freezes=freezes, accents=accents, events=ev, envRate=RATE, env=ENV)
open(os.path.join(FILM, "src", "beat_map.js"), "w").write(
    "// generated by tools/make_beatmap_hv.py from HANTAVIRUS_DROWNING_ON_DRY_LAND.wav (approved, unchanged) -- do not edit\n"
    "const BM = " + json.dumps(BM, separators=(",", ":")) + ";\n")

L = ["# HANTAVIRUS — film beat map", "",
     f"Clock: **{C.BPM:g} BPM**, beat {BEAT:.6f} s, bar {BAR:.6f} s, swing {C.SWING} of a 16th on odd 16ths (BM.swing {0.5 + C.SWING / 2}), "
     f"{DUR:.3f} s = {nb} bars + final hit (= {round(DUR * 60)} frames at 60 fps). Source: the approved WAV (unchanged); events from "
     "re-running the frozen generator `music/source/compose.py` read-only.", "",
     "## Sections", "", "| section | bars | start | end | music |", "|---|---|---|---|---|"]
for s in secs: L.append(f"| {s['name']} | {s['bars'][0] + 1}–{s['bars'][1] + 1} | {s['start']:.3f} | {s['end']:.3f} | {s['description']} |")
L += ["", "## Event layers", "", "| layer | n | first times |", "|---|---|---|"]
for k in sorted(ev): L.append(f"| {k} | {len(ev[k])} | {', '.join(format(e['t'], '.3f') for e in ev[k][:6])} |")
L += ["", "## Verification against the approved master (band onsets)", "", "| layer | events | matched within 30 ms | median error (ms) |", "|---|---|---|---|"]
for k, (n, r, m) in ver.items(): L.append(f"| {k} | {n} | {r} % | {m} |")
L += ["", "## Accents", "", "| t | kind | label |", "|---|---|---|"] + [f"| {a['t']:.3f} | {a['kind']} | {a['label']} |" for a in accents if a["kind"] != "phrase"]
open(os.path.join(FILM, "BEATMAP.md"), "w").write("\n".join(L) + "\n")
print("wrote src/beat_map.js:", {k: len(v) for k, v in ev.items()})
print("verification:", ver)
