"""python3 tools/flash.py FILM.mp4 : general flashes (pairs of opposing luminance changes of 10 % or more over a quarter of the picture; more than 3 in any second is a risk)"""
import sys, subprocess, numpy as np
w, h = 90, 160; raw = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vf", f"scale={w}:{h}:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout; x = (np.frombuffer(raw, np.uint8).reshape(-1, h, w) / 255.) ** 2.2; T = []; ref = x[0].copy(); d = np.zeros((h, w))
for i in range(1, len(x)):
    df = x[i] - ref; up = (df > .1) & (np.minimum(x[i], ref) < .8); dn = (df < -.1) & (np.minimum(x[i], ref) < .8); fl = (up & (d < 0)) | (dn & (d > 0))
    if fl.mean() > .25: T.append(i / 60)
    m = up | dn; d = np.where(up, 1, np.where(dn, -1, d)); ref = np.where(m, x[i], np.where(d >= 0, np.maximum(ref, x[i]), np.minimum(ref, x[i])))
n = [sum(t <= u < t + 1 for u in T) / 2 for t in T]; print("opposing changes at", " ".join(f"{t:.2f}" for t in T), "| most flashes in one second:", max(n) if n else 0)
