"""python3 narrator.py [speed, 1.16 for the delivered take] : the opening line in the channel's voice (Kokoro bm_george, British English) -> ../narration/narration_dry.wav (48 kHz mono, -16 LUFS) + narration.json (word times).
One take, never stretched; only long silences are shortened. "1374" is spoken "thirteen seventy-four". With a speed the take is made anew (needs the Kokoro model); without, the kept raw take is processed."""
import json, os, sys, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly, lfilter

O = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../narration")); SR = 48000; RAW = O + "/narration_raw_24k.wav"
TEXT = "In 1374, people couldn't stop dancing."
SPOKEN = "In thirteen seventy-four, people couldn't stop dancing."
ALIGN = "in thirteen seventy four people couldn't stop dancing"
KEEP = [(.25, .11), (.15, .095), (.10, .075)]          # a silence longer than a is cut to b seconds


def words(y):
    from pocketsphinx import Decoder
    x = resample_poly(y, 1, 3); d = Decoder(samprate=16000, loglevel="FATAL"); d.set_align_text(ALIGN); d.start_utt(); d.process_raw((np.clip(x, -1, 1) * 32000).astype(np.int16).tobytes(), full_utt=True); d.end_utt()
    return [(g.word.split("(")[0], round(g.start_frame * .01, 2), round((g.end_frame + 1) * .01, 2)) for g in d.seg() if not g.word.startswith(("<", "["))]


def audible(y, W):
    """the aligner puts the beginning of a word where the mouth closes for it (up to 0.1 s early); here every word begins where it is first heard: the steepest rise of its consonant (over 2 kHz) near that point, and ends where the voice before that has died away"""
    w = 240; e = lambda x: 20 * np.log10(np.sqrt((x[: len(x) // w * w].reshape(-1, w) ** 2).mean(1)) + 1e-4); h = e(sosfilt(butter(2, 2000, "high", fs=SR, output="sos"), y)); full = e(y); on = np.where(np.abs(y) > .012)[0] / SR; B = [on[0]]
    for n, a, b in W[1:]: i = np.arange(int((a - .02) * 200), int((a + .12) * 200)); r = [h[k:k + 3].mean() - h[k - 3:k].mean() for k in i]; B.append(i[int(np.argmax(r))] / 200)
    out = []
    for j, (n, a, b) in enumerate(W):
        z = B[j + 1] if j + 1 < len(W) else on[-1]; k = np.arange(int(B[j] * 200), min(int(z * 200), len(full))); q = k[full[k] > -34]; out.append((n, round(float(B[j]), 3), round(float(min(z, (q[-1] + 1) / 200)), 3)))
    return out


def tighten(a, sr):
    w = int(.005 * sr); r = np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)]); on = np.where(r > .02 * r.max())[0]; a = a[max(0, on[0] * w - int(.012 * sr)):min(len(a), (on[-1] + 1) * w + int(.03 * sr))]
    r = np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)]); q = r < .03 * r.max(); out, last, i, x = [], 0, 0, int(.010 * sr); f = np.linspace(0, 1, x)
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            L = (j - i) * w / sr; k = next((b for l, b in KEEP if L > l), None)
            if k and i > 4 and j < len(q) - 2:
                c = (i * w + j * w) // 2; h = int((L - k) * sr / 2); s = a[last:c - h + x].copy(); s[-x:] *= 1 - f; out.append(s); last = c + h
            i = j
        else: i += 1
    out.append(a[last:].copy()); y = out[0]
    for s in out[1:]: s[:x] *= f; y[-x:] += s[:x]; y = np.concatenate([y, s[x:]])
    return y


def make():
    a, sr = sf.read(RAW); a = tighten(a, sr)
    k = int(.11 * sr); g = np.ones(len(a)); g[:k] = 1.9; g[k:k + 480] = np.linspace(1.9, 1, 480); a = a * g          # the first word is swallowed at this speed: lift it
    n = int(.006 * sr); a[:n] *= np.linspace(0, 1, n); a[-2 * n:] *= np.linspace(1, 0, 2 * n); v = resample_poly(a, 2, 1)
    def pk(x, f, Q, g):
        A_ = 10 ** (g / 40); W = 2 * np.pi * f / SR; al = np.sin(W) / 2 / Q; b = np.array([1 + al * A_, -2 * np.cos(W), 1 - al * A_]); d = np.array([1 + al / A_, -2 * np.cos(W), 1 - al / A_]); return lfilter(b / d[0], d / d[0], x)
    y = sosfilt(butter(2, 70, "high", fs=SR, output="sos"), v); y = pk(pk(pk(y, 130, .8, 2.4), 380, 1., -2.), 3000, .9, 3.5)
    env = np.sqrt(np.convolve(y ** 2, np.ones(960) / 960, "same")) + 1e-6; ref = np.percentile(env[env > .01], 60); y *= np.clip((ref / env) ** .40, .5, 1.7)
    y *= 10 ** ((-16 - pyln.Meter(SR).integrated_loudness(y)) / 20); return np.tanh(y * 1.05) / 1.05


if __name__ == "__main__":
    os.makedirs(O, exist_ok=True)
    if len(sys.argv) > 1:
        from kokoro_onnx import Kokoro
        M = os.path.expanduser("~/.cache/kokoro"); k = Kokoro(M + "/kokoro-v1.0.onnx", M + "/voices-v1.0.bin"); a, sr = k.create(SPOKEN, voice="bm_george", speed=float(sys.argv[1]), lang="en-gb"); sf.write(RAW, a, sr)
    y = make(); W = audible(y, words(y)); s = np.where(np.abs(y) > .012)[0]
    json.dump(dict(text=TEXT, spoken=SPOKEN, voice="Kokoro bm_george", start=round(s[0] / SR, 3), end=round(s[-1] / SR, 3), words=W), open(O + "/narration.json", "w"), indent=0)
    sf.write(O + "/narration_dry.wav", y, SR, subtype="PCM_24"); print("%.2f s, voiced %.3f-%.3f" % (len(y) / SR, s[0] / SR, s[-1] / SR), W)
