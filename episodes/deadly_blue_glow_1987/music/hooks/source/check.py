"""python3 check.py WAV BPM START [WAV BPM START ...]: groove, tune clarity, balance, phone and mono, per-bar loudness; the same meters for the approved masters and for these demos."""
import sys, numpy as np, soundfile as sf, pyloudnorm as pyln, librosa, warnings
from multiprocessing import Pool
from scipy.signal import butter, sosfilt, resample_poly
import groove_meter as G, grit_check as GR, tune_clarity as TC
warnings.filterwarnings("ignore"); M = lambda y: pyln.Meter(48000).integrated_loudness(y); bp = lambda y, a, b: sosfilt(butter(4, [a, b], "band", fs=48000, output="sos"), y, axis=0)


def one(z):
    p, bpm, st = z; g = G.measure(p, bpm, st, 8 if sf.info(p).duration - st >= 8 * 240 / bpm else 7); y, sr = sf.read(p, always_2d=True); full = y; i = int(st * sr); y = y[i:i + int(8 * 240 / bpm * sr)]; m = y.mean(1); L = M(y); bar = 240 / bpm; o = []
    for lo, hi in ((30, 200), (200, 2000), (2000, 10000)): e = librosa.onset.onset_strength(y=m, sr=sr, hop_length=256, fmin=lo, fmax=hi, n_mels=24); e = e - e.mean(); a = np.correlate(e, e, "full")[len(e) - 1:]; a /= a[0]; k = int(round(60 / bpm * sr / 256)); o.append(a[k - 2:k + 3].max())
    S = np.abs(np.fft.rfft(m)) ** 2; h = np.fft.rfftfreq(len(m), 1 / sr); en = lambda a, b: 10 * np.log10(S[(h > a) & (h < b)].sum() / S.sum()); c = TC.clarity(p, st, bpm, 7); gr = GR.windows(m, sr); tp = 20 * np.log10(np.abs(resample_poly(full, 4, 1, axis=0)).max())
    return "%s\n  LUFS %.1f TP %.2f crest %.1f | off_gap %.1f bass_gap %.1f bloom %.0f | clarity %.1f steady %.2f mud %.1f | pulse low/mid/high %.2f/%.2f/%.2f | phone %.1f mono %.2f side %.1f harsh3-8k %.1f grit %.1f/%.1f\n  bands31..16k %s | sub16 %s\n  per bar %s | voice band %s" % (p.split("/")[-1], L, tp, g["crest"], g["off_gap"], g["bass_gap"], g["kick_bloom_ms"], c["salience"], c["steady"], c["midfill"], *o, M(bp(y, 350, 9000)) - L, M(np.repeat(m[:, None], 2, 1)) - L, g["side_mid"], en(3000, 8000), np.median(gr), gr.max(), " ".join("%.0f" % v for v in g["bands"].values()), " ".join("%.0f" % v for v in g["sub16"]), " ".join("%.1f" % M(y[int(q * bar * sr):int((q + 1) * bar * sr)]) for q in range(8) if (q + 1) * bar * sr <= len(y) + 2), " ".join("%.1f" % M(bp(y[int(q * bar * sr):int((q + 1) * bar * sr)], 300, 3000)) for q in range(8) if (q + 1) * bar * sr <= len(y) + 2))


if __name__ == "__main__":
    a = sys.argv[1:]
    with Pool(4) as P: print("\n".join(P.map(one, [(a[i], float(a[i + 1]), float(a[i + 2])) for i in range(0, len(a), 3)])))
