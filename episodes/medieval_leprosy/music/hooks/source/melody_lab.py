"""MEDIEVAL LEPROSY -- melody lab: the three hooks against every earlier hook (including the rejected Lake Nyos
previews), by pitch contour AND by rhythm, so no melody or rhythm cell is recycled.

  sim_pitch_*   1 - normalised edit distance of the first 10 intervals (0 = unrelated, 1 = identical contour)
  sim_rhythm_*  Jaccard overlap of the onset steps within the first bar (1 = the same rhythm)
  distinct / range / repeats / gapfill / synco / first2s: memorability heuristics (they inform, they do not decide)
"""
import json
import numpy as np
from song import n
from players import mel
import score_1 as O1, score_2 as O2, score_3 as O3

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


def two_bars(a, b):
    return mel(a) + [dict(x, s=x["s"] + 16) for x in mel(b)]


def main():
    out = {
        "1 recorder call (Am, G)": metrics(two_bars(O1.CALL["Am"], O1.CALL["G"]), 240 / O1.BPM),
        "1 strumstick answer (Am)": metrics(mel(O1.ANS["Am"]), 240 / O1.BPM),
        "2 fiddle riff (F#m)": metrics(mel(O2.RIFF["F#m"]), 240 / O2.BPM),
        "2 recorder lead (A, B)": metrics(two_bars(O2.LEAD_A, O2.LEAD_B), 240 / O2.BPM),
        "3 festival tune (D, A7)": metrics(two_bars(O3.TUNE["D"], O3.TUNE["A7"]), 240 / O3.BPM),
    }
    worst = max((v, k, h) for k, r in out.items() for h, v in r.items() if h.startswith("sim_"))
    out["_max_similarity"] = dict(value=worst[0], hook=worst[1], against=worst[2])
    print(json.dumps(out, indent=1))
    return out


if __name__ == "__main__":
    json.dump(main(), open("../melody_lab.json", "w"), indent=1)
