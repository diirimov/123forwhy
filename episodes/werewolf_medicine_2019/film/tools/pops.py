"""python3 tools/pops.py RENDER_DIR [names]: single-frame jumps inside a shot (a limb that changes layer, a missing frame). Uses the masters."""
import sys, subprocess, numpy as np
d = sys.argv[1]; T = [l.split() for l in open(d + "/table.txt")]; only = sys.argv[2:]
for n, a, b in T:
    if only and n not in only: continue
    a, b = int(a), int(b); w, h = 180, 320; r = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{d}/{n}.mp4", "-vf", f"scale={w}:{h},format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    if len(r) != (b - a) * w * h: print(n, "frames", len(r) / w / h, "expected", b - a); 
    if not r: continue
    x = np.frombuffer(r, np.uint8).reshape(-1, h, w).astype(float); e = np.abs(np.diff(x, axis=0)); B = e.reshape(len(e), h // 20, 20, w // 20, 20).mean((2, 4)).max((1, 2)); o = []
    for i in range(1, len(B) - 1):
        m = np.median(B[max(0, i - 6):i + 7]); s = max(B[i - 1], B[i + 1])
        if B[i] > 14 and B[i] > 3.2 * m and B[i] > 2.0 * s: o.append(f"{(a + i + 1) / 60:.3f}s f{a + i + 1} {B[i]:.0f}/{m:.0f}")
    print(n, "peak", round(B.max()), "median", round(float(np.median(B)), 1), "|", "; ".join(o))
