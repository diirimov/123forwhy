"""python3 render.py OUT v1 v2 v3 [--stems] : the finished previews, 48 kHz / 24 bit, 15.000 s"""
import sys, importlib, json, os, soundfile as sf
from rig import *
NAME = {"v1": "GOIANIA_V1_RADIOACTIVE_FUNK", "v2": "GOIANIA_V2_BLUE_TEMPTATION", "v3": "GOIANIA_V3_CESIUM_137"}


def run(m, out, stems=False):
    M = importlib.import_module("powder_" + m); D = M.song(); P = finish(D, M.CH, parts=True, **getattr(M, "DESK", {})); loop = getattr(M, "LOOP", False)
    if loop: P = {k: np.concatenate([v[: D.n - D.N] + v[D.N:], v[D.n - D.N: D.N]]) for k, v in P.items()}; D.n = D.N
    x = sum(P.values()); y, i = master(x, D.N, M.LUFS, M.CEIL, tone=getattr(M, "TONE", None)); k = int((.003 if loop else .006) * SR); y[-k:] *= np.linspace(1, 0, k)[:, None]
    r = rng("dither", m); y = y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23; os.makedirs(out, exist_ok=True); f = f"{out}/{NAME[m]}"; sf.write(f + ".wav", y, SR, subtype="PCM_24"); print(NAME[m], i, flush=True)
    if stems:
        s = f"{out}/stems/{NAME[m]}"; os.makedirs(s, exist_ok=True); P["premaster"] = x; g = min(1., .89 / max(np.abs(v[: D.N]).max() for v in P.values())); [sf.write(f"{s}/{k}.flac", v[: D.N] * g, SR, subtype="PCM_24") for k, v in P.items()]
        os.makedirs(f"{out}/cues", exist_ok=True); nb = int(D.length / D.beat) + 1; json.dump(dict(title=NAME[m], bpm=M.BPM, key=M.KEY, swing_16th=M.SW, duration_s=D.length, beats=[round(D.beat * j, 4) for j in range(nb) if D.beat * j < D.length], kicks=sorted(round(float(k), 4) for k in D.kicks), marks=sorted(D.marks, key=lambda z: z["t"]), notes={k: sorted(v, key=lambda z: z["t"]) for k, v in D.log.items()}, master=i), open(f"{out}/cues/{NAME[m]}_BEATS.json", "w"), indent=1, default=float)
    return D, P, y


if __name__ == "__main__":
    a = [q for q in sys.argv[1:] if not q.startswith("--")]
    for m in a[1:]: run(m, a[0], "--stems" in sys.argv)
