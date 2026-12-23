"""python3 cast2.py LANG DIR TOP word ... : of the TOP best-recorded takes, which does a speech recogniser understand, alone and in a row of three?"""
import sys, glob, numpy as np, re
from multiprocessing import Pool
import cast, voice as V, sherpa_onnx as so, os
from scipy.signal import resample_poly
lang, d, top = sys.argv[1], sys.argv[2], int(sys.argv[3]); M = os.path.expanduser("~/.cache/hms/models/sherpa-onnx-whisper-base")
_r = None


def hear(p):
    global _r
    if _r is None: _r = so.OfflineRecognizer.from_whisper(encoder=f"{M}/base-encoder.int8.onnx", decoder=f"{M}/base-decoder.int8.onnx", tokens=f"{M}/base-tokens.txt", language=lang, task="transcribe", num_threads=1)
    w, q = p; V.CAST["_"] = (os.path.relpath(q, V.D), lang); V.raw.cache_clear(); V.say.cache_clear(); x = V.say("_"); o = []
    for z in (x, np.concatenate([np.pad(x, (0, 9000))] * 3)): s = _r.create_stream(); s.accept_waveform(16000, resample_poly(np.pad(z, (9600, 24000)), 1, 3).astype(np.float32)); _r.decode_stream(s); o.append(s.result.text.strip().lower())
    k = lambda t: len(re.findall(r"\b%s\b" % w, t)); return w, q, k(o[0]), k(o[1]), o


if __name__ == "__main__":
    with Pool(4) as P:
        J = []; I = {}
        for w in sys.argv[4:]:
            R = [r for r in P.map(cast.look, sorted(glob.glob(f"{d}/{w}/*"))[:900], chunksize=16) if r]
            for lo, hi in ((165, 340), (75, 160)): b = sorted((r for r in R if lo <= r["f0"] < hi), key=lambda z: -z["score"])[:top]; J += [(w, r["p"]) for r in b]; I.update({r["p"]: r for r in b})
        H = P.map(hear, J, chunksize=2)
    for w in sys.argv[4:]:
        for g, lo, hi in (("F", 165, 340), ("M", 75, 160)):
            for h in sorted((h for h in H if h[0] == w and lo <= I[h[1]]["f0"] < hi and h[2] + h[3] >= 2), key=lambda h: (-min(h[3], 3) - h[2], -I[h[1]]["score"]))[:4]: r = I[h[1]]; print(w, g, "heard %d + %d/3" % (h[2], h[3]), "score %.1f f0 %.0f d %.2f move %.1f" % (r["score"], r["f0"], r["d"], r["move"]), os.path.basename(h[1]), h[4][0][:20])
