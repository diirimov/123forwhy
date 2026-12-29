"""python3 render.py [v1 v2 v3] [--tmp DIR] [--pack] : renders the previews (all three side by side). --pack writes the recordings used to ../samples, so a rebuild needs no download"""
import sys, importlib, studio, samp
from concurrent.futures import ProcessPoolExecutor
def go(a):
    n, tmp = a; m = importlib.import_module("song_" + n); D, LV, FX, STEMS, kw = m.song(); studio.deliver(D, studio.mix(D, LV, FX, **kw), STEMS, tmp=tmp); return samp.USED, samp.NEED
if __name__ == "__main__":
    a = sys.argv[1:]; tmp = a[a.index("--tmp") + 1] if "--tmp" in a else None; V = [x for x in a if x in ("v1", "v2", "v3")] or ["v1", "v2", "v3"]
    with ProcessPoolExecutor(3) as p: R = list(p.map(go, [(v, tmp) for v in V]))
    if "--pack" in a:
        U = {}
        for u, n in R:
            for k, s in u.items(): U.setdefault(k, set()).update(s)
            for k, x in n.items(): samp.NEED[k] = max(samp.NEED.get(k, 0), x)
        samp.pack(U); print(len(U), "instruments packed")
