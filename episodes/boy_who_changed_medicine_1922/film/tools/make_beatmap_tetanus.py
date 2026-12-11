"""Builds src/beat_map.js -- the film's music clock -- for TETANUS - THE DEADLY SMILE.

    python3 tools/make_beatmap_tetanus.py

The approved soundtrack is never modified. This script only re-runs the composition and the per-instrument
synthesis in memory (music/source/render.py render_all) to read:
  * every placed event, per instrument, with its exact (humanised) time, pitch, length and velocity,
  * a dry per-layer track for each instrument, used for loudness envelopes and onset verification.
The delivered WAVs (TETANUS_FINAL / MUSIC_ONLY / SFX_STEM) are measured read-only for the mix envelopes and for an
independent onset check of the symbolic events against the master.

Outputs: src/beat_map.js (const BM = {...}), BEATMAP.md, score_events.json (input for the skill's beatmap.py --events).
"""
import json, os, sys, hashlib
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
MUS = os.path.normpath(os.path.join(ROOT, "..", "music"))
sys.path.insert(0, os.path.join(MUS, "source"))
import dsp  # noqa: E402
import render as R  # noqa: E402

SR = dsp.SR
BEAT, BAR, S16 = dsp.BEAT, dsp.BAR, dsp.SIX
NBARS = dsp.N_BARS
DUR = dsp.DURATION
RATE = 120
HOP = SR // RATE
NF = int(DUR * RATE) + 2

# ---- checksums: prove the soundtrack is the approved one, untouched
SUMS = {l.split()[1].lstrip("*"): l.split()[0] for l in open(os.path.join(MUS, "SHA256SUMS.txt")) if l.strip()}
for fn, want in SUMS.items():
    got = hashlib.sha256(open(os.path.join(MUS, os.path.basename(fn)), "rb").read()).hexdigest()
    assert got == want, f"checksum mismatch {fn}"
print("soundtrack checksums OK:", ", ".join(os.path.basename(f) for f in SUMS))

tr, sx, E, M, kick_times = R.render_all(seed=2026)

ev = {}
def add(name, t, **kw):
    if t < -0.02 or t > DUR + 1e-6:
        return
    ev.setdefault(name, []).append(dict(t=round(max(float(t), 0.0), 4), **kw))

def vnorm(lst):
    m = max([e.get("vel", 1.0) for e in lst] or [1]) or 1
    return [(e, round(e.get("vel", 1.0) / m, 2)) for e in lst]

def bar_of(t):
    return int(np.floor(t / BAR + 1e-6)) + 1

# ---- rhythm section
for e, v in vnorm(E["kick"]): add("kick", e["t"], s=v)
for e, v in vnorm(E["clap"]): add("clap", e["t"], s=v)
for e, v in vnorm(E["frame"]): add("frame", e["t"], s=v)
for e, v in vnorm(E["snare"]): add("snare", e["t"], s=v)
for e, v in vnorm(E["hat"]): add("hat", e["t"], s=v)
for e, v in vnorm(E["ohat"]): add("ohat", e["t"], s=v)
for e, v in vnorm(E["shaker"]): add("shk", e["t"], s=v)
for e, v in vnorm(E["tamb"]): add("tamb", e["t"], s=v)
for e in E["cymbal"]: add("crash", e["t"], s=round(e["vel"], 2))
for e, v in vnorm(E["bass"]): add("bass", e["t"], p=int(e["midi"]), d=round(e["dur"], 3), s=v)

# ---- pitched layers (every note, with pitch and duration)
for e in E["fiddle"]: add("mel", e["t"], p=int(e["midi"]), d=round(e["dur"], 3), v=round(e["vel"], 2), a=e["art"])
for e in E["fiddle2"]: add("mel2", e["t"], p=int(e["midi"]), d=round(e["dur"], 3), v=round(e["vel"], 2))
for e in E["drone"]: add("drone", e["t"], p=int(e["midi"]), d=round(e["dur"], 3))
dl = sorted(E["dulcimer"], key=lambda e: e["t"])
for k, e in enumerate(dl):
    nx = dl[k + 1]["t"] if k + 1 < len(dl) else e["t"] + BEAT
    add("dul", e["t"], p=int(e["midi"]), d=round(min(nx - e["t"], BAR), 3), v=round(e["vel"], 2))
for e, v in vnorm(E["pizz"]): add("pizz", e["t"], p=int(e["midi"]), s=v)
for e in E["cello_pizz"]: add("cello", e["t"], p=int(e["midi"]))

# ---- signature sound design (SFX stem)
for e in E["anvil"]: add("anvil", e["t"], s=round(e["vel"], 2))
for e in E["tink"]: add("tink", e["t"], s=round(e["vel"], 2))
for e in E["ping"]: add("ping", e["t"], p=int(e["midi"]) + 12)
for e in E["inhale"]: add("inhale", e["t"], d=round(e["dur"], 3), s=round(e["vel"], 2))
for e in E["chatter"]:
    add("chatter", e["t"], n=int(e["n"]), d=round(e["n"] * S16 / 2, 3))
    for k in range(int(e["n"])):
        add("click", e["t"] + k * S16 / 2)
for e in E["heart"]:
    add("heart", e["t"], s=round(e["vel"], 2))          # lub
    add("dub", e["t"] + 0.29, s=round(e["vel"] * 0.7, 2))
for e in E["boom"]: add("boom", e["t"], s=round(e["vel"], 2))

# signature combos: gasp -> CLANG + sub. `sig` is the impact, `gasp` its inhale start.
inh = sorted(E["inhale"], key=lambda e: e["t"])
for e in sorted(E["boom"], key=lambda e: e["t"]):
    g = [i for i in inh if 0 < e["t"] - i["t"] < 0.6]
    anv = any(abs(a["t"] - e["t"]) < 0.01 for a in E["anvil"])
    add("sig", e["t"], gasp=round(g[-1]["t"], 4) if g else None, anvil=anv, bar=bar_of(e["t"]))

# melody "grin" leaps (octave / sixth jumps up): the face and the camera answer them
mel = ev["mel"]
for a, b in zip(mel, mel[1:]):
    if b["p"] - a["p"] >= 7 and b["t"] - a["t"] < 0.5:
        add("leap", b["t"], p=b["p"], up=b["p"] - a["p"])

# ---- grid
bars = [round(i * BAR, 5) for i in range(NBARS + 1)]
for i in range(NBARS * 4):
    t = i * BEAT
    add("beat", t, bar=i // 4 + 1, n=i % 4 + 1)
    if i % 4 == 0: add("down", t, bar=i // 4 + 1)

# ---- labelled markers from the score (sections, fills, signature labels, tink pairs)
for t, kind, label in M:
    if kind in ("SECTION", "ACCENT", "SIGNATURE", "fill", "cymbal", "hammer", "teeth_chatter", "metal_ping",
                "signature_inhale"):
        add("m_" + kind.lower(), t, label=label)
for k in ev: ev[k].sort(key=lambda e: e["t"])

SEC_KEYS = {"INTRO": "intro", "GROOVE": "groove", "VARY": "vary", "CLENCH": "clench", "DROP": "drop", "RIGOR": "rigor"}
secs = []
from score import SECTIONS  # noqa: E402
for k, (b, name) in enumerate(SECTIONS):
    b2 = SECTIONS[k + 1][0] if k + 1 < len(SECTIONS) else NBARS
    key = name.split(" - ")[0]
    secs.append(dict(name=SEC_KEYS.get(key, key.lower()), start=round(b * BAR, 4), end=round(min(b2 * BAR, DUR), 4),
                     bars=[b + 1, b2], description=name.split(" - ", 1)[1]))

# held breaths: no kick on bar 22 beat 4 (the long gasp before the DROP); the last bar's decay
kicks = [e["t"] for e in E["kick"]]
freezes = []
for b in range(1, NBARS):
    for n in range(4):
        t = (b - 1) * BAR + n * BEAT
        if t >= 3.5 and not any(abs(k - t) < 0.02 for k in kicks) and t < DUR - BAR:
            freezes.append(dict(t=round(t, 4), end=round(t + BEAT, 4), bar=b, beat=n + 1, kind="no-kick breath"))
freezes.append(dict(t=round(63.5294, 4), end=round(DUR, 4), bar=37, beat=1, kind="final hit decay"))

# ---- envelopes (dB-scaled 0..1 at 120 Hz). Per layer from the in-memory dry tracks; mix/music/sfx from the WAVs.
def mono(x):
    return x.mean(1) if x.ndim == 2 else x
def env_db(x):
    x = x[:NF * HOP] if len(x) >= NF * HOP else np.pad(x, (0, NF * HOP - len(x)))
    return 20 * np.log10(np.sqrt(np.mean(x.reshape(NF, HOP) ** 2, axis=1) + 1e-12))
def enc(x, rng=30):
    d = env_db(mono(x)); pk = np.percentile(d, 99.7)
    e = np.clip((d - (pk - rng)) / rng, 0, 1) ** 1.6
    return "".join(chr(48 + int(round(v * 74))) for v in e)
GROUPS = {"kick": ["kick"], "drums": ["clap", "frame", "snare"], "perc": ["hat", "ohat", "shaker", "tamb", "cymbal"],
          "bass": ["bass", "cello_pizz"], "fiddle": ["fiddle", "fiddle2"], "drone": ["drone"], "dul": ["dulcimer"],
          "pizz": ["pizz"]}
SFXG = {"anvil": ["anvil", "boom"], "tink": ["tink", "ping"], "breath": ["inhale"], "chatter": ["chatter"],
        "heart": ["heart"]}
ENV = {}
for g, names in GROUPS.items(): ENV[g] = enc(sum(tr[n] for n in names))
for g, names in SFXG.items(): ENV[g] = enc(sum(sx[n] for n in names))
WAV = {}
for key, fn in (("mix", "TETANUS_FINAL.wav"), ("music", "TETANUS_MUSIC_ONLY.wav"), ("sfx", "TETANUS_SFX_STEM.wav")):
    WAV[key] = sf.read(os.path.join(MUS, fn))[0]
    ENV[key] = enc(WAV[key])

# ---- verification 1: symbolic events against onsets of their own dry layer
def onsets(x, rise=6, lo_db=-40, rate=1000):
    hop = SR // rate; n = len(x) // hop
    d = 20 * np.log10(np.sqrt(np.mean(mono(x)[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12))
    r = d - np.concatenate([[d[0]] * 4, d[:-4]])
    idx = np.where((r > rise) & (d > d.max() + lo_db))[0]
    out = []
    for i in idx:
        if not out or i - out[-1] > 20: out.append(i)
    return np.array(out) / rate
def match(sym, meas, win=0.03):
    if len(meas) == 0 or not sym: return 0.0, 0.0
    errs = [np.min(np.abs(meas - t)) for t in sym]
    ok = [e for e in errs if e < win]
    return 100.0 * len(ok) / len(sym), (float(np.median(ok)) * 1000 if ok else 0.0)
ver = []
for nm, layer, src in (("kick", "kick", tr), ("clap", "clap", tr), ("anvil", "anvil", sx), ("tink", "tink", sx),
                      ("heart", "heart", sx), ("inhale", "inhale", sx), ("ping", "ping", sx)):
    sym = [e["t"] for e in ev.get(nm, [])]
    r, m = match(sym, onsets(src[layer]))
    ver.append((nm, f"dry `{layer}` layer", len(sym), round(r, 1), round(m, 1)))

# ---- verification 2: against the delivered master (band-limited onsets of TETANUS_FINAL.wav)
from scipy.signal import butter, sosfilt  # noqa: E402
def band(x, lo, hi):
    sos = butter(4, [lo, hi], btype="band", fs=SR, output="sos") if lo else butter(4, hi, btype="low", fs=SR, output="sos")
    return sosfilt(sos, mono(x))
fin = WAV["mix"]
for nm, lo, hi, rise in (("kick", None, 120, 6), ("anvil", 2400, 6000, 8), ("clap", 1200, 4000, 4)):
    sym = [e["t"] for e in ev.get(nm, [])]
    r, m = match(sym, onsets(band(fin, lo, hi), rise=rise, lo_db=-35))
    ver.append((nm, f"master, {'<' + str(hi) if lo is None else f'{lo}-{hi}'} Hz band", len(sym), round(r, 1), round(m, 1)))

BM = dict(title="TETANUS - THE DEADLY SMILE", bpm=136, beat=round(BEAT, 6), bar=round(BAR, 6), s16=round(S16, 7),
          swing=0.5, duration=round(DUR, 4), frames=int(round(DUR * 60)), bars=bars, sections=secs, freezes=freezes,
          events=ev, envRate=RATE, env=ENV)
open(os.path.join(ROOT, "src", "beat_map.js"), "w").write(
    "// generated by tools/make_beatmap_tetanus.py from the APPROVED TETANUS soundtrack (unchanged) -- do not edit\n"
    "const BM = " + json.dumps(BM, separators=(",", ":")) + ";\n")
# score events for the skill's beatmap.py --events (independent tempo/latency check)
json.dump({k: [e["t"] for e in v] for k, v in ev.items() if k in ("kick", "clap", "hat", "anvil", "tink")},
          open(os.path.join(ROOT, "score_events.json"), "w"))

# ---- human summary
def mmss(t): return f"{int(t // 60):02d}:{t % 60:06.3f}"
L = ["# TETANUS — THE DEADLY SMILE · film beat map", "",
     f"Clock: **136 BPM**, 4/4, straight 16ths. Beat {BEAT:.6f} s, bar {BAR:.6f} s, 16th {S16:.6f} s. "
     f"{NBARS} bars = {DUR:.4f} s = **{int(round(DUR * 60))} frames at 60 fps**. Frame of time t = round(t × 60).", "",
     "Source: the approved, locked `music/TETANUS_FINAL.wav` (SHA-256 checked on every run), plus an in-memory re-run of "
     "its score code (`music/source/`) for exact symbolic events. Generated by `tools/make_beatmap_tetanus.py` → "
     "`src/beat_map.js`.", "",
     "## Sections", "", "| section | bars | start | end | frames | music |", "|---|---|---|---|---|---|"]
for s in secs:
    L.append(f"| **{s['name'].upper()}** | {s['bars'][0]}–{s['bars'][1]} | {mmss(s['start'])} | {mmss(s['end'])} | "
             f"{round(s['start'] * 60)}–{round(s['end'] * 60)} | {s['description']} |")
L += ["", "## Signature hits (gasp → anvil CLANG + sub)", "",
      "| # | gasp starts | impact | frame | bar | anvil |", "|---|---|---|---|---|---|"]
for i, e in enumerate(ev["sig"], 1):
    L.append(f"| {i} | {mmss(e['gasp']) if e['gasp'] is not None else '—'} | **{mmss(e['t'])}** | {round(e['t'] * 60)} | "
             f"{e['bar']} | {'yes' if e['anvil'] else 'sub only (groove entry)'} |")
L += ["", "## Accent layers for the picture", "", "| layer | n | times (s) |", "|---|---|---|"]
for k in ("crash", "ping", "leap", "chatter", "m_fill", "inhale"):
    L.append(f"| {k} | {len(ev.get(k, []))} | {', '.join(f'{e['t']:.3f}' for e in ev.get(k, []))} |")
L += ["", "## Held breaths (stillness)", "", "| t | end | bar.beat | kind |", "|---|---|---|---|"]
for f in freezes: L.append(f"| {f['t']:.3f} | {f['end']:.3f} | {f['bar']}.{f['beat']} | {f['kind']} |")
L += ["", "## Every event layer", "", "| layer | n | first times (s) | what drives it in the picture |", "|---|---|---|---|"]
USE = {"kick": "footfalls, hammer blows, camera punches", "clap": "head snaps, recoils, light flickers",
       "frame": "doubles the backbeat", "snare": "fills → rapid cut runs", "hat": "finger taps, ember pops",
       "ohat": "CLENCH open hats: shudders", "shk": "trembling, fine tremor", "tamb": "sparks, dust motes",
       "crash": "section cuts, light bursts", "bass": "body weight, breathing chest", "mel": "fiddle lead: arms, sway, gaze",
       "mel2": "harmony fiddle (DROP 2nd half)", "drone": "intro bowed drone", "dul": "dulcimer: hammer taps, candle flames",
       "pizz": "offbeat stabs: small gestures", "cello": "DROP cello pizz: heavy steps", "anvil": "THE CLANG: spasm peaks",
       "tink": "blacksmith rebound taps", "ping": "metal glints, smile pulls", "inhale": "gasps: anticipation frames",
       "chatter": "teeth chatter bursts", "click": "each chatter tick", "heart": "heartbeat lub: pulse, light throb",
       "dub": "heartbeat dub", "boom": "sub drops: shake, falls", "sig": "signature combo (gasp→hit)",
       "leap": "melody 'grin' leaps: smile pulls, camera lifts", "beat": "grid", "down": "bar lines"}
for k in sorted(ev):
    if k.startswith("m_"): continue
    L.append(f"| {k} | {len(ev[k])} | {', '.join(f'{e['t']:.3f}' for e in ev[k][:6])} | {USE.get(k, '')} |")
L += ["", "## Verification", "", "| layer | against | events | matched within 30 ms | median error |", "|---|---|---|---|---|"]
for nm, src, n, r, m in ver: L.append(f"| {nm} | {src} | {n} | {r} % | {m} ms |")
L += ["", "Envelopes (`BM.env`, 120 Hz, 0..1 on a 30 dB scale, one char per sample): "
      + ", ".join(f"`{k}`" for k in ENV) + ".", ""]
open(os.path.join(ROOT, "BEATMAP.md"), "w").write("\n".join(L) + "\n")
print("events:", {k: len(v) for k, v in ev.items() if not k.startswith("m_")})
print("freezes:", freezes)
for v in ver: print("verify:", v)
