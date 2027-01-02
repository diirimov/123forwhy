"""python3 tools/make_beats.py : src/pe_beats.js from the beat map of the full song (the picture reads nothing else about the music)"""
import json, os, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); M = H + "/../../music"
d = json.load(open(M + "/full_v2/cues/MALARIA_REVISED_V2_FULL_60S_BEATMAP.json")); E = d["events"]
g = lambda *k: [e for q in k for e in E.get(q, [])]
T = lambda *k: sorted({round(e["t"], 4) for e in g(*k)})
def notes(*k): return [[round(e["t"], 4), e.get("midi") or 0, round(e.get("dur") or .2, 3)] for e in sorted(g(*k), key=lambda e: e["t"])]
y, sr = sf.read(M + "/full_v2/MALARIA_SOUNDTRACK_REVISED_V2.wav"); y = y.mean(1); n = sr // 60
env = np.sqrt([np.mean(y[i:i + n] ** 2) for i in range(0, len(y), n)]); env = np.round(np.clip(env / np.percentile(env, 99), 0, 1), 2)
W = [("In", 0, .06), ("1880,", .06, .76), ("a", .76, .82), ("doctor", .82, 1.12), ("discovered", 1.12, 1.46), ("something", 1.46, 1.74), ("alive", 1.74, 2.12), ("inside", 2.23, 2.49), ("a", 2.49, 2.52), ("soldier's", 2.52, 2.96), ("blood.", 2.96, 3.28)]  # measured on the dry take
words = [[w, round(a + .04, 3), round(b + .04, 3)] for w, a, b in W]
LAB = dict(bpm=136, drop=round(8 * 60 / 136, 5), kicks=T("kick"), claps=T("clap"), stabs=T("stab"), cells=T("cell_burst"), heart=T("heart", "heartbeat"), words=words, slide=notes("lead", "motif"), harp=notes("reed"), env=env.tolist())
open(H + "/../src/pe_beats.js", "w").write("// written by tools/make_beats.py: seconds\nconst LAB_ = " + json.dumps(LAB, separators=(",", ":")) + ";\n")
print({k: (len(v) if isinstance(v, list) else v) for k, v in LAB.items()}, words)
