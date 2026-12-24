"""python3 render.py [--stems] [--db] : the whole song, 60.000 s, and the opening as a plain cut of its first 15.000 s (CLAUDE.md: a preview is an excerpt, never a song).
Nothing is done to the last samples of either file: no fade, no ring, no fold-over."""
import sys, os, json, time
import numpy as np, soundfile as sf
from studio import SR, master
import samp, devils_violin as m
from band import mixdown
import band
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); TMP = os.environ.get("JTR_TMP", "/tmp/claude-0/s/381328895873/scratchpad/jtr/full")
if __name__ == "__main__":
    t0 = time.time(); samp.reset(); V = m.V1; D1 = V.song(None); band.MODE = "rec"; P1 = mixdown(D1, V.T, V.FX); _, i1 = master(sum(P1.values()), D1.N, V.LUFS, V.CEIL, V.TONE); del P1, D1          # the approved V1, to read its faders
    samp.reset(); band.MODE = "play"; D = m.song(None); P = mixdown(D, m.T, m.FX); q = np.arange(D.n) / SR; ride = 10 ** (np.interp(q, *zip(*m.RIDE)) / 20)[:, None]; P = {k: v * ride for k, v in P.items()}; y, info = master(sum(P.values()), D.N, m.LUFS, m.CEIL, m.TONE, fixed=(i1["g0"], i1["pre"]))
    r = np.random.default_rng(7); y = np.clip(y + (r.random(y.shape) - r.random(y.shape)) / 2 ** 23, -1, 1); assert len(y) == 60 * SR
    sf.write(f"{OUT}/{m.NAME}.wav", y, SR, subtype="PCM_24"); sf.write(f"{OUT}/JACK_THE_RIPPER_OPENING_15S_EXCERPT.wav", y[:15 * SR], SR, subtype="PCM_24")
    if "--stems" in sys.argv: d = f"{TMP}/stems"; os.makedirs(d, exist_ok=True); [sf.write(f"{d}/{b}.wav", v[:D.N], SR, subtype="FLOAT") for b, v in P.items()]
    json.dump(dict(file=f"{m.NAME}.wav", bpm=m.BPM, swing_16th=m.SW, length=60.0, bars=[round(D.t(b), 4) for b in range(m.LAST + 1)], beats=[round(k * D.beat, 4) for k in range(134)], kicks=[round(k, 4) for k in sorted(D.kicks)], cues=sorted(D.marks, key=lambda q: q["t"]), notes=D.log), open(f"{OUT}/{m.NAME}_BEATS.json", "w"), indent=0)
    print(m.NAME, info, "%.0f s" % (time.time() - t0))
