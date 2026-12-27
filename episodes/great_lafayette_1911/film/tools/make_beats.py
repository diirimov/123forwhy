"""python3 tools/make_beats.py : the full song (music/full) as numbers for the picture -> src/ji_beats.js. Notes and strokes from the score, loudness from the finished WAV. Everything before 0:15 stays exactly as in the approved opening (../film/src/ji_beats.js): only what comes after is added"""
import os, sys, json
import numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.normpath(H + "/../../music/full"); sys.path.insert(0, P + "/source"); os.environ.setdefault("JIAO_PACK", "/nonexistent")
import v1_full as F, v1_dynasty as V
from jq import line, grid, Clock, bw
C = F.C; s = open(H + "/../../film/src/ji_beats.js").read(); G = json.loads(s[s.index("const GB = ") + 11:].strip().rstrip(";")); T0, Z = 15.0, 60.0; r3 = lambda v: round(float(v), 3)
def add(k, L): G[k] = [q for q in G[k] if (q[0] if isinstance(q, list) else q) < T0] + [q for q in sorted(L, key=lambda q: q[0] if isinstance(q, list) else q) if T0 <= (q[0] if isinstance(q, list) else q) < Z]
notes = lambda D, bars=range(31): [[r3(e["t"]), e["m"], r3(e["d"])] for b in bars for e in line(C, b, D.get(b, ""))]; old = {b: V.LEAD[V.FORM[b]] for b in range(5, 8)}
add("kicks", [r3(t) for t in F.KICKS]); add("claps", [r3(C.t(b, s)) for b in range(5, 31) for s in (4, 12) if (b, s) not in F.AIR and C.t(b, s) < Z]); add("lead", notes({**old, **F.LEAD})); add("dizi", notes({**{b: V.FLUTE.get(V.FORM[b], "") for b in range(5, 8)}, **F.FLUTE, **F.XIAO})); add("reply", notes({**{b: V.REPLY.get(V.FORM[b], "") for b in range(5, 8)}, **F.REPLY}))
tang = [[r3(C.t(b, s)), r3(v)] for b in range(5, 31) for s, v in grid(F.TANG.get(b, "...4..6....5..7." if b % 4 != 3 else "...4..6...5.6789"))]; add("tang", tang); add("staff", [t for t, v in tang if v > .7])
add("choir", [[r3(C.t(b, 8 * h)), 0, r3(C.d(b, 8 * h, 8))] for b in range(5, 31) for h in (0, 1) if b < 8 or b in F.VOX or b in F.SING]); add("bass", [r3(C.t(b, s)) for b in range(5, 31) for s in (2, 6, 10, 14) if (b, 12) not in F.AIR or s < 12])
add("hits", [r3(C.t(b)) for b in (8, 12, 15, 19, 23, 26, 28, 29)] + [r3(C.t(7, 2))])
G["crawl"] = [[r3(C.t(b, s)), (b - 15) * 2 + s // 8] for b in range(15, 19) for s in (0, 2, 3, 5, 6, 7, 8, 10, 11, 13, 14, 15)]                 # the climbing figure: time, step of the scale (0..7)
G["bell"] = notes(F.BELL); G["xun"] = notes(F.XUN); G["sing"] = notes(F.SING); G["air"] = [r3(C.t(*q)) for q in sorted(F.AIR)]                    # air = the two beats without a kick
G["sections"] = {n: r3(C.t(b)) for n, b in (("field", 8), ("swell", 12), ("crawl", 15), ("heart", 19), ("lamp", 23), ("all", 26), ("beriberi", 28))}
mu, sr = sf.read(P + "/JIAO_QI_FULL_V1_MUSIC.wav"); n = int(Z * 60) + 2; e = np.array([np.sqrt((mu[max(0, int((i / 60 - .02) * sr)):int((i / 60 + .03) * sr)] ** 2).mean() + 1e-12) for i in range(n)]); ref = np.percentile(e[: 15 * 60 + 2], 92); G["env"] = G["env"][: 15 * 60] + [round(float(min(v / ref, 1.3)), 2) for v in e[15 * 60:]]
# does the score sit on the sound? every kick of the score against the first deep rise in the finished music
lo = np.abs(bw(mu.mean(1), "low", 110, 4)); k = int(.002 * sr); ev = lo[: len(lo) // k * k].reshape(-1, k).max(1); off = []
for t in G["kicks"]: i = int((t - .03) / .002); w = ev[max(i, 0):i + 45]; off.append((np.argmax(w > .5 * w.max()) * .002 - .03) * 1000)
print("kicks %d, first deep rise after the written time: median %.0f ms, middle 90%% %.0f..%.0f ms" % (len(off), np.median(off), np.percentile(off, 5), np.percentile(off, 95)))
open(H + "/../src/ji_beats.js", "w").write("// written by tools/make_beats.py from the score and the finished WAV (JIAO_QI_FULL_V1): seconds. lead (guzheng), hint (guzheng under the narrator), dizi (flutes), reply (pipa), bell, xun, sing = [time, midi, length]; crawl = [time, scale step 0..7]; tang, idrum (temple drum) = [time, strength]; hits = big accents; air = the two beats without a kick; words = the narrator's words\nconst GB = " + json.dumps(G, separators=(",", ":")) + ";\n")
os.makedirs(P + "/cues", exist_ok=True); json.dump({"name": "JIAO_QI_FULL_V1", "bpm": 134, "beat_s": 60 / 134, "duration_s": 60.0, "beats": [r3(i * 60 / 134) for i in range(134)], "downbeats": [r3(C.t(b)) for b in range(-3, 31)], **{k: v for k, v in G.items() if k not in ("bpm", "env")}}, open(P + "/cues/JIAO_QI_FULL_V1_BEATMAP.json", "w")); print({k: len(v) for k, v in G.items() if isinstance(v, (list, dict))})
