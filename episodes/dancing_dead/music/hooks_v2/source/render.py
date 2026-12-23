"""python3 render.py OUT v4_funk v5_house v6_yano : the finished previews (48 kHz, 24 bit, 15.000 s)"""
import sys, importlib, json, os, soundfile as sf
from studio import *
NAME = {"v4_funk": "DANCING_DEAD_V4_BRAZILIAN_FUNK", "v5_house": "DANCING_DEAD_V5_CLUB_HOUSE", "v6_yano": "DANCING_DEAD_V6_AFRO_DANCE"}


def run(m, out):
    M = importlib.import_module(m); D = M.song(); x = M.finish(D); loop = getattr(M, "LOOP", False); wrap = lambda v: np.concatenate([v[: D.n - D.N] + v[D.N:], v[D.n - D.N:]]) if loop else v; x = wrap(x); y, i = master(x, D.N, M.LUFS, M.CEIL, tone=getattr(M, "TONE", None)); k = int(.004 * SR); y[-k:] *= 1. if loop else np.linspace(1, 0, k)[:, None]
    r = rng("dither", m); y = y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23; os.makedirs(out, exist_ok=True); sf.write(f"{out}/{NAME[m]}.wav", y, SR, subtype="PCM_24"); stems = {k: wrap(v) for k, v in M.finish(D, parts=True).items()}; vo = lambda z: 20 * np.log10(np.sqrt(np.mean(bp(z, 300, 4000) ** 2)) + 1e-9); rest = sum(v for k, v in stems.items() if k not in ("voice", "space")); lv = []
    for q in D.log.get("voice", []): a = int(q["t"] * SR); b = a + int(min(q["dur"], .22) * SR); lv.append(round(float(vo(stems["voice"][a:b]) - vo(rest[a:b])), 1))
    print(NAME[m], i, "| voice over the band, dB:", lv, flush=True)
    if "--stems" in sys.argv:
        s = f"{out}/stems/{NAME[m]}"; os.makedirs(s, exist_ok=True); g = min(1., .89 / max(np.abs(v[: D.N]).max() for v in [x, *stems.values()])); [sf.write(f"{s}/{k}.flac", v[: D.N] * g, SR, subtype="PCM_24") for k, v in {**stems, "premaster": x}.items()]
    os.makedirs(f"{out}/cues", exist_ok=True); nb = int(D.length / D.beat) + 1; json.dump(dict(title=NAME[m], bpm=M.BPM, swing_16th=M.SW, duration_s=D.length, beats=[round(D.beat * j, 4) for j in range(nb) if D.beat * j < D.length], kicks=sorted(round(float(k), 4) for k in D.kicks), marks=sorted(D.marks, key=lambda z: z["t"]), notes={k: sorted(v, key=lambda z: z["t"]) for k, v in D.log.items()}, master=i), open(f"{out}/cues/{NAME[m]}_BEATS.json", "w"), indent=1, default=float); return D, x


if __name__ == "__main__":
    for m in [q for q in sys.argv[2:] if not q.startswith("--")]: run(m, sys.argv[1])
