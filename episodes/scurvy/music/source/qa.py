"""python3 qa.py WAV BPM FIRST_DOWNBEAT SWING [more ...]: one line of numbers per file, the same meters for the new songs and for the approved tracks of the channel.
off = low end between the kicks vs on them; pulse = onset autocorrelation at 1/2/4 beats; phone = LU lost above 350 Hz (a phone speaker); harsh = 3-8 kHz vs whole; aac = true peak after 128 kbit/s; seam = size of the step from the last sample to the first"""
import sys, os, subprocess, tempfile, warnings; warnings.filterwarnings("ignore")
from multiprocessing import Pool
import numpy as np, soundfile as sf, librosa, pyloudnorm as pyln
from scipy.signal import resample_poly, butter, sosfiltfilt
from groove_meter import measure
import grit_check


def tp(y): return 20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max() + 1e-12)
def f(y, lo=None, hi=None, sr=48000): return sosfiltfilt(butter(4, [lo, hi] if lo and hi else lo or hi, "band" if lo and hi else "high" if lo else "low", fs=sr, output="sos"), y, axis=0)


def go(a):
    p, bpm, st, sw = a[0], float(a[1]), float(a[2]), float(a[3]); bars = 8; y, sr = sf.read(p, always_2d=True); r = measure(p, bpm, st, bars, sw); w = y[int(st * sr):][: int(bars * 240 / bpm * sr)]; m = w.mean(1); M = pyln.Meter(sr); L = M.integrated_loudness
    o = librosa.onset.onset_strength(y=m, sr=sr, hop_length=256, aggregate=np.median); o = o - o.mean(); a = np.correlate(o, o, "full")[len(o) - 1:]; a /= a[0]; b = 60 / bpm; pk = lambda q: a[int(round(q * b * sr / 256)) - 2: int(round(q * b * sr / 256)) + 3].max()
    d = tempfile.mkdtemp(); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-c:a", "aac", "-b:a", "128k", f"{d}/a.m4a"]); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{d}/a.m4a", "-c:a", "pcm_f32le", f"{d}/a.wav"]); z, _ = sf.read(f"{d}/a.wav"); e = lambda q: 10 * np.log10(np.mean(q ** 2) + 1e-12); g = grit_check.windows(m, sr)
    return "%-24s %.3f s lufs %.1f crest %.1f tp %.2f aac %.2f | off %.1f pulse %.2f/%.2f/%.2f | phone %.1f mono %.2f side %.0f | harsh %.1f grit %.1f | oct %s | seam %.4f" % (os.path.basename(p)[:24], len(y) / sr, L(y), r["crest"], tp(y), tp(z), r["off_gap"], pk(1), pk(2), pk(4), L(f(y, 350)) - L(y), L(np.repeat(y.mean(1, keepdims=True), 2, 1)) - L(y), r["side_mid"], e(f(m, 3000, 8000)) - e(m), np.median(g), " ".join("%.0f" % v for v in list(r["bands"].values())[1:9]), np.abs(y[0] - y[-1]).max())


if __name__ == "__main__":
    a = sys.argv[1:]
    with Pool(4) as P: [print(l, flush=True) for l in P.imap(go, [a[i:i + 4] for i in range(0, len(a), 4)])]
