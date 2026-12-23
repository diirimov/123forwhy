"""python3 render.py a|b|c ... [--stems DIR] [--out DIR]   -> music (-12.5 LUFS) + beats json, then the delivered demo with the narrator (demo.py). Deterministic."""
import sys, os, json, importlib, time
import numpy as np, soundfile as sf
from floor import *
from studio import master
from dsp import filt
LUFS, CEIL = -12.5, -1.9; H = os.path.dirname(os.path.abspath(__file__))


def tone(x): return filt(filt(x, "peak", 300, .7, -1.2), "highshelf", 9000, .7, .5)


def render(k, out, stems=None):
    t0 = time.time(); M = importlib.import_module("glow_" + k); D = M.score(); lg = {}; st = mixdown(D, M.MIX, M.T, M.DLY, M.RIDES, lg); x = sum(st.values()); y, info = master(x, D.N, LUFS, CEIL, getattr(M, "TONE", tone)); f = int(.35 * SR); y[-f:] *= (np.cos(np.linspace(0, np.pi / 2, f)) ** 2)[:, None]
    os.makedirs(out, exist_ok=True); r = np.random.default_rng(7); y = y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23; p = f"{out}/{M.NAME}_MUSIC.wav"; sf.write(p, y, SR, subtype="PCM_24"); nb = int(D.length / D.beat) + 1
    json.dump(dict(title=M.TITLE, bpm=M.BPM, key=M.KEY, duration_s=D.length, grid_16ths=list(D.micro), final_hit_s=round(D.final_t, 4), sections=[dict(t=round(a, 4), name=b, what=c) for a, b, c in D.sections], chords=D.chords, beats=[dict(t=round(D.t(i // 4, 4 * (i % 4)), 4), bar=i // 4 + 1, beat=i % 4 + 1) for i in range(nb) if D.t(i // 4, 4 * (i % 4)) < D.length], kicks=sorted(round(a, 4) for a in D.kicks), notes=D.log, hits={a: sorted(set(b)) for a, b in D.on.items()}, master=info), open(f"{out}/{M.NAME}_BEATS.json", "w"), indent=1)
    if stems:
        d = f"{stems}/{k}"; os.makedirs(d, exist_ok=True); g = .5
        for a, b in {**st, "premaster": x}.items(): sf.write(f"{d}/{a}.flac", np.clip(b[:D.N] * g, -1, 1), SR, subtype="PCM_24")
    print(k, info, "%.0f s" % (time.time() - t0), "levels re kick", {a: b for a, b in lg.items() if a.startswith("fx_") or a == "boom"}, flush=True); return M, D, y


if __name__ == "__main__":
    a = sys.argv[1:]; o = a[a.index("--out") + 1] if "--out" in a else f"{H}/../music_only"; s = a[a.index("--stems") + 1] if "--stems" in a else None
    for k in [q for q in a if q in ("a", "b", "c")]: render(k, o, s)
