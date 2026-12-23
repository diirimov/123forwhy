"""Are the hooks really new? Compares every hook with every melodic layer of every earlier cue file, two ways:
    python3 be_similarity.py <folder of older *_BEATS.json files>
  head  - best overlap of (16th step, pitch) pairs between one bar of ours and any of the first four bars of theirs, over all
          transpositions; semitone neighbours count half. This is what an ear calls "that is the same tune": > 0.5 = rewrite it.
  run   - the longest identical run of intervals with identical rhythm.
(The first drafts of V1 and V2 scored 0.64 against Kuru and 0.57 against Toxic London on `head` and were thrown away.)"""
import glob
import json
import os
import sys

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "cues")
SKIP = ("bass", "chord", "sub", "drum", "kick", "pad", "voice", "stab", "harmony")


def tune(txt, start=0):
    names = dict(C=0, Db=1, D=2, Eb=3, E=4, F=5, Gb=6, G=7, Ab=8, A=9, Bb=10, B=11)
    return [{int(a.split(":")[0]): names[a.split(":")[1][:-1]] + 12 * int(a[-1]) + 12 for a in txt.split()}]


KNOWN = {"KURU": tune("0:D5 2:D5 3:Bb5 6:A5 8:G5 9:A5 10:F5"), "TETANUS": tune("0:E5 3:E5 6:E5 8:B5 12:A5 14:G5"),
         "TETANUS bar 2": tune("0:Gb5 2:G5 4:Gb5 6:Eb5 8:E5"), "TOXIC LONDON": tune("0:C5 2:C5 3:Db5 5:C5 6:Ab4 8:F4"),
         "JAKE LEG C": tune("0:A4 2:A4 3:C5 5:A4 7:Eb5 8:D5 10:C5 11:A4")}


def bars(notes, s16, n):
    out = [dict() for _ in range(n)]
    for e in notes:
        q = round(e["t"] / s16)
        if 0 <= q < 16 * n:
            b = out[q // 16]
            b[q % 16] = max(b.get(q % 16, 0), round(e["midi"]))
    return [b for b in out if len(b) > 3]


def head(a, b):
    best = 0
    for shift in (0, 8):                                   # their bar may start on our beat 3
        bb = {(k + shift) % 16: v for k, v in b.items()}
        for tr in range(-24, 25):
            s = sum({0: 1, 1: .5}.get(abs(a[k] + tr - bb[k]), 0) for k in a.keys() & bb.keys())
            best = max(best, s / max(len(a), len(b)))
    return round(best, 2)


def run(a, b):
    def line(x):
        k = sorted(x)
        return [(x[q] - x[p], q - p) for p, q in zip(k, k[1:])]
    a, b = line(a), line(b)
    best = 0
    for i in range(len(a)):
        for j in range(len(b)):
            k = 0
            while i + k < len(a) and j + k < len(b) and a[i + k] == b[j + k]:
                k += 1
            best = max(best, k)
    return best


ours = {}
for p in sorted(glob.glob(OUT + "/BORROWED_EYES_V*.json")):
    d = json.load(open(p))
    n = [e for l in (("hook",) if "hook" in d["notes"] else ("call", "copy")) for e in d["notes"][l]]
    ours[d["title"]] = bars(n, d["beat_s"] / 4, 4)
old = dict(KNOWN)
for p in sorted(glob.glob(os.path.join(sys.argv[1], "*_BEATS.json"))):
    d = json.load(open(p))
    if not isinstance(d.get("notes"), dict) or "bpm" not in d:
        continue
    for l, n in d["notes"].items():
        if not any(k in l.lower() for k in SKIP) and isinstance(n, list) and len(n) > 4 and isinstance(n[0], dict) and "midi" in n[0] and "t" in n[0]:
            old[os.path.basename(p)[:-11] + ":" + l] = bars(n, 15 / d["bpm"], 4)
for a, x in ours.items():
    r = sorted(((max((head(p, q) for p in x for q in y), default=0), max((run(p, q) for p in x for q in y), default=0), k) for k, y in old.items()), reverse=True)
    print(f"{a}: {len(old)} melodies. closest by head: {r[:3]}   longest run: {max(r, key=lambda z: z[1])[1:]}")
    print("   vs KURU", [v[:2] for v in r if v[2] == "KURU"], "TETANUS", [v[:2] for v in r if v[2] == "TETANUS"], "TOXIC", [v[:2] for v in r if v[2] == "TOXIC LONDON"],
          "| vs each other:", {b: max(head(p, q) for p in x for q in y) for b, y in ours.items() if b != a})
