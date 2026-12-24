"""python3 render.py 1 2 3 [--stems] [--db] [--tmp] -> ../JACK_THE_RIPPER_V*.wav (48 kHz, 24 bit, exactly 15.000 s) + ../cues/*_BEATS.json. One process per track."""
import sys, os, json, importlib, time
import numpy as np, soundfile as sf
from studio import SR, master, db
import samp
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); TMP = os.environ.get("JTR_TMP", "/tmp/jtr"); MOD = {"1": "v1_devils_violin", "2": "v2_midnight", "3": "v3_rippers_dance"}


def run(x, only=None, stems=False, out=OUT):
    from band import mixdown
    t0 = time.time(); m = importlib.import_module(MOD[x]); samp.reset(); D = m.song(only); P = mixdown(D, m.T, m.FX, getattr(m, "INTRO", None)); P = m.post(P, D) if hasattr(m, "post") else P; mix = sum(P.values())
    if getattr(m, "LOOP", False): mix[: D.n - D.N] += mix[D.N:].copy()               # the tail of the last bar rings over the first: a seamless loop
    y, info = master(mix, D.N, m.LUFS, m.CEIL, getattr(m, "TONE", None))
    # nothing happens to the last samples: a preview is a plain cut (CLAUDE.md, permanent rule of 2026-12-24). The 60 ms fade that stood here until then is gone
    r = np.random.default_rng(7); y = np.clip(y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23, -1, 1); assert len(y) == 15 * SR; f = f"{out}/{m.NAME}{'_DB' if only else ''}.wav"; os.makedirs(out, exist_ok=True); sf.write(f, y, SR, subtype="PCM_24")
    if stems:
        d = f"{TMP}/stems/{m.NAME}"; os.makedirs(d, exist_ok=True); [os.remove(f"{d}/{q}") for q in os.listdir(d)]; [sf.write(f"{d}/{b}.wav", v[:D.N], SR, subtype="FLOAT") for b, v in P.items()]
    if not only:
        os.makedirs(f"{out}/cues", exist_ok=True); json.dump(dict(file=f"{m.NAME}.wav", bpm=m.BPM, swing_16th=m.SW, length=15.0, first_downbeat=0., beats=[round(k * D.beat, 4) for k in range(int(D.length / D.beat + .01))], kicks=[round(k, 4) for k in sorted(D.kicks)], cues=sorted(D.marks, key=lambda q: q["t"]), notes=D.log), open(f"{out}/cues/{m.NAME}_BEATS.json", "w"), indent=0)
    print(m.NAME, info, "%.0f s" % (time.time() - t0)); return f


if __name__ == "__main__":
    a = [q for q in sys.argv[1:] if not q.startswith("--")]
    if len(a) > 1:
        import subprocess
        sys.exit(max(p.wait() for p in [subprocess.Popen([sys.executable, __file__, x] + [q for q in sys.argv[1:] if q.startswith("--")]) for x in a]))
    run(a[0], "db" if "--db" in sys.argv else None, "--stems" in sys.argv, TMP if "--tmp" in sys.argv or "--db" in sys.argv else OUT)
