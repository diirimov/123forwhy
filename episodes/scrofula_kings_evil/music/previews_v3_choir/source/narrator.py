"""python3 narrator.py [speed] : the opening line in the channel's voice (Kokoro bm_george, British English) -> ../narration/narration_dry.wav (48 kHz mono, -16 LUFS) + narration.json (word times).
One take, never stretched. Only the silence after "1660," is shortened, and the first word, "In", is lifted by 4 dB. Word times: pocketsphinx forced alignment. The raw take is kept, so a rebuild needs no speech model."""
import json, os, sys, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly, lfilter
O = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../narration")); SR = 48000; TEXT = "In sixteen sixty, thousands believed only a king could cure this disease."; RAW = O + "/narration_raw_24k.wav"


def words(y):
    from pocketsphinx import Decoder
    x = resample_poly(y, 1, 3); d = Decoder(samprate=16000, loglevel="FATAL"); d.set_align_text(TEXT.lower().replace(",", "").replace(".", "")); d.start_utt(); d.process_raw((np.clip(x, -1, 1) * 32000).astype(np.int16).tobytes(), full_utt=True); d.end_utt(); return [(g.word, round(g.start_frame * .01, 2), round((g.end_frame + 1) * .01, 2)) for g in d.seg() if not g.word.startswith("<")]


def make(keep=.14):
    a, sr = sf.read(RAW); w = int(.01 * sr); rms = lambda a: np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)])
    e = rms(a); on = np.where(e > .02 * e.max())[0]; a = a[max(0, on[0] * w - int(.012 * sr)):min(len(a), (on[-1] + 1) * w + int(.05 * sr))].copy(); q = rms(a); q = q < .03 * q.max(); P = []; i = 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if j - i >= 12 and i > 20: P.append((j - i, i, j))
            i = j
        else: i += 1
    _, i, j = max(p for p in P if p[1] * .01 < 1.6); x = int(.012 * sr); f = np.linspace(0, 1, x); cut = max(0, (j - i) * w - int(keep * sr)); m = i * w + int(keep * sr * .55); s = a[:m + x].copy(); r = a[m + cut:].copy(); s[-x:] = s[-x:] * (1 - f) + r[:x] * f; a = np.concatenate([s, r[x:]])
    k = int(.085 * sr); g = np.ones(len(a)); g[:k] = 1.55; g[k:k + 480] = np.linspace(1.55, 1, 480); a = a * g                                  # the first word is swallowed at this speed: lift it
    n = int(.008 * sr); a[:n] *= np.linspace(0, 1, n); a[-3 * n:] *= np.linspace(1, 0, 3 * n); v = resample_poly(a, 2, 1)
    def pk(x, f, Q, g): A_ = 10 ** (g / 40); W = 2 * np.pi * f / SR; al = np.sin(W) / 2 / Q; b = np.array([1 + al * A_, -2 * np.cos(W), 1 - al * A_]); d = np.array([1 + al / A_, -2 * np.cos(W), 1 - al / A_]); return lfilter(b / d[0], d / d[0], x)
    y = sosfilt(butter(2, 70, "high", fs=SR, output="sos"), v); y = pk(pk(pk(y, 130, .8, 2.2), 380, 1., -2.), 3000, .9, 3.0); env = np.sqrt(np.convolve(y ** 2, np.ones(960) / 960, "same")) + 1e-6; ref = np.percentile(env[env > .01], 60); y *= np.clip((ref / env) ** .35, .5, 1.6)
    y *= 10 ** ((-16 - pyln.Meter(SR).integrated_loudness(y)) / 20); return np.tanh(y * 1.05) / 1.05


if __name__ == "__main__":
    os.makedirs(O, exist_ok=True)
    if len(sys.argv) > 1:
        from kokoro_onnx import Kokoro
        M = os.path.expanduser("~/.cache/kokoro"); k = Kokoro(M + "/kokoro-v1.0.onnx", M + "/voices-v1.0.bin"); a, sr = k.create(TEXT, voice="bm_george", speed=float(sys.argv[1]), lang="en-gb"); sf.write(RAW, a, sr)
    y = make(float(sys.argv[2]) if len(sys.argv) > 2 else .14); W = words(y); s = np.where(np.abs(y) > .012)[0]; json.dump(dict(text="In 1660, thousands believed only a king could cure this disease.", voice="Kokoro bm_george", start=round(s[0] / SR, 3), end=round(s[-1] / SR, 3), words=W), open(O + "/narration.json", "w"), indent=0); sf.write(O + "/narration_dry.wav", y, SR, subtype="PCM_24"); print("%.2f s" % (len(y) / SR), W)
