"""python3 tools/flash.py FILM : frame-wide flashes. A change counts when at least a quarter of the picture jumps in the SAME direction in one frame, by 0.10 or more of relative luminance, with the darker side below 0.80 (the idea of the WCAG limit: three flashes, that is six opposing changes, in any second).
A sweep or a fast pan, where bright and dark pass through the picture side by side, is movement and is listed separately: per frame less than a quarter goes up and less than a quarter goes down."""
import sys, subprocess, numpy as np
w, h = 90, 160; raw = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vf", f"scale={w}:{h}:flags=area", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.uint8).reshape(-1, h * w, 3); n = len(x); L = np.empty((n, h * w), np.float32); tab = np.arange(256) / 255.; tab = np.where(tab <= .04045, tab / 12.92, ((tab + .055) / 1.055) ** 2.4)
for i in range(n): L[i] = tab[x[i]] @ np.array([.2126, .7152, .0722])
ext = L[0].copy(); d = np.zeros(h * w); up_, dn_ = np.zeros(n), np.zeros(n)
for i in range(1, n):
    u = L[i] - ext; t = (np.abs(u) >= .10) & (np.sign(u) != d) & (np.minimum(L[i], ext) < .8); up_[i] = (t & (u > 0)).mean(); dn_[i] = (t & (u < 0)).mean(); d = np.where(t, np.sign(u), d); ext = np.where(t | (np.sign(u) == d), L[i], ext)
ev = [i for i in range(n) if max(up_[i], dn_[i]) >= .25]; mv = [i for i in range(n) if i not in ev and up_[i] + dn_[i] >= .25]
print("frame-wide changes in one direction:", " ".join("%.2f" % (i / 60) for i in ev)); print("most in any second:", max(sum(1 for j in ev if i <= j < i + 60) for i in range(n)), "(limit 6)"); print("fast movement (up and down side by side):", " ".join("%.2f" % (i / 60) for i in mv))
