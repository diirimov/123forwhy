"""python3 narrator.py [speed] : the opening line in the channel's narrator voice (Kokoro bm_george, British English)
-> ../narration/narration_dry.wav (48 kHz mono, -16 LUFS) + narration.json (word times).

One take, never time-stretched; only the silences between words are shortened. "1858" is spoken "eighteen fifty-eight".
The raw take is kept in ../narration, so a rebuild needs no speech model (run without an argument)."""
import json, os, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly, lfilter

O = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../narration"))
SR = 48000
RAW = O + "/narration_raw_24k.wav"
TEXT = "In 1858, eating just one of these candies could kill you."
SPOKEN = "In eighteen fifty-eight, eating just one of these candies could kill you."
ALIGN = "in eighteen fifty eight eating just one of these candies could kill you"
KEEP = [(.25, .17), (.14, .10), (.09, .075)]          # a silence longer than a is cut to b seconds


def words(y):
    from pocketsphinx import Decoder
    x = resample_poly(y, 1, 3)
    d = Decoder(samprate=16000, loglevel="FATAL")
    d.set_align_text(ALIGN)
    d.start_utt()
    d.process_raw((np.clip(x, -1, 1) * 32000).astype(np.int16).tobytes(), full_utt=True)
    d.end_utt()
    return [(g.word, round(g.start_frame * .01, 2), round((g.end_frame + 1) * .01, 2)) for g in d.seg() if not g.word.startswith("<")]


def tighten(a, sr):
    w = int(.005 * sr)
    r = np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)])
    on = np.where(r > .02 * r.max())[0]
    a = a[max(0, on[0] * w - int(.012 * sr)):min(len(a), (on[-1] + 1) * w + int(.03 * sr))]
    r = np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)])
    q = r < .03 * r.max()
    out, last, i, x = [], 0, 0, int(.010 * sr)
    f = np.linspace(0, 1, x)
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]:
                j += 1
            length = (j - i) * w / sr
            keep = next((b for l, b in KEEP if length > l), None)
            if keep and i > 4 and j < len(q) - 2:
                c = (i * w + j * w) // 2
                h = int((length - keep) * sr / 2)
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


def peak_eq(x, f, q, g):
    a_ = 10 ** (g / 40)
    w = 2 * np.pi * f / SR
    al = np.sin(w) / 2 / q
    b = np.array([1 + al * a_, -2 * np.cos(w), 1 - al * a_])
    d = np.array([1 + al / a_, -2 * np.cos(w), 1 - al / a_])
    return lfilter(b / d[0], d / d[0], x)


def make():
    a, sr = sf.read(RAW)
    a = tighten(a, sr)
    k = int(.09 * sr)
    g = np.ones(len(a))
    g[:k] = 1.35                                      # the short first word "In" is swallowed at this speed: lift it
    g[k:k + 480] = np.linspace(1.35, 1, 480)
    a = a * g
    n = int(.006 * sr)
    a[:n] *= np.linspace(0, 1, n)
    a[-2 * n:] *= np.linspace(1, 0, 2 * n)
    v = resample_poly(a, 2, 1)
    y = sosfilt(butter(2, 65, "high", fs=SR, output="sos"), v)
    y = peak_eq(peak_eq(peak_eq(peak_eq(peak_eq(y, 115, .8, 2.0), 380, 1., -2.), 1500, .8, 2.0), 3000, .9, 4.0), 7500, 1.2, -1.0)      # chest, less box, presence, softer s
    env = np.sqrt(np.convolve(y ** 2, np.ones(960) / 960, "same")) + 1e-6
    ref = np.percentile(env[env > .01], 60)
    y *= np.clip((ref / env) ** .40, .5, 1.7)         # even, documentary delivery (soft compression)
    y *= 10 ** ((-16 - pyln.Meter(SR).integrated_loudness(y)) / 20)
    return np.tanh(y * 1.05) / 1.05


if __name__ == "__main__":
    os.makedirs(O, exist_ok=True)
    if len(sys.argv) > 1:
        from kokoro_onnx import Kokoro
        m = os.path.expanduser("~/.cache/kokoro")
        k = Kokoro(m + "/kokoro-v1.0.onnx", m + "/voices-v1.0.bin")
        a, sr = k.create(SPOKEN, voice="bm_george", speed=float(sys.argv[1]), lang="en-gb")
        sf.write(RAW, a, sr)
    y = make()
    W = words(y)
    s = np.where(np.abs(y) > .012)[0]
    json.dump(dict(text=TEXT, spoken=SPOKEN, voice="Kokoro bm_george", start=round(s[0] / SR, 3), end=round(s[-1] / SR, 3), words=W),
              open(O + "/narration.json", "w"), indent=0)
    sf.write(O + "/narration_dry.wav", y, SR, subtype="PCM_24")
    print("%.2f s, voiced %.3f-%.3f" % (len(y) / SR, s[0] / SR, s[-1] / SR), W)
