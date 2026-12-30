"""python3 narrator.py [--new] : the opening line in the channel's voice (Kokoro bm_george, British English) -> ../narration/narration_v1|v2|v3_dry.wav (48 kHz mono, -16 LUFS) + .json (word times); each version has a take of its own, spoken at the speed that fills exactly its two opening bars.
One take; long silences are shortened, and only the first word (swallowed at this speed) is spoken longer. With --new the takes are made anew (needs the Kokoro model); without, the kept raw take is processed."""
import json, os, subprocess, sys, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly, lfilter

O = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../narration")); SR = 48000; V = {"v1": 1.19, "v2": 1.25, "v3": 1.22}; IN = {"v1": 1.25, "v2": 1.4, "v3": 1.7}
TEXT = "In America, a mysterious disease killed a hundred thousand people."
SPOKEN = TEXT
ALIGN = "in america a mysterious disease killed a hundred thousand people"
KEEP = [(.25, .11), (.15, .095), (.10, .075)]          # a silence longer than a is cut to b seconds


def words(y):
    from pocketsphinx import Decoder
    x = resample_poly(y, 1, 3); d = Decoder(samprate=16000, loglevel="FATAL"); d.set_align_text(ALIGN); d.start_utt(); d.process_raw((np.clip(x, -1, 1) * 32000).astype(np.int16).tobytes(), full_utt=True); d.end_utt()
    return [(g.word.split("(")[0], round(g.start_frame * .01, 2), round((g.end_frame + 1) * .01, 2)) for g in d.seg() if not g.word.startswith(("<", "["))]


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


def longer(a, sr, r, d=.085):
    """the first `d` seconds ("In") last `r` times as long at the same pitch, then join the take where the two waves agree best"""
    n = int(d * sr); m = int(.04 * sr); q = subprocess.run(["ffmpeg", "-v", "error", "-f", "f64le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", f"rubberband=tempo={1 / r}:window=short", "-f", "f64le", "-"], input=a[: n + m].astype(np.float64).tobytes(), capture_output=True, check=True).stdout
    b = np.frombuffer(q)[: int((n + m) * r)]; x = int(.012 * sr); c = int(n * r)
    e = max(range(c - int(.006 * sr), c + int(.006 * sr)), key=lambda i: np.dot(b[i:i + x], a[n:n + x]) / (np.linalg.norm(b[i:i + x]) + 1e-9)); f = np.linspace(0, 1, x)
    return np.concatenate([b[:e], b[e:e + x] * (1 - f) + a[n:n + x] * f, a[n + x:]])


def make(w):
    a, sr = sf.read(f"{O}/narration_{w}_raw_24k.wav"); a = longer(tighten(a, sr), sr, IN[w])
    k = int(.11 * IN[w] * sr); g = np.ones(len(a)); g[:k] = 1.9; g[k:k + 480] = np.linspace(1.9, 1, 480); a = a * g          # the first word is swallowed at this speed: lift it
    n = int(.006 * sr); a[:n] *= np.linspace(0, 1, n); a[-2 * n:] *= np.linspace(1, 0, 2 * n); v = resample_poly(a, 2, 1)
    def pk(x, f, Q, g):
        A_ = 10 ** (g / 40); W = 2 * np.pi * f / SR; al = np.sin(W) / 2 / Q; b = np.array([1 + al * A_, -2 * np.cos(W), 1 - al * A_]); d = np.array([1 + al / A_, -2 * np.cos(W), 1 - al / A_]); return lfilter(b / d[0], d / d[0], x)
    y = sosfilt(butter(2, 70, "high", fs=SR, output="sos"), v); y = pk(pk(pk(y, 130, .8, 2.4), 380, 1., -2.), 3000, .9, 3.5)
    env = np.sqrt(np.convolve(y ** 2, np.ones(960) / 960, "same")) + 1e-6; ref = np.percentile(env[env > .01], 60); y *= np.clip((ref / env) ** .40, .5, 1.7)
    y *= 10 ** ((-16 - pyln.Meter(SR).integrated_loudness(y)) / 20); return np.tanh(y * 1.05) / 1.05


if __name__ == "__main__":
    os.makedirs(O, exist_ok=True)
    if "--new" in sys.argv:
        from kokoro_onnx import Kokoro
        M = os.path.expanduser("~/.cache/kokoro"); k = Kokoro(M + "/kokoro-v1.0.onnx", M + "/voices-v1.0.bin")
        for w, sp in V.items(): a, sr = k.create(SPOKEN, voice="bm_george", speed=sp, lang="en-gb"); sf.write(f"{O}/narration_{w}_raw_24k.wav", a, sr)
    for w, sp in V.items():
        y = make(w); W = words(y); s = np.where(np.abs(y) > .012)[0]
        json.dump(dict(text=TEXT, spoken=SPOKEN, voice="Kokoro bm_george", speed=sp, start=round(s[0] / SR, 3), end=round(s[-1] / SR, 3), words=W), open(f"{O}/narration_{w}.json", "w"), indent=0)
        sf.write(f"{O}/narration_{w}_dry.wav", y, SR, subtype="PCM_24"); print(w, sp, "voiced %.3f-%.3f" % (s[0] / SR, s[-1] / SR), W)
