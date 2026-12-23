"""python3 ablate.py MODULE key[=dB][,key=dB] ... : renders the song once, re-mixes it per variant (in parallel), and asks the listeners"""
import sys, importlib, os, soundfile as sf
from multiprocessing import Pool
from studio import *
m = sys.argv[1]; M = importlib.import_module(m); T = os.environ.get("TMPD", "/tmp/dd_abl"); os.makedirs(T, exist_ok=True); D = M.song()


def one(v):
    P = dict(M.P)
    for q in v.split(","):
        if q and q != "base": k, *g = q.split("="); P[k] = float(g[0]) if g else -80.
    x = M.finish(D, P); y, i = master(x, D.N, M.LUFS, M.CEIL, tone=getattr(M, "TONE", None)); p = f"{T}/{m}~{v}.wav"; sf.write(p, y, SR, subtype="PCM_24"); return p


if __name__ == "__main__":
    vs = ["base"] + sys.argv[2:]
    with Pool(4) as P_: ps = P_.map(one, vs, chunksize=1)
    import ears; ears.report(ps)
