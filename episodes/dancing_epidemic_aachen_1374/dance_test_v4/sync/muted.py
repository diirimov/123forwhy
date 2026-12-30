"""python3 muted.py FILM.mp4 : the film without its sound. How the drawn people move up and down is read from the pixels alone (rows of the picture laid against the rows of the picture before, background left out);
is there a pulse, what tempo has it, and where do its lowest points fall against the kicks?"""
import sys, os, json, subprocess, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); K = np.array([k["t"] for k in json.load(open(H + "/beatmap.json"))["kicks"]]); w, h = 270, 480
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-an", "-vf", "scale=%d:%d:flags=area" % (w, h), "-pix_fmt", "gray", "-f", "rawvideo", "-"], capture_output=True).stdout, np.uint8).reshape(-1, h, w).astype(float); n = len(x)
bg = np.median(x, 0); mo = np.abs(x - bg); y0, y1 = 120, 300; d = np.array([[float(((x[i, y0 + s:y1 + s] - x[i - 1, y0:y1]) ** 2 * (np.maximum(mo[i - 1, y0:y1], 0) > 14)).sum()) for s in range(-9, 10)] for i in range(1, n)]); v = []
for r in d:
    j = int(np.clip(r.argmin(), 1, 17)); a, b, c = r[j - 1:j + 2]; v.append(j - 9 + .5 * (a - c) / (a - 2 * b + c + 1e-9))
v = np.r_[0, v] * 4; p = np.cumsum(v - np.mean(v)); same = int((np.abs(np.diff(x, axis=0)).mean((1, 2)) < .02).sum()); f = np.fft.rfftfreq(4096, 1 / 60); S = np.abs(np.fft.rfft((v - v.mean()) * np.hanning(n), 4096)); b_ = (f > .8) & (f < 6); pk = f[b_][S[b_].argmax()]
print("%d pictures, equal to the one before: %d" % (n, same)); print("strongest pulse in the silent picture: %.1f BPM (the music: 134), %.1f times the rest" % (60 * pk, S[b_].max() / np.median(S[b_])))
up = np.interp(np.arange(0, n, .1), np.arange(n), p); L = []
for k in K[1:-1]: a = int((k * 60 - 3) * 10); q = up[a:a + 180]; L.append((q.argmax() / 10 - 3) / 60 * 1000)
print("lowest point of the crowd after each kick (ms):", [round(q) for q in L], "| fastest fall %.0f px a picture" % v.max())
