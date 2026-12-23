"""python3 render.py a b c [--stems] [--db] [--tmp]   ->  ../THE_PEOPLE_WHO_SAW_TINY_HUMANS_X.wav (48 kHz, 24 bit) + ../cues/*_BEATS.json. One process per song."""
import sys, os, json, importlib, time
import numpy as np, soundfile as sf
from studio import SR, master, hp, filt, db
import samp
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); TMP = os.environ.get("TINY_TMP", "/tmp/tiny_humans")


def run(x, only=None, stems=False, out=OUT):
    from band import mixdown
    t0 = time.time(); m = importlib.import_module(f"song_{x}"); samp.reset(); D = m.song(only); P = mixdown(D, m.T, m.FX, getattr(m, 'INTRO', None)); P = m.post(P, D) if hasattr(m, 'post') else P; mix = sum(P.values())
    if getattr(m, "LOOP", False): mix[: D.n - D.N] += mix[D.N:].copy()               # the tail of the last bar rings over the first: a seamless loop
    tone = getattr(m, "TONE", None)
    y, info = master(mix, D.N, m.LUFS, m.CEIL, tone); 
    if not getattr(m, "LOOP", False): k = int(.05 * SR); y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None] ** 2
    r = np.random.default_rng(7); y = np.clip(y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23, -1, 1); f = f"{out}/{m.NAME}{'_DB' if only else ''}.wav"; os.makedirs(out, exist_ok=True); sf.write(f, y, SR, subtype="PCM_24")
    if stems:
        d = f"{TMP}/stems/{m.NAME}"; os.makedirs(d, exist_ok=True); [sf.write(f"{d}/{b}.wav", v[:D.N], SR, subtype="FLOAT") for b, v in P.items()]
    if not only:
        os.makedirs(f"{out}/cues", exist_ok=True); json.dump(dict(file=f"{m.NAME}.wav", bpm=m.BPM, swing_16th=m.SW, upbeat_beats=m.UP, first_downbeat=round(D.t(0), 4), full_groove=round(D.t(2), 4), beats=[round(k * D.beat, 4) for k in range(int(D.length / D.beat + .01))], cues=sorted(D.marks, key=lambda q: q["t"]), notes=D.log), open(f"{out}/cues/{m.NAME}_BEATS.json", "w"), indent=0)
    print(m.NAME, info, "%.0f s" % (time.time() - t0)); return f


if __name__ == "__main__":
    a = [q for q in sys.argv[1:] if not q.startswith("--")]
    if len(a) > 1:
        import subprocess
        sys.exit(max(p.wait() for p in [subprocess.Popen([sys.executable, __file__, x] + [q for q in sys.argv[1:] if q.startswith("--")]) for x in a]))
    run(a[0], "db" if "--db" in sys.argv else None, "--stems" in sys.argv, TMP if "--tmp" in sys.argv or "--db" in sys.argv else OUT)
