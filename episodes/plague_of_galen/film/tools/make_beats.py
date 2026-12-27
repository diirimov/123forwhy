"""python3 make_beats.py : the events of the approved song for the picture -> ../src/rm_beats.js. Grid and notes come from its score (../../music/previews/source/v2_fever.py, 136 BPM, drop on beat 10), the words from the
narrator's file, the loudness (env, 60 values a second) is measured in the approved WAV itself. Nothing is written to the sound."""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); S_ = H + "/../../music/previews/source"; sys.path.insert(0, S_); os.chdir(S_)
import re, v2_fever as m; from gal import line, grid
C = m.C; J = json.load(open("../cues/GALEN_V2_THE_BLACK_FEVER_BEATS.json")); R = lambda L: [round(float(v), 4) for v in L]; END = 21.
src = open("v2_fever.py").read(); T = eval(re.search(r"T = (\{-3: \"8 3 F#5.*?\})\n", src).group(1))
lead = [[round(e["t"], 4), e["m"], round(e["d"], 4), e["fl"]] for b in range(10) for e in line(C, b, m.LEAD[m.FORM[b]]) if e["t"] < END]; hint = [[round(max(e["t"], 0), 4), e["m"], round(e["d"], 4), e["fl"]] for b, tx in T.items() for e in line(C, b, tx)]
kicks = R(t for t in m.KICKS if t < END); claps = R(C.t(b, s) for b in range(10) for s in (4, 12) if C.t(b, s) < END); idrum = [[round(max(C.t(b, s), 0), 4), round(v, 2)] for b, g in {-3: "........8..6..7.", -2: "8..6..7..6.6..7.", -1: "8..6..7.66.6.7.7"}.items() for s, v in grid(g)]
darb = [[round(C.t(b, s), 4), round(v, 2)] for b in range(10) for s, v in grid(("...7..5.7..5..7.", "..67..5.7..5.677", "...7..5.7..5..7.", ".6.7.67.7..7..7.")[b % 4]) if C.t(b, s) < END]
horns = R(C.t(b, s) for b, L in ((1, (11, 14)), (3, (8, 11, 14)), (7, (0, 3, 6, 9, 12)), (9, (13, 14))) for s in L if C.t(b, s) < END)
x, sr = sf.read("../music_only/GALEN_V2_THE_BLACK_FEVER_MUSIC.wav"); q = x.mean(1); h = sr // 60; e = np.array([np.sqrt((q[max(0, i * h - 2 * h):i * h + 3 * h] ** 2).mean()) for i in range(len(q) // h)]); e = e / np.percentile(e, 90)
open(H + "/../src/rm_beats.js", "w").write("// written by tools/make_beats.py from the score and the approved WAV: seconds. lead (after the drop) and hint (under the narrator) = [time, midi, length, ornament] of the double pipe; idrum, darb = [time, strength] of the hand drums; words = the narrator's\nconst GB = " + json.dumps(dict(bpm=136, drop=round(C.drop, 4), kicks=kicks, claps=claps, lead=lead, hint=hint, idrum=idrum, darb=darb, horns=horns, words=J["words"], env=R(e)), separators=(",", ":")) + ";\n")
print("drop %.4f" % C.drop, "| kicks", kicks[:26], "| words", J["words"], "| hint", [(a, b) for a, b, *_ in hint]); print("lead", [(a, b) for a, b, *_ in lead if a < 15.2])
