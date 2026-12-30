"""python3 debug.py FILM.mp4 contacts.json OUT.mp4 [slow] : INTERNAL preview only. The film with the waveform and its kicks, a lamp on every kick, a ring round every foot at the moment it touches, the height of the hips. slow: half speed"""
import sys, os, json, subprocess, numpy as np, soundfile as sf
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); F, CJ, O = sys.argv[1:4]; slow = 2 if len(sys.argv) > 4 else 1; C = json.load(open(CJ)); M = json.load(open(H + "/beatmap.json")); K = [k["t"] for k in M["kicks"]]; CL = [c["t"] for c in M["claps"]]; W, Hh = 720, 1280; s = W / 1080
wav = H + "/../music/AACHEN_V2_DROP_6S.wav"; y, sr = sf.read(wav); e = np.abs(y.mean(1)); e = e[:len(e) // 200 * 200].reshape(-1, 200).max(1); e /= e.max(); col = dict(lies=(255, 90, 90), bruno=(150, 220, 90), till=(120, 190, 255), agnes=(90, 120, 255), ilse=(255, 160, 150))
inp = subprocess.Popen(["ffmpeg", "-v", "error", "-i", F, "-vf", "scale=%d:%d" % (W, Hh), "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], stdout=subprocess.PIPE); af = ["-filter:a", "atempo=0.5"] if slow == 2 else []
out = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "%dx%d" % (W, Hh), "-r", str(60 // slow), "-i", "-", "-i", wav, *af, "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", O], stdin=subprocess.PIPE); ft = ImageFont.load_default(28)
hip = {n: np.array([f["hip"] for f in d["frames"]]) for n, d in C.items()}
for n in range(360):
    b = inp.stdout.read(W * Hh * 3)
    if len(b) < W * Hh * 3: break
    im = Image.frombytes("RGB", (W, Hh), b); d = ImageDraw.Draw(im, "RGBA"); t = n / 60; d.rectangle([0, 0, W, 250], fill=(10, 8, 14, 215)); X = lambda u: 360 + (u - t) * 300
    for x in range(W): i = int((t + (x - 360) / 300) * 240); v = e[i] if 0 <= i < len(e) else 0; d.line([x, 80 - 55 * v, x, 80 + 55 * v], fill=(200, 200, 215, 200))
    for j, k in enumerate(K):
        if abs(X(k) - 360) < 380: d.line([X(k), 18, X(k), 240], fill=(255, 210, 60, 255), width=3); d.text((X(k) + 6, 14), str(j % 8 + 1), fill=(255, 210, 60, 255), font=ft)
    for q in M["percussion"]:
        if abs(X(q["t"]) - 360) < 380: d.line([X(q["t"]), 120, X(q["t"]), 240], fill=(120, 200, 255, 160), width=2)
    for a, c in col.items():
        P = [(X(m / 60), 235 - (hip[a][m] - hip[a].min()) * 2.6) for m in range(max(0, n - 75), min(360, n + 75))]; d.line(P, fill=c + (230,), width=2); fr = C[a]["frames"][n]
        for i, u in C[a]["contacts"]:
            if 0 <= t - u < .13: p = fr["foot"][i]; r = 16 + 160 * (t - u); d.ellipse([p[0] * s - r, p[1] * s - r * .5, p[0] * s + r, p[1] * s + r * .5], outline=(255, 235, 60, int(255 * (1 - (t - u) / .13))), width=5)
        for i in (0, 1):
            if fr["h"][i] < .45: p = fr["foot"][i]; d.ellipse([p[0] * s - 6, p[1] * s + 8, p[0] * s + 6, p[1] * s + 20], fill=c + (255,))
    d.line([360, 0, 360, 250], fill=(255, 255, 255, 255), width=2); z = min([t - k for k in K if t - k >= -.002] or [9])
    if z < .10: d.rectangle([W - 74, 262, W - 14, 322], fill=(255, 210, 60, int(255 * (1 - z / .10))))
    d.text((14, 262), "frame %d  %.3f s" % (n, t), fill=(255, 255, 255, 255), font=ft); out.stdin.write(im.tobytes())
out.stdin.close(); out.wait(); print(O)
