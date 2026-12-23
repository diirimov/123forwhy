"""python3 jf_melody.py CUES_DIR [OTHER_CUES.json ...]: is any three-interval cell (pitch steps + rhythm) of a lead shared with
another version or with an approved soundtrack? KURU and TETANUS are typed in from their scores."""
import sys, json, glob, os
N = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
nn = lambda s: N[s[0]] + (s[1] == "#") - (s[1] == "b") + 12 * (int(s[-1]) + 1)
REF = {"KURU": [(0, "D5"), (2, "D5"), (3, "Bb5"), (6, "A5"), (8, "G5"), (9, "A5"), (10, "F5"), (16, "D5"), (18, "D5")],
       "TETANUS": [(0, "E5"), (3, "E5"), (6, "E5"), (8, "B5"), (12, "A5"), (14, "G5"), (16, "F#5"), (18, "G5"), (20, "F#5"), (22, "D#5"), (24, "E5")]}


def cells(seq, k=3):
    out = {}
    for i in range(len(seq) - k):
        a = tuple((seq[i + j + 1][1] - seq[i + j][1], round(seq[i + j + 1][0] - seq[i + j][0], 1)) for j in range(k)); out.setdefault(a, seq[i][0])
    return out


def lead(p):
    c = json.load(open(p)); b = 60 / c["bpm"] / 4; return [(round(z["t"] / b, 1), z["midi"]) for z in c["notes"].get("lead", []) if isinstance(z.get("midi"), (int, float))]


S = {k: [(a, nn(b)) for a, b in v] for k, v in REF.items()}; ours = {os.path.basename(p)[21:23]: lead(p) for p in sorted(glob.glob(sys.argv[1] + "/JUMPING*.json"))}
for p in sys.argv[2:]:
    try: S[os.path.basename(p)[:28]] = lead(p)
    except Exception as e: print("skip", p, e)
for k, v in ours.items():
    c = cells(v); r = {}
    for n, w in {**S, **{a: b for a, b in ours.items() if a != k}}.items():
        x = set(c) & set(cells(w))
        if x: r[n] = [(round(c[q] / 16 + 1, 2), q) for q in x][:3]
    print(k, "notes", len(v), "range", min(m for _, m in v), max(m for _, m in v), "shared cells:", r or "none")
