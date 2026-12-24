"""python3 render.py a b c [--stems] [--db] [--tmp]   ->  ../THE_REAL_VICE_CITY_*.wav (48 kHz, 24 bit) + ../cues/*_BEATS.json. One process per song.
--db: drums and bass only. --tmp: into $VICE_TMP instead of the delivery folder. --stems: every bus as float WAV in $VICE_TMP/stems."""
import sys, os, json, importlib, time
import numpy as np, soundfile as sf
from studio import SR, master
import samp
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); TMP = os.environ.get("VICE_TMP", "/tmp/vice")


def run(x, only=None, stems=False, out=OUT):
    from vice import mixdown
    t0 = time.time(); m = importlib.import_module(f"song_{x}"); samp.reset(); D = m.song(only); P = mixdown(D, m.T, m.FX, getattr(m, "INTRO", None), m.DROP, getattr(m, "RIDES", None), getattr(m, "IGAIN", 0.)); P = m.post(P, D) if hasattr(m, "post") else P; mix = sum(P.values())
    y, info = master(mix, D.N, m.LUFS, m.CEIL, getattr(m, "TONE", None)); k = int(getattr(m, "FADE", .5) * SR); y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None] ** 2
    r = np.random.default_rng(7); y = np.clip(y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23, -1, 1); f = f"{out}/{m.NAME}{'_DB' if only else ''}.wav"; os.makedirs(out, exist_ok=True); sf.write(f, y, SR, subtype="PCM_24")
    if stems:
        d = f"{TMP}/stems/{m.NAME}{'_DB' if only else ''}"; os.makedirs(d, exist_ok=True); [os.remove(f"{d}/{q}") for q in os.listdir(d)]; [sf.write(f"{d}/{b}.wav", v[:D.N], SR, subtype="FLOAT") for b, v in P.items()]
    if not only:
        os.makedirs(f"{out}/cues", exist_ok=True); json.dump(dict(file=f"{m.NAME}.wav", bpm=m.BPM, swing_16th=m.SW, bars=[round(D.t(b), 4) for b in range(len(m.BARS))], bar_lengths_16ths=m.BARS, drop=round(D.t(m.DROP), 4), final_hit=round(D.t(*m.END), 4), length=m.LENGTH, beats=[round(k * D.beat, 4) for k in range(int(D.length / D.beat + .01))], cues=sorted(D.marks, key=lambda q: q["t"]), kicks=[round(k, 4) for k in sorted(D.kicks)], notes=D.log), open(f"{out}/cues/{m.NAME}_BEATS.json", "w"), indent=0)
    print(m.NAME, info, "%.0f s" % (time.time() - t0)); return f


if __name__ == "__main__":
    a = [q for q in sys.argv[1:] if not q.startswith("--")]
    if len(a) > 1:
        import subprocess
        sys.exit(max(p.wait() for p in [subprocess.Popen([sys.executable, __file__, x] + [q for q in sys.argv[1:] if q.startswith("--")]) for x in a]))
    run(a[0], "db" if "--db" in sys.argv else None, "--stems" in sys.argv, TMP if "--tmp" in sys.argv or "--db" in sys.argv else OUT)
