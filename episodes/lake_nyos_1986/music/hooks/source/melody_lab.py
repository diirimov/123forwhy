"""THE KILLER LAKE -- melody lab: score every candidate hook with simple, explicit memorability heuristics and
check it against the hooks of earlier episodes so no melody is recycled.

Heuristics (they inform, they do not decide; the choice is argued in CANDIDATES.md):
  distinct   number of different pitches (4-6 is easiest to remember)
  range      semitones from lowest to highest note (<= 10 is singable)
  repeats    notes that repeat the previous pitch (the 'stutter' that made Tetanus and Kuru stick)
  gapfill    leaps (>= 4 semitones) answered by a step in the opposite direction
  synco      share of onsets off the 8th-note grid (odd 16ths)
  first2s    onsets in the first 2 seconds of the preview
  sim_*      similarity to an earlier hook: 1 - normalised edit distance of the interval sequence (0 = unrelated,
             1 = identical shape); anything above ~0.5 would be a recycled contour
"""
import json
import numpy as np
from song import n
from players import mel
import score_a as A, score_b as B, score_c as C

PREVIOUS = {   # pitch sequences of earlier hooks (from their READMEs / scores)
    "kuru_v2": "D5 D5 Bb5 A5 G5 A5 F5 G5 F5 E5 D5 C5 D5 E5",
    "tetanus": "E5 E5 E5 B5 A5 G5 F#5 G5 F#5 D#5 E5",
    "ptsd_b": "A4 G#4 A4 F4 E4 D4 E4 F4 E4 G#4 B4",
    "egypt_a": "D5 Eb5 F#5 G5 F#5 Eb5 D5",
    "nuns": "D5 F5 E5 D5 A4 Bb4 A4 G4 F4 E4 D4",
}


def intervals(ms):
    return [b - a for a, b in zip(ms, ms[1:])]


def edit(a, b):
    d = np.zeros((len(a) + 1, len(b) + 1))
    d[:, 0] = np.arange(len(a) + 1)
    d[0, :] = np.arange(len(b) + 1)
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            d[i, j] = min(d[i - 1, j] + 1, d[i, j - 1] + 1, d[i - 1, j - 1] + (0 if a[i - 1] == b[j - 1] else 1))
    return d[-1, -1]


def sim(ms, ref):
    a, b = intervals(ms)[:10], intervals(ref)[:10]
    return round(1 - edit(a, b) / max(len(a), len(b)), 2)


def metrics(notes, bar_s):
    ms = [x["m"] for x in notes]
    st = [x["s"] for x in notes]
    iv = intervals(ms)
    gap = sum(1 for k in range(len(iv) - 1) if abs(iv[k]) >= 4 and np.sign(iv[k + 1]) == -np.sign(iv[k]) and abs(iv[k + 1]) <= 2)
    leaps = sum(1 for x in iv if abs(x) >= 4)
    r = dict(notes=len(ms), distinct=len(set(ms)), range=max(ms) - min(ms),
             repeats=sum(1 for x in iv if x == 0), gapfill=f"{gap}/{leaps}",
             synco=round(sum(1 for s in st if int(s) % 2 == 1) / len(st), 2),
             first2s=sum(1 for s in st if s * bar_s / 16 < 2.0))
    for k, v in PREVIOUS.items():
        r["sim_" + k] = sim(ms, [n(x) for x in v.split()])
    return r


def main():
    out = {}
    for cid, spec in A.CALLS.items():
        out[f"A cand{cid}" + (" (chosen)" if cid == 1 else "")] = metrics(mel(spec), A.Song if False else 60 / A.BPM * 4)
    for cid in (1, 2, 3):
        q = B.HOOK["Q"] if cid == 1 else B.CANDS[cid]["Q"]
        a = B.HOOK["A"] if cid == 1 else B.CANDS[cid]["A"]
        out[f"B cand{cid}" + (" (chosen)" if cid == 1 else "")] = metrics(mel(q) + [dict(x, s=x["s"] + 16) for x in mel(a)], 60 / B.BPM * 4)
    for cid in (1, 2, 3):
        steps = C.MSTEPS if cid == 1 else C.CANDS[cid]["steps"]
        names = C.MOTIF["Fm"] if cid == 1 else C.CANDS[cid]["Fm"]
        out[f"C wood cand{cid}" + (" (chosen)" if cid == 1 else "")] = metrics(
            [dict(s=s, l=2, m=n(nm)) for s, nm in zip(steps, names)], 60 / C.BPM * 4)
    out["C flute: the gas line"] = metrics(mel(C.FL[4]), 60 / C.BPM * 4)
    print(json.dumps(out, indent=1))
    return out


if __name__ == "__main__":
    json.dump(main(), open("../melody_lab.json", "w"), indent=1)
