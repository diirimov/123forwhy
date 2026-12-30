"""stick-and-volume sheets of a solution: python3 view.py in.npz out.png [front|side|both] : 16 or more moments of the phrase"""
import sys, numpy as np, dance as D, jax.numpy as jnp
from PIL import Image, ImageDraw
def pic(o, i, yaw, S=1.5, W=230, H=330):
    im = Image.new("RGB", (W * 2, H * 2), (236, 226, 206)); d = ImageDraw.Draw(im); c, s = np.cos(yaw), np.sin(yaw)
    pr = lambda q: (float((q[0] * c + q[2] * s) * S * 2 + W), float((H - 24 - q[1] * S) * 2)); g = lambda k: np.array(o[k][i])
    d.line([pr((-90, 0, 0)), pr((90, 0, 0))], fill=(150, 130, 110), width=2)
    for x in (-60, -30, 0, 30, 60): d.line([pr((x, 0, -8)), pr((x, -3, -8))], fill=(150, 130, 110), width=2)
    def seg(a, b, r, col): a, b = pr(a), pr(b); d.line([a, b], fill=col, width=int(r * S * 4)); [d.ellipse([p[0] - r * S * 2, p[1] - r * S * 2, p[0] + r * S * 2, p[1] + r * S * 2], fill=col) for p in (a, b)]
    zz = lambda k: -g(k)[0] * s + g(k)[2] * c
    far = sorted("AB", key=lambda a: zz("hip" + a) + zz("an" + a))
    for a in far:
        col = (70, 90, 140) if a == "A" else (150, 90, 60); seg(g("hip" + a), g("kn" + a), 6, col); seg(g("kn" + a), g("an" + a), 4, col); b = np.array(o["f" + a][i]); seg(g("heel" + a) + [0, 2, 0], b + [0, 2, 0], 2.2, (40, 30, 30)); seg(b + [0, 2, 0], b + np.array([0, 2, 0]) + np.array(o["fw" + a][i]) * 7, 1.8, (40, 30, 30))
    P, C, HF = g("P"), g("C"), g("H"); pel, mid, N_ = g("pel"), g("mid"), g("N")
    arms = sorted("AB", key=lambda a: zz("W" + a) - zz("N"))
    def arm(a): col = (90, 120, 190) if a == "A" else (210, 130, 80); seg(g("S" + a), g("E" + a), 3.6, col); seg(g("E" + a), g("W" + a), 2.9, col); seg(g("W" + a), g("W" + a) + g("ha" + a) * 13, 2.2, (235, 190, 160))
    for a in arms:
        if zz("W" + a) < zz("mid") - 4: arm(a)
    body = [pel - P[:, 0] * 13 - P[:, 1] * 4, pel + P[:, 0] * 13 - P[:, 1] * 4, mid + C[:, 0] * 11, N_ - C[:, 1] * 9 + C[:, 0] * 15, N_ + C[:, 0] * 5, N_ - C[:, 0] * 5, N_ - C[:, 1] * 9 - C[:, 0] * 15, mid - C[:, 0] * 11]; d.polygon([pr(q) for q in body], fill=(170, 60, 60)); d.line([pr(q) for q in (pel, g("base") + P[:, 1] * 9, mid, N_)], fill=(250, 220, 120), width=5)
    for a in arms:
        if zz("W" + a) >= zz("mid") - 4: arm(a)
    hc = g("HC"); seg(N_, hc, 3.2, (235, 190, 160)); q = pr(hc); R = 9.5 * S * 2; up = HF[:, 1]; e = Image.new("RGBA", (120, 120), (0, 0, 0, 0)); ed = ImageDraw.Draw(e); ed.ellipse([60 - R * .82, 60 - R * 1.12, 60 + R * .82, 60 + R * 1.12], fill=(235, 190, 160, 255)); fx = (HF[0, 2] * c + HF[2, 2] * s) * R * .8; fy = -HF[1, 2] * R; zf = -HF[0, 2] * s + HF[2, 2] * c
    if zf > 0: ed.ellipse([60 + fx - 5, 60 + fy - 4, 60 + fx + 5, 60 + fy + 8], fill=(200, 120, 100, 255))
    ang = np.degrees(np.arctan2(-(up[0] * c + up[2] * s), up[1])); e = e.rotate(ang, resample=Image.BICUBIC); im.paste(e, (int(q[0] - 60), int(q[1] - 60)), e); d.text((8, 6), "%.2f" % D.f[i], fill=(0, 0, 0)); return im.resize((W, H), Image.LANCZOS)
def load(path, p=D.BASE):
    import json; z = np.load(path); p = json.loads(str(z["p"])); x = jnp.array(z["x"]); o = {k: np.array(v) for k, v in D.body(x, p).items()}
    o["p_"] = p
    for a, sd in (("A", -1), ("B", 1)): o["f" + a] = np.array(x[:, D.OFF["f" + a][0]:D.OFF["f" + a][1]]); fw = np.array([np.sin(sd * p["out"]), 0, np.cos(sd * p["out"])]); o["fw" + a] = np.tile(fw, (D.N, 1)); o["p" + a] = np.array(x[:, D.OFF["p" + a][0]])
    return o
if __name__ == "__main__":
    o = load(sys.argv[1]); mode = sys.argv[3] if len(sys.argv) > 3 else "both"; L = [int(round(v)) % D.N for v in np.arange(0, D.N, D.N / int(sys.argv[4]) if len(sys.argv) > 4 else 10)]; rows = []
    for a in range(0, len(L), 12):
        for y in ([0.0] if mode == "front" else [1.35] if mode == "side" else [0.0, 1.35]): rows.append([pic(o, i, y) for i in L[a:a + 12]])
    w, h = rows[0][0].size; M = Image.new("RGB", (w * 12, h * len(rows)), (255, 255, 255))
    for r, R in enumerate(rows):
        for c, m in enumerate(R): M.paste(m, (c * w, r * h))
    M.save(sys.argv[2])
    pts = o["pts"]; m = o["m"]; cm = (pts * m[None, :, None]).sum(1); print("centre of mass: x %.1f..%.1f  y %.1f..%.1f | hips y %.1f..%.1f" % (cm[:, 0].min(), cm[:, 0].max(), cm[:, 1].min(), cm[:, 1].max(), o["pel"][:, 1].min(), o["pel"][:, 1].max()))
