"""tune_clarity: how clearly ONE line stands out, the thing KURU and TETANUS share. Per 23 ms frame, constant-Q 60 bins/oct folded to semitones:
  salience   strongest note between C4 and C7 (harmonic sum) minus the median note, dB, mean over frames
  steady     share of frames whose strongest note stays put for >= 70 ms (a tune, not clutter)
  midfill    level of 150-700 Hz between the kicks relative to the lead band 700-3000 (mud), dB
python3 tune_clarity.py WAV START BPM [bars]"""
import sys, numpy as np, soundfile as sf, librosa


def clarity(p, start, bpm, bars=8):
    y, sr = sf.read(p); n = int(bars * 240 / bpm * sr); y = y[int(start * sr):int(start * sr) + n].mean(1)
    C = np.abs(librosa.cqt(y, sr=sr, fmin=librosa.midi_to_hz(60), n_bins=60 * 1 + 24, bins_per_octave=12, hop_length=1024)) if False else np.abs(librosa.cqt(y, sr=sr, fmin=librosa.midi_to_hz(58), n_bins=66, bins_per_octave=12, hop_length=1024, filter_scale=.7))
    H = np.zeros((36, C.shape[1]))
    for m in range(36):                                                  # C4..B6 as fundamentals
        for h, w in ((0, 1.), (12, .6), (19, .4), (24, .3)):
            if m + 2 + h < 66: H[m] += w * C[m + 2 + h]
    D = 20 * np.log10(H + 1e-9); top = D.argmax(0); sal = D.max(0) - np.median(D, 0); run = np.ones(len(top)); st = np.r_[True, np.diff(top) != 0]; ix = np.flatnonzero(st); L = np.diff(np.r_[ix, len(top)]); steady = L[L >= 4].sum() / len(top)
    S = np.abs(librosa.stft(y, n_fft=4096, hop_length=1024)) ** 2; f = librosa.fft_frequencies(sr=sr, n_fft=4096); b = lambda lo, hi: S[(f > lo) & (f < hi)].sum(0)
    return dict(salience=round(float(sal.mean()), 1), steady=round(float(steady), 2), midfill=round(float(np.median(10 * np.log10(b(150, 700) / (b(700, 3000) + 1e-12)))), 1))


if __name__ == "__main__": print(clarity(sys.argv[1], float(sys.argv[2]), float(sys.argv[3])))
