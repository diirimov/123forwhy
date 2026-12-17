"""MEDIEVAL LEPROSY hooks V2 -- melody lab: the three V2 hooks against every earlier hook (including the rejected Lake Nyos
previews and the rejected V1 Leprosy hooks), by pitch contour AND by rhythm, so no melody or rhythm cell is recycled.

  sim_pitch_*   1 - normalised edit distance of the first 10 intervals (0 = unrelated, 1 = identical contour)
  sim_rhythm_*  Jaccard overlap of the onset steps within the first bar (1 = the same rhythm)
  distinct / range / repeats / gapfill / synco / first2s: memorability heuristics (they inform, they do not decide)
"""
import json
import numpy as np
import os
from v2 import n

HERE = os.path.dirname(os.path.abspath(__file__))

PREVIOUS = {   # (pitches, onset steps of the first bar) of earlier hooks, from their scores
    "dancing_plague": ("D5 C5 A4 G4 A4 D4 F4 G4 F4 E4 C4", [0, 3, 4, 6, 8, 12, 14]),
    "kuru_v2": ("D5 D5 Bb5 A5 G5 A5 F5 G5 F5 E5 D5 C5 D5 E5", [0, 2, 3, 6, 8, 9, 10]),
    "tetanus": ("E5 E5 E5 B5 A5 G5 F#5 G5 F#5 D#5 E5", [0, 3, 6, 8, 12, 14]),
    "nuns": ("D5 A4 D5 Eb5 D5 C#5 D5 A4 F5 E5 D5 C#5 Bb4 A4", [0, 3, 6, 8, 10, 11, 12, 14]),
    "ptsd_b": ("A4 G#4 A4 F4 E4 D4 E4 F4 E4 G#4 B4", [0, 2, 3, 6, 8, 11, 14]),
    "egypt_a": ("D5 Eb5 F#5 G5 F#5 Eb5 D5", [0, 3, 6, 8, 12]),
    "lake_A_rejected": ("D5 A5 A5 F5 A5 C6 A5 G5 F5", [0, 2, 3, 5, 6, 8, 10, 11, 13]),
    "lake_B_rejected": ("D6 D6 F6 D6 C6 Bb5 C6 G5", [3, 4, 6, 8, 9, 10, 12, 14]),
    "lake_C_rejected": ("F3 F4 C4 Ab3 F4 G4", [0, 3, 6, 9, 12, 14]),
    "lep_v1_1_call": ("A5 A5 E5 C6 B5 Bb5 G5 G5 D5 B5 A5 Ab5", [0, 2, 3, 4, 6, 7]),
    "lep_v1_1_answer": ("A4 B4 C5 E5 D5 C5", [8, 9, 10, 12, 13, 14]),
    "lep_v1_2_riff": ("F#4 F#4 C#5 F#4 F#4 D5 F#4 F#4 C#5 E5 C#5 G4", [0, 1, 3, 4, 5, 7, 8, 9, 11, 12, 14, 15]),
    "lep_v1_2_lead": ("C#6 D6 C#6 A5 A5 G5 F#5", [2, 8, 10, 14]),
    "lep_v1_3_tune": ("A5 F#5 D5 A5 F#5 D5 E5 F#5 G5 A5 B5 A5", [0, 1, 2, 4, 5, 6, 8, 9, 10, 11, 12, 14]),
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


def metrics(notes, bar_s):
    ms = [x["m"] for x in notes]
    st = [x["s"] for x in notes]
    iv = intervals(ms)
    gap = sum(1 for k in range(len(iv) - 1) if abs(iv[k]) >= 4 and np.sign(iv[k + 1]) == -np.sign(iv[k])
              and abs(iv[k + 1]) <= 2)
    leaps = sum(1 for x in iv if abs(x) >= 4)
    on1 = {int(s) for s in st if s < 16}
    r = dict(notes=len(ms), distinct=len(set(ms)), range=max(ms) - min(ms), repeats=sum(1 for x in iv if x == 0),
             gapfill=f"{gap}/{leaps}", synco=round(sum(1 for s in st if int(s) % 2 == 1) / len(st), 2),
             first2s=sum(1 for s in st if s * bar_s / 16 < 2.0), onsets_bar1=sorted(on1))
    for k, (pv, rh) in PREVIOUS.items():
        a, b = intervals(ms)[:10], intervals([n(x) for x in pv.split()])[:10]
        r["sim_pitch_" + k] = round(1 - edit(a, b) / max(len(a), len(b)), 2)
        r["sim_rhythm_" + k] = round(len(on1 & set(rh)) / len(on1 | set(rh)), 2)
    return r


def from_cues(v, track, bars=2):
    c = json.load(open(os.path.join(HERE, "..", "cues", f"{v}_CUES.json")))
    db = c["downbeats"]
    out = []
    for nt in c["notes"]:
        if nt["track"] != track or nt["t"] >= db[bars]:
            continue
        b = max([i for i in range(bars) if db[i] <= nt["t"] + 0.02] or [0])
        step = max(0, round((nt["t"] - db[b]) / (c["bar_s"] / 16)))
        out.append(dict(s=b * 16 + step, m=nt["midi"]))
    return out, c["bar_s"]


def main():
    out = {}
    for name, v, trk in (("1 pipe topline", "1", "pipe"), ("1 lute riff", "1", "lute"), ("2 fiddle cycle", "2", "fiddle"),
                         ("2 gurdy chant", "2", "gurdy"), ("3 festival tune", "3", "pipe")):
        nts, bs = from_cues(v, trk)
        out[name] = metrics(nts, bs)
    worst = max((v, k, h) for k, r in out.items() for h, v in r.items() if h.startswith("sim_"))
    out["_max_similarity"] = dict(value=worst[0], hook=worst[1], against=worst[2])
    print(json.dumps(out, indent=1))
    return out


if __name__ == "__main__":
    json.dump(main(), open(os.path.join(HERE, "..", "melody_lab.json"), "w"), indent=1)
