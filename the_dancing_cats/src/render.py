"""Frame renderer: shots -> grade/post -> subtitles/title. Parallel encode to H.264 + muxed audio.

usage:
  python3 render.py preview t1 t2 ...        -> stills of given times into ../stills/_preview
  python3 render.py sheet [out.png] [t ...]  -> contact sheet (default: mid-frame of every shot)
  python3 render.py cache                    -> prebuild every set into assets/cache
  python3 render.py video [f0 f1]            -> export/THE_DANCING_CATS_FINAL_1080P60.mp4
"""
import os
import subprocess
import sys
import time
import numpy as np
import skia
import engine as E
import fx as F
from engine import W, H, FPS, paint, clamp, ease, ease_out
import common
import shots_a  # noqa: F401  (registers shots)
import shots_b  # noqa: F401
from common import SHOTS, Ctx, find_shot

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
AUDIO = os.path.join(ROOT, "assets", "audio_mix.wav")
OUT = os.path.join(ROOT, "export", "THE_DANCING_CATS_FINAL_1080P60.mp4")
N_FRAMES = 3876            # 64.6 s, the full length of the soundtrack

SUBS = [
    (0.05, 2.20, "Japan, 1956."),
    (2.20, 3.65, "The cats started dancing."),
    (3.70, 5.30, "Then the humans did too."),
    (5.40, 8.70, "It began near the sea."),
    (8.85, 12.30, "The cats moved first."),
    (12.45, 14.10, "They spun."),
    (14.20, 16.00, "They trembled."),
    (16.10, 19.30, "Nobody understood why."),
    (19.50, 22.70, "Then the humans changed too."),
    (22.80, 24.60, "Hands shook."),
    (24.75, 28.20, "Bodies stopped obeying."),
    (28.40, 31.70, "Doctors were overwhelmed."),
    (31.85, 35.20, "No one knew the cause."),
    (35.40, 38.80, "The answer was in the water."),
    (38.90, 43.90, "And in the fish."),
    (44.25, 47.60, "Mercury entered the food chain."),
    (47.75, 51.20, "It attacked the nervous system."),
    (53.10, 56.50, "They were never dancing."),
    (56.65, 60.00, "They were dying."),
]
TITLE_T0, END_FADE0, END_T = 60.25, 63.75, N_FRAMES / FPS
SUB_Y = 1520


def draw_sub(c, t):
    for t0, t1, s in SUBS:
        if t0 <= t < t1:
            fi = ease_out(clamp((t - t0) / 0.14))
            fo = clamp((t1 - t) / 0.16)
            a = fi * fo
            y = SUB_Y + 12 * (1 - fi)
            E.text(c, s, W / 2, y + 4, 66, "sub", "#000000", 0.55 * a, stroke=14, blur=10)
            E.text(c, s, W / 2, y, 66, "sub", "#ffffff", a, stroke=9, stroke_c="#0a0a0a")


def draw_title(c, t):
    if t < TITLE_T0:
        return
    u1 = ease_out(clamp((t - TITLE_T0) / 0.9))
    u2 = ease_out(clamp((t - TITLE_T0 - 0.45) / 0.9))
    u3 = ease_out(clamp((t - TITLE_T0 - 1.0) / 0.9))
    y0 = H * 0.36
    c.drawRect(skia.Rect.MakeWH(W, H), paint(shader=E.radial((W / 2, y0), 700, ["#000000", "#000000"], None, [0.45 * u1, 0.0])))
    E.text(c, "水俣病", W / 2, y0 + 10 * (1 - u1), 170, "jp", "#f2f0ea", u1, tracking=40)
    E.text(c, "MINAMATA DISEASE", W / 2, y0 + 130 + 10 * (1 - u2), 70, "title_b", "#f2f0ea", u2, tracking=10)
    c.drawRect(skia.Rect.MakeXYWH(W / 2 - 160 * u2, y0 + 172, 320 * u2, 2), paint("#f2f0ea", 0.7 * u2))
    E.text(c, "Kumamoto, Japan  ·  1956", W / 2, y0 + 245 + 8 * (1 - u3), 42, "title", "#e6e4de", 0.9 * u3, tracking=3)


def global_fx(t):
    """Fade-in, gap darkening before the climax, fade to black at the end."""
    darken = 0.0
    if 49.10 <= t < 49.467:
        darken = 0.85 * ease(clamp((t - 49.10) / 0.15))
    if t < 0.25:
        darken = max(darken, 1 - ease_out(t / 0.25))
    return darken


def end_fade(t):
    return ease(clamp((t - END_FADE0) / (END_T - END_FADE0 - 0.05))) if t > END_FADE0 else 0.0


class Renderer:
    def __init__(self):
        self.surf = E.surface(W, H)
        self.post = F.Post()

    def frame(self, fi):
        t = fi / FPS
        c = self.surf.getCanvas()
        c.clear(skia.ColorBLACK)
        sh = find_shot(t)
        ctx = Ctx(c, t, t - sh["t0"], sh["t1"] - sh["t0"], fi)
        c.save()
        res = sh["fn"](ctx) or {}
        c.restore()
        g = sh["grade"]
        g = g(ctx.u) if callable(g) else F.GRADES[g]
        if "grade" in res:
            g = res["grade"]
        darken = max(global_fx(t), res.get("darken", 0.0))
        out = self.post.apply(self.surf, g, fi, flash=res.get("flash", 0.0), darken=darken,
                              grain=res.get("grain", 0.06), vig=res.get("vig", 0.62))
        oc = out.getCanvas()
        draw_sub(oc, t)
        draw_title(oc, t)
        ef = end_fade(t)
        if ef > 0:
            oc.drawRect(skia.Rect.MakeWH(W, H), paint("#000000", ef))
        return out


def warm_cache():
    for k in common.BUILD:
        t0 = time.time(); common.get(k); print("set", k, round(time.time() - t0, 1), flush=True)


def preview(times, folder):
    os.makedirs(folder, exist_ok=True)
    R = Renderer()
    for t in times:
        fi = int(round(float(t) * FPS))
        t0 = time.time()
        R.frame(fi).makeImageSnapshot().save(os.path.join(folder, f"f{fi:05d}.png"), skia.kPNG)
        print(t, find_shot(fi / FPS)["name"], round(time.time() - t0, 2), "s", flush=True)


def sheet(times, fn, cols=6, scale=0.25):
    R = Renderer()
    w, h = int(W * scale), int(H * scale)
    rows = (len(times) + cols - 1) // cols
    S = E.surface(w * cols, h * rows)
    C = S.getCanvas(); C.clear(skia.ColorBLACK)
    for i, t in enumerate(times):
        fi = int(round(t * FPS))
        t0 = time.time()
        img = R.frame(fi).makeImageSnapshot()
        print(f"{t:.2f}", find_shot(t)["name"], round(time.time() - t0, 2), flush=True)
        C.drawImageRect(img, skia.Rect.MakeXYWH((i % cols) * w, (i // cols) * h, w, h), skia.SamplingOptions(skia.FilterMode.kLinear))
        E.text(C, f"{t:.2f}", (i % cols) * w + 8, (i // cols) * h + 26, 22, "sub", "#ffff00", align="left", stroke=3)
    S.makeImageSnapshot().save(fn, skia.kPNG)


# --------------------------------------------------------------------------- #
def _worker(args):
    wid, f0, f1, path = args
    R = Renderer()
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", "-profile:v", "high",
           "-x264-params", "keyint=120:min-keyint=60", "-threads", "1", path]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    t0 = time.time()
    for fi in range(f0, f1):
        arr = R.frame(fi).makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType)
        p.stdin.write(np.ascontiguousarray(arr).tobytes())
        if (fi - f0) % 120 == 0:
            print(f"[w{wid}] {fi - f0}/{f1 - f0}  {time.time() - t0:.0f}s", flush=True)
    p.stdin.close(); p.wait()
    return path


def video(f_start=0, f_end=N_FRAMES, workers=4):
    import multiprocessing as mp
    warm_cache()
    tmp = os.path.join(ROOT, "assets", "chunks"); os.makedirs(tmp, exist_ok=True)
    nchunk = workers * 4
    bounds = np.linspace(f_start, f_end, nchunk + 1).astype(int)
    jobs = [(i, int(bounds[i]), int(bounds[i + 1]), os.path.join(tmp, f"c{i:02d}.mp4")) for i in range(nchunk)]
    with mp.get_context("fork").Pool(workers) as pool:
        paths = pool.map(_worker, jobs, chunksize=1)
    lst = os.path.join(tmp, "list.txt")
    with open(lst, "w") as f:
        for p in paths:
            f.write(f"file '{p}'\n")
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst,
                           "-ss", f"{f_start / FPS:.4f}", "-t", f"{(f_end - f_start) / FPS:.4f}", "-i", AUDIO,
                           "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", "48000",
                           "-movflags", "+faststart", OUT])
    print("wrote", OUT)


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "preview":
        preview([float(a) for a in sys.argv[2:]], os.path.join(ROOT, "stills", "_preview"))
    elif mode == "sheet":
        fn = sys.argv[2] if len(sys.argv) > 2 else "/tmp/claude-0/s/113925298512/scratchpad/shots.png"
        ts = [float(a) for a in sys.argv[3:]] or [(s["t0"] + s["t1"]) / 2 for s in SHOTS]
        sheet(ts, fn)
    elif mode == "cache":
        warm_cache()
    elif mode == "video":
        a = int(sys.argv[2]) if len(sys.argv) > 2 else 0
        b = int(sys.argv[3]) if len(sys.argv) > 3 else N_FRAMES
        video(a, b)
