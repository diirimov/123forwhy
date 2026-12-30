"""python3 tools/make_beats.py : the whole V2 song (first 25 s = the approved preview) as numbers for the picture -> src/ih_beats.js. Times in seconds, exactly as played; checked against the finished sound"""
import os, sys, json
import numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.normpath(H + "/../../music/previews"); Q = os.path.normpath(H + "/../../music/full"); sys.path[:0] = [Q + "/source", P + "/source"]
from hall_inst import line, grid, bw
import v2_full as V
C, Z = V.C, 61.0; r3 = lambda v: round(float(v), 4); B = range(C.bars); ok = lambda L: sorted(q for q in L if (q[0] if isinstance(q, list) else q) < Z)
N = lambda tab: ok([[r3(e["t"]), e["m"], r3(e["d"])] for b in B for e in line(C, b, tab.get(V.FORM[b], ""))])
op = [(-3, "14 1 B4 .85 | 15 1 G#4 .85"), (-2, V.VIOLIN[0]), (-1, "0 2 C5 .95 | 2 1 F5 .85 | 3 3 F5 1. ~ | 6 1 E5 .85 | 7 1 C5 .9 | 8 2 B4 .95 | 10 1 E5 .85 | 11 1 B4 1. | 12 1 G#4 .9 | 13 1 B4 .9 | 14 1 D5 .95 | 15 1 G#5 1.")]
J = json.load(open(Q + "/ITALIAN_HALL_V2_LAST_CHRISTMAS_DANCE_FULL_BEATS.json"))
G = dict(kicks=ok([r3(t) for t in V.KICKS]), claps=ok([r3(C.t(b, s)) for b in B for s in (4, 12)] + [r3(C.t(6, 20))]), violin=ok([[r3(e["t"]), e["m"], r3(e["d"])] for b, tx in op for e in line(C, b, tx) if e["t"] >= 0] + N(V.VIOLIN)), reeds=ok(json.load(open(Q + "/SCORE.json"))["reeds"]), fire=J["fire"], drop=J["drop_s"], dark=J["dark_drop"], words=[[w, a, b] for w, a, b in J["words"]], ikicks=[r3(C.t(b, s)) for b in (-2, -1) for s in (0, 4, 8, 12)])
mu, sr = sf.read(Q + "/ITALIAN_HALL_V2_LAST_CHRISTMAS_DANCE_FULL_INSTRUMENTAL.wav"); m = mu.mean(1); e = np.array([np.sqrt((m[max(0, int((i / 60 - .02) * sr)):int((i / 60 + .03) * sr)] ** 2).mean() + 1e-12) for i in range(3654)]); G["env"] = [r3(v) for v in np.clip(e / np.percentile(e, 97), 0, 1.2)]
lo = np.abs(bw(m, "low", 120, 4)); d = []
for t in G["kicks"]:
    if t < 60.5: i = int((t - .03) * sr); w = lo[i:i + int(.09 * sr)]; d.append(1000 * (np.argmax(w > .5 * w.max()) / sr - .03))
print("kicks %d; low end rises after the written time: median %.0f ms, %.0f..%.0f" % (len(d), np.median(d), min(d), max(d)))
open(H + "/../src/ih_beats.js", "w").write("// written by tools/make_beats.py from the score of the whole song: seconds. violin, reeds (accordion): [t, midi, seconds]; ikicks: soft kicks under the narrator; words [word, start, end]; env: loudness 60 times a second\nconst LAB_ = " + json.dumps(G) + ";\n")
bn = {0: "C", 1: "C#", 2: "D", 3: "D#", 4: "E", 5: "F", 6: "F#", 7: "G", 8: "G#", 9: "A", 10: "A#", 11: "B"}; nm = lambda q: bn[q % 12] + str(q // 12 - 1)
with open(H + "/../BEATS.md", "w") as f:
    f.write("# The song in beats (136 BPM, beat 0.441176 s). `bt(n)` = beat n counted from the DROP (3.800 s): bt(0) = 3.800; negative before it. The dark drop (17.035) is bt(30).\n\nNarrator: " + ", ".join("%s %.2f-%.2f" % tuple(w) for w in G["words"]) + f". FIRE shout at {G['fire']} (bt(28)); the band is silent 16.15-16.37, back on the half beat; dark drop {G['dark']}.\n\n| beat | seconds | violin | accordion |\n|---|---|---|---|\n")
    for n in range(-9, 130):
        a = 3.8 + n * 60 / 136; sel = lambda L: " ".join("%s@%.3f" % (nm(q[1]), q[0]) for q in L if a - .004 <= q[0] < a + .4371); f.write(f"| {n} | {a:.3f} | {sel(G['violin'])} | {sel(G['reeds'])} |\n")
print({k: len(v) for k, v in G.items() if isinstance(v, list)}, G["words"], G["fire"], G["dark"])
