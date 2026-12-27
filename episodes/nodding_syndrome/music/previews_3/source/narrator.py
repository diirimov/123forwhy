"""python3 narrator.py [--speak] : the opening line in the channel's voice (Kokoro bm_george, British English) -> ../narration/narration_{a,b}_dry.wav (48 kHz mono, -16 LUFS) + .json (word times).
Take a (speed 1.00) serves V1 and V2, take b (the same take with a longer breath between the sentences) V3. Never stretched; only the silence between the two sentences is trimmed. The raw takes are kept, so a rebuild needs no speech model."""
import json, os, sys, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly, lfilter
O = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../narration")); SR = 48000
TEXT = "Uganda, 2009. Children couldn't stop nodding."; SAY = "Uganda, two thousand nine. Children couldn't stop nodding."; TAKES = dict(a=1.00, b=1.00); KEEP = dict(a=[(.17, .165), (.10, .09)], b=[(.30, .24), (.16, .12)])


def words(y):
    from pocketsphinx import Decoder
    d = Decoder(samprate=16000, loglevel="FATAL"); d.set_align_text("uganda two thousand nine children couldn't stop nodding"); d.start_utt(); d.process_raw((np.clip(resample_poly(y, 1, 3), -1, 1) * 32000).astype(np.int16).tobytes(), full_utt=True); d.end_utt()
    return [(g.word, round(g.start_frame * .01, 2), round((g.end_frame + 1) * .01, 2)) for g in d.seg() if not g.word.startswith("<")]


def tighten(a, sr, keep):
    w = int(.005 * sr); r = np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)]); on = np.where(r > .02 * r.max())[0]; a = a[max(0, on[0] * w - int(.012 * sr)):min(len(a), (on[-1] + 1) * w + int(.03 * sr))]
    r = np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)]); q = r < .03 * r.max(); out, last, i, x = [], 0, 0, int(.010 * sr); f = np.linspace(0, 1, x)
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            L = (j - i) * w / sr; k = next((b for l, b in keep if L > l), None)
            if k and i > 4 and j < len(q) - 2: c = (i * w + j * w) // 2; h = int((L - k) * sr / 2); s = a[last:c - h + x].copy(); s[-x:] *= 1 - f; out.append(s); last = c + h
            i = j
        else: i += 1
    out.append(a[last:].copy()); y = out[0]
    for s in out[1:]: s[:x] *= f; y[-x:] += s[:x]; y = np.concatenate([y, s[x:]])
    return y


def polish(a, sr, keep):
    a = tighten(a, sr, keep); n = int(.006 * sr); a[:n] *= np.linspace(0, 1, n); a[-2 * n:] *= np.linspace(1, 0, 2 * n); v = resample_poly(a, 2, 1)
    def pk(x, f, Q, g): A_ = 10 ** (g / 40); W = 2 * np.pi * f / SR; al = np.sin(W) / 2 / Q; b = np.array([1 + al * A_, -2 * np.cos(W), 1 - al * A_]); d = np.array([1 + al / A_, -2 * np.cos(W), 1 - al / A_]); return lfilter(b / d[0], d / d[0], x)
    y = sosfilt(butter(2, 70, "high", fs=SR, output="sos"), v); y = pk(pk(pk(y, 125, .8, 3.0), 380, 1., -2.), 3000, .9, 3.0); env = np.sqrt(np.convolve(y ** 2, np.ones(960) / 960, "same")) + 1e-6; ref = np.percentile(env[env > .01], 60); y *= np.clip((ref / env) ** .40, .5, 1.7)
    y *= 10 ** ((-16 - pyln.Meter(SR).integrated_loudness(y)) / 20); return np.tanh(y * 1.05) / 1.05


if __name__ == "__main__":
    os.makedirs(O, exist_ok=True)
    if "--speak" in sys.argv:
        from kokoro_onnx import Kokoro
        M = os.path.expanduser("~/.cache/hms/models/"); k = Kokoro(M + "kokoro-v1.0.onnx", M + "voices-v1.0.bin")
        for n, s in TAKES.items(): a, sr = k.create(SAY, voice="bm_george", speed=s, lang="en-gb"); sf.write(f"{O}/raw_{n}_24k.wav", a, sr)
        sys.exit()
    for n, s in TAKES.items():
        a, sr = sf.read(f"{O}/raw_{n}_24k.wav"); y = polish(a, sr, KEEP[n]); W = words(y); q = np.where(np.abs(y) > .012)[0]; json.dump(dict(text=TEXT, spoken=SAY, voice="Kokoro bm_george", speed=s, start=round(q[0] / SR, 3), end=round(q[-1] / SR, 3), words=W), open(f"{O}/narration_{n}.json", "w"), indent=0); sf.write(f"{O}/narration_{n}_dry.wav", y, SR, subtype="PCM_24"); print(n, "voiced %.3f-%.3f = %.2f s" % (q[0] / SR, q[-1] / SR, (q[-1] - q[0]) / SR), W)
