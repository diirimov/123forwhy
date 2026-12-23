"""python3 check.py DIR : can a stranger understand the voices INSIDE the finished mix, are they in front, does it survive AAC and mono?"""
import sys, glob, os, subprocess, re, importlib
import numpy as np, soundfile as sf, pyloudnorm as pyln
import voice as V
from studio import *
d = sys.argv[1]; M = lambda y: pyln.Meter(SR).integrated_loudness(y)
SPOT = {"V4": ("pt", [(0, 8, 1.1), (1, 9, .7), (3, 8.5, 1.0), (7, 8.5, .9)], 130, .53), "V5": ("en", [(1, 11.5, .9), (3, 11.5, 1.0), (7, 11.5, .95)], 128, .57), "V6": ("ha", [(0, 1.5, 1.1), (1, 1.5, 1.1)], 118, .55)}
for p in sorted(glob.glob(d + "/*.wav")):
    k = re.search(r"V\d", os.path.basename(p)).group(0); y, _ = sf.read(p); L, sp, bpm, sw = SPOT[k]; D = Desk("x", bpm, sw); h = [V.understand(y[int(D.t(b, s) * SR): int((D.t(b, s) + l) * SR)], L) for b, s, l in sp]
    q = "/tmp/dd_aac.m4a"; pk = []
    for br in ("96k", "128k", "192k"): subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-c:a", "aac", "-b:a", br, q]); o = subprocess.run(["ffmpeg", "-hide_banner", "-i", q, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr; pk.append(re.findall(r"Peak:\s+(-?[\d.]+)", o)[-1])
    print(os.path.basename(p), len(y), "frames | recogniser in the mix:", h, "| AAC peaks", pk, "| mono %.2f LU" % (M(np.repeat(y.mean(1, keepdims=True), 2, 1)) - M(y)), "| phone (>300 Hz) %.1f LU" % (M(hp(y, 300, 4)) - M(y)))
