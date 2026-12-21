"""Render THE GREAT SMOG opening: frames -> post (bloom, grade) -> typography -> ffmpeg.

usage:
  python3 render.py stills OUTDIR t1 t2 ...        # graded stills (PNG)
  python3 render.py video OUT.mp4 [t0 t1] [--audio mix.wav] [--jobs 4]
"""
import os
import sys
import math
import subprocess
import numpy as np
import skia
from core import *
import shots as S
import typo

FPS = 60
DUR = 15.0

TIMELINE = [  # (start, end, fn)
    (0.0, S.B(3), S.s1_cough),
    (S.B(3), S.B(5), S.s2_soot),
    (S.B(5), S.B(12), S.s3_pullback),
]
try:
    import shots2 as S2
    TIMELINE += S2.TIMELINE
except ImportError:
    pass


def shot_at(t):
    for a, b, fn in TIMELINE:
        if a <= t < b:
            return a, b, fn
    return TIMELINE[-1]


def render(t, frame_idx=None):
    fi = int(round(t * FPS)) if frame_idx is None else frame_idx
    a, b, fn = shot_at(t)
    surf = skia.Surface(W, H)
    with surf as c:
        c.clear(skia.ColorBLACK)
        g = fn(c, t, t - a)
    img = to_array(surf)
    g = dict(g)
    bl = g.pop("bloom", 0.4)
    f = bloom(img, threshold=g.pop("bloom_th", 0.62), strength=bl, radius=60)
    out = grade(f, frame=fi, **g)
    out = typo.overlay(out, t)
    return out


def _work(i):
    return render(i / FPS, i)


def main():
    mode = sys.argv[1]
    if mode == "stills":
        import PIL.Image as Im
        od = sys.argv[2]
        os.makedirs(od, exist_ok=True)
        for ts in sys.argv[3:]:
            t = float(ts)
            Im.fromarray(render(t)).save(os.path.join(od, f"f_{t:06.3f}.png"))
            print("still", t, flush=True)
        return
    out = sys.argv[2]
    args = sys.argv[3:]
    audio = None
    jobs = 4
    if "--audio" in args:
        audio = args[args.index("--audio") + 1]
        args = [a for i, a in enumerate(args) if a != "--audio" and (i == 0 or args[i - 1] != "--audio")]
    if "--jobs" in args:
        jobs = int(args[args.index("--jobs") + 1])
        args = [a for i, a in enumerate(args) if a != "--jobs" and (i == 0 or args[i - 1] != "--jobs")]
    t0, t1 = (float(args[0]), float(args[1])) if len(args) >= 2 else (0.0, DUR)
    i0, i1 = int(round(t0 * FPS)), int(round(t1 * FPS))
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
    if audio:
        cmd += ["-ss", f"{t0}", "-t", f"{t1 - t0}", "-i", audio, "-c:a", "aac", "-b:a", "256k", "-ar", "48000"]
    cmd += ["-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-profile:v", "high", "-level", "4.2",
            "-r", str(FPS), "-movflags", "+faststart", "-shortest" if audio else "-an", out]
    cmd = [x for x in cmd if x != "-an"] + ([] if audio else [])
    if not audio:
        cmd.insert(-1, "-an")
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    import multiprocessing as mp
    with mp.get_context("fork").Pool(jobs) as pool:
        for k, fr in enumerate(pool.imap(_work, range(i0, i1), chunksize=2)):
            p.stdin.write(fr.tobytes())
            if k % 60 == 0:
                print(f"frame {i0 + k}/{i1}", flush=True)
    p.stdin.close()
    p.wait()
    print("done", out)


if __name__ == "__main__":
    main()
