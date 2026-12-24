"""python3 render.py a b c [--stems] [--db] [--tmp]   ->  ../CORONAVIRUS_2_0_X.wav (48 kHz, 24 bit) + ../cues/*_BEATS.json. One process per song.
--db: drums and bass only. --tmp: into $CORONA_TMP instead of the delivery folder. --stems: every bus as float WAV in $CORONA_TMP/stems."""
import sys, os, json, importlib, time
import numpy as np, soundfile as sf
from studio import SR, master
import samp
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); TMP = os.environ.get("CORONA_TMP", "/tmp/corona")


def run(x, only=None, stems=False, out=OUT):
    from syph import mixdown
    t0 = time.time(); m = importlib.import_module("song_full" if x == "full" else f"song_{x}"); samp.reset(); D = m.song(only); P = mixdown(D, m.T, m.FX, getattr(m, "INTRO", None), getattr(m, "IBARS", 2), getattr(m, "RIDES", None)); P = m.post(P, D) if hasattr(m, "post") else P; mix = sum(P.values())
    if getattr(m, "LOOP", False): mix[: D.n - D.N] += mix[D.N:].copy()                 # the tail of the last bar rings over the first: a loop without a seam
    y, info = master(mix, D.N, m.LUFS, m.CEIL, getattr(m, "TONE", None)); k = int(.12 * SR); y[-k:] *= 1 if getattr(m, "LOOP", False) else np.cos(np.linspace(0, np.pi / 2, k))[:, None] ** 2
    r = np.random.default_rng(7); y = np.clip(y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23, -1, 1); f = f"{out}/{m.NAME}{'_DB' if only else ''}.wav"; os.makedirs(out, exist_ok=True); sf.write(f, y, SR, subtype="PCM_24")
    if stems:
        d = f"{TMP}/stems/{m.NAME}{'_DB' if only else ''}"; os.makedirs(d, exist_ok=True); [os.remove(f"{d}/{q}") for q in os.listdir(d)]; [sf.write(f"{d}/{b}.wav", v[:D.N], SR, subtype="FLOAT") for b, v in P.items()]
    if not only:
        os.makedirs(f"{out}/cues", exist_ok=True); json.dump(dict(file=f"{m.NAME}.wav", bpm=m.BPM, swing_16th=m.SW, upbeat_beats=m.UP, first_downbeat=round(D.t(0), 4), full_groove=round(D.t(2), 4), final_hit=round(D.t(*getattr(m, 'FINAL', (8, 0))), 4), beats=[round(k * D.beat, 4) for k in range(int(D.length / D.beat + .01))], cues=sorted(D.marks, key=lambda q: q["t"]), kicks=[round(k, 4) for k in sorted(D.kicks)], notes=D.log), open(f"{out}/cues/{m.NAME}_BEATS.json", "w"), indent=0)
    print(m.NAME, info, "%.0f s" % (time.time() - t0)); return f


if __name__ == "__main__":
    a = [q for q in sys.argv[1:] if not q.startswith("--")]
    if len(a) > 1:
        import subprocess
        sys.exit(max(p.wait() for p in [subprocess.Popen([sys.executable, __file__, x] + [q for q in sys.argv[1:] if q.startswith("--")]) for x in a]))
    run(a[0], "db" if "--db" in sys.argv else None, "--stems" in sys.argv, TMP if "--tmp" in sys.argv or "--db" in sys.argv else OUT)
