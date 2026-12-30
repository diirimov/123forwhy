"""python3 bake.py : recordings -> src/aa_moves.js. A track = pieces of recordings laid on the beats of the film, footfalls drawn to the half beats, joins without a jump, feet planted again afterwards.
spec: name: dict(p=[(clip, from s, to s, first beat, speed, opts), ...], b=(first beat, last beat), snap=1, ground=1). opts: m mirror, r reversed, fade (s) of the join, warp=[(source s, beat), ...] fixed times, still=1 root of the piece does not turn to fit"""
import json, base64, sys, os, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from clip import *; from scipy.interpolate import PchipInterpolator
JB = 60 / 134; SPB = 24; FPS = 120
KEYS = ["pel", "Px", "Py", "Cx", "Cy", "Hx", "Hy", "nk", "md", "clL", "clR", "uaL", "faL", "uaR", "faR", "hxL", "hnL", "hxR", "hnR", "blL", "blR", "akL", "akR", "knL", "knR"]
DIRS = {"Px", "Py", "Cx", "Cy", "Hx", "Hy", "uaL", "faL", "uaR", "faR", "hxL", "hnL", "hxR", "hnR"}; WORLD = {"pel", "blL", "blR", "akL", "akR", "knL", "knR"}; REL = set(KEYS) - DIRS - WORLD - {"clL", "clR"}
_C = {}
def clip(n, m, r, z=None):
    k = (n, m, r, z)
    if k not in _C: _C[k] = Clip(n, m, r, z)
    return _C[k]
def ry(v, a): c, s = np.cos(a), np.sin(a); o = v.copy(); o[..., 0] = v[..., 0] * c + v[..., 2] * s; o[..., 2] = v[..., 2] * c - v[..., 0] * s; return o
def head_of(P): return np.arctan2(-P[..., 2], P[..., 0])
def warp(c, a, b, b0, v, snap, fixed, log):
    """film beats of the source times: footfalls are pulled to the nearest half beat where that asks for no more than a small change of speed"""
    if fixed: X = np.array(fixed, float); return X[:, 0], X[:, 1]
    F = [t for t, _ in c.falls() if a - .3 < t < b + .3]; G = []
    for t in F:
        if not G or t - G[-1] > .10: G.append(t)
    sx, sb = [a], [b0]; ok = 0; rate = v / JB
    for t in G:
        if t <= a + .02: continue
        pb = sb[-1] + (t - sx[-1]) * rate; g = round(pb * 2) / 2; d = (g - pb) / max(.3, pb - sb[-1])
        if snap and abs(d) < .30 and g - sb[-1] > .2: sx.append(t); sb.append(g); ok += 1
    sx.append(b + .5); sb.append(sb[-1] + (sx[-1] - sx[-2]) * rate); log.append("%d of %d falls on half beats" % (ok, len(G))); return np.array(sx), np.array(sb)
def track(sp, log):
    b0, b1 = sp["b"]; N = int(np.ceil((b1 - b0) * JB * FPS)) + 1; tb = b0 + np.arange(N) / FPS / JB; out = None; prev = None
    for (cn, s0, s1, bb, v, *o) in sp["p"]:
        o = o[0] if o else {}; c = clip(cn, bool(o.get("m")), bool(o.get("r")), o.get("scale")); X, Y = warp(clip(o["wf"], False, False, o.get("scale")) if o.get("wf") else c, s0, s1, bb, v, sp.get("snap", 1) and o.get("snap", 1), o.get("warp"), log); inv = PchipInterpolator(Y, X, extrapolate=True); i0 = max(0, int(np.ceil((bb - b0) * JB * FPS))) if out is not None else 0; src = np.clip(inv(tb[i0:]), 0, (c.n - 2) * c.dt); f = src / c.dt; j = f.astype(int); u = (f - j)[:, None]; seg = {k: c.L[k][j] * (1 - u) + c.L[k][j + 1] * u for k in KEYS}
        for k in KEYS:
            if k in WORLD: pass
        if out is None:
            h0 = np.median(head_of(seg["Px"][: int(FPS * .8)])) if sp.get("face", 1) else 0; R = np.array([seg["pel"][0, 0], 0, seg["pel"][0, 2]])
            if sp.get("ref"): q = clip(sp["ref"][0], False, False, o.get("scale")); i = int(sp["ref"][1] / q.dt); R = q.L["pel"][i] * [1, 0, 1]
            if sp.get("mid"): R = np.array([np.median(seg["pel"][:, 0]), 0, np.median(seg["pel"][:, 2])])
            for k in WORLD: seg[k] = seg[k] - R
            for k in WORLD | DIRS | REL: seg[k] = ry(seg[k], -h0 + sp.get("yaw", 0))
            out = seg
        else:
            # turn and move the new piece so that hips fit, then let the rest of the difference fade away
            a = {k: out[k][i0] for k in KEYS}; dh = head_of(a["Px"]) - head_of(seg["Px"][0]) + o.get("turn", 0); R = seg["pel"][0].copy(); R[1] = 0; q = a["pel"].copy(); q[1] = 0
            for k in WORLD: seg[k] = ry(seg[k] - R, dh) + q
            for k in DIRS | REL: seg[k] = ry(seg[k], dh)
            T = int(o.get("fade", .3) * FPS); w = np.clip(1 - np.arange(len(seg["pel"])) / T, 0, 1)[:, None]; w = w ** 3 * (10 - 15 * w + 6 * w * w); i1 = max(0, i0 - 3)
            for k in KEYS:
                vel = (out[k][i0] - out[k][i1]) / 3 - (seg[k][min(3, len(seg[k]) - 1)] - seg[k][0]) / 3; tt = np.arange(len(seg[k]))[:, None]; seg[k] = seg[k] + (a[k] - seg[k][0]) * w + vel * tt * np.clip(1 - tt / T, 0, 1) ** 3
                out[k] = np.concatenate([out[k][:i0], seg[k]])
    for k in DIRS: out[k] = nz(out[k])
    c = object.__new__(Clip); c.L = {k: v.copy() for k, v in out.items()}; c.n, c.dt = N, 1 / FPS
    for a in "LR":  # the ground again after the joins
        pass
    c.toes = 0 if any(q[0].startswith("140") for q in sp["p"]) else 1; c.feet() if sp.get("feet", 1) else None; L = c.L
    if sp.get("small"): # the way through the square made smaller: only while a foot is in the air may it be shortened, so the feet stay planted
        pass
    return tb, c
def solve(c):
    """hips within reach of both legs, softly; feet as the drawn shoe wants them"""
    L = c.L; n = c.n; lim = np.full(n, 1e9)
    for a, sg in (("L", 1), ("R", -1)):
        hip = L["pel"] + L["Px"] * sg * 8.6 - 4 * L["Py"]; pt = np.clip(L["pt" + a][:, 0], -.6, 1.15); hd = L["fh" + a][:, 0]; f = np.stack([np.sin(hd), 0 * hd, np.cos(hd)], 1); s, co = np.sin(pt), np.cos(pt); ank = L["bl" + a] - f * (12 * co)[:, None] + f * (10.5 * s)[:, None]; ank[:, 1] += 10.5 * co + 12 * s; L["an" + a] = ank; d = np.hypot(hip[:, 0] - ank[:, 0], hip[:, 2] - ank[:, 2]); lim = np.minimum(lim, ank[:, 1] + np.sqrt(np.maximum(100, 83.6 ** 2 - d * d)) + 4 * L["Py"][:, 1])
    over = np.maximum(0, L["pel"][:, 1] - lim); w = 17; need = uf(mf(-over, 2 * w + 1), 2 * w + 1); L["pel"][:, 1] += need; return over.max()
def bake(specs, out):
    J, tot, rep = {}, b"", []
    for name, sp in specs.items():
        log = []; tb, c = track(sp, log); ov = solve(c); L = c.L; b0, b1 = sp["b"]; m = int((b1 - b0) * SPB) + 1; q = b0 + np.arange(m) / SPB; ix = np.interp(q, tb, np.arange(len(tb))); j = np.minimum(ix.astype(int), c.n - 2); u = (ix - j)[:, None]; col = []
        g = lambda v: v[j] * (1 - u) + v[j + 1] * u
        for k in ("pel", "blL", "blR"): col.append(g(L[k]) * 40)
        for k in ("knL", "knR"):
            a = k[-1]; hip = L["pel"] + L["Px"] * (8.6 if a == "L" else -8.6) - 4 * L["Py"]; d = L["an" + a] - hip; e = L[k] - hip; e = e - nz(d) * np.sum(e * nz(d), 1, keepdims=True); ff = np.stack([np.sin(L["fh" + a][:, 0]), 0 * L["fh" + a][:, 0], np.cos(L["fh" + a][:, 0])], 1); fr = nz(ff + np.cross(L["Px"], L["Py"])); q_ = np.sum(e * fr, 1, keepdims=True); e = e + fr * (4 + 1.4 * np.maximum(0, 3 - q_)); col.append(nz(g(gs(e, 6, axis=0))) * 20000)
        for k in ("nk", "md", "clL", "clR"): col.append(g(L[k]) * (10000 if k in ("nk", "md") else 400))
        for k in ("Px", "Py", "Cx", "Cy", "Hx", "Hy", "uaL", "faL", "uaR", "faR", "hxL", "hnL", "hxR", "hnR"): col.append(nz(g(L[k])) * 20000)
        for k in ("ptL", "ptR"): col.append(g(L[k]) * 5000)
        for k in ("fhL", "fhR"): col.append(g(L[k]) * 1000)
        for a in "LR": col.append(np.round(g(c.con[a].astype(float)[:, None])) * 100)
        D = np.clip(np.round(np.concatenate(col, 1)), -32767, 32767).astype("<i2"); J[name] = dict(b0=b0, n=m, o=len(tot) // 2); tot += D.tobytes(); p = L["pel"]; rep.append("%-10s %4.1f..%4.1f  %s; hips lowered at most %.1f; way %d x %d" % (name, b0, b1, ", ".join(log), ov, np.ptp(p[:, 0]), np.ptp(p[:, 2])))
        w = D.shape[1]
    open(out, "w").write("// AACHEN 1374 · movements, made by tools/motion/bake.py. Real people dancing, stumbling, falling: data obtained from mocap.cs.cmu.edu (Carnegie Mellon University Graphics Lab Motion Capture Database, created with funding from NSF EIA-0196217),\n// BVH conversion by B. Hahne (cgspeed). Only directions of bones, hips and footfalls are kept; the figures are drawn by hand from them (aa_fig.js).\n'use strict';\nconst MVW = %d, MVS = %d, MVT = %s;\nconst MVD = '%s';\n" % (w, SPB, json.dumps(J), base64.b64encode(tot).decode())); print("\n".join(rep)); print("bytes", os.path.getsize(out))
if __name__ == "__main__":
    from tracks import SPECS; bake(SPECS, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../src/aa_moves.js"))
