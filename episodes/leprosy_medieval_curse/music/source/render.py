"""python3 render.py v1 v2 v3 [--stems] [--db] [--tmp]   ->  ../LEPROSY_V*.wav (48 kHz, 24 bit, 60.000 s) + ../beatmaps/*.json. One process per song.
--db: drums and bass only. --tmp: into $LEP_TMP instead of the delivery folder. --stems: every bus as float WAV in $LEP_TMP/stems."""
import sys, os, json, importlib, time
import numpy as np, soundfile as sf
from studio import SR, master
import samp
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); TMP = os.environ.get("LEP_TMP", "/tmp/leprosy")


def run(x, only=None, stems=False, out=OUT):
    from lep import mixdown
    t0 = time.time(); m = importlib.import_module(f"song_{x}"); samp.reset(); D = m.song(only); t1 = time.time(); P = mixdown(D, m.T, m.FX, getattr(m, "INTRO", None), getattr(m, "IBARS", 2), getattr(m, "RIDES", None)); P = m.post(P, D) if hasattr(m, "post") else P
    mix = sum(P.values()); t2 = time.time(); y, info = master(mix, D.N, m.LUFS, m.CEIL, getattr(m, "TONE", None), **getattr(m, "MASTER", {})); k = int(.03 * SR); y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None] ** 2; y[:48] *= np.linspace(0, 1, 48)[:, None]
    r = np.random.default_rng(7); y = np.clip(y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23, -1, 1); f = f"{out}/{m.NAME}{'_DB' if only else ''}.wav"; os.makedirs(out, exist_ok=True); sf.write(f, y, SR, subtype="PCM_24")
    if stems:
        d = f"{TMP}/stems/{m.NAME}{'_DB' if only else ''}"; os.makedirs(d, exist_ok=True); [os.remove(f"{d}/{q}") for q in os.listdir(d)]; [sf.write(f"{d}/{b}.wav", v[:D.N], SR, subtype="FLOAT") for b, v in P.items()]
    if not only:
        os.makedirs(f"{out}/beatmaps", exist_ok=True); n = int(round(D.length / D.beat)); json.dump(dict(file=f"{m.NAME}.wav", bpm=m.BPM, key=m.KEY, swing_16th=m.SW, length_s=D.length, seconds_per_bar=round(4 * D.beat, 5), beats=[dict(n=k + 1, t=round(k * D.beat, 4), bar=k // 4 + 1, beat=k % 4 + 1) for k in range(n)], downbeats=[round(D.t(b), 4) for b in range(-(-n // 4))], sections=[dict(name=nm, bars=[a_ + 1, z_], t0=round(D.t(a_), 4), t1=round(D.t(z_), 4)) for a_, z_, nm in m.CHECK] + ([dict(name="last chord", bars=[m.CHECK[-1][1] + 1] * 2, t0=round(D.t(m.CHECK[-1][1]), 4), t1=D.length)] if D.t(m.CHECK[-1][1]) < D.length - .01 else []), cues=sorted(D.marks, key=lambda q: q["t"]), kicks=[round(k, 4) for k in sorted(D.kicks)], notes=D.log), open(f"{out}/beatmaps/{m.NAME}_BEATMAP.json", "w"), indent=0)
    print(m.NAME, info, "notes %.0f mix %.0f master %.0f s" % (t1 - t0, t2 - t1, time.time() - t2)); return f


if __name__ == "__main__":
    a = [q for q in sys.argv[1:] if not q.startswith("--")]
    if len(a) > 1:
        import subprocess
        sys.exit(max(p.wait() for p in [subprocess.Popen([sys.executable, __file__, x] + [q for q in sys.argv[1:] if q.startswith("--")]) for x in a]))
    run(a[0], "db" if "--db" in sys.argv else None, "--stems" in sys.argv, TMP if "--tmp" in sys.argv or "--db" in sys.argv else OUT)
