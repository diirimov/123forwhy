"""python3 meters.py WAV BPM ... : balance (octave bands re the loudest), punch, low-end movement per 16th, gaps, width, pulse"""
import sys, numpy as np, soundfile as sf, pyloudnorm as pyln, librosa, warnings
from scipy.signal import butter, sosfiltfilt, resample_poly
warnings.filterwarnings("ignore")
HIT = [0, -2, -6, -9, -12, -15, -18, -22]          # average spectrum of chart records, octaves 63 Hz .. 8 kHz (after Pestana et al. 2013), for orientation


def band(m, lo, hi, sr=48000): return sosfiltfilt(butter(4, [lo, min(hi, 23000)], "band", fs=sr, output="sos"), m)


def run(p, bpm):
    y, sr = sf.read(p, always_2d=True); y = y[: 15 * sr]; m = y.mean(1); s = (y[:, 0] - y[:, 1]) / 2; L = pyln.Meter(sr).integrated_loudness(y); q = lambda z: 20 * np.log10(np.sqrt(np.mean(z ** 2)) + 1e-9); b = [q(band(m, f / 2 ** .5, f * 2 ** .5)) for f in (63, 125, 250, 500, 1000, 2000, 4000, 8000)]; b = np.array(b) - max(b)
    u = 15 / bpm; low = band(m, 35, 140); e = np.array([q(low[int(k * u * sr):int((k + .95) * u * sr)]) for k in range(int(15 / u) - 1)]); n = len(e) // 16; g = np.array([e[i::16][:n].mean() for i in range(16)]); full = np.array([q(m[int(k * u * sr):int((k + .9) * u * sr)]) for k in range(int(15 / u) - 1)]); o = librosa.onset.onset_strength(y=m, sr=sr, hop_length=256, aggregate=np.median); o = o - o.mean(); a = np.correlate(o, o, "full")[len(o) - 1:]; a /= a[0]; k = lambda beats: a[int(round(beats * 60 / bpm * sr / 256)) - 2: int(round(beats * 60 / bpm * sr / 256)) + 3].max(); tp = 20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max())
    print(p.split("/")[-1][-36:], "LUFS %.1f TP %.1f crest %.1f side %.1f | bands" % (L, tp, 20 * np.log10(np.abs(m).max()) - q(m), q(s) - q(m)), " ".join("%.0f" % v for v in b), "| pulse 1/2/4 beats %.2f %.2f %.2f" % (k(1), k(2), k(4)), "| quietest 16ths re median %.0f dB" % (np.sort(full)[:4].mean() - np.median(full)));  print("     low end per 16th:", " ".join("%.0f" % (v - g.max()) for v in g))


if __name__ == "__main__":
    print("chart records, orientation:".ljust(74), " ".join(map(str, HIT)))
    for p, b in zip(sys.argv[1::2], sys.argv[2::2]): run(p, float(b))
