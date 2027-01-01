"""python3 qa.py [reference.wav ...] : measures the three previews (and any reference) the same way."""
import sys, os, glob, json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, resample_poly
import engine as E
from engine import lufs, true_peak
H = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(H, "..")
dB = lambda x: 20 * np.log10(np.maximum(x, 1e-9))
rms = lambda x: np.sqrt(np.mean(x ** 2))
bp = lambda x, a, b: sosfiltfilt(butter(4, [a, b], "band", fs=E.SR, output="sos"), x, axis=0)
BANDS = (31, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000)
def report(p):
    y, sr = sf.read(p); i = sf.info(p); m = y.mean(1); n = os.path.basename(p)[:-4]
    post = m[int(3.7 * sr):]
    lv = np.array([dB(rms(bp(post, c / 2 ** .5, min(c * 2 ** .5, 23000)))) for c in BANDS]); lv -= lv.max()
    phone = bp(y, 450, 7000)
    print(f"\n{n}: {sr} Hz {i.subtype} {i.channels}ch {len(y)/sr:.3f}s | {lufs(y):.1f} LUFS, TP {true_peak(y):.2f}, clipped {(np.abs(y)>.999).sum()} | phone-band {lufs(phone)-lufs(y):+.1f} LU | mono fold {lufs(np.stack([m,m],1))-lufs(y):+.2f} LU")
    print("  octaves after the drop:", " ".join(f"{c}:{v:.0f}" for c, v in zip(BANDS, lv)))
    d = np.abs(np.diff(m, 2)); z = d / (np.convolve(d, np.ones(2400) / 2400, "same") + 1e-4); print("  clicks:", int(((z > 60) & (d > .15)).sum()), "| DC", f"{m.mean():.1e}",
          "| first 20 ms", f"{dB(rms(m[:960])):.0f} dB", "| last 100 ms", f"{dB(rms(m[-4800:])):.0f} dB")
    print("  level per 0.5 s:", " ".join(f"{dB(rms(m[k:k + sr // 2])):.0f}" for k in range(0, len(m) - sr // 2 + 1, sr // 2)))
    cue = f"{O}/cues/{n}_BEATMAP.json"
    if os.path.exists(cue):
        J = json.load(open(cue)); mu, _ = sf.read(f"{O}/music_only/{n}_MUSIC_ONLY.wav"); d0 = J["drop_s"]; a, b = int(J["narrator"]["start"] * sr), int(J["narrator"]["end"] * sr)
        v, _ = sf.read(f"{O}/stems/{n}/narrator.flac"); v = v[:len(y)] * E.db(-J["stem_pad_db"])
        print(f"  voice over music {lufs(v[a:b]) - lufs(mu[a:b]):+.1f} LU | drop minus intro {lufs(mu[int(d0*sr):]) - lufs(mu[:int(d0*sr)]):+.1f} LU | low <120 Hz side/mid {dB(rms(bp((y[:,0]-y[:,1])/2,25,120))/rms(bp(m,25,120))):.0f} dB")
for p in sorted(glob.glob(O + "/MALARIA_V*.wav")) + sys.argv[1:]: report(p)
