"""python3 sheet.py FILE.bvh OUT.png [t0 t1 n] : stick figures of a recording in a row (front of the hips at the first frame), for choosing pieces"""
import sys, numpy as np; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from bvh import Bvh; from PIL import Image, ImageDraw
def strip(B, t0, t1, n, w=100, h=190, rows=1, face=1):
    im = Image.new("RGB", (w * n, h), "#efe6d2"); d = ImageDraw.Draw(im); H = B.R["Hips"]; f0 = int(t0 / B.dt); y0 = np.arctan2(H[f0][0, 2], H[f0][2, 2]) if face else 0; c, s = np.cos(-y0), np.sin(-y0)
    for i in range(n):
        f = min(B.n - 1, int((t0 + (t1 - t0) * i / max(1, n - 1)) / B.dt)); o = B.P["Hips"][f]; P = {k: ((v[f][0] - o[0]) * c + (v[f][2] - o[2]) * s, v[f][1]) for k, v in B.P.items()}; X = lambda k: (i * w + w / 2 + P[k][0] * h / 215, h - 8 - P[k][1] * h / 215)
        for a, L, wd in (("#2b6cb0", ["Hips", "LeftUpLeg", "LeftLeg", "LeftFoot", "LeftToeBase"], 4), ("#c0392b", ["Hips", "RightUpLeg", "RightLeg", "RightFoot", "RightToeBase"], 4), ("#222", ["Hips", "LowerBack", "Spine", "Spine1", "Neck", "Neck1", "Head"], 5), ("#2b6cb0", ["Spine1", "LeftShoulder", "LeftArm", "LeftForeArm", "LeftHand", "LeftFingerBase"], 3), ("#c0392b", ["Spine1", "RightShoulder", "RightArm", "RightForeArm", "RightHand", "RightFingerBase"], 3)):
            d.line([X(k) for k in L if k in P], fill=a, width=wd)
        p = X("HeadEnd" if "HeadEnd" in P else "Head"); d.ellipse([p[0] - 7, p[1] - 5, p[0] + 7, p[1] + 12], fill="#222"); d.text((i * w + 3, 2), "%.2f" % (f * B.dt), fill="#555")
    return im
if __name__ == "__main__":
    B = Bvh(sys.argv[1]); a = [float(x) for x in sys.argv[3:]]; T = B.n * B.dt; t0, t1, n = (a + [0, T, 16][len(a):]) if a else (0, T, 16); strip(B, t0, t1, int(n)).save(sys.argv[2]); print(B.n, "frames", round(T, 2), "s")
