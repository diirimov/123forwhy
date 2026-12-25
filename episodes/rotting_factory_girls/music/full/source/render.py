"""python3 render.py a b c [--stems] [--tmp] [--db]
Every song is written past the preview; bar 1 is the drop, the bars under the narrator are counted 0, -1, -2 ... The WHOLE piece is mixed and mastered, then the preview is cut out of it: samples 0 to 720000, nothing done to the last ones.
-> ../music_only/*_MUSIC_ONLY.wav (15.000 s, 48 kHz, 24 bit), ../continuous/*_CONTINUOUS.wav (the piece the preview is cut from), ../cues/*_BEATS.json. --tmp: all of it into $CENSUS_TMP. --stems: every bus as float WAV in $CENSUS_TMP/stems. --db: drums and bass only."""
import sys, os, json, importlib, time
import numpy as np, soundfile as sf
import studio
from studio import SR, hp, lp, db, over, floor_, compressor_gain, limiter_gain
import samp
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); TMP = os.environ.get("CENSUS_TMP", "/tmp/census"); CUT = 15 * SR


def master(x, lufs, ceiling, tone=None, knee=.55, glue=(-14., 2., .012, .12)):
    """HP 25 -> mono below 110 Hz -> tone -> bus glue -> clipper (drum tips) -> limiter; the loudness target is read on the first 15 s, the processing runs through"""
    import pyloudnorm as pyln
    x = hp(floor_(x), 25); lo = lp(x, 110, 4); x = x - lo + lo.mean(1, keepdims=True)
    if tone: x = tone(x)
    M = pyln.Meter(SR); x = x * db(-15. - M.integrated_loudness(x[:CUT])); g = compressor_gain(np.abs(x).max(1), *glue, knee=6.)[:, None]; pre = 1.; c = db(ceiling)
    def cl(u): a = np.abs(u); k = knee * c; r = .985 * c - k; return np.sign(u) * np.where(a <= k, a, k + r * np.tanh((a - k) / r))
    for _ in range(7): y = over(x * g * pre, cl); lim = limiter_gain(y, ceiling_db=ceiling - .1); out = y * lim[:, None]; pre *= db(lufs - M.integrated_loudness(out[:CUT]))
    return out, dict(lufs=round(float(M.integrated_loudness(out[:CUT])), 2), glue_db=round(float(-20 * np.log10(g.min())), 1), clip_db=round(float(20 * np.log10(np.abs(x[:CUT] * g[:CUT] * pre).max() / c)), 1), limiter_db=round(float(-20 * np.log10(lim[:CUT].min())), 2))


def run(x, only=None, stems=False, out=OUT):
    from lep import mixdown
    t0 = time.time(); m = importlib.import_module(f"song_{x}"); samp.reset(); D = m.song(only); t1 = time.time(); P = mixdown(D, m.T, m.FX, getattr(m, "INTRO", None), getattr(m, "IBARS", 2), getattr(m, "RIDES", None)); P = m.post(P, D) if hasattr(m, "post") else P
    y, info = master(sum(P.values()), m.LUFS, m.CEIL, getattr(m, "TONE", None), **getattr(m, "MASTER", {})); r = np.random.default_rng(7); y = np.clip(y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23, -1, 1); y[:24] *= np.linspace(0, 1, 24)[:, None]; tag = "_DB" if only else ""; os.makedirs(f"{out}/continuous", exist_ok=True); os.makedirs(f"{out}/cues", exist_ok=True)
    os.makedirs(f"{out}/music_only", exist_ok=True); f = f"{out}/music_only/{m.NAME}_MUSIC_ONLY.wav" if out == OUT else f"{out}/{m.NAME}{tag}.wav"; sf.write(f, y[:CUT], SR, subtype="PCM_24"); sf.write(f"{out}/continuous/{m.NAME}{tag}_CONTINUOUS.wav", y[:int(D.t(m.NB) * SR)], SR, subtype="PCM_24")
    if stems:
        d = f"{TMP}/stems/{m.NAME}"; os.makedirs(d, exist_ok=True); [os.remove(f"{d}/{q}") for q in os.listdir(d)]; [sf.write(f"{d}/{b}.wav", v[:int(D.t(m.NB) * SR)], SR, subtype="FLOAT") for b, v in P.items()]
    if not only: json.dump(dict(file=f"{m.NAME}_MUSIC_ONLY.wav", bpm=m.BPM, key=m.KEY, swing_16th=m.SW, seconds_per_bar=round(4 * D.beat, 5), drop=round(D.t(0), 4), preview_ends_at=dict(t=15., bar=int((15 - D.t(0)) // (4 * D.beat)) + 1), beats=[round(k * D.beat, 4) for k in range(m.NB * 4 + m.UP)], sections=[dict(name=n, bars=[a + 1, z], t0=round(D.t(a), 4), t1=round(D.t(z), 4)) for a, z, n in m.CHECK], cues=sorted(D.marks, key=lambda q: q["t"]), kicks=[round(k, 4) for k in sorted(D.kicks)], notes=D.log), open(f"{out}/cues/{m.NAME}_BEATS.json", "w"), indent=0)
    print(m.NAME, info, "notes %.0f all %.0f s" % (t1 - t0, time.time() - t0)); return f


if __name__ == "__main__":
    a = [q for q in sys.argv[1:] if not q.startswith("--")]
    if len(a) > 1:
        import subprocess
        sys.exit(max(p.wait() for p in [subprocess.Popen([sys.executable, __file__, x] + [q for q in sys.argv[1:] if q.startswith("--")]) for x in a]))
    run(a[0], "db" if "--db" in sys.argv else None, "--stems" in sys.argv, TMP if "--tmp" in sys.argv or "--db" in sys.argv else OUT)
