"""python3 tools/make_beats.py : the score of the full song as numbers for the picture -> src/fl_beats.js. Times in seconds, exactly as played (swing .60); checked against the finished sound"""
import os, sys, json
import numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.normpath(H + "/../../music/full"); sys.path.insert(0, P + "/source")
from flu import line, grid, bw
import full_swing as V
C, r3, Z = V.C, lambda v: round(float(v), 4), 60.0; B = range(32); ok = lambda L: sorted(q for q in L if (q[0] if isinstance(q, list) else q) < Z)
notes = lambda tab, form=V.FORM: ok([[r3(e["t"]), e["m"], r3(e["d"])] for b in B for e in line(C, b, tab.get(form[b], ""))])
G = dict(kicks=ok([r3(t) for t in V.KICKS]), claps=ok([r3(C.t(b, s)) for b in B for s in (4, 12)]), lead=notes(V.LEAD), clar=notes(V.CLAR), solo=notes(V.PIANO), bone=notes(V.BONE), alto=notes(V.ALTO), bass=ok([[r3(e["t"]), e["m"], r3(e["d"])] for b in B for e in line(C, b, V.BASS[V.LINE[V.FORM[b]]]) if "g" not in e["fl"]]),
         brass=ok([[r3(C.t(b, s)), r3(C.d(b, s, l))] for b in B for s, l, *_ in V.HITS.get(V.FORM[b], ())] + [[r3(C.t(0)), .34]]), rolls=ok([r3(C.t(b, 12)) for b in B if V.FORM[b] in (3, 7, 11, 15, 19, 23, 27, 31)]))
i_tpt = [[r3(e["t"]), e["m"] - (12 if b == -2 else 0), r3(e["d"])] for b, tx in ((-2, V.UP), (-1, V.LEAD[1])) for e in line(C, b, tx)]; G["hint"] = i_tpt; G["snaps"] = [r3(C.t(b, s)) for b in (-2, -1) for s in (4, 12)]
J = json.load(open(P + "/cues/SPANISH_FLU_FULL_SOUNDTRACK_BEATS.json")); W = json.load(open(P + "/narration/narration.json"))["words"]; off = J["narrator"][0] - json.load(open(P + "/narration/narration.json"))["start"]; G["words"] = [[w, r3(a + off), r3(b + off)] for w, a, b in W]
mu, sr = sf.read(P + "/SPANISH_FLU_FULL_MUSIC_ONLY.wav"); m = mu.mean(1); e = np.array([np.sqrt((m[max(0, int((i / 60 - .02) * sr)):int((i / 60 + .03) * sr)] ** 2).mean() + 1e-12) for i in range(3601)]); G["env"] = [r3(v) for v in np.clip(e / np.percentile(e, 97), 0, 1.2)]
lo = np.abs(bw(m, "low", 120, 4)); d = []
for t in G["kicks"]:
    if t < 59.5: i = int((t - .03) * sr); w = lo[i:i + int(.09 * sr)]; d.append(1000 * (np.argmax(w > .5 * w.max()) / sr - .03))
print("kicks %d; low end rises after the written time: median %.0f ms, %.0f..%.0f" % (len(d), np.median(d), min(d), max(d)))
open(H + "/../src/fl_beats.js", "w").write("// written by tools/make_beats.py from the score of the full song: seconds. clar, solo, bone: clarinet, piano, trombone when they have the tune. lead, alto (clarinet), bass, hint (trumpet under the narrator): [t, midi, seconds]; brass: [t, seconds]; words [word, start, end]; env: loudness 60 times a second\nconst LAB_ = " + json.dumps(G) + ";\n"); print({k: len(v) for k, v in G.items()}, G["words"])
