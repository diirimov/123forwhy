"""python3 qa_full.py [stems]: the whole song measured section by section. With stems (render.py full --stems --tmp first): how far the tune stands above the band, and how much of it a stranger (a transcription network) hears."""
import os, sys, json, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfiltfilt, resample_poly
import song_full as M
from look import heard
TMP = os.environ.get("VICE_TMP", "/tmp/vice"); N = M.NAME; st = "stems" in sys.argv; p = f"{TMP}/{N}.wav" if st else f"../{N}.wav"; c = json.load(open(f"{os.path.dirname(p)}/cues/{N}_BEATS.json")); y, sr = sf.read(p); Mt = pyln.Meter(sr); B = c["bars"] + [M.LENGTH]
SEC = [("open", 0, 3), ("havana", 3, 7), ("race", 8, 12), ("night", 12, 16), ("bill", 16, 20), ("net", 20, 24), ("trial", 25, 29), ("major", 29, 31), ("fall", 32, 36), ("doors", 36, 38), ("home", 38, 41)]
band = lambda m, lo, hi: sosfiltfilt(butter(4, [lo, hi], "band", fs=sr, output="sos"), m, axis=0); q = lambda z: 20 * np.log10(np.sqrt(np.mean(z ** 2)) + 1e-9)
print(f"{len(y)/sr:.3f} s, {Mt.integrated_loudness(y):.1f} LUFS, true peak {20*np.log10(np.abs(resample_poly(y,4,1,axis=0)).max()):.2f}, mono loss {Mt.integrated_loudness(y)-Mt.integrated_loudness(np.repeat(y.mean(1,keepdims=True),2,1)):.2f}")
S = {f[:-4]: sf.read(f"{TMP}/stems/{N}/{f}")[0] for f in sorted(os.listdir(f"{TMP}/stems/{N}"))} if st else {}
A = heard(y); fr = 142 * 22050 / 36164; low = band(y.mean(1), 40, 250); u = 15 / M.BPM
for n, a, b in SEC:
    i, j = int(B[a] * sr), int(B[b] * sr); z = y[i:j]; m = z.mean(1); o = [q(band(m, f / 2 ** .5, min(f * 2 ** .5, 23000))) for f in (63, 125, 250, 500, 1000, 2000, 4000, 8000)]; o = np.array(o) - max(o)
    e = np.array([[q(low[int((B[k] + s * u) * sr):int((B[k] + (s + .95) * u) * sr)]) for s in range(16)] for k in range(a, b) if M.BARS[k] == 16 and k not in M.STOP]) if any(k not in M.STOP for k in range(a, b)) else None
    off = (e.mean(0)[[2, 3, 6, 7, 10, 11, 14, 15]].mean() - e.mean(0)[[0, 4, 8, 12]].mean()) if e is not None and len(e) else 0
    L = [x for x in c["notes"]["lead"] if B[a] - .01 <= x["t"] < B[b] - .01]; hit = 0
    for x in L:
        i0 = int((x["t"] + .02) * fr); w = A[i0:i0 + max(3, int(min(x["dur"], .25) * fr))].max(0); k = x["midi"] - 21; hit += max(w[k], w[k - 12], w[min(k + 12, 87)]) > .3
    s = f"{n:7s} {B[a]:6.2f}  {Mt.integrated_loudness(z):6.1f} LUFS  off {off:5.1f}  heard {100*hit/max(len(L),1):3.0f} %  oct " + " ".join("%4.0f" % v for v in o)
    if st:
        mix = sum(S.values()); le = sum(S[k] for k in M.LEADS if k in S); R = mix - le; f = lambda s_, x: q(band(s_[max(int((x["t"] - .05) * sr), 0):int((x["t"] + x["dur"] + .05) * sr)].mean(1), 350, 4500)); d = [f(le, x) - f(R, x) for x in L]; s += "  tune over band %+.1f (worst %+.1f at %.2f)" % (np.median(d), min(d), L[int(np.argmin(d))]["t"])
        lv = sorted(((Mt.integrated_loudness(v[i:j]), k) for k, v in S.items()), reverse=True); s += "  | " + " ".join("%s%.0f" % (k, v) for v, k in lv[:11] if np.isfinite(v))
    print(s)
