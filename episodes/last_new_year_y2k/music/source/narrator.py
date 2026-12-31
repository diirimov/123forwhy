"""python3 narrator.py : the opening line, Kokoro (the channel's narrator workflow) with the deep American male voice
am_onyx. One take per version, its speed chosen so the voiced part ends just before that version's drop.
-> ../narration/narration_v1|v2|v3_dry.wav (48 kHz mono, -16 LUFS) + .json"""
import json, os
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly
from dsp import SR, filt

OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../narration"))
TEXT = "In 1999, some people thought this would be their last New Year."
SPOKEN = "In nineteen ninety-nine, some people thought this would be their last New Year."
LENGTH = dict(v1=3.49, v2=3.47, v3=3.55)          # seconds of voice: each drop is at 3.582 / 3.556 / 3.636 s


def trim(a, sr):
    """cut the ends and shorten any pause longer than 120 ms to 90 ms (no dramatic pauses)"""
    w = int(.005 * sr)
    r = np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)])
    on = np.where(r > .02 * r.max())[0]
    a = a[max(0, on[0] * w - int(.006 * sr)):min(len(a), (on[-1] + 1) * w + int(.02 * sr))]
    r = np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)])
    q = r < .025 * r.max()
    out, last, i, x = [], 0, 0, int(.008 * sr)
    f = np.linspace(0, 1, x)
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]:
                j += 1
            L = (j - i) * w / sr
            if L > .12 and i > 4 and j < len(q) - 2:
                c = (i * w + j * w) // 2
                h = int((L - .09) * sr / 2)
                s = a[last:c - h + x].copy()
                s[-x:] *= 1 - f
                out.append(s)
                last = c + h
            i = j
        else:
            i += 1
    out.append(a[last:].copy())
    y = out[0]
    for s in out[1:]:
        s[:x] *= f
        y[-x:] += s[:x]
        y = np.concatenate([y, s[x:]])
    return y


if __name__ == "__main__":
    from kokoro_onnx import Kokoro
    M = os.path.expanduser("~/.cache/kokoro")
    k = Kokoro(M + "/kokoro-v1.0.onnx", M + "/voices-v1.0.bin")
    os.makedirs(OUT, exist_ok=True)
    for v, want in LENGTH.items():
        speed = 1.15
        for _ in range(6):
            a, sr = k.create(SPOKEN, voice="am_onyx", speed=speed, lang="en-us")
            a = trim(np.asarray(a, float), sr)
            if abs(len(a) / sr - want) < .03:
                break
            speed = float(np.clip(speed * (len(a) / sr) / want, .9, 1.4))
        y = resample_poly(a, 2, 1)
        y = sosfilt(butter(2, 65, "high", fs=SR, output="sos"), y)
        for b in (("peak", 120, .8, 1.5), ("peak", 350, 1.0, -2.0), ("peak", 3200, .9, 3.0), ("highshelf", 8000, .7, 1.0)):
            y = filt(y, *b)
        env = np.sqrt(np.convolve(y ** 2, np.ones(960) / 960, "same")) + 1e-6
        ref = np.percentile(env[env > .01], 60)
        y = y * np.clip((ref / env) ** .35, .55, 1.6)          # even level: every word stays above the music
        y *= 10 ** ((-16 - pyln.Meter(SR).integrated_loudness(y)) / 20)
        y = np.tanh(y * 1.05) / 1.05
        n = int(.004 * SR)
        y[:n] *= np.linspace(0, 1, n)
        y[-3 * n:] *= np.linspace(1, 0, 3 * n)
        sf.write(f"{OUT}/narration_{v}_dry.wav", y, SR, subtype="PCM_24")
        json.dump(dict(text=TEXT, spoken=SPOKEN, voice="Kokoro am_onyx (en-us)", speed=round(speed, 3), seconds=round(len(y) / SR, 3)), open(f"{OUT}/narration_{v}.json", "w"), indent=1)
        print(v, "speed %.3f, %.3f s" % (speed, len(y) / SR))
