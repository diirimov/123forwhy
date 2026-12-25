"""python3 tools/narrator.py : audio/narration_raw_24k.wav -> audio/narration_dry.wav (48 kHz mono, -16 LUFS) + audio/narration.json (word times on the film's clock).
One take. Only the silence at its three commas is shortened (nothing is stretched), so that "face", "family" and "home" fall on their pictures and the gate shuts right after the last word.
A little chest, a little less box, clearer consonants."""
import json, os, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly, lfilter
F = os.path.dirname(os.path.abspath(__file__)) + "/.."; a, sr = sf.read(F + "/audio/narration_raw_24k.wav"); START = .04; KEEP = [.12, .15, .12]; SR = 48000
w = int(.01 * sr); e = np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)]); on = np.where(e > .02 * e.max())[0]; a = a[max(0, on[0] * w - int(.012 * sr)):min(len(a), (on[-1] + 1) * w + int(.05 * sr))].copy()
e = np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)]); q = e < .03 * e.max(); P = []; i = 0
while i < len(q):
    if q[i]:
        j = i
        while j < len(q) and q[j]: j += 1
        if j - i >= 10 and i > 20: P.append((i, j))
        i = j
    else: i += 1
P = P[:3]; assert len(P) == 3, P; out = []; pos = 0; x = int(.012 * sr); f = np.linspace(0, 1, x)
for (i, j), k in zip(P, KEEP):                                                     # cut the middle of the silence, cross-fade 12 ms
    cut = max(0, (j - i) * w - int(k * sr)); m = i * w + int(k * sr * .55); seg = a[pos:m + x].copy(); seg[-x:] *= 1 - f; nx = m + cut; a[nx:nx + x] *= f
    if out: out[-1][-x:] += seg[:x]; seg = seg[x:]
    out.append(seg); pos = nx
seg = a[pos:].copy(); out[-1][-x:] += seg[:x]; out.append(seg[x:]); a = np.concatenate(out)
n = int(.008 * sr); a[:n] *= np.linspace(0, 1, n); a[-3 * n:] *= np.linspace(1, 0, 3 * n); v = resample_poly(np.concatenate([np.zeros(int((START - .012) * sr)), a]), 2, 1)
def pk(x, f, Q, g): A_ = 10 ** (g / 40); W = 2 * np.pi * f / SR; al = np.sin(W) / 2 / Q; b = np.array([1 + al * A_, -2 * np.cos(W), 1 - al * A_]); d = np.array([1 + al / A_, -2 * np.cos(W), 1 - al / A_]); return lfilter(b / d[0], d / d[0], x)
y = sosfilt(butter(2, 70, "high", fs=SR, output="sos"), v); y = pk(pk(pk(y, 130, .8, 2.2), 380, 1., -2.), 3000, .9, 3.0)
env = np.sqrt(np.convolve(y ** 2, np.ones(960) / 960, "same")) + 1e-6; ref = np.percentile(env[env > .01], 60); y *= np.clip((ref / env) ** .35, .5, 1.6)
y *= 10 ** ((-16 - pyln.Meter(SR).integrated_loudness(y)) / 20); y = np.tanh(y * 1.05) / 1.05; sf.write(F + "/audio/narration_dry.wav", y, SR, subtype="PCM_24"); s = np.where(np.abs(y) > .012)[0]
from pocketsphinx import Decoder
x16 = resample_poly(y, 1, 3); d = Decoder(samprate=16000, loglevel="FATAL"); d.set_align_text("in medieval europe one disease could cost you your face your family and your home"); d.start_utt(); d.process_raw((np.clip(x16, -1, 1) * 32000).astype(np.int16).tobytes(), full_utt=True); d.end_utt()
W = [(g.word, round(g.start_frame * .01, 2), round((g.end_frame + 1) * .01, 2)) for g in d.seg() if not g.word.startswith("<")]; print(W); json.dump(dict(start=round(s[0] / SR, 3), end=round(s[-1] / SR, 3), words=W), open(F + "/audio/narration.json", "w")); print("speech", s[0] / SR, s[-1] / SR, "peak", np.abs(y).max())
