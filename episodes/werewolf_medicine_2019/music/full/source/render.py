"""python3 render.py full [--stems] [--tmp]   ->  ../THE_WEREWOLF_MEDICINE.wav (48 kHz, 24 bit, 67.500 s) + ../cues/*_BEATS.json"""
import sys, os, json, importlib, time
import numpy as np, soundfile as sf
from studio import SR, master, hp, filt, db
import samp
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); TMP = os.environ.get("WMD_TMP", "/tmp/wmd")


def run(x, only=None, stems=False, out=OUT):
    from band import mixdown
    t0 = time.time(); m = importlib.import_module("song_full"); samp.reset(); D = m.song(only); P = mixdown(D, m.T, m.FX, getattr(m, 'INTRO', None), int(m.REF * SR)); mix = sum(P.values())
    if getattr(m, "LOOP", False): mix[: D.n - D.N] += mix[D.N:]                      # the tail of the last bar rings over the first: a seamless loop
    tone = getattr(m, "TONE", None)
    y, info = master(mix, D.N, m.LUFS, m.CEIL, tone); 
    if not getattr(m, "LOOP", False): k = int(.05 * SR); y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None] ** 2
    r = np.random.default_rng(7); y = np.clip(y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23, -1, 1); f = f"{out}/{m.NAME}{'_DB' if only else ''}.wav"; os.makedirs(out, exist_ok=True); sf.write(f, y, SR, subtype="PCM_24")
    if stems:
        d = f"{TMP}/stems/{m.NAME}"; os.makedirs(d, exist_ok=True); [sf.write(f"{d}/{b}.wav", v[:D.N], SR, subtype="FLOAT") for b, v in P.items()]
    if not only:
        os.makedirs(f"{out}/cues", exist_ok=True); json.dump(dict(file=f"{m.NAME}.wav", bpm=m.BPM, swing_16th=m.SW, upbeat_beats=m.UP, first_downbeat=round(D.t(0), 4), full_groove=round(D.t(2), 4), beats=[round(k * D.beat, 4) for k in range(int(round(m.LENGTH / D.beat)) + 1)], cues=sorted(D.marks, key=lambda q: q["t"]), notes=D.log), open(f"{out}/cues/{m.NAME}_BEATS.json", "w"), indent=0)
    print(m.NAME, info, "%.0f s" % (time.time() - t0)); return f


if __name__ == "__main__":
    a = [q for q in sys.argv[1:] if not q.startswith("--")]
    for x in a: run(x, "db" if "--db" in sys.argv else None, "--stems" in sys.argv, TMP if "--tmp" in sys.argv or "--db" in sys.argv else OUT)
