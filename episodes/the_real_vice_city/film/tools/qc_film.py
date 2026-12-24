"""python3 qc_film.py FILM.mp4 : one-frame pops, freezes, near-black stretches and the loop, measured on the delivered file (about half a minute)"""
import sys, subprocess, numpy as np
F = sys.argv[1]; w, h = 180, 320
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", F, "-vf", f"scale={w}:{h}:flags=area", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3).astype(np.int16); n = len(x); print(n, "frames", n / 60, "s")
d1 = np.array([0] + [np.abs(x[i] - x[i - 1]).mean() for i in range(1, n)]); d2 = np.array([0] + [np.abs(x[i + 1] - x[i - 1]).mean() for i in range(1, n - 1)] + [0])
for i in range(1, n - 1):
    if min(d1[i], d1[i + 1]) > 4 and d2[i] < .45 * min(d1[i], d1[i + 1]): print("one-frame pop at %.3f  %.1f %.1f / %.1f" % (i / 60, d1[i], d1[i + 1], d2[i]))
# the biggest local change (a hand that jumps): blocks of 20 px, against the median of the neighbourhood
b = np.abs(x[1:] - x[:-1]).mean(3).reshape(n - 1, 16, 20, 9, 20).mean((2, 4)); m = b.max((1, 2)); jumps = [i for i in range(6, n - 7) if m[i] > 22 and m[i] > 3.2 * np.median(np.r_[m[i - 6:i], m[i + 1:i + 7]])]
print("sudden changes at", " ".join("%.2f" % ((i + 1) / 60) for i in jumps))
run = 0
for i in range(1, n):
    if d1[i] < .06: run += 1
    else:
        if run >= 8: print("still for %d frames up to %.2f" % (run, i / 60))
        run = 0
dark = x.mean((1, 2, 3)); k = np.where(dark < 6)[0]; print("darkest frame %.2f at %.2f; frames under 6/255: %d (%s)" % (dark.min(), dark.argmin() / 60, len(k), f"{k.min()/60:.2f}-{k.max()/60:.2f}" if len(k) else ""))
print("loop: last frame to first %.2f; an ordinary step there %.2f %.2f" % (np.abs(x[-1] - x[0]).mean(), d1[-1], d1[1]))
