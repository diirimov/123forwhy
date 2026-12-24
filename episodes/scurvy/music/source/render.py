"""python3 render.py v1 v2 v3 [--stems] [--tmp]: ../SCURVY_*.wav (exactly 60.000 s, 48 kHz, 24 bit, closed loops) + ../cues, and the 15 s previews, which are plain cuts of the same samples."""
import sys, os, json, time, importlib
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scurvy import *
TMP = os.environ.get("SCURVY_TMP", "/tmp/scurvy"); HERE = os.path.dirname(os.path.abspath(__file__)); OUT = TMP if "--tmp" in sys.argv else os.path.normpath(HERE + "/..")


def render(v):
    t0 = time.time(); F = importlib.import_module(f"song_{v}"); S.reset(); D = F.song(); P = mixdown(D, F.T, F.FX, F.INTRO, 0, getattr(F, "RIDES", None)); y, info = master_loop(sum(P.values()), D.N, F.LUFS, F.CEIL, F.TONE); assert len(y) == 60 * SR
    r = np.random.default_rng(7); y = np.clip(y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23, -1, 1); sf.write(f"{OUT}/{F.NAME}.wav", y, SR, subtype="PCM_24"); full, _ = sf.read(f"{OUT}/{F.NAME}.wav", dtype="int32"); os.makedirs(f"{OUT}/preview_15s_excerpts", exist_ok=True); sf.write(f"{OUT}/preview_15s_excerpts/{F.NAME}_EXCERPT_15S.wav", full[: 15 * SR], SR, subtype="PCM_24")
    if "--stems" in sys.argv: d = f"{TMP}/stems/{F.NAME}"; os.makedirs(d, exist_ok=True); [os.remove(f"{d}/{f}") for f in os.listdir(d)]; [sf.write(f"{d}/{b}.wav", x[:D.N], SR, subtype="FLOAT") for b, x in P.items()]
    os.makedirs(f"{OUT}/cues", exist_ok=True); n = int(round(LEN_BEATS(F))); six = 15 / F.BPM
    for L in D.log.values(): [z.update(bar=int((round(z["t"] / six * 1) // 16)) + 1) for z in L if False]
    json.dump(dict(file=f"{F.NAME}.wav", bpm=F.BPM, swing_16th=F.SW, beats_total=n, drop=round(D.t(0), 4), bar_numbers="bar 1 = the drop; bars before it are the opening", beats=[round(k * D.beat, 4) for k in range(n)], cues=sorted(D.marks, key=lambda q: q["t"]), kicks=[round(k, 4) for k in sorted(D.kicks)], notes=D.log), open(f"{OUT}/cues/{F.NAME}_BEATS.json", "w"), indent=0)
    M = pyln.Meter(SR); b0 = [D.t(b) for b in range(int(-UPB(F)), int((n - F.UP) / 4))]; print(v, info, "%.0f s" % (time.time() - t0)); print("   LUFS per bar", " ".join("%.1f" % M.integrated_loudness(y[int(a * SR):int(a * SR) + int(16 * six * SR)]) for a in b0 if a >= 0), flush=True)
    return S.USED


LEN_BEATS = lambda F: 60 * F.BPM / 60
UPB = lambda F: F.UP // 4
if __name__ == "__main__": [render(v) for v in sys.argv[1:] if v[0] == "v"]
