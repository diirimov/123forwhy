"""HARLEQUIN SYNDROME: instruments added to the band of ITALIAN HALL / THE GREAT LAFAYETTE (hall_inst.py, frozen copy). Everything pitched below is a real recording except where it says synth. No voices of any kind."""
from hall_inst import *
from hall_inst import _legato, _gate


def harpsi(m, d, v=1., i=0, ring=.34, four=.65):
    """two keyboards coupled: French and Flemish harpsichord left and right, an Italian one in the middle, the 4-foot stop an octave above (written note = the 4-foot: the 8-foot lies an octave lower, so it never tinkles like a game console)"""
    D = max(d, ring); n = m - 12; y = [(st(S.play("hpsi", n, D, 1., i, .09, tilt=False), -.45), .75, 0), (st(S.play("hpsi_f", n, D, 1., i, .09, tilt=False), .45), .75, 48), (st(S.play("hpsi_i", n, D, 1., i, .09, tilt=False)), .55, 0)]
    if four: y.append((st(S.play("hpsi_u", min(m, 88), D, 1., i, .09, tilt=False), .12), four, 0))
    return mixin(*y) * v
def low(ms, v=1., i=0, ring=.17, dec=.09):
    """cellos and violas off the string, short"""
    o = []
    for j, m in enumerate(ms): p = (-.45, .45)[j % 2]; o += [(st(S.play("vc_sp" if m < 60 else "va_sp", m, ring, 1., i + j, .06, tilt=False), p), .8, 0), (st(S.play("kc_st", m, ring, 1., i + j, .06, tilt=False), -p), .8, 48)]
    y = mixin(*o); return y * np.exp(-np.arange(len(y)) / SR / dec)[:, None] * v / len(ms) ** .5
def tutti(root, chord, v=1., i=0, d=.16, br=True):
    """the whole orchestra on one short stroke: basses, cellos, violas, violins, horns and trombones, a kettledrum"""
    o = [(low([root + 12, root + 24], 1., i, .2, .13), 1., 0), (spic(chord[-1] + 12, 1., i, ("vn_sp", "vn_sp"), .4, .24), .8, 0), (spic(chord[0] + 12, 1., i + 1, ("va_sp", "vn_sp"), 0., .24), .7, 40), (st(timp(root + 12 if root + 12 >= 36 else root + 24, 1., i)), .8, 0)]
    if br: o += [(st(S.play("horn_st", m, d, 1., i + j, .1, tilt=False), (-.5, .5, 0)[j % 3]), .5, 30 * j) for j, m in enumerate(chord)] + [(st(S.play("tbn", chord[0] - 12, d, 1., i, .1, tilt=False), .2), .6, 0)]
    return mixin(*o) * v
def bowed(seq, idx=0, sec=.55, solo=.9, bite=.5, leg=.78):
    """staccato violins with a real bow: the soloist's own stroke, a section that bounces left and right; long notes sing with vibrato and swell"""
    o = []; t0 = seq[0]["t"]
    for i, e in enumerate(seq):
        k = int((e["t"] - t0) * SR); m, d, v = e["m"], e["d"], e["v"]; n = idx + i
        long_ = e["l"] >= 3; D = max(d * (leg if not long_ else .92), .09); T = np.arange(0, D + .15, .005); b = [(float(a), float(c)) for a, c in zip(T, .24 * np.clip((T - .10) / .10, 0, 1) * np.sin(TAU * 6.0 * T))] if long_ else None
        x = S.play("violin", m, D, 1., n, .07, b, start=.03, att=.006, tilt=False, frm=e["frm"], glide=.05); w = np.arange(len(x)) / SR; x = x * ((.75 + .45 * np.sin(np.pi * np.clip(w / D, 0, 1))) if long_ else (.85 + .4 * np.exp(-w / .05)))
        o += [(st(x, -.05), solo * v, k), (st(S.play("vsolo_sp", m, .24, 1., n, .12, tilt=False), .06), bite * v, k), (st(S.play("vn_sp", m, .28, 1., 2 * n, .14, tilt=False), -.65), sec * v, k), (st(S.play("vn_sp", m, .28, 1., 2 * n + 1, .14, tilt=False), .65), sec * v, k + 170)]
        if long_: o.append((st(S.play("vn_su", m, D, 1., n, .09, start=.08, att=.03, tilt=False), .3), .55 * v, k))
    return mixin(*o)
def musette(seq, idx=0, under=None, wet=.10):
    """the expressive accordion: two reeds a hair apart that beat against each other, an octave below for the chest, bellows that push into every note and swell on the long ones, a real slide into marked notes. under = a second voice so many semitones per note (list)"""
    o = []; t0 = seq[0]["t"]
    for i, e in enumerate(seq):
        d = e["d"] * (.94 if e["l"] >= 3 else .84); n = idx * 5 + i; k = max(0, int((e["t"] - t0 + .004 * np.sin(2.4 * n)) * SR)); T = np.arange(0, d + .12, .004); s = np.zeros(len(T))
        if e["frm"] is not None: q = np.clip(T / .07, 0, 1); s += (e["frm"] - e["m"]) * (1 - q * q * (3 - 2 * q))
        if "~" in e["fl"]: s += .16 * np.clip((T - .09) / .08, 0, 1) * np.sin(TAU * 6.3 * T)
        R = [(0, wet, 1., -.3), (0, -wet, .9, .35), (-12, 0., .75, 0.)] + ([(under[i], .04, .55, .5)] if under and under[i] else [])
        for tr, c, a, p in R:
            m = e["m"] + tr; x = S.play("acc", m, d, 1., 0, .035, [(float(u), float(z + c)) for u, z in zip(T, s)], tilt=False, att=.005, start=(.004, .016, .009, .022, .0)[n % 5]); w = np.arange(len(x)) / SR; g = .80 + .07 * np.sin(1.7 * n) + .55 * np.exp(-w / .045) + (.35 * np.sin(np.pi * np.clip(w / max(d, .1), 0, 1)) ** 2 if e["l"] >= 3 else 0); o.append((st(x * g, p), a * e["v"], k))
    return mixin(*o)
def nave(ms, d, v=1., i=0, ped=None, rel=.09, bright=.5):
    """the palace organ: loud and quiet ranks and the Renaissance organ, wide; pedal below"""
    o = []
    for j, m in enumerate(ms):
        p = .7 * (2 * j / max(len(ms) - 1, 1) - 1); o += [(st(S.play("organ", m, d, 1., 0, rel, start=.02, att=.008, tilt=False), p), .9, 30 * j), (st(S.play("renf", m, d, 1., 0, rel, start=.02, att=.006, tilt=False), -p), .6, 80), (st(S.play("ren8", m + 12, d, 1., 0, rel, start=.02, att=.008, tilt=False), p * .5), bright, 140)]
    o = [(a, g / len(ms) ** .5, k) for a, g, k in o]
    if ped is not None: o.append((st(S.play("ped", ped, d, 1., 0, rel, start=.02, att=.012, tilt=False)), .9, 0))
    return mixin(*o) * v
def reed(m, d, v=1., frm=None, cut=900., env_=3400., dec=.10, res=.32):
    """synth: the hypnotic lead of the third piece: a hollow pulse and two saws through one closing filter, a hair of slide, vibrato that comes late"""
    n = int((d + .06) * SR); t = np.arange(n) / SR; p = np.full(n, float(m)) + .13 * np.clip((t - .14) / .1, 0, 1) * np.sin(TAU * 5.6 * t)
    if frm is not None: q = np.clip(t / .045, 0, 1); p += (frm - m) * (1 - q * q * (3 - 2 * q))
    a, b, c = osc_saw(hz(p - .07), .1), osc_saw(hz(p + .07), .6), osc_pulse(hz(p), .36 + .10 * np.sin(TAU * .7 * t), .3); y = np.stack([.8 * a + .3 * b + .6 * c, .3 * a + .8 * b + .6 * c], 1) * .3; e = np.clip(cut + env_ * v * np.exp(-t / dec), 60, 9000)
    y = np.stack([ladder(np.ascontiguousarray(y[:, k]), e, res, 1.5) for k in (0, 1)], 1); return ends(y * (np.clip(t / .004, 0, 1) * np.where(t < d, 1, np.cos(np.clip((t - d) / .05, 0, 1) * np.pi / 2) ** 2) * (.7 + .3 * np.exp(-t / .12)))[:, None], .001, .003) * v
def casta(v=1., i=0): return hp(S.drum("wood", .9, pitch=3 + (i % 2) * 2, idx=i, length=.05), 900) * v
def cajon(v=1., i=0, p=0.): return hp(S.drum("caj_h", min(.99, .3 + .7 * v), pitch=p, idx=i), 160) * v
def put(B, bus, C, b, tx, fn, g=1.):
    """grid of hits: '9..5' = strength per sixteenth"""
    for s, v in grid(tx): B.add(bus, fn(v, s + 16 * b), C.t(b, s), g)
