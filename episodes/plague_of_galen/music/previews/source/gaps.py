"""python3 gaps.py FILE.wav@DROP ... : holes in the music (no narrator): every place where 50 ms are more than 11 dB quieter than the second around them"""
import sys, numpy as np, soundfile as sf
for a in sys.argv[1:]:
    p, d = a.split("@"); y, sr = sf.read(p); w = int(.05 * sr); h = w // 5; e = np.array([10 * np.log10(np.mean(y[i:i + w] ** 2) + 1e-12) for i in range(0, len(y) - w, h)]); k = int(.5 * sr / h); o = []
    for i in range(len(e)):
        m = np.median(e[max(0, i - k):i + k]); t = i * h / sr
        if e[i] < m - 11 and (not o or t - o[-1][0] > .15): o.append((round(t, 2), round(e[i] - m)))
    print(p.split("/")[-1], "holes under the narrator:", [q for q in o if q[0] < float(d) - .02], "| in the dance part:", [q for q in o if q[0] >= float(d) - .02], "| deepest %.0f dB" % min(e[i] - np.median(e[max(0, i - k):i + k]) for i in range(len(e))))
