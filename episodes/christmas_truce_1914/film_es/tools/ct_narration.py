#!/usr/bin/env python3
"""Opening line (Kokoro bm_george) -> audio/narration.wav (48 kHz) + data/narration.json (word times, measured).
Word times: voiced segments are found on the waveform; words are placed inside their phrase by syllable weight."""
import json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = os.path.expanduser("~/.cache/kokoro")
SPEED = float(sys.argv[1]) if len(sys.argv) > 1 else 1.25
START = 0.12
SAY = "Christmas, nineteen fourteen... and for one night, war stopped."
SHOW = [["Christmas,", "1914…"], ["and", "for", "one", "night,", "war", "stopped."]]
SAYW = [["Christmas", "nineteen fourteen"], ["and", "for", "one", "night", "war", "stopped"]]
k = Kokoro(os.path.join(M, "kokoro-v1.0.onnx"), os.path.join(M, "voices-v1.0.bin"))
x, sr = k.create(SAY, voice="bm_george", speed=SPEED, lang="en-gb")
x = resample_poly(x, 48000, sr).astype(np.float32); sr = 48000
# trim
e = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, "same")); thr = e.max() * 0.03
nz = np.where(e > thr)[0]; x = x[max(0, nz[0] - 240): nz[-1] + 2400]
x = x / np.abs(x).max() * 0.89
e = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, "same")); on = e > e.max() * 0.04
# voiced segments separated by >= 120 ms of silence
seg, i, n = [], 0, len(on)
while i < n:
    if on[i]:
        j = i
        while j < n and (on[j] or (j + 5760 < n and on[j:j + 5760].any())): j += 1
        seg.append((i / sr, j / sr)); i = j
    else: i += 1
print("segments", [(round(a, 3), round(b, 3)) for a, b in seg])
syl = lambda w: max(1, len(re.findall(r"[aeiouy]+", w.lower())))
# the two phrases: the longest pause splits them
gaps = [(seg[i + 1][0] - seg[i][1], i) for i in range(len(seg) - 1)]
cut = max(gaps)[1] if gaps else 0
phr = [(seg[0][0], seg[cut][1]), (seg[cut + 1][0], seg[-1][1])] if gaps else [(seg[0][0], seg[0][1])] * 2
words = []
for (a, b), shw, sw in zip(phr, SHOW, SAYW):
    wts = [syl(w) for w in sw]; tot = sum(wts); acc = 0
    for w, wt in zip(shw, wts):
        words.append({"w": w, "t": round(START + a + (b - a) * acc / tot, 3)}); acc += wt
end = START + seg[-1][1]
sf.write(os.path.join(ROOT, "audio", "narration.wav"), x, sr, subtype="PCM_24")
json.dump({"text": SAY, "voice": "bm_george", "speed": SPEED, "start": START, "end": round(end, 3), "words": words,
           "phrases": [[round(START + a, 3), round(START + b, 3)] for a, b in phr]}, open(os.path.join(ROOT, "data", "narration.json"), "w"), indent=1)
print("words", words, "end", round(end, 3))
