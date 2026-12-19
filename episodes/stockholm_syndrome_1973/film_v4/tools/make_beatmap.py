"""Builds src/beat_map.js, the film's music clock, for STOCKHOLM SYNDROME - 1973.

    python3 tools/make_beatmap.py [--stems DIR]

The locked soundtrack is never modified. This script reads
  * ../music/full/STOCKHOLM_CRIMINAL_DISCO_SYNC.json  (every placed note and drum hit, written by render_full.py
    from the score itself, so the times are exact), and
  * the per-layer stems (render_full.py --stems DIR) for 120 Hz loudness envelopes, plus the master WAV.
It also checks the symbolic kick/clap times against onsets in the master (report in BEATMAP.md).

BM = {bpm, beat, bar, s16, swing, duration, bars[] (0-based bar starts), sections[], freezes[], events{layer:[{t,p,d,v}]},
      accents[], cues[], envRate, env{name: packed string}}
"""
import json, os, sys, argparse, hashlib
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
FILM = os.path.normpath(os.path.join(HERE, ".."))
MUS = os.path.normpath(os.path.join(FILM, "..", "music", "full"))
ap = argparse.ArgumentParser()
ap.add_argument("--stems", default="/tmp/claude-0/s/487141517769/scratchpad/stfull")
ap.add_argument("--ref-stems", default=None, help="locked stems: each envelope keeps the locked stem's scale")
ap.add_argument("--master", default=None, help="film music WAV for the mix envelope (default: the locked master)")
args = ap.parse_args()

S = json.load(open(os.path.join(MUS, "STOCKHOLM_CRIMINAL_DISCO_SYNC.json")))
wav = args.master or os.path.join(MUS, S["file"])
print("master sha256", hashlib.sha256(open(wav, "rb").read()).hexdigest()[:16])
RATE = 120
DUR = S["duration_s"]
NF = int(DUR * RATE) + 2


def env_of(x, sr, ref=None):
    if x.ndim > 1:
        x = x.mean(axis=1)
    hop = sr // RATE
    n = min(NF, len(x) // hop)
    fr = x[: n * hop].reshape(n, hop)
    rms = np.sqrt((fr.astype(np.float64) ** 2).mean(axis=1) + 1e-12)
    # smooth a little (attack instant, 40 ms release) so envelopes drive motion without jitter
    out = np.zeros(NF)
    out[:n] = rms
    for i in range(1, NF):
        out[i] = max(out[i], out[i - 1] * np.exp(-1 / (RATE * 0.04)))
    if ref is not None:                        # normalise to the locked stem's peak, so only the dipped window changes
        return _norm(out, _peak_of(ref, sr))
    pk = _peak(out)
    return _norm(out, pk)


def _peak(out):
    return np.percentile(out[out > 0], 99.5) if (out > 0).any() else 1


def _peak_of(x, sr):
    if x.ndim > 1:
        x = x.mean(axis=1)
    hop = sr // RATE
    n = min(NF, len(x) // hop)
    fr = x[: n * hop].reshape(n, hop)
    out = np.zeros(NF)
    out[:n] = np.sqrt((fr.astype(np.float64) ** 2).mean(axis=1) + 1e-12)
    for i in range(1, NF):
        out[i] = max(out[i], out[i - 1] * np.exp(-1 / (RATE * 0.04)))
    return _peak(out)


def _norm(out, pk):
    db = 20 * np.log10(np.maximum(out / pk, 1e-6))
    v = np.clip((db + 36) / 36, 0, 1)          # 36 dB range below the stem's own peak -> 0..1
    return v


def pack(v):
    return "".join(chr(48 + int(round(x * 74))) for x in v)


env = {}
x, sr = sf.read(wav, always_2d=True)
env["mix"] = pack(env_of(x, sr, sf.read(os.path.join(MUS, S["file"]), always_2d=True)[0] if args.master else None))
names = ["kick", "clap", "snare", "hat", "ohat", "shaker", "tamb", "conga", "syndrum", "tom", "heart", "bass", "lead", "strings",
         "strings_lead", "guitar", "gtr2", "brass", "phone", "dial", "rip", "impact", "crash"]
for n in names:
    p = os.path.join(args.stems, n + ".wav")
    if os.path.exists(p):
        y, ysr = sf.read(p, always_2d=True)
        rp = os.path.join(args.ref_stems, n + ".wav") if args.ref_stems else None
        env[n] = pack(env_of(y, ysr, sf.read(rp, always_2d=True)[0] if rp and os.path.exists(rp) else None))
    else:
        print("  (no stem for", n, ")")

ev = {}
ev["kick"] = [{"t": round(t, 4), "p": 0, "d": 0, "v": 1} for t in S["kicks"]]
for k, L in S["events"].items():          # drum hits, stabs, rings, impacts: {t, v, (dur)}
    if k == "kick":
        continue
    ev[k] = [{"t": round(e["t"], 4), "p": 0, "d": round(e.get("dur", 0), 4), "v": round(e.get("v", 1), 3)} for e in L]
for k, L in S["notes"].items():
    ev[k] = [{"t": round(e["t"], 4), "p": e["midi"], "d": round(e["dur"], 4), "v": round(e["vel"], 3)} for e in L]
ev["beat"] = [{"t": b["t"], "p": b["beat"], "d": 0, "v": 1 if b["downbeat"] else 0.6} for b in S["beats"]]
ev["chord"] = [{"t": c["t"], "p": c["chord"], "d": 0, "v": 1} for c in S["chords"]]

bars = [b["t"] for b in S["bars"]] + [DUR]
sections = [{"name": s["name"], "t": s["t"], "bar": s["bar"] - 1, "desc": s["description"]} for s in S["sections"]]
freezes = [[s["t"], s["end"]] for s in S["stops"]]
accents = sorted([{"t": c["t"], "k": c["kind"], "s": c["strength"], "label": c["label"]} for c in S["cues"] if c["kind"] != "bar"], key=lambda a: a["t"])

BM = {"title": S["title"], "bpm": S["bpm"], "beat": S["beat_s"], "bar": S["bar_s"], "s16": S["s16_s"], "swing": S["swing_16th"],
      "duration": DUR, "bars": bars, "sections": sections, "freezes": freezes, "events": ev, "accents": accents,
      "title_t": S["title_accent_s"], "final_t": S["final_hit_s"], "narration": S["narration_window"],
      "envRate": RATE, "env": env}
out = os.path.join(FILM, "src", "beat_map.js")
with open(out, "w") as f:
    f.write("// generated by tools/make_beatmap.py from ../music/full/STOCKHOLM_CRIMINAL_DISCO_SYNC.json + stems; do not edit\n")
    f.write("'use strict';\nconst BM = " + json.dumps(BM, separators=(",", ":")) + ";\n")
print("wrote", out, os.path.getsize(out) // 1024, "KB;", len(env), "envelopes;", sum(len(v) for v in ev.values()), "events")

# ---- verify kick and clap times against onsets in the master (low band for kicks, 1-4 kHz for claps)
from scipy.signal import butter, sosfiltfilt
mono = x.mean(axis=1)


def onsets(lo, hi):
    sos = butter(4, [lo, hi], btype="band", fs=sr, output="sos")
    y = np.abs(sosfiltfilt(sos, mono))
    hop = 48
    e = y[: len(y) // hop * hop].reshape(-1, hop).max(axis=1)
    d = np.diff(e, prepend=e[0])
    return e, d, hop


def check(times, lo, hi):
    e, d, hop = onsets(lo, hi)
    errs = []
    for t in times:
        i0, i1 = int((t - 0.03) * sr / hop), int((t + 0.03) * sr / hop)
        if i0 < 1 or i1 >= len(d):
            continue
        j = i0 + int(np.argmax(d[i0:i1]))
        errs.append((j * hop / sr) - t)
    errs = np.array(errs)
    return len(errs), float(np.median(np.abs(errs)) * 1000), float((np.abs(errs) < 0.03).mean() * 100)


rep = ["# BEATMAP — STOCKHOLM SYNDROME - 1973", "",
       f"Generated by `tools/make_beatmap.py` from `music/full/STOCKHOLM_CRIMINAL_DISCO_SYNC.json` (written from the score by "
       f"`render_full.py`) and the stems. {S['bpm']} BPM, beat {S['beat_s']} s, bar {S['bar_s']} s, swing {S['swing_16th']}, {DUR} s.", "",
       "| layer | events checked | median abs error | within 30 ms |", "|---|---|---|---|"]
for name, times, lo, hi in [("kick", S["kicks"], 40, 120), ("clap", [e["t"] for e in S["events"]["clap"]], 1200, 4000)]:
    n, med, pct = check(times, lo, hi)
    rep.append(f"| {name} | {n} | {med:.1f} ms | {pct:.0f} % |")
    print(f"  onset check {name}: n={n} median {med:.1f} ms, {pct:.0f}% within 30 ms")
rep += ["", "Envelopes: 120 Hz, 36 dB range below each stem's own 99.5th-percentile level, packed as chars 48..122.", "",
        "Freezes (band stops): " + ", ".join(f"{a:.3f}-{b:.3f}" for a, b in freezes), "",
        "Sections: " + ", ".join(f"{s['name']} {s['t']:.3f}" for s in sections)]
open(os.path.join(FILM, "BEATMAP.md"), "w").write("\n".join(rep) + "\n")
